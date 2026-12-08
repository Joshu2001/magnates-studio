(function () {
  'use strict';
  const id = 'aura-match-cut';
  const durations = [80, 60, 70, 60, 70, 60, 70, 60, 70, 60, 70, 70];
  const loopMs = durations.reduce((sum, duration) => sum + duration, 0);
  const plates = [
    ['The human ', 'Aura', ': an introduction'],
    ['A faint ', 'aura', ' surrounded the figure'],
    ['The concept of ', 'Aura', ' in art'],
    ['What gives a room its ', 'aura', '?'],
    ['On presence and ', 'Aura', ''],
    ['An unexpected ', 'AURA', ' filled the hall'],
    ['Reading the ', 'aura', ' of a place'],
    ['A quiet ', 'aura', ' lingered after dark'],
    ['The language of ', 'Aura', ' and light'],
    ['A subtle ', 'aura', ' around the subject'],
    ['The shifting ', 'Aura', ' of a photograph'],
    ['How an ', 'aura', ' changes with distance']
  ];
  const fonts = ['bold Arial', 'Georgia', 'Arial', 'bold Georgia', 'Arial', 'monospace'];
  const images = new Map();

  function load(kind, index) {
    const url = '/assets/aura-match-cut/' + kind + '-' + index + '.webp';
    if (!images.has(url)) {
      const image = new Image();
      image.src = url;
      images.set(url, image);
    }
    return images.get(url);
  }

  function speed(data) {
    return Math.min(3, Math.max(.25, Number(data?.speed) || 1));
  }

  const controls = {
    highlightBlur: ['Highlight blur', 0.85, 0, 12, 0.05, ' px'],
    surroundingBlur: ['Extra surrounding blur', 0, 0, 16, 0.25, ' px'],
    highlightIntensity: ['Highlight intensity', 100, 0, 200, 1, '%'],
    vignetteIntensity: ['Vignette intensity', 100, 0, 200, 1, '%']
  };
  const defaultColor = '#a69f44';

  function value(data, key) {
    const [, fallback, min, max] = controls[key];
    const number = Number(data?.[key] ?? fallback);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
  }

  function color(data) {
    return /^#[0-9a-f]{6}$/i.test(data?.auraHighlightColor) ? data.auraHighlightColor : defaultColor;
  }

  function imageKind(data) {
    if (color(data) !== defaultColor ||
        Object.keys(controls).some(key => value(data, key) !== controls[key][1])) return 'clean';
    return String(data?.auraWord ?? '').trim() ? 'paper' : 'frame';
  }

  function draw(ctx, width, height, data, time) {
    let elapsed = Math.max(0, Number(time) || 0) * 1000 * speed(data) % loopMs;
    let index = 0;
    while (index < durations.length - 1 && elapsed >= durations[index]) {
      elapsed -= durations[index++];
    }
    const kind = imageKind(data);
    const source = load(kind, index);
    const fallback = source.naturalWidth ? source : load('frame', index);
    const [prefix, originalWord, suffix] = plates[index];
    const word = String(data?.auraWord ?? '').trim() || originalWord;
    ctx.save();
    ctx.fillStyle = '#252721';
    ctx.fillRect(0, 0, width, height);
    const scale = Math.max(width / 480, height / 600);
    ctx.translate((width - 480 * scale) / 2, (height - 600 * scale) / 2);
    ctx.scale(scale, scale);
    if (fallback.naturalWidth) {
      ctx.drawImage(fallback, 0, 0);
      if (kind === 'clean' && fallback === source && value(data, 'surroundingBlur') > 0) {
        ctx.filter = 'blur(' + value(data, 'surroundingBlur') * scale + 'px)';
        ctx.drawImage(source, 0, 0);
        ctx.filter = 'none';
      }
    }
    if (kind !== 'frame' && source.naturalWidth) {
      const [weight, family] = fonts[index % fonts.length].split(' ');
      const font = family || weight;
      const bold = family ? 'bold ' : '';
      let size = [43, 48, 48, 45][index % 4];
      ctx.font = bold + size + 'px ' + font;
      const measured = ctx.measureText(word).width;
      size *= Math.min(1, 420 / Math.max(1, measured));
      ctx.font = bold + size + 'px ' + font;
      const wordWidth = ctx.measureText(word).width;
      const left = (480 - wordWidth) / 2;
      const intensity = value(data, 'highlightIntensity') / 100;
      ctx.filter = 'blur(' + value(data, 'highlightBlur') * scale + 'px)';
      ctx.fillStyle = color(data);
      ctx.globalAlpha = Math.min(1, intensity);
      ctx.fillRect(left - 5, 316 - size * .83, wordWidth + 10, size * .95);
      if (intensity > 1) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.globalAlpha = intensity - 1;
        ctx.fillRect(left - 5, 316 - size * .83, wordWidth + 10, size * .95);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.filter = 'blur(' + .85 * scale + 'px)';
      ctx.fillStyle = '#181a16';
      ctx.fillText(prefix + word + suffix, left - ctx.measureText(prefix).width, 316);
      ctx.filter = 'none';
      if (kind === 'clean') {
        const vignette = value(data, 'vignetteIntensity') / 100;
        ctx.save();
        ctx.translate(240, 306);
        ctx.scale(480 * .61, 600 * .62);
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        for (let stop = 0; stop <= 10; stop++) {
          const radius = stop / 10;
          gradient.addColorStop(radius, 'rgba(0,0,0,' + Math.min(.96, .64 * vignette * radius ** 2.6) + ')');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function step(stage, time, data) {
    const canvas = stage?.querySelector('[data-aura-canvas]');
    if (!canvas) return;
    const width = stage.clientWidth || 480;
    const height = stage.clientHeight || 600;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    canvas.dataset.time = String(time);
    draw(canvas.getContext('2d'), width, height, data, time);
  }

  function mount(stage, data) {
    stage.innerHTML = '<canvas data-aura-canvas style="display:block;width:100%;height:100%"></canvas>';
    const canvas = stage.firstElementChild;
    canvas.width = stage.clientWidth || 480;
    canvas.height = stage.clientHeight || 600;
    const kind = imageKind(data);
    const preload = durations.map((_, index) => load(kind, index));
    Promise.allSettled(preload.map(image => image.decode())).then(() => {
      if (canvas.isConnected) step(stage, Number(canvas.dataset.time) || 0, data);
    });
    step(stage, 0, data);
  }

  function inspector(container, data) {
    const sliders = Object.entries(controls).map(([key, [label, , min, max, step, unit]]) =>
      '<label>' + label + ' <input data-aura-style="' + key + '" type="range" min="' + min +
      '" max="' + max + '" step="' + step + '"><output data-unit="' + unit + '"></output></label>').join('');
    container.innerHTML = '<div style="display:grid;gap:12px;width:100%"><label>Highlight text <input data-aura-word type="text" maxlength="80" placeholder="Aura"></label><label>Speed <input data-aura-speed type="range" min=".25" max="3" step=".05"><output></output></label><label>Highlight color <input data-aura-color type="color"></label>' + sliders + '</div>';
    const word = container.querySelector('[data-aura-word]');
    const rate = container.querySelector('[data-aura-speed]');
    const picker = container.querySelector('[data-aura-color]');
    const output = rate.nextElementSibling;
    const fields = [...container.querySelectorAll('[data-aura-style]')];
    word.value = data?.auraWord || '';
    rate.value = speed(data);
    picker.value = color(data);
    for (const field of fields) {
      field.value = value(data, field.dataset.auraStyle);
      field.nextElementSibling.textContent = field.value + field.nextElementSibling.dataset.unit;
    }
    let pendingKind;
    function update() {
      const config = { ...data, auraMode:true, auraWord:word.value, speed:Number(rate.value) };
      config.auraHighlightColor = picker.value;
      for (const field of fields) {
        config[field.dataset.auraStyle] = Number(field.value);
        field.nextElementSibling.textContent = field.value + field.nextElementSibling.dataset.unit;
      }
      output.textContent = rate.value + '×';
      window.tplSetContextualData?.(id, config);
      const stage = document.getElementById('tpl-modal-preview-stage');
      const canvas = stage?.querySelector('[data-aura-canvas]');
      if (canvas) {
        const time = Number(canvas.dataset.time) || 0;
        const kind = imageKind(config);
        step(stage, time, config);
        if (kind !== pendingKind) {
          pendingKind = kind;
          const preload = durations.map((_, index) => load(kind, index).decode());
          Promise.allSettled(preload).then(() => {
            if (canvas.isConnected) step(stage, Number(canvas.dataset.time) || 0, window.tplGetContextualData?.(id) || config);
          });
        }
      }
    }
    output.textContent = rate.value + '×';
    word.addEventListener('input', update);
    rate.addEventListener('input', update);
    picker.addEventListener('input', update);
    for (const field of fields) field.addEventListener('input', update);
  }

  window.AuraMatchCut = { draw, mount, step, inspector };
})();
