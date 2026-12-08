(() => {
  'use strict';

  const id = 'onion-skin-motion-trail';
  const slider = (key, label, min, max, step, initial) => [key, label, min, max, step, initial];
  const fields = { [id]: [
    ['scene', 'Animation', ['Runner', 'Bouncing ball', 'Bouncing pair', 'Walk cycle', 'Sprint', 'Running jump', '2D cutout runner', 'Runner cutout · angled', 'Walking cutout', 'Samba dance cutout', 'Photo sprint', 'Photo basketball crossover', 'Photo dance leap', 'Basketball dribble', 'Paper plane glide', 'Skateboard ollie', 'Badminton rally', 'Butterfly flight', 'Video footage']],
    ['video', 'Upload source video', 'media'],
    slider('videoStart', 'Video start offset (s)', 0, 60, .05, 0),
    slider('videoOpacity', 'Current video opacity (%)', 10, 100, 1, 78),
    slider('videoSpread', 'Video ghost spread (%)', 0, 35, 1, 12),
    slider('azimuth', '3D camera angle', -180, 180, 5, 65),
    slider('elevation', '3D camera height', -15, 45, 5, 5),
    ['direction', 'Travel direction', ['Left to right', 'Right to left']],
    slider('speed', 'Animation speed', .25, 2.5, .05, 1),
    slider('travel', 'Travel distance (%)', 0, 90, 1, 68),
    slider('height', 'Stride or bounce height (%)', 10, 160, 1, 100),
    slider('size', 'Subject scale (%)', 50, 160, 1, 100),
    slider('ground', 'Ground position (%)', 45, 91, 1, 76),
    ['trail', 'Ghost frames', ['Past', 'Future', 'Past and future', 'Off']],
    slider('pastCount', 'Past frames', 0, 12, 1, 6),
    slider('futureCount', 'Future frames', 0, 12, 1, 4),
    slider('spacing', 'Time between ghosts (s)', .02, .35, .01, .105),
    slider('pastOpacity', 'Past opacity (%)', 0, 100, 1, 48),
    slider('futureOpacity', 'Future opacity (%)', 0, 100, 1, 38),
    ['falloff', 'Ghost fade', ['Soft', 'Linear', 'Even']],
    ['ghostColor', 'Ghost coloring', ['Tinted', 'Original colors']],
    ['pastColor', 'Past ghost tint', '#72b8ee'],
    ['futureColor', 'Future ghost tint', '#ffab82'],
    ['subjectColor', 'Subject color', '#eebc6a'],
    ['secondColor', 'Second ball color', '#90aaff'],
    ['subject', 'Current pose', ['Visible', 'Hidden']],
    ['trajectory', 'Trajectory', ['Preset motion', 'Custom path']],
    slider('startX', 'Start horizontal (%)', 0, 100, 1, 16),
    slider('startY', 'Start vertical (%)', 0, 100, 1, 76),
    slider('bendX', 'Bend horizontal (%)', 0, 100, 1, 50),
    slider('bendY', 'Bend vertical (%)', 0, 100, 1, 48),
    slider('endX', 'End horizontal (%)', 0, 100, 1, 84),
    slider('endY', 'End vertical (%)', 0, 100, 1, 76),
    ['path', 'Motion path', ['Off', 'On']],
    ['shadow', 'Contact shadow', ['On', 'Off']],
    ['background', 'Backdrop', ['Dark studio', 'Paper', 'Transparent', 'Custom gradient', 'Image']],
    ['backgroundColor', 'Backdrop top color', '#142039'],
    ['backgroundBottom', 'Backdrop bottom color', '#0b1020'],
    ['backdropImage', 'Backdrop image', 'image'],
    slider('backdropShade', 'Backdrop darkness (%)', 0, 100, 1, 0),
    ['floorLine', 'Studio floor', ['Visible', 'Hidden']]
  ] };

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const cycle = value => value - Math.floor(value);
  const tau = Math.PI * 2;

  function stroke(ctx, points, color, width) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, tau);
    ctx.fill();
  }

  function runner(ctx, x, ground, unit, t, stride, facing, shirt, tint) {
    const phase = cycle(t * 1.85);
    const hop = Math.abs(Math.sin(phase * tau)) * .035 * stride;
    ctx.save();
    ctx.translate(x, ground - hop * unit);
    ctx.scale(unit * facing, unit);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const hip = [-.065, -.49];
    const shoulder = [.055, -.79];
    const leg = (offset, far) => {
      const p = cycle(phase + offset);
      const swing = p >= .52;
      const q = swing ? (p - .52) / .48 : p / .52;
      const foot = [(swing ? -.29 + .57 * q : .28 - .57 * q) * stride,
        swing ? -.055 - .25 * Math.sin(Math.PI * q) * stride : -.055 + hop];
      const knee = [(hip[0] + foot[0]) * .5 + .105, (hip[1] + foot[1]) * .5 - (swing ? .055 : 0)];
      stroke(ctx, [hip, knee, foot], tint || (far ? '#576587' : '#8497c5'), far ? .075 : .087);
      stroke(ctx, [foot, [foot[0] + .092, foot[1] + .01]], tint || '#e4e9fa', .061);
    };
    const arm = (offset, far) => {
      const a = Math.sin((phase + offset) * tau);
      const elbow = [.015 + a * .185 * stride, -.625];
      const hand = [elbow[0] + .145, elbow[1] - .09];
      stroke(ctx, [shoulder, elbow, hand], tint || (far ? '#a66f57' : '#e2a17d'), far ? .052 : .061);
      ellipse(ctx, hand[0], hand[1], .035, .033, tint || '#f3bc92');
    };
    arm(.5, true);
    leg(.5, true);
    leg(0, false);
    stroke(ctx, [hip, shoulder], tint || shirt, .154);
    stroke(ctx, [shoulder, [.103, -.844]], tint || '#e6a784', .062);
    ellipse(ctx, .139, -.926, .083, .091, tint || '#f5bc90');
    ctx.save();
    ctx.translate(.118, -.988);
    ctx.rotate(-.25);
    ellipse(ctx, 0, 0, .083, .049, tint || '#303047');
    ctx.restore();
    if (!tint) ellipse(ctx, .188, -.922, .008, .009, '#312535');
    arm(0, false);
    ctx.restore();
  }

  function ball(ctx, x, y, r, squash, color, tint) {
    const rx = r * (1 + squash * .28);
    const ry = r * (1 - squash * .35);
    const gradient = ctx.createRadialGradient(x - rx * .3, y - ry * .42, 0, x, y, rx * 1.18);
    gradient.addColorStop(0, '#fff5e9');
    gradient.addColorStop(.36, tint || color);
    gradient.addColorStop(1, '#191f39');
    ellipse(ctx, x, y, rx, ry, gradient);
  }

  const photoScenes = {
    'Photo sprint': ['sprint-runner', 1.16, (progress, seconds) => {
      const stride = seconds * tau * 3.6;
      return [.04 + .065 * (1 - Math.cos(stride)), .033 * Math.sin(stride)];
    }],
    'Photo basketball crossover': ['basketball-crossover', 1.12, progress => {
      const feint = Math.sin(progress * tau * 2);
      return [.025 * (1 - Math.abs(feint)), .15 * feint, 1 - .055 * Math.abs(feint), .17 * feint];
    }],
    'Photo dance leap': ['dance-leap', .88, progress => {
      const leap = clamp((progress - .12) / .76);
      return [4 * leap * (1 - leap) * 1.05, .24 * (2 * leap - 1)];
    }]
  };

  const cutoutScenes = {
    'Basketball dribble': ['basketball', .31, (p, t) => {
      const beat = cycle(t * 1.65);
      return [4 * beat * (1 - beat) * .68, p * 12];
    }],
    'Paper plane glide': ['paper-plane', .52, p => [1.3 - .77 * p + .24 * Math.sin(p * Math.PI), .14 + .42 * p]],
    'Skateboard ollie': ['skateboard', .64, p => {
      const jump = clamp((p - .28) / .42);
      return [4 * jump * (1 - jump) * .66, -.57 * Math.sin(jump * tau)];
    }],
    'Badminton rally': ['shuttlecock', .39, p => [4 * p * (1 - p) * 1.65, Math.atan2(2 * p - 1, .48)]],
    'Butterfly flight': ['butterfly', .38, (p, t) => [
      .94 + .29 * Math.sin(p * tau * 1.6), -.22 + .42 * Math.sin(p * tau * 1.6), .28 + .72 * Math.abs(Math.cos(t * tau * 5))
    ]]
  };
  const cutouts = new Map();

  function cutoutImage(name, url = '/assets/motion-trail/' + name + '.webp') {
    if (!cutouts.has(name)) {
      const image = new Image();
      image.addEventListener('load', () => {
        const stage = document.getElementById('tpl-modal-preview-stage');
        const effect = stage?.querySelector('.motion-template-effect');
        const state = window.topCustomizerState;
        if (effect && state?.currentTpl?.id === id && !state.isPlaying) {
          window.MotionTemplateEffects?.step(stage, id, Number(effect.dataset.time || 0));
        }
      });
      cutouts.set(name, image);
      image.src = url;
    }
    const image = cutouts.get(name);
    return image.complete && image.naturalWidth ? image : null;
  }

  const humanCutouts = {
    '2D cutout runner': ['runner-cutout', 1.83],
    'Runner cutout · angled': ['runner-three-quarter', 1.83],
    'Walking cutout': ['walking-cutout', 1.08],
    'Samba dance cutout': ['samba-cutout', .38]
  };
  const runnerFrames = new WeakMap();
  function runnerFrame(atlas, frame) {
    if (!runnerFrames.has(atlas)) runnerFrames.set(atlas, []);
    const frames = runnerFrames.get(atlas);
    if (!frames[frame]) {
      const image = document.createElement('canvas');
      image.width = atlas.naturalWidth / 8;
      image.height = 128;
      image.getContext('2d').drawImage(atlas, frame % 8 * image.width, Math.floor(frame / 8) * 128, image.width, 128, 0, 0, image.width, 128);
      frames[frame] = image;
    }
    return frames[frame];
  }

  function draw(ctx, w, h, template, c, seconds, duration) {
    const now = clamp(seconds, 0, duration);
    const unit = Math.min(w, h * 1.5) * .23 * c.size / 100;
    const ground = h * c.ground / 100;
    const facing = c.direction === 'Right to left' ? -1 : 1;
    const radius = unit * .137;
    const stride = c.height / 100;
    const travel = Math.min(w * c.travel / 100, Math.max(0, w - unit * 1.1));
    const pair = c.scene === 'Bouncing pair';
    const isVideo = c.scene === 'Video footage';
    const photo = photoScenes[c.scene];
    const cutout = photo || cutoutScenes[c.scene];
    const cutoutRunner = humanCutouts[c.scene];
    const sprite = photo ? cutoutImage(photo[0], '/assets/motion-trail/photos/' + photo[0] + '.png')
      : cutoutRunner || cutout ? cutoutImage(cutoutRunner ? cutoutRunner[0] : cutout[0]) : null;
    const isRunner = !cutout && !isVideo && c.scene !== 'Bouncing ball' && !pair;
    const walk = c.scene === 'Walk cycle';
    const sprint = c.scene === 'Sprint';
    const jump = c.scene === 'Running jump';
    const sources = window.MotionTrailSources;

    const custom = c.trajectory === 'Custom path';
    const anchors = pathPoints(c, w, h);

    function pose(time, lane) {
      const progress = clamp(time * c.speed / Math.max(.1, duration));
      const p = time * c.speed + .21 + lane * .22;
      const [routeX, routeY] = custom ? curve(anchors, progress) : [w / 2 + facing * (progress - .5) * travel, ground];
      const photoInset = photo && !custom && sprite ? Math.min(w / 2, unit * photo[1] * sprite.width / sprite.height / 2) : 0;
      const x = (photoInset ? clamp(routeX, photoInset, w - photoInset) : routeX) + (pair ? facing * (lane ? -.035 : .035) * w : 0);
      const floor = routeY - lane * h * .20;
      if (cutout) {
        const [height, rotation, squash = 1, drift = 0] = cutout[2](progress, time * c.speed);
        const lift = height * unit * stride;
        const groundOffset = photo ? .45 : cutout[0] === 'skateboard' ? 60 / 256 : .37;
        return { x: x + facing * drift * unit, y: floor - unit * cutout[1] * groundOffset - lift, floor, lift, rotation, squash };
      }
      if (isRunner) {
        const arc = jump ? clamp((progress - .23) / .55) : 0;
        const lift = 4 * arc * (1 - arc) * unit * .85 * stride;
        return { x, y: floor - unit * .93 - lift, floor, lift,
          phase: jump && arc > 0 && arc < 1 ? .23 + arc * .15 : cycle(p * (cutoutRunner?.[1] ?? (walk ? 1.18 : sprint ? 3.1 : 1.83))) };
      }
      const u = cycle(p * (lane ? 1.52 : 1.32));
      const lift = 4 * u * (1-u) * unit * .96 * stride;
      const squash = Math.max(0, 1 - Math.min(u, 1-u) * 11);
      return { x, y: floor - radius * (1 - squash * .35) - lift, floor, squash };
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    const paper = c.background === 'Paper';
    if (c.background !== 'Transparent') {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, paper ? '#f7f3ea' : c.backgroundColor);
      bg.addColorStop(1, paper ? '#e0e5e9' : c.backgroundBottom);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      if (c.background === 'Image' && c.backdropImage && c.backdropImage !== 'image') {
        const photo = cutoutImage(c.backdropImage, c.backdropImage);
        if (photo) {
          const scale = Math.max(w / photo.width, h / photo.height);
          ctx.drawImage(photo, (w - photo.width * scale) / 2, (h - photo.height * scale) / 2, photo.width * scale, photo.height * scale);
        }
      }
      if (c.backdropShade > 0) {
        ctx.fillStyle = 'rgba(0,0,0,' + c.backdropShade / 100 + ')';
        ctx.fillRect(0, 0, w, h);
      }
      if (c.floorLine === 'Visible' && c.background !== 'Image') {
        ctx.fillStyle = paper ? '#9cacc41f' : '#8bb8fe12';
        ctx.fillRect(0, ground, w, h-ground);
        stroke(ctx, [[0, ground], [w, ground]], paper ? '#98abc04d' : '#a8caff30', Math.max(1, h*.002));
      }
    }

    let footage;
    const videoTime = time => c.videoStart + time * c.speed;
    function sample(time, opacity, tint, current) {
      if (isVideo) {
        const image = current ? footage?.current : footage?.exact(videoTime(time));
        if (!image) return;
        const size = Math.min(w / image.width, h / image.height) * .8 * c.size / 100;
        const width = image.width * size, height = image.height * size;
        const position = custom ? curve(anchors, clamp(time * c.speed / Math.max(.1, duration))) : [w / 2, h / 2];
        const offset = facing * (time - now) / Math.max(.1, duration) * c.videoSpread / 100 * w * 2;
        ctx.save();
        ctx.globalAlpha *= opacity * (current ? c.videoOpacity / 100 : 1);
        sources.drawTinted(ctx, image, position[0] - width / 2 + offset, position[1] - height / 2, width, height, tint);
        ctx.restore();
        return;
      }
      for (let lane = pair ? 1 : 0; lane >= 0; lane--) {
        const p = pose(time, lane);
        ctx.save();
        ctx.globalAlpha *= opacity;
        if (current && c.shadow === 'On') {
          const height = (isRunner || cutout) ? p.lift : p.floor - p.y - radius;
          const altitude = clamp(height / (unit * stride));
          ellipse(ctx, p.x, p.floor + 2, unit * (.21 + altitude * .12), unit * .034, 'rgba(0,0,0,' + (.36 - altitude * .22) + ')');
        }
        if (cutout) {
          if (sprite) {
            const size = unit * cutout[1];
            ctx.translate(p.x, p.y);
            ctx.scale(facing, 1);
            ctx.rotate(p.rotation);
            ctx.scale(1, p.squash);
            const width = photo ? size * sprite.width / sprite.height : size;
            sources.drawTinted(ctx, sprite, -width / 2, -size / 2, width, size, tint);
          }
        } else if (cutoutRunner && sprite) {
          const frame = Math.round(p.phase * 32) % 32;
          const size = unit / 112;
          ctx.translate(p.x, p.floor);
          ctx.scale(facing, 1);
          const image = runnerFrame(sprite, frame);
          sources.drawTinted(ctx, image, -image.width * size / 2, -120 * size, image.width * size, 128 * size, tint);
        } else if (isRunner) {
          const frame = sources?.character(walk ? 'Walk' : 'Run', p.phase, c.azimuth, c.elevation);
          if (frame) {
            ctx.translate(p.x, p.floor - p.lift);
            ctx.scale(facing, 1);
            sources.drawTinted(ctx, frame, -unit, -unit * 1.5, unit * 2, unit * 2, tint);
          } else runner(ctx, p.x, p.floor - p.lift, unit, p.phase, stride, facing, c.subjectColor, tint);
        } else {
          const color = lane ? c.secondColor : c.subjectColor;
          const frame = sources?.sphere(color, c.azimuth, c.elevation);
          if (frame) {
            const width = 2 * radius / .86 * (1 + p.squash * .28);
            const height = 2 * radius / .86 * (1 - p.squash * .35);
            sources.drawTinted(ctx, frame, p.x-width/2, p.y-height/2, width, height, tint);
          } else ball(ctx, p.x, p.y, radius, p.squash, color, tint);
        }
        ctx.restore();
      }
    }

    if (!isVideo && c.path === 'On') {
      ctx.save();
      ctx.globalAlpha *= .55;
      ctx.setLineDash([h*.013, h*.013]);
      for (let lane = pair ? 1 : 0; lane >= 0; lane--) {
        const points = Array.from({ length: 100 }, (_, i) => {
          const { x, y } = pose(duration * i / 99, lane);
          return [x, y];
        });
        stroke(ctx, points, lane ? c.futureColor : c.pastColor, Math.max(1, h * .003));
      }
      ctx.restore();
    }

    const ghosts = [];
    for (const [side, sign, count, opacity, tint] of [
      ['Past', -1, c.pastCount, c.pastOpacity, c.pastColor],
      ['Future', 1, c.futureCount, c.futureOpacity, c.futureColor]
    ]) {
      if (c.trail !== side && c.trail !== 'Past and future') continue;
      for (let i = 1; i <= count; i++) {
        const time = now + sign * c.spacing * i;
        if (time < 0 || time > duration) continue;
        const linear = 1 - (i-1) / count;
        const fade = c.falloff === 'Even' ? 1 : c.falloff === 'Linear' ? linear : linear ** 2;
        ghosts.push({ i, time, opacity: opacity / 100 * fade, tint });
      }
    }
    ghosts.sort((a, b) => b.i - a.i);
    if (isVideo && c.video && sources) {
      footage = sources.videoFrames(c.video, videoTime(now), ghosts.map(ghost => videoTime(ghost.time)));
    }
    if (isVideo && (!c.video || footage?.failed)) {
      ctx.fillStyle = paper ? '#30384b' : '#d9e0ef';
      ctx.textAlign = 'center';
      ctx.font = '500 ' + Math.max(13, h * .038) + 'px system-ui, sans-serif';
      ctx.fillText(c.video ? 'This video could not be decoded' : 'Upload a source video to see its motion trail', w/2, h/2);
    }
    for (const ghost of ghosts) sample(ghost.time, ghost.opacity, c.ghostColor === 'Tinted' ? ghost.tint : '', false);
    if (c.subject === 'Visible') sample(now, 1, '', true);
    ctx.restore();
  }

  const pathKeys = ['start', 'bend', 'end'];
  function pathPoints(c, width, height) {
    return pathKeys.map(key => [width * c[key + 'X'] / 100, height * c[key + 'Y'] / 100]);
  }

  function curve(points, time) {
    const inverse = 1 - time;
    return [0, 1].map(axis => inverse ** 2 * points[0][axis] + 2 * inverse * time * points[1][axis] + time ** 2 * points[2][axis]);
  }

  function editPath(host, canvas, c, update) {
    const ctx = canvas.getContext('2d');
    const points = pathPoints(c, canvas.width, canvas.height);
    const radius = canvas.height * .014;
    ctx.save();
    ctx.setLineDash([radius, radius]);
    stroke(ctx, points, '#cbb5ffb0', 2);
    ctx.setLineDash([]);
    stroke(ctx, Array.from({length: 51}, (_, i) => curve(points, i / 50)), '#b38af8', 3);
    for (const [x, y] of points) {
      ellipse(ctx, x, y, radius + 2, radius + 2, '#503080');
      ellipse(ctx, x, y, radius, radius, '#fff');
    }
    ctx.restore();
    if (host.motionTrailPathCanvas === canvas) return;
    host.motionTrailPathCanvas = canvas;
    host.motionTrailPathListeners?.abort();
    const listeners = new AbortController();
    host.motionTrailPathListeners = listeners;
    const capture = {capture: true, signal: listeners.signal};
    let active;
    let latest;
    const position = event => {
      const rect = canvas.getBoundingClientRect();
      return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
    };
    host.addEventListener('pointerdown', event => {
      const values = canvas.motionTrailPathSettings;
      if (!canvas.isConnected || !values || !window.topCustomizerState?.is3DMode || window.topCustomizerState.isPlaying || event.button !== 0) return;
      const p = position(event);
      const rect = canvas.getBoundingClientRect();
      const index = pathPoints(values, rect.width, rect.height).findIndex(([x, y]) =>
        Math.hypot(x - p[0] * rect.width, y - p[1] * rect.height) < 19);
      if (index < 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      active = {id: event.pointerId, key: pathKeys[index]};
      host.setPointerCapture(event.pointerId);
    }, capture);
    host.addEventListener('pointermove', event => {
      if (active?.id !== event.pointerId) return;
      event.stopImmediatePropagation();
      const [x, y] = position(event).map(value => Math.round(clamp(value) * 100));
      latest = {[active.key + 'X']: x, [active.key + 'Y']: y};
      update(latest);
    }, capture);
    const finish = event => {
      if (active?.id !== event.pointerId) return;
      active = null;
      if (latest) update(latest, true);
      latest = null;
    };
    host.addEventListener('lostpointercapture', finish, {signal: listeners.signal});
    host.addEventListener('pointerup', finish, capture);
    host.addEventListener('pointercancel', finish, capture);
  }

  window.EditorialMotionTrail = { fields, draw, editPath };
})();
