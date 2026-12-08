(() => {
  'use strict';

  // =========================================================================
  // AUREATE 3D (cinematic-card-flythrough) & CHRONICLE 3D (spatial-3d-motion-suite)
  // Self-contained Three.js WebGL + deterministic timeline/export engines
  // =========================================================================

  const AUREATE_DEFAULT_NODES = [
    { id: 'card_1', type: 'card', kicker: 'BANKING CONGLOMERATE', title: 'FINANCIAL MONOPOLY', subtitle: 'CAPITAL FLOW: $84.2B IN OFFSHORE TRANSFERS', preset: 'boardroom', customImage: '', accent: '#f5d061', position: { x: -1.2, y: 0.4, z: -12 }, rotationY: 16, scale: 1.0 },
    { id: 'text_1', type: 'text', kicker: 'CHAPTER I // THE ARCHITECTURE', title: 'FOLLOW THE\nINVISIBLE LEDGER', subtitle: '', accent: '#f5d061', position: { x: 5.8, y: 1.8, z: -18 }, rotationY: -22, scale: 1.0 },
    { id: 'obj_1', type: 'polyhedron', kicker: 'ARTIFACT 01', title: 'SOVEREIGN NODE', position: { x: 5.2, y: -1.1, z: -14 }, rotationY: 0, scale: 1.0 },
    { id: 'card_2', type: 'card', kicker: 'SHADOW LIQUIDITY', title: 'THE OFFSHORE LABYRINTH', subtitle: 'SHELL ENTITIES: 14,920 REGISTERED HOLDINGS', preset: 'vault', customImage: '', accent: '#f5d061', position: { x: 2.2, y: 0.2, z: -36 }, rotationY: -18, scale: 1.05 },
    { id: 'obj_2', type: 'ring', kicker: 'TELEMETRY', title: 'ORBITAL CLEARING', position: { x: -5.4, y: 0.6, z: -33 }, rotationY: 25, scale: 1.15 },
    { id: 'text_2', type: 'text', kicker: 'DATA INTERCEPT // 04:19 UTC', title: 'ZERO AUDIT\nJURISDICTIONS', subtitle: '', accent: '#f5d061', position: { x: -5.5, y: 2.4, z: -42 }, rotationY: 24, scale: 0.95 },
    { id: 'card_3', type: 'card', kicker: 'ALGORITHMIC DOMINANCE', title: 'SYNTHETIC MARKETS', subtitle: 'HIGH-FREQUENCY VOLUME: 78.4% OF DAILY TRADES', preset: 'network', customImage: '', accent: '#f5d061', position: { x: -2.0, y: 0.5, z: -62 }, rotationY: 15, scale: 1.05 },
    { id: 'obj_3', type: 'monolith', kicker: 'MONOLITH', title: 'BLACKBOX CORE', position: { x: 5.5, y: -0.4, z: -60 }, rotationY: -20, scale: 1.1 },
    { id: 'card_4', type: 'card', kicker: 'GLOBAL CONSOLIDATION', title: 'THE FINAL MONOPOLY', subtitle: 'ASSET CONCENTRATION: $21.6T UNDER THREE FIRMS', preset: 'skyline', customImage: '', accent: '#f5d061', position: { x: 0.0, y: 0.4, z: -88 }, rotationY: 0, scale: 1.15 }
  ];

  const CHRONICLE_DEFAULT_CHAPTERS = [
    { id: 'ch0', code: '00 // PROLOGUE', title: 'THE ARCHITECTURE OF\nHIDDEN SYSTEMS', subtitle: 'INTERACTIVE 3D SPATIAL TIMELINE', z: 0, accent: '#fbbf24' },
    { id: 'ch1', code: '01 // THE GENESIS', title: 'ILLUSION OF\nTRANSPARENCY', subtitle: 'SIGNAL LATENCY: 0.42 MS  |  OPACITY: 94.8%', z: -35, accent: '#fbbf24' },
    { id: 'ch2', code: '02 // FEEDBACK LOOPS', title: 'THE PERPETUAL\nENGINE', subtitle: 'ANGULAR VELOCITY: 142 RAD/S  |  HARMONIC LOCK', z: -75, accent: '#22d3ee' },
    { id: 'ch3', code: '03 // THE NETWORK', title: 'NODES OF\nINFLUENCE', subtitle: 'CAPITAL: 78.4%  |  FILAMENTS: 1,024 ACTIVE', z: -115, accent: '#fbbf24' },
    { id: 'ch4', code: '04 // EPILOGUE', title: 'BEYOND THE\nHORIZON', subtitle: 'EVENT HORIZON: 155.0M  |  TIMELINE COMPLETE', z: -155, accent: '#f59e0b' }
  ];

  const photoRoot = '/assets/cinematic-flythrough/';
  const galleryNodes = Array.from({length:12}, (_, i) => ({
    id:'photo_' + (i + 1), type:'card', title:'Photo ' + (i + 1), showText:false,
    photoIndex:i + 1, position:{x:(i % 2 ? 1 : -1) * (4.15 + i % 3 * .42),
      y:[.8, 1.65, -1.05, -.35][i % 4], z:-7 - i * 6.4},
    rotationY:i % 2 ? -16 : 16, scale:1 + (i % 3) * .12
  }));
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n));
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[ch]);

  const defaults = {
    aureate: {
      flySpeed: 1.0,
      starCount: 2400,
      dustIntensity: 1.0,
      fogDensity: 0.014,
      showRings: true,
      enableParallax: true,
      showPath: true,
      accentColor: '#f5d061',
      nodes: JSON.parse(JSON.stringify(AUREATE_DEFAULT_NODES))
    },
    chronicle: {
      flySpeed: 1.0,
      fogDensity: 0.022,
      dustCount: 1400,
      showGrid: true,
      artifactSpinSpeed: 1.0,
      goldAccent: '#fbbf24',
      cyanAccent: '#22d3ee',
      chapters: JSON.parse(JSON.stringify(CHRONICLE_DEFAULT_CHAPTERS))
    }
  };

  const imgCache = new Map();
  let imageRevision = 0;
  function ensureImage(url, onLoad) {
    if (!url) return null;
    if (imgCache.has(url)) {
      const im = imgCache.get(url);
      return im.complete && im.naturalWidth > 0 ? im : null;
    }
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      imageRevision++;
      onLoad?.();
      const stage = document.getElementById('tpl-modal-preview-stage');
      const canvas = stage?.querySelector('.ac3d-stage-wrap canvas');
      canvas?.acRedraw?.();
    };
    im.src = url;
    imgCache.set(url, im);
    return null;
  }

  function drawProceduralBackdrop(ctx, w, h, preset) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#09090d');
    bgGrad.addColorStop(0.5, '#12100c');
    bgGrad.addColorStop(1, '#070709');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    if (preset === 'boardroom') {
      const winTop = h * 0.14, winBottom = h * 0.62;
      const skyGrad = ctx.createLinearGradient(0, winTop, 0, winBottom);
      skyGrad.addColorStop(0, '#0b111e');
      skyGrad.addColorStop(0.65, '#1e2433');
      skyGrad.addColorStop(1, '#4a3519');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(w * 0.14, winTop, w * 0.72, winBottom - winTop);
      for (let i = 0; i < 28; i++) {
        const bx = w * 0.15 + i * (w * 0.025);
        const bh = (Math.sin(i * 1.7) * 0.5 + 0.5) * (h * 0.28) + h * 0.06;
        const by = winBottom - bh;
        ctx.fillStyle = i % 3 === 0 ? '#0d1017' : '#141822';
        ctx.fillRect(bx, by, w * 0.021, bh);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(245, 208, 97, 0.45)' : 'rgba(147, 197, 253, 0.35)';
        for (let wy = by + 8; wy < winBottom - 6; wy += 9) {
          if ((i + wy) % 3 === 0) {
            ctx.fillRect(bx + 4, wy, 3, 4);
            ctx.fillRect(bx + 11, wy, 3, 4);
          }
        }
      }
      ctx.fillStyle = '#0a0a0d';
      for (let m = 0; m <= 6; m++) {
        const mx = w * 0.14 + m * (w * 0.72 / 6);
        ctx.fillRect(mx - 4, winTop, 8, winBottom - winTop);
      }
      ctx.beginPath();
      ctx.moveTo(w * 0.38, winBottom);
      ctx.lineTo(w * 0.62, winBottom);
      ctx.lineTo(w * 0.86, h);
      ctx.lineTo(w * 0.14, h);
      ctx.closePath();
      const tableGrad = ctx.createLinearGradient(0, winBottom, 0, h);
      tableGrad.addColorStop(0, '#1e1914');
      tableGrad.addColorStop(1, '#070605');
      ctx.fillStyle = tableGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 208, 97, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (preset === 'vault') {
      const cx = w * 0.65, cy = h * 0.42;
      for (let r = 260; r >= 40; r -= 36) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = r % 72 === 0 ? 'rgba(245, 208, 97, 0.35)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = r % 72 === 0 ? 4 : 1.5;
        ctx.stroke();
      }
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 45, cy + Math.sin(ang) * 45);
        ctx.lineTo(cx + Math.cos(ang) * 250, cy + Math.sin(ang) * 250);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else if (preset === 'skyline') {
      const horizon = h * 0.56;
      const glow = ctx.createRadialGradient(w * 0.5, horizon, 10, w * 0.5, horizon, w * 0.6);
      glow.addColorStop(0, 'rgba(212, 175, 55, 0.32)');
      glow.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        const bw = 24 + (i % 4) * 12;
        const bx = (i * 31) % w;
        const bh = 80 + ((i * 53) % 240);
        ctx.fillStyle = '#0c0d12';
        ctx.fillRect(bx, horizon - bh + 60, bw, bh + 120);
        ctx.strokeStyle = 'rgba(245, 208, 97, 0.18)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, horizon - bh + 60, bw, bh + 120);
      }
    } else {
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (let gy = 0; gy < h; gy += 48) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      ctx.beginPath();
      ctx.moveTo(40, h * 0.65);
      [0.62, 0.58, 0.61, 0.49, 0.52, 0.38, 0.41, 0.27, 0.22, 0.16].forEach((py, idx) => {
        ctx.lineTo(80 + idx * 92, h * py);
      });
      ctx.strokeStyle = 'rgba(245, 208, 97, 0.65)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, width, height, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function buildCardCanvas(nodeData) {
    const w = 1024, h = 600, pad = 18, radius = clamp(Number(nodeData.radius ?? (nodeData.photo ? 9 : 26)),0,100);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const accent = nodeData.accent || (nodeData.photo ? '#cbd5e1' : '#f5d061');

    ctx.save();
    roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
    ctx.clip();

    const imgUrl = (nodeData.customImage || (nodeData.photo ? photoRoot + 'card-' + (nodeData.photoIndex || 1) + '.webp' : '')).trim();
    const loaded = imgUrl ? ensureImage(imgUrl) : null;
    if (loaded) {
      const fit = nodeData.imageFit === 'Contain' ? Math.min : Math.max;
      const scale = fit((w - pad * 2) / loaded.width, (h - pad * 2) / loaded.height) * clamp(Number(nodeData.cropZoom || 1),1,3);
      const dw = loaded.width * scale, dh = loaded.height * scale;
      ctx.drawImage(loaded, (w - dw) / 2 + Number(nodeData.cropX || 0) * w / 200, (h - dh) / 2 + Number(nodeData.cropY || 0) * h / 200, dw, dh);
    } else {
      drawProceduralBackdrop(ctx, w, h, nodeData.preset || 'boardroom');
    }

    if (nodeData.showText ?? !nodeData.photo) {
    const warmTint = ctx.createLinearGradient(0, 0, w, h);
    warmTint.addColorStop(0, 'rgba(10, 10, 14, 0.35)');
    warmTint.addColorStop(0.55, 'rgba(180, 130, 35, 0.14)');
    warmTint.addColorStop(1, 'rgba(5, 5, 7, 0.78)');
    ctx.fillStyle = warmTint;
    ctx.fillRect(0, 0, w, h);

    const bottomFade = ctx.createLinearGradient(0, h * 0.35, 0, h);
    bottomFade.addColorStop(0, 'rgba(5, 5, 7, 0.05)');
    bottomFade.addColorStop(0.55, 'rgba(5, 5, 7, 0.78)');
    bottomFade.addColorStop(1, 'rgba(5, 5, 7, 0.96)');
    ctx.fillStyle = bottomFade;
    ctx.fillRect(0, h * 0.35, w, h * 0.65);

    const leftMargin = 54, rightMargin = w - 54;
    ctx.font = '700 22px Inter, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText((nodeData.kicker || 'INVESTIGATION').toUpperCase(), leftMargin, h - 168);

    ctx.font = '800 56px Inter, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText((nodeData.title || 'UNTITLED CHAPTER').toUpperCase(), leftMargin, h - 104, rightMargin - leftMargin);

    ctx.beginPath();
    ctx.moveTo(leftMargin, h - 82);
    ctx.lineTo(rightMargin, h - 82);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillStyle = '#e5e7eb';
    ctx.fillText((nodeData.subtitle || '').toUpperCase(), leftMargin, h - 46, rightMargin - leftMargin);
    }
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
    ctx.shadowColor = accent;
    ctx.shadowBlur = nodeData.photo ? 0 : 18;
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(.1, Number(nodeData.frameWidth ?? (nodeData.photo ? 1 : 2.4)));
    if (nodeData.frameWidth !== 0) ctx.stroke();
    ctx.shadowBlur = 0;
    roundRectPath(ctx, pad + 7, pad + 7, w - (pad + 7) * 2, h - (pad + 7) * 2, radius - 5);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    return canvas;
  }

  function buildFloatingTextCanvas(nodeData) {
    const w = 1024, h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const accent = nodeData.accent || '#f5d061';

    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.fillRect(48, 84, 6, 290);
    ctx.shadowBlur = 0;

    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillStyle = accent;
    ctx.fillText((nodeData.kicker || 'DATA POINT').toUpperCase(), 78, 114);

    const lines = (nodeData.title || 'FLOATING TEXT').toUpperCase().split('\n');
    ctx.font = '800 72px Inter, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 18;
    lines.forEach((line, idx) => ctx.fillText(line, 78, 202 + idx * 82, w - 120));
    return canvas;
  }

  function buildChapterPlaqueCanvas(ch) {
    const w = 1024, h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const accent = ch.accent || '#fbbf24';

    ctx.save();
    roundRectPath(ctx, 20, 20, w - 40, h - 40, 28);
    ctx.fillStyle = 'rgba(10, 12, 18, 0.82)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 18;
    ctx.stroke();
    ctx.restore();

    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillStyle = accent;
    ctx.fillText((ch.code || '').toUpperCase(), 64, 96);

    const lines = String(ch.title || '').toUpperCase().split('\n');
    ctx.font = '700 60px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    lines.forEach((line, idx) => ctx.fillText(line, 64, 192 + idx * 72, w - 128));

    ctx.beginPath();
    ctx.moveTo(64, 376);
    ctx.lineTo(w - 64, 376);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText((ch.subtitle || '').toUpperCase(), 64, 424, w - 128);
    return canvas;
  }

  // =========================================================================
  // THREE.JS INSTANCE POOL (Reused per host / offscreen export canvas)
  // =========================================================================
  const instances = new WeakMap();

  function getEngineConfig(mode, customData) {
    const base = defaults[mode];
    const src = customData || {};
    const camera = {direction:src.direction || 'Original', easing:src.easing || 'Linear',
      hold:Number(src.hold || 0), stop:Number(src.stop ?? .5), tool:src.tool || 'Hand',
      background:src.background || '', waypoints:src.waypoints || [[0,0],[0,0],[0,0]], _selectedNodeId:src._selectedNodeId, _selectedChapter:src._selectedChapter};
    if (mode === 'aureate') {
      return {
        ...camera,
        galleryStyle:src.galleryStyle || (src.nodes?.length ? 'Dossier' : 'Photo gallery'),
        dossierNodes:src.dossierNodes,
        photoNodes:src.photoNodes,
        flySpeed: Number(src.flySpeed ?? base.flySpeed),
        starCount: Number(src.starCount ?? base.starCount),
        dustIntensity: Number(src.dustIntensity ?? base.dustIntensity),
        fogDensity: Number(src.fogDensity ?? base.fogDensity),
        showRings: src.showRings !== undefined ? Boolean(src.showRings) : base.showRings,
        enableParallax: src.enableParallax !== undefined ? Boolean(src.enableParallax) : base.enableParallax,
        showPath: src.showPath !== undefined ? Boolean(src.showPath) : base.showPath,
        accentColor: src.accentColor || base.accentColor,
        nodes: structuredClone(Array.isArray(src.nodes) && src.nodes.length ? src.nodes : (src.galleryStyle === 'Dossier' ? base.nodes : galleryNodes))
      };
    }
    return {
      ...camera,
      flySpeed: Number(src.flySpeed ?? base.flySpeed),
      fogDensity: Number(src.fogDensity ?? base.fogDensity),
      dustCount: Number(src.dustCount ?? base.dustCount),
      showGrid: src.showGrid !== undefined ? Boolean(src.showGrid) : base.showGrid,
      artifactSpinSpeed: Number(src.artifactSpinSpeed ?? base.artifactSpinSpeed),
      goldAccent: src.goldAccent || base.goldAccent,
      cyanAccent: src.cyanAccent || base.cyanAccent,
      chapters: Array.isArray(src.chapters) && src.chapters.length ? structuredClone(src.chapters) : structuredClone(base.chapters)
    };
  }

  function createThreeInstance(canvas, mode, cfg) {
    if (typeof window.THREE === 'undefined') return null;
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.setSize(canvas.width || 1280, canvas.height || 720, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(mode === 'aureate' ? '#050507' : '#06070a');
    scene.fog = new THREE.FogExp2(mode === 'aureate' ? '#050507' : '#06070a', cfg.fogDensity);

    const camera = new THREE.PerspectiveCamera(mode === 'aureate' ? 48 : 45, (canvas.width || 1280) / (canvas.height || 720), 0.1, 350);

    const inst = { mode, renderer, scene, camera, nodesGroup: new THREE.Group(), cfgSignature: '' };
    scene.add(inst.nodesGroup);

    if (mode === 'aureate') {
      scene.add(new THREE.AmbientLight(0xffffff, 0.45));
      const p1 = new THREE.PointLight(0xf5d061, 2.2, 85); p1.position.set(8, 12, -20); scene.add(p1);
      const p2 = new THREE.PointLight(0xd4af37, 1.8, 95); p2.position.set(-10, 6, -55); scene.add(p2);
      const p3 = new THREE.PointLight(0xfce588, 2.0, 100); p3.position.set(0, 10, -85); scene.add(p3);

      // Stars
      const sGeo = new THREE.BufferGeometry();
      const sPos = new Float32Array(cfg.starCount * 3);
      const sCol = new Float32Array(cfg.starCount * 3);
      const cW = new THREE.Color('#ffffff'), cG = new THREE.Color('#f5d061'), cC = new THREE.Color('#93c5fd');
      for (let i = 0; i < cfg.starCount; i++) {
        sPos[i * 3] = (Math.random() - 0.5) * 180;
        sPos[i * 3 + 1] = (Math.random() - 0.35) * 110;
        sPos[i * 3 + 2] = 20 - Math.random() * 180;
        const r = Math.random();
        const col = r > 0.72 ? cG : (r > 0.25 ? cW : cC);
        sCol[i * 3] = col.r; sCol[i * 3 + 1] = col.g; sCol[i * 3 + 2] = col.b;
      }
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
      inst.starField = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.24, vertexColors: true, transparent: true, opacity: 0.85 }));
      scene.add(inst.starField);

      // Gold Dust
      const dCount = 900;
      const dGeo = new THREE.BufferGeometry();
      const dPos = new Float32Array(dCount * 3);
      for (let i = 0; i < dCount; i++) {
        dPos[i * 3] = (Math.random() - 0.5) * 42;
        dPos[i * 3 + 1] = (Math.random() - 0.3) * 22;
        dPos[i * 3 + 2] = 10 - Math.random() * 130;
      }
      dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      inst.dustSystem = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: 0xf5d061, size: 0.14, transparent: true, opacity: 0.55 * cfg.dustIntensity, blending: THREE.AdditiveBlending, depthWrite: false }));
      scene.add(inst.dustSystem);

      // Orbital Floor Rings
      const ringsGrp = new THREE.Group();
      ringsGrp.position.set(0, -3.4, -45);
      [12, 20, 28, 38, 50, 64, 80, 98].forEach((radius, idx) => {
        const pts = [];
        for (let s = 0; s <= 128; s++) {
          const th = (s / 128) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(th) * radius, 0, Math.sin(th) * radius));
        }
        ringsGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: idx % 2 === 0 ? 0xd4af37 : 0x785a14, transparent: true, opacity: idx % 2 === 0 ? 0.36 : 0.22 })));
      });
      inst.floorRingsGroup = ringsGrp;
      scene.add(ringsGrp);

      // Spline Path
      inst.cameraCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.7, 2.0),
        new THREE.Vector3(-0.3, 0.6, -16.0),
        new THREE.Vector3(0.8, 0.5, -34.0),
        new THREE.Vector3(-0.6, 0.6, -56.0),
        new THREE.Vector3(0.0, 0.6, -77.0)
      ]);
      const pPts = inst.cameraCurve.getPoints(160);
      inst.pathLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pPts), new THREE.LineBasicMaterial({ color: 0xd4af37, transparent: true, opacity: cfg.showPath ? 0.28 : 0.0 }));
      inst.pathLine.position.y = -2.2;
      scene.add(inst.pathLine);
    } else {
      // CHRONICLE 3D
      scene.add(new THREE.AmbientLight(0x1e2436, 1.2));
      const gLight = new THREE.PointLight(0xffb703, 3.2, 60); gLight.position.set(6, 5, -30); scene.add(gLight);
      const cLight = new THREE.PointLight(0x00f5d4, 2.8, 65); cLight.position.set(-7, 4, -72); scene.add(cLight);
      const hLight = new THREE.PointLight(0xf59e0b, 4.0, 80); hLight.position.set(0, 2, -155); scene.add(hLight);

      const gridHelper = new THREE.GridHelper(240, 80, 0xd4af37, 0x161b26);
      gridHelper.position.set(0, -4.5, -80);
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.22;
      inst.gridFloor = gridHelper;
      scene.add(gridHelper);

      const pCount = cfg.dustCount;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      const pCol = new Float32Array(pCount * 3);
      const cG = new THREE.Color(cfg.goldAccent), cB = new THREE.Color(0x60a5fa);
      for (let i = 0; i < pCount; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 45;
        pPos[i * 3 + 1] = (Math.random() - 0.5) * 28;
        pPos[i * 3 + 2] = 15 - Math.random() * 200;
        const m = Math.random() > 0.35 ? cG : cB;
        pCol[i * 3] = m.r; pCol[i * 3 + 1] = m.g; pCol[i * 3 + 2] = m.b;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
      inst.starField = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending }));
      scene.add(inst.starField);

      // Chapter 1: Monolith (Z = -35)
      const mono = new THREE.Group();
      mono.position.set(3.2, 0.2, -35);
      const slabGeo = new THREE.BoxGeometry(2.4, 4.8, 0.65);
      mono.add(new THREE.Mesh(slabGeo, new THREE.MeshPhysicalMaterial({ color: 0x0b0e14, metalness: 0.85, roughness: 0.15, transparent: true, opacity: 0.88, clearcoat: 1.0 })));
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.7 }));
      wire.scale.set(1.02, 1.02, 1.05);
      mono.add(wire);
      const mCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.2 }));
      mCore.name = 'monolithCore';
      mono.add(mCore);
      inst.monolithGroup = mono;
      scene.add(mono);

      // Chapter 2: Gyroscope (Z = -75)
      const gyro = new THREE.Group();
      gyro.position.set(-3.2, 0.1, -75);
      const rGold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2, emissive: 0x78350f, emissiveIntensity: 0.4 });
      const rCyan = new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.8, roughness: 0.2, emissive: 0x0e7490, emissiveIntensity: 0.5 });
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 16, 100), rGold); r1.name = 'ring1';
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.045, 16, 100), rCyan); r2.name = 'ring2';
      const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.04, 16, 100), rGold); r3.name = 'ring3';
      const gCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 1), new THREE.MeshBasicMaterial({ color: 0x67e8f9, wireframe: true })); gCore.name = 'gyroCore';
      gyro.add(r1, r2, r3, gCore);
      inst.gyroGroup = gyro;
      scene.add(gyro);

      // Chapter 3: Constellation (Z = -115)
      const con = new THREE.Group();
      con.position.set(0, 0.8, -115);
      const pts = [new THREE.Vector3(-4.2, 1.4, 2), new THREE.Vector3(-1.8, 2.5, -1), new THREE.Vector3(0, 1.2, 1.5), new THREE.Vector3(2.2, 2.4, -0.5), new THREE.Vector3(4.3, 1.1, 1.8), new THREE.Vector3(-2.5, -0.5, -2), new THREE.Vector3(2.8, -0.4, -1.5)];
      const nGeo = new THREE.OctahedronGeometry(0.32, 0);
      const nMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.8, metalness: 0.7, roughness: 0.2 });
      pts.forEach((p, idx) => {
        const m = new THREE.Mesh(nGeo, nMat);
        m.position.copy(p);
        m.userData = { baseY: p.y, phase: idx * 0.9 };
        con.add(m);
      });
      const linePts = [];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (pts[i].distanceTo(pts[j]) < 4.8) linePts.push(pts[i], pts[j]);
      con.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.32 })));
      inst.constellationGroup = con;
      scene.add(con);

      // Chapter 4: Singularity Portal (Z = -162)
      const sing = new THREE.Group();
      sing.position.set(0, 0.4, -162);
      const pRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.12, 24, 120), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 1.1, metalness: 0.9, roughness: 0.1 })); pRing.name = 'portalRing';
      const iRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.04, 16, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 })); iRing.name = 'innerPortalRing';
      sing.add(pRing, iRing);
      inst.singularityGroup = sing;
      scene.add(sing);
    }

    return inst;
  }

  function syncNodesToInstance(inst, cfg) {
    const THREE = window.THREE;
    const sig = JSON.stringify([imageRevision, cfg.galleryStyle, inst.mode === 'aureate' ? cfg.nodes : cfg.chapters]);
    if (inst.cfgSignature === sig) return;
    inst.cfgSignature = sig;

    while (inst.nodesGroup.children.length) {
      const old = inst.nodesGroup.children[0];
      old.traverse(item => {
        item.geometry?.dispose();
        item.material?.map?.dispose();
        item.material?.dispose();
      });
      inst.nodesGroup.remove(old);
    }

    if (inst.mode === 'aureate') {
      cfg.nodes.forEach((nodeData) => {
        const grp = new THREE.Group();
        grp.userData = { nodeType: nodeData.type, contentId:nodeData.id };
        if (nodeData.type === 'card') {
          const tex = new THREE.CanvasTexture(buildCardCanvas({...nodeData,photo:cfg.galleryStyle === 'Photo gallery'}));
          tex.anisotropy = 4;
          grp.add(new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.28), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })));
          const back = new THREE.Mesh(new THREE.BoxGeometry(5.46, 3.14, 0.06), new THREE.MeshStandardMaterial({ color: 0x09090d, metalness: 0.8, roughness: 0.25 }));
          back.position.z = -0.045;
          if (cfg.galleryStyle !== 'Photo gallery') grp.add(back); else {back.geometry.dispose();back.material.dispose();}
        } else if (nodeData.type === 'text') {
          const tex = new THREE.CanvasTexture(buildFloatingTextCanvas(nodeData));
          tex.anisotropy = 4;
          grp.add(new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })));
        } else if (nodeData.type === 'polyhedron') {
          const w = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 1), new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.72 }));
          w.userData = { spinSpeed: 0.35 };
          const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), new THREE.MeshStandardMaterial({ color: 0xf5d061, emissive: 0x9a7316, emissiveIntensity: 0.8, metalness: 0.9, roughness: 0.15 }));
          c.userData = { spinSpeed: -0.6 };
          grp.add(w, c);
        } else if (nodeData.type === 'ring') {
          const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.035, 16, 80), new THREE.MeshBasicMaterial({ color: 0xf5d061 }));
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.025, 16, 64), new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.75 }));
          r2.rotation.x = Math.PI / 3;
          r1.userData = { gyro: 1 };
          r2.userData = { gyro: -1.4 };
          grp.add(r1, r2);
        } else if (nodeData.type === 'monolith') {
          grp.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.8, 0.55), new THREE.MeshStandardMaterial({ color: 0x0a0a0e, metalness: 0.85, roughness: 0.2 })));
          grp.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.34, 3.84, 0.59)), new THREE.LineBasicMaterial({ color: 0xd4af37 })));
        }
        grp.position.set(nodeData.position.x, nodeData.position.y, nodeData.position.z);
        grp.rotation.y = THREE.MathUtils.degToRad(nodeData.rotationY || 0);
        const s = nodeData.scale || 1.0;
        grp.scale.set(s, s, s);
        inst.nodesGroup.add(grp);
      });
    } else {
      cfg.chapters.forEach((ch, idx) => {
        const tex = new THREE.CanvasTexture(buildChapterPlaqueCanvas(ch));
        tex.anisotropy = 4;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
        const xOff = idx === 0 || idx === 4 ? 0 : (idx % 2 === 1 ? -2.8 : 2.8);
        mesh.userData.contentId = ch.id;
        mesh.position.set(ch.x ?? xOff, ch.y ?? (idx === 3 ? -0.9 : 0.4), ch.z - 6);
        mesh.scale.setScalar(ch.scale || 1);
        mesh.rotation.y = xOff === 0 ? 0 : (xOff < 0 ? 0.14 : -0.14);
        inst.nodesGroup.add(mesh);
      });
    }
  }

  function renderFrameToCanvas(canvas, mode, customData, timeSec, durationSec) {
    const cfg = getEngineConfig(mode, customData);
    const dur = Math.max(0.5, Number(durationSec) || 8);
    const elapsedProgress = clamp(((Number(timeSec) || 0) * cfg.flySpeed) / dur);
    const hold = clamp(cfg.hold / dur,0,.8), begin = cfg.stop * (1 - hold);
    let progress = clamp((elapsedProgress - clamp(elapsedProgress - begin, 0, hold)) / (1 - hold));
    if (cfg.easing === 'Ease in and out') progress = progress * progress * (3 - 2 * progress);
    if (canvas.acProgress != null && window.topCustomizerState?.is3DMode && !window.topCustomizerState.isPlaying) {
      progress = canvas.acProgress;
    }

    if (canvas.closest('#tpl-modal-preview-stage') && (!window.topCustomizerState?.is3DMode || window.topCustomizerState.isPlaying)) {
      canvas.acFocus = null;
      canvas.acProgress = null;
    }
    canvas.acRendered = progress;
    canvas.acRedraw = () => renderFrameToCanvas(canvas,mode,
      canvas.closest('#tpl-modal-preview-stage') ? window.tplGetContextualData?.(mode === 'aureate' ? 'cinematic-card-flythrough' : 'spatial-3d-motion-suite') ?? customData : customData,timeSec,durationSec);
    let inst = instances.get(canvas);
    if (!inst || inst.mode !== mode) {
      inst = createThreeInstance(canvas, mode, cfg);
      if (inst) instances.set(canvas, inst);
    }
    if (!inst) {
      // Fallback 2D canvas if Three.js is not loaded
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const card = mode === 'aureate' ? cfg.nodes[0] : cfg.chapters[0];
        const c2d = mode === 'aureate' ? buildCardCanvas(card) : buildChapterPlaqueCanvas(card);
        ctx.drawImage(c2d, 0, 0, canvas.width, canvas.height);
      }
      return;
    }

    if (inst.renderer.domElement !== canvas || canvas.width !== inst._lastW || canvas.height !== inst._lastH) {
      inst.renderer.setSize(canvas.width || 1280, canvas.height || 720, false);
      inst.camera.aspect = (canvas.width || 1280) / (canvas.height || 720);
      inst.camera.updateProjectionMatrix();
      inst._lastW = canvas.width;
      inst._lastH = canvas.height;
    }

    const gallery = mode === 'aureate' && cfg.galleryStyle === 'Photo gallery';
    const backgroundUrl = cfg.background || (gallery ? photoRoot + 'atmosphere.webp' : '');
    const backdrop = ensureImage(backgroundUrl);
    if (inst.backgroundSource !== backdrop) {
      inst.backgroundSource = backdrop;
      inst.backgroundTexture?.dispose();
      inst.backgroundTexture = backdrop ? new window.THREE.Texture(backdrop) : null;
      if (inst.backgroundTexture) inst.backgroundTexture.needsUpdate = true;
      inst.scene.background = inst.backgroundTexture || new window.THREE.Color(mode === 'aureate' ? '#050507' : '#06070a');
    }
    inst.scene.fog.density = gallery ? cfg.fogDensity * .55 : cfg.fogDensity;
    syncNodesToInstance(inst, cfg);

    const elapsed = Number(timeSec) || 0;
    if (mode === 'aureate') {
      const camPt = inst.cameraCurve.getPointAt(progress);
      const lookPt = inst.cameraCurve.getPointAt(Math.min(1, progress + 0.06));
      inst.camera.position.set(camPt.x, camPt.y, camPt.z);
      inst.camera.lookAt(lookPt.x, lookPt.y - 0.15, lookPt.z - 10.0);

      if (inst.floorRingsGroup) {
        inst.floorRingsGroup.visible = cfg.showRings && !gallery;
        inst.floorRingsGroup.rotation.y = elapsed * 0.035;
      }
      if (inst.dustSystem) {
        inst.dustSystem.material.opacity = 0.55 * cfg.dustIntensity;
        inst.dustSystem.rotation.y = Math.sin(elapsed * 0.15) * 0.04;
        inst.dustSystem.position.y = Math.sin(elapsed * 0.4) * 0.25;
      }
      if (inst.pathLine) inst.pathLine.material.opacity = cfg.showPath && !gallery ? 0.28 : 0.0;

      inst.nodesGroup.children.forEach((grp) => {
        const t = grp.userData.nodeType;
        if (t === 'polyhedron') {
          grp.children.forEach((ch) => {
            if (ch.userData.spinSpeed) {
              ch.rotation.y = elapsed * ch.userData.spinSpeed;
              ch.rotation.x = elapsed * ch.userData.spinSpeed * 0.5;
            }
          });
        } else if (t === 'ring') {
          grp.children.forEach((ch) => {
            if (ch.userData.gyro) {
              ch.rotation.z = elapsed * 0.45 * ch.userData.gyro;
              ch.rotation.y = elapsed * 0.25 * ch.userData.gyro;
            }
          });
        }
      });
    } else {
      // CHRONICLE 3D deterministic Z-flythrough (+8m -> -148m)
      const camZ = 8 - progress * 156;
      const swayX = Math.sin(elapsed * 0.55) * 0.45;
      const swayY = 0.5 + Math.cos(elapsed * 0.4) * 0.22;
      inst.camera.position.set(swayX, swayY, camZ);
      inst.camera.rotation.z = Math.sin(elapsed * 0.4) * 0.008;
      inst.camera.lookAt(swayX * 0.65, swayY * 0.65, camZ - 18);

      const sp = cfg.artifactSpinSpeed;
      if (inst.gridFloor) inst.gridFloor.visible = cfg.showGrid;
      if (inst.monolithGroup) {
        inst.monolithGroup.rotation.y = Math.sin(elapsed * 0.5 * sp) * 0.35 - 0.3;
        inst.monolithGroup.position.y = 0.2 + Math.sin(elapsed * 1.1) * 0.18;
        const c = inst.monolithGroup.getObjectByName('monolithCore');
        if (c) { c.rotation.y = elapsed * 0.8 * sp; c.rotation.x = elapsed * 0.4 * sp; }
      }
      if (inst.gyroGroup) {
        const r1 = inst.gyroGroup.getObjectByName('ring1');
        const r2 = inst.gyroGroup.getObjectByName('ring2');
        const r3 = inst.gyroGroup.getObjectByName('ring3');
        const gc = inst.gyroGroup.getObjectByName('gyroCore');
        if (r1) { r1.rotation.x = elapsed * 0.45 * sp; r1.rotation.y = elapsed * 0.25 * sp; }
        if (r2) { r2.rotation.y = -elapsed * 0.65 * sp; r2.rotation.z = elapsed * 0.3 * sp; }
        if (r3) { r3.rotation.x = -elapsed * 0.85 * sp; r3.rotation.z = -elapsed * 0.4 * sp; }
        if (gc) gc.rotation.y = elapsed * 1.2 * sp;
      }
      if (inst.constellationGroup) {
        inst.constellationGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.15;
        inst.constellationGroup.children.forEach((ch) => {
          if (ch.userData && ch.userData.baseY !== undefined) {
            ch.position.y = ch.userData.baseY + Math.sin(elapsed * 1.5 + ch.userData.phase) * 0.22;
            ch.rotation.y = elapsed * 0.9 * sp;
          }
        });
      }
      if (inst.singularityGroup) {
        const pr = inst.singularityGroup.getObjectByName('portalRing');
        const ir = inst.singularityGroup.getObjectByName('innerPortalRing');
        if (pr) pr.rotation.z = elapsed * 0.15 * sp;
        if (ir) ir.rotation.z = -elapsed * 0.35 * sp;
      }
      if (inst.starField) inst.starField.rotation.z = elapsed * 0.015;
    }

    const direction = {'Left to right':[1,0], 'Right to left':[-1,0],
      'Bottom to top':[0,1], 'Top to bottom':[0,-1]}[cfg.direction];
    if (direction) {
      inst.camera.position.x += (progress - .5) * 8 * direction[0];
      inst.camera.position.y += (progress - .5) * 5 * direction[1];
    }
    if (cfg.direction === 'Custom path') {
      const middle = progress < .5 ? 0 : 1;
      const t = progress * 2 - middle;
      const blend = t * t * (3 - 2 * t);
      const [a,b] = cfg.waypoints.slice(middle,middle + 2);
      if (a && b) {
        inst.camera.position.x += Number(a[0]) * (1 - blend) + Number(b[0]) * blend;
        inst.camera.position.y += Number(a[1]) * (1 - blend) + Number(b[1]) * blend;
      }
    }
    if (canvas.acFocus && window.topCustomizerState?.is3DMode && !window.topCustomizerState.isPlaying) {
      const target = inst.nodesGroup.children.find(node => node.userData.contentId === canvas.acFocus);
      if (target) {
        inst.camera.position.set(target.position.x, target.position.y, target.position.z + 10);
        inst.camera.lookAt(target.position);
      }
    }
    const selected = canvas.closest('#tpl-modal-preview-stage') && window.topCustomizerState?.is3DMode
      && !window.topCustomizerState.isPlaying
      ? inst.nodesGroup.children.find(node => node.userData.contentId === (mode === 'aureate' ? cfg._selectedNodeId : cfg._selectedChapter))
      : null;
    if (selected) {
      if (!inst.selectionBox) {
        inst.selectionBox = new window.THREE.BoxHelper(selected, 0xb59aff);
        inst.scene.add(inst.selectionBox);
      }
      inst.selectionBox.setFromObject(selected);
    }
    if (inst.selectionBox) inst.selectionBox.visible = Boolean(selected);
    inst.renderer.render(inst.scene, inst.camera);
  }

  function bindStage(canvas, mode) {
    const id = mode === 'aureate' ? 'cinematic-card-flythrough' : 'spatial-3d-motion-suite';
    const active = () => window.topCustomizerState?.is3DMode && !window.topCustomizerState.isPlaying && instances.has(canvas);
    const read = () => getEngineConfig(mode, window.tplGetContextualData?.(id));
    let drag;
    canvas.style.touchAction = 'none';
    const ray = event => {
      const rect = canvas.getBoundingClientRect();
      const point = new window.THREE.Vector2((event.clientX - rect.left) / rect.width * 2 - 1,
        1 - (event.clientY - rect.top) / rect.height * 2);
      const caster = new window.THREE.Raycaster();
      caster.setFromCamera(point, instances.get(canvas).camera);
      return caster;
    };
    const select = (object, position) => {
      const cfg = read();
      const key = mode === 'aureate' ? 'nodes' : 'chapters';
      const selected = object?.userData.contentId;
      if (position && selected) {
        const item = cfg[key].find(node => node.id === selected);
        if (item && key === 'nodes') Object.assign(item.position, {x:position.x,y:position.y});
        if (item && key === 'chapters') Object.assign(item, {x:position.x,y:position.y});
      }
      window.tplSetContextualData?.(id, {...cfg, [mode === 'aureate' ? '_selectedNodeId' : '_selectedChapter']:selected});
      canvas.closest('#tpl-modal-preview-stage')?.acSelect?.();
      canvas.acRedraw?.();
    };
    canvas.addEventListener('wheel', event => {
      if (!active()) return;
      event.preventDefault();
      canvas.acFocus = null;
      canvas.acProgress = clamp((canvas.acProgress ?? canvas.acRendered ?? 0) + event.deltaY * .001);
      canvas.acRedraw?.();
    }, {passive:false});
    canvas.addEventListener('pointerdown', event => {
      if (!active() || event.button !== 0 || drag) return;
      event.stopPropagation();
      const inst = instances.get(canvas);
      const tool = read().tool;
      const caster = ray(event);
      const hit = caster.intersectObjects(inst.nodesGroup.children,true)[0];
      let object = hit?.object;
      while (object?.parent && object.parent !== inst.nodesGroup) object = object.parent;
      const plane = object && new window.THREE.Plane(new window.THREE.Vector3(0,0,1), -object.position.z);
      const start = plane && caster.ray.intersectPlane(plane,new window.THREE.Vector3());
      drag = {id:event.pointerId, x:event.clientX, y:event.clientY, progress:canvas.acProgress ?? canvas.acRendered ?? 0,
        tool, object:object?.userData.contentId ? object : null, plane, start, origin:object?.position.clone()};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId || !active()) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx,dy) < 4) return;
      drag.moved = true;
      if (drag.tool === 'Hand') {
        canvas.acFocus = null;
        const delta = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
        canvas.acProgress = clamp(drag.progress - delta / Math.max(1,canvas.clientHeight));
        canvas.acRedraw?.();
      } else if (drag.object && drag.start) {
        const point = ray(event).ray.intersectPlane(drag.plane,new window.THREE.Vector3());
        if (point) {
          drag.position = point.sub(drag.start).add(drag.origin);
          drag.object.position.copy(drag.position);
          const inst = instances.get(canvas);
          if (inst.selectionBox?.visible) inst.selectionBox.setFromObject(drag.object);
          inst.renderer.render(inst.scene,inst.camera);
        }
      }
    });
    canvas.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.moved || drag.position) {
        if (drag.tool === 'Hand') canvas.acFocus = drag.object?.userData.contentId;
        select(drag.object,drag.position);
      }
      drag = null;
    });
    canvas.addEventListener('lostpointercapture', () => {
      if (drag?.position) {
        drag.object.position.copy(drag.origin);
        canvas.acRedraw?.();
      }
      drag = null;
    });
  }

  function mountStage(stageEl, mode, customData, durationSec) {
    if (!stageEl) return null;
    let wrap = stageEl.querySelector('.ac3d-stage-wrap');
    if (!wrap || wrap.dataset.acMode !== mode) {
      stageEl.innerHTML = '';
      wrap = document.createElement('div');
      wrap.className = 'ac3d-stage-wrap';
      wrap.dataset.acMode = mode;
      wrap.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;background:#050507;overflow:hidden;';
      const cv = document.createElement('canvas');
      cv.width = 1280;
      cv.height = 720;
      cv.style.cssText = 'width:100%;height:100%;display:block;object-fit:cover;';
      const vig = document.createElement('div');
      vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at center,transparent 48%,rgba(5,5,7,0.38) 100%);';
      bindStage(cv, mode);
      wrap.append(cv, vig);
      stageEl.appendChild(wrap);
    }
    const cv = wrap.querySelector('canvas');
    if (cv) renderFrameToCanvas(cv, mode, customData, 0, durationSec);
    return wrap;
  }

  function stepStage(stageEl, mode, timeSec, customData, durationSec) {
    if (!stageEl) return;
    let cv = stageEl.querySelector('.ac3d-stage-wrap canvas');
    if (!cv) {
      mountStage(stageEl, mode, customData, durationSec);
      cv = stageEl.querySelector('.ac3d-stage-wrap canvas');
    }
    if (cv) renderFrameToCanvas(cv, mode, customData, timeSec, durationSec);
  }

  const offscreenCanvases = new Map();
  function drawTimeline(ctx, w, h, config, timeSec, durationSec) {
    const mode = config.mode || 'aureate';
    const key = `${mode}_${w}x${h}`;
    let cv = offscreenCanvases.get(key);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      offscreenCanvases.set(key, cv);
    }
    renderFrameToCanvas(cv, mode, config.settings || {}, timeSec, durationSec);
    ctx.drawImage(cv, 0, 0, w, h);
  }

  function inspectorPanes(tplId, panes) {
    if (!panes || !panes.content) return;
    const isAureate = tplId === 'cinematic-card-flythrough';
    const mode = isAureate ? 'aureate' : 'chronicle';
    const raw = (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(tplId) : null) || {};
    const cfg = getEngineConfig(mode, raw);

    const commit = (patch) => {
      const next = { ...cfg, ...patch };
      Object.assign(cfg, next);
      if (typeof window.tplSetContextualData === 'function') window.tplSetContextualData(tplId, next);
      const st = document.getElementById('tpl-modal-preview-stage');
      const dur = window.topCustomizerState?.duration || 8;
      const t = window.topCustomizerState?.currentTime || 0;
      if (st) stepStage(st, mode, t, next, dur);
    };

    panes.content.innerHTML = '';
    panes.motion.innerHTML = '';
    panes.look.innerHTML = '';
    panes.effects.innerHTML = '';

    const secStyle = 'padding:12px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:10px;';
    const inpStyle = 'width:100%;padding:7px 10px;border-radius:7px;background:#0a0c12;border:1px solid rgba(255,255,255,0.14);color:#f8fafc;font-size:12px;outline:none;';
    const lblStyle = 'font-size:12px;font-weight:600;color:#cbd5e1;display:block;margin-bottom:4px;';

    if (isAureate) {
      let selId = raw._selectedNodeId || cfg.nodes[0]?.id;
      const contentBox = document.createElement('div');
      contentBox.style.cssText = secStyle;
      const renderNodeEditor = () => {
        const node = cfg.nodes.find((n) => n.id === selId) || cfg.nodes[0];
        if (!node) return;
        selId = node.id;
        const pills = cfg.nodes.map((n, i) =>
          `<button type="button" data-nid="${escapeHTML(n.id)}" style="padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:600;cursor:pointer;border:1px solid ${n.id === selId ? ' #a78bfa' : 'rgba(255,255,255,0.12)'};background:${n.id === selId ? 'rgba(167,139,250,0.18)' : 'rgba(0,0,0,0.4)'};color:${n.id === selId ? '#e9ddff' : '#cbd5e1'};">${n.photoIndex ? `<img alt="" src="${photoRoot}card-${Number(n.photoIndex)}.webp" style="display:block;width:62px;height:34px;object-fit:cover;border-radius:3px;">` : ''}${escapeHTML((n.title || n.type).replace(/\n/g, ' ').slice(0, 18))}</button>`
        ).join('');
        contentBox.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:5px;">${pills}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" data-add="card" style="padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:700;background:rgba(167,139,250,0.16);border:1px solid rgba(167,139,250,0.4);color:#e9ddff;cursor:pointer;">+ Card</button>
            <button type="button" data-add="text" style="padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:700;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:#e2e8f0;cursor:pointer;">+ 3D Text</button>
            <button type="button" data-add="ring" style="padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:700;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);color:#e2e8f0;cursor:pointer;">+ Ring</button>
            <button type="button" data-del="${escapeHTML(node.id)}" style="margin-left:auto;padding:4px 8px;border-radius:6px;font-size:10.5px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;cursor:pointer;">Delete</button>
          </div>
          <div><span style="${lblStyle}">Card label</span><input type="text" data-k="kicker" value="${escapeHTML((node.kicker || '').replace(/"/g, '&quot;'))}" style="${inpStyle}"></div>
          <div><span style="${lblStyle}">Headline</span><input type="text" data-k="title" value="${escapeHTML((node.title || '').replace(/\n/g, ' ').replace(/"/g, '&quot;'))}" style="${inpStyle}"></div>
          ${node.type === 'card' ? `
            <div><span style="${lblStyle}">Caption</span><input type="text" data-k="subtitle" value="${escapeHTML((node.subtitle || '').replace(/"/g, '&quot;'))}" style="${inpStyle}"></div>
            <div><span style="${lblStyle}">Card Backdrop Preset</span>
              <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;">
                ${['boardroom', 'vault', 'skyline', 'network'].map((p) => `<button type="button" data-preset="${p}" style="padding:5px 4px;border-radius:6px;font-size:10px;cursor:pointer;border:1px solid ${node.preset === p && !node.customImage ? ' #a78bfa' : 'rgba(255,255,255,0.12)'};background:${node.preset === p && !node.customImage ? 'rgba(167,139,250,0.16)' : '#0a0c12'};color:#e2e8f0;">${p}</button>`).join('')}
              </div>
            </div>
            <div><span style="${lblStyle}">Upload Custom Image</span><input type="file" accept="image/*" data-upload="1" style="font-size:11px;color:#cbd5e1;"></div>
          ` : ''}
          <details><summary>Card style and position</summary>
          ${node.type === 'card' ? `<label>Show card text <input type="checkbox" data-k="showText" ${node.showText !== false ? 'checked' : ''}></label>
            <label>Frame color <input type="color" data-k="accent" value="${escapeHTML(node.accent || '#cbd5e1')}"></label>
            ${[['frameWidth','Frame width',0,20,1],['radius','Corner radius',0,100,9],['cropZoom','Image zoom',1,3,1],['cropX','Image horizontal offset',-100,100,0],['cropY','Image vertical offset',-100,100,0]].map(([key,label,min,max,initial]) => `<label style="${lblStyle}">${label}<input type="number" min="${min}" max="${max}" step=".1" style="${inpStyle}" data-k="${key}" value="${Number(node[key] ?? initial)}"></label>`).join('')}` : ''}
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            <div><span style="${lblStyle}">Horizontal</span><input type="number" step="0.5" data-pos="x" value="${node.position.x}" style="${inpStyle}"></div>
            <div><span style="${lblStyle}">Vertical</span><input type="number" step="0.5" data-pos="y" value="${node.position.y}" style="${inpStyle}"></div>
            <div><span style="${lblStyle}">Depth</span><input type="number" step="1" data-pos="z" value="${node.position.z}" style="${inpStyle}"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <div><span style="${lblStyle}">Yaw (deg)</span><input type="number" step="5" data-k="rotationY" value="${node.rotationY || 0}" style="${inpStyle}"></div>
            <div><span style="${lblStyle}">Scale</span><input type="number" step="0.1" min="0.2" max="3" data-k="scale" value="${node.scale || 1}" style="${inpStyle}"></div>
          </div>
          </details>
        `;
        contentBox.querySelectorAll('[data-nid]').forEach((b) => b.onclick = () => { selId = b.dataset.nid; commit({ _selectedNodeId: selId }); renderNodeEditor(); });
        contentBox.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => {
          const t = b.dataset.add;
          const id = `${t}_${Date.now().toString().slice(-4)}`;
          cfg.nodes.push({ id, type: t, kicker: 'NEW INVESTIGATION', title: t === 'card' ? 'EMERGING EVIDENCE' : 'CRITICAL INTERCEPT', subtitle: 'VERIFIED TELEMETRY', preset: 'vault', customImage: '', accent: ' #a78bfa', position: { x: 0, y: 0.4, z: -24 }, rotationY: 0, scale: 1 });
          selId = id;
          commit({ nodes: cfg.nodes, _selectedNodeId: id });
          renderNodeEditor();
        });
        contentBox.querySelector('[data-del]')?.addEventListener('click', (e) => {
          if (cfg.nodes.length <= 1) return;
          const delId = e.currentTarget.dataset.del;
          cfg.nodes = cfg.nodes.filter((n) => n.id !== delId);
          selId = cfg.nodes[0]?.id;
          commit({ nodes: cfg.nodes, _selectedNodeId: selId });
          renderNodeEditor();
        });
        contentBox.querySelectorAll('[data-k]').forEach((el) => el.addEventListener('input', () => {
          const k = el.dataset.k;
          if (!el.checkValidity()) return;
          node[k] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value;
          commit({ nodes: cfg.nodes });
        }));
        contentBox.querySelectorAll('[data-pos]').forEach((el) => el.addEventListener('input', () => {
          node.position[el.dataset.pos] = Number(el.value) || 0;
          commit({ nodes: cfg.nodes });
        }));
        contentBox.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
          node.preset = b.dataset.preset;
          node.customImage = '';
          commit({ nodes: cfg.nodes });
          renderNodeEditor();
        }));
        contentBox.querySelector('[data-upload]')?.addEventListener('change', (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const rd = new FileReader();
          rd.onload = () => {
            node.customImage = rd.result;
            ensureImage(rd.result, () => commit({ nodes: cfg.nodes }));
            commit({ nodes: cfg.nodes });
            renderNodeEditor();
          };
          rd.readAsDataURL(f);
        });
      };
      panes.content.acSelect = () => {
        Object.assign(cfg,getEngineConfig(mode,window.tplGetContextualData?.(tplId)));
        selId = cfg._selectedNodeId || selId;
        renderNodeEditor();
      };
      renderNodeEditor();
      panes.content.appendChild(contentBox);

      panes.motion.innerHTML = `<div style="${secStyle}">
        <label style="font-size:12px;color:#e2e8f0;">Auto-Fly Cruise Speed <input type="range" min="0.2" max="3" step="0.1" value="${cfg.flySpeed}" data-m="flySpeed" style="width:100%;"></label>
        <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Spline Flight Path Guide</span><input type="checkbox" ${cfg.showPath ? 'checked' : ''} data-chk="showPath"></label>
      </div>`;
      panes.look.innerHTML = `<div style="${secStyle}">
        <label style="font-size:12px;color:#e2e8f0;">Volumetric Fog Depth <input type="range" min="0.004" max="0.03" step="0.002" value="${cfg.fogDensity}" data-m="fogDensity" style="width:100%;"></label>
        <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Orbital Gold Floor Rings</span><input type="checkbox" ${cfg.showRings ? 'checked' : ''} data-chk="showRings"></label>
      </div>`;
      panes.effects.innerHTML = `<div style="${secStyle}">
        <label style="font-size:12px;color:#e2e8f0;">Golden Dust Particles <input type="range" min="0" max="2" step="0.1" value="${cfg.dustIntensity}" data-m="dustIntensity" style="width:100%;"></label>
      </div>`;
    } else {
      // CHRONICLE 3D Inspector
      let selIdx = Math.max(0,cfg.chapters.findIndex(ch => ch.id === cfg._selectedChapter));
      const cBox = document.createElement('div');
      cBox.style.cssText = secStyle;
      const renderChapEditor = () => {
        const ch = cfg.chapters[selIdx] || cfg.chapters[0];
        const pills = cfg.chapters.map((c, i) =>
          `<button type="button" data-ci="${i}" style="padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:600;cursor:pointer;border:1px solid ${i === selIdx ? '#a78bfa' : 'rgba(255,255,255,0.12)'};background:${i === selIdx ? 'rgba(167,139,250,0.18)' : 'rgba(0,0,0,0.4)'};color:${i === selIdx ? '#e9ddff' : '#cbd5e1'};">${escapeHTML(c.code.split(' ')[0])}</button>`
        ).join('');
        cBox.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;gap:5px;">${pills}</div>
          <div><span style="${lblStyle}">Chapter Code</span><input type="text" data-ck="code" value="${escapeHTML((ch.code || '').replace(/"/g, '&quot;'))}" style="${inpStyle}"></div>
          <div><span style="${lblStyle}">Chapter Headline</span><input type="text" data-ck="title" value="${escapeHTML((ch.title || '').replace(/\n/g, ' ').replace(/"/g, '&quot;'))}" style="${inpStyle}"></div>
          <div><span style="${lblStyle}">Telemetry / Data Strip</span><input type="text" data-ck="subtitle" value="${escapeHTML((ch.subtitle || '').replace(/"/g, '&quot;'))}" style="${inpStyle}"></div>
          <div><span style="${lblStyle}">Accent Color</span><input type="color" data-ck="accent" value="${ch.accent || '#a78bfa'}"></div>
        `;
        cBox.querySelectorAll('[data-ci]').forEach((b) => b.onclick = () => { selIdx = Number(b.dataset.ci); commit({_selectedChapter:cfg.chapters[selIdx]?.id}); renderChapEditor(); });
        cBox.querySelectorAll('[data-ck]').forEach((el) => el.addEventListener('input', () => {
          ch[el.dataset.ck] = el.value;
          commit({ chapters: cfg.chapters });
        }));
      };
      panes.content.acSelect = () => {
        Object.assign(cfg,getEngineConfig(mode,window.tplGetContextualData?.(tplId)));
        selIdx = Math.max(0,cfg.chapters.findIndex(ch => ch.id === cfg._selectedChapter));
        renderChapEditor();
      };
      renderChapEditor();
      panes.content.appendChild(cBox);

      panes.motion.innerHTML = `<div style="${secStyle}">
        <label style="font-size:12px;color:#e2e8f0;">Camera Flythrough Speed <input type="range" min="0.2" max="3" step="0.1" value="${cfg.flySpeed}" data-m="flySpeed" style="width:100%;"></label>
        <label style="font-size:12px;color:#e2e8f0;">3D Artifact Spin Speed <input type="range" min="0" max="3" step="0.1" value="${cfg.artifactSpinSpeed}" data-m="artifactSpinSpeed" style="width:100%;"></label>
      </div>`;
      panes.look.innerHTML = `<div style="${secStyle}">
        <label style="font-size:12px;color:#e2e8f0;">Volumetric Fog Density <input type="range" min="0.005" max="0.04" step="0.002" value="${cfg.fogDensity}" data-m="fogDensity" style="width:100%;"></label>
        <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Architectural Gold Grid</span><input type="checkbox" ${cfg.showGrid ? 'checked' : ''} data-chk="showGrid"></label>
      </div>`;
      panes.effects.innerHTML = `<div style="${secStyle}">
        <span style="font-size:11.5px;color:#94a3b8;">Includes Refractive Monolith, Cyan/Gold Gyroscope, 3D Data Constellation, and Horizon Singularity Portal.</span>
      </div>`;
    }

    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) stage.acSelect = panes.content.acSelect;
    const viewCanvas = () => stage?.querySelector('.ac3d-stage-wrap canvas');
    const addButton = (parent, label, action) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.className = 'rg-ctx-tool-btn';
      el.addEventListener('click', action);
      parent.append(el);
      return el;
    };
    const tools = document.createElement('div');
    tools.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px';
    panes.motion.prepend(tools);
    const hand = addButton(tools, 'Hand', () => chooseTool('Hand'));
    const select = addButton(tools, 'Select', () => chooseTool('Select'));
    const syncTool = () => {
      hand.setAttribute('aria-pressed', String(cfg.tool === 'Hand'));
      select.setAttribute('aria-pressed', String(cfg.tool === 'Select'));
    };
    const chooseTool = tool => { commit({tool}); syncTool(); };
    syncTool();
    addButton(tools, 'Reset view', () => {
      const cv = viewCanvas();
      if (!cv) return;
      cv.acFocus = null;
      cv.acProgress = null;
      cv.acRedraw?.();
    });
    addButton(tools, 'Focus selection', () => {
      const cv = viewCanvas();
      if (!cv) return;
      cv.acFocus = isAureate ? cfg._selectedNodeId || cfg.nodes[0]?.id : cfg._selectedChapter || cfg.chapters[0]?.id;
      cv.acRedraw?.();
    });

    const directions = {'Original':[.24,-.12],'Left to right':[.62,0],'Right to left':[-.62,0],
      'Bottom to top':[0,-.55],'Top to bottom':[0,.55],'Custom path':[.5,-.35]};
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px';
    tools.after(grid);
    const directionButtons = [];
    for (const [label,[dx,dy]] of Object.entries(directions)) {
      const tile = addButton(grid,label,() => {
        const cv = viewCanvas();
        if (cv) {cv.acFocus = null; cv.acProgress = null;}
        commit({direction:label});
        directionButtons.forEach(([name,button]) => button.setAttribute('aria-pressed',String(name === label)));
      });
      tile.style.cssText = 'height:auto;min-height:56px;display:grid;justify-items:center;padding:5px;overflow:hidden';
      tile.setAttribute('aria-pressed', String(cfg.direction === label));
      directionButtons.push([label,tile]);
      const stageIcon = document.createElement('span');
      stageIcon.style.cssText = 'position:relative;display:block;width:76px;height:28px;background:#111827;border:1px solid #475569;border-radius:4px';
      const dot = document.createElement('span');
      dot.style.cssText = 'position:absolute;left:50%;top:50%;width:7px;height:7px;background:#c4b5fd;border-radius:50%';
      stageIcon.append(dot);
      tile.prepend(stageIcon);
      const a = [dx * 40,dy * 18];
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        dot.animate([{transform:`translate(${-a[0]}px,${-a[1]}px)`,scale:label === 'Original' ? .45 : 1},
          {transform:`translate(${a[0]}px,${a[1]}px)`,scale:label === 'Original' ? 1.5 : 1}],
        {duration:1350,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
      }
    }
    const advanced = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Camera timing';
    advanced.append(summary);
    const field = (parent,label,input) => {
      const row = document.createElement('label');
      row.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin:6px 0;color:#cbd5e1;font-size:12px';
      input.style.cssText = inpStyle;
      row.append(label,input);
      parent.append(row);
    };
    const easing = document.createElement('select');
    for (const option of ['Linear','Ease in and out']) easing.add(new Option(option));
    easing.value = cfg.easing;
    easing.onchange = () => commit({easing:easing.value});
    field(advanced,'Easing',easing);
    for (const [key,label,min,max,step] of [['hold','Hold (seconds)',0,8,.1],['stop','Hold position',0,1,.01]]) {
      const input = document.createElement('input');
      Object.assign(input,{type:'number',min,max,step,value:cfg[key]});
      input.onchange = () => {if (input.checkValidity()) commit({[key]:Number(input.value)});};
      field(advanced,label,input);
    }
    for (let i = 0; i < 3; i++) {
      for (let axis = 0; axis < 2; axis++) {
        const input = document.createElement('input');
        Object.assign(input,{type:'number',min:-12,max:12,step:.1,value:cfg.waypoints[i]?.[axis] ?? 0});
        input.onchange = () => {
          if (!input.checkValidity()) return;
          const next = cfg.waypoints.map(point => [...point]);
          next[i][axis] = Number(input.value);
          commit({direction:'Custom path',waypoints:next});
          directionButtons.forEach(([name,button]) => button.setAttribute('aria-pressed',String(name === cfg.direction)));
        };
        field(advanced, ['Start','Middle','End'][i] + (axis ? ' height' : ' horizontal offset'),input);
      }
    }
    panes.motion.append(advanced);

    const look = document.createElement('div');
    look.style.cssText = secStyle;
    panes.look.prepend(look);
    if (isAureate) {
      const style = document.createElement('select');
      for (const value of ['Photo gallery','Dossier']) style.add(new Option(value));
      style.value = cfg.galleryStyle;
      style.onchange = () => {
        const photo = style.value === 'Photo gallery';
        const saved = cfg.galleryStyle === 'Photo gallery' ? {photoNodes:cfg.nodes} : {dossierNodes:cfg.nodes};
        const nodes = structuredClone(photo ? cfg.photoNodes || galleryNodes : cfg.dossierNodes || AUREATE_DEFAULT_NODES);
        commit({...saved,galleryStyle:style.value,nodes,_selectedNodeId:nodes[0]?.id});
        panes.content.acSelect?.();
      };
      field(look,'Card style',style);
    }
    const background = document.createElement('input');
    background.type = 'file';
    background.accept = 'image/*';
    background.onchange = () => {
      const file = background.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => commit({background:String(reader.result)});
      reader.readAsDataURL(file);
    };
    field(look,'Replace scene background',background);
    addButton(look,'Restore backdrop',() => {background.value = ''; commit({background:''});});

    [panes.motion, panes.look, panes.effects].forEach((pane) => {
      pane.querySelectorAll('[data-m]').forEach((el) => el.addEventListener('input', () => commit({ [el.dataset.m]: Number(el.value) })));
      pane.querySelectorAll('[data-chk]').forEach((el) => el.addEventListener('change', () => commit({ [el.dataset.chk]: el.checked })));
    });
  }

  window.AureateChronicle3D = {
    defaults,
    getEngineConfig,
    mountStage,
    stepStage,
    drawTimeline,
    inspectorPanes
  };
})();
