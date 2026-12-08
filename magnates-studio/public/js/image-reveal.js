(function () {
  'use strict';

  const presets = {
    'blur-reveal': [
      ['pull-back', 'Blurred pullback — character introduction'],
      ['push-in', 'Blurred push in — dramatic detail'],
      ['focus', 'Rack focus — interview introduction'],
      ['wave', 'Wave blur — dream or flashback'],
      ['streak', 'Directional streak — action entrance']
    ],
    'pixel-reveal': [
      ['mosaic', 'Mosaic resolve — identity reveal'],
      ['sweep', 'Pixel sweep — evidence or product'],
      ['center', 'Center out — logo reveal'],
      ['scan', 'Scan rows — archive or CCTV'],
      ['pulse', 'Signal recovery — digital footage']
    ]
  };
  const assets = '/assets/image-reveal/';
  const instances = new WeakMap();
  const buffers = new WeakMap();
  const images = new Map();
  const highlightMasks = new WeakMap();
  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const defaults = id => ({
    id, preset: presets[id][0][0], asset: id === 'blur-reveal' ? 'portrait' : 'product',
    image: '', direction: 'all', blur: 36, block: 65, zoom: 35, seconds: 2.1, backdrop: 'transparent',
    highlightGlow: false, glowIntensity: 65, glowSpread: 24
  });

  function source(config) {
    return config.image || assets + config.asset + '.webp';
  }

  function load(url, repaint) {
    if (images.has(url)) {
      const entry = images.get(url);
      if (repaint && !entry.done) entry.listeners.add(repaint);
      return entry.image;
    }
    const image = new Image();
    const entry = { image, listeners: new Set(repaint ? [repaint] : []), done: false };
    images.set(url, entry);
    const finish = () => {
      entry.done = true;
      entry.listeners.forEach(fn => fn());
      entry.listeners.clear();
    };
    image.onload = finish;
    image.onerror = finish;
    image.src = url;
    return image;
  }

  function buffer(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function highlightMask(image) {
    if (highlightMasks.has(image)) return highlightMasks.get(image);
    // Extract highlights once per source at a resolution suited to soft glow.
    const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
    const mask = buffer(Math.max(1, Math.round(image.naturalWidth * scale)),
      Math.max(1, Math.round(image.naturalHeight * scale)));
    const ctx = mask.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, mask.width, mask.height);
    let pixels;
    try {
      pixels = ctx.getImageData(0, 0, mask.width, mask.height);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
      highlightMasks.set(image, null);
      return null;
    }
    const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      const peak = Math.max(data[i], data[i + 1], data[i + 2]);
      const luma = .2126 * data[i] + .7152 * data[i + 1] + .0722 * data[i + 2];
      // Preserve the hue of warm lights while rejecting most midtones.
      const weight = clamp((.55 * peak + .45 * luma - 174) / 70);
      data[i + 3] *= weight ** 2;
    }
    ctx.putImageData(pixels, 0, 0);
    highlightMasks.set(image, mask);
    return mask;
  }

  function draw(ctx, w, h, input, time, duration, repaint) {
    const d = { ...defaults(input.id), ...input };
    const img = load(source(d), repaint);
    ctx.save();
    if (d.backdrop !== 'transparent') {
      ctx.fillStyle = d.backdrop;
      ctx.fillRect(0, 0, w, h);
    }
    if (!img.naturalWidth || !w || !h) {
      ctx.restore();
      return;
    }

    let work = buffers.get(ctx.canvas);
    if (!work) {
      work = { clean: buffer(w, h), small: buffer(1, 1) };
      buffers.set(ctx.canvas, work);
    }
    const { clean, small } = work;
    if (clean.width !== w) clean.width = w;
    if (clean.height !== h) clean.height = h;
    const u = clamp(time / Math.max(.1, Math.min(d.seconds, duration || d.seconds)));
    const eased = 1 - (1-u)**2;
    const zoomSign = d.preset === 'pull-back' ? 1 : d.preset === 'push-in' ? -1 : 0;
    const zoom = 1 + zoomSign * d.zoom / 100 * (1-eased);
    const fit = d.asset.endsWith('-cutout') || d.image ? Math.min : Math.max;
    const scale = fit(w / img.naturalWidth, h / img.naturalHeight) * zoom;
    const iw = img.naturalWidth * scale;
    const ih = img.naturalHeight * scale;
    const cleanCtx = clean.getContext('2d');
    cleanCtx.clearRect(0, 0, w, h);
    cleanCtx.drawImage(img, (w-iw)/2, (h-ih)/2, iw, ih);

    const pixel = d.id === 'pixel-reveal';
    const glow = !pixel && d.highlightGlow && d.glowIntensity > 0 && u < 1 ? highlightMask(img) : null;
    const rows = d.preset === 'scan' && d.direction === 'all';
    const sweep = d.direction !== 'all' || ['sweep', 'center', 'scan', 'wave'].includes(d.preset);
    const count = sweep ? 18 : 1;
    const axis = rows ? h : w;
    for (let i = 0; i < count; i++) {
      const start = Math.floor(i * axis / count);
      const end = Math.floor((i + 1) * axis / count);
      const pos = (i + .5) / count;
      let lag = d.direction === 'right' ? 1-pos : pos;
      if (d.direction === 'center' || (d.preset === 'center' && d.direction === 'all')) lag = 2 * Math.abs(pos-.5);
      if (d.preset === 'wave') lag = .5 * lag + .5 * (.5 + .5 * Math.sin(pos * Math.PI * 4));
      const p = sweep ? clamp((u - lag * .47) / .53) : u;
      const remaining = (1-p)**2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(rows ? 0 : start, rows ? start : 0, rows ? w : end-start, rows ? end-start : h);
      ctx.clip();
      if (pixel && remaining > 0) {
        const pulse = d.preset === 'pulse' ? 1 + .24 * Math.sin(p * 32) * Math.sin(p * Math.PI) : 1;
        const block = Math.max(1, d.block * w / 960 * remaining * pulse);
        small.width = Math.max(1, Math.round(w / block));
        small.height = Math.max(1, Math.round(h / block));
        small.getContext('2d').drawImage(clean, 0, 0, small.width, small.height);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(small, 0, 0, w, h);
      } else if (!pixel && d.preset === 'streak' && remaining > .01) {
        const strength = d.blur * h / 540 * remaining;
        ctx.filter = 'blur(' + strength * .4 + 'px)';
        const opacity = ctx.globalAlpha;
        for (let sample = -3; sample <= 3; sample++) {
          ctx.globalAlpha = opacity * (sample === 0 ? .55 : .14);
          ctx.drawImage(clean, sample * strength, 0);
        }
        ctx.globalAlpha = opacity;
      } else {
        const strength = pixel ? 0 : d.blur * h / 540 * remaining;
        ctx.filter = strength > .1 ? 'blur(' + strength + 'px)' : 'none';
        ctx.drawImage(clean, 0, 0);
      }
      if (glow && remaining > .001) {
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha *= clamp(d.glowIntensity / 100) * remaining;
        const spread = d.glowSpread * h / 540;
        const radius = spread * (.3 + .7 * remaining);
        ctx.filter = 'blur(' + radius + 'px)';
        ctx.drawImage(glow, (w-iw)/2, (h-ih)/2, iw, ih);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function mount(host) {
    if (!host) return;
    const canvas = buffer(960, 540);
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.replaceChildren(canvas);
    instances.set(host, { canvas });
  }

  function step(host, id, data, time, duration) {
    const state = instances.get(host);
    if (!state || state.canvas.parentNode !== host) return;
    state.frame = { id, data, time, duration };
    if (!state.paint) state.paint = () => {
      if (state.canvas.parentNode !== host) return;
      const { canvas, frame } = state;
      const ratio = host.clientWidth / host.clientHeight;
      const height = ratio > 0 ? clamp(Math.round(960 / ratio), 360, 1200) : 540;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      draw(ctx, canvas.width, canvas.height, { ...frame.data, id: frame.id }, frame.time, frame.duration, state.paint);
    };
    state.paint();
  }

  function inspector(host, id, data) {
    const d = { ...defaults(id), ...data };
    const panel = document.createElement('details');
    panel.className = 'motion-effect-controls rg-inspector-section';
    panel.dataset.rmPreserve = 'true';
    panel.style.width = '100%';
    panel.open = true;
    const summary = document.createElement('summary');
    summary.textContent = 'Reveal settings';
    panel.append(summary);
    const cards = [];
    let pendingPreview = 0;
    const patch = (key, value) => {
      d[key] = value;
      window.tplSetContextualData(id, { [key]: value });
      if (!pendingPreview) pendingPreview = requestAnimationFrame(() => {
        pendingPreview = 0;
        cards.forEach(card => card.refresh());
      });
    };
    function field(name, control) {
      const label = document.createElement('label');
      label.style.cssText = 'display:grid;gap:5px;margin:12px 0';
      const caption = document.createElement('span');
      caption.textContent = name;
      label.append(caption, control);
      panel.append(label);
    }
    function select(name, key, options) {
      const el = document.createElement('select');
      options.forEach(([value, text]) => el.add(new Option(text, value)));
      el.value = d[key];
      el.onchange = () => patch(key, el.value);
      field(name, el);
    }
    function range(name, key, min, max, increment) {
      const el = document.createElement('input');
      const out = document.createElement('output');
      out.textContent = d[key];
      Object.assign(el, { type: 'range', min, max, step: increment, value: d[key] });
      el.oninput = () => { out.textContent = el.value; patch(key, Number(el.value)); };
      field(name, el);
      el.parentNode.prepend(out);
      return el;
    }
    const grid = document.createElement('div');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'Motion preset');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    for (const [preset, description] of presets[id]) {
      const card = document.createElement('button');
      card.type = 'button';
      card.title = description;
      card.style.cssText = 'min-width:0;display:grid;gap:5px;padding:5px;text-align:left;border:1px solid;border-radius:8px;background:#151520;color:#fff;cursor:pointer';
      const canvas = buffer(224, 126);
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'display:block;width:100%;border-radius:4px;background:#101018';
      const caption = document.createElement('span');
      caption.textContent = description.split(' — ')[0];
      caption.style.cssText = 'padding:2px;font-size:11px';
      card.append(canvas, caption);
      grid.append(card);

      const ctx = canvas.getContext('2d');
      let frame = 0;
      let previewTime = 0;
      const paint = () => {
        if (!card.isConnected) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        draw(ctx, canvas.width, canvas.height, { ...d, preset }, previewTime, d.seconds, paint);
      };
      const poster = () => {
        previewTime = d.seconds * (preset === 'center' || d.direction === 'center' ? .54 : .36);
        paint();
      };
      card.refresh = () => {
        const selected = d.preset === preset;
        card.setAttribute('aria-pressed', String(selected));
        card.style.borderColor = selected ? '#a778ff' : '#333348';
        if (!frame) poster();
      };
      function play() {
        if (frame || reducedMotion.matches) return;
        const start = performance.now();
        const tick = now => {
          if (!card.isConnected) { frame = 0; return; }
          previewTime = ((now - start) / 1000) % (d.seconds + .45);
          paint();
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      }
      function pause() {
        cancelAnimationFrame(frame);
        frame = 0;
        poster();
      }
      card.onpointerenter = play;
      card.onpointerleave = pause;
      card.onfocus = play;
      card.onblur = pause;
      card.onclick = () => {
        patch('preset', preset);
        cards.forEach(item => item.refresh());
      };
      cards.push(card);
    }
    const presetLabel = document.createElement('div');
    presetLabel.textContent = 'Motion preset';
    presetLabel.style.margin = '12px 0 6px';
    panel.append(presetLabel, grid);
    select('Reveal direction', 'direction', [['all', 'Preset default'], ['left', 'From left'], ['right', 'From right'], ['center', 'From center']]);
    select('Starter image', 'asset', [
      ['portrait', 'Interview portrait'], ['product', 'Product studio'],
      ['portrait-cutout', 'Interview portrait · cutout'], ['product-cutout', 'Product · cutout']
    ]);
    const upload = document.createElement('input');
    upload.type = 'file';
    upload.accept = 'image/*';
    upload.onchange = () => {
      if (!upload.files[0]) return;
      const reader = new FileReader();
      reader.onload = () => { patch('image', reader.result); clear.hidden = false; };
      reader.readAsDataURL(upload.files[0]);
    };
    field('Replace with your image or cutout', upload);
    const clear = document.createElement('button');
    clear.type = 'button';
    clear.textContent = 'Use starter image';
    clear.hidden = !d.image;
    clear.onclick = () => { patch('image', ''); upload.value = ''; clear.hidden = true; };
    panel.append(clear);
    select('Backdrop', 'backdrop', [['transparent', 'Transparent'], ['#111827', 'Charcoal'], ['#f2ede5', 'Warm white']]);
    if (id === 'blur-reveal') {
      range('Starting blur (px)', 'blur', 0, 90, 1);
      range('Zoom (%)', 'zoom', 0, 75, 1);
      const glow = document.createElement('input');
      glow.type = 'checkbox';
      glow.checked = d.highlightGlow;
      field('Highlight Glow', glow);
      const intensity = range('Glow intensity (%)', 'glowIntensity', 0, 100, 1);
      const spread = range('Glow spread (px)', 'glowSpread', 2, 90, 1);
      const syncGlowControls = () => {
        intensity.disabled = !glow.checked;
        spread.disabled = !glow.checked;
      };
      glow.onchange = () => {
        patch('highlightGlow', glow.checked);
        syncGlowControls();
      };
      syncGlowControls();
    } else range('Starting block size (px)', 'block', 4, 140, 1);
    range('Reveal duration (s)', 'seconds', .2, 6, .1);
    host.replaceChildren(panel);
    requestAnimationFrame(() => cards.forEach(card => card.refresh()));
  }

  window.ImageReveal = { has: id => Object.hasOwn(presets, id), defaults, source, mount, step, draw, inspector };
})();
