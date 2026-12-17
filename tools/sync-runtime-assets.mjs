#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const toolsRoot = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(toolsRoot, "..");
const checkOnly = process.argv.slice(2).includes("--check");
const unknown = process.argv.slice(2).filter((arg) => arg !== "--check");
if (unknown.length) throw new Error(`Unknown argument: ${unknown[0]}`);

const selectorSource = await fs.readFile(path.join(toolsRoot, "selectors.json"), "utf8");
const contract = JSON.parse(selectorSource);
if (contract.schema !== "codex-aurora-skin-selectors/1" || !Array.isArray(contract.selectors)) {
  throw new Error("tools/selectors.json has an unsupported schema");
}
const selectors = new Map();
for (const entry of contract.selectors) {
  if (!entry?.key || !entry?.selector || selectors.has(entry.key)) {
    throw new Error(`Invalid or duplicate selector key: ${entry?.key || "<missing>"}`);
  }
  selectors.set(entry.key, entry.selector);
}

// CSS 可将运行时语义标记作为保守回退，但 doctor/verifier 仍只检查 Codex
// 原生 DOM，避免 Aurora 用自己写入的属性制造“验证成功”。
const selectorFallbacks = new Map([
  ["shell-main", '[data-aurora-part="main"]'],
  ["left-panel", '[data-aurora-part="sidebar"]'],
  ["header-tint", '[data-aurora-part="header"]'],
  ["composer-chrome", '[data-aurora-part="composer"]'],
  ["composer-toolbar", '[data-aurora-part="composer-toolbar"]'],
]);

function compileSelectorTokens(source, sourceName) {
  const compiled = source.replace(/__DREAM_SELECTOR_([A-Z0-9_]+)__/g, (token, identifier) => {
    const key = identifier.toLowerCase().replaceAll("_", "-");
    const selector = selectors.get(key);
    if (!selector) throw new Error(`${sourceName} references unknown selector token ${token}`);
    const fallback = selectorFallbacks.get(key);
    return fallback ? `:is(${selector}, ${fallback})` : selector;
  });
  const unresolved = compiled.match(/__DREAM_SELECTOR_[A-Za-z0-9_]+__/);
  if (unresolved) throw new Error(`${sourceName} contains unresolved selector token ${unresolved[0]}`);
  return compiled;
}

function compileRuntime(source, platform) {
  const token = "__AURORA_SKIN_SELECTORS_JSON__";
  const occurrences = source.split(token).length - 1;
  if (occurrences !== 1) {
    throw new Error(`runtime/renderer-inject.js must contain exactly one ${token} token`);
  }
  // The renderer needs only executable selector data. Keep the full
  // contract (including verification provenance and retired probes) in the
  // staged selectors.json, but do not ship documentation/fossil strings in
  // every page payload. This projection is still generated exclusively from
  // tools/selectors.json, so there is no second editable selector source.
  const runtimeContract = {
    schema: contract.schema,
    selectors: contract.selectors.map(({ key, selector, tier, scope, required }) => ({
      key, selector, tier, scope, required: Boolean(required),
    })),
    stableTestids: Array.isArray(contract.stableTestids) ? [...contract.stableTestids] : [],
  };
  // Windows 的活动页使用 display: contents，文字动效需要绑定有布局框的主区。
  const effectRoot = platform === "windows" ? "main || null"
    : 'main?.closest?.("[data-app-shell-active-page]") || main || null';
  const textEffectTuning = platform === "windows" ? JSON.stringify({
    maxTrailLength: 72,
    trailOpacity: .86,
    trailDuration: 220,
    particleDuration: 380,
    fadeStep: 110,
  }) : "undefined";
  return source.replace(token, JSON.stringify(runtimeContract))
    .replace("__AURORA_TEXT_EFFECT_ROOT__", effectRoot)
    .replace("__AURORA_TEXT_EFFECT_TUNING__", textEffectTuning);
}

const sourceCss = await fs.readFile(path.join(projectRoot, "runtime", "aurora-skin.css"), "utf8");
const sourceRuntime = await fs.readFile(path.join(projectRoot, "runtime", "renderer-inject.js"), "utf8");
const effectsSource = await fs.readFile(path.join(projectRoot, "runtime", "effects.js"), "utf8");
const effectConfig = await fs.readFile(path.join(projectRoot, "manager", "effects-config.mjs"), "utf8");
const outputs = [
  {
    content: effectsSource,
    paths: ["macos/assets/effects.js", "windows/assets/effects.js"],
  },
  {
    content: effectConfig,
    paths: ["macos/assets/effects-config.mjs", "windows/assets/effects-config.mjs"],
  },
  {
    // The injector runs from a packaged platform tree, so stage the same
    // contract beside the renderer assets while keeping tools/selectors.json
    // as the only editable source.
    content: selectorSource,
    paths: ["macos/assets/selectors.json", "windows/assets/selectors.json"],
  },
  {
    content: compileSelectorTokens(sourceCss, "runtime/aurora-skin.css"),
    paths: ["macos/assets/aurora-skin.css", "windows/assets/aurora-skin.css"],
  },
  ...["macos", "windows"].map((platform) => ({
    content: compileRuntime(sourceRuntime, platform),
    paths: [platform + "/assets/renderer-inject.js"],
  })),
];

let mismatches = 0;
for (const output of outputs) {
  for (const relativePath of output.paths) {
    const outputPath = path.join(projectRoot, relativePath);
    if (checkOnly) {
      const current = await fs.readFile(outputPath, "utf8").catch(() => null);
      if (current !== output.content) {
        console.error(`out-of-date=${relativePath}`);
        mismatches += 1;
      }
    } else {
      await fs.writeFile(outputPath, output.content, "utf8");
      console.log(`updated=${relativePath}`);
    }
  }
}

if (mismatches) process.exitCode = 1;
