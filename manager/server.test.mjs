import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import http from "node:http";
import { fileURLToPath } from "node:url";

const managerRoot = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(managerRoot, "..");

function waitForUrl(child) {
  return new Promise((resolve, reject) => {
    let output = "";
    const timer = setTimeout(() => reject(new Error(`管理器启动超时：${output}`)), 10_000);
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      output += chunk;
      const match = /MANAGER_URL=(http:\/\/127\.0\.0\.1:\d+\/\?bootstrap=[a-f0-9]{64})/.exec(output);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    child.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`管理器提前退出：${code} ${output}`));
    });
  });
}

test("本地管理 API 校验 Host、令牌并返回离线目录", async (t) => {
  const stateRoot = await fs.mkdtemp(path.join(os.tmpdir(), "aurora-skin-server-"));
  const startScript = path.join(stateRoot, "start-fixture.ps1");
  const startupFailure = "Codex 26.1002.7124.0 无法启用主题。Codex 可继续使用默认外观。";
  await fs.writeFile(startScript, `\uFEFF
param([switch]$RecoverOnly, [switch]$RestartExisting)
if ($RecoverOnly -and -not $RestartExisting) {
  Write-Output 'AURORA_RESTART_REQUIRED=${process.pid}'
  exit 0
}
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
[Console]::Out.WriteLine('AURORA_START_ERROR=' + (@{ message = '${startupFailure}' } | ConvertTo-Json -Compress))
exit 1
`, "utf8");
  const child = spawn(process.execPath, [
    path.join(managerRoot, "server.mjs"),
    "--platform", "windows",
    "--engine-root", repositoryRoot,
    "--state-root", stateRoot,
    "--active-root", path.join(stateRoot, "active-theme"),
    "--node", process.execPath,
    "--injector", path.join(repositoryRoot, "windows", "scripts", "injector.mjs"),
    "--start", startScript,
    "--restore", path.join(repositoryRoot, "windows", "scripts", "restore-aurora-skin.ps1"),
  ], { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  t.after(async () => {
    child.kill();
    await fs.rm(stateRoot, { recursive: true, force: true });
  });

  const managerUrl = new URL(await waitForUrl(child));
  const token = managerUrl.searchParams.get("bootstrap");
  const base = managerUrl.origin;

  const apiClient = await fetch(`${base}/api-client.mjs`);
  assert.equal(apiClient.status, 200);
  assert.match(await apiClient.text(), /export async function requestJson/);

  const unauthorized = await fetch(`${base}/api/bootstrap`);
  assert.equal(unauthorized.status, 401);

  const hostileHost = await fetch(`${base}/api/bootstrap`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Origin: "http://localhost.invalid",
    },
  });
  assert.equal(hostileHost.status, 403);

  const bootstrap = await fetch(`${base}/api/bootstrap`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  assert.equal(bootstrap.status, 200);
  const payload = await bootstrap.json();
  assert.equal(payload.ok, true);
  assert.equal(payload.themes.length, 1);
  assert.equal(payload.activeThemeId, "preset-red-white-abstract");

  const headers = { Authorization: `Bearer ${token}` };
  // 更新后的旧 Browser ID 不得被新的 CDP 会话冒用。
  const cdp = http.createServer((_request, response) => {
    response.setHeader("Content-Type", "application/json");
    response.end(JSON.stringify({
      webSocketDebuggerUrl: `ws://127.0.0.1:${cdp.address().port}/devtools/browser/new-browser`,
    }));
  });
  await new Promise((resolve) => cdp.listen(0, "127.0.0.1", resolve));
  t.after(() => cdp.listening ? new Promise((resolve) => cdp.close(resolve)) : undefined);
  const statePath = path.join(stateRoot, "state.json");
  await fs.writeFile(statePath, JSON.stringify({ port: cdp.address().port, browserId: "old-browser" }));
  const stale = await fetch(`${base}/api/bootstrap`, { headers });
  const stalePayload = await stale.json();
  assert.equal(stalePayload.session.state, "stale");
  assert.equal(stalePayload.session.active, false);
  assert.equal(stalePayload.session.canRestart, true);
  await fs.writeFile(statePath, JSON.stringify({ port: cdp.address().port, browserId: "new-browser" }));
  const active = await fetch(`${base}/api/bootstrap`, { headers });
  assert.equal((await active.json()).session.active, true);
  await fs.writeFile(statePath, JSON.stringify({ port: cdp.address().port, browserId: "old-browser" }));
  await new Promise((resolve) => cdp.close(resolve));
  const ended = await fetch(`${base}/api/heartbeat`, { method: "POST", headers, body: "{}" });
  const endedSession = (await ended.json()).session;
  assert.equal(endedSession.state, "stale");
  if (process.platform === "win32") assert.equal(endedSession.restartPid, process.pid);
  // 其余 API 测试使用尚未启动的会话，避免访问任何真实 Codex 进程。
  await fs.writeFile(statePath, "null");
  if (process.platform === "win32") {
    const rejectedStart = await fetch(`${base}/api/session/start`, {
      method: "POST", headers,
      body: JSON.stringify({ confirmRestart: false }),
    });
    assert.equal(rejectedStart.status, 400);
    const failedStart = await fetch(`${base}/api/session/start`, {
      method: "POST", headers,
      body: JSON.stringify({ confirmRestart: true }),
    });
    assert.equal(failedStart.status, 400);
    const failurePayload = await failedStart.json();
    assert.equal(failurePayload.error, startupFailure);
    assert.doesNotMatch(failurePayload.error, /powershell\.exe|Command failed/);
    const afterFailure = await fetch(`${base}/api/bootstrap`, { headers });
    assert.equal((await afterFailure.json()).ok, true);
  }
  const themeApi = base + "/api/themes/preset-red-white-abstract";
  const patch = (route, value) => fetch(themeApi + route, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  assert.equal(payload.themes[0].effects.wallpaper, true);
  assert.equal(payload.themes[0].effects.streamCursor, false);
  const [appearance, effectSettings] = await Promise.all([
    patch("/visual", { mode: "dark", brightness: 1.05 }),
    patch("/effects", { effects: { threadRing: "rainbow", wallpaper: false, streamCursor: true } }),
  ]);
  assert.equal(appearance.status, 200);
  assert.equal(effectSettings.status, 200);
  assert.equal((await effectSettings.json()).pending, true);
  const readActiveTheme = async () =>
    JSON.parse(await fs.readFile(path.join(stateRoot, "active-theme", "theme.json"), "utf8"));
  const configured = await readActiveTheme();
  assert.equal(configured.visual.dark.brightness, 1.05);
  assert.equal(configured.effects.threadRing, "rainbow");
  assert.equal(configured.effects.wallpaper, false);
  const badEffect = await patch("/effects", { effects: { wallpaper: "false", streamCursor: false } });
  assert.equal(badEffect.status, 400);
  assert.deepEqual(await readActiveTheme(), configured);
  assert.equal((await patch("/effects", { reset: true })).status, 200);
  const resetEffects = await readActiveTheme();
  assert.equal(resetEffects.effects.wallpaper, true);
  assert.equal(resetEffects.effects.streamCursor, false);
  assert.deepEqual(resetEffects.visual, configured.visual);
  assert.equal((await patch("/effects", { effects: { streamCursor: true } })).status, 200);
  assert.equal((await patch("/visual", { mode: "dark", reset: true })).status, 200);
  assert.equal((await readActiveTheme()).effects.streamCursor, true);

  const form = new FormData();
  form.append("name", "接口导入主题");
  form.append("image", new Blob([await fs.readFile(path.join(
    repositoryRoot,
    "library",
    "preset-red-white-abstract",
    "background.png",
  ))]), "background.png");
  form.append("thumbnail", new Blob([await fs.readFile(path.join(
    repositoryRoot,
    "library",
    "preset-red-white-abstract",
    "thumbnail.webp",
  ))]), "thumbnail.webp");
  const imported = await fetch(`${base}/api/themes/import`, {
    method: "POST",
    headers,
    body: form,
  });
  assert.equal(imported.status, 201);
  const importedId = (await imported.json()).id;
  const importedApi = `${base}/api/themes/${importedId}`;

  // 预览另一张图片时读取同一套设置，修改后立即写入正在使用的主题。
  const list = async () => (await (await fetch(`${base}/api/bootstrap`, { headers })).json()).themes;
  const beforeSwitch = await readActiveTheme();
  assert.deepEqual((await list()).find(({ id }) => id === importedId).effects, beforeSwitch.effects);
  const updatedEffects = await fetch(`${importedApi}/effects`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ effects: { rainbowText: true, rainbowStrength: 92 } }),
  });
  assert.equal(updatedEffects.status, 200);
  const { effects } = await updatedEffects.json();
  assert.equal(effects.streamCursor, true);
  assert.equal(effects.rainbowText, true);
  assert.equal(effects.rainbowStrength, 92);
  assert.deepEqual(await readActiveTheme(), { ...beforeSwitch, effects });

  const applied = await fetch(`${importedApi}/apply`, { method: "POST", headers });
  assert.equal(applied.status, 200);
  const switched = await readActiveTheme();
  assert.equal(switched.id, importedId);
  assert.deepEqual(switched.effects, effects);

  const renamed = await fetch(importedApi, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ name: "接口重命名主题" }),
  });
  assert.equal(renamed.status, 200);
  const deleted = await fetch(importedApi, {
    method: "DELETE",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ confirm: true }),
  });
  assert.equal(deleted.status, 200);
  assert.deepEqual(await readActiveTheme(), { ...beforeSwitch, effects });
});

test("Linux 页面仍能响应时，已退出的注入器不能算作活动会话", {
  skip: process.platform !== "linux",
}, async (t) => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "aurora-linux-session-"));
  const scripts = path.join(repositoryRoot, "linux", "scripts");
  const cdp = http.createServer((_request, response) => {
    response.end(JSON.stringify({
      webSocketDebuggerUrl: `ws://127.0.0.1:${cdp.address().port}/devtools/browser/test`,
    }));
  });
  await new Promise((resolve) => cdp.listen(0, "127.0.0.1", resolve));
  const port = cdp.address().port;
  const injector = path.join(root, "injector.mjs");
  await fs.writeFile(injector, "setInterval(() => {}, 1000);");
  const watcher = spawn(process.execPath, [injector, "--watch", "--port", String(port)]);
  const manager = spawn(process.execPath, [
    path.join(managerRoot, "server.mjs"), "--platform", "linux",
    "--engine-root", repositoryRoot, "--state-root", root,
    "--active-root", path.join(root, "theme"), "--injector", injector,
    "--start", path.join(scripts, "start-aurora-skin-linux.sh"),
    "--restore", path.join(scripts, "restore-aurora-skin-linux.sh"),
  ]);
  t.after(async () => {
    watcher.kill();
    manager.kill();
    cdp.close();
    await fs.rm(root, { recursive: true, force: true });
  });
  const url = new URL(await waitForUrl(manager));
  const stat = await fs.readFile(`/proc/${watcher.pid}/stat`, "utf8");
  await fs.writeFile(path.join(root, "state.json"), JSON.stringify({
    port, browserId: "test", session: "active", injectorPid: watcher.pid,
    injectorStartedAt: stat.slice(stat.lastIndexOf(")") + 2).split(" ")[19],
    injectorPath: injector, nodePath: process.execPath,
  }));
  const status = async () => {
    const response = await fetch(new URL("/api/bootstrap", url), {
      headers: { Authorization: `Bearer ${url.searchParams.get("bootstrap")}` },
    });
    return (await response.json()).session;
  };
  assert.equal((await status()).active, true);
  await new Promise((resolve) => {
    watcher.once("exit", resolve);
    watcher.kill();
  });
  assert.equal((await status()).state, "stale");
});
