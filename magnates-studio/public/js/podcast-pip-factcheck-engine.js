/**
 * Podcast PiP "Pull That Up" Fact-Check Cutaway Engine
 * Template ID: 'podcast-pip-factcheck'
 *
 * Picture-in-Picture host/guest camera with active-speaker glow & live waveform,
 * paired with a glassmorphic floating evidence card (highlighted article + animated
 * gradient growth chart + callout badge), 16:9 / 9:16 reflow, granular editing controls,
 * and Universal Contextual Toolbar integration.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'podcast-pip-factcheck';

  const THEMES = {
    'dark-studio': {
      bgTop: '#13141a',
      bgBottom: '#161820',
      gridColor: 'rgba(255, 255, 255, 0.05)',
      cardBgTop: 'rgba(46, 50, 58, 0.92)',
      cardBgBottom: 'rgba(34, 38, 45, 0.96)',
      cardBorder: 'rgba(255, 255, 255, 0.16)',
      subCardBgTop: 'rgba(72, 75, 82, 0.72)',
      subCardBgBottom: 'rgba(54, 57, 64, 0.80)',
      subCardBorder: 'rgba(255, 255, 255, 0.15)',
      textColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      mutedText: '#a1aab8',
      pipAccent: '#9353f5',
      chartStart: '#6366f1',
      chartEnd: '#22d3ee',
      highlightColor: '#c9b73a'
    },
    'slate-editorial': {
      bgTop: '#0b1320',
      bgBottom: '#111c2d',
      gridColor: 'rgba(148, 163, 184, 0.06)',
      cardBgTop: 'rgba(30, 41, 59, 0.88)',
      cardBgBottom: 'rgba(15, 23, 42, 0.94)',
      cardBorder: 'rgba(148, 163, 184, 0.2)',
      subCardBgTop: 'rgba(51, 65, 85, 0.52)',
      subCardBgBottom: 'rgba(30, 41, 59, 0.65)',
      subCardBorder: 'rgba(148, 163, 184, 0.16)',
      textColor: '#f8fafc',
      bodyColor: '#e2e8f0',
      mutedText: '#94a3b8',
      pipAccent: '#38bdf8',
      chartStart: '#3b82f6',
      chartEnd: '#34d399',
      highlightColor: '#eab308'
    },
    'crimson-debate': {
      bgTop: '#11090d',
      bgBottom: '#1a0e14',
      gridColor: 'rgba(248, 113, 113, 0.055)',
      cardBgTop: 'rgba(45, 24, 33, 0.88)',
      cardBgBottom: 'rgba(24, 13, 18, 0.94)',
      cardBorder: 'rgba(248, 113, 113, 0.2)',
      subCardBgTop: 'rgba(63, 33, 45, 0.54)',
      subCardBgBottom: 'rgba(36, 18, 25, 0.68)',
      subCardBorder: 'rgba(248, 113, 113, 0.16)',
      textColor: '#fef2f2',
      bodyColor: '#fecdd3',
      mutedText: '#fda4af',
      pipAccent: '#f43f5e',
      chartStart: '#f43f5e',
      chartEnd: '#fb923c',
      highlightColor: '#facc15'
    }
  };

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
  }

  function buildHostStudioPlaceholder() {
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
        <defs>
          <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2c2a2c"/>
            <stop offset="55%" stop-color="#222124"/>
            <stop offset="100%" stop-color="#19191d"/>
          </linearGradient>
          <radialGradient id="lampGlow" cx="14%" cy="76%" r="42%">
            <stop offset="0%" stop-color="rgba(255,186,82,0.68)"/>
            <stop offset="48%" stop-color="rgba(255,146,48,0.22)"/>
            <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
          </radialGradient>
          <radialGradient id="keyLight" cx="44%" cy="38%" r="52%">
            <stop offset="0%" stop-color="rgba(255,228,196,0.22)"/>
            <stop offset="100%" stop-color="rgba(0,0,0,0)"/>
          </radialGradient>
        </defs>
        <rect width="640" height="400" fill="url(#wall)"/>
        <rect width="640" height="400" fill="url(#lampGlow)"/>
        <rect width="640" height="400" fill="url(#keyLight)"/>
        <!-- Acoustic foam panels left & right -->
        <g fill="#22252f" stroke="#2d313e" stroke-width="1.5" opacity="0.85">
          <rect x="28" y="34" width="130" height="210" rx="4"/>
          <rect x="460" y="28" width="145" height="225" rx="4"/>
        </g>
        <g stroke="#12141a" stroke-width="3" opacity="0.7">
          <line x1="28" y1="76" x2="158" y2="76"/>
          <line x1="28" y1="118" x2="158" y2="118"/>
          <line x1="28" y1="160" x2="158" y2="160"/>
          <line x1="28" y1="202" x2="158" y2="202"/>
          <line x1="460" y1="73" x2="605" y2="73"/>
          <line x1="460" y1="118" x2="605" y2="118"/>
          <line x1="460" y1="163" x2="605" y2="163"/>
          <line x1="460" y1="208" x2="605" y2="208"/>
        </g>
        <!-- Warm Edison desk lamp on left -->
        <ellipse cx="86" cy="316" rx="22" ry="30" fill="#ffb347" opacity="0.28"/>
        <ellipse cx="86" cy="316" rx="11" ry="16" fill="#ffd27d"/>
        <rect x="76" y="340" width="20" height="36" rx="3" fill="#2a2420"/>
        <!-- Studio desk -->
        <rect x="0" y="362" width="640" height="38" fill="#3a281d"/>
        <rect x="0" y="362" width="640" height="4" fill="#5b3e2c"/>
        <!-- Host torso -->
        <path d="M172 365 C178 274 232 246 310 246 C388 246 442 276 450 365 Z" fill="#1e2430"/>
        <path d="M235 262 C265 288 345 288 380 262" fill="none" stroke="#2d3648" stroke-width="3"/>
        <!-- Neck & Head -->
        <rect x="288" y="206" width="44" height="48" rx="18" fill="#d8a88c"/>
        <ellipse cx="310" cy="156" rx="52" ry="64" fill="#e2b49a"/>
        <!-- Beard shadow -->
        <path d="M262 164 C264 206 286 222 310 222 C334 222 356 206 358 164 C350 184 334 194 310 194 C286 194 270 184 262 164 Z" fill="#3b2b24" opacity="0.65"/>
        <!-- Hair -->
        <path d="M254 148 C252 84 368 82 366 148 C354 112 268 110 254 148 Z" fill="#2d211b"/>
        <path d="M266 112 C285 88 338 88 355 114 C338 102 284 102 266 112 Z" fill="#3d2d25"/>
        <!-- Facial features -->
        <g fill="#3a2820" opacity="0.82">
          <path d="M278 140 Q290 135 300 140" fill="none" stroke="#3a2820" stroke-width="3" stroke-linecap="round"/>
          <path d="M320 140 Q332 135 342 140" fill="none" stroke="#3a2820" stroke-width="3" stroke-linecap="round"/>
          <circle cx="290" cy="148" r="3.2"/>
          <circle cx="330" cy="148" r="3.2"/>
          <path d="M310 148 L307 168 L314 170" fill="none" stroke="#b9876d" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M298 184 Q310 190 322 184" fill="none" stroke="#8f5b4a" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <!-- Studio Headphones -->
        <path d="M252 152 C252 84 368 84 368 152" fill="none" stroke="#181a20" stroke-width="11" stroke-linecap="round"/>
        <rect x="242" y="132" width="20" height="48" rx="9" fill="#23262f" stroke="#475569" stroke-width="2"/>
        <rect x="358" y="132" width="20" height="48" rx="9" fill="#23262f" stroke="#475569" stroke-width="2"/>
        <!-- Broadcast Boom Arm & Mic -->
        <line x1="620" y1="186" x2="418" y2="210" stroke="#1c1f26" stroke-width="8" stroke-linecap="round"/>
        <line x1="418" y1="210" x2="366" y2="246" stroke="#272b34" stroke-width="6" stroke-linecap="round"/>
        <g transform="translate(342,240) rotate(24)">
          <rect x="0" y="0" width="54" height="28" rx="10" fill="#14161b" stroke="#3f4654" stroke-width="2"/>
          <rect x="0" y="3" width="16" height="22" rx="6" fill="#272c36"/>
        </g>
      </svg>
    `);
  }

  function getDefaultConfig() {
    return {
      type: TEMPLATE_ID,
      aspectMode: '16:9',
      theme: 'dark-studio',
      evidenceMode: 'article-chart',
      pipPosition: 'bottom-left',
      pipWidthPct: 30,
      pipRadius: 16,
      pipGlowIntensity: 85,
      pipAccentColor: '#9353f5',
      showStatusPill: true,
      statusText: 'FACT-CHECK // LIVE EVIDENCE',
      showHostBadge: true,
      hostBadgeText: 'HOST CAM',
      showWaveform: true,
      hostMediaSrc: '/assets/podcast-split/host.mp4',
      hostMediaType: 'video',
      headlineLine1: 'GLOBAL TECH ADOPTION',
      headlineLine2: 'SURGES 42% IN Q4',
      highlightColor: '#c6b238',
      highlightOpacity: 48,
      metaText: 'FACT-CHECK: VERIFIED INDUSTRY METRICS • SOURCE: TECHMETRIC GLOBAL INDEX • DEC 2024',
      summaryText: 'Unprecedented quarterly acceleration driven by enterprise digital transformation across emerging markets, outpacing previous multi-year projections.',
      evidenceImageSrc: '',
      showChart: true,
      chartLegend: '42% ACCELERATION',
      calloutText: '+42.8% YoY',
      chartAxisLabels: 'OCT, NOV, DEC',
      chartPoints: '18, 28, 25, 48, 43, 61, 88',
      chartStartColor: '#6366f1',
      chartEndColor: '#22d3ee',
      gridOpacity: 100,
      glassBlur: 18,
      entranceSpeed: 1.0,
      chartDrawSpeed: 1.0,
      selectedObjectKey: null,
      duration: 6.0
    };
  }

  function cloneConfig(cfg) {
    return Object.assign({}, getDefaultConfig(), cfg || {});
  }

  function getLiveData() {
    if (typeof window.tplGetContextualData === 'function') {
      return cloneConfig(window.tplGetContextualData(TEMPLATE_ID));
    }
    return getDefaultConfig();
  }

  function commitData(patch, opts) {
    const next = Object.assign(getLiveData(), patch || {});
    if (typeof window.tplSetContextualData === 'function') {
      window.tplSetContextualData(TEMPLATE_ID, next);
    }
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      tplMountPodcastPipFactcheckStage(stage, next);
      stepPodcastPipFactcheckAnimation(stage, TEMPLATE_ID, Number(window.tplPreviewTime) || 2.4, next);
    }
    if (opts && opts.rebuildInspector && typeof window.tplRenderContextualInspector === 'function') {
      window.tplRenderContextualInspector(TEMPLATE_ID);
    }
    return next;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parsePoints(str) {
    const nums = String(str || '')
      .split(',')
      .map((s) => parseFloat(s.trim()))
      .filter((n) => Number.isFinite(n));
    return nums.length >= 2 ? nums : [18, 28, 25, 48, 43, 61, 88];
  }

  function buildSmoothChartGeometry(points, w, h, padX, padTop, padBottom) {
    const minV = Math.min(...points) * 0.65;
    const maxV = Math.max(...points) * 1.08;
    const span = Math.max(1, maxV - minV);
    const usableW = w - padX * 2;
    const usableH = h - padTop - padBottom;

    const pts = points.map((v, i) => ({
      x: padX + (i / (points.length - 1)) * usableW,
      y: padTop + usableH - ((v - minV) / span) * usableH
    }));

    let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = ((p0.x + p1.x) / 2).toFixed(1);
      lineD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    const last = pts[pts.length - 1];
    const first = pts[0];
    const baseY = (padTop + usableH).toFixed(1);
    const areaD = `${lineD} L ${last.x.toFixed(1)} ${baseY} L ${first.x.toFixed(1)} ${baseY} Z`;
    return { pts, lineD, areaD, last, baseY: Number(baseY), usableW, padX };
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#c6b238').replace('#', '');
    if (clean.length !== 6) return `rgba(198,178,56,${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function tplMountPodcastPipFactcheckStage(container, customData) {
    if (!container) return;
    const cfg = cloneConfig(customData || getLiveData());
    const theme = THEMES[cfg.theme] || THEMES['dark-studio'];
    const isVertical = cfg.aspectMode === '9:16';
    const isModalStage = container.id === 'tpl-modal-preview-stage';
    const pipAccent = cfg.pipAccentColor || theme.pipAccent;
    const chartStart = cfg.chartStartColor || theme.chartStart;
    const chartEnd = cfg.chartEndColor || theme.chartEnd;
    const gridAlpha = Math.max(0, Math.min(100, Number(cfg.gridOpacity) ?? 100)) / 100;

    container.innerHTML = '';

    const root = document.createElement('div');
    root.id = 'ppf-stage-root';
    root.style.cssText = `
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: linear-gradient(135deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      user-select: none;
    `;

    const gridOverlay = document.createElement('div');
    gridOverlay.style.cssText = `
      position: absolute;
      inset: 0;
      pointer-events: none;
      opacity: ${gridAlpha};
      background-image:
        linear-gradient(${theme.gridColor} 1px, transparent 1px),
        linear-gradient(90deg, ${theme.gridColor} 1px, transparent 1px);
      background-size: 48px 48px;
    `;
    root.appendChild(gridOverlay);

    // Subtle studio ambient glows
    const glowTopRight = document.createElement('div');
    glowTopRight.style.cssText = `
      position: absolute;
      inset: 0;
      pointer-events: none;
      background:
        radial-gradient(circle at 78% 22%, ${chartEnd}22 0%, transparent 48%),
        radial-gradient(circle at 22% 78%, ${pipAccent}28 0%, transparent 45%);
    `;
    root.appendChild(glowTopRight);

    const viewport = document.createElement('div');
    viewport.id = 'ppf-viewport';
    viewport.style.cssText = isVertical ? `
      position: relative;
      height: 92%;
      aspect-ratio: 9 / 16;
      max-width: 92%;
      border-radius: 18px;
      overflow: hidden;
      background: linear-gradient(160deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%);
      border: 1px solid ${theme.cardBorder};
      box-shadow: 0 24px 60px rgba(0,0,0,0.65);
      padding: 18px 16px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
    ` : `
      position: relative;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
    `;

    // Top-left status indicator
    if (cfg.showStatusPill) {
      const status = document.createElement('div');
      status.id = 'ppf-status-pill';
      status.dataset.objectKey = 'status-pill';
      const isSelected = isModalStage && cfg.selectedObjectKey === 'status-pill';
      status.style.cssText = isVertical ? `
        display: inline-flex;
        align-items: center;
        gap: 8px;
        align-self: flex-start;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid ${isSelected ? '#9B6BFF' : 'transparent'};
        cursor: ${isModalStage ? 'pointer' : 'default'};
      ` : `
        position: absolute;
        left: 5.2%;
        top: 10%;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 4px 10px;
        border-radius: 999px;
        border: 1px solid ${isSelected ? '#9B6BFF' : 'transparent'};
        z-index: 6;
        cursor: ${isModalStage ? 'pointer' : 'default'};
      `;
      status.innerHTML = `
        <span style="width:6px;height:6px;border-radius:50%;background:#94a3b8;box-shadow:0 0 8px rgba(148,163,184,0.8);"></span>
        <span style="font-size:${isVertical ? '10px' : '11.5px'};font-weight:600;letter-spacing:0.13em;color:${theme.mutedText};text-transform:uppercase;">${escapeHtml(cfg.statusText)}</span>
      `;
      viewport.appendChild(status);
    }

    // Evidence Card (Right 56% in 16:9, Top in 9:16)
    const evCard = document.createElement('div');
    evCard.id = 'ppf-evidence-card';
    evCard.dataset.objectKey = 'evidence-card';
    const evSelected = isModalStage && cfg.selectedObjectKey === 'evidence-card';
    evCard.style.cssText = isVertical ? `
      position: relative;
      width: 100%;
      flex: 1 1 auto;
      min-height: 0;
      border-radius: 16px;
      background: linear-gradient(155deg, ${theme.cardBgTop} 0%, ${theme.cardBgBottom} 100%);
      border: 1.5px solid ${evSelected ? '#9B6BFF' : theme.cardBorder};
      box-shadow: ${evSelected ? '0 0 28px rgba(155,107,255,0.45)' : '0 22px 54px rgba(0,0,0,0.62)'}, inset 0 1px 0 rgba(255,255,255,0.12);
      backdrop-filter: blur(${cfg.glassBlur}px);
      padding: 14px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 12px;
      z-index: 4;
      cursor: ${isModalStage ? 'pointer' : 'default'};
    ` : `
      position: absolute;
      right: 5%;
      top: 9.5%;
      bottom: 9.5%;
      width: 55.5%;
      border-radius: 20px;
      background: linear-gradient(155deg, ${theme.cardBgTop} 0%, ${theme.cardBgBottom} 100%);
      border: 1.5px solid ${evSelected ? '#9B6BFF' : theme.cardBorder};
      box-shadow: ${evSelected ? '0 0 28px rgba(155,107,255,0.45)' : '0 28px 70px rgba(0,0,0,0.65)'}, inset 0 1px 0 rgba(255,255,255,0.12);
      backdrop-filter: blur(${cfg.glassBlur}px);
      padding: 24px 26px 20px;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 16px;
      z-index: 4;
      cursor: ${isModalStage ? 'pointer' : 'default'};
    `;

    // Mode: Custom screenshot image
    if (cfg.evidenceMode === 'screenshot-image') {
      const imgWrap = document.createElement('div');
      imgWrap.style.cssText = 'width:100%;height:100%;min-height:220px;border-radius:14px;overflow:hidden;border:1px dashed rgba(152,99,229,0.55);background:rgba(17,17,22,0.75);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;cursor:pointer;';
      if (cfg.evidenceImageSrc) {
        imgWrap.style.borderStyle = 'solid';
        imgWrap.style.borderColor = 'rgba(255,255,255,0.14)';
        imgWrap.innerHTML = `<img src="${cfg.evidenceImageSrc}" alt="Evidence" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
      } else {
        imgWrap.innerHTML = `<div style="width:42px;height:42px;border-radius:10px;background:#281C3D;border:1px solid #9863E5;display:flex;align-items:center;justify-content:center;color:#E1CEFF;font-size:20px;font-weight:700;">+</div><div style="font-size:13px;font-weight:600;color:#EDEBF2;">Add Screenshot or Select from Assets</div>`;
      }
      if (isModalStage) {
        imgWrap.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.RgInspectorUI?.openImportedAssetsModal) {
            window.RgInspectorUI.openImportedAssetsModal(TEMPLATE_ID, (url) => {
              commitData({ evidenceImageSrc: url, evidenceMode: 'screenshot-image' });
            }, () => { document.getElementById('ppf-ev-file')?.click(); });
          } else {
            document.getElementById('ppf-ev-file')?.click();
          }
        });
      }
      evCard.appendChild(imgWrap);
    } else {
      // Article Sub-Card
      if (cfg.evidenceMode !== 'chart-only') {
        const artCard = document.createElement('div');
        artCard.id = 'ppf-article-card';
        artCard.dataset.objectKey = 'article-card';
        const artSelected = isModalStage && cfg.selectedObjectKey === 'article-card';
        const hlRgba = hexToRgba(cfg.highlightColor || theme.highlightColor, (Number(cfg.highlightOpacity) ?? 48) / 100);
        artCard.style.cssText = `
          position: relative;
          border-radius: 14px;
          background: linear-gradient(180deg, ${theme.subCardBgTop} 0%, ${theme.subCardBgBottom} 100%);
          border: 1px solid ${artSelected ? '#9B6BFF' : theme.subCardBorder};
          box-shadow: 0 12px 28px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08);
          padding: ${isVertical ? '14px 14px' : '20px 24px'};
          box-sizing: border-box;
          cursor: ${isModalStage ? 'pointer' : 'default'};
        `;
        artCard.innerHTML = `
          <div style="font-size:${isVertical ? '18px' : '30px'};font-weight:800;line-height:1.14;letter-spacing:-0.01em;color:${theme.textColor};text-transform:uppercase;">
            <div>${escapeHtml(cfg.headlineLine1)}</div>
            <div style="position:relative;display:inline-block;margin-top:3px;">
              <span id="ppf-highlight-bar" style="position:absolute;left:-5px;right:-7px;top:6%;bottom:2%;background:${hlRgba};border-radius:4px;transform-origin:left center;transform:scaleX(1);z-index:0;"></span>
              <span style="position:relative;z-index:1;">${escapeHtml(cfg.headlineLine2)}</span>
            </div>
          </div>
          <div style="margin-top:11px;font-size:${isVertical ? '8.5px' : '10.5px'};font-weight:600;letter-spacing:0.055em;color:${theme.mutedText};text-transform:uppercase;">
            ${escapeHtml(cfg.metaText)}
          </div>
          <div style="margin-top:8px;font-size:${isVertical ? '11px' : '13px'};line-height:1.42;color:${theme.bodyColor};font-weight:400;max-width:96%;">
            ${escapeHtml(cfg.summaryText)}
          </div>
        `;
        evCard.appendChild(artCard);
      }

      // Growth Chart Panel
      if (cfg.evidenceMode !== 'article-only' && cfg.showChart) {
        const chartPanel = document.createElement('div');
        chartPanel.id = 'ppf-chart-panel';
        chartPanel.dataset.objectKey = 'chart-panel';
        const chartSelected = isModalStage && cfg.selectedObjectKey === 'chart-panel';
        chartPanel.style.cssText = `
          position: relative;
          flex: 1 1 auto;
          min-height: ${isVertical ? '130px' : '200px'};
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          border-radius: 12px;
          border: 1px solid ${chartSelected ? '#9B6BFF' : 'transparent'};
          padding: 4px 6px 0;
          box-sizing: border-box;
          cursor: ${isModalStage ? 'pointer' : 'default'};
        `;

        const pts = parsePoints(cfg.chartPoints);
        const svgW = 600;
        const svgH = 220;
        const geom = buildSmoothChartGeometry(pts, svgW, svgH, 24, 38, 28);
        const labels = String(cfg.chartAxisLabels || 'OCT, NOV, DEC').split(',').map((s) => s.trim()).filter(Boolean);
        const axisHtml = (labels.length ? labels : ['OCT', 'NOV', 'DEC']).map((lbl, i, arr) => {
          const x = geom.padX + (arr.length === 1 ? 0.5 : i / (arr.length - 1)) * geom.usableW;
          return `
            <line x1="${x.toFixed(1)}" y1="22" x2="${x.toFixed(1)}" y2="${geom.baseY}" stroke="rgba(255,255,255,0.12)" stroke-dasharray="3 4" stroke-width="1" />
            <text x="${x.toFixed(1)}" y="${svgH - 4}" text-anchor="middle" fill="${theme.mutedText}" font-size="11" font-weight="600" letter-spacing="0.06em">${escapeHtml(lbl)}</text>
          `;
        }).join('');

        chartPanel.innerHTML = `
          <div style="display:flex;align-items:center;gap:8px;padding-left:18px;">
            <span style="width:7px;height:7px;border-radius:50%;background:${chartEnd};box-shadow:0 0 10px ${chartEnd};"></span>
            <span style="font-size:${isVertical ? '10px' : '11.5px'};font-weight:600;letter-spacing:0.08em;color:${theme.mutedText};text-transform:uppercase;">${escapeHtml(cfg.chartLegend)}</span>
          </div>
          <div style="position:relative;flex:1;min-height:0;">
            <svg viewBox="0 0 ${svgW} ${svgH}" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible;">
              <defs>
                <linearGradient id="ppfLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="${chartStart}"/>
                  <stop offset="55%" stop-color="#38bdf8"/>
                  <stop offset="100%" stop-color="${chartEnd}"/>
                </linearGradient>
                <linearGradient id="ppfAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="${chartEnd}" stop-opacity="0.32"/>
                  <stop offset="100%" stop-color="${chartEnd}" stop-opacity="0.0"/>
                </linearGradient>
                <linearGradient id="ppfPillGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#8b5cf6"/>
                  <stop offset="55%" stop-color="#3b82f6"/>
                  <stop offset="100%" stop-color="${chartEnd}"/>
                </linearGradient>
                <filter id="ppfGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="blur"/>
                  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </defs>
              <!-- Horizontal grid lines -->
              <line x1="${geom.padX}" y1="48" x2="${svgW - geom.padX}" y2="48" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 5"/>
              <line x1="${geom.padX}" y1="96" x2="${svgW - geom.padX}" y2="96" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 5"/>
              <line x1="${geom.padX}" y1="144" x2="${svgW - geom.padX}" y2="144" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 5"/>
              <line x1="${geom.padX}" y1="${geom.baseY}" x2="${svgW - geom.padX}" y2="${geom.baseY}" stroke="rgba(255,255,255,0.14)" stroke-width="1"/>
              ${axisHtml}
              <path id="ppf-chart-area" d="${geom.areaD}" fill="url(#ppfAreaGrad)"/>
              <path id="ppf-chart-line" d="${geom.lineD}" fill="none" stroke="url(#ppfLineGrad)" stroke-width="3.2" stroke-linecap="round" filter="url(#ppfGlow)"/>
              <g id="ppf-chart-callout">
                <circle cx="${geom.last.x.toFixed(1)}" cy="${geom.last.y.toFixed(1)}" r="8" fill="${chartEnd}" opacity="0.28"/>
                <circle cx="${geom.last.x.toFixed(1)}" cy="${geom.last.y.toFixed(1)}" r="4" fill="#e0f2fe" stroke="${chartEnd}" stroke-width="2"/>
              </g>
            </svg>
          </div>
        `;
        evCard.appendChild(chartPanel);
      }
    }
    viewport.appendChild(evCard);

    // Host PiP Frame
    const pip = document.createElement('div');
    pip.id = 'ppf-host-pip';
    pip.dataset.objectKey = 'host-pip';
    const pipSelected = isModalStage && cfg.selectedObjectKey === 'host-pip';
    const glowAlpha = Math.max(0, Math.min(100, Number(cfg.pipGlowIntensity) ?? 85)) / 100;
    const pipWidth = Math.max(20, Math.min(42, Number(cfg.pipWidthPct) || 30));
    const pipPosCss = cfg.pipPosition === 'top-left'
      ? `left: 5%; top: 18%;`
      : cfg.pipPosition === 'bottom-right'
        ? `right: 5%; bottom: 10%;`
        : `left: 5%; bottom: 10%;`;

    pip.style.cssText = isVertical ? `
      position: relative;
      width: 68%;
      align-self: center;
      aspect-ratio: 16 / 10;
      border-radius: ${cfg.pipRadius}px;
      border: 2px solid ${pipSelected ? '#c084fc' : pipAccent};
      box-shadow: 0 0 ${Math.round(32 * glowAlpha)}px ${pipAccent}${Math.round(glowAlpha * 140).toString(16).padStart(2, '0')}, 0 16px 36px rgba(0,0,0,0.7);
      overflow: visible;
      flex-shrink: 0;
      margin-bottom: 10px;
      z-index: 6;
      cursor: ${isModalStage ? 'pointer' : 'default'};
    ` : `
      position: absolute;
      ${pipPosCss}
      width: ${pipWidth}%;
      aspect-ratio: 16 / 10;
      border-radius: ${cfg.pipRadius}px;
      border: 2px solid ${pipSelected ? '#c084fc' : pipAccent};
      box-shadow: 0 0 ${Math.round(32 * glowAlpha)}px ${pipAccent}66, 0 18px 42px rgba(0,0,0,0.72);
      overflow: visible;
      z-index: 6;
      cursor: ${isModalStage ? 'pointer' : 'default'};
    `;

    const mediaBox = document.createElement('div');
    mediaBox.style.cssText = `width:100%;height:100%;border-radius:${Math.max(4, cfg.pipRadius - 2)}px;overflow:hidden;background:#0b0d12;`;
    if (cfg.hostMediaType === 'video' && cfg.hostMediaSrc) {
      mediaBox.innerHTML = `<video src="${cfg.hostMediaSrc}" autoplay loop muted playsinline style="width:100%;height:100%;object-fit:cover;display:block;"></video>`;
    } else {
      mediaBox.innerHTML = `<img src="${cfg.hostMediaSrc || buildHostStudioPlaceholder()}" alt="Host Cam" style="width:100%;height:100%;object-fit:cover;display:block;" />`;
    }
    pip.appendChild(mediaBox);

    if (cfg.showHostBadge) {
      const badge = document.createElement('div');
      badge.id = 'ppf-host-badge';
      badge.style.cssText = `
        position: absolute;
        left: 50%;
        bottom: -15px;
        transform: translateX(-50%);
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 16px;
        border-radius: 999px;
        background: rgba(24, 26, 36, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 8px 24px rgba(0,0,0,0.6);
        backdrop-filter: blur(12px);
        white-space: nowrap;
        z-index: 7;
      `;
      let barsHtml = '';
      if (cfg.showWaveform) {
        const bars = Array.from({ length: 6 }, (_, i) => `<span class="ppf-wave-bar" data-bar="${i}" style="width:2.5px;height:40%;border-radius:2px;background:${pipAccent};display:block;"></span>`).join('');
        barsHtml = `<div id="ppf-waveform" style="display:flex;align-items:center;gap:2.5px;height:14px;">${bars}</div>`;
      }
      badge.innerHTML = `${barsHtml}<span style="font-size:${isVertical ? '10px' : '11.5px'};font-weight:700;letter-spacing:0.06em;color:#f8fafc;text-transform:uppercase;">${escapeHtml(cfg.hostBadgeText)}</span>`;
      pip.appendChild(badge);
    }

    viewport.appendChild(pip);
    root.appendChild(viewport);
    container.appendChild(root);
    if (typeof ResizeObserver !== 'undefined') {
      const syncPipScale = () => {
        if (!root.isConnected) return;
        const cw = root.clientWidth || container.clientWidth;
        const ch = root.clientHeight || container.clientHeight;
        if (!cw || !ch) return;
        const baseW = isVertical ? 405 : 720;
        const baseH = Math.max(220, Math.round(baseW * (ch / cw)));
        const sc = cw / baseW;
        viewport.style.position = 'absolute';
        viewport.style.top = '0';
        viewport.style.left = '0';
        viewport.style.width = baseW + 'px';
        viewport.style.height = baseH + 'px';
        viewport.style.transformOrigin = 'top left';
        viewport.style.transform = 'scale(' + sc.toFixed(4) + ')';
      };
      syncPipScale();
      new ResizeObserver(syncPipScale).observe(root);
    }

    // Universal Contextual Toolbar integration on stage click
    if (isModalStage && !root.dataset.ppfClickBound) {
      root.dataset.ppfClickBound = '1';
      const syncToolbar = (el, key, label, variant) => {
        if (!window.RegaarderContextualToolbar) return;
        if (!el) {
          window.RegaarderContextualToolbar.hide();
          return;
        }
        window.RegaarderContextualToolbar.show({
          targetEl: el,
          objectId: key,
          objectName: label,
          variant: variant || 'media',
          onAction: (actionId) => {
            if (actionId === 'duplicate') {
              commitData({ evidenceMode: 'article-chart' });
            } else if (actionId === 'delete' || actionId === 'hide') {
              if (key === 'status-pill') commitData({ showStatusPill: false, selectedObjectKey: null });
              else if (key === 'chart-panel') commitData({ showChart: false, selectedObjectKey: null });
            }
          }
        });
      };

      root.addEventListener('pointerdown', (e) => {
        const hostEl = e.target.closest('#ppf-host-pip');
        const artEl = e.target.closest('#ppf-article-card');
        const chartEl = e.target.closest('#ppf-chart-panel');
        const evEl = e.target.closest('#ppf-evidence-card');
        const statusEl = e.target.closest('#ppf-status-pill');

        if (hostEl) {
          commitData({ selectedObjectKey: 'host-pip' });
          syncToolbar(document.getElementById('ppf-host-pip'), 'host-pip', 'Host PiP', 'media');
          return;
        }
        if (artEl) {
          commitData({ selectedObjectKey: 'article-card' });
          syncToolbar(document.getElementById('ppf-article-card'), 'article-card', 'Headline & Summary', 'text');
          return;
        }
        if (chartEl) {
          commitData({ selectedObjectKey: 'chart-panel' });
          syncToolbar(document.getElementById('ppf-chart-panel'), 'chart-panel', 'Growth Chart', 'shape');
          return;
        }
        if (evEl) {
          commitData({ selectedObjectKey: 'evidence-card' });
          syncToolbar(document.getElementById('ppf-evidence-card'), 'evidence-card', 'Evidence Card', 'media');
          return;
        }
        if (statusEl) {
          commitData({ selectedObjectKey: 'status-pill' });
          syncToolbar(document.getElementById('ppf-status-pill'), 'status-pill', 'Status Pill', 'text');
          return;
        }
        if (cfg.selectedObjectKey) {
          commitData({ selectedObjectKey: null });
        }
        syncToolbar(null, null, null, null);
      });
    }
  }

  function stepPodcastPipFactcheckAnimation(stage, tplId, t, customData) {
    if (!stage) return;
    const root = stage.querySelector('#ppf-stage-root');
    if (!root) return;
    const cfg = cloneConfig(customData || getLiveData());
    const speed = Math.max(0.25, Number(cfg.entranceSpeed) || 1.0);
    const drawSpeed = Math.max(0.25, Number(cfg.chartDrawSpeed) || 1.0);
    const localT = Math.max(0, Number(t) || 0);

    // 1. Evidence card entrance
    const evCard = root.querySelector('#ppf-evidence-card');
    if (evCard) {
      const p = Math.min(1, (localT * speed) / 0.55);
      const ease = 1 - Math.pow(1 - p, 3);
      evCard.style.opacity = ease.toFixed(3);
      evCard.style.transform = `translateY(${((1 - ease) * 18).toFixed(1)}px) scale(${(0.97 + 0.03 * ease).toFixed(4)})`;
    }

    // 2. Highlight sweep
    const hl = root.querySelector('#ppf-highlight-bar');
    if (hl) {
      const p = Math.max(0, Math.min(1, (localT * speed - 0.35) / 0.55));
      const ease = 1 - Math.pow(1 - p, 2);
      hl.style.transform = `scaleX(${ease.toFixed(3)})`;
    }

    // 3. Chart line draw-on + callout pop
    const line = root.querySelector('#ppf-chart-line');
    const area = root.querySelector('#ppf-chart-area');
    const callout = root.querySelector('#ppf-chart-callout');
    if (line && typeof line.getTotalLength === 'function') {
      const len = line.getTotalLength() || 800;
      const p = Math.max(0, Math.min(1, (localT * drawSpeed - 0.4) / 1.1));
      const ease = 1 - Math.pow(1 - p, 3);
      line.style.strokeDasharray = `${len}`;
      line.style.strokeDashoffset = `${(len * (1 - ease)).toFixed(1)}`;
      if (area) area.style.opacity = ease.toFixed(3);
      if (callout) {
        const cp = Math.max(0, Math.min(1, (localT * drawSpeed - 1.25) / 0.35));
        callout.style.opacity = cp.toFixed(3);
      }
    }

    // 4. Live Host Cam waveform
    root.querySelectorAll('.ppf-wave-bar').forEach((bar, idx) => {
      const waveVal = Math.abs(Math.sin(localT * 8.2 + idx * 0.7) * 0.65 + Math.cos(localT * 11.4 - idx * 0.45) * 0.35);
      bar.style.height = `${Math.round(24 + waveVal * 76)}%`;
    });
  }

  function tplBuildPodcastPipFactcheckInspector(container, data) {
    if (!container) return;
    const cfg = cloneConfig(data || getLiveData());

    container.innerHTML = `
      <div class="rg-custom-layer-inspector" style="display:flex;flex-direction:column;gap:12px;width:100%;color:#f3effe;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <div>
            <label style="display:block;font-size:11px;color:#a89ec4;margin-bottom:4px;">Layout Aspect</label>
            <select id="ppf-aspect" style="width:100%;background:#0d0d14;border:1px solid #3b2a5f;border-radius:8px;padding:7px;color:#f8fafc;font-size:12px;">
              <option value="16:9" ${cfg.aspectMode === '16:9' ? 'selected' : ''}>16:9 Widescreen</option>
              <option value="9:16" ${cfg.aspectMode === '9:16' ? 'selected' : ''}>9:16 Vertical</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11px;color:#a89ec4;margin-bottom:4px;">Evidence Mode</label>
            <select id="ppf-ev-mode" style="width:100%;background:#0d0d14;border:1px solid #3b2a5f;border-radius:8px;padding:7px;color:#f8fafc;font-size:12px;">
              <option value="article-chart" ${cfg.evidenceMode === 'article-chart' ? 'selected' : ''}>Article + Chart</option>
              <option value="article-only" ${cfg.evidenceMode === 'article-only' ? 'selected' : ''}>Article Only</option>
              <option value="chart-only" ${cfg.evidenceMode === 'chart-only' ? 'selected' : ''}>Chart Only</option>
              <option value="screenshot-image" ${cfg.evidenceMode === 'screenshot-image' ? 'selected' : ''}>Custom Screenshot</option>
            </select>
            ${cfg.evidenceMode === 'screenshot-image' ? `<button type="button" id="ppf-pick-screenshot-btn" style="margin-top:8px;width:100%;height:34px;border-radius:8px;border:1px solid #9863E5;background:#35234E;color:#E1CEFF;font-size:12px;font-weight:600;cursor:pointer;">+ Add / Select Screenshot</button>` : ''}
          </div>
        </div>

        <!-- Host PiP Card -->
        <div style="background:rgba(20,20,32,0.85);border:1px solid rgba(59,42,95,0.8);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:700;">Host PiP Camera</span>
            <label style="font-size:11px;color:#c4b5fd;cursor:pointer;background:rgba(130,60,240,0.2);border:1px solid rgba(155,107,255,0.4);padding:3px 8px;border-radius:6px;">
              Replace Video/Photo
              <input type="file" accept="image/*,video/*" id="ppf-host-file" style="display:none;" />
            </label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <label style="display:block;font-size:10.5px;color:#a89ec4;margin-bottom:3px;">PiP Position</label>
              <select id="ppf-pip-pos" style="width:100%;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px;color:#f8fafc;font-size:11.5px;">
                <option value="bottom-left" ${cfg.pipPosition === 'bottom-left' ? 'selected' : ''}>Bottom Left</option>
                <option value="top-left" ${cfg.pipPosition === 'top-left' ? 'selected' : ''}>Top Left</option>
                <option value="bottom-right" ${cfg.pipPosition === 'bottom-right' ? 'selected' : ''}>Bottom Right</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:10.5px;color:#a89ec4;margin-bottom:3px;">Badge Label</label>
              <input type="text" id="ppf-host-badge-text" value="${escapeHtml(cfg.hostBadgeText)}" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:11.5px;" />
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center;">
            <label style="font-size:10.5px;color:#a89ec4;">PiP Size (${cfg.pipWidthPct}%)
              <input type="range" id="ppf-pip-width" min="20" max="42" value="${cfg.pipWidthPct}" style="width:100%;" />
            </label>
            <label style="font-size:10.5px;color:#a89ec4;">Corner Radius (${cfg.pipRadius}px)
              <input type="range" id="ppf-pip-radius" min="4" max="28" value="${cfg.pipRadius}" style="width:100%;" />
            </label>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#a89ec4;">
            <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" id="ppf-show-badge" ${cfg.showHostBadge ? 'checked' : ''}/> Show Badge</label>
            <label style="display:flex;align-items:center;gap:5px;"><input type="checkbox" id="ppf-show-wave" ${cfg.showWaveform ? 'checked' : ''}/> Waveform</label>
            <label style="display:flex;align-items:center;gap:5px;">Glow <input type="color" id="ppf-pip-accent" value="${cfg.pipAccentColor}" style="width:24px;height:18px;border:none;background:none;cursor:pointer;"/></label>
          </div>
        </div>

        <!-- Article Evidence Controls -->
        <div style="background:rgba(20,20,32,0.85);border:1px solid rgba(59,42,95,0.8);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:700;">Evidence Headline & Copy</span>
            <label style="font-size:11px;color:#c4b5fd;cursor:pointer;background:rgba(130,60,240,0.2);border:1px solid rgba(155,107,255,0.4);padding:3px 8px;border-radius:6px;">
              Upload Screenshot
              <input type="file" accept="image/*" id="ppf-ev-file" style="display:none;" />
            </label>
          </div>
          <input type="text" id="ppf-hl1" value="${escapeHtml(cfg.headlineLine1)}" placeholder="Headline Line 1" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:12px;" />
          <div style="display:flex;gap:6px;align-items:center;">
            <input type="text" id="ppf-hl2" value="${escapeHtml(cfg.headlineLine2)}" placeholder="Highlighted Line 2" style="flex:1;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:12px;" />
            <input type="color" id="ppf-hl-color" value="${cfg.highlightColor}" title="Highlighter Color" style="width:28px;height:26px;border:none;background:none;cursor:pointer;" />
          </div>
          <input type="text" id="ppf-meta" value="${escapeHtml(cfg.metaText)}" placeholder="Source & Date" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#cbd5e1;font-size:11px;" />
          <textarea id="ppf-summary" rows="2" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:11.5px;resize:vertical;">${escapeHtml(cfg.summaryText)}</textarea>
        </div>

        <!-- Chart Controls -->
        <div style="background:rgba(20,20,32,0.85);border:1px solid rgba(59,42,95,0.8);border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:12px;font-weight:700;">Growth Chart & Callout</span>
            <label style="font-size:11px;color:#a89ec4;display:flex;align-items:center;gap:5px;"><input type="checkbox" id="ppf-show-chart" ${cfg.showChart ? 'checked' : ''}/> Show Chart</label>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <input type="text" id="ppf-chart-legend" value="${escapeHtml(cfg.chartLegend)}" placeholder="Legend" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:11.5px;" />
            <input type="text" id="ppf-callout" value="${escapeHtml(cfg.calloutText)}" placeholder="+42.8% YoY" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:11.5px;" />
          </div>
          <input type="text" id="ppf-chart-points" value="${escapeHtml(cfg.chartPoints)}" placeholder="Data points: 18, 28, 25, 48, 43, 61, 88" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:11.5px;" />
          <input type="text" id="ppf-chart-axis" value="${escapeHtml(cfg.chartAxisLabels)}" placeholder="Axis labels: OCT, NOV, DEC" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#cbd5e1;font-size:11px;" />
        </div>

        <!-- Collapsible Advanced Controls Drawer -->
        <details style="background:rgba(16,16,26,0.9);border:1px solid rgba(59,42,95,0.75);border-radius:10px;padding:9px 10px;">
          <summary style="font-size:11.5px;font-weight:700;color:#c4b5fd;cursor:pointer;outline:none;">Advanced Controls</summary>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div>
                <label style="display:block;font-size:10.5px;color:#a89ec4;margin-bottom:3px;">Theme Preset</label>
                <select id="ppf-theme" style="width:100%;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px;color:#f8fafc;font-size:11.5px;">
                  <option value="dark-studio" ${cfg.theme === 'dark-studio' ? 'selected' : ''}>Dark Studio</option>
                  <option value="slate-editorial" ${cfg.theme === 'slate-editorial' ? 'selected' : ''}>Slate Editorial</option>
                  <option value="crimson-debate" ${cfg.theme === 'crimson-debate' ? 'selected' : ''}>Crimson Debate</option>
                </select>
              </div>
              <div>
                <label style="display:block;font-size:10.5px;color:#a89ec4;margin-bottom:3px;">Status Pill</label>
                <input type="text" id="ppf-status-text" value="${escapeHtml(cfg.statusText)}" style="width:100%;box-sizing:border-box;background:#0d0d14;border:1px solid #3b2a5f;border-radius:6px;padding:6px 8px;color:#f8fafc;font-size:11px;" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <label style="font-size:10.5px;color:#a89ec4;">PiP Glow (${cfg.pipGlowIntensity}%)
                <input type="range" id="ppf-pip-glow" min="0" max="100" value="${cfg.pipGlowIntensity}" style="width:100%;" />
              </label>
              <label style="font-size:10.5px;color:#a89ec4;">Glass Blur (${cfg.glassBlur}px)
                <input type="range" id="ppf-glass-blur" min="0" max="32" value="${cfg.glassBlur}" style="width:100%;" />
              </label>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <label style="font-size:10.5px;color:#a89ec4;">Grid Opacity (${cfg.gridOpacity}%)
                <input type="range" id="ppf-grid-op" min="0" max="100" value="${cfg.gridOpacity}" style="width:100%;" />
              </label>
              <label style="font-size:10.5px;color:#a89ec4;">Chart Speed (${cfg.chartDrawSpeed}x)
                <input type="range" id="ppf-chart-speed" min="0.4" max="2.5" step="0.1" value="${cfg.chartDrawSpeed}" style="width:100%;" />
              </label>
            </div>
          </div>
        </details>
      </div>
    `;

    const bind = (sel, evt, fn) => {
      const el = container.querySelector(sel);
      if (el) el[evt] = fn;
    };

    bind('#ppf-aspect', 'onchange', (e) => commitData({ aspectMode: e.target.value }));
    bind('#ppf-ev-mode', 'onchange', (e) => commitData({ evidenceMode: e.target.value }, { rebuildInspector: true }));
    container.querySelector('#ppf-pick-screenshot-btn')?.addEventListener('click', () => {
      if (window.RgInspectorUI?.openImportedAssetsModal) {
        window.RgInspectorUI.openImportedAssetsModal(TEMPLATE_ID, (url) => {
          commitData({ evidenceImageSrc: url, evidenceMode: 'screenshot-image' });
        }, () => { container.querySelector('#ppf-ev-file')?.click(); });
      } else {
        container.querySelector('#ppf-ev-file')?.click();
      }
    });
    bind('#ppf-pip-pos', 'onchange', (e) => commitData({ pipPosition: e.target.value }));
    bind('#ppf-host-badge-text', 'oninput', (e) => commitData({ hostBadgeText: e.target.value }));
    bind('#ppf-pip-width', 'oninput', (e) => commitData({ pipWidthPct: Number(e.target.value) }));
    bind('#ppf-pip-radius', 'oninput', (e) => commitData({ pipRadius: Number(e.target.value) }));
    bind('#ppf-show-badge', 'onchange', (e) => commitData({ showHostBadge: e.target.checked }));
    bind('#ppf-show-wave', 'onchange', (e) => commitData({ showWaveform: e.target.checked }));
    bind('#ppf-pip-accent', 'oninput', (e) => commitData({ pipAccentColor: e.target.value }));

    bind('#ppf-hl1', 'oninput', (e) => commitData({ headlineLine1: e.target.value }));
    bind('#ppf-hl2', 'oninput', (e) => commitData({ headlineLine2: e.target.value }));
    bind('#ppf-hl-color', 'oninput', (e) => commitData({ highlightColor: e.target.value }));
    bind('#ppf-meta', 'oninput', (e) => commitData({ metaText: e.target.value }));
    bind('#ppf-summary', 'oninput', (e) => commitData({ summaryText: e.target.value }));

    bind('#ppf-show-chart', 'onchange', (e) => commitData({ showChart: e.target.checked }));
    bind('#ppf-chart-legend', 'oninput', (e) => commitData({ chartLegend: e.target.value }));
    bind('#ppf-callout', 'oninput', (e) => commitData({ calloutText: e.target.value }));
    bind('#ppf-chart-points', 'oninput', (e) => commitData({ chartPoints: e.target.value }));
    bind('#ppf-chart-axis', 'oninput', (e) => commitData({ chartAxisLabels: e.target.value }));

    bind('#ppf-theme', 'onchange', (e) => {
      const tKey = e.target.value;
      const preset = THEMES[tKey] || THEMES['dark-studio'];
      commitData({
        theme: tKey,
        pipAccentColor: preset.pipAccent,
        chartStartColor: preset.chartStart,
        chartEndColor: preset.chartEnd,
        highlightColor: preset.highlightColor
      }, { rebuildInspector: true });
    });
    bind('#ppf-status-text', 'oninput', (e) => commitData({ statusText: e.target.value }));
    bind('#ppf-pip-glow', 'oninput', (e) => commitData({ pipGlowIntensity: Number(e.target.value) }));
    bind('#ppf-glass-blur', 'oninput', (e) => commitData({ glassBlur: Number(e.target.value) }));
    bind('#ppf-grid-op', 'oninput', (e) => commitData({ gridOpacity: Number(e.target.value) }));
    bind('#ppf-chart-speed', 'oninput', (e) => commitData({ chartDrawSpeed: Number(e.target.value) }));

    bind('#ppf-host-file', 'onchange', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      commitData({
        hostMediaSrc: URL.createObjectURL(file),
        hostMediaType: file.type && file.type.startsWith('video/') ? 'video' : 'image'
      });
    });

    bind('#ppf-ev-file', 'onchange', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      commitData({
        evidenceImageSrc: URL.createObjectURL(file),
        evidenceMode: 'screenshot-image'
      }, { rebuildInspector: true });
    });
  }

  window.getPodcastPipFactcheckDefaultConfig = getDefaultConfig;
  window.tplMountPodcastPipFactcheckStage = tplMountPodcastPipFactcheckStage;
  window.stepPodcastPipFactcheckAnimation = stepPodcastPipFactcheckAnimation;
  window.tplBuildPodcastPipFactcheckInspector = tplBuildPodcastPipFactcheckInspector;
})();
