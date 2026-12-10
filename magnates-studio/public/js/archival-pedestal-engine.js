(function (global) {
  'use strict';

  const TPL_ID = 'regaarder-minute16-chapter';
  const ASSET_BASE = '/assets/minute16/';

  const ASSET_FILES = {
    trophy: 'trophy-presentation.jpg',
    celebrationClean: 'celebration-clean-v121.png',
    celebrationGroup: 'celebration-group-v123.png',
    crowd: 'crowd-v120.png',
    showcase: 'stage-room-v121.png',
    pedestal: 'pedestal-v121.png',
    boot: 'boot-single-v120.png',
    moneyLeft: 'money-v121.png',
    moneyRight: 'money-v121.png',
    bankLeft: 'bank-v121.png',
    bankFront: 'bank-v121.png',
    observer: 'observer-back.png'
  };

  const DEFAULTS = {
    cameraMotion: 'pedestal-retreat', // 'pedestal-retreat' | 'zoom-punch' | 'slow-scale' | 'horizontal-whip' | 'cinematic-drift'
    motionSpeed: 1.0,
    motionIntensity: 1.0,
    cameraDolly: 0.42,
    parallax: 1.0,
    ambientStrength: 1.0,
    glow: 0.72,
    glowColor: '#21CAFF',
    tintColor: '#640008',
    grain: 0.025,
    snow: 0.65,
    occlusion: true,
    showMoneyAndBanks: true,
    showSilhouette: true,
    vignette: 0.22,
    customUrls: {}
  };

  const imgCache = new Map();
  const blackMaskCache = new WeakMap();
  const instances = new WeakMap();
  let archiveVideo = null;

  function preloadAssets() {
    if (typeof document !== 'undefined' && !archiveVideo) {
      archiveVideo = document.createElement('video');
      archiveVideo.src = ASSET_BASE + 'archive-1600-1613-reference-only.mp4';
      archiveVideo.muted = true;
      archiveVideo.playsInline = true;
      archiveVideo.preload = 'auto';
    }
    if (typeof Image === 'undefined') return;
    for (const [key, file] of Object.entries(ASSET_FILES)) {
      if (!imgCache.has(key)) {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.src = ASSET_BASE + file;
        imgCache.set(key, im);
      }
    }
  }
  preloadAssets();

  function getImage(key, cfg) {
    const custom = cfg?.customUrls?.[key];
    if (custom) {
      let im = imgCache.get('custom_' + key + '_' + custom);
      if (!im) {
        im = new Image();
        im.crossOrigin = 'anonymous';
        im.src = custom;
        imgCache.set('custom_' + key + '_' + custom, im);
      }
      return im;
    }
    return imgCache.get(key);
  }

  function getConfig(raw) {
    return { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}), customUrls: { ...(raw?.customUrls || {}) } };
  }

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, q) => a + (b - a) * q;
  const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
  const progress = (t, a, b) => smooth((t - a) / (b - a));
  const easeOutExpo = (x) => { const t = clamp(x); return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };

  function drawImg(ctx, im, x, y, w, h, opt = {}) {
    if (!im || !im.complete || !(im.naturalWidth || im.width)) return;
    const iw = im.naturalWidth || im.width;
    const ih = im.naturalHeight || im.height;
    ctx.save();
    ctx.globalAlpha *= clamp(opt.opacity ?? 1);
    ctx.translate(x, y);
    if (opt.mirrorX) ctx.scale(-1, 1);
    if (opt.rotation) ctx.rotate((opt.rotation * Math.PI) / 180);
    if (opt.blur || opt.filter) {
      ctx.filter = `${opt.blur ? `blur(${opt.blur}px) ` : ''}${opt.filter || ''}`.trim() || 'none';
    }
    if (opt.shadow) {
      ctx.shadowColor = opt.shadowColor || '#21caff';
      ctx.shadowBlur = opt.shadow;
    }
    let src = im;
    if (opt.blackSilhouette && typeof document !== 'undefined') {
      if (!blackMaskCache.has(im)) {
        const m = document.createElement('canvas');
        m.width = iw;
        m.height = ih;
        const g = m.getContext('2d');
        g.drawImage(im, 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = '#030304';
        g.fillRect(0, 0, iw, ih);
        blackMaskCache.set(im, m);
      }
      src = blackMaskCache.get(im);
    }
    ctx.drawImage(src, 0, 0, iw, ih, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  function coverPlate(ctx, im, z = 1, px = 0, py = 0, opt = {}) {
    if (!im || !im.complete || !(im.naturalWidth || im.width)) return;
    const iw = im.naturalWidth || im.width;
    const ih = im.naturalHeight || im.height;
    const k = Math.max(960 / iw, 540 / ih) * z;
    drawImg(ctx, im, 480 + px, 270 + py, iw * k, ih * k, opt);
  }

  function drawLayer(ctx, key, cfg, x, y, w, angle = 0, opt = {}) {
    const im = getImage(key, cfg);
    if (!im || !im.complete || !(im.naturalWidth || im.width)) return;
    const iw = im.naturalWidth || im.width;
    const ih = im.naturalHeight || im.height;
    const aspect = opt.aspect ?? (ih / iw);
    drawImg(ctx, im, x, y, w, w * aspect, { ...opt, rotation: angle });
  }

  function drawParticles(ctx, t, cfg) {
    if (!cfg.snow) return;
    ctx.save();
    for (let i = 0; i < 80; i++) {
      const x = (i * 137.73 + Math.sin(t * 0.8 + i) * 8) % 960;
      const y = ((i * i * 21.7 + t * (13 + (i % 12))) % 610) - 35;
      ctx.globalAlpha = cfg.snow * (0.12 + (i % 5) * 0.07);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(x, y, 0.55 + (i % 3) * 0.4, 1 + (i % 3) * 0.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawVignette(ctx, alpha) {
    if (!alpha) return;
    const g = ctx.createRadialGradient(480, 240, 100, 480, 270, 620);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(0,0,0,${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 960, 540);
  }

  function renderFrame(ctx, canvasW, canvasH, rawCfg, tSec, totalDuration) {
    const cfg = getConfig(rawCfg);
    const dur = Math.max(2, Number(totalDuration) || 12);
    // Map 0..dur cleanly onto 0..25.8s (cuts right after the silhouette rises & freezes)
    const mSpd = Math.max(0.3, Number(cfg.motionSpeed) || 1.0);
    const norm = clamp((Number(tSec) || 0) / dur, 0, 1);
    const t = clamp(norm * 25.8 * mSpd, 0, 25.8);

    ctx.save();
    ctx.scale(canvasW / 960, canvasH / 540);
    ctx.beginPath();
    ctx.rect(0, 0, 960, 540);
    ctx.clip();

    // Global camera movement modifier
    const camM = cfg.cameraMotion || 'pedestal-retreat';
    const mInt = Number(cfg.motionIntensity) || 1.0;
    let camScale = 1;
    let camX = 0;
    let camY = 0;
    if (camM === 'zoom-punch') {
      const p = easeOutExpo(norm * 2.2);
      camScale = 1.18 - 0.18 * p * mInt;
    } else if (camM === 'slow-scale') {
      camScale = 0.96 + 0.1 * norm * mInt;
    } else if (camM === 'horizontal-whip') {
      const p = easeOutExpo(clamp(norm * 2.5));
      camX = -140 * (1 - p) * mInt;
    } else if (camM === 'cinematic-drift') {
      camX = Math.sin(norm * Math.PI) * 26 * mInt;
      camY = Math.cos(norm * Math.PI * 0.5) * 14 * mInt;
    }

    ctx.translate(480 + camX, 270 + camY);
    ctx.scale(camScale, camScale);
    ctx.translate(-480, -270);

    if (t < 13) {
      // Scene 1: Archival Victory + Crowd Parting
      ctx.fillStyle = '#050609';
      ctx.fillRect(0, 0, 960, 540);

      if (t < 5.67) {
        if (!cfg.customUrls?.trophy && archiveVideo && archiveVideo.readyState >= 2) {
          if (!archiveVideo.seeking && Math.abs(archiveVideo.currentTime - t) > 0.04) {
            try { archiveVideo.currentTime = t; } catch {}
          }
          coverPlate(ctx, archiveVideo, 1.04 + (t / 5.67) * 0.05, 0, 0);
        } else {
          coverPlate(ctx, getImage('trophy', cfg), 1.08 + (t / 5.67) * 0.08, 0, 10, { filter: 'grayscale(1)' });
        }
      } else {
        const q = progress(t, 5.67, 11.25);
        const cleanIm = getImage('celebrationClean', cfg);
        const bs = lerp(0.6, 0.58, q);
        const bx = lerp(-40, -28, q);
        const by = lerp(-20, -12, q) - 24 * progress(t, 11.25, 12.8);
        drawImg(ctx, cleanIm, (600 * bs + bx) * 1.5, (337.5 * bs + by) * 1.5, 1200 * bs * 1.5, 675 * bs * 1.5, { blur: 2.1 });

        const grpIm = getImage('celebrationGroup', cfg);
        if (grpIm && grpIm.complete && (grpIm.naturalWidth || grpIm.width)) {
          const poseScale = (1 + 0.04 * q) * 1.5;
          ctx.save();
          ctx.translate(480, 270);
          ctx.scale(poseScale / 1.5, poseScale / 1.5);
          ctx.rotate((q * 0.35 * Math.PI) / 180);
          ctx.drawImage(grpIm, -480, -270, 960, 540);
          ctx.restore();
        }
      }
      drawParticles(ctx, t, cfg);
      drawVignette(ctx, 0.15);
    } else {
      // Scene 2 & 3: Pedestal Retreat + Rear Silhouette Freeze
      ctx.fillStyle = '#12394c';
      ctx.fillRect(0, 0, 960, 540);

      const elapsed = clamp(t - 13, 0, 9);
      const retreat = (1 - Math.exp(-elapsed * 0.5)) / (1 - Math.exp(-4.5));
      const z = 1 + (1 - retreat) * 4 * ((cfg.cameraDolly ?? 0.42) / 0.42) * mInt;

      const desat = progress(t, 23, 26.8) * 0.94;
      const dim = progress(t, 23, 27) * 0.4;
      coverPlate(ctx, getImage('showcase', cfg), 1.05 + (z - 1) * 0.08, 0, 0, {
        filter: `saturate(${1 - desat}) brightness(${1 - dim})`
      });

      ctx.save();
      ctx.translate(480, lerp(300, 312, retreat));
      ctx.scale(z, z);
      ctx.translate(-480, -322);

      const g = ctx.createRadialGradient(480, 310, 3, 480, 310, 160);
      g.addColorStop(0, 'rgba(220,250,255,0.32)');
      g.addColorStop(1, 'rgba(200,250,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(300, 120, 360, 370);

      if (cfg.showMoneyAndBanks) {
        const enter = (key, start, x, y, w, opt = {}) => {
          const q = progress(t, start, start + 1.2);
          if (q <= 0) return;
          drawLayer(ctx, key, cfg, x, y + (1 - q) * 120, w, 0, opt);
        };
        enter('moneyLeft', 14.8, 115, 332, 235, { shadow: 7, blur: 0.2 });
        enter('moneyRight', 15.8, 845, 335, 220, { mirrorX: true, shadow: 7, blur: 0.2 });
        enter('bankLeft', 16.4, 480, 460, 1500, { mirrorX: true });
        enter('bankFront', 17.4, 480, 440, 1500);
      }

      drawLayer(ctx, 'pedestal', cfg, 480, 381, 380, 0, { shadow: (cfg.glow ?? 0.72) * 4, shadowColor: cfg.glowColor || '#21CAFF' });
      ctx.fillStyle = 'rgba(0,6,20,0.28)';
      ctx.beginPath();
      ctx.ellipse(480, 343, 53, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      drawLayer(ctx, 'boot', cfg, 480, 322, 105, 0, { aspect: 0.42, shadow: (cfg.glow ?? 0.72) * 8, shadowColor: cfg.glowColor || '#21CAFF' });
      ctx.restore();

      // Beat 3: Silhouette rising & freezing
      if (cfg.showSilhouette && t > 23) {
        const q = progress(t, 23, 25.7);
        const d = progress(t, 26.8, 28.8);
        ctx.fillStyle = cfg.tintColor ? `${cfg.tintColor}28` : `rgba(100,0,8,${progress(t, 23.5, 27) * 0.16})`;
        ctx.fillRect(0, 0, 960, 540);
        drawLayer(ctx, 'observer', cfg, lerp(-140, 110, q) - d * 45, 360, 680 * (cfg.parallax || 1), 0, {
          opacity: q,
          filter: `brightness(${lerp(1, 0.06, d)}) saturate(${lerp(1, 0, d)})`,
          blackSilhouette: d > 0.25
        });
      }
      drawVignette(ctx, cfg.vignette ?? 0.22);
    }

    // Crowd occlusion parting between Beat 1 & Beat 2
    if (cfg.occlusion && t >= 10.6 && t <= 13.8) {
      if (t >= 12.65 && t < 13) {
        ctx.fillStyle = '#010102';
        ctx.fillRect(0, 0, 960, 540);
      } else {
        const y = t < 13 ? lerp(1050, 50, progress(t, 10.6, 12.65)) : lerp(200, -600, progress(t, 13, 13.8));
        drawLayer(ctx, 'crowd', cfg, 480, y, 1210, t < 13 ? 0 : 180, { filter: 'brightness(0.15)' });
        if (t < 13) {
          ctx.fillStyle = '#010102';
          ctx.fillRect(0, y + 320, 960, 700);
        } else {
          ctx.fillStyle = '#010102';
          ctx.fillRect(0, 0, 960, Math.max(0, y - 300));
        }
      }
    }

    if (cfg.ambientStrength !== 1) {
      ctx.fillStyle = cfg.ambientStrength < 1
        ? `rgba(0,0,0,${clamp(1 - cfg.ambientStrength) * 0.6})`
        : `rgba(255,255,255,${clamp(cfg.ambientStrength - 1) * 0.2})`;
      ctx.fillRect(0, 0, 960, 540);
    }

    if (cfg.grain > 0) {
      let seed = ((t * 24) | 0) + 1;
      ctx.fillStyle = `rgba(220,235,255,${cfg.grain * 0.5})`;
      for (let i = 0; i < 240; i++) {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        const gx = seed % 960;
        seed = (seed * 1664525 + 1013904223) >>> 0;
        ctx.fillRect(gx, seed % 540, 1, 1);
      }
    }

    ctx.restore();
  }

  function getOrCreateCanvas(container) {
    let cv = container.querySelector('canvas.ap-stage-canvas');
    if (!cv) {
      container.innerHTML = '';
      cv = document.createElement('canvas');
      cv.className = 'ap-stage-canvas';
      cv.style.cssText = 'width:100%;height:100%;display:block;';
      container.appendChild(cv);
    }
    return cv;
  }

  function syncCanvasResolution(cv) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = cv.getBoundingClientRect();
    const w = Math.max(320, Math.round((rect.width || 640) * dpr));
    const h = Math.max(180, Math.round((rect.height || 360) * dpr));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return { w, h };
  }

  function mountStage(container, rawCfg, duration) {
    if (!container) return;
    const cv = getOrCreateCanvas(container);
    const cfg = getConfig(rawCfg);
    instances.set(cv, { cfg });
    const t = Math.max(0, global.topCustomizerState?.currentTime ?? 0);
    stepStage(container, t, cfg, duration || 15);
  }

  function stepStage(container, t, rawCfg, duration) {
    if (!container) return;
    const cv = getOrCreateCanvas(container);
    const cfg = getConfig(rawCfg);
    const { w, h } = syncCanvasResolution(cv);
    const ctx = cv.getContext('2d');
    renderFrame(ctx, w, h, cfg, Math.max(0, Number(t) || 0), duration || 15);
    instances.set(cv, { cfg });
  }

  function drawTimeline(ctx, w, h, rawCfg, localT, totalDuration) {
    renderFrame(ctx, w, h, rawCfg, localT, totalDuration);
  }

  function syncSliderFill(el) {
    if (!el) return;
    const min = Number(el.min) || 0;
    const max = Number(el.max) || 100;
    const val = Number(el.value) || 0;
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min || 1)) * 100));
    el.style.background = `linear-gradient(90deg, #823CF0 ${pct}%, rgba(148,163,184,0.22) ${pct}%)`;
  }

  function inspectorPanes(panes) {
    if (!panes) return;
    const getCfg = () => getConfig(global.tplGetContextualData?.(TPL_ID));
    const commit = (next) => {
      global.tplSetContextualData?.(TPL_ID, next);
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) stepStage(stage, global.topCustomizerState?.currentTime ?? 0, next, global.topCustomizerState?.duration || 15);
    };

    const cfg = getCfg();

    function renderMotionPreviewSvg(motion) {
      const m = motion || 'pedestal-retreat';
      const labels = {
        'pedestal-retreat': 'Exponential Pedestal Pull-Back',
        'zoom-punch': 'Fast Snappy Punch-In',
        'slow-scale': 'Gentle Continuous Scale',
        'horizontal-whip': 'Lateral Whip Pan',
        'cinematic-drift': 'Subtle Cinematic Drift'
      };
      const overlays = {
        'pedestal-retreat': '<rect x="30" y="18" width="48" height="32" rx="4" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.6"/><rect x="14" y="10" width="80" height="48" rx="4" fill="none" stroke="rgba(155,107,255,0.45)" stroke-dasharray="3 2"/><path d="M33,21 L18,14 M75,21 L90,14 M33,47 L18,54 M75,47 L90,54" stroke="#9B6BFF" stroke-width="1.4" stroke-linecap="round"/>',
        'zoom-punch': '<rect x="10" y="8" width="88" height="52" rx="4" fill="none" stroke="rgba(155,107,255,0.35)" stroke-dasharray="2 2"/><rect x="31" y="19" width="46" height="30" rx="4" fill="rgba(232,84,58,0.25)" stroke="#E8543A" stroke-width="2"/>',
        'slow-scale': '<rect x="26" y="16" width="56" height="36" rx="4" fill="none" stroke="rgba(155,107,255,0.5)" stroke-dasharray="3 2"/><rect x="32" y="20" width="44" height="28" rx="3" fill="rgba(130,60,240,0.2)" stroke="#9B6BFF" stroke-width="1.5"/>',
        'horizontal-whip': '<rect x="12" y="18" width="38" height="30" rx="3" fill="none" stroke="rgba(155,107,255,0.35)" stroke-dasharray="3 2"/><rect x="52" y="18" width="42" height="30" rx="3" fill="rgba(130,60,240,0.25)" stroke="#9B6BFF" stroke-width="1.8"/><path d="M26,33 L49,33 M44,28 L50,33 L44,38" fill="none" stroke="#9B6BFF" stroke-width="1.8" stroke-linecap="round"/>',
        'cinematic-drift': '<rect x="22" y="14" width="46" height="30" rx="3" fill="none" stroke="rgba(155,107,255,0.4)" stroke-dasharray="3 2"/><rect x="40" y="22" width="46" height="30" rx="3" fill="rgba(130,60,240,0.22)" stroke="#9B6BFF" stroke-width="1.6"/>'
      };
      return `
        <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
          <div style="width:108px;height:68px;border-radius:10px;background:#110f1b;border:1.5px solid rgba(155,107,255,0.45);overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,0.35);">
            <svg viewBox="0 0 108 68" style="width:100%;height:100%;display:block;">${overlays[m] || overlays['pedestal-retreat']}</svg>
          </div>
          <span style="font-size:10.5px;color:#94a3b8;">${labels[m] || labels['pedestal-retreat']}</span>
        </div>
      `;
    }

    const motionOptionsHtml = (cur) => `
      <option value="pedestal-retreat" ${cur === 'pedestal-retreat' ? 'selected' : ''}>Pedestal Pull-Back (Original)</option>
      <option value="zoom-punch" ${cur === 'zoom-punch' ? 'selected' : ''}>Zoom Punch</option>
      <option value="slow-scale" ${cur === 'slow-scale' ? 'selected' : ''}>Slow Scale</option>
      <option value="horizontal-whip" ${cur === 'horizontal-whip' ? 'selected' : ''}>Horizontal Whip</option>
      <option value="cinematic-drift" ${cur === 'cinematic-drift' ? 'selected' : ''}>Cinematic Drift</option>
    `;

    // --- CONTENT TAB ---
    panes.content.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Jump to Scene Beat (12s)</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          ${[
            { t: 1.2, lbl: '01 Archive' },
            { t: 6.8, lbl: '02 Pedestal' },
            { t: 11.0, lbl: '03 Silhouette' }
          ].map((b) => `
            <button type="button" class="ap-beat-btn" data-t="${b.t}" style="padding:7px 6px;border-radius:9px;border:1px solid rgba(155,107,255,0.35);background:rgba(130,60,240,0.14);color:#e9d5ff;font-size:11px;font-weight:600;cursor:pointer;">${b.lbl}</button>
          `).join('')}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Camera Movement</div>
        <select id="ap-sel-motion-c" class="rg-input" style="margin-bottom:8px;">
          ${motionOptionsHtml(cfg.cameraMotion)}
        </select>
        <div id="ap-motion-prev-c">${renderMotionPreviewSvg(cfg.cameraMotion)}</div>
        <div style="margin-top:8px;">
          <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
            <span>Motion Speed</span><span id="ap-val-spd-c">${Number(cfg.motionSpeed).toFixed(2)}×</span>
          </div>
          <input id="ap-rng-spd-c" class="rs-pill-slider" type="range" min="0.4" max="2.2" step="0.05" value="${cfg.motionSpeed}" />
        </div>
        <div style="margin-top:8px;">
          <div class="rg-inspector-label" style="display:flex;justify-content:space-between;font-size:11.5px;">
            <span>Pull-Back / Motion Intensity</span><span id="ap-val-int-c">${Number(cfg.motionIntensity).toFixed(2)}×</span>
          </div>
          <input id="ap-rng-int-c" class="rs-pill-slider" type="range" min="0.4" max="2.0" step="0.05" value="${cfg.motionIntensity}" />
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Replace Scene Layers</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${[
            { key: 'trophy', name: 'Archival Photo', sub: 'Beat 1 · Establishing Plate' },
            { key: 'celebrationGroup', name: 'Archival Crowd Cutout', sub: 'Beat 1 · Foreground Trio' },
            { key: 'boot', name: 'Pedestal Product', sub: 'Beat 2 · Hero Shoe Cutout' },
            { key: 'observer', name: 'Rising Silhouette', sub: 'Beat 3 · Rear Observer' }
          ].map((l) => {
            const thumbSrc = cfg.customUrls?.[l.key] || (ASSET_BASE + ASSET_FILES[l.key]);
            return `
              <div class="rg-media-asset-row" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 9px;border-radius:10px;background:rgba(148,163,184,0.08);border:1px solid rgba(148,163,184,0.16);">
                <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
                  <img class="rg-media-asset-thumb ap-layer-thumb-${l.key}" src="${thumbSrc}" alt="${l.name}" style="width:36px;height:36px;border-radius:7px;object-fit:cover;background:#0b1120;flex-shrink:0;" />
                  <div style="display:flex;flex-direction:column;min-width:0;">
                    <span style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.name}</span>
                    <span style="font-size:10.5px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${l.sub}</span>
                  </div>
                </div>
                <label style="font-size:11px;padding:4px 9px;border-radius:7px;background:rgba(130,60,240,0.22);border:1px solid rgba(155,107,255,0.45);color:#e9d5ff;cursor:pointer;flex-shrink:0;">
                  Replace
                  <input type="file" accept="image/*" class="ap-layer-upload" data-layer="${l.key}" style="display:none;" />
                </label>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Options</div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Crowd parting transition</span>
            <span class="rs-switch"><input id="ap-chk-occ" type="checkbox" ${cfg.occlusion ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Money &amp; bank reveals</span>
            <span class="rs-switch"><input id="ap-chk-money" type="checkbox" ${cfg.showMoneyAndBanks ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
          <label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;cursor:pointer;">
            <span>Silhouette freeze rise</span>
            <span class="rs-switch"><input id="ap-chk-sil" type="checkbox" ${cfg.showSilhouette ? 'checked' : ''} /><span class="rs-switch-track"></span></span>
          </label>
        </div>
      </div>
    `;

    // --- MOTION TAB ---
    panes.motion.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label">Camera Movement</div>
        <select id="ap-sel-motion-m" class="rg-input" style="margin-bottom:8px;">
          ${motionOptionsHtml(cfg.cameraMotion)}
        </select>
        <div id="ap-motion-prev-m">${renderMotionPreviewSvg(cfg.cameraMotion)}</div>
      </div>
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Pedestal Dolly Depth</span><span id="ap-val-dolly">${Number(cfg.cameraDolly).toFixed(2)}</span>
        </div>
        <input id="ap-rng-dolly" class="rs-pill-slider" type="range" min="0.1" max="1.0" step="0.02" value="${cfg.cameraDolly}" />
      </div>
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Parallax Depth</span><span id="ap-val-par">${Number(cfg.parallax).toFixed(2)}×</span>
        </div>
        <input id="ap-rng-par" class="rs-pill-slider" type="range" min="0.2" max="2.0" step="0.05" value="${cfg.parallax}" />
      </div>
    `;

    // --- LOOK TAB ---
    panes.look.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Pedestal Rim Glow</span><span id="ap-val-glow">${Number(cfg.glow).toFixed(2)}</span>
        </div>
        <input id="ap-rng-glow" class="rs-pill-slider" type="range" min="0" max="2.0" step="0.05" value="${cfg.glow}" />
      </div>
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Ambient Exposure</span><span id="ap-val-amb">${Number(cfg.ambientStrength).toFixed(2)}</span>
        </div>
        <input id="ap-rng-amb" class="rs-pill-slider" type="range" min="0.4" max="1.4" step="0.02" value="${cfg.ambientStrength}" />
      </div>
    `;

    // --- EFFECTS TAB ---
    panes.effects.innerHTML = `
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Archival Particles</span><span id="ap-val-snow">${Math.round(cfg.snow * 100)}%</span>
        </div>
        <input id="ap-rng-snow" class="rs-pill-slider" type="range" min="0" max="1.2" step="0.05" value="${cfg.snow}" />
      </div>
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Film Grain</span><span id="ap-val-grain">${Math.round(cfg.grain * 1000)}</span>
        </div>
        <input id="ap-rng-grain" class="rs-pill-slider" type="range" min="0" max="0.08" step="0.005" value="${cfg.grain}" />
      </div>
      <div class="rg-inspector-section">
        <div class="rg-inspector-label" style="display:flex;justify-content:space-between;">
          <span>Vignette</span><span id="ap-val-vig">${Math.round(cfg.vignette * 100)}%</span>
        </div>
        <input id="ap-rng-vig" class="rs-pill-slider" type="range" min="0" max="0.6" step="0.02" value="${cfg.vignette}" />
      </div>
    `;

    [panes.content, panes.motion, panes.look, panes.effects].forEach((p) => {
      p.querySelectorAll('.rs-pill-slider').forEach((sl) => {
        syncSliderFill(sl);
        sl.addEventListener('input', () => syncSliderFill(sl));
      });
    });

    panes.content.querySelectorAll('.ap-beat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetT = Number(btn.dataset.t) || 0;
        if (typeof global.seekTopCustomizerTo === 'function') global.seekTopCustomizerTo(targetT);
        else if (global.topCustomizerState) {
          global.topCustomizerState.currentTime = targetT;
          stepStage(document.getElementById('tpl-modal-preview-stage'), targetT, getCfg(), global.topCustomizerState.duration || 15);
        }
      });
    });

    const syncMotion = (val) => {
      const next = getCfg();
      next.cameraMotion = val;
      const sc = panes.content.querySelector('#ap-sel-motion-c');
      const sm = panes.motion.querySelector('#ap-sel-motion-m');
      if (sc) sc.value = val;
      if (sm) sm.value = val;
      const pc = panes.content.querySelector('#ap-motion-prev-c');
      const pm = panes.motion.querySelector('#ap-motion-prev-m');
      if (pc) pc.innerHTML = renderMotionPreviewSvg(val);
      if (pm) pm.innerHTML = renderMotionPreviewSvg(val);
      commit(next);
    };
    panes.content.querySelector('#ap-sel-motion-c')?.addEventListener('change', (e) => syncMotion(e.target.value));
    panes.motion.querySelector('#ap-sel-motion-m')?.addEventListener('change', (e) => syncMotion(e.target.value));

    panes.content.querySelector('#ap-rng-spd-c')?.addEventListener('input', (e) => {
      const next = getCfg(); next.motionSpeed = Number(e.target.value);
      panes.content.querySelector('#ap-val-spd-c').textContent = `${next.motionSpeed.toFixed(2)}×`;
      commit(next);
    });
    panes.content.querySelector('#ap-rng-int-c')?.addEventListener('input', (e) => {
      const next = getCfg(); next.motionIntensity = Number(e.target.value);
      panes.content.querySelector('#ap-val-int-c').textContent = `${next.motionIntensity.toFixed(2)}×`;
      commit(next);
    });

    panes.content.querySelectorAll('.ap-layer-upload').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const next = getCfg();
          next.customUrls[inp.dataset.layer] = reader.result;
          const thumb = panes.content.querySelector(`.ap-layer-thumb-${inp.dataset.layer}`);
          if (thumb) thumb.src = reader.result;
          commit(next);
        };
        reader.readAsDataURL(file);
      });
    });

    panes.content.querySelector('#ap-chk-occ')?.addEventListener('change', (e) => { const n = getCfg(); n.occlusion = e.target.checked; commit(n); });
    panes.content.querySelector('#ap-chk-money')?.addEventListener('change', (e) => { const n = getCfg(); n.showMoneyAndBanks = e.target.checked; commit(n); });
    panes.content.querySelector('#ap-chk-sil')?.addEventListener('change', (e) => { const n = getCfg(); n.showSilhouette = e.target.checked; commit(n); });

    panes.motion.querySelector('#ap-rng-dolly')?.addEventListener('input', (e) => { const n = getCfg(); n.cameraDolly = Number(e.target.value); panes.motion.querySelector('#ap-val-dolly').textContent = n.cameraDolly.toFixed(2); commit(n); });
    panes.motion.querySelector('#ap-rng-par')?.addEventListener('input', (e) => { const n = getCfg(); n.parallax = Number(e.target.value); panes.motion.querySelector('#ap-val-par').textContent = `${n.parallax.toFixed(2)}×`; commit(n); });
    panes.look.querySelector('#ap-rng-glow')?.addEventListener('input', (e) => { const n = getCfg(); n.glow = Number(e.target.value); panes.look.querySelector('#ap-val-glow').textContent = n.glow.toFixed(2); commit(n); });
    panes.look.querySelector('#ap-rng-amb')?.addEventListener('input', (e) => { const n = getCfg(); n.ambientStrength = Number(e.target.value); panes.look.querySelector('#ap-val-amb').textContent = n.ambientStrength.toFixed(2); commit(n); });
    panes.effects.querySelector('#ap-rng-snow')?.addEventListener('input', (e) => { const n = getCfg(); n.snow = Number(e.target.value); panes.effects.querySelector('#ap-val-snow').textContent = `${Math.round(n.snow * 100)}%`; commit(n); });
    panes.effects.querySelector('#ap-rng-grain')?.addEventListener('input', (e) => { const n = getCfg(); n.grain = Number(e.target.value); panes.effects.querySelector('#ap-val-grain').textContent = String(Math.round(n.grain * 1000)); commit(n); });
    panes.effects.querySelector('#ap-rng-vig')?.addEventListener('input', (e) => { const n = getCfg(); n.vignette = Number(e.target.value); panes.effects.querySelector('#ap-val-vig').textContent = `${Math.round(n.vignette * 100)}%`; commit(n); });
  }

  global.ArchivalPedestalEngine = {
    TPL_ID,
    DEFAULTS,
    getConfig,
    mountStage,
    stepStage,
    drawTimeline,
    inspectorPanes
  };
})(window);
