/* ============================================================================
   Regaarder Motion — Editorial Cutout Card (Everyday 3-Slot Template)
   Template ID: editorial-cutout-card
   Fast, clean, 15-second customizable template built for daily creator edits:
   - Slot 1: Headline + optional kicker/subline
   - Slot 2: Foreground cutout subject (clean alpha PNG/WEBP)
   - Slot 3: Theme backdrop (Light Cream Editorial, Warm Sand, Soft Slate,
             Dark Studio, or custom uploaded background image)
   - 6 smooth GPU-friendly motion presets (quintic smootherstep easing)
   ============================================================================ */
(function () {
  'use strict';

  const TEMPLATE_ID = 'editorial-cutout-card';

  const THEME_PRESETS = {
    'cream-editorial': {
      label: 'Cream Editorial',
      bgTop: '#F7F4EE',
      bgBot: '#ECE6DA',
      accent: '#532F6D',
      textColor: '#16141B',
      subColor: '#5B5668',
      cardRing: 'rgba(22, 20, 27, 0.08)',
      shadowAlpha: 0.22,
    },
    'warm-sand': {
      label: 'Warm Sand',
      bgTop: '#F2E7D5',
      bgBot: '#E2D0B6',
      accent: '#8B4A2B',
      textColor: '#1F1812',
      subColor: '#615246',
      cardRing: 'rgba(31, 24, 18, 0.08)',
      shadowAlpha: 0.24,
    },
    'soft-slate': {
      label: 'Soft Slate',
      bgTop: '#ECEFF4',
      bgBot: '#D8DFE9',
      accent: '#2D4F8A',
      textColor: '#141923',
      subColor: '#4E586B',
      cardRing: 'rgba(20, 25, 35, 0.08)',
      shadowAlpha: 0.22,
    },
    'dark-studio': {
      label: 'Dark Studio',
      bgTop: '#161520',
      bgBot: '#0B0A12',
      accent: '#B484F5',
      textColor: '#F5F3FA',
      subColor: '#A8A2B8',
      cardRing: 'rgba(255, 255, 255, 0.08)',
      shadowAlpha: 0.50,
    },
  };

  const MOTION_PRESETS = {
    'pop-lift': { label: 'Pop-Up Cutout Lift' },
    'slide-tilt': { label: 'Slide & Subtle Tilt' },
    'rack-focus-push': { label: 'Slow Push-In' },
    'counter-drift': { label: 'Counter-Drift Parallax' },
    'split-reveal': { label: 'Clean Split Reveal' },
    'gentle-float': { label: 'Gentle Float' },
  };

  const DEFAULTS = {
    kicker: 'CASE STUDY',
    headline: 'How Simple Ideas Win Big',
    subtitle: 'Drop in your portrait, swap the title, and export in seconds.',
    subjectUrl: '/ceo_portrait_alpha_cutout.webp',
    bgImageUrl: '',
    themePreset: 'cream-editorial',
    motionPreset: 'pop-lift',
    accentColor: '#532F6D',
    textColor: '#16141B',
    subColor: '#5B5668',
    layout: 'right', // 'right' | 'left'
    subjectScale: 1.0,
    shadowStrength: 0.24,
    showAccentBar: true,
    showSoftGlow: true,
    speed: 1.0,
    duration: 5.0,
    bgDim: 0.0,
  };

  const imgCache = new Map();
  function getImg(url) {
    if (!url) return null;
    let entry = imgCache.get(url);
    if (!entry) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      entry = { img, ready: false };
      img.onload = () => { entry.ready = img.naturalWidth > 0; };
      img.onerror = () => { entry.ready = false; };
      img.src = url;
      imgCache.set(url, entry);
    }
    return entry.ready ? entry.img : null;
  }
  getImg(DEFAULTS.subjectUrl);

  function clamp(v, lo = 0, hi = 1) { return Math.max(lo, Math.min(hi, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smootherstep(t) {
    const x = clamp(t);
    return x * x * x * (x * (x * 6 - 15) + 10);
  }
  function easeOutQuint(t) {
    const x = clamp(t);
    return 1 - Math.pow(1 - x, 5);
  }

  function drawCover(ctx, img, x, y, w, h) {
    if (!img || !img.naturalWidth) return;
    const ir = img.naturalWidth / img.naturalHeight;
    const br = w / h;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (ir > br) {
      sw = sh * br;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = sw / br;
      sy = (img.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function wrapText(ctx, text, maxW, maxLines = 3) {
    const words = String(text || '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let cur = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${cur} ${words[i]}`;
      if (ctx.measureText(test).width <= maxW) {
        cur = test;
      } else {
        lines.push(cur);
        cur = words[i];
        if (lines.length === maxLines - 1) {
          cur = words.slice(i).join(' ');
          break;
        }
      }
    }
    lines.push(cur);
    return lines;
  }

  function drawToCanvas(ctx, cw, ch, rawT, data, durOverride) {
    const cfg = Object.assign({}, DEFAULTS, data || {});
    const theme = THEME_PRESETS[cfg.themePreset] || THEME_PRESETS['cream-editorial'];
    const dur = Math.max(1.5, Number(durOverride || cfg.duration || 5.0));
    const speed = Math.max(0.25, Math.min(3.0, Number(cfg.speed || 1.0)));
    const t = (((Number(rawT) || 0) * speed) % dur + dur) % dur;
    const u = clamp(t / dur);
    const intro = easeOutQuint(clamp(t / 0.85));
    const drift = smootherstep(u);

    const accent = cfg.accentColor || theme.accent;
    const textCol = cfg.textColor || theme.textColor;
    const subCol = cfg.subColor || theme.subColor;
    const isLeftSubj = cfg.layout === 'left';

    ctx.save();

    // 1. Backdrop (clean editorial gradient or custom photo)
    const bgImg = getImg(cfg.bgImageUrl);
    if (bgImg) {
      const bgScale = cfg.motionPreset === 'rack-focus-push' ? lerp(1.06, 1.0, drift)
        : cfg.motionPreset === 'counter-drift' ? 1.08
          : 1.03;
      const bgDx = cfg.motionPreset === 'counter-drift' ? (drift - 0.5) * cw * -0.025 : 0;
      const dw = cw * bgScale, dh = ch * bgScale;
      drawCover(ctx, bgImg, (cw - dw) * 0.5 + bgDx, (ch - dh) * 0.5, dw, dh);
      if (Number(cfg.bgDim) > 0.01) {
        ctx.fillStyle = `rgba(10, 10, 16, ${clamp(Number(cfg.bgDim)).toFixed(2)})`;
        ctx.fillRect(0, 0, cw, ch);
      }
    } else {
      const g = ctx.createLinearGradient(0, 0, cw, ch);
      g.addColorStop(0, theme.bgTop);
      g.addColorStop(1, theme.bgBot);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Subtle soft accent halo behind subject (calm, never loud)
    const subjCenterX = isLeftSubj ? cw * 0.27 : cw * 0.73;
    if (cfg.showSoftGlow !== false) {
      const gx = subjCenterX + (cfg.motionPreset === 'counter-drift' ? (drift - 0.5) * cw * 0.03 : 0);
      const gy = ch * 0.52;
      const rad = ctx.createRadialGradient(gx, gy, ch * 0.04, gx, gy, ch * 0.56);
      rad.addColorStop(0, accent + '26');
      rad.addColorStop(1, accent + '00');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Subtle geometric backing circle behind subject (tactile editorial card feel)
    const circR = ch * 0.34 * lerp(0.86, 1.0, intro);
    const circY = ch * 0.56;
    ctx.save();
    ctx.beginPath();
    ctx.arc(subjCenterX, circY, circR, 0, Math.PI * 2);
    ctx.fillStyle = theme.cardRing;
    ctx.fill();
    ctx.restore();

    // Compute motion transforms by preset
    let sDx = 0, sDy = 0, sRot = 0, sScale = 1.0, sAlpha = 1.0;
    let tDx = 0, tDy = 0, tAlpha = 1.0;

    switch (cfg.motionPreset) {
      case 'slide-tilt': {
        const dir = isLeftSubj ? -1 : 1;
        sDx = lerp(dir * cw * 0.14, 0, intro) + lerp(-cw * 0.008, cw * 0.008, drift) * dir;
        sRot = lerp(dir * 0.08, 0, intro) + Math.sin(u * Math.PI) * 0.01 * dir;
        sAlpha = intro;
        tDx = lerp(-dir * cw * 0.05, 0, intro);
        tAlpha = easeOutQuint(clamp((t - 0.1) / 0.7));
        break;
      }
      case 'rack-focus-push': {
        sScale = lerp(0.96, 1.07, drift);
        sDy = lerp(ch * 0.018, 0, drift);
        tDx = lerp(0, (isLeftSubj ? cw * 0.01 : -cw * 0.01), drift);
        tAlpha = easeOutQuint(clamp(t / 0.65));
        break;
      }
      case 'counter-drift': {
        sDx = (drift - 0.5) * cw * 0.04;
        tDx = (0.5 - drift) * cw * 0.024;
        sScale = 1.02;
        sAlpha = easeOutQuint(clamp(t / 0.5));
        tAlpha = easeOutQuint(clamp(t / 0.55));
        break;
      }
      case 'split-reveal': {
        const pSplit = easeOutQuint(clamp(t / 0.9));
        sDy = lerp(ch * 0.04, 0, pSplit);
        tDx = lerp((isLeftSubj ? cw * 0.06 : -cw * 0.06), 0, pSplit);
        sAlpha = pSplit;
        tAlpha = pSplit;
        break;
      }
      case 'gentle-float': {
        sDy = Math.sin(u * Math.PI * 2) * ch * 0.016;
        sRot = Math.cos(u * Math.PI * 2) * 0.012;
        tDy = Math.sin(u * Math.PI * 2 + 0.8) * ch * 0.008;
        sAlpha = easeOutQuint(clamp(t / 0.45));
        tAlpha = easeOutQuint(clamp(t / 0.55));
        break;
      }
      case 'pop-lift':
      default: {
        sDy = lerp(ch * 0.16, 0, intro) - Math.sin(u * Math.PI) * ch * 0.012;
        sScale = lerp(0.90, 1.02, intro);
        sAlpha = easeOutQuint(clamp(t / 0.5));
        tDy = lerp(ch * 0.05, 0, easeOutQuint(clamp((t - 0.08) / 0.7)));
        tAlpha = easeOutQuint(clamp((t - 0.08) / 0.65));
        break;
      }
    }

    // 2. Foreground cutout subject
    const subjImg = getImg(cfg.subjectUrl || DEFAULTS.subjectUrl);
    if (subjImg) {
      const userScale = Math.max(0.5, Math.min(1.6, Number(cfg.subjectScale || 1.0)));
      const drawH = ch * 0.90 * userScale * sScale;
      const drawW = drawH * (subjImg.naturalWidth / Math.max(1, subjImg.naturalHeight));
      const baseX = subjCenterX + sDx;
      const baseY = ch * 1.02 + sDy;

      ctx.save();
      if (cfg.motionPreset === 'split-reveal') {
        const clipW = cw * 0.52 * easeOutQuint(clamp(t / 0.85));
        ctx.beginPath();
        ctx.rect(isLeftSubj ? 0 : cw - clipW, 0, clipW, ch);
        ctx.clip();
      }
      ctx.globalAlpha = sAlpha;
      ctx.translate(baseX, baseY);
      ctx.rotate(sRot);
      const shA = clamp(Number(cfg.shadowStrength ?? theme.shadowAlpha), 0, 0.75);
      if (shA > 0.01) {
        ctx.shadowColor = `rgba(10, 8, 16, ${shA.toFixed(2)})`;
        ctx.shadowBlur = Math.round(ch * 0.06);
        ctx.shadowOffsetX = isLeftSubj ? Math.round(cw * 0.008) : -Math.round(cw * 0.008);
        ctx.shadowOffsetY = Math.round(ch * 0.014);
      }
      ctx.drawImage(subjImg, -drawW * 0.5, -drawH, drawW, drawH);
      ctx.restore();
    }

    // 3. Clean Editorial Typography Block
    const padX = cw * 0.085;
    const textColX = isLeftSubj ? cw * 0.52 : padX;
    const maxTextW = cw * 0.41;

    ctx.save();
    ctx.globalAlpha = tAlpha;
    ctx.translate(tDx, tDy);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const kickerText = String(cfg.kicker || '').trim().toUpperCase();
    const headFontSize = Math.round(ch * 0.095);
    const subFontSize = Math.round(ch * 0.032);
    const headFont = `800 ${headFontSize}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`;
    const subFont = `500 ${subFontSize}px Inter, -apple-system, BlinkMacSystemFont, sans-serif`;

    ctx.font = headFont;
    const headLines = wrapText(ctx, cfg.headline || DEFAULTS.headline, maxTextW, 3);
    ctx.font = subFont;
    const subLines = wrapText(ctx, cfg.subtitle || DEFAULTS.subtitle, maxTextW * 0.96, 3);

    const kickerH = kickerText ? Math.round(ch * 0.055) : 0;
    const barH = cfg.showAccentBar !== false ? Math.round(ch * 0.042) : 0;
    const headH = headLines.length * Math.round(headFontSize * 1.06);
    const subH = subLines.length ? Math.round(ch * 0.03) + subLines.length * Math.round(subFontSize * 1.45) : 0;
    const totalH = kickerH + barH + headH + subH;
    let curY = (ch - totalH) * 0.5;

    if (kickerText) {
      ctx.font = `700 ${Math.round(ch * 0.024)}px Inter, sans-serif`;
      ctx.fillStyle = accent;
      ctx.fillText(kickerText, textColX, curY);
      curY += kickerH;
    }

    if (cfg.showAccentBar !== false) {
      ctx.fillStyle = accent;
      const bw = Math.round(cw * 0.048 * easeOutQuint(clamp((t - 0.12) / 0.55)));
      ctx.fillRect(textColX, curY, Math.max(0, bw), Math.max(3, Math.round(ch * 0.007)));
      curY += barH;
    }

    ctx.font = headFont;
    ctx.fillStyle = textCol;
    for (let i = 0; i < headLines.length; i++) {
      ctx.fillText(headLines[i], textColX, curY);
      curY += Math.round(headFontSize * 1.06);
    }

    if (subLines.length) {
      curY += Math.round(ch * 0.03);
      ctx.font = subFont;
      ctx.fillStyle = subCol;
      for (let i = 0; i < subLines.length; i++) {
        ctx.fillText(subLines[i], textColX, curY);
        curY += Math.round(subFontSize * 1.45);
      }
    }

    ctx.restore();
    ctx.restore();
  }

  function mountStage(stage, data, dur) {
    if (!stage) return;
    let wrap = stage.querySelector('#editorial-cutout-card-wrap');
    if (!wrap) {
      stage.innerHTML = `
        <div id="editorial-cutout-card-wrap" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#F7F4EE;">
          <canvas id="editorial-cutout-card-canvas" width="1280" height="720" style="width:100%;height:100%;object-fit:contain;display:block;"></canvas>
        </div>
      `;
      wrap = stage.querySelector('#editorial-cutout-card-wrap');
    }
    const cv = wrap.querySelector('#editorial-cutout-card-canvas');
    if (cv) drawToCanvas(cv.getContext('2d'), cv.width, cv.height, 1.2, data, dur || DEFAULTS.duration);
  }

  function stepStage(stage, t, data, dur) {
    if (!stage) return;
    let cv = stage.querySelector('#editorial-cutout-card-canvas');
    if (!cv) {
      mountStage(stage, data, dur);
      cv = stage.querySelector('#editorial-cutout-card-canvas');
    }
    if (!cv) return;
    drawToCanvas(cv.getContext('2d'), cv.width, cv.height, t, data, dur || DEFAULTS.duration);
  }

  function inspectorPanes(panes) {
    const getCfg = () => Object.assign({}, DEFAULTS, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : {}) || {});
    const setField = (k, v) => {
      if (typeof window.tplSetContextualData === 'function') {
        window.tplSetContextualData(TEMPLATE_ID, { [k]: v });
      }
      const st = document.getElementById('tpl-modal-preview-stage');
      if (st) stepStage(st, window.topCustomizerState?.currentTime ?? 1.2, getCfg(), window.topCustomizerState?.duration || DEFAULTS.duration);
    };

    const mkSec = (parent, title) => {
      const sec = document.createElement('div');
      sec.className = 'rg-inspector-section';
      sec.innerHTML = `<div class="rg-section-head"><span>${title}</span></div><div class="rg-section-body" style="display:flex;flex-direction:column;gap:8px;padding:10px;"></div>`;
      parent.appendChild(sec);
      return sec.querySelector('.rg-section-body');
    };
    const mkInput = (parent, label, key, value) => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:11px;color:#C6C0D2;';
      w.innerHTML = `<span>${label}</span><input type="text" value="${String(value ?? '').replace(/"/g, '&quot;')}" style="background:#19191d;border:1px solid #262332;border-radius:6px;padding:7px 9px;color:#EFEBF6;font-size:12px;outline:none;"/>`;
      w.querySelector('input').addEventListener('input', (e) => setField(key, e.target.value));
      parent.appendChild(w);
    };
    const mkUpload = (parent, label, key) => {
      const b = document.createElement('label');
      b.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;padding:7px 10px;border-radius:6px;background:#171620;border:1px solid #262332;color:#EFEBF6;font-size:11px;cursor:pointer;';
      b.innerHTML = `${label}<input type="file" accept="image/*" style="display:none;"/>`;
      b.querySelector('input').addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const r = new FileReader();
        r.onload = () => setField(key, String(r.result || ''));
        r.readAsDataURL(f);
      });
      parent.appendChild(b);
    };
    const mkSlider = (parent, label, key, min, max, step, value, unit = '') => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:11px;color:#C6C0D2;';
      w.innerHTML = `<div style="display:flex;justify-content:space-between;"><span>${label}</span><span style="color:#EFEBF6;font-family:monospace;">${value}${unit}</span></div><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" style="accent-color:#8A5CC7;"/>`;
      const inp = w.querySelector('input');
      const val = w.querySelector('span:last-child');
      inp.addEventListener('input', () => {
        val.textContent = `${inp.value}${unit}`;
        setField(key, Number(inp.value));
      });
      parent.appendChild(w);
    };
    const mkColor = (parent, label, key, value) => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#C6C0D2;';
      w.innerHTML = `<span>${label}</span><input type="color" value="${value || '#532F6D'}" style="width:32px;height:22px;padding:0;border:1px solid #262332;border-radius:4px;background:transparent;cursor:pointer;"/>`;
      w.querySelector('input').addEventListener('input', (e) => setField(key, e.target.value));
      parent.appendChild(w);
    };
    const mkToggle = (parent, label, key, checked) => {
      const w = document.createElement('label');
      w.style.cssText = 'display:flex;align-items:center;justify-content:space-between;font-size:11px;color:#C6C0D2;cursor:pointer;';
      w.innerHTML = `<span>${label}</span><input type="checkbox" ${checked ? 'checked' : ''} style="accent-color:#8A5CC7;"/>`;
      w.querySelector('input').addEventListener('change', (e) => setField(key, e.target.checked));
      parent.appendChild(w);
    };

    const cfg = getCfg();

    if (panes.content) {
      const c1 = mkSec(panes.content, 'Text');
      mkInput(c1, 'Kicker Label', 'kicker', cfg.kicker);
      mkInput(c1, 'Headline', 'headline', cfg.headline);
      mkInput(c1, 'Subtitle', 'subtitle', cfg.subtitle);

      const c2 = mkSec(panes.content, 'Subject & Background');
      mkUpload(c2, 'Replace Cutout Subject', 'subjectUrl');
      mkUpload(c2, 'Upload Background Photo (Optional)', 'bgImageUrl');
      const lay = document.createElement('label');
      lay.style.cssText = 'display:flex;flex-direction:column;gap:4px;font-size:11px;color:#C6C0D2;';
      lay.innerHTML = `<span>Subject Side</span><select style="background:#19191d;border:1px solid #262332;border-radius:6px;padding:7px 9px;color:#EFEBF6;font-size:12px;">
        <option value="right" ${cfg.layout === 'right' ? 'selected' : ''}>Right (Text Left)</option>
        <option value="left" ${cfg.layout === 'left' ? 'selected' : ''}>Left (Text Right)</option>
      </select>`;
      lay.querySelector('select').addEventListener('change', (e) => setField('layout', e.target.value));
      c2.appendChild(lay);
      mkSlider(c2, 'Subject Scale', 'subjectScale', 0.6, 1.4, 0.02, cfg.subjectScale, 'x');
    }

    if (panes.motion) {
      const m1 = mkSec(panes.motion, 'Cutout Motion Presets');
      Object.entries(MOTION_PRESETS).forEach(([id, preset]) => {
        const active = cfg.motionPreset === id;
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = preset.label;
        b.style.cssText = `text-align:left;padding:8px 10px;border-radius:7px;font-size:11.5px;font-weight:600;cursor:pointer;border:1px solid ${active ? '#6E5296' : '#262332'};background:${active ? '#2A1E3B' : '#171620'};color:${active ? '#EFEBF6' : '#C6C0D2'};`;
        b.addEventListener('click', () => {
          setField('motionPreset', id);
          panes.motion.innerHTML = '';
          inspectorPanes({ motion: panes.motion });
        });
        m1.appendChild(b);
      });
      const m2 = mkSec(panes.motion, 'Speed');
      mkSlider(m2, 'Playback Speed', 'speed', 0.5, 2.0, 0.05, cfg.speed, 'x');
    }

    if (panes.look) {
      const l1 = mkSec(panes.look, 'Theme Presets');
      Object.entries(THEME_PRESETS).forEach(([id, t]) => {
        const active = cfg.themePreset === id;
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = t.label;
        b.style.cssText = `text-align:left;padding:8px 10px;border-radius:7px;font-size:11.5px;font-weight:600;cursor:pointer;border:1px solid ${active ? '#6E5296' : '#262332'};background:${active ? '#2A1E3B' : '#171620'};color:${active ? '#EFEBF6' : '#C6C0D2'};`;
        b.addEventListener('click', () => {
          setField('themePreset', id);
          setField('accentColor', t.accent);
          setField('textColor', t.textColor);
          setField('subColor', t.subColor);
          panes.look.innerHTML = '';
          inspectorPanes({ look: panes.look });
        });
        l1.appendChild(b);
      });
      const l2 = mkSec(panes.look, 'Colors');
      mkColor(l2, 'Accent Color', 'accentColor', cfg.accentColor);
      mkColor(l2, 'Headline Color', 'textColor', cfg.textColor);
      mkColor(l2, 'Subtitle Color', 'subColor', cfg.subColor);
    }

    if (panes.effects) {
      const e1 = mkSec(panes.effects, 'Depth & Finish');
      mkSlider(e1, 'Subject Shadow', 'shadowStrength', 0, 0.65, 0.02, cfg.shadowStrength);
      mkSlider(e1, 'Background Dim', 'bgDim', 0, 0.8, 0.02, cfg.bgDim);
      mkToggle(e1, 'Show Accent Bar', 'showAccentBar', cfg.showAccentBar !== false);
      mkToggle(e1, 'Show Soft Halo', 'showSoftGlow', cfg.showSoftGlow !== false);
    }
  }

  window.EditorialCutoutCardEngine = {
    TEMPLATE_ID,
    DEFAULTS,
    THEME_PRESETS,
    MOTION_PRESETS,
    mountStage,
    stepStage,
    drawToCanvas,
    inspectorPanes,
  };
})();
