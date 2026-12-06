/**
 * Photorealistic 3D Paper Currency Stack Animation Engine
 * Replicating high-stakes financial documentary standards (Magnates Media, James Jani, Vox)
 * 
 * Features:
 * 1. 3D Material & Mesh Pipeline:
 *    - Photorealistic 3D currency bundles ($100 US Dollar bill stacks with paper belly bands)
 *    - Multi-face texturing: Authentic 1996/2000s Benjamin Franklin $100 front face,
 *      hundreds of individual layered paper bill leaf edges on all sides, aged paper fibers
 *    - Kraft paper belly bands stamped "TEN THOUSAND" / "$10,000" with specular reflectivity
 *    - Normal/bump maps for paper micro-creases, ink depth, and layered edge striations
 * 
 * 2. Animation & Physics System:
 *    - Stacking physics: Bundles rapidly drop/stack upward with physical easing,
 *      mass inertia, micro-compression bounce, and organic settling tilt
 *    - Micro-animations: Paper leaf flutter, subtle stack vibration
 *    - Keyframable macro camera pan/tilt drift with simulated f/2.8 depth-of-field lens blur
 *    - Full interactive OrbitControls (drag to tilt/orbit in 3D, wheel to zoom)
 * 
 * 3. Atmospheric Environment & Optics:
 *    - Dark textured vault steel surface with directional brushed sheen & contact shadows
 *    - Directional top-down spotlight with soft edge vignette falloff
 *    - Specular rim light along bill edges and band seams
 *    - Volumetric floating dust motes with organic 3D Brownian drift
 */
(function() {
  'use strict';

  const TEMPLATE_ID = 'money-stack';

  // Fictional specimen currency packs keep the template safe to ship while
  // still giving each currency its own proportions, palette and artwork.
  const CURRENCY_PROFILES = {
    usd: {
      label: 'US Dollar', symbol: '$', defaultDenomination: '100', unit: 'DOLLARS',
      paper: '#e5ecd9', ink: '#123626', accent: '#327e9d', shadow: '#8ea17a', aspect: 2.35,
      issuer: 'UNITED STATES', noteLabel: 'TREASURY SPECIMEN NOTE', portraitLabel: 'LIBERTY HOUSE',
      sealLabel: 'FEDERAL SEAL', mark: 'US', serialPrefix: 'US-PROP'
    },
    eur: {
      label: 'Euro', symbol: '€', defaultDenomination: '100', unit: 'EUROS',
      paper: '#b5d6c2', ink: '#0d4a40', accent: '#c48a2c', shadow: '#7fa190', aspect: 2.30,
      issuer: 'EUROPEAN UNION', noteLabel: 'EURO SPECIMEN NOTE', portraitLabel: 'ARCHWAY SERIES',
      sealLabel: 'EURO SEAL', mark: 'EU', serialPrefix: 'EU-PROP'
    },
    gbp: {
      label: 'British Pound', symbol: '£', defaultDenomination: '50', unit: 'POUNDS',
      paper: '#cbb6dc', ink: '#3a2059', accent: '#b3466d', shadow: '#947ca8', aspect: 2.05,
      issuer: 'UNITED KINGDOM', noteLabel: 'STERLING SPECIMEN NOTE', portraitLabel: 'CROWN HOUSE',
      sealLabel: 'STERLING SEAL', mark: 'UK', serialPrefix: 'GB-PROP'
    },
    jpy: {
      label: 'Japanese Yen', symbol: '¥', defaultDenomination: '10000', unit: 'YEN',
      paper: '#dfd1ad', ink: '#593729', accent: '#a66838', shadow: '#a69271', aspect: 1.95,
      issuer: 'JAPAN', noteLabel: 'YEN SPECIMEN NOTE', portraitLabel: 'ARCHIVE SERIES',
      sealLabel: 'JAPAN SEAL', mark: 'JP', serialPrefix: 'JP-PROP'
    },
    cny: {
      label: 'Chinese Yuan', symbol: '¥', defaultDenomination: '100', unit: 'YUAN',
      paper: '#e6a8ae', ink: '#7a192c', accent: '#c9384d', shadow: '#b56e78', aspect: 2.15,
      issuer: 'CHINA', noteLabel: 'YUAN SPECIMEN NOTE', portraitLabel: 'RED GATE SERIES',
      sealLabel: 'YUAN SEAL', mark: 'CN', serialPrefix: 'CN-PROP'
    },
    chf: {
      label: 'Swiss Franc', symbol: 'CHF', defaultDenomination: '100', unit: 'FRANCS',
      paper: '#c5cde0', ink: '#243a61', accent: '#9c436b', shadow: '#8c96ad', aspect: 1.80,
      issuer: 'SWITZERLAND', noteLabel: 'FRANC SPECIMEN NOTE', portraitLabel: 'ALPINE SERIES',
      sealLabel: 'SWISS SEAL', mark: 'CH', serialPrefix: 'CH-PROP'
    }
  };
  const MIXED_CURRENCY_ORDER = ['usd', 'eur', 'cny', 'gbp', 'jpy'];

  function getCurrencyProfile(data) {
    const aliases = {
      usd_100: 'usd', usd_new: 'usd', euro_500: 'eur', gbp_50: 'gbp'
    };
    const key = aliases[data.currencyStyle] || data.currencyStyle || 'usd';
    return CURRENCY_PROFILES[key] || CURRENCY_PROFILES.usd;
  }

  function clamp01(value, fallback) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : fallback;
  }

  // Default Configuration matching documentary reference
  const DEFAULT_CONFIG = {
    // Currency & Bundle Specs
    renderStyle: 'Generated PBR bundles',
    stackBackdrop: 'Studio charcoal',
    billsPerBundle: 100,
    stackCount: 3,             // 3 bundles stacked as in reference (configurable 1 - 5)
    currencyStyle: 'usd',       // usd, eur, gbp, jpy, cny, chf
    denomination: '100',        // Display denomination for the selected pack
    bandStamp: 'TEN THOUSAND', // 'TEN THOUSAND', '$10,000', '$100,000', 'FEDERAL RESERVE'
    bandColor: '#cfb284',      // Tan kraft paper band
    agedPaperTone: '#eae5d4',  // Vintage linen-cotton banknote tone
    bundleThickness: 12.0,     // mm thickness (~100 crisp bills)
    billLayerDetail: 82,       // Backwards-compatible edge-detail value
    paperTextureDetail: 82,    // % detail for paper grain and edge striations
    paperWear: 18,              // % natural variation and scuffing
    paperRoughness: 0.82,       // Matte paper response under cinematic lights

    // Animation & Physics
    animMode: 'drop_settle',   // 'drop_settle' (default), 'rapid_stack', 'macro_drift'
    dropSpeed: 1.15,           // Speed multiplier
    bounceStrength: 1.25,      // Compression & rebound physics intensity
    settleOrganicTilt: true,   // Natural micro-rotation on stacked bundles
    macroDriftEnabled: true,   // Subtle continuous camera drift
    billFlutterEnabled: true,  // Micro-vibration / paper flutter

    // Camera & Lens Rig
    cameraPreset: 'macro_35',  // 'macro_35' (default low-angle), 'iso_45', 'surveillance'
    cameraPitch: 32.0,         // Degrees low-angle tilt
    cameraYaw: -28.0,          // Degrees horizontal angle
    cameraDistance: 310,       // Intimate macro distance (~50% viewport coverage)
    dofBlur: 0.85,             // f/2.8 lens blur simulation
    fov: 34,                   // Telephoto macro lens (avoid wide-angle warping)

    // Atmospheric Environment & Lighting
    surfaceType: 'vault_steel', // 'vault_steel', 'mahogany', 'tactical_grid', 'obsidian'
    spotlightIntensity: 1.85,
    spotlightColor: '#fff8eb',
    rimLightIntensity: 1.35,
    rimLightColor: '#7dd3fc',
    warmRimIntensity: 0.85,
    warmRimColor: '#fdba74',
    enableDustMotes: true,
    dustMoteCount: 140,
    dustSpeed: 1.0,
    vignetteDepth: 0.72,

    // Runtime state
    duration: 5.0
  };

  let moneyScene = null;
  let moneyCamera = null;
  let moneyRenderer = null;
  let moneyAnimFrame = null;
  let moneyControls = null;
  let moneyGroup = null;
  let bundleMeshes = [];
  let photoStackSprite = null;
  let photoStackTexture = null;
  let tableMesh = null;
  let shadowMesh = null;
  let dustParticles = null;
  let dustPositions = null;
  let dustVelocities = null;
  let spotLight = null;
  let dirRimLight = null;
  let warmRimLight = null;
  let ambientLight = null;

  let animClock = 0;
  let lastTimestamp = 0;
  let isManualScrub = false;
  let manualT = 0;

  // Cached generated canvas textures
  const textureCache = new Map();

  /**
   * Generates a high-res fictional specimen banknote face. The packs are
   * intentionally original artwork rather than scans of legal tender.
   */
  function generateBanknoteTexture(data) {
    const profile = getCurrencyProfile(data);
    const denomination = String(data.denomination || profile.defaultDenomination);
    const paperTone = data.agedPaperTone && data.agedPaperTone !== '#eae5d4' ? data.agedPaperTone : profile.paper;
    const detail = Math.round(clamp01((data.paperTextureDetail ?? data.billLayerDetail ?? 82) / 100, 0.82) * 100);
    const wear = Math.round(clamp01((data.paperWear ?? 18) / 100, 0.18) * 100);
    const key = `bill_${profile.label}_${denomination}_${paperTone}_${detail}_${wear}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const cv = document.createElement('canvas');
    cv.width = 1200;
    cv.height = 512;
    const ctx = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;

    // 1. Aged Banknote Fiber Base (Cotton/Linen Parchment)
    ctx.fillStyle = paperTone;
    ctx.fillRect(0, 0, w, h);

    // Subtle paper grain & tonal gradient
    const paperGrad = ctx.createLinearGradient(0, 0, w, h);
    paperGrad.addColorStop(0, 'rgba(255, 255, 255, 0.15)');
    paperGrad.addColorStop(0.5, 'rgba(235, 230, 215, 0.05)');
    paperGrad.addColorStop(1, 'rgba(210, 200, 180, 0.22)');
    ctx.fillStyle = paperGrad;
    ctx.fillRect(0, 0, w, h);

    if (profile === CURRENCY_PROFILES.usd && denomination === '100') {
      const ribbon = ctx.createLinearGradient(w * .59, 0, w * .66, 0);
      ribbon.addColorStop(0, '#8dcbdf');
      ribbon.addColorStop(.5, '#328bb7');
      ribbon.addColorStop(1, '#86c8df');
      ctx.fillStyle = ribbon;
      ctx.fillRect(w * .59, h * .05, w * .052, h * .9);
    }

    // Micro paper fibers noise
    const imgData = ctx.getImageData(0, 0, w, h);
    const pix = imgData.data;
    for (let i = 0; i < pix.length; i += 4) {
      const n = (Math.random() - 0.5) * (8 + wear * 0.22);
      pix[i] = Math.min(255, Math.max(0, pix[i] + n));
      pix[i+1] = Math.min(255, Math.max(0, pix[i+1] + n));
      pix[i+2] = Math.min(255, Math.max(0, pix[i+2] + n));
    }
    ctx.putImageData(imgData, 0, 0);

    // 2. Ornate Engraved Guilloche Border Frame
    const pad = 16;
    ctx.strokeStyle = profile.ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Double lace border
    ctx.lineWidth = 1.2;
    ctx.strokeRect(pad + 8, pad + 8, w - pad * 2 - 16, h - pad * 2 - 16);

    // Guilloche corner flourishes
    const cornerSize = 44;
    function drawCornerLace(cx, cy, rx, ry) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = profile.accent;
      ctx.lineWidth = 0.8;
      for (let r = 6; r < cornerSize; r += 4) {
        ctx.beginPath();
        ctx.arc(rx ? -r : r, ry ? -r : r, r, 0, Math.PI / 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawCornerLace(pad + 8, pad + 8, false, false);
    drawCornerLace(w - pad - 8, pad + 8, true, false);
    drawCornerLace(pad + 8, h - pad - 8, false, true);
    drawCornerLace(w - pad - 8, h - pad - 8, true, true);

    // Fine fine geometric lathe waves along top and bottom
    ctx.strokeStyle = `${profile.accent}99`;
    ctx.lineWidth = 0.6;
    for (let y = pad + 12; y <= pad + 24; y += 3) {
      ctx.beginPath();
      ctx.moveTo(pad + 50, y);
      for (let x = pad + 50; x < w - pad - 50; x += 12) {
        ctx.quadraticCurveTo(x + 6, y + (x % 24 === 0 ? 2 : -2), x + 12, y);
      }
      ctx.stroke();
    }
    for (let y = h - pad - 24; y <= h - pad - 12; y += 3) {
      ctx.beginPath();
      ctx.moveTo(pad + 50, y);
      for (let x = pad + 50; x < w - pad - 50; x += 12) {
        ctx.quadraticCurveTo(x + 6, y + (x % 24 === 0 ? 2 : -2), x + 12, y);
      }
      ctx.stroke();
    }

    // 3. Central engraved specimen emblem
    const ovalX = w * 0.46;
    const ovalY = h * 0.50;
    const ovalR1 = 150;
    const ovalR2 = 195;

    // Portrait background shading
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ovalX, ovalY, ovalR1, ovalR2, 0, 0, Math.PI * 2);
    ctx.clip();

    const portraitGrad = ctx.createRadialGradient(ovalX, ovalY - 20, 30, ovalX, ovalY, ovalR2);
    portraitGrad.addColorStop(0, profile.paper);
    portraitGrad.addColorStop(0.7, profile.shadow);
    portraitGrad.addColorStop(1, profile.ink);
    ctx.fillStyle = portraitGrad;
    ctx.fillRect(ovalX - ovalR1, ovalY - ovalR2, ovalR1 * 2, ovalR2 * 2);

    // Engraved cross-hatching texture in portrait vignette
    ctx.strokeStyle = `${profile.ink}66`;
    ctx.lineWidth = 0.75;
    for (let lx = ovalX - ovalR1; lx < ovalX + ovalR1; lx += 4) {
      ctx.beginPath();
      ctx.moveTo(lx, ovalY - ovalR2);
      ctx.lineTo(lx + 40, ovalY + ovalR2);
      ctx.stroke();
    }

    // Stylized silhouette & engraving of Benjamin Franklin
    // Shoulders
    ctx.fillStyle = profile.ink;
    ctx.beginPath();
    ctx.ellipse(ovalX + 8, ovalY + 130, 115, 85, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    // Coat cravat / collar
    ctx.fillStyle = profile.paper;
    ctx.beginPath();
    ctx.moveTo(ovalX + 8, ovalY + 65);
    ctx.lineTo(ovalX - 12, ovalY + 115);
    ctx.lineTo(ovalX + 28, ovalY + 115);
    ctx.closePath();
    ctx.fill();

    // Head / Face
    ctx.fillStyle = profile.shadow;
    ctx.beginPath();
    ctx.ellipse(ovalX + 6, ovalY - 12, 58, 72, 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Hair flowing back
    ctx.fillStyle = profile.accent;
    ctx.beginPath();
    ctx.ellipse(ovalX - 34, ovalY - 8, 38, 62, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(ovalX + 44, ovalY - 8, 30, 58, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Facial features & deep shadow engraving
    ctx.strokeStyle = profile.ink;
    ctx.lineWidth = 1.5;
    // Eyebrows & eyes
    ctx.beginPath();
    ctx.arc(ovalX - 8, ovalY - 26, 12, 0.2, Math.PI - 0.2, true);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ovalX + 26, ovalY - 26, 12, 0.2, Math.PI - 0.2, true);
    ctx.stroke();
    // Nose bridge
    ctx.beginPath();
    ctx.moveTo(ovalX + 8, ovalY - 24);
    ctx.lineTo(ovalX + 11, ovalY);
    ctx.lineTo(ovalX + 4, ovalY + 4);
    ctx.stroke();
    // Mouth
    ctx.beginPath();
    ctx.moveTo(ovalX - 4, ovalY + 22);
    ctx.quadraticCurveTo(ovalX + 10, ovalY + 24, ovalX + 24, ovalY + 21);
    ctx.stroke();
    // Glasses / Franklin cheekbone contour
    ctx.strokeStyle = `${profile.ink}73`;
    ctx.lineWidth = 1.0;
    ctx.strokeRect(ovalX - 18, ovalY - 32, 22, 16);
    ctx.strokeRect(ovalX + 16, ovalY - 32, 22, 16);

    ctx.restore();

    // Oval engraved border ring
    ctx.strokeStyle = profile.ink;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(ovalX, ovalY, ovalR1, ovalR2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = profile.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(ovalX, ovalY, ovalR1 + 5, ovalR2 + 5, 0, 0, Math.PI * 2);
    ctx.stroke();

    // "FRANKLIN" nameplate banner below portrait
    ctx.fillStyle = profile.ink;
    ctx.fillRect(ovalX - 48, ovalY + ovalR2 - 18, 96, 14);
    ctx.fillStyle = profile.paper;
    ctx.font = 'bold 10px "Times New Roman", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(profile.portraitLabel, ovalX, ovalY + ovalR2 - 7);

    // 4. Federal Bank Titles & Typographic Elements
    ctx.textAlign = 'center';
    ctx.fillStyle = profile.ink;
    ctx.font = 'bold 12px "Times New Roman", Georgia, serif';
    ctx.letterSpacing = '1.8px';
    ctx.fillText(profile.noteLabel, w * 0.46, pad + 38);

    ctx.font = '900 24px "Times New Roman", Georgia, serif';
    ctx.fillText(profile.issuer, w * 0.46, pad + 68);

    ctx.font = 'bold 10px monospace';
    ctx.fillStyle = profile.accent;
    ctx.fillText('FICTIONAL PROP CURRENCY // NOT LEGAL TENDER', w * 0.46, h - pad - 32);

    ctx.font = '900 19px "Times New Roman", Georgia, serif';
    ctx.fillStyle = profile.ink;
    ctx.fillText(`${profile.symbol}${denomination} ${profile.unit}`, w * 0.46, h - pad - 12);

    // 5. Huge Numeric "100" Indicators
    // Top Left
    ctx.textAlign = 'left';
    ctx.font = '900 46px "Times New Roman", Georgia, serif';
    ctx.fillStyle = profile.ink;
    ctx.fillText(`${profile.symbol}${denomination}`, pad + 32, pad + 64);

    // Bottom Right (Color shifting green/gold OVI style)
    ctx.textAlign = 'right';
    const oviGrad = ctx.createLinearGradient(w - pad - 120, h - pad - 30, w - pad - 20, h - pad - 10);
    oviGrad.addColorStop(0, profile.ink);
    oviGrad.addColorStop(0.6, profile.accent);
    oviGrad.addColorStop(1, profile.shadow);
    ctx.fillStyle = oviGrad;
    ctx.font = '900 58px "Times New Roman", Georgia, serif';
    ctx.fillText(`${profile.symbol}${denomination}`, w - pad - 36, h - pad - 32);

    // Top Right Numeric 100
    ctx.fillStyle = profile.ink;
    ctx.font = '900 38px "Times New Roman", Georgia, serif';
    ctx.fillText(`${profile.symbol}${denomination}`, w - pad - 42, pad + 60);

    // Bottom Left Numeric 100
    ctx.textAlign = 'left';
    ctx.font = '900 38px "Times New Roman", Georgia, serif';
    ctx.fillText(`${profile.symbol}${denomination}`, pad + 32, h - pad - 34);

    // 6. Serial Numbers in Authentic Federal Reserve Green Ink
    ctx.fillStyle = profile.accent;
    ctx.font = 'bold 20px "Courier New", Courier, monospace';
    ctx.letterSpacing = '1px';
    // Top-left serial
    ctx.fillText(`${profile.serialPrefix} 90049531`, pad + 78, pad + 116);
    // Bottom-right serial
    ctx.fillText(`${profile.serialPrefix} 90049531`, w * 0.64, h - pad - 68);

    // District Seal & Federal Reserve Indicator "B2"
    // Left Federal Reserve Black Seal
    const sealX = w * 0.22;
    const sealY = h * 0.50;
    ctx.strokeStyle = profile.ink;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sealX, sealY, 38, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '900 34px "Times New Roman", serif';
    ctx.fillStyle = profile.ink;
    ctx.fillText(profile.mark, sealX, sealY + 12);

    ctx.font = 'bold 8px monospace';
    ctx.fillText(profile.issuer, sealX, sealY - 18);
    ctx.fillText(profile.sealLabel, sealX, sealY + 28);

    // Large "B2" District Marker
    ctx.font = '900 32px "Times New Roman", serif';
    ctx.fillText(profile.mark, pad + 95, pad + 158);

    // Right Green Treasury Seal
    const tSealX = w * 0.73;
    const tSealY = h * 0.44;
    ctx.strokeStyle = profile.accent;
    ctx.fillStyle = profile.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(tSealX, tSealY, 36, 0, Math.PI * 2);
    ctx.stroke();

    // Toothed gear rim around treasury seal
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
      const tx = tSealX + Math.cos(a) * 36;
      const ty = tSealY + Math.sin(a) * 36;
      ctx.fillRect(tx - 2, ty - 2, 4, 4);
    }

    ctx.font = 'bold 9px monospace';
    ctx.fillText(profile.sealLabel, tSealX, tSealY - 6);
    ctx.fillText('SPECIMEN', tSealX, tSealY + 12);

    // Subtle Aging & Crease Line Pass (mix-blend-mode look)
    ctx.strokeStyle = 'rgba(70, 60, 40, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.48, 0);
    ctx.lineTo(w * 0.49, h);
    ctx.stroke();

    textureCache.set(key, cv);
    return cv;
  }

  /**
   * Generates photorealistic Banknote Layered Paper Edge Texture
   * Hundreds of thin horizontal striations showing genuine bill-stack thickness
   */
  function generateEdgeTexture(data) {
    const profile = getCurrencyProfile(data);
    const detail = Math.round(clamp01((data.paperTextureDetail ?? data.billLayerDetail ?? 82) / 100, 0.82) * 100);
    const wear = Math.round(clamp01((data.paperWear ?? 18) / 100, 0.18) * 100);
    const key = `edge_${profile.label}_${detail}_${wear}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;

    // Base tone of compressed aged currency paper edges
    ctx.fillStyle = profile.paper;
    ctx.fillRect(0, 0, w, h);

    // Gradient shading across height (darker at bottom crease, brighter where spotlight hits)
    const edgeGrad = ctx.createLinearGradient(0, 0, 0, h);
    edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    edgeGrad.addColorStop(0.3, 'rgba(235, 230, 215, 0.1)');
    edgeGrad.addColorStop(0.85, 'rgba(195, 185, 165, 0.35)');
    edgeGrad.addColorStop(1, 'rgba(140, 130, 110, 0.65)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, w, h);

    // Individual bill paper leaf striations (approx 100 - 150 leaves)
    const leafCount = Math.max(32, Math.round(35 + detail * 1.35));
    for (let i = 0; i < leafCount; i++) {
      const y = (i / leafCount) * h;
      const isShadowLine = (i % 2 === 0);
      const alpha = isShadowLine
        ? (0.18 + Math.random() * (0.22 + wear * 0.004))
        : (0.10 + Math.random() * (0.18 + wear * 0.002));
      
      ctx.strokeStyle = isShadowLine 
        ? `${profile.ink}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`
        : `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = isShadowLine ? 1.0 : 0.8;

      ctx.beginPath();
      ctx.moveTo(0, y);
      // Slight organic wave across the width (bills aren't laser-milled metal)
      for (let x = 0; x < w; x += 32) {
        const jitter = (Math.random() - 0.5) * (0.35 + wear * 0.018);
        ctx.lineTo(x, y + jitter);
      }
      ctx.stroke();
    }

    // Occasional micro-creases & slightly uneven sheet corners
    ctx.fillStyle = `${profile.ink}33`;
    for (let i = 0; i < Math.round(8 + wear * 0.45); i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      ctx.fillRect(rx, ry, 1 + Math.random() * 3, 2 + Math.random() * 6);
    }

    // Subtle green ink bleed along the far left and right edges (from border guilloche)
    const inkBleed = ctx.createLinearGradient(0, 0, 80, 0);
    inkBleed.addColorStop(0, `${profile.accent}52`);
    inkBleed.addColorStop(1, `${profile.accent}00`);
    ctx.fillStyle = inkBleed;
    ctx.fillRect(0, 0, 80, h);

    const inkBleedR = ctx.createLinearGradient(w - 80, 0, w, 0);
    inkBleedR.addColorStop(0, `${profile.accent}00`);
    inkBleedR.addColorStop(1, `${profile.accent}52`);
    ctx.fillStyle = inkBleedR;
    ctx.fillRect(w - 80, 0, 80, h);

    textureCache.set(key, cv);
    return cv;
  }

  /**
   * Generates Kraft Paper Belly Band Strap Texture
   * Authentic Federal Reserve Currency Strap stamped "TEN THOUSAND" / "$10,000"
   */
  function generateBandTexture(data) {
    const stampText = data.bandStamp || 'TEN THOUSAND';
    const profile = getCurrencyProfile(data);
    const denomination = String(data.denomination || profile.defaultDenomination);
    const key = `band_${profile.label}_${stampText}_${denomination}_${data.bandColor || '#cfb284'}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 512;
    const ctx = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;

    // Kraft paper band tone
    ctx.fillStyle = data.bandColor || '#cfb284';
    ctx.fillRect(0, 0, w, h);

    // Paper grain
    const bandGrad = ctx.createLinearGradient(0, 0, w, 0);
    bandGrad.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
    bandGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.06)');
    bandGrad.addColorStop(1, 'rgba(255, 255, 255, 0.18)');
    ctx.fillStyle = bandGrad;
    ctx.fillRect(0, 0, w, h);

    // Gold / Brown border stripes along band edges
    ctx.fillStyle = '#6b4f2c';
    ctx.fillRect(0, 16, w, 6);
    ctx.fillRect(0, h - 22, w, 6);

    ctx.fillStyle = '#a6824b';
    ctx.fillRect(0, 24, w, 2);
    ctx.fillRect(0, h - 26, w, 2);

    // Large Bold Stamp "TEN THOUSAND"
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Top Header: $100 x 100
    ctx.fillStyle = '#3a2712';
    ctx.font = '800 22px "Inter", -apple-system, sans-serif';
    ctx.fillText(`${profile.symbol}${denomination} x 100`, 0, -44);

    // Main Stamp Text
    ctx.font = '900 32px "Impact", "Arial Black", sans-serif';
    ctx.fillText(stampText.toUpperCase(), 0, -4);

    // Barcode & Federal Reserve Serial
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = profile.ink;
    ctx.fillText(`${profile.mark} SERIES // 100 NOTES`, 0, 32);

    // Barcode lines
    const barW = 160;
    const startX = -barW / 2;
    const barY = 48;
    for (let x = 0; x < barW; x += 4) {
      if (Math.sin(x * 1.5) > -0.2) {
        ctx.fillRect(startX + x, barY, 2.5, 18);
      }
    }

    ctx.restore();

    textureCache.set(key, cv);
    return cv;
  }

  /**
   * Procedural grayscale maps keep the prop currency matte and tactile even
   * when no external image assets are available.
   */
  function generatePaperMap(data, type) {
    const profile = getCurrencyProfile(data);
    const detail = Math.round(clamp01((data.paperTextureDetail ?? data.billLayerDetail ?? 82) / 100, 0.82) * 100);
    const wear = Math.round(clamp01((data.paperWear ?? 18) / 100, 0.18) * 100);
    const key = `paper_${type}_${profile.label}_${detail}_${wear}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const base = type === 'roughness' ? 188 : 128;
    ctx.fillStyle = `rgb(${base},${base},${base})`;
    ctx.fillRect(0, 0, cv.width, cv.height);

    const grainCount = Math.round(700 + detail * 10 + wear * 4);
    for (let i = 0; i < grainCount; i++) {
      const x = Math.random() * cv.width;
      const y = Math.random() * cv.height;
      const length = 1 + Math.random() * (type === 'roughness' ? 6 : 3);
      const delta = (Math.random() - 0.5) * (type === 'roughness' ? 36 : 68);
      const value = Math.max(0, Math.min(255, base + delta));
      ctx.strokeStyle = `rgba(${value},${value},${value},${0.12 + Math.random() * 0.35})`;
      ctx.lineWidth = type === 'roughness' ? 0.8 : 0.55;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + length, y + (Math.random() - 0.5) * 1.5);
      ctx.stroke();
    }

    textureCache.set(key, cv);
    return cv;
  }

  /**
   * Generates Dark Brushed Vault Steel / Slate Table Texture
   * Matches the high-stakes financial documentary table in Image 2
   */
  function generateVaultSteelTexture(data) {
    const key = `vault_steel_${data.surfaceType || 'vault_steel'}`;
    if (textureCache.has(key)) return textureCache.get(key);

    const cv = document.createElement('canvas');
    cv.width = 1024;
    cv.height = 1024;
    const ctx = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;

    if (data.surfaceType === 'mahogany') {
      // Dark mahogany wood table
      ctx.fillStyle = '#180e0a';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(74, 38, 22, 0.35)';
      for (let y = 0; y < h; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + (Math.sin(y * 0.05) * 8));
        ctx.stroke();
      }
    } else if (data.surfaceType === 'tactical_grid') {
      // Dark tactical grid
      ctx.fillStyle = '#060a12';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    } else {
      // Dark Brushed Vault Steel (Default - matching Image 2)
      ctx.fillStyle = '#11161d';
      ctx.fillRect(0, 0, w, h);

      // Anisotropic brushed metal scratches (subtle horizontal streaks)
      ctx.lineWidth = 0.75;
      for (let i = 0; i < 2400; i++) {
        const y = Math.random() * h;
        const x = Math.random() * (w - 200);
        const len = 80 + Math.random() * 240;
        const alpha = 0.02 + Math.random() * 0.06;
        ctx.strokeStyle = `rgba(180, 205, 230, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y + (Math.random() - 0.5) * 1.5);
        ctx.stroke();
      }
    }

    // Heavy Circular Vignette (darkens corners)
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.65);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
    vignette.addColorStop(0.65, 'rgba(4, 7, 12, 0.45)');
    vignette.addColorStop(1, 'rgba(2, 4, 8, 0.92)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    textureCache.set(key, cv);
    return cv;
  }

  /**
   * Initializes the Three.js 3D Money Stack Scene
   */
  window.initMoneyStack3DScene = function(container, customData) {
    if (!container) return;
    cleanupMoneyStack3DScene();

    const data = Object.assign({}, DEFAULT_CONFIG, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : null), customData || {});

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 450;

    // 1. Scene & Camera Setup
    moneyScene = new THREE.Scene();
    const transparent = data.stackBackdrop === 'Transparent overlay';
    moneyScene.background = transparent ? null : new THREE.Color(data.stackBackdrop === 'Vault steel' ? 0x05080c : 0x202622);
    const stageInner = container.closest('#customizer-stage-inner');
    if (stageInner) stageInner.style.background = transparent ? 'transparent' : '#202622';
    const plate = stageInner?.querySelector('#money-stack-plate-bg');
    if (plate) plate.hidden = transparent;
    moneyScene.fog = new THREE.FogExp2(0x05080c, 0.0022);

    moneyCamera = new THREE.PerspectiveCamera(data.fov || 34, width / height, 1, 2500);
    applyCameraPreset(data);

    // 2. WebGL Renderer with High-Precision ACES Filmic Tone Mapping
    moneyRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    moneyRenderer.setSize(width, height);
    moneyRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    moneyRenderer.shadowMap.enabled = true;
    moneyRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    moneyRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    moneyRenderer.toneMappingExposure = 1.25;

    container.innerHTML = '';
    container.style.position = 'absolute';
    container.style.inset = '0';
    container.style.width = '100%';
    container.style.height = '100%';
    container.style.overflow = 'hidden';

    moneyRenderer.domElement.style.position = 'absolute';
    moneyRenderer.domElement.style.inset = '0';
    moneyRenderer.domElement.style.width = '100%';
    moneyRenderer.domElement.style.height = '100%';
    moneyRenderer.domElement.style.display = 'block';
    container.appendChild(moneyRenderer.domElement);

    // 3. OrbitControls for Interactive User Pan/Tilt/Orbit
    if (typeof THREE.OrbitControls !== 'undefined') {
      moneyControls = new THREE.OrbitControls(moneyCamera, moneyRenderer.domElement);
      moneyControls.enableDamping = true;
      moneyControls.dampingFactor = 0.06;
      moneyControls.maxDistance = 650;
      moneyControls.minDistance = 140;
      moneyControls.target.set(0, 16, 0);
      moneyControls.maxPolarAngle = Math.PI / 2.05; // Don't flip below floor
      moneyControls.minPolarAngle = Math.PI / 6.0;
    }

    // 4. Directional Top-Down Spotlight & Rim Lights
    ambientLight = new THREE.AmbientLight(0x283244, 0.85);
    moneyScene.add(ambientLight);

    spotLight = new THREE.SpotLight(new THREE.Color(data.spotlightColor || '#fff8eb'), data.spotlightIntensity ?? 1.85);
    spotLight.position.set(-60, 240, 140);
    spotLight.angle = Math.PI / 4.2;
    spotLight.penumbra = 0.65;
    spotLight.decay = 1.2;
    spotLight.distance = 900;
    spotLight.castShadow = true;
    spotLight.shadow.mapSize.width = 2048;
    spotLight.shadow.mapSize.height = 2048;
    spotLight.shadow.bias = -0.0004;
    moneyScene.add(spotLight);

    // Cyan/Blue Specular Edge Rim Light
    dirRimLight = new THREE.DirectionalLight(new THREE.Color(data.rimLightColor || '#7dd3fc'), data.rimLightIntensity || 1.35);
    dirRimLight.position.set(160, 80, -120);
    moneyScene.add(dirRimLight);

    // Warm Ambient Light from front-right
    warmRimLight = new THREE.DirectionalLight(new THREE.Color(data.warmRimColor || '#fdba74'), data.warmRimIntensity || 0.85);
    warmRimLight.position.set(120, 140, 180);
    moneyScene.add(warmRimLight);

    // 5. Vault Steel / Slate Surface Table
    buildTableSurface(data);

    // 6. 3D Currency Bundle Stack (3 Bundles)
    buildCurrencyStack(data);

    // 7. Volumetric Dust Particles
    if (data.enableDustMotes !== false) {
      buildVolumetricDustMotes(data);
    }

    // 8. Initial Immediate Render
    updatePhysicsStep(0, data);
    if (moneyRenderer && moneyScene && moneyCamera) {
      moneyRenderer.render(moneyScene, moneyCamera);
      // Softly fade background plate once WebGL renders
      const bgPlate = container.parentElement ? container.parentElement.querySelector('#money-stack-plate-bg') : null;
      if (bgPlate) bgPlate.style.opacity = '0.35';
    }

    // Animation Loop
    lastTimestamp = performance.now();
    animClock = 0;

    function renderLoop(now) {
      moneyAnimFrame = requestAnimationFrame(renderLoop);
      const dt = Math.min((now - lastTimestamp) / 1000, 0.1);
      lastTimestamp = now;

      if (!isManualScrub) {
        animClock += dt;
      }
      const t = isManualScrub ? manualT : (animClock % (data.duration || 5.0));

      // Update stack physics, micro-settle and dust particles
      updatePhysicsStep(t * (data.dropSpeed || 1.15), data);

      if (moneyControls) moneyControls.update();
      if (moneyRenderer && moneyScene && moneyCamera) {
        moneyRenderer.render(moneyScene, moneyCamera);
      }
    }

    moneyAnimFrame = requestAnimationFrame(renderLoop);
  };

  /**
   * Applies camera preset coordinates
   */
  function applyCameraPreset(data) {
    if (!moneyCamera) return;
    const preset = data.cameraPreset || 'macro_35';

    if (preset === 'iso_45') {
      moneyCamera.position.set(-160, 160, 220);
      moneyCamera.lookAt(0, 18, 0);
    } else if (preset === 'surveillance') {
      moneyCamera.position.set(-40, 260, 120);
      moneyCamera.lookAt(0, 10, 0);
    } else {
      // Default: Macro 35° Low-Angle close-in (Matching Image 2)
      // Height coverage ~ 50%
      moneyCamera.position.set(-115, 95, 205);
      moneyCamera.lookAt(5, 18, -10);
    }
  }

  /**
   * Builds the Vault Steel / Slate Surface Table
   */
  function buildTableSurface(data) {
    if (tableMesh && moneyScene) {
      moneyScene.remove(tableMesh);
      if (tableMesh.geometry) tableMesh.geometry.dispose();
    }
    if (shadowMesh && moneyScene) {
      moneyScene.remove(shadowMesh);
      if (shadowMesh.geometry) shadowMesh.geometry.dispose();
    }

    const steelCanvas = generateVaultSteelTexture(data);
    const steelTex = new THREE.CanvasTexture(steelCanvas);
    steelTex.wrapS = THREE.ClampToEdgeWrapping;
    steelTex.wrapT = THREE.ClampToEdgeWrapping;

    const tableGeo = new THREE.PlaneGeometry(800, 800);
    const tableMat = new THREE.MeshStandardMaterial({
      map: data.stackBackdrop === 'Vault steel' ? steelTex : null,
      color: data.stackBackdrop === 'Vault steel' ? 0xffffff : 0x404842,
      roughness: data.stackBackdrop === 'Vault steel' ? 0.38 : 0.9,
      metalness: data.stackBackdrop === 'Vault steel' ? 0.82 : 0
    });

    tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.rotation.x = -Math.PI / 2;
    tableMesh.position.y = 0;
    tableMesh.receiveShadow = true;
    tableMesh.visible = data.stackBackdrop !== 'Transparent overlay';
    moneyScene.add(tableMesh);

    // Ground Contact Drop Shadow Plane
    const shadowGeo = new THREE.PlaneGeometry(240, 160);
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(128, 128, 20, 128, 128, 120);
    sGrad.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
    sGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.65)');
    sGrad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 256, 256);

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.88,
      depthWrite: false
    });
    shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, 0.2, 0);
    shadowMesh.visible = data.stackBackdrop !== 'Transparent overlay';
    moneyScene.add(shadowMesh);
  }

  /**
   * Builds the 3D Currency Bundle Stack (US Dollars $10,000 straps)
   */
  function buildCurrencyStack(data) {
    if (moneyGroup && moneyScene) {
      moneyScene.remove(moneyGroup);
    }

    moneyGroup = new THREE.Group();
    bundleMeshes = [];

    const profile = getCurrencyProfile(data);

    // Each pack keeps its own aspect ratio instead of stretching every note
    // into the old US-dollar proportion.
    const bundleLength = 156; // X length
    const bundleWidth = bundleLength / profile.aspect; // Z depth
    const billCount = Math.max(20, Math.min(200, Math.round(Number(data.billsPerBundle) || 100)));
    const bundleHeight = (data.bundleThickness || 12) * billCount / 100;

    const roughnessTex = new THREE.CanvasTexture(generatePaperMap(data, 'roughness'));
    const bumpTex = new THREE.CanvasTexture(generatePaperMap(data, 'bump'));
    roughnessTex.anisotropy = 4;
    bumpTex.anisotropy = 4;

    const paperRoughness = Math.max(0.55, Math.min(0.98, Number(data.paperRoughness) || 0.82));

    function createBundleVisuals(bundleData) {
      const bProfile = getCurrencyProfile(bundleData);
      const bLen = 156;
      const bWid = bLen / bProfile.aspect;

      const billTopTex = new THREE.CanvasTexture(generateBanknoteTexture(bundleData));
      billTopTex.anisotropy = moneyRenderer ? moneyRenderer.capabilities.getMaxAnisotropy() : 4;
      billTopTex.encoding = THREE.sRGBEncoding;

      const edgeTex = new THREE.CanvasTexture(generateEdgeTexture(bundleData));
      edgeTex.anisotropy = 4;
      edgeTex.encoding = THREE.sRGBEncoding;

      const bandTex = new THREE.CanvasTexture(generateBandTexture(bundleData));
      bandTex.encoding = THREE.sRGBEncoding;

      const edgeMatSide = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: paperRoughness, roughnessMap: roughnessTex, bumpMap: bumpTex, bumpScale: 0.12, metalness: 0.0 });
      const edgeMatFront = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: paperRoughness, roughnessMap: roughnessTex, bumpMap: bumpTex, bumpScale: 0.12, metalness: 0.0 });
      const billTopMat = new THREE.MeshStandardMaterial({ map: billTopTex, roughness: paperRoughness, roughnessMap: roughnessTex, bumpMap: bumpTex, bumpScale: 0.12, metalness: 0.0 });
      const billBottomMat = new THREE.MeshStandardMaterial({ map: billTopTex, roughness: paperRoughness, roughnessMap: roughnessTex, bumpMap: bumpTex, bumpScale: 0.12, metalness: 0.0 });
      const bandMat = new THREE.MeshStandardMaterial({ map: bandTex, roughness: 0.62, roughnessMap: roughnessTex, bumpMap: bumpTex, bumpScale: 0.16, metalness: 0.0 });
      const noteLayerMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(bProfile.paper).multiplyScalar(0.84),
        roughness: 0.92,
        metalness: 0
      });

      return {
        bProfile,
        bLen,
        bWid,
        bundleMaterials: [edgeMatSide, edgeMatSide, billTopMat, billBottomMat, edgeMatFront, edgeMatFront],
        bandMat,
        noteLayerMat
      };
    }

    const isMixed = data.currencyStyle === 'mixed';
    const sharedVisuals = isMixed ? null : createBundleVisuals(data);

    const count = Math.max(1, Math.min(5, data.stackCount || 3));

    // Crisp hairline contact seam between stacked bundles so every bundle reads distinctly
    const stackPitch = bundleHeight + 0.18;

    // Natural micro-variations for documentary realism
    const microRotations = [
      { y: 0.0,      z: 0.0,       x: 0.0 },       // Base bundle
      { y: -0.015,   z: 0.004,     x: 0.002 },     // Middle bundle (slight -0.9° yaw)
      { y: 0.022,    z: -0.003,    x: -0.002 },    // Top bundle (slight +1.3° yaw)
      { y: -0.018,   z: 0.002,     x: 0.003 },
      { y: 0.012,    z: -0.002,    x: -0.001 }
    ];

    for (let i = 0; i < count; i++) {
      const bundleContainer = new THREE.Group();
      const bv = isMixed
        ? createBundleVisuals(Object.assign({}, data, {
            currencyStyle: MIXED_CURRENCY_ORDER[i % MIXED_CURRENCY_ORDER.length],
            denomination: CURRENCY_PROFILES[MIXED_CURRENCY_ORDER[i % MIXED_CURRENCY_ORDER.length]].defaultDenomination
          }))
        : sharedVisuals;

      // Inset core so individual offset bill edges are cleanly exposed with zero Z-fighting
      const billThickness = bundleHeight / billCount;
      const bundleGeo = new THREE.BoxGeometry(bv.bLen - 2.0, bundleHeight - 0.16, bv.bWid - 2.0, 4, 2, 4);
      const bundleMesh = new THREE.Mesh(bundleGeo, bv.bundleMaterials);
      bundleMesh.castShadow = true;
      bundleMesh.receiveShadow = true;
      bundleContainer.add(bundleMesh);

      // Individually offset bill sheets (coplanar-safe, no Y rotation slicing)
      const noteLayers = new THREE.Group();
      const layerStep = Math.max(2, Math.round(100 / Math.max(20, Math.min(50, Math.round(20 + (data.paperTextureDetail || 82) * 0.3)))));
      const singleBillGeo = new THREE.BoxGeometry(bv.bLen, Math.max(0.05, billThickness * 0.6), bv.bWid);
      for (let bill = 1; bill < billCount - 1; bill += layerStep) {
        const y = -bundleHeight / 2 + bill * billThickness;
        const layer = new THREE.Mesh(singleBillGeo, bv.noteLayerMat);
        const seedA = Math.sin((i + 1) * 19.3 + bill * 3.7);
        const seedB = Math.cos((i + 1) * 11.7 + bill * 5.3);
        layer.position.set(seedA * 0.28, y, seedB * 0.24);
        layer.userData.restY = y;
        layer.castShadow = bill % (layerStep * 4) === 0;
        layer.receiveShadow = true;
        noteLayers.add(layer);
      }
      bundleContainer.add(noteLayers);

      // Paper Belly Band Strap Geometry (Wrapped around center-left)
      const bandWidth = 32; // Width of the strap along X
      const bandGeo = new THREE.BoxGeometry(bandWidth, bundleHeight + 0.25, bv.bWid + 0.65);
      const bandMesh = new THREE.Mesh(bandGeo, bv.bandMat);
      bandMesh.position.set(-6, 0, 0);
      bandMesh.castShadow = true;
      bandMesh.receiveShadow = true;
      bundleContainer.add(bandMesh);

      // Resting elevation
      const restingY = bundleHeight * 0.5 + (i * stackPitch);
      bundleContainer.position.set(0, restingY, 0);

      // Micro organic offsets
      const mRot = microRotations[i % microRotations.length];
      if (data.settleOrganicTilt !== false) {
        bundleContainer.rotation.y = mRot.y;
        bundleContainer.rotation.z = mRot.z;
        bundleContainer.rotation.x = mRot.x;
      }

      bundleContainer.userData = {
        index: i,
        bundleHeight: bundleHeight,
        restingY: restingY,
        baseY: restingY,
        baseRotY: bundleContainer.rotation.y,
        baseRotZ: bundleContainer.rotation.z,
        noteLayers,
        bundleMesh,
        bandMesh
      };

      moneyGroup.add(bundleContainer);
      bundleMeshes.push(bundleContainer);
    }

    // Use the supplied transparent dollar-stack image as the default hero
    // asset. The generated PBR bundles remain available as a selectable look.
    if (!photoStackTexture) {
      photoStackTexture = new THREE.TextureLoader().load('/assets/pele126/cash-stack.png', texture => {
        texture.encoding = THREE.sRGBEncoding;
        texture.needsUpdate = true;
      });
      photoStackTexture.encoding = THREE.sRGBEncoding;
    }
    const photoMaterial = new THREE.SpriteMaterial({map:photoStackTexture,transparent:true,alphaTest:.025,depthWrite:false,opacity:1});
    photoStackSprite = new THREE.Sprite(photoMaterial);
    photoStackSprite.scale.set(160,80,1);
    photoStackSprite.position.set(0,40,0);
    photoStackSprite.renderOrder = 4;
    moneyGroup.add(photoStackSprite);

    // Orient stack slightly to catch the 35° camera perspective
    moneyGroup.position.set(-10, 0, 0);
    moneyGroup.rotation.y = 0.38; // ~22° angle facing camera
    moneyScene.add(moneyGroup);
  }

  /**
   * Volumetric Dust Particles System (Drifting through spotlight beam)
   */
  function buildVolumetricDustMotes(data) {
    if (dustParticles && moneyScene) {
      moneyScene.remove(dustParticles);
    }

    const count = data.dustMoteCount || 140;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    dustVelocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 260;
      pos[i * 3 + 1] = 10 + Math.random() * 180;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 220;

      dustVelocities[i * 3 + 0] = (Math.random() - 0.5) * 0.15;
      dustVelocities[i * 3 + 1] = 0.08 + Math.random() * 0.18; // Slow upward/downward drift
      dustVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.15;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    dustPositions = pos;

    // Glowing circular particle texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 64;
    pCanvas.height = 64;
    const pCtx = pCanvas.getContext('2d');
    const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
    pGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    pGrad.addColorStop(0.35, 'rgba(200, 230, 255, 0.55)');
    pGrad.addColorStop(0.7, 'rgba(125, 211, 252, 0.2)');
    pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0, 0, 64, 64);

    const pTex = new THREE.CanvasTexture(pCanvas);
    const pMat = new THREE.PointsMaterial({
      map: pTex,
      size: 4.8,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    dustParticles = new THREE.Points(geo, pMat);
    dustParticles.visible = data.stackBackdrop === 'Vault steel';
    moneyScene.add(dustParticles);
  }

  /**
   * Physics & Micro-Animation Update Step
   */
  function updatePhysicsStep(t, data) {
    const mode = data.animMode || 'drop_settle';
    const bounceStr = data.bounceStrength || 1.25;
    const photographic = data.renderStyle === 'Vintage photo';
    if (photoStackSprite) {
      bundleMeshes.forEach(bundle => { bundle.visible = !photographic; });
      photoStackSprite.visible = photographic;
      if (photographic) {
        const fallStart = mode === 'rapid_stack' ? .08 : 0;
        const progress = mode === 'macro_drift' ? 1 : Math.max(0,Math.min(1,(t-fallStart)/.62));
        const ease = 1-Math.pow(1-progress,3);
        photoStackSprite.position.y = mode === 'macro_drift'
          ? 40 + (data.billFlutterEnabled ? Math.sin(t*5)*.28 : 0)
          : 112 - 72*ease + Math.sin(progress*Math.PI)*Math.pow(1-progress,2)*Math.min(.8,bounceStr*.5);
        photoStackSprite.visible = mode === 'macro_drift' || progress > 0;
        photoStackSprite.material.opacity = mode === 'macro_drift' ? 1 : Math.min(1,progress*4);
      }
    }

    // 1. Stack Stacking Physics Sequence
    bundleMeshes.forEach((bundle, idx) => {
      const restY = bundle.userData.restingY;

      if (mode === 'bill_rain') {
        const elapsed = t - idx * 0.21;
        const {noteLayers, bundleMesh, bandMesh} = bundle.userData;
        bundle.visible = elapsed >= 0;
        bundle.position.y = restY;
        const settled = elapsed >= 0.53;
        bundleMesh.visible = settled;
        bandMesh.visible = settled;
        noteLayers.children.forEach((note, index) => {
          const delay = 0.29 * index / Math.max(1, noteLayers.children.length - 1);
          const progress = Math.max(0, Math.min(1, (elapsed - delay) / 0.24));
          note.visible = elapsed >= delay;
          note.position.y = note.userData.restY + 90 * (1 - progress ** 2);
        });
      } else if (mode === 'macro_drift') {
        // Continuous gentle macro breathing
        bundle.visible = true;
        bundle.position.y = restY;
        if (data.billFlutterEnabled) {
          const flutter = Math.sin(t * 8 + idx * 1.5) * 0.15;
          bundle.position.y = restY + flutter;
        }
      } else {
        const stagger = mode === 'together' ? 0 : mode === 'rapid_stack' ? 0.15 : 0.28;
        const elapsed = t - idx * stagger;
        const fallDuration = 0.42;
        const progress = Math.max(0, Math.min(1, elapsed / fallDuration));
        const rebound = Math.max(0, elapsed - fallDuration) / 0.24;
        const bounce = rebound < 1
          ? Math.sin(Math.PI * rebound) * (1 - rebound) * bounceStr * 2
          : 0;
        bundle.visible = elapsed >= 0;
        bundle.position.y = restY + 105 * (1 - progress ** 2) + bounce;
        bundle.rotation.z = bundle.userData.baseRotZ;
      }
      if (photographic) bundle.visible = false;
    });

    // 2. Volumetric Dust Motes Particle Motion
    if (dustParticles && dustPositions && dustVelocities) {
      const count = dustPositions.length / 3;
      for (let i = 0; i < count; i++) {
        dustPositions[i * 3 + 0] += dustVelocities[i * 3 + 0];
        dustPositions[i * 3 + 1] += dustVelocities[i * 3 + 1];
        dustPositions[i * 3 + 2] += dustVelocities[i * 3 + 2];

        // Wrap around boundaries
        if (dustPositions[i * 3 + 1] > 200) dustPositions[i * 3 + 1] = 10;
        if (dustPositions[i * 3 + 0] > 140) dustPositions[i * 3 + 0] = -140;
        if (dustPositions[i * 3 + 0] < -140) dustPositions[i * 3 + 0] = 140;
        if (dustPositions[i * 3 + 2] > 120) dustPositions[i * 3 + 2] = -120;
        if (dustPositions[i * 3 + 2] < -120) dustPositions[i * 3 + 2] = 120;
      }
      dustParticles.geometry.attributes.position.needsUpdate = true;
    }

    // 3. Subtle Cinematic Macro Camera Drift
    if (data.macroDriftEnabled && !moneyControls?.state && moneyCamera) {
      const driftAngle = (t * 0.08);
      moneyCamera.position.x = -115 + Math.sin(driftAngle) * 8;
      moneyCamera.position.y = 95 + Math.cos(driftAngle * 0.8) * 4;
      moneyCamera.lookAt(5, 18, -10);
    }
  }

  /**
   * Cleanup 3D scene resources
   */
  function cleanupMoneyStack3DScene() {
    if (moneyAnimFrame) {
      cancelAnimationFrame(moneyAnimFrame);
      moneyAnimFrame = null;
    }
    if (moneyControls) {
      moneyControls.dispose();
      moneyControls = null;
    }
    if (moneyRenderer) {
      moneyRenderer.dispose();
      moneyRenderer = null;
    }
    bundleMeshes = [];
    moneyScene = null;
    moneyCamera = null;
    moneyGroup = null;
    tableMesh = null;
    shadowMesh = null;
    dustParticles = null;
  }

  /**
   * Mounts the Money Stack 3D stage inside the top template customizer modal
   */
  window.tplMountMoneyStack3DStage = function(stage, data) {
    if (!stage) return;
    const d = Object.assign({}, DEFAULT_CONFIG, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : null), data || {});

    stage.innerHTML = `
      <div id="customizer-stage-inner" style="position: absolute; inset: 0; background: #05080c; overflow: hidden; cursor: grab; user-select: none;">
        <!-- High-Resolution Instant Plate Background (Guarantees zero black void) -->
        <img id="money-stack-plate-bg" src="/money_stack_cinematic_plate.png" alt="Money Stack Plate" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; transition: opacity 0.5s ease; opacity: 1;" />

        <!-- 3D WebGL Three.js Viewport (Overlaid seamlessly) -->
        <div id="money-stack-3d-viewport" style="position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2;"></div>
        
      </div>
    `;

    const viewport = stage.querySelector('#money-stack-3d-viewport');
    function triggerInit() {
      if (typeof window.initMoneyStack3DScene === 'function') {
        window.initMoneyStack3DScene(viewport, d);
      }
    }
    triggerInit();
    setTimeout(triggerInit, 60);
  };

  /**
   * Stepper callback for hover preview loop & live customizer playback
   */
  window.stepMoneyStackAnimation = function(container, tplId, t, data) {
    if (!container) return;
    manualT = t;
    isManualScrub = true;
    const d = Object.assign({}, DEFAULT_CONFIG, data || {});

    // If 3D viewport exists, step it
    const viewport = container.querySelector('#money-stack-3d-viewport');
    if (!viewport && !moneyRenderer) {
      window.initMoneyStack3DScene(container, d);
    }
    updatePhysicsStep(t, d);
  };

  /**
   * High-performance Canvas Renderer for Timeline Playback and Video Export
   */
  window.renderMoneyStackCanvas = function(ctx, clip, t, cw, ch) {
    if (!ctx) return;
    const d = Object.assign({}, DEFAULT_CONFIG, (clip && clip.fxScene && clip.fxScene.entry && clip.fxScene.entry.contextualData) || {});

    // If WebGL renderer canvas is available, blit directly
    if (moneyRenderer && moneyRenderer.domElement) {
      updatePhysicsStep(t, d);
      if (moneyScene && moneyCamera) {
        moneyRenderer.render(moneyScene, moneyCamera);
        ctx.drawImage(moneyRenderer.domElement, 0, 0, cw, ch);
        return;
      }
    }

    // High-resolution fallback snapshot blit
    const refImg = textureCache.get('plate_img');
    if (refImg && refImg.complete) {
      ctx.drawImage(refImg, 0, 0, cw, ch);
    } else {
      const img = new Image();
      img.src = '/money_stack_cinematic_plate.png';
      img.onload = () => textureCache.set('plate_img', img);
      ctx.fillStyle = '#05080c';
      ctx.fillRect(0, 0, cw, ch);
    }
  };

  /**
   * Inspector Controls Builder
   */
  window.tplBuildMoneyStackInspector = function(container, data, tplId) {
    if (!container) return;
    const d = Object.assign({}, DEFAULT_CONFIG, data || {});
    const selectedCurrency = d.currencyStyle === 'mixed'
      ? 'mixed'
      : (CURRENCY_PROFILES[d.currencyStyle] ? d.currencyStyle : ({ usd_100: 'usd', usd_new: 'usd', euro_500: 'eur', gbp_50: 'gbp' }[d.currencyStyle] || 'usd'));
    const inspectorProfile = CURRENCY_PROFILES[selectedCurrency] || CURRENCY_PROFILES.usd;
    const notesPerBundle = Number(d.billsPerBundle) || 100;
    const totalValue = Number(d.denomination || inspectorProfile.defaultDenomination) * notesPerBundle * Math.max(1, Number(d.stackCount) || 3);
    const totalValueLabel = Number.isFinite(totalValue) ? `${inspectorProfile.symbol}${totalValue.toLocaleString()} / ${notesPerBundle} notes per bundle` : 'Custom denomination';

    container.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 14px; padding: 4px 0;">
        <!-- Header Badge -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding-bottom: 8px; border-bottom: 1px solid rgba(255,255,255,0.08);">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="font-size: 14px;">💵</span>
            <span style="font-size: 11px; font-weight: 800; color: #10b981; text-transform: uppercase; letter-spacing: 0.8px;">Custom 3D Currency Stack</span>
          </div>
          <span style="font-size: 9px; color: #10b981; font-weight: 700; background: rgba(16,185,129,0.18); border: 1px solid rgba(16,185,129,0.35); padding: 2px 6px; border-radius: 4px;">PBR MATERIALS</span>
        </div>

        <!-- Editor-only metadata moved out of the preview stage -->
        <div style="display: flex; flex-direction: column; gap: 5px; padding: 8px 9px; border-radius: 8px; background: rgba(16,185,129,0.07); border: 1px solid rgba(16,185,129,0.18);">
          <span style="font-size: 8.5px; color: #6ee7b7; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px;">Preview controls</span>
          <span style="font-size: 9px; color: #cbd5e1;">35° macro &bull; f/2.8 depth of field &bull; ${d.stackCount || 3} bundles</span>
          <span style="font-size: 9px; color: #94a3b8;">Drag the stage to orbit while editing. These notes stay out of playback and export.</span>
        </div>

        <!-- Section 1: Currency Bundle Setup -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <span style="font-size: 9px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Currency & Texture Library</span>
          
          <label style="display:flex;flex-direction:column;gap:4px;font-size:8.5px;color:#cbd5e1;">Stack appearance
            <select id="ms-sel-render-style" style="background:rgba(0,0,0,.4);border:1px solid rgba(255,255,255,.1);color:#fff;padding:5px 8px;border-radius:6px;font-size:11px;">
              <option value="Generated PBR bundles"${d.renderStyle !== 'Vintage photo' ? ' selected' : ''}>Modern currency bundles</option>
              <option value="Vintage photo"${d.renderStyle === 'Vintage photo' ? ' selected' : ''}>Vintage photo (fixed USD image)</option>
            </select>
          </label>

          <label>Background
            <select id="ms-backdrop">${['Studio charcoal','Vault steel','Transparent overlay'].map(value => `<option${(d.stackBackdrop || 'Studio charcoal') === value ? ' selected' : ''}>${value}</option>`).join('')}</select>
          </label>
          <label>Bills per bundle <input id="ms-bill-count" type="number" min="20" max="200" value="${Number(d.billsPerBundle ?? 100)}"></label>
          <label>Drop motion
            <select id="ms-drop-mode">${[['drop_settle','One after another'],['rapid_stack','Quick stagger'],['together','All together'],['bill_rain','Bills form bundles'],['macro_drift','Camera drift']].map(([value,label]) => `<option value="${value}"${d.animMode === value ? ' selected' : ''}>${label}</option>`).join('')}</select>
          </label>
          <label>Drop speed <input id="ms-drop-speed" type="range" min=".5" max="2.5" step=".05" value="${Number(d.dropSpeed ?? 1.15)}"></label>
          <label>Key light <input id="ms-key-light" type="range" min="0" max="4" step=".05" value="${Number(d.spotlightIntensity ?? 1.85)}"></label>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <!-- Currency Pack -->
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Currency pack</span>
              <select id="ms-sel-currency" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); color: #fff; padding: 5px 8px; border-radius: 6px; font-size: 11px; outline: none;">
                ${Object.entries(CURRENCY_PROFILES).map(([key, profile]) => `<option value="${key}" ${selectedCurrency === key ? 'selected' : ''}>${profile.label}</option>`).join('')}
                <option value="mixed" ${selectedCurrency === 'mixed' ? 'selected' : ''}>Mixed Currencies (Stack)</option>
              </select>
            </div>

            <!-- Denomination -->
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Denomination</span>
              <input type="text" id="ms-inp-denomination" value="${d.denomination || inspectorProfile.defaultDenomination}" inputmode="numeric" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); color: #fff; padding: 5px 8px; border-radius: 6px; font-size: 11px; outline: none;" placeholder="100" />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Bundle count <b id="ms-val-stacks" style="color: #6ee7b7;">${d.stackCount || 3}</b></span>
              <input type="range" id="ms-slider-stacks" min="1" max="5" step="1" value="${d.stackCount || 3}" style="width: 100%; accent-color: #10b981;" />
            </div>
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Bundle thickness <b id="ms-val-thickness" style="color: #6ee7b7;">${Math.round(d.bundleThickness || 12)}%</b></span>
              <input type="range" id="ms-slider-thickness" min="5" max="19" step="1" value="${Math.round(d.bundleThickness || 12)}" style="width: 100%; accent-color: #10b981;" />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Paper detail <b id="ms-val-detail" style="color: #6ee7b7;">${Math.round(d.paperTextureDetail ?? d.billLayerDetail ?? 82)}%</b></span>
              <input type="range" id="ms-slider-detail" min="0" max="100" step="1" value="${Math.round(d.paperTextureDetail ?? d.billLayerDetail ?? 82)}" style="width: 100%; accent-color: #10b981;" />
            </div>
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Paper wear <b id="ms-val-wear" style="color: #6ee7b7;">${Math.round(d.paperWear || 18)}%</b></span>
              <input type="range" id="ms-slider-wear" min="0" max="100" step="1" value="${Math.round(d.paperWear || 18)}" style="width: 100%; accent-color: #10b981;" />
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Paper roughness <b id="ms-val-roughness" style="color: #6ee7b7;">${Math.round((d.paperRoughness || 0.82) * 100)}%</b></span>
              <input type="range" id="ms-slider-roughness" min="55" max="98" step="1" value="${Math.round((d.paperRoughness || 0.82) * 100)}" style="width: 100%; accent-color: #10b981;" />
            </div>
            <label style="display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 8.5px; color: #cbd5e1;">Strap color <input type="color" id="ms-color-band" value="${d.bandColor || '#cfb284'}" style="width: 36px; height: 24px; padding: 0; border: 0; background: transparent; cursor: pointer;" /></label>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; padding: 7px 8px; border-radius: 6px; background: rgba(0,0,0,0.24); border: 1px solid rgba(255,255,255,0.06);">
            <span style="font-size: 8.5px; color: #94a3b8;">Total bundle value</span>
            <span id="ms-total-value" style="font-size: 10px; color: #fbbf24; font-weight: 800;">${totalValueLabel}</span>
          </div>

          <!-- Kraft Band Stamp Text -->
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <span style="font-size: 8.5px; color: #cbd5e1;">Paper Band Stamp Text</span>
            <input type="text" id="ms-inp-stamp" value="${d.bandStamp || 'TEN THOUSAND'}" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); color: #fbbf24; font-weight: 700; padding: 5px 8px; border-radius: 6px; font-size: 11px; outline: none;" placeholder="e.g. TEN THOUSAND, $10,000..." />
          </div>
        </div>

        <!-- Section 2: Animation & Physics System -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <span style="font-size: 9px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Physics & Animation Mode</span>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 6px;">
            <button type="button" id="btn-ms-anim-drop" class="btn-ms-mode" data-mode="drop_settle" style="background: ${d.animMode === 'drop_settle' ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${d.animMode === 'drop_settle' ? 'rgba(16,185,129,0.7)' : 'rgba(255,255,255,0.08)'}; color: ${d.animMode === 'drop_settle' ? '#fff' : '#94a3b8'}; padding: 6px 4px; border-radius: 6px; font-size: 9.5px; font-weight: 700; cursor: pointer;">
              Drop &amp; Settle
            </button>
            <button type="button" id="btn-ms-anim-rapid" class="btn-ms-mode" data-mode="rapid_stack" style="background: ${d.animMode === 'rapid_stack' ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${d.animMode === 'rapid_stack' ? 'rgba(16,185,129,0.7)' : 'rgba(255,255,255,0.08)'}; color: ${d.animMode === 'rapid_stack' ? '#fff' : '#94a3b8'}; padding: 6px 4px; border-radius: 6px; font-size: 9.5px; font-weight: 700; cursor: pointer;">
              Rapid Stack
            </button>
            <button type="button" id="btn-ms-anim-drift" class="btn-ms-mode" data-mode="macro_drift" style="background: ${d.animMode === 'macro_drift' ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.04)'}; border: 1px solid ${d.animMode === 'macro_drift' ? 'rgba(16,185,129,0.7)' : 'rgba(255,255,255,0.08)'}; color: ${d.animMode === 'macro_drift' ? '#fff' : '#94a3b8'}; padding: 6px 4px; border-radius: 6px; font-size: 9.5px; font-weight: 700; cursor: pointer;">
              Macro Drift
            </button>
          </div>

          <!-- Bounce & Speed Sliders -->
          <div style="display: flex; flex-direction: column; gap: 4px;">
            <div style="display: flex; justify-content: space-between; font-size: 8.5px; color: #cbd5e1;">
              <span>Drop Compression &amp; Weight</span>
              <span id="ms-val-bounce">${Math.round((d.bounceStrength || 1.25) * 100)}%</span>
            </div>
            <input type="range" id="ms-slider-bounce" min="50" max="250" value="${Math.round((d.bounceStrength || 1.25) * 100)}" style="width: 100%; accent-color: #10b981;" />
          </div>
        </div>

        <!-- Section 3: Macro Camera & Atmospheric Environment -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          <span style="font-size: 9px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px;">Camera Rig &amp; Environment</span>
          
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <!-- Surface Table -->
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Surface Table</span>
              <select id="ms-sel-surface" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); color: #fff; padding: 5px 8px; border-radius: 6px; font-size: 11px; outline: none;">
                <option value="vault_steel" ${d.surfaceType === 'vault_steel' ? 'selected' : ''}>Dark Vault Steel</option>
                <option value="mahogany" ${d.surfaceType === 'mahogany' ? 'selected' : ''}>Mahogany Wood</option>
                <option value="tactical_grid" ${d.surfaceType === 'tactical_grid' ? 'selected' : ''}>Tactical Grid</option>
              </select>
            </div>

            <!-- Camera Perspective -->
            <div style="display: flex; flex-direction: column; gap: 4px;">
              <span style="font-size: 8.5px; color: #cbd5e1;">Macro Perspective</span>
              <select id="ms-sel-camera" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.1); color: #fff; padding: 5px 8px; border-radius: 6px; font-size: 11px; outline: none;">
                <option value="macro_35" ${d.cameraPreset === 'macro_35' ? 'selected' : ''}>35&deg; Macro Low-Angle</option>
                <option value="iso_45" ${d.cameraPreset === 'iso_45' ? 'selected' : ''}>45&deg; Cinematic Isometric</option>
                <option value="surveillance" ${d.cameraPreset === 'surveillance' ? 'selected' : ''}>Top-Down Surveillance</option>
              </select>
            </div>
          </div>

          <!-- Volumetric Dust Motes Toggle -->
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 6px 8px; background: rgba(0,0,0,0.3); border-radius: 6px; border: 1px solid rgba(255,255,255,0.06);">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-size: 12px;">✨</span>
              <span style="font-size: 9.5px; font-weight: 600; color: #cbd5e1;">Volumetric Dust Motes in Spotlight</span>
            </div>
            <input type="checkbox" id="ms-chk-dust" ${d.enableDustMotes !== false ? 'checked' : ''} style="accent-color: #38bdf8; cursor: pointer;" />
          </div>
        </div>

        <!-- Reset Button -->
        <button type="button" id="btn-ms-reset" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); color: #cbd5e1; padding: 6px 12px; border-radius: 6px; font-size: 10px; font-weight: 600; cursor: pointer; margin-top: 4px;">
          Reset to Reference Defaults
        </button>
      </div>
    `;

    // Event Bindings
    function updateData(patch) {
      if (typeof window.tplSetContextualData === 'function') {
        const cur = window.tplGetContextualData(tplId) || {};
        const next = Object.assign({}, cur, patch);
        window.tplSetContextualData(tplId, next);
      }
    }

    for (const [id, key, numeric] of [
      ['ms-backdrop', 'stackBackdrop', false],
      ['ms-bill-count', 'billsPerBundle', true],
      ['ms-drop-mode', 'animMode', false],
      ['ms-drop-speed', 'dropSpeed', true],
      ['ms-key-light', 'spotlightIntensity', true]
    ]) {
      container.querySelector('#' + id)?.addEventListener('change', event => {
        if (key === 'billsPerBundle') {
          event.target.value = Math.max(20, Math.min(200, Math.round(Number(event.target.value) || 100)));
          updateTotalValue();
        }
        updateData({[key]: numeric ? Number(event.target.value) : event.target.value});
      });
    }

    container.querySelector('#ms-sel-currency')?.addEventListener('change', (e) => {
      const profile = CURRENCY_PROFILES[e.target.value] || CURRENCY_PROFILES.usd;
      const denominationInput = container.querySelector('#ms-inp-denomination');
      if (denominationInput) denominationInput.value = profile.defaultDenomination;
      const appearance = container.querySelector('#ms-sel-render-style');
      if (appearance) appearance.value = 'Generated PBR bundles';
      updateData({ currencyStyle: e.target.value, denomination: profile.defaultDenomination, renderStyle: 'Generated PBR bundles' });
    });
    container.querySelector('#ms-sel-render-style')?.addEventListener('change',e=>updateData({renderStyle:e.target.value}));

    container.querySelector('#ms-inp-denomination')?.addEventListener('change', (e) => {
      updateData({ denomination: e.target.value.trim() || inspectorProfile.defaultDenomination });
    });

    function updateTotalValue() {
      const profile = CURRENCY_PROFILES[container.querySelector('#ms-sel-currency')?.value] || inspectorProfile;
      const denomination = Number(container.querySelector('#ms-inp-denomination')?.value || profile.defaultDenomination);
      const count = Number(container.querySelector('#ms-slider-stacks')?.value || d.stackCount || 3);
      const notes = Number(container.querySelector('#ms-bill-count')?.value) || 100;
      const label = Number.isFinite(denomination)
        ? `${profile.symbol}${(denomination * notes * count).toLocaleString()} / ${notes} notes per bundle`
        : 'Custom denomination';
      const total = container.querySelector('#ms-total-value');
      if (total) total.textContent = label;
    }

    container.querySelector('#ms-slider-stacks')?.addEventListener('input', (e) => {
      const value = parseInt(e.target.value, 10);
      const label = container.querySelector('#ms-val-stacks');
      if (label) label.textContent = value;
      updateTotalValue();
      updateData({ stackCount: value });
    });

    container.querySelector('#ms-slider-thickness')?.addEventListener('input', (e) => {
      const value = parseInt(e.target.value, 10);
      const label = container.querySelector('#ms-val-thickness');
      if (label) label.textContent = `${value}%`;
      updateData({ bundleThickness: value });
    });

    container.querySelector('#ms-slider-detail')?.addEventListener('input', (e) => {
      const value = parseInt(e.target.value, 10);
      const label = container.querySelector('#ms-val-detail');
      if (label) label.textContent = `${value}%`;
      updateData({ paperTextureDetail: value, billLayerDetail: value });
    });

    container.querySelector('#ms-slider-wear')?.addEventListener('input', (e) => {
      const value = parseInt(e.target.value, 10);
      const label = container.querySelector('#ms-val-wear');
      if (label) label.textContent = `${value}%`;
      updateData({ paperWear: value });
    });

    container.querySelector('#ms-slider-roughness')?.addEventListener('input', (e) => {
      const value = parseInt(e.target.value, 10);
      const label = container.querySelector('#ms-val-roughness');
      if (label) label.textContent = `${value}%`;
      updateData({ paperRoughness: value / 100 });
    });

    container.querySelector('#ms-color-band')?.addEventListener('input', (e) => {
      updateData({ bandColor: e.target.value });
    });

    container.querySelector('#ms-inp-stamp')?.addEventListener('input', (e) => {
      updateData({ bandStamp: e.target.value });
    });

    container.querySelectorAll('.btn-ms-mode').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-mode');
        container.querySelectorAll('.btn-ms-mode').forEach(b => {
          const isSel = b.getAttribute('data-mode') === mode;
          b.style.background = isSel ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.04)';
          b.style.border = isSel ? '1px solid rgba(16,185,129,0.7)' : '1px solid rgba(255,255,255,0.08)';
          b.style.color = isSel ? '#fff' : '#94a3b8';
        });
        updateData({ animMode: mode });
      });
    });

    container.querySelector('#ms-slider-bounce')?.addEventListener('input', (e) => {
      const v = parseInt(e.target.value, 10);
      const lbl = container.querySelector('#ms-val-bounce');
      if (lbl) lbl.textContent = `${v}%`;
      updateData({ bounceStrength: v / 100 });
    });

    container.querySelector('#ms-sel-surface')?.addEventListener('change', (e) => {
      updateData({ surfaceType: e.target.value });
    });

    container.querySelector('#ms-sel-camera')?.addEventListener('change', (e) => {
      updateData({ cameraPreset: e.target.value });
    });

    container.querySelector('#ms-chk-dust')?.addEventListener('change', (e) => {
      updateData({ enableDustMotes: e.target.checked });
    });

    container.querySelector('#btn-ms-reset')?.addEventListener('click', () => {
      if (typeof window.tplSetContextualData === 'function') {
        window.tplSetContextualData(tplId, Object.assign({}, DEFAULT_CONFIG));
        window.tplRenderContextualInspector(tplId);
        window.tplUpdateStageWithContextualData(tplId, DEFAULT_CONFIG);
      }
    });
  };

  // Expose configuration globally
  window.MONEY_STACK_CONFIG = DEFAULT_CONFIG;
  console.log('[Money Stack 3D Engine] Initialized Photorealistic 3D Currency Stack Animation Engine');
})();
