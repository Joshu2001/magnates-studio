/**
 * AETHER 3D OBJECTS ENGINE — Regaarder Studio Integration
 * Standardized 3D Object Studio template ('3d-object-templates'):
 *   - Rigged Male & Female GLB Humanoids (GLTFLoader, SkinnedMesh, 163-bone Skeleton, Skin Weights)
 *   - Independent Joint Articulation (Head, Spine, Shoulders, Elbows, Wrists, Fingers, Hips, Knees, Ankles)
 *   - Editable Body Proportions, Skin Shading, Clothing Overlay & Pose Saving
 *   - Procedural PBR Textures (10 materials + custom albedo upload)
 *   - 5 Additional Procedural 3D Presets (Table, Building, Gun, Airplane, Clay Bust)
 *   - Real-time Vertex Sculpting (Build, Carve, Smooth, X-Symmetry, 4x Subdivision)
 *   - Transform Gizmo (Select, Move, Rotate, Scale) + Numeric XYZ + Scene Outliner
 *   - .OBJ / .GLTF / .GLB Import & .GLB / .OBJ Export
 */
(function (global) {
  'use strict';

  const DEFAULT_RIG_POSE = {
    headPitch: 0, headYaw: 0, headRoll: 0,
    spinePitch: 0, spineYaw: 0, spineRoll: 0,
    lShoulderPitch: 0, lShoulderRoll: 6, rShoulderPitch: 0, rShoulderRoll: -6,
    lElbow: 8, rElbow: 8,
    lWristPitch: 0, lWristRoll: 0, rWristPitch: 0, rWristRoll: 0,
    lFingers: 12, rFingers: 12,
    lHipPitch: 0, lHipRoll: 2, rHipPitch: 0, rHipRoll: -2,
    lKnee: 4, rKnee: 4,
    lAnkle: 0, rAnkle: 0
  };

  const DEFAULT_PROPORTIONS = {
    height: 1.0,
    shoulders: 1.0,
    chest: 1.0,
    waist: 1.0,
    hips: 1.0,
    bulk: 1.0
  };

  const DEFAULT_CONFIG = {
    type: '3d-object-templates',
    activePreset: 'male-base',
    environment: 'studio',
    toolMode: 'select',
    sculptRadius: 0.25,
    sculptStrength: 0.06,
    sculptSymmetry: true,
    matColor: '#ffffff',
    matRoughness: 0.46,
    matMetalness: 0.02,
    matBump: 0.008,
    wireframe: false,
    skinColor: '#dfb195',
    clothingMode: 'auto',
    clothingColor: '#c8b6aa',
    showSkeleton: false,
    animMode: 'idle',
    rigTab: 'upper',
    rigPose: Object.assign({}, DEFAULT_RIG_POSE),
    proportions: Object.assign({}, DEFAULT_PROPORTIONS),
    flightEnabled: true,
    flightThrottle: 85,
    flightPitch: 6,
    flightRoll: -14,
    duration: 6.0
  };

  const BUILTIN_POSES = {
    rest: Object.assign({}, DEFAULT_RIG_POSE),
    relaxed: Object.assign({}, DEFAULT_RIG_POSE, {
      headYaw: 6, spinePitch: 3,
      lShoulderRoll: 12, rShoulderRoll: -12, lElbow: 14, rElbow: 14,
      lFingers: 18, rFingers: 18, lHipRoll: 3, rHipRoll: -3, lKnee: 6, rKnee: 6
    }),
    action: Object.assign({}, DEFAULT_RIG_POSE, {
      headPitch: -6, headYaw: -14, spinePitch: 10, spineYaw: 12,
      lShoulderPitch: -28, lShoulderRoll: 22, lElbow: 48, lFingers: 55,
      rShoulderPitch: 20, rShoulderRoll: -18, rElbow: 36, rFingers: 45,
      lHipPitch: -18, lKnee: 24, rHipPitch: 14, rKnee: 16
    })
  };

  function getAether3DObjectsDefaultConfig() {
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }
  global.getAether3DObjectsDefaultConfig = getAether3DObjectsDefaultConfig;

  const TEXTURE_CACHE = {};
  let activeState = null;

  function ensureConfig(cfg) {
    const merged = Object.assign({}, getAether3DObjectsDefaultConfig(), cfg || {});
    merged.rigPose = Object.assign({}, DEFAULT_RIG_POSE, (cfg && cfg.rigPose) || {});
    merged.proportions = Object.assign({}, DEFAULT_PROPORTIONS, (cfg && cfg.proportions) || {});
    if (merged.activePreset === 'humanoid') merged.activePreset = 'male-base';
    return merged;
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
      aCtx.fillStyle = '#e5bba0';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let i = 0; i < 18000; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = Math.random() * 1.5;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(225, 135, 115, 0.06)' : 'rgba(255, 232, 215, 0.06)';
        aCtx.beginPath();
        aCtx.arc(x, y, r, 0, Math.PI * 2);
        aCtx.fill();
        bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(45,45,45,0.14)' : 'rgba(210,210,210,0.10)';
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
      const rows = 8, cols = 4, bh = size / rows, bw = size / cols;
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
    } else if (type === 'hair') {
      aCtx.fillStyle = '#141112';
      aCtx.fillRect(0, 0, size, size);
      bCtx.fillStyle = '#808080';
      bCtx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 2) {
        const shade = Math.random();
        aCtx.fillStyle = shade > 0.72 ? '#292224' : (shade > 0.35 ? '#181415' : '#0d0b0c');
        aCtx.fillRect(x, 0, 2, size);
        const bv = Math.floor(70 + shade * 145);
        bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bCtx.fillRect(x, 0, 2, size);
      }
      for (let i = 0; i < 1800; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const h = 24 + Math.random() * 64;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(58, 46, 44, 0.25)' : 'rgba(6, 5, 6, 0.35)';
        aCtx.fillRect(x, y, 1.5, h);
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

  // =========================================================================
  // RIGGED GLB HUMANOID LOADER (Male & Female MakeHuman 163-Bone SkinnedMesh)
  // =========================================================================

  function updateHumanoidSkinAndClothing(root, cfg) {
    if (!root || !root.userData || !root.userData.isRiggedHumanoid) return;
    const THREE = global.THREE;
    const variant = root.userData.variant;
    const isFemale = variant === 'female' || variant === 'athletic';
    const mode = cfg.clothingMode === 'auto' ? (isFemale ? 'bodysuit' : 'briefs') : cfg.clothingMode;

    const skinCol = new THREE.Color(cfg.skinColor || '#dfb195').convertSRGBToLinear();
    const clothCol = new THREE.Color(cfg.clothingColor || '#c8b6aa').convertSRGBToLinear();
    const maxH = isFemale ? 1.593 : 1.786;

    root.traverse((child) => {
      if (!child.isMesh) return;
      if (child.name === 'high-poly' || child.userData.isHair) return; // preserve eyes & hair

      const geo = child.geometry;
      if (!geo || !geo.attributes || !geo.attributes.position) return;

      if (!child.userData.bindPositions) {
        child.userData.bindPositions = new Float32Array(geo.attributes.position.array);
      }
      const pos = child.userData.bindPositions;
      const count = pos.length / 3;
      const colors = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        const x = pos[i * 3];
        const y = pos[i * 3 + 1] / maxH; // normalized height 0..1
        const z = pos[i * 3 + 2];

        const smoothBand = (e0, e1, v) => {
          const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0)));
          return t * t * (3 - 2 * t);
        };

        let clothAlpha = 0.0;
        if (mode === 'briefs') {
          const aBot = smoothBand(0.415, 0.43, y);
          const aTop = 1.0 - smoothBand(0.55, 0.565, y);
          const aLat = 1.0 - smoothBand(0.21, 0.235, Math.abs(x));
          clothAlpha = aBot * aTop * aLat;
        } else if (mode === 'bodysuit') {
          const ax = Math.abs(x);
          const scoopCurve = 0.752 + Math.min(0.052, Math.pow(ax * 5.8, 2) * 0.048);
          const legCut = 0.44 + Math.max(0, ax - 0.045) * 0.72;
          const maxBodyX = y > 0.64 ? 0.165 : 0.215;
          const aBot = smoothBand(legCut - 0.012, legCut + 0.012, y);
          const aTop = 1.0 - smoothBand(scoopCurve - 0.014, scoopCurve + 0.014, y);
          const aLat = 1.0 - smoothBand(maxBodyX - 0.015, maxBodyX + 0.01, ax);
          const mainSuit = aBot * aTop * aLat;

          const strapIn = smoothBand(0.064, 0.076, ax);
          const strapOut = 1.0 - smoothBand(0.122, 0.136, ax);
          const strapTop = 1.0 - smoothBand(0.825, 0.848, y);
          const strapBot = smoothBand(scoopCurve - 0.025, scoopCurve + 0.005, y);
          const strapZ = 1.0 - smoothBand(0.125, 0.155, Math.abs(z - 0.025));
          const straps = strapIn * strapOut * strapTop * strapBot * strapZ;

          clothAlpha = Math.max(mainSuit, straps);
        }

        let r = skinCol.r + (clothCol.r - skinCol.r) * clothAlpha;
        let g = skinCol.g + (clothCol.g - skinCol.g) * clothAlpha;
        let b = skinCol.b + (clothCol.b - skinCol.b) * clothAlpha;

        // Paint sleek swept-back dark hairline directly onto scalp for Female Athletic (zero helmet gap)
        if (variant === 'athletic' && y >= 0.902) {
          const ax = Math.abs(x);
          const hairlineZ = 0.088 + (y - 0.94) * 0.65 - ax * 0.25;
          const scalpTop = smoothBand(0.902, 0.920, y);
          const scalpBack = 1.0 - smoothBand(hairlineZ - 0.010, hairlineZ + 0.010, z);
          const hairAlpha = scalpTop * scalpBack;
          const hr = 0.012, hg = 0.009, hb = 0.010;
          r = r + (hr - r) * hairAlpha;
          g = g + (hg - g) * hairAlpha;
          b = b + (hb - b) * hairAlpha;
        }

        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.attributes.color.needsUpdate = true;

      if (child.material) {
        child.material.vertexColors = true;
        child.material.color.setHex(0xffffff);
        child.material.roughness = cfg.matRoughness !== undefined ? cfg.matRoughness : 0.46;
        child.material.metalness = cfg.matMetalness !== undefined ? cfg.matMetalness : 0.02;
        child.material.wireframe = !!cfg.wireframe;
        child.material.needsUpdate = true;
      }
    });
  }

  function applyWorldBoneOffset(bonesByName, name, wxDeg, wyDeg, wzDeg) {
    const bone = bonesByName[name];
    if (!bone || !bone.userData.restQuat) return;
    const THREE = global.THREE;
    const parentQuat = new THREE.Quaternion();
    if (bone.parent) bone.parent.getWorldQuaternion(parentQuat);
    const invParent = parentQuat.clone().invert();
    const deltaWorld = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(
        THREE.MathUtils.degToRad(wxDeg || 0),
        THREE.MathUtils.degToRad(wyDeg || 0),
        THREE.MathUtils.degToRad(wzDeg || 0),
        'XYZ'
      )
    );
    const localDelta = invParent.multiply(deltaWorld).multiply(parentQuat);
    bone.quaternion.copy(localDelta).multiply(bone.userData.restQuat);
    bone.updateMatrixWorld(true);
  }

  function applyRigPoseToState(animTimeSec) {
    if (!activeState || !activeState.selectedObject || !activeState.selectedObject.userData.isRiggedHumanoid) return;
    const root = activeState.selectedObject;
    const bones = root.userData.bonesByName;
    if (!bones) return;
    root.updateMatrixWorld(true);

    const p = activeState.config.rigPose;
    const anim = activeState.config.animMode;
    const t = animTimeSec || 0;

    // 8-phase asymmetrical biomechanical human gait keyframe table [hipDeg, kneeDeg, ankleDeg]
    const GAIT_KEYS = [
      [-24, 4, -8],   // 0.00 Heel strike
      [-16, 16, 6],   // 0.125 Loading response (weight acceptance)
      [-2, 6, 0],     // 0.25 Mid-stance (planted leg straightens)
      [16, 4, -10],   // 0.375 Terminal stance (push-off behind)
      [12, 36, 16],   // 0.50 Pre-swing / toe-off
      [-10, 58, 10],  // 0.625 Initial swing (knee bends to clear floor)
      [-28, 42, 0],   // 0.75 Mid-swing (leg swings forward)
      [-26, 12, -6]   // 0.875 Terminal swing (extends for heel strike)
    ];
    const sampleGait = (phase, amp) => {
      const p0 = ((phase % 1) + 1) % 1;
      const scaled = p0 * GAIT_KEYS.length;
      const i0 = Math.floor(scaled) % GAIT_KEYS.length;
      const i1 = (i0 + 1) % GAIT_KEYS.length;
      const f = scaled - Math.floor(scaled);
      const sm = f * f * (3 - 2 * f);
      return [
        (GAIT_KEYS[i0][0] + (GAIT_KEYS[i1][0] - GAIT_KEYS[i0][0]) * sm) * amp,
        (GAIT_KEYS[i0][1] + (GAIT_KEYS[i1][1] - GAIT_KEYS[i0][1]) * sm) * amp,
        (GAIT_KEYS[i0][2] + (GAIT_KEYS[i1][2] - GAIT_KEYS[i0][2]) * sm) * amp
      ];
    };

    let breathSpine = 0, breathChest = 0;
    let legL = 0, legR = 0, armL = 0, armR = 0, kneeL = 0, kneeR = 0, ankleL = 0, ankleR = 0;
    let extraElbow = 0, leanSpine = 0, hipTwist = 0, hipShift = 0, extraHipPitch = 0, extraHipRoll = 0, extraKnee = 0, extraAnkle = 0, rootY = 0;

    if (anim === 'idle') {
      breathSpine = Math.sin(t * 1.8) * 1.2;
      breathChest = Math.sin(t * 1.8 - 0.5) * 1.6;
      root.position.z = 0;
    } else if (anim === 'walk' || anim === 'jog' || anim === 'run') {
      const speed = anim === 'run' ? 1.55 : (anim === 'jog' ? 1.15 : 0.78);
      const amp = anim === 'run' ? 1.55 : (anim === 'jog' ? 1.25 : 0.95);
      const phase = (t * speed) % 1.0;
      const [hL, kL, aL] = sampleGait(phase, amp);
      const [hR, kR, aR] = sampleGait(phase + 0.5, amp);
      legL = hL; kneeL = kL; ankleL = aL;
      legR = hR; kneeR = kR; ankleR = aR;
      armL = -hL * 0.72;
      armR = -hR * 0.72;
      extraElbow = anim === 'run' ? -86 : (anim === 'jog' ? -66 : -14);
      leanSpine = anim === 'run' ? 14 : (anim === 'jog' ? 8 : 3);
      hipTwist = Math.cos(phase * Math.PI * 2) * (anim === 'run' ? 10 : 5);
      hipShift = Math.sin(phase * Math.PI * 2) * 2.2;
      rootY = -Math.abs(Math.sin(phase * Math.PI * 2)) * (anim === 'run' ? 0.028 : 0.012);
      const travelSpeed = anim === 'run' ? 2.6 : (anim === 'jog' ? 1.65 : 0.95);
      root.position.z = ((t * travelSpeed) % 4.4) - 2.2;
    } else if (anim === 'sit') {
      rootY = -0.72;
      root.position.z = 0;
      leanSpine = 6;
      extraHipPitch = -82;
      extraHipRoll = 10;
      extraKnee = 44;
      extraAnkle = 16;
      extraElbow = -26;
      breathSpine = Math.sin(t * 1.5) * 1.2;
    } else {
      root.position.z = 0;
    }

    root.position.y = rootY;

    // Spine & Head (world-space anatomical rotations, top-down)
    applyWorldBoneOffset(bones, 'spine02', (p.spinePitch + leanSpine + breathSpine) * 0.45, (p.spineYaw + hipTwist) * 0.45, (p.spineRoll + hipShift) * 0.45);
    applyWorldBoneOffset(bones, 'spine04', (p.spinePitch + leanSpine + breathChest) * 0.55, (p.spineYaw - hipTwist * 0.6) * 0.55, p.spineRoll * 0.55);
    applyWorldBoneOffset(bones, 'neck01', p.headPitch * 0.35, p.headYaw * 0.35, p.headRoll * 0.35);
    applyWorldBoneOffset(bones, 'head', p.headPitch * 0.65, p.headYaw * 0.65, p.headRoll * 0.65);

    // Shoulders & Arms
    applyWorldBoneOffset(bones, 'clavicle.L', 0, 0, p.lShoulderRoll * 0.25);
    applyWorldBoneOffset(bones, 'clavicle.R', 0, 0, p.rShoulderRoll * 0.25);
    applyWorldBoneOffset(bones, 'upperarm01.L', p.lShoulderPitch + armL, 0, p.lShoulderRoll);
    applyWorldBoneOffset(bones, 'upperarm01.R', p.rShoulderPitch + armR, 0, p.rShoulderRoll);
    applyWorldBoneOffset(bones, 'lowerarm01.L', -Math.abs(p.lElbow) + extraElbow, 0, 0);
    applyWorldBoneOffset(bones, 'lowerarm01.R', -Math.abs(p.rElbow) + extraElbow, 0, 0);
    applyWorldBoneOffset(bones, 'wrist.L', p.lWristPitch, p.lWristRoll, 0);
    applyWorldBoneOffset(bones, 'wrist.R', p.rWristPitch, p.rWristRoll, 0);

    // Fingers
    for (let f = 1; f <= 5; f++) {
      for (let j = 1; j <= 3; j++) {
        const factor = f === 1 ? 0.55 : 0.85;
        applyWorldBoneOffset(bones, `finger${f}-${j}.L`, -(p.lFingers || 0) * factor, 0, 0);
        applyWorldBoneOffset(bones, `finger${f}-${j}.R`, -(p.rFingers || 0) * factor, 0, 0);
      }
    }

    // Hips, Knees & Ankles
    applyWorldBoneOffset(bones, 'upperleg01.L', p.lHipPitch + extraHipPitch + legL, 0, p.lHipRoll + extraHipRoll);
    applyWorldBoneOffset(bones, 'upperleg01.R', p.rHipPitch + extraHipPitch + legR, 0, p.rHipRoll - extraHipRoll);
    applyWorldBoneOffset(bones, 'lowerleg01.L', p.lKnee + extraKnee + kneeL, 0, 0);
    applyWorldBoneOffset(bones, 'lowerleg01.R', p.rKnee + extraKnee + kneeR, 0, 0);
    applyWorldBoneOffset(bones, 'foot.L', p.lAnkle + extraAnkle + ankleL, 0, 0);
    applyWorldBoneOffset(bones, 'foot.R', p.rAnkle + extraAnkle + ankleR, 0, 0);
  }

  function applyProportionsToState() {
    if (!activeState || !activeState.selectedObject || !activeState.selectedObject.userData.isRiggedHumanoid) return;
    const root = activeState.selectedObject;
    const bones = root.userData.bonesByName;
    const pr = activeState.config.proportions;
    if (!bones) return;

    root.scale.setScalar(pr.height || 1.0);

    const setBoneScale = (name, sx, sy, sz) => {
      const b = bones[name];
      if (!b || !b.userData.restScale) return;
      b.scale.set(
        b.userData.restScale.x * sx,
        b.userData.restScale.y * sy,
        b.userData.restScale.z * sz
      );
    };

    const sh = pr.shoulders || 1.0;
    const ch = pr.chest || 1.0;
    const wa = pr.waist || 1.0;
    const hi = pr.hips || 1.0;
    const bk = pr.bulk || 1.0;

    setBoneScale('clavicle.L', sh, 1, 1);
    setBoneScale('clavicle.R', sh, 1, 1);
    setBoneScale('spine04', ch, 1, ch);
    setBoneScale('breast.L', ch, ch, ch);
    setBoneScale('breast.R', ch, ch, ch);
    setBoneScale('spine02', wa, 1, wa);
    setBoneScale('pelvis.L', hi, 1, hi);
    setBoneScale('pelvis.R', hi, 1, hi);
    ['upperarm01.L', 'upperarm01.R', 'lowerarm01.L', 'lowerarm01.R', 'upperleg01.L', 'upperleg01.R', 'lowerleg01.L', 'lowerleg01.R'].forEach(n => {
      setBoneScale(n, bk, 1, bk);
    });
  }

  function spawnRiggedHumanoidGLB(variant) {
    if (!activeState) return;
    const THREE = global.THREE;
    const st = activeState;
    const isAthletic = variant === 'athletic';
    const isFemale = variant === 'female' || isAthletic;
    const url = isAthletic ? '/assets/3d/female-athletic.glb' : (isFemale ? '/assets/3d/female-base.glb' : '/assets/3d/male-base.glb');
    const label = isAthletic ? 'Female Athletic (Reference)' : (isFemale ? 'Female Humanoid (Base)' : 'Male Humanoid (Base)');

    if (!THREE.GLTFLoader) {
      showToast('GLTFLoader not available');
      return;
    }

    const requestId = ++st.loadSeq;
    showToast(`Loading ${label}...`);

    const loader = new THREE.GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (!activeState || activeState !== st || st.loadSeq !== requestId) return;
        const root = gltf.scene;
        root.name = label;
        root.userData.assetType = isAthletic ? 'female-athletic' : (isFemale ? 'female-base' : 'male-base');
        root.userData.isRiggedHumanoid = true;
        root.userData.variant = variant;

        if (isAthletic) {
          st.config.skinColor = '#b8734b';
          st.config.clothingColor = '#6d615d';
          st.config.clothingMode = 'auto';
          st.config.matRoughness = 0.38;
          st.config.rigPose.lShoulderRoll = -22;
          st.config.rigPose.rShoulderRoll = 22;
          st.config.rigPose.lElbow = 10;
          st.config.rigPose.rElbow = 10;
          const skinIn = document.getElementById('a3d-skin-color');
          const clothIn = document.getElementById('a3d-cloth-color');
          if (skinIn) skinIn.value = st.config.skinColor;
          if (clothIn) clothIn.value = st.config.clothingColor;
        }

        const bonesByName = {};
        const skinTex = getProceduralTextures('skin');

        root.traverse((child) => {
          if (child.isBone) {
            bonesByName[child.name] = child;
            child.userData.restEuler = child.rotation.clone();
            child.userData.restQuat = child.quaternion.clone();
            child.userData.restScale = child.scale.clone();
          }
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            child.frustumCulled = false; // prevent SkinnedMesh culling when posed
            if (child.name === 'high-poly') {
              child.material = new THREE.MeshPhysicalMaterial({
                color: 0x1e293b,
                roughness: 0.12,
                metalness: 0.1,
                clearcoat: 0.9
              });
            } else {
              child.material = new THREE.MeshPhysicalMaterial({
                color: 0xffffff,
                bumpMap: skinTex.bumpMap,
                bumpScale: st.config.matBump || 0.008,
                roughness: st.config.matRoughness || 0.46,
                metalness: st.config.matMetalness || 0.02,
                clearcoat: 0.08,
                clearcoatRoughness: 0.55,
                vertexColors: true,
                skinning: true
              });
            }
          }
        });

        root.userData.bonesByName = bonesByName;

        // Attach sculpted dark high-ponytail hair aligned to world-up via head bone inverse quaternion
        if (isAthletic && bonesByName.head) {
          root.updateMatrixWorld(true);
          const skullWorld = new THREE.Vector3(0, 1.508, 0.028);
          const skullLocal = bonesByName.head.worldToLocal(skullWorld.clone());
          const headWorldQuat = new THREE.Quaternion();
          bonesByName.head.getWorldQuaternion(headWorldQuat);

          const hairTex = getProceduralTextures('hair');
          const hairMat = new THREE.MeshStandardMaterial({
            map: hairTex.map,
            bumpMap: hairTex.bumpMap,
            bumpScale: 0.012,
            color: 0xffffff,
            roughness: 0.56,
            metalness: 0.04,
            side: THREE.DoubleSide
          });
          const hairGroup = new THREE.Group();
          hairGroup.name = 'HighPonytailHair';
          hairGroup.position.copy(skullLocal);
          hairGroup.quaternion.copy(headWorldQuat).invert();

          const markHair = (m) => { m.userData.isHair = true; m.castShadow = true; hairGroup.add(m); };

          // Ponytail hair tie at upper back crown (scalp hairline is painted flush onto head mesh)
          const tie = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 10, 20), new THREE.MeshStandardMaterial({ color: 0x0b0b0e, roughness: 0.7 }));
          tie.position.set(0, 0.052, -0.098);
          tie.rotation.x = Math.PI / 2 - 0.35;
          markHair(tie);

          // 7 layered wavy hair locks forming a natural granular ponytail
          const lockOffsets = [
            [0.0, 0.022, 0.0],
            [-0.014, 0.018, -0.012],
            [0.014, 0.018, -0.012],
            [-0.022, 0.015, 0.010],
            [0.022, 0.015, 0.010],
            [-0.010, 0.016, 0.018],
            [0.010, 0.016, 0.018]
          ];
          lockOffsets.forEach(([ox, rad, oz], idx) => {
            const sway = (idx % 2 === 0 ? 1 : -1) * 0.008;
            const tailCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(ox * 0.4, 0.055, -0.105),
              new THREE.Vector3(ox * 1.1, 0.040, -0.155 + oz * 0.4),
              new THREE.Vector3(ox * 1.4 + sway, -0.050, -0.185 + oz),
              new THREE.Vector3(ox * 1.3 - sway, -0.180, -0.175 + oz),
              new THREE.Vector3(ox * 0.9, -0.315, -0.155 + oz * 0.6)
            ]);
            const tailGeo = new THREE.TubeGeometry(tailCurve, 22, rad, 12, false);
            const tPos = tailGeo.attributes.position;
            const tCenter = new THREE.Vector3();
            for (let i = 0; i < tPos.count; i++) {
              const vy = tPos.getY(i);
              const prog = Math.max(0, Math.min(1, (0.055 - vy) / 0.37));
              const taper = 1.05 - prog * 0.78;
              tailCurve.getPointAt(prog, tCenter);
              tPos.setXYZ(
                i,
                tCenter.x + (tPos.getX(i) - tCenter.x) * taper,
                tCenter.y + (tPos.getY(i) - tCenter.y) * taper,
                tCenter.z + (tPos.getZ(i) - tCenter.z) * taper
              );
            }
            tailGeo.computeVertexNormals();
            markHair(new THREE.Mesh(tailGeo, hairMat));
          });

          // Soft face-framing strands hugging the cheekbones
          [-1, 1].forEach(side => {
            const strandCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(side * 0.050, 0.055, 0.055),
              new THREE.Vector3(side * 0.068, -0.005, 0.062),
              new THREE.Vector3(side * 0.056, -0.070, 0.050)
            ]);
            markHair(new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 12, 0.006, 8, false), hairMat));
          });

          bonesByName.head.add(hairGroup);
        }

        // Skeleton helper for rig visualization
        const skelHelper = new THREE.SkeletonHelper(root);
        skelHelper.visible = !!st.config.showSkeleton;
        root.userData.skeletonHelper = skelHelper;

        // Clear existing & mount rigged GLB
        if (st.transformControls) st.transformControls.detach();
        st.sceneObjects.forEach((o) => {
          if (o.userData && o.userData.skeletonHelper) st.scene.remove(o.userData.skeletonHelper);
          st.scene.remove(o);
        });
        st.sceneObjects = [root];
        st.scene.add(root);
        st.scene.add(skelHelper);

        if (st.orbitControls) st.orbitControls.target.set(0, isFemale ? 0.86 : 0.96, 0);
        st.camera.position.set(0.35, isFemale ? 1.15 : 1.28, isFemale ? 2.55 : 2.75);

        selectObjectInState(root);
        updateHumanoidSkinAndClothing(root, st.config);
        applyProportionsToState();
        applyRigPoseToState(0);
        showToast(`Loaded ${label}`);
      },
      undefined,
      (err) => {
        console.error('GLB Load Error:', err);
        showToast(`Failed to load ${url}`);
      }
    );
  }

  // =========================================================================
  // ADDITIONAL PROCEDURAL PRESETS (Table, Building, Gun, Airplane, Clay Bust)
  // =========================================================================

  function buildRealisticTable() {
    const THREE = global.THREE;
    const root = new THREE.Group();
    root.name = 'Designer Dining Table';
    root.userData.assetType = 'table';

    const woodTex = getProceduralTextures('walnut');
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex.map, bumpMap: woodTex.bumpMap, bumpScale: 0.015, roughness: 0.32, metalness: 0.05
    });
    const steelTex = getProceduralTextures('brushed_steel');
    const steelMat = new THREE.MeshStandardMaterial({
      map: steelTex.map, bumpMap: steelTex.bumpMap, bumpScale: 0.006, color: 0x334155, roughness: 0.28, metalness: 0.88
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
    root.add(tableTop);

    const legGeo = new THREE.CylinderGeometry(0.024, 0.016, 0.76, 16);
    [[-0.88, -0.40, 0.08, 0.06], [0.88, -0.40, -0.08, 0.06], [-0.88, 0.40, 0.08, -0.06], [0.88, 0.40, -0.08, -0.06]].forEach(([lx, lz, rz, rx]) => {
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

    const vasePts = [[0.0, 0.0], [0.06, 0.0], [0.09, 0.08], [0.07, 0.18], [0.035, 0.24], [0.042, 0.27]].map(p => new THREE.Vector2(p[0], p[1]));
    const marbleTex = getProceduralTextures('marble');
    const vase = new THREE.Mesh(
      new THREE.LatheGeometry(vasePts, 28),
      new THREE.MeshStandardMaterial({ map: marbleTex.map, roughness: 0.18, metalness: 0.05 })
    );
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
      map: concreteTex.map, bumpMap: concreteTex.bumpMap, bumpScale: 0.025, roughness: 0.78, metalness: 0.05
    });
    const brickTex = getProceduralTextures('brick');
    const brickMat = new THREE.MeshStandardMaterial({
      map: brickTex.map, bumpMap: brickTex.bumpMap, bumpScale: 0.04, roughness: 0.85, metalness: 0.02
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd, roughness: 0.08, metalness: 0.1, transmission: 0.65, transparent: true, opacity: 0.78
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.75 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 4.4, 8, 2, 8), concreteMat);
    plinth.position.y = 0.11;
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    root.add(plinth);

    const brickWing = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.85, 3.3, 8, 8, 8), brickMat);
    brickWing.position.set(-1.35, 1.14, -0.15);
    brickWing.castShadow = true;
    brickWing.receiveShadow = true;
    root.add(brickWing);

    const atriumGlass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.72, 2.9), glassMat);
    atriumGlass.position.set(1.15, 1.08, -0.1);
    root.add(atriumGlass);

    [-0.1, 0.75, 1.6, 2.42].forEach(mx => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.82, 0.08), darkTrimMat);
      mullion.position.set(mx, 1.13, 1.36);
      mullion.castShadow = true;
      root.add(mullion);
    });

    const midSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 4.1, 12, 2, 10), concreteMat);
    midSlab.position.set(0.1, 2.15, 0.1);
    midSlab.castShadow = true;
    midSlab.receiveShadow = true;
    root.add(midSlab);

    const upperCore = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.75, 3.0, 10, 8, 10), concreteMat);
    upperCore.position.set(-0.65, 3.14, -0.25);
    upperCore.castShadow = true;
    upperCore.receiveShadow = true;
    root.add(upperCore);

    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.32, 2.4), glassMat);
    upperGlass.position.set(1.55, 2.96, -0.15);
    root.add(upperGlass);

    const upperFrameTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 3.5, 8, 2, 8), concreteMat);
    upperFrameTop.position.set(0.15, 4.12, -0.1);
    upperFrameTop.castShadow = true;
    root.add(upperFrameTop);

    const parapet = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.08, 3.56), darkTrimMat);
    parapet.position.set(0.15, 4.25, -0.1);
    root.add(parapet);

    for (let i = 0; i < 6; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.2), darkTrimMat);
      louver.position.set(0.9 + i * 0.28, 4.28, -0.1);
      root.add(louver);
    }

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
      map: gunTex.map, bumpMap: gunTex.bumpMap, bumpScale: 0.012, color: 0x334155, roughness: 0.30, metalness: 0.88
    });
    const barrelMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.20, metalness: 0.95 });
    const boltSteelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.16, metalness: 0.96 });
    const polymerMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65, metalness: 0.12 });
    const fdeAccentMat = new THREE.MeshStandardMaterial({ color: 0x78654e, roughness: 0.55, metalness: 0.22 });
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.35, roughness: 0.04, metalness: 0.15, transmission: 0.72, transparent: true, opacity: 0.88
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
      map: aeroTex.map, bumpMap: aeroTex.bumpMap, bumpScale: 0.015, color: 0xf8fafc, roughness: 0.24, metalness: 0.82
    });
    const liveryBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.20, metalness: 0.65 });
    const liveryRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.55 });
    const darkTitaniumMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.32, metalness: 0.90 });
    const canopyGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a, emissive: 0x0284c7, emissiveIntensity: 0.15, roughness: 0.05, metalness: 0.15, transmission: 0.65, transparent: true, opacity: 0.86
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
      depth: 0.065, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.025, bevelSegments: 3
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

    [{ x: 2.66, color: 0x22c55e, emissive: 0x16a34a }, { x: -2.66, color: 0xef4444, emissive: 0xdc2626 }].forEach(tip => {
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

      const plumeGeo = new THREE.ConeGeometry(0.12, 0.65, 20);
      plumeGeo.rotateX(-Math.PI / 2);
      const plume = new THREE.Mesh(plumeGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72 }));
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
      depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.015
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
      map: skinTex.map, bumpMap: skinTex.bumpMap, bumpScale: 0.012, color: 0xd99b78, roughness: 0.55, metalness: 0.04
    });

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.65, 64, 64), clayMat);
    mesh.position.y = 1.25;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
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

  // =========================================================================
  // SCENE STATE, ENVIRONMENT, OUTLINER, SCULPTING & I/O
  // =========================================================================

  function applyEnvironmentToState(state, preset) {
    if (!state || !state.scene) return;
    state.config.environment = preset;
    if (preset === 'studio') {
      state.scene.background.setHex(0x11141c);
      state.scene.fog.color.setHex(0x11141c);
      state.dirLight.color.setHex(0xfff7ed);
      state.dirLight.intensity = 1.85;
      state.fillLight.color.setHex(0x93c5fd);
      state.ambientLight.intensity = 0.72;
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
      state.ambientLight.intensity = 0.55;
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
        item.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${obj.name || 'Model ' + (idx + 1)}</span><span style="font-size:9px;color:#94a3b8;text-transform:uppercase;margin-left:8px;">${obj.userData.isRiggedHumanoid ? 'RIGGED GLB' : (obj.userData.assetType || 'Mesh')}</span>`;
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

    const rigPanel = document.getElementById('a3d-humanoid-rig-panel');
    if (rigPanel) {
      rigPanel.style.display = (st.selectedObject && (st.selectedObject.userData.isRiggedHumanoid || st.selectedObject.userData.mixer)) ? 'block' : 'none';
    }
    const flightPanel = document.getElementById('a3d-airplane-flight-panel');
    if (flightPanel) {
      flightPanel.style.display = (st.selectedObject && st.selectedObject.userData.assetType === 'airplane') ? 'block' : 'none';
    }
    updateReferenceMetrics();
  }

  function updateReferenceMetrics() {
    if (!activeState || !activeState.selectedObject || !global.THREE) return;
    const metricsEl = document.getElementById('a3d-ref-metrics');
    const badgeEl = document.getElementById('a3d-ref-match-badge');
    if (!metricsEl) return;

    const THREE = global.THREE;
    const box = new THREE.Box3().setFromObject(activeState.selectedObject);
    const size = box.getSize(new THREE.Vector3());
    const pr = activeState.config.proportions || DEFAULT_PROPORTIONS;
    const isFemale = activeState.selectedObject.userData && (activeState.selectedObject.userData.variant === 'female' || activeState.selectedObject.userData.variant === 'athletic');

    const targetH = isFemale ? 1.68 : 1.79;
    const hDiff = ((size.y - targetH) / targetH) * 100;
    const hipWaist = ((pr.hips || 1) / Math.max(0.5, pr.waist || 1)) * 1.32;
    const shWaist = ((pr.shoulders || 1) / Math.max(0.5, pr.waist || 1)) * 1.42;
    const matchPct = Math.max(0, Math.min(99.9, 100 - Math.abs(hDiff) * 0.45 - Math.abs(hipWaist - 1.38) * 18 - Math.abs(shWaist - 1.44) * 15));

    if (badgeEl) badgeEl.textContent = `${matchPct.toFixed(1)}% Match`;
    metricsEl.innerHTML = `
      <div style="background:rgba(15,23,42,0.8);padding:5px 7px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);">
        <div style="font-size:9px;color:#94a3b8;">Height (Δ Target)</div>
        <div style="font-weight:700;color:#f8fafc;">${size.y.toFixed(2)}m <span style="color:#38bdf8;font-weight:500;">(${hDiff >= 0 ? '+' : ''}${hDiff.toFixed(1)}%)</span></div>
      </div>
      <div style="background:rgba(15,23,42,0.8);padding:5px 7px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);">
        <div style="font-size:9px;color:#94a3b8;">Span W × D</div>
        <div style="font-weight:700;color:#f8fafc;">${size.x.toFixed(2)} × ${size.z.toFixed(2)}m</div>
      </div>
      <div style="background:rgba(15,23,42,0.8);padding:5px 7px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);">
        <div style="font-size:9px;color:#94a3b8;">Hip / Waist Ratio</div>
        <div style="font-weight:700;color:#f8fafc;">${hipWaist.toFixed(2)} <span style="color:#94a3b8;font-weight:400;">(ref 1.38)</span></div>
      </div>
      <div style="background:rgba(15,23,42,0.8);padding:5px 7px;border-radius:6px;border:1px solid rgba(255,255,255,0.06);">
        <div style="font-size:9px;color:#94a3b8;">Shoulder / Waist</div>
        <div style="font-weight:700;color:#f8fafc;">${shWaist.toFixed(2)} <span style="color:#94a3b8;font-weight:400;">(ref 1.44)</span></div>
      </div>
    `;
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
    if (sculptPanel) sculptPanel.style.display = mode.startsWith('sculpt_') ? 'block' : 'none';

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
    if (type === 'humanoid') type = 'male-base';
    st.config.activePreset = type;

    document.querySelectorAll('[data-a3d-preset]').forEach(btn => {
      const match = btn.getAttribute('data-a3d-preset') === type;
      btn.style.background = match ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
      btn.style.borderColor = match ? '#818cf8' : 'rgba(255,255,255,0.1)';
      btn.style.color = match ? '#fff' : '#cbd5e1';
    });

    if (type === 'male-base' || type === 'female-base' || type === 'female-athletic') {
      spawnRiggedHumanoidGLB(type === 'female-athletic' ? 'athletic' : (type === 'female-base' ? 'female' : 'male'));
      return;
    }

    const glbAssetMap = {
      'mocap-soldier': ['/assets/3d/mocap-soldier.glb', 'Soldier (Mocap Walk/Run)'],
      'mocap-michelle': ['/assets/3d/mocap-michelle.glb', 'Michelle (Mocap Dance)'],
      'male-highpoly': ['/assets/3d/male-highpoly.glb', 'Male Body (High-Poly)'],
      'male-head': ['/assets/3d/male-head.glb', 'Male Head Sculpt'],
      'male-longsleeve': ['/assets/3d/male-longsleeve.glb', 'Male Longsleeve Shirt'],
      'male-boots': ['/assets/3d/male-boots.glb', 'Male Boots'],
      'residential-block': ['/assets/3d/residential-block.glb', 'Residential Buildings Block'],
      'modern-city-block': ['/assets/3d/modern-city-block.glb', 'Modern City Block'],
      'city-block': ['/assets/3d/city-block.glb', 'City Block'],
      'pub-interior': ['/assets/3d/pub-interior.glb', 'Pub Interior'],
      'earth': ['/assets/3d/earth.glb', 'Planet Earth'],
      'casey-nora': ['/assets/3d/casey-nora-walking-pair.glb', 'Casey & Nora Walking Pair'],
      'rowan-bench': ['/assets/3d/rowan-seated-bench.glb', 'Rowan Seated on Bench'],
      'leo-boy': ['/assets/3d/leo-boy.glb', 'Leo (Boy)'],
      'zuri-running': ['/assets/3d/zuri-child-running.glb', 'Zuri Running (Age 8)'],
      'maya-girl': ['/assets/3d/maya-girl.glb', 'Maya (Girl)'],
      'nora-walker': ['/assets/3d/nora-with-walker.glb', 'Nora with Walker'],
      'nora-walking': ['/assets/3d/nora-walking.glb', 'Nora Walking'],
      'eli-standing': ['/assets/3d/eli-child-standing.glb', 'Eli Standing (Age 6)'],
      'ellis-cane': ['/assets/3d/ellis-with-cane.glb', 'Ellis with Cane'],
      'plant-potted': ['/assets/3d/plant-potted.glb', 'Potted Monstera Plant'],
      'plant-bird': ['/assets/3d/plant-bird-of-paradise.glb', 'Bird of Paradise Plant'],
      'plant-fig': ['/assets/3d/plant-fiddle-fig.glb', 'Fiddle Leaf Fig Tree'],
      'chair-sheen': ['/assets/3d/chair-sheen.glb', 'Designer Sheen Chair']
    };
    if (glbAssetMap[type]) {
      const [url, title] = glbAssetMap[type];
      if (!global.THREE || !global.THREE.GLTFLoader) { showToast('GLTFLoader not available'); return; }
      const requestId = ++st.loadSeq;
      showToast(`Loading ${title}...`);
      new global.THREE.GLTFLoader().load(
        url,
        (gltf) => {
          if (!activeState || activeState !== st || st.loadSeq !== requestId) return;
          if (st.transformControls) st.transformControls.detach();
          st.sceneObjects.forEach(o => {
            if (o.userData && o.userData.skeletonHelper) st.scene.remove(o.userData.skeletonHelper);
            st.scene.remove(o);
          });
          st.sceneObjects = [];
          st.selectedObject = null;
          st.activeAirplane = null;
          normalizeAndAddImportedModel(gltf.scene, title);
          if (gltf.animations && gltf.animations.length > 0 && global.THREE.AnimationMixer) {
            const mixer = new global.THREE.AnimationMixer(gltf.scene);
            const actions = {};
            gltf.animations.forEach(clip => {
              actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
            });
            gltf.scene.userData.mixer = mixer;
            gltf.scene.userData.mocapActions = actions;
            const preferred = actions.walk || actions.sambadance || actions.idle || Object.values(actions)[0];
            if (preferred) {
              preferred.play();
              gltf.scene.userData.activeAction = preferred;
            }
            const clipNames = gltf.animations.map(a => a.name).join(', ');
            showToast(`Loaded Mocap Clips: ${clipNames}`);
          }
          if (st.orbitControls) st.orbitControls.target.set(0, 0.9, 0);
          st.camera.position.set(2.2, 1.5, 2.6);
        },
        undefined,
        () => showToast(`Failed to load ${title}`)
      );
      return;
    }

    st.loadSeq++; // cancel any pending GLB load
    if (st.transformControls) st.transformControls.detach();
    st.sceneObjects.forEach(o => {
      if (o.userData && o.userData.skeletonHelper) st.scene.remove(o.userData.skeletonHelper);
      st.scene.remove(o);
    });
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
    } else {
      assetGroup = buildSculptBust();
      if (st.orbitControls) st.orbitControls.target.set(0, 1.2, 0);
      st.camera.position.set(1.8, 1.5, 2.2);
    }

    st.scene.add(assetGroup);
    st.sceneObjects.push(assetGroup);
    selectObjectInState(assetGroup);
    applyFlightParamsToState();
    showToast(`Loaded ${assetGroup.name}`);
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
      if (targetMesh.userData && targetMesh.userData.bindPositions) {
        targetMesh.userData.bindPositions = new Float32Array(posAttr.array);
      }
    }
  }

  function subdivideSelectedInState() {
    if (!activeState || !activeState.selectedObject) return;
    if (activeState.selectedObject.userData.isRiggedHumanoid) {
      showToast('Humanoid GLB is already 63,750 high-res vertices');
      return;
    }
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
      skin: { roughness: 0.46, metalness: 0.02, bump: 0.008 },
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
      if (child.isMesh && child.material && child.name !== 'high-poly' && !child.userData.isHair) {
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
      if (child.isMesh && child.material && child.name !== 'high-poly' && !child.userData.isHair) {
        if (!child.material.vertexColors) child.material.color.set(cfg.matColor);
        child.material.roughness = cfg.matRoughness;
        child.material.metalness = cfg.matMetalness;
        child.material.wireframe = !!cfg.wireframe;
        if (child.material.bumpMap) child.material.bumpScale = cfg.matBump;
      }
    });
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

    const refOverlay = document.createElement('img');
    refOverlay.id = 'a3d-ref-overlay';
    refOverlay.alt = '';
    refOverlay.style.cssText = 'position:absolute;inset:0;margin:auto;max-width:100%;max-height:100%;object-fit:contain;pointer-events:none;z-index:6;opacity:0;display:none;transform-origin:center center;';
    root.appendChild(refOverlay);

    let hudActiveEl = null;
    let hudPolyEl = null;
    let hudHintEl = null;
    let toastEl = null;

    if (!isHoverPreview) {
      const rail = document.createElement('div');
      rail.style.cssText = 'position:absolute;left:10px;top:50%;transform:translateY(-50%);z-index:12;display:flex;flex-direction:column;gap:5px;padding:6px;border-radius:12px;background:rgba(15,23,42,0.82);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,0.12);';
      [
        { id: 'select', label: 'Select (Q)', icon: '⊹' },
        { id: 'translate', label: 'Move (W)', icon: '✥' },
        { id: 'rotate', label: 'Rotate (E)', icon: '↻' },
        { id: 'scale', label: 'Scale (R)', icon: '⤢' },
        { id: 'sculpt_draw', label: 'Sculpt Build (S)', icon: '●' },
        { id: 'sculpt_carve', label: 'Sculpt Carve (D)', icon: '○' },
        { id: 'sculpt_smooth', label: 'Smooth (F)', icon: '≈' }
      ].forEach(t => {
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
    camera.position.set(0.35, 1.28, 2.75);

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
      orbitControls.target.set(0, 0.96, 0);
      orbitControls.maxPolarAngle = Math.PI / 2 - 0.02;
    }

    let transformControls = null;
    if (THREE.TransformControls) {
      transformControls = new THREE.TransformControls(camera, renderer.domElement);
      transformControls.addEventListener('dragging-changed', (event) => {
        if (orbitControls) orbitControls.enabled = !event.value;
      });
      transformControls.addEventListener('change', () => syncOutlinerAndHud());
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

    const ambientLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.72);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.85);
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

    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.68);
    fillLight.position.set(-6, 4, 3);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe0e7ff, 0.9);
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
      loadSeq: 0,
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

      if (activeState.selectedObject && activeState.selectedObject.userData.mixer) {
        activeState.selectedObject.userData.mixer.update(delta);
        if (activeState.config.animMode === 'turntable') {
          activeState.selectedObject.rotation.y += delta * 0.65;
        }
      }

      if (activeState.selectedObject && activeState.selectedObject.userData.isRiggedHumanoid) {
        if (activeState.config.animMode === 'turntable') {
          activeState.selectedObject.rotation.y += delta * 0.65;
        }
        applyRigPoseToState(elapsed);
      }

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
    // Do NOT overwrite activeState.config here: user pose, joint sliders, and skin tone live in activeState.config.
  }
  global.stepAether3DObjectsAnimation = stepAether3DObjectsAnimation;

  function getSavedPosesMap() {
    try { return JSON.parse(localStorage.getItem('a3d_saved_poses_v1') || '{}'); } catch (e) { return {}; }
  }

  function tplBuildAether3DObjectsInspector(container, data) {
    if (!container) return;
    const cfg = ensureConfig(data);

    const presets = [
      { id: 'male-base', label: 'Male (Rig)' },
      { id: 'female-base', label: 'Female (Rig)' },
      { id: 'female-athletic', label: 'Female Athletic' },
      { id: 'mocap-soldier', label: 'Soldier (Mocap)' },
      { id: 'mocap-michelle', label: 'Michelle (Mocap)' },
      { id: 'male-highpoly', label: 'Male HighPoly' },
      { id: 'male-head', label: 'Male Head' },
      { id: 'male-longsleeve', label: 'Longsleeve' },
      { id: 'male-boots', label: 'Male Boots' },
      { id: 'residential-block', label: 'Residential' },
      { id: 'modern-city-block', label: 'Modern City' },
      { id: 'city-block', label: 'City Block' },
      { id: 'pub-interior', label: 'Pub Interior' },
      { id: 'earth', label: 'Earth' },
      { id: 'casey-nora', label: 'Older Pair' },
      { id: 'rowan-bench', label: 'Seated Bench' },
      { id: 'leo-boy', label: 'Leo (Boy)' },
      { id: 'maya-girl', label: 'Maya (Girl)' },
      { id: 'zuri-running', label: 'Zuri (Run)' },
      { id: 'eli-standing', label: 'Eli (Child)' },
      { id: 'nora-walker', label: 'Nora (Walker)' },
      { id: 'nora-walking', label: 'Nora (Walk)' },
      { id: 'ellis-cane', label: 'Ellis (Cane)' },
      { id: 'plant-potted', label: 'Potted Plant' },
      { id: 'plant-bird', label: 'Tropical Plant' },
      { id: 'plant-fig', label: 'Fiddle Fig' },
      { id: 'chair-sheen', label: 'Sheen Chair' },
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

    const sliderRow = (id, label, min, max, step, val, unit) => `
      <div style="margin-bottom:5px;">
        <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>${label}</span><span id="${id}-val">${val}${unit || ''}</span></div>
        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" style="width:100%;accent-color:#818cf8;" />
      </div>
    `;

    const p = cfg.rigPose;
    const pr = cfg.proportions;
    const isHumanoid = cfg.activePreset === 'male-base' || cfg.activePreset === 'female-base' || cfg.activePreset === 'female-athletic';

    container.innerHTML = `
      <div class="rg-inspector-section rg-custom-layer-inspector" data-rm-preserve="true" data-rm-always-open="true" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:7px;">3D Object Presets</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${presets.map(ps => `<button type="button" data-a3d-preset="${ps.id}" style="${btnStyle(cfg.activePreset === ps.id)}">${ps.label}</button>`).join('')}
          </div>
        </div>

        <div>
          <div style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:7px;">Environment &amp; Export</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            ${['studio', 'daylight', 'sunset'].map(env => `<button type="button" data-a3d-env="${env}" style="${btnStyle(cfg.environment === env)}">${env === 'studio' ? 'Studio' : env === 'daylight' ? 'Daylight' : 'Golden Hour'}</button>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px;">
            <label style="padding:7px 6px;border-radius:7px;font-size:10px;font-weight:600;cursor:pointer;text-align:center;background:rgba(99,102,241,0.22);border:1px solid rgba(129,140,248,0.45);color:#e0e7ff;">
              Import GLB/OBJ
              <input type="file" id="a3d-import-file" accept=".obj,.gltf,.glb" style="display:none;" />
            </label>
            <button type="button" id="a3d-export-glb" style="${btnStyle(true)}">Export .GLB</button>
            <button type="button" id="a3d-export-obj" style="${btnStyle(false)}">Export .OBJ</button>
          </div>
        </div>

        <div id="a3d-humanoid-rig-panel" style="display:${isHumanoid ? 'block' : 'none'};background:rgba(15,23,42,0.65);border:1px solid rgba(129,140,248,0.25);border-radius:10px;padding:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:11px;font-weight:700;color:#c7d2fe;text-transform:uppercase;letter-spacing:0.05em;">Rigging, Pose &amp; Anatomy</span>
            <label style="display:flex;align-items:center;gap:4px;font-size:10px;color:#94a3b8;cursor:pointer;">
              <input type="checkbox" id="a3d-show-skeleton" ${cfg.showSkeleton ? 'checked' : ''} /> Show Rig
            </label>
          </div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:8px;">
            <button type="button" data-a3d-pose="rest" style="${btnStyle(false)}">Rest</button>
            <button type="button" data-a3d-pose="relaxed" style="${btnStyle(false)}">Relaxed</button>
            <button type="button" data-a3d-pose="action" style="${btnStyle(false)}">Action</button>
            <button type="button" id="a3d-save-pose" style="padding:6px 4px;border-radius:7px;font-size:10px;font-weight:600;cursor:pointer;border:1px solid rgba(56,189,248,0.45);background:rgba(56,189,248,0.18);color:#bae6fd;">+ Save</button>
          </div>
          <div id="a3d-saved-poses-list" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;"></div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:9px;">
            ${[
              ['none', 'Static'],
              ['idle', 'Idle'],
              ['walk', 'Walk'],
              ['jog', 'Jog'],
              ['run', 'Run'],
              ['sit', 'Sit Floor'],
              ['turntable', 'Spin']
            ].map(([am, lbl]) => `<button type="button" data-a3d-anim="${am}" style="${btnStyle(cfg.animMode === am)}">${lbl}</button>`).join('')}
          </div>

          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:8px;">
            <button type="button" data-a3d-rigtab="upper" style="${btnStyle(cfg.rigTab === 'upper')}">Head/Spine</button>
            <button type="button" data-a3d-rigtab="arms" style="${btnStyle(cfg.rigTab === 'arms')}">Arms/Hands</button>
            <button type="button" data-a3d-rigtab="legs" style="${btnStyle(cfg.rigTab === 'legs')}">Hips/Legs</button>
            <button type="button" data-a3d-rigtab="body" style="${btnStyle(cfg.rigTab === 'body')}">Shape/Skin</button>
          </div>

          <div data-a3d-rigpane="upper" style="display:${cfg.rigTab === 'upper' ? 'block' : 'none'};">
            ${sliderRow('a3d-rig-headPitch', 'Head Tilt (Pitch)', -40, 40, 1, p.headPitch, '°')}
            ${sliderRow('a3d-rig-headYaw', 'Head Turn (Yaw)', -65, 65, 1, p.headYaw, '°')}
            ${sliderRow('a3d-rig-headRoll', 'Head Lean (Roll)', -30, 30, 1, p.headRoll, '°')}
            ${sliderRow('a3d-rig-spinePitch', 'Spine Bend', -30, 45, 1, p.spinePitch, '°')}
            ${sliderRow('a3d-rig-spineYaw', 'Spine Twist', -45, 45, 1, p.spineYaw, '°')}
            ${sliderRow('a3d-rig-spineRoll', 'Spine Side Lean', -25, 25, 1, p.spineRoll, '°')}
          </div>

          <div data-a3d-rigpane="arms" style="display:${cfg.rigTab === 'arms' ? 'block' : 'none'};">
            ${sliderRow('a3d-rig-lShoulderPitch', 'L Shoulder Swing', -90, 90, 1, p.lShoulderPitch, '°')}
            ${sliderRow('a3d-rig-lShoulderRoll', 'L Shoulder Raise', -30, 110, 1, p.lShoulderRoll, '°')}
            ${sliderRow('a3d-rig-lElbow', 'L Elbow Bend', 0, 130, 1, p.lElbow, '°')}
            ${sliderRow('a3d-rig-lWristPitch', 'L Wrist Flex', -60, 60, 1, p.lWristPitch, '°')}
            ${sliderRow('a3d-rig-lFingers', 'L Fingers Curl', 0, 90, 1, p.lFingers, '°')}
            ${sliderRow('a3d-rig-rShoulderPitch', 'R Shoulder Swing', -90, 90, 1, p.rShoulderPitch, '°')}
            ${sliderRow('a3d-rig-rShoulderRoll', 'R Shoulder Raise', -110, 30, 1, p.rShoulderRoll, '°')}
            ${sliderRow('a3d-rig-rElbow', 'R Elbow Bend', 0, 130, 1, p.rElbow, '°')}
            ${sliderRow('a3d-rig-rWristPitch', 'R Wrist Flex', -60, 60, 1, p.rWristPitch, '°')}
            ${sliderRow('a3d-rig-rFingers', 'R Fingers Curl', 0, 90, 1, p.rFingers, '°')}
          </div>

          <div data-a3d-rigpane="legs" style="display:${cfg.rigTab === 'legs' ? 'block' : 'none'};">
            ${sliderRow('a3d-rig-lHipPitch', 'L Hip Swing', -85, 45, 1, p.lHipPitch, '°')}
            ${sliderRow('a3d-rig-lHipRoll', 'L Hip Spread', -25, 45, 1, p.lHipRoll, '°')}
            ${sliderRow('a3d-rig-lKnee', 'L Knee Bend', 0, 130, 1, p.lKnee, '°')}
            ${sliderRow('a3d-rig-lAnkle', 'L Ankle Flex', -45, 45, 1, p.lAnkle, '°')}
            ${sliderRow('a3d-rig-rHipPitch', 'R Hip Swing', -85, 45, 1, p.rHipPitch, '°')}
            ${sliderRow('a3d-rig-rHipRoll', 'R Hip Spread', -45, 25, 1, p.rHipRoll, '°')}
            ${sliderRow('a3d-rig-rKnee', 'R Knee Bend', 0, 130, 1, p.rKnee, '°')}
            ${sliderRow('a3d-rig-rAnkle', 'R Ankle Flex', -45, 45, 1, p.rAnkle, '°')}
          </div>

          <div data-a3d-rigpane="body" style="display:${cfg.rigTab === 'body' ? 'block' : 'none'};">
            ${sliderRow('a3d-prop-height', 'Height Scale', 0.85, 1.15, 0.01, pr.height, 'x')}
            ${sliderRow('a3d-prop-shoulders', 'Shoulder Width', 0.85, 1.25, 0.01, pr.shoulders, 'x')}
            ${sliderRow('a3d-prop-chest', 'Chest / Bust', 0.85, 1.25, 0.01, pr.chest, 'x')}
            ${sliderRow('a3d-prop-waist', 'Waist Width', 0.80, 1.25, 0.01, pr.waist, 'x')}
            ${sliderRow('a3d-prop-hips', 'Hip Width', 0.85, 1.25, 0.01, pr.hips, 'x')}
            ${sliderRow('a3d-prop-bulk', 'Limb Muscle Bulk', 0.85, 1.25, 0.01, pr.bulk, 'x')}
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#cbd5e1;margin:6px 0;">
              <span>Skin Tone</span>
              <div style="display:flex;gap:4px;align-items:center;">
                ${['#f7e7dc', '#e8bda3', '#c68b59', '#7b4b2a', '#2e1c14', '#7c3aed', '#d8cfc8'].map(hex => `<button type="button" data-a3d-skin="${hex}" title="${hex}" style="width:16px;height:16px;border-radius:50%;border:1px solid rgba(255,255,255,0.35);background:${hex};cursor:pointer;"></button>`).join('')}
                <input type="color" id="a3d-skin-color" value="${cfg.skinColor}" style="width:22px;height:18px;border:none;background:transparent;cursor:pointer;" />
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:6px;">
              ${['auto', 'briefs', 'bodysuit', 'none'].map(cm => `<button type="button" data-a3d-cloth="${cm}" style="${btnStyle(cfg.clothingMode === cm)}">${cm === 'auto' ? 'Auto' : cm === 'briefs' ? 'Briefs' : cm === 'bodysuit' ? 'Suit' : 'Base'}</button>`).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#cbd5e1;margin-top:6px;">
              <span>Outfit Color</span>
              <input type="color" id="a3d-cloth-color" value="${cfg.clothingColor}" style="width:28px;height:18px;border:none;background:transparent;cursor:pointer;" />
            </div>
          </div>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;">Reference Match &amp; Measure</span>
            <span id="a3d-ref-match-badge" style="font-size:10px;font-weight:700;color:#38bdf8;font-family:monospace;">--</span>
          </div>
          <div style="background:rgba(15,23,42,0.65);border:1px solid rgba(56,189,248,0.22);border-radius:9px;padding:9px;display:flex;flex-direction:column;gap:7px;">
            <div style="display:grid;grid-template-columns:1fr auto;gap:5px;">
              <label style="padding:6px 8px;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer;text-align:center;background:rgba(56,189,248,0.16);border:1px solid rgba(56,189,248,0.38);color:#bae6fd;">
                Upload Reference Image
                <input type="file" id="a3d-ref-upload" accept="image/*" style="display:none;" />
              </label>
              <button type="button" id="a3d-ref-clear" style="padding:6px 8px;border-radius:6px;font-size:10px;font-weight:600;cursor:pointer;background:rgba(15,23,42,0.8);border:1px solid rgba(255,255,255,0.12);color:#94a3b8;">Clear</button>
            </div>
            <div id="a3d-ref-picker-wrap" style="display:none;flex-direction:column;gap:5px;">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
                <button type="button" data-a3d-pick-target="skin" style="${btnStyle(true)}">Pick → Skin</button>
                <button type="button" data-a3d-pick-target="cloth" style="${btnStyle(false)}">Pick → Outfit</button>
              </div>
              <canvas id="a3d-ref-picker-canvas" width="240" height="140" style="width:100%;height:auto;border-radius:6px;border:1px solid rgba(255,255,255,0.14);cursor:crosshair;background:#090d16;"></canvas>
              <div style="font-size:9px;color:#94a3b8;text-align:center;">Click image to sample Skin or Outfit color</div>
              <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Overlay Opacity</span><span id="a3d-val-ref-opacity">35%</span></div>
              <input type="range" id="a3d-ref-opacity" min="0" max="90" value="35" style="width:100%;accent-color:#38bdf8;" />
              <div style="display:flex;justify-content:space-between;font-size:10px;color:#cbd5e1;"><span>Overlay Scale</span><span id="a3d-val-ref-scale">100%</span></div>
              <input type="range" id="a3d-ref-scale" min="60" max="150" value="100" style="width:100%;accent-color:#38bdf8;" />
            </div>
            <div id="a3d-ref-metrics" style="display:grid;grid-template-columns:repeat(2,1fr);gap:5px;font-size:10px;color:#cbd5e1;"></div>
          </div>
        </div>

        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:700;color:#94a3b8;text-transform:uppercase;letter-spacing:0.06em;">Scene Outliner</span>
            <span id="a3d-object-count" style="font-size:10px;color:#64748b;">1 Object</span>
          </div>
          <div id="a3d-scene-hierarchy" style="display:flex;flex-direction:column;gap:4px;max-height:80px;overflow-y:auto;"></div>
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

    // Wire presets & environment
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

    // Rigging tabs
    container.querySelectorAll('[data-a3d-rigtab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-a3d-rigtab');
        if (activeState) activeState.config.rigTab = tab;
        if (data) data.rigTab = tab;
        container.querySelectorAll('[data-a3d-rigtab]').forEach(b => {
          const act = b.getAttribute('data-a3d-rigtab') === tab;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
        container.querySelectorAll('[data-a3d-rigpane]').forEach(pn => {
          pn.style.display = pn.getAttribute('data-a3d-rigpane') === tab ? 'block' : 'none';
        });
      });
    });

    const syncRigSliders = (poseObj) => {
      Object.keys(poseObj).forEach(k => {
        const inp = container.querySelector('#a3d-rig-' + k);
        const lbl = container.querySelector('#a3d-rig-' + k + '-val');
        if (inp) inp.value = poseObj[k];
        if (lbl) lbl.textContent = poseObj[k] + '°';
      });
    };

    const renderSavedPoses = () => {
      const wrap = container.querySelector('#a3d-saved-poses-list');
      if (!wrap) return;
      const saved = getSavedPosesMap();
      wrap.innerHTML = '';
      Object.keys(saved).forEach(name => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = name;
        b.style.cssText = 'padding:3px 7px;border-radius:5px;font-size:10px;cursor:pointer;background:rgba(99,102,241,0.2);border:1px solid rgba(129,140,248,0.4);color:#e0e7ff;';
        b.addEventListener('click', () => {
          if (!activeState) return;
          activeState.config.rigPose = Object.assign({}, DEFAULT_RIG_POSE, saved[name]);
          syncRigSliders(activeState.config.rigPose);
          applyRigPoseToState(0);
          showToast(`Loaded Pose "${name}"`);
        });
        wrap.appendChild(b);
      });
    };
    renderSavedPoses();

    container.querySelectorAll('[data-a3d-pose]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-a3d-pose');
        const pose = BUILTIN_POSES[key];
        if (!pose || !activeState) return;
        activeState.config.rigPose = Object.assign({}, pose);
        syncRigSliders(activeState.config.rigPose);
        applyRigPoseToState(0);
        showToast(`Applied ${key.toUpperCase()} Pose`);
      });
    });

    const savePoseBtn = container.querySelector('#a3d-save-pose');
    if (savePoseBtn) {
      savePoseBtn.addEventListener('click', () => {
        if (!activeState) return;
        const saved = getSavedPosesMap();
        const idx = Object.keys(saved).length + 1;
        const name = `Pose ${idx}`;
        saved[name] = Object.assign({}, activeState.config.rigPose);
        try { localStorage.setItem('a3d_saved_poses_v1', JSON.stringify(saved)); } catch (e) {}
        renderSavedPoses();
        showToast(`Saved "${name}"`);
      });
    }

    container.querySelectorAll('[data-a3d-anim]').forEach(btn => {
      btn.addEventListener('click', () => {
        const am = btn.getAttribute('data-a3d-anim');
        if (activeState) activeState.config.animMode = am;
        if (data) data.animMode = am;
        if (activeState && activeState.selectedObject && activeState.selectedObject.userData.mocapActions) {
          const acts = activeState.selectedObject.userData.mocapActions;
          const prev = activeState.selectedObject.userData.activeAction;
          const next = (am === 'none') ? (acts.tpose || null) : (acts[am] || acts.sambadance || acts.walk || acts.idle || Object.values(acts)[0]);
          if (next && next !== prev) {
            if (prev) prev.fadeOut(0.25);
            next.reset().fadeIn(0.25).play();
            activeState.selectedObject.userData.activeAction = next;
          } else if (!next && prev) {
            prev.stop();
            activeState.selectedObject.userData.activeAction = null;
          }
        }
        container.querySelectorAll('[data-a3d-anim]').forEach(b => {
          const act = b.getAttribute('data-a3d-anim') === am;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
      });
    });

    const skelChk = container.querySelector('#a3d-show-skeleton');
    if (skelChk) {
      skelChk.addEventListener('change', () => {
        if (!activeState) return;
        activeState.config.showSkeleton = !!skelChk.checked;
        if (activeState.selectedObject && activeState.selectedObject.userData.skeletonHelper) {
          activeState.selectedObject.userData.skeletonHelper.visible = !!skelChk.checked;
        }
      });
    }

    // Reference Match & Measure events
    let refPickTarget = 'skin';
    container.querySelectorAll('[data-a3d-pick-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        refPickTarget = btn.getAttribute('data-a3d-pick-target');
        container.querySelectorAll('[data-a3d-pick-target]').forEach(b => {
          const act = b.getAttribute('data-a3d-pick-target') === refPickTarget;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
      });
    });

    const refUpload = container.querySelector('#a3d-ref-upload');
    const refClear = container.querySelector('#a3d-ref-clear');
    const refWrap = container.querySelector('#a3d-ref-picker-wrap');
    const refCanvas = container.querySelector('#a3d-ref-picker-canvas');
    const refOp = container.querySelector('#a3d-ref-opacity');
    const refSc = container.querySelector('#a3d-ref-scale');

    const updateOverlayStyle = () => {
      const ov = document.getElementById('a3d-ref-overlay');
      if (!ov) return;
      const op = refOp ? parseFloat(refOp.value) / 100 : 0.35;
      const sc = refSc ? parseFloat(refSc.value) / 100 : 1.0;
      ov.style.opacity = String(op);
      ov.style.transform = `scale(${sc})`;
      const opLbl = container.querySelector('#a3d-val-ref-opacity');
      const scLbl = container.querySelector('#a3d-val-ref-scale');
      if (opLbl && refOp) opLbl.textContent = `${refOp.value}%`;
      if (scLbl && refSc) scLbl.textContent = `${refSc.value}%`;
    };

    if (refOp) refOp.addEventListener('input', updateOverlayStyle);
    if (refSc) refSc.addEventListener('input', updateOverlayStyle);

    if (refUpload) {
      refUpload.addEventListener('change', (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          const ov = document.getElementById('a3d-ref-overlay');
          if (ov) {
            ov.src = e.target.result;
            ov.style.display = 'block';
            updateOverlayStyle();
          }
          if (refWrap) refWrap.style.display = 'flex';
          if (refCanvas) {
            const img = new Image();
            img.onload = () => {
              const ctx = refCanvas.getContext('2d');
              ctx.clearRect(0, 0, refCanvas.width, refCanvas.height);
              const ratio = Math.min(refCanvas.width / img.width, refCanvas.height / img.height);
              const dw = img.width * ratio, dh = img.height * ratio;
              ctx.drawImage(img, (refCanvas.width - dw) / 2, (refCanvas.height - dh) / 2, dw, dh);
            };
            img.src = e.target.result;
          }
          showToast('Reference Image Loaded');
        };
        reader.readAsDataURL(file);
        ev.target.value = '';
      });
    }

    if (refClear) {
      refClear.addEventListener('click', () => {
        const ov = document.getElementById('a3d-ref-overlay');
        if (ov) { ov.src = ''; ov.style.display = 'none'; }
        if (refWrap) refWrap.style.display = 'none';
      });
    }

    if (refCanvas) {
      refCanvas.addEventListener('click', (ev) => {
        const rect = refCanvas.getBoundingClientRect();
        const x = Math.floor(((ev.clientX - rect.left) / rect.width) * refCanvas.width);
        const y = Math.floor(((ev.clientY - rect.top) / rect.height) * refCanvas.height);
        const pxData = refCanvas.getContext('2d').getImageData(x, y, 1, 1).data;
        const hex = '#' + [pxData[0], pxData[1], pxData[2]].map(v => v.toString(16).padStart(2, '0')).join('');
        if (!activeState) return;
        if (refPickTarget === 'cloth') {
          activeState.config.clothingColor = hex;
          const cp = container.querySelector('#a3d-cloth-color');
          if (cp) cp.value = hex;
          showToast(`Sampled Outfit ${hex}`);
        } else {
          activeState.config.skinColor = hex;
          const sp = container.querySelector('#a3d-skin-color');
          if (sp) sp.value = hex;
          showToast(`Sampled Skin ${hex}`);
        }
        updateHumanoidSkinAndClothing(activeState.selectedObject, activeState.config);
      });
    }

    // Wire all joint sliders
    Object.keys(DEFAULT_RIG_POSE).forEach(k => {
      const inp = container.querySelector('#a3d-rig-' + k);
      const lbl = container.querySelector('#a3d-rig-' + k + '-val');
      if (inp) {
        inp.addEventListener('input', () => {
          const v = parseFloat(inp.value);
          if (activeState) activeState.config.rigPose[k] = v;
          if (lbl) lbl.textContent = `${v}°`;
          applyRigPoseToState(0);
        });
      }
    });

    // Wire proportion sliders
    Object.keys(DEFAULT_PROPORTIONS).forEach(k => {
      const inp = container.querySelector('#a3d-prop-' + k);
      const lbl = container.querySelector('#a3d-prop-' + k + '-val');
      if (inp) {
        inp.addEventListener('input', () => {
          const v = parseFloat(inp.value);
          if (activeState) activeState.config.proportions[k] = v;
          if (lbl) lbl.textContent = `${v.toFixed(2)}x`;
          applyProportionsToState();
          updateReferenceMetrics();
        });
      }
    });

    // Skin & Clothing
    const skinPicker = container.querySelector('#a3d-skin-color');
    container.querySelectorAll('[data-a3d-skin]').forEach(sw => {
      sw.addEventListener('click', () => {
        const hex = sw.getAttribute('data-a3d-skin');
        if (skinPicker) skinPicker.value = hex;
        if (activeState) {
          activeState.config.skinColor = hex;
          updateHumanoidSkinAndClothing(activeState.selectedObject, activeState.config);
        }
      });
    });
    if (skinPicker) {
      skinPicker.addEventListener('input', () => {
        if (activeState) {
          activeState.config.skinColor = skinPicker.value;
          updateHumanoidSkinAndClothing(activeState.selectedObject, activeState.config);
        }
      });
    }

    container.querySelectorAll('[data-a3d-cloth]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cm = btn.getAttribute('data-a3d-cloth');
        if (activeState) {
          activeState.config.clothingMode = cm;
          updateHumanoidSkinAndClothing(activeState.selectedObject, activeState.config);
        }
        container.querySelectorAll('[data-a3d-cloth]').forEach(b => {
          const act = b.getAttribute('data-a3d-cloth') === cm;
          b.style.background = act ? 'rgba(99,102,241,0.35)' : 'rgba(15,23,42,0.75)';
          b.style.borderColor = act ? '#818cf8' : 'rgba(255,255,255,0.1)';
          b.style.color = act ? '#fff' : '#cbd5e1';
        });
      });
    });

    const clothPicker = container.querySelector('#a3d-cloth-color');
    if (clothPicker) {
      clothPicker.addEventListener('input', () => {
        if (activeState) {
          activeState.config.clothingColor = clothPicker.value;
          updateHumanoidSkinAndClothing(activeState.selectedObject, activeState.config);
        }
      });
    }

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
        if (activeState.selectedObject.userData && activeState.selectedObject.userData.skeletonHelper) {
          activeState.scene.remove(activeState.selectedObject.userData.skeletonHelper);
        }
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
        activeState.config.matRoughness = rghEl ? parseFloat(rghEl.value) : 0.46;
        activeState.config.matMetalness = metEl ? parseFloat(metEl.value) : 0.02;
        activeState.config.matBump = bmpEl ? parseFloat(bmpEl.value) : 0.008;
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
              if (child.isMesh && child.material && child.name !== 'high-poly') {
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

    const exportGlbBtn = container.querySelector('#a3d-export-glb');
    if (exportGlbBtn) {
      exportGlbBtn.addEventListener('click', () => {
        if (!activeState || !activeState.selectedObject) { showToast('Select an object first'); return; }
        if (!global.THREE || !global.THREE.GLTFExporter) { showToast('GLTFExporter not available'); return; }
        try {
          new global.THREE.GLTFExporter().parse(
            activeState.selectedObject,
            (result) => {
              const blob = new Blob([result], { type: 'model/gltf-binary' });
              const link = document.createElement('a');
              link.href = URL.createObjectURL(blob);
              link.download = `${activeState.selectedObject.name.replace(/\s+/g, '_')}.glb`;
              link.click();
              showToast('Exported Rigged .GLB');
            },
            { binary: true }
          );
        } catch (err) {
          showToast('GLB Export failed');
        }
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
