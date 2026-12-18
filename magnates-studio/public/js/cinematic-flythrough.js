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
    ['travelMode', 'Camera movement', ['Forward', 'Left to right', 'Right to left', 'Bottom to top', 'Top to bottom', 'Horizontal glide', 'Vertical glide', 'Orbit sweep', 'Zoom burst', 'Custom path', 'Recorded path']],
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
    ['atmosphere', 'Backdrop', ['Style backdrop', 'Depth Parallax (3D)', 'Clouds', 'Nebula Horizon', 'Studio Grid', 'Aurora Mist', 'Anamorphic Flare', 'Noir Spotlight', 'Film Grain Vignette', 'Solid', 'Gradient', 'Image', 'Transparent']],
    ['solidColor', 'Backdrop color', '#121722'],
    ['backgroundEnd', 'Gradient end color', '#53627a'],
    ['backgroundImage', 'Background image', 'image'],
    ['backgroundFit', 'Image fit', ['Cover', 'Contain']],
    range('backgroundDepth', 'Background depth', -100, 100, 1, 0),
    range('backgroundParallax', 'Background parallax', 0, 2, .05, .45),
    ['fontFamily', 'Font family', ['Style default', 'Inter', 'Playfair Display', 'Space Mono', 'Georgia', 'Arial']],
    ['textColor', 'Text color', '#f2f4f6'],
    ['textTexture', 'Text texture', ['Brushed Steel', 'Warm Bronze', 'Brushed Gold', 'Metallic Chrome', 'Glimmer Shimmer', 'Deep Shadow', 'Archival Paper', 'Neon Glow', 'Solid']],
    range('textTextureStrength', 'Texture strength', 0, 1, .05, .85),
    ['outlineColor', 'Outline color', '#d8dfeb'],
    range('outlineWidth', 'Outline width', 0, 12, .25, 1),
    range('rounding', 'Card corner radius (%)', 0, 25, 1, 2),
    range('shadow', 'Card shadow', 0, 1, .05, .4),
    range('extrusion', 'Text depth', 0, 12, 1, 5),
    range('haze', 'Distance haze', 0, 1, .01, .42),
    range('stars', 'Stars', 0, 1, .01, .24)
  ];
  const fields = {
    [titles]: [
      ['layout', 'Layout', ['Spatial Flythrough', 'Flat Track']],
      ...['THE LONG VIEW', 'A SHIFT IN SCALE', 'BEYOND THE HORIZON', '', ''].map((text, i) =>
        ['title' + i, 'Title ' + (i + 1), 'text', null, null, text]),
      ['titleImage', 'Optional image', 'image'],
      range('titleSize', 'Title size', .55, 1.6, .01, 1),
      ...Array.from({length: 4}, (_, i) => ['card' + i, 'Media ' + (i + 1), 'image']),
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
    if (c.sceneDisplay === 'black' || c.sceneDisplay === 'titles-only') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (c.atmosphere === 'Transparent') return;
    const fill = ctx.createLinearGradient(0, 0, 0, h);
    fill.addColorStop(0, ['Gradient', 'Depth Parallax (3D)', 'Nebula Horizon'].includes(c.atmosphere) ? c.solidColor : style[0]);
    fill.addColorStop(1, ['Gradient', 'Depth Parallax (3D)', 'Nebula Horizon'].includes(c.atmosphere) ? c.backgroundEnd : style[1]);
    ctx.fillStyle = c.atmosphere === 'Solid' ? c.solidColor : fill;
    ctx.fillRect(0, 0, w, h);
    const depthNorm = clamp((Number(c.backgroundDepth) || 0) / 100, -1, 1);
    const depthScale = 1 + depthNorm * .22;
    const depthBlur = depthNorm < 0 ? Math.abs(depthNorm) * 4 : 0;
    const pxGain = (Number(c.backgroundParallax ?? .45)) * (1 + Math.abs(depthNorm) * .6);
    if (c.atmosphere === 'Depth Parallax (3D)') {
      ctx.save();
      if (depthBlur > .1) ctx.filter = `blur(${depthBlur.toFixed(1)}px)`;
      const ox = -cam[0] * w * .025 * pxGain;
      const oy = -cam[1] * h * .025 * pxGain;
      ctx.translate(w / 2 + ox, h / 2 + oy);
      ctx.scale(depthScale, depthScale);
      const neb = ctx.createRadialGradient(0, -h * .12, w * .04, 0, 0, w * .68);
      neb.addColorStop(0, 'rgba(130, 60, 240, 0.34)');
      neb.addColorStop(.5, 'rgba(56, 189, 248, 0.14)');
      neb.addColorStop(1, 'transparent');
      ctx.fillStyle = neb;
      ctx.fillRect(-w * .8, -h * .8, w * 1.6, h * 1.6);
      ctx.strokeStyle = 'rgba(152, 99, 229, 0.22)';
      ctx.lineWidth = Math.max(1, w / 900);
      for (let gx = -6; gx <= 6; gx++) {
        ctx.beginPath();
        ctx.moveTo(gx * w * .12, h * .06);
        ctx.lineTo(gx * w * .26, h * .62);
        ctx.stroke();
      }
      for (let gy = 1; gy <= 6; gy++) {
        const yPos = h * .06 + Math.pow(gy / 6, 1.55) * h * .56;
        ctx.beginPath();
        ctx.moveTo(-w * .7, yPos);
        ctx.lineTo(w * .7, yPos);
        ctx.stroke();
      }
      ctx.restore();
    } else if (c.atmosphere === 'Nebula Horizon') {
      ctx.save();
      const neb = ctx.createRadialGradient(w * (.5 - cam[0] * .02), h * (.44 - cam[1] * .02), w * .03, w * .5, h * .5, w * .7);
      neb.addColorStop(0, 'rgba(168, 85, 247, 0.42)');
      neb.addColorStop(.45, 'rgba(59, 130, 246, 0.2)');
      neb.addColorStop(1, 'transparent');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else if (c.atmosphere === 'Aurora Mist') {
      ctx.save();
      const g1 = ctx.createLinearGradient(0, h * .15, w, h * .85);
      g1.addColorStop(0, 'rgba(16, 185, 129, 0.28)');
      g1.addColorStop(.5, 'rgba(139, 92, 246, 0.24)');
      g1.addColorStop(1, 'rgba(14, 165, 233, 0.18)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else if (c.atmosphere === 'Anamorphic Flare') {
      ctx.save();
      const flare = ctx.createLinearGradient(0, h * .46, w, h * .54);
      flare.addColorStop(0, 'transparent');
      flare.addColorStop(.35, 'rgba(56, 189, 248, 0.35)');
      flare.addColorStop(.5, 'rgba(224, 242, 254, 0.65)');
      flare.addColorStop(.65, 'rgba(139, 92, 246, 0.35)');
      flare.addColorStop(1, 'transparent');
      ctx.fillStyle = flare;
      ctx.fillRect(0, h * .44, w, h * .12);
      ctx.restore();
    } else if (c.atmosphere === 'Noir Spotlight') {
      ctx.save();
      const spot = ctx.createRadialGradient(w * (.5 - cam[0] * .015), h * (.42 - cam[1] * .015), w * .04, w * .5, h * .5, w * .56);
      spot.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
      spot.addColorStop(.55, 'rgba(15, 23, 42, 0.35)');
      spot.addColorStop(1, 'rgba(0, 0, 0, 0.92)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else if (c.atmosphere === 'Film Grain Vignette') {
      ctx.save();
      const vig = ctx.createRadialGradient(w * .5, h * .5, w * .18, w * .5, h * .5, w * .72);
      vig.addColorStop(0, 'rgba(30, 27, 46, 0.12)');
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.88)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    } else if (c.atmosphere === 'Studio Grid') {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      const step = Math.max(24, w / 18);
      const ox = ((-cam[0] * 18 * pxGain) % step + step) % step;
      const oy = ((-cam[1] * 18 * pxGain) % step + step) % step;
      for (let x = ox; x < w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = oy; y < h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.restore();
    }
    if ((c.atmosphere === 'Image' || c.atmosphere === 'Depth Parallax (3D)') && c.backgroundImage && c.backgroundImage !== 'image') {
      const img = load(c.backgroundImage, tpl.id);
      if (img) {
        const camera = c.liveCamera || cameraAt(c.travelMode === 'Recorded path' ? c.flyKeys : null, c.renderTime, cam);
        const parallax = pxGain;
        ctx.save();
        if (depthBlur > .1) ctx.filter = `blur(${depthBlur.toFixed(1)}px)`;
        if (c.backgroundFit === 'Contain') {
          const fit = Math.min(w / img.width, h / img.height) * depthScale;
          ctx.drawImage(img, (w - img.width * fit) / 2 - camera[0] * w * .015 * parallax,
            (h - img.height * fit) / 2 - camera[1] * h * .015 * parallax, img.width * fit, img.height * fit);
        } else {
          const margin = .07 * parallax + Math.max(0, depthScale - 1) * .5;
          cover(ctx, img, -w * (margin + clamp(camera[0],-4,4) * .015 * parallax),
            -h * (margin + clamp(camera[1],-4,4) * .015 * parallax), w * (1 + margin * 2), h * (1 + margin * 2));
        }
        ctx.restore();
      }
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
    const chosenFont = c.fontFamily && c.fontFamily !== 'Style default'
      ? (c.fontFamily === 'Space Mono' ? '"Space Mono", monospace'
        : c.fontFamily === 'Playfair Display' ? '"Playfair Display", Georgia, serif'
        : c.fontFamily + ', sans-serif')
      : style[4];
    const font = ' ' + chosenFont;
    const fontSize = width * .155 * c.titleSize;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = style[3] + ' ' + fontSize + 'px' + font;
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
    const baseInk = (c.textColor && /^#[0-9a-f]{6}$/i.test(c.textColor) && c.textColor.toLowerCase() !== '#f2f4f6')
      ? c.textColor : style[2];
    const tex = c.textTexture || 'Solid';
    const str = clamp(c.textTextureStrength ?? .8, 0, 1);
    ctx.save();
    if (tex === 'Brushed Steel') {
      const g = ctx.createLinearGradient(x, y - fontSize * .55, x, y + fontSize * .55);
      g.addColorStop(0, '#f8fafc');
      g.addColorStop(.26, '#94a3b8');
      g.addColorStop(.48, '#e2e8f0');
      g.addColorStop(.62, '#475569');
      g.addColorStop(.86, '#cbd5e1');
      g.addColorStop(1, '#64748b');
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(15, 23, 42, 0.7)';
      ctx.shadowBlur = Math.max(2, fontSize * .06);
      ctx.shadowOffsetY = fontSize * .04;
    } else if (tex === 'Warm Bronze') {
      const g = ctx.createLinearGradient(x - width * .35, y - fontSize * .5, x + width * .35, y + fontSize * .5);
      g.addColorStop(0, '#fed7aa');
      g.addColorStop(.28, '#b45309');
      g.addColorStop(.52, '#fbbf24');
      g.addColorStop(.78, '#78350f');
      g.addColorStop(1, '#d97706');
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(69, 26, 3, 0.75)';
      ctx.shadowBlur = Math.max(2, fontSize * .07);
      ctx.shadowOffsetY = fontSize * .04;
    } else if (tex === 'Brushed Gold') {
      const g = ctx.createLinearGradient(x - width * .4, y - fontSize * .5, x + width * .4, y + fontSize * .5);
      g.addColorStop(0, '#fff3c4');
      g.addColorStop(.28, '#d4af37');
      g.addColorStop(.52, '#fff7d6');
      g.addColorStop(.78, '#9a7220');
      g.addColorStop(1, '#f5d97e');
      ctx.fillStyle = g;
    } else if (tex === 'Metallic Chrome') {
      const g = ctx.createLinearGradient(x, y - fontSize * .55, x, y + fontSize * .55);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(.38, '#cbd5e1');
      g.addColorStop(.5, '#475569');
      g.addColorStop(.68, '#f1f5f9');
      g.addColorStop(1, '#94a3b8');
      ctx.fillStyle = g;
    } else if (tex === 'Glimmer Shimmer') {
      const sweep = ((c.renderTime || 0) * .55) % 1;
      const bandL = Math.max(0, sweep - .18);
      const bandR = Math.min(1, sweep + .18);
      const g = ctx.createLinearGradient(x - width * .45, y, x + width * .45, y);
      g.addColorStop(0, baseInk);
      if (bandL > 0) g.addColorStop(bandL, baseInk);
      g.addColorStop(sweep, '#ffffff');
      if (bandR < 1) g.addColorStop(bandR, baseInk);
      g.addColorStop(1, baseInk);
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(255, 255, 255, ' + (.55 * str).toFixed(2) + ')';
      ctx.shadowBlur = Math.max(4, fontSize * (.12 + .22 * str));
    } else if (tex === 'Deep Shadow') {
      ctx.fillStyle = baseInk;
      ctx.shadowColor = 'rgba(0, 0, 0, ' + (.75 + .2 * str).toFixed(2) + ')';
      ctx.shadowBlur = Math.max(6, fontSize * (.18 + .25 * str));
      ctx.shadowOffsetX = fontSize * (.05 + .06 * str);
      ctx.shadowOffsetY = fontSize * (.08 + .09 * str);
    } else if (tex === 'Archival Paper') {
      const g = ctx.createLinearGradient(x, y - fontSize * .5, x, y + fontSize * .5);
      g.addColorStop(0, baseInk);
      g.addColorStop(.5, '#d6cbb8');
      g.addColorStop(1, baseInk);
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(28, 22, 14, ' + (.45 * str).toFixed(2) + ')';
      ctx.shadowBlur = Math.max(1, fontSize * .06);
    } else if (tex === 'Neon Glow') {
      ctx.fillStyle = baseInk;
      ctx.shadowColor = baseInk;
      ctx.shadowBlur = Math.max(6, fontSize * (.18 + .35 * str));
    } else {
      ctx.fillStyle = baseInk;
    }
    ctx.fillText(text, x, y, width);
    if (['Brushed Steel', 'Warm Bronze', 'Brushed Gold', 'Metallic Chrome'].includes(tex) && str < .95) {
      ctx.globalAlpha = 1 - str;
      ctx.fillStyle = baseInk;
      ctx.fillText(text, x, y, width);
    }
    ctx.restore();
  }

  function projectCard(ctx, img, width, height, yaw, depth, scale, c) {
    const slices = 28;
    const angle = Math.cos(yaw), slope = Math.sin(yaw);
    const edge = u => {
      const local = (u - .5) * width;
      const factor = depth / Math.max(.35, depth + local / scale * slope);
      return [local * angle * factor, height * factor];
    };
    const corners = [edge(0), edge(1)];
    ctx.beginPath();
    const inset = c.rounding / 100;
    const points = [[corners[0][0],-corners[0][1]/2], [corners[1][0],-corners[1][1]/2],
      [corners[1][0],corners[1][1]/2], [corners[0][0],corners[0][1]/2]];
    points.forEach(([x,y], i) => {
      const previous = points[(i+3)%4], next = points[(i+1)%4];
      const before = [x+(previous[0]-x)*inset, y+(previous[1]-y)*inset];
      if (i === 0) ctx.moveTo(...before); else ctx.lineTo(...before);
      ctx.quadraticCurveTo(x,y,x+(next[0]-x)*inset,y+(next[1]-y)*inset);
    });
    ctx.closePath();
    ctx.shadowBlur = c.shadow * width * .07;
    ctx.shadowColor = '#000a';
    ctx.fillStyle = '#15161c';
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.save();
    ctx.clip();
    const fit = Math.max(width / img.width, height / img.height);
    const sw = width / fit, sh = height / fit;
    for (let i=0; i<slices; i++) {
      const [left,leftHeight] = edge(i / slices);
      const [right,rightHeight] = edge((i + 1) / slices);
      const sliceHeight = Math.max(leftHeight,rightHeight);
      ctx.drawImage(img, (img.width - sw) / 2 + sw * i / slices, (img.height - sh) / 2,
        sw / slices, sh, left, -sliceHeight/2, right - left + .5, sliceHeight);
    }
    ctx.restore();
    if (c.outlineWidth > 0) {
      ctx.strokeStyle = c.outlineColor;
      ctx.lineWidth = c.outlineWidth * width / 350;
      ctx.stroke();
    }
  }

  function draw(ctx, w, h, tpl, c, seconds, duration) {
    const t = progress(clamp(seconds / Math.max(.1, duration)), c.holdAt / 100, c.holdTime / 100);
    const mode = c.travelMode;
    const horizontal = ({'Left to right':1, 'Right to left':-1, 'Horizontal glide':1})[mode] || 0;
    const vertical = ({'Top to bottom':1, 'Bottom to top':-1, 'Vertical glide':1})[mode] || 0;
    const cam = mode === 'Custom path' ? cameraPath(c, t) : [0, 0];
    const style = styles[c.lookStyle] || styles.Modern;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    backdrop(ctx, w, h, {...c,renderTime:seconds}, tpl, style, [cam[0] + horizontal * (2*t-1)*4, cam[1] + vertical * (2*t-1)*2.4]);
    const isCards = tpl.id === cards;
    const customImage = c.titleImage && c.titleImage !== 'image' && load(c.titleImage, tpl.id);
    const words = Array.from({length: 5}, (_, i) => c['title' + i]).filter(Boolean);
    if (!isCards && c.layout === 'Flat Track') {
      const direction = vertical || horizontal || 1;
      const pitch = (vertical ? h : w) * c.spacing;
      const items = words.map(text => ({text}));
      for (let i = 0; i < 4; i++) {
        const src = c['card' + i];
        if (src && src !== 'image') items.push({src});
      }
      if (!items.length && customImage) items.push({src:c.titleImage});
      items.forEach(({text, src}, i) => {
        const offset = (i - t * Math.max(0, items.length - 1) * c.travel) * pitch * direction;
        const x = w * (.5 + cam[0] * .14) + (vertical ? 0 : offset);
        const y = h * (.5 + cam[1] * .14) + (vertical ? offset : 0);
        if (src) {
          const image = load(src, tpl.id);
          if (image) cover(ctx, image, x - w * .28, y - h * .29, w * .56, h * .58);
          return;
        }
        if (customImage && i === 0) cover(ctx, customImage, x - w * .16, y + h * .095, w * .32, h * .3);
        label(ctx, text, x, y, w * .72, {...c, renderTime: seconds}, style);
      });
      ctx.restore();
      return;
    }
    const order = [...new Set([
      ...String(c.cardOrder).split(',').map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 12),
      ...Array.from({length: 12}, (_, i) => i + 1)
    ])].slice(0, isCards ? c.cardCount : 4);
    const layers = c.flyLayers || {};
    const objects = (c.sceneDisplay === 'titles-only') ? [] : order.flatMap((number, i) => {
      const src = c['card' + (number - 1)];
      if (!isCards && (!src || src === 'image')) return [];
      return [{key: 'card' + (number - 1), src: src && src !== 'image' ? src : base + 'card-' + number + '.webp',
        x: (i % 2 ? 1 : -1) * (2.25 + .2 * (i % 3)) * (c.laneWidth || 1),
        y: ((i % 5) - 2) * .42, z: 4.6 + i * 1.65 * c.spacing, yaw: i % 2 ? -.34 : .34}];
    });
    for (let i = 0; i < 5; i++) {
      if (c['title' + i]) objects.push({key: 'title' + i, text: c['title' + i], x: i ? (i % 2 ? 1.15 : -1.15) : 0,
        y: i ? (i % 2 ? .55 : -.65) : 0, z: 4.4 + i * (isCards ? 4.8 : 4.8) * c.spacing, yaw: 0});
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
    const isOrbit = mode === 'Orbit sweep';
    const isBurst = mode === 'Zoom burst';
    const defaultCamera = [
      cam[0] * 1.7 + horizontal * (2 * t - 1) * 4 * c.travel + (isOrbit ? Math.sin(t * Math.PI * 2) * 2.2 * c.travel : 0),
      cam[1] * .9 + vertical * (2 * t - 1) * 2.4 * c.travel + (isOrbit ? Math.cos(t * Math.PI * 2) * .7 * c.travel : 0),
      ['Forward', 'Custom path', 'Recorded path'].includes(mode) ? t * (end - 3.9) * c.travel : (isBurst ? Math.pow(t, .45) * (end - 3.9) * 1.25 * c.travel : 0)
    ];
    const [cx, cy, advance] = c.liveCamera || cameraAt(mode === 'Recorded path' ? c.flyKeys : null, seconds, defaultCamera);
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
      if (object.src) {
        const image = load(object.src, tpl.id);
        if (image) projectCard(ctx, image, width, height, object.yaw, z, scale, c);
      } else {
        ctx.scale(Math.cos(object.yaw), 1);
        label(ctx, object.text, 0, 0, width, {...c, renderTime: seconds}, style);
      }
      if (c.selectedLayer === object.key) {
        ctx.strokeStyle = '#b79bff';
        ctx.lineWidth = 2;
        ctx.strokeRect(-width / 2, -height / 2, width, height);
      }
      ctx.restore();
      hits.push({object, x, y, width, height, scale});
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
