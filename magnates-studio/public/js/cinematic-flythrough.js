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
    ['atmosphere', 'Backdrop', ['Style backdrop', 'Clouds', 'Solid', 'Transparent']],
    ['solidColor', 'Backdrop color', '#121722'],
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
      ...camera, ...look
    ],
    [cards]: [
      range('cardCount', 'Number of cards', 2, 12, 1, 12),
      ['cardOrder', 'Card order', 'text', null, null, '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12'],
      range('cardSize', 'Card size', .45, 1.55, .01, 1),
      range('laneWidth', 'Space between sides', .55, 1.7, .01, 1),
      ...Array.from({length: 12}, (_, i) => ['card' + i, 'Replace card ' + (i + 1), 'image']),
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
    fill.addColorStop(0, style[0]);
    fill.addColorStop(1, style[1]);
    ctx.fillStyle = c.atmosphere === 'Solid' ? c.solidColor : fill;
    ctx.fillRect(0, 0, w, h);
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
    const words = isCards ? [] : Array.from({length: 5}, (_, i) => c['title' + i]).filter(Boolean);
    if (!isCards && c.layout === 'Flat Track') {
      const vertical = c.travelMode === 'Vertical glide';
      const pitch = (vertical ? h : w) * c.spacing;
      words.forEach((text, i) => {
        const offset = (i - t * Math.max(0, words.length - 1) * c.travel) * pitch;
        const x = w * (.5 + cam[0] * .14) + (vertical ? 0 : offset);
        const y = h * (.5 + cam[1] * .14) + (vertical ? offset : 0);
        if (customImage && i === 0) cover(ctx, customImage, x - w * .16, y + h * .095, w * .32, h * .3);
        label(ctx, text, x, y, w * .72, c, style);
      });
      ctx.restore();
      return;
    }
    const order = isCards ? [...new Set([
      ...String(c.cardOrder).split(',').map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 12),
      ...Array.from({length: 12}, (_, i) => i + 1)
    ])].slice(0, c.cardCount) : words;
    const depth = (isCards ? 1.55 : 2.7) * c.spacing;
    const advance = c.travelMode === 'Forward' ? t * Math.max(1, order.length - 1) * depth * c.travel : 0;
    const cx = cam[0] * 1.7 + (c.travelMode === 'Horizontal glide' ? (2 * t - 1) * 4 * c.travel : 0);
    const cy = cam[1] * .9 + (c.travelMode === 'Vertical glide' ? (2 * t - 1) * 2.4 * c.travel : 0);
    const focal = Math.min(w * .84, h * 1.5);
    for (let i = order.length - 1; i >= 0; i--) {
      const side = i % 2 ? 1 : -1;
      const z = 3.9 + i * depth - advance;
      if (z <= .35) continue;
      const scale = focal / z;
      const lane = isCards ? side * (2.1 + .24 * (i % 3)) * c.laneWidth : (i ? side * 1.45 : 0);
      const x = w / 2 + (lane - cx) * scale;
      const titleOffset = i === 0 ? 0 : (i % 2 ? -1.18 : 1.18);
      const y = h / 2 + ((isCards ? ((i % 5) - 2) * .40 : titleOffset) - cy) * scale;
      const width = isCards ? scale * 2.9 * c.cardSize : Math.min(w * .94, scale * 3.6);
      ctx.save();
      ctx.globalAlpha = clamp((z - .35) / .85) * (1 - c.haze * clamp((z - 3) / 15));
      if (isCards) {
        const key = 'card' + (order[i] - 1);
        const image = load(c[key] && c[key] !== 'image' ? c[key] : base + 'card-' + order[i] + '.webp', tpl.id);
        const height = width * .61;
        if (image) {
          ctx.translate(x, y);
          ctx.transform(1, side * .07, 0, 1, 0, 0);
          cover(ctx, image, -width / 2, -height / 2, width, height);
          ctx.strokeStyle = '#ffffff40';
          ctx.lineWidth = Math.max(.6, width / 450);
          ctx.strokeRect(-width / 2, -height / 2, width, height);
        }
      } else {
        if (customImage && i === 0) cover(ctx, customImage, x - width * .22, y + width * .11, width * .44, width * .23);
        ctx.globalAlpha *= clamp(z / 1.7);
        label(ctx, order[i], x, y, width, c, style);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  window.EditorialFlythrough = {fields, draw, cameraPath, styles};
})();
