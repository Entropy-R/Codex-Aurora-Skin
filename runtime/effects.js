// 只观察当前可见页面，装饰层独立于 Codex 的正文与编辑器。
function installTextEffects(effects, selectors, visible, {
  maxTrailLength = 240,
  trailOpacity = .65,
  trailDuration = 150,
  particleDuration = 280,
  fadeStep = 75,
} = {}) {
  const userEnabled = effects.inputTrail || effects.inputParticles;
  const streamEnabled = effects.streamCursor || effects.streamTrail ||
    effects.streamFade || effects.streamParticles;
  if (!userEnabled && !streamEnabled) return null;

  const caretSelector = selectors.get("composer-editor").selector;
  const replySelector = selectors.get("assistant-prose").selector;
  const timelineSelector = selectors.get("thread-transcript").selector;
  const busySelector = selectors.get("stream-busy").selector;
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController();
  const listen = (target, type, handler) => target.addEventListener(type, handler, {
    signal: abort.signal, capture: true, passive: true,
  });
  const highlightName = "aurora-new-text";
  const highlights = window.CSS?.highlights;
  let page = null;
  let timeline = null;
  let reply = null;
  let text = "";
  let busy = false;
  let streaming = false;
  let frame = 0;
  let idleTimer = 0;
  let fadeTimer = 0;
  let layer = null;
  let cursor = null;
  let userPoint = null;
  let streamPoint = null;
  let inputJump = false;
  let inputBurst = false;
  let composing = false;
  let lastCompositionEnd = -Infinity;
  let streamDirty = false;
  let replyDirty = true;
  let checkBusy = true;
  let lastBurst = -Infinity;

  function decoration(kind, source) {
    if (!layer) {
      layer = document.createElement("div");
      layer.setAttribute("data-aurora-text-effects", "");
      layer.setAttribute("aria-hidden", "true");
      document.body.append(layer);
    }
    const node = document.createElement("span");
    node.setAttribute("data-aurora-decoration", kind);
    if (source) node.setAttribute("data-aurora-source", source);
    layer.append(node);
    return node;
  }

  function animate(node, frames, duration) {
    node.animate(frames, { duration, easing: "ease-out", fill: "both" })
      .finished.then(() => node.remove(), () => node.remove());
  }

  function samePoint(a, b) {
    return a && b && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
  }

  function tail(from, to, minDistance, source) {
    if (media.matches || !from || !to) return;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < minDistance || length > 240) return;
    const node = decoration("trail", source);
    // 缩短的拖尾靠近新光标，避免把整段跳跃画成横线。
    const width = Math.min(length, maxTrailLength);
    const offset = (length - width) / length;
    const x = from.x + dx * offset;
    const y = from.y + dy * offset;
    node.style.width = width + "px";
    node.style.transform = "translate(" + x + "px," + y + "px) rotate(" +
      Math.atan2(dy, dx) + "rad)";
    animate(node, [{ opacity: trailOpacity }, { opacity: 0 }], trailDuration);
  }

  function burst(point, source) {
    if (!point || media.matches || performance.now() - lastBurst < 80) return;
    lastBurst = performance.now();
    for (let i = 0; i < 4; i++) {
      const node = decoration("particle", source);
      node.style.left = point.x + "px";
      node.style.top = point.y + "px";
      const angle = (i + Math.random()) * Math.PI / 2;
      const distance = 10 + Math.random() * 14;
      animate(node, [
        { transform: "translate(0,0)", opacity: .9 },
        { transform: "translate(" + Math.cos(angle) * distance + "px," +
          Math.sin(angle) * distance + "px)", opacity: 0 },
      ], particleDuration);
    }
  }

  function removeFade() {
    clearTimeout(fadeTimer);
    fadeTimer = 0;
    highlights?.delete(highlightName);
    document.documentElement.style.removeProperty("--aurora-reveal-color");
  }

  function fade(start, next) {
    if (!effects.streamFade || media.matches || !highlights || typeof window.Highlight !== "function") return;
    const ranges = [];
    const walker = document.createTreeWalker(next, NodeFilter.SHOW_TEXT);
    let offset = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const end = offset + node.length;
      if (end > start && !node.parentElement?.closest("a, code, pre, button, [role='button']")) {
        const range = document.createRange();
        range.setStart(node, Math.max(0, start - offset));
        range.setEnd(node, node.length);
        ranges.push(range);
      }
      offset = end;
    }
    if (!ranges.length) return;
    removeFade();
    const highlight = new window.Highlight(...ranges.slice(-24));
    // 新字使用短暂的分级淡入，Range 不会改写应用的 DOM 或选区。
    const root = document.documentElement;
    highlights.set(highlightName, highlight);
    root.style.setProperty("--aurora-reveal-color", "rgb(var(--ds-text-rgb) / .45)");
    fadeTimer = setTimeout(() => {
      root.style.setProperty("--aurora-reveal-color", "rgb(var(--ds-text-rgb) / .8)");
      fadeTimer = setTimeout(removeFade, fadeStep);
    }, fadeStep);
  }

  function pointAt(range, viewport) {
    const box = range.getClientRects()[0];
    if (!box?.height) return null;
    const clip = viewport.getBoundingClientRect();
    const y = box.top + box.height / 2;
    if (box.left < Math.max(0, clip.left) || box.left > Math.min(window.innerWidth, clip.right) ||
        y < Math.max(0, clip.top) || y > Math.min(window.innerHeight, clip.bottom)) return null;
    return { x: box.left, y, height: box.height };
  }

  function replyPoint() {
    if (!reply || !timeline) return null;
    const walker = document.createTreeWalker(reply, NodeFilter.SHOW_TEXT);
    walker.currentNode = reply;
    // 从尾部查找最后一段非空正文，跳过异步附加的空节点。
    let node = null;
    for (let next = walker.lastChild(); next; next = walker.previousNode()) {
      if (next.data.trim()) {
        node = next;
        break;
      }
    }
    if (!node) return null;
    const range = document.createRange();
    range.setStart(node, node.length);
    range.collapse(true);
    return pointAt(range, timeline);
  }

  function stopStream() {
    clearTimeout(idleTimer);
    idleTimer = 0;
    streaming = false;
    streamPoint = null;
    cursor?.remove();
    cursor = null;
    reply?.removeAttribute("data-aurora-revealing");
    removeFade();
    layer?.querySelectorAll("[data-aurora-source='stream']").forEach((node) => node.remove());
  }

  function nativeBusy() {
    return [...(page?.querySelectorAll(busySelector) || [])].some(visible);
  }

  function latestReply() {
    if (!timeline) return null;
    const candidates = timeline.querySelectorAll(replySelector);
    for (let i = candidates.length - 1; i >= 0; i--) {
      if (visible(candidates[i])) return candidates[i];
    }
    return null;
  }

  function updateStream() {
    const nextTimeline = timeline && page?.contains(timeline) && visible(timeline) ? timeline
      : [...(page?.querySelectorAll(timelineSelector) || [])].find(visible) ||
        (page?.matches(timelineSelector) ? page : null);
    if (nextTimeline !== timeline) {
      stopStream();
      timeline = nextTimeline;
      reply = latestReply();
      text = reply?.textContent ?? "";
      busy = nativeBusy();
      return false;
    }
    const next = replyDirty || !timeline?.contains(reply) ? latestReply() : reply;
    replyDirty = false;
    const after = next?.textContent ?? "";
    const wasBusy = busy;
    if (checkBusy) busy = nativeBusy();
    checkBusy = false;
    const sameReply = next && next === reply;
    const start = sameReply ? text.length : 0;
    // 历史消息的初次挂载、整段替换及还原不会被识别为新字。
    const appended = next && after.length > start &&
      (sameReply ? after.startsWith(text) : busy);
    if (!sameReply || (wasBusy && !busy)) stopStream();
    reply = next;
    text = after;
    if (!appended || (wasBusy && !busy)) return false;
    streaming = true;
    if (effects.streamFade && !media.matches) {
      reply.setAttribute("data-aurora-revealing", "");
      fade(start, reply);
    }
    clearTimeout(idleTimer);
    if (!busy) idleTimer = setTimeout(stopStream, 700);
    return true;
  }

  function updateStreamDecoration(appended) {
    const point = streaming ? replyPoint() : null;
    if (!point) {
      if (cursor) cursor.hidden = true;
      streamPoint = null;
      return;
    }
    if (effects.streamCursor) {
      cursor ??= decoration("cursor");
      cursor.hidden = false;
      cursor.style.height = Math.max(8, point.height * .76) + "px";
      cursor.style.transform = "translate(" + (point.x + 2) + "px," + point.y + "px) translateY(-50%)";
    }
    if (appended) {
      if (effects.streamTrail) tail(streamPoint, point, 2, "stream");
      if (effects.streamParticles) burst(point, "stream");
    }
    streamPoint = point;
  }

  function editorFor(target) {
    const editor = target?.closest?.(caretSelector);
    return editor && page?.contains(editor) && visible(editor) ? editor : null;
  }

  function updateInput() {
    const editor = editorFor(document.activeElement);
    const selection = document.getSelection();
    const point = !composing && editor && selection?.isCollapsed &&
      editor.contains(selection.anchorNode) && selection.rangeCount
      ? pointAt(selection.getRangeAt(0), editor) : null;
    if (point && !samePoint(userPoint, point)) {
      if (inputJump && effects.inputTrail && userPoint?.editor === editor) {
        tail(userPoint, point, 12, "user");
      }
    }
    if (point && inputBurst && effects.inputParticles) burst(point, "user");
    userPoint = point && { ...point, editor };
    inputJump = false;
    inputBurst = false;
  }

  function renderFrame() {
    frame = 0;
    if (document.hidden || !page || !visible(page)) {
      clear();
      return;
    }
    const appended = streamDirty && updateStream();
    streamDirty = false;
    if (streamEnabled && streaming) updateStreamDecoration(appended);
    if (userEnabled) updateInput();
  }

  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(renderFrame);
  }

  const observer = streamEnabled ? new MutationObserver((records) => {
    for (const record of records) {
      if (reply?.contains(record.target)) {
        streamDirty = true;
        if (record.type === "attributes") checkBusy = true;
      } else if (record.type !== "characterData") {
        // 同一回复持续吐字时沿用锚点，仅在外部结构变化时重新定位。
        replyDirty = true;
        checkBusy = true;
        streamDirty = true;
      }
    }
    if (streamDirty) schedule();
  }) : null;

  function clear() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    stopStream();
    layer?.remove();
    layer = null;
    userPoint = null;
    inputJump = false;
    inputBurst = false;
    composing = false;
    streamDirty = false;
  }

  function bind(nextPage) {
    if (nextPage === page) return;
    clear();
    observer?.disconnect();
    page = nextPage;
    timeline = null;
    reply = null;
    text = "";
    busy = false;
    replyDirty = true;
    checkBusy = true;
    if (page && observer) {
      updateStream();
      observer.observe(page, {
        childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ["aria-busy", "data-streaming", "data-state", "hidden"],
      });
    }
  }

  if (userEnabled) {
    listen(document, "selectionchange", schedule);
    listen(document, "focusin", schedule);
    listen(document, "focusout", schedule);
    listen(document, "keydown", (event) => {
      if (!event.isComposing && editorFor(event.target) && ["Home", "End", "PageUp", "PageDown"].includes(event.key)) {
        inputJump = true;
        schedule();
      }
    });
    listen(document, "pointerdown", (event) => {
      if (editorFor(event.target)) {
        inputJump = true;
        schedule();
      }
    });
    listen(document, "compositionstart", (event) => {
      if (editorFor(event.target)) {
        composing = true;
        userPoint = null;
      }
    });
    listen(document, "compositionend", (event) => {
      if (!editorFor(event.target)) return;
      composing = false;
      lastCompositionEnd = performance.now();
      inputBurst ||= Boolean(event.data);
      schedule();
    });
    listen(document, "input", (event) => {
      if (!editorFor(event.target) || event.isComposing || composing) return;
      if (event.inputType === "insertText" && event.data && performance.now() - lastCompositionEnd > 50) {
        inputBurst = true;
      }
      schedule();
    });
  }
  listen(document, "scroll", () => {
    userPoint = null;
    streamPoint = null;
    layer?.querySelectorAll("[data-aurora-source]").forEach((node) => node.remove());
    schedule();
  });
  listen(window, "resize", schedule);
  listen(window, "blur", clear);
  listen(document, "visibilitychange", () => {
    clear();
    reply = latestReply();
    text = reply?.textContent ?? "";
    busy = nativeBusy();
  });
  listen(media, "change", () => {
    clear();
    schedule();
  });
  return {
    bind,
    reset: () => bind(null),
    dispose() {
      bind(null);
      abort.abort();
    },
  };
}
