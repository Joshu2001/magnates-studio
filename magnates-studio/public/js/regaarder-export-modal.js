/**
 * Regaarder Studio — Export Video Modal (Image 2 spec)
 * Features a real SVG dual-arc snake border driven strictly by actual export progress
 * (encodeWorkshopFrames, MediaRecorder capture, and FFmpeg transcode completion).
 */
(function () {
  'use strict';

  const FPS_STOPS = [24, 25, 30, 50, 60];

  const VIDEO_RES = [
    { value: 720, label: '720P HD', badge: 'HD', pro: false, mbps: 8 },
    { value: 1080, label: '1080P Full HD', badge: 'HD', pro: true, mbps: 14.3 },
    { value: 1440, label: '1440P 2K QHD', badge: '2K', pro: true, mbps: 26 },
    { value: 2160, label: '4K Ultra HD', badge: '4K', pro: true, mbps: 44 }
  ];

  const GIF_RES = [
    { value: 320, label: '320P Compact', badge: 'GIF', pro: false, mbps: 2.2 },
    { value: 480, label: '480P Standard', badge: 'GIF', pro: false, mbps: 4.5 },
    { value: 720, label: '720P Crisp GIF', badge: 'HD', pro: false, mbps: 8.5 }
  ];

  const ASPECT_RATIOS = [
    { ratio: '16:9', label: 'Landscape', desc: 'YouTube, Desktop' },
    { ratio: '9:16', label: 'Vertical', desc: 'Reels, TikTok, Shorts' },
    { ratio: '1:1', label: 'Square', desc: 'Instagram Feed' },
    { ratio: '4:5', label: 'Portrait', desc: 'Instagram Portrait' },
    { ratio: '21:9', label: 'Cinema', desc: 'Ultrawide' }
  ];

  const state = {
    isOpen: false,
    mode: 'idle', // 'idle' | 'exporting' | 'complete' | 'error'
    format: 'mp4', // 'mp4' | 'gif'
    aspectRatio: '16:9',
    resolution: 1080,
    fpsIdx: 2, // 30F
    pct: 0,
    remainingSec: null,
    statusText: '',
    errorActionType: null // 'auth' | 'upgrade' | null
  };

  let backdropEl = null;
  let modalEl = null;
  let refs = {};

  function getActiveDurationSec() {
    const scenes = Array.isArray(window.projectScenes) ? window.projectScenes : null;
    if (scenes && scenes.length) {
      const sum = scenes.reduce((acc, s) => acc + (Number(s?.duration) || 6), 0);
      if (sum > 0) return sum;
    }
    const d = Number(window.topCustomizerState?.duration || window.duration || 9);
    return Number.isFinite(d) && d > 0 ? d : 9;
  }

  function formatDurShort(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function getActiveRatio() {
    return String(state.aspectRatio || window.exportStudioConfig?.aspectRatio || window.studioAspectState?.ratio || '16:9');
  }

  function getProjectName() {
    const inp = document.getElementById('export-filename-input');
    const titleEl = document.getElementById('tpl-modal-title');
    return (inp?.value?.trim() || titleEl?.textContent?.trim() || window.topCustomizerState?.currentTpl?.title || 'Cinematic Parallax Reveal');
  }

  function getCurrentResList() {
    return state.format === 'gif' ? GIF_RES : VIDEO_RES;
  }

  function getCurrentResItem() {
    const list = getCurrentResList();
    return list.find((item) => item.value === state.resolution) || list[Math.min(1, list.length - 1)];
  }

  function estimateSizeMB(resItem, durSec, fps) {
    const fpsFactor = fps / 30;
    const raw = (resItem.mbps * durSec * Math.pow(fpsFactor, 0.45)) / 8;
    return Math.max(0.4, Math.round(raw * 10) / 10);
  }

  function isCanvasPopulated(cv) {
    if (!cv || !cv.width || !cv.height) return false;
    try {
      const p = document.createElement('canvas');
      p.width = 16; p.height = 9;
      const ctx = p.getContext('2d', { willReadFrequently: true });
      if (!ctx) return false;
      ctx.drawImage(cv, 0, 0, 16, 9);
      const data = ctx.getImageData(0, 0, 16, 9).data;
      let sum = 0, sq = 0, alphaOk = 0;
      const n = 16 * 9;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 12) alphaOk++;
        const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        sum += lum; sq += lum * lum;
      }
      if (alphaOk < n * 0.25) return false;
      const mean = sum / n;
      const variance = Math.max(0, (sq / n) - (mean * mean));
      return mean > 6 || variance > 16;
    } catch (_) {
      return false;
    }
  }

  function resolvePreviewImage() {
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      const imgs = Array.from(stage.querySelectorAll('img'))
        .filter((im) => (im.currentSrc || im.src) && im.naturalWidth >= 120)
        .sort((a, b) => (b.naturalWidth * b.naturalHeight) - (a.naturalWidth * a.naturalHeight));
      if (imgs.length) return imgs[0].currentSrc || imgs[0].src;
      const canvases = stage.querySelectorAll('canvas');
      for (const cv of canvases) {
        if (isCanvasPopulated(cv)) {
          try { return cv.toDataURL('image/jpeg', 0.85); } catch (_) {}
        }
      }
    }
    const dockImg = document.querySelector('#modal-scenes-storyboard-row .rg-sb-card.is-active img, #modal-scenes-storyboard-row img');
    if (dockImg?.currentSrc) return dockImg.currentSrc;
    const sc = Array.isArray(window.projectScenes) ? window.projectScenes[window.activeStoryboardSceneIndex || 0] : null;
    return sc?.thumb || window.topCustomizerState?.primaryUrl || sc?.sec || '';
  }

  function syncUnderlyingDriver() {
    const cfg = window.exportStudioConfig;
    const fps = FPS_STOPS[state.fpsIdx] || 30;
    if (cfg) {
      cfg.format = state.format;
      cfg.aspectRatio = state.aspectRatio;
      cfg.resolution = state.resolution;
      cfg.fps = fps;
      cfg.bitrate = Math.round(getCurrentResItem().mbps);
    }
    document.querySelectorAll('.export-card-option').forEach((card) => {
      card.classList.toggle('active', card.dataset.ratio === state.aspectRatio);
    });
    const hiddenName = document.getElementById('export-filename-input');
    if (hiddenName && refs.nameInput) {
      hiddenName.value = refs.nameInput.value;
      hiddenName.dataset.rmAuto = 'false';
    }
    const hiddenExt = document.getElementById('export-filename-ext');
    if (hiddenExt) hiddenExt.textContent = `.${state.format}`;

    // Keep resolution & fps chips synced for legacy telemetry/entitlement checks
    document.querySelectorAll('#export-resolution-chips .export-chip').forEach((c) => {
      c.classList.toggle('active', Number(c.dataset.res) === state.resolution);
    });
    document.querySelectorAll('#export-fps-chips .export-chip').forEach((c) => {
      c.classList.toggle('active', Number(c.dataset.fps) === fps);
    });
    if (typeof window.updateExportTelemetry === 'function') {
      try { window.updateExportTelemetry(); } catch (_) {}
    }
  }

  function updateSnakePaths(pct) {
    const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
    const tipLen = clamped <= 0.5 || clamped >= 99.8 ? 0 : Math.min(5.5, clamped);
    const tipOffset = Math.max(0, clamped - tipLen);

    [refs.snakeTopBody, refs.snakeBotBody].forEach((p) => {
      if (!p) return;
      p.setAttribute('stroke-dasharray', `${clamped.toFixed(2)} 100`);
      p.setAttribute('stroke-dashoffset', '0');
    });
    [refs.snakeTopTip, refs.snakeBotTip].forEach((p) => {
      if (!p) return;
      p.setAttribute('stroke-dasharray', `${tipLen.toFixed(2)} 100`);
      p.setAttribute('stroke-dashoffset', `-${tipOffset.toFixed(2)}`);
    });
  }

  function buildSnakeGeometry() {
    if (!refs.snakeSvg) return;
    const rect = refs.stageWrap.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width) + 4);
    const h = Math.max(120, Math.round(rect.height) + 4);
    const sw = 2;
    const x0 = sw, y0 = sw, x1 = w - sw, y1 = h - sw;
    const midX = w / 2, midY = h / 2;
    const r = 11;

    refs.snakeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    refs.snakeTrack.setAttribute('x', x0);
    refs.snakeTrack.setAttribute('y', y0);
    refs.snakeTrack.setAttribute('width', w - sw * 2);
    refs.snakeTrack.setAttribute('height', h - sw * 2);
    refs.snakeTrack.setAttribute('rx', r);

    // Dual symmetric paths: start at left-center, run smoothly left→right around top & bottom, meet at right-center!
    const topD = `M ${x0} ${midY} L ${x0} ${y0 + r} Q ${x0} ${y0} ${x0 + r} ${y0} L ${x1 - r} ${y0} Q ${x1} ${y0} ${x1} ${y0 + r} L ${x1} ${midY}`;
    const botD = `M ${x0} ${midY} L ${x0} ${y1 - r} Q ${x0} ${y1} ${x0 + r} ${y1} L ${x1 - r} ${y1} Q ${x1} ${y1} ${x1} ${y1 - r} L ${x1} ${midY}`;
    refs.snakeTopBody.setAttribute('d', topD);
    refs.snakeBotBody.setAttribute('d', botD);
    refs.snakeTopTip.setAttribute('d', topD);
    refs.snakeBotTip.setAttribute('d', botD);
    // Keep unused midX referenced gracefully if needed
    void midX;
    updateSnakePaths(state.pct);
  }

  function renderControls() {
    if (!modalEl) return;
    const durSec = getActiveDurationSec();
    const fps = FPS_STOPS[state.fpsIdx] || 30;
    const resList = getCurrentResList();
    if (!resList.some((r) => r.value === state.resolution)) {
      state.resolution = resList[Math.min(1, resList.length - 1)].value;
    }
    const resItem = getCurrentResItem();
    const estMB = estimateSizeMB(resItem, durSec, fps);
    const ratio = getActiveRatio();

    // Subtitle
    refs.subtitle.textContent = refs.nameInput.value.trim() || getProjectName();

    // Video | GIF switch
    refs.fmtVideo.classList.toggle('is-active', state.format === 'mp4');
    refs.fmtVideo.setAttribute('aria-pressed', String(state.format === 'mp4'));
    refs.fmtGif.classList.toggle('is-active', state.format === 'gif');
    refs.fmtGif.setAttribute('aria-pressed', String(state.format === 'gif'));
    refs.nameExt.textContent = state.format === 'gif' ? '.gif' : '.mp4';

    // Resolution button + menu (with gold PRO badge on 1080P+ in Video mode)
    refs.resText.textContent = `${resItem.label} · ~${estMB.toFixed(1)} MB`;
    refs.resBadges.innerHTML = `<span class="rg-exp2-res-badge">${resItem.badge}</span>${resItem.pro ? '<span class="rg-exp2-pro-badge">PRO</span>' : ''}`;
    refs.resMenu.innerHTML = resList.map((item) => {
      const m = estimateSizeMB(item, durSec, fps).toFixed(1);
      const act = item.value === state.resolution ? ' is-active' : '';
      const proTag = item.pro ? '<span class="rg-exp2-pro-badge">PRO</span>' : '';
      return `<button type="button" role="menuitem" class="rg-exp2-res-opt${act}" data-res-val="${item.value}"><span>${item.label} · ~${m} MB</span><span class="rg-exp2-res-badges"><span class="rg-exp2-res-badge">${item.badge}</span>${proTag}</span></button>`;
    }).join('');
    refs.resMenu.querySelectorAll('[data-res-val]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.resolution = Number(btn.dataset.resVal);
        refs.resMenu.hidden = true;
        refs.resBtn.setAttribute('aria-expanded', 'false');
        clearError();
        syncUnderlyingDriver();
        renderControls();
      });
    });

    // Top-right preview Aspect Ratio / Format picker
    if (refs.ratioLabel) refs.ratioLabel.textContent = ratio;
    if (refs.ratioMenu) {
      refs.ratioMenu.innerHTML = ASPECT_RATIOS.map((r) => {
        const act = r.ratio === ratio ? ' is-active' : '';
        return `<button type="button" role="menuitem" class="rg-exp2-ratio-opt${act}" data-ratio-val="${r.ratio}"><span><strong>${r.ratio}</strong> <small>${r.label}</small></span><small>${r.desc}</small></button>`;
      }).join('');
      refs.ratioMenu.querySelectorAll('[data-ratio-val]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          state.aspectRatio = btn.dataset.ratioVal || '16:9';
          refs.ratioMenu.hidden = true;
          refs.ratioBtn.setAttribute('aria-expanded', 'false');
          syncUnderlyingDriver();
          renderControls();
        });
      });
    }

    // Stepped FPS slider
    const pctPos = (state.fpsIdx / (FPS_STOPS.length - 1)) * 100;
    refs.fpsSlider.value = String(state.fpsIdx);
    refs.fpsSlider.style.setProperty('--fps-pct', `${pctPos}%`);
    refs.fpsTicks.forEach((tk, i) => tk.classList.toggle('is-passed', i <= state.fpsIdx));
    refs.fpsLabels.forEach((lb, i) => lb.classList.toggle('is-active', i === state.fpsIdx));

    // Meta line (clickable ratio shortcut!)
    refs.meta.innerHTML = `Estimated size: ~${estMB.toFixed(1)} MB  ·  Duration: ${formatDurShort(durSec)}  ·  <button type="button" class="rg-exp2-meta-ratio" data-meta-ratio-btn title="Change aspect ratio">${ratio}</button>`;
    refs.meta.querySelector('[data-meta-ratio-btn]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleRatioMenu();
    });

    // Export state classes (only light up snake stroke when pct > 0.3 so no stray dots appear at 0%)
    modalEl.classList.toggle('is-exporting', state.mode === 'exporting');
    modalEl.classList.toggle('is-complete', state.mode === 'complete');
    modalEl.classList.toggle('has-progress', state.pct > 0.3);
    refs.exportBtn.disabled = state.mode === 'exporting';
    refs.exportBtnLabel.textContent = state.mode === 'exporting' ? 'Exporting…' : (state.mode === 'complete' ? 'Export Again' : 'Export');
  }

  function buildModal() {
    const existing = document.getElementById('rg-export-v2-backdrop');
    if (existing) {
      backdropEl = existing;
      modalEl = existing.querySelector('#rg-export-v2-modal');
      return existing;
    }

    const bd = document.createElement('div');
    bd.id = 'rg-export-v2-backdrop';
    bd.setAttribute('role', 'dialog');
    bd.setAttribute('aria-modal', 'true');
    bd.setAttribute('aria-labelledby', 'rg-exp2-heading');

    bd.innerHTML = `
      <div id="rg-export-v2-modal">
        <div class="rg-exp2-header">
          <div>
            <h2 id="rg-exp2-heading" class="rg-exp2-title">Export Video</h2>
            <p class="rg-exp2-subtitle">Cinematic Parallax Reveal</p>
          </div>
          <button type="button" class="rg-exp2-close" aria-label="Close export modal" title="Close (Esc)">
            <svg viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
              <path d="M4.5 4.5l9 9M13.5 4.5l-9 9"/>
            </svg>
          </button>
        </div>

        <div class="rg-exp2-body">
          <div class="rg-exp2-stage-wrap">
            <div class="rg-exp2-stage-inner">
              <img class="rg-exp2-preview-img" alt="Export preview frame" />
              <div class="rg-exp2-ratio-wrap">
                <button type="button" class="rg-exp2-ratio-btn" aria-haspopup="menu" aria-expanded="false" title="Change format / aspect ratio">
                  <svg viewBox="0 0 16 14" width="13" height="11" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.2" y="1.2" width="13.6" height="11.6" rx="2"/></svg>
                  <span class="rg-exp2-ratio-lbl">16:9</span>
                  <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.5 4.2 3.5 3.6 3.5-3.6"/></svg>
                </button>
                <div class="rg-exp2-ratio-menu" role="menu" hidden></div>
              </div>
              <div class="rg-exp2-scrim" aria-live="polite">
                <div class="rg-exp2-check" aria-hidden="true">
                  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 10.2 3.8 3.8 7.4-7.6"/></svg>
                </div>
                <div class="rg-exp2-pct">0.0%</div>
                <div class="rg-exp2-status">Saving...</div>
              </div>
            </div>
            <svg class="rg-exp2-snake-svg" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="rgExpSnakeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#8B5CF6"/>
                  <stop offset="55%" stop-color="#A855F7"/>
                  <stop offset="86%" stop-color="#DDD6FE"/>
                  <stop offset="100%" stop-color="#FFFFFF"/>
                </linearGradient>
              </defs>
              <rect class="rg-exp2-snake-track" x="2" y="2" width="100" height="60" rx="11"/>
              <path class="rg-exp2-snake-body" data-snake="top-body" pathLength="100" stroke-dasharray="0 100"/>
              <path class="rg-exp2-snake-body" data-snake="bot-body" pathLength="100" stroke-dasharray="0 100"/>
              <path class="rg-exp2-snake-tip" data-snake="top-tip" pathLength="100" stroke-dasharray="0 100"/>
              <path class="rg-exp2-snake-tip" data-snake="bot-tip" pathLength="100" stroke-dasharray="0 100"/>
            </svg>
          </div>

          <div class="rg-exp2-controls">
            <div class="rg-exp2-format-switch" role="group" aria-label="Export format">
              <button type="button" class="rg-exp2-format-btn is-active" data-fmt="mp4" aria-pressed="true">Video</button>
              <button type="button" class="rg-exp2-format-btn" data-fmt="gif" aria-pressed="false">GIF</button>
            </div>

            <div class="rg-exp2-group">
              <label class="rg-exp2-label" for="rg-exp2-name-input">File name</label>
              <div class="rg-exp2-name-box">
                <input id="rg-exp2-name-input" class="rg-exp2-name-input" type="text" maxlength="120" autocomplete="off" spellcheck="false" />
                <span class="rg-exp2-name-ext">.mp4</span>
              </div>
            </div>

            <div class="rg-exp2-group">
              <span class="rg-exp2-label">Resolution</span>
              <div class="rg-exp2-res-wrap">
                <button type="button" class="rg-exp2-res-btn" aria-haspopup="menu" aria-expanded="false">
                  <span class="rg-exp2-res-text">1080P Full HD · ~16.1 MB</span>
                  <span class="rg-exp2-res-right">
                    <span class="rg-exp2-res-badges">
                      <span class="rg-exp2-res-badge">HD</span>
                      <span class="rg-exp2-pro-badge">PRO</span>
                    </span>
                    <svg class="rg-exp2-res-chev" viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 4.2 3.5 3.6 3.5-3.6"/></svg>
                  </span>
                </button>
                <div class="rg-exp2-res-menu" role="menu" hidden></div>
              </div>
            </div>

            <div class="rg-exp2-group">
              <label class="rg-exp2-label" for="rg-exp2-fps-slider">Frame Rate</label>
              <div class="rg-exp2-fps-wrap">
                <div class="rg-exp2-fps-track-area">
                  <div class="rg-exp2-fps-ticks" aria-hidden="true">
                    <span></span><span></span><span></span><span></span><span></span>
                  </div>
                  <input id="rg-exp2-fps-slider" class="rg-exp2-fps-slider" type="range" min="0" max="4" step="1" value="2" aria-label="Frame rate preset" />
                </div>
                <div class="rg-exp2-fps-labels">
                  ${FPS_STOPS.map((f, i) => `<button type="button" class="rg-exp2-fps-lbl${i === 2 ? ' is-active' : ''}" data-fps-idx="${i}">${f}F</button>`).join('')}
                </div>
              </div>
            </div>

            <div class="rg-exp2-meta">Estimated size: ~16.1 MB  ·  Duration: 0:09  ·  16:9</div>

            <div class="rg-exp2-error-box" role="alert" aria-live="assertive">
              <span class="rg-exp2-error-left">
                <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="7"/><path d="M9 5.6v4.1M9 12.6h.01"/></svg>
                <span class="rg-exp2-error-msg"></span>
              </span>
              <button type="button" class="rg-exp2-error-action" hidden>Upgrade</button>
            </div>

            <div class="rg-exp2-actions">
              <button type="button" class="rg-exp2-btn-cancel">Cancel</button>
              <button type="button" class="rg-exp2-btn-export">
                <svg viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 2.8v8.6m0 0-3.2-3.2M9 11.4l3.2-3.2M3.2 14.5h11.6"/></svg>
                <span class="rg-exp2-export-lbl">Export</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(bd);
    backdropEl = bd;
    modalEl = bd.querySelector('#rg-export-v2-modal');
    refs = {
      subtitle: bd.querySelector('.rg-exp2-subtitle'),
      closeBtn: bd.querySelector('.rg-exp2-close'),
      stageWrap: bd.querySelector('.rg-exp2-stage-wrap'),
      previewImg: bd.querySelector('.rg-exp2-preview-img'),
      pctEl: bd.querySelector('.rg-exp2-pct'),
      statusEl: bd.querySelector('.rg-exp2-status'),
      snakeSvg: bd.querySelector('.rg-exp2-snake-svg'),
      snakeTrack: bd.querySelector('.rg-exp2-snake-track'),
      snakeTopBody: bd.querySelector('[data-snake="top-body"]'),
      snakeBotBody: bd.querySelector('[data-snake="bot-body"]'),
      snakeTopTip: bd.querySelector('[data-snake="top-tip"]'),
      snakeBotTip: bd.querySelector('[data-snake="bot-tip"]'),
      fmtVideo: bd.querySelector('[data-fmt="mp4"]'),
      fmtGif: bd.querySelector('[data-fmt="gif"]'),
      nameInput: bd.querySelector('#rg-exp2-name-input'),
      nameExt: bd.querySelector('.rg-exp2-name-ext'),
      resBtn: bd.querySelector('.rg-exp2-res-btn'),
      resText: bd.querySelector('.rg-exp2-res-text'),
      resBadges: bd.querySelector('.rg-exp2-res-badges'),
      resMenu: bd.querySelector('.rg-exp2-res-menu'),
      ratioBtn: bd.querySelector('.rg-exp2-ratio-btn'),
      ratioLabel: bd.querySelector('.rg-exp2-ratio-lbl'),
      ratioMenu: bd.querySelector('.rg-exp2-ratio-menu'),
      fpsSlider: bd.querySelector('#rg-exp2-fps-slider'),
      fpsTicks: Array.from(bd.querySelectorAll('.rg-exp2-fps-ticks span')),
      fpsLabels: Array.from(bd.querySelectorAll('.rg-exp2-fps-lbl')),
      meta: bd.querySelector('.rg-exp2-meta'),
      errorBox: bd.querySelector('.rg-exp2-error-box'),
      errorMsg: bd.querySelector('.rg-exp2-error-msg'),
      errorAction: bd.querySelector('.rg-exp2-error-action'),
      cancelBtn: bd.querySelector('.rg-exp2-btn-cancel'),
      exportBtn: bd.querySelector('.rg-exp2-btn-export'),
      exportBtnLabel: bd.querySelector('.rg-exp2-export-lbl')
    };

    bindEvents();
    return bd;
  }

  function bindEvents() {
    refs.closeBtn.addEventListener('click', () => handleCancelOrClose());
    refs.cancelBtn.addEventListener('click', () => handleCancelOrClose());
    backdropEl.addEventListener('click', (e) => {
      if (e.target === backdropEl && state.mode !== 'exporting') close();
    });

    refs.fmtVideo.addEventListener('click', () => setFormat('mp4'));
    refs.fmtGif.addEventListener('click', () => setFormat('gif'));

    refs.nameInput.addEventListener('input', () => {
      refs.subtitle.textContent = refs.nameInput.value.trim() || getProjectName();
      syncUnderlyingDriver();
    });

    const toggleRatioMenu = () => {
      if (!refs.ratioMenu || !refs.ratioBtn) return;
      const willOpen = refs.ratioMenu.hidden;
      refs.ratioMenu.hidden = !willOpen;
      refs.ratioBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen && refs.resMenu) {
        refs.resMenu.hidden = true;
        refs.resBtn.setAttribute('aria-expanded', 'false');
      }
    };
    window.__rgToggleExpRatioMenu = toggleRatioMenu;

    refs.ratioBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleRatioMenu();
    });

    refs.errorAction.addEventListener('click', () => {
      if (state.errorActionType === 'auth') {
        window.RegaarderEntitlements?.requireAuthForAction?.(
          'Sign in to export your video.',
          () => { clearError(); window.RegaarderExportDecision?.refresh?.(); }
        );
      } else if (state.errorActionType === 'upgrade') {
        const tier = state.resolution >= 2160 ? 'pro' : 'creator';
        window.RegaarderDraftMode?.openPlanInfoModal?.(tier);
      }
    });

    refs.resBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = refs.resMenu.hidden;
      refs.resMenu.hidden = !willOpen;
      refs.resBtn.setAttribute('aria-expanded', String(willOpen));
      if (willOpen && refs.ratioMenu) {
        refs.ratioMenu.hidden = true;
        refs.ratioBtn.setAttribute('aria-expanded', 'false');
      }
    });
    modalEl.addEventListener('click', (e) => {
      if (!refs.resMenu.hidden && !e.target.closest('.rg-exp2-res-wrap')) {
        refs.resMenu.hidden = true;
        refs.resBtn.setAttribute('aria-expanded', 'false');
      }
      if (!refs.ratioMenu.hidden && !e.target.closest('.rg-exp2-ratio-wrap') && !e.target.closest('[data-meta-ratio-btn]')) {
        refs.ratioMenu.hidden = true;
        refs.ratioBtn.setAttribute('aria-expanded', 'false');
      }
    });

    refs.fpsSlider.addEventListener('input', () => {
      state.fpsIdx = Math.max(0, Math.min(FPS_STOPS.length - 1, Number(refs.fpsSlider.value) || 0));
      syncUnderlyingDriver();
      renderControls();
    });
    refs.fpsLabels.forEach((lb, i) => {
      lb.addEventListener('click', () => {
        state.fpsIdx = i;
        syncUnderlyingDriver();
        renderControls();
      });
    });

    refs.exportBtn.addEventListener('click', () => {
      if (state.mode === 'exporting') return;
      clearError();
      syncUnderlyingDriver();
      const realStart = document.getElementById('btn-export-start');
      if (realStart) {
        realStart.disabled = false;
        realStart.click();
      }
    });

    if (typeof ResizeObserver === 'function' && !refs.stageWrap.__rgExpRo) {
      const ro = new ResizeObserver(() => { if (state.isOpen) buildSnakeGeometry(); });
      ro.observe(refs.stageWrap);
      refs.stageWrap.__rgExpRo = ro;
    }

    window.addEventListener('resize', () => {
      if (state.isOpen) buildSnakeGeometry();
    });

    document.addEventListener('keydown', (e) => {
      if (!state.isOpen) return;
      if (e.key === 'Escape') {
        if (!refs.resMenu.hidden) {
          refs.resMenu.hidden = true;
          refs.resBtn.setAttribute('aria-expanded', 'false');
          return;
        }
        if (!refs.ratioMenu.hidden) {
          refs.ratioMenu.hidden = true;
          refs.ratioBtn.setAttribute('aria-expanded', 'false');
          return;
        }
        handleCancelOrClose();
      }
    });
  }

  function handleCancelOrClose() {
    if (state.mode === 'exporting') {
      const hiddenCancel = document.getElementById('btn-export-modal-cancel');
      if (hiddenCancel) hiddenCancel.click();
      setIdle();
      return;
    }
    close();
  }

  function setFormat(fmt) {
    state.format = fmt === 'gif' ? 'gif' : 'mp4';
    syncUnderlyingDriver();
    renderControls();
  }

  function toggleRatioMenu() {
    window.__rgToggleExpRatioMenu?.();
  }

  function clearError() {
    if (!refs.errorBox) return;
    state.errorActionType = null;
    refs.errorBox.classList.remove('is-visible');
    if (refs.errorMsg) refs.errorMsg.textContent = '';
    if (refs.errorAction) refs.errorAction.hidden = true;
  }

  function setError(msg = 'Export failed', opts = {}) {
    buildModal();
    state.mode = 'idle';
    state.pct = 0;
    state.errorActionType = opts.actionType || null;
    if (refs.errorMsg) refs.errorMsg.textContent = msg;
    if (refs.errorAction) {
      if (opts.actionLabel) {
        refs.errorAction.textContent = opts.actionLabel;
        refs.errorAction.hidden = false;
      } else {
        refs.errorAction.hidden = true;
      }
    }
    if (refs.errorBox) refs.errorBox.classList.add('is-visible');
    buildSnakeGeometry();
    renderControls();
  }

  function setProgress({ pct = 0, remainingSec = null, statusText = '' } = {}) {
    buildModal();
    clearError();
    state.mode = 'exporting';
    state.pct = Math.max(0, Math.min(100, Number(pct) || 0));
    state.remainingSec = (typeof remainingSec === 'number' && Number.isFinite(remainingSec)) ? Math.max(0, Math.round(remainingSec)) : null;
    refs.pctEl.textContent = `${state.pct.toFixed(1)}%`;
    if (statusText) {
      refs.statusEl.textContent = statusText;
    } else if (state.remainingSec !== null) {
      refs.statusEl.textContent = `Saving... Remaining: ${String(state.remainingSec).padStart(2, '0')}s`;
    } else {
      refs.statusEl.textContent = 'Saving...';
    }
    buildSnakeGeometry();
    renderControls();
  }

  function setComplete(message = 'Export complete') {
    buildModal();
    clearError();
    state.mode = 'complete';
    state.pct = 100;
    refs.pctEl.textContent = '100%';
    refs.statusEl.textContent = message;
    buildSnakeGeometry();
    renderControls();
  }

  function setIdle() {
    buildModal();
    state.mode = 'idle';
    state.pct = 0;
    state.remainingSec = null;
    refs.pctEl.textContent = '0.0%';
    refs.statusEl.textContent = 'Saving...';
    buildSnakeGeometry();
    renderControls();
  }

  function open() {
    const bd = buildModal();
    state.isOpen = true;
    state.mode = 'idle';
    state.pct = 0;

    // Sync initial values from real export state
    clearError();
    const cfg = window.exportStudioConfig;
    if (cfg) {
      state.format = cfg.format === 'gif' ? 'gif' : 'mp4';
      state.aspectRatio = String(cfg.aspectRatio || window.studioAspectState?.ratio || '16:9');
      state.resolution = Number(cfg.resolution) || 1080;
      const idx = FPS_STOPS.indexOf(Number(cfg.fps));
      state.fpsIdx = idx >= 0 ? idx : 2;
    }
    refs.nameInput.value = getProjectName();
    const preview = resolvePreviewImage();
    if (preview) refs.previewImg.src = preview;

    const legacy = document.getElementById('export-studio-modal');
    if (legacy) legacy.classList.add('rg-exp2-hidden-driver');

    bd.classList.add('is-open');
    renderControls();
    requestAnimationFrame(() => buildSnakeGeometry());
  }

  function close() {
    if (!backdropEl) return;
    state.isOpen = false;
    backdropEl.classList.remove('is-open');
    const legacy = document.getElementById('export-studio-modal');
    if (legacy) {
      legacy.classList.remove('rg-exp2-hidden-driver');
      legacy.style.display = 'none';
    }
    setIdle();
  }

  window.RegaarderExportUI = {
    open,
    close,
    setProgress,
    setComplete,
    setError,
    clearError,
    setIdle,
    setFormat,
    setAspectRatio: (r) => { state.aspectRatio = String(r || '16:9'); syncUnderlyingDriver(); renderControls(); },
    isOpen: () => state.isOpen
  };
})();
