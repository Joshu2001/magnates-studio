/**
 * Stop-Motion Paper & Tape Collage Engine
 * Template ID: 'stop-motion-collage'
 *
 * 12fps stepped stop-motion mixed-media collage with torn deckle-edge photo card,
 * translucent masking tape strips, layered newspaper & grid clippings,
 * animated hand-drawn ink circle & marker underline, and cycling paper grain.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'stop-motion-collage';

  const THEMES = {
    'charcoal-zine': {
      label: 'Charcoal Zine',
      bgTop: '#242528',
      bgBottom: '#151618',
      paperStrip: '#f3efe6',
      paperText: '#141518',
      gridPaper: '#ebe5d6',
      gridLine: 'rgba(65, 72, 68, 0.22)',
      newsPaper: '#e3dccb',
      tapeColor: 'rgba(234, 219, 178, 0.72)',
      defaultMarker: '#facc15',
      defaultCircle: '#ef4444'
    },
    'archival-kraft': {
      label: 'Archival Kraft',
      bgTop: '#2e241b',
      bgBottom: '#18120d',
      paperStrip: '#f5ebd6',
      paperText: '#1c1510',
      gridPaper: '#efe2c8',
      gridLine: 'rgba(92, 68, 44, 0.24)',
      newsPaper: '#e4d3b3',
      tapeColor: 'rgba(229, 206, 158, 0.76)',
      defaultMarker: '#f59e0b',
      defaultCircle: '#dc2626'
    },
    'newsprint-noir': {
      label: 'Newsprint Noir',
      bgTop: '#161b24',
      bgBottom: '#0a0d12',
      paperStrip: '#f1f5f9',
      paperText: '#0f172a',
      gridPaper: '#e2e8f0',
      gridLine: 'rgba(51, 65, 85, 0.22)',
      newsPaper: '#cbd5e1',
      tapeColor: 'rgba(203, 213, 225, 0.65)',
      defaultMarker: '#22d3ee',
      defaultCircle: '#f43f5e'
    }
  };

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, Number(v) || 0));
  }

  function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const t = clamp01(x);
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function easeOutCubic(x) {
    const t = clamp01(x);
    return 1 - Math.pow(1 - t, 3);
  }

  // Deterministic stepped hash for organic 12fps paper jitter
  function stepNoise(frameIdx, seed) {
    const n = Math.sin(frameIdx * 12.9898 + seed * 78.233) * 43758.5453;
    return (n - Math.floor(n)) * 2 - 1;
  }

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
  }

  function buildFallbackPortrait() {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520" width="420" height="520">
        <defs>
          <linearGradient id="pbg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#374151"/>
            <stop offset="100%" stop-color="#111827"/>
          </linearGradient>
        </defs>
        <rect width="420" height="520" fill="url(#pbg)"/>
        <path d="M55 520 C70 390 135 350 210 350 C285 350 350 390 365 520 Z" fill="#1f2937"/>
        <path d="M165 352 L210 425 L255 352 Z" fill="#e5e7eb"/>
        <path d="M198 370 L222 370 L216 445 L204 445 Z" fill="#111827"/>
        <rect x="178" y="290" width="64" height="72" rx="24" fill="#9ca3af"/>
        <ellipse cx="210" cy="215" rx="74" ry="92" fill="#d1d5db"/>
        <path d="M134 195 C132 110 288 108 286 195 C265 150 155 150 134 195 Z" fill="#1f2937"/>
        <g fill="#1f2937" opacity="0.85">
          <ellipse cx="180" cy="212" rx="9" ry="5"/>
          <ellipse cx="240" cy="212" rx="9" ry="5"/>
          <path d="M162 195 Q180 188 196 196" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>
          <path d="M224 196 Q240 188 258 195" fill="none" stroke="#1f2937" stroke-width="5" stroke-linecap="round"/>
          <path d="M190 264 Q210 269 230 262" fill="none" stroke="#374151" stroke-width="4" stroke-linecap="round"/>
        </g>
      </svg>
    `);
  }

  function getDefaultConfig() {
    return {
      type: TEMPLATE_ID,
      aspectMode: '16:9',
      theme: 'charcoal-zine',
      fpsMode: 12,
      jitterAmount: 1.0,
      grainIntensity: 0.55,
      subjectImage: '/ceo_portrait_cutout.jpg',
      subjectGrayscale: true,
      headlineText: 'THE REAL STORY',
      subLabelText: 'No. 084',
      markerColor: '#facc15',
      circleColor: '#ef4444',
      showTape: true,
      showClippings: true,
      showInkCircle: true,
      showUnderline: true,
      duration: 6.0
    };
  }

  function normalizeConfig(raw) {
    const def = getDefaultConfig();
    const cfg = Object.assign({}, def, raw || {});
    if (!THEMES[cfg.theme]) cfg.theme = def.theme;
    cfg.fpsMode = [8, 12, 24].includes(Number(cfg.fpsMode)) ? Number(cfg.fpsMode) : 12;
    cfg.jitterAmount = Math.max(0, Math.min(2, Number(cfg.jitterAmount ?? def.jitterAmount)));
    cfg.grainIntensity = Math.max(0, Math.min(1, Number(cfg.grainIntensity ?? def.grainIntensity)));
    cfg.duration = Math.max(2, Math.min(30, Number(cfg.duration ?? def.duration)));
    return cfg;
  }

  function commitData(patch, opts) {
    const current = (typeof window.tplGetContextualData === 'function')
      ? window.tplGetContextualData(TEMPLATE_ID)
      : getDefaultConfig();
    const next = normalizeConfig(Object.assign({}, current, patch || {}));
    if (typeof window.tplUpdateContextualData === 'function') {
      window.tplUpdateContextualData(TEMPLATE_ID, next, opts);
    }
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      if (!stage.querySelector('#smc-stage-root')) {
        tplMountStopMotionCollageStage(stage, next);
      }
      stepStopMotionCollageAnimation(stage, TEMPLATE_ID, window.__smcLastT || 1.9, next);
    }
    if (opts && opts.rebuildInspector) {
      const container = document.getElementById('tpl-modal-dynamic-controls');
      if (container) tplBuildStopMotionCollageInspector(container, next);
    }
    return next;
  }

  function getLiveData() {
    const raw = (typeof window.tplGetContextualData === 'function')
      ? window.tplGetContextualData(TEMPLATE_ID)
      : getDefaultConfig();
    return normalizeConfig(raw);
  }

  function openToolbarForElement(role, el) {
    if (!window.RegaarderContextualToolbar || typeof window.RegaarderContextualToolbar.show !== 'function') return;
    const cfg = getLiveData();
    const actionsMap = {
      subject: [
        { label: cfg.subjectGrayscale ? 'Colorize Photo' : 'B&W Archive', onClick: () => commitData({ subjectGrayscale: !getLiveData().subjectGrayscale }, { rebuildInspector: true }) },
        { label: cfg.showTape ? 'Hide Tape' : 'Show Tape', onClick: () => commitData({ showTape: !getLiveData().showTape }, { rebuildInspector: true }) }
      ],
      headline: [
        { label: cfg.showUnderline ? 'Hide Marker' : 'Show Marker', onClick: () => commitData({ showUnderline: !getLiveData().showUnderline }, { rebuildInspector: true }) }
      ],
      clippings: [
        { label: cfg.showInkCircle ? 'Hide Ink Circle' : 'Show Ink Circle', onClick: () => commitData({ showInkCircle: !getLiveData().showInkCircle }, { rebuildInspector: true }) },
        { label: cfg.showClippings ? 'Hide Clippings' : 'Show Clippings', onClick: () => commitData({ showClippings: !getLiveData().showClippings }, { rebuildInspector: true }) }
      ]
    };
    try {
      window.RegaarderContextualToolbar.show({
        targetEl: el,
        identity: { label: role === 'subject' ? 'Cutout Photo' : role === 'headline' ? 'Torn Headline' : 'Evidence Clippings', icon: 'layers' },
        tools: actionsMap[role] || []
      });
    } catch (_) { /* noop */ }
  }

  function tplMountStopMotionCollageStage(stage, rawData) {
    if (!stage) return;
    const cfg = normalizeConfig(rawData);
    const theme = THEMES[cfg.theme] || THEMES['charcoal-zine'];
    const isVertical = cfg.aspectMode === '9:16';

    stage.innerHTML = `
      <div id="smc-stage-root" style="
        position:relative; width:100%; height:100%; overflow:hidden;
        background:radial-gradient(circle at 58% 42%, ${theme.bgTop} 0%, ${theme.bgBottom} 100%);
        font-family:'Space Grotesk', 'Inter', system-ui, sans-serif;
        user-select:none;
      ">
        <!-- SVG Filters & Deckle ClipPaths -->
        <svg width="0" height="0" style="position:absolute; pointer-events:none;">
          <defs>
            <filter id="smc-paper-noise" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence id="smc-noise-turb" type="fractalNoise" baseFrequency="0.8" numOctaves="3" seed="2" result="noise"/>
              <feColorMatrix type="saturate" values="0" in="noise" result="mono"/>
              <feComponentTransfer in="mono" result="grain">
                <feFuncA type="linear" slope="0.16"/>
              </feComponentTransfer>
            </filter>
            <clipPath id="smc-deckle-photo" clipPathUnits="objectBoundingBox">
              <path d="M0.02,0.02 L0.15,0.01 L0.28,0.025 L0.45,0.012 L0.62,0.022 L0.78,0.01 L0.93,0.024 L0.985,0.015 L0.99,0.18 L0.978,0.36 L0.992,0.54 L0.98,0.72 L0.99,0.89 L0.982,0.985 L0.82,0.99 L0.66,0.978 L0.49,0.992 L0.32,0.98 L0.16,0.99 L0.015,0.98 L0.01,0.82 L0.022,0.65 L0.008,0.46 L0.02,0.28 L0.012,0.12 Z"/>
            </clipPath>
            <clipPath id="smc-deckle-strip" clipPathUnits="objectBoundingBox">
              <path d="M0.01,0.08 L0.12,0.03 L0.26,0.09 L0.41,0.02 L0.56,0.08 L0.72,0.02 L0.87,0.07 L0.98,0.03 L0.99,0.45 L0.975,0.88 L0.88,0.96 L0.73,0.90 L0.58,0.97 L0.42,0.91 L0.27,0.97 L0.13,0.90 L0.015,0.95 L0.005,0.52 Z"/>
            </clipPath>
          </defs>
        </svg>

        <!-- Canvas Frame (16:9 or 9:16 centered) -->
        <div id="smc-canvas-frame" style="
          position:absolute; inset:0; margin:auto;
          width:${isVertical ? '56.25%' : '100%'}; height:100%;
          overflow:hidden;
        ">
          <!-- Subtle Vignette -->
          <div style="position:absolute; inset:0; background:radial-gradient(ellipse at center, transparent 48%, rgba(0,0,0,0.68) 100%); pointer-events:none; z-index:20;"></div>

          <!-- 12fps Cycling Paper Grain Overlay -->
          <div id="smc-grain-layer" style="
            position:absolute; inset:-12%; pointer-events:none; z-index:21;
            opacity:${cfg.grainIntensity}; mix-blend-mode:overlay;
            background-image:repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,0.09) 0, rgba(0,0,0,0.09) 2px, transparent 4px);
            background-size:140px 140px;
          "></div>

          <!-- Archival Stamp Label -->
          <div id="smc-sub-label" style="
            position:absolute; left:${isVertical ? '8%' : '14%'}; bottom:${isVertical ? '5%' : '10%'};
            font-family:'JetBrains Mono', monospace; font-size:12px; font-weight:700;
            color:rgba(255,255,255,0.42); letter-spacing:1.2px; z-index:4;
          ">${escapeHtml(cfg.subLabelText)}</div>

          <!-- Background Clippings Group -->
          <div id="smc-clippings-group" data-smc-role="clippings" style="position:absolute; inset:0; cursor:pointer; display:${cfg.showClippings ? 'block' : 'none'};">
            <!-- Left Newspaper Strip -->
            <div id="smc-news-left" style="
              position:absolute; left:${isVertical ? '6%' : '13.5%'}; top:${isVertical ? '18%' : '31%'};
              width:${isVertical ? '24%' : '14%'}; height:${isVertical ? '32%' : '52%'};
              background:${theme.newsPaper}; color:#1e293b; padding:10px 8px; box-sizing:border-box;
              box-shadow:0 12px 28px rgba(0,0,0,0.55); transform:rotate(-3.5deg);
              clip-path:url(#smc-deckle-photo); z-index:2;
              font-family:Georgia, serif; font-size:7px; line-height:1.35; overflow:hidden;
            ">
              <div style="font-weight:900; font-size:8px; border-bottom:1px solid #334155; padding-bottom:3px; margin-bottom:5px;">CHRONICLE ARCHIVE</div>
              <div>Confidential filings reviewed by auditors reveal unexplained transfers across offshore accounts during Q4 fiscal close.</div>
              <div style="margin-top:6px; opacity:0.8;">Witness statements confirm boardroom directives were issued prior to public disclosure.</div>
            </div>

            <!-- Right Graph Grid Sheet -->
            <div id="smc-grid-sheet" style="
              position:absolute; right:${isVertical ? '6%' : '19%'}; top:${isVertical ? '10%' : '18%'};
              width:${isVertical ? '48%' : '29%'}; height:${isVertical ? '42%' : '66%'};
              background-color:${theme.gridPaper};
              background-image:
                linear-gradient(${theme.gridLine} 1px, transparent 1px),
                linear-gradient(90deg, ${theme.gridLine} 1px, transparent 1px);
              background-size:14px 14px;
              box-shadow:0 16px 36px rgba(0,0,0,0.58);
              transform:rotate(6.5deg); z-index:3;
            "></div>

            <!-- Financial Chart Clipping + Red Ink Circle -->
            <div id="smc-chart-card" style="
              position:absolute; right:${isVertical ? '12%' : '29%'}; top:${isVertical ? '20%' : '28%'};
              width:${isVertical ? '42%' : '22%'}; height:${isVertical ? '22%' : '32%'};
              background:${theme.newsPaper}; padding:8px; box-sizing:border-box;
              box-shadow:0 10px 24px rgba(0,0,0,0.48); transform:rotate(-4deg);
              clip-path:url(#smc-deckle-photo); z-index:5;
            ">
              <svg viewBox="0 0 220 140" width="100%" height="100%" style="overflow:visible;">
                <polyline points="10,115 38,104 62,110 88,78 112,86 142,42 162,56 196,26"
                  fill="none" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
                <line x1="10" y1="122" x2="205" y2="122" stroke="#64748b" stroke-width="1"/>
                <ellipse id="smc-ink-circle" cx="152" cy="46" rx="44" ry="28"
                  fill="none" stroke="${cfg.circleColor}" stroke-width="4.5" stroke-linecap="round"
                  transform="rotate(-12 152 46)"
                  style="display:${cfg.showInkCircle ? 'block' : 'none'}; stroke-dasharray:240; stroke-dashoffset:240;"/>
              </svg>
            </div>
          </div>

          <!-- Center Subject Cutout Card -->
          <div id="smc-subject-card" data-smc-role="subject" style="
            position:absolute; left:${isVertical ? '14%' : '18%'}; top:${isVertical ? '8%' : '11%'};
            width:${isVertical ? '66%' : '34%'}; height:${isVertical ? '52%' : '78%'};
            background:${theme.paperStrip}; padding:10px; box-sizing:border-box;
            box-shadow:0 22px 48px rgba(0,0,0,0.72);
            transform:rotate(-2.2deg); clip-path:url(#smc-deckle-photo);
            cursor:pointer; z-index:7;
          ">
            <div style="width:100%; height:100%; overflow:hidden; background:#0f172a; position:relative;">
              <img id="smc-subject-img" src="${escapeHtml(cfg.subjectImage)}" alt="Subject"
                style="width:100%; height:100%; object-fit:cover; display:block;
                filter:${cfg.subjectGrayscale ? 'grayscale(100%) contrast(1.18)' : 'none'};"/>
            </div>
          </div>

          <!-- Translucent Masking Tape Strips -->
          <div id="smc-tape-top" style="
            position:absolute; left:${isVertical ? '10%' : '16%'}; top:${isVertical ? '9%' : '12%'};
            width:78px; height:24px; background:${theme.tapeColor};
            box-shadow:0 3px 10px rgba(0,0,0,0.35); transform:rotate(-34deg);
            backdrop-filter:blur(1px); z-index:9; pointer-events:none;
            display:${cfg.showTape ? 'block' : 'none'};
          "></div>
          <div id="smc-tape-bottom" style="
            position:absolute; left:${isVertical ? '54%' : '43%'}; bottom:${isVertical ? '34%' : '11%'};
            width:82px; height:24px; background:${theme.tapeColor};
            box-shadow:0 3px 10px rgba(0,0,0,0.35); transform:rotate(-38deg);
            backdrop-filter:blur(1px); z-index:9; pointer-events:none;
            display:${cfg.showTape ? 'block' : 'none'};
          "></div>

          <!-- Torn Paper Headline Strip -->
          <div id="smc-headline-strip" data-smc-role="headline" style="
            position:absolute; right:${isVertical ? '8%' : '10%'}; bottom:${isVertical ? '14%' : '25%'};
            width:${isVertical ? '84%' : '44%'}; padding:14px 24px 16px; box-sizing:border-box;
            background:${theme.paperStrip}; color:${theme.paperText};
            box-shadow:0 16px 36px rgba(0,0,0,0.65);
            clip-path:url(#smc-deckle-strip); transform:rotate(1.2deg);
            cursor:pointer; z-index:11; text-align:center;
          ">
            <div id="smc-headline-text" style="
              font-weight:900; font-size:${isVertical ? '24px' : '30px'};
              letter-spacing:0.5px; line-height:1.05; text-transform:uppercase;
            ">${escapeHtml(cfg.headlineText)}</div>
            <svg viewBox="0 0 320 14" width="88%" height="12" style="display:${cfg.showUnderline ? 'block' : 'none'}; margin:4px auto 0; overflow:visible;">
              <path id="smc-marker-line" d="M6,7 Q110,3 210,8 T314,6"
                fill="none" stroke="${cfg.markerColor}" stroke-width="6.5" stroke-linecap="round"
                style="opacity:0.92; stroke-dasharray:320; stroke-dashoffset:320;"/>
            </svg>
          </div>
        </div>
      </div>
    `;

    const imgEl = stage.querySelector('#smc-subject-img');
    if (imgEl) {
      imgEl.onerror = () => { imgEl.src = buildFallbackPortrait(); };
    }

    stage.querySelectorAll('[data-smc-role]').forEach((el) => {
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        openToolbarForElement(el.getAttribute('data-smc-role'), el);
      });
    });
  }

  function stepStopMotionCollageAnimation(stage, tplId, localT, rawData) {
    if (!stage) return;
    const root = stage.querySelector('#smc-stage-root');
    if (!root) return;

    const cfg = normalizeConfig(rawData);
    const t = Math.max(0, Number(localT) || 0);
    window.__smcLastT = t;

    const fps = cfg.fpsMode;
    const frameIdx = Math.floor(t * fps);
    const steppedT = frameIdx / fps;
    const jitter = cfg.jitterAmount;

    // 1. Cycling 12fps paper grain shift
    const grainEl = root.querySelector('#smc-grain-layer');
    if (grainEl) {
      const gx = stepNoise(frameIdx, 1) * 28;
      const gy = stepNoise(frameIdx, 2) * 28;
      grainEl.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
    }

    // 2. Background clippings slap-in
    const newsEl = root.querySelector('#smc-news-left');
    if (newsEl) {
      const p = easeOutBack((steppedT - 0.15) / 0.42);
      const jx = stepNoise(frameIdx, 3) * 1.4 * jitter;
      const jr = stepNoise(frameIdx, 4) * 0.6 * jitter;
      newsEl.style.opacity = String(clamp01((steppedT - 0.12) / 0.25));
      newsEl.style.transform = `translate3d(${jx.toFixed(1)}px, ${((1 - p) * 24).toFixed(1)}px, 0) rotate(${(-3.5 + jr).toFixed(2)}deg) scale(${(0.9 + 0.1 * p).toFixed(3)})`;
    }

    const gridEl = root.querySelector('#smc-grid-sheet');
    if (gridEl) {
      const p = easeOutBack((steppedT - 0.28) / 0.44);
      const jy = stepNoise(frameIdx, 5) * 1.3 * jitter;
      const jr = stepNoise(frameIdx, 6) * 0.5 * jitter;
      gridEl.style.opacity = String(clamp01((steppedT - 0.25) / 0.25));
      gridEl.style.transform = `translate3d(0, ${((1 - p) * -28 + jy).toFixed(1)}px, 0) rotate(${(6.5 + jr).toFixed(2)}deg) scale(${(0.92 + 0.08 * p).toFixed(3)})`;
    }

    // 3. Subject photo card slam + 12fps jitter
    const subjEl = root.querySelector('#smc-subject-card');
    if (subjEl) {
      const p = easeOutBack((steppedT - 0.42) / 0.46);
      const jx = stepNoise(frameIdx, 7) * 1.6 * jitter;
      const jy = stepNoise(frameIdx, 8) * 1.6 * jitter;
      const jr = stepNoise(frameIdx, 9) * 0.65 * jitter;
      subjEl.style.opacity = String(clamp01((steppedT - 0.38) / 0.22));
      subjEl.style.transform = `translate3d(${jx.toFixed(1)}px, ${((1 - p) * 32 + jy).toFixed(1)}px, 0) rotate(${(-2.2 + jr).toFixed(2)}deg) scale(${(0.88 + 0.12 * p).toFixed(3)})`;
    }

    // 4. Masking tape strips slap
    const tapeTop = root.querySelector('#smc-tape-top');
    const tapeBot = root.querySelector('#smc-tape-bottom');
    [
      { el: tapeTop, delay: 0.72, baseRot: -34, seed: 10 },
      { el: tapeBot, delay: 0.86, baseRot: -38, seed: 11 }
    ].forEach((item) => {
      if (!item.el) return;
      const p = easeOutCubic((steppedT - item.delay) / 0.26);
      const jr = stepNoise(frameIdx, item.seed) * 0.7 * jitter;
      item.el.style.opacity = String(clamp01((steppedT - item.delay) / 0.16));
      item.el.style.transform = `rotate(${(item.baseRot + jr).toFixed(2)}deg) scale(${(1.22 - 0.22 * p).toFixed(3)})`;
    });

    // 5. Financial chart clipping + hand-drawn red ink circle
    const chartEl = root.querySelector('#smc-chart-card');
    if (chartEl) {
      const p = easeOutBack((steppedT - 0.92) / 0.4);
      const jr = stepNoise(frameIdx, 12) * 0.6 * jitter;
      chartEl.style.opacity = String(clamp01((steppedT - 0.88) / 0.22));
      chartEl.style.transform = `translate3d(0, ${((1 - p) * 20).toFixed(1)}px, 0) rotate(${(-4 + jr).toFixed(2)}deg) scale(${(0.9 + 0.1 * p).toFixed(3)})`;
    }

    const circleEl = root.querySelector('#smc-ink-circle');
    if (circleEl) {
      const drawP = easeOutCubic((steppedT - 1.18) / 0.55);
      circleEl.style.strokeDashoffset = String((240 * (1 - drawP)).toFixed(1));
    }

    // 6. Torn headline strip + electric yellow marker underline
    const headEl = root.querySelector('#smc-headline-strip');
    if (headEl) {
      const p = easeOutBack((steppedT - 1.32) / 0.42);
      const jx = stepNoise(frameIdx, 13) * 1.5 * jitter;
      const jr = stepNoise(frameIdx, 14) * 0.45 * jitter;
      headEl.style.opacity = String(clamp01((steppedT - 1.28) / 0.22));
      headEl.style.transform = `translate3d(${((1 - p) * 36 + jx).toFixed(1)}px, 0, 0) rotate(${(1.2 + jr).toFixed(2)}deg) scale(${(0.94 + 0.06 * p).toFixed(3)})`;
    }

    const markerEl = root.querySelector('#smc-marker-line');
    if (markerEl) {
      const drawP = easeOutCubic((steppedT - 1.65) / 0.48);
      markerEl.style.strokeDashoffset = String((320 * (1 - drawP)).toFixed(1));
    }
  }

  function tplBuildStopMotionCollageInspector(container, rawData) {
    if (!container) return;
    const cfg = normalizeConfig(rawData);

    container.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:12px; padding:4px 0; color:#e2e8f0; font-size:12px;">
        <div style="font-weight:700; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#a78bfa;">Content</div>
        <div>
          <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Headline Strip Text</label>
          <input type="text" id="smc-inp-headline" value="${escapeHtml(cfg.headlineText)}"
            style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px 9px; color:#f8fafc; font-size:12px;" />
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Archive Stamp</label>
            <input type="text" id="smc-inp-sublabel" value="${escapeHtml(cfg.subLabelText)}"
              style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px 9px; color:#f8fafc; font-size:12px;" />
          </div>
          <div>
            <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Subject Photo</label>
            <input type="file" id="smc-inp-file" accept="image/*" style="width:100%; font-size:11px; color:#cbd5e1;" />
          </div>
        </div>

        <div style="font-weight:700; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#a78bfa; margin-top:4px;">Motion</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Stop-Motion Cadence</label>
            <select id="smc-inp-fps" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="8" ${cfg.fpsMode === 8 ? 'selected' : ''}>8 fps (Chunky)</option>
              <option value="12" ${cfg.fpsMode === 12 ? 'selected' : ''}>12 fps (Classic)</option>
              <option value="24" ${cfg.fpsMode === 24 ? 'selected' : ''}>24 fps (Smooth)</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Paper Jitter (${cfg.jitterAmount.toFixed(1)}x)</label>
            <input type="range" id="smc-inp-jitter" min="0" max="2" step="0.1" value="${cfg.jitterAmount}" style="width:100%;" />
          </div>
        </div>

        <div style="font-weight:700; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#a78bfa; margin-top:4px;">Look</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Layout Aspect</label>
            <select id="smc-inp-aspect" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="16:9" ${cfg.aspectMode === '16:9' ? 'selected' : ''}>16:9 Widescreen</option>
              <option value="9:16" ${cfg.aspectMode === '9:16' ? 'selected' : ''}>9:16 Vertical</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Paper Theme</label>
            <select id="smc-inp-theme" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="charcoal-zine" ${cfg.theme === 'charcoal-zine' ? 'selected' : ''}>Charcoal Zine</option>
              <option value="archival-kraft" ${cfg.theme === 'archival-kraft' ? 'selected' : ''}>Archival Kraft</option>
              <option value="newsprint-noir" ${cfg.theme === 'newsprint-noir' ? 'selected' : ''}>Newsprint Noir</option>
            </select>
          </div>
        </div>
        <div style="display:flex; gap:14px; align-items:center;">
          <label style="display:flex; align-items:center; gap:6px; font-size:11px; color:#94a3b8;">
            Marker <input type="color" id="smc-inp-marker" value="${cfg.markerColor}" style="width:26px; height:22px; border:none; background:none; cursor:pointer;" />
          </label>
          <label style="display:flex; align-items:center; gap:6px; font-size:11px; color:#94a3b8;">
            Ink Circle <input type="color" id="smc-inp-circle" value="${cfg.circleColor}" style="width:26px; height:22px; border:none; background:none; cursor:pointer;" />
          </label>
        </div>

        <div style="font-weight:700; font-size:11px; text-transform:uppercase; letter-spacing:0.8px; color:#a78bfa; margin-top:4px;">Effects</div>
        <div>
          <label style="display:block; font-size:11px; color:#94a3b8; margin-bottom:4px;">Paper Grain (${Math.round(cfg.grainIntensity * 100)}%)</label>
          <input type="range" id="smc-inp-grain" min="0" max="1" step="0.05" value="${cfg.grainIntensity}" style="width:100%;" />
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:11px; color:#cbd5e1;">
          <label><input type="checkbox" id="smc-inp-gray" ${cfg.subjectGrayscale ? 'checked' : ''} /> B&amp;W Archive Photo</label>
          <label><input type="checkbox" id="smc-inp-tape" ${cfg.showTape ? 'checked' : ''} /> Masking Tape</label>
          <label><input type="checkbox" id="smc-inp-clips" ${cfg.showClippings ? 'checked' : ''} /> Paper Clippings</label>
          <label><input type="checkbox" id="smc-inp-ink" ${cfg.showInkCircle ? 'checked' : ''} /> Red Ink Circle</label>
        </div>
      </div>
    `;

    container.querySelector('#smc-inp-headline').oninput = (e) => commitData({ headlineText: e.target.value });
    container.querySelector('#smc-inp-sublabel').oninput = (e) => commitData({ subLabelText: e.target.value });
    container.querySelector('#smc-inp-file').onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      commitData({ subjectImage: URL.createObjectURL(file) });
    };
    container.querySelector('#smc-inp-fps').onchange = (e) => commitData({ fpsMode: Number(e.target.value) });
    container.querySelector('#smc-inp-jitter').oninput = (e) => commitData({ jitterAmount: Number(e.target.value) });
    container.querySelector('#smc-inp-aspect').onchange = (e) => commitData({ aspectMode: e.target.value });
    container.querySelector('#smc-inp-theme').onchange = (e) => {
      const nextTheme = e.target.value;
      const preset = THEMES[nextTheme] || THEMES['charcoal-zine'];
      commitData({ theme: nextTheme, markerColor: preset.defaultMarker, circleColor: preset.defaultCircle }, { rebuildInspector: true });
    };
    container.querySelector('#smc-inp-marker').oninput = (e) => commitData({ markerColor: e.target.value });
    container.querySelector('#smc-inp-circle').oninput = (e) => commitData({ circleColor: e.target.value });
    container.querySelector('#smc-inp-grain').oninput = (e) => commitData({ grainIntensity: Number(e.target.value) });
    container.querySelector('#smc-inp-gray').onchange = (e) => commitData({ subjectGrayscale: e.target.checked });
    container.querySelector('#smc-inp-tape').onchange = (e) => commitData({ showTape: e.target.checked });
    container.querySelector('#smc-inp-clips').onchange = (e) => commitData({ showClippings: e.target.checked });
    container.querySelector('#smc-inp-ink').onchange = (e) => commitData({ showInkCircle: e.target.checked });
  }

  window.getStopMotionCollageDefaultConfig = getDefaultConfig;
  window.tplMountStopMotionCollageStage = tplMountStopMotionCollageStage;
  window.stepStopMotionCollageAnimation = stepStopMotionCollageAnimation;
  window.tplBuildStopMotionCollageInspector = tplBuildStopMotionCollageInspector;
})();
