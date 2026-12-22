(() => {
  'use strict';

  const id = 'window-flythrough';
  const width = 960;
  const height = 536;
  const boardroom = '/assets/boardroom/';
  const assets = '/assets/window-flythrough/';
  const ceilingLights = boardroom + 'ceiling-lights.webp';
  const photoSkyline = assets + 'skyline-photo.webp';
  const defaults = {
    sceneStyle: 'original',
    skylineUrl: assets + 'skyline.webp',
    cloudsUrl: boardroom + 'clouds.webp',
    roomUrl: boardroom + 'room.webp',
    tableUrl: boardroom + 'table.webp',
    chairsUrl: boardroom + 'chairs.webp',
    glassUrl: '', hiddenLayers: [], direction: 'out', travelTime: 68, acceleration: 125,
    cityZoom: 100, aimX: 0, aimY: 0, rain: 0, rainSpeed: 100, rainLength: 100,
    reflections: 7, glassTint: 18, wetTexture: 0, cloudStyle: 'original', cloudMotion: 'drift', cloudColor: '#dce6f2',
    cloudSpeed: 45, cloudScale: 100, cloudOpacity: 88, cloudTurbulence: 100, cloudHeight: 0,
    motionBlur: 10
  };
  const layers = [
    ['roomUrl', 'Room', 'Room'], ['tableUrl', 'Table', 'Table'], ['chairsUrl', 'Chairs', 'Seats'],
    ['glassUrl', 'Glass', 'Glass'], ['skylineUrl', 'Skyline', 'City'], ['cloudsUrl', 'Clouds', 'Sky']
  ];
  const sceneStyles = [
    ['original', 'Original'],
    ['3d', '3D window'],
    ['room-3d', 'Full 3D room'],
    ['photo', 'Photographic skyline']
  ];
  const skylineSource = data => data.sceneStyle === 'photo' && data.skylineUrl === defaults.skylineUrl
    ? photoSkyline : data.skylineUrl;

  const cloudStyles = [
    ['storm-bank', 'Storm Bank'], ['cumulus', 'Cumulus'], ['overcast', 'Dark Overcast'],
    ['anvil', 'Storm Puff'], ['cumulus-horizon', 'Cumulus Horizon']
  ];
  const cloudAsset = key => '/assets/cloud-' + key + '.png?v=1';
  const visible = (data, key) => !data.hiddenLayers?.includes(key);

  const panes = [
    [[280,164],[338,164],[338,335],[280,369]],
    [[345,164],[430,164],[430,333],[345,334]],
    [[438,164],[519,164],[519,333],[438,333]],
    [[526,164],[615,164],[615,337],[526,333]],
    [[622,164],[680,164],[680,346],[622,337]],
    [[742,157],[768,145],[768,350],[742,342]],
    [[785,138],[834,116],[834,364],[785,353]],
    [[854,108],[936,73],[936,383],[854,369]]
  ];
  const windowMask = new Path2D();
  for (const [first, ...rest] of panes) {
    windowMask.moveTo(...first);
    for (const point of rest) windowMask.lineTo(...point);
    windowMask.closePath();
  }

  const images = new Map();
  const stages = new WeakMap();
  const inspectorUpdates = new WeakMap();
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const noise = seed => {
    const n = Math.sin(seed * 127.1 + 19.2) * 43758.5453;
    return n - Math.floor(n);
  };
  const wetPlate = assets + 'wet-glass.webp';
  const drops = Array.from({ length: 106 }, (_, index) => ({
    x: 274 + noise(index * 4) * 672,
    phase: noise(index * 4 + 1),
    speed: .019 + noise(index * 4 + 2) * .069,
    length: 8 + noise(index * 4 + 3) ** 2.4 * 28,
    radius: .65 + noise(index * 4 + 4) * 1.25
  }));
  function image(url) {
    if (!images.has(url)) {
      const media = new Image();
      media.src = url;
      images.set(url, media);
    }
    return images.get(url);
  }

  function cover(ctx, url, x, y, w, h) {
    const media = image(url);
    if (!media.complete || !media.naturalWidth) return;
    const scale = Math.max(w / media.naturalWidth, h / media.naturalHeight);
    const drawWidth = scale * media.naturalWidth;
    const drawHeight = scale * media.naturalHeight;
    ctx.drawImage(media, x + (w - drawWidth) / 2, y + (h - drawHeight) / 2, drawWidth, drawHeight);
  }

  function project(ctx, distance, travel, aimX, aimY) {
    const scale = distance / Math.max(.034, distance - travel);
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-aimX, -aimY);
  }

  function glass(ctx, data, time, { travel, x, y }) {
    // Keep the surface visible until the camera is almost at the pane.
    const strength = 1 - smooth((travel - .91) / .045);
    if (!strength || !visible(data, 'glassUrl')) return;
    ctx.save();
    ctx.clip(windowMask);
    ctx.globalAlpha *= strength;
    if (data.glassUrl) cover(ctx, data.glassUrl, 0, 0, width, height);

    const tint = clamp(data.glassTint / 100);
    const reflection = clamp(data.reflections / 100) * (.35 + .65*(1-smooth(travel)));
    ctx.fillStyle = `rgba(38,63,87,${tint * .28})`;
    ctx.fillRect(270, 70, 670, 320);
    if (data.sceneStyle === '3d') {
      if (data.roomUrl === defaults.roomUrl && visible(data, 'roomUrl') && reflection > 0) {
        const depth = 1 - travel;
        const scale = depth / (depth + .24);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha *= reflection;
        cover(ctx, ceilingLights, x * (1 - scale), y * (1 - scale) + 62 * scale,
          width * scale, height * scale);
        ctx.restore();
      }
    } else {
      const sheen = ctx.createLinearGradient(320, 110, 610, 366);
      sheen.addColorStop(0, 'transparent');
      sheen.addColorStop(.27, `rgba(145,177,202,${reflection * .2})`);
      sheen.addColorStop(.38, 'transparent');
      sheen.addColorStop(.51, `rgba(238,207,164,${reflection * .32})`);
      sheen.addColorStop(.60, `rgba(121,168,211,${reflection * .19})`);
      sheen.addColorStop(.74, 'transparent');
      sheen.addColorStop(1, 'transparent');
      ctx.fillStyle = sheen;
      ctx.fillRect(270, 70, 670, 320);
    }

    const rain = clamp(data.rain / 100);
    if (rain > 0) {
      // The photographed surface provides the stationary beads and wet residue.
      ctx.save();
      ctx.globalAlpha *= rain * clamp(data.wetTexture / 100) * .95;
      ctx.globalCompositeOperation = 'screen';
      cover(ctx, wetPlate, 268, 66, 678, 327);
      ctx.restore();
    }
    const count = Math.round(drops.length * rain);
    for (let i = 0; i < count; i++) {
      const drop = drops[i];
      const clock = time * drop.speed * data.rainSpeed / 100;
      const y = 65 + ((drop.phase + clock + .018 * Math.sin(clock * 28 + i)) % 1) * 325;
      const x = drop.x + Math.sin(y * .055 + i) * 1.6;
      const length = drop.length * data.rainLength / 100;
      const radius = drop.radius * .76;
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(x + Math.sin((y - length) * .055 + i) * 1.7, y - length);
        ctx.bezierCurveTo(x + 2.4, y - length * .68, x - 1.8, y - length * .28, x, y);
      };
      trace();
      const shadow = ctx.createLinearGradient(x, y - length, x, y);
      shadow.addColorStop(0, 'transparent');
      shadow.addColorStop(1, 'rgba(10,20,28,.49)');
      ctx.strokeStyle = shadow;
      ctx.lineWidth = radius * 1.75;
      ctx.stroke();
      ctx.translate(-.32, 0);
      trace();
      const glint = ctx.createLinearGradient(x, y - length, x, y);
      glint.addColorStop(0, 'transparent');
      glint.addColorStop(.65, 'rgba(194,221,233,.12)');
      glint.addColorStop(1, 'rgba(218,237,244,.54)');
      ctx.strokeStyle = glint;
      ctx.lineWidth = .48;
      ctx.stroke();
      ctx.translate(.32, 0);
      ctx.fillStyle = 'rgba(11,24,36,.63)';
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 1.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(227,241,247,.68)';
      ctx.beginPath();
      ctx.ellipse(x - radius * .2, y + radius * .48, radius * .7, radius * .34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function camera(progress, data) {
    const crossing = data.travelTime / 100;
    const travel = progress < crossing
      ? Math.pow(progress / crossing, data.acceleration / 100)
      : 1 + .23 * (1 - Math.exp(-(progress-crossing) * data.acceleration / (100*crossing*.23)));
    const aim = smooth(progress / (crossing * .8));
    return { travel, x: 480 + (data.aimX - 2) * aim, y: 268 + (data.aimY - 41) * aim };
  }

  let windowRenderer;

  function buildBoardroom(THREE) {
    const architecture = new THREE.Group();
    const table = new THREE.Group();
    const chairs = new THREE.Group();
    const glazing = new THREE.Group();
    const material = (color, roughness = .75, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const plaster = material(0x494441);
    const walnut = material(0x633823, .32);
    const carpet = material(0x322e2c);
    const metal = material(0x25292d, .35, .55);
    const leather = material(0x292321, .65);
    const light = new THREE.MeshBasicMaterial({ color: 0xffdfab });
    const glass = new THREE.MeshBasicMaterial({
      color: 0x6088ab, transparent: true, opacity: .05, depthWrite: false
    });
    function box(group, surface, w, h, d, x, y, z) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), surface);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    }

    box(architecture, carpet, 450, 8, 970, 0, -84, 484);
    box(architecture, plaster, 450, 8, 970, 0, 108, 484);
    for (const x of [-218, 218]) {
      box(architecture, walnut, 8, 188, 970, x, 12, 484);
      box(architecture, metal, 4, 10, 970, x * .976, -73, 484);
    }
    for (const z of [90, 260, 430, 600, 770, 940]) {
      box(architecture, metal, 436, 5, 17, 0, 102, z);
      for (const x of [-137, 137]) box(architecture, light, 22, 1, 8, x, 98.8, z);
    }

    for (const y of [-77, 102]) box(architecture, metal, 440, 7, 15, 0, y, 3);
    for (const x of [-216, -144, -72, 0, 72, 144, 216]) {
      // Leave the center bay open along the camera's path.
      if (x !== 0) box(architecture, metal, 5, 177, 15, x, 12, 3);
    }
    box(glazing, glass, 430, 171, 1, 0, 12, 0);

    box(table, walnut, 138, 6, 490, 0, -27, 550);
    for (const z of [362, 550, 738]) box(table, metal, 64, 50, 9, 0, -55, z);
    for (const x of [-96, 96]) {
      for (const z of [330, 410, 490, 570, 650, 730]) {
        box(chairs, leather, 40, 7, 39, x, -50, z);
        box(chairs, leather, 6, 36, 39, x + Math.sign(x) * 20, -32, z);
        box(chairs, metal, 4, 27, 4, x, -67, z);
        box(chairs, metal, 32, 3, 4, x, -78, z);
        box(chairs, metal, 4, 3, 32, x, -78, z);
      }
    }
    return { architecture, table, chairs, glazing, glass };
  }

  function createWindowRenderer() {
    const THREE = window.THREE;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const focalLength = width;
    const camera = new THREE.PerspectiveCamera(
      THREE.MathUtils.radToDeg(2 * Math.atan(height / (2 * focalLength))),
      width / height, 0.5, focalLength * 2
    );
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x393b40, roughness: .48, metalness: .35, transparent: true
    });
    const sealMaterial = new THREE.MeshStandardMaterial({
      color: 0x1b1b1d, roughness: .92, transparent: true
    });
    const windowFrame = new THREE.Group();
    scene.add(windowFrame);
    const point = ([x, y]) => new THREE.Vector2(x - width / 2, height / 2 - y);
    for (const pane of panes) {
      for (let i = 0; i < pane.length; i++) {
        const a = point(pane[i]);
        const b = point(pane[(i + 1) % pane.length]);
        const center = a.clone().add(b).multiplyScalar(.5);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        // Pane outlines define the inner edge. Place the metal on the solid side.
        const normal = new THREE.Vector2(-Math.sin(angle), Math.cos(angle));
        const length = a.distanceTo(b);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(length + 2, 3.5, 14), frameMaterial);
        frame.position.set(center.x + normal.x * 2.4, center.y + normal.y * 2.4, 5);
        frame.rotation.z = angle;
        windowFrame.add(frame);
        const seal = new THREE.Mesh(new THREE.BoxGeometry(length, 1.2, 2.5), sealMaterial);
        seal.position.set(center.x, center.y, 1.5);
        seal.rotation.z = angle;
        windowFrame.add(seal);
      }
    }
    scene.add(new THREE.HemisphereLight(0xc3d6ee, 0x796552, 1.6));
    const roomLight = new THREE.DirectionalLight(0xffdcad, 1.2);
    roomLight.position.set(-240, 320, 260);
    scene.add(roomLight);
    return { renderer, scene, camera, focalLength, frameMaterial, sealMaterial, windowFrame };
  }

  function drawWindowMesh(ctx, { travel, x, y }, data) {
    if (windowRenderer === undefined) {
      try {
        windowRenderer = window.THREE ? createWindowRenderer() : null;
      } catch {
        windowRenderer = null;
      }
    }
    if (!windowRenderer) return false;
    const { renderer, scene, camera, focalLength, frameMaterial, sealMaterial } = windowRenderer;
    if (renderer.getContext().isContextLost()) return false;
    const fullRoom = data.sceneStyle === 'room-3d';
    windowRenderer.windowFrame.visible = !fullRoom;
    if (fullRoom && !windowRenderer.room) {
      windowRenderer.room = buildBoardroom(window.THREE);
      const { architecture, table, chairs, glazing } = windowRenderer.room;
      scene.add(architecture, table, chairs, glazing);
    }
    if (windowRenderer.room) {
      const { architecture, table, chairs, glazing, glass } = windowRenderer.room;
      architecture.visible = fullRoom && visible(data, 'roomUrl');
      table.visible = fullRoom && visible(data, 'tableUrl');
      chairs.visible = fullRoom && visible(data, 'chairsUrl');
      glazing.visible = fullRoom && visible(data, 'glassUrl');
      glass.opacity = clamp(data.glassTint / 100) * .28;
    }
    const opacity = 1 - smooth((travel - .91) / .045);
    frameMaterial.opacity = opacity;
    sealMaterial.opacity = opacity;
    camera.position.set(x - width / 2, height / 2 - y, focalLength * (1 - travel));
    renderer.render(scene, camera);
    ctx.drawImage(renderer.domElement, 0, 0);
    return true;
  }

  function interior(ctx, data, time, frame) {
    const { travel, x, y } = frame;
    if (data.sceneStyle === 'room-3d') {
      if (travel >= .998) return;
      if (drawWindowMesh(ctx, frame, data)) return;
    }
    if (travel < .955 && (visible(data, 'roomUrl') || visible(data, 'glassUrl'))) {
      ctx.save();
      project(ctx, 1, travel, x, y);
      glass(ctx, data, time, frame);
      if (visible(data, 'roomUrl')) cover(ctx, data.roomUrl, 0, 0, width, height);
      ctx.restore();
      if (data.sceneStyle === '3d' && visible(data, 'roomUrl')) drawWindowMesh(ctx, frame, data);
    }
    for (const [key, depth] of [['tableUrl', .77], ['chairsUrl', .69]]) {
      if (!visible(data, key) || travel >= depth - .024) continue;
      ctx.save();
      project(ctx, depth, travel, x, y);
      cover(ctx, data[key], 0, 0, width, height);
      ctx.restore();
    }
  }

  const cloudTintCanvas = document.createElement('canvas');
  cloudTintCanvas.width = 480;
  cloudTintCanvas.height = 268;
  const cloudTintContext = cloudTintCanvas.getContext('2d');

  function cloudFrame(data, time) {
    if (!visible(data, 'cloudsUrl') || !data.cloudOpacity) return null;
    if (data.cloudStyle !== 'original') {
      const frame = window.tplRenderBackdropCloudFrame?.({
        ...data, cloudSpeed: data.cloudSpeed / 100, cloudScale: data.cloudScale / 100,
        cloudOpacity: data.cloudOpacity / 100, cloudTurbulence: data.cloudTurbulence / 100
      }, time, 480, 268);
      if (frame) return frame;
    }
    const ctx = cloudTintContext;
    const speed = ({ drift: 1, billow: .85, turbulent: 1.45, timelapse: 2.8 })[data.cloudMotion] || 1;
    const drift = time * data.cloudSpeed / 100 * speed;
    const scale = data.cloudScale / 100;
    const turbulence = data.cloudTurbulence / 100;
    ctx.clearRect(0, 0, 480, 268);
    ctx.save();
    ctx.translate(240 + Math.sin(drift * .5) * 37,
      134 + Math.sin(drift * 1.1) * turbulence * 7);
    ctx.scale(scale, scale);
    ctx.globalAlpha = data.cloudOpacity / 100;
    const source = data.cloudStyle === 'original' ? data.cloudsUrl : cloudAsset(data.cloudStyle);
    cover(ctx, source, -330, -162, 660, 324);
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = .6;
    ctx.fillStyle = data.cloudColor;
    ctx.fillRect(0, 0, 480, 268);
    ctx.restore();
    return cloudTintCanvas;
  }

  function drawScene(ctx, data, time, progress, clouds) {
    const frame = camera(progress, data);
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#111b32');
    sky.addColorStop(.48, '#41516f');
    sky.addColorStop(.76, '#a28581');
    sky.addColorStop(1, '#282c40');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    if (clouds) ctx.drawImage(clouds, 0, data.cloudHeight, width, height);
    const cityScale = 1.30 + frame.travel * .15 * data.cityZoom / 100;
    const cityAnchor = .98 - .32 * smooth(frame.travel);
    if (visible(data, 'skylineUrl')) {
      cover(ctx, skylineSource(data), (width - width * cityScale) / 2,
        (height - height * cityScale) * cityAnchor,
        width * cityScale, height * cityScale);
    }
    interior(ctx, data, time, frame);
  }

  const exposureCanvas = document.createElement('canvas');
  exposureCanvas.width = width;
  exposureCanvas.height = height;
  const exposureContext = exposureCanvas.getContext('2d');

  function draw(ctx, outputWidth, outputHeight, config, time, duration = 4) {
    const data = { ...defaults, ...config };
    const fraction = clamp(time / Math.max(.1, duration));
    const progress = data.direction === 'in' ? 1 - fraction : fraction;
    const crossing = Math.exp(-Math.pow((progress - (data.travelTime / 100 - .07)) / .07, 2));
    const shutter = crossing * clamp(data.motionBlur / 100);
    const canvasScale = Math.max(outputWidth / width, outputHeight / height);
    const clouds = visible(data, 'skylineUrl') && skylineSource(data) === photoSkyline ? null : cloudFrame(data, time);
    ctx.save();
    ctx.translate((outputWidth - width * canvasScale) / 2, (outputHeight - height * canvasScale) / 2);
    ctx.scale(canvasScale, canvasScale);
    drawScene(ctx, data, time, progress, clouds);
    if (shutter > .18) {
      drawScene(exposureContext, {...data, rain: 0, reflections: 0}, time, clamp(progress - .012 * shutter), clouds);
      ctx.globalAlpha *= shutter * .46;
      ctx.drawImage(exposureCanvas, 0, 0);
    }
    ctx.restore();
  }

  function step(host, time, data, duration = 4) {
    const state = stages.get(host);
    if (!state) return;
    state.time = time;
    state.data = { ...defaults, ...data };
    state.duration = duration;
    const w = Math.max(1, Math.round(host.clientWidth || width));
    const h = Math.max(1, Math.round(host.clientHeight || height));
    if (state.canvas.width !== w) state.canvas.width = w;
    if (state.canvas.height !== h) state.canvas.height = h;
    const urls = layers.map(([key]) => state.data[key]).filter(Boolean);
    if (state.data.sceneStyle === 'photo') urls.push(skylineSource(state.data));
    if (state.data.sceneStyle === '3d') urls.push(ceilingLights);
    if (!state.data.glassUrl) urls.push(wetPlate);
    if (state.data.cloudStyle !== 'original') urls.push(cloudAsset(state.data.cloudStyle));
    for (const url of urls) {
      const media = image(url);
      if (!media.complete && !state.pending.has(media)) {
        state.pending.add(media);
        media.addEventListener('load', () => {
          if (state.canvas.isConnected) step(host, state.time, state.data, state.duration);
        }, { once: true });
      }
    }
    draw(state.canvas.getContext('2d'), w, h, state.data, time, duration);
  }

  function mount(host, data, duration) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'Window Flythrough preview');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.replaceChildren(canvas);
    if (host.id === 'tpl-modal-preview-stage') mountLayerTools(host);
    const state = { canvas, pending: new WeakSet() };
    stages.set(host, state);
    step(host, 0, data, duration);
  }

  function refresh(host, data) {
    const state = stages.get(host);
    if (state) {
      step(host, state.time, data, state.duration);
      host.querySelector('.wf-layer-tools')?.dispatchEvent(new Event('window-layer-change'));
    }
    for (const container of document.querySelectorAll('[data-wf-inspector]')) inspectorUpdates.get(container)?.();
  }

  const currentConfig = () => ({ ...defaults, ...window.tplGetContextualData(id) });
  const update = patch => window.tplSetContextualData(id, patch);

  function toggleLayer(key) {
    const hidden = new Set(currentConfig().hiddenLayers);
    if (hidden.has(key)) hidden.delete(key);
    else hidden.add(key);
    update({ hiddenLayers: [...hidden] });
  }

  function resetLayer(key) {
    const data = currentConfig();
    update({ [key]: defaults[key], hiddenLayers: data.hiddenLayers.filter(layer => layer !== key),
      ...(key === 'cloudsUrl' ? { cloudStyle: defaults.cloudStyle } : {}) });
  }

  function bindUpload(input, status, layerKey, onUploaded) {
    let revision = 0;
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      const key = layerKey();
      const operation = ++revision;
      status.textContent = '';
      input.value = '';
      try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
        const plate = document.createElement('canvas');
        plate.width = Math.max(1, Math.round(bitmap.width * scale));
        plate.height = Math.max(1, Math.round(bitmap.height * scale));
        plate.getContext('2d').drawImage(bitmap, 0, 0, plate.width, plate.height);
        bitmap.close();
        if (revision !== operation) return;
        const data = currentConfig();
        update({ [key]: plate.toDataURL('image/webp', .86),
          hiddenLayers: data.hiddenLayers.filter(layer => layer !== key),
          ...(key === 'cloudsUrl' ? { cloudStyle: 'original' } : {}) });
        onUploaded?.();
      } catch {
        if (revision === operation) status.textContent = 'This image could not be opened.';
      }
    });
  }

  function mountLayerTools(host) {
    const hub = document.createElement('div');
    hub.className = 'rg-radial-hub wf-layer-tools';
    hub.innerHTML = `
      <button type="button" class="rg-radial-core" aria-expanded="false" aria-label="Scene layers" title="Scene layers">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg>
      </button>
      ${layers.map(([key, label, short], index) => {
        const angle = (index * 60 - 90) * Math.PI / 180;
        return `<button type="button" class="rg-radial-node" data-wf-layer="${key}" tabindex="-1"
          aria-label="${label}" title="${label}" style="left:${73 + 59 * Math.cos(angle)}px;top:${73 + 59 * Math.sin(angle)}px">${short}</button>`;
      }).join('')}
      <div class="wf-layer-actions" hidden>
        <strong></strong>
        <button type="button" data-wf-action="replace">Replace</button>
        <button type="button" data-wf-action="clouds" hidden>Cloud presets</button>
        <button type="button" data-wf-action="remove">Remove</button>
        <button type="button" data-wf-action="restore">Restore default</button>
        <input type="file" accept="image/*" hidden><small role="status"></small>
      </div>`;
    host.appendChild(hub);
    const core = hub.querySelector('.rg-radial-core');
    const panel = hub.querySelector('.wf-layer-actions');
    const input = panel.querySelector('input');
    const nodes = Array.from(hub.querySelectorAll('[data-wf-layer]'));
    let key = 'roomUrl';

    function syncActions() {
      panel.querySelector('[data-wf-action="clouds"]').hidden = key !== 'cloudsUrl';
      panel.querySelector('strong').textContent = layers.find(layer => layer[0] === key)[1];
      panel.querySelector('[data-wf-action="remove"]').textContent =
        visible(currentConfig(), key) ? 'Remove' : 'Show';
    }

    function setOpen(open) {
      hub.classList.toggle('is-open', open);
      core.setAttribute('aria-expanded', String(open));
      for (const node of nodes) node.tabIndex = open ? 0 : -1;
      if (!open) panel.hidden = true;
    }

    core.addEventListener('click', () => setOpen(!hub.classList.contains('is-open')));
    hub.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        core.focus();
      }
    });
    for (const node of nodes) {
      node.addEventListener('click', () => {
        key = node.dataset.wfLayer;
        for (const other of nodes) other.classList.toggle('is-active', other === node);
        panel.hidden = false;
        syncActions();
      });
    }
    panel.querySelector('[data-wf-action="replace"]').addEventListener('click', () => input.click());
    panel.querySelector('[data-wf-action="remove"]').addEventListener('click', () => { toggleLayer(key); syncActions(); });
    panel.querySelector('[data-wf-action="restore"]').addEventListener('click', () => { resetLayer(key); syncActions(); });
    panel.querySelector('[data-wf-action="clouds"]').addEventListener('click', () => {
      const section = document.querySelector('.rg-tab-pane [data-wf-cloud]')?.closest('details');
      const pane = section?.closest('.rg-tab-pane');
      pane?.closest('.rg-inspector-shell')?.querySelector('[data-tab="content"]')?.click();
      if (section) {
        section.open = true;
        section.scrollIntoView({ block: 'nearest' });
      }
      setOpen(false);
    });
    hub.addEventListener('window-layer-change', syncActions);
    bindUpload(input, panel.querySelector('small'), () => key, syncActions);
    hub.addEventListener('pointerdown', event => event.stopPropagation());
  }

  function inspector(container, data, panes) {
    const slider = (key, label, min, max, unit = '%') => `
      <label class="wf-slider"><span>${label}<output data-wf-value="${key}" data-unit="${unit}"></output></span>
      <input data-window-field="${key}" type="range" min="${min}" max="${max}"></label>`;
    const select = (key, label, options) => `
      <label class="wf-select">${label}<select data-window-field="${key}">
      ${options.map(([value, title]) => `<option value="${value}">${title}</option>`).join('')}
      </select></label>`;
    const section = (pane, title, fields, open = false) => `
      <details class="rg-inspector-section wf-section" data-window-pane="${pane}" data-rm-inspector="window" ${open ? 'open' : ''}>
        <summary>${title}</summary><div class="wf-fields">${fields}</div>
      </details>`;
    container.innerHTML =
      `<section class="rg-inspector-section" data-window-pane="content" data-rm-inspector="window">
        <div class="rg-section-title">Scene Artwork</div>
        <label class="rg-field-group">
          <span class="rg-field-label">Scene preset</span>
          <span class="rg-anim-select-wrap">
            <select class="rg-anim-select" data-window-field="sceneStyle">
              ${sceneStyles.map(([value, title]) => `<option value="${value}">${title}</option>`).join('')}
            </select>
            <span class="rg-anim-select-chevron" aria-hidden="true">⌄</span>
          </span>
        </label>
        <small data-wf-photo-credit hidden>Skyline photo by <a href="https://commons.wikimedia.org/wiki/File:New_York_skyline_at_night.jpg" target="_blank" rel="noopener noreferrer">Azeusss</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Resized and cropped in the scene.</small>
      </section>` +
      section('content', 'Scene layers', `<div class="wf-grid">${layers.map(([key, label]) => `
        <div class="wf-layer-card" data-window-media="${key}">
          <div class="wf-thumb" aria-hidden="true"></div><strong>${label}</strong>
          <div class="wf-layer-buttons">
            <button type="button" data-wf-replace aria-label="Replace ${label}">Replace</button>
            <details class="rm-layer-actions"><summary aria-label="Actions for ${label}">⋯</summary>
              <button type="button" data-wf-remove aria-label="Hide or show ${label}">Hide</button>
              <button type="button" data-wf-reset aria-label="Restore ${label}">Restore default</button>
            </details>
          </div><input type="file" accept="image/*" hidden><small role="status"></small>
        </div>`).join('')}</div>`, true) +
      section('look', 'Animated cloud presets', `<div class="wf-grid">${cloudStyles.map(([key, label]) => `
        <button class="wf-preset" type="button" data-wf-cloud="${key}">
          <img src="/assets/cloud-${key}.png?v=1" alt=""><span>${label}</span>
        </button>`).join('')}</div>`, true) +
      section('motion', 'Camera', select('direction', 'Direction', [['out', 'Room to city'], ['in', 'City to room']]) +
        slider('travelTime', 'Time to window', 32, 76) + slider('acceleration', 'Approach acceleration', 100, 250) +
        slider('cityZoom', 'Exterior zoom', 0, 240) + slider('aimX', 'Window aim horizontal', -10, 10, ' px') +
        slider('aimY', 'Window aim vertical', -20, 20, ' px'), true) +
      section('motion', 'Cloud motion', select('cloudMotion', 'Animation', [
        ['drift', 'Slow Drift'], ['billow', 'Storm Billow'], ['turbulent', 'Turbulent Roll'], ['timelapse', 'Time-Lapse']
      ]) + slider('cloudSpeed', 'Drift speed', 0, 300) + slider('cloudTurbulence', 'Turbulence', 0, 220), true) +
      section('look', 'Cloud appearance', '<label class="wf-select">Cloud color <input data-window-field="cloudColor" type="color"></label>' +
        slider('cloudScale', 'Cloud scale', 45, 200) + slider('cloudOpacity', 'Cloud opacity', 0, 100) +
        slider('cloudHeight', 'Vertical offset', -150, 150, ' px'), true) +
      section('look', 'Glass', slider('glassTint', 'Glass tint', 0, 100) +
        slider('reflections', 'Reflection strength', 0, 100), true) +
      section('effects', 'Rain and motion blur', slider('rain', 'Crawling drops', 0, 100) +
        slider('wetTexture', 'Wet glass texture', 0, 100) +
        slider('rainSpeed', 'Droplet speed', 10, 250) + slider('rainLength', 'Streak length', 20, 200) +
        slider('motionBlur', 'Crossing motion blur', 0, 100), true);

    for (const field of container.querySelectorAll('[data-window-field]')) {
      const key = field.dataset.windowField;
      const output = container.querySelector(`[data-wf-value="${key}"]`);
      const reflectValue = () => { if (output) output.textContent = field.value + output.dataset.unit; };
      field.value = data[key];
      reflectValue();
      field.addEventListener('input', () => {
        reflectValue();
        update({ [key]: field.type === 'range' ? Number(field.value) : field.value });
      });
    }
    const photoCredit = container.querySelector('[data-wf-photo-credit]');
    const sceneStyle = container.querySelector('[data-window-field="sceneStyle"]');
    const presets = Array.from(container.querySelectorAll('[data-wf-cloud]'));
    const refreshCards = () => {
      const next = currentConfig();
      sceneStyle.value = next.sceneStyle;
      photoCredit.hidden = next.sceneStyle !== 'photo' || skylineSource(next) !== photoSkyline;
      for (const preset of presets) {
        preset.setAttribute('aria-pressed', String(preset.dataset.wfCloud === next.cloudStyle && visible(next, 'cloudsUrl')));
      }
    };
    const layerUpdates = [];
    for (const [key, label] of layers) {
      const row = container.querySelector(`[data-window-media="${key}"]`);
      const input = row.querySelector('input');
      const remove = row.querySelector('[data-wf-remove]');
      const reflectLayer = () => {
        const next = currentConfig();
        const on = visible(next, key);
        remove.textContent = on ? 'Hide' : 'Show';
        remove.setAttribute('aria-label', (on ? 'Remove ' : 'Show ') + label);
        row.classList.toggle('wf-hidden-layer', !on);
        const thumb = row.querySelector('.wf-thumb');
        const media = key === 'cloudsUrl' && next.cloudStyle !== 'original'
          ? cloudAsset(next.cloudStyle) : key === 'skylineUrl' ? skylineSource(next) : next[key];
        if (thumb.dataset.media === media) return;
        thumb.dataset.media = media;
        thumb.replaceChildren();
        if (media) {
          const img = new Image();
          img.alt = '';
          img.src = media;
          thumb.appendChild(img);
        } else {
          thumb.classList.add('wf-glass-thumb');
        }
      };
      reflectLayer();
      layerUpdates.push(reflectLayer);
      row.querySelector('[data-wf-replace]').addEventListener('click', () => input.click());
      remove.addEventListener('click', () => { toggleLayer(key); reflectLayer(); refreshCards(); });
      row.querySelector('[data-wf-reset]').addEventListener('click', () => { resetLayer(key); reflectLayer(); refreshCards(); });
      bindUpload(input, row.querySelector('small'), () => key, () => { reflectLayer(); refreshCards(); });
      if (key === 'cloudsUrl') {
        for (const preset of presets) {
          preset.addEventListener('click', () => {
            const next = currentConfig();
            update({ cloudStyle: preset.dataset.wfCloud, hiddenLayers: next.hiddenLayers.filter(layer => layer !== key) });
            reflectLayer();
            refreshCards();
          });
        }
      }
    }
    refreshCards();
    const observerRoot = panes?.content || container;
    observerRoot.dataset.wfInspector = '';
    inspectorUpdates.set(observerRoot, () => {
      for (const reflectLayer of layerUpdates) reflectLayer();
      refreshCards();
    });
    if (panes) {
      const groups = Array.from(container.querySelectorAll('[data-window-pane]'));
      for (const group of groups) panes[group.dataset.windowPane].appendChild(group);

    }
  }

  window.addEventListener('regaarder-backdrop-cloud-ready', () => {
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stages.has(stage)) refresh(stage, currentConfig());
  });

  window.WindowFlythrough = { id, defaults, draw, mount, step, refresh, inspector };
})();
