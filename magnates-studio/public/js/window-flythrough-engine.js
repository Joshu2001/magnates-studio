(() => {
  'use strict';

  const id = 'window-flythrough';
  const width = 960;
  const height = 536;
  const boardroom = '/assets/boardroom/';
  const assets = '/assets/window-flythrough/';
  const defaults = {
    skylineUrl: assets + 'skyline.webp',
    cloudsUrl: boardroom + 'clouds.webp',
    roomUrl: boardroom + 'room.webp',
    tableUrl: boardroom + 'table.webp',
    chairsUrl: boardroom + 'chairs.webp',
    direction: 'out', rain: 55, reflections: 45, cloudSpeed: 45, motionBlur: 70
  };
  const panes = [
    [[280,164],[338,164],[338,335],[280,369]],
    [[345,164],[430,164],[430,333],[345,334]],
    [[438,164],[519,164],[519,333],[438,333]],
    [[526,164],[615,164],[615,337],[526,333]],
    [[622,164],[680,164],[680,346],[622,337]],
    [[742,157],[768,145],[768,350],[742,342]],
    [[785,138],[834,116],[834,364],[785,353]],
    [[854,108],[936,73],[936,383],[854,369]]
  ];
  const windowMask = new Path2D();
  for (const [first, ...rest] of panes) {
    windowMask.moveTo(...first);
    for (const point of rest) windowMask.lineTo(...point);
    windowMask.closePath();
  }

  const images = new Map();
  const stages = new WeakMap();
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const noise = seed => {
    const n = Math.sin(seed * 127.1 + 19.2) * 43758.5453;
    return n - Math.floor(n);
  };
  const drops = Array.from({ length: 360 }, (_, index) => ({
    x: 274 + noise(index * 4) * 672,
    phase: noise(index * 4 + 1),
    speed: .055 + noise(index * 4 + 2) * .26,
    length: 1 + noise(index * 4 + 3) ** 3 * 11
  }));

  function image(url) {
    if (!images.has(url)) {
      const media = new Image();
      media.src = url;
      images.set(url, media);
    }
    return images.get(url);
  }

  function cover(ctx, url, x, y, w, h) {
    const media = image(url);
    if (!media.complete || !media.naturalWidth) return;
    const scale = Math.max(w / media.naturalWidth, h / media.naturalHeight);
    const drawWidth = scale * media.naturalWidth;
    const drawHeight = scale * media.naturalHeight;
    ctx.drawImage(media, x + (w - drawWidth) / 2, y + (h - drawHeight) / 2, drawWidth, drawHeight);
  }

  function project(ctx, distance, travel, aimX, aimY) {
    const scale = distance / Math.max(.034, distance - travel);
    ctx.translate(width / 2, height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-aimX, -aimY);
  }

  function glass(ctx, data, time, travel) {
    const strength = 1 - smooth((travel - .75) / .15);
    if (!strength) return;
    ctx.save();
    ctx.clip(windowMask);

    const reflection = strength * clamp(data.reflections / 100);
    const sheen = ctx.createLinearGradient(395, 130, 565, 340);
    sheen.addColorStop(0, 'transparent');
    sheen.addColorStop(.41, 'transparent');
    sheen.addColorStop(.52, `rgba(216,189,152,${reflection * .23})`);
    sheen.addColorStop(.69, `rgba(113,165,206,${reflection * .12})`);
    sheen.addColorStop(1, 'transparent');
    ctx.fillStyle = sheen;
    ctx.fillRect(270, 70, 670, 320);

    const rain = clamp(data.rain / 100);
    const count = Math.round(drops.length * rain);
    ctx.lineWidth = .62;
    for (let i = 0; i < count; i++) {
      const drop = drops[i];
      const y = 68 + ((drop.phase + time * drop.speed) % 1) * 321;
      const x = drop.x + Math.sin(time * .7 + i) * .48;
      const trail = ctx.createLinearGradient(x, y - drop.length, x, y);
      trail.addColorStop(0, 'transparent');
      trail.addColorStop(.83, `rgba(202,223,245,${strength * .46})`);
      trail.addColorStop(1, `rgba(251,240,211,${strength * .71})`);
      ctx.strokeStyle = trail;
      ctx.beginPath();
      ctx.moveTo(x - .7, y - drop.length);
      ctx.quadraticCurveTo(x - .4, y - drop.length * .26, x, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function camera(progress) {
    // Accelerate up to the pane and ease into the exterior hold.
    const travel = progress < .75
      ? Math.pow(progress / .75, 1.7)
      : 1 + .23 * (1 - Math.pow(1 - (progress - .75) / .25, 3));
    const aim = smooth(progress / .6);
    return { travel, x: 480 - 2 * aim, y: 268 - 41 * aim };
  }

  function interior(ctx, data, time, frame, blur) {
    const { travel, x, y } = frame;
    if (travel < .985) {
      ctx.save();
      project(ctx, 1, travel, x, y);
      if (blur > .2) ctx.filter = `blur(${blur}px)`;
      glass(ctx, data, time, travel);
      cover(ctx, data.roomUrl, 0, 0, width, height);
      ctx.restore();
    }
    for (const [url, depth] of [[data.tableUrl, .77], [data.chairsUrl, .69]]) {
      if (travel >= depth - .024) continue;
      ctx.save();
      project(ctx, depth, travel, x, y);
      if (blur > .2) ctx.filter = `blur(${blur * .72}px)`;
      cover(ctx, url, 0, 0, width, height);
      ctx.restore();
    }
  }

  function drawScene(ctx, data, time, progress, edgeBlur) {
    const frame = camera(progress);
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#111b32');
    sky.addColorStop(.48, '#41516f');
    sky.addColorStop(.76, '#a28581');
    sky.addColorStop(1, '#282c40');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const clouds = Math.sin(time * clamp(data.cloudSpeed / 100) * .42) * 94;
    cover(ctx, data.cloudsUrl, -165 + clouds, -86, 1290, 646);
    const cityScale = 1.30 + frame.travel * .15;
    const cityAnchor = .98 - .32 * smooth(frame.travel);
    cover(ctx, data.skylineUrl, (width - width * cityScale) / 2,
      (height - height * cityScale) * cityAnchor,
      width * cityScale, height * cityScale);
    interior(ctx, data, time, frame, edgeBlur);
  }

  const exposureCanvas = document.createElement('canvas');

  function draw(ctx, outputWidth, outputHeight, data, time, duration = 4) {
    const length = Math.max(.1, duration);
    const fraction = clamp(time / length);
    const reverse = data.direction === 'in';
    const progress = reverse ? 1 - fraction : fraction;
    const crossing = Math.exp(-Math.pow((progress - .685) / .075, 2));
    const shutter = crossing * clamp(data.motionBlur / 100);
    const canvasScale = Math.max(outputWidth / width, outputHeight / height);
    ctx.save();
    ctx.translate((outputWidth - width * canvasScale) / 2, (outputHeight - height * canvasScale) / 2);
    ctx.scale(canvasScale, canvasScale);
    drawScene(ctx, data, time, progress, shutter * 2 * canvasScale);
    if (shutter > .12) {
      // Integrate adjacent camera poses so frame edges blur along their travel.
      exposureCanvas.width = width;
      exposureCanvas.height = height;
      const exposure = exposureCanvas.getContext('2d');
      const interval = .028 * shutter;
      for (const [offset, weight] of [[-1, .26], [1, .21]]) {
        const sample = clamp(progress + offset * interval);
        const sampleTime = Math.max(0, time + (reverse ? -1 : 1) * offset * interval * length);
        drawScene(exposure, data, sampleTime, sample, 2 * shutter);
        ctx.globalAlpha = weight;
        ctx.drawImage(exposureCanvas, 0, 0);
      }
    }
    ctx.restore();
  }

  function step(host, time, data, duration = 4) {
    const state = stages.get(host);
    if (!state) return;
    state.time = time;
    state.data = { ...defaults, ...data };
    state.duration = duration;
    const w = Math.max(1, Math.round(host.clientWidth || width));
    const h = Math.max(1, Math.round(host.clientHeight || height));
    if (state.canvas.width !== w) state.canvas.width = w;
    if (state.canvas.height !== h) state.canvas.height = h;
    for (const key of ['skylineUrl', 'cloudsUrl', 'roomUrl', 'tableUrl', 'chairsUrl']) {
      const media = image(state.data[key]);
      if (!media.complete && !state.pending.has(media)) {
        state.pending.add(media);
        media.addEventListener('load', () => {
          if (state.canvas.isConnected) step(host, state.time, state.data, state.duration);
        }, { once: true });
      }
    }
    draw(state.canvas.getContext('2d'), w, h, state.data, time, duration);
  }

  function mount(host, data, duration) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'Window Flythrough preview');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    host.replaceChildren(canvas);
    const state = { canvas, pending: new WeakSet() };
    stages.set(host, state);
    step(host, 0, data, duration);
  }

  function refresh(host, data) {
    const state = stages.get(host);
    if (state) step(host, state.time, data, state.duration);
  }

  function inspector(container, data, panes) {
    const update = patch => window.tplSetContextualData(id, patch);
    container.innerHTML = `
      <div style="display:grid;gap:10px">
        <label data-window-pane="motion">Direction <select data-window-field="direction">
          <option value="out">Room to city</option><option value="in">City to room</option>
        </select></label>
        <label data-window-pane="effects">Rain on glass <input data-window-field="rain" type="range" min="0" max="100"></label>
        <label data-window-pane="look">Glass reflections <input data-window-field="reflections" type="range" min="0" max="100"></label>
        <label data-window-pane="motion">Cloud movement <input data-window-field="cloudSpeed" type="range" min="0" max="100"></label>
        <label data-window-pane="effects">Motion blur <input data-window-field="motionBlur" type="range" min="0" max="100"></label>
        <details open data-window-pane="content"><summary>Exterior media</summary>
          <p>Use a skyline with transparent sky to show clouds behind the buildings.</p>
          <div data-window-media="skylineUrl"></div><div data-window-media="cloudsUrl"></div>
        </details>
        <details data-window-pane="content"><summary>Interior cutouts</summary>
          <p>Use transparent cutouts with the same framing as the original plates.</p>
          <div data-window-media="roomUrl"></div><div data-window-media="tableUrl"></div><div data-window-media="chairsUrl"></div>
        </details>
      </div>`;
    for (const field of container.querySelectorAll('[data-window-field]')) {
      const key = field.dataset.windowField;
      field.value = data[key];
      field.addEventListener('input', () => update({ [key]: field.type === 'range' ? Number(field.value) : field.value }));
    }
    for (const [key, name] of Object.entries({
      skylineUrl: 'Skyline', cloudsUrl: 'Clouds', roomUrl: 'Room and window frame',
      tableUrl: 'Table', chairsUrl: 'Chairs'
    })) {
      const row = container.querySelector(`[data-window-media="${key}"]`);
      row.style.cssText = 'display:grid;gap:4px;margin-block:8px';
      row.innerHTML = `<label>${name} <input type="file" accept="image/*"></label><button type="button">Restore ${name.toLowerCase()}</button><small role="status"></small>`;
      const input = row.querySelector('input');
      const status = row.querySelector('small');
      let revision = 0;
      input.addEventListener('change', async () => {
        const file = input.files[0];
        if (!file) return;
        const operation = ++revision;
        status.textContent = '';
        try {
          const bitmap = await createImageBitmap(file);
          const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
          const plate = document.createElement('canvas');
          plate.width = Math.max(1, Math.round(bitmap.width * scale));
          plate.height = Math.max(1, Math.round(bitmap.height * scale));
          plate.getContext('2d').drawImage(bitmap, 0, 0, plate.width, plate.height);
          bitmap.close();
          if (revision === operation) update({ [key]: plate.toDataURL('image/webp', .86) });
        } catch {
          if (revision === operation) status.textContent = 'This image could not be opened.';
        }
      });
      row.querySelector('button').addEventListener('click', () => {
        revision++;
        input.value = '';
        status.textContent = '';
        update({ [key]: defaults[key] });
      });
    }
    if (panes) {
      for (const key of ['content', 'motion', 'look', 'effects']) {
        const group = document.createElement('div');
        group.style.cssText = 'display:grid;gap:12px;padding:12px';
        group.append(...container.querySelectorAll(`[data-window-pane="${key}"]`));
        panes[key].appendChild(group);
      }
    }
  }

  window.WindowFlythrough = { id, defaults, draw, mount, step, refresh, inspector };
})();
