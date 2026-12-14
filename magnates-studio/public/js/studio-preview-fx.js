/**
 * Shared Studio Effects & Transitions for Template Preview stages,
 * right-click context menus, and the right-hand Inspector bar.
 */
(function () {
  'use strict';

  const STUDIO_FX_ITEMS = [
    { id: 'pan-zoom', group: 'transition', label: 'Pan & Zoom', activeLabel: 'Remove Pan & Zoom', badge: 'Ken Burns' },
    { id: 'punch-zoom', group: 'transition', label: 'Add Punch Zoom', activeLabel: 'Remove Punch Zoom', badge: 'Vox Zoom' },
    { id: 'fly-through', group: 'transition', label: '3D Fly-Through', activeLabel: 'Remove 3D Fly-Through', badge: '3D Depth' },
    { id: 'directional-push', group: 'transition', label: 'Directional Push', activeLabel: 'Remove Directional Push', badge: 'Slide' },
    { id: 'morph-cut', group: 'transition', label: 'Morph Cut (Seamless Blend)', activeLabel: 'Remove Morph Cut', badge: 'Morph' },
    { id: 'foreground-reveal', group: 'transition', label: 'Foreground Reveal (Split Wipe)', activeLabel: 'Remove Reveal', badge: 'Reveal' },
    { id: 'parallax-25d', group: 'transition', label: '2.5D Parallax Photo', activeLabel: 'Remove 2.5D Parallax', badge: '2.5D Parallax' },
    { id: 'loupe', group: 'effect', label: 'Add Loupe Callout', activeLabel: 'Remove Loupe Lens', badge: 'Lens' },
    { id: 'dark-spotlight', group: 'effect', label: 'Add Dark Spotlight', activeLabel: 'Remove Spotlight', badge: 'Spotlight' },
    { id: 'whiteout', group: 'effect', label: 'Add Whiteout Fade', activeLabel: 'Remove Whiteout', badge: 'Whiteout' },
    { id: 'highlighter', group: 'effect', label: 'Add Animated Highlighter', activeLabel: 'Remove Highlighter', badge: 'Sweep' },
    { id: 'motion-blur', group: 'effect', label: 'Motion Blur', activeLabel: 'Remove Motion Blur', badge: 'Blur' }
  ];

  const BALANCE_NATIVE_MOTIONS = new Set([
    'punch-zoom', 'loupe', 'dark-spotlight', 'whiteout', 'highlighter', 'motion-blur'
  ]);

  const TRANSITION_CLASSES = STUDIO_FX_ITEMS
    .filter(it => it.group === 'transition')
    .map(it => 'rg-pfx-' + it.id)
    .concat(['rg-pfx-motion-blur']);

  const OVERLAY_CLASSES = ['rg-ofx-loupe', 'rg-ofx-dark-spotlight', 'rg-ofx-whiteout', 'rg-ofx-highlighter'];

  function getActiveTplId() {
    return (window.topCustomizerState?.currentTpl?.id) || '';
  }

  function getData(tplId) {
    const id = tplId || getActiveTplId();
    if (!id || typeof window.tplGetContextualData !== 'function') return {};
    return window.tplGetContextualData(id) || {};
  }

  function getState(tplId) {
    const d = getData(tplId);
    return {
      transition: d.studioTransitionFx || '',
      effect: d.studioOpticalFx || '',
      intensity: Number.isFinite(Number(d.studioFxIntensity)) ? Number(d.studioFxIntensity) : 1
    };
  }

  function resolveTarget(stage) {
    if (!stage) return null;
    return stage.querySelector('.ed-stage-card, .dts-scene, .tpl-receipt, .tw-scene, .tpl-checklist, .b-scene-3d')
      || stage.firstElementChild
      || stage;
  }

  function applyToStage(stage, tplId, previewFxId) {
    const host = stage || document.getElementById('tpl-modal-preview-stage');
    if (!host) return;
    const id = tplId || getActiveTplId();
    const state = getState(id);
    const previewItem = previewFxId ? STUDIO_FX_ITEMS.find(x => x.id === previewFxId) : null;
    const transitionId = previewItem?.group === 'transition' ? previewItem.id : state.transition;
    const effectId = previewItem?.group === 'effect' ? previewItem.id : state.effect;

    if (id === 'balance' && window.RegaarderBalanceSheet) {
      const balRoot = host.querySelector('.tpl-balance');
      if (balRoot) {
        if (previewFxId && BALANCE_NATIVE_MOTIONS.has(previewFxId)) {
          window.RegaarderBalanceSheet.previewMotion(balRoot, previewFxId);
          return;
        }
        if (!previewFxId && BALANCE_NATIVE_MOTIONS.has(effectId || transitionId)) {
          window.RegaarderBalanceSheet.previewMotion(balRoot, '');
        }
      }
    }

    const target = resolveTarget(host);
    if (target) {
      TRANSITION_CLASSES.forEach(cls => target.classList.remove(cls));
      target.style.setProperty('--rg-pfx-intensity', String(state.intensity));
      const activeMotion = transitionId || (effectId === 'motion-blur' ? 'motion-blur' : '');
      if (activeMotion) {
        // Restart animation cleanly when re-applying or previewing
        void target.offsetWidth;
        target.classList.add('rg-pfx-' + activeMotion);
      }
    }

    let overlay = host.querySelector('.rg-preview-fx-overlay');
    if (effectId && effectId !== 'motion-blur') {
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'rg-preview-fx-overlay';
        overlay.setAttribute('aria-hidden', 'true');
        host.appendChild(overlay);
      }
      OVERLAY_CLASSES.forEach(cls => overlay.classList.remove(cls));
      overlay.style.setProperty('--rg-pfx-intensity', String(state.intensity));
      overlay.classList.add('rg-ofx-' + effectId);
      overlay.hidden = false;
    } else if (overlay) {
      OVERLAY_CLASSES.forEach(cls => overlay.classList.remove(cls));
      overlay.hidden = true;
    }
  }

  function toggle(fxId, tplId) {
    const id = tplId || getActiveTplId();
    if (!id || typeof window.tplSetContextualData !== 'function') return;
    const item = STUDIO_FX_ITEMS.find(x => x.id === fxId);
    if (!item) return;
    const state = getState(id);
    const patch = {};
    if (item.group === 'transition') {
      patch.studioTransitionFx = state.transition === fxId ? '' : fxId;
    } else {
      patch.studioOpticalFx = state.effect === fxId ? '' : fxId;
    }
    if (id === 'balance') {
      const nextDocFx = patch.studioOpticalFx ?? patch.studioTransitionFx ?? '';
      patch.balanceDocumentMotion = BALANCE_NATIVE_MOTIONS.has(nextDocFx) ? nextDocFx : '';
    }
    window.tplSetContextualData(id, patch);
    const stage = document.getElementById('tpl-modal-preview-stage');
    applyToStage(stage, id);
    syncInspectorUI(id);
    if (patch.studioTransitionFx || patch.studioOpticalFx) {
      window.replayCustomizerMotion?.();
    }
  }

  function clearAll(tplId) {
    const id = tplId || getActiveTplId();
    if (!id || typeof window.tplSetContextualData !== 'function') return;
    const patch = { studioTransitionFx: '', studioOpticalFx: '' };
    if (id === 'balance') patch.balanceDocumentMotion = '';
    window.tplSetContextualData(id, patch);
    applyToStage(document.getElementById('tpl-modal-preview-stage'), id);
    syncInspectorUI(id);
  }

  function syncInspectorUI(tplId) {
    const state = getState(tplId);
    document.querySelectorAll('.rg-studio-fx-chip[data-fx-id]').forEach(btn => {
      const id = btn.dataset.fxId;
      const isActive = state.transition === id || state.effect === id;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  const FX_VISUAL_SVGS = {
    'pan-zoom': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="26" y="14" width="68" height="36" rx="3" stroke="#7C788A" stroke-dasharray="3 3" stroke-width="1.2"/><rect x="40" y="20" width="40" height="24" rx="2" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.4"/><line x1="26" y1="14" x2="94" y2="50" stroke="#AEABB8" stroke-dasharray="2 2" stroke-width="1"/></svg>',
    'punch-zoom': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="26" y="12" width="68" height="40" rx="3" stroke="#4E4A5C" stroke-width="1.2"/><rect x="44" y="22" width="32" height="20" rx="3" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-width="1.4"/><path d="M22 10l12 9M98 10l-12 9M22 54l12-9M98 54l-12-9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    'fly-through': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="22" y="10" width="76" height="44" rx="3" stroke="#4E4A5C" stroke-width="1.1"/><rect x="34" y="16" width="52" height="32" rx="3" stroke="#7C788A" stroke-width="1.2"/><rect x="46" y="22" width="28" height="20" rx="2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.4"/><path d="M60 40V26m0 0-5 5m5-5 5 5" stroke="#E1CEFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'directional-push': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="20" y="14" width="38" height="36" rx="3" fill="currentColor" fill-opacity="0.14" stroke="#7C788A" stroke-width="1.2"/><rect x="62" y="14" width="38" height="36" rx="3" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-width="1.4"/><path d="M40 32h38m0 0-6-6m6 6-6 6" stroke="#E1CEFF" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    'morph-cut': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="22" y="16" width="32" height="32" rx="4" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.3"/><circle cx="60" cy="32" r="16" fill="currentColor" fill-opacity="0.28"/><circle cx="84" cy="32" r="16" fill="currentColor" fill-opacity="0.52" stroke="currentColor" stroke-width="1.3"/><line x1="38" y1="32" x2="72" y2="32" stroke="#E1CEFF" stroke-dasharray="3 2" stroke-width="1.3"/></svg>',
    'foreground-reveal': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="28" y="14" width="64" height="36" rx="2" stroke="#7C788A" stroke-width="1.2"/><polygon points="56,14 68,14 62,50 50,50" fill="currentColor" fill-opacity="0.45"/><line x1="36" y1="32" x2="50" y2="32" stroke="#E1CEFF" stroke-width="1.5"/><line x1="70" y1="32" x2="84" y2="32" stroke="#E1CEFF" stroke-width="1.5"/></svg>',
    'parallax-25d': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><polygon points="30,36 74,24 92,40 48,52" fill="currentColor" fill-opacity="0.16" stroke="#6E6B7B" stroke-width="1.1"/><polygon points="30,28 74,16 92,32 48,44" fill="currentColor" fill-opacity="0.28" stroke="#9863E5" stroke-width="1.2"/><polygon points="30,20 74,8 92,24 48,36" fill="currentColor" fill-opacity="0.52" stroke="#E1CEFF" stroke-width="1.3"/></svg>',
    'loupe': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="24" y="14" width="72" height="36" rx="3" stroke="#4E4A5C" stroke-width="1.2"/><line x1="32" y1="24" x2="64" y2="24" stroke="#5A5668" stroke-width="2" stroke-linecap="round"/><line x1="32" y1="32" x2="56" y2="32" stroke="#5A5668" stroke-width="2" stroke-linecap="round"/><circle cx="72" cy="30" r="14" fill="currentColor" fill-opacity="0.22" stroke="#E1CEFF" stroke-width="1.6"/><line x1="82" y1="40" x2="92" y2="50" stroke="#E1CEFF" stroke-width="2.2" stroke-linecap="round"/></svg>',
    'dark-spotlight': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="24" y="12" width="72" height="40" rx="3" fill="#0D0D12" stroke="#4E4A5C" stroke-width="1.2"/><circle cx="60" cy="32" r="18" fill="currentColor" fill-opacity="0.18"/><circle cx="60" cy="32" r="11" fill="currentColor" fill-opacity="0.45" stroke="#E1CEFF" stroke-width="1.2"/></svg>',
    'whiteout': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="24" y="12" width="72" height="40" rx="3" fill="currentColor" fill-opacity="0.16" stroke="#7C788A" stroke-width="1.2"/><rect x="34" y="18" width="52" height="28" rx="3" fill="#EDEBF2" fill-opacity="0.35"/><rect x="44" y="23" width="32" height="18" rx="2" fill="#FFFFFF" fill-opacity="0.65"/></svg>',
    'highlighter': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="24" y="12" width="72" height="40" rx="3" stroke="#4E4A5C" stroke-width="1.2"/><line x1="34" y1="23" x2="86" y2="23" stroke="#5A5668" stroke-width="2.2" stroke-linecap="round"/><rect x="32" y="28" width="56" height="8" rx="2" fill="currentColor" fill-opacity="0.48" stroke="#E1CEFF" stroke-width="1"/><line x1="34" y1="42" x2="72" y2="42" stroke="#5A5668" stroke-width="2.2" stroke-linecap="round"/></svg>',
    'motion-blur': '<svg viewBox="0 0 120 64" width="100%" height="58" fill="none"><rect x="28" y="20" width="36" height="24" rx="3" fill="currentColor" fill-opacity="0.14"/><rect x="40" y="20" width="36" height="24" rx="3" fill="currentColor" fill-opacity="0.28"/><rect x="52" y="20" width="38" height="24" rx="3" fill="currentColor" fill-opacity="0.5" stroke="#E1CEFF" stroke-width="1.3"/><line x1="20" y1="26" x2="36" y2="26" stroke="#AEABB8" stroke-width="1.3" stroke-linecap="round"/><line x1="18" y1="38" x2="34" y2="38" stroke="#AEABB8" stroke-width="1.3" stroke-linecap="round"/></svg>'
  };

  function renderChip(item, state) {
    const isActive = state.transition === item.id || state.effect === item.id;
    const svg = FX_VISUAL_SVGS[item.id];
    if (svg) {
      return `<button type="button" class="rg-studio-fx-chip ${isActive ? 'is-active' : ''}" data-fx-id="${item.id}" aria-pressed="${isActive}" style="position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:8px;border-radius:10px;border:1px solid ${isActive ? '#9863E5' : '#36333F'};background:${isActive ? '#35234E' : '#1C1B23'};color:${isActive ? '#E1CEFF' : '#EDEBF2'};cursor:pointer;text-align:left;">
        ${isActive ? '<span style="position:absolute;top:6px;right:6px;width:16px;height:16px;border-radius:50%;background:#9863E5;color:#fff;font-size:10px;display:flex;align-items:center;justify-content:center;">✓</span>' : ''}
        <span style="width:100%;border-radius:6px;background:#14151E;color:${isActive ? '#9863E5' : '#8E8AA0'};overflow:hidden;display:block;">${svg}</span>
        <span style="display:flex;flex-direction:column;gap:1px;">
          <span style="font-size:12px;font-weight:600;color:${isActive ? '#E1CEFF' : '#EDEBF2'};">${item.label.replace(/^Add /, '').replace(/ \(.*\)$/, '')}</span>
          <span style="font-size:11px;color:#AEABB8;">${item.badge}</span>
        </span>
      </button>`;
    }
    return `<button type="button" class="rg-studio-fx-chip ${isActive ? 'is-active' : ''}" data-fx-id="${item.id}" aria-pressed="${isActive}">
      <span class="rg-studio-fx-name">${item.label.replace(/^Add /, '')}</span>
      <span class="rg-studio-fx-badge">${isActive ? 'Active' : item.badge}</span>
    </button>`;
  }

  function buildInspectorCard(tplId, groupFilter) {
    const state = getState(tplId);
    const items = groupFilter
      ? STUDIO_FX_ITEMS.filter(it => it.group === groupFilter)
      : STUDIO_FX_ITEMS;
    const card = document.createElement('div');
    card.className = 'rg-inspector-section rg-studio-fx-card';
    card.dataset.fxGroup = groupFilter || 'all';
    const isMotionOnly = groupFilter === 'transition';
    const cameraItems = items.filter(it => it.group === 'transition' && it.id !== 'parallax-25d');
    const depthItems = items.filter(it => it.id === 'parallax-25d');
    const opticalItems = isMotionOnly ? [] : items.filter(it => it.group === 'effect');
    card.innerHTML = `
      <div class="rg-section-header" style="display:flex !important;flex-direction:row !important;align-items:center;justify-content:space-between;gap:8px;width:100%;">
        <div>
          <span class="rg-section-title" style="font-size:13px;font-weight:600;color:#EDEBF2;">${isMotionOnly ? 'Camera & transitions' : 'Studio effects'}</span>
        </div>
        ${!isMotionOnly ? '<button type="button" class="rg-studio-fx-clear" style="background:transparent;border:none;color:#AEABB8;font-size:12px;cursor:pointer;padding:2px 6px;">Reset</button>' : ''}
      </div>
      ${cameraItems.length ? `
        <span style="font-size:12px;font-weight:500;color:#AEABB8;margin-top:4px;display:block;">Camera moves</span>
        <div class="rg-studio-fx-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px;">
          ${cameraItems.map(it => renderChip(it, state)).join('')}
        </div>
      ` : ''}
      ${depthItems.length ? `
        <div style="border-top:1px solid rgba(255,255,255,0.06);margin-top:16px;padding-top:14px;">
          <span style="font-size:12px;font-weight:500;color:#AEABB8;display:block;margin-bottom:8px;">Depth effects</span>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
            ${depthItems.map(it => renderChip(it, state)).join('')}
          </div>
        </div>
      ` : ''}
      ${opticalItems.length ? `
        <div style="border-top:1px solid rgba(255,255,255,0.06);margin-top:16px;padding-top:14px;">
          <span style="font-size:12px;font-weight:500;color:#AEABB8;display:block;margin-bottom:8px;">Optical &amp; highlight effects</span>
          <div class="rg-studio-fx-grid" style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
            ${opticalItems.map(it => renderChip(it, state)).join('')}
          </div>
        </div>
      ` : ''}
      ${!isMotionOnly ? `<div class="rg-slider-row" style="margin-top:14px;">
        <div class="rg-slider-header">
          <span style="font-size:12px;font-weight:500;color:#AEABB8;">Effect intensity</span>
          <span class="rg-slider-val" data-fx-intensity-val>${Math.round(state.intensity * 100)}%</span>
        </div>
        <input type="range" class="rg-range" data-fx-intensity min="35" max="150" step="5" value="${Math.round(state.intensity * 100)}">
      </div>` : ''}
    `;

    card.querySelectorAll('.rg-studio-fx-chip').forEach(btn => {
      btn.addEventListener('click', () => toggle(btn.dataset.fxId, tplId));
    });
    card.querySelector('.rg-studio-fx-clear')?.addEventListener('click', () => clearAll(tplId));
    const range = card.querySelector('[data-fx-intensity]');
    if (range) {
      range.addEventListener('input', () => {
        const val = Number(range.value) / 100;
        card.querySelector('[data-fx-intensity-val]').textContent = range.value + '%';
        window.tplSetContextualData?.(tplId, { studioFxIntensity: val });
        applyToStage(document.getElementById('tpl-modal-preview-stage'), tplId);
      });
    }
    return card;
  }

  function appendToInspector(tplId, panes) {
    if (!panes) return;
    if (panes.effects && !panes.effects.querySelector('.rg-studio-fx-card')) {
      panes.effects.appendChild(buildInspectorCard(tplId));
    }
    if (panes.motion && !panes.motion.querySelector('.rg-studio-fx-card')) {
      panes.motion.appendChild(buildInspectorCard(tplId, 'transition'));
    }
  }

  function buildContextMenuSection(menuEl, tplId, onPicked) {
    const id = tplId || getActiveTplId();
    const state = getState(id);
    const wrap = document.createElement('div');
    wrap.className = 'rg-cta-studio-fx';
    const makeGroup = (title, items) => `
      <div class="rg-cta-group-label">${title}</div>
      ${items.map(it => {
        const active = state.transition === it.id || state.effect === it.id;
        return `<button type="button" class="rg-cta-item ${active ? 'is-active' : ''}" data-studio-fx="${it.id}">
          <span class="rg-cta-fx-label">${active ? it.activeLabel : it.label}</span>
          <span class="rg-cta-fx-badge">${active ? 'Active' : it.badge}</span>
        </button>`;
      }).join('')}
    `;
    wrap.innerHTML =
      '<div class="rg-cta-sep"></div>' +
      makeGroup('Transitions & Camera', STUDIO_FX_ITEMS.filter(i => i.group === 'transition')) +
      '<div class="rg-cta-sep"></div>' +
      makeGroup('Focus & Optical FX', STUDIO_FX_ITEMS.filter(i => i.group === 'effect'));

    const stage = document.getElementById('tpl-modal-preview-stage');
    wrap.querySelectorAll('[data-studio-fx]').forEach(btn => {
      const fxId = btn.dataset.studioFx;
      btn.addEventListener('mouseenter', () => applyToStage(stage, id, fxId));
      btn.addEventListener('focus', () => applyToStage(stage, id, fxId));
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggle(fxId, id);
        onPicked?.();
      });
    });
    wrap.addEventListener('mouseleave', () => applyToStage(stage, id));
    menuEl.stopStudioFxPreview = () => applyToStage(stage, id);
    return wrap;
  }

  function buildToolbarPopoverHtml(tplId) {
    const state = getState(tplId);
    const makeGroup = (title, group) => `
      <div class="rg-ctx-popover-header">${title}</div>
      ${STUDIO_FX_ITEMS.filter(i => i.group === group).map(it => {
        const active = state.transition === it.id || state.effect === it.id;
        return `<button type="button" class="rg-ctx-menu-item ${active ? 'is-selected' : ''}" data-ctx-studio-fx="${it.id}">
          <span class="rg-ctx-menu-item-left"><span>${it.label.replace(/^Add /, '')}</span></span>
          <span class="rg-ctx-menu-kbd">${active ? '✓' : it.badge}</span>
        </button>`;
      }).join('')}
    `;
    return `
      <div class="rg-ctx-fx-scroll">
        ${makeGroup('Transitions & Camera', 'transition')}
        <div class="rg-ctx-menu-sep"></div>
        ${makeGroup('Focus & Optical FX', 'effect')}
      </div>
      <div class="rg-ctx-menu-sep"></div>
      <button type="button" class="rg-ctx-menu-item" data-ctx-studio-fx-clear>
        <span class="rg-ctx-menu-item-left"><span>Reset Effects</span></span>
        <span class="rg-ctx-menu-kbd">Clear</span>
      </button>
    `;
  }

  function wireToolbarPopover(popEl, tplId, getTriggerBtn) {
    if (!popEl) return;
    const id = tplId || getActiveTplId();
    const stage = document.getElementById('tpl-modal-preview-stage');
    const syncPopover = () => {
      const state = getState(id);
      const hasAny = Boolean(state.transition || state.effect);
      getTriggerBtn?.()?.classList.toggle('is-active', hasAny);
      popEl.querySelectorAll('[data-ctx-studio-fx]').forEach(btn => {
        const fxId = btn.dataset.ctxStudioFx;
        const active = state.transition === fxId || state.effect === fxId;
        btn.classList.toggle('is-selected', active);
        const kbd = btn.querySelector('.rg-ctx-menu-kbd');
        const meta = STUDIO_FX_ITEMS.find(x => x.id === fxId);
        if (kbd && meta) kbd.textContent = active ? '✓' : meta.badge;
      });
    };
    popEl.querySelectorAll('[data-ctx-studio-fx]').forEach(btn => {
      btn.addEventListener('mouseenter', () => applyToStage(stage, id, btn.dataset.ctxStudioFx));
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggle(btn.dataset.ctxStudioFx, id);
        syncPopover();
      });
    });
    popEl.querySelector('[data-ctx-studio-fx-clear]')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      clearAll(id);
      syncPopover();
    });
    popEl.addEventListener('mouseleave', () => applyToStage(stage, id));
  }

  window.RegaarderStudioPreviewFx = {
    ITEMS: STUDIO_FX_ITEMS,
    getState,
    toggle,
    clearAll,
    applyToStage,
    appendToInspector,
    buildContextMenuSection,
    buildToolbarPopoverHtml,
    wireToolbarPopover,
    syncInspectorUI
  };
})();
