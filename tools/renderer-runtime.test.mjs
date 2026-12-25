import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";

function styleDeclaration() {
  const values = new Map();
  return {
    values,
    getPropertyValue(name) { return values.get(name) || ""; },
    setProperty(name, value) { values.set(name, String(value)); },
    removeProperty(name) { values.delete(name); },
    [Symbol.iterator]() { return values.keys(); },
  };
}

function classList(initial) {
  const values = new Set(initial);
  const writes = [];
  return {
    values,
    writes,
    contains(value) { return values.has(value); },
    add(...names) { writes.push(["add", ...names]); names.forEach((name) => values.add(name)); },
    remove(...names) { writes.push(["remove", ...names]); names.forEach((name) => values.delete(name)); },
    toggle(name, enabled) { writes.push(["toggle", name, enabled]); if (enabled) values.add(name); else values.delete(name); },
  };
}

function makeFixture({ nativeAppearance = "dark", settings = false, adopted = true, modernHome = false } = {}) {
  const attrs = new Map();
  const rootStyle = styleDeclaration();
  const rootClasses = classList([nativeAppearance === "dark" ? "electron-dark" : "electron-light"]);
  const nodes = new Map();
  const observers = [];
  const timers = new Map();
  const intervals = new Map();
  const listeners = new Map();
  const revoked = [];
  const attributeLog = [];
  const page = {
    route: settings ? "settings" : "home",
    shellPresent: !settings,
    homeUtility: false,
    searchInputs: [],
    projectSelectors: [],
    retainedHiddenRoutes: false,
  };
  let nextId = 0;
  let nextBlob = 0;
  const makeElement = ({ parentElement = null, matches = [], closest = {}, rendered = true } = {}) => {
    const elementAttrs = new Map();
    return {
      parentElement,
      checkVisibility() { return rendered; },
      getAttribute(name) { return elementAttrs.get(name) ?? null; },
      setAttribute(name, value) { elementAttrs.set(name, String(value)); },
      removeAttribute(name) { elementAttrs.delete(name); },
      matches(selector) { return matches.includes(selector); },
      closest(selector) { return closest[selector] || null; },
    };
  };
  const shellMain = makeElement();
  const workspace = modernHome ? makeElement({ matches: ["[data-app-shell-workspace]"] }) : null;
  const activePage = modernHome ? makeElement({ parentElement: workspace }) : null;
  page.activePage = activePage;
  shellMain.closest = (selector) => selector === "[data-app-shell-active-page]" ? page.activePage : null;
  const hiddenRoute = makeElement({ rendered: false });
  const sidebar = makeElement();
  const header = makeElement();
  const composerToolbar = makeElement();
  const composer = makeElement();
  composer.querySelector = (selector) =>
    selector.includes("composer-toolbar") || selector.includes("composer-footer") ||
      selector.includes("ComposerLayoutFooter")
      ? composerToolbar : null;
  const root = {
    classList: rootClasses,
    style: rootStyle,
    getAttribute(name) { return attrs.get(name) ?? null; },
    setAttribute(name, value) {
      attrs.set(name, String(value));
      attributeLog.push([name, String(value)]);
    },
    removeAttribute(name) { attrs.delete(name); },
    appendChild(node) { node.parentElement = root; if (node.id) nodes.set(node.id, node); return node; },
  };
  const body = {
    appendChild(node) { node.parentElement = body; if (node.id) nodes.set(node.id, node); return node; },
  };
  const makeStyleNode = () => {
    const node = {
      id: "",
      textContent: "",
      parentElement: null,
      dataset: {},
      remove() { if (node.id) nodes.delete(node.id); node.parentElement = null; },
    };
    return node;
  };
  const document = {
    documentElement: root,
    head: root,
    body,
    adoptedStyleSheets: adopted ? [] : undefined,
    createElement(tag) { return tag === "style" ? makeStyleNode() : { tagName: tag }; },
    getElementById(id) { return nodes.get(id) || null; },
    queryActiveSelector(selector) {
      if (page.route === "settings" &&
        (selector.includes("settings-panel-slug") || selector.includes("appearance-theme") ||
          selector.includes("theme-preview"))) return makeElement();
      if (selector === 'main, [role="main"]') return page.shellPresent ? shellMain : null;
      if (selector.includes("main-surface") || selector.includes("MainContentSurface") ||
        selector.includes("app-shell-main-surface")) return page.shellPresent ? shellMain : null;
      if (selector.includes("aside.app-shell-left-panel")) {
        return page.shellPresent ? sidebar : null;
      }
      if (selector.includes("app-header-tint") || selector.includes("app-shell-header-edge-scroll") ||
        selector.includes("_Header_") || selector.includes("data-app-shell-titlebar")) {
        if (modernHome && !selector.includes("data-app-shell-titlebar")) return null;
        return page.shellPresent ? header : null;
      }
      if (modernHome && selector.includes("group/home-composer-layout")) {
        return page.route === "home" ? makeElement() : null;
      }
      if (selector.includes("[role=\"main\"]") || selector.includes("[data-testid=\"home-icon\"]")) {
        return page.route === "home" && !modernHome ? makeElement() : null;
      }
      if (selector.includes("composer-surface-chrome") ||
        selector.includes("data-composer-surface-variant")) {
        return page.route === "home" || page.route === "thread" ? composer : null;
      }
      if (selector.includes("_homeUtilityBar_")) return page.homeUtility ? makeElement() : null;
      if (selector.includes("group\\/project-selector")) return page.projectSelectors[0] || null;
      return null;
    },
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; },
    querySelectorAll(selector) {
      if (selector === 'input[type="text"]') return page.searchInputs;
      if (selector.includes("group\\/project-selector")) return page.projectSelectors;
      const active = this.queryActiveSelector(selector);
      const candidates = active ? [active] : [];
      if (page.retainedHiddenRoutes && /main|home-icon|home-composer-layout|Header_|header-edge-scroll|titlebar|composer-surface/.test(selector)) {
        candidates.unshift(hiddenRoute);
      }
      return candidates;
    },
  };
  const navigation = {
    addEventListener(type, callback) { listeners.set(`navigation:${type}`, callback); },
    removeEventListener(type) { listeners.delete(`navigation:${type}`); },
  };
  class MockMutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.observations = new Map();
      this.options = null;
      observers.push(this);
    }
    observe(target, options) {
      this.target = target;
      this.options = options;
      this.observations.set(target, options);
    }
    disconnect() { this.disconnected = true; this.observations.clear(); }
  }
  class MockSheet {
    replaceSync(text) { this.text = text; }
  }
  const window = {
    navigation,
    matchMedia() {
      return {
        matches: nativeAppearance === "dark",
        addEventListener(type, callback) { listeners.set(`media:${type}`, callback); },
        removeEventListener(type) { listeners.delete(`media:${type}`); },
      };
    },
    addEventListener() {},
    removeEventListener() {},
  };
  const context = {
    window,
    document,
    MutationObserver: MockMutationObserver,
    CSSStyleSheet: adopted ? MockSheet : undefined,
    Blob,
    Uint8Array,
    atob,
    URL: {
      createObjectURL() { nextBlob += 1; return `blob:fixture-${nextBlob}`; },
      revokeObjectURL(value) { revoked.push(value); },
    },
    performance: { now: () => 1 },
    setTimeout(callback, delay) { const id = ++nextId; timers.set(id, { callback, delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
    setInterval(callback, delay) { const id = ++nextId; intervals.set(id, { callback, delay }); return id; },
    clearInterval(id) { intervals.delete(id); },
    console,
  };
  const payloadFor = (theme = {}) => {
    const template = fixture.template;
    return template
      .replace("__AURORA_SKIN_CSS_JSON__", JSON.stringify(".fixture { color: red; }"))
      .replace("__AURORA_SKIN_ART_JSON__", JSON.stringify("data:image/png;base64,AA=="))
      .replace("__AURORA_SKIN_THEME_JSON__", JSON.stringify({ id: "fixture", appearance: "auto", ...theme }))
      .replace("__AURORA_SKIN_VERSION_JSON__", JSON.stringify("test"))
      .replace("__AURORA_SKIN_STYLE_REVISION_JSON__", JSON.stringify("css-rev"))
      .replace("__AURORA_SKIN_PAYLOAD_REVISION_JSON__", JSON.stringify("payload-rev"));
  };
  const flushTimers = (maximumDelay = Infinity) => {
    for (const [id, timer] of [...timers]) {
      if (timer.delay <= maximumDelay) { timers.delete(id); timer.callback(); }
    }
  };
  const setRoute = (route, { shellPresent = route !== "settings" } = {}) => {
    page.route = route;
    page.shellPresent = shellPresent;
  };
  const addSearch = () => {
    const sticky = makeElement({ matches: ["div.sticky"] });
    const directHost = makeElement({ matches: ["div.no-drag"] });
    const input = makeElement({
      parentElement: directHost,
      closest: { "div.sticky": sticky },
    });
    page.searchInputs.push(input);
    return { directHost, input, sticky };
  };
  const addProject = () => {
    const host = makeElement({ matches: ["div"] });
    const fadeMask = makeElement({ parentElement: host, matches: [".horizontal-scroll-fade-mask"] });
    const project = makeElement({ closest: { ".horizontal-scroll-fade-mask": fadeMask } });
    page.projectSelectors.push(project);
    return { fadeMask, host, project };
  };
  return {
    addProject, addSearch, attributeLog, attrs, context, document, flushTimers,
    activePage, composer, composerToolbar, header, intervals, listeners, makeElement, nodes, observers, page, payloadFor,
    revoked, root, shellMain, sidebar,
    rootClasses, rootStyle, setRoute, timers, window,
  };
}

function unscopedCssRules(css) {
  const rules = [];
  let start = 0;
  let quote = null;
  let index = 0;
  while (index < css.length) {
    if (!quote && css.startsWith("/*", index)) {
      const end = css.indexOf("*/", index + 2);
      index = end < 0 ? css.length : end + 2;
      continue;
    }
    const character = css[index];
    if (quote) {
      if (character === "\\") index += 2;
      else { if (character === quote) quote = null; index += 1; }
      continue;
    }
    if (character === "\"" || character === "'") { quote = character; index += 1; continue; }
    if (character === "{") {
      const prelude = css.slice(start, index).trim();
      if (prelude && !prelude.startsWith("@") &&
        !prelude.includes('html[data-aurora-skin="active"]') &&
        !prelude.includes(':root[data-aurora-skin="active"]')) {
        rules.push(prelude);
      }
      start = index + 1;
    } else if (character === "}") {
      start = index + 1;
    }
    index += 1;
  }
  return rules;
}

export async function runRendererRuntimeTest(assetRoot) {
  const template = await fs.readFile(path.join(assetRoot, "renderer-inject.js"), "utf8");
  const css = await fs.readFile(path.join(assetRoot, "aurora-skin.css"), "utf8");
  fixture.template = template;

  assert.match(template, /adoptedStyleSheets/);
  assert.match(template, /CSSStyleSheet/);
  assert.match(template, /window\.navigation/);
  assert.match(template, /electron-dark/);
  assert.doesNotMatch(template, /electron-opaque|home-suggestion-list-item/,
    "Runtime payload must not carry retired selector documentation/fossils.");
  assert.doesNotMatch(template, /classList\.(add|remove|toggle)/);
  assert.doesNotMatch(template, /getBoundingClientRect|ResizeObserver|subtree/);
  // The new contract intentionally keeps the `data-dream-*` attribute names
  // and `--dream-*` custom properties.  Only the retired DOM marker classes
  // and the measured fossil selector must be absent from the canonical CSS.
  assert.doesNotMatch(css, /(?:^|[.#\s])(?:codex-aurora-skin|aurora-skin-home|dream-home|dream-task)(?:[\s.#:{>]|$)|home-suggestion-list-item/);
  assert.match(css, /html\[data-aurora-skin="active"\]/);
  assert.doesNotMatch(css, /:has\(/,
    "Runtime CSS must use low-frequency DOM markers instead of relational selectors.");
  assert.match(css, /\[data-dream-route="home"\]/);
  assert.match(css, /\[data-dream-search-band="true"\]/);

  const modern = makeFixture({ modernHome: true });
  const windows = path.basename(path.dirname(path.resolve(assetRoot))) === "windows";
  if (windows) {
    // display: contents 的活动页没有布局框，但其聊天主区可以绘制。
    modern.activePage.checkVisibility = () => false;
    modern.context.installTextEffects = () => ({
      bind(node) { assert.equal(node, modern.shellMain); },
      dispose() {},
      reset() {},
    });
  }
  vm.runInNewContext(modern.payloadFor(), modern.context);
  assert.equal(modern.attrs.get("data-aurora-enhanced-effects"), windows ? "true" : undefined);
  assert.equal(modern.attrs.get("data-dream-route"), "home", "Codex 26.1117 的首页可不渲染图标和 role=main。");
  assert.equal(modern.window.__CODEX_AURORA_SKIN_STATE__.scope.level, "L1");
  const activePageObserver = modern.observers.find((observer) => observer.target === modern.activePage);
  assert.ok(activePageObserver, "主题应监听新版 Codex 当前活动页的切换。");
  assert.deepEqual([...activePageObserver.options.attributeFilter], ["data-app-shell-active-page"]);
  const workspace = modern.activePage.parentElement;
  const childListTargets = modern.observers.flatMap((observer) => [...observer.observations]
    .filter(([, options]) => options.childList).map(([target]) => target));
  assert.deepEqual(childListTargets, [workspace], "主题只监听工作区对活动页面的直接替换。");
  modern.setRoute("thread");
  modern.page.retainedHiddenRoutes = true;
  modern.page.activePage = modern.makeElement({ parentElement: workspace });
  activePageObserver.callback([]);
  modern.flushTimers(64);
  assert.equal(modern.attrs.get("data-dream-route"), "thread", "隐藏的新版首页不得覆盖已有会话。");
  assert.equal(activePageObserver.observations.has(modern.activePage), false);
  assert.equal(activePageObserver.observations.has(modern.page.activePage), true);
  modern.setRoute("home");
  activePageObserver.callback([]);
  modern.flushTimers(64);
  assert.equal(modern.attrs.get("data-dream-route"), "home", "应用页签切换不应等待浏览器导航或巡检。");
  assert.match(css, /\[data-dream-search-input="true"\]/);
  assert.match(css, /\[data-dream-project-host="true"\]/);
  assert.doesNotMatch(css, /flex:\s*0 0 440px|min-height:\s*440px|flex-basis:\s*408px|min-height:\s*408px/,
    "主页布局不得用固定高度把原生输入框推到视口之外。");
  assert.doesNotMatch(css, /__DREAM_SELECTOR_HOME_ROUTE_CSS__\s*>\s*div/,
    "主页结构会随 Codex 升级变化，皮肤不得按直接子节点层级重排原生输入区。");
  assert.match(css, /filter:\s*brightness\(var\(--ds-art-brightness\)\)/);
  assert.match(css, /\[data-app-shell-page-surface="true"\][^{]*\{\s*background:\s*transparent\s*!important;/,
    "Codex 26.1002 的全窗口外层底色不得覆盖已配置的主题背景。");
  assert.match(css, /\[data-dream-art-wide="true"\][^\n]*\[data-dream-route="home"\][^\n]*\[data-app-shell-surface-backing="true"\][^\n]*,\r?\n/);
  assert.match(css, /\[data-dream-art-wide="true"\][^\n]*\[data-dream-route="thread"\]:is\(\[data-dream-task-mode="ambient"\], \[data-dream-task-mode="banner"\]\)[^\n]*\[data-app-shell-surface-backing="true"\]\)\s*\{\s*background:\s*transparent\s*!important;/,
    "Codex 26.1117 的装饰底板只在整窗壁纸所在的页面透明化。");
  assert.match(css, /\[data-app-shell-surface-backing="true"\]\)\:\:before,[\s\S]*?\[data-app-shell-surface-backing="true"\]\)\:\:after\s*\{\s*background:\s*transparent\s*!important;/,
    "新版 macOS 的 surface-backing 伪元素不得覆盖整窗壁纸。");
  assert.match(css, /\[data-codex-os="darwin"\][^\n]*body\s*\{\s*position:\s*relative;/,
    "macOS 整窗壁纸模式需要固定 body 层叠上下文。");
  assert.match(css, /\[data-codex-os="darwin"\][^\n]*body\:\:before\s*\{[\s\S]*?var\(--aurora-skin-art\)[\s\S]*?background-attachment:\s*fixed\s*!important;/,
    "macOS 主区壁纸需要使用独立固定合成层。");
  assert.match(css, /\[data-dream-art-wide="true"\][^\n]*\[data-dream-route="thread"\][^\n]*\s+\.thread-scroll-container > [^{}\n]*shiftWithTranscript-[^{}\n]*::before,\r?\n[^{]*shiftWithTranscript-[^{}\n]*::after\s*\{\s*background:\s*transparent\s*!important;/,
    "会话底部的渐变和底板由两个伪元素绘制，整窗壁纸模式需同时透明化。");
  assert.doesNotMatch(css, /body\s*\{[^}]*filter:\s*brightness/s,
    "Background brightness must never filter the native app body and controls.");
  assert.doesNotMatch(css, /body\s*\{[^}]*font-family\s*:/s,
    "皮肤不得覆盖 Codex 原生全局字体。");
  assert.doesNotMatch(css, /(?:__DREAM_SELECTOR_MARKDOWN__|\[class\*="_markdown"\])\s*\{[^}]*text-shadow\s*:/s,
    "皮肤不得给会话正文增加文字描边或阴影。");
  assert.doesNotMatch(css, /--ds-task-(?:shade|fade|immersive)/,
    "Home and task routes must use one background composition instead of route-specific global tints.");
  assert.match(css, /--ds-surface-opacity:\s*\.78/);
  assert.match(css, /--ds-surface-strong:\s*rgb\(var\(--ds-panel-rgb\)\s*\/\s*var\(--ds-surface-opacity\)\)/);
  assert.match(css, /\[data-markdown-copy="code-block"\]\[data-theme\][^{}]*\{[^}]*background:\s*var\(--ds-surface-faint\)\s*!important;/s,
    "Code-block bodies must follow the shared surface-opacity control.");
  assert.match(css, /\[data-markdown-copy="code-block"\]\[data-theme\]\s*>\s*\[data-markdown-copy="exclude"\][^{}]*\{[^}]*background-color:\s*var\(--ds-surface-soft\)\s*!important;/s,
    "Code-block sticky headers must follow the shared surface-opacity control.");
  assert.doesNotMatch(css, /aurora-skin-brand-subtitle|aurora-skin-status/,
    "Thread header must not inject Aurora Skin branding or online status labels.");
  assert.match(css, /:not\(\[data-dream-route="home"\]\)\s+:is\([^{}]*data-aurora-part="main"[^{}]*\)::before\s*\{[\s\S]*?opacity:\s*1;/,
    "The task artwork layer must retain the same opacity shown by the manager preview.");
  assert.match(css, /data-aurora-part="composer"/,
    "Compiled CSS must retain the semantic composer fallback.");
  assert.match(css, /_ComposerLayoutBody_[^{}]*\{\s*background:\s*transparent\s*!important;/s,
    "The 26.810 home composer body must not repaint over LayoutRoot.");
  assert.match(css, /\.bg-gradient-to-t[^{}]*\.from-surface/,
    "The 26.810 thread composer fade must be made transparent.");
  assert.match(css, /\.bg-gradient-to-t[^{}]*\.via-surface/,
    "The 26.810 thread composer midpoint fade must be made transparent.");
  assert.doesNotMatch(css, /aurora-skin-(?:name|tagline|quote)|MAKE SOMETHING WONDERFUL|Make something wonderful/);
  assert.doesNotMatch(template, /aurora-skin-(?:name|tagline|quote)|MAKE SOMETHING WONDERFUL|Make something wonderful/);
  assert.match(template, /wide:\s*ratio\s*>=\s*1\.45/,
    "横图判定必须与 aspect=wide 共用阈值，确保首页和侧栏进入全窗口背景模式。");
  // Every home/project selector must stay behind the root skin gate.  A
  // marker-class-to-:has() conversion must never leave native layout rules
  // active after pause/restore.
  const unscoped = unscopedCssRules(css).join("\n");
  assert.doesNotMatch(unscoped, /\[role="main"\]/);
  assert.doesNotMatch(unscoped, /\.group\\\/project-selector/);

  const home = makeFixture({ nativeAppearance: "dark" });
  vm.runInNewContext(home.payloadFor({
    art: { safeArea: "left", taskMode: "banner" },
    visual: {
      light: { brightness: 0.88, overlayOpacity: 0.14, surfaceOpacity: 0.64 },
      dark: { brightness: 0.47, overlayOpacity: 0.31, surfaceOpacity: 0.53 },
    },
  }), home.context);
  const state = home.window.__CODEX_AURORA_SKIN_STATE__;
  assert.equal(home.attrs.get("data-aurora-skin"), "active");
  assert.equal(home.attrs.get("data-dream-shell"), "dark");
  assert.equal(home.attrs.get("data-dream-route"), "home");
  assert.equal(home.attrs.get("data-dream-home-utility"), "false");
  assert.equal(home.attrs.get("data-dream-shell-present"), "true");
  assert.ok(
    home.attributeLog.findIndex(([name]) => name === "data-dream-route") <
      home.attributeLog.findIndex(([name]) => name === "data-aurora-skin"),
    "The initial route marker must exist before the skin becomes active.",
  );
  assert.equal(state.styleMode, "adopted");
  assert.equal(home.document.adoptedStyleSheets.length, 1);
  assert.equal(state.scope.baseState, "home");
  assert.equal(state.scope.level, "L1");
  assert.equal(home.shellMain.getAttribute("data-aurora-part"), "main");
  assert.equal(home.sidebar.getAttribute("data-aurora-part"), "sidebar");
  assert.equal(home.header.getAttribute("data-aurora-part"), "header");
  assert.equal(home.composer.getAttribute("data-aurora-part"), "composer");
  assert.equal(home.composerToolbar.getAttribute("data-aurora-part"), "composer-toolbar");
  assert.equal(home.rootStyle.values.get("--ds-art-brightness"), "0.47");
  assert.equal(home.rootStyle.values.get("--ds-art-overlay-opacity"), "0.31");
  assert.equal(home.rootStyle.values.get("--ds-surface-opacity"), "0.53");
  assert.equal(state.metrics.routePasses, 1);
  assert.equal(state.metrics.layoutReads, 0, "Runtime must not perform layout reads");
  assert.equal(home.rootClasses.writes.length, 0, "Runtime must not write classes");
  assert.ok(home.observers.every((observer) => !observer.options?.childList && !observer.options?.subtree));

  const nativeTheme = makeFixture({ nativeAppearance: "dark" });
  nativeTheme.rootClasses.values.clear();
  nativeTheme.attrs.set("data-theme", "light");
  vm.runInNewContext(nativeTheme.payloadFor(), nativeTheme.context);
  assert.equal(nativeTheme.attrs.get("data-dream-shell"), "light",
    "新版原生 data-theme 应优先于系统外观，且无需旧 electron-light 类。");

  const observer = home.observers[0];
  observer.callback([]);
  home.flushTimers(64);
  assert.equal(state.metrics.routePasses, 1, "Attribute safety pass must not be a route pass");
  home.rootClasses.values.delete("electron-dark");
  home.rootClasses.values.add("electron-light");
  observer.callback([]);
  home.flushTimers(64);
  assert.equal(home.attrs.get("data-dream-shell"), "light");
  assert.equal(home.rootStyle.values.get("--ds-art-brightness"), "0.88");
  assert.equal(home.rootStyle.values.get("--ds-art-overlay-opacity"), "0.32");
  assert.equal(home.rootStyle.values.get("--ds-surface-opacity"), "0.64");
  const navigationHandler = home.listeners.get("navigation:navigate");
  assert.equal(typeof navigationHandler, "function");
  home.setRoute("thread");
  navigationHandler();
  home.flushTimers(64);
  assert.equal(state.metrics.navigationEvents, 1);
  assert.equal(state.metrics.routePasses, 2);
  assert.equal(home.attrs.get("data-dream-route"), "thread");

  home.page.retainedHiddenRoutes = true;
  navigationHandler();
  home.flushTimers(64);
  assert.equal(home.attrs.get("data-dream-route"), "thread",
    "隐藏且保留的首页不能把可见对话误判成首页。");
  assert.equal(home.shellMain.getAttribute("data-aurora-part"), "main",
    "主区域标记必须选择隐藏副本之后的可见节点。");
  home.page.retainedHiddenRoutes = false;

  const search = home.addSearch();
  home.flushTimers(250);
  assert.equal(state.metrics.routePasses, 4);
  assert.equal(search.sticky.getAttribute("data-dream-search-band"), "true");
  assert.equal(search.directHost.getAttribute("data-dream-search-input"), "true");

  home.setRoute("home");
  home.page.homeUtility = true;
  const project = home.addProject();
  navigationHandler();
  home.flushTimers(64);
  assert.equal(home.attrs.get("data-dream-route"), "home");
  assert.equal(home.attrs.get("data-dream-home-utility"), "true");
  assert.equal(project.host.getAttribute("data-dream-project-host"), "true");
  assert.equal(search.sticky.getAttribute("data-dream-search-band"), null);
  assert.equal(search.directHost.getAttribute("data-dream-search-input"), null);

  home.setRoute("thread");
  navigationHandler();
  home.setRoute("home");
  navigationHandler();
  home.flushTimers(64);
  assert.equal(state.metrics.navigationEvents, 5);
  assert.equal(home.attrs.get("data-dream-route"), "home",
    "A stale navigation retry must not overwrite the latest route.");
  assert.equal(home.timers.size, 3, "Only the latest navigation retry generation may remain queued.");

  const safetyInterval = home.intervals.get(state.timer);
  assert.equal(safetyInterval.delay, 30000);
  const routePassesBeforeSafety = state.metrics.routePasses;
  safetyInterval.callback();
  assert.equal(state.metrics.routePasses, routePassesBeforeSafety + 1,
    "The safety pass must reconcile route and local markers.");

  assert.equal(state.cleanup(), true);
  assert.equal(project.host.getAttribute("data-dream-project-host"), null);
  assert.equal(home.shellMain.getAttribute("data-aurora-part"), null);
  assert.equal(home.composer.getAttribute("data-aurora-part"), null);
  assert.equal(home.composerToolbar.getAttribute("data-aurora-part"), null);
  assert.equal(home.timers.size, 0);
  assert.equal(home.attrs.size, 0);

  const settings = makeFixture({ nativeAppearance: "light", settings: true });
  vm.runInNewContext(settings.payloadFor(), settings.context);
  assert.equal(settings.window.__CODEX_AURORA_SKIN_STATE__.scope.baseState, "settings");
  assert.equal(settings.window.__CODEX_AURORA_SKIN_STATE__.scope.level, "L0");
  assert.equal(settings.attrs.get("data-dream-route"), "settings");
  assert.equal(settings.attrs.get("data-dream-shell-present"), "false");
  assert.equal(settings.attrs.get("data-aurora-skin"), "active");
  assert.equal(settings.document.adoptedStyleSheets.length, 1);

  const unknown = makeFixture({ nativeAppearance: "light" });
  unknown.setRoute("unknown", { shellPresent: false });
  vm.runInNewContext(unknown.payloadFor(), unknown.context);
  assert.equal(unknown.window.__CODEX_AURORA_SKIN_STATE__.scope.baseState, "unknown");
  assert.equal(unknown.window.__CODEX_AURORA_SKIN_STATE__.scope.level, "L0");
  assert.equal(unknown.attrs.get("data-dream-route"), "unknown");

  const explicit = makeFixture({ nativeAppearance: "light" });
  const result = vm.runInNewContext(explicit.payloadFor({ appearance: "dark", quote: "TEST QUOTE" }), explicit.context);
  assert.equal(result.shell, "dark", "Explicit appearance must beat native appearance");
  assert.equal(explicit.attrs.get("data-dream-shell"), "dark");
  const oldState = explicit.window.__CODEX_AURORA_SKIN_STATE__;
  vm.runInNewContext(explicit.payloadFor({ appearance: "dark" }), explicit.context);
  assert.equal(oldState.cleanup(), false, "A stale cleanup must not remove the replacement");
  const replacement = explicit.window.__CODEX_AURORA_SKIN_STATE__;
  assert.equal(explicit.document.adoptedStyleSheets.length, 1);
  assert.equal(replacement.cleanup(), true);
  assert.equal(explicit.document.adoptedStyleSheets.length, 0);
  assert.equal(explicit.attrs.size, 0);
  assert.equal(explicit.rootStyle.values.size, 0);
  assert.equal(explicit.window.__CODEX_AURORA_SKIN_STATE__, undefined);
  assert.deepEqual(explicit.revoked, ["blob:fixture-1", "blob:fixture-2"]);

  const effects = makeFixture({ nativeAppearance: "light" });
  vm.runInNewContext(effects.payloadFor({
    effects: { wallpaper: false, panelGlass: false, glass: false, threadRing: "rainbow", inputCaret: true, rainbowText: true },
  }), effects.context);
  assert.equal(effects.rootStyle.getPropertyValue("--aurora-skin-art"), "none");
  assert.equal(effects.attrs.get("data-aurora-panel-glass"), "off");
  assert.equal(effects.attrs.get("data-aurora-glass"), "off");
  assert.equal(effects.attrs.get("data-aurora-ring"), "rainbow");
  assert.equal(effects.attrs.get("data-aurora-caret"), "on");
  assert.equal(effects.attrs.get("data-aurora-rainbow-text"), "on");
  vm.runInNewContext(effects.payloadFor(), effects.context);
  assert.match(effects.rootStyle.getPropertyValue("--aurora-skin-art"), /^url\(/);
  assert.equal(effects.attrs.get("data-aurora-ring"), "soft");
  assert.equal(effects.attrs.get("data-aurora-rainbow-text"), "off");
  assert.equal(effects.window.__CODEX_AURORA_SKIN_STATE__.cleanup(), true);
  assert.equal(effects.attrs.size, 0);
  assert.equal(effects.rootStyle.values.size, 0);

  const fallback = makeFixture({ nativeAppearance: "dark", adopted: false });
  vm.runInNewContext(fallback.payloadFor(), fallback.context);
  const fallbackState = fallback.window.__CODEX_AURORA_SKIN_STATE__;
  assert.equal(fallbackState.styleMode, "style");
  assert.ok(fallback.nodes.has("codex-aurora-skin-style"));
  assert.equal(fallbackState.cleanup(), true);
  assert.equal(fallback.nodes.has("codex-aurora-skin-style"), false);

  console.log(`PASS: unified renderer runtime (${path.basename(assetRoot)})`);
}

const fixture = { template: "" };
