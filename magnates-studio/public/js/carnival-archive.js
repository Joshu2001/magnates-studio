(() => {
  const scene = 'Carnival Archive Reveal';
  const root = '/assets/carnival-archive/';
  const media = {
    facade: 'Carnival façade',
    ringmaster: 'Ringmaster cutout',
    'crowd-depth': 'Audience backdrop',
    'spectator-1': 'Left spectator',
    'spectator-2': 'Center spectator',
    'spectator-3': 'Right foreground spectator',
    'spectator-small': 'Distant spectator',
    'spectator-hat': 'Top hat spectator',
    crowd: 'Carnival photograph',
    mermaid: 'Mermaid photograph',
    'bearded-man': 'Bearded man photograph',
    'aged-161': 'Aged 161 Years photograph',
    table: 'Wooden table',
    frame: 'Custom photo frame',
    'face-cool': 'Cool-eyed portrait',
    'iris-left': 'Left iris cutout',
    'iris-right': 'Right iris cutout'
  };
  // Coupled 3D perspective projection for a spectator at time `at`
  // Measured world-space pinhole Z positions (Stage plane Z = 1.0, settled wide camera z_cam = 0.0)
  const spectators = [
    ['left-hat',     'Left hat',      'spectator-hat',   .292, .425, .48, 4.95, 2.20, -.04, .27, false, 3.15, .45, 10, 18.0, .60],
    ['right-hat',    'Right hat',     'spectator-hat',   .708, .425, .48, 4.90, 2.20,  .99, .26, true,  3.20, .45, 20, 18.0, .60],
    ['distant',      'Distant woman', 'spectator-small', .395, .465, .54, 5.20, 2.40, -.02, .30, false, 6.20, .38, 30, 18.0, .60],
    ['left-middle',  'Left middle',   'spectator-1',     .192, .350, .74, 6.60, 1.45, -.08, .26, false, 2.35, .55, 40, 18.0, .60],
    ['right-middle', 'Right middle',  'spectator-3',     .815, .360, .68, 6.95, 1.38,  .96, .27, true,  1.85, .60, 50, 18.0, .60],
    ['near-woman',   'Near woman',    'spectator-2',     .600, .375, .74, 6.60, 1.88,  .87, .01, false, 3.45, .38, 60, 18.0, .60],
    ['left-edge',    'Left edge',     'spectator-1',     .060, .235, 1.00, 7.50, 1.12, -.10, .14, true,  1.75, .80, 70, 18.0, .60],
    ['right-edge',   'Right edge',    'spectator-3',     .940, .215, 1.10, 7.75, 1.05, 1.12, .12, false, 1.95, .80, 80, 18.0, .60]
  ];
  // Fixed world Z planes inside the 3D crowd corridor (0 < zWorld < 0.72; camera zCam pulls 0.61 -> -0.14)
  const spWorldZ = {
    'left-hat': 0.695,
    'right-hat': 0.705,
    'distant': 0.675,
    'left-middle': 0.485,
    'right-middle': 0.450,
    'near-woman': 0.585,
    'left-edge': 0.340,
    'right-edge': 0.305
  };
  const layerKey = (id, property) => `archive-layer-${id}-${property}`;
  const layerFields = ([id, , , endX, endTopY, size, start, duration, startX, startTopY, , entry, depth, zIndex, exitStart, exitDuration]) => [
    [layerKey(id,'z'),'Z-index',-20,200,1,zIndex],
    [layerKey(id,'depth'),'Depth parallax',0,2,.01,depth],
    [layerKey(id,'start'),'Start time',3.0,9.0,.01,start],
    [layerKey(id,'duration'),'Entrance duration',.15,4.0,.01,duration],
    [layerKey(id,'delay'),'Delay offset',-2.0,2.0,.01,0],
    [layerKey(id,'exit'),'Exit time',4.0,18.0,.05,exitStart],
    [layerKey(id,'exitDuration'),'Exit duration',.10,3.0,.01,exitDuration],
    [layerKey(id,'dx'),'Start X',-40,140,1,Math.round(startX*100)],
    [layerKey(id,'dy'),'Start top Y',-40,110,1,Math.round(startTopY*100)],
    [layerKey(id,'entry'),'Entry scale',.6,9.5,.05,entry],
    [layerKey(id,'x'),'End X',-30,130,1,Math.round(endX*100)],
    [layerKey(id,'y'),'End top Y',-10,110,1,Math.round(endTopY*100)],
    [layerKey(id,'size'),'End height',10,180,1,Math.round(size*100)]
  ];
  const mediaSource = (key, c) => c['archive-' + key] || (key === 'crowd' ? '' : root + key + '.webp');
  const matches = (id, settings) => id === 'carnival-archive-reveal'
    || (id === 'freak-show-circus-25d' && settings?.freakScene === scene);
  // Reference 18.60s..18.90s = tpl 9.00s..9.30s (print border fades onto live pulling-back crowd!)
  const paperReveal = 8.95;
  const settledAudience = 9.00;
  const coolLayers = new WeakMap();

  // Monotone cubic Hermite (PCHIP) interpolation for zero-overshoot, continuous-velocity camera curves
  function evalPchip(keys, t) {
    const n = keys.length;
    if (n === 0) return 0;
    if (t <= keys[0][0]) return keys[0][1];
    if (t >= keys[n - 1][0]) return keys[n - 1][1];
    const h = [], d = [];
    for (let i = 0; i < n - 1; i++) {
      const hi = Math.max(1e-6, keys[i + 1][0] - keys[i][0]);
      h.push(hi);
      d.push((keys[i + 1][1] - keys[i][1]) / hi);
    }
    const m = new Array(n).fill(0);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] > 0) {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
      } else {
        m[i] = 0;
      }
    }
    let idx = 0;
    for (let i = 0; i < n - 1; i++) {
      if (t >= keys[i][0] && t <= keys[i + 1][0]) { idx = i; break; }
    }
    const u = (t - keys[idx][0]) / h[idx];
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * keys[idx][1]
      + (u3 - 2 * u2 + u) * h[idx] * m[idx]
      + (-2 * u3 + 3 * u2) * keys[idx + 1][1]
      + (u3 - u2) * h[idx] * m[idx + 1];
  }

  // OpenCV-measured Act 1 camera zoom (calibrated to REF 10.0s..18.5s framing; 1.00 at tpl 8.9s)
  const STAGE_ZOOM_KEYS = [
    [0.00, 2.02], [0.40, 2.06], [1.00, 2.18], [2.00, 2.38], [3.00, 2.52],
    [4.00, 2.58], [4.65, 2.59], [5.35, 2.36], [5.85, 2.08], [6.35, 1.82],
    [6.85, 1.56], [7.35, 1.32], [7.85, 1.18], [8.35, 1.09], [8.90, 1.00], [9.45, 0.89]
  ];
  const STAGE_SY_KEYS = [
    [0.00, 0.562], [1.00, 0.566], [3.00, 0.572], [4.65, 0.575],
    [5.85, 0.556], [6.85, 0.536], [7.85, 0.514], [8.90, 0.502], [9.45, 0.498]
  ];
  const STAGE_SX_KEYS = [
    [0.00, 0.495], [0.45, 0.500], [8.90, 0.500], [9.45, 0.500]
  ];

  // OpenCV-measured Act 2 rigged tabletop camera (normalized to 1.00, ctrY=0.50 at ref 24.5s = tpl 14.9s)
  const TABLE_ZOOM_KEYS = [
    [9.40, 1.00], [10.00, 1.00], [11.00, 1.00], [12.10, 1.00],
    [12.60, 1.62], [12.80, 1.34], [13.00, 1.20], [13.20, 1.10],
    [13.40, 1.06], [13.60, 1.03], [13.80, 1.015], [14.00, 1.002],
    [14.20, 0.996], [14.40, 0.992], [14.60, 0.993], [14.80, 0.999],
    [15.00, 1.001], [15.20, 1.015], [15.40, 1.039], [15.60, 1.083], [16.05, 1.150]
  ];
  const TABLE_CY_KEYS = [
    [9.40, 0.500], [12.10, 0.500],
    [12.60, 0.900], [12.80, 0.755], [13.00, 0.692], [13.20, 0.665],
    [13.40, 0.625], [13.60, 0.592], [13.80, 0.570], [14.00, 0.552],
    [14.20, 0.540], [14.40, 0.528], [14.60, 0.514], [14.80, 0.502],
    [15.00, 0.456], [15.20, 0.388], [15.40, 0.280], [15.60, 0.113], [16.10, -0.620]
  ];

  // OpenCV-measured Act 3 continuous eyes portrait camera (ref 25.90s..28.00s = tpl 16.30s..18.40s)
  const EYE_SCALE_KEYS = [
    [15.50, 0.800], [16.30, 0.885], [16.45, 0.914], [16.60, 0.934], [16.75, 0.946],
    [16.90, 0.958], [17.05, 0.968], [17.20, 0.977], [17.35, 0.982], [17.50, 0.987],
    [17.65, 0.993], [17.80, 0.996], [17.95, 0.999], [18.00, 1.000]
  ];
  const EYE_CY_KEYS = [
    [15.50, 1.280], [16.30, 1.020], [16.45, 0.918], [16.60, 0.848], [16.80, 0.788],
    [16.95, 0.722], [17.10, 0.668], [17.25, 0.625], [17.40, 0.588], [17.55, 0.558],
    [17.70, 0.534], [17.85, 0.514], [18.00, 0.498]
  ];

  function stageCamera(c, at) {
    const baseOpen = evalPchip(STAGE_ZOOM_KEYS, 0);
    const basePeak = evalPchip(STAGE_ZOOM_KEYS, 4.65);
    const openScale = (c.archiveOpenZoom ?? 2.02) / baseOpen;
    const peakDelta = ((c.archivePeakZoom ?? 2.56) + (c.archivePush ?? .23) - .23) / basePeak;
    const zoomRaw = evalPchip(STAGE_ZOOM_KEYS, at);
    // Keep exact measured curve shape while still honoring user Opening/Peak Zoom inspector controls
    const blend = at <= 4.65 ? ease(at / 4.65) : 1 - ease((at - 4.65) / 4.25);
    const mult = mix(1.0, at <= 4.65 ? mix(openScale, peakDelta, blend) : mix(1.0, peakDelta, blend), clamp(Math.abs(zoomRaw - 1.0) / 1.56));
    const zoom = Math.max(0.6, zoomRaw * mult);
    const fxOff = ((c.archiveFocusX ?? 50) - 50) / 100;
    const fyOff = ((c.archiveFocusY ?? 34) - 34) / 100;
    const screenX = evalPchip(STAGE_SX_KEYS, at) + fxOff * clamp((zoom - 1) / 1.56);
    const screenY = evalPchip(STAGE_SY_KEYS, at) + fyOff * clamp((zoom - 1) / 1.56)
      + Math.sin(clamp((at - 4.65) / 4.25) * Math.PI) * ((c.archiveLift ?? 0) / 100);
    const zCam = 1.0 - 1.0 / zoom; // exact pinhole camera Z along corridor (Stage = 1.0, settled = 0.0)
    return { zoom, screenX, screenY, zCam };
  }

  function coolArtwork(image, amount) {
    if (!image?.complete || !image.naturalWidth || amount === 0) return image;
    const cached = coolLayers.get(image);
    if (cached?.amount === amount) return cached.canvas;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const layer = canvas.getContext('2d',{willReadFrequently:true});
    layer.drawImage(image,0,0);
    let pixels;
    try {
      pixels = layer.getImageData(0,0,canvas.width,canvas.height);
    } catch {
      return image;
    }
    const data = pixels.data;
    const saturation = 1-amount*.68;
    const tint = amount*.19;
    for (let i=0;i<data.length;i+=4) {
      const gray = data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722;
      data[i] = mix(mix(gray,data[i],saturation),35,tint);
      data[i+1] = mix(mix(gray,data[i+1],saturation),68,tint);
      data[i+2] = mix(mix(gray,data[i+2],saturation),98,tint);
    }
    layer.putImageData(pixels,0,0);
    coolLayers.set(image,{amount,canvas});
    return canvas;
  }

  const fields = [
    ['archiveTitle', 'Headline', 'LIES AND EXPLOITATION'],
    ['archiveTitleColor', 'Headline color', '#f1ebe2'],
    ['archiveTitleZ', 'Headline Z-index', -20, 200, 1, 5],
    ['archiveTitleCondense', 'Headline condense', .65, 1.15, .01, .86],
    ['archiveTitleFlare', 'Headline light streak', 0, 1.5, .02, .95],
    ...spectators.flatMap(layerFields),
    ...Object.entries(media).map(([key, label]) => ['archive-' + key, 'Replace ' + label, 'image', null, null, '']),
    ['archivePush', 'Push strength', 0, 1.4, .01, .23],
    ['archiveOpenZoom', 'Opening zoom', 1.25, 2.80, .01, 2.02],
    ['archivePeakZoom', 'Peak zoom', 1.65, 3.60, .01, 2.56],
    ['archiveFocusX', 'Peak focus X', 38, 62, 1, 50],
    ['archiveFocusY', 'Peak focus Y', 26, 48, 1, 34],
    ['archivePushEnd', 'Push duration', 1.5, 6.2, .01, 4.65],
    ['archivePullStart', 'Pullback start', 4.0, 7.0, .01, 4.65],
    ['archiveHeroEndScale', 'Ringmaster height', 25, 80, 1, 50],
    ['archiveHeroEndY', 'Ringmaster top Y', 10, 55, 1, 28],
    ['archiveTitleStartY', 'Headline start Y', 30, 80, 1, 57],
    ['archiveTitleEndY', 'Headline end Y', 35, 85, 1, 57],
    ['archiveDepth', 'Audience parallax', 0, 2, .05, 1],
    ['archiveStagger', 'Audience arrival spacing', .15, 1.2, .05, .6],
    ['archiveLensBlur', 'Foreground lens defocus', 0, 16, .5, 4.0],
    ['archiveFog', 'Moving haze opacity', 0, 1, .02, .22],
    ['archiveFogSpeed', 'Haze speed and direction', -2, 2, .05, .66],
    ['archiveStreaks', 'Blue streak intensity', 0, 1, .02, .56],
    ['archiveDust', 'Film dust intensity', 0, 1, .02, .28],
    ['archiveRain', 'Rain intensity', 0, 1, .02, .42],
    ['archiveRainSpeed', 'Rain fall speed', .2, 3, .05, 1.35],
    ['archiveRainAngle', 'Rain slant angle', -25, 25, 1, 7],
    ['archiveHalation', 'Atmospheric halation', 0, 1, .02, .32],
    ['archiveStreakColor', 'Streak color', '#41aaff'],
    ['archiveStreakSpeed', 'Streak speed and direction', -2,2,.05,.65],
    ['archiveStreakWidth', 'Streak thickness', .25,3,.05,1.35],
    ['archiveStreakBloom', 'Streak glow', 0,1,.02,.76],
    ['archiveStreakHeight', 'Streak offset Y', -26,26,1,0],
    ['archiveLift', 'Pullback lift', -15,15,1,0],
    ['archiveVignette', 'Vignette strength', 0, 1, .02, .44],
    ['archiveBottomShadow', 'Bottom shadow darkness', 0, 1, .02, .54],
    ['archiveSceneryPale', 'Scenery paleness (desaturate)', 0, 1, .02, .46],
    ['archiveStageContrast', 'Stage contrast', .7, 1.5, .02, 1.08],
    ['archiveGrade', 'Stage warmth', 0, 1, .02, .08],
    ['archiveAudienceCool', 'Audience cooling', 0, 1, .02, .80],
    ['archivePaperColor', 'Paper border color', '#dcd2c2'],
    ['archivePaperShadow', 'Paper shadow', 0, 1, .02, .74],
    ['archiveFrameStyle', 'Photo frame style', ['Curved Archive Frame', 'Vintage Polaroid (Chromatic)', 'Dark Cinema Matte', 'Torn Deckle Print', 'Borderless Full Bleed', 'Custom Frame Image']],
    ['archiveFrameWidth', 'Frame border thickness', 0, 2, .05, 1],
    ['archiveFrameCurve', 'Frame edge curvature', 0, 1, .02, .45],
    ['archiveTilt', 'First print tilt', -20, 20, 1, -2],
    ['archiveSpacing', 'Photo spread', .14, .4, .01, .28],
    ['archiveWipe', 'Table wipe duration', .3, 2, .05, 1.05],
    ['archiveEyeTime', 'Eye color change starts (seconds)', 15.5, 17.8, .05, 16.95],
    ['archiveEyeTint', 'Iris color treatment', ['Source colors', 'Custom tint']],
    ['archiveEyeColor', 'Custom iris tint', '#df291a']
  ];
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => {
    const p = clamp(x);
    return p * p * (3 - 2 * p);
  };
  const mix = (a,b,p) => a + (b-a)*p;
  const noise = i => (Math.sin(i * 96.82) * 1983.14) % 1 + 1;
  let eyes;

  // TRUE rigged 3D pinhole projection: every spectator stands at a fixed world plane Z = spWorldZ[id]
  // inside the SAME corridor as the Ringmaster & stage! Camera pullback zCam(t) drives ALL of them together.
  function projectSpectator(spec, c, at, cam) {
    const [id, , key, endX, endTopY, size, start, duration, startX, startTopY, mirror, entry, plane, zIdx, exitStart, exitDur] = spec;
    const val = (prop, fb) => c[layerKey(id, prop)] ?? fb;
    const globalDepth = c.archiveDepth ?? 1;
    const delayOff = val('delay', 0) + ((c.archiveStagger ?? .6) - .6);
    const eStart = val('exit', exitStart);
    const eDur = Math.max(.08, val('exitDuration', exitDur));
    if (eStart < 17.95 && at > eStart + eDur) return null;

    const ex = val('x', endX * 100) / 100;
    const ey = val('y', endTopY * 100) / 100;
    const settledH = val('size', size * 100) / 100;

    // Coupled pinhole perspective driven by the shared Act 1 camera!
    const zBase = spWorldZ[id] ?? mix(0.22, 0.54, clamp(plane));
    const zWorld = clamp(zBase - delayOff * 0.08 + (1 - globalDepth) * (0.20 - zBase * 0.35));
    const cState = cam || stageCamera(c, at);
    // Distance from camera to spectator plane (positive when spectator is in front of camera)
    const dist = zWorld - cState.zCam;
    if (dist <= 0.045) return null;

    // Pinhole magnification relative to settled camera (zCam = 0 -> dist = zWorld -> mag = 1.00)
    const rawMag = zWorld / dist;
    const maxMag = Math.max(2.6, val('entry', entry));
    if (rawMag > maxMag * 1.45) return null;
    const mag = Math.min(maxMag, rawMag);

    // Horizon-coupled screen projection so every spectator pulls back cleanly in lockstep with the stage
    const vanishY = 0.445;
    let xNorm = 0.5 + (ex - 0.5) * mag;
    let yTopNorm = vanishY + (ey - vanishY) * mag;
    let hNorm = settledH * mag;
    let opacity = ease((maxMag * 1.40 - rawMag) / Math.max(0.40, maxMag * 0.45)) * ease((at - 4.70 - delayOff) / 0.30);

    // Honor manual start-position tweaks if user explicitly moved Start X/Y off default
    if (Math.abs(val('dx', startX * 100) - Math.round(startX * 100)) > 1 || Math.abs(val('dy', startTopY * 100) - Math.round(startTopY * 100)) > 1) {
      const pMan = clamp((mag - 1) / Math.max(0.2, maxMag - 1));
      xNorm = mix(xNorm, val('dx', startX * 100) / 100, pMan * 0.65);
      yTopNorm = mix(yTopNorm, val('dy', startTopY * 100) / 100, pMan * 0.65);
    }

    if (eStart < 17.95 && at > eStart) {
      const pOut = ease((at - eStart) / eDur);
      xNorm = mix(xNorm, ex + (ex < .5 ? -.22 : .22), pOut);
      yTopNorm = mix(yTopNorm, ey + .15, pOut);
      hNorm *= (1 + .35 * pOut);
      opacity *= (1 - pOut);
    }

    // Natural shallow depth-of-field bokeh when a spectator sweeps right beside the camera lens
    const maxBlur = c.archiveLensBlur ?? 4.0;
    const blurPx = maxBlur * clamp((mag - 1.35) / 1.85);
    const pScreen = clamp(1 - (mag - 1) / Math.max(0.5, maxMag - 1));

    return {
      id, key, mirror,
      z: val('z', zIdx),
      xNorm, yTopNorm, hNorm,
      opacity, blurPx, pScreen
    };
  }

  function draw(ctx, w, h, c, progress, loadImage) {
    const t = clamp(progress) * 18;
    const phase = (a,b) => ease((t-a)/(b-a));
    const images = Object.fromEntries(Object.keys(media).map(key =>
      [key, loadImage(mediaSource(key,c))]));
    const fill = (color, x, y, width, height) => {
      ctx.fillStyle = color;
      ctx.fillRect(x,y,width,height);
    };
    const place = (key,x,y,width,height,cooling=0) => {
      const img = images[key];
      if (img?.naturalWidth) ctx.drawImage(coolArtwork(img,cooling),x,y,width,height);
    };
    const alpha = (amount, paint) => {
      if (amount <= 0) return;
      ctx.save();
      ctx.globalAlpha *= clamp(amount);
      paint();
      ctx.restore();
    };
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;
    const impactEdits = c.impactLayers || {};
    const emitLayer = (layerId, label, kind, cx, cy, lw, lh, z = 0, extra = {}) => {
      if (!capture || lw <= 1 || lh <= 1) return;
      const edit = impactEdits[layerId] || {};
      capture({
        id: layerId, name: label, label, kind,
        x: cx, y: cy, width: lw, height: lh, z,
        visible: !edit.hidden,
        editScale: edit.scale ?? 1,
        ...extra
      });
    };
    const applyLayerEdit = (layerId, cx, cy, lw, lh) => {
      const edit = impactEdits[layerId] || {};
      const sc = edit.scale ?? 1;
      const dx = (edit.x || 0) * w;
      const dy = (edit.y || 0) * h;
      return { cx: cx + dx, cy: cy + dy, lw: lw * sc, lh: lh * sc, hidden: !!edit.hidden, sc, dx, dy };
    };

    function audience(at) {
      const shot = (start,end) => ease((at-start)/(end-start));
      const cam = stageCamera(c, at);
      const { zoom, screenX, screenY } = cam;
      const pull = clamp((at - 4.65) / 4.25);
      const cooling = c.archiveAudienceCool ?? .80;
      const pale = c.archiveSceneryPale ?? .46;

      // Single rigged stage world transform driven by PCHIP camera curve
      ctx.save();
      const stageSat = Math.round((1 - pale * 0.56) * 100);
      const stageCon = Math.round((c.archiveStageContrast ?? 1.12) * 100);
      const stageBri = Math.round((1.03 - pale * 0.04) * 100);
      ctx.filter = `saturate(${stageSat}%) contrast(${stageCon}%) brightness(${stageBri}%)`;
      ctx.translate(w * screenX, h * screenY);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * .5, -h * .5);
      const toScreen = (wx, wy, ww, wh) => ({
        cx: w * screenX + (wx + ww * 0.5 - w * 0.5) * zoom,
        cy: h * screenY + (wy + wh * 0.5 - h * 0.5) * zoom,
        lw: ww * zoom, lh: wh * zoom
      });
      if (!impactEdits['crowd-depth']?.hidden) place('crowd-depth', 0, 0, w, h, cooling);
      {
        const fe = applyLayerEdit('facade', w * .5, h * .485, w * .56, h * .54);
        if (!fe.hidden) {
          place('facade', fe.cx - fe.lw / 2, fe.cy - fe.lh / 2, fe.lw, fe.lh, pale * .24);
          alpha(c.archiveGrade ?? .08, () => fill('#8c521b', fe.cx - fe.lw / 2, fe.cy - fe.lh / 2, fe.lw, fe.lh));
        }
        const s = toScreen(fe.cx - fe.lw / 2, fe.cy - fe.lh / 2, fe.lw, fe.lh);
        emitLayer('facade', 'Carnival Façade', 'media', s.cx, s.cy, s.lw, s.lh, 1);
      }
      const hero = images.ringmaster;
      if (hero?.naturalWidth) {
        const height = h * ((c.archiveHeroEndScale ?? 50) / 100);
        const width = height * hero.naturalWidth / hero.naturalHeight;
        const re = applyLayerEdit('ringmaster', w * .5, h * ((c.archiveHeroEndY ?? 28) / 100) + height * 0.5, width, height);
        if (!re.hidden) place('ringmaster', re.cx - re.lw / 2, re.cy - re.lh / 2, re.lw, re.lh, pale * .42);
        const s = toScreen(re.cx - re.lw / 2, re.cy - re.lh / 2, re.lw, re.lh);
        emitLayer('ringmaster', 'Ringmaster', 'media', s.cx, s.cy, s.lw, s.lh, 2, { worldScale: zoom });
      }
      ctx.filter = 'none';
      for (let i = 0; i < 4; i++) {
        const x = w * ((((at * (c.archiveFogSpeed ?? .66) * .11 + i * .37) % 1.6) + 1.6) % 1.6 - .3);
        const y = h * (.45 + i * .075);
        ctx.save();
        ctx.globalAlpha = (c.archiveFog ?? .22) * .35;
        ctx.translate(x, y);
        ctx.scale(1, .15 + i * .025);
        const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, w * .31);
        haze.addColorStop(0, '#c0b49b');
        haze.addColorStop(1, '#c0b49b00');
        fill(haze, -w * .31, -w * .31, w * .62, w * .62);
        ctx.restore();
      }
      ctx.restore();

      // Mood & bottom-shadow darkness gradient concentrated at lower edge during opening close-up
      const botDark = (c.archiveBottomShadow ?? .50) * mix(1.0, .20, pull);
      if (botDark > 0.01) {
        alpha(botDark, () => {
          const bGrad = ctx.createLinearGradient(0, h * .64, 0, h);
          bGrad.addColorStop(0, 'rgba(6,5,5,0)');
          bGrad.addColorStop(.55, 'rgba(6,5,5,.48)');
          bGrad.addColorStop(1, 'rgba(4,3,3,.92)');
          fill(bGrad, 0, h * .64, w, h * .36);
        });
      }

      // Z-sorted render queue: Headline (locked on stage plane Z=1.0) + Spectators (locked at fixed world Z planes!)
      const renderQueue = [];
      const titleZ = c.archiveTitleZ ?? 5;
      const titleAlpha = shot(1.65, 2.15) * (1 - shot(8.45, 9.10));
      if (titleAlpha > 0.002) {
        renderQueue.push({
          z: titleZ,
          order: -1,
          paint: () => {
            ctx.save();
            ctx.translate(w * screenX, h * screenY);
            ctx.scale(zoom, zoom);
            ctx.translate(-w * .5, -h * .5);
            const title = (c.archiveTitle ?? 'LIES AND EXPLOITATION').trim();
            const words = title.split(/\s+/u);
            const visible = at < 2.55 ? 1 : at < 3.05 ? 2 : words.length;
            const condense = c.archiveTitleCondense ?? .86;
            const ty = h * mix((c.archiveTitleStartY ?? 57) / 100, (c.archiveTitleEndY ?? 57) / 100, pull);
            const te = applyLayerEdit('headline', w * .5, ty, w * .44, h * .07);
            if (!te.hidden) alpha(titleAlpha, () => {
              ctx.save();
              ctx.translate(te.cx, te.cy);
              ctx.scale(condense * te.sc, 1.18 * te.sc);
              ctx.font = `900 ${h * .050}px "Times New Roman", Georgia, serif`;
              ctx.textBaseline = 'middle';
              ctx.textAlign = 'left';
              const maxWidth = w * .52;
              const fullWidth = Math.min(maxWidth, ctx.measureText(title).width);
              const shown = words.slice(0, visible).join(' ');
              ctx.shadowColor = 'rgba(18, 4, 4, 0.85)';
              ctx.shadowBlur = h * .014;
              for (const [sx, sy, color] of [
                [.004, .002, '#050303'],
                [.0024, .001, '#7a1916'],
                [-.0018, 0, '#297a88'],
                [0, 0, c.archiveTitleColor || '#f1ebe2']
              ]) {
                ctx.fillStyle = color;
                ctx.fillText(shown, w * sx - fullWidth / 2, h * sy, maxWidth);
              }
              ctx.shadowColor = 'transparent';
              ctx.restore();

              // Anamorphic light streak locked to headline center + brow level inside the SAME world rig
              const flareStrength = (c.archiveTitleFlare ?? .95) * shot(2.35, 3.15) * (1 - shot(7.2, 8.6));
              if (flareStrength > 0.01) {
                const flareColor = c.archiveStreakColor || '#41aaff';
                const topFlareY = ty - h * .002;
                alpha(flareStrength, () => {
                  const glow = ctx.createRadialGradient(w * .5, topFlareY, 0, w * .5, topFlareY, w * .28);
                  glow.addColorStop(0, '#ffffffdd');
                  glow.addColorStop(.20, flareColor + 'aa');
                  glow.addColorStop(.55, flareColor + '32');
                  glow.addColorStop(1, flareColor + '00');
                  ctx.save();
                  ctx.translate(w * .5, topFlareY);
                  ctx.scale(1, .06);
                  fill(glow, -w * .28, -w * .28, w * .56, w * .56);
                  ctx.restore();

                  const beam = ctx.createLinearGradient(w * .08, 0, w * .92, 0);
                  beam.addColorStop(0, flareColor + '00');
                  beam.addColorStop(.25, flareColor + 'bb');
                  beam.addColorStop(.5, '#ffffff');
                  beam.addColorStop(.75, flareColor + 'bb');
                  beam.addColorStop(1, flareColor + '00');
                  fill(beam, w * .08, topFlareY - h * .0022, w * .84, h * .0044);
                });
              }
            });
            ctx.restore();
            // Brow-level crisp cyan anamorphic streak above eyes (tracks ringmaster head scale)
            const browFlare = (c.archiveTitleFlare ?? .95) * shot(2.55, 3.35) * (1 - shot(6.8, 8.2));
            if (browFlare > 0.01) {
              const flareColor = c.archiveStreakColor || '#41aaff';
              const browY = h * screenY + (h * 0.44 - h * 0.5) * zoom;
              alpha(browFlare * 0.62, () => {
                const beam = ctx.createLinearGradient(0, 0, w, 0);
                beam.addColorStop(0, flareColor + '00');
                beam.addColorStop(.22, flareColor + 'bb');
                beam.addColorStop(.5, '#e8f6ff');
                beam.addColorStop(.78, flareColor + 'bb');
                beam.addColorStop(1, flareColor + '00');
                fill(beam, 0, browY - h * .0022, w, h * .0044);
              });
            }
            const te2 = applyLayerEdit('headline', w * .5, ty, w * .44, h * .07);
            emitLayer('headline', 'Headline', 'text',
              w * screenX + (te2.cx - w * 0.5) * zoom,
              h * screenY + (te2.cy - h * 0.5) * zoom,
              te2.lw * zoom, te2.lh * zoom, titleZ, { worldScale: zoom });
          }
        });
      }

      spectators.forEach((spec, idx) => {
        const proj = projectSpectator(spec, c, at, cam);
        if (!proj || proj.opacity <= 0.002) return;
        const person = images[proj.key];
        if (!person?.naturalWidth) return;
        const spLabel = spec[1] || proj.id;
        renderQueue.push({
          z: proj.z,
          order: idx,
          paint: () => {
            const height = h * proj.hNorm;
            const width = height * person.naturalWidth / person.naturalHeight;
            const se = applyLayerEdit(proj.id, w * proj.xNorm, h * proj.yTopNorm + height * 0.5, width, height);
            if (!se.hidden) {
              ctx.save();
              if (proj.blurPx > 0.35) {
                ctx.filter = `blur(${(proj.blurPx * (h / 720)).toFixed(2)}px)`;
              }
              ctx.translate(se.cx, se.cy - se.lh * 0.5);
              if (proj.mirror) ctx.scale(-1, 1);
              alpha(proj.opacity, () => place(proj.key, -se.lw / 2, 0, se.lw, se.lh, cooling));
              ctx.restore();
            }
            emitLayer(proj.id, spLabel, 'media', se.cx, se.cy, se.lw, se.lh, proj.z);
          }
        });
      });

      renderQueue.sort((a, b) => (a.z - b.z) || (a.order - b.order));
      for (const item of renderQueue) item.paint();
    }

    function print(key, x, y, width, height, angle, edge, chromatic=0) {
      ctx.save();
      ctx.translate(w * x, h * y);
      ctx.rotate(angle * Math.PI / 180);
      const style = c.archiveFrameStyle || 'Curved Archive Frame';
      const fw = c.archiveFrameWidth ?? 1;
      const curve = style === 'Curved Archive Frame' ? (c.archiveFrameCurve ?? .45) : 0;
      const effEdge = style === 'Borderless Full Bleed' ? 0 : edge * fw;
      const dw = w * width, dh = h * height, border = h * effEdge;
      const bx = -dw / 2 - border, by = -dh / 2 - border, bw = dw + border * 2, bh = dh + border * 2.1;

      ctx.shadowColor = `rgba(8,5,2,${c.archivePaperShadow ?? .74})`;
      ctx.shadowBlur = h * .028;
      ctx.shadowOffsetY = h * .018;

      const traceFramePath = (ox = 0, oy = 0, pad = 0) => {
        const x0 = bx + ox - pad, y0 = by + oy - pad, w0 = bw + pad * 2, h0 = bh + pad * 2;
        const bowY = h0 * curve * 0.045;
        const bowX = w0 * curve * 0.018;
        ctx.beginPath();
        if (style === 'Torn Deckle Print') {
          const steps = 14;
          ctx.moveTo(x0, y0);
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + (w0 * i) / steps, y0 + ((i % 2 ? 1 : -1) * h * .0035));
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + w0 + ((i % 2 ? 1 : -1) * h * .0035), y0 + (h0 * i) / steps);
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + w0 - (w0 * i) / steps, y0 + h0 + ((i % 2 ? 1 : -1) * h * .0035));
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + ((i % 2 ? 1 : -1) * h * .0035), y0 + h0 - (h0 * i) / steps);
          ctx.closePath();
        } else if (curve > 0.01) {
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(x0 + w0 / 2, y0 + bowY, x0 + w0, y0);
          ctx.quadraticCurveTo(x0 + w0 - bowX, y0 + h0 / 2, x0 + w0, y0 + h0);
          ctx.quadraticCurveTo(x0 + w0 / 2, y0 + h0 - bowY, x0, y0 + h0);
          ctx.quadraticCurveTo(x0 + bowX, y0 + h0 / 2, x0, y0);
          ctx.closePath();
        } else {
          ctx.rect(x0, y0, w0, h0);
        }
      };

      if (effEdge > 0 && style !== 'Custom Frame Image') {
        const chromAmt = Math.max(0, chromatic);
        if (chromAmt > 0.02) {
          ctx.strokeStyle = `rgba(60, 225, 235, ${chromAmt * 0.72})`;
          ctx.lineWidth = Math.max(2, h * .007);
          traceFramePath(-w * .0025, 0); ctx.stroke();
          ctx.strokeStyle = `rgba(235, 70, 55, ${chromAmt * 0.55})`;
          traceFramePath(w * .0025, 0); ctx.stroke();
        }
        ctx.fillStyle = style === 'Dark Cinema Matte' ? '#141210' : (c.archivePaperColor || '#dcd2c2');
        traceFramePath();
        ctx.fill();
        if (style === 'Dark Cinema Matte') {
          ctx.strokeStyle = 'rgba(205, 168, 108, 0.55)';
          ctx.lineWidth = Math.max(1, h * .0025);
          ctx.strokeRect(-dw / 2 - border * .2, -dh / 2 - border * .2, dw + border * .4, dh + border * .4);
        }
      }
      ctx.shadowColor = 'transparent';
      if (key !== 'crowd' || c['archive-crowd']) {
        place(key, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.save();
        ctx.translate(-dw / 2, -dh / 2);
        ctx.scale(dw / w, dh / h);
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        audience(settledAudience);
        ctx.restore();
      }
      if (style === 'Custom Frame Image' && images.frame?.naturalWidth) {
        place('frame', bx, by, bw, bh);
      }
      ctx.restore();
    }

    function portrait() {
      // Continuous OpenCV-measured whip-pan settle & creeping zoom (zero dead stop!)
      const irisStart = c.archiveEyeTime ?? 16.95;
      const red = phase(irisStart, Math.max(irisStart + .15, 17.95));
      const zoom = evalPchip(EYE_SCALE_KEYS, t);
      const ctrY = evalPchip(EYE_CY_KEYS, t);
      ctx.save();
      const pe = applyLayerEdit('face-cool', w * 0.5, h * 0.5, w, h);
      ctx.translate(w * 0.5 + pe.dx, h * ctrY + pe.dy);
      ctx.scale(zoom * pe.sc, zoom * pe.sc);
      ctx.translate(-w * 0.5, -h * 0.5);
      if (!pe.hidden) place('face-cool', 0, 0, w, h);
      emitLayer('face-cool', 'Closing Portrait', 'media', w * 0.5 + pe.dx, h * ctrY + pe.dy, w * zoom * pe.sc, h * zoom * pe.sc, 10, { worldScale: zoom });
      if (red > 0.02) {
        emitLayer('iris-eyes', 'Glowing Eyes', 'shape', w * 0.5 + pe.dx, h * (ctrY - 0.03 * zoom * pe.sc) + pe.dy, w * 0.44 * zoom * pe.sc, h * 0.16 * zoom * pe.sc, 12, { worldScale: zoom });
      }
      if (!impactEdits['iris-eyes']?.hidden) {
      if (c.archiveEyeTint !== 'Custom tint') {
        alpha(red, () => {
          place('iris-left', 0, 0, w, h);
          place('iris-right', 0, 0, w, h);
        });
      } else if (red > 0) {
        eyes ||= document.createElement('canvas');
        if (eyes.width !== Math.ceil(w) || eyes.height !== Math.ceil(h)) {
          eyes.width = Math.ceil(w);
          eyes.height = Math.ceil(h);
        }
        const layer = eyes.getContext('2d');
        layer.clearRect(0, 0, w, h);
        layer.globalCompositeOperation = 'source-over';
        for (const key of ['iris-left', 'iris-right']) {
          if (images[key]?.naturalWidth) layer.drawImage(images[key], 0, 0, w, h);
        }
        layer.globalCompositeOperation = 'source-in';
        layer.fillStyle = c.archiveEyeColor || '#df291a';
        layer.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'color';
        ctx.globalAlpha = red;
        ctx.drawImage(eyes, 0, 0);
      }
      }
      ctx.restore();
    }

    fill('#0a0808', 0, 0, w, h);
    if (t < paperReveal) {
      audience(t);
      alpha((c.archiveStreaks ?? .52) * phase(.92, 1.6) * (1 - phase(paperReveal - .25, paperReveal)), () => {
        const color = c.archiveStreakColor || '#41aaff';
        const speed = c.archiveStreakSpeed ?? .65;
        const thickness = c.archiveStreakWidth ?? 1.35;
        const bloom = c.archiveStreakBloom ?? .74;
        const offset = (c.archiveStreakHeight ?? 0) / 100;
        const bands = [[.31, .17, .72], [.42, .71, .64], [.72, .30, .74], [.86, .95, .45]];
        for (const [y, seed, strength] of bands) {
          const position = t * speed * .42 + seed;
          const x = w * ((position - Math.floor(position)) * 1.86 - .43);
          const cy = h * (y + offset);
          alpha(strength * bloom, () => {
            ctx.save();
            ctx.translate(x, cy);
            ctx.scale(w * .48, h * .025 * thickness);
            const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
            glow.addColorStop(0, color);
            glow.addColorStop(.22, color + '96');
            glow.addColorStop(.56, color + '35');
            glow.addColorStop(1, color + '00');
            fill(glow, -1, -1, 2, 2);
            ctx.restore();
          });
          const core = ctx.createLinearGradient(x - w * .38, 0, x + w * .38, 0);
          core.addColorStop(0, color + '00');
          core.addColorStop(.46, color);
          core.addColorStop(1, color + '00');
          alpha(strength, () => fill(core, x - w * .38, cy, w * .76, Math.max(1, h * .0028 * thickness)));
        }
      });
    } else {
      // Portrait sits beneath the rising rigged tabletop so the whip-pan upward reveals it seamlessly!
      if (t >= 15.10) portrait();
      const wipeDur = Math.max(.4, c.archiveWipe ?? 1.05);
      const wipeT = t <= 15.00 ? t : 15.00 + (t - 15.00) * (1.05 / wipeDur);
      const tbZoom = evalPchip(TABLE_ZOOM_KEYS, wipeT);
      const tbCtrY = evalPchip(TABLE_CY_KEYS, wipeT);
      if (tbCtrY > -0.58) {
        ctx.save();
        // SINGLE RIGGED 3D TABLETOP CAMERA wrapping wood grain + ALL 4 prints together!
        ctx.translate(w * 0.5, h * tbCtrY);
        ctx.scale(tbZoom, tbZoom);
        ctx.translate(-w * 0.5, -h * 0.5);

        const border = phase(paperReveal, paperReveal + .26);
        const shrink = phase(9.34, 10.12);
        // Oversized warm wooden tabletop surface moves IN LOCKSTEP with the cards!
        alpha(phase(paperReveal + .05, 9.65), () => {
          fill('#3e2615', -w * 0.9, -h * 0.9, w * 2.8, h * 2.8);
          const woodGlow = ctx.createRadialGradient(w * .5, h * .46, h * .08, w * .5, h * .48, w * .85);
          woodGlow.addColorStop(0, '#724929');
          woodGlow.addColorStop(.55, '#472b17');
          woodGlow.addColorStop(1, '#1a0e07');
          fill(woodGlow, -w * 0.9, -h * 0.9, w * 2.8, h * 2.8);
          alpha(.88, () => place('table', -w * 0.35, -h * 0.45, w * 1.70, h * 1.90));
        });

        // Print 0: Settled crowd photograph pulling back smoothly from REF 19.0s curved frame into table
        const crowdEase = 1 - Math.pow(1 - shrink, 2.0);
        const tbScreen = (wx, wy, ww, wh) => ({
          cx: w * 0.5 + (wx - w * 0.5) * tbZoom,
          cy: h * tbCtrY + (wy - h * 0.5) * tbZoom,
          lw: ww * tbZoom, lh: wh * tbZoom
        });
        const cardNames = {
          'crowd-print': 'Crowd Photograph',
          'mermaid': 'Mermaid Photograph',
          'bearded-man': 'Bearded Man Photograph',
          'aged-161': 'Aged 161 Years Photograph'
        };
        if (t < 11.45) {
          const cw = mix(.87, .49, crowdEase), ch = mix(.82, .48, crowdEase);
          const ce = applyLayerEdit('crowd-print', w * .5, h * .5, w * cw, h * ch);
          if (!ce.hidden) alpha(1 - phase(10.85, 11.45), () => print(
            'crowd', ce.cx / w, ce.cy / h, ce.lw / w, ce.lh / h,
            (c.archiveTilt ?? -1.5) * crowdEase, .031 * border, 0.66 * border * (1 - crowdEase * 0.85)
          ));
          const s = tbScreen(ce.cx, ce.cy, ce.lw, ce.lh);
          emitLayer('crowd-print', cardNames['crowd-print'], 'media', s.cx, s.cy, s.lw, s.lh, 1, { worldScale: tbZoom });
        }

        // Cards laid onto the rigged wooden table plane (calibrated directly to REF 20.0s, 21.0s, 22.8s, 24.5s)
        const spacing = c.archiveSpacing ?? .31;
        const cards = [
          // [key, start, settleStart, endX, endY, startW, startH, endW, endH, angle]
          ['mermaid',     9.95,  10.65, .5 - spacing, .54, .60, .52, .37, .40, -1.8],
          ['bearded-man', 10.75, 11.75, .5 + spacing, .54, .82, .72, .38, .45, -1.6],
          ['aged-161',    12.05, 12.60, .495,         .44, .46, .60, .43, .55, -0.4]
        ];
        ctx.save();
        ctx.filter = 'brightness(0.86) contrast(1.04)';
        cards.forEach(([key, start, settleStart, endX, endY, startW, startH, endW, endH, angle], idx) => {
          if (t < start) return;
          const enter = ease((t - start) / .48);
          const settle = ease((t - settleStart) / .95);
          const cx = mix(key === 'mermaid' ? .41 : key === 'bearded-man' ? .40 : .485, endX, settle);
          const cy = mix(1.38, mix(key === 'mermaid' ? .72 : key === 'bearded-man' ? .55 : .52, endY, settle), enter);
          const cw = mix(startW, endW, settle);
          const ch = mix(startH, endH, settle);
          const ke = applyLayerEdit(key, cx * w, cy * h, cw * w, ch * h);
          if (!ke.hidden) print(key, ke.cx / w, ke.cy / h, ke.lw / w, ke.lh / h, angle * enter, .026);
          const s = tbScreen(ke.cx, ke.cy, ke.lw, ke.lh);
          emitLayer(key, cardNames[key] || key, 'media', s.cx, s.cy, s.lw, s.lh, 4 + idx, { worldScale: tbZoom });
        });
        ctx.restore();
        ctx.restore();
      }
    }
    // Soft atmospheric halation bloom over stage/text highlights
    const halation = (c.archiveHalation ?? .32) * (t < paperReveal ? 1.0 : .35);
    if (halation > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glow = ctx.createRadialGradient(w * .5, h * .44, h * .05, w * .5, h * .44, w * .46);
      glow.addColorStop(0, `rgba(255, 224, 185, ${(halation * 0.24).toFixed(3)})`);
      glow.addColorStop(.55, `rgba(180, 145, 115, ${(halation * 0.10).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      fill(glow, 0, 0, w, h);
      ctx.restore();
    }
    alpha(c.archiveVignette ?? .44, () => {
      const shade = ctx.createRadialGradient(w * .5, h * .48, h * .21, w * .5, h * .48, w * .59);
      shade.addColorStop(0, '#0000');
      shade.addColorStop(.52, '#0002');
      shade.addColorStop(1, '#000');
      fill(shade, 0, 0, w, h);
    });
    // Multi-depth procedural rain streaks (active over outdoor crowd 5.4s..8.68s and closing dark portrait 15.2s..18.0s)
    const rainPresence = t < paperReveal ? phase(5.4, 6.3) : phase(15.2, 16.0);
    const rainAmt = (c.archiveRain ?? .42) * rainPresence;
    if (rainAmt > 0.01) {
      const fallSpeed = c.archiveRainSpeed ?? 1.35;
      const slantRad = ((c.archiveRainAngle ?? 7) * Math.PI) / 180;
      const dxDrop = Math.sin(slantRad);
      const dyDrop = Math.cos(slantRad);
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i <= 78; i++) {
        const layer = i % 3; // 0: distant fine mist-rain, 1: midground streaks, 2: close crisp streaks
        const seedX = noise(i * 3.17) % 1;
        const seedY = noise(i * 7.91) % 1;
        const spd = (0.65 + layer * 0.35 + (noise(i * 1.3) % 0.45)) * fallSpeed;
        const prog = (seedY + t * spd) % 1.18 - 0.12;
        const x0 = w * ((seedX + prog * dxDrop * 0.35 + 1) % 1);
        const y0 = h * prog;
        const len = h * (0.028 + layer * 0.025 + (noise(i * 2.1) % 0.032));
        const op = rainAmt * (0.10 + layer * 0.11 + (noise(i * 5.3) % 0.14));
        const x1 = x0 + dxDrop * len;
        const y1 = y0 + dyDrop * len;
        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, 'rgba(205, 222, 238, 0)');
        grad.addColorStop(.55, `rgba(205, 224, 242, ${(op * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(235, 245, 255, ${op.toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.65, w * (0.00055 + layer * 0.00042));
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
    alpha(c.archiveDust ?? .28, () => {
      for (let i = 1; i <= 28; i++) {
        const x = w * ((noise(i) + t * .021) % 1), y = h * ((noise(i + 32) + t * .015) % 1);
        fill(i % 4 ? '#caad8e8f' : '#78939b82', x, y, w * .001, h * .0018);
      }
    });
  }

  function hitTest(c, progress, nx, ny) {
    const t = clamp(progress) * 18;
    if (t >= paperReveal) {
      if (t < 15.2 && nx >= 0.06 && nx <= 0.94 && ny >= 0.08 && ny <= 0.92) {
        return { kind: 'frame' };
      }
      return null;
    }
    const cam = stageCamera(c, t);
    const active = spectators
      .map((spec, idx) => ({ proj: projectSpectator(spec, c, t, cam), idx }))
      .filter(item => item.proj && item.proj.opacity > 0.05)
      .sort((a, b) => (b.proj.z - a.proj.z) || (b.idx - a.idx));

    for (const { proj } of active) {
      const aspect = proj.key === 'spectator-hat' ? 0.34 : proj.key === 'spectator-small' ? 0.41 : 0.72;
      const wNorm = proj.hNorm * aspect;
      if (nx >= proj.xNorm - wNorm / 2 && nx <= proj.xNorm + wNorm / 2 && ny >= proj.yTopNorm && ny <= proj.yTopNorm + proj.hNorm) {
        return { kind: 'spectator', id: proj.id, mode: proj.pScreen < 0.5 ? 'start' : 'end' };
      }
    }
    const pull = clamp((t - 4.65) / 4.25);
    const titleWorldY = mix((c.archiveTitleStartY ?? 65) / 100, (c.archiveTitleEndY ?? 65) / 100, pull);
    const titleY = cam.screenY + (titleWorldY - 0.5) * cam.zoom;
    if (t >= 1.65 && Math.abs(ny - titleY) < 0.08 && nx > 0.15 && nx < 0.85) {
      return { kind: 'headline', mode: pull < 0.5 ? 'start' : 'end' };
    }
    return null;
  }

  window.CarnivalArchive = { scene, fields, draw, hitTest, spectators, media, mediaSource, matches };
})();
