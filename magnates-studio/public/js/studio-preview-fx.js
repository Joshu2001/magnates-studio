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

  function renderChip(item, state) {
    const isActive = state.transition === item.id || state.effect === item.id;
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
    card.innerHTML = `
      <div class="rg-section-header" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div>
          <span class="rg-section-title">${isMotionOnly ? 'Camera & Transitions' : 'Studio Effects'}</span>
          <span class="rg-section-subtitle">${isMotionOnly ? 'One-click pan, zoom, and transition motion.' : 'Apply Studio transitions, zoom, spotlight, or blur.'}</span>
        </div>
        ${!isMotionOnly ? '<button type="button" class="rg-studio-fx-clear">Reset</button>' : ''}
      </div>
      <div class="rg-studio-fx-grid">
        ${items.map(it => renderChip(it, state)).join('')}
      </div>
      ${!isMotionOnly ? `<div class="rg-slider-row" style="margin-top:10px;">
        <div class="rg-slider-header">
          <span>Effect Intensity</span>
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
