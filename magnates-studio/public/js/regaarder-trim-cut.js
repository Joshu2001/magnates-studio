/**
 * Regaarder Studio — Stage Trim & Cut Panel
 * Replaces the old Theater toggle in #tpl-modal-stage-toolbar with an inline
 * bottom-anchored Trim & Cut filmstrip scrubber matching the Studio design spec.
 */
(function () {
  'use strict';

  const MIN_RANGE_SEC = 0.5;
  const THUMB_COUNT = 10;

  const state = {
    isOpen: false,
    mode: 'trim', // 'trim' | 'cut'
    totalDur: 9.0,
    startSec: 0,
    endSec: 9.0,
    playheadSec: 0,
    prevPlayheadSec: 0,
    wasPlaying: false,
    dragging: null, // 'left' | 'right' | 'move' | 'scrub' | null
    dragOriginX: 0,
    dragStartSec: 0,
    dragEndSec: 0
  };

  let panelEl = null;
  let refs = {};

  function getActiveSceneContext() {
    const scenes = Array.isArray(window.projectScenes) ? window.projectScenes : null;
    const idx = typeof window.activeStoryboardSceneIndex === 'number' ? window.activeStoryboardSceneIndex : 0;
    const scene = scenes && scenes[idx] ? scenes[idx] : null;
    const topState = window.topCustomizerState || null;
    const durRaw = Number(scene?.duration || topState?.duration || 9);
    const totalDur = Number.isFinite(durRaw) && durRaw > 0 ? durRaw : 9;
    return { scenes, idx, scene, topState, totalDur };
  }

  function getSceneOffsetStart(scenes, idx) {
    if (!Array.isArray(scenes) || scenes.length <= 1) return 0;
    let offset = 0;
    for (let i = 0; i < idx; i++) {
      offset += Number(scenes[i]?.duration) || 6;
    }
    return offset;
  }

  function formatEdgeTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const mins = Math.floor(s / 60);
    const rem = Math.floor(s % 60);
    return `${mins}:${String(rem).padStart(2, '0')}`;
  }

  function formatPreciseTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    const whole = Math.floor(rem);
    const tenths = Math.round((rem - whole) * 10);
    const adjWhole = tenths === 10 ? whole + 1 : whole;
    const adjTenths = tenths === 10 ? 0 : tenths;
    const finalMins = adjWhole >= 60 ? mins + 1 : mins;
    const finalSec = adjWhole >= 60 ? 0 : adjWhole;
    return `${finalMins}:${String(finalSec).padStart(2, '0')}.${adjTenths}s`;
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  function notify(msg, type = 'success') {
    try {
      if (typeof window.showTextTimingAlert === 'function') {
        window.showTextTimingAlert(msg, type);
        setTimeout(() => {
          try { window.showTextTimingAlert(''); } catch (_) {}
        }, 2000);
        return;
      }
      if (typeof window.showToast === 'function') {
        window.showToast(msg);
      }
    } catch (_) {}
  }

  function seekStage(localSec) {
    const { scenes, idx } = getActiveSceneContext();
    const offset = getSceneOffsetStart(scenes, idx);
    const target = offset + clamp(localSec, 0, state.totalDur);
    if (typeof window.renderCustomizerFrameAtTime === 'function') {
      window.renderCustomizerFrameAtTime(target, { seek: true });
    }
  }

  function pauseStagePlayback() {
    const topState = window.topCustomizerState;
    if (!topState) return false;
    const wasPlaying = !!topState.isPlaying;
    if (wasPlaying) {
      topState.isPlaying = false;
      const playBtn = document.getElementById('btn-tpl-modal-play-toggle');
      if (playBtn) playBtn.textContent = '\u25b6 Play';
      const iconPlay = document.getElementById('tpl-hud-icon-play');
      const iconPause = document.getElementById('tpl-hud-icon-pause');
      if (iconPlay && iconPause) {
        iconPlay.style.display = 'block';
        iconPause.style.display = 'none';
      }
      const aud = document.getElementById('modal-customizer-audio-player');
      if (aud) {
        try { aud.pause(); } catch (_) {}
      }
      if (typeof window.rgUpdateStagePlaybackOverlay === 'function') {
        window.rgUpdateStagePlaybackOverlay(true, { silent: true });
      }
    }
    return wasPlaying;
  }

  function restoreStagePlayback(shouldPlay) {
    if (!shouldPlay) return;
    const topState = window.topCustomizerState;
    if (!topState) return;
    topState.isPlaying = true;
    topState.startTime = performance.now() - (Number(topState.currentTime) || 0) * 1000;
    const playBtn = document.getElementById('btn-tpl-modal-play-toggle');
    if (playBtn) playBtn.textContent = '\u275a\u275a Pause';
    const iconPlay = document.getElementById('tpl-hud-icon-play');
    const iconPause = document.getElementById('tpl-hud-icon-pause');
    if (iconPlay && iconPause) {
      iconPlay.style.display = 'none';
      iconPause.style.display = 'block';
    }
    const aud = document.getElementById('modal-customizer-audio-player');
    if (aud && aud.src) {
      try { aud.play().catch(() => {}); } catch (_) {}
    }
    if (typeof window.rgUpdateStagePlaybackOverlay === 'function') {
      window.rgUpdateStagePlaybackOverlay(true);
    }
  }

  function isCanvasVisiblyPopulated(canvas) {
    if (!canvas || !canvas.width || !canvas.height) return false;
    try {
      const probe = document.createElement('canvas');
      probe.width = 16;
      probe.height = 9;
      const pctx = probe.getContext('2d', { willReadFrequently: true });
      if (!pctx) return false;
      pctx.drawImage(canvas, 0, 0, 16, 9);
      const data = pctx.getImageData(0, 0, 16, 9).data;
      let nonTransparent = 0;
      let lumSum = 0;
      let lumSqSum = 0;
      const total = 16 * 9;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a > 12) nonTransparent++;
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        lumSum += lum;
        lumSqSum += lum * lum;
      }
      if (nonTransparent < total * 0.25) return false;
      const mean = lumSum / total;
      const variance = Math.max(0, (lumSqSum / total) - (mean * mean));
      // Reject pure-black / cleared WebGL buffers (preserveDrawingBuffer: false)
      return mean > 6 || variance > 16;
    } catch (_) {
      return false;
    }
  }

  function resolveThumbnailSources() {
    const { scene, topState } = getActiveSceneContext();
    const raw = [];

    // 1. Active storyboard dock thumbnail (matches the exact image shown under Scene 01!)
    const dockImgs = document.querySelectorAll(
      '#modal-scenes-storyboard-row .rg-sb-card.is-active img, #modal-scenes-storyboard-row [aria-current="true"] img, #modal-scenes-storyboard-row .rg-sb-card img, .rg-sb-card img'
    );
    dockImgs.forEach((im) => {
      if (im.currentSrc) raw.push(im.currentSrc);
      if (im.src) raw.push(im.src);
    });

    // 2. Explicit scene & customizer asset URLs
    if (scene?.thumb) raw.push(scene.thumb);
    if (scene?.prim) raw.push(scene.prim);
    if (scene?.sec) raw.push(scene.sec);
    if (topState?.primaryUrl) raw.push(topState.primaryUrl);
    if (topState?.secondaryUrl) raw.push(topState.secondaryUrl);
    if (topState?.currentTpl?.thumbnail) raw.push(topState.currentTpl.thumbnail);
    if (topState?.currentTpl?.defaultImage) raw.push(topState.currentTpl.defaultImage);
    if (topState?.currentTpl?.secondaryImage) raw.push(topState.currentTpl.secondaryImage);

    // 3. Largest real visible <img> inside the preview stage
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      const stageImgs = Array.from(stage.querySelectorAll('img'))
        .filter((im) => (im.currentSrc || im.src) && im.naturalWidth >= 120 && im.naturalHeight >= 80)
        .sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight));
      stageImgs.forEach((im) => raw.push(im.currentSrc || im.src));

      // 4. Live <video> frame snapshot (if decoded)
      const stageVideo = stage.querySelector('video');
      if (stageVideo && stageVideo.readyState >= 2 && stageVideo.videoWidth > 0) {
        try {
          const tmp = document.createElement('canvas');
          tmp.width = 160;
          tmp.height = 90;
          const ctx = tmp.getContext('2d');
          ctx.drawImage(stageVideo, 0, 0, tmp.width, tmp.height);
          if (isCanvasVisiblyPopulated(tmp)) {
            raw.push(tmp.toDataURL('image/jpeg', 0.72));
          }
        } catch (_) {}
      }

      // 5. Fallback: live <canvas> ONLY if verified non-blank / non-black (skips cleared WebGL buffers!)
      const stageCanvases = stage.querySelectorAll('canvas');
      for (const cv of stageCanvases) {
        if (isCanvasVisiblyPopulated(cv)) {
          try {
            const tmp = document.createElement('canvas');
            tmp.width = 192;
            tmp.height = 108;
            tmp.getContext('2d').drawImage(cv, 0, 0, tmp.width, tmp.height);
            if (isCanvasVisiblyPopulated(tmp)) {
              raw.push(tmp.toDataURL('image/jpeg', 0.75));
              break;
            }
          } catch (_) {}
        }
      }
    }

    // Deduplicate non-empty URLs while preserving priority order
    const seen = new Set();
    return raw.filter((u) => {
      if (typeof u !== 'string') return false;
      const trimmed = u.trim();
      if (!trimmed || seen.has(trimmed)) return false;
      seen.add(trimmed);
      return true;
    });
  }

  function setTileImageWithFallback(imgEl, sources, idx = 0) {
    if (!sources.length || idx >= sources.length) {
      imgEl.remove();
      return;
    }
    imgEl.onerror = () => setTileImageWithFallback(imgEl, sources, idx + 1);
    imgEl.src = sources[idx];
  }

  function renderFilmstrip() {
    if (!refs.filmstrip) return;
    refs.filmstrip.innerHTML = '';

    const sources = resolveThumbnailSources();
    for (let i = 0; i < THUMB_COUNT; i++) {
      const tile = document.createElement('div');
      tile.className = 'rg-tc-thumb';
      if (sources.length) {
        const img = document.createElement('img');
        img.alt = '';
        img.decoding = 'async';
        img.draggable = false;
        setTileImageWithFallback(img, sources, 0);
        tile.appendChild(img);
      } else {
        tile.style.background = 'linear-gradient(135deg, #272630 0%, #1c1b24 100%)';
      }
      refs.filmstrip.appendChild(tile);
    }
  }

  function syncToolbarButton() {
    const btn = document.getElementById('btn-tpl-modal-trim');
    if (!btn) return;
    btn.classList.toggle('is-active', state.isOpen);
    btn.setAttribute('aria-pressed', state.isOpen ? 'true' : 'false');
    btn.title = state.isOpen ? 'Close Trim & Cut' : 'Trim & Cut clip';
  }

  function renderUI() {
    if (!panelEl) return;
    panelEl.dataset.mode = state.mode;

    const dur = Math.max(0.1, state.totalDur);
    const leftPct = clamp((state.startSec / dur) * 100, 0, 100);
    const rightPct = clamp((state.endSec / dur) * 100, 0, 100);
    const widthPct = Math.max(0, rightPct - leftPct);
    const playPct = clamp((state.playheadSec / dur) * 100, 0, 100);

    refs.dimLeft.style.width = `${leftPct}%`;
    refs.dimRight.style.width = `${100 - rightPct}%`;
    refs.selection.style.left = `${leftPct}%`;
    refs.selection.style.width = `${widthPct}%`;
    refs.playhead.style.left = `${playPct}%`;

    refs.timeStart.textContent = formatEdgeTime(0);
    refs.timeEnd.textContent = formatEdgeTime(dur);

    const selDur = Math.max(0, state.endSec - state.startSec);
    const labelPrefix = state.mode === 'cut' ? 'Cut out' : 'Selected';
    refs.summary.innerHTML = `${labelPrefix}: <strong>${formatPreciseTime(state.startSec)} - ${formatPreciseTime(state.endSec)}</strong> <span class="rg-tc-summary-dur">(${selDur.toFixed(1)}s)</span>`;

    // Segmented control active state
    refs.modeTrimBtn.classList.toggle('is-active', state.mode === 'trim');
    refs.modeTrimBtn.setAttribute('aria-pressed', state.mode === 'trim' ? 'true' : 'false');
    refs.modeCutBtn.classList.toggle('is-active', state.mode === 'cut');
    refs.modeCutBtn.setAttribute('aria-pressed', state.mode === 'cut' ? 'true' : 'false');

    // ARIA values on handles
    refs.handleLeft.setAttribute('aria-valuemin', '0');
    refs.handleLeft.setAttribute('aria-valuemax', String(dur));
    refs.handleLeft.setAttribute('aria-valuenow', state.startSec.toFixed(1));
    refs.handleRight.setAttribute('aria-valuemin', '0');
    refs.handleRight.setAttribute('aria-valuemax', String(dur));
    refs.handleRight.setAttribute('aria-valuenow', state.endSec.toFixed(1));

    syncToolbarButton();
  }

  function buildPanel() {
    const existing = document.getElementById('rg-trim-cut-panel');
    if (existing) {
      panelEl = existing;
      refs = {
        modeTrimBtn: existing.querySelector('[data-tc-mode="trim"]'),
        modeCutBtn: existing.querySelector('[data-tc-mode="cut"]'),
        closeBtn: existing.querySelector('.rg-tc-close-btn'),
        track: existing.querySelector('.rg-tc-track'),
        filmstrip: existing.querySelector('.rg-tc-filmstrip'),
        dimLeft: existing.querySelector('.rg-tc-dim-left'),
        dimRight: existing.querySelector('.rg-tc-dim-right'),
        selection: existing.querySelector('.rg-tc-selection'),
        selFrame: existing.querySelector('.rg-tc-selection-frame'),
        handleLeft: existing.querySelector('.rg-tc-handle-left'),
        handleRight: existing.querySelector('.rg-tc-handle-right'),
        playhead: existing.querySelector('.rg-tc-playhead'),
        timeStart: existing.querySelector('.rg-tc-time-start'),
        timeEnd: existing.querySelector('.rg-tc-time-end'),
        summary: existing.querySelector('.rg-tc-summary'),
        cancelBtn: existing.querySelector('.rg-tc-btn-cancel'),
        doneBtn: existing.querySelector('.rg-tc-btn-done')
      };
      return existing;
    }

    const stageCont = document.getElementById('tpl-modal-preview-stage-container');
    if (!stageCont) return null;

    const el = document.createElement('div');
    el.id = 'rg-trim-cut-panel';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Trim and Cut');
    el.dataset.mode = 'trim';

    el.innerHTML = `
      <div class="rg-tc-header">
        <h3 class="rg-tc-title">Trim &amp; Cut</h3>
        <div class="rg-tc-header-right">
          <div class="rg-tc-mode-switch" role="group" aria-label="Edit mode">
            <button type="button" class="rg-tc-mode-btn is-active" data-tc-mode="trim" aria-pressed="true">Trim</button>
            <button type="button" class="rg-tc-mode-btn" data-tc-mode="cut" aria-pressed="false">Cut out</button>
          </div>
          <button type="button" class="rg-tc-close-btn" aria-label="Close Trim &amp; Cut" title="Close (Esc)">
            <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
              <path d="M4.5 4.5l9 9M13.5 4.5l-9 9"/>
            </svg>
          </button>
        </div>
      </div>

      <div class="rg-tc-track">
        <div class="rg-tc-filmstrip" aria-hidden="true"></div>
        <div class="rg-tc-dim-left" aria-hidden="true"></div>
        <div class="rg-tc-dim-right" aria-hidden="true"></div>
        <div class="rg-tc-selection">
          <div class="rg-tc-selection-frame" title="Drag to shift selection">
            <div class="rg-tc-cut-overlay" aria-hidden="true"></div>
          </div>
          <button type="button" class="rg-tc-handle rg-tc-handle-left" role="slider" aria-label="Trim start" title="Drag to set start time">
            <span class="rg-tc-grip-bar"></span>
            <span class="rg-tc-grip-bar"></span>
          </button>
          <button type="button" class="rg-tc-handle rg-tc-handle-right" role="slider" aria-label="Trim end" title="Drag to set end time">
            <span class="rg-tc-grip-bar"></span>
            <span class="rg-tc-grip-bar"></span>
          </button>
        </div>
        <div class="rg-tc-playhead" aria-hidden="true">
          <svg class="rg-tc-playhead-cap" viewBox="0 0 11 8" fill="none">
            <path d="M1.6 1h7.8a1 1 0 0 1 .85 1.5L6.3 7.3a1 1 0 0 1-1.6 0L.75 2.5A1 1 0 0 1 1.6 1Z" fill="#FFFFFF" stroke="rgba(155,107,255,0.85)" stroke-width="1"/>
          </svg>
          <div class="rg-tc-playhead-line"></div>
          <svg class="rg-tc-playhead-cap" viewBox="0 0 11 8" fill="none">
            <path d="M1.6 7h7.8a1 1 0 0 0 .85-1.5L6.3.7a1 1 0 0 0-1.6 0L.75 5.5A1 1 0 0 0 1.6 7Z" fill="#FFFFFF" stroke="rgba(155,107,255,0.85)" stroke-width="1"/>
          </svg>
        </div>
      </div>

      <div class="rg-tc-times">
        <span class="rg-tc-time-start">0:00</span>
        <span class="rg-tc-time-end">0:09</span>
      </div>

      <div class="rg-tc-footer">
        <div class="rg-tc-summary">Selected: <strong>0:00.0s - 0:09.0s</strong> <span class="rg-tc-summary-dur">(9.0s)</span></div>
        <div class="rg-tc-actions">
          <button type="button" class="rg-tc-btn-cancel">Cancel</button>
          <button type="button" class="rg-tc-btn-done">Done</button>
        </div>
      </div>
    `;

    stageCont.appendChild(el);
    panelEl = el;
    refs = {
      modeTrimBtn: el.querySelector('[data-tc-mode="trim"]'),
      modeCutBtn: el.querySelector('[data-tc-mode="cut"]'),
      closeBtn: el.querySelector('.rg-tc-close-btn'),
      track: el.querySelector('.rg-tc-track'),
      filmstrip: el.querySelector('.rg-tc-filmstrip'),
      dimLeft: el.querySelector('.rg-tc-dim-left'),
      dimRight: el.querySelector('.rg-tc-dim-right'),
      selection: el.querySelector('.rg-tc-selection'),
      selFrame: el.querySelector('.rg-tc-selection-frame'),
      handleLeft: el.querySelector('.rg-tc-handle-left'),
      handleRight: el.querySelector('.rg-tc-handle-right'),
      playhead: el.querySelector('.rg-tc-playhead'),
      timeStart: el.querySelector('.rg-tc-time-start'),
      timeEnd: el.querySelector('.rg-tc-time-end'),
      summary: el.querySelector('.rg-tc-summary'),
      cancelBtn: el.querySelector('.rg-tc-btn-cancel'),
      doneBtn: el.querySelector('.rg-tc-btn-done')
    };

    bindPanelEvents();
    return el;
  }

  function pointerToTime(clientX) {
    const rect = refs.track.getBoundingClientRect();
    if (!rect.width) return 0;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    return Math.round(ratio * state.totalDur * 10) / 10;
  }

  function startDrag(kind, e) {
    e.preventDefault();
    e.stopPropagation();
    const clientX = typeof e.clientX === 'number' ? e.clientX : (e.touches?.[0]?.clientX || 0);
    state.dragging = kind;
    state.dragOriginX = clientX;
    state.dragStartSec = state.startSec;
    state.dragEndSec = state.endSec;

    if (kind === 'left') {
      refs.handleLeft.classList.add('is-dragging');
      document.body.style.cursor = 'ew-resize';
    } else if (kind === 'right') {
      refs.handleRight.classList.add('is-dragging');
      document.body.style.cursor = 'ew-resize';
    } else if (kind === 'move') {
      document.body.style.cursor = 'grabbing';
    } else if (kind === 'scrub') {
      state.playheadSec = pointerToTime(clientX);
      seekStage(state.playheadSec);
      renderUI();
    }

    const onMove = (ev) => {
      if (!state.dragging) return;
      const cx = typeof ev.clientX === 'number' ? ev.clientX : (ev.touches?.[0]?.clientX || 0);
      const minGap = Math.min(MIN_RANGE_SEC, state.totalDur * 0.2);

      if (state.dragging === 'left') {
        const t = pointerToTime(cx);
        state.startSec = clamp(t, 0, state.endSec - minGap);
        state.playheadSec = state.startSec;
        seekStage(state.startSec);
      } else if (state.dragging === 'right') {
        const t = pointerToTime(cx);
        state.endSec = clamp(t, state.startSec + minGap, state.totalDur);
        state.playheadSec = state.endSec;
        seekStage(state.endSec);
      } else if (state.dragging === 'move') {
        const rect = refs.track.getBoundingClientRect();
        if (rect.width > 0) {
          const deltaSec = ((cx - state.dragOriginX) / rect.width) * state.totalDur;
          const span = state.dragEndSec - state.dragStartSec;
          const nextStart = clamp(state.dragStartSec + deltaSec, 0, state.totalDur - span);
          state.startSec = Math.round(nextStart * 10) / 10;
          state.endSec = Math.round((state.startSec + span) * 10) / 10;
          state.playheadSec = clamp(state.playheadSec, state.startSec, state.endSec);
          seekStage(state.playheadSec);
        }
      } else if (state.dragging === 'scrub') {
        state.playheadSec = pointerToTime(cx);
        seekStage(state.playheadSec);
      }
      renderUI();
    };

    const onUp = () => {
      state.dragging = null;
      document.body.style.cursor = '';
      refs.handleLeft.classList.remove('is-dragging');
      refs.handleRight.classList.remove('is-dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function handleKeyboardNudge(side, e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const step = e.shiftKey ? 0.5 : 0.1;
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const minGap = Math.min(MIN_RANGE_SEC, state.totalDur * 0.2);

    if (side === 'left') {
      state.startSec = clamp(Math.round((state.startSec + dir * step) * 10) / 10, 0, state.endSec - minGap);
      state.playheadSec = state.startSec;
      seekStage(state.startSec);
    } else {
      state.endSec = clamp(Math.round((state.endSec + dir * step) * 10) / 10, state.startSec + minGap, state.totalDur);
      state.playheadSec = state.endSec;
      seekStage(state.endSec);
    }
    renderUI();
  }

  function bindPanelEvents() {
    refs.modeTrimBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMode('trim');
    });
    refs.modeCutBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMode('cut');
    });
    refs.closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      close({ cancel: true });
    });
    refs.cancelBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      close({ cancel: true });
    });
    refs.doneBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      applyAndClose();
    });

    refs.handleLeft.addEventListener('pointerdown', (e) => startDrag('left', e));
    refs.handleRight.addEventListener('pointerdown', (e) => startDrag('right', e));
    refs.selFrame.addEventListener('pointerdown', (e) => startDrag('move', e));
    refs.track.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.rg-tc-handle') || e.target.closest('.rg-tc-selection-frame')) return;
      startDrag('scrub', e);
    });

    refs.handleLeft.addEventListener('keydown', (e) => handleKeyboardNudge('left', e));
    refs.handleRight.addEventListener('keydown', (e) => handleKeyboardNudge('right', e));
  }

  function applyAndClose() {
    const { scenes, idx, scene, topState, totalDur } = getActiveSceneContext();
    const startSec = Math.round(state.startSec * 10) / 10;
    const endSec = Math.round(state.endSec * 10) / 10;
    const span = Math.max(0, Math.round((endSec - startSec) * 10) / 10);

    if (state.mode === 'trim') {
      const nextDur = Math.max(MIN_RANGE_SEC, span);
      if (scene) {
        scene.trimIn = (Number(scene.trimIn) || 0) + startSec;
        scene.trimOut = (Number(scene.trimIn) || 0) + nextDur;
        scene.duration = nextDur;
      }
      if (topState) {
        topState.duration = nextDur;
      }
      if (typeof window.populateModalScenesStoryboard === 'function') {
        try { window.populateModalScenesStoryboard(); } catch (_) {}
      }
      if (typeof window.recordState === 'function') {
        try { window.recordState('Trim Scene'); } catch (_) {}
      }
      seekStage(0);
      notify(`Trimmed to ${nextDur.toFixed(1)}s`, 'success');
    } else {
      // Cut out mode: remove [startSec, endSec] from active scene
      const cutStart = clamp(startSec, 0, totalDur);
      const cutEnd = clamp(endSec, cutStart, totalDur);
      const removed = Math.round((cutEnd - cutStart) * 10) / 10;

      if (removed >= totalDur - 0.15) {
        notify('Cannot cut out the entire scene.', 'warning');
        return;
      }

      if (cutStart > 0.2 && cutEnd < totalDur - 0.2 && Array.isArray(scenes) && scene) {
        // Middle cut: split scene into two kept segments
        const firstDur = Math.max(MIN_RANGE_SEC, Math.round(cutStart * 10) / 10);
        const secondDur = Math.max(MIN_RANGE_SEC, Math.round((totalDur - cutEnd) * 10) / 10);
        const part2 = {
          ...scene,
          id: `scene-${Date.now()}-${idx + 1}`,
          title: `${scene.title || `Scene ${String(idx + 1).padStart(2, '0')}`} (Part 2)`,
          duration: secondDur,
          trimIn: (Number(scene.trimIn) || 0) + cutEnd
        };
        scene.duration = firstDur;
        scenes.splice(idx + 1, 0, part2);
        if (topState) topState.duration = firstDur;
      } else {
        const nextDur = Math.max(MIN_RANGE_SEC, Math.round((totalDur - removed) * 10) / 10);
        if (scene) {
          if (cutStart <= 0.2) scene.trimIn = (Number(scene.trimIn) || 0) + cutEnd;
          scene.duration = nextDur;
        }
        if (topState) topState.duration = nextDur;
      }

      if (typeof window.populateModalScenesStoryboard === 'function') {
        try { window.populateModalScenesStoryboard(); } catch (_) {}
      }
      if (typeof window.recordState === 'function') {
        try { window.recordState('Cut Out Section'); } catch (_) {}
      }
      seekStage(Math.min(cutStart, (scene?.duration || topState?.duration || 0)));
      notify(`Cut out ${removed.toFixed(1)}s section`, 'success');
    }

    close({ cancel: false });
  }

  function setMode(mode) {
    state.mode = mode === 'cut' ? 'cut' : 'trim';
    renderUI();
  }

  function setRange(startSec, endSec) {
    const dur = Math.max(0.1, state.totalDur);
    const minGap = Math.min(MIN_RANGE_SEC, dur * 0.2);
    const s = clamp(Number(startSec) || 0, 0, dur - minGap);
    const e = clamp(Number(endSec) || dur, s + minGap, dur);
    state.startSec = Math.round(s * 10) / 10;
    state.endSec = Math.round(e * 10) / 10;
    state.playheadSec = clamp(state.playheadSec, state.startSec, state.endSec);
    renderUI();
  }

  function setPlayhead(localSec) {
    state.playheadSec = clamp(Number(localSec) || 0, 0, state.totalDur);
    renderUI();
  }

  function open(opts = {}) {
    const el = buildPanel();
    const stageCont = document.getElementById('tpl-modal-preview-stage-container');
    if (!el || !stageCont) return;

    const { scenes, idx, topState, totalDur } = getActiveSceneContext();
    state.totalDur = totalDur;
    state.mode = opts.mode === 'cut' ? 'cut' : 'trim';

    const curGlobalT = Number(topState?.currentTime) || 0;
    const offset = getSceneOffsetStart(scenes, idx);
    state.prevPlayheadSec = clamp(curGlobalT - offset, 0, totalDur);

    if (typeof opts.startSec === 'number' && typeof opts.endSec === 'number') {
      state.startSec = clamp(opts.startSec, 0, totalDur);
      state.endSec = clamp(opts.endSec, state.startSec, totalDur);
    } else {
      // Sensible visual default matching reference proportion (~28% to ~78%) so handles stand out immediately
      const defStart = totalDur >= 2 ? Math.round(totalDur * 0.28 * 2) / 2 : 0;
      const defEnd = totalDur >= 2 ? Math.round(totalDur * 0.78 * 2) / 2 : totalDur;
      state.startSec = defStart;
      state.endSec = Math.max(defStart + Math.min(MIN_RANGE_SEC, totalDur * 0.2), defEnd);
    }

    if (typeof opts.playheadSec === 'number') {
      state.playheadSec = clamp(opts.playheadSec, 0, totalDur);
    } else {
      state.playheadSec = Math.round(((state.startSec + state.endSec) / 2) * 10) / 10;
    }

    state.wasPlaying = pauseStagePlayback();
    state.isOpen = true;

    renderFilmstrip();
    el.classList.add('is-open');
    stageCont.classList.add('is-trim-open');
    renderUI();
  }

  function close({ cancel = false } = {}) {
    if (!panelEl && !state.isOpen) return;
    state.isOpen = false;
    state.dragging = null;
    document.body.style.cursor = '';

    const stageCont = document.getElementById('tpl-modal-preview-stage-container');
    if (panelEl) panelEl.classList.remove('is-open');
    if (stageCont) stageCont.classList.remove('is-trim-open');

    if (cancel) {
      seekStage(state.prevPlayheadSec);
      restoreStagePlayback(state.wasPlaying);
    }
    syncToolbarButton();
  }

  function toggle() {
    if (state.isOpen) close({ cancel: true });
    else open();
  }

  function bindToolbarTrigger() {
    const btn = document.getElementById('btn-tpl-modal-trim');
    if (btn && !btn.dataset.rgTrimBound) {
      btn.dataset.rgTrimBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      });
    }
    syncToolbarButton();
  }

  document.addEventListener('keydown', (e) => {
    if (!state.isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close({ cancel: true });
    }
  }, true);

  // Close cleanly if modal closes
  const observer = new MutationObserver(() => {
    if (!state.isOpen) return;
    const modal = document.getElementById('modal-top-template-customizer');
    if (modal && getComputedStyle(modal).display === 'none') {
      close({ cancel: false });
    }
  });

  function init() {
    bindToolbarTrigger();
    const modal = document.getElementById('modal-top-template-customizer');
    if (modal) observer.observe(modal, { attributes: true, attributeFilter: ['style', 'class'] });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.RegaarderTrimCut = {
    open,
    close,
    toggle,
    isOpen: () => state.isOpen,
    setMode,
    setRange,
    setPlayhead,
    refreshFilmstrip: renderFilmstrip,
    bindToolbarTrigger
  };
})();
