(function () {
  'use strict';
  const id = 'aura-match-cut';
  const durations = [80, 60, 70, 60, 70, 60, 70, 60, 70, 60, 70, 70];
  const baseLoopMs = durations.reduce((sum, d) => sum + d, 0);
  const HERO_INDEX = 5;

  const DEFAULT_PLATES = [
    ['The human ', 'Aura', ': an introduction'],
    ['A faint ', 'aura', ' surrounded the figure'],
    ['The concept of ', 'Aura', ' in art'],
    ['What gives a room its ', 'aura', '?'],
    ['On presence and ', 'Aura', ''],
    ['An unexpected ', 'AURA', ' filled the hall'],
    ['Reading the ', 'aura', ' of a place'],
    ['A quiet ', 'aura', ' lingered after dark'],
    ['The language of ', 'Aura', ' and light'],
    ['A subtle ', 'aura', ' around the subject'],
    ['The shifting ', 'Aura', ' of a photograph'],
    ['How an ', 'aura', ' changes with distance']
  ];

  const EXTRA_CONTEXT_LINES = [
    'Small changes in light can shift the entire mood of a scene.',
    'The first impression often lingers long after the details fade.',
    'Every frame carries a quiet rhythm beneath the surface.',
    'Contrast and spacing guide the viewer right to the key phrase.'
  ];

  const PAPER_PRESETS = {
    white: { label: 'Clean White', paper: '#ffffff', ink: '#111827', grain: 4 },
    cream: { label: 'Warm Cream', paper: '#faf6ec', ink: '#1e1b18', grain: 10 },
    newsprint: { label: 'Editorial Off-White', paper: '#f2efe8', ink: '#1f2937', grain: 14 },
    dark: { label: 'Dark Editorial', paper: '#11131b', ink: '#f1f5f9', grain: 10 },
    vintage: { label: 'Original Vintage Film', paper: '#d8d5c9', ink: '#181a16', grain: 22 }
  };

  const HIGHLIGHT_SWATCHES = ['#f6df55', '#34d399', '#38bdf8', '#fb7185', '#a78bfa', '#a69f44'];

  const FONT_MIX = [
    { weight: '700', family: 'Inter, Arial, sans-serif' },
    { weight: '400', family: 'Georgia, serif' },
    { weight: '600', family: 'Inter, Arial, sans-serif' },
    { weight: '700', family: 'Georgia, serif' },
    { weight: '400', family: 'Arial, sans-serif' },
    { weight: '600', family: '"JetBrains Mono", monospace' }
  ];

  const DEFAULTS = {
    auraMode: true,
    auraWord: 'AURA',
    surroundingLines: '',
    fontPreset: 'auto',
    fontSize: 44,
    speed: 1,
    intensity: 100,
    transitionMode: 'cut',
    pauseHold: 0.45,
    cameraPush: 10,
    paperPreset: 'white',
    paperColor: '#ffffff',
    inkColor: '#111827',
    highlightColor: '#f6df55',
    highlightOpacity: 92,
    highlightPad: 8,
    stackedSheets: true,
    sheetDepth: 55,
    textBlur: 1.6,
    vignette: 20,
    grain: 6
  };

  const images = new Map();
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function cfgFrom(data) {
    return Object.assign({}, DEFAULTS, data || {});
  }

  function load(kind, index) {
    const url = '/assets/aura-match-cut/' + kind + '-' + index + '.webp';
    if (!images.has(url)) {
      const image = new Image();
      image.src = url;
      images.set(url, image);
    }
    return images.get(url);
  }

  function parsePlates(cfg) {
    const word = String(cfg.auraWord ?? DEFAULTS.auraWord).trim() || 'AURA';
    const raw = String(cfg.surroundingLines || '').trim();
    if (!raw) {
      return DEFAULT_PLATES.map(([pre, defWord, post]) => [
        pre,
        cfg.auraWord ? word : defWord,
        post
      ]);
    }
    const customLines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    return DEFAULT_PLATES.map((_, idx) => {
      const line = customLines[idx % customLines.length];
      const lowerLine = line.toLowerCase();
      const lowerWord = word.toLowerCase();
      const pos = lowerLine.indexOf(lowerWord);
      if (pos >= 0) {
        return [
          line.slice(0, pos),
          line.slice(pos, pos + word.length),
          line.slice(pos + word.length)
        ];
      }
      return [line + ' ', word, ''];
    });
  }

  function fontSpec(cfg, index, size) {
    let entry;
    if (cfg.fontPreset === 'serif') entry = { weight: '600', family: 'Georgia, "Times New Roman", serif' };
    else if (cfg.fontPreset === 'sans') entry = { weight: '700', family: 'Inter, Arial, sans-serif' };
    else if (cfg.fontPreset === 'mono') entry = { weight: '600', family: '"JetBrains Mono", monospace' };
    else entry = FONT_MIX[index % FONT_MIX.length];
    return `${entry.weight} ${size.toFixed(1)}px ${entry.family}`;
  }

  function timingState(cfg, time) {
    const spd = clamp(Number(cfg.speed) || 1, 0.25, 3);
    const holdMs = clamp(Number(cfg.pauseHold) || 0, 0, 2.5) * 1000;
    const totalCycleMs = baseLoopMs + holdMs;
    const tMs = Math.max(0, Number(time) || 0) * 1000 * spd;
    const cyclePos = tMs % totalCycleMs;

    if (holdMs > 0 && cyclePos >= baseLoopMs) {
      return {
        index: HERO_INDEX,
        nextIndex: HERO_INDEX,
        plateProgress: 1,
        cycleProgress: 1,
        inHold: true
      };
    }

    let elapsed = cyclePos;
    let index = 0;
    while (index < durations.length - 1 && elapsed >= durations[index]) {
      elapsed -= durations[index++];
    }
    const plateProgress = clamp(elapsed / Math.max(1, durations[index]), 0, 1);
    const cycleProgress = clamp(cyclePos / Math.max(1, baseLoopMs), 0, 1);
    return {
      index,
      nextIndex: (index + 1) % durations.length,
      plateProgress,
      cycleProgress,
      inHold: false
    };
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#f6df55').replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(246, 223, 85, ${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
  }

  function drawPlateContent(ctx, width, height, cfg, plates, index, opts) {
    const [prefix, heroWord, suffix] = plates[index];
    const baseScale = Math.min(width / 960, height / 540);
    const intScale = clamp(Number(cfg.intensity) ?? 100, 0, 200) / 100;
    const fontSize = clamp(Number(cfg.fontSize) || 44, 24, 84) * baseScale;
    const blurPx = clamp(Number(cfg.textBlur) ?? 1.6, 0, 12) * baseScale * (0.5 + 0.5 * intScale) + (opts.extraBlur || 0);
    const pad = clamp(Number(cfg.highlightPad) ?? 8, 0, 24) * baseScale;
    const ink = cfg.inkColor || '#111827';
    const hiAlpha = clamp(Number(cfg.highlightOpacity) ?? 92, 10, 100) / 100;

    ctx.save();
    ctx.globalAlpha = opts.alpha ?? 1;

    ctx.font = fontSpec(cfg, index, fontSize);
    const measuredWord = ctx.measureText(heroWord).width;
    const fit = Math.min(1, (width * 0.62) / Math.max(1, measuredWord));
    const finalSize = fontSize * fit;
    ctx.font = fontSpec(cfg, index, finalSize);
    const wordW = ctx.measureText(heroWord).width;
    const centerY = height * 0.52;
    const wordLeft = (width - wordW) / 2;

    // Surrounding blurred lines & inline context
    ctx.filter = blurPx > 0.08 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
    ctx.fillStyle = ink;
    const lineGap = finalSize * 1.48;

    ctx.globalAlpha = (opts.alpha ?? 1) * 0.68;
    ctx.textAlign = 'center';
    ctx.fillText(EXTRA_CONTEXT_LINES[index % EXTRA_CONTEXT_LINES.length], width / 2, centerY - lineGap * 2);
    ctx.fillText(EXTRA_CONTEXT_LINES[(index + 1) % EXTRA_CONTEXT_LINES.length], width / 2, centerY - lineGap);
    ctx.fillText(EXTRA_CONTEXT_LINES[(index + 2) % EXTRA_CONTEXT_LINES.length], width / 2, centerY + lineGap);
    ctx.fillText(EXTRA_CONTEXT_LINES[(index + 3) % EXTRA_CONTEXT_LINES.length], width / 2, centerY + lineGap * 2);

    ctx.globalAlpha = (opts.alpha ?? 1) * 0.92;
    if (prefix) {
      ctx.textAlign = 'right';
      ctx.fillText(prefix, wordLeft - pad * 0.65, centerY);
    }
    if (suffix) {
      ctx.textAlign = 'left';
      ctx.fillText(suffix, wordLeft + wordW + pad * 0.65, centerY);
    }

    // Razor-sharp hero highlight & word
    ctx.filter = 'none';
    ctx.globalAlpha = opts.alpha ?? 1;
    ctx.fillStyle = hexToRgba(cfg.highlightColor || '#f6df55', hiAlpha);
    const boxH = finalSize * 1.14;
    const boxY = centerY - finalSize * 0.86;
    ctx.fillRect(wordLeft - pad, boxY, wordW + pad * 2, boxH);

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.fillText(heroWord, wordLeft, centerY);
    ctx.restore();
  }

  function draw(ctx, width, height, data, time) {
    const cfg = cfgFrom(data);
    const timing = timingState(cfg, time);
    const plates = parsePlates(cfg);
    const intScale = clamp(Number(cfg.intensity) ?? 100, 0, 200) / 100;

    if (cfg.paperPreset === 'vintage') {
      const word = String(cfg.auraWord ?? '').trim();
      const source = load(word ? 'paper' : 'frame', timing.index);
      ctx.save();
      ctx.fillStyle = '#252721';
      ctx.fillRect(0, 0, width, height);
      const scale = Math.max(width / 480, height / 600);
      ctx.translate((width - 480 * scale) / 2, (height - 600 * scale) / 2);
      ctx.scale(scale, scale);
      if (source.naturalWidth) ctx.drawImage(source, 0, 0);
      if (word && source.naturalWidth) {
        const [prefix, , suffix] = plates[timing.index];
        ctx.font = fontSpec(cfg, timing.index, 44);
        const wordWidth = ctx.measureText(word).width;
        const left = (480 - wordWidth) / 2;
        ctx.filter = `blur(${clamp(Number(cfg.textBlur) || 0.85, 0, 12).toFixed(2)}px)`;
        ctx.fillStyle = hexToRgba(cfg.highlightColor || '#a69f44', (cfg.highlightOpacity ?? 92) / 100);
        ctx.fillRect(left - 5, 316 - 36, wordWidth + 10, 42);
        ctx.fillStyle = cfg.inkColor || '#181a16';
        ctx.fillText(prefix + word + suffix, left - ctx.measureText(prefix).width, 316);
      }
      ctx.restore();
      return;
    }

    ctx.save();
    // Background desk when stacked sheets are visible
    if (cfg.stackedSheets) {
      ctx.fillStyle = '#12151e';
      ctx.fillRect(0, 0, width, height);

      const depth = clamp(Number(cfg.sheetDepth) ?? 55, 0, 100) / 100;
      const marginX = width * 0.055;
      const marginY = height * 0.06;
      const sheetW = width - marginX * 2;
      const sheetH = height - marginY * 2;

      const drawSheet = (angleDeg, dx, dy, tint) => {
        ctx.save();
        ctx.translate(width / 2 + dx, height / 2 + dy);
        ctx.rotate((angleDeg * Math.PI) / 180);
        ctx.shadowColor = `rgba(0, 0, 0, ${(0.32 * depth).toFixed(2)})`;
        ctx.shadowBlur = 24 * depth;
        ctx.shadowOffsetY = 8 * depth;
        ctx.fillStyle = tint;
        ctx.fillRect(-sheetW / 2, -sheetH / 2, sheetW, sheetH);
        ctx.restore();
      };

      drawSheet(-1.8 * depth, -10 * depth, 6 * depth, '#d6d9e0');
      drawSheet(1.5 * depth, 8 * depth, 4 * depth, '#e8eaef');
    }

    // Active crisp paper sheet
    const activeMarginX = cfg.stackedSheets ? width * 0.055 : 0;
    const activeMarginY = cfg.stackedSheets ? height * 0.06 : 0;
    const activeW = width - activeMarginX * 2;
    const activeH = height - activeMarginY * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(activeMarginX, activeMarginY, activeW, activeH);
    ctx.clip();

    ctx.fillStyle = cfg.paperColor || '#ffffff';
    ctx.fillRect(activeMarginX, activeMarginY, activeW, activeH);

    // Camera Push & Transition transform
    const pushAmt = (clamp(Number(cfg.cameraPush) || 0, -50, 50) / 100) * intScale;
    let zoom = 1 + pushAmt * timing.cycleProgress;
    let extraBlur = 0;

    if (cfg.transitionMode === 'zoom-punch') {
      zoom += (1 - timing.plateProgress) * 0.08 * intScale;
    } else if (cfg.transitionMode === 'blur-cut') {
      extraBlur = (1 - Math.min(1, timing.plateProgress * 2.4)) * 3.5 * intScale;
    }

    ctx.translate(width / 2, height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-width / 2, -height / 2);

    if (cfg.transitionMode === 'morph' && !timing.inHold && timing.plateProgress > 0.55) {
      const blend = (timing.plateProgress - 0.55) / 0.45;
      drawPlateContent(ctx, width, height, cfg, plates, timing.index, { alpha: 1 - blend, extraBlur });
      drawPlateContent(ctx, width, height, cfg, plates, timing.nextIndex, { alpha: blend, extraBlur });
    } else {
      drawPlateContent(ctx, width, height, cfg, plates, timing.index, { alpha: 1, extraBlur });
    }
    ctx.restore();

    // Subtle paper grain
    const grainAmt = clamp(Number(cfg.grain) ?? 6, 0, 100) / 100;
    if (grainAmt > 0.01) {
      let seed = 1741 + timing.index * 7919;
      const rand = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      ctx.save();
      ctx.globalAlpha = grainAmt * 0.14;
      ctx.fillStyle = cfg.inkColor || '#111827';
      const dots = Math.min(900, Math.round(grainAmt * 650));
      for (let i = 0; i < dots; i++) {
        ctx.fillRect(activeMarginX + rand() * activeW, activeMarginY + rand() * activeH, 1.4, 1.4);
      }
      ctx.restore();
    }

    // Vignette
    const vigAmt = (clamp(Number(cfg.vignette) ?? 20, 0, 100) / 100) * Math.min(1.4, 0.75 + 0.25 * intScale);
    if (vigAmt > 0.01) {
      const grad = ctx.createRadialGradient(
        width * 0.5, height * 0.5, Math.min(width, height) * 0.28,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${clamp(vigAmt * 0.62, 0, 0.85).toFixed(3)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  function step(stage, time, data) {
    const canvas = stage?.querySelector('[data-aura-canvas]');
    if (!canvas) return;
    const width = stage.clientWidth || 960;
    const height = stage.clientHeight || 540;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    canvas.dataset.time = String(time);
    draw(canvas.getContext('2d'), width, height, data, time);
  }

  function mount(stage, data) {
    stage.innerHTML = '<canvas data-aura-canvas style="display:block;width:100%;height:100%"></canvas>';
    const canvas = stage.firstElementChild;
    canvas.width = stage.clientWidth || 960;
    canvas.height = stage.clientHeight || 540;
    const cfg = cfgFrom(data);
    if (cfg.paperPreset === 'vintage') {
      const kind = cfg.auraWord?.trim() ? 'paper' : 'frame';
      const preload = durations.map((_, index) => load(kind, index));
      Promise.allSettled(preload.map(image => image.decode())).then(() => {
        if (canvas.isConnected) step(stage, Number(canvas.dataset.time) || 0, cfg);
      });
    }
    step(stage, 0, cfg);
  }

  function applyPatch(patch) {
    const current = window.tplGetContextualData?.(id) || {};
    const next = Object.assign({}, DEFAULTS, current, patch);
    window.tplSetContextualData?.(id, next);
    const stage = document.getElementById('tpl-modal-preview-stage');
    const canvas = stage?.querySelector('[data-aura-canvas]');
    if (canvas) {
      step(stage, Number(canvas.dataset.time) || 0, next);
    }
    return next;
  }

  function makeCard(title, subtitle, bodyHtml) {
    const card = document.createElement('div');
    card.className = 'rg-inspector-section';
    card.innerHTML = `
      <div class="rg-section-header">
        <span class="rg-section-title">${title}</span>
        ${subtitle ? `<span class="rg-section-subtitle">${subtitle}</span>` : ''}
      </div>
      ${bodyHtml}
    `;
    return card;
  }

  function sliderHtml(key, label, value, min, max, stepSize, unit) {
    return `
      <div class="rg-slider-row">
        <div class="rg-slider-header">
          <span>${label}</span>
          <span class="rg-slider-val" data-aura-out="${key}">${value}${unit}</span>
        </div>
        <input type="range" class="rg-range" data-aura-key="${key}" data-aura-unit="${unit}" min="${min}" max="${max}" step="${stepSize}" value="${value}">
      </div>
    `;
  }

  function wireAuraControls(root) {
    root.querySelectorAll('[data-aura-key]').forEach(el => {
      const key = el.dataset.auraKey;
      const unit = el.dataset.auraUnit || '';
      const eventName = (el.type === 'text' || el.tagName === 'TEXTAREA' || el.type === 'range' || el.type === 'color') ? 'input' : 'change';
      el.addEventListener(eventName, () => {
        let val;
        if (el.type === 'checkbox') val = el.checked;
        else if (el.type === 'range' || el.type === 'number') val = Number(el.value);
        else val = el.value;
        const out = root.querySelector(`[data-aura-out="${key}"]`);
        if (out) out.textContent = val + unit;
        applyPatch({ [key]: val });
      });
    });

    root.querySelectorAll('[data-aura-paper-preset]').forEach(sel => {
      sel.addEventListener('change', () => {
        const preset = PAPER_PRESETS[sel.value] || PAPER_PRESETS.white;
        const next = applyPatch({
          paperPreset: sel.value,
          paperColor: preset.paper,
          inkColor: preset.ink,
          grain: preset.grain
        });
        const paperInp = root.querySelector('[data-aura-key="paperColor"]');
        const inkInp = root.querySelector('[data-aura-key="inkColor"]');
        const grainInp = root.querySelector('[data-aura-key="grain"]');
        const grainOut = root.querySelector('[data-aura-out="grain"]');
        if (paperInp) paperInp.value = next.paperColor;
        if (inkInp) inkInp.value = next.inkColor;
        if (grainInp) grainInp.value = next.grain;
        if (grainOut) grainOut.textContent = next.grain + '%';
      });
    });

    root.querySelectorAll('[data-aura-swatch]').forEach(btn => {
      btn.addEventListener('click', () => {
        const hex = btn.dataset.auraSwatch;
        root.querySelectorAll('[data-aura-swatch]').forEach(b => b.classList.toggle('is-active', b === btn));
        const picker = root.querySelector('[data-aura-key="highlightColor"]');
        if (picker) picker.value = hex;
        applyPatch({ highlightColor: hex });
      });
    });
  }

  function inspectorPanes(panes, data) {
    const cfg = cfgFrom(data);

    const contentCard = makeCard(
      'Highlight & Copy',
      'Edit the hero word and surrounding lines.',
      `
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Highlight Word</span>
          <input type="text" class="rg-input" data-aura-key="auraWord" maxlength="80" value="${String(cfg.auraWord || '').replace(/"/g, '&quot;')}" placeholder="AURA">
        </label>
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Surrounding Text Lines (one per cut)</span>
          <textarea class="rg-input" data-aura-key="surroundingLines" rows="4" placeholder="Leave blank for built-in editorial lines, or enter one sentence per line...">${String(cfg.surroundingLines || '').replace(/</g, '&lt;')}</textarea>
        </label>
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Font Mix</span>
          <select class="rg-select" data-aura-key="fontPreset">
            <option value="auto" ${cfg.fontPreset === 'auto' ? 'selected' : ''}>Auto Match-Cut Mix</option>
            <option value="serif" ${cfg.fontPreset === 'serif' ? 'selected' : ''}>Editorial Serif</option>
            <option value="sans" ${cfg.fontPreset === 'sans' ? 'selected' : ''}>Bold Sans</option>
            <option value="mono" ${cfg.fontPreset === 'mono' ? 'selected' : ''}>Typewriter Mono</option>
          </select>
        </label>
        ${sliderHtml('fontSize', 'Text Size', cfg.fontSize, 24, 84, 1, 'px')}
      `
    );
    panes.content.appendChild(contentCard);
    wireAuraControls(contentCard);

    const motionCard = makeCard(
      'Match-Cut Timing & Morph',
      'Control cut pacing, pauses, morphing, and up to 200% intensity.',
      `
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Cut Transition</span>
          <select class="rg-select" data-aura-key="transitionMode">
            <option value="cut" ${cfg.transitionMode === 'cut' ? 'selected' : ''}>Hard Match Cut</option>
            <option value="morph" ${cfg.transitionMode === 'morph' ? 'selected' : ''}>Morph / Crossfade</option>
            <option value="blur-cut" ${cfg.transitionMode === 'blur-cut' ? 'selected' : ''}>Optical Blur Cut</option>
            <option value="zoom-punch" ${cfg.transitionMode === 'zoom-punch' ? 'selected' : ''}>Zoom Punch Cut</option>
          </select>
        </label>
        ${sliderHtml('speed', 'Speed', cfg.speed, 0.25, 3, 0.05, 'x')}
        ${sliderHtml('intensity', 'Intensity', cfg.intensity, 0, 200, 5, '%')}
        ${sliderHtml('pauseHold', 'Pause / End Hold', cfg.pauseHold, 0, 2.5, 0.05, 's')}
        ${sliderHtml('cameraPush', 'Camera Push', cfg.cameraPush, -50, 50, 1, '%')}
      `
    );
    panes.motion.appendChild(motionCard);
    wireAuraControls(motionCard);

    const lookCard = makeCard(
      'Paper, Highlight & Stacked Sheets',
      'Choose clean white or archival paper, highlight color, and sheet depth.',
      `
        <label class="rg-field-row" style="display:grid;gap:4px;margin-bottom:10px;">
          <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Paper Surface</span>
          <select class="rg-select" data-aura-paper-preset>
            ${Object.entries(PAPER_PRESETS).map(([k, v]) => `<option value="${k}" ${cfg.paperPreset === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Paper Color</span>
            <input type="color" data-aura-key="paperColor" value="${cfg.paperColor}" style="width:100%;height:30px;border-radius:6px;border:1px solid rgba(255,255,255,0.12);background:transparent;cursor:pointer;">
          </label>
          <label style="display:grid;gap:4px;">
            <span style="font-size:11px;color:#cbd5e1;font-weight:600;">Ink Color</span>
            <input type="color" data-aura-key="inkColor" value="${cfg.inkColor}" style="width:100%;height:30px;border-radius:6px;border:1px solid rgba(255,255,255,0.12);background:transparent;cursor:pointer;">
          </label>
        </div>
        <div style="display:grid;gap:6px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-size:11.5px;color:#cbd5e1;font-weight:600;">Highlight Color</span>
            <input type="color" data-aura-key="highlightColor" value="${cfg.highlightColor}" style="width:32px;height:22px;border-radius:4px;border:1px solid rgba(255,255,255,0.16);background:transparent;cursor:pointer;">
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${HIGHLIGHT_SWATCHES.map(hex => `<button type="button" class="rg-ctx-swatch-btn ${String(cfg.highlightColor).toLowerCase() === hex ? 'is-active' : ''}" data-aura-swatch="${hex}" style="width:22px;height:22px;border-radius:50%;background:${hex};border:2px solid rgba(255,255,255,0.22);cursor:pointer;" title="${hex}"></button>`).join('')}
          </div>
        </div>
        ${sliderHtml('highlightOpacity', 'Highlight Opacity', cfg.highlightOpacity, 15, 100, 1, '%')}
        ${sliderHtml('highlightPad', 'Highlight Padding', cfg.highlightPad, 0, 24, 1, 'px')}
        <label style="display:flex;align-items:center;justify-content:space-between;margin:8px 0 6px;font-size:12px;color:#e2e8f0;cursor:pointer;">
          <span>Surrounding Stacked Sheets</span>
          <input type="checkbox" data-aura-key="stackedSheets" ${cfg.stackedSheets ? 'checked' : ''}>
        </label>
        ${sliderHtml('sheetDepth', 'Sheet Shadow & Tilt', cfg.sheetDepth, 0, 100, 1, '%')}
      `
    );
    panes.look.appendChild(lookCard);
    wireAuraControls(lookCard);

    const fxCard = makeCard(
      'Inline Blur, Vignette & Grain',
      'Blur surrounding copy while keeping the hero word sharp.',
      `
        ${sliderHtml('textBlur', 'Surrounding Text Blur', cfg.textBlur, 0, 12, 0.2, 'px')}
        ${sliderHtml('vignette', 'Edge Vignette', cfg.vignette, 0, 100, 1, '%')}
        ${sliderHtml('grain', 'Paper Grain', cfg.grain, 0, 100, 1, '%')}
      `
    );
    panes.effects.appendChild(fxCard);
    wireAuraControls(fxCard);
  }

  function inspector(container, data) {
    // Legacy container fallback (Universal shell uses inspectorPanes directly)
    if (!container) return;
    const cfg = cfgFrom(data);
    container.innerHTML = `<div style="display:grid;gap:10px;width:100%">
      <label>Highlight word <input data-aura-key="auraWord" type="text" maxlength="80" value="${String(cfg.auraWord || '').replace(/"/g, '&quot;')}"></label>
    </div>`;
    wireAuraControls(container);
  }

  window.AuraMatchCut = { draw, mount, step, inspector, inspectorPanes, DEFAULTS };
})();
