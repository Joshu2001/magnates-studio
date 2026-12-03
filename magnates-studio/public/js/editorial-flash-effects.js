(() => {
  const base = '/assets/editorial-motion/';
  const fields = {
    'fast-cut-montage': [
      ['preset', 'Shot preset', ['Editorial', 'Classic montage']],
      ['target', 'Center target', ['On', 'Off']],
      ['targetOpacity', 'Target opacity', 0, 1, .05, .55],
      ...Array.from({length: 8}, (_, i) => [`image${i + 1}`, `Replace shot ${i + 1}`, 'image', null, null, '']),
      ['pacing', 'Cut pacing', ['Steady', 'Slow to fast', 'Fast to slow', 'Pulse']],
      ['shotCount', 'Number of shots', 3, 8, 1, 5],
      ...Array.from({length: 8}, (_, index) => [`shot${index + 1}`, `Shot ${index + 1} hold`, .2, 2, .05, 1]),
      ['flashWidth', 'Flash length', .02, .3, .01, .09],
      ['flashOffset', 'Flash offset', -.2, .2, .01, 0],
      ['speed', 'Pace', .5, 2, .05, 1],
      ['flashIntensity', 'Flash intensity', 0, 1, .01, .52],
      ['flashColor', 'Flash color', '#fff4dc'],
      ['motion', 'Shot motion', ['Still', 'Push in', 'Pull back', 'Alternating', 'Snap and settle', 'Whip pan', 'Handheld shake']],
      ['zoom', 'Camera movement', 0, .18, .01, .08]
    ],
    'flash-frame': [
      ['scenario', 'Scenario', ['Original scenes', 'Night encounter']],
      ['rate', 'Playback speed (negative reverses)', -2, 2, .05, 1],
      ['foreground', 'Replace encounter cutout', 'image', null, null, ''],
      ['firstImage', 'Replace opening shot', 'image', null, null, ''],
      ['secondImage', 'Replace closing shot', 'image', null, null, ''],
      ['cutAt', 'Flash position', .1, .9, .01, .5],
      ['transition', 'Flash transition', ['White flash', 'Black flash', 'Warm film flash', 'Exposure pulse']],
      ['intensity', 'Flash intensity', 0, 1, .01, .88],
      ['duration', 'Flash duration', .04, .5, .01, .2],
      ['color', 'Flash tint', '#fff5df'],
      ['direction', 'Scene direction', ['Rain to celebration', 'Celebration to rain']],
      ['motion', 'Scene transition', ['Hard cut', 'Cross dissolve', 'Soft wipe', 'Zoom in', 'Zoom out']],
      ['grainStyle', 'Backdrop texture', ['Off', 'Fine grain', 'Coarse grain'], null, null, 'Fine grain'],
      ['grain', 'Film grain intensity', 0, 1, .01, .28]
    ],
    'impact-zoom': [
      ['scene', 'Impact scene', ['Water', 'Person over water']],
      ['person', 'Replace foreground cutout', 'image', null, null, ''],
      ['depth', 'Water depth motion', 0, 1, .01, .28],
      ['flow', 'Water flow speed', 0, 2, .05, .45],
      ['decay', 'Ripple decay', .2, 5, .1, 2.1],
      ['image', 'Replace impact image', 'image', null, null, ''],
      ['intensity', 'Impact intensity', 0, 1, .01, .72],
      ['scale', 'Zoom scale', 1, 2.6, .02, 1.42],
      ['impactAt', 'Impact point', .1, .8, .01, .42],
      ['motion', 'Impact motion', ['Ripple', 'Ripple and settle', 'Double ripple']],
      ['rippleSpeed', 'Ripple speed', .05, 2.5, .05, .3],
      ['rippleWidth', 'Ripple width', .005, .08, .005, .025],
      ['focusX', 'Focus X', 0, 100, 1, 50],
      ['focusY', 'Focus Y', 0, 100, 1, 48],
      ['tint', 'Ripple tint', '#d4f5ff']
    ]
  };
  const clamp = n => Math.max(0, Math.min(1, n));
  const smooth = n => { n = clamp(n); return n * n * (3 - 2 * n); };
  const imageCache = new Map();
  function image(src) {
    if (!imageCache.has(src)) {
      const img = new Image();
      img.src = src;
      imageCache.set(src, img);
    }
    return imageCache.get(src);
  }
  function plate(ctx, src, w, h, opts = {}) {
    const img = image(src);
    if (!img.naturalWidth) return false;
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * (opts.scale || 1);
    const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
    const x = (w - dw) / 2 + (opts.x || 0), y = (h - dh) / 2 + (opts.y || 0);
    ctx.drawImage(img, x, y, dw, dh);
    return true;
  }
  function draw(ctx, width, height, template, c, time, duration) {
    const id = template?.id;
    const t = clamp(time / Math.max(.001, duration));
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, width, height); ctx.clip();
    ctx.fillStyle = '#090b10'; ctx.fillRect(0, 0, width, height);
    if (id === 'fast-cut-montage') {
      const shots = c.preset === 'Classic montage' ? ['/tokyo_1987_cinematic.jpg', '/boardroom_scene_hd.jpg', '/cinematic_split_scene.jpg', '/cctv_surveillance_scene.jpg'] : [base + 'rain-street.webp', base + 'celebration.webp', '/boardroom_scene_hd.jpg', base + 'rain-street.webp', base + 'celebration.webp'];
      const count = Math.max(3, Math.min(8, Math.round(c.shotCount || 5)));
      const pace = c.pacing || 'Steady';
      const raw = Array.from({length: count}, (_, i) => pace === 'Slow to fast' ? 1.7 - .9 * i / Math.max(1, count - 1)
        : pace === 'Fast to slow' ? .8 + .9 * i / Math.max(1, count - 1)
          : pace === 'Pulse' ? (i % 2 ? .78 : 1.45) : 1);
      raw.forEach((weight, index) => { raw[index] = weight * (c[`shot${index + 1}`] ?? 1); });
      const total = raw.reduce((a, b) => a + b, 0);
      const local = Math.min(.999999, t ** (1 / (c.speed || 1))) * total;
      let index = 0, start = 0;
      for (; index < count - 1 && local >= start + raw[index]; index++) start += raw[index];
      const shotT = clamp((local - start) / raw[index]);
      const src = c[`image${index + 1}`] || shots[index % shots.length];
      const motion = c.motion;
      const amount = c.zoom ?? .08;
      const pull = motion === 'Pull back' || motion === 'Alternating' && index % 2;
      const zoom = motion === 'Still' ? 0 : amount * (motion === 'Snap and settle'
        ? Math.exp(-shotT * 8) : smooth(pull ? 1 - shotT : shotT));
      const whip = motion === 'Whip pan' ? Math.exp(-shotT * 9) * (index % 2 ? -1 : 1) : 0;
      const shake = motion === 'Handheld shake' ? Math.sin(time * 47) : 0;
      plate(ctx, src, width, height, {scale: 1 + zoom + amount * (Math.abs(whip) + .4 * Math.abs(shake)), x: width * amount * (whip + shake * .4) * .4});
      const flashDistance = Math.abs(shotT - c.flashOffset);
      const cutPulse = Math.max(0, 1 - Math.min(flashDistance, Math.abs(flashDistance - 1)) / c.flashWidth);
      if (cutPulse > 0) {
        ctx.globalAlpha = cutPulse * (c.flashIntensity || 0) * .7;
        ctx.fillStyle = c.flashColor || '#fff4dc'; ctx.fillRect(0, 0, width, height);
      }
      ctx.globalAlpha = 1;
      vignette(ctx, width, height, .35);
      if (c.target !== 'Off') {
        const x = width / 2, y = height / 2, r = height * .047;
        ctx.globalAlpha = c.targetOpacity ?? .55;
        ctx.strokeStyle = '#fff';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.moveTo(x - r * 1.25, y); ctx.lineTo(x + r * 1.25, y);
        ctx.moveTo(x, y - r * 1.25); ctx.lineTo(x, y + r * 1.25); ctx.stroke();
      }
    } else if (id === 'flash-frame') {
      const reverse = c.direction === 'Celebration to rain';
      const first = c.firstImage || (reverse ? base + 'celebration.webp' : base + 'rain-street.webp');
      const second = c.secondImage || (reverse ? base + 'rain-street.webp' : base + 'celebration.webp');
      const at = c.cutAt, half = Math.max(.02, (c.duration || .2) / 2);
      const rate = c.rate ?? 1;
      const clock = clamp(.5 + (t - .5) * rate);
      const d = (clock - at) / half;
      const encounter = c.scenario === 'Night encounter';
      const closing = encounter ? c.secondImage || '/tokyo_1987_cinematic.jpg' : second;
      const drawClosing = opts => {
        const opacity = ctx.globalAlpha;
        plate(ctx, closing, width, height, opts);
        if (encounter) plate(ctx, c.foreground || '/ceo_portrait_alpha_cutout.png', width, height, {scale: opts.scale, x: width * .12});
        ctx.globalAlpha = opacity;
      };
      if (c.motion === 'Cross dissolve') {
        plate(ctx, first, width, height, {scale: 1.035});
        ctx.globalAlpha = smooth(.5 + d * .5); drawClosing({scale: 1.035});
      } else if (c.motion === 'Soft wipe') {
        plate(ctx, first, width, height, {scale: 1.035});
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, width * smooth(.5 + d * .5), height); ctx.clip();
        drawClosing({scale: 1.035}); ctx.restore();
      } else {
        const bump = Math.max(0, 1 - Math.abs(d)) * .24;
        const scale = 1.035 + (c.motion === 'Zoom in' ? bump : c.motion === 'Zoom out' ? .24 - bump : 0);
        if (d < 0) plate(ctx, first, width, height, {scale});
        else drawClosing({scale});
      }
      const pulse = Math.pow(Math.max(0, 1 - Math.abs(d)), 1.25) * (c.intensity || 0);
      let color = c.transition === 'Black flash' ? '#050609' : c.transition === 'Warm film flash' ? '#ffc16a' : c.color || '#fff5df';
      if (c.transition === 'Exposure pulse') color = '#fff';
      ctx.globalAlpha = pulse * (c.transition === 'Exposure pulse' ? .48 : .82);
      ctx.fillStyle = color; ctx.fillRect(0, 0, width, height);
      if (c.grainStyle !== 'Off' && c.grain > 0) grain(ctx, width, height, time, c.grain, c.grainStyle === 'Coarse grain' ? .23 : .09);
    } else if (id === 'impact-zoom') {
      const source = c.image || base + 'water.webp';
      const elapsed = Math.max(0, t - c.impactAt);
      const hit = t >= c.impactAt ? Math.exp(-elapsed * 8) * c.intensity : 0;
      const zoomIn = smooth(clamp(t / c.impactAt));
      const settle = c.motion === 'Ripple and settle' ? Math.sin(elapsed * 12 * c.rippleSpeed) * hit * .035 : 0;
      const scale = 1.04 + zoomIn * (c.scale - 1) + settle;
      const focusX = width * c.focusX / 100, focusY = height * c.focusY / 100;
      const phase = elapsed * c.rippleSpeed;
      const rings = t < c.impactAt || c.intensity === 0 ? []
        : (c.motion === 'Double ripple' ? [phase, phase - .24] : [phase]).filter(ring => ring >= 0);
      if (rings.length || c.depth > 0) {
        distort(ctx, source, width, height, focusX, focusY, scale, rings, c, elapsed, time);
      } else {
        plate(ctx, source, width, height, {scale});
      }
      if (c.scene === 'Person over water') {
        plate(ctx, c.person || '/ceo_portrait_alpha_cutout.png', width, height, {
          scale: 1 + zoomIn * (c.scale - 1) * .6, y: height * .08 + settle * height
        });
      }
      vignette(ctx, width, height, .28);
    }
    ctx.restore();
  }
  function distort(ctx, src, w, h, cx, cy, scale, rings, c, elapsed, time) {
    const img = image(src);
    if (!img.naturalWidth) return;
    const fit = Math.max(w / img.naturalWidth, h / img.naturalHeight) * scale;
    const left = (w - img.naturalWidth * fit) / 2;
    const top = (h - img.naturalHeight * fit) / 2;
    const unit = Math.max(w, h);
    const tile = Math.ceil(unit / 92);
    const band = unit * c.rippleWidth;
    const strength = unit * .012 * c.intensity * Math.exp(-elapsed * (c.decay ?? 2.1));
    plate(ctx, src, w, h, {scale});
    for (let y = 0; y < h; y += tile) {
      for (let x = 0; x < w; x += tile) {
        const dx = x + tile / 2 - cx, dy = y + tile / 2 - cy;
        const distance = Math.hypot(dx, dy);
        let offset = 0;
        for (const ring of rings) {
          const wave = (distance - ring * unit * .82) / band;
          if (Math.abs(wave) < 2.8) offset += Math.sin(wave * 2.8) * Math.exp(-(wave ** 2)) * strength;
        }
        const flow = (c.depth ?? .28) * unit * .004 * (y / h) *
          Math.sin(y / h * 38 - time * (c.flow ?? .45) * (2 + y / h * 4));
        if (Math.abs(offset) + Math.abs(flow) < .12 || distance < 1) continue;
        const sx = (x - left + flow + offset * dx / distance) / fit;
        const sy = (y - top + offset * dy / distance) / fit;
        ctx.drawImage(img, sx, sy, (tile + 1) / fit, (tile + 1) / fit, x, y, tile + 1, tile + 1);
      }
    }
    ctx.save();
    ctx.globalAlpha = .16 * c.intensity * Math.exp(-elapsed * 3);
    ctx.strokeStyle = c.tint;
    ctx.lineWidth = Math.max(1, band * .12);
    for (const ring of rings) {
      ctx.beginPath();
      ctx.arc(cx, cy, ring * unit * .82, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  function vignette(ctx, w, h, strength) {
    const g = ctx.createRadialGradient(w / 2, h / 2, h * .2, w / 2, h / 2, w * .72);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  function grain(ctx, w, h, time, amount, size) {
    const step = Math.max(12, Math.round(w / 80));
    ctx.save(); ctx.globalAlpha = amount * .16; ctx.fillStyle = '#fff';
    let seed = Math.floor(time * 24) + 17;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    for (let i = 0; i < 180; i++) ctx.fillRect(rand() * w, rand() * h, step * size, step * size);
    ctx.restore();
  }
  window.EditorialFlash = {fields, draw};
})();
