(() => {
  'use strict';

  const titles = 'cinematic-title-flythrough';
  const cards = 'cinematic-card-flythrough';
  const base = '/assets/cinematic-flythrough/';
  const range = (key, label, min, max, step, initial) => [key, label, min, max, step, initial];
  const styles = {
    Modern: ['#161b22', '#080a0f', '#f2f4f6', '800', 'DejaVu Sans, Arial, sans-serif'],
    Antiquity: ['#c1a47e', '#534534', '#fff1d6', '600', 'Georgia, serif'],
    Editorial: ['#f4efe6', '#bbb4a6', '#222122', '700', 'Georgia, serif'],
    'Deep Space': ['#243954', '#050a16', '#dceafe', '500', 'Georgia, serif']
  };
  const camera = [
    ['travelMode', 'Camera movement', ['Forward', 'Horizontal glide', 'Vertical glide']],
    range('travel', 'Travel distance', .1, 1.5, .01, 1),
    range('spacing', 'Depth spacing', .55, 2, .01, 1),
    range('holdAt', 'Hold position (%)', 10, 90, 1, 48),
    range('holdTime', 'Hold duration (%)', 0, 40, 1, 9),
    ...['Start', 'Bend', 'End'].flatMap((label, i) => [
      range('wayX' + i, label + ' horizontal', -100, 100, 1, [0, 32, -15][i]),
      range('wayY' + i, label + ' vertical', -100, 100, 1, [0, -12, 0][i])
    ])
  ];
  const look = [
    ['lookStyle', 'Style', Object.keys(styles)],
    ['atmosphere', 'Backdrop', ['Style backdrop', 'Clouds', 'Solid', 'Gradient', 'Image', 'Transparent']],
    ['solidColor', 'Backdrop color', '#121722'],
    ['backgroundEnd', 'Gradient end color', '#53627a'],
    ['backgroundImage', 'Background image', 'image'],
    ['outlineColor', 'Outline color', '#d8dfeb'],
    range('outlineWidth', 'Outline width', 0, 12, .25, 1),
    range('rounding', 'Card corner radius (%)', 0, 25, 1, 2),
    range('shadow', 'Card shadow', 0, 1, .05, .4),
    range('extrusion', 'Text depth', 0, 12, 1, 3),
    range('haze', 'Distance haze', 0, 1, .01, .35),
    range('stars', 'Stars', 0, 1, .01, .12)
  ];
  const fields = {
    [titles]: [
      ['layout', 'Layout', ['Spatial Flythrough', 'Flat Track']],
      ...['THE LONG VIEW', 'A SHIFT IN SCALE', 'BEYOND THE HORIZON', '', ''].map((text, i) =>
        ['title' + i, 'Title ' + (i + 1), 'text', null, null, text]),
      ['titleImage', 'Optional image', 'image'],
      range('titleSize', 'Title size', .55, 1.6, .01, 1),
      ...Array.from({length: 4}, (_, i) => ['card' + i, 'Media ' + (i + 1), 'image']),
      ...['THE COLLECTION', '', '', '', ''].map((value, i) => ['title' + i, 'Title ' + (i + 1), 'text', null, null, value]),
      range('titleSize', 'Title size', .55, 1.6, .01, 1),
      ...camera, ...look
    ],
    [cards]: [
      range('cardCount', 'Number of cards', 2, 12, 1, 12),
      ['cardOrder', 'Card order', 'text', null, null, '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12'],
      range('cardSize', 'Card size', .45, 1.55, .01, 1),
      range('laneWidth', 'Space between sides', .55, 1.7, .01, 1),
      ...Array.from({length: 12}, (_, i) => ['card' + i, 'Replace card ' + (i + 1), 'image']),
      ...['THE COLLECTION', '', '', '', ''].map((value, i) => ['title' + i, 'Title ' + (i + 1), 'text', null, null, value]),
      range('titleSize', 'Title size', .55, 1.6, .01, 1),
      ...camera, ...look
    ]
  };
  const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
  const cache = new Map();
  const load = (src, id) => {
    if (!cache.has(src)) {
      const img = new Image();
      img.onload = () => {
        const state = window.topCustomizerState;
        const host = document.getElementById('tpl-modal-preview-stage');
        const root = host?.querySelector('.motion-template-effect');
        if (state?.currentTpl?.id === id && !state.isPlaying && root) {
          window.MotionTemplateEffects.step(host, id, Number(root.dataset.time || 0));
        }
      };
      img.src = src;
      cache.set(src, img);
    }
    const img = cache.get(src);
    return img.naturalWidth ? img : null;
  };

  function cover(ctx, img, x, y, w, h) {
    const scale = Math.max(w / img.width, h / img.height);
    const sw = w / scale, sh = h / scale;
    ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
  }

  function progress(t, at, hold) {
    const start = at * (1 - hold);
    return clamp((t - clamp(t - start, 0, hold)) / (1 - hold));
  }

  function cameraPath(c, t) {
    const v = 1 - t;
    return ['X', 'Y'].map(axis =>
      (v * v * c['way' + axis + '0'] + 2 * v * t * c['way' + axis + '1'] + t * t * c['way' + axis + '2']) / 100);
  }

  function backdrop(ctx, w, h, c, tpl, style, cam) {
    if (c.atmosphere === 'Transparent') return;
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, c.atmosphere === 'Gradient' ? c.solidColor : style[0]);
    fill.addColorStop(1, c.atmosphere === 'Gradient' ? c.backgroundEnd : style[1]);
    ctx.fillStyle = c.atmosphere === 'Solid' ? c.solidColor : fill;
    ctx.fillRect(0, 0, w, h);
    if (c.atmosphere === 'Image' && c.backgroundImage !== 'image') {
      const img = load(c.backgroundImage, tpl.id);
      if (img) cover(ctx, img, 0, 0, w, h);
    }
    const clouds = c.atmosphere === 'Clouds' || (c.atmosphere === 'Style backdrop' && ['Modern', 'Deep Space'].includes(c.lookStyle));
    const plate = clouds && load(base + 'atmosphere.webp', tpl.id);
    if (plate) {
      ctx.save();
      ctx.globalAlpha = .8;
      cover(ctx, plate, -w * (.04 + cam[0] * .02), -h * (.04 + cam[1] * .02), w * 1.08, h * 1.08);
      ctx.restore();
    }
    if (c.stars && c.atmosphere !== 'Solid' && c.lookStyle !== 'Editorial' && c.lookStyle !== 'Antiquity') {
      ctx.save();
      ctx.fillStyle = '#d8e8ff';
      for (let i = 1; i < 110; i++) {
        const x = (i * .618033 + 1 - cam[0] * .024) % 1;
        const y = (i * .381966 + 1 - cam[1] * .024) % 1;
        ctx.globalAlpha = c.stars * (.23 + i % 7 / 10);
        ctx.fillRect(x * w, y * h, Math.max(1, w / 970), Math.max(1, w / 970));
      }
      ctx.restore();
    }
  }

  function label(ctx, text, x, y, width, c, style) {
    const font = ' ' + style[4];
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = style[3] + ' ' + width * .155 * c.titleSize + 'px' + font;
    if (c.lookStyle === 'Antiquity') {
      ctx.fillStyle = '#2c231a';
      ctx.fillText(text, x, y + width * .004, width);
    }
    ctx.fillStyle = '#171822';
    for (let i = c.extrusion; i > 0; i--) ctx.fillText(text, x + i * width * .0015, y + i * width * .0015, width);
    if (c.outlineWidth > 0) {
      ctx.strokeStyle = c.outlineColor;
      ctx.lineWidth = c.outlineWidth * width / 500;
      ctx.strokeText(text, x, y, width);
    }
    ctx.fillStyle = style[2];
    ctx.fillText(text, x, y, width);
  }

  function draw(ctx, w, h, tpl, c, seconds, duration) {
    const t = progress(clamp(seconds / Math.max(.1, duration)), c.holdAt / 100, c.holdTime / 100);
    const cam = cameraPath(c, t);
    const style = styles[c.lookStyle] || styles.Modern;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    backdrop(ctx, w, h, c, tpl, style, cam);
    const isCards = tpl.id === cards;
    const customImage = c.titleImage && c.titleImage !== 'image' && load(c.titleImage, tpl.id);
    const words = Array.from({length: 5}, (_, i) => c['title' + i]).filter(Boolean);
    if (!isCards && c.layout === 'Flat Track') {
      const vertical = c.travelMode === 'Vertical glide';
      const pitch = (vertical ? h : w) * c.spacing;
      const items = words.map(text => ({text}));
      for (let i = 0; i < 4; i++) {
        const src = c['card' + i];
        if (src && src !== 'image') items.push({src});
      }
      if (!items.length && customImage) items.push({src:c.titleImage});
      items.forEach(({text, src}, i) => {
        const offset = (i - t * Math.max(0, items.length - 1) * c.travel) * pitch;
        const x = w * (.5 + cam[0] * .14) + (vertical ? 0 : offset);
        const y = h * (.5 + cam[1] * .14) + (vertical ? offset : 0);
        if (src) {
          const image = load(src, tpl.id);
          if (image) cover(ctx, image, x - w * .28, y - h * .29, w * .56, h * .58);
          return;
        }
        if (customImage && i === 0) cover(ctx, customImage, x - w * .16, y + h * .095, w * .32, h * .3);
        label(ctx, text, x, y, w * .72, c, style);
      });
      ctx.restore();
      return;
    }
    const order = [...new Set([
      ...String(c.cardOrder).split(',').map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 12),
      ...Array.from({length: 12}, (_, i) => i + 1)
    ])].slice(0, isCards ? c.cardCount : 4);
    const layers = c.flyLayers || {};
    const objects = order.flatMap((number, i) => {
      const src = c['card' + (number - 1)];
      if (!isCards && (!src || src === 'image')) return [];
      return [{key: 'card' + (number - 1), src: src && src !== 'image' ? src : base + 'card-' + number + '.webp',
        x: (i % 2 ? 1 : -1) * (2.25 + .2 * (i % 3)) * (c.laneWidth || 1),
        y: ((i % 5) - 2) * .42, z: 4.6 + i * 1.65 * c.spacing, yaw: i % 2 ? -.34 : .34}];
    });
    for (let i = 0; i < 5; i++) {
      if (c['title' + i]) objects.push({key: 'title' + i, text: c['title' + i], x: i ? (i % 2 ? 1 : -1) * 1.1 : 0,
        y: i ? (i % 2 ? -.85 : .9) : -.18, z: 3.9 + i * (isCards ? 4 : 3.2) * c.spacing, yaw: 0});
    }
    if (customImage) objects.push({key:'titleImage', src:c.titleImage, x:0, y:1.15, z:4.6, yaw:0});
    const composed = objects.flatMap(object => {
      const layer = layers[object.key] || {};
      const pose = {...object, ...layer};
      return (layer.hidden ? [] : [pose]).concat((layer.copies || []).map((copy, i) => ({
        ...pose, ...copy, key: object.key + ':' + i, copies: undefined
      })).filter(copy => !copy.hidden));
    }).sort((a, b) => b.z - a.z);
    const end = Math.max(3.9, ...composed.map(object => object.z));
    const defaultCamera = [
      cam[0] * 1.7 + (c.travelMode === 'Horizontal glide' ? (2 * t - 1) * 4 * c.travel : 0),
      cam[1] * .9 + (c.travelMode === 'Vertical glide' ? (2 * t - 1) * 2.4 * c.travel : 0),
      c.travelMode === 'Forward' ? t * (end - 3.9) * c.travel : 0
    ];
    const [cx, cy, advance] = c.liveCamera || cameraAt(c.flyKeys, seconds, defaultCamera);
    const focal = Math.min(w * .84, h * 1.5) * (c.inspectZoom || 1);
    const hits = [];
    for (const object of composed) {
      const z = object.z - advance;
      if (z <= .35) continue;
      const scale = focal / z;
      const x = w / 2 + (object.x - cx) * scale;
      const y = h / 2 + (object.y - cy) * scale;
      const width = (object.src ? scale * 2.55 * (c.cardSize || 1) : Math.min(w * .94, scale * 3.6)) * (object.size ?? 1);
      const height = width * (object.src ? .61 : .21);
      if (x + width < 0 || x - width > w || y + height < 0 || y - height > h) continue;
      ctx.save();
      ctx.globalAlpha = (object.opacity ?? 1) * clamp((z - .35) / .85) * (1 - c.haze * clamp((z - 3) / 15));
      ctx.translate(x, y);
      ctx.rotate(object.roll || 0);
      ctx.transform(Math.cos(object.yaw), Math.sin(object.yaw) * .32, 0, 1, 0, 0);
      if (object.src) {
        const image = load(object.src, tpl.id);
        if (image) {
          ctx.beginPath();
          ctx.roundRect(-width / 2, -height / 2, width, height, Math.min(height / 2, width * c.rounding / 100));
          ctx.shadowBlur = c.shadow * width * .07;
          ctx.shadowColor = '#000a';
          ctx.fillStyle = '#15161c';
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.save();
          ctx.clip();
          cover(ctx, image, -width / 2, -height / 2, width, height);
          ctx.restore();
          if (c.outlineWidth > 0) {
            ctx.strokeStyle = c.outlineColor;
            ctx.lineWidth = c.outlineWidth * width / 350;
            ctx.stroke();
          }
        }
      } else {
        label(ctx, object.text, 0, 0, width, c, style);
      }
      if (c.selectedLayer === object.key) {
        ctx.strokeStyle = '#b79bff';
        ctx.lineWidth = 2;
        ctx.strokeRect(-width / 2, -height / 2, width, height);
      }
      ctx.restore();
      hits.push({object, x, y, width, height});
    }
    ctx.restore();
    return {hits, camera: [cx, cy, advance]};
  }

  function cameraAt(keys, time, fallback) {
    if (!keys?.length) return fallback;
    const next = keys.findIndex(key => key.time >= time);
    if (next === 0) return keys[0].pose;
    if (next < 0) return keys[keys.length - 1].pose;
    const a = keys[next - 1], b = keys[next];
    const t = clamp((time - a.time) / Math.max(.001, b.time - a.time));
    const smooth = t * t * (3 - 2 * t);
    return a.pose.map((value, i) => value + (b.pose[i] - value) * smooth);
  }

  window.EditorialFlythrough = {fields, draw, cameraPath, styles};
})();
