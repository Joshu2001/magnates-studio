/* ============================================================================
   Regaarder Studio — Universal Stage Overlay Engine
   Template-agnostic overlay layer working over ALL 80+ templates (HTML, 2D
   Canvas, and WebGL) without modifying individual template engines.
   Supports:
   - Text overlays (drag, resize, double-click inline edit, color, weight)
   - Photo / Cutout overlays (upload PNG/WEBP/JPG, drag, resize, opacity)
   - Video overlays (upload MP4/WEBM looping muted, drag, resize, opacity)
   - 3D Tilted Card overlays (perspective rotateX/Y, shadow, label, color)
   - Shape / Accent Bar / Circle overlays (fill, opacity, radius, drag, resize)
   ============================================================================ */
(function () {
  'use strict';

  const LAYER_ID = 'rg-universal-overlay-layer';
  const STYLE_ID = 'rg-universal-overlay-styles';
  const POP_ID = 'rg-universal-overlay-popover';

  let selectedId = null;
  let activeDrag = null;
  let activeResize = null;
  let lastTplId = null;
  let fileInputImg = null;
  let fileInputVid = null;

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      #${LAYER_ID} {
        position: absolute;
        inset: 0;
        z-index: 26;
        pointer-events: none;
        overflow: hidden;
        border-radius: inherit;
      }
      .rg-uov-item {
        position: absolute;
        transform: translate(-50%, -50%);
        pointer-events: auto;
        cursor: grab;
        user-select: none;
        box-sizing: border-box;
        transition: box-shadow 0.14s ease;
      }
      .rg-uov-item:active { cursor: grabbing; }
      .rg-uov-item.is-selected {
        outline: 1.5px solid #9668DB;
        outline-offset: 2px;
        box-shadow: 0 0 0 1px rgba(150, 104, 219, 0.28);
      }
      .rg-uov-handle {
        position: absolute;
        right: -5px;
        bottom: -5px;
        width: 10px;
        height: 10px;
        border-radius: 999px;
        background: #F5F0FF;
        border: 2px solid #823CF0;
        cursor: nwse-resize;
        display: none;
        box-sizing: border-box;
      }
      .rg-uov-item.is-selected .rg-uov-handle { display: block; }
      .rg-uov-text {
        font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
        font-weight: 700;
        line-height: 1.15;
        letter-spacing: -0.02em;
        white-space: pre-wrap;
        word-break: break-word;
        padding: 4px 8px;
        min-width: 48px;
        text-align: center;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.55);
        outline: none;
      }
      .rg-uov-text[contenteditable="true"] {
        cursor: text;
        user-select: text;
      }
      .rg-uov-media {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        pointer-events: none;
      }
      .rg-uov-card3d {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px 16px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 18px 36px rgba(0, 0, 0, 0.48);
        color: #F5F3FA;
        font-family: Inter, sans-serif;
        font-size: 15px;
        font-weight: 600;
        text-align: center;
        box-sizing: border-box;
        pointer-events: none;
      }
      .rg-uov-mini-bar {
        position: absolute;
        left: 50%;
        top: -40px;
        transform: translateX(-50%);
        display: none;
        align-items: center;
        gap: 4px;
        height: 32px;
        padding: 0 6px;
        border-radius: 8px;
        background: #171620;
        border: 1px solid #262332;
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.55);
        white-space: nowrap;
        pointer-events: auto;
        z-index: 40;
      }
      .rg-uov-item.is-selected .rg-uov-mini-bar { display: inline-flex; }
      .rg-uov-mini-bar button, .rg-uov-mini-bar input[type="color"] {
        background: transparent;
        border: 0;
        color: #EAE7F2;
        font-size: 11px;
        font-family: Inter, sans-serif;
        height: 22px;
        min-width: 22px;
        padding: 0 5px;
        border-radius: 5px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .rg-uov-mini-bar button:hover { background: #262332; color: #FFFFFF; }
      .rg-uov-mini-bar button.is-del:hover { background: rgba(248, 113, 113, 0.16); color: #F87171; }
      .rg-uov-mini-bar input[type="color"] { width: 22px; padding: 0; }
      .rg-uov-mini-bar input[type="range"] { width: 52px; accent-color: #CFCAD9; cursor: pointer; }
      #${POP_ID} {
        position: fixed;
        z-index: 120500;
        width: 210px;
        background: #13131B;
        border: 1px solid #262332;
        border-radius: 10px;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 2px;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.58);
        font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
      }
      #${POP_ID} .rg-uov-pop-title {
        font-size: 10.5px;
        font-weight: 600;
        color: #9A95A8;
        padding: 4px 8px 5px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      #${POP_ID} button {
        display: flex;
        align-items: center;
        gap: 9px;
        width: 100%;
        background: transparent;
        border: 0;
        border-radius: 7px;
        padding: 8px 9px;
        color: #EAE7F2;
        font-size: 12.5px;
        font-weight: 500;
        text-align: left;
        cursor: pointer;
        font-family: inherit;
      }
      #${POP_ID} button:hover { background: #222030; color: #FFFFFF; }
      #${POP_ID} button svg { width: 15px; height: 15px; stroke: #CFCAD9; fill: none; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
    `;
    document.head.appendChild(st);
  }

  function getActiveTplId() {
    return window.topCustomizerState?.currentTpl?.id
      || window.topCustomizerState?.templateId
      || '__default__';
  }

  function getStageEl() {
    return document.getElementById('tpl-modal-preview-stage');
  }

  function getList(tplId) {
    const id = tplId || getActiveTplId();
    if (!window.topCustomizerState) window.topCustomizerState = {};
    if (!window.topCustomizerState.stageOverlays) window.topCustomizerState.stageOverlays = {};
    if (!Array.isArray(window.topCustomizerState.stageOverlays[id])) {
      window.topCustomizerState.stageOverlays[id] = [];
    }
    return window.topCustomizerState.stageOverlays[id];
  }

  function genId(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function ensureLayer() {
    ensureStyles();
    const stage = getStageEl();
    if (!stage) return null;
    if (getComputedStyle(stage).position === 'static') stage.style.position = 'relative';
    let layer = stage.querySelector(`:scope > #${LAYER_ID}`);
    if (!layer) {
      layer = document.createElement('div');
      layer.id = LAYER_ID;
      stage.appendChild(layer);
    }
    return layer;
  }

  function render() {
    const stage = getStageEl();
    if (!stage) return;
    const tplId = getActiveTplId();
    lastTplId = tplId;
    const list = getList(tplId);
    const layer = ensureLayer();
    if (!layer) return;

    layer.innerHTML = '';
    const stageH = stage.clientHeight || 360;

    list.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = `rg-uov-item${item.id === selectedId ? ' is-selected' : ''}`;
      el.dataset.uovId = item.id;
      el.style.left = `${item.xPct}%`;
      el.style.top = `${item.yPct}%`;
      el.style.zIndex = String(10 + idx);
      el.style.opacity = String(item.opacity ?? 1);

      if (item.type === 'text') {
        const fontPx = Math.max(12, Math.round((item.sizePct || 6.5) * stageH / 100));
        el.style.maxWidth = '86%';
        el.innerHTML = `<div class="rg-uov-text" style="color:${item.color || '#FFFFFF'};font-size:${fontPx}px;font-weight:${item.weight || 700};">${escapeHtml(item.text || 'Double-click to edit')}</div>`;
      } else if (item.type === 'image') {
        el.style.width = `${item.wPct || 28}%`;
        el.style.height = `${item.hPct || 36}%`;
        el.innerHTML = `<img class="rg-uov-media" src="${escapeAttr(item.src)}" alt="" />`;
      } else if (item.type === 'video') {
        el.style.width = `${item.wPct || 32}%`;
        el.style.height = `${item.hPct || 36}%`;
        el.innerHTML = `<video class="rg-uov-media" src="${escapeAttr(item.src)}" autoplay loop muted playsinline></video>`;
      } else if (item.type === 'shape') {
        el.style.width = `${item.wPct || 24}%`;
        el.style.height = `${item.hPct || 6}%`;
        el.style.background = item.color || '#8A5CC7';
        el.style.borderRadius = item.shape === 'circle' ? '999px' : `${item.radius ?? 8}px`;
      } else if (item.type === 'card3d') {
        el.style.width = `${item.wPct || 28}%`;
        el.style.height = `${item.hPct || 18}%`;
        el.style.perspective = '900px';
        const ry = item.rotateY ?? -14;
        const rx = item.rotateX ?? 8;
        el.innerHTML = `<div class="rg-uov-card3d" style="background:${item.color || '#1B1926'};transform:rotateX(${rx}deg) rotateY(${ry}deg);">${escapeHtml(item.text || '3D Callout')}</div>`;
      }

      const bar = document.createElement('div');
      bar.className = 'rg-uov-mini-bar';
      const showColor = item.type === 'text' || item.type === 'shape' || item.type === 'card3d';
      bar.innerHTML = `
        ${showColor ? `<input type="color" data-act="color" title="Color" value="${normalizeHex(item.color || (item.type === 'text' ? '#FFFFFF' : '#8A5CC7'))}"/>` : ''}
        <input type="range" data-act="opacity" min="0.1" max="1" step="0.05" value="${item.opacity ?? 1}" title="Opacity"/>
        <button type="button" data-act="up" title="Bring forward">↑</button>
        <button type="button" data-act="down" title="Send backward">↓</button>
        <button type="button" data-act="dup" title="Duplicate">⧉</button>
        <button type="button" data-act="del" class="is-del" title="Delete">✕</button>
      `;
      bar.addEventListener('pointerdown', (e) => e.stopPropagation());
      bar.addEventListener('click', (e) => {
        e.stopPropagation();
        const act = e.target.closest('[data-act]')?.dataset.act;
        if (!act) return;
        const arr = getList(tplId);
        const i = arr.findIndex((o) => o.id === item.id);
        if (i === -1) return;
        if (act === 'del') {
          arr.splice(i, 1);
          selectedId = null;
          render();
        } else if (act === 'dup') {
          const copy = Object.assign({}, arr[i], { id: genId(item.type), xPct: Math.min(92, arr[i].xPct + 4), yPct: Math.min(92, arr[i].yPct + 4) });
          arr.push(copy);
          selectedId = copy.id;
          render();
        } else if (act === 'up' && i < arr.length - 1) {
          [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
          render();
        } else if (act === 'down' && i > 0) {
          [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]];
          render();
        }
      });
      bar.querySelector('[data-act="color"]')?.addEventListener('input', (e) => {
        item.color = e.target.value;
        render();
      });
      bar.querySelector('[data-act="opacity"]')?.addEventListener('input', (e) => {
        item.opacity = Number(e.target.value);
        el.style.opacity = String(item.opacity);
      });
      el.appendChild(bar);

      const handle = document.createElement('div');
      handle.className = 'rg-uov-handle';
      handle.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const rect = stage.getBoundingClientRect();
        activeResize = {
          id: item.id,
          item,
          startX: e.clientX,
          startY: e.clientY,
          rect,
          origW: item.wPct || 26,
          origH: item.hPct || 24,
          origSize: item.sizePct || 6.5,
        };
      });
      el.appendChild(handle);

      el.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.rg-uov-mini-bar, .rg-uov-handle')) return;
        const txtDiv = el.querySelector('.rg-uov-text[contenteditable="true"], .rg-uov-card3d[contenteditable="true"]');
        if (txtDiv) return;
        e.stopPropagation();
        selectedId = item.id;
        render();
        const rect = stage.getBoundingClientRect();
        activeDrag = {
          item,
          startX: e.clientX,
          startY: e.clientY,
          rect,
          origX: item.xPct,
          origY: item.yPct,
        };
      });

      if (item.type === 'text' || item.type === 'card3d') {
        el.addEventListener('dblclick', (e) => {
          e.stopPropagation();
          const tEl = el.querySelector('.rg-uov-text, .rg-uov-card3d');
          if (!tEl) return;
          tEl.contentEditable = 'true';
          tEl.style.pointerEvents = 'auto';
          tEl.focus();
          const sel = window.getSelection();
          const range = document.createRange();
          range.selectNodeContents(tEl);
          sel.removeAllRanges();
          sel.addRange(range);
          const finish = () => {
            tEl.contentEditable = 'false';
            item.text = tEl.textContent || '';
            tEl.removeEventListener('blur', finish);
          };
          tEl.addEventListener('blur', finish);
        });
      }

      layer.appendChild(el);
    });
  }

  function onPointerMove(e) {
    if (activeDrag) {
      const dxPct = ((e.clientX - activeDrag.startX) / Math.max(1, activeDrag.rect.width)) * 100;
      const dyPct = ((e.clientY - activeDrag.startY) / Math.max(1, activeDrag.rect.height)) * 100;
      activeDrag.item.xPct = Math.max(4, Math.min(96, activeDrag.origX + dxPct));
      activeDrag.item.yPct = Math.max(4, Math.min(96, activeDrag.origY + dyPct));
      const el = getStageEl()?.querySelector(`[data-uov-id="${activeDrag.item.id}"]`);
      if (el) {
        el.style.left = `${activeDrag.item.xPct.toFixed(2)}%`;
        el.style.top = `${activeDrag.item.yPct.toFixed(2)}%`;
      }
    } else if (activeResize) {
      const dxPct = ((e.clientX - activeResize.startX) / Math.max(1, activeResize.rect.width)) * 100;
      const dyPct = ((e.clientY - activeResize.startY) / Math.max(1, activeResize.rect.height)) * 100;
      if (activeResize.item.type === 'text') {
        activeResize.item.sizePct = Math.max(2.5, Math.min(22, activeResize.origSize + dxPct * 0.25));
      } else {
        activeResize.item.wPct = Math.max(6, Math.min(95, activeResize.origW + dxPct * 1.4));
        activeResize.item.hPct = Math.max(3, Math.min(95, activeResize.origH + dyPct * 1.4));
      }
      render();
    }
  }

  function onPointerUp() {
    activeDrag = null;
    activeResize = null;
  }

  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  document.addEventListener('pointerdown', (e) => {
    if (!e.target.closest?.('.rg-uov-item, #' + POP_ID + ', [data-rail="text"]')) {
      if (selectedId) {
        selectedId = null;
        render();
      }
      closeMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMenu();
      if (selectedId) {
        selectedId = null;
        render();
      }
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) return;
      const arr = getList();
      const i = arr.findIndex((o) => o.id === selectedId);
      if (i !== -1) {
        arr.splice(i, 1);
        selectedId = null;
        render();
      }
    }
  });

  function addItem(obj) {
    const arr = getList();
    arr.push(obj);
    selectedId = obj.id;
    render();
    return obj;
  }

  function addText(opts = {}) {
    return addItem(Object.assign({
      id: genId('txt'),
      type: 'text',
      text: 'Your Headline',
      xPct: 50,
      yPct: 22,
      sizePct: 7,
      color: '#FFFFFF',
      weight: 800,
      opacity: 1,
    }, opts));
  }

  function addImage(src, opts = {}) {
    return addItem(Object.assign({
      id: genId('img'),
      type: 'image',
      src,
      xPct: 50,
      yPct: 50,
      wPct: 28,
      hPct: 38,
      opacity: 1,
    }, opts));
  }

  function addVideo(src, opts = {}) {
    return addItem(Object.assign({
      id: genId('vid'),
      type: 'video',
      src,
      xPct: 50,
      yPct: 50,
      wPct: 34,
      hPct: 38,
      opacity: 1,
    }, opts));
  }

  function addShape(shape = 'rect', opts = {}) {
    return addItem(Object.assign({
      id: genId('shp'),
      type: 'shape',
      shape,
      color: '#8A5CC7',
      radius: shape === 'pill' ? 999 : 8,
      xPct: 50,
      yPct: 78,
      wPct: shape === 'circle' ? 14 : 28,
      hPct: shape === 'circle' ? 22 : 5,
      opacity: 0.9,
    }, opts));
  }

  function add3DCard(opts = {}) {
    return addItem(Object.assign({
      id: genId('c3d'),
      type: 'card3d',
      text: '3D Callout Card',
      color: '#1C1928',
      rotateX: 8,
      rotateY: -14,
      xPct: 72,
      yPct: 36,
      wPct: 28,
      hPct: 18,
      opacity: 0.96,
    }, opts));
  }

  function pickFile(accept, cb) {
    const isVid = accept.includes('video');
    let inp = isVid ? fileInputVid : fileInputImg;
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = accept;
      inp.style.display = 'none';
      document.body.appendChild(inp);
      if (isVid) fileInputVid = inp;
      else fileInputImg = inp;
    }
    inp.value = '';
    inp.onchange = () => {
      const f = inp.files?.[0];
      if (!f) return;
      if (isVid) {
        cb(URL.createObjectURL(f));
      } else {
        const r = new FileReader();
        r.onload = () => cb(String(r.result || ''));
        r.readAsDataURL(f);
      }
    };
    inp.click();
  }

  function closeMenu() {
    document.getElementById(POP_ID)?.remove();
  }

  function openAddMenu(anchorEl) {
    ensureStyles();
    const existing = document.getElementById(POP_ID);
    if (existing) { existing.remove(); return; }

    const pop = document.createElement('div');
    pop.id = POP_ID;
    pop.innerHTML = `
      <div class="rg-uov-pop-title">Add overlay to scene</div>
      <button type="button" data-uov-add="text"><svg viewBox="0 0 24 24"><path d="M4 7V5h16v2M12 5v14M9 19h6"/></svg><span>Text</span></button>
      <button type="button" data-uov-add="photo"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m21 15-5-5L5 20"/></svg><span>Photo / Cutout</span></button>
      <button type="button" data-uov-add="video"><svg viewBox="0 0 24 24"><rect x="2" y="5" width="15" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3"/></svg><span>Video Clip</span></button>
      <button type="button" data-uov-add="card3d"><svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 12 9 5 9-5"/></svg><span>3D Callout Card</span></button>
      <button type="button" data-uov-add="shape"><svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="2"/></svg><span>Accent Shape</span></button>
    `;
    document.body.appendChild(pop);

    if (anchorEl?.getBoundingClientRect) {
      const r = anchorEl.getBoundingClientRect();
      pop.style.left = `${Math.min(window.innerWidth - 224, Math.max(12, r.right + 10))}px`;
      pop.style.top = `${Math.min(window.innerHeight - 240, Math.max(12, r.top))}px`;
    } else {
      pop.style.left = '76px';
      pop.style.top = '180px';
    }

    pop.addEventListener('click', (e) => {
      const kind = e.target.closest('[data-uov-add]')?.dataset.uovAdd;
      if (!kind) return;
      closeMenu();
      if (kind === 'text') addText();
      else if (kind === 'photo') pickFile('image/*', (url) => addImage(url));
      else if (kind === 'video') pickFile('video/*', (url) => addVideo(url));
      else if (kind === 'card3d') add3DCard();
      else if (kind === 'shape') addShape('rect');
    });
  }

  function drawToCanvas(ctx, cw, ch, tplId) {
    const arr = getList(tplId);
    if (!arr.length) return;
    for (const item of arr) {
      const cx = (item.xPct / 100) * cw;
      const cy = (item.yPct / 100) * ch;
      ctx.save();
      ctx.globalAlpha = item.opacity ?? 1;
      if (item.type === 'text') {
        const fontPx = Math.max(12, Math.round((item.sizePct || 6.5) * ch / 100));
        ctx.font = `${item.weight || 700} ${fontPx}px Inter, sans-serif`;
        ctx.fillStyle = item.color || '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0,0,0,0.55)';
        ctx.shadowBlur = Math.round(fontPx * 0.25);
        ctx.fillText(item.text || '', cx, cy);
      } else if (item.type === 'shape') {
        const w = (item.wPct || 24) * cw / 100;
        const h = (item.hPct || 6) * ch / 100;
        ctx.fillStyle = item.color || '#8A5CC7';
        ctx.fillRect(cx - w * 0.5, cy - h * 0.5, w, h);
      }
      ctx.restore();
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function escapeAttr(s) {
    return escapeHtml(s).replace(/"/g, '&quot;');
  }
  function normalizeHex(c) {
    return /^#[0-9a-f]{6}$/i.test(c) ? c : '#8A5CC7';
  }

  function sync() {
    const stage = getStageEl();
    if (!stage) return;
    const tplId = getActiveTplId();
    if (tplId !== lastTplId || (getList(tplId).length > 0 && !stage.querySelector(`:scope > #${LAYER_ID}`))) {
      render();
    }
  }
  setInterval(sync, 450);

  document.addEventListener('click', (e) => {
    const railText = e.target.closest?.('.rg-rail-btn[data-rail="text"]');
    if (!railText) return;
    const stage = getStageEl();
    if (stage && stage.offsetParent !== null) {
      e.preventDefault();
      e.stopPropagation();
      openAddMenu(railText);
    }
  }, true);

  window.RegaarderStageOverlays = {
    addText,
    addImage,
    addVideo,
    addShape,
    add3DCard,
    openAddMenu,
    closeMenu,
    render,
    drawToCanvas,
    getOverlays: getList,
  };
})();
