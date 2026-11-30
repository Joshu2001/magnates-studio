/*
 * Google Search Pill · Animated Logo-to-Search Expansion
 * Native HTML/CSS + Canvas2D renderer with deterministic 30fps clock and direct edit mode.
 */
(function () {
  'use strict';

  const ID = 'google-search-pill';
  const DURATION = 4.9;
  const DEFAULTS = {
    query: 'how to add captions to a video',
    backgroundColor: '#f8f8f8',
    pillColor: '#ffffff',
    textColor: '#202124',
    isGradientText: true,
    textAnimation: 'typing', // 'typing' | 'word' | 'fade' | 'instant'
    speed: 1,
    offsetX: 0,
    offsetY: 0
  };

  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n)));
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOutCubic = t => {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeColor = (v, fb) => /^#[\da-f]{6}$/i.test(String(v || '')) ? v : fb;
  const getConfig = data => Object.assign({}, DEFAULTS, data || {});

  function animState(time, data) {
    const cfg = getConfig(data);
    const speed = clamp(cfg.speed, 0.25, 4);
    const dur = DURATION / speed;
    const tRaw = Math.max(0, Number(time) || 0);
    const t = (tRaw % dur) / dur;

    const pop = easeOutCubic(clamp(t / 0.14, 0, 1));
    const introScale = 0.72 + 0.28 * pop;
    const introOpacity = pop;

    const cursorMove = easeInOutCubic(clamp((t - 0.10) / 0.14, 0, 1));
    const cursorOpacity = t < 0.10 ? 0 : t < 0.14 ? (t - 0.10) / 0.04 : t > 0.36 ? Math.max(0, 1 - (t - 0.36) / 0.08) : 1;
    const clickPulse = (t >= 0.24 && t <= 0.32) ? Math.sin(((t - 0.24) / 0.08) * Math.PI) : 0;
    const ripple = t >= 0.24 && t <= 0.38 ? clamp((t - 0.24) / 0.14, 0, 1) : 0;

    const expand = easeInOutCubic(clamp((t - 0.28) / 0.16, 0, 1));
    const logoOpacity = 1 - clamp((t - 0.28) / 0.08, 0, 1);
    const searchIconOpacity = clamp((t - 0.34) / 0.08, 0, 1);

    const typeProg = clamp((t - 0.44) / 0.38, 0, 1);
    const query = String(cfg.query || DEFAULTS.query);
    let typed = query;
    let textOpacity = 1;
    const mode = cfg.textAnimation || 'typing';
    if (mode === 'typing') {
      typed = query.slice(0, Math.round(typeProg * query.length));
    } else if (mode === 'word') {
      const words = query.split(/\s+/);
      const count = Math.max(0, Math.round(typeProg * words.length));
      typed = words.slice(0, count).join(' ');
    } else if (mode === 'fade') {
      typed = t >= 0.42 ? query : '';
      textOpacity = clamp((t - 0.42) / 0.22, 0, 1);
    } else if (mode === 'instant') {
      typed = t >= 0.42 ? query : '';
    }
    const caretVisible = (mode === 'typing' || mode === 'word') && t >= 0.42 && (Math.floor(tRaw * 2.2) % 2 === 0 || t < 0.82);

    return {
      t, introScale, introOpacity, cursorMove, cursorOpacity,
      clickPulse, ripple, expand, logoOpacity, searchIconOpacity,
      typed, textOpacity, caretVisible
    };
  }

  function installStyle() {
    const old = document.getElementById('rg-gsp-style');
    if (old) old.remove();
    const style = document.createElement('style');
    style.id = 'rg-gsp-style';
    style.textContent = `
      .rg-gsp{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:var(--gsp-bg,#f8f8f8);font-family:Inter,-apple-system,BlinkMacSystemFont,Arial,sans-serif;isolation:isolate}
      .rg-gsp__wrap{position:relative;display:grid;place-items:center;transform:translate(var(--gsp-ox,0px),var(--gsp-oy,0px)) scale(var(--gsp-scale,1));opacity:var(--gsp-opacity,1)}
      .rg-gsp__pill{position:relative;height:68px;width:var(--gsp-pill-w,68px);border-radius:999px;background:var(--gsp-pill-bg,#fff);box-shadow:0 4px 28px rgba(0,0,0,.13),0 1px 6px rgba(0,0,0,.07);display:flex;align-items:center;overflow:hidden;transform:scale(var(--gsp-click-scale,1))}
      .rg-gsp__logo{position:absolute;left:50%;top:50%;width:44px;height:44px;transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none}
      .rg-gsp__search{position:absolute;left:22px;top:50%;width:24px;height:24px;transform:translateY(-50%);display:grid;place-items:center;pointer-events:none}
      .rg-gsp__text-wrap{margin-left:60px;margin-right:24px;display:flex;align-items:center;min-width:0;overflow:hidden;white-space:nowrap}
      .rg-gsp__text{font-size:21px;font-weight:500;letter-spacing:-.015em;line-height:1.2;color:var(--gsp-text-color,#202124);opacity:var(--gsp-text-opacity,1)}
      .rg-gsp__text.is-gradient{background:linear-gradient(90deg,#4285f4 0%,#ea4335 35%,#fbbc05 65%,#34a853 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
      .rg-gsp__caret{width:2px;height:26px;background:var(--gsp-text-color,#202124);border-radius:1px;margin-left:2px;flex-shrink:0}
      .rg-gsp__ripple{position:absolute;width:68px;height:68px;border-radius:50%;border:2px solid #5f6368;pointer-events:none}
      .rg-gsp__cursor{position:absolute;width:36px;height:36px;pointer-events:none;filter:drop-shadow(0 2px 6px rgba(0,0,0,.3));transform-origin:top left}
      .rg-gsp.is-editing{cursor:pointer}
      .rg-gsp.is-editing .rg-gsp__pill{cursor:grab;outline:2px solid #9B6BFF;outline-offset:3px}
      .rg-gsp.is-editing.is-bg-selected{box-shadow:inset 0 0 0 3px #9B6BFF}
    `;
    document.head.appendChild(style);
  }

  const G_LOGO_SVG = `<svg width="44" height="44" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24.07 24.07 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
  const SEARCH_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="10.5" cy="10.5" r="7" stroke="currentColor" stroke-width="2"/><line x1="15.8" y1="15.8" x2="21.2" y2="21.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const CURSOR_SVG = `<svg width="36" height="36" viewBox="0 0 32 32"><path d="M4 2 L4 22 L9.5 17 L14 28 L17 27 L12.5 16 L20 16 Z" fill="#111" stroke="#fff" stroke-width="0.9"/></svg>`;

  function buildHtml(data) {
    const cfg = getConfig(data);
    return `<div class="rg-gsp" data-gsp-root style="--gsp-bg:${safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor)};--gsp-pill-bg:${safeColor(cfg.pillColor, DEFAULTS.pillColor)};--gsp-text-color:${safeColor(cfg.textColor, DEFAULTS.textColor)}">
      <div class="rg-gsp__wrap" data-gsp-wrap>
        <div class="rg-gsp__ripple" data-gsp-ripple style="opacity:0"></div>
        <div class="rg-gsp__pill" data-gsp-pill>
          <div class="rg-gsp__logo" data-gsp-logo>${G_LOGO_SVG}</div>
          <div class="rg-gsp__search" data-gsp-search style="opacity:0;color:var(--gsp-text-color,#202124)">${SEARCH_SVG}</div>
          <div class="rg-gsp__text-wrap">
            <span class="rg-gsp__text ${cfg.isGradientText ? 'is-gradient' : ''}" data-gsp-text></span>
            <span class="rg-gsp__caret" data-gsp-caret style="opacity:0"></span>
          </div>
        </div>
        <div class="rg-gsp__cursor" data-gsp-cursor style="opacity:0">${CURSOR_SVG}</div>
      </div>
    </div>`;
  }

  function applyPatch(stage, patch) {
    const merged = Object.assign({}, getConfig(window.tplGetContextualData?.(ID)), patch);
    window.tplSetContextualData?.(ID, merged);
    if (window.topCustomizerState?.currentTpl?.id === ID) {
      window.topCustomizerState.duration = DURATION / clamp(merged.speed, 0.25, 4);
    }
    step(stage, Number(window.topCustomizerState?.currentTime || 0), merged);
    return merged;
  }

  function wireDirectEditing(stage) {
    const root = stage && stage.querySelector('[data-gsp-root]');
    if (!root || root.dataset.gspEditWired) return;
    root.dataset.gspEditWired = '1';

    let dragging = false;
    let startX = 0, startY = 0, origX = 0, origY = 0;

    root.addEventListener('pointerdown', (e) => {
      if (!root.classList.contains('is-editing')) return;
      const pill = e.target.closest('[data-gsp-pill]');
      if (pill) {
        root.classList.remove('is-bg-selected');
        dragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const cur = getConfig(window.tplGetContextualData?.(ID));
        origX = Number(cur.offsetX || 0);
        origY = Number(cur.offsetY || 0);
        showToolbarFor(stage, pill, 'text', 'Search Pill & Text');
        e.preventDefault();
      } else {
        root.classList.add('is-bg-selected');
        showToolbarFor(stage, root, 'shape', 'Search Background');
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const ox = Math.round(clamp(origX + (e.clientX - startX), -320, 320));
      const oy = Math.round(clamp(origY + (e.clientY - startY), -320, 320));
      applyPatch(stage, { offsetX: ox, offsetY: oy });
    });

    window.addEventListener('pointerup', () => { dragging = false; });

    root.addEventListener('dblclick', (e) => {
      if (!root.classList.contains('is-editing')) return;
      if (e.target.closest('[data-gsp-pill]')) {
        const cur = getConfig(window.tplGetContextualData?.(ID));
        const next = window.prompt('Edit search query:', cur.query);
        if (next !== null && next.trim()) {
          applyPatch(stage, { query: next.trim() });
          const inp = document.querySelector('[data-gsp-field="query"]');
          if (inp) inp.value = next.trim();
        }
      }
    });
  }

  function showToolbarFor(stage, targetEl, variant, objectName) {
    if (!window.RegaarderContextualToolbar || typeof window.RegaarderContextualToolbar.show !== 'function') return;
    try {
      window.RegaarderContextualToolbar.show({
        targetEl,
        variant,
        objectName,
        onAction: (action, payload) => {
          const cur = getConfig(window.tplGetContextualData?.(ID));
          if (action === 'color' && payload?.color) {
            if (objectName === 'Search Background') {
              applyPatch(stage, { backgroundColor: payload.color });
            } else {
              applyPatch(stage, { textColor: payload.color, isGradientText: false });
            }
          } else if (action === 'style') {
            const modes = ['typing', 'word', 'fade', 'instant'];
            const nextMode = modes[(modes.indexOf(cur.textAnimation || 'typing') + 1) % modes.length];
            applyPatch(stage, { textAnimation: nextMode });
          }
        }
      });
    } catch (_) {}
  }

  function setEditMode(stage, enabled) {
    const root = stage && stage.querySelector('[data-gsp-root]');
    if (!root) return;
    root.classList.toggle('is-editing', !!enabled);
    if (!enabled) {
      root.classList.remove('is-bg-selected');
      try { window.RegaarderContextualToolbar?.hide?.(); } catch (_) {}
    } else {
      const pill = root.querySelector('[data-gsp-pill]');
      if (pill) showToolbarFor(stage, pill, 'text', 'Search Pill & Text');
    }
  }

  function mount(stage, data) {
    if (!stage) return;
    installStyle();
    stage.innerHTML = buildHtml(data);
    wireDirectEditing(stage);
    step(stage, 0, data);
  }

  function step(stage, time, data) {
    if (!stage) return;
    const root = stage.querySelector('[data-gsp-root]');
    if (!root) return;
    const cfg = getConfig(data);
    const s = animState(time, cfg);
    const stageW = stage.clientWidth || 720;
    const maxPillW = Math.min(540, Math.max(260, stageW * 0.78));
    const pillW = 68 + (maxPillW - 68) * s.expand;

    root.style.setProperty('--gsp-bg', safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor));
    root.style.setProperty('--gsp-pill-bg', safeColor(cfg.pillColor, DEFAULTS.pillColor));
    root.style.setProperty('--gsp-text-color', safeColor(cfg.textColor, DEFAULTS.textColor));
    root.style.setProperty('--gsp-text-opacity', s.textOpacity.toFixed(3));
    root.style.setProperty('--gsp-ox', `${Number(cfg.offsetX || 0)}px`);
    root.style.setProperty('--gsp-oy', `${Number(cfg.offsetY || 0)}px`);
    root.style.setProperty('--gsp-scale', s.introScale.toFixed(4));
    root.style.setProperty('--gsp-opacity', s.introOpacity.toFixed(4));
    root.style.setProperty('--gsp-pill-w', `${pillW.toFixed(1)}px`);
    root.style.setProperty('--gsp-click-scale', (1 - s.clickPulse * 0.08).toFixed(4));

    const logo = root.querySelector('[data-gsp-logo]');
    if (logo) logo.style.opacity = s.logoOpacity.toFixed(3);
    const search = root.querySelector('[data-gsp-search]');
    if (search) search.style.opacity = s.searchIconOpacity.toFixed(3);

    const textEl = root.querySelector('[data-gsp-text]');
    if (textEl) {
      textEl.textContent = s.typed;
      textEl.classList.toggle('is-gradient', !!cfg.isGradientText);
    }
    const caret = root.querySelector('[data-gsp-caret]');
    if (caret) caret.style.opacity = (s.caretVisible && s.searchIconOpacity > 0.5) ? '1' : '0';

    const ripple = root.querySelector('[data-gsp-ripple]');
    if (ripple) {
      ripple.style.opacity = s.ripple > 0 ? (1 - s.ripple).toFixed(3) : '0';
      ripple.style.transform = `scale(${(1 + s.ripple * 0.65).toFixed(3)})`;
    }
    const cursor = root.querySelector('[data-gsp-cursor]');
    if (cursor) {
      const cx = (1 - s.cursorMove) * 110 + 6;
      const cy = (1 - s.cursorMove) * 85 + 8;
      cursor.style.opacity = s.cursorOpacity.toFixed(3);
      cursor.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) scale(${(1 - s.clickPulse * 0.16).toFixed(3)})`;
    }
  }

  function inspector(container, data) {
    if (!container) return;
    const cfg = getConfig(data);
    container.innerHTML = `<style>
      #tpl-modal-dynamic-controls .rg-gsp-panel{display:grid;gap:12px;padding:14px;border:1px solid rgba(255,255,255,.08);border-radius:12px;background:linear-gradient(180deg,rgba(24,24,32,.92),rgba(16,16,23,.96));color:#eceaf2;font:12px Inter,Arial,sans-serif}
      #tpl-modal-dynamic-controls .rg-gsp-control{display:grid;gap:6px;color:#c9c6d2;font-size:11px}
      #tpl-modal-dynamic-controls .rg-gsp-control input:not([type=range]):not([type=checkbox]),#tpl-modal-dynamic-controls .rg-gsp-control select{width:100%;box-sizing:border-box;padding:9px 10px;border-radius:8px;background:#0d0d13;border:1px solid #30303a;color:#f4f2f8;font:12px Inter,Arial,sans-serif}
      #tpl-modal-dynamic-controls .rg-gsp-colors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      #tpl-modal-dynamic-controls .rg-gsp-toggle{display:flex;align-items:center;justify-content:space-between;padding:6px 0;color:#d8d5df;font-size:11px}
      #tpl-modal-dynamic-controls .rg-gsp-range{display:flex;align-items:center;gap:9px}
      #tpl-modal-dynamic-controls .rg-gsp-range input{flex:1;accent-color:#9353f5}
    </style>
    <section class="rg-gsp-panel">
      <label class="rg-gsp-control"><span>Query</span><input data-gsp-field="query" type="text" value="${esc(cfg.query)}"></label>
      <div class="rg-gsp-colors">
        <label class="rg-gsp-control"><span>Background Color</span><input data-gsp-field="backgroundColor" type="color" value="${esc(safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor))}" style="height:36px;padding:3px"></label>
        <label class="rg-gsp-control"><span>Pill Color</span><input data-gsp-field="pillColor" type="color" value="${esc(safeColor(cfg.pillColor, DEFAULTS.pillColor))}" style="height:36px;padding:3px"></label>
        <label class="rg-gsp-control"><span>Text Color</span><input data-gsp-field="textColor" type="color" value="${esc(safeColor(cfg.textColor, DEFAULTS.textColor))}" style="height:36px;padding:3px"></label>
      </div>
      <label class="rg-gsp-toggle">Is Gradient Text <input data-gsp-field="isGradientText" type="checkbox" ${cfg.isGradientText ? 'checked' : ''}></label>
      <label class="rg-gsp-control"><span>Text Animation</span><select data-gsp-field="textAnimation"><option value="typing">Typewriter</option><option value="word">Word by Word</option><option value="fade">Smooth Fade</option><option value="instant">Instant Pop</option></select></label>
      <label class="rg-gsp-control"><span>Speed</span><div class="rg-gsp-range"><input data-gsp-field="speed" type="range" min="0.25" max="4" step="0.25" value="${esc(cfg.speed)}"><output data-gsp-val="speed">${cfg.speed}x</output></div></label>
    </section>`;

    container.querySelectorAll('[data-gsp-field]').forEach(input => {
      const key = input.dataset.gspField;
      if (input.tagName === 'SELECT') input.value = cfg[key] || DEFAULTS[key];
      const update = () => {
        const val = input.type === 'checkbox' ? input.checked : (key === 'speed' ? Number(input.value) : input.value);
        const out = container.querySelector(`[data-gsp-val="${key}"]`);
        if (out) out.textContent = `${val}x`;
        const stage = document.getElementById('tpl-modal-preview-stage');
        if (stage) applyPatch(stage, { [key]: val });
        else {
          const merged = Object.assign({}, getConfig(window.tplGetContextualData?.(ID)), { [key]: val });
          window.tplSetContextualData?.(ID, merged);
        }
      };
      input.addEventListener('input', update);
      input.addEventListener('change', update);
    });
  }

  function drawCanvas(ctx, width, height, data, time) {
    if (!ctx || !width || !height) return;
    const cfg = getConfig(data);
    const s = animState(time, cfg);
    const bg = safeColor(cfg.backgroundColor, DEFAULTS.backgroundColor);
    const pillBg = safeColor(cfg.pillColor, DEFAULTS.pillColor);
    const textCol = safeColor(cfg.textColor, DEFAULTS.textColor);

    ctx.save();
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = s.introOpacity;
    ctx.translate(width / 2 + Number(cfg.offsetX || 0), height / 2 + Number(cfg.offsetY || 0));
    if (typeof ctx.scale === 'function') ctx.scale(s.introScale, s.introScale);

    const pillH = Math.round(height * 0.082);
    const maxPillW = Math.min(width * 0.78, height * 0.75);
    const pillW = pillH + (maxPillW - pillH) * s.expand;
    const r = pillH / 2;
    const x = -pillW / 2;
    const y = -pillH / 2;

    ctx.shadowColor = 'rgba(0,0,0,0.14)';
    ctx.shadowBlur = pillH * 0.35;
    ctx.shadowOffsetY = pillH * 0.06;
    ctx.fillStyle = pillBg;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, pillW, pillH, r);
    } else {
      ctx.rect(x, y, pillW, pillH);
    }
    ctx.fill();
    ctx.shadowColor = 'transparent';

    const fontSize = Math.round(pillH * 0.34);
    ctx.font = `500 ${fontSize}px Inter, Arial, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = s.introOpacity * s.textOpacity;
    if (cfg.isGradientText && typeof ctx.createLinearGradient === 'function') {
      const grad = ctx.createLinearGradient(x + pillH * 0.85, 0, x + pillW - pillH * 0.3, 0);
      grad.addColorStop(0, '#4285f4');
      grad.addColorStop(0.35, '#ea4335');
      grad.addColorStop(0.65, '#fbbc05');
      grad.addColorStop(1, '#34a853');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = textCol;
    }
    if (s.typed) {
      ctx.fillText(s.typed, x + pillH * 0.85, 0);
    }
    ctx.restore();
  }

  window.GOOGLE_SEARCH_PILL_DEFAULTS = DEFAULTS;
  window.googleSearchPillState = animState;
  window.tplMountGoogleSearchPillStage = mount;
  window.stepGoogleSearchPillAnimation = step;
  window.drawGoogleSearchPillCanvas = drawCanvas;
  window.tplBuildGoogleSearchPillInspector = inspector;
  window.setGoogleSearchPillEditMode = setEditMode;
})();
