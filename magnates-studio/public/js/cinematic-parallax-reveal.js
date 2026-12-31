(() => {
  const scene = 'Cinematic Parallax Reveal';
  const root = '/assets/cinematic-parallax-reveal/';
  const stories = {
    'Workshop': null,
    'The Unsent Letter': {
      background: 'parlor', ending: 'parlor-end', preview: 'parlor-preview',
      camera: 'Pullback + Subject Rise', transition: 'Soft Volumetric Fog',
      connected: [{ key: 'woman', label: 'Seated woman and settee', x: 49, y: 63, height: 69, depth: 1, order: 30 }],
      layered: [
        { key: 'settee', label: 'Velvet settee', x: 49, y: 70.5, height: 54.5, depth: 1, order: 20 },
        { key: 'woman-separate', label: 'Seated woman', x: 55, y: 63, height: 68, depth: 1, order: 30 }
      ]
    },
    'Last Dispatch': {
      background: 'station', ending: 'station-end', preview: 'station-preview',
      camera: 'Vertical Crane Reveal', transition: 'Fire',
      connected: [{ key: 'operator', label: 'Telegraph operator and counter', x: 45, y: 57, height: 83, depth: 1, order: 30 }]
    },
    'Courier at First Light': {
      background: 'ridge', ending: 'ridge-end', preview: 'ridge-preview',
      camera: 'Cinematic Lateral Drift', transition: 'Billowing Clouds',
      connected: [{ key: 'courier', label: 'Mounted courier', x: 48, y: 61, height: 75, depth: 1, order: 30 }]
    }
  };
  const storyFor = c => stories[c.cprStory] || null;
  const storyLayers = c => {
    const story = storyFor(c);
    return story ? (c.cprStoryRig === 'Separate person and settee' && story.layered || story.connected) : null;
  };
  const storyArtwork = Object.values(stories).filter(Boolean).flatMap(story => [
    [story.background, 'Opening background'], [story.ending, 'Closing background'],
    ...[...story.connected, ...(story.layered || [])].map(({ key, label }) => [key, label])
  ]);
  const media = {
    ...Object.fromEntries(storyArtwork),
    workshop: 'Workshop background',
    'inventor-belljar': 'Bell jar & rods cutout',
    'inventor-blueprints': 'Blueprints & oil lamp cutout',
    'inventor-desk': 'Original connected cutout',
    'inventor-wide': 'Connected cutout · reference framing',
    'inventor-wide-first': 'Connected cutout · wider view',
    'inventor': 'Seated inventor',
    'chair': 'Chair',
    'desk': 'Workbench and tools',
    'mountain-sunset': 'Sunset valley & sky (2-layer)',
    'summit-man-rocks': 'Man & rocky ledge (2-layer)',
    'mountain-background': 'Mountain sky & valley (legacy)',
    'summit-rocks': 'Foreground summit rocks (legacy)',
    'summit-man': 'Summit silhouette man (legacy)',
    fire: 'Explosion fireball texture',
    parcel: 'Parachute parcel',
    'overlay-image': 'Custom overlay image',
    'backdrop-image': 'Custom backdrop layer',
    clouds: 'Transition cloud texture',
    cathedral: 'Cathedral layer (optional)',
    'mountain-composite': 'Mountain composite (preview)'
  };

  const mediaSource = (key, c) => c['cpr-' + key] || (
    key === 'fire' ? '/assets/fire-explosion.jpg'
    : key === 'parcel' ? '/assets/sky-drop/parcel.webp'
    : key === 'overlay-image' || key === 'backdrop-image' ? ''
    : key === 'clouds' ? '/assets/sky-drop/cloud-layer-front.webp'
    : root + key + '.webp'
  );
  const matches = id => id === 'cinematic-parallax-reveal';

  const foregroundModes = [
    'Bell jar & rods',
    'Blueprints & oil lamp',
    'Original cutout',
    'Wide connected cutout',
    'Wider connected cutout',
    'Separate layers'
  ];
  const foregroundMode = c => foregroundModes.includes(c.cprForegroundMode)
    ? c.cprForegroundMode
    : 'Bell jar & rods';
  const foregroundPreview = mode => root + ({
    'Bell jar & rods': 'preview-belljar.webp?v=1',
    'Blueprints & oil lamp': 'preview-blueprints.webp?v=1',
    'Original cutout': 'preview-original.webp?v=4',
    'Wide connected cutout': 'preview-wide.webp?v=4',
    'Wider connected cutout': 'preview-wide-first.webp?v=5'
  }[mode] || 'preview-layered.webp?v=4');

  const workshopLayers = [
    { key: 'desk', label: 'Workbench', x: 52, y: 77, height: 85, depth: .58, order: 20 },
    { key: 'inventor', label: 'Inventor', x: 40, y: 56, height: 81, depth: 1, order: 30 },
    { key: 'chair', label: 'Chair', x: 39, y: 94, height: 42, depth: 1, order: 40 }
  ];
  // Exact 7 edge/depth clocks measured from Freak Show Billionaire (33.40s / c=4.90s), 8 total with main Clock 1
  const edgeClocks = [
    { x: 25.5, y: -2.0, radius: 23.0, delay: 2.02, blur: 1.5, depth: 1.15, order: 35, opacity: 1.0, handSpeed: 1.25 },
    { x: 11.0, y: 29.0, radius: 6.5, delay: 0.70, blur: 1.5, depth: 0.44, order: 5, opacity: 0.62, handSpeed: 0.95 },
    { x: 6.5, y: 8.5, radius: 6.8, delay: 1.00, blur: 3.0, depth: 0.36, order: 5, opacity: 0.34, handSpeed: 0.85 },
    { x: 8.5, y: 98.5, radius: 12.8, delay: 1.35, blur: 1.5, depth: 1.38, order: 50, opacity: 0.96, handSpeed: 1.05 },
    { x: 91.5, y: 100.5, radius: 21.0, delay: 1.25, blur: 1.1, depth: 1.55, order: 50, opacity: 1.0, handSpeed: 1.35 },
    { x: 98.0, y: 32.5, radius: 12.2, delay: 1.55, blur: 1.8, depth: 0.56, order: 5, opacity: 0.66, handSpeed: 1.0 },
    { x: 81.2, y: 8.5, radius: 6.8, delay: 1.25, blur: 3.0, depth: 0.40, order: 5, opacity: 0.34, handSpeed: 0.9 }
  ];
  const connectedLayers = [
    { key: 'inventor-belljar', label: 'Bell jar & rods', x: 50, y: 50, height: 105, depth: 1, order: 30, brightness: 108 },
    { key: 'inventor-blueprints', label: 'Blueprints & oil lamp', x: 50, y: 50, height: 105, depth: 1, order: 30, brightness: 90 },
    { key: 'inventor-desk', label: 'Original cutout', x: 50, y: 54, height: 100, depth: 1, order: 30 },
    { key: 'inventor-wide', label: 'Wide cutout', x: 50, y: 59, height: 86, width: 124, depth: 1, order: 30 },
    { key: 'inventor-wide-first', label: 'Wider cutout', x: 50, y: 55, height: 84, depth: 1, order: 30 }
  ];
  const foregroundLayers = mode => {
    const layer = connectedLayers[foregroundModes.indexOf(mode)];
    return layer ? [layer] : workshopLayers;
  };
  const layerFields = [...workshopLayers, ...connectedLayers, ...Object.values(stories).filter(Boolean).flatMap(story => [...story.connected, ...(story.layered || [])])].flatMap(({ key, label, x, y, height, width, depth, order, brightness }) => [
    [key+'X', label+' X', -50, 150, .5, x],
    [key+'Y', label+' Y', -50, 150, .5, y],
    [key+'Height', label+' height', 5, 150, .5, height],
    [key+'Width', label+' width stretch (%)', 60, 150, 1, width ?? 100],
    [key+'Depth', label+' depth', 0, 2, .05, depth],
    [key+'Order', label+' stacking order', 0, 60, 1, order],
    [key+'Opacity', label+' opacity', 0, 1, .02, 1],
    [key+'Blur', label+' blur', 0, 15, .25, 0],
    [key+'Brightness', label+' brightness', 30, 160, 1, brightness ?? 88]
  ].map(([suffix, ...field]) => ['cprLayer-'+suffix, ...field]));
  const clockFields = edgeClocks.flatMap((clock, index) => [
    ['x', 'X', -25, 125, .5], ['y', 'Y', -25, 125, .5],
    ['radius', 'radius', 1, 40, .5], ['delay', 'delay (s)', 0, 4, .05],
    ['blur', 'blur', 0, 12, .25], ['depth', 'depth', 0, 2, .05],
    ['opacity', 'opacity', 0, 1, .02], ['handSpeed', 'hand speed', 0, 3, .05],
    ['order', 'stacking order', 0, 60, 1]
  ].map(([key, label, ...range]) => ['cprRing-'+index+'-'+key,
    'Clock '+(index+2)+' '+label, ...range, clock[key]]));

  const fields = [
    ...Object.entries(media).map(([key, label]) => ['cpr-' + key, 'Replace ' + label, 'image', null, null, '']),
    ['cprStory', 'Story preset', Object.keys(stories)],
    ['cprStoryRig', 'Seated foreground', ['Connected cutout', 'Separate person and settee']],
    ['cprForegroundMode', 'Workshop foreground', foregroundModes],
    ...layerFields,
    ...clockFields,
    ['cprWhipTravel', 'Whip travel (% of frame)', 0, 180, 1, 108],
    ['cprWhipDuration', 'Whip duration (s)', .15, .85, .02, .64],
    ['cprFogDelay', 'Fog delay after whip starts (s)', 0, .55, .02, .22],
    ['cprTransDuration', 'Transition duration (s)', .3, 2.0, .02, .92],
    ['cprMainClockDepth', 'Main clock depth', .2, 1.5, .05, .64],
    ['cprMainClockBlur', 'Main clock blur', 0, 12, .25, .6],
    ['cprMainClockOpacity', 'Main clock opacity', 0, 1, .02, 1.0],
    // Camera Movement Preset (with visual preview in Inspector)
    ['cprCameraMotion', 'Camera movement', [
      'Story default',
      'Pullback + Subject Rise',
      'Direct Optical Push-In',
      'Zoom Punch + Settle',
      'Cinematic Lateral Drift',
      'Vertical Crane Reveal',
      'Static Framed'
    ]],
    ['cprMotionSpeed', 'Camera motion speed', .4, 2.2, .05, 1.0],
    // Scene 1: Darkness Opening, Workshop & Subject
    ['cprDarkOpen', 'Darkness open duration', .3, 2.5, .05, 1.15],
    ['cprDarkColor', 'Darkness & shadow color', '#070505'],
    ['cprDarkIntensity', 'Darkness intensity', 0, 1.5, .02, 1.0],
    ['cprSceneContrast', 'Scene contrast', .7, 1.6, .02, 1.06],
    ['cprBgStartZoom', 'Workshop start zoom', 1.0, 2.0, .02, 1.74],
    ['cprBgEndZoom', 'Workshop end zoom', .9, 1.5, .02, 1.00],
    ['cprBgBlur', 'Workshop depth blur', 0, 10, .25, 3.25],
    ['cprBgBrightness', 'Workshop brightness (%)', 40, 140, 1, 90],
    ['cprBgSaturate', 'Workshop saturation (%)', 0, 180, 1, 92],
    ['cprFogColor', 'Workshop fog color', '#d89e5c'],
    ['cprFog', 'Workshop fog intensity', 0, 1.5, .02, .72],
    ['cprWorkshopGrade', 'Workshop shadow grade', 0, 1, .02, .30],
    ['cprWorkshopGradeColor', 'Workshop shadow tint', '#100c10'],
    ['cprVignetteColor', 'Vignette tint', '#070505'],
    ['cprVignetteSize', 'Vignette clear center (%)', 5, 55, 1, 25],
    ['cprGroundFog', 'Ground haze density', 0, 1, .02, .78],
    ['cprGroundFogColor', 'Ground haze tint', '#100b09'],
    ['cprGroundFogHeight', 'Ground haze start (%)', 30, 95, 1, 65],
    ['cprGroundFogFeather', 'Ground haze falloff (%)', 2, 65, 1, 28],
    ['cprRightShadow', 'Right-side shadow fog', 0, 1.5, .02, .92],
    ['cprSubjectStartY', 'Subject start Y', -20, 120, 1, 54],
    ['cprSubjectEndY', 'Subject end Y', -20, 40, 1, 0],
    ['cprSubjectScale', 'Subject scale', .6, 1.6, .02, .78],
    ['cprSubjectEntryScale', 'Subject close-up entry scale', 1.0, 4.0, .05, 2.08],
    ['cprSubjectDepth', 'Subject parallax depth', 0, 2, .05, 1.0],
    // Scene Overlay Graphics (generalized from Procedural Clocks)
    ['cprObject', 'Scene element', ['Off', 'Parachute parcels', 'Balls', 'Custom shape', 'Imported image']],
    ['cprObjectShape', 'Custom shape', ['Circle', 'Rectangle', 'Diamond']],
    ['cprObjectColor', 'Element color', '#ff723b'],
    ['cprObjectX', 'Element X', 0, 100, 1, 50],
    ['cprObjectY', 'Element Y', 0, 100, 1, 45],
    ['cprObjectSize', 'Element size', 2, 65, 1, 14],
    ['cprObjectCount', 'Element count', 1, 9, 1, 3],
    ['cprObjectMotion', 'Element motion', ['Fall', 'Rise', 'Drift', 'Hold']],
    ['cprObjectStart', 'Element start', 0, 9, .05, 0],
    ['cprObjectDuration', 'Element duration', .2, 9, .05, 5],
    ['cprObjectPlane', 'Element stacking', ['In front of subject', 'Behind subject']],
    ['cprText', 'Scene text', ''],
    ['cprTextColor', 'Text color', '#fff4dd'],
    ['cprTextX', 'Text X', 5, 95, 1, 50],
    ['cprTextY', 'Text Y', 5, 95, 1, 20],
    ['cprTextSize', 'Text size', 2, 20, .5, 7],
    ['cprTextStart', 'Text start', 0, 9, .05, 0],
    ['cprTextDuration', 'Text duration', .2, 9, .05, 5],
    ['cprBackdrop', 'Backdrop layer', ['Off', 'Fog', 'Clouds', 'Fire', 'Imported image']],
    ['cprBackdropOpacity', 'Backdrop opacity', 0, 1, .02, .35],
    ['cprBackdropColor', 'Fog tint', '#675447'],
    ['cprLiftLight', 'Summit light intensity', 0, 2, .02, .85],
    ['cprLiftLightColor', 'Summit light color', '#ff9e34'],
    ['cprLiftLightStart', 'Summit light start', 5, 9, .05, 6.5],
    ['cprLiftLightY', 'Summit light height', 0, 100, 1, 42],
    ['cprClockOn', 'Overlay graphic style', ['Story default', 'Chronometer Rings', 'Roman Dials', 'Astrolabe Compass', 'Gearwork Escapement', 'Pulse Radials', 'Off']],
    ['cprClockMotion', 'Clock motion mode', ['Sweep & Whip-Drop', 'Drift & Rotate', 'Pulse & Tick', 'Static Hold']],
    ['cprClockColor', 'Ring glow color', '#ff3b14'],
    ['cprClockHandColor', 'Hand glow color', '#ff8a24'],
    ['cprClockRingWidth', 'Ring thickness', .4, 2.2, .05, 1.0],
    ['cprClockGlassFill', 'Dial glass tint', 0, .6, .02, .18],
    ['cprClockInnerRing', 'Inner hairline ring', ['Off', 'On']],
    ['cprClockGlow', 'Clock glow bloom', 0, 2.0, .05, 1.0],
    ['cprClockX', 'Main overlay X', 15, 85, .5, 50],
    ['cprClockY', 'Main overlay Y', 5, 75, .5, 23.0],
    ['cprClockSize', 'Main overlay radius', 5, 28, .5, 19.0],
    ['cprClockStart', 'Overlay start time', 1.2, 4.5, .05, 2.25],
    ['cprClockSpeed', 'Overlay animation speed', .2, 3, .05, 1.15],
    ['cprExtraClocks', 'Depth-blurred edge overlays', 0, 7, 1, 7],
    // Procedural Ambient Particles
    ['cprDustStyle', 'Ambient particles', ['Off', 'Warm Dust Motes', 'Floating Embers', 'Golden Sparks', 'Bokeh Orbs']],
    ['cprDustAmount', 'Particle density', 0, 2.0, .05, .7],
    ['cprDustColor', 'Particle color', '#ffcb7a'],
    ['cprDustSpeed', 'Particle speed', .2, 3.0, .05, 1.0],
    // Transition Layer & Scene 2: Mountain Parallax
    ['cprTransStyle', 'Transition layer style', ['Story default', 'Soft Volumetric Fog', 'Billowing Clouds', 'Atmospheric Smoke', 'Cinema Wipe', 'Radial Portal', 'Vertical Curtain', 'Flash Dip', 'Fire']],
    ['cprTransStart', 'Transition start time', 4.2, 6.8, .05, 5.02],
    ['cprMatteColor', 'Transition fog color', '#13100d'],
    ['cprMatteIntensity', 'Transition fog density', .2, 1.5, .02, 1.0],
    ['cprMatteContrast', 'Transition contrast', .6, 1.8, .02, 1.08],
    ['cprMatteFeather', 'Transition softness', .2, 1.8, .05, 1.25],
    ['cprMtnParallax', '2.5D mountain parallax', 0, 2, .05, 1.0],
    ['cprMountainRig', 'Mountain rig', ['Connected man & rocks (2-layer)', 'Legacy separate layers (3-layer)']],
    ['cprMtnBrightness', 'Mountain brightness', .7, 2.0, .02, 1.12],
    ['cprMtnSepia', 'Mountain sepia (%)', 0, 100, 1, 10],
    ['cprMtnSaturate', 'Mountain saturation (%)', 0, 200, 1, 108],
    ['cprCathedral', 'Cathedral silhouette', ['Off', 'Behind mountain', 'In front (subtle)']],
    ['cprCathedralOpacity', 'Cathedral opacity', 0, 1, .02, .42],
    ['cprManScale', 'Summit man scale', .7, 1.5, .02, .86],
    ['cprManY', 'Summit man Y offset', -25, 25, 1, -1],
    // Optical Flares & Real Fire Explosion
    ['cprFlareStyle', 'Flare style', ['Anamorphic Classic', 'Twin Laser Streaks', 'Soft Halo Bloom', 'Off']],
    ['cprBacklight', 'Backlight sun bloom', 0, 1.5, .02, 1.38],
    ['cprFlareIntensity', 'Optical flare intensity', 0, 1.5, .02, .88],
    ['cprFlareColor', 'Anamorphic streak color', '#38e8ff'],
    ['cprFlareGhostColor', 'Coat ghost tint', '#36eb96'],
    ['cprFlareNeckY', 'Collar flare height (%)', 15, 55, .5, 31.5],
    ['cprFlareGhostY', 'Coat ghost height (%)', 30, 70, .5, 49.0],
    ['cprFlareStreakY', 'Lower streak height (%)', 35, 90, .5, 66.5],
    ['cprChromatic', 'Chromatic aberration', 0, 1.5, .02, .45],
    ['cprStoryFire', 'Fire cue', ['Story default', 'On', 'Off']],
    ['cprExplosionStyle', 'Explosion style', ['Dual Fireball Merge', 'Shockwave Rings', 'Amber Inferno Wash', 'Sparks & Flash']],
    ['cprLightLeak', 'Fire explosion intensity', 0, 1.5, .02, 1.18],
    ['cprExplosionDir', 'Explosion direction', ['Inward Merge', 'Outward Burst', 'Upward Rise']],
    ['cprExplosionSideBias', 'Side blow-out timing', .2, 1.0, .02, .62],
    ['cprExplosionFlashColor', 'Collision flash color', '#fffdf4'],
    ['cprLeakColor', 'Explosion core color', '#ffdf1a'],
    ['cprLeakGlowColor', 'Explosion flame color', '#ff7b00'],
    ['cprLeakContrast', 'Explosion contrast', .6, 2.2, .05, 1.38],
    ['cprLightLeakStart', 'Explosion start time', 0, 8.95, .05, 7.38],
    ['cprFireDuration', 'Explosion duration', .2, 9, .05, 1.62],
    ['cprFireScale', 'Fire size', .25, 2, .05, 1],
    ['cprFireFlash', 'Collision flash', 0, 1.5, .05, 1.15],
    ['cprFilmGrain', 'Film grain', 0, .4, .01, 0],
    ['cprVignette', 'Vignette strength', 0, 1, .02, .60]
  ];

  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => {
    const p = clamp(x);
    return p * p * (3 - 2 * p);
  };
  const mix = (a, b, p) => a + (b - a) * p;
  // Smooth monotone PCHIP curve evaluator for OpenCV-measured keyframes [[t, v], ...]
  function evalPchip(keys, t) {
    if (t <= keys[0][0]) return keys[0][1];
    const last = keys.length - 1;
    if (t >= keys[last][0]) return keys[last][1];
    let i = 0;
    while (i < last - 1 && t > keys[i + 1][0]) i++;
    const [t0, y0] = keys[i], [t1, y1] = keys[i + 1];
    const h = Math.max(1e-5, t1 - t0);
    const u = (t - t0) / h;
    const slope = (k) => (keys[k + 1][1] - keys[k][1]) / Math.max(1e-5, keys[k + 1][0] - keys[k][0]);
    const d0 = i === 0 ? slope(0) : (slope(i - 1) * slope(i) <= 0 ? 0 : (slope(i - 1) + slope(i)) * 0.5);
    const d1 = i === last - 1 ? slope(last - 1) : (slope(i) * slope(i + 1) <= 0 ? 0 : (slope(i) + slope(i + 1)) * 0.5);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * h * d0 + (-2 * u3 + 3 * u2) * y1 + (u3 - u2) * h * d1;
  }
  // OpenCV-measured keyframes from Freak Show Billionaire (28.50s..37.50s)
  const BG_PULLBACK_KEYS = [[0.0, 1.74], [0.5, 1.74], [0.8, 1.62], [1.0, 1.49], [1.2, 1.36], [1.5, 1.24], [2.1, 1.18], [2.5, 1.14], [3.0, 1.07], [3.5, 1.03], [4.0, 1.00], [5.0, 1.00]];
  const FG_SCALE_KEYS = [[0.7, 1.72], [0.95, 1.68], [1.2, 1.54], [1.5, 1.38], [1.8, 1.24], [2.2, 1.12], [2.8, 1.05], [3.5, 1.015], [4.0, 1.00], [5.0, 1.00]];
  const OUT_OCCL_KEYS = [[5.00, 0.00], [5.16, 0.02], [5.24, 0.05], [5.32, 0.10], [5.40, 0.17], [5.48, 0.27], [5.56, 0.44], [5.64, 0.68], [5.72, 0.92], [5.80, 1.00]];
  const IN_LIT_KEYS = [[5.98, 0.00], [6.08, 0.11], [6.16, 0.32], [6.24, 0.44], [6.32, 0.72], [6.48, 0.72], [6.56, 0.79], [6.72, 0.88], [6.88, 0.93], [7.12, 0.975], [7.28, 1.00]];
  // Independent 2-layer elevation curves measured from Freak Show Billionaire (34.45s..36.25s)
  // Foreground matched to REF head/arms/coat/rock crest (1.015x keeps left/right rock edges off-frame!)
  const MTN_FG_DY_KEYS = [[5.98, -0.88], [6.15, -0.54], [6.24, -0.43], [6.35, -0.29], [6.45, -0.18], [6.56, -0.10], [6.72, -0.04], [6.88, -0.015], [7.04, 0.00], [7.44, 0.022], [7.72, 0.048]];
  const MTN_SKY_DY_KEYS = [[5.98, -0.26], [6.25, -0.12], [6.50, -0.03], [6.72, 0.00], [7.20, -0.018], [7.72, -0.042]];
  const MTN_FG_SCALE_KEYS = [[5.98, 1.015], [6.45, 1.02], [6.72, 1.035], [7.04, 1.055], [7.44, 1.095], [7.72, 1.15]];
  const MTN_SKY_SCALE_KEYS = [[5.98, 1.14], [6.55, 1.11], [7.04, 1.08], [7.72, 1.02]];
  const parseHex = (hex, fb = [22, 18, 13]) => {
    if (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/i.test(hex)) return fb;
    return [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
  };

  // Cache radially-feathered fire sprite so rotated fireballs never show a rectangular image border!
  const featheredCache = new WeakMap();
  function getFeatheredFire(img, rTint, gTint, bTint) {
    if (!img?.complete || !img.naturalWidth) return null;
    const key = `${rTint},${gTint},${bTint}`;
    const cached = featheredCache.get(img);
    if (cached?.key === key) return cached.canvas;

    const cw = 640, ch = 360;
    const cv = document.createElement('canvas');
    cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d');
    g.drawImage(img, 0, 0, cw, ch);

    // Multiply by smooth elliptical radial mask so edges fade to pure black/transparent well inside bounds
    g.globalCompositeOperation = 'destination-in';
    const mask = g.createRadialGradient(cw * 0.5, ch * 0.5, ch * 0.08, cw * 0.5, ch * 0.5, cw * 0.46);
    mask.addColorStop(0, 'rgba(255,255,255,1)');
    mask.addColorStop(0.62, 'rgba(255,255,255,0.88)');
    mask.addColorStop(0.88, 'rgba(255,255,255,0.22)');
    mask.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = mask;
    g.fillRect(0, 0, cw, ch);

    // Color-grade toward user's chosen flame color
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = `rgba(${rTint}, ${gTint}, ${bTint}, 0.34)`;
    g.fillRect(0, 0, cw, ch);

    featheredCache.set(img, { key, canvas: cv });
    return cv;
  }

  let imgKeyMap = null, captureCfg = null, capturedIds = null;
  function drawCover(ctx, img, w, h, scale = 1, dx = 0, dy = 0) {
    if (!img?.naturalWidth) return;
    const key = imgKeyMap?.get(img);
    const edit = (key && captureCfg?.impactLayers?.[key]) || {};
    if (key && edit.hidden) return;
    if (key) {
      scale *= edit.scale || 1;
      dx += (edit.x || 0) * w;
      dy += (edit.y || 0) * h;
    }
    // Automatically boost scale if dx/dy would expose a hard image edge inside [0..w, 0..h]
    const minW = key && (edit.x || edit.y || edit.scale) ? 0 : w + Math.abs(dx) * 2.05;
    const minH = key && (edit.x || edit.y || edit.scale) ? 0 : h + Math.abs(dy) * 2.05;
    const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight) * scale;
    const safeFit = Math.max(fit, minW / img.naturalWidth, minH / img.naturalHeight);
    const dw = img.naturalWidth * safeFit;
    const dh = img.naturalHeight * safeFit;
    const px = (w - dw) / 2 + dx, py = (h - dh) / 2 + dy;
    if (key && captureCfg?.captureImpactLayer && !capturedIds.has(key)) {
      capturedIds.add(key);
      captureCfg.captureImpactLayer({
        id: key, name: media[key] || key, image: img, x: px + dw / 2, y: py + dh / 2, z: capturedIds.size,
        width: dw, height: dh, rotation: 0, visible: true, visibleInVideo: true
      });
    }
    ctx.drawImage(img, px, py, dw, dh);
  }

  function drawOverlayGraphic(ctx, style, cx, cy, r, drawProg, angleNorm, color, blurPx, alphaVal, opts = {}) {
    if (drawProg <= 0.01 || alphaVal <= 0.01 || style === 'Off') return;
    const mode = style === 'On' ? 'Chronometer Rings' : style;
    const handColor = opts.handColor || '#ff8a24';
    const rw = opts.ringWidth ?? 1.0;
    const glass = clamp(opts.glassFill ?? 0.18);
    const showInner = opts.innerRing === 'On';
    const glow = Math.max(0, opts.glow ?? 1.0);
    const baseAlpha = clamp(alphaVal);
    ctx.save();
    ctx.globalAlpha *= baseAlpha;
    if (blurPx > 0.3) ctx.filter = `blur(${blurPx.toFixed(1)}px)`;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 0.28 * glow;

    const startA = -Math.PI / 2;
    const sweep = Math.PI * 2 * ease(drawProg);

    if (mode === 'Pulse Radials') {
      for (let k = 0; k < 3; k++) {
        const pulse = ((angleNorm * 0.6 + k / 3) % 1);
        ctx.globalAlpha = baseAlpha * (1 - pulse) * ease(drawProg);
        ctx.lineWidth = Math.max(1.5, r * 0.07 * rw * (1 - pulse * 0.4));
        ctx.beginPath();
        ctx.arc(cx, cy, r * (0.35 + pulse * 0.85), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Subtle dark tinted dial face (matches Freak Show Billionaire clock interior)
    if (glass > 0.005) {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = baseAlpha * glass * ease(drawProg);
      ctx.fillStyle = '#120a07';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Outer ring (Trim Paths — single clean glowing ring by default)
    ctx.lineWidth = Math.max(1.8, r * 0.078 * rw);
    ctx.beginPath();
    ctx.arc(cx, cy, r, startA, startA + sweep);
    ctx.stroke();

    // Optional inner faint hairline ring (Off by default to match reference)
    if (showInner) {
      ctx.save();
      ctx.lineWidth = Math.max(1, r * 0.028 * rw);
      ctx.globalAlpha = baseAlpha * 0.38;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.85, startA, startA + sweep);
      ctx.stroke();
      ctx.restore();
    }

    if (mode === 'Roman Dials') {
      ctx.save();
      ctx.strokeStyle = handColor;
      ctx.globalAlpha = baseAlpha * 0.72 * ease(drawProg);
      for (let i = 0; i < 12; i++) {
        const a = startA + (i * Math.PI * 2) / 12;
        const cardinal = i % 3 === 0;
        ctx.lineWidth = Math.max(1.2, r * (cardinal ? 0.045 : 0.022) * rw);
        const rIn = r * (cardinal ? 0.76 : 0.84);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
        ctx.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92);
        ctx.stroke();
      }
      ctx.restore();
    } else if (mode === 'Gearwork Escapement') {
      ctx.save();
      ctx.strokeStyle = handColor;
      ctx.globalAlpha = baseAlpha * 0.78 * ease(drawProg);
      const teeth = 16;
      const rot = angleNorm * 0.9;
      ctx.lineWidth = Math.max(1.4, r * 0.036 * rw);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2 * ease(drawProg));
      ctx.stroke();
      for (let i = 0; i < teeth; i++) {
        const a = rot + (i * Math.PI * 2) / teeth;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
        ctx.lineTo(cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86);
        ctx.stroke();
      }
      for (let s = 0; s < 4; s++) {
        const a = rot + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
        ctx.stroke();
      }
      ctx.restore();
    }

    const handProg = clamp((drawProg - 0.18) / 0.82);
    if (handProg > 0.01) {
      ctx.strokeStyle = handColor;
      ctx.shadowColor = handColor;
      ctx.shadowBlur = r * 0.24 * glow;
      ctx.globalAlpha = baseAlpha;
      if (mode === 'Astrolabe Compass') {
        ctx.lineWidth = Math.max(1.5, r * 0.048 * rw);
        for (let a = 0; a < 4; a++) {
          const ang = startA + angleNorm * 1.4 + (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * r * 0.22, cy + Math.sin(ang) * r * 0.22);
          ctx.lineTo(cx + Math.cos(ang) * r * 0.72 * handProg, cy + Math.sin(ang) * r * 0.72 * handProg);
          ctx.stroke();
        }
      } else {
        // Chronometer Rings / Roman Dials / Gearwork hands (warm orange sweep matching reference)
        ctx.lineWidth = Math.max(1.8, r * 0.068 * rw);
        const minAng = startA + angleNorm * Math.PI * 2 * 1.85 + 0.12;
        const hrAng = startA + angleNorm * Math.PI * 0.55 + Math.PI * 0.92;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(minAng) * r * 0.64 * handProg, cy + Math.sin(minAng) * r * 0.64 * handProg);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(hrAng) * r * 0.44 * handProg, cy + Math.sin(hrAng) * r * 0.44 * handProg);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawAmbientParticles(ctx, w, h, t, style, density, hexColor, speed) {
    if (!style || style === 'Off' || density <= 0.01) return;
    const [r, g, b] = parseHex(hexColor, [255, 203, 122]);
    const count = Math.round(36 * density);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
      const s3 = Math.sin(i * 419.2 + 74.7) * 43758.5453;
      const u = s1 - Math.floor(s1);
      const v = s2 - Math.floor(s2);
      const z = s3 - Math.floor(s3);
      const sp = speed * (0.4 + z * 0.9);
      let px = (u + Math.sin(t * 0.35 * sp + i) * 0.04) * w;
      let py = style === 'Floating Embers' || style === 'Golden Sparks'
        ? ((v - t * 0.08 * sp) % 1 + 1) % 1 * h
        : ((v + Math.cos(t * 0.28 * sp + i * 1.7) * 0.05) % 1 + 1) % 1 * h;
      const rad = style === 'Bokeh Orbs'
        ? h * (0.016 + z * 0.045)
        : style === 'Golden Sparks'
          ? Math.max(1.2, h * (0.0022 + z * 0.0038))
          : Math.max(1.0, h * (0.003 + z * 0.006));
      const twinkle = 0.55 + 0.45 * Math.sin(t * (1.8 + z * 2.5) + i * 2.1);
      const alpha = clamp((style === 'Bokeh Orbs' ? 0.14 : 0.46) * density * twinkle * (0.45 + 0.55 * z));
      const grad = ctx.createRadialGradient(px, py, 0, px, py, rad * (style === 'Bokeh Orbs' ? 1.0 : 2.2));
      grad.addColorStop(0, `rgba(255,248,225,${alpha.toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(${r},${g},${b},${(alpha * 0.72).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grad;
      const rr = rad * (style === 'Bokeh Orbs' ? 1.0 : 2.2);
      ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
    }
    ctx.restore();
  }

  // Soft elliptical optical glow / anamorphic streak (zero rectangular edges!)
  function drawOpticalEllipse(ctx, cx, cy, rx, ry, hexColor, alphaVal, coreWhite = 0.65) {
    if (alphaVal <= 0.004 || rx <= 0.5 || ry <= 0.5) return;
    const [r, g, b] = parseHex(hexColor, [56, 232, 255]);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    const wr = Math.round(mix(r, 255, coreWhite));
    const wg = Math.round(mix(g, 255, coreWhite));
    const wb = Math.round(mix(b, 255, coreWhite));
    grad.addColorStop(0, `rgba(${wr},${wg},${wb},${clamp(alphaVal).toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(${r},${g},${b},${clamp(alphaVal * 0.68).toFixed(3)})`);
    grad.addColorStop(0.62, `rgba(${r},${g},${b},${clamp(alphaVal * 0.20).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(-1.2, -1.2, 2.4, 2.4);
    ctx.restore();
  }

  const activeMedia = c => {
    const story = storyFor(c);
    const storyKeys = story ? [story.background, story.ending, ...storyLayers(c).map(layer => layer.key)] : [];
    const mtnRigKeys = (c.cprMountainRig || 'Connected man & rocks (2-layer)') === 'Legacy separate layers (3-layer)'
      ? ['mountain-background', 'summit-rocks', 'summit-man']
      : ['mountain-sunset', 'summit-man-rocks'];
    const workshopKeys = ['workshop', 'cathedral', 'mountain-composite', ...mtnRigKeys,
      ...workshopLayers.map(layer => layer.key), ...connectedLayers.map(layer => layer.key)];
    const variantKeys = new Set(storyArtwork.map(([key]) => key));
    const shared = Object.keys(media).filter(key => !variantKeys.has(key) && !workshopKeys.includes(key));
    const selectedWorkshop = ['workshop', ...mtnRigKeys, 'cathedral', 'mountain-composite', ...foregroundLayers(foregroundMode(c)).map(layer => layer.key)];
    return [...shared, ...(story ? storyKeys : selectedWorkshop)];
  };

  function draw(ctx, w, h, c, progress, loadImage) {
    const t = clamp(progress) * 9.0; // 9.0s scene: ORIG 28.50s .. 37.50s
    const phase = (a, b) => ease((t - a) / Math.max(0.01, b - a));
    const story = storyFor(c);
    const layers = storyLayers(c);
    const images = Object.fromEntries(activeMedia(c).map(key => {
      const source = mediaSource(key, c);
      return [key, source ? loadImage(source) : null];
    }));
    imgKeyMap = new Map(Object.entries(images).filter(([, img]) => img).map(([key, img]) => [img, key]));
    captureCfg = c;
    capturedIds = new Set();

    const [dkR, dkG, dkB] = parseHex(c.cprDarkColor || '#070505', [7, 5, 5]);
    ctx.fillStyle = `rgb(${dkR},${dkG},${dkB})`;
    ctx.fillRect(0, 0, w, h);

    const choice = (value, fallback) => !value || value === 'Story default' ? fallback : value;
    const camMode = choice(c.cprCameraMotion, story?.camera || 'Pullback + Subject Rise');
    const transitionStyle = choice(c.cprTransStyle, story?.transition || 'Soft Volumetric Fog');
    const spd = c.cprMotionSpeed ?? 1.0;
    const transStart = c.cprTransStart ?? 5.02;
    const transDur = c.cprTransDuration ?? 0.92;
    const transShift = transStart - 5.02;
    const tOut = t - transShift;
    const transProg = phase(transStart, transStart + transDur);
    const outDarkFront = evalPchip(OUT_OCCL_KEYS, tOut);
    const inRevealFront = evalPchip(IN_LIT_KEYS, tOut);
    const objectPhase = (t - (c.cprObjectStart ?? 0)) / (c.cprObjectDuration ?? 5);
    const drawObjects = () => {
      const kind = c.cprObject;
      if (!kind || kind === 'Off' || objectPhase < 0 || objectPhase > 1) return;
      const motion = c.cprObjectMotion || 'Fall';
      const count = c.cprObjectCount ?? 3;
      const size = h * (c.cprObjectSize ?? 14) / 100;
      const image = kind === 'Parachute parcels' ? images.parcel : images['overlay-image'];
      ctx.save();
      ctx.globalAlpha = clamp(objectPhase * 12) * clamp((1-objectPhase) * 12);
      ctx.fillStyle = c.cprObjectColor || '#ff723b';
      for (let index = 0; index < count; index++) {
        const spread = (index - (count - 1) / 2) * size * 1.25;
        const path = objectPhase - .5;
        const x = w * (c.cprObjectX ?? 50) / 100 + spread + (motion === 'Drift' ? w * path : 0);
        const y = h * (c.cprObjectY ?? 45) / 100 + Math.sin(index * 2.4) * size * .5 +
          (motion === 'Fall' ? h * path : motion === 'Rise' ? -h * path : 0);
        if (kind === 'Parachute parcels' || kind === 'Imported image') {
          if (!image?.naturalWidth) continue;
          const width = size * image.naturalWidth / image.naturalHeight;
          ctx.drawImage(image, x-width/2, y-size/2, width, size);
        } else {
          ctx.save();
          ctx.translate(x, y);
          if (kind === 'Custom shape' && c.cprObjectShape === 'Diamond') ctx.rotate(Math.PI / 4);
          if (kind === 'Balls' || !c.cprObjectShape || c.cprObjectShape === 'Circle') {
            ctx.beginPath();
            ctx.arc(0, 0, size/2, 0, Math.PI*2);
            ctx.fill();
          } else ctx.fillRect(-size/2, -size/2, size, size);
          ctx.restore();
        }
      }
      ctx.restore();
    };

    const drawBackdrop = () => {
      const kind = c.cprBackdrop || 'Off';
      if (kind === 'Off') return;
      ctx.save();
      ctx.globalAlpha = clamp(c.cprBackdropOpacity ?? .35);
      if (kind === 'Fog') {
        const [r, g, b] = parseHex(c.cprBackdropColor || '#675447');
        const fog = ctx.createLinearGradient(0, h*.35, 0, h);
        fog.addColorStop(0, `rgba(${r},${g},${b},0)`);
        fog.addColorStop(1, `rgb(${r},${g},${b})`);
        ctx.fillStyle = fog;
        ctx.fillRect(0, 0, w, h);
      } else {
        if (kind === 'Fire' || kind === 'Clouds') ctx.globalCompositeOperation = 'screen';
        const image = kind === 'Fire' ? images.fire : kind === 'Clouds' ? images.clouds : images['backdrop-image'];
        drawCover(ctx, image, w, h, 1.12, w*.045*Math.sin(t*.7));
      }
      ctx.restore();
    };

    const sceneCon = Math.round((c.cprSceneContrast ?? 1.06) * 100);

    // =========================================================
    // SCENE 1: Workshop + Fog + Overlay Graphics + Subject (0s..6.0s)
    // =========================================================
    if (transProg < 0.995) {
      ctx.save();

      const openDur = c.cprDarkOpen ?? 1.15;
      const reveal = phase(0.08, 0.08 + openDur);
      const rawPull = clamp(((t - 0.15) * spd) / Math.max(0.4, transStart));
      const pullProg = ease(rawPull);

      // OpenCV-measured top-center anchored pullback (pivot ~ 49.8%, -1.0%, NO vertical up/down bobbing!)
      const bgStartZ = c.cprBgStartZoom ?? 1.74;
      const bgEndZ = c.cprBgEndZoom ?? 1.00;
      const bgCurveNorm = clamp((evalPchip(BG_PULLBACK_KEYS, t * spd) - 1.0) / 0.74);
      let bgZoom = mix(bgEndZ, bgStartZ, bgCurveNorm);
      let bgDx = 0;
      let bgDy = 0;
      let bgAnchorTop = true;

      if (camMode === 'Direct Optical Push-In') {
        bgZoom = mix(bgEndZ, bgStartZ, pullProg);
        bgAnchorTop = false;
      } else if (camMode === 'Zoom Punch + Settle') {
        const punch = ease(clamp(t / 1.1));
        bgZoom = mix(1.02, 1.34, punch) * mix(1.0, 0.94, pullProg);
        bgAnchorTop = false;
      } else if (camMode === 'Cinematic Lateral Drift') {
        bgZoom = 1.16;
        bgDx = mix(-w * .16, w * .16, pullProg);
        bgAnchorTop = false;
      } else if (camMode === 'Vertical Crane Reveal') {
        bgZoom = mix(1.26, 1.06, pullProg);
        bgDy = mix(-h * .19, h * .14, pullProg) + h * 0.28 * transProg;
        bgAnchorTop = false;
      } else if (camMode === 'Static Framed') {
        bgZoom = bgEndZ;
        bgAnchorTop = false;
      }

      // 1. Background workshop — top-center anchored pullback (zero horizontal/vertical drift!)
      const bgBlur = (c.cprBgBlur ?? 3.25) * (h / 720);
      const bgBri = Math.round(c.cprBgBrightness ?? 90);
      const bgSat = Math.round(c.cprBgSaturate ?? 92);
      ctx.save();
      ctx.globalAlpha = reveal;
      ctx.filter = `blur(${bgBlur.toFixed(2)}px) brightness(${bgBri}%) contrast(${sceneCon}%) saturate(${bgSat}%)`;
      const bgImg = images[story?.background || 'workshop'];
      if (bgAnchorTop && bgImg?.naturalWidth) {
        const fit = Math.max(w / bgImg.naturalWidth, h / bgImg.naturalHeight) * bgZoom;
        const dw = bgImg.naturalWidth * fit;
        const dh = bgImg.naturalHeight * fit;
        const whipY = h * 0.34 * phase(transStart + 0.04, transStart + 0.78);
        ctx.drawImage(bgImg, (w - dw) * 0.5 + bgDx, whipY, dw, dh);
      } else {
        drawCover(ctx, bgImg, w, h, bgZoom, bgDx, bgDy + h * 0.24 * transProg);
      }
      ctx.restore();

      //Controllable Workshop Atmospheric Fog (color + intensity)
      const fogAmt = (c.cprFog ?? 0.72) * reveal;
      if (fogAmt > 0.01) {
        const [fgR, fgG, fgB] = parseHex(c.cprFogColor || '#d89e5c', [216, 158, 92]);
        const fogGrad = ctx.createRadialGradient(w * 0.44, h * 0.28 + bgDy * 0.5, 0, w * 0.44, h * 0.28 + bgDy * 0.5, w * 0.60);
        fogGrad.addColorStop(0, `rgba(${fgR}, ${fgG}, ${fgB}, ${clamp(0.36 * fogAmt).toFixed(3)})`);
        fogGrad.addColorStop(0.48, `rgba(${fgR}, ${fgG}, ${fgB}, ${clamp(0.20 * fogAmt).toFixed(3)})`);
        fogGrad.addColorStop(1, `rgba(${fgR}, ${fgG}, ${fgB}, 0)`);
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // Right-side shadow fog tinted by Darkness & shadow color, drawn BEFORE overlay graphics
      const rightDark = (c.cprRightShadow ?? 0.92) * (c.cprDarkIntensity ?? 1.0) * mix(1.0, 0.68, phase(1.5, 4.0));
      if (rightDark > 0.01) {
        const rGrad = ctx.createLinearGradient(w * 0.54, 0, w, 0);
        rGrad.addColorStop(0, `rgba(${dkR},${dkG},${dkB},0)`);
        rGrad.addColorStop(0.55, `rgba(${dkR},${dkG},${dkB},${clamp(0.58 * rightDark).toFixed(3)})`);
        rGrad.addColorStop(1, `rgba(${dkR},${dkG},${dkB},${clamp(0.95 * rightDark).toFixed(3)})`);
        ctx.fillStyle = rGrad;
        ctx.fillRect(w * 0.54, 0, w * 0.46, h);
      }

      drawBackdrop();
      const groundDensity = clamp(c.cprGroundFog ?? .78) * reveal;
      if (groundDensity > .01) {
        const [r, g, b] = parseHex(c.cprGroundFogColor || '#100b09');
        const start = h * (c.cprGroundFogHeight ?? 65) / 100 + bgDy;
        const end = start + h * (c.cprGroundFogFeather ?? 28) / 100;
        const ground = ctx.createLinearGradient(0, start, 0, end);
        ground.addColorStop(0, `rgba(${r},${g},${b},0)`);
        ground.addColorStop(.45, `rgba(${r},${g},${b},${groundDensity * .72})`);
        ground.addColorStop(1, `rgba(${r},${g},${b},${groundDensity})`);
        ctx.fillStyle = ground;
        ctx.fillRect(0, start, w, Math.max(0, h - start));
      }

      const travel = (c.cprWhipTravel ?? 108) * h / 100;
      const whipDuration = c.cprWhipDuration ?? .58;
      const fall = (depth, delay = 0) =>
        travel * depth * phase(transStart + .04 + delay, transStart + .04 + delay + whipDuration);
      const stack = [{ order: c.cprObjectPlane === 'Behind subject' ? 8 : 55, draw: drawObjects }];
      const style = choice(c.cprClockOn, story ? 'Off' : 'Chronometer Rings');
      const clockMotion = c.cprClockMotion || 'Sweep & Whip-Drop';
      const color = c.cprClockColor || '#ff3b14';
      const clockOpts = {
        handColor: c.cprClockHandColor || '#ff8a24',
        ringWidth: c.cprClockRingWidth ?? 1.0,
        glassFill: c.cprClockGlassFill ?? 0.18,
        innerRing: c.cprClockInnerRing || 'Off',
        glow: c.cprClockGlow ?? 1.0
      };
      const clockStart = c.cprClockStart ?? 2.25;
      const clockBaseAngle = Math.max(0, t - clockStart) * .28 * (c.cprClockSpeed ?? 1.15);
      const clockAngle = clockMotion === 'Pulse & Tick'
        ? Math.floor(clockBaseAngle * 8) / 8
        : clockMotion === 'Static Hold' ? 0.35 : clockBaseAngle;
      const clockFall = (depth, delay) => clockMotion === 'Static Hold' ? 0 : fall(depth, delay);
      if (style !== 'Off') {
        stack.push({ order: 10, draw: () => {
          const pulse = clockMotion === 'Pulse & Tick' ? 1 + Math.sin(t * 5) * 0.035 : 1;
          drawOverlayGraphic(ctx, style, w*(c.cprClockX ?? 50)/100,
            h*(c.cprClockY ?? 23.0)/100 + clockFall(c.cprMainClockDepth ?? .64, .00),
            h*(c.cprClockSize ?? 19)/100 * pulse, clamp((t-clockStart)/.72), clockAngle,
            color, c.cprMainClockBlur ?? .6, reveal * (c.cprMainClockOpacity ?? 1.0), clockOpts);
        }});
        edgeClocks.slice(0, Math.round(c.cprExtraClocks ?? 7)).forEach((defaults, index) => {
          const value = key => c['cprRing-'+index+'-'+key] ?? defaults[key];
          stack.push({ order: value('order'), draw: () => {
            const progress = clamp((t-clockStart-value('delay'))/.60);
            if (progress <= 0.01) return;
            const driftMode = clockMotion === 'Drift & Rotate' ? Math.sin(t * 0.8 + index) * 2.2 : 0;
            const smallDrift = (1 - pullProg) * (value('x') - 50) * .16 * value('depth') + driftMode;
            const topSlide = value('y') < 5 ? -(1 - ease(progress)) * h * 0.09 : 0;
            const botSlide = value('y') > 90 ? (1 - ease(progress)) * h * 0.10 : 0;
            const pulse = clockMotion === 'Pulse & Tick' ? 1 + Math.sin(t * 5 + index) * 0.04 : 1;
            drawOverlayGraphic(ctx, style, w*(value('x')+smallDrift)/100,
              h*value('y')/100 + topSlide + botSlide + clockFall(.99 + .24 * value('depth'), -.06),
              h*value('radius')/100 * pulse, progress, clockAngle*(value('handSpeed') ?? 1.0),
              color, value('blur'), reveal * value('opacity'), clockOpts);
          }});
        });
      }

      const pullingBack = camMode === 'Pullback + Subject Rise';
      // OpenCV PCHIP pullback curve anchored near the character's head — smooth zoom reveal, no elevator jump!
      const fgCurveNorm = clamp((evalPchip(FG_SCALE_KEYS, t * spd) - 1.0) / 0.72);
      const settle = 1 - fgCurveNorm;
      const rise = pullingBack ? ease(clamp((t * spd - 0.84) / 1.15)) : 1;
      const zoom = pullingBack ? mix(1.0, c.cprSubjectEntryScale ?? 1.82, fgCurveNorm)
        : camMode === 'Direct Optical Push-In' ? mix(.8, 1.34, pullProg)
        : camMode === 'Zoom Punch + Settle' ? mix(1, 1.48, phase(.55, .82)) - .48 * phase(.82, 1.67)
        : camMode === 'Vertical Crane Reveal' ? mix(1.12, 1, pullProg) : 1;
      const alpha = pullingBack ? phase(.82, 1.08) : reveal;
      const framing = (c.cprSubjectScale ?? .78) / .78;

      const mode = foregroundMode(c);
      const connected = !story && mode !== 'Separate layers';
      const foreground = layers || foregroundLayers(mode);
      for (const layer of foreground) {
        const value = key => c['cprLayer-'+layer.key+key[0].toUpperCase()+key.slice(1)] ?? layer[key];
        stack.push({ order: value('order'), draw: () => {
          const image = images[layer.key];
          if (!image?.naturalWidth) return;
          const depth = value('depth') * (c.cprSubjectDepth ?? 1);
          const approach = mix(1, zoom, depth);
          const height = h * value('height') / 100 * framing * approach;
          const fit = connected
            ? Math.max(h, w * image.naturalHeight / image.naturalWidth) * value('height') / 100 * framing * approach
            : height;
          const width = fit * image.naturalWidth / image.naturalHeight * (value('width') ?? 100) / 100;
          // At c=1.00s ONLY top of head peeks in lower-left (no bell jar visible yet!), then pulls back cleanly to center
          const enterX = camMode === 'Cinematic Lateral Drift' ? mix(.24, -.24, pullProg) : pullingBack ? -.22 * (1 - rise) : 0;
          const x = w * (value('x')/100 + enterX*depth);
          const craneY = camMode === 'Vertical Crane Reveal' ? mix(.29, -.09, pullProg) : 0;
          const yOffset = pullingBack
            ? mix(Math.max((c.cprSubjectStartY ?? 54)/100, 0.72), (c.cprSubjectEndY ?? 0)/100, rise) + craneY
            : craneY;
          const y = h * (value('y')/100 + yOffset*depth) + fall(mix(.86, 1.02, depth), -.02);
          ctx.save();
          ctx.globalAlpha = alpha * value('opacity');
          ctx.filter = `brightness(${value('brightness')}%) contrast(${sceneCon}%) blur(${value('blur')*h/720}px)`;
          ctx.drawImage(image, x-width/2, y-fit/2, width, fit);
          ctx.restore();
        }});
      }

      stack.sort((a, b) => a.order-b.order).forEach(layer => layer.draw());

      const grade = (c.cprWorkshopGrade ?? .30) * reveal;
      if (grade > .01) {
        const [r, g, b] = parseHex(c.cprWorkshopGradeColor || '#100c10');
        const shade = ctx.createLinearGradient(0, 0, 0, h);
        shade.addColorStop(0, `rgba(${r},${g},${b},${grade * .45})`);
        shade.addColorStop(.48, `rgba(${r},${g},${b},0)`);
        shade.addColorStop(1, `rgba(${r},${g},${b},${grade})`);
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();
    }

    // =========================================================
    // SCENE 2: Man Standing on Mountain (drawn under transition fog during crossfade so zero hard cut!)
    // =========================================================
    if (story && t >= transStart + .62) {
      ctx.save();
      const entrance = phase(transStart + .62, transStart + 1.16);
      ctx.globalAlpha = entrance;
      drawCover(ctx, images[story.ending], w, h, mix(1.12, 1.035, phase(transStart + .62, 9)),
        0, -h * .18 * (1 - entrance));
      ctx.restore();
      drawBackdrop();
    }
    if (!story && tOut >= 5.96) {
      ctx.save();
      // OpenCV-measured incoming reveal (6.00s..6.88s): sky + rocks + man descend continuously from top
      // while a solid-cored feathered dark occlusion skirt clears off the bottom edge!
      const useConnectedRig = (c.cprMountainRig || 'Connected man & rocks (2-layer)') !== 'Legacy separate layers (3-layer)';
      const enterProg = inRevealFront;
      const mPar = c.cprMtnParallax ?? 1.0;
      const mProg = phase(transStart + 1.15, 8.20);
      // True 2.5D counter-elevation: foreground man+rocks plunge down (-92% -> 0% -> +5.8%) & push IN (1.02x -> 1.25x),
      // while golden sky settles early and subtly pulls BACK & elevates upward (-4.2%, 1.14x -> 1.02x)!
      const skyDy = h * evalPchip(MTN_SKY_DY_KEYS, tOut) * mix(0.65, 1.25, clamp(mPar * 0.5));
      const rockDyBase = h * evalPchip(MTN_FG_DY_KEYS, tOut);
      const manDyBase = useConnectedRig ? rockDyBase : rockDyBase - h * 0.03 * (1 - enterProg);
      const skyScale = mix(1.06, evalPchip(MTN_SKY_SCALE_KEYS, tOut), clamp(mPar));

      // 1. Mountain Sky & Valley Background (Layer 1 — slower parallax & subtle counter-elevation)
      const bgKey = useConnectedRig ? 'mountain-sunset' : 'mountain-background';
      const mBri = Math.round((c.cprMtnBrightness ?? (useConnectedRig ? 1.12 : 1.54)) * 100);
      const mSep = Math.round(c.cprMtnSepia ?? (useConnectedRig ? 10 : 52));
      const mSat = Math.round(c.cprMtnSaturate ?? (useConnectedRig ? 108 : 118));
      ctx.save();
      ctx.globalAlpha = phase(5.96, 6.18);
      ctx.filter = `sepia(${mSep}%) saturate(${mSat}%) brightness(${mBri}%) contrast(${sceneCon}%)`;
      drawCover(ctx, images[bgKey], w, h, Math.max(1.04, skyScale), 0, skyDy);
      ctx.restore();

      // Stage 1 Rear Fire Plumes (drawn BEHIND the rocky ledge & silhouette man, matching ORIG 7.40s..7.72s!)
      const fireEnabledRear = c.cprStoryFire === 'On' || (c.cprStoryFire !== 'Off' && (!story || transitionStyle === 'Fire'));
      const rearFireStart = (c.cprLightLeakStart ?? 7.38) - 0.14;
      const rearFireAmt = fireEnabledRear ? (c.cprLightLeak ?? 1.18) * phase(rearFireStart, rearFireStart + 0.42) * (1 - phase(rearFireStart + 0.62, rearFireStart + 0.92)) : 0;
      if (rearFireAmt > 0.01) {
        const [fr, fg, fb] = parseHex(c.cprLeakColor || '#ffdf1a', [255, 223, 26]);
        const [gr, gg, gb] = parseHex(c.cprLeakGlowColor || '#ff7b00', [255, 123, 0]);
        const rearSprite = getFeatheredFire(images.fire, gr, gg, gb);
        const riseP = phase(rearFireStart, rearFireStart + 0.55);
        for (const side of [-1, 1]) {
          const cx = w * (0.5 + side * mix(0.38, 0.24, riseP));
          const cy = h * mix(0.92, 0.56, riseP);
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.globalAlpha = clamp(rearFireAmt * 0.92);
          const rg = ctx.createRadialGradient(cx, cy, h * 0.02, cx, cy, w * 0.34);
          rg.addColorStop(0, `rgba(255,250,210,0.95)`);
          rg.addColorStop(0.35, `rgba(${fr},${fg},${fb},0.75)`);
          rg.addColorStop(0.72, `rgba(${gr},${gg},${gb},0.35)`);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.fillRect(cx - w * 0.4, cy - w * 0.4, w * 0.8, w * 0.8);
          if (rearSprite) {
            ctx.translate(cx, cy);
            ctx.scale(side * 1.05, 1.05);
            ctx.drawImage(rearSprite, -w * 0.38, -h * 0.42, w * 0.76, h * 0.84);
          }
          ctx.restore();
        }
      }

      const catMode = c.cprCathedral || 'Off';
      const catAlpha = clamp(c.cprCathedralOpacity ?? 0.42) * enterProg;
      if (catMode === 'Behind mountain' && images.cathedral?.naturalWidth && catAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = catAlpha;
        drawCover(ctx, images.cathedral, w, h, mix(1.02, 1.12, mProg), 0, skyDy * 1.15);
        ctx.restore();
      }

      drawBackdrop();
      const lift = phase(c.cprLiftLightStart ?? 6.5, (c.cprLiftLightStart ?? 6.5) + .28) * (c.cprLiftLight ?? .85);
      if (lift > .01) {
        const [r, g, b] = parseHex(c.cprLiftLightColor || '#ff9e34');
        const y = h * (c.cprLiftLightY ?? 42) / 100;
        const glow = ctx.createRadialGradient(w*.53, y, 0, w*.53, y, w*.47);
        glow.addColorStop(0, `rgba(${r},${g},${b},${clamp(lift*.78)})`);
        glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // 2. Warm Golden Backlighting Sun Bloom
      const backAmt = (c.cprBacklight ?? 1.38) * clamp(enterProg * 1.25);
      if (backAmt > 0.01) {
        const sun = ctx.createRadialGradient(w * 0.5, h * 0.34 + skyDy * 0.7, 0, w * 0.5, h * 0.34 + skyDy * 0.7, w * 0.62);
        sun.addColorStop(0, `rgba(255, 250, 232, ${clamp(0.80 * backAmt).toFixed(3)})`);
        sun.addColorStop(0.28, `rgba(255, 228, 175, ${clamp(0.52 * backAmt).toFixed(3)})`);
        sun.addColorStop(0.68, `rgba(218, 172, 112, ${clamp(0.24 * backAmt).toFixed(3)})`);
        sun.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, w, h);
      }

      // 3. Foreground Layer: Connected man + rocky ledge (2-layer default) OR legacy separate rocks + man (3-layer)
      if (useConnectedRig && images['summit-man-rocks']?.naturalWidth) {
        const fgBaseScale = (c.cprManScale ?? 0.86) / 0.86;
        const fgCurveScale = evalPchip(MTN_FG_SCALE_KEYS, tOut);
        const fgScale = Math.max(1.015, fgBaseScale * mix(1.015, fgCurveScale, clamp(0.45 + 0.55 * mPar)));
        // Anchor foreground horizontally centered, descending cleanly with rockDyBase (zero clipping!)
        const imgFg = images['summit-man-rocks'];
        const fitFg = Math.max(w / imgFg.naturalWidth, h / imgFg.naturalHeight) * fgScale;
        const dwFg = imgFg.naturalWidth * fitFg;
        const dhFg = imgFg.naturalHeight * fitFg;
        const pxFg = (w - dwFg) * 0.5;
        const pyFg = (h - dhFg) * 0.5 + rockDyBase + h * ((c.cprManY ?? -1) / 100);
        const chrom = (c.cprChromatic ?? 0.45) * enterProg;
        if (chrom > 0.05) {
          ctx.save();
          ctx.globalAlpha = 0.22 * chrom;
          ctx.filter = 'hue-rotate(150deg) saturate(210%)';
          ctx.drawImage(imgFg, pxFg + w * 0.0028 * chrom, pyFg, dwFg, dhFg);
          ctx.restore();
        }
        ctx.save();
        ctx.filter = `brightness(96%) contrast(${Math.round(sceneCon * 1.04)}%)`;
        ctx.drawImage(imgFg, pxFg, pyFg, dwFg, dhFg);
        ctx.restore();
        // Solid-cored dark continuation apron directly beneath the descending rocky ledge so sky NEVER leaks under the rocks!
        const rockBot = pyFg + dhFg;
        if (rockBot < h) {
          const [mR, mG, mB] = parseHex(c.cprMatteColor || '#13100d', [19, 16, 13]);
          const lap = Math.max(8, h * 0.045);
          const ap = ctx.createLinearGradient(0, Math.max(0, rockBot - lap), 0, rockBot + h * 0.03);
          ap.addColorStop(0, `rgba(${mR},${mG},${mB},0)`);
          ap.addColorStop(0.55, `rgba(${mR},${mG},${mB},0.96)`);
          ap.addColorStop(1, `rgb(${mR},${mG},${mB})`);
          ctx.fillStyle = ap;
          ctx.fillRect(0, Math.max(0, rockBot - lap), w, h - Math.max(0, rockBot - lap));
        }
      } else {
        const rockScale = mix(1.03, 1.18 + 0.08 * mPar, mProg);
        const rockDy = rockDyBase + mix(h * 0.015, h * 0.055, mProg);
        const manScale = (c.cprManScale ?? 0.86) * mix(1.00, 1.20 + 0.08 * mPar, mProg);
        const manDy = manDyBase + h * ((c.cprManY ?? -1) / 100) + mix(h * 0.01, h * 0.045, mProg);

        ctx.save();
        ctx.filter = `sepia(24%) brightness(92%) contrast(${Math.round(sceneCon * 1.05)}%)`;
        drawCover(ctx, images['summit-rocks'], w, h, rockScale, 0, rockDy);
        ctx.restore();

        const chrom = (c.cprChromatic ?? 0.45) * enterProg;
        if (chrom > 0.05) {
          ctx.save();
          ctx.globalAlpha = 0.24 * chrom;
          ctx.filter = 'hue-rotate(150deg) saturate(220%)';
          drawCover(ctx, images['summit-man'], w, h, manScale, w * 0.0028 * chrom, manDy);
          ctx.restore();
        }
        ctx.save();
        drawCover(ctx, images['summit-man'], w, h, manScale, 0, manDy);
        ctx.restore();
      }

      // 4. Realistic Optical Anamorphic Lens Flare & Soft Emerald-Green Coat Doublet (measured directly from Freak Show Billionaire 35.50s)
      const flareStyle = c.cprFlareStyle || 'Anamorphic Classic';
      const flareAmt = flareStyle === 'Off' ? 0 : (c.cprFlareIntensity ?? 0.88) * phase(6.22 + transShift, 6.52 + transShift);
      if (flareAmt > 0.01) {
        const streakHex = c.cprFlareColor || '#38e8ff';
        const ghostHex = c.cprFlareGhostColor || '#36eb96';
        // Track the descending man+rocks gently; lower cyan streak rides along the horizon cliff edge (72% -> 66.5%)
        const fyOff = manDyBase * 0.45;
        const neckY = (c.cprFlareNeckY ?? 31.5) / 100;
        const ghostY = (c.cprFlareGhostY ?? 49.0) / 100;
        const streakY = mix(0.72, (c.cprFlareStreakY ?? 66.5) / 100, phase(6.22 + transShift, 6.82 + transShift));

        if (flareStyle === 'Soft Halo Bloom') {
          drawOpticalEllipse(ctx, w * 0.50, h * neckY + fyOff, w * 0.14, h * 0.08, streakHex, flareAmt * 0.58, 0.55);
          drawOpticalEllipse(ctx, w * 0.50, h * ghostY + fyOff, w * 0.18, h * 0.06, ghostHex, flareAmt * 0.36, 0.35);
          drawOpticalEllipse(ctx, w * 0.50, h * streakY + fyOff, w * 0.30, h * 0.035, streakHex, flareAmt * 0.62, 0.45);
        } else {
          // Lower horizontal bright cyan-blue anamorphic streak across coat/calves (reference y = 66.5%)
          const laser = flareStyle === 'Twin Laser Streaks';
          drawOpticalEllipse(ctx, w * 0.50, h * streakY + fyOff, w * (laser ? 0.46 : 0.34), h * (laser ? 0.008 : 0.016), streakHex, flareAmt * 0.96, 0.75);
          drawOpticalEllipse(ctx, w * 0.50, h * streakY + fyOff, w * 0.22, h * 0.044, streakHex, flareAmt * 0.36, 0.28);

          // Collar/neck optical backlight bloom flare (reference y = 31.5%)
          drawOpticalEllipse(ctx, w * 0.50, h * neckY + fyOff, w * (laser ? 0.30 : 0.16), h * 0.011, streakHex, flareAmt * 0.72, 0.78);
          drawOpticalEllipse(ctx, w * 0.50, h * neckY + fyOff, w * 0.060, h * 0.038, streakHex, flareAmt * 0.56, 0.52);

          // Straight horizontal emerald-green coat doublet reflection (reference y = 47%..51%)
          drawOpticalEllipse(ctx, w * 0.50, h * (ghostY - 0.014) + fyOff, w * 0.088, h * 0.012, ghostHex, flareAmt * 0.50, 0.35);
          drawOpticalEllipse(ctx, w * 0.50, h * (ghostY + 0.016) + fyOff, w * 0.095, h * 0.014, ghostHex, flareAmt * 0.44, 0.30);
          if (laser) {
            drawOpticalEllipse(ctx, w * 0.50, h * ghostY + fyOff, w * 0.38, h * 0.006, ghostHex, flareAmt * 0.65, 0.60);
          }
        }
      }

      if (catMode === 'In front (subtle)' && images.cathedral?.naturalWidth && catAlpha > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = catAlpha * 0.48;
        drawCover(ctx, images.cathedral, w, h, mix(1.04, 1.15, mProg), 0, rockDyBase);
        ctx.restore();
      }

      // Layered occlusion dark underside clearing smoothly off the bottom (measured exact occBot 6.08s..7.28s!)
      if (inRevealFront < 0.995) {
        const [mR, mG, mB] = parseHex(c.cprMatteColor || '#13100d', [19, 16, 13]);
        const edgeY = h * clamp(inRevealFront + 0.01);
        const feather = h * 0.13 * (c.cprMatteFeather ?? 1.25);
        const skirt = ctx.createLinearGradient(0, Math.max(0, edgeY - feather), 0, Math.min(h, edgeY + feather * 0.42));
        skirt.addColorStop(0, `rgba(${mR},${mG},${mB},0)`);
        skirt.addColorStop(0.65, `rgba(${mR},${mG},${mB},0.94)`);
        skirt.addColorStop(1, `rgba(${mR},${mG},${mB},1)`);
        ctx.fillStyle = skirt;
        ctx.fillRect(0, Math.max(0, edgeY - feather), w, h - Math.max(0, edgeY - feather));
        if (edgeY + feather * 0.42 < h) {
          ctx.fillStyle = `rgb(${mR},${mG},${mB})`;
          ctx.fillRect(0, edgeY + feather * 0.42, w, h - (edgeY + feather * 0.42));
        }
      }

      ctx.restore();
    }

    // =========================================================
    // LAYERED OCCLUSION TRANSITION (OpenCV measured: outgoing dark bank sweeps DOWN 5.02s..5.80s, brief dark hold 5.80s..6.00s, incoming mountain clears skirt downward 6.00s..6.88s)
    // =========================================================
    const matteIn = outDarkFront;
    const matteOut = 1 - phase(5.94 + transShift, 6.12 + transShift);
    const mattePeak = clamp(matteIn) * matteOut;
    const matteDensity = c.cprMatteIntensity ?? 1.0;
    if (mattePeak > 0.005 && matteDensity > 0.01 && tOut < 6.15) {
      const [mR, mG, mB] = parseHex(c.cprMatteColor || '#13100d', [19, 16, 13]);
      const transStyle = transitionStyle;
      const softness = c.cprMatteFeather ?? 1.25;
      const mCon = c.cprMatteContrast ?? 1.08;

      ctx.save();
      if (mCon !== 1) ctx.filter = `contrast(${Math.round(mCon * 100)}%)`;

      if (transStyle === 'Radial Portal') {
        const radMax = Math.hypot(w, h) * 0.62;
        const innerR = radMax * (1 - clamp(matteIn * 1.15));
        const pg = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.max(0, innerR - h * 0.15 * softness), w * 0.5, h * 0.5, innerR + h * 0.25 * softness);
        pg.addColorStop(0, `rgba(${mR},${mG},${mB},0)`);
        pg.addColorStop(1, `rgba(${mR},${mG},${mB},${clamp(mattePeak * matteDensity * 1.15).toFixed(3)})`);
        ctx.fillStyle = pg;
        ctx.fillRect(0, 0, w, h);
      } else if (transStyle === 'Vertical Curtain') {
        const cov = clamp(matteIn * 1.12);
        const halfW = w * 0.5 * cov;
        const feather = Math.max(12, w * 0.09 * softness);
        const lg = ctx.createLinearGradient(0, 0, halfW + feather, 0);
        lg.addColorStop(0, `rgba(${mR},${mG},${mB},${clamp(matteOut * matteDensity).toFixed(3)})`);
        lg.addColorStop(1, `rgba(${mR},${mG},${mB},0)`);
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, halfW + feather, h);
        const rg = ctx.createLinearGradient(w, 0, w - halfW - feather, 0);
        rg.addColorStop(0, `rgba(${mR},${mG},${mB},${clamp(matteOut * matteDensity).toFixed(3)})`);
        rg.addColorStop(1, `rgba(${mR},${mG},${mB},0)`);
        ctx.fillStyle = rg;
        ctx.fillRect(w - halfW - feather, 0, halfW + feather, h);
      } else if (transStyle === 'Flash Dip') {
        const dip = Math.sin(clamp(matteIn) * Math.PI) * matteOut * matteDensity;
        ctx.fillStyle = `rgba(255,244,220,${clamp(dip * 0.92).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      } else {
        // Exact OpenCV-measured dark feathered occlusion curtain sweeping straight DOWN from top (0..100%)
        const frontY = h * outDarkFront;
        const feather = h * 0.16 * softness;
        const edge = ctx.createLinearGradient(0, Math.max(0, frontY - feather * 0.45), 0, frontY + feather);
        edge.addColorStop(0, `rgba(${mR},${mG},${mB},${clamp(matteDensity * matteOut).toFixed(3)})`);
        edge.addColorStop(0.55, `rgba(${mR},${mG},${mB},${clamp(matteDensity * matteOut * 0.78).toFixed(3)})`);
        edge.addColorStop(1, `rgba(${mR},${mG},${mB},0)`);
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, w, Math.min(h, frontY + feather));
        if (frontY - feather * 0.45 > 0) {
          ctx.fillStyle = `rgba(${mR},${mG},${mB},${clamp(matteDensity * matteOut).toFixed(3)})`;
          ctx.fillRect(0, 0, w, frontY - feather * 0.45);
        }

        // Brief solid charcoal hold (5.80s..5.98s) between outgoing workshop and incoming mountain
        if (tOut >= 5.78 && tOut <= 6.00) {
          ctx.fillStyle = `rgba(${mR},${mG},${mB},${clamp(matteDensity * matteOut).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }

        if (transStyle === 'Billowing Clouds' && images.clouds?.naturalWidth) {
          ctx.save();
          ctx.globalAlpha = clamp(mattePeak * matteDensity * 0.85);
          drawCover(ctx, images.clouds, w, h, mix(1.08, 1.24, matteIn), (t - transStart) * w * 0.03, mix(-h * 0.18, h * 0.12, matteIn));
          ctx.restore();
        }
      }

      ctx.restore();
    }

    drawAmbientParticles(ctx, w, h, t, c.cprDustStyle || 'Off', c.cprDustAmount ?? 0.7, c.cprDustColor || '#ffcb7a', c.cprDustSpeed ?? 1.0);

    // =========================================================
    // OPENING DARKNESS & VIGNETTE (tinted by Darkness & shadow color!)
    // =========================================================
    const startBlack = (1 - phase(0.05, 0.85)) * clamp(c.cprDarkIntensity ?? 1.0);
    if (startBlack > 0.01) {
      ctx.fillStyle = `rgba(${dkR},${dkG},${dkB},${clamp(startBlack).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    const vig = c.cprVignette ?? 0.60;
    if (vig > 0.01) {
      const [vR, vG, vB] = parseHex(c.cprVignetteColor || c.cprDarkColor || '#070505');
      const radius = Math.min(h * (c.cprVignetteSize ?? 25) / 100, w * .60);
      const vg = ctx.createRadialGradient(w * .5, h * .5, radius, w * .5, h * .5, w * .65);
      vg.addColorStop(0, `rgba(${vR},${vG},${vB},0)`);
      vg.addColorStop(1, `rgba(${vR},${vG},${vB},${clamp(vig * 0.85).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }

    // =========================================================
    // PHOTOREALISTIC DUAL-SIDE MERGING FIREBALL EXPLOSION (t = 7.38s..9.00s)
    // =========================================================
    // Stage 2 Foreground Fireball Explosion (meshes right behind Stage 1 rear flames, flashing bright at 7.72s..7.85s!)
    const fireTransition = transitionStyle === 'Fire';
    const leakStart = fireTransition ? transStart + .1 : (c.cprLightLeakStart ?? 7.38);
    const fireDuration = c.cprFireDuration ?? 1.62;
    const firePhase = (start, end) => phase(leakStart + start * fireDuration / 1.62, leakStart + end * fireDuration / 1.62);
    const fireFade = 1 - phase(leakStart + fireDuration, leakStart + fireDuration + .18);
    const fireEnabled = c.cprStoryFire === 'On' || (c.cprStoryFire !== 'Off' && (!story || fireTransition));
    const leakAmt = fireEnabled ? (c.cprLightLeak ?? 1.18) * firePhase(0, .24) * fireFade : 0;
    if (leakAmt > 0.01) {
      const fCol = c.cprLeakColor || '#ffdf1a';
      const gCol = c.cprLeakGlowColor || '#ff7b00';
      const expStyle = c.cprExplosionStyle || 'Dual Fireball Merge';
      const sideBias = clamp(c.cprExplosionSideBias ?? 0.62);
      const [flR, flG, flB] = parseHex(c.cprExplosionFlashColor || '#fffdf4', [255, 253, 244]);
      const fCon = c.cprLeakContrast ?? 1.38;
      const dirMode = c.cprExplosionDir || 'Inward Merge';
      const [fr, fg, fb] = parseHex(fCol, [255, 223, 26]);
      const [gr, gg, gb] = parseHex(gCol, [255, 123, 0]);

      const mergeProg = firePhase(0, sideBias);
      const flashPeak = firePhase(0.42, 0.64) * (1 - firePhase(0.76, 1.08));
      const billowProg = firePhase(0.62, 1.62);

      const fireSprite = getFeatheredFire(images.fire, gr, gg, gb);

      const paintFireball = (cx, cy, sx, sy, rot, alphaVal) => {
        if (alphaVal <= 0.01) return;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = clamp(alphaVal);
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        const size = c.cprFireScale ?? 1;
        ctx.scale(sx * size, sy * size);

        // Soft outer radial heat bloom (fillRect generously exceeds gradient radius so NEVER clips!)
        const rOuter = w * 0.42;
        const heat = ctx.createRadialGradient(0, 0, h * 0.02, 0, 0, rOuter);
        heat.addColorStop(0, `rgba(255, 255, 225, 0.96)`);
        heat.addColorStop(0.34, `rgba(${fr}, ${fg}, ${fb}, 0.82)`);
        heat.addColorStop(0.70, `rgba(${gr}, ${gg}, ${gb}, 0.44)`);
        heat.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = heat;
        ctx.fillRect(-rOuter * 1.25, -rOuter * 1.25, rOuter * 2.5, rOuter * 2.5);

        // Real photographic volumetric fireball texture (radially feathered!)
        if (fireSprite && expStyle !== 'Shockwave Rings') {
          ctx.filter = `contrast(${Math.round(fCon * 105)}%) saturate(130%) brightness(126%)`;
          ctx.drawImage(fireSprite, -w * 0.48, -h * 0.48, w * 0.96, h * 0.96);
          ctx.filter = 'none';
        }
        ctx.restore();
      };

      const offsetNorm = dirMode === 'Outward Burst'
        ? mix(0.04, 0.42, mergeProg)
        : dirMode === 'Upward Rise'
          ? 0.22
          : mix(0.56, 0.10, mergeProg * mergeProg); // Inward Merge: blow out sides first keeping dark center silhouette readable until flash!
      const riseY = dirMode === 'Upward Rise' ? mix(0.88, 0.30, mergeProg) : mix(0.58, 0.46, billowProg);
      const pScale = mix(0.95, 1.55, mergeProg) * mix(1.0, 1.32, billowProg);

      if (expStyle === 'Shockwave Rings') {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let k = 0; k < 3; k++) {
          const rp = firePhase(k * 0.14, k * 0.14 + 0.9);
          if (rp <= 0.01) continue;
          ctx.strokeStyle = k === 0 ? `rgba(${flR},${flG},${flB},${clamp((1-rp)*leakAmt).toFixed(3)})` : `rgba(${fr},${fg},${fb},${clamp((1-rp)*leakAmt*0.85).toFixed(3)})`;
          ctx.lineWidth = Math.max(4, h * (0.045 * (1 - rp * 0.6)));
          ctx.beginPath();
          ctx.arc(w * 0.5, h * 0.5, w * 0.08 + rp * w * 0.65 * (c.cprFireScale ?? 1), 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (expStyle === 'Amber Inferno Wash') {
        paintFireball(w * 0.22, h * 0.52, 1.35, 1.35, -0.15, leakAmt * 0.92);
        paintFireball(w * 0.78, h * 0.52, -1.35, 1.35, 0.15, leakAmt * 0.92);
      } else {
        paintFireball(w * (0.5 - offsetNorm), h * riseY, pScale, pScale, -0.22 * (1 - mergeProg), leakAmt * 0.98);
        paintFireball(w * (0.5 + offsetNorm), h * riseY, -pScale, pScale, 0.22 * (1 - mergeProg), leakAmt * 0.98);
      }

      if (expStyle === 'Sparks & Flash') {
        drawAmbientParticles(ctx, w, h, t * 2.2, 'Golden Sparks', 1.8 * leakAmt, fCol, 2.4);
      }

      // Brief optical prismatic shockwave right as fireballs enter (side blow-out matching reference!)
      const multi = firePhase(0, 0.36) * (1 - firePhase(0.38, 0.64));
      if (multi > 0.01) {
        drawOpticalEllipse(ctx, w * 0.16, h * 0.60, w * 0.44, h * 0.44, '#fffcf2', multi * 0.96 * leakAmt, 0.86);
        drawOpticalEllipse(ctx, w * 0.84, h * 0.60, w * 0.44, h * 0.44, '#fffcf2', multi * 0.96 * leakAmt, 0.86);
        // Subtle cyan/magenta edge aberration matching REF c=7.60s..7.75s
        drawOpticalEllipse(ctx, w * 0.12, h * 0.78, w * 0.24, h * 0.16, '#40e8ff', multi * 0.34 * leakAmt, 0.25);
        drawOpticalEllipse(ctx, w * 0.88, h * 0.78, w * 0.24, h * 0.16, '#ff6ec7', multi * 0.30 * leakAmt, 0.25);
      }

      // Blinding white-hot collision flash (reference peak at c=8.00s)
      if (flashPeak > 0.01) {
        const ringDim = expStyle === 'Shockwave Rings' ? 0.42 : 1.0;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = `rgba(${flR}, ${flG}, ${flB}, ${clamp(flashPeak * 1.25 * ringDim * leakAmt * (c.cprFireFlash ?? 1.15)).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Billowing golden-orange inferno wash & textured wings (t = 8.15s..9.00s)
      if (billowProg > 0.01) {
        paintFireball(w * 0.34, h * 0.48, 1.35, 1.35, -0.18, billowProg * leakAmt * 0.85);
        paintFireball(w * 0.66, h * 0.48, -1.35, 1.35, 0.18, billowProg * leakAmt * 0.85);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const fireWash = ctx.createRadialGradient(w * 0.5, h * 0.48, h * 0.04, w * 0.5, h * 0.48, w * 0.72);
        fireWash.addColorStop(0, `rgba(255, 255, 205, ${clamp(0.82 * billowProg * leakAmt).toFixed(3)})`);
        fireWash.addColorStop(0.45, `rgba(${fr}, ${fg}, ${fb}, ${clamp(0.76 * billowProg * fCon * leakAmt).toFixed(3)})`);
        fireWash.addColorStop(1, `rgba(${gr}, ${gg}, ${gb}, ${clamp(0.68 * billowProg * fCon * leakAmt).toFixed(3)})`);
        ctx.fillStyle = fireWash;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
    }
    const grain = clamp(c.cprFilmGrain ?? 0);
    if (grain > 0.005) {
      ctx.save();
      ctx.globalAlpha = grain * 0.35;
      const dots = 420;
      const seed = Math.floor(t * 18);
      for (let i = 0; i < dots; i++) {
        const a = Math.sin((i + seed * 31.7) * 12.9898) * 43758.5453;
        const b = Math.sin((i + seed * 17.3) * 78.233) * 43758.5453;
        const gx = (a - Math.floor(a)) * w;
        const gy = (b - Math.floor(b)) * h;
        ctx.fillStyle = i % 2 ? '#fff' : '#000';
        ctx.fillRect(gx, gy, 2, 2);
      }
      ctx.restore();
    }
    if (transProg >= .995) drawObjects();
    const text = String(c.cprText || '').trim();
    const textPhase = (t - (c.cprTextStart ?? 0)) / (c.cprTextDuration ?? 5);
    if (text && textPhase >= 0 && textPhase <= 1) {
      ctx.save();
      ctx.globalAlpha = clamp(textPhase * 10) * clamp((1-textPhase) * 10);
      ctx.font = `700 ${h * (c.cprTextSize ?? 7) / 100}px system-ui`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = c.cprTextColor || '#fff4dd';
      ctx.shadowColor = '#000';
      ctx.shadowBlur = h*.015;
      ctx.fillText(text, w * (c.cprTextX ?? 50) / 100, h * (c.cprTextY ?? 20) / 100, w*.94);
      ctx.restore();
    }
  }

  function hitTest(c, progress, nx, ny) {
    const t = clamp(progress) * 9.0;
    const transStart = c.cprTransStart ?? 4.98;
    if (t < transStart) {
      const cx = (c.cprClockX ?? 50) / 100;
      const cy = (c.cprClockY ?? 23) / 100;
      if (Math.hypot(nx - cx, ny - cy) < 0.16) return { kind: 'clock' };
      return { kind: 'subject' };
    }
    return { kind: 'mountain' };
  }

  function getSceneLayers(rawCfg, currentTime = 0, duration = 9.0) {
    const c = rawCfg || {};
    const dur = Math.max(0.5, Number(duration) || 9.0);
    const t = Math.max(0, Math.min(dur, Number(currentTime) || 0));
    const story = storyFor(c);
    const choice = (value, fallback) => !value || value === 'Story default' ? fallback : value;
    const transStyle = choice(c.cprTransStyle, story?.transition || 'Soft Volumetric Fog');
    const transStart = clamp((c.cprTransStart ?? 5.02) / dur) * dur;
    const transDur = Math.max(0.15, Number(c.cprTransDuration ?? 0.92) || 0.92);
    const transEnd = Math.min(dur, transStart + transDur);
    const result = [];
    const pushLayer = (item) => {
      const inT = Math.max(0, Math.min(dur, Number(item.inTime) || 0));
      const outT = Math.max(inT, Math.min(dur, item.outTime === undefined ? dur : Number(item.outTime)));
      result.push({
        ...item,
        inTime: inT,
        outTime: outT,
        activeNow: t >= inT - 0.02 && t <= outT + 0.02
      });
    };

    // 1) Fire explosion (procedural overlay)
    const fireOn = c.cprStoryFire === 'On' || (c.cprStoryFire !== 'Off' && (!story || transStyle === 'Fire'));
    if ((c.cprLightLeak ?? 1.18) > 0.01) {
      pushLayer({
        id: 'cpr-fire-explosion',
        name: 'Fire explosion',
        kind: 'Procedural effect',
        type: 'fx',
        z: 90,
        inTime: c.cprLightLeakStart ?? 7.38,
        outTime: dur,
        visible: fireOn,
        toggleField: { key: 'cprStoryFire', onVal: 'On', offVal: 'Off' }
      });
    }

    // 2) Transition layer (Soft Volumetric Fog, Billowing Clouds, Fire, etc.)
    if (transStyle && transStyle !== 'Off') {
      pushLayer({
        id: 'cpr-transition',
        name: transStyle,
        kind: 'Transition layer',
        type: 'fx',
        z: 80,
        inTime: transStart,
        outTime: transEnd,
        visible: true
      });
    }

    // 3) Optical flares (procedural streak/bloom)
    const flareStyle = c.cprFlareStyle || 'Anamorphic Classic';
    if ((c.cprFlareIntensity ?? 0.88) > 0.01) {
      pushLayer({
        id: 'cpr-optical-flares',
        name: flareStyle === 'Off' ? 'Optical flares' : flareStyle,
        kind: 'Optical flare',
        type: 'fx',
        z: 75,
        inTime: transStart,
        outTime: dur,
        visible: flareStyle !== 'Off',
        toggleField: { key: 'cprFlareStyle', onVal: 'Anamorphic Classic', offVal: 'Off' }
      });
    }

    // 4) Ambient particles (when enabled)
    if (c.cprDustStyle && c.cprDustStyle !== 'Off' && (c.cprDustAmount ?? 0.7) > 0.01) {
      pushLayer({
        id: 'cpr-particles',
        name: c.cprDustStyle,
        kind: 'Procedural particles',
        type: 'fx',
        z: 70,
        inTime: 0,
        outTime: dur,
        visible: true,
        toggleField: { key: 'cprDustStyle', onVal: 'Warm Dust Motes', offVal: 'Off' }
      });
    }

    // 5) Procedural overlay graphics (grouped Glowing clocks / Chronometer rings)
    const clockStyle = choice(c.cprClockOn, story ? 'Off' : 'Chronometer Rings');
    const clockStart = Number(c.cprClockStart ?? 2.25);
    const extraCount = Math.max(0, Math.round(c.cprExtraClocks ?? 7));
    if (!story || clockStyle !== 'Off') {
      const clockLabel = clockStyle === 'Off' ? 'Chronometer Rings' : clockStyle;
      const children = [{
        id: 'cpr-clock-main',
        name: 'Main clock',
        kind: 'Procedural dial',
        type: 'fx',
        z: 61,
        inTime: clockStart,
        outTime: transStart,
        activeNow: t >= clockStart - 0.02 && t <= transStart + 0.02
      }];
      edgeClocks.slice(0, extraCount).forEach((defaults, index) => {
        const delay = Number(c['cprRing-' + index + '-delay'] ?? defaults.delay);
        const startT = Math.min(transStart, clockStart + delay);
        children.push({
          id: `cpr-clock-${index + 2}`,
          name: `Edge clock ${index + 2}`,
          kind: 'Procedural dial',
          type: 'fx',
          z: 60 - index * 0.1,
          inTime: startT,
          outTime: transStart,
          activeNow: t >= startT - 0.02 && t <= transStart + 0.02
        });
      });
      pushLayer({
        id: 'cpr-clocks-group',
        name: `${clockLabel} (${children.length})`,
        kind: 'Procedural graphic',
        type: 'fx',
        isGroup: true,
        children,
        z: 60,
        inTime: clockStart,
        outTime: transStart,
        visible: clockStyle !== 'Off',
        toggleField: { key: 'cprClockOn', onVal: 'Story default', offVal: 'Off' }
      });
    }

    // 6) Optional scene overlay object (Parachute parcels, Balls, etc.)
    if (c.cprObject && c.cprObject !== 'Off') {
      const objStart = Number(c.cprObjectStart ?? 0);
      const objDur = Number(c.cprObjectDuration ?? 5);
      pushLayer({
        id: 'cpr-scene-element',
        name: c.cprObject,
        kind: 'Overlay element',
        type: 'fx',
        z: 55,
        inTime: objStart,
        outTime: objStart + objDur,
        visible: true,
        toggleField: { key: 'cprObject', onVal: 'Parachute parcels', offVal: 'Off' }
      });
    }

    // 7) Real scene text ONLY when non-empty
    const sceneText = String(c.cprText || '').trim();
    if (sceneText) {
      const txtStart = Number(c.cprTextStart ?? 0);
      const txtDur = Number(c.cprTextDuration ?? 5);
      pushLayer({
        id: 'cpr-scene-text',
        name: sceneText.slice(0, 28),
        kind: 'Text layer',
        type: 'text',
        z: 52,
        inTime: txtStart,
        outTime: txtStart + txtDur,
        visible: true
      });
    }

    // 8) Foreground cutout layers (opening scene)
    const activeFg = story ? (storyLayers(c) || []) : foregroundLayers(foregroundMode(c));
    activeFg.forEach((layer, idx) => {
      pushLayer({
        id: layer.key,
        name: media[layer.key] || layer.label || layer.key,
        kind: 'Cutout',
        type: 'image',
        isCutout: true,
        thumb: mediaSource(layer.key, c),
        z: 40 + (Number(layer.order) || idx) * 0.1,
        inTime: 0,
        outTime: transStart,
        visible: true
      });
    });

    // 9) Closing scene foreground & background layers (mountain reveal or story ending)
    if (story) {
      pushLayer({
        id: story.ending,
        name: media[story.ending] || 'Closing background',
        kind: 'Closing scene',
        type: 'image',
        thumb: mediaSource(story.ending, c),
        z: 15,
        inTime: transStart,
        outTime: dur,
        visible: true
      });
    } else {
      const legacyMtn = (c.cprMountainRig || 'Connected man & rocks (2-layer)') === 'Legacy separate layers (3-layer)';
      if (legacyMtn) {
        pushLayer({
          id: 'summit-man',
          name: media['summit-man'] || 'Summit silhouette man',
          kind: 'Closing cutout',
          type: 'image',
          isCutout: true,
          thumb: mediaSource('summit-man', c),
          z: 24,
          inTime: transStart,
          outTime: dur,
          visible: true
        });
        pushLayer({
          id: 'summit-rocks',
          name: media['summit-rocks'] || 'Foreground summit rocks',
          kind: 'Closing cutout',
          type: 'image',
          isCutout: true,
          thumb: mediaSource('summit-rocks', c),
          z: 22,
          inTime: transStart,
          outTime: dur,
          visible: true
        });
        pushLayer({
          id: 'mountain-background',
          name: media['mountain-background'] || 'Mountain sky & valley',
          kind: 'Closing background',
          type: 'image',
          thumb: mediaSource('mountain-background', c),
          z: 12,
          inTime: transStart,
          outTime: dur,
          visible: true
        });
      } else {
        pushLayer({
          id: 'summit-man-rocks',
          name: media['summit-man-rocks'] || 'Man & rocky ledge',
          kind: 'Closing cutout',
          type: 'image',
          isCutout: true,
          thumb: mediaSource('summit-man-rocks', c),
          z: 24,
          inTime: transStart,
          outTime: dur,
          visible: true
        });
        pushLayer({
          id: 'mountain-sunset',
          name: media['mountain-sunset'] || 'Sunset valley & sky',
          kind: 'Closing background',
          type: 'image',
          thumb: mediaSource('mountain-sunset', c),
          z: 12,
          inTime: transStart,
          outTime: dur,
          visible: true
        });
      }
    }

    // 10) Opening background pinned at the bottom
    const openBgKey = story ? story.background : 'workshop';
    pushLayer({
      id: openBgKey,
      name: media[openBgKey] || 'Background',
      kind: 'Opening background',
      type: 'bg',
      thumb: mediaSource(openBgKey, c),
      z: 0,
      inTime: 0,
      outTime: transStart,
      visible: true
    });

    return result.sort((a, b) => (Number(b.z) || 0) - (Number(a.z) || 0));
  }

  window.CinematicParallaxReveal = { scene, fields, draw, hitTest, media, mediaSource, matches, foregroundMode, foregroundPreview, foregroundLayers, storyFor, storyLayers, activeMedia, getSceneLayers };
})();
