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

  function draw(ctx, width, height, data, time) {
    let elapsed = Math.max(0, Number(time) || 0) * 1000 * speed(data) % loopMs;
    let index = 0;
    while (index < durations.length - 1 && elapsed >= durations[index]) {
      elapsed -= durations[index++];
    }
    const word = String(data?.auraWord ?? '').trim();
    const source = load(word ? 'paper' : 'frame', index);
    ctx.save();
    ctx.fillStyle = '#252721';
    ctx.fillRect(0, 0, width, height);
    const scale = Math.max(width / 480, height / 600);
    ctx.translate((width - 480 * scale) / 2, (height - 600 * scale) / 2);
    ctx.scale(scale, scale);
    if (source.naturalWidth) ctx.drawImage(source, 0, 0);
    if (word && source.naturalWidth) {
      const [prefix, , suffix] = plates[index];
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
      ctx.filter = 'blur(0.85px)';
      ctx.fillStyle = '#a69f44';
      ctx.fillRect(left - 5, 316 - size * .83, wordWidth + 10, size * .95);
      ctx.fillStyle = '#181a16';
      ctx.fillText(prefix + word + suffix, left - ctx.measureText(prefix).width, 316);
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
    const kind = data?.auraWord?.trim() ? 'paper' : 'frame';
    const preload = durations.map((_, index) => load(kind, index));
    Promise.allSettled(preload.map(image => image.decode())).then(() => {
      if (canvas.isConnected) step(stage, Number(canvas.dataset.time) || 0, data);
    });
    step(stage, 0, data);
  }

  function inspector(container, data) {
    container.innerHTML = '<div style="display:grid;gap:12px;width:100%"><label>Highlight text <input data-aura-word type="text" maxlength="80" placeholder="Aura"></label><label>Speed <input data-aura-speed type="range" min=".25" max="3" step=".05"><output></output></label></div>';
    const word = container.querySelector('[data-aura-word]');
    const rate = container.querySelector('[data-aura-speed]');
    const output = container.querySelector('output');
    word.value = data?.auraWord || '';
    rate.value = speed(data);
    function update() {
      const config = { ...data, auraMode:true, auraWord:word.value, speed:Number(rate.value) };
      output.textContent = rate.value + '×';
      window.tplSetContextualData?.(id, config);
      const stage = document.getElementById('tpl-modal-preview-stage');
      const canvas = stage?.querySelector('[data-aura-canvas]');
      if (canvas) {
        const time = Number(canvas.dataset.time) || 0;
        const kind = config.auraWord.trim() ? 'paper' : 'frame';
        const preload = durations.map((_, index) => load(kind, index).decode());
        step(stage, time, config);
        Promise.allSettled(preload).then(() => {
          if (canvas.isConnected) step(stage, Number(canvas.dataset.time) || 0, window.tplGetContextualData?.(id) || config);
        });
      }
    }
    output.textContent = rate.value + '×';
    word.addEventListener('input', update);
    rate.addEventListener('input', update);
  }

  window.AuraMatchCut = { draw, mount, step, inspector };
})();
