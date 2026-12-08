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
    vignetteIntensity: ['Vignette intensity', 100, 0, 200, 1, '%'],
    vignetteSize: ['Vignette size', 100, 55, 150, 1, '%']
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

  function vignetteColor(data) {
    return /^#[0-9a-f]{6}$/i.test(data?.auraVignetteColor) ? data.auraVignetteColor : '#000000';
  }

  function imageKind(data) {
    const editable = String(data?.auraWord ?? '').trim() || color(data) !== defaultColor ||
      ['highlightBlur', 'highlightIntensity', 'surroundingBlur'].some(key => value(data, key) !== controls[key][1]);
    return editable ? 'clean' : 'neutral';
  }

  function drawVignette(ctx, width, height, data) {
    const intensity = value(data, 'vignetteIntensity') / 100;
    if (!intensity) return;
    const size = value(data, 'vignetteSize') / 100;
    const rx = width * .59 * size;
    const ry = height * .59 * size;
    const hex = vignetteColor(data);
    const channels = [1, 3, 5].map(offset => parseInt(hex.slice(offset, offset + 2), 16));
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let stop = 0; stop <= 10; stop++) {
      const radius = stop / 10;
      const opacity = Math.min(.98, .64 * intensity * radius ** 2.6);
      gradient.addColorStop(radius, 'rgba(' + channels.join(',') + ',' + opacity + ')');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(-width / (2 * rx), -height / (2 * ry), width / rx, height / ry);
    ctx.restore();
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
    if (kind === 'clean' && source.naturalWidth) {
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
    }
    ctx.restore();
    if (source.naturalWidth) drawVignette(ctx, width, height, data);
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
      `<label style="display:grid;gap:5px">
        <span style="display:flex;justify-content:space-between">${label}<output data-aura-value="${key}" data-unit="${unit}"></output></span>
        <input class="rg-range" aria-label="${label}" data-aura-style="${key}" type="range" min="${min}" max="${max}" step="${step}">
      </label>`).join('');
    container.innerHTML = `
      <details open data-rm-preserve="true" class="motion-effect-controls rg-inspector-section" style="width:100%">
        <summary style="cursor:pointer">Scene Settings</summary>
        <div style="display:grid;gap:12px;padding-top:12px">
          <label style="display:grid;gap:5px">Highlight text <input data-aura-word type="text" maxlength="80" placeholder="Aura"></label>
          <label style="display:grid;gap:5px">
            <span style="display:flex;justify-content:space-between">Speed<output data-aura-speed-value></output></span>
            <input class="rg-range" aria-label="Speed" data-aura-speed type="range" min=".25" max="3" step=".05">
          </label>
          <label style="display:flex;justify-content:space-between;align-items:center">Highlight color <input aria-label="Highlight color" data-aura-color type="color"></label>
          <label style="display:flex;justify-content:space-between;align-items:center">Vignette color <input aria-label="Vignette color" data-aura-vignette-color type="color"></label>
          ${sliders}
        </div>
      </details>`;
    const word = container.querySelector('[data-aura-word]');
    const rate = container.querySelector('[data-aura-speed]');
    const picker = container.querySelector('[data-aura-color]');
    const vignettePicker = container.querySelector('[data-aura-vignette-color]');
    const output = container.querySelector('[data-aura-speed-value]');
    const fields = [...container.querySelectorAll('[data-aura-style]')].map(input => {
      const key = input.dataset.auraStyle;
      return { input, key, readout:container.querySelector('[data-aura-value="' + key + '"]') };
    });
    word.value = data?.auraWord || '';
    rate.value = speed(data);
    picker.value = color(data);
    vignettePicker.value = vignetteColor(data);
    for (const { input, key, readout } of fields) {
      input.value = value(data, key);
      readout.textContent = input.value + readout.dataset.unit;
    }
    let pendingKind;
    function update() {
      const config = { ...data, auraMode:true, auraWord:word.value, speed:Number(rate.value) };
      config.auraHighlightColor = picker.value;
      config.auraVignetteColor = vignettePicker.value;
      for (const { input, key, readout } of fields) {
        config[key] = Number(input.value);
        readout.textContent = input.value + readout.dataset.unit;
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
    vignettePicker.addEventListener('input', update);
    for (const { input } of fields) input.addEventListener('input', update);
  }

  window.AuraMatchCut = { draw, mount, step, inspector };
})();
