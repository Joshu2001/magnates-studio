/**
 * Regaarder Studio — 3D Camera Push-In Parallax Engine (Vane Motion Documentary Intro)
 * Named One-Click Animation Presets + Full Granular Z-Space & Optical Controls.
 */
(function () {
  'use strict';

  const TPL_ID = 'vane-parallax-pushin';
  const PERSPECTIVE = 1000;

  const DEFAULT_DATA = {
    animationPreset: 'push-in-parallax', // 'push-in-parallax' | 'pull-out-reveal' | 'pan-drift' | 'static'
    headline: 'THE HIDDEN EMPIRE',
    accentTag: 'DOCUMENTARY INTRO',
    bgSrc: '/regaarder-documentary/assets/map.png',
    midSrc: '/regaarder-documentary/assets/outdoor.png',
    fgSrc: '/regaarder-documentary/assets/portrait.png',
    wispsSrc: '/regaarder-documentary/assets/wisps.png',
    // Granular Camera & Z-Space controls
    pushStrength: 1.0,
    easePower: 3.5,
    zSpread: 1.0,
    bgZ: -420,
    midZ: -140,
    fgZ: 150,
    // Look & Optical Sauce
    dofBlur: 4.5,
    vignette: 0.72,
    contrast: 1.18,
    glow: 0.45,
    // Effects
    motionBlur: 0.35,
    wispsOpacity: 0.32,
    filmGrain: 0.14,
  };

  window.VANE_PARALLAX_CONFIG = window.VANE_PARALLAX_CONFIG || { ...DEFAULT_DATA };

  const imageCache = new Map();
  function getImg(src, onLoad) {
    if (!src) return null;
    let entry = imageCache.get(src);
    if (!entry) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      entry = { img: im, loaded: false };
      im.onload = () => {
        entry.loaded = true;
        if (typeof onLoad === 'function') onLoad();
      };
      im.src = src;
      imageCache.set(src, entry);
    }
    return entry.loaded ? entry.img : null;
  }

  function easeOutExp(t, power) {
    const p = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - p, Math.max(1.5, power || 3.5));
  }

  function paintFrame(canvas, elapsedSec, data) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cfg = { ...DEFAULT_DATA, ...(window.VANE_PARALLAX_CONFIG || {}), ...(data || {}) };
    const W = 960;
    const H = 540;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const dur = 8.0;
    const t = ((Number(elapsedSec) || 0) % dur + dur) % dur;
    const introNorm = Math.min(1, t / 2.4);
    const eased = easeOutExp(introNorm, cfg.easePower);

    // Virtual Camera coordinates driven by Named Animation Preset
    let camZ = 0;
    let camX = 0;
    let camY = 0;
    let velocity = 0;

    const strength = Number(cfg.pushStrength ?? 1);
    if (cfg.animationPreset === 'push-in-parallax') {
      // Dramatic punch-in during first 2.4s + subtle continuous drift
      camZ = (-340 * (1 - eased) + (t / dur) * 55) * strength;
      camX = Math.sin(t * 0.55) * 14 * strength;
      camY = Math.cos(t * 0.4) * 6 * strength;
      velocity = introNorm < 1 ? Math.pow(1 - introNorm, 2) * strength : 0;
    } else if (cfg.animationPreset === 'pull-out-reveal') {
      camZ = (260 * (1 - eased) - (t / dur) * 45) * strength;
      camX = Math.sin(t * 0.45) * 12 * strength;
      velocity = introNorm < 1 ? Math.pow(1 - introNorm, 2) * strength : 0;
    } else if (cfg.animationPreset === 'pan-drift') {
      camZ = 20 * Math.sin(t * 0.5) * strength;
      camX = (-90 + 180 * (t / dur)) * strength;
      camY = Math.sin(t * 0.6) * 8 * strength;
      velocity = 0.25 * strength;
    } else {
      // Static / Manual
      camZ = 0;
      camX = 0;
      camY = 0;
      velocity = 0;
    }

    ctx.save();
    ctx.fillStyle = '#07080c';
    ctx.fillRect(0, 0, W, H);

    const redrawLater = () => {
      if (canvas.isConnected) paintFrame(canvas, elapsedSec, cfg);
    };

    const bgImg = getImg(cfg.bgSrc, redrawLater);
    const midImg = getImg(cfg.midSrc, redrawLater);
    const fgImg = getImg(cfg.fgSrc, redrawLater);
    const wispsImg = getImg(cfg.wispsSrc, redrawLater);

    const spread = Number(cfg.zSpread ?? 1);

    // Helper: Perspective scale from Z-depth relative to camera
    const projScale = (layerZ) => {
      const relZ = (layerZ * spread) + camZ;
      return Math.max(0.2, PERSPECTIVE / Math.max(120, PERSPECTIVE - relZ));
    };

    // 1. Background Plane (Map) — far Z, moody desaturated + DoF blur
    if (bgImg) {
      const z = Number(cfg.bgZ ?? -420);
      const s = projScale(z) * 1.48; // Auto-fill scale compensation
      const px = -camX * 0.18;
      const py = -camY * 0.18;
      ctx.save();
      ctx.translate(W / 2 + px, H / 2 + py);
      ctx.scale(s, s);
      const blurPx = Math.max(0, Number(cfg.dofBlur ?? 4.5) + velocity * (cfg.motionBlur ?? 0.35) * 6);
      ctx.filter = `grayscale(70%) contrast(${cfg.contrast ?? 1.18}) brightness(0.42) blur(${blurPx.toFixed(1)}px)`;
      const coverScale = Math.max(W / bgImg.width, H / bgImg.height);
      const dw = bgImg.width * coverScale;
      const dh = bgImg.height * coverScale;
      ctx.drawImage(bgImg, -dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }

    // 2. Midground Plane (Archival Photo Frame)
    if (midImg) {
      const z = Number(cfg.midZ ?? -140);
      const s = projScale(z) * 0.68;
      const px = -camX * 0.52;
      const py = -camY * 0.52;
      ctx.save();
      ctx.translate(W / 2 + px - 115, H / 2 + py - 10);
      ctx.rotate((-2.2 * Math.PI) / 180);
      ctx.scale(s, s);
      const blurPx = Math.max(0, (Number(cfg.dofBlur ?? 4.5) * 0.25) + velocity * (cfg.motionBlur ?? 0.35) * 4);
      ctx.shadowColor = 'rgba(0,0,0,0.72)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 14;
      const mw = 560;
      const mh = (midImg.height / midImg.width) * mw;
      // Archival border
      ctx.fillStyle = '#e2dcd0';
      ctx.fillRect(-mw / 2 - 10, -mh / 2 - 10, mw + 20, mh + 20);
      ctx.shadowBlur = 0;
      ctx.filter = `sepia(22%) contrast(${cfg.contrast ?? 1.18}) brightness(0.86) blur(${blurPx.toFixed(1)}px)`;
      ctx.drawImage(midImg, -mw / 2, -mh / 2, mw, mh);
      ctx.restore();
    }

    // 3. Foreground Cutout Subject (Portrait) — closest Z, moves fastest in parallax
    if (fgImg) {
      const z = Number(cfg.fgZ ?? 150);
      const s = projScale(z) * 0.86;
      const px = -camX * 1.15;
      const py = -camY * 1.15;
      const entranceY = (1 - eased) * 42;
      ctx.save();
      ctx.translate(W * 0.66 + px, H * 0.54 + py + entranceY);
      ctx.scale(s, s);
      const glowAmt = Number(cfg.glow ?? 0.45);
      if (glowAmt > 0.05) {
        ctx.shadowColor = `rgba(168, 85, 247, ${(0.38 * glowAmt).toFixed(2)})`;
        ctx.shadowBlur = 32 * glowAmt;
      }
      const fh = 470;
      const fw = (fgImg.width / fgImg.height) * fh;
      ctx.filter = `contrast(${(cfg.contrast ?? 1.18).toFixed(2)}) brightness(0.98)`;
      ctx.drawImage(fgImg, -fw / 2, -fh / 2, fw, fh);
      ctx.restore();
    }

    // 4. Atmospheric Wisps / Dust Plane (Foreground Overlay)
    if (wispsImg && Number(cfg.wispsOpacity ?? 0.32) > 0.01) {
      const s = projScale(260) * 1.25;
      const px = -camX * 1.65 - ((t * 18) % 120);
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, Number(cfg.wispsOpacity ?? 0.32)));
      ctx.globalCompositeOperation = 'screen';
      ctx.translate(W / 2 + px, H / 2);
      ctx.scale(s, s);
      ctx.drawImage(wispsImg, -W / 2, -H / 2, W, H);
      ctx.restore();
    }

    // 5. Kinetic Documentary Headline & Tag
    const textPop = easeOutExp(Math.min(1, Math.max(0, (t - 0.25) / 1.4)), 3.2);
    if (textPop > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, textPop * 1.15);
      const tx = 64 - camX * 0.75 + (1 - textPop) * -36;
      const ty = H * 0.66 - camY * 0.75;

      // Accent pill
      const tagText = String(cfg.accentTag || 'DOCUMENTARY INTRO').toUpperCase();
      ctx.font = '700 12px Inter, Arial, sans-serif';
      const tagW = ctx.measureText(tagText).width + 20;
      ctx.fillStyle = 'rgba(130, 60, 240, 0.88)';
      ctx.beginPath();
      ctx.roundRect(tx, ty - 42, tagW, 24, 5);
      ctx.fill();
      ctx.fillStyle = '#f5f3ff';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagText, tx + 10, ty - 30);

      // Bold Headline
      const headText = String(cfg.headline || 'THE HIDDEN EMPIRE').toUpperCase();
      ctx.font = '900 46px Oswald, Impact, Inter, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'top';
      ctx.fillText(headText, tx, ty - 6);
      ctx.restore();
    }

    // 6. Moody Vignette
    const vig = Math.max(0, Math.min(1, Number(cfg.vignette ?? 0.72)));
    if (vig > 0.01) {
      const grad = ctx.createRadialGradient(W / 2, H / 2, W * 0.22, W / 2, H / 2, W * 0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(4,5,9,${(0.88 * vig).toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // 7. Subtle Film Grain
    const grain = Number(cfg.filmGrain ?? 0.14);
    if (grain > 0.02) {
      ctx.save();
      ctx.globalAlpha = grain * 0.12;
      ctx.fillStyle = '#ffffff';
      const seed = Math.floor(t * 24);
      for (let i = 0; i < 160; i++) {
        const gx = ((seed * 73 + i * 197) % W);
        const gy = ((seed * 139 + i * 313) % H);
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
      ctx.restore();
    }

    ctx.restore();
  }

  window.tplMountVaneParallaxStage = function (stage, data) {
    if (!stage) return;
    let vp = stage.querySelector('#vane-parallax-viewport');
    if (!vp) {
      stage.innerHTML = '';
      vp = document.createElement('div');
      vp.id = 'vane-parallax-viewport';
      vp.style.cssText = 'position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#07080c;overflow:hidden;';
      const cv = document.createElement('canvas');
      cv.width = 960;
      cv.height = 540;
      cv.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;';
      vp.appendChild(cv);
      stage.appendChild(vp);
    }
    const canvas = vp.querySelector('canvas');
    paintFrame(canvas, window.topCustomizerState?.currentTime || 0, data);
  };

  window.stepVaneParallaxAnimation = function (stage, tplId, elapsedSec, data) {
    if (!stage) return;
    let canvas = stage.querySelector('#vane-parallax-viewport canvas');
    if (!canvas) {
      window.tplMountVaneParallaxStage(stage, data);
      canvas = stage.querySelector('#vane-parallax-viewport canvas');
    }
    paintFrame(canvas, elapsedSec, data);
  };

  window.tplRefreshVaneParallaxStage = function (stage, data) {
    window.stepVaneParallaxAnimation(stage, TPL_ID, window.topCustomizerState?.currentTime || 0, data);
  };

  window.buildVaneParallaxInspector = function () {
    const cfg = window.VANE_PARALLAX_CONFIG;
    return {
      content: `
        <div class="rg-inspector-section">
          <div class="rg-section-header"><span class="rg-section-title">Titles &amp; Documentary Copy</span></div>
          <div class="rg-section-body">
            <div class="rg-ctrl-row">
              <label class="rg-ctrl-label">Headline</label>
              <input type="text" class="rg-input" data-vane-text="headline" value="${cfg.headline}">
            </div>
            <div class="rg-ctrl-row">
              <label class="rg-ctrl-label">Accent Tag</label>
              <input type="text" class="rg-input" data-vane-text="accentTag" value="${cfg.accentTag}">
            </div>
          </div>
        </div>
        <div class="rg-inspector-section">
          <div class="rg-section-header"><span class="rg-section-title">Z-Spaced Image Planes</span></div>
          <div class="rg-section-body" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:12px;color:#cbd5e1;">Foreground Cutout</span>
              <button type="button" class="rg-btn-secondary" data-vane-replace="fgSrc" style="padding:4px 10px;font-size:11px;">Replace</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:12px;color:#cbd5e1;">Midground Photo</span>
              <button type="button" class="rg-btn-secondary" data-vane-replace="midSrc" style="padding:4px 10px;font-size:11px;">Replace</button>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:12px;color:#cbd5e1;">Background Map</span>
              <button type="button" class="rg-btn-secondary" data-vane-replace="bgSrc" style="padding:4px 10px;font-size:11px;">Replace</button>
            </div>
          </div>
        </div>
      `,
      motion: `
        <div class="rg-inspector-section">
          <div class="rg-section-header"><span class="rg-section-title">Named Animation Preset</span></div>
          <div class="rg-section-body">
            <div class="rg-ctrl-row">
              <label class="rg-ctrl-label">Opening Motion</label>
              <select class="rg-input" data-vane-select="animationPreset">
                <option value="push-in-parallax" ${cfg.animationPreset === 'push-in-parallax' ? 'selected' : ''}>3D Camera Push-In Parallax</option>
                <option value="pull-out-reveal" ${cfg.animationPreset === 'pull-out-reveal' ? 'selected' : ''}>Pull-Out Reveal</option>
                <option value="pan-drift" ${cfg.animationPreset === 'pan-drift' ? 'selected' : ''}>Cinematic Pan Drift</option>
                <option value="static" ${cfg.animationPreset === 'static' ? 'selected' : ''}>Manual / Static</option>
              </select>
            </div>
          </div>
        </div>
        <div class="rg-inspector-section">
          <div class="rg-section-header"><span class="rg-section-title">Granular Camera &amp; Z-Depth</span></div>
          <div class="rg-section-body">
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Camera Push Strength</label><span class="rg-ctrl-val">${Number(cfg.pushStrength).toFixed(2)}×</span></div>
              <input type="range" class="rg-range" min="0" max="2" step="0.05" value="${cfg.pushStrength}" data-vane-num="pushStrength">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Ease Curve Punch</label><span class="rg-ctrl-val">${Number(cfg.easePower).toFixed(1)}</span></div>
              <input type="range" class="rg-range" min="1.5" max="6" step="0.25" value="${cfg.easePower}" data-vane-num="easePower">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Parallax Z-Spread</label><span class="rg-ctrl-val">${Number(cfg.zSpread).toFixed(2)}×</span></div>
              <input type="range" class="rg-range" min="0.2" max="2" step="0.05" value="${cfg.zSpread}" data-vane-num="zSpread">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Foreground Z</label><span class="rg-ctrl-val">${cfg.fgZ}</span></div>
              <input type="range" class="rg-range" min="-100" max="300" step="10" value="${cfg.fgZ}" data-vane-num="fgZ">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Midground Z</label><span class="rg-ctrl-val">${cfg.midZ}</span></div>
              <input type="range" class="rg-range" min="-350" max="100" step="10" value="${cfg.midZ}" data-vane-num="midZ">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Background Z</label><span class="rg-ctrl-val">${cfg.bgZ}</span></div>
              <input type="range" class="rg-range" min="-600" max="-150" step="10" value="${cfg.bgZ}" data-vane-num="bgZ">
            </div>
          </div>
        </div>
      `,
      look: `
        <div class="rg-inspector-section">
          <div class="rg-section-header"><span class="rg-section-title">Depth of Field &amp; Moody Grade</span></div>
          <div class="rg-section-body">
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Depth of Field Blur</label><span class="rg-ctrl-val">${Number(cfg.dofBlur).toFixed(1)}px</span></div>
              <input type="range" class="rg-range" min="0" max="14" step="0.5" value="${cfg.dofBlur}" data-vane-num="dofBlur">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Vignette Darkness</label><span class="rg-ctrl-val">${Math.round(cfg.vignette * 100)}%</span></div>
              <input type="range" class="rg-range" min="0" max="1" step="0.02" value="${cfg.vignette}" data-vane-num="vignette">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Moody Contrast</label><span class="rg-ctrl-val">${Number(cfg.contrast).toFixed(2)}</span></div>
              <input type="range" class="rg-range" min="0.8" max="1.6" step="0.02" value="${cfg.contrast}" data-vane-num="contrast">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Subject Rim Glow</label><span class="rg-ctrl-val">${Math.round(cfg.glow * 100)}%</span></div>
              <input type="range" class="rg-range" min="0" max="1" step="0.05" value="${cfg.glow}" data-vane-num="glow">
            </div>
          </div>
        </div>
      `,
      effects: `
        <div class="rg-inspector-section">
          <div class="rg-section-header"><span class="rg-section-title">Optical Sauce &amp; Atmosphere</span></div>
          <div class="rg-section-body">
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Camera Motion Blur</label><span class="rg-ctrl-val">${Math.round(cfg.motionBlur * 100)}%</span></div>
              <input type="range" class="rg-range" min="0" max="1" step="0.05" value="${cfg.motionBlur}" data-vane-num="motionBlur">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Atmospheric Wisps</label><span class="rg-ctrl-val">${Math.round(cfg.wispsOpacity * 100)}%</span></div>
              <input type="range" class="rg-range" min="0" max="0.8" step="0.02" value="${cfg.wispsOpacity}" data-vane-num="wispsOpacity">
            </div>
            <div class="rg-ctrl-row">
              <div class="rg-ctrl-top"><label class="rg-ctrl-label">Film Grain</label><span class="rg-ctrl-val">${Math.round(cfg.filmGrain * 100)}%</span></div>
              <input type="range" class="rg-range" min="0" max="0.5" step="0.02" value="${cfg.filmGrain}" data-vane-num="filmGrain">
            </div>
          </div>
        </div>
      `,
    };
  };

  window.wireVaneParallaxInspector = function (rootEl) {
    if (!rootEl) return;
    const cfg = window.VANE_PARALLAX_CONFIG;
    const redraw = () => {
      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) window.tplRefreshVaneParallaxStage(stage, cfg);
    };

    rootEl.querySelectorAll('[data-vane-text]').forEach((inp) => {
      inp.addEventListener('input', () => {
        cfg[inp.getAttribute('data-vane-text')] = inp.value;
        redraw();
      });
    });

    rootEl.querySelectorAll('[data-vane-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        cfg[sel.getAttribute('data-vane-select')] = sel.value;
        redraw();
      });
    });

    rootEl.querySelectorAll('[data-vane-num]').forEach((inp) => {
      inp.addEventListener('input', () => {
        const k = inp.getAttribute('data-vane-num');
        cfg[k] = parseFloat(inp.value);
        const valEl = inp.parentElement?.querySelector('.rg-ctrl-val');
        if (valEl) {
          if (k === 'dofBlur') valEl.textContent = `${cfg[k].toFixed(1)}px`;
          else if (['vignette', 'glow', 'motionBlur', 'wispsOpacity', 'filmGrain'].includes(k)) valEl.textContent = `${Math.round(cfg[k] * 100)}%`;
          else if (['pushStrength', 'zSpread'].includes(k)) valEl.textContent = `${cfg[k].toFixed(2)}×`;
          else valEl.textContent = String(cfg[k]);
        }
        redraw();
      });
    });

    rootEl.querySelectorAll('[data-vane-replace]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-vane-replace');
        const fileInp = document.createElement('input');
        fileInp.type = 'file';
        fileInp.accept = 'image/*';
        fileInp.onchange = () => {
          const f = fileInp.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') {
              cfg[key] = reader.result;
              redraw();
            }
          };
          reader.readAsDataURL(f);
        };
        fileInp.click();
      });
    });
  };
})();
