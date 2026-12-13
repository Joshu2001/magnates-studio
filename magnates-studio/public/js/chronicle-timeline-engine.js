/**
 * 3D Chronicle Timeline Engine
 * Template ID: 'chronicle-timeline'
 *
 * 2.5D/3D perspective documentary timeline with glowing dual-tone playhead track,
 * perspective floor grid, glassmorphic milestone cards with depth-of-field focus,
 * smooth scrub-and-dwell motion, granular Inspector controls (Background, Card Style,
 * Glow & Colors, Typography, Milestones & Images), and Universal Contextual Toolbar support.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'chronicle-timeline';

  const THEMES = {
    'obsidian-cyber': {
      name: 'Obsidian Cyber',
      bgColor: '#060a11',
      bgGlowColor: '#0f233a',
      gridColor: '#7ea8d8',
      cardBgColor: '#121b2b',
      primaryGlowColor: '#38bdf8',
      secondaryGlowColor: '#f59e0b',
      yearColor: '#38bdf8',
      headlineColor: '#f8fafc',
      subtextColor: '#cbd5e1'
    },
    'midnight-violet': {
      name: 'Midnight Violet',
      bgColor: '#080712',
      bgGlowColor: '#1f163b',
      gridColor: '#a78bfa',
      cardBgColor: '#171328',
      primaryGlowColor: '#9b6bff',
      secondaryGlowColor: '#ec4899',
      yearColor: '#c4b5fd',
      headlineColor: '#f8fafc',
      subtextColor: '#cbd5e1'
    },
    'emerald-ledger': {
      name: 'Emerald Ledger',
      bgColor: '#050d0b',
      bgGlowColor: '#0d2b24',
      gridColor: '#6ee7b7',
      cardBgColor: '#0f201c',
      primaryGlowColor: '#10b981',
      secondaryGlowColor: '#38bdf8',
      yearColor: '#34d399',
      headlineColor: '#f8fafc',
      subtextColor: '#cbd5e1'
    },
    'crimson-dossier': {
      name: 'Crimson Dossier',
      bgColor: '#0d0609',
      bgGlowColor: '#2d0f18',
      gridColor: '#fda4af',
      cardBgColor: '#1f1015',
      primaryGlowColor: '#f43f5e',
      secondaryGlowColor: '#f59e0b',
      yearColor: '#fb7185',
      headlineColor: '#fff1f2',
      subtextColor: '#fecdd3'
    }
  };

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg.trim());
  }

  function buildSkyscraperThumbSvg(accentA, accentB, label) {
    const safe = String(label || '').replace(/[<>&"]/g, '');
    return svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="320" height="200">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0b172a"/>
            <stop offset="55%" stop-color="#1e3a5f"/>
            <stop offset="100%" stop-color="#4b3b34"/>
          </linearGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#60a5fa" stop-opacity="0.72"/>
            <stop offset="50%" stop-color="#1e293b" stop-opacity="0.92"/>
            <stop offset="100%" stop-color="#0f172a" stop-opacity="0.98"/>
          </linearGradient>
          <linearGradient id="warmWin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${accentB}"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="url(#sky)"/>
        <!-- Dusk horizon glow -->
        <ellipse cx="160" cy="168" rx="170" ry="38" fill="${accentB}" opacity="0.28"/>
        <!-- Background skyline -->
        <rect x="18" y="96" width="38" height="104" fill="#0f1b2e"/>
        <rect x="60" y="72" width="44" height="128" fill="#16263f"/>
        <rect x="220" y="80" width="42" height="120" fill="#132238"/>
        <rect x="266" y="102" width="36" height="98" fill="#0d1727"/>
        <!-- Main glass tower -->
        <polygon points="108,28 196,18 214,200 108,200" fill="url(#glass)"/>
        <polygon points="196,18 228,36 232,200 214,200" fill="#0b1322"/>
        <!-- Lit glass grid -->
        <g stroke="${accentA}" stroke-opacity="0.35" stroke-width="1">
          <line x1="112" y1="48" x2="198" y2="40"/>
          <line x1="112" y1="68" x2="200" y2="62"/>
          <line x1="112" y1="88" x2="202" y2="84"/>
          <line x1="112" y1="108" x2="204" y2="106"/>
          <line x1="112" y1="128" x2="206" y2="128"/>
          <line x1="112" y1="148" x2="208" y2="150"/>
          <line x1="136" y1="25" x2="138" y2="200"/>
          <line x1="164" y1="22" x2="168" y2="200"/>
        </g>
        <!-- Warm interior lights -->
        <rect x="120" y="54" width="12" height="8" fill="url(#warmWin)" opacity="0.85"/>
        <rect x="144" y="72" width="14" height="8" fill="url(#warmWin)" opacity="0.75"/>
        <rect x="172" y="92" width="14" height="8" fill="url(#warmWin)" opacity="0.8"/>
        <rect x="120" y="114" width="12" height="8" fill="url(#warmWin)" opacity="0.9"/>
        <rect x="144" y="132" width="14" height="8" fill="url(#warmWin)" opacity="0.7"/>
        <rect x="172" y="152" width="14" height="8" fill="url(#warmWin)" opacity="0.85"/>
        <!-- Foreground trees/ground -->
        <rect x="0" y="176" width="320" height="24" fill="#060b14"/>
        <circle cx="44" cy="174" r="14" fill="#0d1b2a"/>
        <circle cx="72" cy="178" r="12" fill="#0f2336"/>
        <circle cx="256" cy="176" r="13" fill="#0d1b2a"/>
        <text x="12" y="192" fill="rgba(255,255,255,0.28)" font-family="Inter, sans-serif" font-size="9" font-weight="600">${safe}</text>
      </svg>
    `);
  }

  function getDefaultConfig() {
    return {
      type: TEMPLATE_ID,
      aspectMode: '16:9',
      theme: 'obsidian-cyber',
      // Background
      bgColor: '#060a11',
      bgGlowColor: '#0f233a',
      bgGlowOpacity: 0.85,
      showGrid: true,
      gridColor: '#7ea8d8',
      gridOpacity: 0.22,
      vignetteStrength: 0.56,
      // Card Style
      cardBgColor: '#121b2b',
      cardOpacity: 0.85,
      cardRadius: 14,
      cardBlur: 12,
      cardTiltDeg: 15,
      cardScale: 1.0,
      dofBlurPx: 0.4,
      // Glow & Track
      primaryGlowColor: '#38bdf8',
      secondaryGlowColor: '#f59e0b',
      glowIntensity: 1.05,
      glowSpread: 28,
      trackTiltDeg: 11.4,
      showRulerTicks: true,
      showPlayheadReticle: true,
      // Text & Typography
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      headlineSize: 26,
      yearColor: '#38bdf8',
      headlineColor: '#f8fafc',
      subtextColor: '#cbd5e1',
      // Motion
      motionMode: 'auto-scrub',
      focusIndex: 2,
      duration: 8.0,
      scrubSpeed: 1.0,
      dwellRatio: 0.45,
      bgZoomAmount: 0.06,
      showParticles: true,
      showFloorReflections: true,
      editingEnabled: true,
      selectedObjectKey: null,
      milestones: [
        {
          id: 'ms-1',
          year: '2012',
          headline: 'SEED & GARAGE',
          subtext: 'INITIAL PROTOTYPE LAUNCH',
          imageSrc: buildSkyscraperThumbSvg('#38bdf8', '#60a5fa', '2012 HQ'),
          dotColor: '#38bdf8'
        },
        {
          id: 'ms-2',
          year: '2016',
          headline: 'SERIES A • $18M',
          subtext: 'FIRST MILLION USERS',
          imageSrc: buildSkyscraperThumbSvg('#fbbf24', '#f59e0b', '2016 CAMPUS'),
          dotColor: '#f59e0b'
        },
        {
          id: 'ms-3',
          year: '2020',
          headline: 'SERIES B • $120M',
          subtext: 'GLOBAL EXPANSION & SCALE',
          imageSrc: buildSkyscraperThumbSvg('#38bdf8', '#f59e0b', '2020 TOWER'),
          dotColor: '#38bdf8'
        },
        {
          id: 'ms-4',
          year: '2024',
          headline: 'IPO & $4.2B CAP',
          subtext: 'WORLDWIDE MARKET LEADER',
          imageSrc: buildSkyscraperThumbSvg('#38bdf8', '#34d399', '2024 GLOBAL'),
          dotColor: '#38bdf8'
        }
      ]
    };
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || '#38bdf8').replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function mergeConfig(raw) {
    const def = getDefaultConfig();
    const out = Object.assign({}, def, raw || {});
    if (Array.isArray(raw && raw.milestones) && raw.milestones.length > 0) {
      out.milestones = raw.milestones.map((m, idx) => Object.assign({}, def.milestones[idx % def.milestones.length], m));
    } else {
      out.milestones = def.milestones;
    }
    return out;
  }

  function computeActiveFloatIndex(cfg, localSceneT) {
    const n = Math.max(1, cfg.milestones.length);
    if (cfg.motionMode === 'focus-milestone') {
      return clamp(Number(cfg.focusIndex) || 0, 0, n - 1);
    }
    const dur = Math.max(1.5, Number(cfg.duration) || 8.0);
    const speed = Math.max(0.25, Number(cfg.scrubSpeed) || 1.0);
    const t = ((Number(localSceneT) || 0) * speed) % dur;
    const norm = t / dur; // 0..1 across full loop
    if (n === 1) return 0;

    // Map 0..1 to milestone stops with dwell plateaus
    const segments = n - 1;
    const dwell = clamp(Number(cfg.dwellRatio) || 0.45, 0, 0.8);
    const segSpan = 1 / n;
    const slot = Math.min(n - 1, Math.floor(norm * n));
    const localInSlot = (norm - slot * segSpan) / segSpan; // 0..1 within this milestone slot

    if (slot >= n - 1) {
      // Final milestone holds, then smoothly wraps or stays
      return n - 1;
    }
    if (localInSlot <= dwell) {
      return slot;
    }
    const moveT = (localInSlot - dwell) / Math.max(0.01, 1 - dwell);
    return slot + easeInOutCubic(clamp(moveT, 0, 1));
  }

  function getTrackPoint(w, h, u, tiltDeg, isVertical, camPanU, zoomScale) {
    // u in [0, 1] along the 3D-angled horizontal timeline track edge-to-edge
    const pan = Number(camPanU) || 0;
    const zoom = Number(zoomScale) || 1.0;
    const shiftedU = 0.5 + (u + pan - 0.5) * zoom;
    const xStart = isVertical ? w * 0.04 : 0;
    const xEnd = isVertical ? w * 0.96 : w;
    const x = xStart + (xEnd - xStart) * shiftedU;
    const centerY = isVertical ? h * 0.65 : h * 0.655;
    const rad = (Number(tiltDeg) || 11.4) * (Math.PI / 180);
    const dy = (shiftedU - 0.5) * (xEnd - xStart) * Math.tan(rad) * 0.96;
    const y = centerY + dy * zoom;
    const perspScale = (0.76 + 0.42 * u) * zoom;
    return { x, y, perspScale };
  }

  function getMilestoneUs(n) {
    if (n <= 1) return [0.5];
    if (n === 4) return [0.135, 0.275, 0.50, 0.82];
    return Array.from({ length: n }, (_, idx) => 0.12 + Math.pow(idx / (n - 1), 1.18) * 0.72);
  }

  function renderCanvasLayer(canvas, cfg, activeFloatIdx, animTime) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.round(rect.width || 1280));
    const h = Math.max(200, Math.round(rect.height || 720));
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.scale(dpr, dpr);

    const isVertical = cfg.aspectMode === '9:16' || h > w * 1.1;
    const glowMul = clamp(Number(cfg.glowIntensity) || 1.0, 0, 2.5);
    const cPrimary = cfg.primaryGlowColor || '#38bdf8';
    const cSecondary = cfg.secondaryGlowColor || '#f59e0b';
    const tSec = Number(animTime) || 0;
    const zoomAmt = clamp(Number(cfg.bgZoomAmount) != null ? Number(cfg.bgZoomAmount) : 0.06, 0, 0.25);
    const zoomScale = 1.0 + zoomAmt * (0.5 - 0.5 * Math.cos(tSec * 0.75));

    // 1. Deep obsidian radial background with subtle slow breathing zoom
    ctx.fillStyle = cfg.bgColor || '#060a11';
    ctx.fillRect(0, 0, w, h);

    const bgGrad = ctx.createRadialGradient(
      w * 0.48, h * 0.42, w * 0.04 * zoomScale,
      w * 0.48, h * 0.46, w * 0.68 * zoomScale
    );
    bgGrad.addColorStop(0, hexToRgba(cfg.bgGlowColor || '#0f233a', clamp(cfg.bgGlowOpacity, 0, 1) * 0.92));
    bgGrad.addColorStop(0.55, hexToRgba(cfg.bgGlowColor || '#0f233a', clamp(cfg.bgGlowOpacity, 0, 1) * 0.30));
    bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Perspective 3D Floor Grid (slowly zooming in depth)
    if (cfg.showGrid !== false) {
      const horizonY = h * 0.46;
      const vpX = w * 0.44;
      const gOpacity = clamp(Number(cfg.gridOpacity) || 0.22, 0, 0.6);
      const gColor = cfg.gridColor || '#7ea8d8';

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      // Atmospheric horizon mist for stronger 3D depth separation
      const mist = ctx.createLinearGradient(0, horizonY, 0, horizonY + h * 0.14);
      mist.addColorStop(0, hexToRgba(cfg.bgGlowColor || '#0f233a', 0.35));
      mist.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, horizonY, w, h * 0.14);

      const numRays = 20;
      for (let i = -numRays; i <= numRays; i++) {
        const bx = vpX + i * (w * 0.14) * zoomScale;
        const grad = ctx.createLinearGradient(vpX, horizonY, bx, h);
        grad.addColorStop(0, hexToRgba(gColor, 0));
        grad.addColorStop(0.25, hexToRgba(gColor, gOpacity * 0.45));
        grad.addColorStop(1, hexToRgba(gColor, gOpacity * 0.95));
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vpX, horizonY);
        ctx.lineTo(bx, h);
        ctx.stroke();
      }

      const rows = 11;
      const rowPhase = (tSec * 0.12) % 1;
      for (let r = 1; r <= rows; r++) {
        const p = Math.pow((r + rowPhase * 0.35) / rows, 1.85);
        if (p > 1.05) continue;
        const ry = horizonY + p * (h - horizonY);
        ctx.strokeStyle = hexToRgba(gColor, gOpacity * (0.14 + 0.82 * p));
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, ry);
        ctx.lineTo(w, ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Floating 3D atmospheric dust particles
    if (cfg.showParticles !== false) {
      ctx.save();
      for (let i = 0; i < 22; i++) {
        const seed = i * 137.508;
        const px = ((seed * 19.3 + tSec * (8 + (i % 5) * 3)) % (w + 40)) - 20;
        const py = ((seed * 7.7 + Math.sin(tSec * 0.6 + i) * 18) % (h * 0.72)) + h * 0.08;
        const pr = 0.8 + (i % 3) * 0.65;
        const pAlpha = 0.14 + 0.22 * (0.5 + 0.5 * Math.sin(tSec * 1.4 + i));
        ctx.fillStyle = hexToRgba(i % 4 === 0 ? cSecondary : cPrimary, pAlpha);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Timeline Track Baseline & Ruler Ticks with gentle camera pan so edge cards never clip
    const n = cfg.milestones.length;
    const msUs = getMilestoneUs(n);

    const activeIdxFloor = Math.floor(activeFloatIdx);
    const activeIdxCeil = Math.min(n - 1, activeIdxFloor + 1);
    const frac = activeFloatIdx - activeIdxFloor;
    const playheadU = msUs[activeIdxFloor] + (msUs[activeIdxCeil] - msUs[activeIdxFloor]) * frac;
    const camPanU = (0.50 - playheadU) * 0.24;

    const pStart = getTrackPoint(w, h, -0.15, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
    const pEnd = getTrackPoint(w, h, 1.15, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
    const pPlay = getTrackPoint(w, h, playheadU, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);

    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(pStart.x, pStart.y);
    ctx.lineTo(pEnd.x, pEnd.y);
    ctx.stroke();

    if (cfg.showRulerTicks !== false) {
      const tickCount = isVertical ? 64 : 130;
      for (let i = 0; i <= tickCount; i++) {
        const u = -0.08 + (i / tickCount) * 1.16;
        const pt = getTrackPoint(w, h, u, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
        const dist = Math.abs(u - playheadU);
        const nearBoost = Math.max(0, 1 - dist / 0.16);
        const isMajor = i % 5 === 0;
        const tickH = (isMajor ? 9 : 5) * pt.perspScale;
        ctx.strokeStyle = hexToRgba('#cbd5e1', 0.16 + nearBoost * 0.45);
        ctx.lineWidth = isMajor ? 1.2 : 0.9;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y + 3);
        ctx.lineTo(pt.x, pt.y + 3 + tickH);
        ctx.stroke();
      }
    }

    // 4. Dual-Tone Track Glow Beam
    if (glowMul > 0.02) {
      ctx.globalCompositeOperation = 'lighter';
      const leftStartU = playheadU - 0.32;
      const pLeftGlow = getTrackPoint(w, h, leftStartU, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
      const cyanBeam = ctx.createLinearGradient(pLeftGlow.x, pLeftGlow.y, pPlay.x, pPlay.y);
      cyanBeam.addColorStop(0, 'rgba(0,0,0,0)');
      cyanBeam.addColorStop(0.5, hexToRgba(cPrimary, 0.55 * glowMul));
      cyanBeam.addColorStop(1, hexToRgba(cPrimary, 1.0 * glowMul));
      ctx.strokeStyle = cyanBeam;
      ctx.lineWidth = 5.5 * glowMul;
      ctx.beginPath();
      ctx.moveTo(pLeftGlow.x, pLeftGlow.y);
      ctx.lineTo(pPlay.x, pPlay.y);
      ctx.stroke();

      const rightEndU = playheadU + 0.32;
      const pRightGlow = getTrackPoint(w, h, rightEndU, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
      const amberBeam = ctx.createLinearGradient(pPlay.x, pPlay.y, pRightGlow.x, pRightGlow.y);
      amberBeam.addColorStop(0, hexToRgba(cSecondary, 0.98 * glowMul));
      amberBeam.addColorStop(0.48, hexToRgba(cSecondary, 0.50 * glowMul));
      amberBeam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.strokeStyle = amberBeam;
      ctx.lineWidth = 5.2 * glowMul;
      ctx.beginPath();
      ctx.moveTo(pPlay.x, pPlay.y);
      ctx.lineTo(pRightGlow.x, pRightGlow.y);
      ctx.stroke();

      const floorBloom = ctx.createRadialGradient(pPlay.x, pPlay.y + 18, 2, pPlay.x, pPlay.y + 18, 165);
      floorBloom.addColorStop(0, hexToRgba(cPrimary, 0.32 * glowMul));
      floorBloom.addColorStop(0.38, hexToRgba(cSecondary, 0.14 * glowMul));
      floorBloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = floorBloom;
      ctx.fillRect(pPlay.x - 180, pPlay.y - 60, 360, 220);

      // Glossy floor light-streak reflection directly under active playhead
      if (cfg.showFloorReflections !== false) {
        const streakGrad = ctx.createLinearGradient(pPlay.x, pPlay.y + 6, pPlay.x, pPlay.y + 115);
        streakGrad.addColorStop(0, hexToRgba(cPrimary, 0.34 * glowMul));
        streakGrad.addColorStop(0.5, hexToRgba(cSecondary, 0.12 * glowMul));
        streakGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = streakGrad;
        ctx.beginPath();
        ctx.ellipse(pPlay.x, pPlay.y + 62, 22, 54, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const beamTopY = pPlay.y - (isVertical ? 64 : 74);
      const vBeam = ctx.createLinearGradient(pPlay.x, pPlay.y, pPlay.x, beamTopY);
      vBeam.addColorStop(0, hexToRgba('#ffffff', 0.9 * glowMul));
      vBeam.addColorStop(0.35, hexToRgba(cPrimary, 0.72 * glowMul));
      vBeam.addColorStop(1, hexToRgba(cPrimary, 0));
      ctx.strokeStyle = vBeam;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(pPlay.x, pPlay.y);
      ctx.lineTo(pPlay.x, beamTopY);
      ctx.stroke();

      ctx.globalCompositeOperation = 'source-over';
    }

    // 5. Milestone Nodes, Stem Lines & Glossy Floor Reflections
    cfg.milestones.forEach((ms, idx) => {
      const u = msUs[idx];
      const pt = getTrackPoint(w, h, u, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
      const dist = Math.abs(idx - activeFloatIdx);
      const isFocused = dist < 0.35;
      const stemH = isFocused ? (isVertical ? 52 : 56) : (56 * pt.perspScale);

      ctx.strokeStyle = isFocused
        ? hexToRgba(cPrimary, 0.75)
        : 'rgba(148, 163, 184, 0.38)';
      ctx.lineWidth = isFocused ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x, pt.y - stemH);
      ctx.stroke();

      const nodeColor = isFocused ? '#ffffff' : (ms.dotColor || cPrimary);
      const glowR = isFocused ? 22 : 13;
      const nGlow = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, glowR);
      nGlow.addColorStop(0, hexToRgba(nodeColor, 0.95));
      nGlow.addColorStop(0.4, hexToRgba(isFocused ? cPrimary : (ms.dotColor || cPrimary), 0.55 * glowMul));
      nGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nGlow;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, glowR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isFocused ? '#ffffff' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isFocused ? 5.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();

      const yrFontSize = Math.round((isFocused ? 27 : 19) * pt.perspScale * (isVertical ? 0.85 : 1));
      const yrY = pt.y + (isFocused ? 25 : 20);
      ctx.font = `800 ${yrFontSize}px ${cfg.fontFamily || 'Inter, sans-serif'}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      if (isFocused) {
        ctx.shadowColor = hexToRgba(cPrimary, 0.85 * glowMul);
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#e0f2fe';
      } else {
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
      }
      ctx.fillText(ms.year || '', pt.x, yrY);
      ctx.shadowBlur = 0;

      // Mirrored glossy floor reflection of the year label
      if (cfg.showFloorReflections !== false) {
        ctx.save();
        ctx.translate(pt.x, yrY + yrFontSize * 1.38);
        ctx.scale(1, -0.52);
        ctx.globalAlpha = isFocused ? 0.24 : 0.13;
        ctx.fillStyle = isFocused ? cPrimary : '#94a3b8';
        ctx.fillText(ms.year || '', 0, 0);
        ctx.restore();
      }
    });

    // 6. Active Playhead Reticle Bracket [ ]
    if (cfg.showPlayheadReticle !== false) {
      const rSize = 14;
      const arm = 5;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.88)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(pPlay.x - rSize, pPlay.y - rSize + arm);
      ctx.lineTo(pPlay.x - rSize, pPlay.y - rSize);
      ctx.lineTo(pPlay.x - rSize + arm, pPlay.y - rSize);
      ctx.moveTo(pPlay.x + rSize - arm, pPlay.y - rSize);
      ctx.lineTo(pPlay.x + rSize, pPlay.y - rSize);
      ctx.lineTo(pPlay.x + rSize, pPlay.y - rSize + arm);
      ctx.moveTo(pPlay.x - rSize, pPlay.y + rSize - arm);
      ctx.lineTo(pPlay.x - rSize, pPlay.y + rSize);
      ctx.lineTo(pPlay.x - rSize + arm, pPlay.y + rSize);
      ctx.moveTo(pPlay.x + rSize - arm, pPlay.y + rSize);
      ctx.lineTo(pPlay.x + rSize, pPlay.y + rSize);
      ctx.lineTo(pPlay.x + rSize, pPlay.y + rSize - arm);
      ctx.stroke();
    }

    // 7. Cinematic Vignette
    const vig = clamp(Number(cfg.vignetteStrength) || 0.56, 0, 1);
    if (vig > 0.01) {
      const vigGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.25, w * 0.5, h * 0.5, w * 0.72);
      vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vigGrad.addColorStop(1, `rgba(2, 4, 8, ${vig * 0.85})`);
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
    return { w, h, msUs, isVertical, camPanU, zoomScale };
  }

  function updateDomCards(stageRoot, cfg, activeFloatIdx, metrics) {
    if (!stageRoot || !metrics) return;
    const { w, h, msUs, isVertical, camPanU, zoomScale } = metrics;
    const cardsLayer = stageRoot.querySelector('.ct-cards-layer');
    if (!cardsLayer) return;

    const cPrimary = cfg.primaryGlowColor || '#38bdf8';
    const cSecondary = cfg.secondaryGlowColor || '#f59e0b';
    const glowMul = clamp(Number(cfg.glowIntensity) || 1.0, 0, 2.5);
    const glowSpread = clamp(Number(cfg.glowSpread) || 26, 0, 60);
    const dofMax = clamp(Number(cfg.dofBlurPx) || 1.6, 0, 6);
    const cardScale = clamp(Number(cfg.cardScale) || 1.0, 0.65, 1.4);

    cfg.milestones.forEach((ms, idx) => {
      const cardEl = cardsLayer.querySelector(`.ct-card[data-idx="${idx}"]`);
      if (!cardEl) return;

      const u = msUs[idx];
      const pt = getTrackPoint(w, h, u, cfg.trackTiltDeg, isVertical, camPanU, zoomScale);
      const dist = Math.abs(idx - activeFloatIdx);
      const focusWeight = clamp(1 - dist * 1.15, 0, 1); // 1 when active, 0 when inactive

      // Interpolate card dimensions & position
      const baseW = (isVertical ? 124 : 142) + focusWeight * (isVertical ? 150 : 192);
      const baseH = (isVertical ? 70 : 84) + focusWeight * (isVertical ? 115 : 144);
      const cw = baseW * pt.perspScale * cardScale;
      const ch = baseH * pt.perspScale * cardScale;

      const stemH = focusWeight > 0.5 ? (isVertical ? 52 : 56) : (56 * pt.perspScale);
      const left = clamp(pt.x - cw * 0.5, 14, Math.max(14, w - cw - 14));
      const top = pt.y - stemH - ch;

      const blurPx = (1 - focusWeight) * dofMax * (dist > 1.2 ? 1.0 : 0.45);
      const opacity = 0.58 + focusWeight * 0.42;
      const zIdx = Math.round(10 + focusWeight * 40);

      cardEl.style.left = `${left.toFixed(1)}px`;
      cardEl.style.top = `${top.toFixed(1)}px`;
      cardEl.style.width = `${cw.toFixed(1)}px`;
      cardEl.style.height = `${ch.toFixed(1)}px`;
      cardEl.style.zIndex = String(zIdx);
      cardEl.style.opacity = opacity.toFixed(3);
      cardEl.style.borderRadius = `${Number(cfg.cardRadius) || 14}px`;
      cardEl.style.backdropFilter = `blur(${Number(cfg.cardBlur) || 12}px)`;
      cardEl.style.webkitBackdropFilter = `blur(${Number(cfg.cardBlur) || 12}px)`;
      cardEl.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      cardEl.style.transform = `perspective(1000px) rotateY(${Number(cfg.cardTiltDeg) != null ? Number(cfg.cardTiltDeg) : 14}deg)`;
      cardEl.style.fontFamily = cfg.fontFamily || "'Inter', sans-serif";

      if (focusWeight > 0.45) {
        cardEl.classList.add('is-active');
        cardEl.style.background = `linear-gradient(135deg, ${hexToRgba(cfg.cardBgColor || '#121b2b', clamp(cfg.cardOpacity, 0.2, 1))}, ${hexToRgba('#090e18', clamp(cfg.cardOpacity, 0.2, 1) + 0.06)})`;
        cardEl.style.border = `1.5px solid ${hexToRgba(cPrimary, 0.55)}`;
        cardEl.style.boxShadow = [
          `-${Math.round(glowSpread * 0.35)}px 0 ${Math.round(glowSpread * glowMul)}px ${hexToRgba(cPrimary, 0.38 * glowMul)}`,
          `${Math.round(glowSpread * 0.35)}px 0 ${Math.round(glowSpread * glowMul)}px ${hexToRgba(cSecondary, 0.30 * glowMul)}`,
          `0 22px 48px rgba(0, 0, 0, 0.65)`,
          `inset 0 1px 0 rgba(255, 255, 255, 0.16)`
        ].join(', ');
      } else {
        cardEl.classList.remove('is-active');
        cardEl.style.background = hexToRgba(cfg.cardBgColor || '#121b2b', clamp(cfg.cardOpacity, 0.2, 1) * 0.72);
        cardEl.style.border = '1px solid rgba(148, 163, 184, 0.25)';
        cardEl.style.boxShadow = '0 10px 24px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.08)';
      }

      const activeBody = cardEl.querySelector('.ct-card-active-body');
      const compactBody = cardEl.querySelector('.ct-card-compact-body');
      if (activeBody && compactBody) {
        const showFull = focusWeight > 0.45;
        activeBody.style.display = showFull ? 'flex' : 'none';
        compactBody.style.display = showFull ? 'none' : 'flex';
      }

      // Dynamic colors & typography inside active body
      const yrEl = cardEl.querySelector('.ct-card-year');
      const hlEl = cardEl.querySelector('.ct-card-headline');
      const subEl = cardEl.querySelector('.ct-card-subtext');
      const miniFill = cardEl.querySelector('.ct-mini-bar-fill');
      if (yrEl) yrEl.style.color = cfg.yearColor || cPrimary;
      if (hlEl) {
        hlEl.style.color = cfg.headlineColor || '#f8fafc';
        hlEl.style.fontSize = `${Math.round((Number(cfg.headlineSize) || 27) * pt.perspScale * (isVertical ? 0.78 : 1))}px`;
      }
      if (subEl) subEl.style.color = cfg.subtextColor || '#cbd5e1';
      if (miniFill) {
        miniFill.style.background = `linear-gradient(90deg, ${cPrimary}, ${cSecondary})`;
      }
    });
  }

  function bindToolbarSelection(stageRoot, cfg) {
    if (!stageRoot || cfg.editingEnabled === false) return;
    stageRoot.querySelectorAll('.ct-card').forEach((cardEl) => {
      cardEl.addEventListener('click', (e) => {
        e.stopPropagation();
        const idx = Number(cardEl.dataset.idx);
        const ms = cfg.milestones[idx];
        if (!ms) return;
        if (window.RegaarderContextualToolbar && typeof window.RegaarderContextualToolbar.selectObject === 'function') {
          window.RegaarderContextualToolbar.selectObject({
            key: `ct-card-${idx}`,
            label: `${ms.year} Milestone Card`,
            variant: 'media',
            element: cardEl,
            onReplaceMedia: () => {
              const fileInput = document.querySelector(`.ct-ms-file[data-idx="${idx}"]`);
              if (fileInput) fileInput.click();
            },
            onColorChange: (hex) => {
              if (typeof window.tplSetContextualData === 'function') {
                const live = mergeConfig(window.tplGetContextualData(TEMPLATE_ID));
                live.primaryGlowColor = hex;
                live.yearColor = hex;
                window.tplSetContextualData(TEMPLATE_ID, live);
              }
            }
          });
        }
      });
    });
  }

  let livePreviewRafId = null;
  let lastExternalStepMs = 0;

  function startLivePreviewLoop(stage) {
    if (livePreviewRafId) {
      cancelAnimationFrame(livePreviewRafId);
      livePreviewRafId = null;
    }
    const startMs = performance.now();
    function tick(now) {
      const root = stage && stage.querySelector('#ct-stage-root');
      if (!root || !document.body.contains(root)) {
        livePreviewRafId = null;
        return;
      }
      // Yield to external timeline playback if it stepped within the last 120ms
      if (now - lastExternalStepMs > 120) {
        const liveCfg = (typeof window.tplGetContextualData === 'function')
          ? mergeConfig(window.tplGetContextualData(TEMPLATE_ID))
          : (root.__ctConfig || getDefaultConfig());
        const elapsedSec = (now - startMs) / 1000;
        const activeFloatIdx = computeActiveFloatIndex(liveCfg, elapsedSec);
        const canvas = root.querySelector('.ct-bg-canvas');
        const metrics = renderCanvasLayer(canvas, liveCfg, activeFloatIdx, elapsedSec);
        updateDomCards(root, liveCfg, activeFloatIdx, metrics);
      }
      livePreviewRafId = requestAnimationFrame(tick);
    }
    livePreviewRafId = requestAnimationFrame(tick);
  }

  function tplMountChronicleTimelineStage(stage, rawData) {
    if (!stage) return;
    const cfg = mergeConfig(rawData);
    const isVertical = cfg.aspectMode === '9:16';

    stage.innerHTML = '';
    const root = document.createElement('div');
    root.id = 'ct-stage-root';
    root.style.cssText = [
      'position:relative',
      'width:100%',
      'height:100%',
      'overflow:hidden',
      `background:${cfg.bgColor || '#060a11'}`,
      'user-select:none'
    ].join(';');

    if (isVertical) {
      root.style.aspectRatio = '9 / 16';
      root.style.maxHeight = '100%';
      root.style.margin = '0 auto';
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'ct-bg-canvas';
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
    root.appendChild(canvas);

    const cardsLayer = document.createElement('div');
    cardsLayer.className = 'ct-cards-layer';
    cardsLayer.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';

    cfg.milestones.forEach((ms, idx) => {
      const card = document.createElement('div');
      card.className = 'ct-card';
      card.dataset.idx = String(idx);
      card.style.cssText = [
        'position:absolute',
        'box-sizing:border-box',
        'cursor:pointer',
        'overflow:hidden',
        'transition:box-shadow 0.22s ease'
      ].join(';');

      card.innerHTML = `
        <div class="ct-glass-sheen" style="position:absolute;inset:0;background:linear-gradient(125deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 38%, rgba(255,255,255,0) 60%);pointer-events:none;"></div>
        <div class="ct-card-compact-body" style="position:relative;z-index:2;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
          <span style="font-size:25px;font-weight:700;color:rgba(241,245,249,0.92);letter-spacing:0.5px;">${escapeHtml(ms.year)}</span>
        </div>
        <div class="ct-card-active-body" style="position:relative;z-index:2;width:100%;height:100%;display:none;flex-direction:column;justify-content:space-between;padding:18px 22px;box-sizing:border-box;">
          <div style="display:flex;flex-direction:column;gap:3px;">
            <div class="ct-card-year" style="font-size:17px;font-weight:700;letter-spacing:0.6px;">${escapeHtml(ms.year)}</div>
            <div class="ct-card-headline" style="font-size:26px;font-weight:800;line-height:1.12;letter-spacing:-0.4px;text-transform:uppercase;white-space:nowrap;">${escapeHtml(ms.headline)}</div>
          </div>
          <div style="display:flex;align-items:center;gap:14px;margin-top:8px;flex:1;min-height:0;">
            <div style="width:44%;height:86%;min-height:68px;border-radius:6px;overflow:hidden;border:1px solid rgba(255,255,255,0.16);background:#0b1220;flex-shrink:0;">
              <img src="${escapeHtml(ms.imageSrc)}" alt="${escapeHtml(ms.year)}" style="width:100%;height:100%;object-fit:cover;display:block;" />
            </div>
            <div style="display:flex;flex-direction:column;justify-content:space-between;height:78%;flex:1;min-width:0;">
              <div class="ct-card-subtext" style="font-size:11.5px;font-weight:600;line-height:1.35;letter-spacing:0.5px;text-transform:uppercase;opacity:0.9;">${escapeHtml(ms.subtext)}</div>
              <div style="position:relative;width:100%;height:10px;display:flex;align-items:center;">
                <div style="width:100%;height:1.5px;background:rgba(148,163,184,0.35);position:relative;">
                  <div class="ct-mini-bar-fill" style="position:absolute;left:35%;top:-1px;width:42%;height:3.5px;border-radius:2px;"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      cardsLayer.appendChild(card);
    });

    root.appendChild(cardsLayer);
    stage.appendChild(root);

    bindToolbarSelection(root, cfg);
    root.__ctConfig = cfg;
    const activeFloatIdx = computeActiveFloatIndex(cfg, 4.1);
    const metrics = renderCanvasLayer(canvas, cfg, activeFloatIdx, 0);
    updateDomCards(root, cfg, activeFloatIdx, metrics);
    startLivePreviewLoop(stage);
  }

  function stepChronicleTimelineAnimation(stage, tplId, localSceneT, rawData) {
    if (!stage) return;
    const root = stage.querySelector('#ct-stage-root');
    if (!root) {
      tplMountChronicleTimelineStage(stage, rawData);
      return;
    }
    lastExternalStepMs = performance.now();
    const cfg = mergeConfig(rawData);
    root.__ctConfig = cfg;
    const canvas = root.querySelector('.ct-bg-canvas');
    const activeFloatIdx = computeActiveFloatIndex(cfg, localSceneT);
    const metrics = renderCanvasLayer(canvas, cfg, activeFloatIdx, localSceneT);
    updateDomCards(root, cfg, activeFloatIdx, metrics);
  }

  function tplBuildChronicleTimelineInspector(container, rawData) {
    if (!container) return;
    const cfg = mergeConfig(rawData);

    function getLiveData() {
      if (typeof window.tplGetContextualData === 'function') {
        return mergeConfig(window.tplGetContextualData(TEMPLATE_ID));
      }
      return mergeConfig(cfg);
    }

    function commitData(patch, opts) {
      const next = Object.assign(getLiveData(), patch || {});
      if (typeof window.tplSetContextualData === 'function') {
        window.tplSetContextualData(TEMPLATE_ID, next);
      }
      // Sync visible controls in-place (even if shell moved inspector into panes.content)
      const rootScope = container.closest('.rg-inspector-shell') || document;
      const syncVal = (sel, val) => {
        const el = rootScope.querySelector(sel);
        if (el && val !== undefined) el.value = val;
      };
      syncVal('#ct-glow-primary', next.primaryGlowColor);
      syncVal('#ct-glow-secondary', next.secondaryGlowColor);
      syncVal('#ct-bg-color', next.bgColor);
      syncVal('#ct-grid-color', next.gridColor);
      syncVal('#ct-card-bg', next.cardBgColor);
      syncVal('#ct-headline-color', next.headlineColor);

      const stage = document.getElementById('tpl-modal-preview-stage');
      if (stage) {
        if (opts && opts.remount) {
          tplMountChronicleTimelineStage(stage, next);
        } else {
          const previewT = next.motionMode === 'focus-milestone' ? 0 : 4.1;
          const root = stage.querySelector('#ct-stage-root');
          if (root) {
            const canvas = root.querySelector('.ct-bg-canvas');
            const activeFloatIdx = computeActiveFloatIndex(next, previewT);
            const metrics = renderCanvasLayer(canvas, next, activeFloatIdx, previewT);
            updateDomCards(root, next, activeFloatIdx, metrics);
          }
        }
      }
      if (opts && opts.rebuildInspector && container.isConnected && container.querySelector('#ct-theme')) {
        tplBuildChronicleTimelineInspector(container, next);
      }
    }

    let milestonesHtml = '';
    cfg.milestones.forEach((ms, i) => {
      milestonesHtml += `
        <div style="background:rgba(18,22,36,0.9); border:1px solid rgba(59,42,95,0.75); border-radius:10px; padding:10px; display:flex; flex-direction:column; gap:7px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <span style="font-size:11.5px; font-weight:700; color:#f3effe;">Milestone ${i + 1}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <label style="font-size:11px; color:#c4b5fd; cursor:pointer; background:rgba(130,60,240,0.22); border:1px solid rgba(155,107,255,0.4); padding:3px 8px; border-radius:6px;">
                Replace Image
                <input type="file" accept="image/*" class="ct-ms-file" data-idx="${i}" style="display:none;" />
              </label>
              ${cfg.milestones.length > 2 ? `<button type="button" class="ct-ms-remove" data-idx="${i}" style="background:rgba(239,68,68,0.16); color:#f87171; border:1px solid rgba(239,68,68,0.35); border-radius:6px; padding:3px 7px; font-size:11px; cursor:pointer;">✕</button>` : ''}
            </div>
          </div>
          <div style="display:grid; grid-template-columns:80px 1fr; gap:6px;">
            <input type="text" class="ct-ms-year" data-idx="${i}" value="${escapeHtml(ms.year)}" placeholder="Year"
              style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:6px; padding:6px 8px; color:#38bdf8; font-weight:700; font-size:12px;" />
            <input type="text" class="ct-ms-headline" data-idx="${i}" value="${escapeHtml(ms.headline)}" placeholder="Headline"
              style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:6px; padding:6px 8px; color:#f8fafc; font-size:12px;" />
          </div>
          <input type="text" class="ct-ms-subtext" data-idx="${i}" value="${escapeHtml(ms.subtext)}" placeholder="Sub-caption"
            style="width:100%; box-sizing:border-box; background:#0d0d14; border:1px solid #3b2a5f; border-radius:6px; padding:6px 8px; color:#cbd5e1; font-size:11.5px;" />
        </div>
      `;
    });

    container.innerHTML = `
      <div class="rg-custom-layer-inspector" style="display:flex; flex-direction:column; gap:12px; width:100%; color:#f3effe;">
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div>
            <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Layout Aspect</label>
            <select id="ct-aspect" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="16:9" ${cfg.aspectMode === '16:9' ? 'selected' : ''}>16:9 Widescreen</option>
              <option value="9:16" ${cfg.aspectMode === '9:16' ? 'selected' : ''}>9:16 Vertical</option>
            </select>
          </div>
          <div>
            <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Theme Preset</label>
            <select id="ct-theme" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="obsidian-cyber" ${cfg.theme === 'obsidian-cyber' ? 'selected' : ''}>Obsidian Cyber</option>
              <option value="midnight-violet" ${cfg.theme === 'midnight-violet' ? 'selected' : ''}>Midnight Violet</option>
              <option value="emerald-ledger" ${cfg.theme === 'emerald-ledger' ? 'selected' : ''}>Emerald Ledger</option>
              <option value="crimson-dossier" ${cfg.theme === 'crimson-dossier' ? 'selected' : ''}>Crimson Dossier</option>
            </select>
          </div>
        </div>

        <details open style="background:rgba(16,18,28,0.75); border:1px solid rgba(59,42,95,0.6); border-radius:10px; padding:9px 10px;">
          <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#e2e8f0;">Glow &amp; Track Colors</summary>
          <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; justify-content:space-between;">
                Primary Glow
                <input type="color" id="ct-glow-primary" value="${cfg.primaryGlowColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
              </label>
              <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; justify-content:space-between;">
                Secondary Glow
                <input type="color" id="ct-glow-secondary" value="${cfg.secondaryGlowColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
              </label>
            </div>
            <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
              <span>Glow Intensity</span><span>${Number(cfg.glowIntensity).toFixed(1)}x</span>
            </label>
            <input type="range" id="ct-glow-intensity" min="0" max="2.2" step="0.1" value="${cfg.glowIntensity}" style="width:100%;" />
            <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
              <span>Track 3D Slope</span><span>${cfg.trackTiltDeg}°</span>
            </label>
            <input type="range" id="ct-track-tilt" min="-15" max="15" step="0.5" value="${cfg.trackTiltDeg}" style="width:100%;" />
          </div>
        </details>

        <details style="background:rgba(16,18,28,0.75); border:1px solid rgba(59,42,95,0.6); border-radius:10px; padding:9px 10px;">
          <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#e2e8f0;">Background &amp; Floor Grid</summary>
          <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; justify-content:space-between;">
                Stage BG
                <input type="color" id="ct-bg-color" value="${cfg.bgColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
              </label>
              <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; justify-content:space-between;">
                Grid Color
                <input type="color" id="ct-grid-color" value="${cfg.gridColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
              </label>
            </div>
            <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; gap:6px;">
              <input type="checkbox" id="ct-show-grid" ${cfg.showGrid !== false ? 'checked' : ''} /> Show Perspective Floor Grid
            </label>
            <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
              <span>Grid Opacity</span><span>${Math.round(cfg.gridOpacity * 100)}%</span>
            </label>
            <input type="range" id="ct-grid-opacity" min="0" max="0.5" step="0.02" value="${cfg.gridOpacity}" style="width:100%;" />
          </div>
        </details>

        <details style="background:rgba(16,18,28,0.75); border:1px solid rgba(59,42,95,0.6); border-radius:10px; padding:9px 10px;">
          <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#e2e8f0;">Card Style &amp; Typography</summary>
          <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
              <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; justify-content:space-between;">
                Card Glass
                <input type="color" id="ct-card-bg" value="${cfg.cardBgColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
              </label>
              <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; justify-content:space-between;">
                Headline Text
                <input type="color" id="ct-headline-color" value="${cfg.headlineColor}" style="width:28px; height:22px; border:none; background:none; cursor:pointer;" />
              </label>
            </div>
            <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
              <span>Card Opacity</span><span>${Math.round(cfg.cardOpacity * 100)}%</span>
            </label>
            <input type="range" id="ct-card-opacity" min="0.25" max="1" step="0.03" value="${cfg.cardOpacity}" style="width:100%;" />
            <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
              <span>Card 3D Tilt</span><span>${cfg.cardTiltDeg}°</span>
            </label>
            <input type="range" id="ct-card-tilt" min="-20" max="20" step="1" value="${cfg.cardTiltDeg}" style="width:100%;" />
            <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
              <span>Depth-of-Field Blur</span><span>${cfg.dofBlurPx}px</span>
            </label>
            <input type="range" id="ct-dof-blur" min="0" max="5" step="0.2" value="${cfg.dofBlurPx}" style="width:100%;" />
          </div>
        </details>

        <details style="background:rgba(16,18,28,0.75); border:1px solid rgba(59,42,95,0.6); border-radius:10px; padding:9px 10px;">
          <summary style="cursor:pointer; font-size:12px; font-weight:700; color:#e2e8f0;">Motion &amp; Scrub</summary>
          <div style="display:flex; flex-direction:column; gap:8px; margin-top:8px;">
            <select id="ct-motion-mode" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
              <option value="auto-scrub" ${cfg.motionMode === 'auto-scrub' ? 'selected' : ''}>Auto-Scrub Timeline</option>
              <option value="focus-milestone" ${cfg.motionMode === 'focus-milestone' ? 'selected' : ''}>Lock Focus on Milestone</option>
            </select>
            ${cfg.motionMode === 'focus-milestone' ? `
              <select id="ct-focus-idx" style="width:100%; background:#0d0d14; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
                ${cfg.milestones.map((m, idx) => `<option value="${idx}" ${Number(cfg.focusIndex) === idx ? 'selected' : ''}>${escapeHtml(m.year)} — ${escapeHtml(m.headline)}</option>`).join('')}
              </select>
            ` : `
              <label style="font-size:11px; color:#a89ec4; display:flex; justify-content:space-between;">
                <span>Scrub Speed</span><span>${cfg.scrubSpeed}x</span>
              </label>
              <input type="range" id="ct-scrub-speed" min="0.4" max="2.5" step="0.1" value="${cfg.scrubSpeed}" style="width:100%;" />
            `}
          </div>
        </details>

        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span style="font-size:12px; font-weight:700; color:#e2e8f0;">Milestones (${cfg.milestones.length})</span>
          ${cfg.milestones.length < 6 ? `<button type="button" id="ct-add-ms" style="background:rgba(130,60,240,0.25); color:#e9d5ff; border:1px solid rgba(155,107,255,0.45); border-radius:6px; padding:4px 9px; font-size:11px; cursor:pointer;">+ Add Milestone</button>` : ''}
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${milestonesHtml}
        </div>
      </div>
    `;

    container.querySelector('#ct-aspect').onchange = (e) => commitData({ aspectMode: e.target.value }, { remount: true });
    container.querySelector('#ct-theme').onchange = (e) => {
      const preset = THEMES[e.target.value] || THEMES['obsidian-cyber'];
      commitData({
        theme: e.target.value,
        bgColor: preset.bgColor,
        bgGlowColor: preset.bgGlowColor,
        gridColor: preset.gridColor,
        cardBgColor: preset.cardBgColor,
        primaryGlowColor: preset.primaryGlowColor,
        secondaryGlowColor: preset.secondaryGlowColor,
        yearColor: preset.yearColor,
        headlineColor: preset.headlineColor,
        subtextColor: preset.subtextColor
      }, { rebuildInspector: true });
    };

    container.querySelector('#ct-glow-primary').oninput = (e) => commitData({ primaryGlowColor: e.target.value, yearColor: e.target.value });
    container.querySelector('#ct-glow-secondary').oninput = (e) => commitData({ secondaryGlowColor: e.target.value });
    container.querySelector('#ct-glow-intensity').oninput = (e) => commitData({ glowIntensity: Number(e.target.value) });
    container.querySelector('#ct-track-tilt').oninput = (e) => commitData({ trackTiltDeg: Number(e.target.value) });

    container.querySelector('#ct-bg-color').oninput = (e) => commitData({ bgColor: e.target.value });
    container.querySelector('#ct-grid-color').oninput = (e) => commitData({ gridColor: e.target.value });
    container.querySelector('#ct-show-grid').onchange = (e) => commitData({ showGrid: e.target.checked });
    container.querySelector('#ct-grid-opacity').oninput = (e) => commitData({ gridOpacity: Number(e.target.value) });

    container.querySelector('#ct-card-bg').oninput = (e) => commitData({ cardBgColor: e.target.value });
    container.querySelector('#ct-headline-color').oninput = (e) => commitData({ headlineColor: e.target.value });
    container.querySelector('#ct-card-opacity').oninput = (e) => commitData({ cardOpacity: Number(e.target.value) });
    container.querySelector('#ct-card-tilt').oninput = (e) => commitData({ cardTiltDeg: Number(e.target.value) });
    container.querySelector('#ct-dof-blur').oninput = (e) => commitData({ dofBlurPx: Number(e.target.value) });

    container.querySelector('#ct-motion-mode').onchange = (e) => commitData({ motionMode: e.target.value }, { rebuildInspector: true });
    const focusSel = container.querySelector('#ct-focus-idx');
    if (focusSel) focusSel.onchange = (e) => commitData({ focusIndex: Number(e.target.value) });
    const speedRange = container.querySelector('#ct-scrub-speed');
    if (speedRange) speedRange.oninput = (e) => commitData({ scrubSpeed: Number(e.target.value) });

    const addBtn = container.querySelector('#ct-add-ms');
    if (addBtn) {
      addBtn.onclick = () => {
        const live = getLiveData();
        const nextYr = String(2024 + live.milestones.length * 2);
        live.milestones.push({
          id: 'ms-' + Date.now(),
          year: nextYr,
          headline: 'NEW MILESTONE',
          subtext: 'KEY DOCUMENTARY BEAT',
          imageSrc: buildSkyscraperThumbSvg(live.primaryGlowColor, live.secondaryGlowColor, nextYr),
          dotColor: live.primaryGlowColor
        });
        commitData({ milestones: live.milestones }, { remount: true, rebuildInspector: true });
      };
    }

    container.querySelectorAll('.ct-ms-remove').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        const live = getLiveData();
        live.milestones.splice(idx, 1);
        live.focusIndex = Math.min(live.focusIndex, live.milestones.length - 1);
        commitData({ milestones: live.milestones, focusIndex: live.focusIndex }, { remount: true, rebuildInspector: true });
      };
    });

    container.querySelectorAll('.ct-ms-year').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.idx);
        const live = getLiveData();
        live.milestones[idx].year = inp.value;
        commitData({ milestones: live.milestones }, { remount: true });
      };
    });
    container.querySelectorAll('.ct-ms-headline').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.idx);
        const live = getLiveData();
        live.milestones[idx].headline = inp.value;
        commitData({ milestones: live.milestones }, { remount: true });
      };
    });
    container.querySelectorAll('.ct-ms-subtext').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.idx);
        const live = getLiveData();
        live.milestones[idx].subtext = inp.value;
        commitData({ milestones: live.milestones }, { remount: true });
      };
    });
    container.querySelectorAll('.ct-ms-file').forEach((inp) => {
      inp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.idx);
        const live = getLiveData();
        live.milestones[idx].imageSrc = URL.createObjectURL(file);
        commitData({ milestones: live.milestones }, { remount: true });
      };
    });
  }

  window.getChronicleTimelineDefaultConfig = getDefaultConfig;
  window.tplMountChronicleTimelineStage = tplMountChronicleTimelineStage;
  window.stepChronicleTimelineAnimation = stepChronicleTimelineAnimation;
  window.tplBuildChronicleTimelineInspector = tplBuildChronicleTimelineInspector;
})();
