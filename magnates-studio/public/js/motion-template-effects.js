(() => {
  const flash = 'nonlinear-time-flash';
  const mono = 'monochromatic-crushed-grading';
  const decode = 'text-reveal-modifiers';
  const bass = 'subbass-drops-risers';
  const punch = 'anim-punch-zoom';
  const city = '/assets/device-flythrough/city.webp';
  const archive = '/paper_tear_stock_archival_news.jpg';
  const film = 'vintage-film-burn';
  const slide = 'horizontal-scene-reveal';
  const reveal = [
    ['reveal', 'End transition', ['Left slide', 'Off']],
    ['revealAt', 'Slide start', 0, .9, .01, .68],
    ['revealTime', 'Slide duration', .05, .7, .01, .28]
  ];
  const loupe = 'anim-loupe-callout';
  const usesPlates = id => [punch, film, slide, loupe].includes(id);
  const fields = {
    [flash]: [
      ['direction', 'Time jump', ['Flashback', 'Flashforward']],
      ['motion', 'Transition', ['Diagonal sweep', 'Exposure cut', 'Blur dissolve']],
      ['intensity', 'Flash intensity', 0, 1, .01, .55],
      ['color', 'Flash color', '#fff4de'],
      ['timing', 'Jump point', .15, .85, .01, .45],
      ['width', 'Transition width', .03, .3, .01, .12],
      ['speed', 'Playback rate', .5, 2, .05, 1]
    ],
    [mono]: [
      ['example', 'Preview image', ['Architecture', 'Night street', 'Archive']],
      ['saturation', 'Color saturation', 0, 1, .01, .15],
      ['intensity', 'Monochrome strength', 0, 1, .01, .85],
      ['contrast', 'Contrast', .5, 2, .01, 1.35],
      ['brightness', 'Brightness', .4, 1.5, .01, .88],
      ['vignette', 'Vignette strength', 0, 1, .01, .45],
      ['clouds', 'Moving cloud layer', ['On', 'Off']],
      ['cloudSpeed', 'Cloud drift speed', .1, 2, .05, .45]
    ],
    [decode]: [
      ['revealStyle', 'Text reveal', ['Symbol decode', 'Left to right', 'Right to left', 'Center out']],
      ['speed', 'Reveal speed', .5, 3, .05, 1],
      ['haze', 'Backdrop motion', 0, 1, .01, .55]
    ],
    [bass]: [
      ['motion', 'Impact motion', ['Recoil', 'Vertical drop', 'Shockwave']],
      ['intensity', 'Impact intensity', 0, 1, .01, .65],
      ['timing', 'Drop point', .15, .8, .01, .55],
      ['decay', 'Decay', .1, .7, .01, .35],
      ['frequency', 'Shake frequency', 1, 16, .5, 7],
      ['bassHz', 'Sub-bass pitch (Hz)', 24, 80, 1, 32],
      ['volume', 'Audio level', 0, 1, .01, .55],
      ['color', 'Impact color', '#ff537b']
    ],
    [loupe]: [
      ['loopStart', 'Loop in', 0, .9, .01, .08],
      ['loopEnd', 'Loop out', .1, 1, .01, .92],
      ['startX', 'Start X', 0, 100, 1, 27],
      ['startY', 'Start Y', 0, 100, 1, 38],
      ['endX', 'End X', 0, 100, 1, 69],
      ['endY', 'End Y', 0, 100, 1, 55],
      ['lensSize', 'Lens diameter', .08, .6, .01, .27],
      ['magnification', 'Magnification', 1, 4, .05, 1.8],
      ['drift', 'Camera drift', 0, 1, .01, .45]
    ],
    [slide]: [
      ...reveal.slice(0, 1),
      ['revealAt', 'Slide start', 0, .9, .01, .28],
      ['revealTime', 'Slide duration', .05, .7, .01, .55]
    ],
    [film]: [
      ['burnMotion', 'Burn direction', ['Left edge', 'Right edge']],
      ['burn', 'Burn intensity', 0, 1, .01, .95],
      ['burnColor', 'Burn color', '#ff6b27'],
      ['cut', 'Scene cut', .15, .85, .01, .53],
      ['burnWidth', 'Burn duration', .04, .35, .01, .22],
      ['fog', 'Fog density', 0, 1, .01, .42],
      ['fogSpeed', 'Fog drift speed', 0, 3, .05, .9],
      ['parallax', 'Parallax amount', 0, 2, .05, 1]
    ],
    [punch]: [
      ...reveal,
      ['zoomTime', 'Zoom duration', .02, .5, .01, .17],
      ['pan', 'Horizontal pan', -15, 15, 1, 0],
      ['motion', 'Zoom motion', ['Snap and settle', 'Hard cut', 'Smooth punch']],
      ['scale', 'Zoom scale', 1, 3, .01, 2.2],
      ['timing', 'Impact point', .05, .7, .01, .22],
      ['bounce', 'Bounce', 0, .25, .01, .08],
      ['x', 'Focus X', 0, 100, 1, 50],
      ['y', 'Focus Y', 0, 100, 1, 35]
    ]
  };
  function settings(id, draft = window.tplGetContextualData?.(id)?.motionEffect || {}) {
    return Object.fromEntries(fields[id].map(([key, , spec, , , initial]) =>
      [key, draft[key] ?? (Array.isArray(spec) ? spec[0] : initial ?? spec)]));
  }
  function mount(host, tpl) {
    const root = document.createElement('div');
    root.className = 'motion-template-effect';
    root.dataset.effect = tpl.id;
    root.dataset.duration = String(tpl.previewDuration || parseFloat(tpl.timeToApply) || 2);
    const media = [punch, mono].includes(tpl.id) ? tpl.defaultImage : tpl.secondaryImage || tpl.defaultImage;
    if (usesPlates(tpl.id)) {
      const canvas = document.createElement('canvas');
      canvas.width = 960;
      canvas.height = 540;
      canvas.style.cssText = 'width:100%;height:100%;object-fit:cover';
      root.motionTemplate = tpl;
      root.append(canvas);
    } else if (tpl.id === decode) {
      const title = document.createElement('span');
      title.className = 'motion-decode-title';
      title.textContent = 'DECODE LINES';
      root.append(title);
    } else {
      const sources = tpl.id === flash ? [tpl.defaultImage || city, tpl.secondaryImage || archive] : [media];
      for (const src of sources.filter(Boolean)) {
        const image = new Image();
        image.alt = '';
        image.src = src;
        if (tpl.id === mono) image.dataset.architecture = src;
        root.append(image);
      }
      if (tpl.id === mono) {
        const clouds = document.createElement('b');
        clouds.className = 'motion-mono-clouds';
        root.append(clouds);
      }
      root.append(document.createElement('i'));
    }
    host.replaceChildren(root);
    step(host, tpl.id, 0);
  }
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
  function step(host, id, seconds, loop = false, config) {
    const root = host?.querySelector('.motion-template-effect');
    if (!root) return;
    const duration = Number(root.dataset.duration);
    seconds = loop ? seconds % duration : Math.min(seconds, duration);
    root.dataset.time = seconds;
    const c = config || settings(id);
    if (usesPlates(id)) {
      const canvas = root.querySelector('canvas');
      if (canvas) window.CinematicPlates.draw(canvas.getContext('2d'), canvas.width, canvas.height, root.motionTemplate, c, seconds, duration);
      return;
    }
    const t = clamp(seconds / Number(root.dataset.duration));
    const [image, second] = root.querySelectorAll('img');
    const overlay = root.querySelector('i');
    if (id === flash) {
      const distance = (t - c.timing) * c.speed;
      const pulse = 1 - clamp(Math.abs(distance) / c.width);
      const blend = c.motion === 'Blur dissolve' ? smooth(.5 + distance / c.width) : Number(distance >= 0);
      const forward = c.direction === 'Flashforward';
      image.style.opacity = forward ? blend : 1;
      image.style.zIndex = forward ? 1 : 0;
      second.style.opacity = forward ? 1 : blend;
      second.style.filter = 'sepia(.32) saturate(.65)';
      root.style.filter = c.motion === 'Exposure cut' ? '' : `blur(${pulse * 3}px)`;
      for (const plate of [image, second]) {
        const sweep = c.motion === 'Diagonal sweep' ? pulse * (forward ? 3 : -3) : 0;
        plate.style.transform = `translate(${sweep}%, ${sweep}%) scale(1.08)`;
      }
      overlay.style.background = c.motion === 'Diagonal sweep'
        ? `linear-gradient(135deg, transparent ${35 + distance * 70}%, ${c.color}, transparent ${65 + distance * 70}%)`
        : c.color;
      overlay.style.opacity = pulse * c.intensity;
      overlay.dataset.position = distance;
    } else if (id === mono) {
      const choices = {Architecture: image.dataset.architecture, 'Night street': city, Archive: archive};
      const src = choices[c.example] || choices.Architecture;
      image.dataset.original ||= image.getAttribute('src');
      if (src && image.getAttribute('src') !== src) image.src = src;
      image.style.filter = `grayscale(${c.intensity}) saturate(${c.saturation}) contrast(${c.contrast}) brightness(${c.brightness})`;
      image.style.transform = `scale(${1.04 + t * .09})`;
      overlay.style.background = 'radial-gradient(ellipse, transparent 30%, black)';
      overlay.style.opacity = c.vignette;
      overlay.dataset.cloudSpeed = c.cloudSpeed;
      overlay.dataset.clouds = c.clouds === 'On' ? '1' : '0';
      const clouds = root.querySelector('.motion-mono-clouds');
      clouds.dataset.speed = c.cloudSpeed;
      clouds.style.opacity = c.clouds === 'On' ? '.32' : '0';
      clouds.style.transform = `translateX(${Math.sin(seconds * c.cloudSpeed) * 8}%)`;
    } else if (id === decode) {
      const title = 'DECODE LINES';
      const glyphs = 'X7#A2%K9';
      const count = Math.floor(seconds * 16 * c.speed);
      root.style.setProperty('--decode-haze-x', `${35 + Math.sin(seconds * 1.1) * 23 * c.haze}%`);
      root.querySelector('.motion-decode-title').textContent = [...title].map((letter, index) => {
        const order = c.revealStyle === 'Right to left' ? title.length - 1 - index
          : c.revealStyle === 'Center out' ? 2 * Math.abs(index - (title.length - 1) / 2) : index;
        if (order < count || letter === ' ') return letter;
        return c.revealStyle === 'Symbol decode' ? glyphs[(Math.floor(seconds * 24) + index * 3) % glyphs.length] : '\u00a0';
      }).join('');
    } else if (id === bass) {
      const elapsed = Math.max(0, t - c.timing);
      const hit = t >= c.timing ? (1 - clamp(elapsed / c.decay)) ** 2 * c.intensity : 0;
      const rise = clamp(t / c.timing);
      const shake = Math.sin(elapsed * Number(root.dataset.duration) * c.frequency * Math.PI * 2) * hit;
      const x = c.motion === 'Recoil' ? shake * 2.5 : 0;
      const y = c.motion === 'Vertical drop' ? hit * 4 : shake * 1.5;
      image.style.transform = `translate(${x}%, ${y}%) scale(${1.08 + rise * .04 + hit * .12})`;
      overlay.style.background = c.motion === 'Shockwave'
        ? `radial-gradient(circle, transparent ${elapsed * 135 + 8}%, ${c.color} ${elapsed * 135 + 10}%, transparent ${elapsed * 135 + 14}%)`
        : c.color;
      overlay.style.opacity = hit * .42;
      overlay.dataset.position = elapsed;

    }
  }
  function inspector(id, host) {
    if (!host || !fields[id]) return false;
    host.replaceChildren();
    host.style.display = 'flex';
    const panel = document.createElement('div');
    panel.className = 'motion-effect-controls rg-inspector-section rg-custom-layer-inspector';
    panel.dataset.rmPreserve = 'true';
    panel.dataset.rmAlwaysOpen = 'true';
    const heading = document.createElement('strong');
    heading.textContent = 'Effect controls';
    panel.append(heading);
    const current = settings(id);
    for (const [key, title, spec, max, increment] of fields[id]) {
      const label = document.createElement('label');
      const caption = document.createElement('span');
      caption.textContent = title;
      label.append(caption);
      const select = Array.isArray(spec);
      const input = document.createElement(select ? 'select' : 'input');
      if (select) {
        for (const choice of spec) input.add(new Option(choice));
      } else if (typeof spec === 'number') {
        Object.assign(input, {type: 'range', min: spec, max, step: increment});
      } else input.type = 'color';
      input.id = `motion-effect-${key}`;
      input.setAttribute('aria-label', title);
      label.htmlFor = input.id;
      input.value = current[key];
      const value = document.createElement('output');
      const format = () => ['saturation', 'intensity', 'vignette'].includes(key)
        ? `${Math.round(Number(input.value) * 100)}%` : input.value;
      if (input.type === 'range') value.textContent = format();
      input.addEventListener('input', () => {
        current[key] = input.type === 'range' ? Number(input.value) : input.value;
        if (input.type === 'range') value.textContent = format();
        window.tplSetContextualData(id, {motionEffect: {...current}});
        const stage = document.getElementById('tpl-modal-preview-stage');
        const root = stage?.querySelector('.motion-template-effect');
        if (root) step(stage, id, Number(root.dataset.time || 0));
      });
      label.append(value, input);
      panel.append(label);
    }
    host.append(panel);
    return true;
  }
  const renderHosts = new WeakMap();
  function draw(ctx, width, height, config, time, duration) {
    const values = settings(config.template.id, config.settings || {});
    if (usesPlates(config.template.id)) {
      window.CinematicPlates.draw(ctx, width, height, config.template, values, time, duration);
      return;
    }
    let host = renderHosts.get(config);
    if (!host) {
      host = document.createElement('div');
      mount(host, config.template);
      renderHosts.set(config, host);
    }
    const {id} = config.template;
    const root = host.firstElementChild;
    root.dataset.duration = duration;
    step(host, id, time, false, values);
    ctx.save();
    ctx.fillStyle = '#080b13';
    ctx.fillRect(0, 0, width, height);
    if (id === decode) {
      const glow = ctx.createRadialGradient(width * (.35 + Math.sin(time * 1.1) * .23 * values.haze), height * .7, 0, width / 2, height * .7, width * .55);
      glow.addColorStop(0, '#1d383c');
      glow.addColorStop(1, '#080c14');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = '#497271';
      ctx.strokeRect(width * .09, height * .12, width * .82, height * .76);
      ctx.fillStyle = '#b2f6df';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${width * .045}px monospace`;
      ctx.fillText(root.querySelector('.motion-decode-title').textContent, width / 2, height / 2);
    } else {
      const images = [...root.querySelectorAll('img')].sort((a, b) => Number(a.style.zIndex) - Number(b.style.zIndex));
      for (const image of images) {
        if (!image.naturalWidth) continue;
        const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight);
        const w = image.naturalWidth * cover;
        const h = image.naturalHeight * cover;
        const [x, y] = (image.style.transformOrigin || '50% 50%').split(' ').map(parseFloat);
        const translate = image.style.transform.match(/translate\(([-.0-9]+)%, ([-.0-9]+)%\)/);
        const scale = Number(image.style.transform.match(/scale\(([^)]+)\)/)?.[1] || 1);
        ctx.save();
        ctx.globalAlpha = Number(image.style.opacity || 1);
        ctx.filter = [image.style.filter, root.style.filter].filter(Boolean).join(' ') || 'none';
        if (translate) ctx.translate(width * Number(translate[1]) / 100, height * Number(translate[2]) / 100);
        ctx.translate(width * x / 100, height * y / 100);
        ctx.scale(scale, scale);
        ctx.drawImage(image, (width - w) / 2 - width * x / 100, (height - h) / 2 - height * y / 100, w, h);
        ctx.restore();
      }
      const clouds = root.querySelector('.motion-mono-clouds');
      if (clouds && clouds.style.opacity !== '0') {
        ctx.save();
        ctx.globalAlpha = Number(clouds.style.opacity || .32);
        ctx.globalCompositeOperation = 'screen';
        const shift = Math.sin(time * Number(clouds.dataset.speed || .45)) * width * .08;
        ctx.translate(-width * .15 + shift, -height * .12);
        window.CinematicPlates.plate(ctx, '/parallax_cloud_wisps.png', width * 1.3, height * .67);
        ctx.restore();
      }
      const overlay = root.querySelector('i');
      const {color, motion} = values;
      const position = Number(overlay.dataset.position || 0);
      ctx.globalAlpha = Number(overlay.style.opacity || 0);
      ctx.globalCompositeOperation = id === mono ? 'source-over' : 'screen';
      let fill = color || '#fff';
      if (id === mono) {
        fill = ctx.createRadialGradient(width / 2, height / 2, height * .18, width / 2, height / 2, width * .58);
        fill.addColorStop(0, 'transparent');
        fill.addColorStop(1, '#000');
      } else if (motion === 'Diagonal sweep') {
        const offset = width * position * .7;
        fill = ctx.createLinearGradient(width * .3 + offset, height * .2, width * .7 + offset, height * .8);
        fill.addColorStop(0, 'transparent');
        fill.addColorStop(.5, color);
        fill.addColorStop(1, 'transparent');
      } else if (motion === 'Shockwave') {
        const radius = Math.hypot(width, height) * (.06 + position * .7);
        fill = ctx.createRadialGradient(width / 2, height / 2, radius, width / 2, height / 2, radius + width * .06);
        fill.addColorStop(0, 'transparent');
        fill.addColorStop(.33, color);
        fill.addColorStop(1, 'transparent');
      }
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
  function clip(tpl, start, duration, options) {
    const id = tpl.id;
    if (!fields[id]) return null;
    const url = options.prim || tpl.defaultImage;
    return {
      id: `motion-effect-${globalThis.crypto.randomUUID()}`, name: tpl.title, url,
      file: {name: tpl.title, url, isImage: true}, start, duration, opacity: 1, scale: 1,
      motionTemplateEffect: {
        template: {id, defaultImage: url, secondaryImage: options.sec || tpl.secondaryImage},
        settings: settings(id)
      }
    };
  }
  function audioClip(clip) {
    const config = clip.motionTemplateEffect;
    if (config?.template.id !== bass || !config.settings.volume) return null;
    const {timing, bassHz, volume, decay} = config.settings;
    const rate = 16000;
    const count = Math.ceil(rate * clip.duration);
    const bytes = new Uint8Array(44 + count * 2);
    const wav = new DataView(bytes.buffer);
    const mark = (offset, tag) => bytes.set([...tag].map(letter => letter.charCodeAt(0)), offset);
    mark(0, 'RIFF');
    wav.setUint32(4, bytes.length - 8, true);
    mark(8, 'WAVEfmt ');
    wav.setUint32(16, 16, true);
    wav.setUint16(20, 1, true);
    wav.setUint16(22, 1, true);
    wav.setUint32(24, rate, true);
    wav.setUint32(28, rate * 2, true);
    wav.setUint16(32, 2, true);
    wav.setUint16(34, 16, true);
    mark(36, 'data');
    wav.setUint32(40, count * 2, true);
    const drop = timing * clip.duration;
    const tail = decay * clip.duration;
    for (let i = 0; i < count; i++) {
      const t = i / rate;
      const elapsed = t - drop;
      const rise = clamp(t / drop);
      const signal = elapsed < 0
        ? Math.sin(2 * Math.PI * (80 * t + 220 * t * rise)) * .24 * Math.sin(Math.PI * rise) * rise
        : Math.sin(2 * Math.PI * bassHz * elapsed) * clamp(elapsed / .012) * (1 - clamp(elapsed / tail)) ** 2;
      wav.setInt16(44 + i * 2, signal * volume * 32767, true);
    }
    let binary = '';
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const url = `data:audio/wav;base64,${btoa(binary)}`;
    const name = 'Sub-bass riser and drop.wav';
    return {id: clip.id + '-audio', name, url, file: {name, url, isAudio: true}, start: clip.start, duration: clip.duration, volume: 1};
  }
  window.MotionTemplateEffects = {supports: id => Object.hasOwn(fields, id), mount, step, inspector, draw, clip, audioClip};
})();
