(() => {
  // Maps 0.00 -> 5.00s directly 1:1 to REF 3:01.00 -> 3:06.00 (181.00 -> 186.00s)
  const DURATION = 5.0;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutBack = (t, s = 1.65) => { const x = clamp(t) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
  const easeInOutCubic = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123; return x - Math.floor(x); };
  const cleanText = (v, max = 42) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const safeColor = (v, fb) => (typeof v === 'string' && v.trim() && v.length <= 36) ? v.trim() : fb;
  const imgW = im => (im && (im.naturalWidth || im.width)) || 0;
  const imgH = im => (im && (im.naturalHeight || im.height)) || 0;
  const ready = im => !!(im && (im.complete === undefined ? (im.width > 0 && im.height > 0) : (im.complete && im.naturalWidth > 0 && im.naturalHeight > 0)));
  const setHQ = ctx => { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; };

  // Embedded instant normalized shapes extracted directly from /assets/geo/world-regions.json (zero startup latency!)
  const BUILTIN_SHAPES = {
    'New York': {
      w: 1.0, h: 0.778, pin: [0.68, 0.30],
      rings: [[[0.0,0.428],[0.075,0.392],[0.104,0.373],[0.107,0.359],[0.099,0.352],[0.093,0.345],[0.09,0.333],[0.089,0.3],[0.075,0.267],[0.116,0.248],[0.165,0.239],[0.239,0.239],[0.317,0.239],[0.374,0.239],[0.403,0.189],[0.447,0.139],[0.459,0.123],[0.494,0.102],[0.505,0.088],[0.583,0.019],[0.623,0.002],[0.642,0.002],[0.678,0.002],[0.784,0.0],[0.816,0.012],[0.816,0.04],[0.821,0.095],[0.819,0.128],[0.812,0.142],[0.805,0.163],[0.812,0.196],[0.812,0.217],[0.807,0.246],[0.81,0.248],[0.818,0.239],[0.828,0.253],[0.828,0.286],[0.827,0.326],[0.827,0.359],[0.824,0.381],[0.823,0.406],[0.816,0.435],[0.808,0.464],[0.799,0.494],[0.799,0.511],[0.796,0.544],[0.795,0.577],[0.793,0.61],[0.791,0.643],[0.799,0.657],[0.786,0.665],[0.768,0.678],[0.78,0.697],[0.761,0.716],[0.744,0.726],[0.734,0.738],[0.744,0.711],[0.748,0.665],[0.737,0.652],[0.744,0.695],[0.732,0.688],[0.707,0.672],[0.682,0.657],[0.656,0.641],[0.641,0.627],[0.613,0.613],[0.603,0.6],[0.597,0.579],[0.599,0.561],[0.593,0.551],[0.575,0.541],[0.561,0.522],[0.525,0.522],[0.491,0.522],[0.455,0.522],[0.421,0.522],[0.385,0.522],[0.35,0.522],[0.316,0.522],[0.28,0.522],[0.246,0.522],[0.21,0.522],[0.176,0.522],[0.14,0.522],[0.104,0.522],[0.07,0.522],[0.034,0.522],[0.0,0.522],[0.0,0.475],[0.0,0.428]],[[0.922,0.697],[0.913,0.709],[0.921,0.711],[0.929,0.707],[0.935,0.7],[0.95,0.691],[0.964,0.686],[0.968,0.686],[0.975,0.691],[0.987,0.688],[1.0,0.685],[0.944,0.714],[0.933,0.716],[0.916,0.724],[0.901,0.731],[0.891,0.733],[0.836,0.756],[0.831,0.756],[0.826,0.754],[0.781,0.764],[0.762,0.766],[0.746,0.769],[0.758,0.761],[0.758,0.757],[0.756,0.754],[0.748,0.756],[0.742,0.764],[0.732,0.768],[0.729,0.757],[0.733,0.75],[0.738,0.742],[0.748,0.731],[0.763,0.724],[0.771,0.717],[0.777,0.723],[0.779,0.716],[0.782,0.711],[0.788,0.709],[0.798,0.709],[0.804,0.707],[0.808,0.705],[0.813,0.705],[0.824,0.709],[0.836,0.707],[0.846,0.702],[0.856,0.7],[0.882,0.7],[0.907,0.697],[0.919,0.69],[0.94,0.672],[0.953,0.669],[0.933,0.688],[0.922,0.697]],[[0.709,0.778],[0.702,0.778],[0.709,0.763],[0.72,0.754],[0.724,0.756],[0.724,0.761],[0.723,0.766],[0.715,0.775],[0.709,0.778]]]
    },
    'Florida': {
      w: 1.0, h: 0.967, pin: [0.76, 0.46],
      rings: [[[0.015,0.093],[0.021,0.084],[0.023,0.067],[0.024,0.049],[0.0,0.021],[0.001,0.0],[0.086,0.0],[0.172,0.0],[0.258,0.0],[0.343,0.0],[0.359,0.036],[0.372,0.042],[0.415,0.045],[0.457,0.048],[0.499,0.051],[0.54,0.054],[0.583,0.057],[0.625,0.06],[0.668,0.063],[0.71,0.064],[0.714,0.078],[0.717,0.091],[0.727,0.094],[0.738,0.078],[0.736,0.052],[0.74,0.033],[0.747,0.028],[0.758,0.028],[0.808,0.04],[0.823,0.109],[0.841,0.181],[0.887,0.292],[0.938,0.376],[0.93,0.395],[0.931,0.422],[0.946,0.464],[0.926,0.422],[0.926,0.371],[0.921,0.382],[0.915,0.398],[0.91,0.371],[0.914,0.359],[0.903,0.347],[0.899,0.335],[0.898,0.353],[0.907,0.392],[0.921,0.422],[0.989,0.587],[1.0,0.627],[0.992,0.729],[0.988,0.772],[0.985,0.766],[0.967,0.805],[0.958,0.849],[0.932,0.864],[0.893,0.871],[0.86,0.877],[0.853,0.858],[0.861,0.85],[0.882,0.859],[0.866,0.847],[0.844,0.811],[0.826,0.774],[0.779,0.751],[0.759,0.684],[0.747,0.675],[0.764,0.645],[0.752,0.654],[0.74,0.668],[0.731,0.644],[0.74,0.605],[0.718,0.608],[0.718,0.623],[0.703,0.618],[0.683,0.59],[0.654,0.531],[0.65,0.521],[0.673,0.497],[0.689,0.473],[0.682,0.464],[0.673,0.467],[0.657,0.452],[0.658,0.464],[0.661,0.482],[0.654,0.491],[0.644,0.492],[0.634,0.482],[0.642,0.413],[0.656,0.334],[0.656,0.316],[0.571,0.232],[0.472,0.135],[0.429,0.145],[0.429,0.16],[0.417,0.163],[0.371,0.184],[0.348,0.187],[0.319,0.193],[0.294,0.195],[0.29,0.174],[0.299,0.189],[0.303,0.18],[0.278,0.153],[0.262,0.132],[0.257,0.121],[0.265,0.106],[0.246,0.114],[0.244,0.124],[0.23,0.118],[0.152,0.09],[0.196,0.088],[0.189,0.081],[0.163,0.078],[0.143,0.079],[0.122,0.09],[0.053,0.099],[0.064,0.09],[0.083,0.075],[0.075,0.067],[0.064,0.069],[0.056,0.082],[0.042,0.099],[0.013,0.103],[0.02,0.091]],[[0.356,0.204],[0.343,0.208],[0.328,0.205],[0.338,0.204],[0.344,0.205],[0.36,0.198],[0.37,0.192],[0.379,0.19],[0.356,0.204]],[[0.981,0.557],[0.984,0.569],[0.972,0.542],[0.956,0.503],[0.948,0.472],[0.954,0.481],[0.959,0.497],[0.981,0.557]],[[0.731,0.666],[0.73,0.675],[0.723,0.66],[0.719,0.644],[0.726,0.648],[0.731,0.666]],[[0.736,0.681],[0.732,0.684],[0.723,0.681],[0.718,0.677],[0.715,0.666],[0.723,0.677],[0.726,0.68],[0.736,0.681]],[[0.956,0.877],[0.93,0.906],[0.932,0.898],[0.943,0.883],[0.946,0.876],[0.954,0.871],[0.96,0.864],[0.96,0.853],[0.97,0.847],[0.972,0.846],[0.956,0.877]],[[0.897,0.928],[0.894,0.928],[0.895,0.925],[0.901,0.921],[0.902,0.922],[0.902,0.925],[0.897,0.928]],[[0.869,0.94],[0.862,0.945],[0.856,0.942],[0.862,0.939],[0.883,0.934],[0.875,0.939],[0.869,0.94]],[[0.83,0.951],[0.826,0.954],[0.824,0.952],[0.824,0.948],[0.819,0.939],[0.819,0.936],[0.832,0.945],[0.832,0.948],[0.83,0.951]],[[0.799,0.958],[0.791,0.96],[0.797,0.954],[0.8,0.945],[0.804,0.952],[0.804,0.957],[0.799,0.958]],[[0.771,0.967],[0.767,0.967],[0.767,0.964],[0.772,0.961],[0.776,0.961],[0.776,0.966],[0.771,0.967]]]
    }
  };

  // Curated top options shown in dropdown (plus ALL 177 countries & 294 world regions resolved by name!)
  const REGION_PRESETS = [
    'New York', 'Florida', 'California', 'Texas',
    'Italy', 'United States of America', 'Canada', 'United Kingdom', 'France', 'Germany',
    'Spain', 'Portugal', 'Switzerland', 'Brazil', 'Argentina', 'Mexico', 'Japan', 'China',
    'India', 'Australia', 'South Africa', 'Egypt', 'Turkey', 'Russia', 'Custom Draw / Cutout'
  ];

  // Runtime cache of parsed world-regions.json & ACCURATE_WORLD_MAP.countries polygons
  const geoShapeCache = { ...BUILTIN_SHAPES };
  let worldRegionsLoaded = false;
  let worldRegionsLoading = false;

  function normalizeGeoFeature(geom) {
    if (!geom) return null;
    const rawRings = [];
    if (geom.type === 'Polygon' && Array.isArray(geom.coordinates?.[0])) {
      rawRings.push(geom.coordinates[0]);
    } else if (geom.type === 'MultiPolygon' && Array.isArray(geom.coordinates)) {
      for (const poly of geom.coordinates) {
        if (Array.isArray(poly?.[0]) && poly[0].length >= 4) rawRings.push(poly[0]);
      }
    }
    if (!rawRings.length) return null;
    const allPts = rawRings.flat();
    let lon0 = Infinity, lon1 = -Infinity, lat0 = Infinity, lat1 = -Infinity;
    for (const [x, y] of allPts) {
      if (x < lon0) lon0 = x; if (x > lon1) lon1 = x;
      if (y < lat0) lat0 = y; if (y > lat1) lat1 = y;
    }
    const cosL = Math.max(0.25, Math.cos(((lat0 + lat1) * 0.5) * Math.PI / 180));
    const w = Math.max(0.01, (lon1 - lon0) * cosL);
    const h = Math.max(0.01, lat1 - lat0);
    const sc = Math.max(w, h);
    const rings = rawRings.map(r => r.map(([x, y]) => [((x - lon0) * cosL) / sc, (lat1 - y) / sc]));
    return { w: w / sc, h: h / sc, pin: [w / sc * 0.56, h / sc * 0.36], rings };
  }

  function parseSvgPathToShape(pathStr) {
    if (!pathStr || typeof pathStr !== 'string') return null;
    const rings = [];
    let cur = null;
    const re = /([MLZ])\s*([-\d.]+)?\s*([-\d.]+)?/gi;
    let m;
    while ((m = re.exec(pathStr)) !== null) {
      const cmd = m[1].toUpperCase();
      if (cmd === 'M') {
        if (cur && cur.length >= 3) rings.push(cur);
        cur = [[parseFloat(m[2]), parseFloat(m[3])]];
      } else if (cmd === 'L' && cur) {
        cur.push([parseFloat(m[2]), parseFloat(m[3])]);
      } else if (cmd === 'Z' && cur) {
        if (cur.length >= 3) rings.push(cur);
        cur = null;
      }
    }
    if (cur && cur.length >= 3) rings.push(cur);
    if (!rings.length) return null;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const r of rings) for (const [x, y] of r) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    const w = Math.max(0.01, x1 - x0), h = Math.max(0.01, y1 - y0);
    const sc = Math.max(w, h);
    return {
      w: w / sc, h: h / sc,
      pin: [w / sc * 0.56, h / sc * 0.38],
      rings: rings.map(r => r.map(([x, y]) => [(x - x0) / sc, (y - y0) / sc]))
    };
  }

  function ensureWorldRegionsLoaded() {
    if (worldRegionsLoaded || worldRegionsLoading || typeof fetch !== 'function') return;
    worldRegionsLoading = true;
    fetch('/assets/geo/world-regions.json')
      .then(res => res.ok ? res.json() : null)
      .then(json => {
        if (json?.features) {
          for (const ft of json.features) {
            const name = ft?.properties?.name;
            if (!name || BUILTIN_SHAPES[name]) continue;
            const norm = normalizeGeoFeature(ft.geometry);
            if (norm) geoShapeCache[name.toLowerCase()] = norm;
          }
        }
        worldRegionsLoaded = true;
      })
      .catch(() => {})
      .finally(() => { worldRegionsLoading = false; });
  }

  function resolveShape(name, customPolyJson) {
    // 1. User manually drawn polygon overrides preset
    if (customPolyJson && typeof customPolyJson === 'string' && customPolyJson.trim().startsWith('[')) {
      try {
        const pts = JSON.parse(customPolyJson);
        if (Array.isArray(pts) && pts.length >= 3) {
          let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
          for (const p of pts) {
            const px = Number(p[0]), py = Number(p[1]);
            if (px < x0) x0 = px; if (px > x1) x1 = px;
            if (py < y0) y0 = py; if (py > y1) y1 = py;
          }
          const w = Math.max(0.01, x1 - x0), h = Math.max(0.01, y1 - y0);
          const sc = Math.max(w, h);
          return {
            w: w / sc, h: h / sc,
            pin: [w / sc * 0.56, h / sc * 0.38],
            rings: [pts.map(p => [(Number(p[0]) - x0) / sc, (Number(p[1]) - y0) / sc])]
          };
        }
      } catch (_) {}
    }
    const key = String(name || 'New York').trim();
    if (geoShapeCache[key]) return geoShapeCache[key];
    const lk = key.toLowerCase();
    if (geoShapeCache[lk]) return geoShapeCache[lk];
    // 2. Check window.ACCURATE_WORLD_MAP.countries (177 countries already loaded!)
    const countries = (typeof window !== 'undefined' && window.ACCURATE_WORLD_MAP?.countries) || null;
    if (countries) {
      const exact = countries[key];
      const hitKey = exact ? key : Object.keys(countries).find(k => k.toLowerCase() === lk || k.toLowerCase().includes(lk));
      if (hitKey && countries[hitKey]) {
        const val = countries[hitKey];
        const pathStr = typeof val === 'string' ? val : (val.path || val.d || '');
        const parsed = parseSvgPathToShape(pathStr);
        if (parsed) { geoShapeCache[lk] = parsed; return parsed; }
      }
    }
    // 3. Kick off lazy fetch of world-regions.json (294 states/regions)
    ensureWorldRegionsLoaded();
    return BUILTIN_SHAPES['New York'];
  }

  const fields = [
    ['pmRegionA', 'Stop A country / region', REGION_PRESETS],
    ['pmLabelA', 'Stop A label', 'New York'],
    ['pmRegionB', 'Stop B country / region', REGION_PRESETS],
    ['pmLabelB', 'Stop B label', 'Florida'],
    ['pmJobLabel1', 'Callout 1 (backdrop)', 'sign painter'],
    ['pmJobLabel2', 'Callout 2 (backdrop)', 'a waiter'],
    ['pmAccent', 'Label gold color', '#fff228'],
    ['pmPinColor', 'Pushpin color', '#e0161c'],
    ['pmShapeColor', 'Silhouette fill color', '#ffffff'],
    ['pmCutoutAImg', 'Stop A silhouette cutout PNG', 'image', null, null, ''],
    ['pmCutoutBImg', 'Stop B silhouette cutout PNG', 'image', null, null, ''],
    ['pmBackdropImg', 'Stage backdrop image / cutout', 'image', null, null, ''],
    ['pmCustomPolyA', 'Stop A custom drawn polygon (JSON)', ''],
    ['pmCustomPolyB', 'Stop B custom drawn polygon (JSON)', '']
  ];

  const cache = {};
  function getBuf(key, w, h) {
    const iw = Math.max(1, Math.round(w));
    const ih = Math.max(1, Math.round(h));
    let e = cache[key];
    if (!e || e.c.width !== iw || e.c.height !== ih) {
      const c = document.createElement('canvas');
      c.width = iw; c.height = ih;
      e = { c, ctx: c.getContext('2d'), sig: '' };
      cache[key] = e;
    }
    return e;
  }

  function getBokehDot() {
    const e = getBuf('pm_bokeh', 64, 64);
    if (e.sig === 'ready') return e.c;
    const g = e.ctx;
    g.clearRect(0, 0, 64, 64);
    const rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0.0, 'rgba(255,228,175,0.90)');
    rg.addColorStop(0.45, 'rgba(245,165,68,0.34)');
    rg.addColorStop(1.0, 'rgba(200,90,20,0.0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 64, 64);
    e.sig = 'ready';
    return e.c;
  }

  // Warm dark amber-obsidian ember stage with twin horizontal golden lens flares (matches REF 181.0 -> 184.4s!)
  function drawEmberStage(ctx, w, h, t, panY = 0) {
    const bg = ctx.createRadialGradient(w * 0.50, h * 0.48, w * 0.04, w * 0.50, h * 0.50, Math.hypot(w, h) * 0.65);
    bg.addColorStop(0.00, '#2a0e05');
    bg.addColorStop(0.48, '#170703');
    bg.addColorStop(1.00, '#060100');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm golden horizontal lens flare beams on left & right mid-horizon
    const flareA = mix(0.22, 0.05, smooth(span(t, 2.2, 3.6)));
    if (flareA > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const ly = h * (0.45 + panY * 0.12);
      const fl = ctx.createRadialGradient(w * 0.06, ly, 4, w * 0.06, ly, w * 0.42);
      fl.addColorStop(0.0, `rgba(255,195,88,${flareA.toFixed(3)})`);
      fl.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = fl;
      ctx.fillRect(0, 0, w, h);

      const fr = ctx.createRadialGradient(w * 0.94, ly, 4, w * 0.94, ly, w * 0.42);
      fr.addColorStop(0.0, `rgba(255,185,78,${(flareA * 0.92).toFixed(3)})`);
      fr.addColorStop(1.0, 'rgba(0,0,0,0)');
      ctx.fillStyle = fr;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Drifting amber bokeh motes & tiny crisp dust specks
    const bokeh = getBokehDot();
    ctx.save();
    for (let i = 0; i < 38; i++) {
      const s = i * 6.31 + 2.7;
      const isB = hash(s + 17) > 0.58;
      const depth = 0.4 + hash(s + 5) * 1.0;
      const px = ((((hash(s) + t * 0.012 * depth) % 1.14) + 1.14) % 1.14 - 0.07) * w;
      const py = ((((hash(s + 11) - t * 0.022 * depth - panY * 0.25 * depth) % 1.14) + 1.14) % 1.14 - 0.07) * h;
      const tw = 0.55 + 0.45 * Math.sin(t * (1.4 + (i % 4) * 0.4) + s);
      if (isB) {
        const r = Math.max(4, h * (0.008 + hash(s + 19) * 0.018) * depth);
        ctx.globalAlpha = clamp((0.10 + hash(s + 23) * 0.16) * tw);
        ctx.drawImage(bokeh, px - r, py - r, r * 2, r * 2);
      } else {
        const r = Math.max(0.8, h * (0.0014 + hash(s + 29) * 0.002));
        ctx.globalAlpha = clamp((0.30 + hash(s + 37) * 0.45) * tw);
        ctx.fillStyle = i % 3 === 0 ? '#ffd890' : '#fff7e8';
        ctx.fillRect(px, py, r * 1.4, r);
      }
    }
    ctx.restore();
  }

  // Render crisp glowing white country/state silhouette OR custom uploaded cutout PNG
  function drawLocationSilhouette(ctx, slotKey, shape, customImg, cx, cy, boxSize, fillHex, alpha = 1) {
    if (alpha <= 0.01) return { pinX: cx, pinY: cy };
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);

    if (ready(customImg)) {
      const asp = imgW(customImg) / Math.max(1, imgH(customImg));
      const dw = asp >= 1 ? boxSize : boxSize * asp;
      const dh = asp >= 1 ? boxSize / asp : boxSize;
      // Clean white silhouette tint from any transparent cutout PNG
      const eb = getBuf(`pmCut_${slotKey}`, Math.round(dw), Math.round(dh));
      const sig = `${customImg.src}|${Math.round(dw)}x${Math.round(dh)}|${fillHex}`;
      if (eb.sig !== sig) {
        const g = eb.ctx;
        g.clearRect(0, 0, eb.c.width, eb.c.height);
        setHQ(g);
        g.drawImage(customImg, 0, 0, eb.c.width, eb.c.height);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = fillHex;
        g.fillRect(0, 0, eb.c.width, eb.c.height);
        g.globalCompositeOperation = 'source-over';
        eb.sig = sig;
      }
      ctx.drawImage(eb.c, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
      ctx.restore();
      return { pinX: cx + dw * 0.14, pinY: cy - dh * 0.16 };
    }

    const drawW = boxSize * shape.w;
    const drawH = boxSize * shape.h;
    const x0 = cx - drawW * 0.5;
    const y0 = cy - drawH * 0.5;

    ctx.beginPath();
    for (const ring of shape.rings) {
      if (!ring.length) continue;
      ctx.moveTo(x0 + ring[0][0] * boxSize, y0 + ring[0][1] * boxSize);
      for (let i = 1; i < ring.length; i++) {
        ctx.lineTo(x0 + ring[i][0] * boxSize, y0 + ring[i][1] * boxSize);
      }
      ctx.closePath();
    }
    // Subtle dark outer halo + crisp bright pure-white silhouette fill
    ctx.save();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = Math.max(4, boxSize * 0.018);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = fillHex;
    ctx.fill('evenodd');
    ctx.restore();

    return {
      pinX: x0 + shape.pin[0] * boxSize,
      pinY: y0 + shape.pin[1] * boxSize
    };
  }

  // Glossy 3D crimson-red pushpin with metallic silver needle (matches REF 181.80 -> 184.40s!)
  function draw3DPushpin(ctx, tipX, tipY, sizePx, dropP, pinHex) {
    if (dropP <= 0.01) return;
    const p = clamp(dropP);
    const bounce = easeOutBack(p, 1.8);
    const lift = (1 - Math.min(1, p * 1.15)) * sizePx * 1.45;
    const alpha = smooth(span(p, 0, 0.25));
    const col = safeColor(pinHex, '#e0161c');

    ctx.save();
    ctx.globalAlpha *= alpha;
    // Soft ground contact shadow cast diagonally on the white silhouette
    const shA = clamp(0.32 * p);
    ctx.fillStyle = `rgba(20, 8, 4, ${shA.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(tipX + sizePx * 0.04, tipY + sizePx * 0.02, sizePx * 0.14 * bounce, sizePx * 0.055 * bounce, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Tilted 3D pushpin body anchored right at needle tip
    ctx.translate(tipX, tipY - lift);
    ctx.rotate(0.56); // ~32 deg tilted right like REF!
    const sc = mix(0.72, 1.0, bounce);
    ctx.scale(sc, sc);

    // Metallic silver needle shaft
    const ng = ctx.createLinearGradient(-sizePx * 0.04, 0, sizePx * 0.04, 0);
    ng.addColorStop(0.0, '#787b82');
    ng.addColorStop(0.45, '#f2f4f7');
    ng.addColorStop(1.0, '#50545c');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-sizePx * 0.032, -sizePx * 0.42);
    ctx.lineTo(sizePx * 0.032, -sizePx * 0.42);
    ctx.closePath();
    ctx.fill();

    // Glossy 3D spherical red pinhead
    const hr = sizePx * 0.27;
    const hy = -sizePx * 0.56;
    const hg = ctx.createRadialGradient(-hr * 0.34, hy - hr * 0.36, hr * 0.08, 0, hy, hr * 1.08);
    hg.addColorStop(0.00, '#ff9898');
    hg.addColorStop(0.24, col);
    hg.addColorStop(0.76, '#8f070c');
    hg.addColorStop(1.00, '#3e0204');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, hy, hr, 0, Math.PI * 2);
    ctx.fill();

    // Crisp glossy specular highlight arc
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.ellipse(-hr * 0.34, hy - hr * 0.36, hr * 0.24, hr * 0.14, -0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Fast soft gold italic serif typography (zero CPU shadowBlur!)
  function drawGoldItalicLabel(ctx, text, cx, cy, sizePx, accent, prog = 1, alpha = 1) {
    if (!text || alpha <= 0.01 || prog <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= clamp(alpha);
    ctx.translate(cx, cy);
    ctx.scale(0.90, 1.0);
    ctx.font = `italic 700 ${sizePx.toFixed(1)}px "Georgia", "Libre Baskerville", "Times New Roman", serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (prog < 0.995) {
      const tw = (ctx.measureText(text).width || sizePx * 0.55 * text.length) * 1.08;
      ctx.beginPath();
      ctx.rect(-tw * 0.52, -sizePx * 0.85, tw * 1.04 * prog, sizePx * 1.70);
      ctx.clip();
    }
    const ox = Math.max(1.5, sizePx * 0.024);
    const oy = Math.max(2.0, sizePx * 0.036);
    ctx.save();
    ctx.globalAlpha *= 0.50;
    ctx.fillStyle = 'rgba(0,0,0,0.92)';
    ctx.fillText(text, ox * 1.5, oy * 1.5);
    ctx.restore();

    const g = ctx.createLinearGradient(0, -sizePx * 0.48, 0, sizePx * 0.46);
    g.addColorStop(0.0, '#fff77a');
    g.addColorStop(0.38, safeColor(accent, '#fff228'));
    g.addColorStop(1.0, '#c89a08');
    ctx.fillStyle = g;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // White dashed curved travel path connecting Stop A down to Stop B (matches REF 183.40 -> 185.80s!)
  function drawDashedRoute(ctx, x1, y1, x2, y2, prog, w) {
    const p = clamp(prog);
    if (p <= 0.01) return;
    ctx.save();
    ctx.strokeStyle = '#f5f5f5';
    ctx.lineWidth = Math.max(3, w * 0.0085);
    ctx.lineCap = 'round';
    ctx.setLineDash([w * 0.026, w * 0.022]);
    // Approximate quadratic curve length via progressive clipping
    const cpx = mix(x1, x2, 0.25) - w * 0.08;
    const cpy = mix(y1, y2, 0.50);
    const topY = Math.min(y1, y2) - w * 0.04;
    const botY = Math.max(y1, y2) + w * 0.04;
    ctx.beginPath();
    ctx.rect(0, topY, w, (botY - topY) * p);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cpx, cpy, x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  // Fast 0.5x directional smear during the vertical whip-pan A -> B
  function drawVerticalSmear(ctx, w, h, amtY, drawFn) {
    if (Math.abs(amtY) < 0.006) { drawFn(ctx); return; }
    const sw = Math.max(160, Math.round(w * 0.5));
    const sh = Math.max(90, Math.round(h * 0.5));
    const sb = getBuf('pmSmearV', sw, sh);
    sb.ctx.save();
    sb.ctx.setTransform(1, 0, 0, 1, 0, 0);
    sb.ctx.clearRect(0, 0, sw, sh);
    sb.ctx.scale(sw / w, sh / h);
    drawFn(sb.ctx);
    sb.ctx.restore();
    for (let i = 0; i < 4; i++) {
      const f = (i / 3) - 0.5;
      ctx.save();
      ctx.globalAlpha = i === 1 || i === 2 ? 0.58 : 0.28;
      ctx.drawImage(sb.c, 0, f * amtY * h, w, h);
      ctx.restore();
    }
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const t = clamp(time, 0, 1) * DURATION; // 0.00 .. 5.00s (REF = 181.00 + t)
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    const regionA = cleanText(c.pmRegionA ?? 'New York', 48);
    const regionB = cleanText(c.pmRegionB ?? 'Florida', 48);
    const labelA = cleanText(c.pmLabelA ?? (regionA === 'Custom Draw / Cutout' ? 'Stop A' : regionA), 36);
    const labelB = cleanText(c.pmLabelB ?? (regionB === 'Custom Draw / Cutout' ? 'Stop B' : regionB), 36);
    const job1 = cleanText(c.pmJobLabel1 ?? 'sign painter', 32);
    const job2 = cleanText(c.pmJobLabel2 ?? 'a waiter', 32);
    const accent = safeColor(c.pmAccent, '#fff228');
    const pinHex = safeColor(c.pmPinColor, '#e0161c');
    const shapeHex = safeColor(c.pmShapeColor, '#ffffff');

    const cutA = c.pmCutoutAImg ? loadImage(c.pmCutoutAImg) : null;
    const cutB = c.pmCutoutBImg ? loadImage(c.pmCutoutBImg) : null;
    const backdropImg = c.pmBackdropImg ? loadImage(c.pmBackdropImg) : null;

    const shapeA = resolveShape(regionA, c.pmCustomPolyA);
    const shapeB = resolveShape(regionB, c.pmCustomPolyB);

    // Continuous camera pan downward from Stop A (0..2.25s) -> Stop B (2.68..5.00s)
    const panP = easeInOutCubic(span(t, 2.25, 2.75));
    const panVel = (t >= 2.22 && t <= 2.78) ? Math.sin(span(t, 2.25, 2.75) * Math.PI) : 0;

    ctx.clearRect(0, 0, w, h);
    drawEmberStage(ctx, w, h, t, panP);

    // Optional user-provided stage backdrop image/cutout fading in cleanly behind Stop B & route!
    if (ready(backdropImg) && t >= 3.45) {
      const bdA = smooth(span(t, 3.45, 4.10)) * 0.58;
      const asp = imgW(backdropImg) / Math.max(1, imgH(backdropImg));
      const cvAsp = w / Math.max(1, h);
      const dw = asp > cvAsp ? h * 1.04 * asp : w * 1.04;
      const dh = asp > cvAsp ? h * 1.04 : (w * 1.04) / asp;
      ctx.save();
      ctx.globalAlpha = bdA;
      setHQ(ctx);
      ctx.drawImage(backdropImg, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
      ctx.restore();
    }

    drawVerticalSmear(ctx, w, h, panVel * 0.14, (g) => {
      // World vertical coordinates: Stop A centered (0.48h), Stop B lowered (1.76h) so panhandle & route match REF!
      const camOffY = -panP * h * 1.12;

      // Dashed white travel route connecting Stop A downward to Stop B (starts at t=2.22s!)
      const routeP = smooth(span(t, 2.22, 3.05));
      const stopAX = w * 0.495;
      const stopAY = h * 0.475 + camOffY;
      const stopBX = w * 0.525;
      const stopBY = h * 1.780 + camOffY;
      if (routeP > 0.01) {
        drawDashedRoute(g, w * 0.480, stopAY + h * 0.16, w * 0.515, stopBY - h * 0.20, routeP, w);
      }

      // === STOP A (default: New York) ===
      if (t < 2.85) {
        const aZoom = mix(0.24, 0.56, easeOutCubic(span(t, 0.00, 1.50))) + smooth(span(t, 1.50, 2.25)) * 0.10;
        const pinAP = span(t, 0.72, 1.15);
        const lblAP = smooth(span(t, 1.80, 2.15));
        const pinInfoA = drawLocationSilhouette(g, 'A', shapeA, cutA, stopAX, stopAY, h * aZoom * 1.00, shapeHex, 1.0);
        if (pinAP > 0.01) {
          draw3DPushpin(g, pinInfoA.pinX, pinInfoA.pinY, h * 0.31, pinAP, pinHex);
        }
        if (lblAP > 0.01) {
          drawGoldItalicLabel(g, labelA, w * 0.415, stopAY - h * 0.02, h * 0.116, accent, lblAP, 1.0);
        }
        if (capture && t < 2.35) {
          capture({ id: 'pm-stop-a', label: labelA, x: stopAX, y: stopAY, width: h * aZoom, height: h * aZoom * 0.78, visible: true });
        }
      }

      // === STOP B (default: Florida) ===
      if (t >= 2.28) {
        const bZoom = mix(0.60, 0.68, easeOutCubic(span(t, 2.55, 3.60)));
        const pinBP = span(t, 2.60, 3.05);
        const lblBP = smooth(span(t, 2.58, 2.90));
        const slideOutB = smooth(span(t, 3.85, 4.75)) * h * 0.28;
        const pinInfoB = drawLocationSilhouette(g, 'B', shapeB, cutB, stopBX, stopBY + slideOutB, h * bZoom * 1.02, shapeHex, 1.0);
        if (pinBP > 0.01) {
          draw3DPushpin(g, pinInfoB.pinX, pinInfoB.pinY, h * 0.36, pinBP, pinHex);
        }
        if (lblBP > 0.01) {
          drawGoldItalicLabel(g, labelB, w * 0.34, stopBY + slideOutB - h * 0.02, h * 0.112, accent, lblBP, 1.0);
        }
        if (capture && t >= 2.60) {
          capture({ id: 'pm-stop-b', label: labelB, x: stopBX, y: stopBY + slideOutB, width: h * bZoom, height: h * bZoom * 0.85, visible: true });
        }
      }

      // === Callout labels flanking dashed route (matches REF "a waiter" & "sign painter"!) ===
      if (t >= 3.70) {
        const j1P = easeOutCubic(span(t, 3.70, 4.10));
        const j2P = easeOutCubic(span(t, 4.20, 4.55));
        drawGoldItalicLabel(g, job1, w * 0.66, h * 0.68, h * 0.082, accent, j1P, 1.0);
        if (j2P > 0.01) {
          drawGoldItalicLabel(g, job2, w * 0.26, h * 0.50, h * 0.082, accent, j2P, 1.0);
        }
      }
    });

    // Subtle cinematic edge vignette
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.28, w * 0.5, h * 0.5, Math.hypot(w, h) * 0.62);
    vig.addColorStop(0.0, 'rgba(0,0,0,0)');
    vig.addColorStop(1.0, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  window.PonziRoutePinMap = {
    id: 'ponzi-route-pin-map',
    duration: DURATION,
    fields,
    regions: REGION_PRESETS,
    draw,
    setCustomPolygon: (slot, pts) => {
      const json = JSON.stringify(pts);
      return slot === 'B' ? { pmCustomPolyB: json, pmRegionB: 'Custom Draw / Cutout' } : { pmCustomPolyA: json, pmRegionA: 'Custom Draw / Cutout' };
    },
    preloadRegions: ensureWorldRegionsLoaded
  };
})();
