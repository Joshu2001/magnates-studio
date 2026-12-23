(() => {
  'use strict';

  const id = 'device-screen-mockup';
  const base = '/assets/device-flythrough/';
  const W = 960;
  const H = 540;
  const poster = base + 'preview.webp';
  const defaults = {
    livingScene: 'santa', livingMotion: 35, livingAtmosphere: 35, livingEffect:'none', effectTarget:'all', effectSpeed:50, effectStart:0, effectRamp:20, actionStart:8, actionDuration:4, actionDistance:160, actionTilt:55, actionScale:100, actionDirection:'right', actionRig:'rigid', armSwing:35, legSwing:30, actionFlash:65, actionOffsetX:0, actionOffsetY:0, pushOffsetX:0, pushOffsetY:0, actionFlashX:456, actionFlashY:100, gunBackground:'/assets/living-photo/action-alley.webp', gunSubject:'/assets/living-photo/action-detective.webp', fallBackground:'/assets/living-photo/action-steps.webp', fallSubject:'/assets/living-photo/action-hoodie.webp', pushSubject:'/assets/living-photo/action-pusher.webp', santaDepthRoom: base+'santa-depth-room.webp', santaDepthCutout: base+'santa-depth-cutout.webp', santaPoseAlt: base+'santa-pose-2.webp', referenceRoom: base+'viewer-reference-room.webp', referenceViewer: base+'viewer-reference-clean.webp', referenceHand: base+'viewer-hand-clean.webp', popcornRoom: base+'popcorn-room-plate.webp', popcornViewer: base+'popcorn-viewer.webp',
    device: 'tv', move: 'pull', cameraSpeed: 100, depth: 100, screenCrossing: 64, destinationSettle: 38, screenGlare: 22, scanlines: 22, roomPreset: 'classic', roomBlur: 0, roomLight: 100, screenMotion: 20, snowAmount: 35, advertHold: 55, coffeeSteam: 35, coffeeMotion: 35, viewerMotion: 50, santaPoseMotion: 35, santaMode: 'flat', santaDepth: 45, shutdownAt: 48, flashDuration: 18,
    tvRenderMode: 'cutout', tv3dCamera: 'push', tv3dLampOn: true, tv3dShowViewer: true, tv3dStandbyLed: true, tv3dRoomLight: 100,
    tv3dHairColor: '#231814', tv3dHairLength: 100, tv3dHairGloss: 34, tv3dHairTieColor: '#161415',
    tv3dEarScale: 100, tv3dShowEars: true, tv3dSkinTone: '#b98b6d', tv3dFireGlow: 88, tv3dSnowAmount: 75,
    screenPreset: 'custom', screenUrl: base + 'santa-clean.webp', screenType: 'image', footballActionEnd: 58, footballPullDelay: 5, roomUrl: base + 'room.webp', cityUrl: base + 'city.webp',
    audienceLeft: base + 'audience-left.webp', audienceCenter: base + 'audience-center.webp',
    audienceRight: base + 'audience-right.webp', buildingsLeft: base + 'buildings-left.webp',
    buildingsRight: base + 'buildings-right.webp', pedestrian: base + 'pedestrian.webp',
    taxi: base + 'taxi.webp', hiddenLayers: []
  };
  const devices = {
    tv: { height: 0.752907, screen: [0.082849, 0.1139, 0.659884, 0.696911] },
    laptop: { height: 0.719101, screen: [0.08427, 0.050781, 0.831461, 0.699219] },
    monitor: { height: 0.76087, screen: [0.023188, 0.030476, 0.953623, 0.727619] }
  };
  // Screen scenes share the same canvas renderer for preview and timeline export.
  const footballBase = '/assets/device-flythrough/football/';
  const footballScenes = {
    finish: { title: 'Football — Close-range finish', layers: {
      background: { file: 'finish-background-v2.webp', x: 480, y: 270, w: 960, h: 540, dx: 0, dy: 0 },
      player: { file: 'finish-player-original.webp', x: 743, y: 233, w: 230, h: 466, dx: -8, dy: 4 },
      goalkeeper: { file: 'finish-goalkeeper-original.webp', x: 326, y: 324, w: 378, h: 419, dx: -20, dy: 14 },
      ball: { file: 'finish-ball-original.webp', x: 452, y: 414, w: 73, h: 73, dx: -330, dy: 60, trajectory: 'roll' },
      net: { file: 'net.webp', x: 100, y: 270, w: 240, h: 540, dx: 2, dy: 0, opacity: 0.45, hidden: true }
    }},
    net: { title: 'Football — Behind the net', layers: {
      background: { file: 'net-background-v2.webp', x: 480, y: 270, w: 960, h: 540, dx: 0, dy: 0 },
      player: { file: 'net-player.webp', x: 255, y: 305, w: 260, h: 350, dx: 7, dy: 0, hidden: true },
      goalkeeper: { file: 'net-goalkeeper-original.webp', x: 273, y: 261, w: 547, h: 387, dx: -15, dy: 35 },
      ball: { file: 'net-ball-original.webp', x: 608, y: 187, w: 236, h: 247, dx: 40, dy: 12, growth: 0.25, blur: 0, trajectory: 'toward' },
      net: { file: 'net-net-v2.webp', x: 480, y: 270, w: 960, h: 540, dx: 0, dy: 0, opacity: 1 }
    }}
  };
  const footballKeys = ['background', 'player', 'goalkeeper', 'ball', 'net'];
  const media = new Map();
  const stages = new WeakMap();
  const timelineVideos = new WeakMap();
  const videoFrames = new WeakMap();
  const clamp = n => Math.min(1, Math.max(0, n));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  const visible = (data, key) => !data.hiddenLayers?.includes(key);
  const layerNames = {
    roomUrl: 'Room', screenUrl: 'Screen media', cityUrl: 'Destination backdrop', gunBackground:'Alley background', gunSubject:'Detective cutout', fallBackground:'Steps background', fallSubject:'Falling person', pushSubject:'Pushing person', santaDepthRoom: 'Santa room', santaDepthCutout: 'Santa cutout', santaPoseAlt: 'Santa alternate pose', referenceRoom: 'Reference room', referenceViewer: 'Reference viewer', referenceHand: 'Reference hand and remote', popcornRoom: 'Popcorn room', popcornViewer: 'Popcorn viewer',
    audienceLeft: 'Viewer left', audienceCenter: 'Viewer center', audienceRight: 'Viewer right',
    buildingsLeft: 'Buildings left', buildingsRight: 'Buildings right', pedestrian: 'Pedestrian', taxi: 'Taxi'
  };

  function config(value) {
    const data = { ...defaults, ...value };
    if(data.slowMotionStandalone && !data.actionRigVersion) data.actionRig='rigid';
    if (data.referenceViewer === base+'viewer-reference-cutout.webp') data.referenceViewer = defaults.referenceViewer;
    if (data.referenceHand === base+'viewer-reference-hand.webp') data.referenceHand = defaults.referenceHand;
    if (data.fallSubject === '/assets/living-photo/action-falling.webp') data.fallSubject = defaults.fallSubject;
    if (data.screenUrl === base + 'regaarder-santa.webp' || data.screenUrl === base + 'regaarder-santa-purple.webp') data.screenUrl = defaults.screenUrl;
    if (footballScenes[data.screenPreset] && !Object.hasOwn(value || {}, 'screenUrl')) data.screenUrl = '';
    if (!Object.hasOwn(devices, data.device)) data.device = 'tv';
    return data;
  }

  let videoDatabase;
  function openVideoDatabase() {
    if (!videoDatabase) {
      videoDatabase = new Promise((resolve, reject) => {
        const request = indexedDB.open('regaarder-device-media', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('videos');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    }
    return videoDatabase;
  }

  async function saveVideo(file) {
    const database = await openVideoDatabase();
    const key = 'device-video:' + crypto.randomUUID();
    await new Promise((resolve, reject) => {
      const transaction = database.transaction('videos', 'readwrite');
      transaction.objectStore('videos').put(file, key);
      transaction.oncomplete = resolve;
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
    return key;
  }

  async function loadVideo(key) {
    const database = await openVideoDatabase();
    return new Promise((resolve, reject) => {
      const request = database.transaction('videos').objectStore('videos').get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function resource(url, type = 'image', owner) {
    let cache = media;
    if (type === 'video' && owner) {
      if (!timelineVideos.has(owner)) timelineVideos.set(owner, new Map());
      cache = timelineVideos.get(owner);
    }
    const key = type + '|' + url;
    if (!cache.has(key)) {
      const item = type === 'video' ? document.createElement('video') : new Image();
      if (type === 'video') {
        item.muted = true;
        item.playsInline = true;
        item.preload = 'auto';
      }
      if (type === 'video' && url.startsWith('device-video:')) {
        loadVideo(url).then(file => { if (file) item.src = URL.createObjectURL(file); }).catch(() => {});
      } else {
        item.src = url;
      }
      cache.set(key, item);
    }
    return cache.get(key);
  }

  function natural(item) {
    return [item.videoWidth || item.naturalWidth || item.width || 0, item.videoHeight || item.naturalHeight || item.height || 0];
  }

  function cover(ctx, item, x, y, w, h) {
    const [sw, sh] = natural(item);
    if (!sw || !sh || ('readyState' in item && item.readyState < 2)) return;
    const scale = Math.max(w / sw, h / sh);
    const cropW = w / scale;
    const cropH = h / scale;
    ctx.drawImage(item, (sw - cropW) / 2, (sh - cropH) / 2, cropW, cropH, x, y, w, h);
  }

  function cutout(ctx, url, center, bottom, width, scale, horizon) {
    const item = resource(url);
    const [sw, sh] = natural(item);
    if (!sw || !sh) return;
    const x = W / 2 + (center - W / 2) * scale;
    const y = horizon + (bottom - horizon) * scale;
    const w = width * scale;
    const h = w * sh / sw;
    ctx.drawImage(item, x - w / 2, y - h, w, h);
  }

  function footballConfig(data, scene, key) {
    const defaults = footballScenes[scene].layers[key];
    const custom = data.footballLayers?.[scene]?.[key] || {};
    return { ...defaults, ...custom };
  }

  function football(ctx, data, time, duration) {
    const scene = data.screenPreset;
    const actionEnd = Math.max(.1, Math.min(.9, Number(data.footballActionEnd ?? 58) / 100));
    const t = ease(Math.max(0, time) / (Math.max(.1, duration) * actionEnd));
    for (const key of footballKeys) {
      const l = footballConfig(data, scene, key);
      if (l.hidden) continue;
      const item = resource(l.url || footballBase + l.file);
      const [sw, sh] = natural(item);
      if (!sw || !sh) continue;
      const movement = l.trajectory === 'still' ? 0 : t * Number(l.motion ?? 100) / 100;
      const growth = 1 + (Number(l.growth || 0) * movement);
      const arc = (l.trajectory === 'arc' || l.trajectory === 'toward') ? -Math.sin(Math.PI * Math.min(1, movement)) * Number(l.arcHeight ?? 45) : l.trajectory === 'bounce' ? -Math.abs(Math.sin(Math.PI * Math.min(1, movement) * 2)) * Number(l.arcHeight ?? 45) * (1 - Math.min(1, movement)) : 0;
      const scale = Number(l.scale ?? 100) / 100 * growth;
      const x = Number(l.x) + Number(l.dx || 0) * movement;
      const y = Number(l.y) + Number(l.dy || 0) * movement + arc;
      ctx.save();
      ctx.globalAlpha *= Number(l.opacity ?? 1);
      if (Number(l.blur || 0) > 0) ctx.filter = `blur(${Number(l.blur)}px)`;
      ctx.translate(x, y);
      const spin = l.trajectory === 'roll' ? movement * 360 : 0;
      ctx.rotate((Number(l.rotation || 0) + Number(l.rotationMotion || 0) * movement + spin) * Math.PI / 180);
      if (key === 'background' || key === 'net') cover(ctx, item, -l.w * scale / 2, -l.h * scale / 2, l.w * scale, l.h * scale);
      else {
        // Preserve the cutout aspect ratio and contain it in its editable box.
        const fit = Math.min(l.w / sw, l.h / sh) * scale;
        ctx.drawImage(item, -sw * fit / 2, -sh * fit / 2, sw * fit, sh * fit);
      }
      ctx.restore();
    }
  }

  function city(ctx, data, progress, time, duration = 6) {
    if (footballScenes[data.screenPreset]) { football(ctx, data, time, duration); return; }
    const depth = data.depth / 100;
    const push = 1 + progress * .14;
    if (visible(data, 'cityUrl') && data.cityUrl) {
      cover(ctx, resource(data.cityUrl), (W - W * push) / 2, (H - H * push) / 2, W * push, H * push);
    }
    const planes = [
      ['buildingsLeft', 84, 466, 315, .66],
      ['buildingsRight', 876, 465, 321, .62],
      ['pedestrian', 267, 497, 73, 1.04],
      ['taxi', 711, 516, 214, 1.13]
    ];
    for (const [key, center, bottom, size, weight] of planes) {
      if (visible(data, key) && data[key]) {
        if (data.cityUrl === defaults.cityUrl && (key === 'buildingsLeft' || key === 'buildingsRight')
          && data[key] === defaults[key]) {
          const side = key === 'buildingsLeft' ? 'left' : 'right';
          const facade = resource(base + 'facade-' + side + '.webp');
          const scale = push + progress * weight * depth * .08;
          if (facade.naturalWidth) ctx.drawImage(facade, (W - W * scale) / 2, (H - H * scale) / 2, W * scale, H * scale);
          continue;
        }
        const walk = key === 'pedestrian' ? Math.min(time, 12) * 6 : 0;
        const drive = key === 'taxi' ? 1 - Math.min(time, 12) * .022 : 1;
        cutout(ctx, data[key], center + walk, bottom, size,
          (1 + progress * weight * depth * 2.4) * drive, 281);
      }
    }
  }

  function mountedDevice(data) {
    if (data.roomPreset === 'reference') return {x:216,y:9,w:669,h:392,sx:216,sy:9,sw:669,sh:392};
    if (data.roomPreset === 'couple') return {x:244,y:60,w:473,h:267,sx:244,sy:60,sw:473,sh:267};
    if (data.roomPreset === 'popcorn') return {x:326,y:32,w:469,h:249,sx:326,sy:32,sw:469,sh:249};
    const device = devices[data.device];
    const w = data.device === 'laptop' ? 258 : 304;
    const h = device.height * w;
    const x = 486 - w / 2;
    const y = 290 - h;
    return { x, y, w, h, sx: x + device.screen[0] * w, sy: y + device.screen[1] * h,
      sw: device.screen[2] * w, sh: device.screen[3] * h };
  }

  function screenFillZoom(mount) {
    return 1.08 * Math.max(W / mount.sw, H / mount.sh);
  }

  function roomCamera(mount, zoom) {
    const aim = ease((zoom - 1) / (screenFillZoom(mount) - 1));
    const focusX = mix(W / 2, mount.sx + mount.sw / 2, aim);
    const focusY = mix(H / 2, mount.sy + mount.sh / 2, aim);
    return { zoom, x: W / 2 - focusX * zoom, y: H / 2 - focusY * zoom };
  }

  function projectedScreen(mount, camera) {
    return {
      sx: camera.x + mount.sx * camera.zoom, sy: camera.y + mount.sy * camera.zoom,
      sw: mount.sw * camera.zoom, sh: mount.sh * camera.zoom
    };
  }

  function screenMedia(ctx, data, time, x, y, w, h) {
    if (!data.screenUrl || !visible(data, 'screenUrl')) return;
    const item = resource(data.screenUrl, data.screenType, ctx.canvas);
    if (data.screenType !== 'video') {
      cover(ctx, item, x, y, w, h);
      return;
    }
    let frame = videoFrames.get(item);
    if (item.readyState >= 2 && !item.seeking && item.videoWidth) {
      if (!frame) {
        frame = document.createElement('canvas');
        const scale = Math.min(1, 1280 / item.videoWidth);
        frame.width = Math.round(item.videoWidth * scale);
        frame.height = Math.round(item.videoHeight * scale);
        videoFrames.set(item, frame);
      }
      frame.getContext('2d').drawImage(item, 0, 0, frame.width, frame.height);
    }
    if (frame) cover(ctx, frame, x, y, w, h);
    if (item.readyState >= 1 && Number.isFinite(item.duration) && item.duration > 0) {
      const desired = Math.max(0, time) % item.duration;
      if (Math.abs(item.currentTime - desired) > .085 && !item.seeking) item.currentTime = desired;
    }
  }

  function placeCity(ctx, data, projection, time, travel, mediaAlpha = 1, duration = 6) {
    const { sx, sy, sw, sh } = projection;
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx, sy, sw, sh);
    ctx.clip();
    if (data.screenUrl === defaults.screenUrl && data.screenType !== 'video') {
      const motion = Number(data.screenMotion ?? 20) / 100;
      ctx.save();
      ctx.translate(sx + sw / 2, sy + sh / 2);
      ctx.rotate(Math.sin(time * 0.7) * motion * 0.012);
      const zoom = 1 + motion * 0.016;
      ctx.scale(zoom, zoom);
      if (data.santaMode === 'depth') {
        if (visible(data,'santaDepthRoom')) cover(ctx, resource(data.santaDepthRoom), -sw/2, -sh/2, sw, sh);
        const depth = Math.max(0, Number(data.santaDepth ?? 45))/100;
        const shift = Math.sin(time*.65) * sw*.025*depth;
        const size = 1 + depth*.05;
        const alternate=resource(data.santaPoseAlt);
        const poseMotion=Math.max(0,Math.min(100,Number(data.santaPoseMotion ?? 35)))/100;
        const useAlternate=visible(data,'santaPoseAlt') && alternate.naturalWidth && poseMotion>0 && Math.sin(time*(.45+poseMotion*.45)) > .72;
        if (visible(data,'santaDepthCutout')) cover(ctx, useAlternate ? alternate : resource(data.santaDepthCutout), -sw/2 + sw*.045 + shift, -sh/2 - sh*(size-1), sw*size, sh*size);
      } else screenMedia(ctx, data, time, -sw / 2, -sh / 2, sw, sh);
      ctx.restore();
      const coffee = Math.max(0,Number(data.coffeeMotion ?? 35))/100;
      if (coffee) { const x=sx+sw*.17, y=sy+sh*.70;ctx.save();ctx.fillStyle=`rgba(57,26,11,${coffee*.25})`;ctx.beginPath();ctx.ellipse(x,y,sw*.035,Math.max(.5,sh*.006),0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=`rgba(246,205,155,${coffee*.35})`;ctx.lineWidth=Math.max(.3,sw*.001);ctx.beginPath();ctx.moveTo(x-sw*.02,y+Math.sin(time*1.4)*sh*.001);ctx.lineTo(x+sw*.015,y);ctx.stroke();ctx.restore();}
      const steam = Math.max(0, Number(data.coffeeSteam ?? 35))/100;
      if (steam) {
        ctx.save(); ctx.strokeStyle = `rgba(245,235,223,${steam*.24})`; ctx.lineWidth = Math.max(.4,sw*.0025);
        for (let j=0;j<3;j++) { const x=sx+sw*(.17+j*.009); const y=sy+sh*.70; const drift=Math.sin(time*.9+j)*sw*.008; ctx.beginPath(); ctx.moveTo(x,y); ctx.bezierCurveTo(x+drift,y-sh*.05,x-drift,y-sh*.10,x+drift,y-sh*.16); ctx.stroke(); }
        ctx.restore();
      }
      const snow = Math.max(0, Math.min(100, Number(data.snowAmount ?? 35)));
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let i=0; i<Math.round(snow*.36); i++) {
        const px = sx + sw * ((i * .6180339887 + Math.sin(time*.2+i)*.01) % 1);
        const py = sy + sh * ((i * .381966 + time*(.025+(i%4)*.006)) % 1);
        ctx.beginPath(); ctx.arc(px, py, Math.max(.35, sw*.002*(1+i%3)), 0, Math.PI*2); ctx.fill();
      }
      ctx.restore(); return;
    }
    // A 16:9 football shot must stay intact within the squarer CRT screen.
    // Fill the screen first, then letterbox the footage rather than cropping its subjects.
    ctx.fillStyle = '#111724';
    ctx.fillRect(sx, sy, sw, sh);
    const scale = (footballScenes[data.screenPreset] || data.screenUrl === defaults.screenUrl) ? Math.min(sw / W, sh / H) : Math.max(sw / W, sh / H);
    ctx.translate(sx + (sw - W * scale) / 2, sy + (sh - H * scale) / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#111724';
    ctx.fillRect(0, 0, W, H);
    city(ctx, data, travel, time, duration);
    ctx.globalAlpha *= mediaAlpha;
    screenMedia(ctx, data, time, 0, 0, W, H);
    ctx.restore();
  }

  function room(ctx, data, time, zoom, duration = 6) {
    const mount = mountedDevice(data);
    const camera = roomCamera(mount, zoom);
    ctx.save();
    ctx.translate(camera.x, camera.y);
    ctx.scale(zoom, zoom);
    if (data.roomPreset === 'couple' || data.roomPreset === 'popcorn' || data.roomPreset === 'reference') {
      const plate = resource(data.roomPreset === 'couple' ? base+'viewing-couple.webp' : data.roomPreset === 'reference' ? data.referenceRoom : data.popcornRoom);
      ctx.save();
      ctx.filter = `blur(${Math.max(0,Number(data.roomBlur)||0)}px) brightness(${Math.max(0,Number(data.roomLight ?? 100))}%)`;
      if (visible(data,data.roomPreset === 'reference' ? 'referenceRoom' : data.roomPreset === 'popcorn' ? 'popcornRoom' : 'roomUrl')) cover(ctx, plate, 0, 0, W, H);
      ctx.restore();
      placeCity(ctx, data, mount, time, 0, 1, duration);
      if (data.shutdownStandalone) {
        const start = Math.max(.1, Math.min(.85, Number(data.shutdownAt ?? 48)/100));
        const speed = Math.max(.04, Number(data.flashDuration ?? 18)/100);
        const phase = clamp((time / Math.max(.1,duration) - start) / speed);
        if (phase > 0) {
          ctx.save(); ctx.beginPath(); ctx.rect(mount.sx,mount.sy,mount.sw,mount.sh); ctx.clip();
          ctx.fillStyle = `rgba(0,0,0,${Math.min(1,phase*5)})`; ctx.fillRect(mount.sx,mount.sy,mount.sw,mount.sh);
          if (phase < .82) { const power = Math.sin(Math.PI*Math.min(1,phase/.82)); const cy=mount.sy+mount.sh*.5;
            const glow=ctx.createLinearGradient(0,cy-9,0,cy+9); glow.addColorStop(0,'rgba(255,255,255,0)'); glow.addColorStop(.5,`rgba(255,255,255,${power})`); glow.addColorStop(1,'rgba(255,255,255,0)');
            ctx.fillStyle=glow;ctx.fillRect(mount.sx,cy-9,mount.sw,18);ctx.fillStyle=`rgba(255,255,255,${power})`;ctx.fillRect(mount.sx,cy-1,mount.sw,2);
          } ctx.restore();
        }
      }
      if (data.roomPreset === 'popcorn') {
        const viewer=resource(data.popcornViewer);
        if (viewer.naturalWidth && visible(data,'popcornViewer')) {
          const m=Math.max(0,Number(data.viewerMotion ?? 30))/100;
          ctx.save();ctx.filter=`blur(${Math.max(0,Number(data.roomBlur)||0)}px) brightness(${Math.max(0,Number(data.roomLight ?? 100))}%)`;
          ctx.translate(W*.5,H);ctx.rotate(Math.sin(time*1.0)*.008*m);ctx.translate(-W*.5,-H);
          cover(ctx,viewer,0,0,W,H);
          const second=resource(base+'popcorn-pose-2.webp');
          if (second.naturalWidth) { ctx.save();ctx.globalAlpha=Math.min(.8,m)*(.5+.5*Math.sin(time*.9));cover(ctx,second,0,0,W,H);ctx.restore(); }
          ctx.restore();
        }
      }
      if (data.roomPreset === 'reference') {
        ctx.save(); ctx.filter = `blur(${Math.max(0,Number(data.roomBlur)||0)}px) brightness(${Math.max(0,Number(data.roomLight ?? 100))}%)`;
        const viewer=resource(data.referenceViewer); const hand=resource(data.referenceHand);
        if (viewer.naturalWidth && visible(data,'referenceViewer')) ctx.drawImage(viewer,0,0,W,H);
        if (hand.naturalWidth && visible(data,'referenceHand')) { const motion=Number(data.viewerMotion ?? 30)/100; const press=data.shutdownStandalone ? Math.sin(Math.PI*clamp((time/Math.max(.1,duration)-(Number(data.shutdownAt??48)/100-.08))/.16)) : Math.sin(time*1.5)*.25;
          ctx.save();ctx.translate(380,510);ctx.rotate(-press*motion*.045);ctx.translate(-380,-510);ctx.drawImage(hand,0,0,W,H);ctx.restore(); }
        ctx.restore();
      }
      ctx.restore(); return;
    }
    ctx.save();
    ctx.filter = `brightness(${Math.max(0,Number(data.roomLight ?? 100))}%)`;
    if (data.roomUrl && visible(data, 'roomUrl')) {
      cover(ctx, resource(data.roomUrl), 0, 0, W, H);
    }
    ctx.restore();
    const box = mount;
    ctx.save();
    ctx.translate(box.x + box.w / 2, box.y + box.h);
    ctx.scale(box.w * .4, 4);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, 'rgba(12,6,3,.68)');
    shadow.addColorStop(1, 'transparent');
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
    placeCity(ctx, data, box, time, 0, 1, duration);
    const screenReveal = 1 - ease((zoom - 1.3) / (screenFillZoom(mount) - 1.3));
    if (data.screenGlare && screenReveal > 0) {
      const shine = ctx.createLinearGradient(box.sx, box.sy, box.sx + box.sw, box.sy + box.sh);
      shine.addColorStop(0, `rgba(191,216,240,${data.screenGlare * screenReveal / 550})`);
      shine.addColorStop(.45, 'transparent');
      ctx.fillStyle = shine;
      ctx.fillRect(box.sx, box.sy, box.sw, box.sh);
    }
    if (data.scanlines && data.device === 'tv' && screenReveal > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.sx, box.sy, box.sw, box.sh);
      ctx.clip();
      ctx.fillStyle = `rgba(6,10,17,${data.scanlines * screenReveal / 400})`;
      for (let line = 0; line < box.sh; line += 1.65) {
        ctx.fillRect(box.sx, box.sy + line, box.sw, .65);
      }
      const rollY = box.sy + (time * .12 % 1) * box.sh;
      const roll = ctx.createLinearGradient(0, rollY - 9, 0, rollY + 9);
      roll.addColorStop(0, 'transparent');
      roll.addColorStop(.55, `rgba(153,195,218,${data.scanlines * screenReveal / 900})`);
      roll.addColorStop(1, 'transparent');
      ctx.fillStyle = roll;
      ctx.fillRect(box.sx, rollY - 9, box.sw, 18);
      ctx.restore();
    }
    const device = resource(base + data.device + '.webp');
    if (device.naturalWidth) ctx.drawImage(device, box.x, box.y, box.w, box.h);
    ctx.restore();
    const people = [
      ['audienceLeft', 148, 590, 285, 1.22],
      ['audienceRight', 824, 598, 279, 1.35],
      ['audienceCenter', 482, 639, 227, 1.75]
    ];
    for (const [key, center, bottom, size, weight] of people) {
      if (!data[key] || !visible(data, key)) continue;
      ctx.save(); ctx.filter = `blur(${Math.max(0,Number(data.roomBlur)||0)}px) brightness(${Math.max(0,Number(data.roomLight ?? 100))}%)`;
      cutout(ctx, data[key], center, bottom, size, 1 + (zoom - 1) * weight * data.depth / 100, 273); ctx.restore();
    }
  }

  // Retimes procedural motion deterministically. The clip stays the same length;
  // reducing speed may leave the action unfinished unless its duration is adjusted.
  function motionTime(data, time, duration, target) {
    const t=Math.max(0,Number(time)||0);
    const subjectPart=data.effectTarget==='subject' && ['arms','legs','pusher'].includes(target);
    if(data.livingEffect!=='slow' || (data.effectTarget!=='all' && data.effectTarget!==target && !subjectPart)) return t;
    const speed=Math.max(.1,Math.min(2,Number(data.effectSpeed ?? 50)/100));
    const start=Math.max(0,Math.min(1,Number(data.effectStart ?? 0)/100))*duration;
    if(t<=start)return t;
    const elapsed=t-start, ramp=Math.max(0,Number(data.effectRamp ?? 0)/100)*Math.min(2,duration*.2);
    if(!ramp)return start+elapsed*speed;
    if(elapsed<ramp)return start+elapsed+(speed-1)*elapsed*elapsed/(2*ramp);
    return start+ramp*(1+speed)/2+(elapsed-ramp)*speed;
  }

  // The built-in figures are partitioned into overlapping 2D puppet regions.
  // Pivots are normalized to the cutout; uploaded images keep rigid motion.
  const actionRigs = {
    gunSubject: [
      { part:'arms', pivot:[.34,.19], points:[[.31,.16],[.48,.15],[.65,.14],[.88,.10],[.91,.16],[.80,.22],[.61,.26],[.39,.29]] },
      { part:'legs', pivot:[.47,.69], points:[[.25,.68],[.66,.68],[.82,.98],[.56,1],[.43,.88],[.24,1],[.02,.98]] }
    ],
    fallSubject: [
      { part:'arms', pivot:[.38,.22], points:[[.33,.18],[.47,.18],[.57,.24],[.64,.21],[.70,.12],[.74,.12],[.73,.22],[.62,.30],[.52,.33],[.42,.28]] },
      { part:'arms', pivot:[.24,.30], points:[[.18,.24],[.29,.24],[.30,.36],[.23,.46],[.16,.54],[.14,.64],[.01,.66],[0,.57],[.07,.50],[.12,.40]] },
      { part:'legs', pivot:[.70,.47], points:[[.63,.42],[.82,.42],[.88,.49],[.91,.66],[1,.68],[1,.80],[.85,.81],[.79,.67],[.66,.57]] },
      { part:'legs', pivot:[.65,.66], points:[[.57,.62],[.73,.62],[.71,.78],[.66,.89],[.69,.96],[.66,1],[.45,1],[.45,.91],[.51,.80]] }
    ],
    pushSubject: [
      { part:'arms', pivot:[.43,.25], points:[[.40,.19],[.54,.18],[.70,.22],[.98,.07],[1,.30],[.80,.35],[.60,.36],[.40,.31]] },
      { part:'legs', pivot:[.42,.69], points:[[.22,.67],[.65,.66],[.73,.99],[.52,1],[.40,.87],[.22,1],[0,.99]] }
    ]
  };

  function drawActionPuppet(ctx,img,key,width,height,data,time,duration,begin) {
    const defaultsForRig={gunSubject:'/assets/living-photo/action-detective.webp',fallSubject:'/assets/living-photo/action-hoodie.webp',pushSubject:'/assets/living-photo/action-pusher.webp'};
    const regions=actionRigs[key];
    if(key==='gunSubject') {ctx.drawImage(img,-width*.5,-height,width,height);return;}
    if(data.actionRig==='poses' && key==='fallSubject' && data.fallSubject===defaultsForRig.fallSubject) {
      const phase=clamp((motionTime(data,time,duration,'subject')-motionTime(data,begin,duration,'subject'))/Math.max(.5,Number(data.actionDuration ?? 4)));
      const alternate=resource('/assets/living-photo/action-hoodie-pose2.webp');
      ctx.drawImage(phase>=.55 && alternate.naturalWidth ? alternate : img,-width*.5,-height,width,height);return;
    }
    if(data.actionRig==='rigid' || !regions || data[key]!==defaultsForRig[key]) {ctx.drawImage(img,-width*.5,-height,width,height);return;}
    const trace=region=>{region.points.forEach(([x,y],i)=>{const px=(x-.5)*width,py=(y-1)*height;if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);});ctx.closePath();};
    ctx.save();ctx.beginPath();ctx.rect(-width*.5,-height,width,height);for(const region of regions)trace(region);ctx.clip('evenodd');ctx.drawImage(img,-width*.5,-height,width,height);ctx.restore();
    // Keep a small stationary patch under each joint to cover exposed seams.
    for(const region of regions) {
      const x=(region.pivot[0]-.5)*width,y=(region.pivot[1]-1)*height;
      ctx.save();ctx.beginPath();ctx.arc(x,y,Math.min(width,height)*.075,0,Math.PI*2);ctx.clip();ctx.drawImage(img,-width*.5,-height,width,height);ctx.restore();
    }
    for(const region of regions) {
      const localTime=motionTime(data,time,duration,region.part);
      const localBegin=motionTime(data,begin,duration,region.part);
      const phase=clamp((localTime-localBegin)/Math.max(.5,Number(data.actionDuration ?? 4)));
      const intensity=Math.max(0,Math.min(100,Number(region.part==='arms' ? data.armSwing ?? 35 : data.legSwing ?? 30)))/100;
      const motion=Math.sin(phase*Math.PI)*(region.part==='arms'?.14:-.11)*intensity;
      const px=(region.pivot[0]-.5)*width,py=(region.pivot[1]-1)*height;
      ctx.save();ctx.translate(px,py);ctx.rotate(motion);ctx.translate(-px,-py);ctx.beginPath();trace(region);ctx.clip();ctx.drawImage(img,-width*.5,-height,width,height);ctx.restore();
    }
  }

  function actionScene(ctx, data, time, duration) {
    const shot=data.livingScene==='gunshot', pushed=data.livingScene==='pushed';
    const cameraTime=motionTime(data,time,duration,'camera');
    const subjectTime=motionTime(data,time,duration,'subject');
    const atmosphereTime=motionTime(data,time,duration,'atmosphere');
    const durationSec=Math.max(.5,Number(data.actionDuration ?? 4));
    const begin=motionTime(data,duration*Math.max(0,Math.min(.7,Number(data.actionStart ?? 8)/100)),duration,'subject');
    const p=ease((subjectTime-begin)/durationSec);
    const startScene=duration*Math.max(0,Math.min(.7,Number(data.actionStart ?? 8)/100));
    const pushTime=motionTime(data,time,duration,'pusher'),pushBegin=motionTime(data,startScene,duration,'pusher');
    const pushProgress=ease((pushTime-pushBegin)/durationSec);
    const dist=Math.max(0,Number(data.actionDistance ?? 160));
    const angle=Math.max(0,Number(data.actionTilt ?? 55));
    const direction=data.actionDirection==='left'?-1:1;
    const offsetX=Number(data.actionOffsetX||0),offsetY=Number(data.actionOffsetY||0);
    const camera=Math.max(0,Number(data.livingMotion ?? 35))/100;
    const zoom=1+camera*.04;
    const bgKey=shot?'gunBackground':'fallBackground', subjectKey=shot?'gunSubject':'fallSubject';
    ctx.fillStyle='#101014';ctx.fillRect(0,0,W,H);
    if(visible(data,bgKey))cover(ctx,resource(data[bgKey]),(W-W*zoom)/2+Math.sin(cameraTime*.3)*camera*8,(H-H*zoom)/2,W*zoom,H*zoom);
    function person(key,cx,feet,maxWidth,maxHeight,rotation=0,flip=false) {
      if(!visible(data,key))return; const img=resource(data[key]),[iw,ih]=natural(img);if(!iw||!ih)return;
      const factor=Math.max(.2,Number(data.actionScale ?? 100)/100);
      const fit=Math.min(maxWidth/iw,maxHeight/ih)*factor;
      const width=iw*fit,height=ih*fit;
      const low=Math.max(-width*.5*Math.sin(rotation),width*.5*Math.sin(rotation),-width*.5*Math.sin(rotation)-height*Math.cos(rotation),width*.5*Math.sin(rotation)-height*Math.cos(rotation));
      const px=key==='pushSubject'?Number(data.pushOffsetX||0):offsetX;
      const py=key==='pushSubject'?Number(data.pushOffsetY||0):offsetY;
      const safeFeet=Math.min(feet+py,H-8-low);
      ctx.save();ctx.translate(cx+px,safeFeet);ctx.rotate(rotation);if(flip)ctx.scale(-1,1);
      drawActionPuppet(ctx,img,key,width,height,data,time,duration,startScene);ctx.restore();
    }
    if(pushed)person('pushSubject',315+direction*pushProgress*dist*.22,500,235,285,-direction*pushProgress*.05,direction<0);
    if(shot){
      const recoil=p>.55?Math.sin(Math.min(1,(p-.55)/.25)*Math.PI)*14:0;
      person(subjectKey,355-direction*recoil,510,390,470,-direction*recoil*.002,direction<0);
      const flashProgress=(subjectTime-begin)/durationSec;
      if(visible(data,subjectKey)&&data.actionFlash>0 && flashProgress>.56 && flashProgress<.64){
        const alpha=Math.sin(Math.PI*(flashProgress-.56)/.08)*Math.min(1,Number(data.actionFlash)/100);
        ctx.save();ctx.globalAlpha=alpha;const fx=(direction>0 ? Number(data.actionFlashX ?? 456) : 710-Number(data.actionFlashX ?? 456))+offsetX-direction*recoil,fy=Number(data.actionFlashY ?? 100)+offsetY;ctx.translate(fx,fy);ctx.scale(direction,1);
        const glow=ctx.createRadialGradient(0,0,0,0,0,23);glow.addColorStop(0,'rgba(255,239,190,.75)');glow.addColorStop(1,'rgba(255,156,60,0)');ctx.fillStyle=glow;ctx.fillRect(-23,-23,46,46);
        ctx.fillStyle='#fff1c6';ctx.beginPath();ctx.moveTo(-3,-2);ctx.lineTo(19,-8);ctx.lineTo(12,-2);ctx.lineTo(27,0);ctx.lineTo(11,3);ctx.lineTo(17,9);ctx.lineTo(-3,3);ctx.closePath();ctx.fill();ctx.restore();
      }
    } else {
      const rot=-direction*p*angle*Math.PI/180;
      person(subjectKey,525+direction*p*dist,470+p*10,340,430,rot,direction<0);
    }
    const atmospheric=Math.max(0,Math.min(100,Number(data.livingAtmosphere ?? 35)))/100;
    if(atmospheric){ctx.save();ctx.fillStyle=`rgba(230,235,242,${atmospheric*.25})`;
      for(let i=0;i<18;i++){const x=((i*.618+atmosphereTime*.008)%1)*W,y=((i*.383+atmosphereTime*.025)%1)*H;ctx.beginPath();ctx.arc(x,y,1+i%2,0,Math.PI*2);ctx.fill();}ctx.restore();}
  }

  function draw(ctx, w, h, value, time, duration = 6) {
    const data = config(value);
    if (data.imageSequenceStandalone) {
      const scale=Math.max(w/W,h/H);ctx.save();ctx.translate((w-W*scale)/2,(h-H*scale)/2);ctx.scale(scale,scale);
      ctx.fillStyle='#101014';ctx.fillRect(0,0,W,H);
      if(data.sequenceBackground)cover(ctx,resource(data.sequenceBackground),0,0,W,H);
      if(data.sequencePreset==='punch' && data.sequenceTargetVisible!==false){const target=resource(data.sequenceTarget||'/assets/living-photo/boxing-bag.webp');const [tw,th]=natural(target);if(tw&&th){const height=390*Math.max(.2,Number(data.sequenceTargetScale??100)/100),width=height*tw/th;const sway=Math.sin(Math.max(0,time)*Math.max(.1,Number(data.sequenceFps)||2)*Math.abs(Number(data.sequenceSpeed??1))*Math.PI)*Math.max(0,Number(data.sequenceTargetMotion??8));ctx.drawImage(target,Number(data.sequenceTargetX??590)+sway,Number(data.sequenceTargetY??65),width,height);}}
      const frames=Array.isArray(data.sequenceFrames)?data.sequenceFrames:[];
      if(frames.length){const fps=Math.max(.1,Math.min(30,Number(data.sequenceFps)||2));const speed=Math.max(-4,Math.min(4,Number(data.sequenceSpeed??1)));const raw=Math.floor(Math.max(0,time)*fps*Math.abs(speed));const offset=data.sequenceLoop?raw%frames.length:Math.min(frames.length-1,raw);const index=speed<0?frames.length-1-offset:offset;const img=resource(frames[index]);const [iw,ih]=natural(img);if(iw&&ih){if(data.sequenceFit==='cover')cover(ctx,img,0,0,W,H);else{const k=Math.min(W/iw,H/ih)*.8;ctx.drawImage(img,(W-iw*k)/2,(H-ih*k)/2,iw*k,ih*k);}}}
      ctx.restore();return;
    }
    if (data.livingPhotoStandalone) {
      const scale=Math.max(w/W,h/H);ctx.save();ctx.translate((w-W*scale)/2,(h-H*scale)/2);ctx.scale(scale,scale);
      if (!['gunshot','fall','pushed'].includes(data.livingScene) && !visible(data,'screenUrl')) {ctx.restore();return;}
      if (['gunshot','fall','pushed'].includes(data.livingScene)) actionScene(ctx,data,time,duration);
      else if (data.livingScene === 'santa') placeCity(ctx,data,{sx:0,sy:0,sw:W,sh:H},motionTime(data,time,duration,'subject'),0,1,duration);
      else {
        const sources={cafe:'/assets/living-photo/cafe.webp',train:'/assets/living-photo/train.webp',workshop:'/assets/living-photo/workshop.webp'};
        const url=data.livingScene === 'custom' ? (data.screenUrl || sources.cafe) : sources[data.livingScene] || sources.cafe;
        const motion=Math.max(0,Number(data.livingMotion ?? 35))/100;
        const cameraTime=motionTime(data,time,duration,'camera'), atmosphereTime=motionTime(data,time,duration,'atmosphere');
        const z=1+motion*.045; const dx=Math.sin(cameraTime*.4)*W*.012*motion;
        cover(ctx,resource(url), (W-W*z)/2+dx,(H-H*z)/2,W*z,H*z);
        const atmosphere=Math.max(0,Math.min(100,Number(data.livingAtmosphere ?? 35)))/100;
        if (data.livingScene === 'cafe' && atmosphere) {
          ctx.save();ctx.strokeStyle=`rgba(223,232,241,${atmosphere*.32})`;ctx.lineWidth=1;
          for(let i=0;i<26;i++){const x=W*(.64+((i*.618)% .35)),y=H*((i*.381+atmosphereTime*.10)%1);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-1,y+5+i%5);ctx.stroke();}
          ctx.restore();
        }
        if (data.livingScene === 'workshop' && atmosphere) {
          ctx.save();ctx.globalAlpha=atmosphere*(.025+.01*Math.sin(atmosphereTime*1.3));ctx.fillStyle='#ffd9a3';ctx.fillRect(0,0,W,H);ctx.restore();
        }

      }
      ctx.restore();return;
    }
    if (data.shutdownStandalone) { const scale=Math.max(w/W,h/H); ctx.save();ctx.translate((w-W*scale)/2,(h-H*scale)/2);ctx.scale(scale,scale);room(ctx,{...data,roomPreset:'reference'},time,1,duration);ctx.restore();return; }
    if (data.footballStandalone && footballScenes[data.screenPreset]) {
      const scale = Math.max(w / W, h / H);
      ctx.save();
      ctx.translate((w - W * scale) / 2, (h - H * scale) / 2);
      ctx.scale(scale, scale);
      football(ctx, data, time, duration);
      ctx.restore();
      return;
    }
    const t = clamp(time / Math.max(.1, duration));
    const motionEnd = mix(.95, .40, clamp((data.cameraSpeed - 45) / 175));
    const progress = ease(t / motionEnd);
    const mount = mountedDevice(data);
    const fillZoom = screenFillZoom(mount);
    const scale = Math.max(w / W, h / H);
    ctx.save();
    ctx.translate((w - W * scale) / 2, (h - H * scale) / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#100d12';
    ctx.fillRect(0, 0, W, H);
    if (data.move === 'through') {
      const crossing = Math.max(.25, Math.min(.85, (Number(data.screenCrossing) || 64) / 100));
      const crossingZoom = fillZoom;
      const crossingBox = projectedScreen(mount, roomCamera(mount, crossingZoom));
      if (progress < crossing) {
        const approach = progress / crossing;
        room(ctx, data, time, 1 + (crossingZoom - 1) * Math.pow(approach, 2.4), duration);
      } else {
        const travel = (progress - crossing) / (1 - crossing);
        const settle = ease(travel / Math.max(.15, Math.min(.85, (Number(data.destinationSettle) || 38) / 100)));
        const box = {
          sx: mix(crossingBox.sx, 0, settle), sy: mix(crossingBox.sy, 0, settle),
          sw: mix(crossingBox.sw, W, settle), sh: mix(crossingBox.sh, H, settle)
        };
        placeCity(ctx, data, box, time, travel, 1 - ease(travel / .4), duration);
      }
    } else {
      const actionEnd = Math.max(.1, Math.min(.9, Number(data.footballActionEnd ?? 58) / 100));
      const pullStart = Math.min(.96, actionEnd + Math.max(0, Number(data.footballPullDelay ?? 5)) / 100);
      const amount = data.move === 'push' ? progress : footballScenes[data.screenPreset] ? 1 - ease((t - pullStart) / Math.max(.04, 1 - pullStart)) : data.screenUrl === defaults.screenUrl ? 1 - ease((t - Number(data.advertHold ?? 55)/100) / Math.max(.04, 1-Number(data.advertHold ?? 55)/100)) : 1 - ease((t - .10) / motionEnd);
      room(ctx, data, time, Math.pow(fillZoom, amount), duration);
    }
    ctx.restore();
  }

  function step(host, time, value, duration = 6) {
    const state = stages.get(host);
    if (!state) return;
    const data = config(value);
    Object.assign(state, { time, data, duration });
    if (data.shutdownStandalone && (data.tvRenderMode === '3d-pro' || data.tvRenderMode === 'full-3d') && window.TVPowerOff3D) {
      state.canvas.style.display = 'none';
      window.TVPowerOff3D.renderToHost(host, data, time, duration);
      return;
    }
    state.canvas.style.display = '';
    window.TVPowerOff3D?.hideHost?.(host);
    const w = host.clientWidth || W;
    const h = host.clientHeight || H;
    if (state.canvas.width !== w) state.canvas.width = w;
    if (state.canvas.height !== h) state.canvas.height = h;
    const resources = Object.keys(layerNames).map(key =>
      data[key] ? resource(data[key], key === 'screenUrl' ? data.screenType : 'image', state.canvas) : null);
    if(data.imageSequenceStandalone){if(data.sequencePreset==='punch')resources.push(resource(data.sequenceTarget||'/assets/living-photo/boxing-bag.webp'));if(data.sequenceBackground)resources.push(resource(data.sequenceBackground));for(const url of data.sequenceFrames||[])resources.push(resource(url));}
    if (footballScenes[data.screenPreset]) for (const key of footballKeys) {
      const layer = footballConfig(data, data.screenPreset, key);
      resources.push(resource(layer.url || footballBase + layer.file));
    }
    resources.push(resource('/assets/living-photo/cafe.webp'),resource('/assets/living-photo/train.webp'),resource('/assets/living-photo/workshop.webp'));
    resources.push(resource(base+'santa-depth-room.webp'),resource(base+'santa-depth-cutout.webp'),resource(base+'santa-pose-2.webp'),resource(base+'popcorn-room-plate.webp'),resource(base+'popcorn-viewer.webp'),resource(base+'popcorn-pose-2.webp'));
    resources.push(resource(base + 'viewer-reference-room.webp'),resource(base + 'viewer-reference-cutout.webp'),resource(base + 'viewer-reference-hand.webp'));
    resources.push(resource('/assets/regaarder-ribbon.svg'), resource(base + 'viewing-couple.webp'), resource(base + 'viewing-popcorn.webp'));
    resources.push(resource(base + data.device + '.webp'), resource(base + 'facade-left.webp'), resource(base + 'facade-right.webp'));
    for (const item of resources.filter(Boolean)) {
      if (state.bound.has(item)) continue;
      state.bound.add(item);
      const redraw = () => {
        if (state.canvas.isConnected) step(host, state.time, state.data, state.duration);
      };
      const signal = state.events.signal;
      item.addEventListener('load', redraw, { once: true, signal });
      item.addEventListener('loadeddata', redraw, { once: true, signal });
      item.addEventListener('seeked', redraw, { signal });
    }
    draw(state.canvas.getContext('2d'), w, h, data, time, duration);
  }

  function mount(host, value, duration = 6) {
    if (!host) return;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'TV and Laptop Video Frame preview');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    stages.get(host)?.events.abort();
    host.replaceChildren(canvas);
    stages.set(host, { canvas, bound: new WeakSet(), events: new AbortController() });
    step(host, 0, value, duration);
  }

  function refresh(host, data) {
    const state = stages.get(host);
    if (state) step(host, state.time, data, state.duration);
  }

  function inspector(container, value, panes) {
    const data = config(value);
    const activeId = data.slowMotionStandalone ? 'slow-motion-action' : data.livingPhotoStandalone ? 'living-photograph' : data.shutdownStandalone ? 'tv-power-off' : data.footballStandalone ? 'football-action' : id;
    const update = patch => window.tplSetContextualData(activeId, patch);
    const section = (pane, title, body) =>
      `<details open class="rg-inspector-section wf-section" data-rm-inspector="device" data-device-pane="${pane}">
        <summary>${title}</summary><div class="wf-fields">${body}</div></details>`;
    const select = (key, label, options) =>
      `<label class="wf-select">${label}<select data-device-field="${key}">${options.map(([v, name]) =>
        `<option value="${v}">${name}</option>`).join('')}</select></label>`;
    const slider = (key, label, min, max) =>
      `<label class="wf-slider"><span>${label}<output></output></span><input data-device-field="${key}" type="range" min="${min}" max="${max}" step="${key==='actionDuration' ? 0.1 : 1}"></label>`;
    const allowed = data.livingPhotoStandalone ? (data.livingScene==='gunshot' ? ['gunBackground','gunSubject'] : data.livingScene==='pushed' ? ['fallBackground','fallSubject','pushSubject'] : data.livingScene==='fall' ? ['fallBackground','fallSubject'] : data.livingScene==='santa' ? ['screenUrl','santaDepthRoom','santaDepthCutout','santaPoseAlt'] : ['screenUrl']) : data.shutdownStandalone || data.roomPreset === 'reference' ? ['screenUrl','referenceRoom','referenceViewer','referenceHand'] : data.roomPreset === 'popcorn' ? ['screenUrl','popcornRoom','popcornViewer'] : ['screenUrl','roomUrl','audienceLeft','audienceCenter','audienceRight','cityUrl','buildingsLeft','buildingsRight','pedestrian','taxi'];
    const layers = Object.entries(layerNames).filter(([key])=>allowed.includes(key)).map(([key, label]) =>
      `<div class="wf-layer-card" data-device-layer="${key}">
        <div class="wf-thumb"></div><strong>${label}</strong>
        <div class="wf-layer-buttons"><button type="button" data-replace>Replace</button>
        <details class="rm-layer-actions"><summary aria-label="Actions for ${label}">⋯</summary>
        <button type="button" data-toggle>Hide</button><button type="button" data-reset>Restore default</button></details></div>
        <input type="file" accept="${key === 'screenUrl' && !data.livingPhotoStandalone ? 'image/*,video/*' : 'image/*'}" hidden aria-label="Replace ${label}">
        <small role="status"></small>
      </div>`).join('');
    const isTv3D = data.tvRenderMode === '3d-pro' || data.tvRenderMode === 'full-3d';
    const isFullTv3D = data.tvRenderMode === 'full-3d';
    const swatchRow = (key, label, val, palette) =>
      `<div class="rg-color-row" style="margin-top:6px;"><span class="rg-color-label">${label}</span>` +
      `<div class="rg-color-picker-wrap"><input type="color" class="rg-color-input" data-device-field="${key}" value="${val}"><span class="rg-color-hex">${String(val).toUpperCase()}</span></div></div>` +
      `<div class="rg-swatch-strip">${palette.map(([hx, nm]) => `<button type="button" class="rg-swatch-chip" title="${nm}" style="background:${hx};" data-tv3d-swatch="${key}:${hx}"></button>`).join('')}</div>`;
    const tvFull3dHtml = isFullTv3D
      ? `<details open class="rm-layer-actions" style="margin-top:8px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.08);"><summary style="font-size:12px;font-weight:600;color:#DDD9E6;cursor:pointer;">Hair, ear &amp; face customization</summary>` +
        swatchRow('tv3dHairColor', 'Hair color', data.tv3dHairColor || '#231814', [['#14100f','Raven Black'],['#231814','Espresso'],['#4e2e1c','Chestnut'],['#6d2c19','Auburn'],['#9e7b47','Honey Blonde'],['#8d939e','Silver']]) +
        slider('tv3dHairLength', 'Ponytail length', 45, 145) +
        slider('tv3dHairGloss', 'Hair sheen', 0, 100) +
        swatchRow('tv3dHairTieColor', 'Hair tie', data.tv3dHairTieColor || '#161415', [['#161415','Charcoal'],['#581c26','Burgundy'],['#dcd6cd','Ivory'],['#1e3a5f','Navy']]) +
        slider('tv3dEarScale', 'Ear size', 60, 140) +
        `<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#DDD9EE;cursor:pointer;margin-top:4px;"><span>Show 3D ears</span><input type="checkbox" class="ts-uni-switch" data-device-field="tv3dShowEars" ${data.tv3dShowEars !== false ? 'checked' : ''}></label>` +
        swatchRow('tv3dSkinTone', 'Skin warmth', data.tv3dSkinTone || '#b98b6d', [['#b98b6d','Natural Olive'],['#ffe6d6','Soft Warm'],['#e8bfa0','Golden Tan'],['#c69370','Rich Amber'],['#9c6b4d','Deep Bronze']]) +
        slider('tv3dFireGlow', 'Fireplace warmth', 0, 100) +
        slider('tv3dSnowAmount', 'Window snow density', 0, 100) +
        `<small style="display:block;margin-top:6px;color:#9b96aa;font-size:11px;line-height:1.35;">4D Room: Drag to look 360°, scroll or press WASD / Arrows to walk anywhere.</small></details>`
      : '';
    const tvPresetHtml = data.shutdownStandalone
      ? `<label class="wf-select">Scene preset<select data-device-field="tvRenderMode"><option value="cutout" ${!isTv3D ? 'selected' : ''}>Original TV Power Off (Cutout)</option><option value="3d-pro" ${data.tvRenderMode === '3d-pro' ? 'selected' : ''}>3D Pro · Living Room + Cutout Viewer</option><option value="full-3d" ${data.tvRenderMode === 'full-3d' ? 'selected' : ''}>Full 3D · 4D Room &amp; Woman</option></select></label>` +
        (isTv3D
          ? select('tv3dCamera', '3D camera move', [['push', 'Gentle Push-In (Default)'], ['steady', 'Steady Locked'], ['pan', 'Living Room Pan'], ['low', 'Low Console Angle'], ['orbit', 'Subtle Orbit']]) +
            `<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#DDD9EE;cursor:pointer;margin-top:4px;"><span>Warm floor lamp</span><input type="checkbox" class="ts-uni-switch" data-device-field="tv3dLampOn" ${data.tv3dLampOn !== false ? 'checked' : ''}></label>` +
            `<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#DDD9EE;cursor:pointer;margin-top:4px;"><span>Viewer &amp; remote silhouette</span><input type="checkbox" class="ts-uni-switch" data-device-field="tv3dShowViewer" ${data.tv3dShowViewer !== false ? 'checked' : ''}></label>` +
            `<label style="display:flex;align-items:center;justify-content:space-between;font-size:12px;color:#DDD9EE;cursor:pointer;margin-top:4px;"><span>Standby red LED</span><input type="checkbox" class="ts-uni-switch" data-device-field="tv3dStandbyLed" ${data.tv3dStandbyLed !== false ? 'checked' : ''}></label>` +
            tvFull3dHtml
          : '')
      : '';
    container.innerHTML =
      section('content', data.livingPhotoStandalone ? 'Living photograph' : 'Device and scene layers', tvPresetHtml + select('livingScene', data.slowMotionStandalone ? 'Action scene' : 'Living photograph', data.slowMotionStandalone ? [['gunshot','Detective recoil'],['fall','Falling on steps'],['pushed','Pushed on steps']] : [['santa','Santa by the fire'],['cafe','Rainy cafe'],['train','Train at dusk'],['workshop','Watchmaker'],['custom','Custom image']]) + select('roomPreset', 'Viewing scene', [['classic','Classic family'],['couple','Couple watching'],['popcorn','Popcorn and remote'],['reference','Reference viewer and remote']]) + select('device', 'Device',
        [['tv', 'Retro TV'], ['laptop', 'Laptop'], ['monitor', 'Desktop monitor']]) + `<label class="wf-select">Screen content</label><details class="rm-font-picker" data-screen-picker><summary class="rm-font-trigger"><span data-screen-label></span><span aria-hidden="true">⌄</span></summary><div>${[["city","Rainy city"],["finish","Football — Close-range finish"],["net","Football — Behind the net"],["custom","Custom media"],["replace","+ Replace media…"]].map(([v,n])=>`<button type="button" class="rm-font-opt" data-screen-choice="${v}">${n}</button>`).join("")}</div></details><input type="file" data-screen-upload accept="image/*,video/*" hidden><button type="button" data-living-upload hidden>Replace photograph</button><small data-screen-status role="status"></small><div data-football-controls hidden>
        <label class="wf-slider"><span>Action completes (% of clip) <output></output></span><input type="range" data-device-field="footballActionEnd" min="10" max="90"></label>
        <label class="wf-slider"><span>Hold before zoom out (%) <output></output></span><input type="range" data-device-field="footballPullDelay" min="0" max="30"></label>
        <label class="wf-select">Football layer<select data-football-layer>${footballKeys.map(k=>`<option value="${k}">${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></label>
        <label class="wf-select">Movement<select data-football-trajectory>
          <option value="linear">Straight</option><option value="arc">Arc</option><option value="bounce">Bounce</option><option value="roll">Roll / spin</option><option value="toward">Toward camera</option><option value="still">Still</option></select></label>
        <label class="wf-slider"><span>Arc / bounce height <output></output></span><input type="range" data-football-field="arcHeight" min="0" max="250"></label>
        <label class="wf-slider"><span>Blur <output></output></span><input type="range" data-football-field="blur" min="0" max="20"></label>
        <label class="wf-slider"><span>Growth toward camera <output></output></span><input type="range" data-football-field="growth" min="0" max="4" step="0.1"></label>
        <label class="wf-slider"><span>Horizontal position <output></output></span><input type="range" data-football-field="x" min="-200" max="1160"></label>
        <label class="wf-slider"><span>Vertical position <output></output></span><input type="range" data-football-field="y" min="-200" max="740"></label>
        <label class="wf-slider"><span>Scale <output></output></span><input type="range" data-football-field="scale" min="10" max="300"></label>
        <label class="wf-slider"><span>Rotation <output></output></span><input type="range" data-football-field="rotation" min="-180" max="180"></label><label class="wf-slider"><span>Motion amount <output></output></span><input type="range" data-football-field="motion" min="0" max="250"></label>
        <label class="wf-slider"><span>Motion horizontal <output></output></span><input type="range" data-football-field="dx" min="-500" max="500"></label>
        <label class="wf-slider"><span>Motion vertical <output></output></span><input type="range" data-football-field="dy" min="-350" max="350"></label>
        <label><input type="checkbox" data-football-visible> Show layer</label>
        <button type="button" data-football-replace>Replace selected layer</button><input type="file" accept="image/*" data-football-upload hidden><small data-football-status role="status"></small>
      </div><details><summary>Scene layers</summary><div class="wf-grid">${layers}</div></details>`) +
      section('motion', 'Camera move', slider('livingMotion', 'Photo motion', 0, 100) + slider('livingAtmosphere', 'Atmosphere', 0, 100) + slider('shutdownAt', 'Power-off timing', 10, 85) + slider('flashDuration', 'Flash duration', 4, 40) + slider('viewerMotion', 'Viewer and remote motion', 0, 100) + select('move', 'Move', [
        ['pull', 'Pull back to audience'], ['push', 'Push in to screen'], ['through', 'Fly through into destination']
      ]) + slider('cameraSpeed', 'Camera speed', 45, 220) + slider('depth', 'Parallax depth', 45, 165) +
        `<details class="rm-device-travel" ${data.move === 'through' ? 'open' : 'hidden'}><summary>Flythrough timing</summary>
        ${slider('screenCrossing', 'Screen crossing', 25, 85)}${slider('destinationSettle', 'Destination settle', 15, 85)}</details>`) +
      section('look', 'Screen and lighting', select('santaMode', 'Santa scene', [['flat','Original picture'],['depth','Layered depth']]) + slider('santaDepth', 'Santa depth', 0, 100) + slider('santaPoseMotion', 'Santa pose motion', 0, 100) + slider('screenGlare', 'Glass glare', 0, 100) + slider('roomBlur', 'Viewer / scene blur', 0, 20) + slider('roomLight', 'Room light', 30, 160) + slider('screenMotion', 'Advertisement motion', 0, 100) + slider('snowAmount', 'Snow', 0, 100) + slider('advertHold', 'Hold before zoom out', 10, 90) + slider('coffeeSteam', 'Coffee steam', 0, 100) + slider('coffeeMotion', 'Coffee surface motion', 0, 100) + slider('viewerMotion', 'Viewer / remote motion', 0, 100) + slider('shutdownAt', 'Power-off timing', 10, 85) + slider('flashDuration', 'Power-off flash duration', 4, 40)) +
      section('effects', 'Motion effect', select('livingEffect', 'Effect', [['none','None'],['slow','Slow motion']]) + select('effectTarget', 'Apply to', [['all','All animated parts'],['subject','Subject and limbs'],['arms','Arms'],['legs','Legs'],['pusher','Pushing person'],['camera','Camera'],['atmosphere','Atmosphere']]) + slider('effectSpeed','Speed (%)',10,200) + slider('effectStart','Slow-motion start (%)',0,80) + slider('effectRamp','Ramp smoothness (%)',0,100) + slider('actionStart','Action start (%)',0,70) + slider('actionDuration','Action duration (s)',1,10) + slider('actionDistance','Action distance (px)',0,300) + slider('actionTilt','Fall rotation (degrees)',0,90) + select('actionRig','Cutout motion',[['articulated','Joint patches'],['rigid','Rigid cutout'],['poses','Alternate pose (experimental)']]) + slider('armSwing','Arm movement (%)',0,100) + slider('legSwing','Leg movement (%)',0,100) + slider('actionScale','Subject scale (%)',30,200) + slider('actionOffsetX','Subject horizontal offset (px)',-300,300) + slider('actionOffsetY','Subject vertical offset (px)',-250,250) + slider('pushOffsetX','Pusher horizontal offset (px)',-300,300) + slider('pushOffsetY','Pusher vertical offset (px)',-250,250) + select('actionDirection','Direction',[['right','Right'],['left','Left']]) + slider('actionFlash','Muzzle flash (%)',0,100) + slider('actionFlashX','Flash horizontal position (px)',0,960) + slider('actionFlashY','Flash vertical position (px)',0,540) + '<small data-motion-note>Slower motion may need a longer scene to finish. Compare joint patches, rigid cutout, and the experimental alternate pose. Built-in limb masks are calibrated; custom cutouts move rigidly.</small><button type="button" data-motion-preview>Preview motion</button>') +
      section('effects', 'Screen effects', slider('scanlines', 'CRT scanlines and refresh roll', 0, 100));
    const motionPreview=container.querySelector('[data-motion-preview]');
    const motionNote=container.querySelector('[data-motion-note]');if(motionNote)motionNote.hidden=!data.livingPhotoStandalone;
    if (motionPreview) {motionPreview.hidden=!data.livingPhotoStandalone;motionPreview.onclick=()=>{if(typeof window.replayCustomizerMotion==='function')window.replayCustomizerMotion();else window.seekTopCustomizerTo?.(0,{seek:true});};}
    const picker=container.querySelector('[data-screen-picker]');
    const upload=container.querySelector('[data-screen-upload]');
    const label=picker.querySelector('[data-screen-label]');
    const status=container.querySelector('[data-screen-status]');
    const effectFields=['livingEffect','effectTarget','effectSpeed','effectStart','effectRamp','actionStart','actionDuration','actionDistance','actionTilt','actionRig','armSwing','legSwing','actionScale','actionOffsetX','actionOffsetY','pushOffsetX','pushOffsetY','actionDirection','actionFlash','actionFlashX','actionFlashY'];
    const syncEffectFields = () => {
      const live=config(window.tplGetContextualData(activeId));
      const isAction=['gunshot','fall','pushed'].includes(live.livingScene);
      for(const key of effectFields) {
        const field=container.querySelector(`[data-device-field="${key}"]`);if(!field)continue;
        const belongsAction=key.startsWith('action') || key.startsWith('pushOffset') || key==='armSwing' || key==='legSwing';
        const slowOnly=['effectTarget','effectSpeed','effectStart','effectRamp'].includes(key);
        field.closest('label').hidden=!data.livingPhotoStandalone || (belongsAction && !isAction) || (key.startsWith('pushOffset') && live.livingScene!=='pushed') || (['actionFlash','actionFlashX','actionFlashY'].includes(key) && live.livingScene!=='gunshot') || (key==='actionTilt' && live.livingScene==='gunshot') || (slowOnly && live.livingEffect!=='slow') || (['armSwing','legSwing'].includes(key) && (live.actionRig!=='articulated' || live.livingScene==='gunshot'));
      }
    };
    if (!data.livingPhotoStandalone) container.querySelector('[data-device-field="livingScene"]').closest('label').hidden = true;
    syncEffectFields();
    if (!data.livingPhotoStandalone) for (const key of ['livingMotion','livingAtmosphere']) container.querySelector(`[data-device-field="${key}"]`).closest('label').hidden = true;
    for (const key of ['shutdownAt','flashDuration']) container.querySelectorAll(`[data-device-field="${key}"]`).forEach(el => { if (!data.shutdownStandalone || el.closest('[data-device-pane="look"]')) el.closest('label').hidden = true; });
    if (data.shutdownStandalone) container.querySelector('[data-device-field="move"]').closest('label').hidden = true;

    if (data.livingPhotoStandalone) {
      const screenEffects=[...container.querySelectorAll('[data-device-pane="effects"]')].find(el=>el.querySelector('summary')?.textContent==='Screen effects');if(screenEffects)screenEffects.hidden=true;
      const pickerLabel=picker.previousElementSibling;if(pickerLabel?.matches('label'))pickerLabel.hidden=true;
      picker.hidden=true;
      const replacePhoto=container.querySelector('[data-living-upload]');
      replacePhoto.hidden=['gunshot','fall','pushed'].includes(data.livingScene);
      replacePhoto.onclick=()=>upload.click();
      container.querySelector('[data-screen-upload]').accept='image/*';
      container.querySelector('[data-device-field="device"]').closest('label').hidden = true;
      container.querySelector('[data-device-field="roomPreset"]').closest('label').hidden = true;
      container.querySelector('[data-device-field="move"]').closest('label').hidden = true;
      container.querySelector('[data-football-controls]').nextElementSibling.hidden = false;
    }
    if (data.footballStandalone) {
      container.querySelector('[data-device-field="device"]').closest('label').hidden = true;
      container.querySelector('[data-device-field="roomPreset"]').closest('label').hidden = true;
      container.querySelectorAll('[data-screen-choice]').forEach(el => { if (!footballScenes[el.dataset.screenChoice]) el.hidden = true; });
      container.querySelector('[data-football-controls]').nextElementSibling.hidden = true;
      container.querySelector('[data-device-field="footballPullDelay"]').closest('label').hidden = true;
      container.querySelectorAll('[data-device-pane]').forEach(el => { if (el.dataset.devicePane !== 'content') el.hidden = true; });
    }
    let screenRevision=0;
    const footballControls = container.querySelector('[data-football-controls]');
    const footballLayer = container.querySelector('[data-football-layer]');
    const footballUpload = container.querySelector('[data-football-upload]');
    const currentData = () => config(window.tplGetContextualData(activeId));
    const refreshFootball = () => {
      const live = currentData(), scene = live.screenPreset;
      footballControls.hidden = !footballScenes[scene];
      const livingLabels={santa:'Santa by the fire',cafe:'Rainy cafe',train:'Train at dusk',workshop:'Watchmaker',gunshot:'Detective recoil',fall:'Falling on steps',pushed:'Pushed on steps',custom:'Custom image'};
      label.textContent = live.livingPhotoStandalone ? (livingLabels[live.livingScene] || 'Living photograph') : (footballScenes[scene]?.title || (live.screenUrl === defaults.screenUrl ? 'Santa by the fire' : live.screenUrl ? 'Custom media' : 'Rainy city'));
      if (!footballScenes[scene]) return;
      const layer = footballConfig(live, scene, footballLayer.value);
      for (const input of footballControls.querySelectorAll('[data-football-field]')) {
        const field = input.dataset.footballField;
        input.value = layer[field] ?? (field === 'scale' || field === 'motion' ? 100 : field === 'arcHeight' ? 45 : 0);
        input.parentElement.querySelector('output').textContent = input.value;
      }
      footballControls.querySelector('[data-football-visible]').checked = !layer.hidden;
      footballControls.querySelector('[data-football-trajectory]').value = layer.trajectory || 'linear';
    };
    const patchFootball = patch => {
      const live = currentData(), scene = live.screenPreset, key = footballLayer.value;
      if (!footballScenes[scene]) return;
      const all = live.footballLayers || {};
      update({footballLayers:{...all,[scene]:{...all[scene],[key]:{...all[scene]?.[key],...patch}}}});
    };
    footballLayer.onchange = refreshFootball;
    footballControls.querySelector('[data-football-trajectory]').onchange = event => patchFootball({trajectory:event.target.value});
    for (const input of footballControls.querySelectorAll('[data-football-field]')) input.oninput = () => {
      input.parentElement.querySelector('output').textContent = input.value;
      patchFootball({[input.dataset.footballField]:Number(input.value)});
    };
    footballControls.querySelector('[data-football-visible]').onchange = event => patchFootball({hidden:!event.target.checked});
    footballControls.querySelector('[data-football-replace]').onclick = () => footballUpload.click();
    footballUpload.onchange = async () => {
      const file = footballUpload.files[0]; footballUpload.value = ''; if (!file) return;
      const selectedScene = currentData().screenPreset, selectedLayer = footballLayer.value;
      try {
        const bitmap = await createImageBitmap(file), plate = document.createElement('canvas');
        const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
        plate.width = Math.max(1, Math.round(bitmap.width * scale)); plate.height = Math.max(1, Math.round(bitmap.height * scale));
        plate.getContext('2d').drawImage(bitmap, 0, 0, plate.width, plate.height); bitmap.close();
        if (selectedScene !== currentData().screenPreset || selectedLayer !== footballLayer.value) return;
        patchFootball({url:plate.toDataURL('image/webp', .9)});
        footballControls.querySelector('[data-football-status]').textContent = '';
      } catch { footballControls.querySelector('[data-football-status]').textContent = 'This image could not be opened.'; }
    };
    refreshFootball();
    picker.addEventListener('click',event=>{
      const choice=event.target.closest('[data-screen-choice]')?.dataset.screenChoice;
      if(!choice)return;
      picker.open=false;
      if(choice==='replace'){upload.click();return;}
      screenRevision++;
      if(choice==='city'){update({screenPreset:'city',screenUrl:'',screenType:'image'});label.textContent='Rainy city';}
      else if (footballScenes[choice]) { update({screenPreset:choice,screenUrl:'',screenType:'image'}); }
      else if(!config(window.tplGetContextualData(activeId)).screenUrl)upload.click();
      refreshFootball();
    });
    upload.onchange=async()=>{
      const file=upload.files[0];upload.value='';if(!file)return;
      const revision=++screenRevision;
      try{
        const video=file.type.startsWith('video/');
        let url;
        if(video)url=await saveVideo(file);
        else{const bitmap=await createImageBitmap(file);const plate=document.createElement('canvas');const scale=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));plate.width=Math.max(1,Math.round(bitmap.width*scale));plate.height=Math.max(1,Math.round(bitmap.height*scale));plate.getContext('2d').drawImage(bitmap,0,0,plate.width,plate.height);bitmap.close();url=plate.toDataURL('image/webp',.9);}
        if(revision!==screenRevision)return;
        update({screenPreset:'custom',screenUrl:url,screenType:video?'video':'image',...(data.livingPhotoStandalone ? {livingScene:'custom'} : {}),hiddenLayers:config(window.tplGetContextualData(activeId)).hiddenLayers.filter(k=>k!=='screenUrl')});
        label.textContent='Custom media';status.textContent='';refreshFootball();
      }catch{if(revision===screenRevision)status.textContent='This file could not be opened.';}
    };
    for (const field of container.querySelectorAll('[data-device-field]')) {
      const key = field.dataset.deviceField;
      const isCheck = field.type === 'checkbox';
      const isColor = field.type === 'color';
      const output = isCheck || isColor ? null : field.parentElement.querySelector('output');
      const hexSpan = isColor ? field.parentElement.querySelector('.rg-color-hex') : null;
      if (isCheck) field.checked = data[key] !== false;
      else field.value = data[key];
      const reflect = () => {
        if (hexSpan) hexSpan.textContent = String(field.value).toUpperCase();
        if (output) output.textContent = field.value + (key==='actionDuration'?' s':['actionDistance','actionOffsetX','actionOffsetY','pushOffsetX','pushOffsetY','actionFlashX','actionFlashY'].includes(key)?' px':key==='actionTilt'?'°':'%');
      };
      reflect();
      field.addEventListener(isCheck || field.tagName === 'SELECT' ? 'change' : 'input', () => {
        reflect();
        if (key === 'move') {
          const timing = container.querySelector('.rm-device-travel');
          timing.hidden = field.value !== 'through';
          timing.open = !timing.hidden;
        }
        update({ [key]: isCheck ? field.checked : (output ? Number(field.value) : field.value) });
        if (key === 'tvRenderMode' || key === 'roomPreset' || (data.livingPhotoStandalone && (key === 'livingScene' || key === 'santaMode'))) window.tplRenderContextualInspector?.(activeId);
        if (key === 'livingScene') refreshFootball();
        if (key === 'livingEffect' || key === 'actionRig') syncEffectFields();
      });
    }
    for (const chip of container.querySelectorAll('[data-tv3d-swatch]')) {
      chip.onclick = () => {
        const [k, hx] = chip.dataset.tv3dSwatch.split(':');
        const inp = container.querySelector(`[data-device-field="${k}"]`);
        if (inp) { inp.value = hx; const hex = inp.parentElement.querySelector('.rg-color-hex'); if (hex) hex.textContent = hx.toUpperCase(); }
        update({ [k]: hx });
      };
    }
    for (const row of container.querySelectorAll('[data-device-layer]')) {
      const key = row.dataset.deviceLayer;
      const input = row.querySelector('input');
      const status = row.querySelector('small');
      const toggle = row.querySelector('[data-toggle]');
      const current = () => config(window.tplGetContextualData(activeId));
      const reflect = () => {
        const live = current();
        toggle.textContent = visible(live, key) ? 'Hide' : 'Show';
        const thumb = row.querySelector('.wf-thumb');
        thumb.replaceChildren();
        if (live[key] && (key !== 'screenUrl' || live.screenType !== 'video')) {
          const img = new Image();
          const sceneUrls={cafe:'/assets/living-photo/cafe.webp',train:'/assets/living-photo/train.webp',workshop:'/assets/living-photo/workshop.webp'};
          img.src = key === 'screenUrl' && live.livingPhotoStandalone ? (sceneUrls[live.livingScene] || live[key]) : live[key];
          img.alt = '';
          thumb.appendChild(img);
        }
        if (key === 'screenUrl' && live.screenType === 'video' && live[key]) {
          thumb.textContent = 'Video';
        }
        row.classList.toggle('wf-hidden-layer', !visible(live, key));
      };
      let revision = 0;
      row.querySelector('[data-replace]').onclick = () => input.click();
      toggle.onclick = () => {
        const hidden = new Set(current().hiddenLayers);
        if (hidden.has(key)) hidden.delete(key); else hidden.add(key);
        update({ hiddenLayers: [...hidden] });
        reflect();
      };
      row.querySelector('[data-reset]').onclick = () => {
        revision++;
        update({ [key]: defaults[key], hiddenLayers: current().hiddenLayers.filter(item => item !== key),
          ...(key === 'screenUrl' ? { screenType: 'image', ...(data.livingPhotoStandalone ? {livingScene:'santa'} : {}) } : {}) });
        reflect();
      };
      input.onchange = async () => {
        const file = input.files[0];
        input.value = '';
        if (!file) return;
        const operation = ++revision;
        const video = file.type.startsWith('video/');
        status.textContent = '';
        try {
          let url;
          if (video) {
            url = await saveVideo(file);
          } else {
            const bitmap = await createImageBitmap(file);
            const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
            const plate = document.createElement('canvas');
            plate.width = Math.max(1, Math.round(bitmap.width * scale));
            plate.height = Math.max(1, Math.round(bitmap.height * scale));
            plate.getContext('2d').drawImage(bitmap, 0, 0, plate.width, plate.height);
            bitmap.close();
            url = plate.toDataURL('image/webp', .9);
          }
          if (operation !== revision) return;
          update({ [key]: url, hiddenLayers: current().hiddenLayers.filter(item => item !== key),
            ...(key === 'screenUrl' ? { screenType: video ? 'video' : 'image', ...(data.livingPhotoStandalone ? {livingScene:'custom'} : {}) } : {}) });
          reflect();
        } catch {
          if (operation === revision) status.textContent = 'This file could not be opened.';
        }
      };
      reflect();
    }
    if (panes) {
      for (const group of container.querySelectorAll('[data-device-pane]')) panes[group.dataset.devicePane].appendChild(group);
    }
  }

  function actionInspector(panes, tplId) {
    const sequence=tplId==='image-sequence-motion';
    const current=()=>config(window.tplGetContextualData(tplId));
    const update=patch=>window.tplSetContextualData(tplId,sequence?patch:{actionRig:current().actionRig,...patch,actionRigVersion:1});
    const card=document.createElement('section');card.className='rg-inspector-section';card.dataset.rmInspector='action';
    const d=current();
    if(sequence){
      card.innerHTML=`<h3>Image sequence</h3><p>Add consecutive poses in order.</p><label>Example <select data-example><option value="fall">Falling</option><option value="punch">Boxing punch</option><option value="custom">Custom frames</option></select></label><label>Playback speed <output data-playback-value></output><input type="range" min="-4" max="4" step="0.1" data-playback></label><small>Negative reverses; zero holds; 1× is normal.</small><label><input type="checkbox" data-target-visible> Show punching target</label><label>Target horizontal position <output data-target-x-value></output><input type="range" min="0" max="900" data-target-x></label><label>Target vertical position <output data-target-y-value></output><input type="range" min="-100" max="400" data-target-y></label><label>Target size (%) <output data-target-size-value></output><input type="range" min="30" max="200" data-target-size></label><label>Target movement <output data-target-motion-value></output><input type="range" min="0" max="30" data-target-motion></label><label>Frames per second <output data-fps-value></output><input type="range" min="0.1" max="24" step="0.1" data-fps></label><label><input type="checkbox" data-loop> Loop sequence</label><label>Frame layout <select data-sequence-fit><option value="contain">Contained cutout</option><option value="cover">Fill frame</option></select></label><label>Background <select data-sequence-bg><option value="steps">Steps</option><option value="gym">Boxing gym</option><option value="none">None</option></select></label><div data-frame-list></div><input type="file" accept="image/*" multiple data-frames hidden><button type="button" data-add>Add frames</button><small data-status role="status"></small>`;
      const fps=card.querySelector('[data-fps]'),out=card.querySelector('[data-fps-value]'),loop=card.querySelector('[data-loop]'),input=card.querySelector('[data-frames]'),list=card.querySelector('[data-frame-list]'),status=card.querySelector('[data-status]');
      const targetVisible=card.querySelector('[data-target-visible]');targetVisible.checked=d.sequenceTargetVisible!==false;targetVisible.onchange=()=>update({sequenceTargetVisible:targetVisible.checked});for(const [selector,key,defaultValue] of [['target-x','sequenceTargetX',590],['target-y','sequenceTargetY',65],['target-size','sequenceTargetScale',100],['target-motion','sequenceTargetMotion',8]]){const el=card.querySelector(`[data-${selector}]`),out=card.querySelector(`[data-${selector}-value]`);el.value=d[key]??defaultValue;out.textContent=el.value;el.oninput=()=>{out.textContent=el.value;update({[key]:Number(el.value)});};}
      const playback=card.querySelector('[data-playback]'),playbackValue=card.querySelector('[data-playback-value]');playback.value=d.sequenceSpeed??1;playbackValue.textContent=Number(playback.value).toFixed(1)+'×';playback.oninput=()=>{playbackValue.textContent=Number(playback.value).toFixed(1)+'×';update({sequenceSpeed:Number(playback.value)});};
      const example=card.querySelector('[data-example]');example.value=d.sequencePreset||'fall';const syncTarget=()=>{for(const selector of ['target-visible','target-x','target-y','target-size','target-motion'])card.querySelector(`[data-${selector}]`).closest('label').hidden=example.value!=='punch';};syncTarget();example.onchange=()=>{syncTarget();if(example.value==='custom')return;const punch=example.value==='punch';update({sequencePreset:example.value,sequenceFrames:punch?['/assets/living-photo/boxing-start.webp','/assets/living-photo/boxing-punch.webp']:['/assets/living-photo/action-hoodie.webp','/assets/living-photo/action-hoodie-pose2.webp'],sequenceBackground:punch?'/assets/living-photo/boxing-gym.webp':'/assets/living-photo/action-steps.webp'});bg.value=punch?'gym':'steps';refreshList();};
      fps.value=d.sequenceFps??2;out.textContent=fps.value;fps.oninput=()=>{out.textContent=fps.value;update({sequenceFps:Number(fps.value)});};loop.checked=!!d.sequenceLoop;loop.onchange=()=>update({sequenceLoop:loop.checked});const fit=card.querySelector('[data-sequence-fit]'),bg=card.querySelector('[data-sequence-bg]');fit.value=d.sequenceFit||'contain';fit.onchange=()=>update({sequenceFit:fit.value});bg.value=d.sequenceBackground?.includes('boxing-gym')?'gym':d.sequenceBackground?'steps':'none';bg.onchange=()=>update({sequenceBackground:bg.value==='steps'?'/assets/living-photo/action-steps.webp':bg.value==='gym'?'/assets/living-photo/boxing-gym.webp':''});
      const refreshList=()=>{list.replaceChildren();(current().sequenceFrames||[]).forEach((url,i,arr)=>{const row=document.createElement('div');row.className='wf-layer-card';const img=document.createElement('img');img.src=url;img.alt='Frame '+(i+1);img.style.cssText='width:56px;height:40px;object-fit:contain';row.append(img,document.createTextNode(' Frame '+(i+1)+' '));for(const [title,fn,disabled] of [['Move earlier',()=>{const next=[...arr];[next[i-1],next[i]]=[next[i],next[i-1]];update({sequenceFrames:next});refreshList()},i===0],['Move later',()=>{const next=[...arr];[next[i+1],next[i]]=[next[i],next[i+1]];update({sequenceFrames:next});refreshList()},i===arr.length-1],['Remove',()=>{update({sequenceFrames:arr.filter((_,j)=>j!==i)});refreshList()},false]]){const b=document.createElement('button');b.type='button';b.textContent=title;b.disabled=disabled;b.onclick=fn;row.append(b)}list.append(row)});};refreshList();
      card.querySelector('[data-add]').onclick=()=>input.click();input.onchange=async()=>{const files=[...input.files];input.value='';if(!files.length)return;try{const existing=current().sequenceFrames||[];if(existing.length+files.length>16)throw Error('Use up to 16 frames.');const next=[];for(const file of files){const bitmap=await createImageBitmap(file),c=document.createElement('canvas');const k=Math.min(1,768/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*k));c.height=Math.max(1,Math.round(bitmap.height*k));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();next.push(c.toDataURL('image/webp',.85));}update({sequenceFrames:[...existing,...next],sequencePreset:'custom'});example.value='custom';syncTarget();status.textContent='';refreshList();}catch(e){status.textContent=e.message||'Could not load those images.';}};
    }else{
      card.innerHTML=`<h3>Action scene</h3><label>Scene<select data-action-scene><option value="gunshot">Detective recoil</option><option value="fall">Falling on steps</option><option value="pushed">Pushed on steps</option></select></label><label>Cutout motion<select data-action-rig><option value="rigid">Intact cutout</option><option value="articulated">Joint patches (experimental)</option><option value="poses">Alternate pose (experimental)</option></select></label><label>Motion speed (%) <output data-speed-value></output><input type="range" min="10" max="200" step="1" data-speed></label><label>Slow-motion target <select data-target><option value="all">All parts</option><option value="subject">Subject</option><option value="arms">Arms</option><option value="legs">Legs</option><option value="pusher">Pushing person</option><option value="camera">Camera</option><option value="atmosphere">Atmosphere</option></select></label><label>Action start (%) <output data-start-value></output><input type="range" min="0" max="70" data-start></label><label>Action duration (seconds) <output data-duration-value></output><input type="range" min="1" max="10" step="0.1" data-duration></label><label>Ramp smoothness (%) <output data-ramp-value></output><input type="range" min="0" max="100" data-ramp></label><label>Action distance <output data-distance-value></output><input type="range" min="0" max="300" data-distance></label><label>Fall rotation <output data-tilt-value></output><input type="range" min="0" max="90" data-tilt></label><label>Arm movement (%) <output data-arm-value></output><input type="range" min="0" max="100" data-arm></label><label>Leg movement (%) <output data-leg-value></output><input type="range" min="0" max="100" data-leg></label><label>Subject size (%) <output data-size-value></output><input type="range" min="30" max="200" data-size></label><label>Horizontal offset <output data-x-value></output><input type="range" min="-300" max="300" data-x></label><label>Vertical offset <output data-y-value></output><input type="range" min="-250" max="250" data-y></label><label>Direction <select data-direction><option value="right">Right</option><option value="left">Left</option></select></label><div data-action-layers></div><p>Intact cutout avoids gaps. Experimental modes can show seams or pose changes.</p>`;
      const scene=card.querySelector('[data-action-scene]'),rig=card.querySelector('[data-action-rig]');scene.value=d.livingScene;rig.value=d.actionRig;const target=card.querySelector('[data-target]');target.value=d.effectTarget;target.onchange=()=>update({effectTarget:target.value});const direction=card.querySelector('[data-direction]');direction.value=d.actionDirection;direction.onchange=()=>update({actionDirection:direction.value});scene.onchange=()=>{update({livingScene:scene.value});drawLayers()};rig.onchange=()=>update({actionRig:rig.value});
      for(const [selector,key,output] of [['speed','effectSpeed','speed'],['start','actionStart','start'],['duration','actionDuration','duration'],['ramp','effectRamp','ramp'],['distance','actionDistance','distance'],['tilt','actionTilt','tilt'],['arm','armSwing','arm'],['leg','legSwing','leg'],['size','actionScale','size'],['x','actionOffsetX','x'],['y','actionOffsetY','y']]){const el=card.querySelector(`[data-${selector}]`),out=card.querySelector(`[data-${output}-value]`);el.value=d[key];out.textContent=el.value;el.oninput=()=>{out.textContent=el.value;update({[key]:Number(el.value)});};}
      const layerHost=card.querySelector('[data-action-layers]');
      const drawLayers=()=>{layerHost.replaceChildren();const live=current();const keys=live.livingScene==='gunshot'?[['gunBackground','Background'],['gunSubject','Detective']]:live.livingScene==='pushed'?[['fallBackground','Background'],['fallSubject','Falling person'],['pushSubject','Pushing person']]:[['fallBackground','Background'],['fallSubject','Falling person']];for(const [key,label] of keys){const row=document.createElement('div');row.className='wf-layer-card';const title=document.createElement('span');title.textContent=label;const button=document.createElement('button');button.type='button';button.textContent='Replace';const input=document.createElement('input');input.type='file';input.accept='image/*';input.hidden=true;button.onclick=()=>input.click();input.onchange=async()=>{const file=input.files[0];input.value='';if(!file)return;try{const bitmap=await createImageBitmap(file),c=document.createElement('canvas'),k=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));c.width=Math.max(1,Math.round(bitmap.width*k));c.height=Math.max(1,Math.round(bitmap.height*k));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();update({[key]:c.toDataURL('image/webp',.9)});}catch(e){button.textContent='Could not load image';}};row.append(title,button,input);layerHost.append(row)}};drawLayers();
    }
    panes.content.appendChild(card);
  }

  window.DeviceScreenMockup = { config, defaults, draw, mount, step, refresh, inspector, poster, motionTime };
  window.DEVICE_SCREEN_MOCKUP_DEFAULTS = defaults;
  window.tplMountDeviceScreenMockupStage = mount;
  window.stepDeviceScreenMockupAnimation = step;
  window.tplBuildDeviceScreenMockupInspector = inspector;
  window.tplBuildActionMotionInspector = actionInspector;
})();

