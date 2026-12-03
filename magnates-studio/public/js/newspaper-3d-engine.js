/**
 * Procedural 3D Newspaper Engine (Three.js r128)
 * Renders live-editable 2K CanvasTexture onto 3D procedural newspaper geometries:
 *   - 'folded-stack': Folded/curved hero sheet atop stacked under-pages with edge thickness
 *   - 'torn-clipping': Seeded jagged torn-edge 3D clipping with curl & 0..1 normalized UVs
 *   - 'broadsheet': Angled 3D broadsheet with archival depth sheets & optional dog-ear
 */
(function () {
  'use strict';

  const PRESET_THEMES = {
    scandal: {
      paper: '#f3ebd8',
      ink: '#171513',
      muted: '#4b4337',
      rule: '#26211a',
      accent: '#facc15',
      font: 'Georgia, "Times New Roman", serif',
      edition: 'SPECIAL EDITION',
      section: 'FINANCE & BUSINESS'
    },
    victorian: {
      paper: '#e7d9bc',
      ink: '#211911',
      muted: '#594833',
      rule: '#3b2d1d',
      accent: '#f59e0b',
      font: '"Palatino Linotype", "Book Antiqua", Georgia, serif',
      edition: 'ISSUE NO. 764',
      section: 'MORNING CHRONICLE'
    },
    tech: {
      paper: '#f5f7fa',
      ink: '#0f172a',
      muted: '#475569',
      rule: '#1e293b',
      accent: '#38bdf8',
      font: 'Inter, system-ui, sans-serif',
      edition: 'BREAKING REPORT',
      section: 'TECH & MARKETS'
    },
    financial: {
      paper: '#f4e8d4',
      ink: '#18181b',
      muted: '#52525b',
      rule: '#27272a',
      accent: '#facc15',
      font: 'Georgia, "Times New Roman", serif',
      edition: 'WALL STREET EDITION',
      section: 'MARKETS & CAPITAL'
    }
  };

  function getTheme(data) {
    const base = PRESET_THEMES[data?.stylePreset] || PRESET_THEMES.scandal;
    return {
      paper: data?.paperColor || base.paper,
      ink: data?.inkColor || base.ink,
      muted: base.muted,
      rule: base.rule,
      accent: data?.highlightColor || base.accent,
      font: data?.fontFamily || base.font,
      edition: data?.editionLabel || base.edition,
      section: data?.sectionLabel || base.section
    };
  }

  function seededRand(seed) {
    let s = (seed >>> 0) || 1337;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function adjustHexBrightness(hex, factor) {
    const clean = String(hex || '#f3ebd8').replace('#', '');
    if (clean.length !== 6) return hex;
    const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
    const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
    return `rgb(${r},${g},${b})`;
  }

  function wrapLines(ctx, text, maxWidth) {
    const paragraphs = String(text || '').split(/\r?\n/);
    const lines = [];
    for (const para of paragraphs) {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (!words.length) continue;
      let cur = words[0];
      for (let i = 1; i < words.length; i++) {
        const test = cur + ' ' + words[i];
        if (ctx.measureText(test).width <= maxWidth) {
          cur = test;
        } else {
          lines.push(cur);
          cur = words[i];
        }
      }
      lines.push(cur);
    }
    return lines;
  }

  /**
   * Draws editable masthead, dateline, headline with animated highlighter sweep
   * (cleanly preserving word spacing), subhead, optional photo, and 3 body columns.
   */
  function renderNewspaperCanvas(canvas, data, highlightProgress, photoImg) {
    const W = canvas.width;
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = getTheme(data);
    const bright = (data?.paperBrightness !== undefined ? Number(data.paperBrightness) : 104) / 100;
    const margin = 96;
    const innerW = W - margin * 2;

    // 1. Paper base + subtle newsprint grain & crease
    ctx.fillStyle = adjustHexBrightness(theme.paper, bright);
    ctx.fillRect(0, 0, W, H);

    const rand = seededRand(42);
    ctx.fillStyle = 'rgba(40, 30, 15, 0.028)';
    for (let i = 0; i < 1800; i++) {
      const gx = rand() * W;
      const gy = rand() * H;
      const gw = 1 + rand() * 3;
      ctx.fillRect(gx, gy, gw, 1.2);
    }

    // Soft vertical/horizontal paper vignette
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.45, W * 0.25, W * 0.5, H * 0.5, W * 0.72);
    vig.addColorStop(0, 'rgba(255,255,255,0.06)');
    vig.addColorStop(1, 'rgba(35,25,12,0.14)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    if ((data?.meshPreset || 'folded-stack') === 'folded-stack') {
      const creaseGrad = ctx.createLinearGradient(0, H * 0.48, 0, H * 0.54);
      creaseGrad.addColorStop(0, 'rgba(0,0,0,0)');
      creaseGrad.addColorStop(0.5, 'rgba(25,18,10,0.12)');
      creaseGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = creaseGrad;
      ctx.fillRect(0, H * 0.48, W, H * 0.06);
    }

    // 2. Masthead
    const masthead = (data?.masthead || 'THE DAILY TIMES').toUpperCase();
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 108px ${theme.font}`;
    ctx.fillText(masthead, W / 2, 155, innerW);

    // Top & bottom dateline rules
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(margin, 184);
    ctx.lineTo(W - margin, 184);
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, 232);
    ctx.lineTo(W - margin, 232);
    ctx.stroke();

    ctx.font = `700 26px ${theme.font}`;
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.fillText(theme.edition, margin, 217);
    ctx.textAlign = 'center';
    ctx.fillText((data?.dateline || 'MONDAY, JANUARY 15, 2024').toUpperCase(), W / 2, 217);
    ctx.textAlign = 'right';
    ctx.fillText(theme.section, W - margin, 217);

    // 3. Headline + animated highlighter sweep (strictly preserves word spaces!)
    const rawHeadline = (data?.headline || 'MARKET CRASH STUNS\nWALL STREET').toUpperCase();
    ctx.font = `900 112px ${theme.font}`;
    const hlLines = wrapLines(ctx, rawHeadline, innerW);
    const hlTarget = String(data?.highlightWord || '').trim().toUpperCase();
    const hlProg = Math.max(0, Math.min(1, highlightProgress === undefined ? 1 : highlightProgress));

    let curY = 344;
    const lineHeight = 116;
    const maxHlLines = Math.min(3, hlLines.length);

    for (let li = 0; li < maxHlLines; li++) {
      const words = hlLines[li].split(/\s+/).filter(Boolean);
      const spaceW = ctx.measureText(' ').width;
      let cursorX = margin;

      // Determine which words on this line get highlighted
      const wordInfos = words.map((w, wi) => {
        const wWidth = ctx.measureText(w).width;
        const cleanW = w.replace(/[^A-Z0-9]/g, '');
        const matchesCustom = hlTarget && (hlTarget.includes(cleanW) || cleanW.includes(hlTarget));
        const isDefaultFirstLine = !hlTarget && li === 0 && (words.length <= 2 || wi >= Math.max(0, words.length - 2));
        const info = { word: w, x: cursorX, width: wWidth, highlight: Boolean(matchesCustom || isDefaultFirstLine) };
        cursorX += wWidth + spaceW;
        return info;
      });

      // Draw highlighter sweep behind matching words
      if (hlProg > 0.01) {
        const hlWords = wordInfos.filter(i => i.highlight);
        if (hlWords.length) {
          const startX = hlWords[0].x - 8;
          const endX = hlWords[hlWords.length - 1].x + hlWords[hlWords.length - 1].width + 8;
          const sweepW = (endX - startX) * hlProg;
          ctx.save();
          ctx.fillStyle = theme.accent;
          ctx.globalAlpha = 0.78;
          ctx.fillRect(startX, curY - 92, sweepW, 104);
          ctx.restore();
        }
      }

      // Draw crisp headline words with exact space advance
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'left';
      for (const info of wordInfos) {
        ctx.fillText(info.word, info.x, curY);
      }
      curY += lineHeight;
    }

    // 4. Subhead
    const subhead = data?.subhead || 'Emergency Fed Meeting Called Tonight';
    ctx.font = `italic 600 40px ${theme.font}`;
    ctx.fillStyle = theme.muted;
    ctx.textAlign = 'left';
    ctx.fillText(subhead, margin, curY + 12, innerW);

    const colTop = curY + 46;
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(margin, colTop);
    ctx.lineTo(W - margin, colTop);
    ctx.stroke();

    // 5. Three-column editorial body + featured photo/graphic
    const cols = 3;
    const colGap = 44;
    const colW = (innerW - colGap * (cols - 1)) / cols;
    const colStartY = colTop + 44;
    const colBottom = H - 72;

    const bodyParagraphs = (data?.bodyText && String(data.bodyText).trim())
      ? String(data.bodyText).split(/\n+/)
      : [
          'Trading desks across New York and London scrambled late Thursday as sudden liquidity shifts triggered circuit breakers across major indices.',
          'Analysts warn that institutional leverage ratios have reached multi-year highs while Treasury yields swung violently inside a forty-minute window.',
          'Senior officials convened an emergency briefing to assess systemic exposure across regional clearinghouses and overnight repo facilities.'
        ];

    const colHeaders = ['MARKETS IN TURMOIL', 'THE FINANCIAL OUTLOOK', 'THE ROAD AHEAD'];

    for (let c = 0; c < cols; c++) {
      const cx = margin + c * (colW + colGap);
      let y = colStartY;

      // Vertical rule between columns
      if (c > 0) {
        ctx.strokeStyle = 'rgba(40,32,22,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx - colGap / 2, colStartY - 12);
        ctx.lineTo(cx - colGap / 2, colBottom);
        ctx.stroke();
      }

      // Middle column featured photo or editorial chart
      if (c === 1) {
        const boxH = 260;
        ctx.fillStyle = 'rgba(25,20,14,0.08)';
        ctx.fillRect(cx, y, colW, boxH);
        ctx.strokeStyle = theme.rule;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(cx, y, colW, boxH);

        if (photoImg && photoImg.complete && photoImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(cx + 3, y + 3, colW - 6, boxH - 6);
          ctx.clip();
          const scale = Math.max((colW - 6) / photoImg.naturalWidth, (boxH - 6) / photoImg.naturalHeight);
          const dw = photoImg.naturalWidth * scale;
          const dh = photoImg.naturalHeight * scale;
          ctx.filter = 'grayscale(85%) contrast(1.12)';
          ctx.drawImage(photoImg, cx + (colW - dw) / 2, y + (boxH - dh) / 2, dw, dh);
          ctx.restore();
          ctx.filter = 'none';
        } else {
          // Procedural market-crash chart illustration
          ctx.strokeStyle = theme.ink;
          ctx.lineWidth = 4;
          ctx.beginPath();
          const pts = [0.22, 0.28, 0.24, 0.36, 0.31, 0.54, 0.48, 0.72, 0.84];
          pts.forEach((p, idx) => {
            const px = cx + 22 + (idx / (pts.length - 1)) * (colW - 44);
            const py = y + 26 + p * (boxH - 64);
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }
        ctx.font = `700 18px ${theme.font}`;
        ctx.fillStyle = theme.muted;
        ctx.textAlign = 'left';
        ctx.fillText(data?.photoCaption || 'FIG 1. MARKET VOLATILITY INDEX', cx, y + boxH + 26, colW);
        y += boxH + 56;
      }

      ctx.font = `800 28px ${theme.font}`;
      ctx.fillStyle = theme.ink;
      ctx.textAlign = 'left';
      ctx.fillText(colHeaders[c] || 'REPORT', cx, y, colW);
      y += 38;

      ctx.font = `400 24px ${theme.font}`;
      ctx.fillStyle = theme.muted;
      const para = bodyParagraphs[c % bodyParagraphs.length] + ' ' + bodyParagraphs[(c + 1) % bodyParagraphs.length];
      const lines = wrapLines(ctx, para, colW);
      for (const ln of lines) {
        if (y > colBottom) break;
        ctx.fillText(ln, cx, y, colW);
        y += 33;
      }
    }
  }

  /**
   * Builds a 3D curved/folded paper geometry or jagged torn-edge clipping.
   */
  function buildHeroPaperGeometry(meshPreset) {
    const W = 3.6;
    const H = 2.48;

    if (meshPreset === 'torn-clipping') {
      const rand = seededRand(907);
      const shape = new THREE.Shape();
      const hw = W / 2;
      const hh = H / 2;
      shape.moveTo(-hw, hh);
      shape.lineTo(hw * 0.92, hh);

      // Jagged right edge
      const rSteps = 28;
      for (let i = 1; i <= rSteps; i++) {
        const t = i / rSteps;
        const y = hh - t * H * 0.88;
        const x = hw * (0.86 + (rand() - 0.5) * 0.14);
        shape.lineTo(x, y);
      }

      // Jagged diagonal bottom-right to bottom-left tear
      const bSteps = 36;
      for (let i = 1; i <= bSteps; i++) {
        const t = i / bSteps;
        const x = hw * 0.86 - t * (hw * 1.86);
        const y = -hh * (0.76 + t * 0.16) + (rand() - 0.5) * 0.08;
        shape.lineTo(x, y);
      }
      shape.lineTo(-hw, hh);

      const geom = new THREE.ShapeGeometry(shape, 1);
      // Normalize UVs to 0..1 across bounding box so CanvasTexture maps cleanly
      const pos = geom.attributes.position;
      const uvs = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vy = pos.getY(i);
        // Subtle 3D paper curl in Z
        const curlZ = Math.sin((vx / W + 0.5) * Math.PI) * 0.06 + Math.cos((vy / H) * Math.PI) * 0.03;
        pos.setZ(i, curlZ);
        uvs[i * 2] = (vx + hw) / W;
        uvs[i * 2 + 1] = (vy + hh) / H;
      }
      geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geom.computeVertexNormals();
      return geom;
    }

    // 'folded-stack' or 'broadsheet'
    const geom = new THREE.PlaneGeometry(W, H, 48, 36);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      if (meshPreset === 'folded-stack') {
        // Gentle folded arch + subtle spine crease at vy ~ 0
        const arch = Math.cos((vx / W) * Math.PI) * 0.08;
        const crease = Math.exp(-Math.pow(vy * 5.5, 2)) * -0.045;
        pos.setZ(i, arch + crease);
      } else {
        // Broadsheet S-drape
        const drape = Math.sin((vx / W) * Math.PI * 1.1) * 0.09 + Math.cos((vy / H) * Math.PI) * 0.04;
        pos.setZ(i, drape);
      }
    }
    geom.computeVertexNormals();
    return geom;
  }

  function buildStackUnderPages(paperHex) {
    const group = new THREE.Group();
    const edgeMat = new THREE.MeshStandardMaterial({
      color: adjustHexBrightness(paperHex, 0.84),
      roughness: 0.92,
      metalness: 0.02
    });
    const count = 5;
    for (let i = 0; i < count; i++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(3.58, 2.46, 0.018), edgeMat);
      slab.position.set(
        (i - 2) * 0.014,
        (i - 2) * -0.012,
        -0.028 * (i + 1)
      );
      slab.rotation.z = (i - 2) * 0.012;
      group.add(slab);
    }
    return group;
  }

  function disposeStage(stage) {
    const state = stage && stage.__np3dState;
    if (!state) return;
    if (state.controls && typeof state.controls.dispose === 'function') state.controls.dispose();
    if (state.texture) state.texture.dispose();
    if (state.heroGeom) state.heroGeom.dispose();
    if (state.heroMat) state.heroMat.dispose();
    if (state.renderer) state.renderer.dispose();
    stage.__np3dState = null;
  }

  function applyBackgroundStyle(host, data) {
    const bgPreset = data?.bgPreset || 'default';
    if (bgPreset === 'transparent') {
      host.style.background = 'transparent';
    } else if (bgPreset === 'cream-doc') {
      host.style.background = 'radial-gradient(circle at 50% 45%, #efe6d5 0%, #c8b89a 100%)';
    } else if (bgPreset === 'cyber-set') {
      host.style.background = 'radial-gradient(circle at 50% 40%, #1e1b4b 0%, #090d16 70%, #020308 100%)';
    } else {
      host.style.background = 'radial-gradient(circle at 50% 40%, #1a1f2e 0%, #0b0d14 68%, #040508 100%)';
    }
  }

  function mount(stage, data) {
    if (!stage) return;
    disposeStage(stage);

    const meshPreset = data?.meshPreset || 'folded-stack';
    const host = document.createElement('div');
    host.className = 'np3d-webgl-host';
    host.style.cssText = 'position:absolute;inset:0;overflow:hidden;';
    applyBackgroundStyle(host, data);

    stage.innerHTML = '';
    stage.appendChild(host);

    if (typeof window.THREE === 'undefined') {
      host.innerHTML = '<div style="color:#94a3b8;display:flex;align-items:center;justify-content:center;height:100%;font-size:13px;">Three.js loading...</div>';
      return;
    }

    const w = Math.max(320, host.clientWidth || stage.clientWidth || 960);
    const h = Math.max(240, host.clientHeight || stage.clientHeight || 540);

    const scene = new THREE.Scene();
    const fov = Math.max(22, Math.min(75, Number(data?.perspective ? (52000 / Math.max(500, data.perspective)) : 42)));
    const camera = new THREE.PerspectiveCamera(fov, w / h, 0.1, 100);
    camera.position.set(0, -0.35, 4.35);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    } catch (err) {
      host.innerHTML = `<div style="color:#f87171;display:flex;align-items:center;justify-content:center;height:100%;font-size:12px;">WebGL unavailable: ${err.message}</div>`;
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
    host.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.72);
    scene.add(ambient);

    const warmSpot = new THREE.SpotLight(0xfff1d6, data?.warmSpotlight !== false ? (Number(data?.spotIntensity ?? 0.5) * 2.4 + 0.6) : 0.4);
    warmSpot.position.set(1.6, 2.8, 4.5);
    warmSpot.angle = Math.PI / 4;
    warmSpot.penumbra = 0.65;
    scene.add(warmSpot);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, data?.rimLight !== false ? 0.85 : 0);
    rimLight.position.set(-2.5, 1.4, -2.0);
    scene.add(rimLight);

    // Canvas Texture (2K editable editorial texture)
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1408;

    let photoImg = null;
    if (data?.photoUrl) {
      photoImg = new Image();
      photoImg.crossOrigin = 'anonymous';
      photoImg.onload = () => {
        if (stage.__np3dState) update(stage, stage.__np3dState.lastData);
      };
      photoImg.src = data.photoUrl;
    }

    renderNewspaperCanvas(canvas, data, 1, photoImg);
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    texture.encoding = THREE.sRGBEncoding;

    // Root Pivot for Pitch / Yaw / Roll + Organic Drift
    const pivot = new THREE.Group();
    scene.add(pivot);

    const heroGeom = buildHeroPaperGeometry(meshPreset);
    const heroMat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.86,
      metalness: 0.03,
      side: THREE.DoubleSide
    });
    const heroMesh = new THREE.Mesh(heroGeom, heroMat);
    pivot.add(heroMesh);

    let stackGroup = null;
    if (meshPreset === 'folded-stack') {
      stackGroup = buildStackUnderPages(getTheme(data).paper);
      pivot.add(stackGroup);
    }

    // Optional OrbitControls for direct 3D inspection
    let controls = null;
    if (typeof THREE.OrbitControls === 'function') {
      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.enablePan = false;
      controls.minDistance = 2.4;
      controls.maxDistance = 7.5;
    }

    stage.__np3dState = {
      host,
      scene,
      camera,
      renderer,
      controls,
      pivot,
      heroMesh,
      heroGeom,
      heroMat,
      stackGroup,
      canvas,
      texture,
      photoImg,
      meshPreset,
      warmSpot,
      rimLight,
      lastW: w,
      lastH: h,
      lastData: Object.assign({}, data),
      lastHlProg: -1
    };

    step(stage, 0, data, 5.0);
  }

  function update(stage, data) {
    const state = stage && stage.__np3dState;
    if (!state) {
      mount(stage, data);
      return;
    }
    const nextPreset = data?.meshPreset || 'folded-stack';
    if (nextPreset !== state.meshPreset) {
      mount(stage, data);
      return;
    }

    applyBackgroundStyle(state.host, data);
    if (data?.photoUrl && (!state.photoImg || state.photoImg.src !== data.photoUrl)) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (stage.__np3dState) {
          renderNewspaperCanvas(state.canvas, data, state.lastHlProg < 0 ? 1 : state.lastHlProg, img);
          state.texture.needsUpdate = true;
          state.renderer.render(state.scene, state.camera);
        }
      };
      img.src = data.photoUrl;
      state.photoImg = img;
    }

    state.lastData = Object.assign({}, data);
    state.warmSpot.intensity = data?.warmSpotlight !== false ? (Number(data?.spotIntensity ?? 0.5) * 2.4 + 0.6) : 0.4;
    state.rimLight.intensity = data?.rimLight !== false ? 0.85 : 0;

    renderNewspaperCanvas(state.canvas, data, state.lastHlProg < 0 ? 1 : state.lastHlProg, state.photoImg);
    state.texture.needsUpdate = true;
    step(stage, 0, data, 5.0);
  }

  function step(stage, t, data, duration) {
    const state = stage && stage.__np3dState;
    if (!state) return;

    const d = data || state.lastData || {};
    const dur = Math.max(1, Number(duration || 5.0));
    const time = Math.max(0, Number(t || 0));

    // Resize only if CSS container dimensions actually changed (avoid HiDPI thrashing)
    const cw = state.host.clientWidth;
    const ch = state.host.clientHeight;
    if (cw > 0 && ch > 0 && (cw !== state.lastW || ch !== state.lastH)) {
      state.lastW = cw;
      state.lastH = ch;
      state.camera.aspect = cw / ch;
      state.camera.updateProjectionMatrix();
      state.renderer.setSize(cw, ch, false);
    }

    // Animated highlighter wipe progress
    const delay = Number(d.highlightDelay !== undefined ? d.highlightDelay : 0.8);
    const hlDur = Math.max(0.2, Number(d.highlightDuration !== undefined ? d.highlightDuration : 2.2));
    const hlProg = time <= 0.001 ? 1 : Math.max(0, Math.min(1, (time - delay) / hlDur));

    if (Math.abs(hlProg - state.lastHlProg) > 0.015) {
      state.lastHlProg = hlProg;
      renderNewspaperCanvas(state.canvas, d, hlProg, state.photoImg);
      state.texture.needsUpdate = true;
    }

    // Camera & 3D Pivot orientation
    const pitchDeg = Number(d.cameraPitch !== undefined ? d.cameraPitch : 12);
    const yawDeg = Number(d.cameraYaw !== undefined ? d.cameraYaw : -8);
    const rollDeg = Number(d.cameraRoll !== undefined ? d.cameraRoll : 2);
    const drift = d.organicDrift !== false ? Math.sin(time * 1.15) * 0.025 : 0;
    const pushZ = (time / dur) * 0.35;

    state.pivot.rotation.x = THREE.MathUtils.degToRad(-pitchDeg) + drift * 0.6;
    state.pivot.rotation.y = THREE.MathUtils.degToRad(yawDeg) + drift;
    state.pivot.rotation.z = THREE.MathUtils.degToRad(rollDeg);
    state.pivot.position.z = pushZ;

    if (state.controls) state.controls.update();
    state.renderer.render(state.scene, state.camera);
  }

  window.Newspaper3DEngine = {
    mount,
    update,
    step,
    renderNewspaperCanvas,
    buildHeroPaperGeometry,
    dispose: disposeStage
  };
})();
