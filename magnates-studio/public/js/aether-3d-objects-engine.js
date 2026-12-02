/**
 * AETHER 3D OBJECTS ENGINE — Regaarder Studio Integration
 * Standardized 3D Object Studio template ('3d-object-templates'):
 *   - Procedural PBR Textures (10 materials + custom albedo upload)
 *   - 6 Realistic Procedural 3D Presets (Humanoid, Table, Building, Gun, Airplane, Clay Bust)
 *   - Real-time Vertex Sculpting (Build, Carve, Smooth, X-Symmetry, 4x Subdivision)
 *   - Transform Gizmo (Select, Move, Rotate, Scale) + Numeric XYZ + Scene Outliner
 *   - .OBJ / .GLTF / .GLB Import & .OBJ Export
 */
(function (global) {
  'use strict';

  const DEFAULT_CONFIG = {
    type: '3d-object-templates',
    activePreset: 'humanoid',
    environment: 'studio',
    toolMode: 'select',
    sculptRadius: 0.35,
    sculptStrength: 0.08,
    sculptSymmetry: true,
    matColor: '#ffffff',
    matRoughness: 0.48,
    matMetalness: 0.05,
    matBump: 0.015,
    wireframe: false,
    poseArms: 15,
    poseHead: 0,
    flightEnabled: true,
    flightThrottle: 85,
    flightPitch: 6,
    flightRoll: -14,
    duration: 6.0
  };

  function getAether3DObjectsDefaultConfig() {
    return Object.assign({}, DEFAULT_CONFIG);
  }
  global.getAether3DObjectsDefaultConfig = getAether3DObjectsDefaultConfig;

  const TEXTURE_CACHE = {};
  let activeState = null;

  function ensureConfig(cfg) {
    return Object.assign({}, DEFAULT_CONFIG, cfg || {});
  }

  function showToast(msg) {
    if (!activeState || !activeState.toastEl) return;
    activeState.toastEl.textContent = msg;
    activeState.toastEl.style.opacity = '1';
    clearTimeout(activeState.toastTimer);
    activeState.toastTimer = setTimeout(() => {
      if (activeState && activeState.toastEl) activeState.toastEl.style.opacity = '0';
    }, 2400);
  }

  function getProceduralTextures(type) {
    if (TEXTURE_CACHE[type]) return TEXTURE_CACHE[type];
    const THREE = global.THREE;
    const size = 512;
    const albedoCanvas = document.createElement('canvas');
    albedoCanvas.width = size;
    albedoCanvas.height = size;
    const aCtx = albedoCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d');

    if (type === 'skin') {
      aCtx.fillStyle = '#dca688';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < 18000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = Math.random() * 1.6;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(225, 135, 115, 0.08)' : 'rgba(255, 225, 200, 0.08)';
        aCtx.beginPath();
        aCtx.arc(x, y, r, 0, Math.PI * 2);
        aCtx.fill();
        bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(40,40,40,0.18)' : 'rgba(210,210,210,0.12)';
        bCtx.fillRect(x, y, 1.5, 1.5);
      }
    } else if (type === 'walnut') {
      aCtx.fillStyle = '#5c3822';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y++) {
        const wave = Math.sin(y * 0.05) * 12;
        for (let x = 0; x < size; x += 4) {
          const grain = Math.sin((x + wave) * 0.12 + Math.sin(y * 0.02) * 3);
          const shade = Math.floor(grain * 22);
          aCtx.fillStyle = `rgb(${92 + shade}, ${56 + Math.floor(shade * 0.6)}, ${34 + Math.floor(shade * 0.4)})`;
          aCtx.fillRect(x, y, 4, 1);
          const bVal = 128 + shade * 2;
          bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
          bCtx.fillRect(x, y, 4, 1);
        }
      }
    } else if (type === 'concrete') {
      aCtx.fillStyle = '#8b9098';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < 25000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const v = 115 + Math.floor(Math.random() * 45);
        aCtx.fillStyle = `rgba(${v},${v},${v + 3}, 0.25)`;
        aCtx.fillRect(x, y, 2, 2);
        const bv = Math.random() > 0.85 ? 40 : 128 + (Math.random() - 0.5) * 50;
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x, y, 2, 2);
      }
    } else if (type === 'marble') {
      aCtx.fillStyle = '#f1f5f9';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#858585';
      bCtx.fillRect(0, 0, size, size);
      for (let v = 0; v < 14; v++) {
        aCtx.beginPath();
        let x = Math.random() * size;
        let y = 0;
        aCtx.moveTo(x, y);
        while (y < size) {
          y += 10;
          x += (Math.random() - 0.48) * 18;
          aCtx.lineTo(x, y);
        }
        aCtx.strokeStyle = `rgba(100, 116, 139, ${0.1 + Math.random() * 0.22})`;
        aCtx.lineWidth = 1 + Math.random() * 4;
        aCtx.stroke();
      }
    } else if (type === 'brushed_steel') {
      aCtx.fillStyle = '#94a3b8';
      aCtx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y++) {
        const v = 140 + Math.floor((Math.random() - 0.5) * 40);
        aCtx.fillStyle = `rgb(${v},${v + 4},${v + 8})`;
        aCtx.fillRect(0, y, size, 1);
        bCtx.fillStyle = `rgb(${v},${v},${v})`;
        bCtx.fillRect(0, y, size, 1);
      }
    } else if (type === 'brick') {
      aCtx.fillStyle = '#cbd5e1';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#303030';
      bCtx.fillRect(0, 0, size, size);
      const rows = 8;
      const cols = 4;
      const bh = size / rows;
      const bw = size / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (bw / 2);
        for (let c = -1; c <= cols; c++) {
          const tone = Math.floor((Math.random() - 0.5) * 30);
          aCtx.fillStyle = `rgb(${145 + tone}, ${58 + Math.floor(tone * 0.4)}, ${42 + Math.floor(tone * 0.3)})`;
          aCtx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
          bCtx.fillStyle = '#d0d0d0';
          bCtx.fillRect(c * bw + offset + 3, r * bh + 3, bw - 6, bh - 6);
        }
      }
    } else if (type === 'bark') {
      aCtx.fillStyle = '#4a3222';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#606060';
      bCtx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 3) {
        const ridge = Math.sin(x * 0.18) * 28;
        for (let y = 0; y < size; y += 6) {
          const noise = (Math.random() - 0.5) * 35 + Math.sin((y + ridge) * 0.08) * 20;
          aCtx.fillStyle = `rgb(${72 + Math.floor(noise)}, ${48 + Math.floor(noise * 0.7)}, ${32 + Math.floor(noise * 0.5)})`;
          aCtx.fillRect(x, y, 3, 6);
          const bVal = Math.max(0, Math.min(255, 128 + Math.floor(noise * 2.5)));
          bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
          bCtx.fillRect(x, y, 3, 6);
        }
      }
    } else if (type === 'car_paint') {
      aCtx.fillStyle = '#b91c1c';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < 15000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 180, 180, 0.08)' : 'rgba(80, 10, 10, 0.08)';
        aCtx.fillRect(x, y, 1.5, 1.5);
      }
    } else if (type === 'gunmetal') {
      aCtx.fillStyle = '#262b34';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < 22000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const v = 35 + Math.floor(Math.random() * 25);
        aCtx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
        aCtx.fillRect(x, y, 2, 2);
        const bv = 115 + Math.floor(Math.random() * 26);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x, y, 1.5, 1.5);
      }
    } else if (type === 'aerospace') {
      aCtx.fillStyle = '#e2e8f0';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 2) {
        const shade = 222 + Math.floor((Math.random() - 0.5) * 14);
        aCtx.fillStyle = `rgb(${shade},${shade + 3},${shade + 7})`;
        aCtx.fillRect(0, y, size, 2);
      }
      aCtx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
      aCtx.lineWidth = 2;
      bCtx.strokeStyle = '#383838';
      bCtx.lineWidth = 2;
      const step = 128;
      for (let p = 0; p <= size; p += step) {
        aCtx.beginPath(); aCtx.moveTo(p, 0); aCtx.lineTo(p, size); aCtx.stroke();
        aCtx.beginPath(); aCtx.moveTo(0, p); aCtx.lineTo(size, p); aCtx.stroke();
        bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, size); bCtx.stroke();
        bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(size, p); bCtx.stroke();
        for (let r = 8; r < size; r += 16) {
          aCtx.fillStyle = 'rgba(100, 116, 139, 0.45)';
          aCtx.fillRect(p + 5, r, 2, 2);
          aCtx.fillRect(r, p + 5, 2, 2);
          bCtx.fillStyle = '#b8b8b8';
          bCtx.fillRect(p + 5, r, 2, 2);
          bCtx.fillRect(r, p + 5, 2, 2);
        }
      }
    }

    const map = new THREE.CanvasTexture(albedoCanvas);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.encoding = THREE.sRGBEncoding;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

    TEXTURE_CACHE[type] = { map, bumpMap };
    return TEXTURE_CACHE[type];
  }

  function createAnatomicalLimb(profilePoints, radialSegs) {
    const THREE = global.THREE;
    const pts = profilePoints.map(p => new THREE.Vector2(p[0], p[1]));
    const geo = new THREE.LatheGeometry(pts, radialSegs || 28);
    geo.computeVertexNormals();
    return geo;
  }

  function buildRealisticHumanoid() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'Realistic Humanoid';
    root.userData.assetType = 'humanoid';

    const skinTex = getProceduralTextures('skin');
    const skinMat = new THREE.MeshStandardMaterial({
      map: skinTex.map,
      bumpMap: skinTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.48,
      metalness: 0.02
    });
    const fabricMat = new THREE.MeshStandardMaterial({
      color: 0x263040,
      roughness: 0.85,
      metalness: 0.05
    });

    const torsoGeo = createAnatomicalLimb([
      [0.00, 0.00], [0.13, 0.02], [0.16, 0.10], [0.14, 0.24],
      [0.165, 0.42], [0.185, 0.54], [0.14, 0.62], [0.065, 0.67], [0.058, 0.74]
    ], 36);
    torsoGeo.scale(1.15, 1.0, 0.72);
    const torso = new THREE.Mesh(torsoGeo, skinMat);
    torso.position.y = 0.92;
    torso.castShadow = true;
    torso.receiveShadow = true;
    torso.name = 'Torso';
    root.add(torso);

    const pelvisGeo = createAnatomicalLimb([
      [0.0, -0.05], [0.15, 0.0], [0.17, 0.14], [0.145, 0.22], [0.0, 0.22]
    ], 32);
    pelvisGeo.scale(1.15, 1.0, 0.76);
    const pelvis = new THREE.Mesh(pelvisGeo, fabricMat);
    pelvis.position.y = 0.86;
    pelvis.castShadow = true;
    root.add(pelvis);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.64, 0.01);
    headPivot.name = 'HeadPivot';

    const craniumGeo = new THREE.SphereGeometry(0.118, 36, 36);
    const pos = craniumGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (y < 0) {
        x *= (1 + y * 2.2);
        if (z > 0) z += y * -0.15;
      }
      z *= 1.12;
      pos.setXYZ(i, x, y, z);
    }
    craniumGeo.computeVertexNormals();
    const headMesh = new THREE.Mesh(craniumGeo, skinMat);
    headMesh.position.y = 0.11;
    headMesh.castShadow = true;
    headPivot.add(headMesh);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.055, 16), skinMat);
    nose.position.set(0, 0.105, 0.128);
    nose.rotation.x = 0.25;
    headPivot.add(nose);
    root.add(headPivot);
    root.userData.headPivot = headPivot;

    const armGeo = createAnatomicalLimb([
      [0.0, 0.0], [0.058, -0.02], [0.052, -0.16], [0.044, -0.28],
      [0.046, -0.34], [0.036, -0.52], [0.028, -0.58], [0.038, -0.68], [0.0, -0.72]
    ], 24);

    const leftArmPivot = new THREE.Group();
    leftArmPivot.position.set(0.22, 1.52, 0);
    const leftArm = new THREE.Mesh(armGeo, skinMat);
    leftArm.castShadow = true;
    leftArmPivot.add(leftArm);
    leftArmPivot.rotation.z = THREE.MathUtils.degToRad(15);
    root.add(leftArmPivot);

    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(-0.22, 1.52, 0);
    const rightArm = new THREE.Mesh(armGeo, skinMat);
    rightArm.castShadow = true;
    rightArmPivot.add(rightArm);
    rightArmPivot.rotation.z = THREE.MathUtils.degToRad(-15);
    root.add(rightArmPivot);

    root.userData.leftArm = leftArmPivot;
    root.userData.rightArm = rightArmPivot;

    const legGeo = createAnatomicalLimb([
      [0.0, 0.0], [0.088, -0.02], [0.078, -0.24], [0.062, -0.44],
      [0.066, -0.52], [0.048, -0.78], [0.042, -0.86], [0.0, -0.88]
    ], 24);

    [-0.095, 0.095].forEach(xOffset => {
      const leg = new THREE.Mesh(legGeo, fabricMat);
      leg.position.set(xOffset, 0.88, 0);
      leg.castShadow = true;
      leg.receiveShadow = true;
      root.add(leg);

      const shoe = new THREE.Mesh(
        new THREE.BoxGeometry(0.095, 0.055, 0.22, 4, 2, 6),
        new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.1 })
      );
      shoe.position.set(xOffset, 0.028, 0.04);
      shoe.castShadow = true;
      root.add(shoe);
    });

    return root;
  }

  function buildRealisticTable() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'Designer Dining Table';
    root.userData.assetType = 'table';

    const woodTex = getProceduralTextures('walnut');
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex.map,
      bumpMap: woodTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.32,
      metalness: 0.05
    });

    const steelTex = getProceduralTextures('brushed_steel');
    const steelMat = new THREE.MeshStandardMaterial({
      map: steelTex.map,
      bumpMap: steelTex.bumpMap,
      bumpScale: 0.006,
      color: 0x334155,
      roughness: 0.28,
      metalness: 0.88
    });

    const topGeo = new THREE.BoxGeometry(2.2, 0.065, 1.1, 32, 4, 20);
    const pos = topGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (Math.abs(x) > 1.07 && Math.abs(y) > 0.025) x *= 0.992;
      if (Math.abs(z) > 0.52 && Math.abs(y) > 0.025) z *= 0.99;
      pos.setXYZ(i, x, y, z);
    }
    topGeo.computeVertexNormals();

    const tableTop = new THREE.Mesh(topGeo, woodMat);
    tableTop.position.y = 0.76;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableTop.name = 'Walnut Tabletop';
    root.add(tableTop);

    const legGeo = new THREE.CylinderGeometry(0.024, 0.016, 0.76, 16);
    [
      [-0.88, -0.40, 0.08, 0.06],
      [0.88, -0.40, -0.08, 0.06],
      [-0.88, 0.40, 0.08, -0.06],
      [0.88, 0.40, -0.08, -0.06]
    ].forEach(([lx, lz, rz, rx]) => {
      const leg = new THREE.Mesh(legGeo, steelMat);
      leg.position.set(lx, 0.37, lz);
      leg.rotation.set(rx, 0, rz);
      leg.castShadow = true;
      root.add(leg);
    });

    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.04, 0.78), steelMat);
    apron.position.y = 0.71;
    apron.castShadow = true;
    root.add(apron);

    const vasePts = [
      [0.0, 0.0], [0.06, 0.0], [0.09, 0.08], [0.07, 0.18], [0.035, 0.24], [0.042, 0.27]
    ].map(p => new THREE.Vector2(p[0], p[1]));
    const vaseGeo = new THREE.LatheGeometry(vasePts, 28);
    const marbleTex = getProceduralTextures('marble');
    const vaseMat = new THREE.MeshStandardMaterial({
      map: marbleTex.map,
      roughness: 0.18,
      metalness: 0.05
    });
    const vase = new THREE.Mesh(vaseGeo, vaseMat);
    vase.position.set(0.35, 0.792, -0.1);
    vase.castShadow = true;
    root.add(vase);

    return root;
  }

  function buildRealisticBuilding() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'Modern Architectural Villa';
    root.userData.assetType = 'building';

    const concreteTex = getProceduralTextures('concrete');
    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex.map,
      bumpMap: concreteTex.bumpMap,
      bumpScale: 0.025,
      roughness: 0.78,
      metalness: 0.05
    });

    const brickTex = getProceduralTextures('brick');
    const brickMat = new THREE.MeshStandardMaterial({
      map: brickTex.map,
      bumpMap: brickTex.bumpMap,
      bumpScale: 0.04,
      roughness: 0.85,
      metalness: 0.02
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.65,
      transparent: true,
      opacity: 0.78
    });

    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.35,
      metalness: 0.75
    });

    // Architectural Foundation Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 4.4, 8, 2, 8), concreteMat);
    plinth.position.y = 0.11;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    plinth.name = 'Concrete Plinth';
    root.add(plinth);

    // Ground Floor Brick Core Wing
    const brickWing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.85, 3.3, 8, 8, 8), brickMat);
    brickWing.position.set(-1.35, 1.14, -0.15);
    brickWing.castShadow = true;
    brickWing.receiveShadow = true;
    brickWing.name = 'Masonry Wing';
    root.add(brickWing);

    // Ground Floor Glass Atrium Volume
    const atriumGlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.72, 2.9), glassMat);
    atriumGlass.position.set(1.15, 1.08, -0.1);
    root.add(atriumGlass);

    // Ground Floor Steel Mullions & Columns
    [-0.1, 0.75, 1.6, 2.42].forEach(mx => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.82, 0.08), darkTrimMat);
      mullion.position.set(mx, 1.13, 1.36);
      mullion.castShadow = true;
      root.add(mullion);
    });

    // Cantilevered Mid-Floor Concrete Slab
    const midSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 4.1, 12, 2, 10), concreteMat);
    midSlab.position.set(0.1, 2.15, 0.1);
    midSlab.castShadow = true;
    midSlab.receiveShadow = true;
    midSlab.name = 'Cantilevered Floor Slab';
    root.add(midSlab);

    // Second Story Concrete Tower Block
    const upperCore = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.75, 3.0, 10, 8, 10), concreteMat);
    upperCore.position.set(-0.65, 3.14, -0.25);
    upperCore.castShadow = true;
    upperCore.receiveShadow = true;
    upperCore.name = 'Upper Concrete Volume';
    root.add(upperCore);

    // Second Story Panoramic Ribbon Window + Trim
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.32, 2.4), glassMat);
    upperGlass.position.set(1.55, 2.96, -0.15);
    root.add(upperGlass);

    const upperFrameTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 3.5, 8, 2, 8), concreteMat);
    upperFrameTop.position.set(0.15, 4.12, -0.1);
    upperFrameTop.castShadow = true;
    root.add(upperFrameTop);

    // Roof Dark Steel Parapet Cap & Skylight Louvers
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.08, 3.56), darkTrimMat);
    parapet.position.set(0.15, 4.25, -0.1);
    root.add(parapet);

    for (let i = 0; i < 6; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.2), darkTrimMat);
      louver.position.set(0.9 + i * 0.28, 4.28, -0.1);
      root.add(louver);
    }

    // Balcony Glass Railing
    const balconyGlass = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.55, 0.04), glassMat);
    balconyGlass.position.set(1.5, 2.54, 1.88);
    root.add(balconyGlass);

    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.04, 0.07), darkTrimMat);
    balconyRail.position.set(1.5, 2.83, 1.88);
    root.add(balconyRail);

    return root;
  }

  function buildRealisticGun() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'Precision Tactical Rifle';
    root.userData.assetType = 'gun';

    const gunTex = getProceduralTextures('gunmetal');
    const receiverMat = new THREE.MeshStandardMaterial({
      map: gunTex.map,
      bumpMap: gunTex.bumpMap,
      bumpScale: 0.012,
      color: 0x334155,
      roughness: 0.30,
      metalness: 0.88
    });
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.20, metalness: 0.95 });
    const boltSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.16, metalness: 0.96 });
    const polymerMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65, metalness: 0.12 });
    const fdeAccentMat = new THREE.MeshStandardMaterial({ color: 0x78654e, roughness: 0.55, metalness: 0.22 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.35,
      roughness: 0.04,
      metalness: 0.15,
      transmission: 0.72,
      transparent: true,
      opacity: 0.88
    });

    const assembly = new THREE.Group();
    assembly.position.y = 0.86;

    const upperReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.072, 0.38, 8, 8, 16), receiverMat);
    upperReceiver.position.set(0, 0.04, 0);
    upperReceiver.castShadow = true;
    assembly.add(upperReceiver);

    const ejectionPort = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.032, 0.11), boltSteelMat);
    ejectionPort.position.set(0.026, 0.044, 0.04);
    assembly.add(ejectionPort);

    const brassDeflector = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.026, 0.028), receiverMat);
    brassDeflector.position.set(0.032, 0.038, -0.035);
    brassDeflector.rotation.y = 0.35;
    assembly.add(brassDeflector);

    const chargingHandle = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.014, 0.026), barrelMat);
    chargingHandle.position.set(0, 0.068, -0.195);
    assembly.add(chargingHandle);

    const lowerReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.068, 0.29, 8, 8, 12), receiverMat);
    lowerReceiver.position.set(0, -0.024, -0.015);
    lowerReceiver.castShadow = true;
    assembly.add(lowerReceiver);

    const magwellFlare = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.036, 0.11), receiverMat);
    magwellFlare.position.set(0, -0.052, 0.072);
    magwellFlare.rotation.x = 0.16;
    assembly.add(magwellFlare);

    for (let r = -10; r <= 33; r++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.011, 0.011), barrelMat);
      tooth.position.set(0, 0.081, r * 0.018);
      assembly.add(tooth);
    }

    const handguard = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.040, 0.44, 8), receiverMat);
    handguard.rotation.x = Math.PI / 2;
    handguard.rotation.y = Math.PI / 8;
    handguard.position.set(0, 0.038, 0.41);
    handguard.castShadow = true;
    assembly.add(handguard);

    for (let v = 0; v < 6; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.014, 0.038), barrelMat);
      vent.position.set(0, 0.038, 0.24 + v * 0.065);
      assembly.add(vent);
    }

    const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.105, 0.048, 4, 8, 4), fdeAccentMat);
    foregrip.position.set(0, -0.042, 0.44);
    foregrip.rotation.x = 0.28;
    foregrip.castShadow = true;
    assembly.add(foregrip);

    const barrelGeo = new THREE.CylinderGeometry(0.013, 0.016, 0.72, 24);
    barrelGeo.rotateX(Math.PI / 2);
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.position.set(0, 0.040, 0.56);
    barrel.castShadow = true;
    assembly.add(barrel);

    const gasBlock = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.034, 0.042), barrelMat);
    gasBlock.position.set(0, 0.042, 0.58);
    assembly.add(gasBlock);

    const muzzleCore = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.085, 20), barrelMat);
    muzzleCore.rotation.x = Math.PI / 2;
    muzzleCore.position.set(0, 0.040, 0.94);
    assembly.add(muzzleCore);

    [-0.022, 0.0, 0.022].forEach(bz => {
      const baffle = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.030, 0.010), receiverMat);
      baffle.position.set(0, 0.040, 0.94 + bz);
      assembly.add(baffle);
    });

    [-0.034, 0.034].forEach(bx => {
      const bipodLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.21, 12), barrelMat);
      bipodLeg.rotation.x = Math.PI / 2;
      bipodLeg.position.set(bx, -0.006, 0.52);
      assembly.add(bipodLeg);

      const bipodFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 12), polymerMat);
      bipodFoot.rotation.x = Math.PI / 2;
      bipodFoot.position.set(bx, -0.006, 0.41);
      assembly.add(bipodFoot);
    });

    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.165, 0.066, 6, 12, 6), fdeAccentMat);
    grip.position.set(0, -0.11, -0.105);
    grip.rotation.x = -0.34;
    grip.castShadow = true;
    assembly.add(grip);

    const triggerGuard = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.008, 0.082), receiverMat);
    triggerGuard.position.set(0, -0.076, -0.035);
    assembly.add(triggerGuard);

    const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.030, 0.012), boltSteelMat);
    trigger.position.set(0, -0.064, -0.038);
    trigger.rotation.x = 0.28;
    assembly.add(trigger);

    const magGeo = new THREE.BoxGeometry(0.040, 0.25, 0.084, 4, 14, 6);
    const mPos = magGeo.attributes.position;
    for (let i = 0; i < mPos.count; i++) {
      const y = mPos.getY(i);
      if (y < 0) mPos.setZ(i, mPos.getZ(i) + Math.pow(Math.abs(y), 1.6) * 0.45);
    }
    magGeo.computeVertexNormals();
    const magazine = new THREE.Mesh(magGeo, polymerMat);
    magazine.position.set(0, -0.155, 0.082);
    magazine.castShadow = true;
    assembly.add(magazine);

    const bufferTube = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.29, 16), barrelMat);
    bufferTube.rotation.x = Math.PI / 2;
    bufferTube.position.set(0, 0.040, -0.32);
    assembly.add(bufferTube);

    const stockFrame = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.145, 0.25, 6, 8, 10), fdeAccentMat);
    stockFrame.position.set(0, 0.002, -0.41);
    stockFrame.castShadow = true;
    assembly.add(stockFrame);

    const cheekRest = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.028, 0.16), polymerMat);
    cheekRest.position.set(0, 0.078, -0.39);
    assembly.add(cheekRest);

    const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.155, 0.022), polymerMat);
    buttPad.position.set(0, 0.002, -0.54);
    assembly.add(buttPad);

    const scopeMainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.30, 24), barrelMat);
    scopeMainTube.rotation.x = Math.PI / 2;
    scopeMainTube.position.set(0, 0.135, 0.05);
    scopeMainTube.castShadow = true;
    assembly.add(scopeMainTube);

    const objectiveBell = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.095, 24), barrelMat);
    objectiveBell.rotation.x = Math.PI / 2;
    objectiveBell.position.set(0, 0.135, 0.22);
    assembly.add(objectiveBell);

    const ocularBell = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.065, 24), barrelMat);
    ocularBell.rotation.x = Math.PI / 2;
    ocularBell.position.set(0, 0.135, -0.11);
    assembly.add(ocularBell);

    const topTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.026, 20), receiverMat);
    topTurret.position.set(0, 0.164, 0.05);
    assembly.add(topTurret);

    const sideTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.026, 20), receiverMat);
    sideTurret.rotation.z = Math.PI / 2;
    sideTurret.position.set(0.030, 0.135, 0.05);
    assembly.add(sideTurret);

    const frontLens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 24), lensMat);
    frontLens.position.set(0, 0.135, 0.268);
    assembly.add(frontLens);

    const mountBase = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.022, 0.19), receiverMat);
    mountBase.position.set(0, 0.095, 0.05);
    assembly.add(mountBase);

    [-0.02, 0.12].forEach(rz => {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.024, 20), receiverMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.135, rz);
      assembly.add(ring);
    });

    root.add(assembly);

    const standBase = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.022, 0.62), polymerMat);
    standBase.position.y = 0.011;
    standBase.receiveShadow = true;
    root.add(standBase);

    [-0.18, 0.24].forEach(pz => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.81, 14), barrelMat);
      post.position.set(0, 0.415, pz);
      post.castShadow = true;
      root.add(post);
    });

    return root;
  }

  function buildRealisticAirplane() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'Aether Falcon Twin-Jet';
    root.userData.assetType = 'airplane';

    const airframe = new THREE.Group();
    airframe.position.y = 2.05;
    airframe.rotation.x = THREE.MathUtils.degToRad(-6);
    airframe.rotation.z = THREE.MathUtils.degToRad(-14);
    root.add(airframe);
    root.userData.airframe = airframe;

    const aeroTex = getProceduralTextures('aerospace');
    const fuselageMat = new THREE.MeshStandardMaterial({
      map: aeroTex.map,
      bumpMap: aeroTex.bumpMap,
      bumpScale: 0.015,
      color: 0xf8fafc,
      roughness: 0.24,
      metalness: 0.82
    });
    const liveryBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.20, metalness: 0.65 });
    const liveryRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.55 });
    const darkTitaniumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.90 });
    const canopyGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      emissive: 0x0284c7,
      emissiveIntensity: 0.15,
      roughness: 0.05,
      metalness: 0.15,
      transmission: 0.65,
      transparent: true,
      opacity: 0.86
    });

    const fuselageProfile = [
      [0.00, 2.35], [0.06, 2.22], [0.16, 1.95], [0.27, 1.45],
      [0.34, 0.85], [0.36, 0.15], [0.34, -0.55], [0.26, -1.25],
      [0.16, -1.85], [0.08, -2.25], [0.00, -2.35]
    ].map(p => new THREE.Vector2(p[0], p[1]));
    const fuselageGeo = new THREE.LatheGeometry(fuselageProfile, 36);
    fuselageGeo.rotateX(Math.PI / 2);
    fuselageGeo.scale(0.92, 1.05, 1.0);
    fuselageGeo.computeVertexNormals();
    const fuselage = new THREE.Mesh(fuselageGeo, fuselageMat);
    fuselage.castShadow = true;
    fuselage.receiveShadow = true;
    fuselage.name = 'Riveted Fuselage';
    airframe.add(fuselage);

    const noseConeGeo = new THREE.ConeGeometry(0.155, 0.42, 28);
    noseConeGeo.rotateX(Math.PI / 2);
    const noseCone = new THREE.Mesh(noseConeGeo, liveryRedMat);
    noseCone.position.set(0, 0, 2.16);
    airframe.add(noseCone);

    const stripeGeo = new THREE.CylinderGeometry(0.365, 0.345, 2.1, 32, 1, true);
    stripeGeo.rotateX(Math.PI / 2);
    stripeGeo.scale(0.93, 1.06, 1.0);
    const stripeBand = new THREE.Mesh(stripeGeo, liveryBlueMat);
    stripeBand.position.set(0, 0, 0.15);
    airframe.add(stripeBand);

    const canopyGeo = new THREE.SphereGeometry(0.26, 32, 24);
    canopyGeo.scale(0.84, 0.72, 2.35);
    const canopy = new THREE.Mesh(canopyGeo, canopyGlassMat);
    canopy.position.set(0, 0.31, 0.65);
    airframe.add(canopy);

    const canopyFrame = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 10, 24, Math.PI), darkTitaniumMat);
    canopyFrame.position.set(0, 0.31, 0.68);
    canopyFrame.scale.set(0.95, 0.85, 1.0);
    airframe.add(canopyFrame);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0.45);
    wingShape.lineTo(2.45, -0.35);
    wingShape.lineTo(2.45, -0.78);
    wingShape.lineTo(0, -0.62);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.025,
      bevelSegments: 3
    });
    wingGeo.rotateX(Math.PI / 2);

    const rightWing = new THREE.Mesh(wingGeo, fuselageMat);
    rightWing.position.set(0.24, -0.02, 0.15);
    rightWing.rotation.z = 0.05;
    rightWing.castShadow = true;
    rightWing.receiveShadow = true;
    airframe.add(rightWing);

    const leftWing = rightWing.clone();
    leftWing.scale.x = -1;
    leftWing.position.set(-0.24, -0.02, 0.15);
    leftWing.rotation.z = -0.05;
    airframe.add(leftWing);

    [
      { x: 2.66, color: 0x22c55e, emissive: 0x16a34a },
      { x: -2.66, color: 0xef4444, emissive: 0xdc2626 }
    ].forEach(tip => {
      const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.32), liveryBlueMat);
      winglet.position.set(tip.x, 0.24, -0.45);
      winglet.rotation.z = tip.x > 0 ? -0.25 : 0.25;
      winglet.rotation.x = -0.25;
      airframe.add(winglet);

      const navLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 12, 12),
        new THREE.MeshStandardMaterial({ color: tip.color, emissive: tip.emissive, emissiveIntensity: 2.5 })
      );
      navLight.position.set(tip.x, 0.11, -0.25);
      airframe.add(navLight);
    });

    const turbines = [];
    const afterburners = [];
    [-0.95, 0.95].forEach(ex => {
      const engineGroup = new THREE.Group();
      engineGroup.position.set(ex, -0.18, 0.15);

      const nacelleGeo = new THREE.CylinderGeometry(0.18, 0.15, 0.95, 28);
      nacelleGeo.rotateX(Math.PI / 2);
      const nacelle = new THREE.Mesh(nacelleGeo, darkTitaniumMat);
      nacelle.castShadow = true;
      engineGroup.add(nacelle);

      const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.018, 12, 28), liveryRedMat);
      intakeLip.position.z = 0.475;
      engineGroup.add(intakeLip);

      const fanGroup = new THREE.Group();
      fanGroup.position.z = 0.42;
      const spinnerCone = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 16), liveryRedMat);
      spinnerCone.rotation.x = Math.PI / 2;
      fanGroup.add(spinnerCone);

      for (let b = 0; b < 12; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.15, 0.006), darkTitaniumMat);
        blade.rotation.z = (b * Math.PI * 2) / 12;
        blade.rotation.y = 0.45;
        fanGroup.add(blade);
      }
      engineGroup.add(fanGroup);
      turbines.push(fanGroup);

      const exhaustMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 });
      const plumeGeo = new THREE.ConeGeometry(0.12, 0.65, 20);
      plumeGeo.rotateX(-Math.PI / 2);
      const plume = new THREE.Mesh(plumeGeo, exhaustMat);
      plume.position.z = -0.78;
      engineGroup.add(plume);
      afterburners.push(plume);

      airframe.add(engineGroup);
    });

    root.userData.turbines = turbines;
    root.userData.afterburners = afterburners;

    const tailFinShape = new THREE.Shape();
    tailFinShape.moveTo(0, 0);
    tailFinShape.lineTo(-0.55, 0.85);
    tailFinShape.lineTo(-0.92, 0.85);
    tailFinShape.lineTo(-0.78, 0);
    tailFinShape.closePath();

    const tailFinGeo = new THREE.ExtrudeGeometry(tailFinShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.015
    });
    tailFinGeo.rotateY(Math.PI / 2);
    const verticalTail = new THREE.Mesh(tailFinGeo, liveryBlueMat);
    verticalTail.position.set(-0.02, 0.18, -1.35);
    verticalTail.castShadow = true;
    airframe.add(verticalTail);

    [-1, 1].forEach(side => {
      const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.035, 0.34), fuselageMat);
      hStab.position.set(side * 0.46, 0.06, -1.85);
      hStab.rotation.y = side * -0.28;
      hStab.castShadow = true;
      airframe.add(hStab);
    });

    return root;
  }

  function buildSculptBust() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'High-Res Sculpting Clay';
    root.userData.assetType = 'sculpt_sphere';

    const skinTex = getProceduralTextures('skin');
    const clayMat = new THREE.MeshStandardMaterial({
      map: skinTex.map,
      bumpMap: skinTex.bumpMap,
      bumpScale: 0.012,
      color: 0xd99b78,
      roughness: 0.55,
      metalness: 0.04
    });

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.65, 64, 64), clayMat);
    mesh.position.y = 1.25;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'Sculpt Mesh';
    root.add(mesh);

    const marbleTex = getProceduralTextures('marble');
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.42, 0.65, 32),
      new THREE.MeshStandardMaterial({ map: marbleTex.map, roughness: 0.25 })
    );
    pedestal.position.y = 0.325;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    root.add(pedestal);

    return root;
  }

  function applyEnvironmentToState(state, preset) {
    if (!state || !state.scene) return;
    state.config.environment = preset;
    if (preset === 'studio') {
      state.scene.background.setHex(0x11141c);
      state.scene.fog.color.setHex(0x11141c);
      state.dirLight.color.setHex(0xfff7ed);
      state.dirLight.intensity = 1.8;
      state.fillLight.color.setHex(0x93c5fd);
      state.ambientLight.intensity = 0.65;
    } else if (preset === 'daylight') {
      state.scene.background.setHex(0x87a8c9);
      state.scene.fog.color.setHex(0x87a8c9);
      state.dirLight.color.setHex(0xffffff);
      state.dirLight.intensity = 2.2;
      state.fillLight.color.setHex(0xdbeafe);
      state.ambientLight.intensity = 0.9;
    } else if (preset === 'sunset') {
      state.scene.background.setHex(0x231724);
      state.scene.fog.color.setHex(0x231724);
      state.dirLight.color.setHex(0xff9e5e);
      state.dirLight.intensity = 2.4;
      state.fillLight.color.setHex(0x6366f1);
      state.ambientLight.intensity = 0.5;
    }
  }

  function syncOutlinerAndHud() {
    if (!activeState) return;
    const st = activeState;
    if (st.hudActiveEl) {
      st.hudActiveEl.textContent = st.selectedObject ? `Selected: ${st.selectedObject.name}` : 'Selected: None';
    }
    let verts = 0, tris = 0;
    if (st.selectedObject) {
      st.selectedObject.traverse(child => {
        if (child.isMesh && child.geometry) {
          const pos = child.geometry.attributes.position;
          if (pos) verts += pos.count;
          if (child.geometry.index) tris += child.geometry.index.count / 3;
          else if (pos) tris += pos.count / 3;
        }
      });
    }
    if (st.hudPolyEl) {
      st.hudPolyEl.textContent = `Vertices: ${verts.toLocaleString()} | Tris: ${Math.floor(tris).toLocaleString()}`;
    }

    const listEl = document.getElementById('a3d-scene-hierarchy');
    const countEl = document.getElementById('a3d-object-count');
    if (countEl) countEl.textContent = `${st.sceneObjects.length} Object${st.sceneObjects.length === 1 ? '' : 's'}`;
    if (listEl) {
      listEl.innerHTML = '';
      st.sceneObjects.forEach((obj, idx) => {
        const isSel = obj === st.selectedObject;
        const item = document.createElement('button');
        item.type = 'button';
        item.style.cssText = `width:100%;display:flex;align-items:center;justify-content:space-between;padding:6px 9px;border-radius:7px;font-size:11px;cursor:pointer;text-align:left;border:1px solid ${isSel ? 'rgba(99,102,241,0.7)' : 'rgba(255,255,255,0.08)'};background:${isSel ? 'rgba(99,102,241,0.22)' : 'rgba(15,23,42,0.75)'};color:${isSel ? '#fff' : '#cbd5e1'};`;
        item.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${obj.name || 'Model ' + (idx + 1)}</span><span style="font-size:9px;color:#94a3b8;text-transform:uppercase;margin-left:8px;">${obj.userData.assetType || 'Mesh'}</span>`;
        item.addEventListener('click', () => selectObjectInState(obj));
        listEl.appendChild(item);
      });
    }

    const px = document.getElementById('a3d-num-pos-x');
    const py = document.getElementById('a3d-num-pos-y');
    const pz = document.getElementById('a3d-num-pos-z');
    if (st.selectedObject && px && py && pz) {
      px.value = st.selectedObject.position.x.toFixed(2);
      py.value = st.selectedObject.position.y.toFixed(2);
      pz.value = st.selectedObject.position.z.toFixed(2);
    }

    const posePanel = document.getElementById('a3d-humanoid-pose-panel');
    if (posePanel) {
      posePanel.style.display = (st.selectedObject && st.selectedObject.userData.assetType === 'humanoid') ? 'block' : 'none';
    }
    const flightPanel = document.getElementById('a3d-airplane-flight-panel');
    if (flightPanel) {
      flightPanel.style.display = (st.selectedObject && st.selectedObject.userData.assetType === 'airplane') ? 'block' : 'none';
    }
  }

  function selectObjectInState(obj) {
    if (!activeState) return;
    activeState.selectedObject = obj;
    if (activeState.transformControls) {
      if (obj && ['translate', 'rotate', 'scale'].includes(activeState.config.toolMode)) {
        activeState.transformControls.attach(obj);
      } else {
        activeState.transformControls.detach();
      }
    }
    syncOutlinerAndHud();
  }

  function setToolModeInState(mode) {
    if (!activeState) return;
    activeState.config.toolMode = mode;
    if (activeState.sculptBrushMesh) activeState.sculptBrushMesh.visible = false;

    if (activeState.transformControls) {
      if (mode === 'translate' || mode === 'rotate' || mode === 'scale') {
        activeState.transformControls.setMode(mode);
        if (activeState.selectedObject) activeState.transformControls.attach(activeState.selectedObject);
      } else {
        activeState.transformControls.detach();
      }
    }

    if (activeState.hudHintEl) {
      if (['translate', 'rotate', 'scale'].includes(mode)) {
        activeState.hudHintEl.textContent = `Gizmo (${mode.toUpperCase()}): Drag axis handles`;
      } else if (mode.startsWith('sculpt_')) {
        activeState.hudHintEl.textContent = 'Sculpt Mode: Click & drag on mesh surface';
      } else {
        activeState.hudHintEl.textContent = 'Left-Click: Select · Right-Click: Pan · Drag: Orbit';
      }
    }

    const sculptPanel = document.getElementById('a3d-sculpt-settings-panel');
    if (sculptPanel) {
      sculptPanel.style.display = mode.startsWith('sculpt_') ? 'block' : 'none';
    }

    if (activeState.stageRoot) {
      activeState.stageRoot.querySelectorAll('[data-a3d-tool]').forEach(btn => {
        const active = btn.getAttribute('data-a3d-tool') === mode;
        btn.style.background = active ? 'rgba(99,102,241,0.9)' : 'rgba(15,23,42,0.8)';
        btn.style.color = active ? '#ffffff' : '#94a3b8';
        btn.style.borderColor = active ? 'rgba(165,180,252,0.85)' : 'rgba(255,255,255,0.12)';
      });
    }
    document.querySelectorAll('[data-a3d-insp-tool]').forEach(btn => {
      const active = btn.getAttribute('data-a3d-insp-tool') === mode;
      btn.style.background = active ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.7)';
      btn.style.color = active ? '#fff' : '#cbd5e1';
      btn.style.borderColor = active ? '#818cf8' : 'rgba(255,255,255,0.1)';
    });
  }

  function spawnAssetInState(type) {
    if (!activeState) return;
    const st = activeState;
    st.config.activePreset = type;

    if (st.transformControls) st.transformControls.detach();
    st.sceneObjects.forEach(o => st.scene.remove(o));
    st.sceneObjects = [];
    st.selectedObject = null;
    st.activeAirplane = null;

    let assetGroup;
    if (type === 'table') {
      assetGroup = buildRealisticTable();
      if (st.orbitControls) st.orbitControls.target.set(0, 0.5, 0);
      st.camera.position.set(2.5, 1.7, 2.8);
    } else if (type === 'building') {
      assetGroup = buildRealisticBuilding();
      if (st.orbitControls) st.orbitControls.target.set(0, 1.8, 0);
      st.camera.position.set(6.5, 4.5, 7.5);
    } else if (type === 'gun') {
      assetGroup = buildRealisticGun();
      if (st.orbitControls) st.orbitControls.target.set(0, 0.9, 0.1);
      st.camera.position.set(1.15, 1.12, 1.35);
    } else if (type === 'airplane') {
      assetGroup = buildRealisticAirplane();
      st.activeAirplane = assetGroup;
      if (st.orbitControls) st.orbitControls.target.set(0, 2.1, 0);
      st.camera.position.set(5.2, 3.4, 5.8);
    } else if (type === 'sculpt_sphere') {
      assetGroup = buildSculptBust();
      if (st.orbitControls) st.orbitControls.target.set(0, 1.2, 0);
      st.camera.position.set(1.8, 1.5, 2.2);
    } else {
      assetGroup = buildRealisticHumanoid();
      if (st.orbitControls) st.orbitControls.target.set(0, 1.05, 0);
      st.camera.position.set(2.4, 1.8, 3.2);
    }

    st.scene.add(assetGroup);
    st.sceneObjects.push(assetGroup);
    selectObjectInState(assetGroup);
    applyHumanoidPoseToState();
    applyFlightParamsToState();
    showToast(`Loaded ${assetGroup.name}`);

    document.querySelectorAll('[data-a3d-preset]').forEach(btn => {
      const match = btn.getAttribute('data-a3d-preset') === type;
      btn.style.background = match ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
      btn.style.borderColor = match ? '#818cf8' : 'rgba(255,255,255,0.1)';
      btn.style.color = match ? '#fff' : '#cbd5e1';
    });
  }

  function performSculptStroke(hitPoint, targetMesh) {
    if (!activeState || !targetMesh || !targetMesh.geometry) return;
    const THREE = global.THREE;
    const geo = targetMesh.geometry;
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    if (!posAttr || !normAttr) return;

    const localHit = targetMesh.worldToLocal(hitPoint.clone());
    const localSymHit = localHit.clone();
    localSymHit.x = -localSymHit.x;

    const radius = activeState.config.sculptRadius;
    const radiusSq = radius * radius;
    const strength = activeState.config.sculptStrength;
    const isSymmetry = !!activeState.config.sculptSymmetry;
    const mode = activeState.config.toolMode;

    const vPos = new THREE.Vector3();
    const vNorm = new THREE.Vector3();
    let modified = false;
    const affectedIndices = [];

    for (let i = 0; i < posAttr.count; i++) {
      vPos.fromBufferAttribute(posAttr, i);
      let distSq = vPos.distanceToSquared(localHit);
      if (isSymmetry) {
        const symDistSq = vPos.distanceToSquared(localSymHit);
        if (symDistSq < distSq) distSq = symDistSq;
      }
      if (distSq < radiusSq) {
        modified = true;
        const dist = Math.sqrt(distSq);
        const falloff = 0.5 * (1 + Math.cos(Math.PI * (dist / radius)));
        if (mode === 'sculpt_smooth') {
          affectedIndices.push({ idx: i, falloff });
        } else {
          vNorm.fromBufferAttribute(normAttr, i);
          const dir = mode === 'sculpt_draw' ? 1 : -1;
          vPos.addScaledVector(vNorm, dir * strength * falloff * 0.25);
          posAttr.setXYZ(i, vPos.x, vPos.y, vPos.z);
        }
      }
    }

    if (mode === 'sculpt_smooth' && affectedIndices.length > 0) {
      const avg = new THREE.Vector3();
      affectedIndices.forEach(item => {
        vPos.fromBufferAttribute(posAttr, item.idx);
        avg.add(vPos);
      });
      avg.divideScalar(affectedIndices.length);
      affectedIndices.forEach(item => {
        vPos.fromBufferAttribute(posAttr, item.idx);
        vPos.lerp(avg, strength * item.falloff * 1.5);
        posAttr.setXYZ(item.idx, vPos.x, vPos.y, vPos.z);
      });
    }

    if (modified) {
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
    }
  }

  function subdivideSelectedInState() {
    if (!activeState || !activeState.selectedObject) return;
    const THREE = global.THREE;
    let count = 0;
    activeState.selectedObject.traverse(child => {
      if (child.isMesh && child.geometry) {
        const oldGeo = child.geometry;
        if (oldGeo.index) child.geometry = oldGeo.toNonIndexed();
        const pos = child.geometry.attributes.position;
        if (pos && pos.count < 60000) {
          const newPositions = [];
          const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
          const ab = new THREE.Vector3(), bc = new THREE.Vector3(), ca = new THREE.Vector3();
          for (let i = 0; i < pos.count; i += 3) {
            a.fromBufferAttribute(pos, i);
            b.fromBufferAttribute(pos, i + 1);
            c.fromBufferAttribute(pos, i + 2);
            ab.addVectors(a, b).multiplyScalar(0.5);
            bc.addVectors(b, c).multiplyScalar(0.5);
            ca.addVectors(c, a).multiplyScalar(0.5);
            newPositions.push(
              a.x, a.y, a.z, ab.x, ab.y, ab.z, ca.x, ca.y, ca.z,
              b.x, b.y, b.z, bc.x, bc.y, bc.z, ab.x, ab.y, ab.z,
              c.x, c.y, c.z, ca.x, ca.y, ca.z, bc.x, bc.y, bc.z,
              ab.x, ab.y, ab.z, bc.x, bc.y, bc.z, ca.x, ca.y, ca.z
            );
          }
          const subGeo = new THREE.BufferGeometry();
          subGeo.setAttribute('position', new THREE.Float32BufferAttribute(newPositions, 3));
          subGeo.computeVertexNormals();
          child.geometry = subGeo;
          count++;
        }
      }
    });
    syncOutlinerAndHud();
    showToast(count > 0 ? 'Subdivided Mesh (4x Triangles)' : 'Max Resolution Reached');
  }

  function applyTexturePresetInState(presetName) {
    if (!activeState || !activeState.selectedObject) return;
    const tex = getProceduralTextures(presetName);
    const props = {
      skin: { roughness: 0.48, metalness: 0.02, bump: 0.01 },
      walnut: { roughness: 0.32, metalness: 0.05, bump: 0.02 },
      concrete: { roughness: 0.78, metalness: 0.05, bump: 0.035 },
      marble: { roughness: 0.16, metalness: 0.05, bump: 0.008 },
      brushed_steel: { roughness: 0.25, metalness: 0.88, bump: 0.012 },
      brick: { roughness: 0.85, metalness: 0.02, bump: 0.045 },
      bark: { roughness: 0.90, metalness: 0.02, bump: 0.045 },
      car_paint: { roughness: 0.15, metalness: 0.75, bump: 0.005 },
      gunmetal: { roughness: 0.30, metalness: 0.88, bump: 0.014 },
      aerospace: { roughness: 0.22, metalness: 0.85, bump: 0.016 }
    }[presetName];
    if (!props) return;

    activeState.selectedObject.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.map = tex.map;
        child.material.bumpMap = tex.bumpMap;
        child.material.bumpScale = props.bump;
        child.material.roughness = props.roughness;
        child.material.metalness = props.metalness;
        child.material.color.setHex(0xffffff);
        child.material.needsUpdate = true;
      }
    });

    activeState.config.matColor = '#ffffff';
    activeState.config.matRoughness = props.roughness;
    activeState.config.matMetalness = props.metalness;
    activeState.config.matBump = props.bump;

    const cEl = document.getElementById('a3d-mat-color');
    const rEl = document.getElementById('a3d-mat-roughness');
    const mEl = document.getElementById('a3d-mat-metalness');
    const bEl = document.getElementById('a3d-mat-bump');
    if (cEl) cEl.value = '#ffffff';
    if (rEl) rEl.value = props.roughness;
    if (mEl) mEl.value = props.metalness;
    if (bEl) bEl.value = props.bump;
    const rv = document.getElementById('a3d-val-roughness');
    const mv = document.getElementById('a3d-val-metalness');
    const bv = document.getElementById('a3d-val-bump');
    if (rv) rv.textContent = props.roughness.toFixed(2);
    if (mv) mv.textContent = props.metalness.toFixed(2);
    if (bv) bv.textContent = props.bump.toFixed(3);

    showToast(`Applied ${presetName.replace('_', ' ').toUpperCase()} Material`);
  }

  function applyMaterialPropsInState() {
    if (!activeState || !activeState.selectedObject) return;
    const cfg = activeState.config;
    activeState.selectedObject.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.color.set(cfg.matColor);
        child.material.roughness = cfg.matRoughness;
        child.material.metalness = cfg.matMetalness;
        child.material.wireframe = !!cfg.wireframe;
        if (child.material.bumpMap) child.material.bumpScale = cfg.matBump;
      }
    });
  }

  function applyHumanoidPoseToState() {
    if (!activeState || !activeState.selectedObject || activeState.selectedObject.userData.assetType !== 'humanoid') return;
    const THREE = global.THREE;
    const obj = activeState.selectedObject;
    const armDeg = activeState.config.poseArms;
    const headDeg = activeState.config.poseHead;
    if (obj.userData.leftArm && obj.userData.rightArm) {
      obj.userData.leftArm.rotation.z = THREE.MathUtils.degToRad(armDeg);
      obj.userData.rightArm.rotation.z = THREE.MathUtils.degToRad(-armDeg);
    }
    if (obj.userData.headPivot) {
      obj.userData.headPivot.rotation.y = THREE.MathUtils.degToRad(headDeg);
    }
  }

  function applyFlightParamsToState() {
    if (!activeState || !activeState.activeAirplane || !activeState.activeAirplane.userData.airframe) return;
    const THREE = global.THREE;
    const cfg = activeState.config;
    const plane = activeState.activeAirplane;
    plane.userData.airframe.rotation.x = THREE.MathUtils.degToRad(-cfg.flightPitch);
    plane.userData.airframe.rotation.z = THREE.MathUtils.degToRad(cfg.flightRoll);
    if (plane.userData.afterburners) {
      const scale = Math.max(0.05, cfg.flightThrottle / 100);
      plane.userData.afterburners.forEach(plume => {
        plume.scale.set(0.8 + scale * 0.3, 0.8 + scale * 0.3, scale * 1.4);
        plume.visible = cfg.flightThrottle > 5;
      });
    }
  }

  function normalizeAndAddImportedModel(modelGroup, fileName) {
    if (!activeState) return;
    const THREE = global.THREE;
    const box = new THREE.Box3().setFromObject(modelGroup);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    modelGroup.scale.multiplyScalar(2.0 / maxDim);

    const scaledBox = new THREE.Box3().setFromObject(modelGroup);
    const center = scaledBox.getCenter(new THREE.Vector3());
    modelGroup.position.x -= center.x;
    modelGroup.position.z -= center.z;
    modelGroup.position.y -= scaledBox.min.y;

    const defaultMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.45, metalness: 0.1 });
    modelGroup.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (!child.material) child.material = defaultMat;
        if (child.geometry) child.geometry.computeVertexNormals();
      }
    });

    modelGroup.name = fileName.replace(/\.[^/.]+$/, '');
    modelGroup.userData.assetType = 'imported';
    activeState.scene.add(modelGroup);
    activeState.sceneObjects.push(modelGroup);
    selectObjectInState(modelGroup);
    showToast(`Imported "${modelGroup.name}"`);
  }

  function destroyAether3DObjectsStage() {
    if (!activeState) return;
    if (activeState.rafId) cancelAnimationFrame(activeState.rafId);
    if (activeState.resizeObserver) activeState.resizeObserver.disconnect();
    if (activeState.onKeyDown) global.removeEventListener('keydown', activeState.onKeyDown);
    if (activeState.onPointerUp) global.removeEventListener('pointerup', activeState.onPointerUp);
    if (activeState.renderer) {
      try { activeState.renderer.dispose(); } catch (e) {}
    }
    activeState = null;
  }
  global.destroyAether3DObjectsStage = destroyAether3DObjectsStage;

  function tplMountAether3DObjectsStage(stage, config, isHoverPreview) {
    if (!stage) return;
    const THREE = global.THREE;
    const cfg = ensureConfig(config);

    // Reuse live mount if already active in this stage
    if (activeState && activeState.stage === stage && stage.querySelector('#aether3d-stage-root')) {
      activeState.config = cfg;
      applyEnvironmentToState(activeState, cfg.environment);
      return;
    }

    destroyAether3DObjectsStage();

    stage.innerHTML = '';
    const root = document.createElement('div');
    root.id = 'aether3d-stage-root';
    root.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden;background:#11141c;';

    if (!THREE) {
      root.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#94a3b8;font-size:13px;">Three.js is required for 3D Object Templates.</div>';
      stage.appendChild(root);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.id = 'aether3d-canvas';
    canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;';
    root.appendChild(canvas);

    let hudActiveEl = null;
    let hudPolyEl = null;
    let hudHintEl = null;
    let toastEl = null;

    if (!isHoverPreview) {
      // Compact left tool rail on stage
      const rail = document.createElement('div');
      rail.style.cssText = 'position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:12;display:flex;flex-direction:column;gap:5px;padding:6px;border-radius:12px;background:rgba(15,23,42,0.82);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.12);';
      const tools = [
        { id: 'select', label: 'Select (Q)', icon: '⊹' },
        { id: 'translate', label: 'Move (W)', icon: '✥' },
        { id: 'rotate', label: 'Rotate (E)', icon: '↻' },
        { id: 'scale', label: 'Scale (R)', icon: '⤢' },
        { id: 'sculpt_draw', label: 'Sculpt Build (S)', icon: '●' },
        { id: 'sculpt_carve', label: 'Sculpt Carve (D)', icon: '○' },
        { id: 'sculpt_smooth', label: 'Smooth (F)', icon: '≈' }
      ];
      tools.forEach(t => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('data-a3d-tool', t.id);
        b.title = t.label;
        b.textContent = t.icon;
        b.style.cssText = 'width:28px;height:28px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:rgba(15,23,42,0.8);color:#94a3b8;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.15s;';
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          setToolModeInState(t.id);
        });
        rail.appendChild(b);
      });
      root.appendChild(rail);

      // Clean bottom HUD
      const hud = document.createElement('div');
      hud.style.cssText = 'position:absolute;left:12px;right:12px;bottom:10px;z-index:10;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none;';
      hud.innerHTML = `
        <div style="background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:6px 10px;font-size:10px;color:#cbd5e1;">
          <div id="a3d-hud-active" style="font-weight:600;color:#fff;">Selected: None</div>
          <div id="a3d-hud-poly" style="color:#94a3b8;font-family:monospace;margin-top:1px;">Vertices: 0 | Tris: 0</div>
        </div>
        <div id="a3d-hud-hint" style="background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.1);border-radius:8px;padding:5px 9px;font-size:10px;color:#94a3b8;">Left-Click: Select · Right-Click: Pan · Drag: Orbit</div>
      `;
      root.appendChild(hud);
      hudActiveEl = hud.querySelector('#a3d-hud-active');
      hudPolyEl = hud.querySelector('#a3d-hud-poly');
      hudHintEl = hud.querySelector('#a3d-hud-hint');

      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:15;background:rgba(15,23,42,0.9);border:1px solid rgba(129,140,248,0.45);color:#f8fafc;padding:5px 12px;border-radius:999px;font-size:11px;font-weight:500;opacity:0;transition:opacity 0.25s;pointer-events:none;';
      root.appendChild(toastEl);
    }

    stage.appendChild(root);

    const width = Math.max(stage.clientWidth || 640, 200);
    const height = Math.max(stage.clientHeight || 360, 120);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x11141c);
    scene.fog = new THREE.FogExp2(0x11141c, 0.022);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
    camera.position.set(2.4, 1.8, 3.2);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputEncoding = THREE.sRGBEncoding;

    let orbitControls = null;
    if (THREE.OrbitControls) {
      orbitControls = new THREE.OrbitControls(camera, renderer.domElement);
      orbitControls.enableDamping = true;
      orbitControls.dampingFactor = 0.06;
      orbitControls.target.set(0, 1.05, 0);
      orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;
    }

    let transformControls = null;
    if (THREE.TransformControls) {
      transformControls = new THREE.TransformControls(camera, renderer.domElement);
      transformControls.addEventListener('dragging-changed', (event) => {
        if (orbitControls) orbitControls.enabled = !event.value;
      });
      transformControls.addEventListener('change', () => {
        syncOutlinerAndHud();
      });
      scene.add(transformControls);
    }

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.75, metalness: 0.15 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.name = '__studio_floor__';
    scene.add(floor);

    const grid = new THREE.GridHelper(40, 40, 0x2d3748, 0x1e2430);
    grid.position.y = 0.002;
    scene.add(grid);

    const ambientLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.65);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.8);
    dirLight.position.set(5, 9, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 30;
    const d = 7;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    fillLight.position.set(-6, 4, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe0e7ff, 0.85);
    rimLight.position.set(0, 5, -7);
    scene.add(rimLight);

    const sculptBrushMesh = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 1.0, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85, depthTest: false })
    );
    sculptBrushMesh.visible = false;
    sculptBrushMesh.scale.setScalar(cfg.sculptRadius);
    scene.add(sculptBrushMesh);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    activeState = {
      stage,
      stageRoot: root,
      config: cfg,
      scene,
      camera,
      renderer,
      orbitControls,
      transformControls,
      ambientLight,
      dirLight,
      fillLight,
      rimLight,
      sculptBrushMesh,
      sceneObjects: [],
      selectedObject: null,
      activeAirplane: null,
      isSculpting: false,
      hudActiveEl,
      hudPolyEl,
      hudHintEl,
      toastEl,
      clock: new THREE.Clock(),
      rafId: null,
      resizeObserver: null
    };

    applyEnvironmentToState(activeState, cfg.environment);
    spawnAssetInState(cfg.activePreset);
    setToolModeInState(cfg.toolMode);

    if (!isHoverPreview) {
      const getMouse = (event) => {
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      };

      canvas.addEventListener('pointerdown', (event) => {
        if (!activeState || event.button !== 0) return;
        getMouse(event);
        raycaster.setFromCamera(mouse, camera);

        if (activeState.config.toolMode.startsWith('sculpt_')) {
          const hits = raycaster.intersectObjects(activeState.sceneObjects, true);
          if (hits.length > 0) {
            activeState.isSculpting = true;
            if (orbitControls) orbitControls.enabled = false;
            performSculptStroke(hits[0].point, hits[0].object);
          }
          return;
        }

        if (transformControls && transformControls.axis !== null) return;
        const hits = raycaster.intersectObjects(activeState.sceneObjects, true);
        if (hits.length > 0) {
          let obj = hits[0].object;
          while (obj.parent && !activeState.sceneObjects.includes(obj)) obj = obj.parent;
          if (activeState.sceneObjects.includes(obj)) selectObjectInState(obj);
        }
      });

      canvas.addEventListener('pointermove', (event) => {
        if (!activeState || !activeState.config.toolMode.startsWith('sculpt_')) return;
        getMouse(event);
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObjects(activeState.sceneObjects, true);
        if (hits.length > 0) {
          const hit = hits[0];
          sculptBrushMesh.visible = true;
          sculptBrushMesh.position.copy(hit.point);
          sculptBrushMesh.lookAt(hit.point.clone().add(hit.face.normal));
          if (activeState.isSculpting) performSculptStroke(hit.point, hit.object);
        } else {
          sculptBrushMesh.visible = false;
        }
      });

      activeState.onPointerUp = () => {
        if (!activeState || !activeState.isSculpting) return;
        activeState.isSculpting = false;
        if (activeState.orbitControls) activeState.orbitControls.enabled = true;
        syncOutlinerAndHud();
      };
      global.addEventListener('pointerup', activeState.onPointerUp);

      activeState.onKeyDown = (event) => {
        if (!activeState || !document.body.contains(activeState.stageRoot)) return;
        if (event.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)) return;
        const k = event.key.toLowerCase();
        if (k === 'q') setToolModeInState('select');
        else if (k === 'w') setToolModeInState('translate');
        else if (k === 'e') setToolModeInState('rotate');
        else if (k === 'r') setToolModeInState('scale');
        else if (k === 's') setToolModeInState('sculpt_draw');
        else if (k === 'd') setToolModeInState('sculpt_carve');
        else if (k === 'f') setToolModeInState('sculpt_smooth');
      };
      global.addEventListener('keydown', activeState.onKeyDown);
    }

    if (typeof ResizeObserver !== 'undefined') {
      activeState.resizeObserver = new ResizeObserver(() => {
        if (!activeState) return;
        const w = Math.max(stage.clientWidth || 1, 1);
        const h = Math.max(stage.clientHeight || 1, 1);
        activeState.camera.aspect = w / h;
        activeState.camera.updateProjectionMatrix();
        activeState.renderer.setSize(w, h);
      });
      activeState.resizeObserver.observe(stage);
    }

    const animate = () => {
      if (!activeState || !document.body.contains(activeState.stageRoot)) {
        destroyAether3DObjectsStage();
        return;
      }
      activeState.rafId = requestAnimationFrame(animate);
      const delta = activeState.clock.getDelta();
      const elapsed = activeState.clock.getElapsedTime();

      if (activeState.activeAirplane && activeState.activeAirplane.userData.airframe) {
        const throttle = (activeState.config.flightThrottle || 85) / 100;
        if (activeState.activeAirplane.userData.turbines) {
          activeState.activeAirplane.userData.turbines.forEach(fan => {
            fan.rotation.z += delta * (4 + throttle * 38);
          });
        }
        if (activeState.config.flightEnabled && throttle > 0.05) {
          const basePitch = activeState.config.flightPitch || 6;
          const baseRoll = activeState.config.flightRoll || -14;
          const af = activeState.activeAirplane.userData.airframe;
          af.position.y = 2.05 + Math.sin(elapsed * 2.2) * 0.14 * throttle;
          af.rotation.x = THREE.MathUtils.degToRad(-basePitch) + Math.cos(elapsed * 1.7) * 0.03;
          af.rotation.z = THREE.MathUtils.degToRad(baseRoll) + Math.sin(elapsed * 1.5) * 0.045;
          if (activeState.activeAirplane.userData.afterburners) {
            const flicker = 0.92 + Math.sin(elapsed * 45) * 0.08;
            activeState.activeAirplane.userData.afterburners.forEach(plume => {
              plume.scale.z = Math.max(0.1, throttle * 1.35 * flicker);
            });
          }
        }
      }

      if (activeState.orbitControls) activeState.orbitControls.update();
      activeState.renderer.render(activeState.scene, activeState.camera);
    };
    animate();
  }
  global.tplMountAether3DObjectsStage = tplMountAether3DObjectsStage;

  function stepAether3DObjectsAnimation(stage, t, config) {
    if (!activeState || activeState.stage !== stage) return;
    if (config) activeState.config = Object.assign(activeState.config, config);
  }
  global.stepAether3DObjectsAnimation = stepAether3DObjectsAnimation;

  function tplBuildAether3DObjectsInspector(container, data) {
    if (!container) return;
    const cfg = ensureConfig(data);

    const presets = [
      { id: 'humanoid', label: 'Humanoid' },
      { id: 'table', label: 'Table' },
      { id: 'building', label: 'Building' },
      { id: 'gun', label: 'Gun' },
      { id: 'airplane', label: 'Airplane' },
      { id: 'sculpt_sphere', label: 'Clay Bust' }
    ];

    const textures = [
      { id: 'skin', label: 'Skin' },
      { id: 'walnut', label: 'Walnut' },
      { id: 'concrete', label: 'Concrete' },
      { id: 'marble', label: 'Marble' },
      { id: 'brushed_steel', label: 'Steel' },
      { id: 'brick', label: 'Brick' },
      { id: 'bark', label: 'Oak Bark' },
      { id: 'car_paint', label: 'Metallic' },
      { id: 'gunmetal', label: 'Gunmetal' },
      { id: 'aerospace', label: 'Aerospace' }
    ];

    const btnStyle = (active) =>
      `padding:6px 8px;border-radius:7px;font-size:11px;font-weight:600;cursor:pointer;border:1px solid ${active ? '#818cf8' : 'rgba(255,255,255,0.1)'};background:${active ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)'};color:${active ? '#fff' : '#cbd5e1'};`;

    container.innerHTML = `
      <div class="rg-inspector-section rg-custom-layer-inspector" data-rm-preserve="true" data-rm-always-open="true" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:7px;">3D Object Presets</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${presets.map(p => `<button type="button" data-a3d-preset="${p.id}" style="${btnStyle(cfg.activePreset === p.id)}">${p.label}</button>`).join('')}
          </div>
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:7px;">Environment &amp; I/O</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            ${['studio', 'daylight', 'sunset'].map(env => `<button type="button" data-a3d-env="${env}" style="${btnStyle(cfg.environment === env)}">${env === 'studio' ? 'Studio' : env === 'daylight' ? 'Daylight' : 'Golden Hour'}</button>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
            <label style="padding:7px 8px;border-radius:7px;font-size:11px;font-weight:600;cursor:pointer;text-align:center;background:rgba(99,102,241,0.22);border:1px solid rgba(129,140,248,0.45);color:#e0e7ff;">
              Import OBJ/GLTF
              <input type="file" id="a3d-import-file" accept=".obj,.gltf,.glb" style="display:none;" />
            </label>
            <button type="button" id="a3d-export-obj" style="${btnStyle(false)}">Export .OBJ</button>
          </div>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;">Scene Outliner</span>
            <span id="a3d-object-count" style="font-size:10px;color:#64748b;">1 Object</span>
          </div>
          <div id="a3d-scene-hierarchy" style="display:flex;flex-direction:column;gap:4px;max-height:92px;overflow-y:auto;"></div>
          <button type="button" id="a3d-delete-obj" style="margin-top:6px;width:100%;padding:5px;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer;background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#fca5a5;">Delete Selected Object</button>
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Transform &amp; Sculpt Tools</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:6px;">
            <button type="button" data-a3d-insp-tool="select" style="${btnStyle(cfg.toolMode === 'select')}">Select</button>
            <button type="button" data-a3d-insp-tool="translate" style="${btnStyle(cfg.toolMode === 'translate')}">Move</button>
            <button type="button" data-a3d-insp-tool="rotate" style="${btnStyle(cfg.toolMode === 'rotate')}">Rotate</button>
            <button type="button" data-a3d-insp-tool="scale" style="${btnStyle(cfg.toolMode === 'scale')}">Scale</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:8px;">
            <button type="button" data-a3d-insp-tool="sculpt_draw" style="${btnStyle(cfg.toolMode === 'sculpt_draw')}">Build</button>
            <button type="button" data-a3d-insp-tool="sculpt_carve" style="${btnStyle(cfg.toolMode === 'sculpt_carve')}">Carve</button>
            <button type="button" data-a3d-insp-tool="sculpt_smooth" style="${btnStyle(cfg.toolMode === 'sculpt_smooth')}">Smooth</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            <div><span style="font-size:9px;color:#94a3b8;display:block;margin-bottom:2px;">Pos X</span><input type="number" step="0.1" id="a3d-num-pos-x" value="0.00" style="width:100%;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:5px;padding:4px 6px;font-size:11px;color:#f8fafc;" /></div>
            <div><span style="font-size:9px;color:#94a3b8;display:block;margin-bottom:2px;">Pos Y</span><input type="number" step="0.1" id="a3d-num-pos-y" value="0.00" style="width:100%;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:5px;padding:4px 6px;font-size:11px;color:#f8fafc;" /></div>
            <div><span style="font-size:9px;color:#94a3b8;display:block;margin-bottom:2px;">Pos Z</span><input type="number" step="0.1" id="a3d-num-pos-z" value="0.00" style="width:100%;background:#0f172a;border:1px solid rgba(255,255,255,0.12);border-radius:5px;padding:4px 6px;font-size:11px;color:#f8fafc;" /></div>
          </div>
        </div>

        <div id="a3d-sculpt-settings-panel" style="display:${cfg.toolMode.startsWith('sculpt_') ? 'block' : 'none'};background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.25);border-radius:8px;padding:9px;">
          <div style="font-size:11px;font-weight:700;color:#7dd3fc;margin-bottom:7px;">Sculpting Brush</div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Radius</span><span id="a3d-val-radius">${cfg.sculptRadius.toFixed(2)}</span></div>
          <input type="range" id="a3d-sculpt-radius" min="0.05" max="1.2" step="0.05" value="${cfg.sculptRadius}" style="width:100%;accent-color:#38bdf8;margin-bottom:6px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Strength</span><span id="a3d-val-strength">${cfg.sculptStrength.toFixed(2)}</span></div>
          <input type="range" id="a3d-sculpt-strength" min="0.01" max="0.4" step="0.01" value="${cfg.sculptStrength}" style="width:100%;accent-color:#38bdf8;margin-bottom:6px;" />
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#cbd5e1;margin-bottom:7px;cursor:pointer;">
            <input type="checkbox" id="a3d-sculpt-symmetry" ${cfg.sculptSymmetry ? 'checked' : ''} /> X-Axis Mirror Symmetry
          </label>
          <button type="button" id="a3d-subdivide" style="width:100%;padding:6px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;background:rgba(56,189,248,0.2);border:1px solid rgba(56,189,248,0.4);color:#e0f2fe;">+ Subdivide Mesh (4x Detail)</button>
        </div>

        <div id="a3d-humanoid-pose-panel" style="display:${cfg.activePreset === 'humanoid' ? 'block' : 'none'};background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:9px;">
          <div style="font-size:11px;font-weight:700;color:#94a3b8;margin-bottom:6px;">Humanoid Articulation</div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Arm Raise</span><span id="a3d-val-pose-arms">${cfg.poseArms}°</span></div>
          <input type="range" id="a3d-pose-arms" min="-45" max="160" value="${cfg.poseArms}" style="width:100%;accent-color:#818cf8;margin-bottom:6px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Head Turn</span><span id="a3d-val-pose-head">${cfg.poseHead}°</span></div>
          <input type="range" id="a3d-pose-head" min="-75" max="75" value="${cfg.poseHead}" style="width:100%;accent-color:#818cf8;" />
        </div>

        <div id="a3d-airplane-flight-panel" style="display:${cfg.activePreset === 'airplane' ? 'block' : 'none'};background:rgba(15,23,42,0.65);border:1px solid rgba(255,255,255,0.08);border-radius:8px;padding:9px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:700;color:#94a3b8;">Flight Dynamics</span>
            <button type="button" id="a3d-toggle-flight" style="padding:3px 8px;border-radius:5px;font-size:10px;font-weight:600;cursor:pointer;background:${cfg.flightEnabled ? '#059669' : '#0284c7'};border:none;color:#fff;">${cfg.flightEnabled ? 'Pause Flight' : 'Take Off'}</button>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Throttle</span><span id="a3d-val-throttle">${cfg.flightThrottle}%</span></div>
          <input type="range" id="a3d-flight-throttle" min="0" max="100" value="${cfg.flightThrottle}" style="width:100%;accent-color:#38bdf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Pitch</span><span id="a3d-val-pitch">${cfg.flightPitch}°</span></div>
          <input type="range" id="a3d-flight-pitch" min="-25" max="25" value="${cfg.flightPitch}" style="width:100%;accent-color:#38bdf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Bank Roll</span><span id="a3d-val-roll">${cfg.flightRoll}°</span></div>
          <input type="range" id="a3d-flight-roll" min="-45" max="45" value="${cfg.flightRoll}" style="width:100%;accent-color:#38bdf8;" />
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:7px;">PBR Surface &amp; Textures</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;margin-bottom:8px;">
            ${textures.map(tx => `<button type="button" data-a3d-tex="${tx.id}" style="${btnStyle(false)}">${tx.label}</button>`).join('')}
          </div>
          <label style="display:block;width:100%;padding:6px;border-radius:7px;font-size:11px;font-weight:600;text-align:center;cursor:pointer;background:rgba(15,23,42,0.8);border:1px dashed rgba(255,255,255,0.2);color:#cbd5e1;margin-bottom:8px;">
            Upload Custom Albedo Image
            <input type="file" id="a3d-custom-tex" accept="image/*" style="display:none;" />
          </label>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#cbd5e1;margin-bottom:6px;">
            <span>Base Tint</span>
            <input type="color" id="a3d-mat-color" value="${cfg.matColor}" style="width:28px;height:20px;border:none;background:transparent;cursor:pointer;" />
          </div>
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Roughness</span><span id="a3d-val-roughness">${cfg.matRoughness.toFixed(2)}</span></div>
          <input type="range" id="a3d-mat-roughness" min="0" max="1" step="0.01" value="${cfg.matRoughness}" style="width:100%;accent-color:#818cf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Metalness</span><span id="a3d-val-metalness">${cfg.matMetalness.toFixed(2)}</span></div>
          <input type="range" id="a3d-mat-metalness" min="0" max="1" step="0.01" value="${cfg.matMetalness}" style="width:100%;accent-color:#818cf8;margin-bottom:5px;" />
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Bump Depth</span><span id="a3d-val-bump">${cfg.matBump.toFixed(3)}</span></div>
          <input type="range" id="a3d-mat-bump" min="0" max="0.08" step="0.002" value="${cfg.matBump}" style="width:100%;accent-color:#818cf8;margin-bottom:7px;" />
          <label style="display:flex;align-items:center;gap:6px;font-size:11px;color:#cbd5e1;cursor:pointer;">
            <input type="checkbox" id="a3d-wireframe" ${cfg.wireframe ? 'checked' : ''} /> Show Wireframe Topology
          </label>
        </div>
      </div>
    `;

    // Wire events
    container.querySelectorAll('[data-a3d-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = btn.getAttribute('data-a3d-preset');
        if (data) data.activePreset = preset;
        spawnAssetInState(preset);
      });
    });

    container.querySelectorAll('[data-a3d-env]').forEach(btn => {
      btn.addEventListener('click', () => {
        const env = btn.getAttribute('data-a3d-env');
        if (data) data.environment = env;
        applyEnvironmentToState(activeState, env);
        container.querySelectorAll('[data-a3d-env]').forEach(b => {
          const act = b.getAttribute('data-a3d-env') === env;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
      });
    });

    container.querySelectorAll('[data-a3d-insp-tool]').forEach(btn => {
      btn.addEventListener('click', () => setToolModeInState(btn.getAttribute('data-a3d-insp-tool')));
    });

    container.querySelectorAll('[data-a3d-tex]').forEach(btn => {
      btn.addEventListener('click', () => applyTexturePresetInState(btn.getAttribute('data-a3d-tex')));
    });

    const delBtn = container.querySelector('#a3d-delete-obj');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (!activeState || !activeState.selectedObject) return;
        if (activeState.transformControls) activeState.transformControls.detach();
        activeState.scene.remove(activeState.selectedObject);
        activeState.sceneObjects = activeState.sceneObjects.filter(o => o !== activeState.selectedObject);
        selectObjectInState(activeState.sceneObjects[0] || null);
        showToast('Object Deleted');
      });
    }

    ['x', 'y', 'z'].forEach(axis => {
      const inp = container.querySelector('#a3d-num-pos-' + axis);
      if (inp) {
        inp.addEventListener('change', () => {
          if (!activeState || !activeState.selectedObject) return;
          activeState.selectedObject.position[axis] = parseFloat(inp.value) || 0;
        });
      }
    });

    const radEl = container.querySelector('#a3d-sculpt-radius');
    const strEl = container.querySelector('#a3d-sculpt-strength');
    const symEl = container.querySelector('#a3d-sculpt-symmetry');
    if (radEl) {
      radEl.addEventListener('input', () => {
        const v = parseFloat(radEl.value);
        if (activeState) {
          activeState.config.sculptRadius = v;
          if (activeState.sculptBrushMesh) activeState.sculptBrushMesh.scale.setScalar(v);
        }
        const lbl = container.querySelector('#a3d-val-radius');
        if (lbl) lbl.textContent = v.toFixed(2);
      });
    }
    if (strEl) {
      strEl.addEventListener('input', () => {
        const v = parseFloat(strEl.value);
        if (activeState) activeState.config.sculptStrength = v;
        const lbl = container.querySelector('#a3d-val-strength');
        if (lbl) lbl.textContent = v.toFixed(2);
      });
    }
    if (symEl) {
      symEl.addEventListener('change', () => {
        if (activeState) activeState.config.sculptSymmetry = !!symEl.checked;
      });
    }
    const subBtn = container.querySelector('#a3d-subdivide');
    if (subBtn) subBtn.addEventListener('click', subdivideSelectedInState);

    const armsEl = container.querySelector('#a3d-pose-arms');
    const headEl = container.querySelector('#a3d-pose-head');
    if (armsEl) {
      armsEl.addEventListener('input', () => {
        const v = parseFloat(armsEl.value);
        if (activeState) { activeState.config.poseArms = v; applyHumanoidPoseToState(); }
        const lbl = container.querySelector('#a3d-val-pose-arms');
        if (lbl) lbl.textContent = `${v}°`;
      });
    }
    if (headEl) {
      headEl.addEventListener('input', () => {
        const v = parseFloat(headEl.value);
        if (activeState) { activeState.config.poseHead = v; applyHumanoidPoseToState(); }
        const lbl = container.querySelector('#a3d-val-pose-head');
        if (lbl) lbl.textContent = `${v}°`;
      });
    }

    const flightBtn = container.querySelector('#a3d-toggle-flight');
    if (flightBtn) {
      flightBtn.addEventListener('click', () => {
        if (!activeState) return;
        activeState.config.flightEnabled = !activeState.config.flightEnabled;
        flightBtn.textContent = activeState.config.flightEnabled ? 'Pause Flight' : 'Take Off';
        flightBtn.style.background = activeState.config.flightEnabled ? '#059669' : '#0284c7';
      });
    }
    const thrEl = container.querySelector('#a3d-flight-throttle');
    const pitEl = container.querySelector('#a3d-flight-pitch');
    const rolEl = container.querySelector('#a3d-flight-roll');
    if (thrEl) {
      thrEl.addEventListener('input', () => {
        const v = parseFloat(thrEl.value);
        if (activeState) { activeState.config.flightThrottle = v; applyFlightParamsToState(); }
        const lbl = container.querySelector('#a3d-val-throttle');
        if (lbl) lbl.textContent = `${v}%`;
      });
    }
    if (pitEl) {
      pitEl.addEventListener('input', () => {
        const v = parseFloat(pitEl.value);
        if (activeState) { activeState.config.flightPitch = v; applyFlightParamsToState(); }
        const lbl = container.querySelector('#a3d-val-pitch');
        if (lbl) lbl.textContent = `${v}°`;
      });
    }
    if (rolEl) {
      rolEl.addEventListener('input', () => {
        const v = parseFloat(rolEl.value);
        if (activeState) { activeState.config.flightRoll = v; applyFlightParamsToState(); }
        const lbl = container.querySelector('#a3d-val-roll');
        if (lbl) lbl.textContent = `${v}°`;
      });
    }

    const colEl = container.querySelector('#a3d-mat-color');
    const rghEl = container.querySelector('#a3d-mat-roughness');
    const metEl = container.querySelector('#a3d-mat-metalness');
    const bmpEl = container.querySelector('#a3d-mat-bump');
    const wirEl = container.querySelector('#a3d-wireframe');
    [colEl, rghEl, metEl, bmpEl, wirEl].forEach(el => {
      if (!el) return;
      el.addEventListener('input', () => {
        if (!activeState) return;
        activeState.config.matColor = colEl ? colEl.value : '#ffffff';
        activeState.config.matRoughness = rghEl ? parseFloat(rghEl.value) : 0.48;
        activeState.config.matMetalness = metEl ? parseFloat(metEl.value) : 0.05;
        activeState.config.matBump = bmpEl ? parseFloat(bmpEl.value) : 0.015;
        activeState.config.wireframe = wirEl ? !!wirEl.checked : false;
        const rv = container.querySelector('#a3d-val-roughness');
        const mv = container.querySelector('#a3d-val-metalness');
        const bv = container.querySelector('#a3d-val-bump');
        if (rv) rv.textContent = activeState.config.matRoughness.toFixed(2);
        if (mv) mv.textContent = activeState.config.matMetalness.toFixed(2);
        if (bv) bv.textContent = activeState.config.matBump.toFixed(3);
        applyMaterialPropsInState();
      });
    });

    const texUpload = container.querySelector('#a3d-custom-tex');
    if (texUpload) {
      texUpload.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file || !activeState || !activeState.selectedObject || !global.THREE) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const THREE = global.THREE;
            const customTex = new THREE.Texture(img);
            customTex.wrapS = customTex.wrapT = THREE.RepeatWrapping;
            customTex.encoding = THREE.sRGBEncoding;
            customTex.needsUpdate = true;
            activeState.selectedObject.traverse(child => {
              if (child.isMesh && child.material) {
                child.material.map = customTex;
                child.material.bumpMap = customTex;
                child.material.color.setHex(0xffffff);
                child.material.needsUpdate = true;
              }
            });
            showToast('Applied Custom Texture');
          };
          img.src = e.target.result;
        };
        reader.readAsDataURL(file);
      });
    }

    const importInp = container.querySelector('#a3d-import-file');
    if (importInp) {
      importInp.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file || !global.THREE) return;
        const THREE = global.THREE;
        const ext = file.name.split('.').pop().toLowerCase();
        const reader = new FileReader();
        if (ext === 'obj') {
          if (!THREE.OBJLoader) { showToast('OBJLoader not available'); return; }
          reader.onload = (e) => {
            try {
              const obj = new THREE.OBJLoader().parse(e.target.result);
              normalizeAndAddImportedModel(obj, file.name);
            } catch (err) { showToast('Error parsing OBJ'); }
          };
          reader.readAsText(file);
        } else if (ext === 'gltf' || ext === 'glb') {
          if (!THREE.GLTFLoader) { showToast('GLTFLoader not available'); return; }
          reader.onload = (e) => {
            try {
              new THREE.GLTFLoader().parse(e.target.result, '', (gltf) => {
                normalizeAndAddImportedModel(gltf.scene, file.name);
              }, () => showToast('Error parsing GLTF/GLB'));
            } catch (err) { showToast('GLTF Loader failed'); }
          };
          reader.readAsArrayBuffer(file);
        } else {
          showToast('Use .OBJ, .GLTF, or .GLB');
        }
        ev.target.value = '';
      });
    }

    const exportBtn = container.querySelector('#a3d-export-obj');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        if (!activeState || !activeState.selectedObject) { showToast('Select an object first'); return; }
        if (!global.THREE || !global.THREE.OBJExporter) { showToast('OBJExporter not available'); return; }
        try {
          const result = new global.THREE.OBJExporter().parse(activeState.selectedObject);
          const blob = new Blob([result], { type: 'text/plain' });
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `${activeState.selectedObject.name.replace(/\s+/g, '_')}.obj`;
          link.click();
          showToast('Exported .OBJ');
        } catch (err) {
          showToast('Export failed');
        }
      });
    }

    syncOutlinerAndHud();
  }
  global.tplBuildAether3DObjectsInspector = tplBuildAether3DObjectsInspector;
})(typeof window !== 'undefined' ? window : globalThis);
