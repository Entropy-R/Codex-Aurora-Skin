// Canonical cross-platform renderer. Run tools/sync-runtime-assets.mjs after editing.
((cssText, artDataUrl, themeConfig) => {
  const SELECTOR_CONTRACT = {"schema":"codex-aurora-skin-selectors/1","selectors":[{"key":"shell-main","selector":"main:is(.main-surface, [data-app-shell-main-surface], [class*=\"_MainContentSurface_\"])","tier":"L1","scope":"all","required":true},{"key":"left-panel","selector":"aside.app-shell-left-panel","tier":"L1","scope":"all","required":true},{"key":"header-tint","selector":"header:is(.app-header-tint, [data-app-shell-header-edge-scroll], [data-app-shell-titlebar], [class*=\"_Header_\"])","tier":"L1","scope":"all","required":true},{"key":"main-content-top-fade","selector":":is(.app-shell-main-content-top-fade, [data-app-shell-main-content-top-fade], [class*=\"_MainContentTopFade_\"])","tier":"L2","scope":"all","required":false},{"key":"home-icon","selector":"[data-testid=\"home-icon\"]","tier":"L2","scope":"home","required":false},{"key":"home-route","selector":":is([role=\"main\"]:has([data-testid=\"home-icon\"]), [class~=\"group/home-composer-layout\"])","tier":"L1","scope":"home","required":true},{"key":"home-route-css","selector":":is([role=\"main\"], [class~=\"group/home-composer-layout\"])","tier":"L1","scope":"home","required":true},{"key":"composer-chrome","selector":":is(.composer-surface-chrome, [data-composer-surface-variant][data-composer-radius-variant], [class*=\"_ComposerLayoutRoot_\"])","tier":"L2","scope":"home+thread","required":false},{"key":"composer-toolbar","selector":":is(.composer-toolbar, [data-composer-footer-responsive], [class*=\"_ComposerLayoutFooter_\"])","tier":"L2","scope":"home+thread","required":false},{"key":"home-utility","selector":"[class*=\"_homeUtilityBar_\"]","tier":"L2","scope":"home","required":false},{"key":"game-source","selector":"[data-feature=\"game-source\"]","tier":"L2","scope":"home","required":false},{"key":"home-suggestions","selector":".group\\/home-suggestions","tier":"L2","scope":"home","required":false},{"key":"project-selector","selector":".group\\/project-selector","tier":"L2","scope":"home config","required":false},{"key":"markdown","selector":"[class*=\"_markdown\"]","tier":"L2","scope":"thread","required":false},{"key":"thread-surface","selector":".thread-scroll-container","tier":"L2","scope":"thread","required":false},{"key":"thread-composer-fade","selector":":is(.thread-scroll-container .bg-gradient-to-t.from-token-main-surface-primary, .thread-scroll-container .bg-gradient-to-t.from-surface.via-surface, .thread-scroll-container .pointer-events-none.sticky.bottom-0 > .pointer-events-none.bg-gradient-to-t.from-surface, .thread-scroll-container [data-thread-scroll-footer=\"true\"] > .pointer-events-none.bg-surface)","tier":"L2","scope":"thread","required":false},{"key":"thread-composer-footer","selector":".thread-scroll-container > .pointer-events-none.absolute.bottom-0[class*=\"footer-\"][class*=\"shiftWithTranscript-\"]","tier":"L2","scope":"thread","required":false},{"key":"message","selector":":is([data-message-author-role], [data-local-conversation-user-anchor], [data-local-conversation-final-assistant])","tier":"L2","scope":"thread","required":false},{"key":"settings-panel","selector":"[data-settings-panel-slug=\"general-settings\"]","tier":"L2","scope":"settings","required":false},{"key":"appearance-radio","selector":"input[name=\"appearance-theme\"]","tier":"L2","scope":"settings","required":false},{"key":"overlay-menu","selector":"[role=\"menu\"]","tier":"L2","scope":"overlay","required":false},{"key":"overlay-dialog","selector":"[role=\"dialog\"]","tier":"L2","scope":"overlay","required":false},{"key":"overlay-popper","selector":"[data-radix-popper-content-wrapper]","tier":"L2","scope":"overlay","required":false},{"key":"assistant-prose","selector":":is([data-markdown-text-style=\"assistant-message\"], [data-message-author-role=\"assistant\"] [class*=\"_markdown\"], [data-local-conversation-final-assistant] [class*=\"_markdown\"]):not([data-message-author-role=\"user\"] *)","tier":"L2","scope":"thread","required":false},{"key":"thread-transcript","selector":":is([data-app-action-timeline-scroll], .thread-scroll-container)","tier":"L2","scope":"thread","required":false},{"key":"stream-busy","selector":":is([data-testid=\"stop-button\"], [data-testid=\"stop-generating-button\"], [data-streaming=\"true\"])","tier":"L2","scope":"thread","required":false},{"key":"composer-editor","selector":":is([data-codex-composer-root], [data-aurora-part=\"composer\"]) [contenteditable=\"true\"]","tier":"L2","scope":"home+thread","required":false},{"key":"sidebar-active-thread","selector":":is([data-app-action-sidebar-thread-active=\"true\"], [aria-current=\"page\"][href*=\"/thread/\"])","tier":"L2","scope":"thread","required":false},{"key":"sidebar-running-thread","selector":"[data-app-action-sidebar-thread-row] .motion-safe\\:animate-spin","tier":"L2","scope":"all","required":false},{"key":"glass-surface","selector":":is([class~=\"bg-token-dropdown-background\"], [role=\"menu\"], [role=\"listbox\"], [role=\"dialog\"], [data-slot=\"popover-content\"], [data-menu-material], [data-composer-overlay-floating-ui=\"true\"] > *)","tier":"L2","scope":"overlay","required":false}],"stableTestids":["app-shell-header-context-menu-surface","home-icon","theme-preview"]};
  const STATE_KEY = "__CODEX_AURORA_SKIN_STATE__";
  const DISABLED_KEY = "__CODEX_AURORA_SKIN_DISABLED__";
  const STYLE_REGISTRY_KEY = "__CODEX_AURORA_SKIN_STYLE_SHEETS__";
  const STYLE_ID = "codex-aurora-skin-style";
  const SHELL_ATTR = "data-dream-shell";
  const PART_ATTR = "data-aurora-part";
  const ROOT_ATTRS = [
    "data-aurora-skin", SHELL_ATTR,
    "data-dream-route", "data-dream-home-utility", "data-dream-shell-present",
    "data-dream-art-wide", "data-dream-art-safe", "data-dream-task-mode",
    "data-dream-art-safe-area", "data-dream-art-task-mode", "data-dream-art-aspect",
    "data-dream-art-ready",
    "data-aurora-glass", "data-aurora-panel-glass", "data-aurora-ring",
    "data-aurora-caret", "data-aurora-rainbow-text", "data-aurora-particle-color",
    "data-aurora-enhanced-effects",
  ];
  const LOCAL_MARKERS = {
    searchBand: "data-dream-search-band",
    searchInput: "data-dream-search-input",
    projectHost: "data-dream-project-host",
  };
  const NAVIGATION_RETRY_DELAYS = [64, 250, 1000, 2500];
  const VERSION = __AURORA_SKIN_VERSION_JSON__;
  const STYLE_REVISION = __AURORA_SKIN_STYLE_REVISION_JSON__;
  const PAYLOAD_REVISION = __AURORA_SKIN_PAYLOAD_REVISION_JSON__;
  const THEME = themeConfig && typeof themeConfig === "object" ? themeConfig : {};
  const ART = THEME.art && typeof THEME.art === "object" ? THEME.art : {};
  const EFFECTS = THEME.effects || {};
  const TEXT_EFFECT_TUNING = {"maxTrailLength":72,"trailOpacity":0.86,"trailDuration":220,"particleDuration":380,"fadeStep":110};
  const VISUAL = THEME.visual && typeof THEME.visual === "object" ? THEME.visual : {};
  const ART_METADATA = THEME.artMetadata && typeof THEME.artMetadata === "object"
    ? THEME.artMetadata : null;
  const ANALYSIS_CACHE_KEY = "__CODEX_AURORA_SKIN_ANALYSIS_CACHE__";
  const THEME_VARIABLES = [
    "--ds-bg", "--ds-panel", "--ds-panel-2", "--ds-green", "--ds-lime",
    "--ds-cyan", "--ds-purple", "--ds-text", "--ds-muted", "--ds-line",
    "--ds-bg-rgb", "--ds-panel-rgb", "--ds-panel-2-rgb", "--ds-accent-rgb",
    "--ds-accent-alt-rgb", "--ds-secondary-rgb", "--ds-highlight-rgb",
    "--ds-text-rgb", "--ds-muted-rgb", "--ds-line-rgb",
    "--ds-art-brightness", "--ds-art-overlay-opacity", "--ds-surface-opacity",
    "--ds-art-darken-opacity", "--ds-art-lighten-opacity",
    "--dream-art-focus-x", "--dream-art-focus-y", "--dream-art-position",
    "--aurora-skin-focus-x", "--aurora-skin-focus-y", "--aurora-skin-art-position",
    "--aurora-skin-project-prefix", "--aurora-skin-project-label",
    "--aurora-skin-art", "--aurora-glass-blur", "--aurora-rainbow-strength",
  ];
  const selectorByKey = new Map(SELECTOR_CONTRACT.selectors.map((entry) => [entry.key, entry]));
  const stableTestidSelector = (testid) => SELECTOR_CONTRACT.stableTestids?.includes(testid)
    ? `[data-testid="${testid}"]` : null;
  const installToken = {};
  const existingAnalysisCache = window[ANALYSIS_CACHE_KEY];
  const analysisCache = existingAnalysisCache && typeof existingAnalysisCache.get === "function" &&
    typeof existingAnalysisCache.set === "function" ? existingAnalysisCache : new Map();
  window[ANALYSIS_CACHE_KEY] = analysisCache;
  let artAnalysis = typeof THEME.artKey === "string" ? analysisCache.get(THEME.artKey) ?? null : null;
  let analysisTimer = null;
  let rootObserver = null;
  let bodyReadyHandler = null;
  let activePageObserver = null;
  let observedActivePage = null;
  let styleMode = null;
  let styleNode = null;
  let styleSheet = null;
  const markedNodes = new Map(Object.values(LOCAL_MARKERS)
    .map((attribute) => [attribute, new Set()]));
  const semanticParts = new Map();
  const navigationRetryTimers = new Set();
  let navigationGeneration = 0;
  const now = () => typeof performance === "object" && typeof performance.now === "function"
    ? performance.now() : Date.now();
  const metrics = {
    ensureCalls: 0,
    rootPasses: 0,
    routePasses: 0,
    layoutReads: 0,
    attributeWrites: 0,
    styleWrites: 0,
    styleRepairs: 0,
    navigationEvents: 0,
    safetyPasses: 0,
    analysisRuns: 0,
    analysisCacheHits: artAnalysis ? 1 : 0,
    firstEnsureMs: null,
    analysisMs: null,
  };

  const previous = window[STATE_KEY];
  if (typeof previous?.cleanup === "function") previous.cleanup();
  window[DISABLED_KEY] = false;

  const existingStyleRegistry = window[STYLE_REGISTRY_KEY];
  const styleRegistry = existingStyleRegistry instanceof Set ? existingStyleRegistry : new Set();
  window[STYLE_REGISTRY_KEY] = styleRegistry;
  const artUrl = (() => {
    const comma = artDataUrl.indexOf(",");
    const mime = /^data:([^;,]+)/.exec(artDataUrl)?.[1] || "image/png";
    const binary = atob(artDataUrl.slice(comma + 1));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return URL.createObjectURL(new Blob([bytes], { type: mime }));
  })();

  const cssString = (value) => JSON.stringify(String(value ?? ""));

  const setStyleProperty = (root, name, value) => {
    if (root.style.getPropertyValue(name) !== value) {
      root.style.setProperty(name, value);
      metrics.styleWrites += 1;
    }
  };

  const setAttribute = (root, name, value) => {
    const normalized = String(value);
    if (root.getAttribute(name) !== normalized) {
      root.setAttribute(name, normalized);
      metrics.attributeWrites += 1;
    }
  };

  const parseRgb = (value) => {
    if (!value || value === "transparent") return null;
    const hex = String(value).trim().match(/^#([0-9a-f]{6})$/i);
    if (hex) {
      const number = Number.parseInt(hex[1], 16);
      return { r: number >> 16, g: (number >> 8) & 255, b: number & 255 };
    }
    const m = String(value).match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i);
    if (!m) return null;
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const rgbString = (value) => {
    const rgb = parseRgb(value);
    return rgb ? `${Math.round(rgb.r)} ${Math.round(rgb.g)} ${Math.round(rgb.b)}` : null;
  };

  const rgbToHex = ({ r, g, b }) => `#${[r, g, b]
    .map((value) => clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0"))
    .join("")}`;

  const rgbToHsl = ({ r, g, b }) => {
    const values = [r, g, b].map((value) => value / 255);
    const max = Math.max(...values);
    const min = Math.min(...values);
    const lightness = (max + min) / 2;
    if (max === min) return { h: 0, s: 0, l: lightness };
    const delta = max - min;
    const saturation = lightness > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    let hue;
    if (max === values[0]) hue = (values[1] - values[2]) / delta + (values[1] < values[2] ? 6 : 0);
    else if (max === values[1]) hue = (values[2] - values[0]) / delta + 2;
    else hue = (values[0] - values[1]) / delta + 4;
    return { h: hue * 60, s: saturation, l: lightness };
  };

  const hslToRgb = ({ h, s, l }) => {
    const hue = ((h % 360) + 360) % 360 / 360;
    if (s === 0) {
      const neutral = Math.round(l * 255);
      return { r: neutral, g: neutral, b: neutral };
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const channel = (offset) => {
      let t = hue + offset;
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return { r: channel(1 / 3) * 255, g: channel(0) * 255, b: channel(-1 / 3) * 255 };
  };

  const detectShellAppearance = () => {
    const root = document.documentElement;
    if (root?.classList?.contains("electron-dark")) return "dark";
    if (root?.classList?.contains("electron-light")) return "light";
    const nativeTheme = root?.getAttribute("data-theme");
    if (nativeTheme === "dark" || nativeTheme === "light") return nativeTheme;
    try { return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; } catch {}
    return "light";
  };

  const makeAdaptivePalette = (sample, shell) => {
    const source = sample || { r: 108, g: 126, b: 136 };
    const hsl = rgbToHsl(source);
    const hue = hsl.s < 0.12 ? 214 : hsl.h;
    const saturation = clamp(hsl.s, 0.38, 0.72);
    const accent = hslToRgb({ h: hue, s: saturation, l: shell === "light" ? 0.42 : 0.66 });
    const accentAlt = hslToRgb({ h: hue + 12, s: saturation * 0.82, l: shell === "light" ? 0.52 : 0.73 });
    const secondary = hslToRgb({ h: hue - 24, s: saturation * 0.64, l: shell === "light" ? 0.56 : 0.62 });
    const highlight = hslToRgb({ h: hue + 24, s: saturation * 0.76, l: shell === "light" ? 0.36 : 0.58 });
    const neutral = (lightness, chroma = 0.08) => rgbToHex(hslToRgb({ h: hue, s: chroma, l: lightness }));
    return shell === "light" ? {
      background: neutral(0.965, 0.07),
      panel: neutral(0.987, 0.035),
      panelAlt: neutral(0.945, 0.09),
      accent: rgbToHex(accent),
      accentAlt: rgbToHex(accentAlt),
      secondary: rgbToHex(secondary),
      highlight: rgbToHex(highlight),
      text: neutral(0.13, 0.10),
      muted: neutral(0.42, 0.08),
      line: `rgba(${Math.round(accent.r)}, ${Math.round(accent.g)}, ${Math.round(accent.b)}, .24)`,
    } : {
      background: neutral(0.055, 0.045),
      panel: neutral(0.085, 0.04),
      panelAlt: neutral(0.125, 0.05),
      accent: rgbToHex(accent),
      accentAlt: rgbToHex(accentAlt),
      secondary: rgbToHex(secondary),
      highlight: rgbToHex(highlight),
      text: neutral(0.93, 0.025),
      muted: neutral(0.69, 0.03),
      line: `rgba(${Math.round(accent.r)}, ${Math.round(accent.g)}, ${Math.round(accent.b)}, .28)`,
    };
  };

  const resolvedShell = () => {
    if (THEME.appearance === "light" || THEME.appearance === "dark") return THEME.appearance;
    // Image luminance may tune accents and scrims, but auto appearance follows
    // Codex/ChatGPT (or the OS fallback) so a bright wallpaper cannot flip a
    // native dark session back to a light shell after analysis.
    return detectShellAppearance();
  };

  const applyTheme = (root, shell) => {
    const declaredColors = THEME.colors && typeof THEME.colors === "object" ? THEME.colors : {};
    const legacyPalette = THEME.palette && typeof THEME.palette === "object" ? THEME.palette : {};
    // macOS themes use the full `colors` contract; older Windows themes used
    // `palette.accent`. Accept both while keeping one renderer source.
    const colors = Object.keys(declaredColors).length ? declaredColors : legacyPalette;
    const hasExplicitKeyList = Array.isArray(THEME.explicitColorKeys);
    const explicit = new Set(hasExplicitKeyList ? THEME.explicitColorKeys : []);
    if (!hasExplicitKeyList && (THEME.colorMode === "explicit" || !Object.hasOwn(THEME, "colorMode"))) {
      for (const key of Object.keys(declaredColors)) explicit.add(key);
    }
    if (typeof legacyPalette.accent === "string") explicit.add("accent");
    const adaptive = makeAdaptivePalette(artAnalysis?.accentRgb, shell);
    const legacyLight = (THEME.appearance === undefined || THEME.appearance === "auto") && shell === "light";
    const structural = new Set(["background", "panel", "panelAlt", "text", "muted"]);
    const pick = (name) => {
      const allowExplicit = explicit.has(name) && !(legacyLight && structural.has(name));
      return allowExplicit && typeof colors[name] === "string" ? colors[name] : adaptive[name];
    };
    const accent = pick("accent");
    const accentAlt = explicit.has("accentAlt") ? pick("accentAlt") : (explicit.has("accent") ? accent : adaptive.accentAlt);
    const variables = {
      "--ds-bg": pick("background"),
      "--ds-panel": pick("panel"),
      "--ds-panel-2": pick("panelAlt"),
      "--ds-green": accent,
      "--ds-lime": accentAlt,
      "--ds-cyan": pick("secondary"),
      "--ds-purple": pick("highlight"),
      "--ds-text": pick("text"),
      "--ds-muted": pick("muted"),
      "--ds-line": explicit.has("line") && typeof colors.line === "string" ? colors.line : adaptive.line,
    };

    for (const [name, value] of Object.entries(variables)) {
      if (typeof value === "string" && value) setStyleProperty(root, name, value);
    }
    const rgbVariables = {
      "--ds-bg-rgb": variables["--ds-bg"],
      "--ds-panel-rgb": variables["--ds-panel"],
      "--ds-panel-2-rgb": variables["--ds-panel-2"],
      "--ds-accent-rgb": variables["--ds-green"],
      "--ds-accent-alt-rgb": variables["--ds-lime"],
      "--ds-secondary-rgb": variables["--ds-cyan"],
      "--ds-highlight-rgb": variables["--ds-purple"],
      "--ds-text-rgb": variables["--ds-text"],
      "--ds-muted-rgb": variables["--ds-muted"],
      "--ds-line-rgb": variables["--ds-line"],
    };
    for (const [name, value] of Object.entries(rgbVariables)) {
      const rgb = rgbString(value);
      if (rgb) setStyleProperty(root, name, rgb);
    }
    // 图片参数只作用于背景层；界面底色强度只改变面板透明度，不影响文字和图标。
    const safeVisual = shell === "dark"
      ? { brightness: 0.62, overlayOpacity: 0.28, surfaceOpacity: 0.78 }
      : { brightness: 0.90, overlayOpacity: 0.32, surfaceOpacity: 0.65 };
    const requestedVisual = VISUAL[shell] && typeof VISUAL[shell] === "object"
      ? VISUAL[shell] : {};
    const brightnessValue = Number(requestedVisual.brightness);
    const overlayValue = Number(requestedVisual.overlayOpacity);
    const surfaceValue = Number(requestedVisual.surfaceOpacity);
    const brightness = clamp(
      Number.isFinite(brightnessValue) ? brightnessValue : safeVisual.brightness,
      0.35,
      1.20,
    );
    const overlayOpacity = clamp(
      Number.isFinite(overlayValue) ? overlayValue : safeVisual.overlayOpacity,
      shell === "light" ? 0.32 : 0,
      0.70,
    );
    const surfaceOpacity = clamp(
      Number.isFinite(surfaceValue) ? surfaceValue : safeVisual.surfaceOpacity,
      shell === "light" ? 0.60 : 0.20,
      1,
    );
    setStyleProperty(root, "--ds-art-brightness", brightness.toFixed(2));
    setStyleProperty(root, "--ds-art-overlay-opacity", overlayOpacity.toFixed(2));
    setStyleProperty(root, "--ds-surface-opacity", surfaceOpacity.toFixed(2));
    // body 背景无法单独使用 filter，宽图模式用等效的明暗混合层补偿。
    setStyleProperty(root, "--ds-art-darken-opacity", Math.max(0, 1 - brightness).toFixed(2));
    setStyleProperty(
      root,
      "--ds-art-lighten-opacity",
      Math.min(0.18, Math.max(0, brightness - 1) * 0.90).toFixed(2),
    );
    setStyleProperty(root, "--aurora-skin-project-prefix", cssString(THEME.projectPrefix || "选择项目 · "));
    setStyleProperty(root, "--aurora-skin-project-label", cssString(THEME.projectLabel || "◉  选择项目"));
  };

  const applyArtMetadata = (root) => {
    const profile = artAnalysis || ART_METADATA;
    const inferredSafe = profile?.safeArea || "center";
    const safeArea = ART.safeArea && ART.safeArea !== "auto" ? ART.safeArea : inferredSafe;
    const canonicalSafe = ["left", "right", "center", "none"].includes(safeArea)
      ? safeArea : "center";
    const focusX = typeof ART.focusX === "number" ? ART.focusX
      : profile?.focusX ?? (safeArea === "left" ? 0.72 : safeArea === "right" ? 0.28 : 0.5);
    const focusY = typeof ART.focusY === "number" ? ART.focusY : profile?.focusY ?? 0.5;
    const taskMode = ART.taskMode && ART.taskMode !== "auto"
      ? ART.taskMode : profile?.taskMode || "ambient";
    const wide = profile?.wide || false;
    const aspect = profile?.aspect || "unknown";
    const focusXValue = `${(clamp(focusX, 0, 1) * 100).toFixed(2)}%`;
    const focusYValue = `${(clamp(focusY, 0, 1) * 100).toFixed(2)}%`;

    setAttribute(root, "data-dream-art-wide", wide ? "true" : "false");
    setAttribute(root, "data-dream-art-safe", canonicalSafe);
    setAttribute(root, "data-dream-task-mode", taskMode);
    setAttribute(root, "data-dream-art-safe-area", safeArea);
    setAttribute(root, "data-dream-art-task-mode", taskMode);
    setAttribute(root, "data-dream-art-aspect", aspect);
    setAttribute(root, "data-dream-art-ready", artAnalysis ? "true" : "false");
    setStyleProperty(root, "--dream-art-focus-x", focusXValue);
    setStyleProperty(root, "--dream-art-focus-y", focusYValue);
    setStyleProperty(root, "--dream-art-position", `${focusXValue} ${focusYValue}`);
    setStyleProperty(root, "--aurora-skin-focus-x", focusXValue);
    setStyleProperty(root, "--aurora-skin-focus-y", focusYValue);
    setStyleProperty(root, "--aurora-skin-art-position", `${focusXValue} ${focusYValue}`);
  };

  const analyzeArt = () => new Promise((resolve) => {
    const startedAt = now();
    metrics.analysisRuns += 1;
    if (typeof window.Image !== "function" || !document?.createElement) {
      metrics.analysisMs = Number((now() - startedAt).toFixed(3));
      resolve(null);
      return;
    }
    const image = new window.Image();
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (analysisTimer) clearTimeout(analysisTimer);
      analysisTimer = null;
      metrics.analysisMs = Number((now() - startedAt).toFixed(3));
      resolve(value);
    };
    analysisTimer = setTimeout(() => finish(null), 6000);
    image.onerror = () => finish(null);
    image.onload = () => {
      try {
        const ratio = image.naturalWidth / image.naturalHeight;
        if (!Number.isFinite(ratio) || ratio <= 0) throw new Error("Invalid image dimensions");
        const maxDimension = 96;
        const width = Math.max(16, Math.round(ratio >= 1 ? maxDimension : maxDimension * ratio));
        const height = Math.max(16, Math.round(ratio >= 1 ? maxDimension / ratio : maxDimension));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext?.("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas is unavailable");
        context.drawImage(image, 0, 0, width, height);
        const data = context.getImageData(0, 0, width, height).data;
        const samples = new Array(width * height);
        const bins = Array.from({ length: 24 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }));
        let lightTotal = 0;
        let count = 0;

        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            const offset = (y * width + x) * 4;
            if (data[offset + 3] < 32) continue;
            const rgb = { r: data[offset], g: data[offset + 1], b: data[offset + 2] };
            const light = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
            const hsl = rgbToHsl(rgb);
            samples[y * width + x] = { light, saturation: hsl.s };
            lightTotal += light;
            count += 1;
            if (hsl.s >= 0.16 && hsl.l >= 0.16 && hsl.l <= 0.86) {
              const bin = bins[Math.min(23, Math.floor(hsl.h / 15))];
              const weight = hsl.s * (1 - Math.abs(hsl.l - 0.52) * 0.85);
              bin.weight += weight;
              bin.r += rgb.r * weight;
              bin.g += rgb.g * weight;
              bin.b += rgb.b * weight;
            }
          }
        }
        if (!count) throw new Error("Image has no visible pixels");
        const brightness = lightTotal / count;
        const information = (start, end) => {
          let total = 0;
          let totalSquared = 0;
          let edges = 0;
          let edgeCount = 0;
          let pixels = 0;
          for (let y = 0; y < height; y += 1) {
            for (let x = start; x < end; x += 1) {
              const sample = samples[y * width + x];
              if (!sample) continue;
              total += sample.light;
              totalSquared += sample.light * sample.light;
              pixels += 1;
              const previous = x > start ? samples[y * width + x - 1] : null;
              const above = y > 0 ? samples[(y - 1) * width + x] : null;
              if (previous) { edges += Math.abs(sample.light - previous.light); edgeCount += 1; }
              if (above) { edges += Math.abs(sample.light - above.light); edgeCount += 1; }
            }
          }
          const mean = pixels ? total / pixels : 0;
          const variance = pixels ? Math.max(0, totalSquared / pixels - mean * mean) : 1;
          return Math.sqrt(variance) * 0.58 + (edgeCount ? edges / edgeCount : 1) * 0.42;
        };
        const zoneWidth = Math.max(1, Math.floor(width * 0.38));
        const leftInformation = information(0, zoneWidth);
        const rightInformation = information(width - zoneWidth, width);
        let safeArea = "center";
        if (leftInformation < rightInformation * 0.86) safeArea = "left";
        else if (rightInformation < leftInformation * 0.86) safeArea = "right";

        let saliencyTotal = 0;
        let saliencyX = 0;
        let saliencyY = 0;
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            const sample = samples[y * width + x];
            if (!sample) continue;
            const previous = x > 0 ? samples[y * width + x - 1] : null;
            const above = y > 0 ? samples[(y - 1) * width + x] : null;
            const edge = (previous ? Math.abs(sample.light - previous.light) : 0) +
              (above ? Math.abs(sample.light - above.light) : 0);
            const weight = 0.01 + Math.abs(sample.light - brightness) * 0.48 +
              sample.saturation * 0.34 + edge * 0.28;
            saliencyTotal += weight;
            saliencyX += (x + 0.5) / width * weight;
            saliencyY += (y + 0.5) / height * weight;
          }
        }
        let focusX = saliencyTotal ? saliencyX / saliencyTotal : 0.5;
        let focusY = saliencyTotal ? saliencyY / saliencyTotal : 0.5;
        if (safeArea === "left") focusX = Math.max(0.64, focusX);
        if (safeArea === "right") focusX = Math.min(0.36, focusX);
        focusX = clamp(focusX, 0.12, 0.88);
        focusY = clamp(focusY, 0.18, 0.82);

        const accentBin = bins.reduce((best, candidate) => candidate.weight > best.weight ? candidate : best, bins[0]);
        const accentRgb = accentBin.weight > 0 ? {
          r: accentBin.r / accentBin.weight,
          g: accentBin.g / accentBin.weight,
          b: accentBin.b / accentBin.weight,
        } : null;
        const aspect = ratio >= 2.25 ? "ultrawide" : ratio >= 1.45 ? "wide"
          : ratio >= 1.08 ? "landscape" : ratio >= 0.9 ? "square" : "portrait";
        finish({
          width: image.naturalWidth,
          height: image.naturalHeight,
          ratio,
          // 与 aspect=wide 使用同一阈值，避免横图被错误降级为局部背景。
          wide: ratio >= 1.45,
          aspect,
          brightness,
          shell: brightness >= 0.58 ? "light" : "dark",
          safeArea,
          focusX,
          focusY,
          taskMode: ratio >= 2.25 ? "banner" : "ambient",
          accentRgb,
        });
      } catch {
        finish(null);
      }
    };
    image.src = artUrl;
  });

  const installStyle = () => {
    try {
      if (!("adoptedStyleSheets" in document) || typeof CSSStyleSheet !== "function") {
        throw new Error("Constructable stylesheets are unavailable");
      }
      const sheet = new CSSStyleSheet();
      if (typeof sheet.replaceSync !== "function") throw new Error("replaceSync is unavailable");
      sheet.replaceSync(cssText);
      const retained = [...document.adoptedStyleSheets]
        .filter((candidate) => !styleRegistry.has(candidate));
      document.adoptedStyleSheets = [...retained, sheet];
      styleRegistry.clear();
      styleRegistry.add(sheet);
      document.getElementById(STYLE_ID)?.remove();
      styleSheet = sheet;
      styleMode = "adopted";
      return;
    } catch {
      styleSheet = null;
    }

    styleNode = document.getElementById(STYLE_ID) || document.createElement("style");
    styleNode.id = STYLE_ID;
    styleNode.textContent = cssText;
    if (!styleNode.parentElement) (document.head || document.documentElement).appendChild(styleNode);
    styleMode = "style";
  };

  const ensureStyle = () => {
    if (styleMode === "adopted" && styleSheet) {
      const current = [...document.adoptedStyleSheets];
      if (!current.includes(styleSheet)) {
        document.adoptedStyleSheets = [...current, styleSheet];
        metrics.styleRepairs += 1;
      }
      return;
    }
    if (styleNode && document.getElementById(STYLE_ID) !== styleNode) {
      document.getElementById(STYLE_ID)?.remove();
      (document.head || document.documentElement).appendChild(styleNode);
      metrics.styleRepairs += 1;
    }
  };

  installStyle();

  const applyRootState = (root) => {
    metrics.rootPasses += 1;
    ensureStyle();
    const shell = resolvedShell();
    setAttribute(root, "data-aurora-skin", "active");
    setAttribute(root, SHELL_ATTR, shell);
    setStyleProperty(root, "--aurora-skin-art", EFFECTS.wallpaper === false ? "none" : 'url("' + artUrl + '")');
    setAttribute(root, "data-aurora-glass", EFFECTS.glass === false ? "off" : "on");
    setAttribute(root, "data-aurora-panel-glass", EFFECTS.panelGlass === false ? "off" : "on");
    setAttribute(root, "data-aurora-ring", EFFECTS.threadRing || "soft");
    setAttribute(root, "data-aurora-caret", EFFECTS.inputCaret ? "on" : "off");
    setAttribute(root, "data-aurora-rainbow-text", EFFECTS.rainbowText ? "on" : "off");
    setAttribute(root, "data-aurora-particle-color", EFFECTS.particlesColor || "theme");
    if (TEXT_EFFECT_TUNING) setAttribute(root, "data-aurora-enhanced-effects", "true");
    setStyleProperty(root, "--aurora-glass-blur", (EFFECTS.glassBlur ?? 14) + "px");
    setStyleProperty(root, "--aurora-rainbow-strength", (EFFECTS.rainbowStrength ?? 70) + "%");
    applyTheme(root, shell);
    applyArtMetadata(root);
    return shell;
  };

  const selectorHit = (key) => {
    const selector = selectorByKey.get(key)?.selector;
    if (!selector) return false;
    return Boolean(queryOne(selector));
  };

  const stableTestidHit = (testid) => {
    const selector = stableTestidSelector(testid);
    if (!selector) return false;
    return Boolean(queryOne(selector));
  };

  const queryAll = (selector) => {
    try { return [...document.querySelectorAll(selector)]; } catch { return []; }
  };

  const isVisible = (node) => {
    if (typeof node.checkVisibility === "function") {
      return node.checkVisibility({ visibilityProperty: true });
    }
    for (let current = node; current; current = current.parentElement) {
      const style = getComputedStyle(current);
      if (style.display === "none" || style.visibility === "hidden" || style.visibility === "collapse") return false;
    }
    return true;
  };

  // 含隐藏路由的版本只对候选节点检查可见性。
  const queryOne = (selector) => queryAll(selector).find(isVisible) || null;
  const textEffects = typeof installTextEffects === "function"
    ? installTextEffects(EFFECTS, selectorByKey, isVisible, TEXT_EFFECT_TUNING) : null;

  const selectorNode = (key) => {
    const selector = selectorByKey.get(key)?.selector;
    return selector ? queryOne(selector) : null;
  };

  // 语义标记只作为样式回退，不参与 doctor/verifier 的原生结构判级，
  // 避免注入器用自己写入的属性制造“验证成功”。
  const reconcilePart = (part, nextNode) => {
    const previousNode = semanticParts.get(part) || null;
    if (previousNode && previousNode !== nextNode && previousNode.getAttribute?.(PART_ATTR) === part) {
      previousNode.removeAttribute?.(PART_ATTR);
    }
    if (nextNode) {
      if (nextNode.getAttribute?.(PART_ATTR) !== part) {
        nextNode.setAttribute?.(PART_ATTR, part);
        metrics.attributeWrites += 1;
      }
      semanticParts.set(part, nextNode);
    } else {
      semanticParts.delete(part);
    }
  };

  const refreshSemanticParts = () => {
    const main = selectorNode("shell-main") || queryOne('main, [role="main"]');
    const sidebar = selectorNode("left-panel");
    const header = selectorNode("header-tint") ||
      queryOne("header[data-app-shell-header-edge-scroll], header[data-app-shell-application-menu-bar]");
    let composer = selectorNode("composer-chrome");
    if (!composer) {
      const input = queryOne('[data-codex-composer="true"], [role="textbox"], textarea, [contenteditable="true"]');
      composer = input?.closest?.(':is(.composer-surface-chrome, [data-composer-surface-variant][data-composer-radius-variant], [class*="_ComposerLayoutRoot_"])') || null;
    }
    const toolbarSelector = selectorByKey.get("composer-toolbar")?.selector;
    const toolbar = composer && toolbarSelector
      ? (() => { try { return composer.querySelector?.(toolbarSelector) || null; } catch { return null; } })()
      : null;

    reconcilePart("main", main);
    reconcilePart("sidebar", sidebar);
    reconcilePart("header", header);
    reconcilePart("composer", composer);
    reconcilePart("composer-toolbar", toolbar);
  };

  const reconcileMarker = (attribute, nextNodes) => {
    const previousNodes = markedNodes.get(attribute);
    const next = new Set(nextNodes);
    for (const node of previousNodes) {
      if (!next.has(node)) node.removeAttribute?.(attribute);
    }
    for (const node of next) {
      if (node.getAttribute?.(attribute) !== "true") {
        node.setAttribute?.(attribute, "true");
        metrics.attributeWrites += 1;
      }
    }
    markedNodes.set(attribute, next);
  };

  const refreshLocalMarkers = (baseState) => {
    const searchBands = new Set();
    const searchInputs = new Set();
    if (baseState !== "home") {
      for (const input of queryAll('input[type="text"]')) {
        const directHost = input.parentElement;
        if (directHost?.matches?.("div.no-drag")) searchInputs.add(directHost);
        const stickyHost = input.closest?.("div.sticky");
        if (stickyHost) searchBands.add(stickyHost);
      }
    }

    const projectHosts = new Set();
    if (baseState === "home") {
      const projectSelector = selectorByKey.get("project-selector")?.selector;
      for (const project of projectSelector ? queryAll(projectSelector) : []) {
        const fadeMask = project.closest?.(".horizontal-scroll-fade-mask");
        const host = fadeMask?.parentElement;
        if (host?.matches?.("div")) projectHosts.add(host);
      }
    }

    reconcileMarker(LOCAL_MARKERS.searchBand, searchBands);
    reconcileMarker(LOCAL_MARKERS.searchInput, searchInputs);
    reconcileMarker(LOCAL_MARKERS.projectHost, projectHosts);
  };

  const scopeMatches = (scope, baseState, overlay) => {
    const active = new Set([baseState]);
    if (baseState !== "settings") active.add("all");
    if (overlay) active.add("overlay");
    const tokens = String(scope || "all").toLowerCase().match(/[a-z]+/g) || ["all"];
    return tokens.some((token) => token !== "config" && active.has(token));
  };

  const detectScope = () => {
    const overlay = selectorHit("overlay-menu") || selectorHit("overlay-dialog") ||
      selectorHit("overlay-popper");
    let baseState = "unknown";
    if (selectorHit("settings-panel") || selectorHit("appearance-radio") ||
      stableTestidHit("theme-preview")) baseState = "settings";
    else if (selectorHit("home-route")) baseState = "home";
    else if (selectorHit("shell-main") || queryOne('main, [role="main"]')) baseState = "thread";
    const missingL1 = SELECTOR_CONTRACT.selectors
      .filter((entry) => entry.tier === "L1" && entry.required &&
        scopeMatches(entry.scope, baseState, overlay) && !selectorHit(entry.key))
      .map((entry) => entry.key);
    return {
      state: overlay ? "overlay" : baseState,
      baseState,
      overlay,
      // Settings replaces (or partially replaces) the app shell on macOS and
      // can retain a shell on Windows.  It is therefore always an L0 scope;
      // never treat the absence of the home/thread L1 anchors as a failure.
      level: baseState === "settings" || baseState === "unknown" || missingL1.length ? "L0" : "L1",
      missingL1,
    };
  };

  const refreshScope = () => {
    metrics.routePasses += 1;
    refreshSemanticParts();
    if (activePageObserver) {
      // 新版可在工作区内替换页面，或保留页面并翻转活动标记。
      const activePage = semanticParts.get("main")?.closest?.("[data-app-shell-active-page]") ?? null;
      if (activePage !== observedActivePage) {
        activePageObserver.disconnect();
        observedActivePage = activePage;
        const workspace = activePage?.parentElement;
        if (workspace?.matches?.("[data-app-shell-workspace]")) {
          activePageObserver.observe(workspace, { childList: true });
        }
        if (activePage) activePageObserver.observe(activePage, {
          attributes: true,
          attributeFilter: ["data-app-shell-active-page"],
        });
      }
    }
    const scope = detectScope();
    const root = document.documentElement;
    if (root) {
      setAttribute(root, "data-dream-route", scope.baseState);
      setAttribute(root, "data-dream-home-utility",
        scope.baseState === "home" && selectorHit("home-utility") ? "true" : "false");
      setAttribute(root, "data-dream-shell-present", semanticParts.has("main") ? "true" : "false");
    }
    refreshLocalMarkers(scope.baseState);
    const main = semanticParts.get("main");
    textEffects?.bind(scope.baseState === "home" || scope.baseState === "thread"
      ? main || null : null);
    const state = window[STATE_KEY];
    if (state?.installToken === installToken) state.scope = scope;
    return scope;
  };

  const ensure = ({ root: rootPass = true, scope: scopePass = false } = {}) => {
    if (window[DISABLED_KEY]) return;
    const root = document.documentElement;
    if (!root) return;
    metrics.ensureCalls += 1;
    if (rootPass) applyRootState(root);
    if (scopePass) refreshScope();
  };

  const cleanup = () => {
    const state = window[STATE_KEY];
    if (state?.installToken !== installToken) return false;
    window[DISABLED_KEY] = true;
    textEffects?.dispose();
    const root = document.documentElement;
    for (const name of ROOT_ATTRS) root?.removeAttribute(name);
    for (const attribute of [...(root?.attributes || [])]) {
      if (attribute.name.startsWith("data-dream-")) root.removeAttribute(attribute.name);
    }
    for (const name of THEME_VARIABLES) root?.style.removeProperty(name);
    for (const property of [...(root?.style || [])]) {
      if (property.startsWith("--dream-") || property.startsWith("--ds-")) {
        root.style.removeProperty(property);
      }
    }
    state?.rootObserver?.disconnect();
    activePageObserver?.disconnect();
    if (bodyReadyHandler && typeof document.removeEventListener === "function") {
      document.removeEventListener("DOMContentLoaded", bodyReadyHandler);
    }
    if (state?.timer) clearInterval(state.timer);
    if (state?.scheduler?.timeout) clearTimeout(state.scheduler.timeout);
    for (const timer of navigationRetryTimers) clearTimeout(timer);
    navigationRetryTimers.clear();
    navigationGeneration += 1;
    for (const [attribute, nodes] of markedNodes) {
      for (const node of nodes) node.removeAttribute?.(attribute);
      markedNodes.set(attribute, new Set());
    }
    for (const [part, node] of semanticParts) {
      if (node.getAttribute?.(PART_ATTR) === part) node.removeAttribute?.(PART_ATTR);
    }
    semanticParts.clear();
    if (analysisTimer) clearTimeout(analysisTimer);
    if (state?.mediaHandler && state?.mediaQuery) {
      try { state.mediaQuery.removeEventListener("change", state.mediaHandler); } catch {}
    }
    if (state?.navigationHandler && state?.navigation) {
      try { state.navigation.removeEventListener("navigate", state.navigationHandler); } catch {}
    }
    if (styleSheet) {
      try {
        document.adoptedStyleSheets = [...document.adoptedStyleSheets]
          .filter((candidate) => candidate !== styleSheet);
      } catch {}
      styleRegistry.delete(styleSheet);
    }
    styleNode?.remove();
    if (document.getElementById(STYLE_ID) === styleNode) document.getElementById(STYLE_ID)?.remove();
    if (styleRegistry.size === 0) delete window[STYLE_REGISTRY_KEY];
    if (state?.artUrl) URL.revokeObjectURL(state.artUrl);
    delete window[STATE_KEY];
    return true;
  };

  const scheduler = { timeout: null, root: false, scope: false };
  const flushScheduledEnsure = () => {
    if (scheduler.timeout) clearTimeout(scheduler.timeout);
    scheduler.timeout = null;
    const pending = { root: scheduler.root, scope: scheduler.scope };
    scheduler.root = false;
    scheduler.scope = false;
    ensure(pending);
  };
  const scheduleEnsure = ({ root = false, scope = false } = {}, delay = 64) => {
    scheduler.root ||= root;
    scheduler.scope ||= scope;
    if (scheduler.timeout) return;
    scheduler.timeout = setTimeout(flushScheduledEnsure, delay);
  };
  if (typeof MutationObserver === "function") {
    rootObserver = new MutationObserver(() => scheduleEnsure({ root: true }));
    activePageObserver = new MutationObserver(() => scheduleEnsure({ scope: true }));
  }

  let mediaQuery = null;
  let mediaHandler = null;
  try {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    mediaHandler = () => scheduleEnsure({ root: true });
  } catch {}

  const navigationApi = window.navigation && typeof window.navigation.addEventListener === "function"
    ? window.navigation : null;
  const navigationHandler = navigationApi ? () => {
    metrics.navigationEvents += 1;
    textEffects?.reset();
    navigationGeneration += 1;
    const generation = navigationGeneration;
    for (const timer of navigationRetryTimers) clearTimeout(timer);
    navigationRetryTimers.clear();
    for (const delay of NAVIGATION_RETRY_DELAYS) {
      const timer = setTimeout(() => {
        navigationRetryTimers.delete(timer);
        const state = window[STATE_KEY];
        if (state?.installToken !== installToken || window[DISABLED_KEY] ||
          generation !== navigationGeneration) return;
        ensure({ root: false, scope: true });
      }, delay);
      navigationRetryTimers.add(timer);
    }
  } : null;

  window[STATE_KEY] = {
    ensure,
    cleanup,
    rootObserver,
    timer: null,
    scheduler,
    mediaQuery,
    mediaHandler,
    navigation: navigationApi,
    navigationHandler,
    navigationRetryTimers,
    artUrl,
    installToken,
    styleMode,
    styleNode,
    styleSheet,
    styleRevision: STYLE_REVISION,
    analysis: artAnalysis,
    artMetadata: ART_METADATA,
    scope: null,
    selectorsSchema: SELECTOR_CONTRACT.schema,
    metrics,
    version: VERSION,
    themeId: THEME.id || "custom",
    revision: PAYLOAD_REVISION,
    detectShellAppearance,
  };
  const firstEnsureStartedAt = now();
  const initialScope = refreshScope();
  ensure({ root: true });
  metrics.firstEnsureMs = Number((now() - firstEnsureStartedAt).toFixed(3));

  if (rootObserver) {
    const observeAttributes = (node) => {
      if (!node) return;
      rootObserver.observe(node, {
        attributes: true,
        attributeFilter: ["class", "data-theme", "data-appearance", "data-color-mode"],
      });
    };
    observeAttributes(document.documentElement);
    if (document.body) observeAttributes(document.body);
    else if (typeof document.addEventListener === "function") {
      bodyReadyHandler = () => {
        if (!window[DISABLED_KEY]) observeAttributes(document.body);
      };
      document.addEventListener("DOMContentLoaded", bodyReadyHandler, { once: true });
    }
  }
  const timer = setInterval(() => {
    metrics.safetyPasses += 1;
    ensure({ root: true, scope: true });
  }, 30000);
  window[STATE_KEY].timer = timer;
  if (mediaHandler && mediaQuery && typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", mediaHandler);
  }
  if (navigationHandler && navigationApi) {
    navigationApi.addEventListener("navigate", navigationHandler);
  }
  const analysisPromise = artAnalysis ? Promise.resolve(null) : analyzeArt();
  window[STATE_KEY].analysisTimer = analysisTimer;
  analysisPromise.then((analysis) => {
    const state = window[STATE_KEY];
    if (!analysis || state?.installToken !== installToken || window[DISABLED_KEY]) return;
    artAnalysis = analysis;
    state.analysis = analysis;
    if (typeof THEME.artKey === "string") {
      analysisCache.set(THEME.artKey, analysis);
      while (analysisCache.size > 8) analysisCache.delete(analysisCache.keys().next().value);
    }
    ensure({ root: true });
  }).catch(() => {});
  return {
    installed: true,
    version: VERSION,
    themeId: THEME.id || "custom",
    revision: PAYLOAD_REVISION,
    shell: resolvedShell(),
    scope: initialScope,
    styleMode,
    analysis: artAnalysis,
  };
})(__AURORA_SKIN_CSS_JSON__, __AURORA_SKIN_ART_JSON__, __AURORA_SKIN_THEME_JSON__)
