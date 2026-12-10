(() => {
  'use strict';

  // =========================================================================
  // AUREATE 3D (cinematic-card-flythrough) & CHRONICLE 3D (spatial-3d-motion-suite)
  // Self-contained Three.js WebGL + interactive 3D drag/tap + Clean Visual Inspector
  // =========================================================================

  const AUREATE_DEFAULT_NODES = [
    { id: 'card_1', type: 'card', kicker: 'BANKING CONGLOMERATE', title: 'FINANCIAL MONOPOLY', subtitle: 'CAPITAL FLOW: $84.2B IN OFFSHORE TRANSFERS', preset: 'boardroom', customImage: '', accent: '#a855f7', position: { x: -1.2, y: 0.4, z: -12 }, rotationY: 16, scale: 1.0 },
    { id: 'text_1', type: 'text', kicker: 'CHAPTER I // THE ARCHITECTURE', title: 'FOLLOW THE\nINVISIBLE LEDGER', subtitle: '', accent: '#a855f7', position: { x: 5.8, y: 1.8, z: -18 }, rotationY: -22, scale: 1.0 },
    { id: 'obj_1', type: 'polyhedron', kicker: 'ARTIFACT 01', title: 'SOVEREIGN NODE', accent: '#c084fc', position: { x: 5.2, y: -1.1, z: -14 }, rotationY: 0, scale: 1.0 },
    { id: 'card_2', type: 'card', kicker: 'SHADOW LIQUIDITY', title: 'THE OFFSHORE LABYRINTH', subtitle: 'SHELL ENTITIES: 14,920 REGISTERED HOLDINGS', preset: 'vault', customImage: '', accent: '#a855f7', position: { x: 2.2, y: 0.2, z: -36 }, rotationY: -18, scale: 1.05 },
    { id: 'obj_2', type: 'ring', kicker: 'TELEMETRY', title: 'ORBITAL CLEARING', accent: '#c084fc', position: { x: -5.4, y: 0.6, z: -33 }, rotationY: 25, scale: 1.15 },
    { id: 'text_2', type: 'text', kicker: 'DATA INTERCEPT // 04:19 UTC', title: 'ZERO AUDIT\nJURISDICTIONS', subtitle: '', accent: '#a855f7', position: { x: -5.5, y: 2.4, z: -42 }, rotationY: 24, scale: 0.95 },
    { id: 'card_3', type: 'card', kicker: 'ALGORITHMIC DOMINANCE', title: 'SYNTHETIC MARKETS', subtitle: 'HIGH-FREQUENCY VOLUME: 78.4% OF DAILY TRADES', preset: 'network', customImage: '', accent: '#a855f7', position: { x: -2.0, y: 0.5, z: -62 }, rotationY: 15, scale: 1.05 },
    { id: 'obj_3', type: 'monolith', kicker: 'MONOLITH', title: 'BLACKBOX CORE', accent: '#c084fc', position: { x: 5.5, y: -0.4, z: -60 }, rotationY: -20, scale: 1.1 },
    { id: 'card_4', type: 'card', kicker: 'GLOBAL CONSOLIDATION', title: 'THE FINAL MONOPOLY', subtitle: 'ASSET CONCENTRATION: $21.6T UNDER THREE FIRMS', preset: 'skyline', customImage: '', accent: '#a855f7', position: { x: 0.0, y: 0.4, z: -88 }, rotationY: 0, scale: 1.15 }
  ];

  const CHRONICLE_DEFAULT_CHAPTERS = [
    { id: 'ch0', code: '00 // PROLOGUE', title: 'THE ARCHITECTURE OF\nHIDDEN SYSTEMS', subtitle: 'INTERACTIVE 3D SPATIAL TIMELINE', z: 0, accent: '#a855f7' },
    { id: 'ch1', code: '01 // THE GENESIS', title: 'ILLUSION OF\nTRANSPARENCY', subtitle: 'SIGNAL LATENCY: 0.42 MS  |  OPACITY: 94.8%', z: -35, accent: '#a855f7' },
    { id: 'ch2', code: '02 // FEEDBACK LOOPS', title: 'THE PERPETUAL\nENGINE', subtitle: 'ANGULAR VELOCITY: 142 RAD/S  |  HARMONIC LOCK', z: -75, accent: '#38bdf8' },
    { id: 'ch3', code: '03 // THE NETWORK', title: 'NODES OF\nINFLUENCE', subtitle: 'CAPITAL: 78.4%  |  FILAMENTS: 1,024 ACTIVE', z: -115, accent: '#a855f7' },
    { id: 'ch4', code: '04 // EPILOGUE', title: 'BEYOND THE\nHORIZON', subtitle: 'EVENT HORIZON: 155.0M  |  TIMELINE COMPLETE', z: -155, accent: '#c084fc' }
  ];

  const financePhoto = '/assets/documentary-previews/synthetic-markets-night.webp';

  function styleSampleCard(node) {
    if (node.id !== 'card_3') return node;
    const stockImage = !node.customImage || node.customImage === '/assets/device-flythrough/city.webp';
    return {
      ...node,
      ...(stockImage && (!node.backdropType || ['preset','image'].includes(node.backdropType))
        ? {backdropType:'image', customImage:financePhoto} : {}),
      title: node.title === 'SYNTHETIC MARKETS' ? 'Synthetic markets' : node.title,
      subtitle: node.subtitle === 'HIGH-FREQUENCY VOLUME: 78.4% OF DAILY TRADES' ? 'High-frequency volume' : node.subtitle,
      showKicker: node.showKicker ?? (node.kicker !== 'ALGORITHMIC DOMINANCE')
    };
  }

  const adjustableReflections = new Set(['Clear glass','Engraved crystal','Crystal block','Curved engraved glass','Photo slab']);

  function drawReflection(ctx, node, w, h) {
    if (node.showReflections === false) return;
    ctx.save();
    ctx.globalAlpha = Number(node.reflectionStrength ?? .45);
    const gleam = ctx.createLinearGradient(0, 0, w*.40, h*.42);
    gleam.addColorStop(0,'rgba(223,241,255,.76)');
    gleam.addColorStop(.21,'rgba(188,222,255,.18)');
    gleam.addColorStop(.64,'rgba(188,222,255,0)');
    ctx.fillStyle = gleam;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
  }

  const defaults = {
    aureate: {
      motionStyle: 'Spline Flythrough',
      flySpeed: 1.0,
      starCount: 2400,
      dustIntensity: .25,
      fogDensity: 0.014,
      bgColor: '#090a0c',
      showRings: false,
      enableParallax: true,
      showPath: false,
      accentColor: '#a9a9a6',
      nodes: AUREATE_DEFAULT_NODES.map(node =>
          node.type === 'card' ? {
            ...styleSampleCard(node), visualStyle:'Dark Editorial', borderColor:'#555961', borderWidth:1,
            backdropType:'image', customImage:node.id === 'card_3' ? financePhoto : node.preset === 'skyline'
              ? '/assets/documentary-previews/photo-city.webp'
              : node.preset === 'boardroom' ? '/assets/boardroom/room.webp' : '/assets/device-flythrough/city.webp'
          } : {...node,accent:'#9d9da2'})
    },
    chronicle: {
      motionStyle: 'Z-Depth Flythrough',
      flySpeed: 1.0,
      fogDensity: 0.022,
      bgColor: '#06070a',
      dustCount: 1400,
      showGrid: true,
      showMonolith: true,
      showGyroscope: true,
      showConstellation: true,
      showSingularity: true,
      artifactSpinSpeed: 1.0,
      goldAccent: '#a855f7',
      cyanAccent: '#38bdf8',
      chapters: JSON.parse(JSON.stringify(CHRONICLE_DEFAULT_CHAPTERS))
    }
  };

  const interactiveState = {
    aureate: { orbitX: 0, orbitY: 0, manualProgress: null, selectedId: 'card_1', lastTime: -1, dragTool: 'orbit' },
    chronicle: { orbitX: 0, orbitY: 0, manualProgress: null, selectedIdx: 0, lastTime: -1, dragTool: 'orbit' }
  };

  let activeInspectorRefresh = null;
  const escapeField = value => String(value ?? '').replace(/[&<>"]/g, character => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'
  })[character]);

  const imgCache = new Map();
  function ensureImage(url, onLoad) {
    if (!url) return null;
    if (imgCache.has(url)) {
      const im = imgCache.get(url);
      if (onLoad && !im.complete) im.addEventListener('load', onLoad, {once:true});
      return im.complete && im.naturalWidth > 0 ? im : null;
    }
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => {
      glassAssetRevision++;
      if (onLoad) onLoad();
      window.dispatchEvent(new Event('flythrough-glass-loaded'));
    };
    im.src = url;
    imgCache.set(url, im);
    return null;
  }

  const chartHeights = [.65,.62,.58,.61,.49,.52,.38,.41,.27,.22,.16];
  const chartPoints = (w,h) => chartHeights.map((y,i) => [i === 0 ? 40 : 80+(i-1)*92,h*y]);

  function drawProceduralBackdrop(ctx, w, h, preset, node = {}) {
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, '#09090d');
    bgGrad.addColorStop(0.5, '#110d1b');
    bgGrad.addColorStop(1, '#070709');
    ctx.fillStyle = preset === 'solid' ? (node.backdropColor || '#101422') : bgGrad;
    ctx.fillRect(0, 0, w, h);
    if (preset === 'solid') return;

    ctx.save();
    if (preset === 'boardroom') {
      const winTop = h * 0.14, winBottom = h * 0.62;
      const skyGrad = ctx.createLinearGradient(0, winTop, 0, winBottom);
      skyGrad.addColorStop(0, '#0b111e');
      skyGrad.addColorStop(0.65, '#1e2433');
      skyGrad.addColorStop(1, '#3b2458');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(w * 0.14, winTop, w * 0.72, winBottom - winTop);
      for (let i = 0; i < 28; i++) {
        const bx = w * 0.15 + i * (w * 0.025);
        const bh = (Math.sin(i * 1.7) * 0.5 + 0.5) * (h * 0.28) + h * 0.06;
        const by = winBottom - bh;
        ctx.fillStyle = i % 3 === 0 ? '#0d1017' : '#141822';
        ctx.fillRect(bx, by, w * 0.021, bh);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(192, 132, 252, 0.45)' : 'rgba(147, 197, 253, 0.35)';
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
      tableGrad.addColorStop(0, '#1a1426');
      tableGrad.addColorStop(1, '#07060a');
      ctx.fillStyle = tableGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (preset === 'vault') {
      const cx = w * 0.65, cy = h * 0.42;
      for (let r = 260; r >= 40; r -= 36) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = r % 72 === 0 ? 'rgba(168, 85, 247, 0.4)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = r % 72 === 0 ? 4 : 1.5;
        ctx.stroke();
      }
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 45, cy + Math.sin(ang) * 45);
        ctx.lineTo(cx + Math.cos(ang) * 250, cy + Math.sin(ang) * 250);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.25)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else if (preset === 'skyline') {
      const horizon = h * 0.56;
      const glow = ctx.createRadialGradient(w * 0.5, horizon, 10, w * 0.5, horizon, w * 0.6);
      glow.addColorStop(0, 'rgba(139, 92, 246, 0.32)');
      glow.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 36; i++) {
        const bw = 24 + (i % 4) * 12;
        const bx = (i * 31) % w;
        const bh = 80 + ((i * 53) % 240);
        ctx.fillStyle = '#0c0d14';
        ctx.fillRect(bx, horizon - bh + 60, bw, bh + 120);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, horizon - bh + 60, bw, bh + 120);
      }
    } else {
      if (node.showGrid !== false) {
        ctx.strokeStyle = node.gridColor || 'rgba(168, 85, 247, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = 0; x < w; x += 48) { ctx.moveTo(x,0); ctx.lineTo(x,h); }
        for (let y = 0; y < h; y += 48) { ctx.moveTo(0,y); ctx.lineTo(w,y); }
        ctx.stroke();
      }
      if (node.showChart !== false) {
        ctx.beginPath();
        chartPoints(w,h).forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
        ctx.strokeStyle = node.chartColor || 'rgba(192, 132, 252, 0.72)';
        ctx.lineWidth = Number(node.chartWidth ?? 3);
        ctx.stroke();
      }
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

  const isMedia = node => ['image','video'].includes(node.type);
  const cardVideo = node => node.type === 'video' || (node.type === 'card' && node.backdropType === 'video') ? node.customVideo : '';
  const previewVideos = new Map();

  function loadCardVideo(cache, key, url) {
    let video = cache.get(key);
    if (video?.getAttribute('src') === url) return video;
    if (video) {
      video.removeAttribute('src');
      video.load();
    }
    video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.addEventListener('loadeddata', notifyMediaFrame);
    video.addEventListener('seeked', notifyMediaFrame);
    cache.set(key, video);
    video.src = url;
    return video;
  }

  let pendingMediaRefresh = false;
  function notifyMediaFrame() {
    if (pendingMediaRefresh) return;
    pendingMediaRefresh = true;
    requestAnimationFrame(() => {
      pendingMediaRefresh = false;
      window.dispatchEvent(new Event('flythrough-media-frame'));
    });
  }

  function drawCardMedia(ctx, media, width, height, cover, layout = {}) {
    const sourceWidth = media.videoWidth || media.naturalWidth;
    const sourceHeight = media.videoHeight || media.naturalHeight;
    if (!sourceWidth || !sourceHeight) return;
    const scale = (cover ? Math.max : Math.min)(width/sourceWidth,height/sourceHeight);
    const zoom = Number(layout.backdropScale ?? 1);
    const w = sourceWidth * scale * zoom, h = sourceHeight * scale * zoom;
    ctx.drawImage(media,(width-w)/2 + Number(layout.backdropX || 0),(height-h)/2 + Number(layout.backdropY || 0),w,h);
  }

  function buildCardCanvas(nodeData, isSelected, separateWater = false, frame = null, target = null) {
    const w = 1024, h = 600, pad = 18, radius = 26;
    const canvas = target || document.createElement('canvas');
    if (!target) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const accent = nodeData.accent || '#a855f7';
    const mediaOnly = isMedia(nodeData);
    const videoUrl = cardVideo(nodeData);
    const video = frame || (videoUrl && !target && loadCardVideo(previewVideos,videoUrl,videoUrl));
    const backdrop = nodeData.backdropType || (nodeData.customImage ? 'image' : 'preset');
    const image = (nodeData.type === 'image' || (!mediaOnly && backdrop === 'image')) && ensureImage(nodeData.customImage);
    const loaded = video?.readyState >= 2 ? video : image;

    if (mediaOnly) {
      ctx.fillStyle = '#09090d';
      ctx.fillRect(0, 0, w, h);
      if (loaded) drawCardMedia(ctx, loaded, w, h, false);
      return canvas;
    }

    ctx.save();
    roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
    ctx.clip();

    const editorial = nodeData.visualStyle && nodeData.visualStyle !== 'Original';
    const mediaHeight = editorial ? h * .70 : h;
    const mediaInFront = loaded && nodeData.imageLayer === 'front';
    if (loaded && !mediaInFront) {
      if (['Rain glass','Condensation','Frosted glass'].includes(nodeData.surface)) {
        ctx.filter = 'blur(' + Number(nodeData.glassBlur ?? (nodeData.surface === 'Rain glass' ? 2 : 9)) + 'px)';
      } else if (['Engraved crystal','Curved engraved glass'].includes(nodeData.surface)) {
        ctx.filter = 'grayscale(1) contrast(1.55) brightness(1.19)';
      }
      drawCardMedia(ctx, loaded, w, mediaHeight, true, nodeData);
      ctx.filter = 'none';
    } else {
      const preset = backdrop === 'solid' ? 'solid' : nodeData.preset || 'boardroom';
      drawProceduralBackdrop(ctx,w,h,'solid',nodeData);
      if (preset !== 'solid') {
        ctx.save();
        const zoom = Number(nodeData.backdropScale ?? 1);
        ctx.translate((1-zoom)*w/2+Number(nodeData.backdropX || 0),(1-zoom)*h/2+Number(nodeData.backdropY || 0));
        ctx.scale(zoom,zoom);
        drawProceduralBackdrop(ctx,w,h,preset,nodeData);
        ctx.restore();
      }
    }

    const finish = nodeData.surface || 'Original';
    const board = finish === 'Whiteboard' || finish === 'Paper';
    const assetFinish = nodeData.glassRenderer !== 'Procedural' || !['Clear glass','Tinted glass','Frosted glass','Rain glass','Cracked glass','Engraved crystal'].includes(finish);
    if (finish !== 'Original' && !assetFinish) {
      ctx.save();
      if (finish === 'Frosted glass' || finish === 'Engraved crystal') {
        ctx.fillStyle = finish === 'Engraved crystal' ? 'rgba(210,225,242,.38)' : 'rgba(200,222,244,.25)';
        ctx.fillRect(pad,pad,w-pad*2,h-pad*2);
        if (finish === 'Engraved crystal') ctx.filter = 'grayscale(1) contrast(1.35)';
      } else if (finish === 'Tinted glass') {
        ctx.fillStyle = nodeData.glassTint || 'rgba(111,143,235,.26)';
        ctx.globalAlpha = Number(nodeData.glassOpacity ?? .28);
        ctx.fillRect(pad,pad,w-pad*2,h-pad*2);
      } else if (finish === 'Rain glass') {
        ctx.fillStyle='rgba(125,190,220,.12)'; ctx.fillRect(pad,pad,w-pad*2,h-pad*2);
        ctx.strokeStyle='rgba(228,246,255,.25)'; ctx.lineWidth=2;
        for(let i=0;i<48;i++){const x=pad+((i*137)% (w-pad*2)), y=pad+((i*79)%(h-pad*2));ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+5,y+15,x-2,y+42+(i%6)*9);ctx.stroke();}
      } else if (finish === 'Cracked glass') {
        ctx.strokeStyle='rgba(239,249,255,.58)';ctx.lineWidth=2;
        for(let i=0;i<22;i++){const a=i*Math.PI/11, x=w*.59,y=h*.42;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*w, y+Math.sin(a)*h);ctx.stroke();}
      }
      ctx.restore(); ctx.filter='none'; ctx.globalAlpha=1;
    }

    if (assetFinish && !board && !adjustableReflections.has(finish) && !(separateWater && wetSurfaces.has(finish))) {
      drawGlassAsset(ctx, nodeData, pad, pad, w - pad * 2, h - pad * 2);
    }

    if (mediaInFront && !board) drawCardMedia(ctx, loaded, w, mediaHeight, true, nodeData);
    if (!board) {
    if (loaded && nodeData.visualStyle === 'Warm Gold') {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(222,156,76,.26)';
      ctx.fillRect(pad,pad,w-pad*2,mediaHeight-pad);
      ctx.restore();
    }
    if (!editorial) {
      const bottomFade = ctx.createLinearGradient(0, h * 0.35, 0, h);
      bottomFade.addColorStop(0, 'rgba(5, 5, 7, 0.05)');
      bottomFade.addColorStop(0.55, 'rgba(5, 5, 7, 0.78)');
      bottomFade.addColorStop(1, 'rgba(5, 5, 7, 0.96)');
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, h * 0.35, w, h * 0.65);
    }
    if (editorial) {
      ctx.fillStyle = ({'Dark Editorial':'#101216','Warm Gold':'#1b1713','Soft Glass':'rgba(22,34,46,.86)'})[nodeData.visualStyle] || '#101216';
      ctx.fillRect(pad,mediaHeight,w-pad*2,h-mediaHeight-pad);
      if (nodeData.visualStyle === 'Soft Glass') {
        const bandLight = ctx.createLinearGradient(0,mediaHeight,w,h);
        bandLight.addColorStop(0,'rgba(117,167,205,.17)');
        bandLight.addColorStop(.54,'rgba(117,167,205,0)');
        bandLight.addColorStop(1,'rgba(117,167,205,.13)');
        ctx.fillStyle = bandLight;
        ctx.fillRect(pad,mediaHeight,w-pad*2,h-mediaHeight-pad);
        ctx.fillStyle = 'rgba(163,202,229,.30)';
        ctx.fillRect(pad,mediaHeight,w-pad*2,2);
      }
    }
    ctx.save();
    ctx.translate(Number(nodeData.textX || 0),Number(nodeData.textY || 0));
    const leftMargin = 54, rightMargin = w - 54;
    const titleFont = nodeData.fontFamily || (editorial ? 'Georgia' : 'Inter');
    const titleSize = Number(nodeData.titleSize ?? (editorial ? 68 : 56));
    const headline = nodeData.title ?? 'Untitled chapter';
    const title = editorial && headline === headline.toUpperCase()
      ? headline.charAt(0) + headline.slice(1).toLowerCase() : editorial ? headline : headline.toUpperCase();
    if (nodeData.showKicker !== false && (!editorial || nodeData.kicker)) {
      ctx.font = editorial ? '500 19px Inter, sans-serif' : '700 22px Inter, sans-serif';
      ctx.fillStyle = nodeData.kickerColor || (editorial ? '#c5c5c7' : accent);
      ctx.fillText(editorial ? (nodeData.kicker || '') : (nodeData.kicker ?? 'INVESTIGATION').toUpperCase(),leftMargin,editorial ? h-151 : h-168);
    }
    if (nodeData.showTitle !== false) {
      ctx.font = `${editorial ? 500 : 800} ${titleSize}px "${titleFont}", ${editorial ? 'serif' : 'sans-serif'}`;
      const titleY = editorial ? h-95 : h-104;
      const highlight = nodeData.highlightText ?? (nodeData.id === 'card_3' && nodeData.visualStyle === 'Dark Editorial' ? 'markets' : '');
      const start = highlight ? title.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
      const naturalWidth = ctx.measureText(title).width;
      const fit = Math.min(1,(rightMargin-leftMargin)/Math.max(1,naturalWidth));
      if (start >= 0) {
        const offset = ctx.measureText(title.slice(0,start)).width*fit;
        const width = ctx.measureText(title.slice(start,start+highlight.length)).width*fit;
        ctx.fillStyle = nodeData.highlightColor || '#e9ca70';
        ctx.fillRect(leftMargin+offset-4,titleY-titleSize*.76,width+8,titleSize*.95);
      }
      ctx.fillStyle = nodeData.titleColor || '#f1eee7';
      ctx.fillText(title,leftMargin,titleY,rightMargin-leftMargin);
      const goldWord = nodeData.id === 'card_3' && nodeData.visualStyle === 'Warm Gold'
        ? title.toLowerCase().lastIndexOf('markets') : -1;
      if (goldWord >= 0 && !nodeData.titleColor) {
        const offset = ctx.measureText(title.slice(0,goldWord)).width * fit;
        ctx.save();
        ctx.beginPath();
        ctx.rect(leftMargin+offset,titleY-titleSize,rightMargin-leftMargin-offset,titleSize*1.3);
        ctx.clip();
        ctx.fillStyle = '#f2d58d';
        ctx.fillText(title,leftMargin,titleY,rightMargin-leftMargin);
        ctx.restore();
      }
      if (start >= 0) {
        const offset = ctx.measureText(title.slice(0,start)).width*fit;
        const width = ctx.measureText(title.slice(start,start+highlight.length)).width*fit;
        ctx.save();
        ctx.beginPath(); ctx.rect(leftMargin+offset-4,titleY-titleSize*.76,width+8,titleSize*.95); ctx.clip();
        const rgb = (nodeData.highlightColor || '#e9ca70').slice(1).match(/.{2}/g).map(value => parseInt(value,16));
        ctx.fillStyle = rgb[0]*.299+rgb[1]*.587+rgb[2]*.114 > 145 ? '#121216' : '#ffffff';
        ctx.fillText(title,leftMargin,titleY,rightMargin-leftMargin);
        ctx.restore();
      }
    }
    if (nodeData.showRule ?? !editorial) {
      ctx.beginPath(); ctx.moveTo(leftMargin,h-82); ctx.lineTo(rightMargin,h-82);
      ctx.strokeStyle = nodeData.ruleColor || accent; ctx.lineWidth = Number(nodeData.ruleWidth ?? 1.8); ctx.stroke();
    }
    if (nodeData.showSubtitle !== false && nodeData.subtitle) {
      ctx.font = editorial ? 'italic 38px Georgia, serif' : '600 21px "JetBrains Mono", monospace';
      ctx.fillStyle = nodeData.subtitleColor || '#d5d3d0';
      const caption = nodeData.subtitle;
      ctx.fillText(editorial && caption === caption.toUpperCase() ? caption.charAt(0)+caption.slice(1).toLowerCase() : caption,leftMargin,h-46,rightMargin-leftMargin);
    }
    ctx.restore();
    } else {
      drawGlassAsset(ctx, {...nodeData, glassOpacity:1}, pad, pad, w - pad * 2, h - pad * 2);
    }
    if (adjustableReflections.has(finish)) drawReflection(ctx, nodeData, w, h);
    drawMarker(ctx, nodeData, w, h);
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, radius);
    ctx.shadowColor = editorial ? nodeData.borderColor || '#555961' : accent;
    ctx.shadowBlur = editorial && nodeData.visualStyle === 'Dark Editorial' ? 0 : isSelected ? 28 : 16;
    if (!board && (nodeData.frameStyle || 'Original') !== 'None') {
      const frameStyle=nodeData.frameStyle || 'Original';
      ctx.strokeStyle = nodeData.borderColor || (frameStyle === 'Original' ? accent : (nodeData.glassTint || '#d6efff'));
      ctx.lineWidth = Number(nodeData.borderWidth ?? (isSelected ? 3.8 : frameStyle === 'Original' ? 2.2 : Math.max(1,Number(nodeData.glassThickness||.34)*5)));
      ctx.globalAlpha = Number(nodeData.glassOpacity ?? .8); ctx.stroke(); ctx.globalAlpha=1;
      if(frameStyle !== 'Original') { ctx.strokeStyle='rgba(230,247,255,.42)';ctx.lineWidth=1;ctx.stroke(); }
    }
    if (nodeData.visualStyle === 'Soft Glass' && finish === 'Clear glass' && nodeData.frameStyle !== 'None') {
      const rim = ctx.createLinearGradient(0,0,w,h);
      rim.addColorStop(0,'#d5e7f4');
      rim.addColorStop(.46,'#43596c');
      rim.addColorStop(1,'#c0ddf0');
      ctx.shadowBlur = 0;
      ctx.strokeStyle = rim;
      ctx.lineWidth = Number(nodeData.borderWidth ?? 2);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.restore();
    return canvas;
  }

  function buildFloatingTextCanvas(nodeData, separateWater = false) {
    const w = 1024, h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const accent = nodeData.accent || '#a855f7';
    if (nodeData.surface && nodeData.surface !== 'Original') {
      return buildCardCanvas(nodeData, false, separateWater);
    }

    if (nodeData.showRule !== false) { ctx.fillStyle = accent; ctx.shadowColor = accent; ctx.shadowBlur = 16; ctx.fillRect(48, 84, 6, 290); ctx.shadowBlur = 0; }
    if (nodeData.showKicker !== false) { ctx.font = '700 24px "JetBrains Mono", monospace'; ctx.fillStyle = nodeData.kickerColor || accent; ctx.fillText((nodeData.kicker ?? 'DATA POINT').toUpperCase(), 78, 114); }
    const lines = (nodeData.title ?? 'FLOATING TEXT').toUpperCase().split('\n');
    ctx.font = `800 72px "${nodeData.fontFamily || 'Inter'}", sans-serif`; ctx.fillStyle = nodeData.titleColor || '#ffffff'; ctx.shadowColor = 'rgba(0, 0, 0, 0.85)'; ctx.shadowBlur = 18;
    if (nodeData.showTitle !== false) lines.forEach((line, idx) => ctx.fillText(line, 78, 202 + idx * 82, w - 120));
    drawMarker(ctx, nodeData, w, h);
    return canvas;
  }

  function buildChapterPlaqueCanvas(ch, isSelected) {
    const w = 1024, h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const accent = ch.accent || '#a855f7';

    if (ch.customImage || (ch.surface && ch.surface !== 'Original')) return buildCardCanvas({...ch, kicker:ch.code}, isSelected);
    ctx.save();
    roundRectPath(ctx, 20, 20, w - 40, h - 40, 28);
    ctx.fillStyle = 'rgba(10, 12, 18, 0.84)';
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = isSelected ? 4 : 2.5;
    ctx.shadowColor = accent;
    ctx.shadowBlur = isSelected ? 26 : 16;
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
    drawMarker(ctx, ch, w, h);
    return canvas;
  }

  const glassAssets = {
    'Clear glass':'clear', 'Tinted glass':'clear', 'Shadowed glass':'shadowed',
    'Frosted glass':'frosted', 'Rain glass':'rain', Condensation:'condensation',
    'Cracked glass':'cracked', 'Engraved crystal':'block', 'Crystal block':'block',
    'Photo slab':'slab', 'Curved engraved glass':'curved', Whiteboard:'whiteboard', Paper:'paper'
  };
  const wetSurfaces = new Set(['Rain glass', 'Condensation']);
  let glassAssetRevision = 0;
  const glassImages = new Map();

  function glassImage(surface) {
    const name = glassAssets[surface];
    if (!name) return null;
    if (!glassImages.has(name)) {
      const image = new Image();
      image.onload = () => {
        glassAssetRevision++;
        window.dispatchEvent(new Event('flythrough-glass-loaded'));
      };
      image.src = '/assets/flythrough-glass/' + name + '.svg';
      glassImages.set(name, image);
    }
    const image = glassImages.get(name);
    return image.complete && image.naturalWidth ? image : null;
  }

  function drawGlassAsset(ctx, node, x, y, width, height) {
    const image = glassImage(node.surface);
    if (!image) return;
    ctx.save();
    ctx.globalAlpha = Number(node.glassOpacity ?? .78);
    ctx.filter = 'brightness(' + Number(node.glassLight ?? 1) + ')';
    ctx.drawImage(image, x, y, width, height);
    if (node.glassTint || node.surface === 'Tinted glass') {
      ctx.filter = 'none';
      ctx.globalAlpha *= .23;
      ctx.fillStyle = node.glassTint || '#86aaff';
      ctx.fillRect(x, y, width, height);
    }
    ctx.restore();
  }

  function drawMarker(ctx, node, width, height) {
    if (!node.markerText) return;
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.fillStyle = node.markerColor || '#14325f';
    const font = Number(node.markerSize || 54);
    ctx.font = 'italic 600 ' + font + 'px "Segoe Print", "Comic Sans MS", cursive';
    const x = width * Number(node.markerX ?? .12);
    const y = height * Number(node.markerY ?? .28);
    String(node.markerText).split('\n').forEach((line, i) => {
      ctx.fillText(line, x, y + i * font * 1.23, Math.max(1, width - x - 24));
    });
    ctx.restore();
  }

  const OBJECT_FINISHES = ['Original', ...Object.keys(glassAssets)];
  const cinematicLooks = {
    'Dark Editorial': {bgColor:'#090a0c',accentColor:'#a9a9a6',borderColor:'#555961',surface:'Original',showRings:false,starBrightness:.29},
    'Warm Gold': {bgColor:'#100c08',accentColor:'#c99c57',borderColor:'#cfa364',surface:'Original',showRings:true,starBrightness:.38},
    'Soft Glass': {bgColor:'#080e16',accentColor:'#9cbed5',borderColor:'#99b5ca',surface:'Clear glass',showRings:false,starBrightness:.4}
  };
  const sceneBackgrounds = {
    Black: '#000000',
    'Original':'#050507', 'Midnight blue':'#101b39', 'Charcoal studio':'#22242a',
    'Warm paper':'#cbbda1', 'Deep plum':'#26142f'
  };
  const objectPreviewMarkup = '<canvas data-object-style-preview width="360" height="180" aria-label="Selected style preview" style="width:100%;height:auto;display:block;border-radius:8px;background:#0f1420"></canvas>';
  let previewInstance;

  function previewObject(canvas, node, time = null, duration = 8) {
    if (!canvas || !node) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const artwork = node.type === 'card' || isMedia(node) ? buildCardCanvas(node, false)
      : node.type === 'text' ? buildFloatingTextCanvas(node)
      : !node.type ? buildChapterPlaqueCanvas(node, false) : null;
    if (artwork && time == null && !['Crystal block','Curved engraved glass','Engraved crystal','Photo slab'].includes(node.surface)) {
      const scale = Math.min(canvas.width / artwork.width, canvas.height / artwork.height);
      const width = artwork.width * scale, height = artwork.height * scale;
      ctx.drawImage(artwork,(canvas.width-width)/2,(canvas.height-height)/2,width,height);
      return;
    }
    if (!window.THREE) {
      if (artwork) ctx.drawImage(artwork,0,0,canvas.width,canvas.height);
      return;
    }
    if (!previewInstance) {
      const buffer = document.createElement('canvas');
      buffer.width = 360;
      buffer.height = 180;
      try {
        previewInstance = createThreeInstance(buffer,'aureate',defaults.aureate);
      } catch {
        if (artwork) ctx.drawImage(artwork,0,0,canvas.width,canvas.height);
        return;
      }
      const {scene,nodesGroup} = previewInstance;
      scene.children.filter(object => object !== nodesGroup && !object.isLight).forEach(object => { object.visible = false; });
      scene.background.set('#0f1420');
      scene.fog = null;
      scene.add(new window.THREE.HemisphereLight(0xddeeff,0x43334d,2));
    }
    const inst = previewInstance;
    const sample = {...node, kicker:node.kicker ?? node.code, id:'style-preview', type:node.type || 'card', position:{x:0,y:0,z:0}, rotationY:0, scale:1};
    syncNodesToInstance(inst,{nodes:[sample]});
    const object = inst.nodesGroup.children[0];
    applyObjectMotion(object,time ?? 0,duration,time == null);
    const distance = Math.max(8, Number(node.glassWidth ?? 1)*6.5, Number(node.glassHeight ?? 1)*6.5);
    inst.camera.position.set(distance*.46,distance*.22,distance);
    inst.camera.lookAt(0,0,0);
    inst.renderer.render(inst.scene,inst.camera);
    ctx.drawImage(inst.renderer.domElement,0,0,canvas.width,canvas.height);
  }

  function bindStylePreview(section, node) {
    const canvas = section.querySelector('[data-object-style-preview]');
    const update = () => previewObject(canvas,node);
    if (canvas) {
      update();
      const onLoad = () => {
        if (canvas.isConnected) update();
        else {
          window.removeEventListener('flythrough-glass-loaded',onLoad);
          window.removeEventListener('flythrough-media-frame',onLoad);
        }
      };
      window.addEventListener('flythrough-glass-loaded',onLoad);
      if (cardVideo(node)) window.addEventListener('flythrough-media-frame',onLoad);
    }
    return update;
  }

  function imageLayerControl(node, attribute) {
    return `<label class="rg-field-group"><span class="rg-field-label">Image placement</span>
      <select class="rg-select" data-${attribute}="imageLayer">
        <option value="behind">Behind glass</option>
        <option value="front" ${node.imageLayer === 'front' ? 'selected' : ''}>In front of glass</option>
      </select></label>`;
  }

  function glassControls(node, attribute = 'k') {
    const isShape = node.type && !['card','text'].includes(node.type);
    const label = isShape ? 'Shape material' : node.type === 'text' ? 'Text treatment' : 'Card style';
    const styles = isShape ? OBJECT_FINISHES.filter(style => !['Whiteboard','Paper','Photo slab'].includes(style)) : OBJECT_FINISHES;
    return `
            <div class="rg-field-group"><label class="rg-field-label">${label}</label><select class="rg-select" data-${attribute}="surface">${styles.map(v=>`<option ${node.surface===v?'selected':''}>${v}</option>`).join('')}</select>
              ${objectPreviewMarkup}
            </div>
            ${adjustableReflections.has(node.surface) && (node.type === 'card' || node.type === 'text') ? `
              <label><input type="checkbox" data-${attribute}="showReflections" ${node.showReflections !== false ? 'checked' : ''}> Surface reflections</label>
              <label class="rg-field-group"><span class="rg-field-label">Reflection intensity</span><input class="rg-range" type="range" min="0" max="1" step=".05" data-${attribute}="reflectionStrength" value="${node.reflectionStrength ?? .45}"></label>
            ` : ''}
            <details><summary>Fine tune style</summary>
            <div class="rg-field-group"><label class="rg-field-label">Frame / edge</label><select class="rg-select" data-${attribute}="frameStyle">${['Original','None','Clear glass','Tinted glass','Beveled crystal','Frosted glass'].map(v=>`<option ${((node.frameStyle||'Original')===v)?'selected':''}>${v}</option>`).join('')}</select></div>
            <label class="rg-field-group"><span class="rg-field-label">Glass rendering</span><select class="rg-select" data-${attribute}="glassRenderer"><option>Asset</option><option ${node.glassRenderer === 'Procedural' ? 'selected' : ''}>Procedural</option></select></label>
            ${[
              ['glassWidth','Width',.25,3,.05,1],['glassHeight','Height',.25,3,.05,1],
              ['glassLight','Light',.1,2.5,.05,1],['glassBlur','Background blur',0,30,1,5],
              ...(wetSurfaces.has(node.surface) ? [['waterDensity','Water scale / density',.5,4,.05,1],
                ['waterStretch','Streak length',.5,3,.05,1],['waterOpacity','Water visibility',0,1,.05,.68],
                ['waterSpeed','Water movement',0,4,.05,0]] : [])
            ].map(([key,label,min,max,step,value]) => `<label class="rg-field-group"><span class="rg-field-label">${label}</span><input class="rg-range" type="range" min="${min}" max="${max}" step="${step}" data-${attribute}="${key}" value="${node[key] ?? value}"></label>`).join('')}
            ${(!node.type || ['card','text'].includes(node.type)) ? `
              <label class="rg-field-group"><span class="rg-field-label">Marker text</span><textarea class="rg-input" data-${attribute}="markerText" rows="3">${escapeField(node.markerText)}</textarea></label>
              <label class="rg-field-group"><span class="rg-field-label">Marker color</span><input type="color" class="rg-color-input" data-${attribute}="markerColor" value="${node.markerColor || '#14325f'}"></label>
              ${[['markerSize','Marker size',18,130,1,54],['markerX','Text horizontal position',.02,.85,.01,.12],['markerY','Text vertical position',.12,.95,.01,.28]]
                .map(([key,label,min,max,step,value])=>`<label class="rg-field-group"><span class="rg-field-label">${label}</span><input type="range" class="rg-range" data-${attribute}="${key}" min="${min}" max="${max}" step="${step}" value="${node[key] ?? value}"></label>`).join('')}
            ` : ''}
            <div class="rg-field-group"><label class="rg-field-label">Glass tint</label><input type="color" class="rg-color-input" data-${attribute}="glassTint" value="${node.glassTint||'#a9c9ec'}"></div>
            <div class="rg-field-group"><label class="rg-field-label">Glass opacity / thickness</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input type="range" min="0.1" max="1" step=".05" data-${attribute}="glassOpacity" value="${node.glassOpacity??.78}"><input type="range" min=".04" max="1.1" step=".02" data-${attribute}="glassThickness" value="${node.glassThickness??.34}"></div></div>
            </details>
    `;
  }

  const OBJECT_MOTIONS = ['None','Fade in','Fade out','Wipe in','Slide left','Slide right','Rise','Drop','Zoom in','Zoom out','Spin in','Float','Pulse'];
  const objectMotionProgress = (node, time, duration) => {
    const start = Math.max(0, Number(node.motionDelay || 0));
    const length = Math.max(.1, Number(node.motionDuration || .8));
    const end = Math.max(start, Number(node.exitAt ?? (duration - length)));
    if (node.objectExit && node.objectExit !== 'None' && time >= end) return { effect: node.objectExit, p: Math.max(0, Math.min(1, (time-end)/length)), exiting:true };
    if (node.objectEnter && time < start + length) return { effect: node.objectEnter, p: Math.max(0, Math.min(1, (time-start)/length)), exiting:false };
    return { effect:'None',p:1,exiting:false };
  };

  const instances = new WeakMap();

  function getEngineConfig(mode, customData) {
    const base = defaults[mode];
    const src = customData || {};
    if (mode === 'aureate') {
      return {
        motionStyle: src.motionStyle || base.motionStyle,
        flySpeed: Number(src.flySpeed ?? base.flySpeed),
        starCount: Number(src.starCount ?? base.starCount),
        dustIntensity: Number(src.dustIntensity ?? base.dustIntensity),
        fogDensity: Number(src.fogDensity ?? base.fogDensity),
        bgColor: src.bgColor || base.bgColor,
      backgroundStyle: src.backgroundStyle || 'Original',
        showStars: src.showStars !== false,
        cinematicLook: src.cinematicLook || 'Dark Editorial',
        starSpeed: Number(src.starSpeed ?? .45),
        starDirection: src.starDirection || 'Forward',
        starDensity: Number(src.starDensity ?? .28),
        starBrightness: Number(src.starBrightness ?? .29),
        starDepth: Number(src.starDepth ?? 1),
        cameraHold: Number(src.cameraHold ?? .16),
        cameraEase: src.cameraEase || 'Cinematic',
        showRings: src.showRings !== undefined ? Boolean(src.showRings) : base.showRings,
        enableParallax: src.enableParallax !== undefined ? Boolean(src.enableParallax) : base.enableParallax,
        showPath: src.showPath !== undefined ? Boolean(src.showPath) : base.showPath,
        accentColor: src.accentColor || base.accentColor,
        nodes: Array.isArray(src.nodes) && src.nodes.length ? src.nodes : base.nodes
      };
    }
    return {
      motionStyle: src.motionStyle || base.motionStyle,
      flySpeed: Number(src.flySpeed ?? base.flySpeed),
      fogDensity: Number(src.fogDensity ?? base.fogDensity),
      bgColor: src.bgColor || base.bgColor,
      backgroundStyle: src.backgroundStyle || 'Original',
      dustCount: Number(src.dustCount ?? base.dustCount),
      showGrid: src.showGrid !== undefined ? Boolean(src.showGrid) : base.showGrid,
      showMonolith: src.showMonolith !== undefined ? Boolean(src.showMonolith) : base.showMonolith,
      showGyroscope: src.showGyroscope !== undefined ? Boolean(src.showGyroscope) : base.showGyroscope,
      showConstellation: src.showConstellation !== undefined ? Boolean(src.showConstellation) : base.showConstellation,
      showSingularity: src.showSingularity !== undefined ? Boolean(src.showSingularity) : base.showSingularity,
      artifactSpinSpeed: Number(src.artifactSpinSpeed ?? base.artifactSpinSpeed),
      goldAccent: src.goldAccent || base.goldAccent,
      cyanAccent: src.cyanAccent || base.cyanAccent,
      chapters: Array.isArray(src.chapters) && src.chapters.length ? src.chapters : base.chapters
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
    scene.background = new THREE.Color(cfg.bgColor || '#050507');
    scene.fog = new THREE.FogExp2(cfg.bgColor || '#050507', cfg.fogDensity);

    const camera = new THREE.PerspectiveCamera(mode === 'aureate' ? 48 : 45, (canvas.width || 1280) / (canvas.height || 720), 0.1, 350);

    const inst = { mode, renderer, scene, camera, nodesGroup: new THREE.Group(), interactiveMeshes: [], cfgSignature: '' };
    scene.add(inst.nodesGroup);

    if (mode === 'aureate') {
      scene.add(new THREE.AmbientLight(0xffffff, 0.48));
      const p1 = new THREE.PointLight(0xa855f7, 2.2, 85); p1.position.set(8, 12, -20); scene.add(p1);
      const p2 = new THREE.PointLight(0x8b5cf6, 1.8, 95); p2.position.set(-10, 6, -55); scene.add(p2);
      const p3 = new THREE.PointLight(0xc084fc, 2.0, 100); p3.position.set(0, 10, -85); scene.add(p3);

      const sGeo = new THREE.BufferGeometry();
      const sPos = new Float32Array(cfg.starCount * 3);
      const sCol = new Float32Array(cfg.starCount * 3);
      const cW = new THREE.Color('#ffffff'), cP = new THREE.Color('#c084fc'), cC = new THREE.Color('#93c5fd');
      for (let i = 0; i < cfg.starCount; i++) {
        sPos[i * 3] = (Math.random() - 0.5) * 180;
        sPos[i * 3 + 1] = (Math.random() - 0.35) * 110;
        sPos[i * 3 + 2] = 20 - Math.random() * 180;
        const r = Math.random();
        const col = r > 0.72 ? cP : (r > 0.25 ? cW : cC);
        sCol[i * 3] = col.r; sCol[i * 3 + 1] = col.g; sCol[i * 3 + 2] = col.b;
      }
      sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
      sGeo.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
      inst.starField = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.24, vertexColors: true, transparent: true, opacity: 0.85 }));
      inst.starField.material.vertexColors = false;
      inst.starField.material.color.set('#dbe5f2');
      inst.starField.material.size = .15;
      scene.add(inst.starField);

      const dCount = 900;
      const dGeo = new THREE.BufferGeometry();
      const dPos = new Float32Array(dCount * 3);
      for (let i = 0; i < dCount; i++) {
        dPos[i * 3] = (Math.random() - 0.5) * 42;
        dPos[i * 3 + 1] = (Math.random() - 0.3) * 22;
        dPos[i * 3 + 2] = 10 - Math.random() * 130;
      }
      dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
      inst.dustSystem = new THREE.Points(dGeo, new THREE.PointsMaterial({ color: cfg.accentColor || '#a855f7', size: 0.14, transparent: true, opacity: 0.55 * cfg.dustIntensity, blending: THREE.AdditiveBlending, depthWrite: false }));
      scene.add(inst.dustSystem);
      const trails = new THREE.BufferGeometry();
      trails.setAttribute('position',new THREE.BufferAttribute(new Float32Array(42*6),3));
      inst.starTrails = new THREE.LineSegments(trails,new THREE.LineBasicMaterial({
        color:'#dbe5f2',transparent:true,opacity:0,depthWrite:false
      }));
      inst.starTrails.frustumCulled = false;
      scene.add(inst.starTrails);

      const ringsGrp = new THREE.Group();
      ringsGrp.position.set(0, -3.4, -45);
      [12, 20, 28, 38, 50, 64, 80, 98].forEach((radius, idx) => {
        const pts = [];
        for (let s = 0; s <= 128; s++) {
          const th = (s / 128) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(th) * radius, 0, Math.sin(th) * radius));
        }
        ringsGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: idx % 2 === 0 ? 0x8b5cf6 : 0x3b2a5f, transparent: true, opacity: idx % 2 === 0 ? 0.38 : 0.24 })));
      });
      inst.floorRingsGroup = ringsGrp;
      scene.add(ringsGrp);

      inst.cameraCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.7, 2.0),
        new THREE.Vector3(-0.3, 0.6, -16.0),
        new THREE.Vector3(0.8, 0.5, -34.0),
        new THREE.Vector3(-0.6, 0.6, -56.0),
        new THREE.Vector3(0.0, 0.6, -77.0)
      ]);
      const pPts = inst.cameraCurve.getPoints(160);
      inst.pathLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pPts), new THREE.LineBasicMaterial({ color: 0xa855f7, transparent: true, opacity: cfg.showPath ? 0.34 : 0.0 }));
      inst.pathLine.position.y = -2.2;
      scene.add(inst.pathLine);
    } else {
      scene.add(new THREE.AmbientLight(0x1e2436, 1.2));
      const gLight = new THREE.PointLight(0xa855f7, 3.2, 60); gLight.position.set(6, 5, -30); scene.add(gLight);
      const cLight = new THREE.PointLight(0x38bdf8, 2.8, 65); cLight.position.set(-7, 4, -72); scene.add(cLight);
      const hLight = new THREE.PointLight(0xc084fc, 4.0, 80); hLight.position.set(0, 2, -155); scene.add(hLight);

      const gridHelper = new THREE.GridHelper(240, 80, 0x8b5cf6, 0x161b26);
      gridHelper.position.set(0, -4.5, -80);
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.24;
      inst.gridFloor = gridHelper;
      scene.add(gridHelper);

      const pCount = cfg.dustCount;
      const pGeo = new THREE.BufferGeometry();
      const pPos = new Float32Array(pCount * 3);
      const pCol = new Float32Array(pCount * 3);
      const cG = new THREE.Color(cfg.goldAccent), cB = new THREE.Color(cfg.cyanAccent);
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

      const mono = new THREE.Group();
      mono.position.set(3.2, 0.2, -35);
      const slabGeo = new THREE.BoxGeometry(2.4, 4.8, 0.65);
      mono.add(new THREE.Mesh(slabGeo, new THREE.MeshPhysicalMaterial({ color: 0x0b0e14, metalness: 0.85, roughness: 0.15, transparent: true, opacity: 0.88, clearcoat: 1.0 })));
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(slabGeo), new THREE.LineBasicMaterial({ color: cfg.goldAccent, transparent: true, opacity: 0.75 }));
      wire.scale.set(1.02, 1.02, 1.05);
      wire.name = 'monolithWire';
      mono.add(wire);
      const mCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({ color: cfg.goldAccent, emissive: 0x6d28d9, emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.2 }));
      mCore.name = 'monolithCore';
      mono.add(mCore);
      inst.monolithGroup = mono;
      scene.add(mono);

      const gyro = new THREE.Group();
      gyro.position.set(-3.2, 0.1, -75);
      const rGold = new THREE.MeshStandardMaterial({ color: cfg.goldAccent, metalness: 0.85, roughness: 0.2, emissive: 0x5b21b6, emissiveIntensity: 0.45 });
      const rCyan = new THREE.MeshStandardMaterial({ color: cfg.cyanAccent, metalness: 0.8, roughness: 0.2, emissive: 0x0e7490, emissiveIntensity: 0.5 });
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.05, 16, 100), rGold); r1.name = 'ring1';
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.045, 16, 100), rCyan); r2.name = 'ring2';
      const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.04, 16, 100), rGold); r3.name = 'ring3';
      const gCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 1), new THREE.MeshBasicMaterial({ color: cfg.cyanAccent, wireframe: true })); gCore.name = 'gyroCore';
      gyro.add(r1, r2, r3, gCore);
      inst.gyroGroup = gyro;
      scene.add(gyro);

      const con = new THREE.Group();
      con.position.set(0, 0.8, -115);
      const pts = [new THREE.Vector3(-4.2, 1.4, 2), new THREE.Vector3(-1.8, 2.5, -1), new THREE.Vector3(0, 1.2, 1.5), new THREE.Vector3(2.2, 2.4, -0.5), new THREE.Vector3(4.3, 1.1, 1.8), new THREE.Vector3(-2.5, -0.5, -2), new THREE.Vector3(2.8, -0.4, -1.5)];
      const nGeo = new THREE.OctahedronGeometry(0.32, 0);
      const nMat = new THREE.MeshStandardMaterial({ color: cfg.goldAccent, emissive: 0x6d28d9, emissiveIntensity: 0.8, metalness: 0.7, roughness: 0.2 });
      pts.forEach((p, idx) => {
        const m = new THREE.Mesh(nGeo, nMat);
        m.position.copy(p);
        m.userData = { baseY: p.y, phase: idx * 0.9 };
        con.add(m);
      });
      const linePts = [];
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (pts[i].distanceTo(pts[j]) < 4.8) linePts.push(pts[i], pts[j]);
      const conLines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), new THREE.LineBasicMaterial({ color: cfg.goldAccent, transparent: true, opacity: 0.35 }));
      conLines.name = 'conLines';
      con.add(conLines);
      inst.constellationGroup = con;
      scene.add(con);

      const sing = new THREE.Group();
      sing.position.set(0, 0.4, -162);
      const pRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.12, 24, 120), new THREE.MeshStandardMaterial({ color: cfg.goldAccent, emissive: 0x7c3aed, emissiveIntensity: 1.0, metalness: 0.9, roughness: 0.1 })); pRing.name = 'portalRing';
      const iRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.04, 16, 80), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 })); iRing.name = 'innerPortalRing';
      sing.add(pRing, iRing);
      inst.singularityGroup = sing;
      scene.add(sing);
    }

    return inst;
  }

  function syncArtifactColors(inst, cfg) {
    if (inst.mode === 'aureate') {
      const col = cfg.accentColor || '#a855f7';
      if (inst.dustSystem) inst.dustSystem.material.color.set(col);
      if (inst.pathLine) inst.pathLine.material.color.set(col);
      if (inst.floorRingsGroup) {
        inst.floorRingsGroup.children.forEach((l, idx) => {
          if (idx % 2 === 0 && l.material?.color) l.material.color.set(col);
        });
      }
      return;
    }
    const g = cfg.goldAccent || '#a855f7';
    const c = cfg.cyanAccent || '#38bdf8';
    if (inst.monolithGroup) {
      inst.monolithGroup.getObjectByName('monolithWire')?.material.color.set(g);
      inst.monolithGroup.getObjectByName('monolithCore')?.material.color.set(g);
    }
    if (inst.gyroGroup) {
      inst.gyroGroup.getObjectByName('ring1')?.material.color.set(g);
      inst.gyroGroup.getObjectByName('ring3')?.material.color.set(g);
      inst.gyroGroup.getObjectByName('ring2')?.material.color.set(c);
      inst.gyroGroup.getObjectByName('gyroCore')?.material.color.set(c);
    }
    if (inst.constellationGroup) {
      inst.constellationGroup.children.forEach((ch) => {
        if (ch.material?.color) ch.material.color.set(g);
      });
    }
    if (inst.singularityGroup) {
      inst.singularityGroup.getObjectByName('portalRing')?.material.color.set(g);
      inst.singularityGroup.getObjectByName('innerPortalRing')?.material.color.set(c);
    }
  }

  function buildWaterPane(THREE, node, width, height) {
    const water = glassImage(node.surface);
    if (!water) return null;
    const map = new THREE.Texture(water);
    map.needsUpdate = true;
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const density = Number(node.waterDensity ?? 1);
    map.repeat.set(density, density / Number(node.waterStretch ?? 1));
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({
      map, color:new THREE.Color(node.glassTint || '#ffffff').multiplyScalar(Number(node.glassLight ?? 1)),
      transparent:true, opacity:Number(node.waterOpacity ?? .68), depthWrite:false, side:THREE.DoubleSide
    }));
    pane.position.z = .013;
    pane.userData.water = true;
    pane.userData.waterSpeed = Number(node.waterSpeed ?? 0);
    return pane;
  }

  function updateWater(object, time) {
    for (const child of object.children) {
      if (child.userData.water) child.material.map.offset.y = (time * child.userData.waterSpeed * .15) % 1;
    }
  }

  function syncNodesToInstance(inst, cfg) {
    const THREE = window.THREE;
    const selKey = inst.mode === 'aureate' ? interactiveState.aureate.selectedId : interactiveState.chronicle.selectedIdx;
    const sig = JSON.stringify(inst.mode === 'aureate' ? cfg.nodes : cfg.chapters) + '|' + selKey + '|' + glassAssetRevision;
    if (inst.cfgSignature === sig) return;
    inst.cfgSignature = sig;

    while (inst.nodesGroup.children.length) {
      const removed = inst.nodesGroup.children[0];
      removed.traverse(object => {
        object.geometry?.dispose();
        object.material?.map?.dispose();
        object.material?.dispose();
      });
      inst.nodesGroup.remove(removed);
    }
    inst.interactiveMeshes.length = 0;
    inst.cardVideos ??= new Map();
    for (const [id, video] of inst.cardVideos) {
      if (cfg.nodes?.some(node => node.id === id && cardVideo(node) === video.getAttribute('src'))) continue;
      video.removeAttribute('src');
      video.load();
      inst.cardVideos.delete(id);
    }

    if (inst.mode === 'aureate') {
      cfg.nodes.forEach((nodeData) => {
        const isSel = nodeData.id === interactiveState.aureate.selectedId;
        const grp = new THREE.Group();
        grp.userData = { nodeType: nodeData.type, nodeId: nodeData.id, node: nodeData, baseScale: nodeData.scale || 1 };
        if (nodeData.type === 'card' || isMedia(nodeData)) {
          const mediaOnly = isMedia(nodeData);
          const wet = !mediaOnly && !(nodeData.imageLayer === 'front' && (nodeData.backdropType === 'video' ? nodeData.customVideo : (nodeData.backdropType ?? 'image') === 'image' && nodeData.customImage)) && wetSurfaces.has(nodeData.surface) && (nodeData.glassRenderer !== 'Procedural' || nodeData.surface === 'Condensation');
          const url = cardVideo(nodeData);
          const video = url ? loadCardVideo(inst.cardVideos,nodeData.id,url) : null;
          const tex = new THREE.CanvasTexture(buildCardCanvas(nodeData, isSel, wet, video));
          if (mediaOnly) tex.colorSpace = THREE.SRGBColorSpace;
          if (video) grp.userData.videoFrame = {video, texture:tex, selected:isSel, wet, lastTime:NaN};
          tex.anisotropy = 4;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.28), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
          m.userData = { nodeId: nodeData.id };
          grp.add(m);
          inst.interactiveMeshes.push(m);
          if (!mediaOnly) {
            const back = new THREE.Mesh(new THREE.BoxGeometry(5.46, 3.14, 0.06), new THREE.MeshStandardMaterial({ color: 0x09090d, metalness: 0.8, roughness: 0.25 }));
            back.position.z = -0.045;
            grp.add(back);
            const block = ['Crystal block','Engraved crystal','Curved engraved glass','Photo slab'].includes(nodeData.surface);
            if (block) {
              const depth = Number(nodeData.glassThickness ?? (nodeData.surface === 'Photo slab' ? .18 : .65));
              const geometry = nodeData.surface === 'Curved engraved glass'
                ? new THREE.CylinderGeometry(2.62,2.62,3.13,64)
                : new THREE.BoxGeometry(5.45,3.15,depth);
              if (nodeData.surface === 'Curved engraved glass') geometry.scale(1,1,depth / 5.24);
              const crystal = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({
                color:nodeData.glassTint || '#d2ecff', roughness:.20, transmission:.86,
                clearcoat:nodeData.showReflections === false ? 0 : Number(nodeData.reflectionStrength ?? .45),
                reflectivity:nodeData.showReflections === false ? 0 : Number(nodeData.reflectionStrength ?? .45),
                thickness:depth, ior:1.48, transparent:true, opacity:Number(nodeData.glassOpacity ?? .78),
                depthWrite:false, emissive:'#57768f', emissiveIntensity:Number(nodeData.glassLight ?? 1)*.14
              }));
              crystal.position.z = -depth / 2;
              grp.add(crystal);
              back.visible = false;
            }
            if (wet) {
              const pane = buildWaterPane(THREE, nodeData, 5.37, 3.08);
              if (pane) grp.add(pane);
            }
          }
        } else if (nodeData.type === 'text') {
          const wet = wetSurfaces.has(nodeData.surface) && (nodeData.glassRenderer !== 'Procedural' || nodeData.surface === 'Condensation');
          const tex = new THREE.CanvasTexture(buildFloatingTextCanvas(nodeData, wet));
          tex.anisotropy = 4;
          const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
          m.userData = { nodeId: nodeData.id };
          grp.add(m);
          inst.interactiveMeshes.push(m);
          if (wet) {
            const pane = buildWaterPane(THREE, nodeData, 4.99, 2.44);
            if (pane) grp.add(pane);
          }
        } else if (nodeData.type === 'polyhedron') {
          const w = new THREE.Mesh(new THREE.IcosahedronGeometry(1.45, 1), new THREE.MeshBasicMaterial({ color: nodeData.accent || '#a855f7', wireframe: true, transparent: true, opacity: 0.72 }));
          w.userData = { spinSpeed: 0.35, nodeId: nodeData.id };
          const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), new THREE.MeshStandardMaterial({ color: nodeData.accent || '#c084fc', emissive: 0x6d28d9, emissiveIntensity: 0.8, metalness: 0.9, roughness: 0.15 }));
          c.userData = { spinSpeed: -0.6, nodeId: nodeData.id };
          grp.add(w, c);
          inst.interactiveMeshes.push(w, c);
        } else if (nodeData.type === 'ring') {
          const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.035, 16, 80), new THREE.MeshBasicMaterial({ color: nodeData.accent || '#a855f7' }));
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.025, 16, 64), new THREE.MeshBasicMaterial({ color: '#c084fc', transparent: true, opacity: 0.75 }));
          r2.rotation.x = Math.PI / 3;
          r1.userData = { gyro: 1, nodeId: nodeData.id };
          r2.userData = { gyro: -1.4, nodeId: nodeData.id };
          grp.add(r1, r2);
          inst.interactiveMeshes.push(r1);
        } else if (nodeData.type === 'monolith') {
          const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.8, 0.55), new THREE.MeshStandardMaterial({ color: 0x0a0a0e, metalness: 0.85, roughness: 0.2 }));
          b.userData = { nodeId: nodeData.id };
          grp.add(b, new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.34, 3.84, 0.59)), new THREE.LineBasicMaterial({ color: nodeData.accent || '#a855f7' })));
          inst.interactiveMeshes.push(b);
        }
        if (nodeData.type !== 'card' && nodeData.type !== 'text') {
          grp.traverse((obj) => {
            if (!obj.isMesh || obj.material?.wireframe) return;
            if (nodeData.surface && nodeData.surface !== 'Original') {
              const previous = obj.material;
              const image = nodeData.glassRenderer !== 'Procedural' && glassImage(nodeData.surface);
              const map = image ? new THREE.Texture(image) : null;
              if (map) { map.needsUpdate = true; map.colorSpace = THREE.SRGBColorSpace; }
              obj.material = new THREE.MeshPhysicalMaterial({ map, emissive:'#57768f', emissiveIntensity:Number(nodeData.glassLight ?? 1)*.14, color:nodeData.glassTint || '#b8d9f2', metalness:.04,
              roughness:['Frosted glass','Engraved crystal'].includes(nodeData.surface)?.38:.12,
              transmission:nodeData.surface==='Clear glass'?.94:.72, thickness:Number(nodeData.glassThickness??.34), ior:1.48,
              transparent:true, opacity:Number(nodeData.glassOpacity??.78), depthWrite:false });
              previous.dispose();
            }
            if (nodeData.frameStyle && nodeData.frameStyle !== 'Original' && nodeData.frameStyle !== 'None') {
              const edge = new THREE.LineSegments(new THREE.EdgesGeometry(obj.geometry),new THREE.LineBasicMaterial({color:nodeData.borderColor||nodeData.glassTint||nodeData.accent||'#a855f7',transparent:true,opacity:Number(nodeData.glassOpacity??.78)}));
              edge.position.copy(obj.position); edge.rotation.copy(obj.rotation); edge.scale.copy(obj.scale); grp.add(edge);
            }
          });
        }
        for (const child of grp.children) {
          if (child.material) child.userData.baseOpacity = child.material.opacity;
        }
        grp.position.set(nodeData.position.x, nodeData.position.y, nodeData.position.z);
        grp.rotation.y = THREE.MathUtils.degToRad(nodeData.rotationY || 0);
        const s = nodeData.scale || 1.0;
        grp.scale.set(s, s, s);
        inst.nodesGroup.add(grp);
      });
    } else {
      cfg.chapters.forEach((ch, idx) => {
        const isSel = idx === interactiveState.chronicle.selectedIdx;
        const artwork = ch.customImage || (ch.surface && ch.surface !== 'Original')
          ? buildCardCanvas({...ch, kicker:ch.code}, isSel, true)
          : buildChapterPlaqueCanvas(ch, isSel);
        const tex = new THREE.CanvasTexture(artwork);
        tex.anisotropy = 4;
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.8), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
        const xOff = idx === 0 || idx === 4 ? 0 : (idx % 2 === 1 ? -2.8 : 2.8);
        const group = new THREE.Group();
        const position = {x:xOff, y:idx === 3 ? -.9 : .4, z:(ch.z || 0)-6};
        const rotationY = xOff === 0 ? 0 : (xOff < 0 ? 8 : -8);
        group.userData = {node:{...ch,position,rotationY},baseScale:1};
        mesh.userData = { chapterIdx:idx, baseOpacity:1 };
        group.add(mesh);
        if (!(ch.customImage && ch.imageLayer === 'front') && wetSurfaces.has(ch.surface) && (ch.glassRenderer !== 'Procedural' || ch.surface === 'Condensation')) {
          const water = buildWaterPane(THREE, ch, 5.37, 2.63);
          if (water) {
            water.userData.baseOpacity = water.material.opacity;
            group.add(water);
          }
        }
        inst.nodesGroup.add(group);
        inst.interactiveMeshes.push(mesh);
      });
    }
  }

  function focusCameraOnNodeOrChapter(mode, targetZ) {
    if (mode === 'aureate') {
      const desiredCamZ = (targetZ || -12) + 10.5;
      interactiveState.aureate.manualProgress = Math.max(0, Math.min(1, (2.0 - desiredCamZ) / 79.0));
    } else {
      const desiredCamZ = (targetZ || 0) + 10.5;
      interactiveState.chronicle.manualProgress = Math.max(0, Math.min(1, (8.0 - desiredCamZ) / 156.0));
    }
  }

  function applyObjectMotion(grp, tVal, dur, still = false) {
    const node = grp.userData.node;
    const motion = still ? {effect:'None',p:1,exiting:false} : objectMotionProgress(node,tVal,dur);
    let amount = motion.p;
    if (motion.exiting) amount = 1 - amount;
    const hidden = !still && !motion.exiting && motion.p === 0 && node.objectEnter && node.objectEnter !== 'None';
    grp.visible = !hidden && node.showShape !== false;
    const zoomFactor=['Zoom in','Zoom out'].includes(motion.effect) ? Math.max(.001, motion.effect === 'Zoom in' ? amount : (motion.exiting ? amount : 1-amount)) : 1;
    grp.scale.setScalar((grp.userData.baseScale || 1) * zoomFactor);
    grp.scale.x *= Number(node.glassWidth ?? 1);
    grp.scale.y *= Number(node.glassHeight ?? 1);
    updateWater(grp, tVal);
    const frame = grp.userData.videoFrame;
    if (frame) {
      const {video,texture,selected,wet} = frame;
      if (!video.seeking && video.readyState >= 2 && frame.lastTime !== video.currentTime) {
        buildCardCanvas(node,selected,wet,video,texture.image);
        texture.needsUpdate = true;
        frame.lastTime = video.currentTime;
      }
      if (!still && Number.isFinite(video.duration) && video.duration > 0) {
        const time = Math.min(Math.max(0,video.duration - .04), Math.floor(Math.max(0,tVal)*30)/30);
        if (!video.seeking && Math.abs(video.currentTime-time) > .015) video.currentTime = time;
      }
    }
    if (motion.effect === 'Wipe in' || motion.effect === 'Wipe out') grp.scale.x *= Math.max(.001, motion.effect === 'Wipe out' ? (motion.exiting ? amount : 1-amount) : amount);
    grp.position.x = node.position.x; grp.position.y = node.position.y; grp.position.z = node.position.z;
    for (const child of grp.children) {
      if (!child.material) continue;
      const fading = motion.effect === 'Fade in' || motion.effect === 'Fade out';
      if (fading && !child.material.transparent) {
        child.material.transparent = true;
        child.material.needsUpdate = true;
      }
      child.material.opacity = (child.userData.baseOpacity ?? 1) * (fading ? amount : 1);
    }

    if (motion.effect === 'Slide left' || motion.effect === 'Slide right' || motion.effect === 'Rise' || motion.effect === 'Drop') {
      const sign = motion.effect === 'Slide left' ? -1 : motion.effect === 'Slide right' ? 1 : 0;
      const vertical = motion.effect === 'Rise' ? -1 : motion.effect === 'Drop' ? 1 : 0;
      const distance = motion.exiting ? amount : 1-amount;
      grp.position.x += sign * distance * 8; grp.position.y += vertical * distance * 5;
    }
    grp.rotation.y = (node.rotationY || 0) * Math.PI / 180;
    if (motion.effect === 'Spin in' || (motion.exiting && motion.effect === 'Spin out')) grp.rotation.y = grp.rotation.y + (motion.effect === 'Spin in' ? (1-amount) : amount) * Math.PI * 2;
    const loop=!still && node.objectLoop || 'None';
    if (loop === 'Float') grp.position.y += Math.sin(tVal*1.4 + grp.position.z)*.18;
    if (loop === 'Pulse') grp.scale.multiplyScalar(1 + Math.sin(tVal*4)*.045);
  }

  function renderFrameToCanvas(canvas, mode, customData, timeSec, durationSec, isInteractiveStage) {
    const cfg = getEngineConfig(mode, customData);
    const dur = Math.max(0.5, Number(durationSec) || 8);
    const ist = interactiveState[mode];
    const tVal = isInteractiveStage && canvas.flythroughEditTime != null
      ? canvas.flythroughEditTime
      : Number(timeSec) || 0;
    if (isInteractiveStage && Math.abs(tVal - ist.lastTime) > 0.02 && window.topCustomizerState?.isPlaying) {
      ist.manualProgress = null;
    }
    if (isInteractiveStage) {
      ist.lastTime = tVal;
      canvas.flythroughSceneTime = tVal;
    }

    const autoProgress = Math.max(0, Math.min(1, (tVal * cfg.flySpeed) / dur));
    let pacedProgress = autoProgress;
    if (mode === 'aureate' && cfg.cameraEase === 'Cinematic') {
      const hold = Math.max(0,Math.min(.45,cfg.cameraHold));
      const approach = (1-hold)*.5;
      if (autoProgress <= approach) {
        const t = autoProgress/approach;
        pacedProgress = .5*(1-(1-t)**3);
      } else if (autoProgress <= approach+hold) pacedProgress = .5;
      else pacedProgress = .5+.5*((autoProgress-approach-hold)/approach)**2;
    }
    const progress = (isInteractiveStage && ist.manualProgress !== null) ? ist.manualProgress : pacedProgress;

    let inst = instances.get(canvas);
    if (!inst || inst.mode !== mode) {
      inst = createThreeInstance(canvas, mode, cfg);
      if (inst) instances.set(canvas, inst);
    }
    if (!inst) {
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

    if (cfg.bgColor) {
      inst.scene.background.set(cfg.bgColor);
      inst.scene.fog.color.set(cfg.bgColor);
    }
    inst.scene.fog.density = cfg.fogDensity;
    syncArtifactColors(inst, cfg);
    syncNodesToInstance(inst, cfg);

    const elapsed = tVal;
    const ox = isInteractiveStage ? ist.orbitX : 0;
    const oy = isInteractiveStage ? ist.orbitY : 0;

    if (mode === 'aureate') {
      const camPt = inst.cameraCurve.getPointAt(progress);
      const lookPt = inst.cameraCurve.getPointAt(Math.min(1, progress + 0.06));
      let mx = ox, my = oy;
      if (cfg.motionStyle === 'Orbit Showcase') {
        mx += Math.sin(elapsed * 0.7) * 2.2;
        my += Math.cos(elapsed * 0.5) * 0.7;
      } else if (cfg.motionStyle === 'Handheld Drift') {
        mx += Math.sin(elapsed * 1.1) * 0.4;
        my += Math.cos(elapsed * 0.8) * 0.25;
      }
      inst.camera.position.set(camPt.x + mx, camPt.y + my, camPt.z);
      inst.camera.lookAt(lookPt.x + ox * 0.45, lookPt.y + oy * 0.45 - 0.15, lookPt.z - 10.0);

      if (inst.starField) {
        const stars = inst.starField;
        stars.visible = cfg.showStars;
        stars.material.opacity = cfg.starBrightness;
        stars.geometry.setDrawRange(0,Math.floor(stars.geometry.attributes.position.count * cfg.starDensity));
        stars.scale.z = cfg.starDepth;
        const positions = stars.geometry.attributes.position;
        const origin = stars.userData.origin ??= positions.array.slice();
        const speed = cfg.starDirection === 'Still' ? 0 : cfg.starSpeed * elapsed;
        const forward = cfg.starDirection === 'Forward' ? speed : cfg.starDirection === 'Backward' ? -speed : 0;
        const lateral = cfg.starDirection === 'Right' ? speed : cfg.starDirection === 'Left' ? -speed : 0;
        const wrapCoordinate = (value,min) => min + ((value-min)%180+180)%180;
        for (let index = 0; index < positions.count; index++) {
          const i = index*3;
          const parallax = origin[i+2] > -54 ? 2.4 : .7;
          positions.array[i] = wrapCoordinate(origin[i]+lateral*parallax,-90);
          positions.array[i+2] = wrapCoordinate(origin[i+2]+forward*parallax,-160);
        }
        positions.needsUpdate = true;
        if (inst.starTrails) {
          const departure = cfg.cameraEase === 'Cinematic' ? Math.max(0,(progress-.5)*2) : 0;
          const length = departure * Math.min(7,cfg.starSpeed*3);
          const trails = inst.starTrails;
          trails.visible = cfg.showStars && cfg.starDensity > 0 && cfg.starDirection !== 'Still' && length > .05;
          if (trails.visible) {
            const vertices = trails.geometry.attributes.position;
            const count = Math.min(42,Math.max(1,Math.round(cfg.starDensity*42)));
            for (let index=0; index<count; index++) {
              const source = (index*37 % positions.count)*3;
              const x = positions.array[source], y = positions.array[source+1], z = positions.array[source+2]*cfg.starDepth;
              const dx = cfg.starDirection === 'Left' ? length : cfg.starDirection === 'Right' ? -length : 0;
              const dz = cfg.starDirection === 'Forward' ? -length : cfg.starDirection === 'Backward' ? length : 0;
              vertices.setXYZ(index*2,x,y,z);
              vertices.setXYZ(index*2+1,x+dx,y,z+dz);
            }
            vertices.needsUpdate = true;
            trails.geometry.setDrawRange(0,count*2);
            trails.material.opacity = cfg.starBrightness*departure*.48;
          }
        }
      }
      if (inst.floorRingsGroup) {
        inst.floorRingsGroup.visible = cfg.showRings;
        inst.floorRingsGroup.children.forEach((ring,index) => {
          ring.visible = cfg.cinematicLook !== 'Warm Gold' || index === 0;
        });
        inst.floorRingsGroup.rotation.y = elapsed * 0.035;
      }
      if (inst.dustSystem) {
        inst.dustSystem.material.opacity = 0.55 * cfg.dustIntensity;
        inst.dustSystem.rotation.y = Math.sin(elapsed * 0.15) * 0.04;
        inst.dustSystem.position.y = Math.sin(elapsed * 0.4) * 0.25;
      }
      if (inst.pathLine) inst.pathLine.material.opacity = cfg.showPath ? 0.34 : 0.0;

      inst.nodesGroup.children.forEach((grp) => {
        const t = grp.userData.nodeType;
        const node = grp.userData.node;
        if (node) applyObjectMotion(grp,tVal,dur);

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
      inst.nodesGroup.children.forEach(group => applyObjectMotion(group,tVal,dur));
      const camZ = 8 - progress * 156;
      const swayX = (cfg.motionStyle === 'Orbit Showcase' ? Math.sin(elapsed * 0.7) * 2.0 : Math.sin(elapsed * 0.55) * 0.45) + ox;
      const swayY = 0.5 + Math.cos(elapsed * 0.4) * 0.22 + oy;
      inst.camera.position.set(swayX, swayY, camZ);
      inst.camera.rotation.z = Math.sin(elapsed * 0.4) * 0.008;
      inst.camera.lookAt(swayX * 0.65 + ox * 0.3, swayY * 0.65 + oy * 0.3, camZ - 18);

      const sp = cfg.artifactSpinSpeed;
      if (inst.gridFloor) inst.gridFloor.visible = cfg.showGrid;
      if (inst.monolithGroup) {
        inst.monolithGroup.visible = cfg.showMonolith;
        inst.monolithGroup.rotation.y = Math.sin(elapsed * 0.5 * sp) * 0.35 - 0.3;
        inst.monolithGroup.position.y = 0.2 + Math.sin(elapsed * 1.1) * 0.18;
        const c = inst.monolithGroup.getObjectByName('monolithCore');
        if (c) { c.rotation.y = elapsed * 0.8 * sp; c.rotation.x = elapsed * 0.4 * sp; }
      }
      if (inst.gyroGroup) {
        inst.gyroGroup.visible = cfg.showGyroscope;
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
        inst.constellationGroup.visible = cfg.showConstellation;
        inst.constellationGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.15;
        inst.constellationGroup.children.forEach((ch) => {
          if (ch.userData && ch.userData.baseY !== undefined) {
            ch.position.y = ch.userData.baseY + Math.sin(elapsed * 1.5 + ch.userData.phase) * 0.22;
            ch.rotation.y = elapsed * 0.9 * sp;
          }
        });
      }
      if (inst.singularityGroup) {
        inst.singularityGroup.visible = cfg.showSingularity;
        const pr = inst.singularityGroup.getObjectByName('portalRing');
        const ir = inst.singularityGroup.getObjectByName('innerPortalRing');
        if (pr) pr.rotation.z = elapsed * 0.15 * sp;
        if (ir) ir.rotation.z = -elapsed * 0.35 * sp;
      }
      if (inst.starField) inst.starField.rotation.z = elapsed * 0.015;
    }

    if (isInteractiveStage && canvas.flythroughEditTime != null && canvas.flythroughFocus) {
      const focus = canvas.flythroughFocus;
      const t = Math.max(0,Math.min(1,(performance.now()-focus.start)/380));
      const eased = t*t*(3-2*t);
      inst.camera.position.copy(focus.from).lerp(focus.to,eased);
      inst.camera.quaternion.copy(focus.rotation).slerp(focus.targetRotation,eased);
    }
    const zoom = isInteractiveStage && canvas.flythroughEditTime != null ? canvas.flythroughZoom ?? 1 : 1;
    if (inst.camera.zoom !== zoom) {
      inst.camera.zoom = zoom;
      inst.camera.updateProjectionMatrix();
    }
    inst.renderer.render(inst.scene, inst.camera);
  }

  function projectObjectRect(cv, inst, obj3D) {
    const r = cv.getBoundingClientRect();
    if (!inst || !obj3D || typeof window.THREE === 'undefined') {
      return { left: r.left + r.width * 0.25, top: r.top + r.height * 0.25, width: r.width * 0.5, height: r.height * 0.5, right: r.left + r.width * 0.75, bottom: r.top + r.height * 0.75 };
    }
    const box = new window.THREE.Box3().setFromObject(obj3D);
    if (box.isEmpty()) {
      return { left: r.left + r.width * 0.3, top: r.top + r.height * 0.3, width: r.width * 0.4, height: r.height * 0.4, right: r.left + r.width * 0.7, bottom: r.top + r.height * 0.7 };
    }
    const corners = [
      new window.THREE.Vector3(box.min.x, box.min.y, box.min.z),
      new window.THREE.Vector3(box.min.x, box.min.y, box.max.z),
      new window.THREE.Vector3(box.min.x, box.max.y, box.min.z),
      new window.THREE.Vector3(box.min.x, box.max.y, box.max.z),
      new window.THREE.Vector3(box.max.x, box.min.y, box.min.z),
      new window.THREE.Vector3(box.max.x, box.min.y, box.max.z),
      new window.THREE.Vector3(box.max.x, box.max.y, box.min.z),
      new window.THREE.Vector3(box.max.x, box.max.y, box.max.z)
    ];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    corners.forEach((v) => {
      v.project(inst.camera);
      const sx = r.left + (v.x * 0.5 + 0.5) * r.width;
      const sy = r.top + (-v.y * 0.5 + 0.5) * r.height;
      if (sx < minX) minX = sx;
      if (sy < minY) minY = sy;
      if (sx > maxX) maxX = sx;
      if (sy > maxY) maxY = sy;
    });
    const left = Math.max(r.left + 8, Math.min(r.right - 80, minX));
    const top = Math.max(r.top + 8, Math.min(r.bottom - 80, minY));
    const right = Math.max(left + 64, Math.min(r.right - 8, maxX));
    const bottom = Math.max(top + 48, Math.min(r.bottom - 8, maxY));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  }

  function showToolbarForSelection(cv, mode, cfg, hitObj) {
    if (!window.RegaarderContextualToolbar?.showForObject) return;
    const tplId = mode === 'aureate' ? 'cinematic-card-flythrough' : 'spatial-3d-motion-suite';
    const inst = instances.get(cv);
    const ist = interactiveState[mode];
    const targetGrp = hitObj?.parent && hitObj.parent !== inst?.nodesGroup ? hitObj.parent : hitObj;
    const rect = projectObjectRect(cv, inst, targetGrp);
    const isAureate = mode === 'aureate';
    const selObj = isAureate
      ? (cfg.nodes.find((n) => n.id === ist.selectedId) || cfg.nodes[0])
      : (cfg.chapters[ist.selectedIdx] || cfg.chapters[0]);
    const objKey = isAureate ? `ac3d_node_${selObj?.id || 'card'}` : `ac3d_ch_${ist.selectedIdx}`;
    const label = String(selObj?.title || selObj?.code || '3D Object').replace(/\n/g, ' ');

    window.applyAureateChronicleToolbarAction = (action, key, val) => {
      if (action === 'color' && selObj) {
        selObj.accent = val;
        if (typeof window.tplSetContextualData === 'function') window.tplSetContextualData(tplId, cfg);
        if (typeof activeInspectorRefresh === 'function') activeInspectorRefresh();
        const t = window.topCustomizerState?.currentTime || 0;
        renderFrameToCanvas(cv, mode, cfg, t, window.topCustomizerState?.duration || 8, true);
      }
    };

    window.RegaarderContextualToolbar.showForObject({
      contextType: 'template',
      objectKey: objKey,
      label,
      variant: selObj?.type === 'text' ? 'text' : 'object3d',
      anchorElement: cv,
      anchorRect: rect,
      previewOrbit: true,
      previewTool: () => ist.dragTool || 'orbit',
      previewCommands: (cmd) => {
        if (cmd === 'orbit' || cmd === 'move' || cmd === 'zoom-tool') {
          ist.dragTool = cmd;
          cv.style.cursor = cmd === 'move' ? 'move' : (cmd === 'zoom-tool' ? 'zoom-in' : 'grab');
          showToolbarForSelection(cv, mode, cfg, hitObj);
          return true;
        }
        if (cmd === 'reset-view') {
          ist.orbitX = 0; ist.orbitY = 0; ist.manualProgress = null; ist.dragTool = 'orbit';
          renderFrameToCanvas(cv, mode, cfg, window.topCustomizerState?.currentTime || 0, window.topCustomizerState?.duration || 8, true);
          return true;
        }
        if (cmd === 'duplicate' && selObj) {
          const clone = JSON.parse(JSON.stringify(selObj));
          clone.id = `${clone.id}_copy_${Date.now().toString().slice(-3)}`;
          if (isAureate) {
            clone.position.x = (clone.position.x || 0) + 1.5;
            cfg.nodes.push(clone);
            ist.selectedId = clone.id;
          } else {
            clone.z = (clone.z || 0) - 20;
            cfg.chapters.push(clone);
            ist.selectedIdx = cfg.chapters.length - 1;
          }
          if (typeof window.tplSetContextualData === 'function') window.tplSetContextualData(tplId, cfg);
          if (typeof activeInspectorRefresh === 'function') activeInspectorRefresh();
          renderFrameToCanvas(cv, mode, cfg, window.topCustomizerState?.currentTime || 0, window.topCustomizerState?.duration || 8, true);
          return true;
        }
        if (cmd === 'delete' && selObj) {
          if (isAureate && cfg.nodes.length > 1) {
            cfg.nodes = cfg.nodes.filter((n) => n.id !== selObj.id);
            ist.selectedId = cfg.nodes[0]?.id;
          } else if (!isAureate && cfg.chapters.length > 1) {
            cfg.chapters.splice(ist.selectedIdx, 1);
            ist.selectedIdx = 0;
          }
          window.RegaarderContextualToolbar.hide();
          if (typeof window.tplSetContextualData === 'function') window.tplSetContextualData(tplId, cfg);
          if (typeof activeInspectorRefresh === 'function') activeInspectorRefresh();
          renderFrameToCanvas(cv, mode, cfg, window.topCustomizerState?.currentTime || 0, window.topCustomizerState?.duration || 8, true);
          return true;
        }
        if (cmd === 'replace') {
          const fileInp = document.querySelector('.rg-inspector-shell [data-upload]');
          if (fileInp) fileInp.click();
          return true;
        }
        return false;
      }
    });
  }

  function bindInteractiveStageControls(cv, mode, getCustomData, getDuration) {
    if (cv.dataset.acInteractive === '1') return;
    cv.dataset.acInteractive = '1';
    let dragging = false, downX = 0, downY = 0, lastX = 0, lastY = 0;
    const tplId = mode === 'aureate' ? 'cinematic-card-flythrough' : 'spatial-3d-motion-suite';

    const refresh = () => {
      const t = window.topCustomizerState?.currentTime || 0;
      renderFrameToCanvas(cv, mode, getCustomData(), t, getDuration(), true);
    };

    const canInteract = () => cv.isConnected && cv.closest('#tpl-modal-preview-stage')
      && window.topCustomizerState?.currentTpl?.id === tplId
      && (window.topCustomizerState.is3DMode || cv.flythroughEditTime != null);

    let editDrag = null;
    function pointerRay(event) {
      const inst = instances.get(cv);
      if (!inst) return null;
      const rect = cv.getBoundingClientRect();
      const THREE = window.THREE;
      const scale = Math.max(rect.width/cv.width,rect.height/cv.height);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(
        (event.clientX - rect.left - rect.width/2)/(cv.width * scale)*2,
        -(event.clientY - rect.top - rect.height/2)/(cv.height * scale)*2
      ),inst.camera);
      return ray;
    }

    function pickObject(ray) {
      return ray?.intersectObjects(instances.get(cv).interactiveMeshes, false)
        .find(hit => hit.object.visible && hit.object.parent?.visible);
    }

    cv.addEventListener('pointerdown', (e) => {
      if (!canInteract() || !e.isPrimary || e.button !== 0) return;
      dragging = true;
      downX = lastX = e.clientX;
      downY = lastY = e.clientY;
      const ist = interactiveState[mode];
      editDrag = null;
      if (cv.flythroughEditTime != null && mode === 'aureate') {
        const ray = pointerRay(e);
        const hit = pickObject(ray);
        const id = hit?.object.userData.nodeId;
        if (id) {
          const THREE = window.THREE;
          const normal = instances.get(cv).camera.getWorldDirection(new THREE.Vector3());
          editDrag = {id, plane:new THREE.Plane().setFromNormalAndCoplanarPoint(normal,hit.point), point:hit.point, moved:false};
        }
      }
      cv.style.cursor = cv.flythroughEditTime != null ? 'pointer' : ist.dragTool === 'move' ? 'move' : 'grabbing';
    });

    cv.addEventListener('pointercancel', () => { dragging = false; editDrag = null; });
    window.addEventListener('pointermove', (e) => {
      if (!dragging || !canInteract() || !e.isPrimary) return;
      if (cv.flythroughEditTime != null) {
        if (!editDrag || (!editDrag.moved && Math.hypot(e.clientX-downX,e.clientY-downY) < 6)) return;
        const point = pointerRay(e)?.ray.intersectPlane(editDrag.plane,new window.THREE.Vector3());
        const cfg = getEngineConfig(mode,getCustomData());
        const node = cfg.nodes.find(item => item.id === editDrag.id);
        if (!point || !node) return;
        const delta = point.clone().sub(editDrag.point);
        if (node.type === 'card' && ['text','backdrop'].includes(cv.flythroughLayer)) {
          const prefix = cv.flythroughLayer === 'text' ? 'text' : 'backdrop';
          const yaw = Number(node.rotationY || 0)*Math.PI/180;
          const scale = Number(node.scale || 1);
          const x = (delta.x*Math.cos(yaw)-delta.z*Math.sin(yaw))*1024/(5.6*scale*Number(node.glassWidth ?? 1));
          const y = -delta.y*600/(3.28*scale*Number(node.glassHeight ?? 1));
          node[prefix+'X'] = Math.max(-900,Math.min(900,Number(node[prefix+'X'] || 0)+x));
          node[prefix+'Y'] = Math.max(-500,Math.min(500,Number(node[prefix+'Y'] || 0)+y));
        } else for (const axis of ['x','y','z']) node.position[axis] += delta[axis];
        editDrag.point = point;
        editDrag.moved = true;
        interactiveState[mode].selectedId = node.id;
        window.tplSetContextualData?.(tplId,cfg);
        cv.style.cursor = 'grabbing';
        refresh();
        return;
      }
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      const ist = interactiveState[mode];
      const cfg = getEngineConfig(mode, getCustomData());

      if (ist.dragTool === 'move') {
        if (mode === 'aureate') {
          const node = cfg.nodes.find((n) => n.id === ist.selectedId);
          if (node) {
            node.position.x = Number((node.position.x + dx * 0.02).toFixed(2));
            node.position.y = Number((node.position.y - dy * 0.02).toFixed(2));
            if (typeof window.tplSetContextualData === 'function') window.tplSetContextualData(tplId, cfg);
          }
        } else {
          const ch = cfg.chapters[ist.selectedIdx];
          if (ch) {
            ch.z = Number(((ch.z || 0) - dy * 0.12).toFixed(1));
            if (typeof window.tplSetContextualData === 'function') window.tplSetContextualData(tplId, cfg);
          }
        }
        refresh();
        return;
      }

      ist.orbitX = Math.max(-6, Math.min(6, ist.orbitX - dx * 0.015));
      ist.orbitY = Math.max(-4, Math.min(4, ist.orbitY + dy * 0.012));
      if (ist.manualProgress === null) {
        const dur = Math.max(0.5, getDuration());
        ist.manualProgress = Math.max(0, Math.min(1, (window.topCustomizerState?.currentTime || 0) / dur));
      }
      ist.manualProgress = Math.max(0, Math.min(1, ist.manualProgress - dy * 0.0014));
      refresh();
    });

    window.addEventListener('pointerup', (e) => {
      if (!dragging || !e.isPrimary) return;
      const didEditDrag = editDrag?.moved;
      editDrag = null;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      const ist = interactiveState[mode];
      dragging = false;
      cv.style.cursor = ist.dragTool === 'move' ? 'move' : (window.topCustomizerState?.is3DMode ? 'grab' : 'default');
      if (!canInteract()) return;
      if (didEditDrag) {
        cv.style.cursor = 'pointer';
        activeInspectorRefresh?.();
        openObjectInspector();
        return;
      }
      if (cv.flythroughEditTime == null && ist.dragTool === 'move' && typeof activeInspectorRefresh === 'function') {
        activeInspectorRefresh();
      }
      if (moved < 6 && e.target === cv && typeof window.THREE !== 'undefined') {
        const hit = pickObject(pointerRay(e));
        const cfg = getEngineConfig(mode, getCustomData());
        if (hit) {
          const ud = hit.object.userData || {};
          const chapter = mode === 'chronicle';
          const listKey = chapter ? 'chapters' : 'nodes';
          const index = chapter ? ud.chapterIdx : cfg.nodes.findIndex(node => node.id === ud.nodeId);
          const node = cfg[listKey][index];
          if (!node) return;
          if (chapter) ist.selectedIdx = index;
          else ist.selectedId = node.id;
          activeInspectorRefresh?.();
          refresh();
          if (cv.flythroughEditTime != null) {
            if (mode === 'aureate' && focusDistantObject(cv,hit,refresh)) {
              openObjectInspector();
              return;
            }
            cv.showFlythroughTools?.(node.id);
            const detail = mode === 'aureate'
              ? (['ring','monolith','polyhedron'].includes(node.type) ? 'shape' : pickCardDetail(node,hit.uv)) : null;
            openObjectInspector(detail);
            if (detail) return;
            const key = pickTextField(node,mode,hit.uv);
            if (key) editPreviewText(cv,e,node,key,value => {
              const latest = getEngineConfig(mode,getCustomData());
              const target = latest[listKey].find(item => item.id === node.id) || latest[listKey][index];
              if (!target) return;
              target[key] = !chapter && target.type === 'card' && key !== 'markerText' ? value.replace(/\n/g,' ') : value;
              window.tplSetContextualData?.(tplId,latest);
              activeInspectorRefresh?.();
              refresh();
            });
          } else {
            showToolbarForSelection(cv, mode, cfg, hit.object);
          }
        } else {
          ist.dragTool = 'orbit';
          window.RegaarderContextualToolbar?.hide();
          if (mode === 'aureate' && cv.flythroughEditTime != null) {
            cv.showFlythroughTools?.(null);
            document.querySelector('.rg-inspector-tab[data-tab="look"]')?.click();
            document.querySelector('[data-background-style]')?.scrollIntoView({block:'nearest'});
          }
        }
      }
    });

    cv.addEventListener('wheel', (e) => {
      if (!canInteract()) return;
      e.preventDefault();
      if (cv.flythroughEditTime != null) {
        const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * cv.clientHeight : e.deltaY;
        cv.adjustFlythroughZoom?.(Math.exp(-Math.max(-400,Math.min(400,delta)) * .002));
        return;
      }
      const ist = interactiveState[mode];
      if (ist.manualProgress === null) {
        const dur = Math.max(0.5, getDuration());
        ist.manualProgress = Math.max(0, Math.min(1, (window.topCustomizerState?.currentTime || 0) / dur));
      }
      ist.manualProgress = Math.max(0, Math.min(1, ist.manualProgress + e.deltaY * 0.0005));
      refresh();
    }, { passive: false });
  }

  function focusDistantObject(canvas, hit, refresh) {
    const THREE = window.THREE;
    const {camera} = instances.get(canvas);
    const box = new THREE.Box3().setFromObject(hit.object.parent);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const direction = camera.getWorldDirection(new THREE.Vector3());
    const fov = THREE.MathUtils.degToRad(camera.fov / 2);
    const distance = .78 * Math.max(size.y,size.x / camera.aspect) / Math.tan(fov) + size.z/2;
    if (camera.position.distanceTo(center) <= distance * 1.65 * camera.zoom) return false;
    const to = center.clone().addScaledVector(direction,-distance);
    const target = camera.clone();
    target.position.copy(to);
    target.lookAt(center);
    canvas.flythroughZoom = 1;
    const focus = {start:performance.now(),from:camera.position.clone(),to,
      rotation:camera.quaternion.clone(),targetRotation:target.quaternion.clone()};
    canvas.flythroughFocus = focus;
    const animate = () => {
      if (!canvas.isConnected || canvas.flythroughFocus !== focus) return;
      refresh();
      if (performance.now()-focus.start < 380) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
    return true;
  }

  function pickCardDetail(node,uv) {
    if (!uv || node.type !== 'card') return null;
    const x = uv.x*1024, y = (1-uv.y)*600;
    if (node.frameStyle !== 'None' && Math.min(x,y,1024-x,600-y) <= 32) return 'border';
    if ((node.showRule ?? (!node.visualStyle || node.visualStyle === 'Original')) &&
      x >= 54 + Number(node.textX || 0) && x <= 970 + Number(node.textX || 0) &&
      Math.abs(y-518-Number(node.textY || 0)) < 9) return 'divider';
    if (node.preset !== 'network' || (node.backdropType ?? (node.customImage ? 'image' : 'preset')) !== 'preset') return null;
    if (node.showChart !== false) {
      const points = chartPoints(1024,600);
      for (let i = 1; i < points.length; i++) {
        const [ax,ay] = points[i-1], [bx,by] = points[i];
        const dx = bx-ax, dy = by-ay;
        const t = Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
        if (Math.hypot(x-ax-t*dx,y-ay-t*dy) < 9) return 'chart';
      }
    }
    if (y < 405 && node.showGrid !== false && (Math.abs(x-Math.round(x/48)*48)<4 || Math.abs(y-Math.round(y/48)*48)<4)) return 'grid';
    return null;
  }

  function pickTextField(node, mode, uv) {
    if (!uv || !node || isMedia(node) || (mode === 'aureate' && !['card','text'].includes(node.type))) return null;
    const plainChapter = mode === 'chronicle' && !node.customImage && (!node.surface || node.surface === 'Original');
    const plainText = node.type === 'text' && (!node.surface || node.surface === 'Original');
    const y = (1 - uv.y) * (plainChapter || plainText ? 512 : 600) - Number(node.textY || 0);
    const x = uv.x * 1024 - Number(node.textX || 0);
    if (x < (plainChapter ? 64 : plainText ? 78 : 54) || x > 975) return null;
    if (['Whiteboard','Paper'].includes(node.surface)) return 'markerText';
    const label = mode === 'chronicle' ? 'code' : 'kicker';
    if (plainChapter) {
      if (y >= 69 && y <= 106) return label;
      const lines = String(node.title || '').split('\n').length;
      if (y >= 126 && y <= 202 + (lines - 1) * 72) return 'title';
      if (y >= 398 && y <= 438) return 'subtitle';
    } else if (plainText) {
      if (node.showKicker !== false && y >= 84 && y <= 124) return label;
      const lines = String(node.title || '').split('\n').length;
      if (node.showTitle !== false && y >= 124 && y <= 212 + (lines - 1) * 82) return 'title';
    } else {
      if (node.showKicker !== false && y >= 408 && y <= (node.visualStyle && node.visualStyle !== 'Original' ? 449 : 442)) return label;
      if (node.showTitle !== false && y > (node.visualStyle && node.visualStyle !== 'Original' ? 449 : 442) && y <= 516) return 'title';
      if (node.showSubtitle !== false && y >= 527 && y <= 568) return 'subtitle';
    }
    return null;
  }

  function editPreviewText(canvas, event, node, key, save) {
    const wrap = canvas.parentElement;
    wrap.querySelector('[data-flythrough-inline-text]')?.blur();
    const bounds = wrap.getBoundingClientRect();
    const field = document.createElement('textarea');
    field.dataset.flythroughInlineText = '';
    const labels = {title:'Headline',subtitle:'Caption',kicker:'Label',code:'Chapter code',markerText:'Marker text'};
    field.setAttribute('aria-label', labels[key]);
    field.title = 'Enter to apply · Shift+Enter for a new line · Escape to cancel';
    field.value = node[key] ?? '';
    const width = Math.min(340, Math.max(90, bounds.width - 24));
    const left = Math.max(8, Math.min(event.clientX-bounds.left-20,bounds.width-width-8));
    const top = Math.max(8, Math.min(event.clientY-bounds.top-26,bounds.height-78));
    field.style.cssText = `position:absolute;z-index:5;left:${left}px;top:${top}px;width:${width}px;height:64px;box-sizing:border-box;padding:8px;color:#f8fafc;background:#171425;border:1px solid #a855f7;border-radius:7px;resize:none;font:600 16px Inter,sans-serif;`;
    let canceled = false;
    field.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey && !e.isComposing)) {
        e.preventDefault();
        canceled = e.key === 'Escape';
        field.blur();
      }
    });
    field.addEventListener('blur', () => {
      field.remove();
      if (!canceled && field.value !== (node[key] ?? '')) save(field.value);
    }, {once:true});
    wrap.appendChild(field);
    field.focus({preventScroll:true});
    field.select();
  }

  function openObjectInspector(detail) {
    document.querySelector('.rg-inspector-tab[data-tab="content"]')?.click();
    document.querySelector('.rg-inspector-tab[data-tab="content"]')?.focus({preventScroll:true});
    if (detail) {
      const control = document.querySelector(`[data-card-detail="${detail}"]`);
      if (control) {
        control.scrollIntoView({block:'nearest'});
        control.querySelector('input,select')?.focus({preventScroll:true});
        return;
      }
    }
    const content = [...document.querySelectorAll('[data-card-content], [data-object-style-preview]')]
      .filter(element => element.getClientRects().length);
    (content.find(element => element.hasAttribute('data-card-content')) || content[0])?.scrollIntoView({block:'nearest'});
  }

  function cinematicLookPatch(cfg, name) {
    const look = cinematicLooks[name];
    return {
      cinematicLook:name, bgColor:look.bgColor, accentColor:look.accentColor,
      showRings:look.showRings, showPath:false, showStars:true, starBrightness:look.starBrightness,
      nodes:cfg.nodes.map(node => node.type !== 'card' ? node : {
        ...styleSampleCard(node), visualStyle:name, surface:look.surface, borderColor:look.borderColor,
        frameStyle:'Original',
        showRule:false, borderWidth:name === 'Dark Editorial' ? 1 : 2
      })
    };
  }

  function addCinematicTools(wrap,canvas) {
    const tplId = 'cinematic-card-flythrough';
    const panel = document.createElement('div');
    panel.style.cssText = 'position:absolute;bottom:14px;left:14px;right:14px;z-index:5;display:none;max-width:max-content;padding:8px;background:#171722;border:1px solid #474255;border-radius:9px;color:#f1edf9;font:12px Inter,sans-serif;';
    const tabs = document.createElement('div');
    const controls = document.createElement('div');
    for (const row of [tabs,controls]) row.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:7px;';
    controls.style.marginTop = '6px';
    panel.append(tabs,controls);
    wrap.appendChild(panel);
    let nodeId;
    let active = 'scene';
    const config = () => getEngineConfig('aureate',window.tplGetContextualData?.(tplId));
    const apply = update => {
      const cfg = config();
      const node = cfg.nodes.find(item => item.id === nodeId);
      update(cfg,node);
      window.tplSetContextualData?.(tplId,cfg);
      refreshMediaStage();
    };
    const button = (row,label,action) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'rg-action-pill-btn';
      el.textContent = label;
      el.onclick = action;
      row.appendChild(el);
      return el;
    };
    const field = (label,type,value,update,options) => {
      const wrapper = document.createElement('label');
      wrapper.textContent = label+' ';
      const input = document.createElement(options ? 'select' : 'input');
      if (options) {
        for (const [key,name] of Object.entries(options)) input.add(new Option(name,key));
      } else {
        input.type = type;
        if (type === 'range') Object.assign(input,{min:'0',max:'4',step:'.05'});
        if (type === 'number') Object.assign(input,{min:'20',max:'120',step:'1'});
        if (type === 'text') input.size = 10;
      }
      if (type === 'checkbox') input.checked = value;
      else input.value = value;
      input.style.cssText = 'max-width:124px;color:#f1edf9;background:#242133;border:1px solid #565069;border-radius:4px;';
      input.addEventListener(options || type === 'checkbox' ? 'change' : 'input', () => {
        update(type === 'checkbox' ? input.checked : ['range','number'].includes(type) ? Number(input.value) : input.value);
      });
      input.addEventListener('change',() => activeInspectorRefresh?.());
      wrapper.appendChild(input);
      controls.appendChild(wrapper);
    };
    function render() {
      tabs.replaceChildren();
      controls.replaceChildren();
      const cfg = config();
      const node = cfg.nodes.find(item => item.id === nodeId);
      const itemModes = {object:'Move card',text:'Text',backdrop:'Card Backdrop',border:'Border'};
      const modes = {...(node?.type === 'card' ? itemModes : {}),scene:'Edit Scene Background'};
      if (!modes[active]) active = 'scene';
      canvas.flythroughLayer = active;
      Object.entries(modes).forEach(([key,label]) => {
        const el = button(tabs,label,() => {active=key;render();});
        el.setAttribute('aria-pressed',String(key===active));
        if (key === active) el.classList.add('is-accent');
      });
      const updateNode = (key,value) => apply((_,item) => { if (item) item[key] = value; });
      if (active === 'text') {
        field('Font','',node.fontFamily || 'Georgia',v => updateNode('fontFamily',v),{Georgia:'Georgia',Inter:'Inter','Space Grotesk':'Space Grotesk','Playfair Display':'Playfair Display'});
        field('Size','number',node.titleSize ?? 54,v => {if (v >= 20 && v <= 120) updateNode('titleSize',v);});
        field('Text color','color',node.titleColor || '#f1eee7',v => updateNode('titleColor',v));
        field('Highlight words','text',node.highlightText || '',v => updateNode('highlightText',v));
        field('Highlight color','color',node.highlightColor || '#e9ca70',v => updateNode('highlightColor',v));
        button(controls,'Reset text position',() => apply((_,item) => {item.textX=0;item.textY=0;}));
      } else if (active === 'backdrop') {
        field('Scale','range',node.backdropScale ?? 1,v => updateNode('backdropScale',Math.max(.1,v)));
        button(controls,'Reset backdrop position',() => {
          apply((_,item) => {item.backdropX=0;item.backdropY=0;item.backdropScale=1;});
          render();
        });
        button(controls,'Change backdrop',() => {
          openObjectInspector();
          document.querySelector('[data-k="backdropType"]')?.focus();
        });
      } else if (active === 'border') {
        field('Color','color',node.borderColor || '#555961',v => updateNode('borderColor',v));
        field('Width','range',node.borderWidth ?? 2,v => updateNode('borderWidth',Math.max(.5,v)));
        field('Visible','checkbox',node.frameStyle !== 'None',v => updateNode('frameStyle',v?'Original':'None'));
      } else if (active === 'scene') {
        field('Look','',cfg.cinematicLook,v => {apply(state => Object.assign(state,cinematicLookPatch(state,v)));render();},
          Object.fromEntries(Object.keys(cinematicLooks).map(name => [name,name])));
        field('Fill','color',cfg.bgColor,v => apply(state => {state.bgColor=v;}));
        for (const [key,label] of [['showStars','Stars'],['showRings','Rings / grid'],['showPath','Path']]) {
          field(label,'checkbox',cfg[key],v => apply(state => {state[key]=v;}));
        }
        field('Dust','range',cfg.dustIntensity,v => apply(state => {state.dustIntensity=v;}));
      }
    }
    canvas.showFlythroughTools = id => {
      if (id !== nodeId || id == null) active = id ? 'object' : 'scene';
      nodeId = id;
      panel.style.display = 'block';
      render();
    };
    canvas.hideFlythroughTools = () => {
      panel.style.display = 'none';
      canvas.flythroughLayer = null;
    };
  }

  function addEditToggle(wrap, canvas) {
    const button = document.createElement('button');
    button.type = 'button';
    button.title = 'Pause and select objects';
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-pressed', 'false');
    button.style.cssText = 'position:absolute;top:14px;left:52px;z-index:3;width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--rg-toolbar-hover,#483761);border-radius:50%;color:var(--rg-toolbar-icon-primary,#f3effe);background:var(--rg-toolbar-bg,#1b1628);cursor:pointer';
    button.innerHTML = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6 4 4M4 20l1-5L16 4a2.8 2.8 0 0 1 4 4L9 19z"/></svg>';
    const tools = document.createElement('div');
    tools.style.cssText = 'position:absolute;z-index:4;top:14px;left:94px;right:12px;display:none;align-items:center;gap:5px;width:max-content;max-width:calc(100% - 106px);padding:4px 7px;background:#1b1628;color:#f8fafc;border-radius:8px;font:12px Inter,sans-serif;';
    const hint = document.createElement('span');
    hint.textContent = 'Tap to focus or edit · Tap text to type';
    tools.appendChild(hint);
    canvas.adjustFlythroughZoom = factor => {
      canvas.flythroughZoom = Math.max(.5,Math.min(4,(canvas.flythroughZoom ?? 1) * factor));
      refreshMediaStage();
    };
    for (const [label,symbol,factor] of [['Zoom out','−',1/1.25],['Zoom in','+',1.25]]) {
      const control = document.createElement('button');
      control.type = 'button';
      control.className = 'rg-action-pill-btn';
      control.textContent = symbol;
      control.setAttribute('aria-label',label);
      control.title = label;
      control.onclick = () => canvas.adjustFlythroughZoom(factor);
      tools.appendChild(control);
    }
    if (wrap.dataset.acMode === 'aureate') addCinematicTools(wrap,canvas);
    let resumeAfterEdit = false;
    const setEditing = editing => {
      if (editing === (canvas.flythroughEditTime != null)) return;
      const state = window.topCustomizerState;
      const play = document.getElementById('btn-tpl-modal-play-toggle');
      if (editing) {
        resumeAfterEdit = Boolean(state?.isPlaying);
        canvas.flythroughEditTime = canvas.flythroughSceneTime ?? state?.currentTime ?? 0;
        if (resumeAfterEdit) play?.click();
      } else {
        wrap.querySelector('[data-flythrough-inline-text]')?.blur();
        canvas.flythroughEditTime = null;
        canvas.flythroughZoom = 1;
        canvas.flythroughFocus = null;
        canvas.hideFlythroughTools?.();
        if (resumeAfterEdit && state && !state.isPlaying) {
          interactiveState[wrap.dataset.acMode].manualProgress = null;
          play?.click();
        }
        resumeAfterEdit = false;
      }
      tools.style.display = editing ? 'flex' : 'none';
      refreshMediaStage();
      button.setAttribute('aria-pressed', String(editing));
      button.style.background = editing ? 'var(--rg-toolbar-active,#823cf0)' : 'var(--rg-toolbar-bg,#1b1628)';
      canvas.style.cursor = editing ? 'pointer' : (state?.is3DMode ? 'grab' : 'default');
      if (editing) {
        window.RegaarderContextualToolbar?.hide();
        canvas.showFlythroughTools?.(undefined);
      }
    };
    button.addEventListener('click', event => {
      event.stopPropagation();
      setEditing(canvas.flythroughEditTime == null);
    });
    wrap.addEventListener('keydown', event => {
      if (event.key === 'Escape') setEditing(false);
    });
    canvas.flythroughExitEdit = () => setEditing(false);
    wrap.append(button,tools);
  }

  function refreshMediaStage() {
    const stage = document.getElementById('tpl-modal-preview-stage');
    const wrap = stage?.querySelector('.ac3d-stage-wrap');
    const canvas = wrap?.querySelector('canvas');
    const state = window.topCustomizerState;
    if (!canvas || !state?.currentTpl) return;
    const mode = wrap.dataset.acMode;
    const id = mode === 'aureate' ? 'cinematic-card-flythrough' : 'spatial-3d-motion-suite';
    if (state.currentTpl.id === id) {
      renderFrameToCanvas(canvas, mode, window.tplGetContextualData?.(id), state.currentTime, state.duration, true);
    }
  }
  window.addEventListener('flythrough-glass-loaded', refreshMediaStage);
  window.addEventListener('flythrough-media-frame', () => {
    if (!window.topCustomizerState?.isPlaying) refreshMediaStage();
  });

  function mountStage(stageEl, mode, customData, durationSec) {
    if (!stageEl) return null;
    const tplId = mode === 'aureate' ? 'cinematic-card-flythrough' : 'spatial-3d-motion-suite';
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
      cv.style.cssText = 'width:100%;height:100%;display:block;object-fit:cover;cursor:grab;touch-action:none;';
      const vig = document.createElement('div');
      vig.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at center,transparent 48%,rgba(5,5,7,0.72) 100%);';
      wrap.append(cv, vig);
      stageEl.appendChild(wrap);
      if (stageEl.id === 'tpl-modal-preview-stage') addEditToggle(wrap, cv);
      bindInteractiveStageControls(
        cv,
        mode,
        () => (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(tplId) : customData) || {},
        () => window.topCustomizerState?.duration || durationSec || 8
      );
    }
    const cv = wrap.querySelector('canvas');
    if (cv) {
      cv.style.cursor = window.topCustomizerState?.is3DMode ? 'grab' : 'default';
      renderFrameToCanvas(cv, mode, customData, 0, durationSec, stageEl.id === 'tpl-modal-preview-stage');
    }
    return wrap;
  }

  function stepStage(stageEl, mode, timeSec, customData, durationSec) {
    if (!stageEl) return;
    let cv = stageEl.querySelector('.ac3d-stage-wrap canvas');
    if (!cv) {
      mountStage(stageEl, mode, customData, durationSec);
      cv = stageEl.querySelector('.ac3d-stage-wrap canvas');
    }
    if (cv) {
      const isStage = stageEl.id === 'tpl-modal-preview-stage';
      if (cv.flythroughEditTime != null && window.topCustomizerState?.isPlaying) cv.flythroughExitEdit?.();
      cv.style.cursor = cv.flythroughEditTime != null ? 'pointer' : isStage && window.topCustomizerState?.is3DMode ? 'grab' : 'default';
      renderFrameToCanvas(cv, mode, customData, timeSec, durationSec, isStage);
    }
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
    renderFrameToCanvas(cv, mode, config.settings || {}, timeSec, durationSec, false);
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

    const sec = document.createElement('div');
    sec.className = 'rg-inspector-section';
    let refreshSelectedMotion = () => {};

    if (isAureate) {
      const renderNodeEditor = () => {
        const node = cfg.nodes.find((n) => n.id === interactiveState.aureate.selectedId) || cfg.nodes[0];
        if (!node) return;
        interactiveState.aureate.selectedId = node.id;
        refreshSelectedMotion();
        const opts = cfg.nodes.map((n, i) =>
          `<option value="${n.id}" ${n.id === node.id ? 'selected' : ''}>${i + 1}. ${escapeField((n.title || n.type).replace(/\n/g, ' '))}</option>`
        ).join('');

        const backdrop = node.backdropType || (node.customImage ? 'image' : 'preset');
        const mediaKind = isMedia(node) ? node.type : backdrop;
        const isCard = node.type === 'card';
        const textField = (key, label, color, fallback) => `
          <div class="rg-field-group" style="display:grid;grid-template-columns:1fr auto;gap:4px">
            <label><span class="rg-field-label">${label}</span><input type="text" class="rg-input" data-k="${key}" value="${escapeField(node[key])}"></label>
            <label><span class="rg-field-label">Color</span><input type="color" class="rg-color-input" data-k="${color}" value="${escapeField(node[color] || fallback)}"></label>
          </div>`;
        const lineControls = (visibility, color, label, fallback, width = '') => `
          <div style="display:flex;align-items:center;gap:8px">
            <label><input type="checkbox" data-k="${visibility}" ${node[visibility]!==false?'checked':''}> ${label}</label>
            <input type="color" aria-label="${label} color" class="rg-color-input" data-k="${color}" value="${escapeField(node[color] || fallback)}">
            ${width ? `<input type="range" aria-label="${label} width" min="0.5" max="14" step="0.5" data-k="${width}" value="${node[width] ?? (width === 'chartWidth' ? 3 : 1.8)}">` : ''}
          </div>`;
        sec.innerHTML = `
          <div class="rg-section-header"><span class="rg-section-title">Scene Element</span></div>
          <div class="rg-field-group">
            <label class="rg-field-label">Active Node</label>
            <select class="rg-select" data-node-sel="1">${opts}</select>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" data-add="card" class="rg-action-pill-btn is-accent">+ Card</button>
            <button type="button" data-add="text" class="rg-action-pill-btn">+ 3D Text</button>
            <button type="button" data-add="ring" class="rg-action-pill-btn">+ Ring</button>
            <button type="button" data-del="${node.id}" class="rg-action-pill-btn" style="margin-left:auto;color:#fca5a5;">Delete</button>
          </div>
          <section style="margin-top:8px;">

            <div class="rg-field-group"><label class="rg-field-label">Object type</label><select class="rg-select" data-k="type">${['card','image','video','text','ring','polyhedron','monolith'].map(t=>`<option value="${t}" ${node.type===t?'selected':''}>${({card:'Photo card',image:'Image',video:'Video',text:'3D text',ring:'Ring',polyhedron:'Crystal shape',monolith:'Monolith'})[t]}</option>`).join('')}</select></div>
            ${isCard || node.type === 'text' ? `
            <div data-card-content>
              ${textField('kicker','Label','kickerColor',node.accent || '#a855f7')}
              ${textField('title','Headline','titleColor','#ffffff')}
              ${isCard ? textField('subtitle','Caption','subtitleColor','#e5e7eb') : ''}
            </div>` : ''}
            ${isCard ? `
              <label class="rg-field-group"><span class="rg-field-label">Card backdrop</span><select class="rg-select" data-k="backdropType">${Object.entries({preset:'Preset',solid:'Solid color',image:'Image',video:'Video'}).map(([key,label])=>`<option value="${key}" ${backdrop === key ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
              ${backdrop === 'preset' ? '<div data-role="preset-thumbs" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;"></div>' : ''}
              ${backdrop === 'solid' ? `<label>Backdrop color <input type="color" class="rg-color-input" data-k="backdropColor" value="${escapeField(node.backdropColor || '#101422')}"></label>` : ''}
              <div data-card-detail="border">
                <label>Border <select class="rg-select" data-k="frameStyle">${['Original','None','Clear glass','Tinted glass','Beveled crystal','Frosted glass'].map(value => `<option ${(node.frameStyle || 'Original') === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>
                <input type="color" aria-label="Border color" data-k="borderColor" value="${escapeField(node.borderColor || node.accent || '#a855f7')}">
                <input type="range" aria-label="Border width" min=".5" max="14" step=".5" data-k="borderWidth" value="${node.borderWidth ?? 2.2}">
              </div>
              <div data-card-detail="divider">${lineControls('showRule','ruleColor','Divider',node.accent || '#a855f7','ruleWidth')}</div>
              ${backdrop === 'preset' && node.preset === 'network' ? `<div data-card-detail="chart">${lineControls('showChart','chartColor','Chart line','#c084fc','chartWidth')}</div><div data-card-detail="grid">${lineControls('showGrid','gridColor','Chart grid','#36264f')}</div>` : ''}
            ` : ''}
            ${(isCard || isMedia(node)) && ['image','video'].includes(mediaKind) ? `
              <label class="rg-field-group"><span class="rg-field-label">${mediaKind === 'video' ? 'Upload video' : 'Upload image'}</span>
                <input type="file" accept="${mediaKind}/*" data-upload="1">
              </label>
              <span data-media-status role="status">${(mediaKind === 'video' ? node.customVideo : node.customImage) ? 'Media selected' : ''}</span>
            ` : ''}
            ${isCard && ['image','video'].includes(backdrop) ? imageLayerControl(node,'k') : ''}
            ${['ring','monolith','polyhedron'].includes(node.type) ? `<div data-card-detail="shape">
              <label>Shape color <input type="color" data-k="accent" value="${escapeField(node.accent || '#a855f7')}"></label>
              <label>Scale <input type="range" min=".1" max="4" step=".05" data-k="scale" value="${node.scale ?? 1}"></label>
              <label><input type="checkbox" data-k="showShape" ${node.showShape !== false ? 'checked' : ''}> Show shape</label>
            </div>` : ''}
            ${isMedia(node) ? objectPreviewMarkup : glassControls(node)}
            ${isCard || node.type === 'text' ? `
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px">${[['showKicker','Kicker'],['showTitle','Title'],...(isCard ? [['showSubtitle','Caption']] : [['showRule','Accent bar']])].map(([k,l])=>`<label style="font-size:11px;color:#cbd5e1"><input type="checkbox" data-k="${k}" ${node[k]!==false?'checked':''}> ${l}</label>`).join('')}</div>
            <div class="rg-field-group"><label class="rg-field-label">Font</label><select class="rg-select" data-k="fontFamily">${['Inter','Space Grotesk','Montserrat','Oswald','Bebas Neue','Syne','Playfair Display','Cinzel','Cormorant Garamond','JetBrains Mono'].map(v=>`<option ${node.fontFamily===v?'selected':''}>${v}</option>`).join('')}</select></div>
            ` : ''}
          </section>
          <div class="rg-field-group"><label class="rg-field-label">Accent Color</label><input type="color" class="rg-color-input" data-k="accent" value="${node.accent || '#a855f7'}"></div>
          <details style="margin-top:4px;border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:8px;">
            <summary style="font-size:11.5px;font-weight:600;color:#cbd5e1;cursor:pointer;">Spatial Position &amp; Scale</summary>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;">
              <div class="rg-field-group"><label class="rg-field-label">Pos X</label><input type="number" step="0.5" class="rg-input" data-pos="x" value="${node.position.x}"></div>
              <div class="rg-field-group"><label class="rg-field-label">Pos Y</label><input type="number" step="0.5" class="rg-input" data-pos="y" value="${node.position.y}"></div>
              <div class="rg-field-group"><label class="rg-field-label">Pos Z</label><input type="number" step="1" class="rg-input" data-pos="z" value="${node.position.z}"></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
              <div class="rg-field-group"><label class="rg-field-label">Yaw (deg)</label><input type="number" step="5" class="rg-input" data-k="rotationY" value="${node.rotationY || 0}"></div>
              <div class="rg-field-group"><label class="rg-field-label">Scale</label><input type="number" step="0.1" min="0.2" max="3" class="rg-input" data-k="scale" value="${node.scale || 1}"></div>
            </div>
          </details>
        `;

        const updateStylePreview = bindStylePreview(sec,node);
        const thumbGrid = sec.querySelector('[data-role="preset-thumbs"]');
        if (thumbGrid) {
          ['boardroom', 'vault', 'skyline', 'network'].forEach((p) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            const active = (node.preset || 'boardroom') === p;
            btn.style.cssText = `padding:3px;border-radius:7px;border:1.5px solid ${active ? '#a855f7' : 'rgba(255,255,255,0.12)'};background:#0b0d14;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;`;
            const tc = document.createElement('canvas');
            tc.width = 120; tc.height = 70;
            tc.style.cssText = 'width:100%;height:34px;border-radius:4px;display:block;';
            drawProceduralBackdrop(tc.getContext('2d'), 120, 70, p);
            const sp = document.createElement('span');
            sp.textContent = p;
            sp.style.cssText = 'font-size:9.5px;color:#e2e8f0;text-transform:capitalize;';
            btn.append(tc, sp);
            btn.onclick = () => {
              node.preset = p;
              node.backdropType = 'preset';
              commit({ nodes: cfg.nodes });
              renderNodeEditor();
            };
            thumbGrid.append(btn);
          });
        }

        sec.querySelector('[data-node-sel]')?.addEventListener('change', (e) => {
          interactiveState.aureate.selectedId = e.target.value;
          const selNode = cfg.nodes.find((n) => n.id === e.target.value);
          if (selNode) focusCameraOnNodeOrChapter('aureate', selNode.position.z);
          commit({});
          renderNodeEditor();
        });
        sec.querySelectorAll('[data-add]').forEach((b) => b.onclick = () => {
          const t = b.dataset.add;
          const id = `${t}_${Date.now().toString().slice(-4)}`;
          cfg.nodes.push({ id, type: t, kicker: 'NEW INVESTIGATION', title: t === 'card' ? 'EMERGING EVIDENCE' : 'CRITICAL INTERCEPT', subtitle: 'VERIFIED TELEMETRY', preset: 'vault', customImage: '', accent: '#a855f7', position: { x: 0, y: 0.4, z: -24 }, rotationY: 0, scale: 1 });
          interactiveState.aureate.selectedId = id;
          focusCameraOnNodeOrChapter('aureate', -24);
          commit({ nodes: cfg.nodes });
          renderNodeEditor();
        });
        sec.querySelector('[data-del]')?.addEventListener('click', (e) => {
          if (cfg.nodes.length <= 1) return;
          const delId = e.currentTarget.dataset.del;
          cfg.nodes = cfg.nodes.filter((n) => n.id !== delId);
          interactiveState.aureate.selectedId = cfg.nodes[0]?.id;
          commit({ nodes: cfg.nodes });
          renderNodeEditor();
        });
        const onNodeField = (el) => {
          const key=el.dataset.k, value=el.type==='checkbox' ? el.checked : (['number','range'].includes(el.type) ? Number(el.value) : el.value);
          node[key] = value;
          if (key === 'type' || key === 'surface' || key === 'backdropType') { commit({nodes:cfg.nodes}); renderNodeEditor(); return; }
          commit({ nodes: cfg.nodes });
          updateStylePreview();

        };
        sec.querySelectorAll('[data-k]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => onNodeField(el)));
        sec.querySelectorAll('[data-pos]').forEach((el) => el.addEventListener('input', () => {
          node.position[el.dataset.pos] = Number(el.value) || 0;
          commit({ nodes: cfg.nodes });
        }));
        sec.querySelector('[data-upload]')?.addEventListener('change', async event => {
          const file = event.target.files?.[0];
          if (!file) return;
          const status = sec.querySelector('[data-media-status]');
          const input = event.currentTarget;
          input.disabled = true;
          status.textContent = 'Uploading…';
          try {
            const body = new FormData();
            body.append('files',file,`${Date.now()}-${file.name}`);
            const response = await fetch('/api/upload',{method:'POST',body});
            const result = await response.json();
            const url = result.files?.[0]?.url;
            if (!response.ok || !result.success || !url) throw new Error('Upload failed');
            const current = cfg.nodes.find(item => item.id === node.id);
            if (!current) return;
            if (mediaKind === 'video') current.customVideo = url;
            else current.customImage = url;
            commit({nodes:cfg.nodes});
            if (input.isConnected) renderNodeEditor();
          } catch {
            status.textContent = 'Could not upload the file. Try again.';
          } finally {
            input.disabled = false;
          }
        });
      };
      activeInspectorRefresh = renderNodeEditor;
      renderNodeEditor();
      panes.content.appendChild(sec);
    } else {
      const renderChapEditor = () => {
        const idx = interactiveState.chronicle.selectedIdx;
        const ch = cfg.chapters[idx] || cfg.chapters[0];
        refreshSelectedMotion();
        const opts = cfg.chapters.map((c, i) =>
          `<option value="${i}" ${i === idx ? 'selected' : ''}>${i+1}. ${escapeField(c.title.replace(/\s+/g, ' ').trim().toLowerCase().replace(/^./, char=>char.toUpperCase()))}</option>`
        ).join('');
        sec.innerHTML = `
          <div class="rg-section-header"><span class="rg-section-title">Narrative chapter</span></div>
          <div class="rg-field-group">
            <label class="rg-field-label">Active chapter</label>
            <select class="rg-select" data-chap-sel="1">${opts}</select>
          </div>
          <div style="display:flex;gap:6px;">
            <button type="button" data-add-ch="1" class="rg-action-pill-btn is-accent">Add chapter</button>
            <button type="button" data-del-ch="${idx}" class="rg-action-pill-btn" style="margin-left:auto;color:#fca5a5;">Delete</button>
          </div>
          <label class="rg-field-group"><span class="rg-field-label">Chapter image</span><input type="file" accept="image/*" data-chapter-image></label>
          ${ch.customImage ? `<button type="button" class="rg-action-pill-btn" data-remove-chapter-image>Remove image</button>${imageLayerControl(ch,'ck')}` : ''}
          <span role="status" data-chapter-image-status></span>
          ${glassControls(ch, 'ck')}
          <div class="rg-field-group"><label class="rg-field-label">Chapter Code</label><input type="text" class="rg-input" data-ck="code" value="${(ch.code || '').replace(/"/g, '&quot;')}"></div>
          <div class="rg-field-group"><label class="rg-field-label">Chapter Headline</label><input type="text" class="rg-input" data-ck="title" value="${(ch.title || '').replace(/\n/g, ' ').replace(/"/g, '&quot;')}"></div>
          <div class="rg-field-group"><label class="rg-field-label">Telemetry / Data Strip</label><input type="text" class="rg-input" data-ck="subtitle" value="${(ch.subtitle || '').replace(/"/g, '&quot;')}"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div class="rg-field-group"><label class="rg-field-label">Depth Z (m)</label><input type="number" step="5" class="rg-input" data-ck="z" value="${ch.z ?? 0}"></div>
            <div class="rg-field-group"><label class="rg-field-label">Accent Color</label><input type="color" class="rg-color-input" data-ck="accent" value="${ch.accent || '#a855f7'}"></div>
          </div>

          <div class="rg-section-header" style="margin-top:4px;"><span class="rg-section-title">3D Artifacts</span></div>
          <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Refractive Monolith</span><input type="checkbox" ${cfg.showMonolith ? 'checked' : ''} data-cchk="showMonolith"></label>
          <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Harmonic Gyroscope</span><input type="checkbox" ${cfg.showGyroscope ? 'checked' : ''} data-cchk="showGyroscope"></label>
          <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>3D Data Constellation</span><input type="checkbox" ${cfg.showConstellation ? 'checked' : ''} data-cchk="showConstellation"></label>
          <label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Horizon Singularity Portal</span><input type="checkbox" ${cfg.showSingularity ? 'checked' : ''} data-cchk="showSingularity"></label>
        `;
        const updateStylePreview = bindStylePreview(sec,ch);
        sec.querySelector('[data-remove-chapter-image]')?.addEventListener('click', () => {
          delete ch.customImage;
          commit({chapters:cfg.chapters});
          renderChapEditor();
        });
        sec.querySelector('[data-chapter-image]').addEventListener('change', async event => {
          const input = event.currentTarget;
          const file = input.files?.[0];
          if (!file) return;
          const status = sec.querySelector('[data-chapter-image-status]');
          input.disabled = true;
          status.textContent = 'Uploading…';
          try {
            const body = new FormData();
            body.append('files',file,`${Date.now()}-${file.name}`);
            const response = await fetch('/api/upload',{method:'POST',body});
            const result = await response.json();
            const url = result.files?.[0]?.url;
            if (!response.ok || !result.success || !url) throw new Error('Upload failed');
            const chapter = cfg.chapters.find(item => item.id === ch.id);
            if (!chapter) return;
            chapter.customImage = url;
            commit({chapters:cfg.chapters});
            if (input.isConnected) renderChapEditor();
          } catch {
            status.textContent = 'Could not upload the image. Try again.';
          } finally {
            input.disabled = false;
          }
        });
        sec.querySelector('[data-chap-sel]')?.addEventListener('change', (e) => {
          interactiveState.chronicle.selectedIdx = Number(e.target.value);
          const selCh = cfg.chapters[interactiveState.chronicle.selectedIdx];
          if (selCh) focusCameraOnNodeOrChapter('chronicle', selCh.z);
          commit({});
          renderChapEditor();
        });
        sec.querySelector('[data-add-ch]')?.addEventListener('click', () => {
          const n = cfg.chapters.length;
          cfg.chapters.push({ id: `ch_${Date.now()}`, code: `0${n} // CHAPTER`, title: 'NEW SPATIAL NODE', subtitle: 'TELEMETRY VERIFIED', z: -(n * 35), accent: '#a855f7' });
          interactiveState.chronicle.selectedIdx = n;
          focusCameraOnNodeOrChapter('chronicle', -(n * 35));
          commit({ chapters: cfg.chapters });
          renderChapEditor();
        });
        sec.querySelector('[data-del-ch]')?.addEventListener('click', () => {
          if (cfg.chapters.length <= 1) return;
          cfg.chapters.splice(interactiveState.chronicle.selectedIdx, 1);
          interactiveState.chronicle.selectedIdx = 0;
          commit({ chapters: cfg.chapters });
          renderChapEditor();
        });
        sec.querySelectorAll('[data-ck]').forEach((el) => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
          const k = el.dataset.ck;
          ch[k] = ['number','range'].includes(el.type) ? Number(el.value) : el.value;
          if (k === 'surface') {
            commit({ chapters: cfg.chapters });
            renderChapEditor();
            sec.querySelector('details')?.setAttribute('open', '');
            return;
          }
          commit({ chapters: cfg.chapters });
          updateStylePreview();

        }));
        sec.querySelectorAll('[data-cchk]').forEach((el) => el.addEventListener('change', () => commit({ [el.dataset.cchk]: el.checked })));
      };
      activeInspectorRefresh = renderChapEditor;
      renderChapEditor();
      panes.content.appendChild(sec);
    }

    const motionSec = document.createElement('div');
    motionSec.className = 'rg-inspector-section';
    const motionChoices = isAureate
      ? ['Spline Flythrough', 'Orbit Showcase', 'Handheld Drift']
      : ['Z-Depth Flythrough', 'Orbit Showcase', 'Handheld Drift'];
    motionSec.innerHTML = `
      <div class="rg-section-header"><span class="rg-section-title">Camera &amp; Motion</span></div>
      <div class="rg-field-group">
        <label class="rg-field-label">Motion Path</label>
        <select class="rg-select" data-msel="motionStyle">${motionChoices.map((m) => `<option value="${m}" ${cfg.motionStyle === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
        <canvas data-role="motion-preview" width="240" height="90" style="width:100%;height:78px;border-radius:8px;background:#070912;margin-top:6px;border:1px solid rgba(255,255,255,0.08);display:block;"></canvas>
      </div>
      <div class="rg-field-group"><label class="rg-field-label">Cruise Speed (${cfg.flySpeed}x)</label><input type="range" class="rg-range" min="0.2" max="3" step="0.1" value="${cfg.flySpeed}" data-m="flySpeed"></div>
      <div class="rg-field-group"><label class="rg-field-label">Scrub 3D Curve Position</label><input type="range" class="rg-range" min="0" max="100" step="1" value="0" data-scrub="1"></div>
      ${isAureate ? `<label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Spline Flight Path Guide</span><input type="checkbox" ${cfg.showPath ? 'checked' : ''} data-chk="showPath"></label>` : `<div class="rg-field-group"><label class="rg-field-label">Artifact Spin Speed</label><input type="range" class="rg-range" min="0" max="3" step="0.1" value="${cfg.artifactSpinSpeed}" data-m="artifactSpinSpeed"></div>`}
      <button type="button" data-reset-cam="1" class="rg-action-pill-btn">Reset Hand / Camera Offset</button>
    `;
    if (isAureate) {
      motionSec.insertAdjacentHTML('beforeend',`
        <label class="rg-field-group">Camera easing <select class="rg-select" data-msel="cameraEase">
          ${['Cinematic','Linear'].map(name => `<option ${cfg.cameraEase===name?'selected':''}>${name}</option>`).join('')}
        </select></label>
        <label class="rg-field-group">Hold duration <input class="rg-range" type="range" min="0" max=".45" step=".01" data-m="cameraHold" value="${cfg.cameraHold}"></label>
      `);
    }
    panes.motion.appendChild(motionSec);
    {
      const objectMotionSec=document.createElement('div'); objectMotionSec.className='rg-inspector-section';
      const selected = () => isAureate
        ? cfg.nodes.find(n => n.id === interactiveState.aureate.selectedId) || cfg.nodes[0]
        : cfg.chapters[interactiveState.chronicle.selectedIdx] || cfg.chapters[0];
      const refreshObjectMotion=()=>{
        const n=selected(); if(!n) return;
        objectMotionSec.innerHTML=`<div class="rg-section-header"><span class="rg-section-title">Selected object motion</span></div>
          <div class="rg-field-group"><label class="rg-field-label">Entrance</label><select class="rg-select" data-motion="objectEnter">${OBJECT_MOTIONS.map(v=>`<option ${((n.objectEnter||'None')===v)?'selected':''}>${v}</option>`).join('')}</select></div>
          <div class="rg-field-group"><label class="rg-field-label">Exit</label><select class="rg-select" data-motion="objectExit">${['None','Fade out','Wipe out','Slide left','Slide right','Rise','Drop','Zoom out','Spin out'].map(v=>`<option ${((n.objectExit||'None')===v)?'selected':''}>${v}</option>`).join('')}</select></div>
          <div class="rg-field-group"><label class="rg-field-label">Loop</label><select class="rg-select" data-motion="objectLoop">${['None','Float','Pulse'].map(v=>`<option ${((n.objectLoop||'None')===v)?'selected':''}>${v}</option>`).join('')}</select></div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px"><label class="rg-field-group"><span class="rg-field-label">Delay (s)</span><input class="rg-input" type="number" min="0" step=".1" data-motion="motionDelay" value="${n.motionDelay||0}"></label><label class="rg-field-group"><span class="rg-field-label">Duration (s)</span><input class="rg-input" type="number" min=".1" step=".1" data-motion="motionDuration" value="${n.motionDuration||.8}"></label></div>
          <label class="rg-field-group"><span class="rg-field-label">Exit at (s)</span><input class="rg-input" type="number" min="0" step=".1" data-motion="exitAt" value="${n.exitAt??Math.max(0,(window.topCustomizerState?.duration||8)-.8)}"></label>`;
        objectMotionSec.insertAdjacentHTML('beforeend',objectPreviewMarkup + '<button type="button" class="rg-action-pill-btn" data-replay-motion>Play object motion</button>');
        const preview = objectMotionSec.querySelector('[data-object-style-preview]');
        let take = 0;
        const playMotion = (effect, start, duration) => {
          const currentTake = ++take;
          const started = performance.now();
          const frame = now => {
            if (!preview.isConnected || currentTake !== take) return;
            const elapsed = Math.max(0,(now-started)/1000);
            previewObject(preview,effect,start + Math.min(duration,elapsed),duration);
            if (elapsed < duration) requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        };
        previewObject(preview,n);
        objectMotionSec.querySelector('[data-replay-motion]').onclick = () => playMotion(n,0,window.topCustomizerState?.duration || 8);
        objectMotionSec.querySelectorAll('[data-motion]').forEach(el=>{const update=()=>{const key=el.dataset.motion;n[key]=el.type==='number'?Number(el.value):el.value;commit(isAureate ? {nodes:cfg.nodes} : {chapters:cfg.chapters});
          if (key === 'objectEnter' || key === 'objectExit' || key === 'objectLoop') {
            const demo = {...n, objectEnter:'None',objectExit:'None',objectLoop:'None',motionDelay:0,exitAt:0};
            demo[key] = n[key];
            playMotion(demo,0,Math.max(1.5,Number(n.motionDuration || .8)));
          }};el.addEventListener('input',update);el.addEventListener('change',update);});
      };
      refreshSelectedMotion = refreshObjectMotion;
      refreshObjectMotion(); panes.motion.prepend(objectMotionSec);
    }

    const mpCanvas = motionSec.querySelector('[data-role="motion-preview"]');
    if (mpCanvas) {
      let lastMp = -Infinity;
      const animMp = (now) => {
        if (!mpCanvas.isConnected) return;
        if (now - lastMp >= 66 && mpCanvas.getClientRects().length) {
          lastMp = now;
          renderFrameToCanvas(mpCanvas, mode, cfg, (now / 1000) % 6, 6, false);
        }
        requestAnimationFrame(animMp);
      };
      requestAnimationFrame(animMp);
    }

    const lookSec = document.createElement('div');
    lookSec.className = 'rg-inspector-section';
    lookSec.innerHTML = `
      <div class="rg-section-header"><span class="rg-section-title">Scene background</span></div>
      ${isAureate ? `<label class="rg-field-group">Cinematic look <select class="rg-select" data-cinematic-look>
        ${Object.keys(cinematicLooks).map(name => `<option ${cfg.cinematicLook === name ? 'selected' : ''}>${name}</option>`).join('')}
      </select></label><button type="button" class="rg-select" data-apply-cinematic-look>Apply look</button>` : ''}
      <label class="rg-field-group"><span class="rg-field-label">Background style</span>
        <select class="rg-select" data-background-style>${Object.keys(sceneBackgrounds).map(name => `<option ${cfg.backgroundStyle === name ? 'selected' : ''}>${name}</option>`).join('')}</select>
      </label>
      <canvas data-background-preview width="360" height="155" aria-label="Background preview" style="width:100%;display:block;border-radius:8px"></canvas>
      <div class="rg-field-group"><label class="rg-field-label">Void Background Color</label><input type="color" class="rg-color-input" data-mstr="bgColor" value="${cfg.bgColor || '#050507'}"></div>
      <div class="rg-field-group"><label class="rg-field-label">Volumetric Fog Depth</label><input type="range" class="rg-range" min="0.004" max="0.04" step="0.002" value="${cfg.fogDensity}" data-m="fogDensity"></div>
      ${isAureate
        ? `<label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Floor grid and rings</span><input type="checkbox" ${cfg.showRings ? 'checked' : ''} data-chk="showRings"></label>
           <label><input type="checkbox" data-chk="showPath" ${cfg.showPath ? 'checked' : ''}> Flight path guide</label>
           <label><input type="checkbox" data-chk="showStars" ${cfg.showStars ? 'checked' : ''}> Stars</label>
           <label class="rg-field-group">Dust intensity <input type="range" min="0" max="2" step=".05" data-m="dustIntensity" value="${cfg.dustIntensity}"></label>`
        : `<label style="display:flex;justify-content:space-between;font-size:12px;color:#e2e8f0;"><span>Architectural Grid Floor</span><input type="checkbox" ${cfg.showGrid ? 'checked' : ''} data-chk="showGrid"></label>`}
    `;
    panes.look.appendChild(lookSec);
    const lookSelect = lookSec.querySelector('[data-cinematic-look]');
    const applyLook = () => {
      const cinematicLook = lookSelect.value;
      commit(cinematicLookPatch(cfg,cinematicLook));
      lookSec.querySelector('[data-mstr="bgColor"]').value = cfg.bgColor;
      lookSec.querySelector('[data-chk="showRings"]').checked = cfg.showRings;
      refreshBackground();
    };
    lookSelect?.addEventListener('change', applyLook);
    lookSec.querySelector('[data-apply-cinematic-look]')?.addEventListener('click', applyLook);
    const backgroundPreview = lookSec.querySelector('[data-background-preview]');
    const refreshBackground = () => {
      const ctx = backgroundPreview.getContext('2d');
      ctx.fillStyle = cfg.bgColor;
      ctx.fillRect(0,0,backgroundPreview.width,backgroundPreview.height);
    };
    refreshBackground();
    lookSec.querySelector('[data-background-style]').addEventListener('change', event => {
      const backgroundStyle = event.target.value;
      const bgColor = backgroundStyle === 'Original' ? defaults[mode].bgColor : sceneBackgrounds[backgroundStyle];
      commit({backgroundStyle,bgColor});
      lookSec.querySelector('[data-mstr="bgColor"]').value = bgColor;
      refreshBackground();
    });
    lookSec.querySelector('[data-mstr="bgColor"]').addEventListener('input', event => {
      commit({bgColor:event.target.value});
      refreshBackground();
    });

    const fxSec = document.createElement('div');
    fxSec.className = 'rg-inspector-section';
    fxSec.innerHTML = `
      <div class="rg-section-header"><span class="rg-section-title">Particles &amp; Glow</span></div>
      ${isAureate
        ? `<div class="rg-field-group"><label class="rg-field-label">Dust Intensity</label><input type="range" class="rg-range" min="0" max="2" step="0.1" value="${cfg.dustIntensity}" data-m="dustIntensity"></div>
           <div class="rg-field-group"><label class="rg-field-label">Dust &amp; Ring Accent Color</label><input type="color" class="rg-color-input" data-mstr="accentColor" value="${cfg.accentColor || '#a855f7'}"></div>`
        : `<div class="rg-field-group"><label class="rg-field-label">Primary Artifact Accent</label><input type="color" class="rg-color-input" data-mstr="goldAccent" value="${cfg.goldAccent || '#a855f7'}"></div>
           <div class="rg-field-group"><label class="rg-field-label">Secondary Artifact Accent</label><input type="color" class="rg-color-input" data-mstr="cyanAccent" value="${cfg.cyanAccent || '#38bdf8'}"></div>`}
    `;
    if (isAureate) {
      fxSec.insertAdjacentHTML('beforeend',`
        <label class="rg-field-group">Star direction <select class="rg-select" data-msel="starDirection">
          ${['Forward','Backward','Left','Right','Still'].map(name => `<option ${cfg.starDirection===name?'selected':''}>${name}</option>`).join('')}
        </select></label>
        ${[['starSpeed','Star speed',0,8],['starDensity','Star density',0,1],['starBrightness','Star brightness',0,1],['starDepth','Star depth',.25,2]]
          .map(([key,label,min,max]) => `<label class="rg-field-group">${label} <input type="range" class="rg-range" min="${min}" max="${max}" step=".05" data-m="${key}" value="${cfg[key]}"></label>`).join('')}
      `);
    }
    panes.effects.appendChild(fxSec);

    [panes.motion, panes.look, panes.effects].forEach((pane) => {
      pane.querySelectorAll('[data-m]').forEach((el) => el.addEventListener('input', () => commit({ [el.dataset.m]: Number(el.value) })));
      pane.querySelectorAll('[data-mstr]').forEach((el) => el.addEventListener('input', () => commit({ [el.dataset.mstr]: el.value })));
      pane.querySelectorAll('[data-msel]').forEach((el) => el.addEventListener('change', () => commit({ [el.dataset.msel]: el.value })));
      pane.querySelectorAll('[data-chk]').forEach((el) => el.addEventListener('change', () => commit({ [el.dataset.chk]: el.checked })));
    });
    motionSec.querySelector('[data-scrub]')?.addEventListener('input', (e) => {
      interactiveState[mode].manualProgress = Number(e.target.value) / 100;
      commit({});
    });
    motionSec.querySelector('[data-reset-cam]')?.addEventListener('click', () => {
      interactiveState[mode].orbitX = 0;
      interactiveState[mode].orbitY = 0;
      interactiveState[mode].manualProgress = null;
      commit({});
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
