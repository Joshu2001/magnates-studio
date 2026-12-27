/* Barnum's Own Story — editable five-beat documentary sequence. */
(function () {
  'use strict';

  const ID = 'barnum-library-sequence';
  const ROOT = window.__BARNUM_ASSET_ROOT__ || '/assets/barnum-library-sequence/';
  const URLS = {
    sewingRoom: ROOT + '01_sewing_room_background.webp',
    barnumBook: ROOT + '02_hand_holding_barnum_book.webp',
    library: ROOT + '03_victorian_library_background.webp',
    seatedWriter: ROOT + '04_writer_v2.webp',
    writingDesk: ROOT + '05_writing_desk_with_baked_props.webp',
    sepiaPlate: ROOT + '06_sepia_backplate.webp',
    barnumAndPapers: ROOT + '07_barnum_portrait_v2.webp',
    moneyStack: ROOT + '07_money_stack_v2.webp',
    performers: ROOT + '08_troupe_v2.webp',
    damaskSmoke: ROOT + '09_dark_damask_smoke_backplate.webp',
    redTroupe: ROOT + '08_troupe_v2.webp'
  };
  const W = 1280, H = 720, DURATION = 16.267;
  const media = new Map();
  let stageRef = null, canvas = null, ctx = null;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, p) => a + (b - a) * p;
  function runtime() { return window.REGAARDER_CHAPTER_RUNTIME?.[ID]; }
  function imageFor(id) {
    const cfg = runtime()?.config?.layers?.[id];
    if (cfg && cfg.visible === false) return null;
    const src = cfg?.customImageSrc || URLS[id];
    if (!src) return null;
    if (!media.has(src)) {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { if (window.topCustomizerState?.currentTpl?.id === ID) renderAt(window.topCustomizerState.currentTime || 0); };
      im.src = src; media.set(src, im);
    }
    const im = media.get(src);
    return im?.complete && im.naturalWidth ? im : null;
  }
  function ensureCanvas(stage) {
    if (!stage) return;
    if (stageRef === stage && canvas?.isConnected) return;
    stageRef = stage; stage.innerHTML = ''; stage.style.overflow = 'hidden'; stage.style.background = '#171311';
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    canvas.setAttribute('aria-label', 'Barnum documentary sequence preview');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    stage.appendChild(canvas); ctx = canvas.getContext('2d', { alpha: false });
  }
  function cover(im, zoom = 1, panX = 0, panY = 0, alpha = 1, blur = 0) {
    if (!im) return;
    const scale = Math.max(W / im.naturalWidth, H / im.naturalHeight) * zoom;
    const dw = im.naturalWidth * scale, dh = im.naturalHeight * scale;
    ctx.save(); ctx.globalAlpha = alpha; if (blur) ctx.filter = `blur(${blur}px)`;
    ctx.drawImage(im, (W - dw) / 2 + panX, (H - dh) / 2 + panY, dw, dh); ctx.restore();
  }
  function contain(im, x, y, w, h, scale = 1, alpha = 1, flipX = false) {
    if (!im) return;
    const s = Math.min(w / im.naturalWidth, h / im.naturalHeight) * scale;
    const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
    ctx.save(); ctx.globalAlpha = alpha;
    if (flipX) { ctx.translate(x + w / 2, 0); ctx.scale(-1, 1); ctx.drawImage(im, -dw / 2, y + (h - dh) / 2, dw, dh); }
    else ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  function dust(t, density = 1, red = false) {
    ctx.save();
    for (let i = 0; i < 52; i++) {
      const seed = i * 127.1 + 31.7;
      const x = ((Math.sin(seed) * 43758.5453) % 1 + 1) % 1 * W;
      const y = ((Math.sin(seed * 1.77) * 12345.6789) % 1 + 1) % 1 * H;
      const r = .7 + ((i * 17) % 9) / 8 * 1.6;
      const yy = (y - t * (7 + i % 13) + H * 2) % H;
      const pulse = .15 + .35 * (.5 + .5 * Math.sin(t * 1.7 + i * 2.1));
      ctx.fillStyle = red ? `rgba(255,83,43,${pulse * density})` : `rgba(255,221,158,${pulse * density})`;
      ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function title(text, x, y, size, alpha, align = 'center') {
    ctx.save(); ctx.globalAlpha = alpha; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.font = `700 ${size}px Georgia,serif`; ctx.fillStyle = '#dbad38';
    ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 12; ctx.fillText(text, x, y); ctx.restore();
  }
  function drawScene(index, local, time) {
    const p = clamp(local);
    if (index === 0) {
      const im = imageFor('sewingRoom');
      cover(im, mix(1.08, 1.02, smooth(p)), mix(8, -8, p), 0);
      contain(imageFor('barnumBook'), 15, 30, 540, 660, mix(1.04, .96, p), 1);
      dust(time, .72);
    } else if (index === 1) {
      cover(imageFor('library'), mix(1.06, 1.0, p), mix(10, -10, p), 0);
      contain(imageFor('writingDesk'), 700, 340, 590, 380, 1.04);
      const writerScale = mix(.95, 1.02, smooth(p));
      contain(imageFor('seatedWriter'), 368, 65, 540, 655, writerScale);
      // Small warm title lands over the writer's bookcase/window beat.
      const titleP = smooth((local - .56) / .14);
      title('FAR FROM', 1024, 76, 40, titleP, 'right');
      title('OTHER', 1024, 120, 52, titleP, 'right');
      dust(time, .48);
    } else if (index === 2) {
      cover(imageFor('sepiaPlate'), mix(1.05, 1, p), 0, 0);
      const reveal = smooth((p - .08) / .66);
      const slide = smooth((p - .16) / .48);
      contain(imageFor('moneyStack'), mix(360, 15, slide), 220, 440, 500, 1, reveal);
      contain(imageFor('moneyStack'), mix(480, 825, slide), 220, 440, 500, 1, reveal, true);
      contain(imageFor('barnumAndPapers'), 250, 65, 780, 655, mix(.72, 1.04, reveal), reveal);
      dust(time, .8);
    } else if (index === 3) {
      cover(imageFor('sepiaPlate'), 1.02, 0, 0);
      contain(imageFor('performers'), 58, 95, 1164, 625, mix(.93, 1.02, p));
      dust(time, .65);
    } else {
      cover(imageFor('damaskSmoke'), 1.04, 0, 0);
      // Cold red wash gives the final portrait the original's strong stage-light cue.
      ctx.save(); ctx.fillStyle = 'rgba(129,0,12,.27)'; ctx.fillRect(0, 0, W, H); ctx.restore();
      ctx.save(); ctx.filter = 'grayscale(1) sepia(1) saturate(8) hue-rotate(310deg) brightness(.55)';
      contain(imageFor('redTroupe'), 25, 98, 1230, 580, mix(.94, 1.0, p)); ctx.restore();
      const textAlpha = smooth((p - .12) / .18);
      ctx.save(); ctx.globalAlpha = textAlpha; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 29px Georgia,serif'; ctx.fillStyle = '#f5eee6';
      ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 10;
      ctx.fillText('AS WILD AND UNFEASIBLE AS A RAILROAD TO THE MOON', W / 2, 363); ctx.restore();
      dust(time, .9, true);
    }
  }
  const beats = [0, 3.0, 9.4, 12.25, 14.68, DURATION];
  function renderAt(rawTime) {
    if (!ctx) return;
    const t = clamp(Number(rawTime) || 0, 0, DURATION);
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#15110e'; ctx.fillRect(0, 0, W, H);
    let index = 0;
    while (index < beats.length - 2 && t >= beats[index + 1]) index++;
    const start = beats[index], end = beats[index + 1];
    drawScene(index, (t - start) / (end - start), t);
    // Diagonal paper-sweep handoffs between the five source beats.
    if (index < beats.length - 2) {
      const sweepStart = end - .72;
      if (t > sweepStart) {
        const q = smooth((t - sweepStart) / .72);
        const nextStart = beats[index + 1], nextEnd = beats[index + 2];
        ctx.save();
        const edge = mix(-W * .32, W * 1.32, q);
        ctx.beginPath(); ctx.moveTo(edge - 210, 0); ctx.lineTo(edge + 210, 0);
        ctx.lineTo(edge + 210 - H * .44, H); ctx.lineTo(edge - 210 - H * .44, H); ctx.closePath(); ctx.clip();
        drawScene(index + 1, (t - nextStart) / (nextEnd - nextStart), t);
        ctx.restore();
        // A restrained warm paper edge, synchronized with the wipe.
        ctx.save(); ctx.strokeStyle = `rgba(232,191,128,${.65 * (1 - Math.abs(q - .5) * 2)})`;
        ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(edge, 0); ctx.lineTo(edge - H * .44, H); ctx.stroke(); ctx.restore();
      }
    }
    const vignette = ctx.createRadialGradient(W * .5, H * .47, 210, W * .5, H * .5, 790);
    vignette.addColorStop(0, 'rgba(0,0,0,0)'); vignette.addColorStop(.78, 'rgba(0,0,0,.14)'); vignette.addColorStop(1, 'rgba(0,0,0,.53)');
    ctx.fillStyle = vignette; ctx.fillRect(0, 0, W, H);
  }
  function mountStage(stage) { ensureCanvas(stage); renderAt(window.topCustomizerState?.currentTime || 0); }
  const layerNames = {
    sewingRoom: 'Sewing room · background', barnumBook: 'Barnum book · hand cutout',
    library: 'Victorian library · background', seatedWriter: 'Seated writer · chair cutout',
    writingDesk: 'Writing desk · props baked in', sepiaPlate: 'Sepia paper · background',
    barnumAndPapers: 'Barnum · portrait', moneyStack: 'Vintage dollar bill stack', performers: 'Victorian performers · group cutout',
    damaskSmoke: 'Damask wall · smoke backplate', redTroupe: 'Red lit troupe · group cutout'
  };
  const layers = Object.fromEntries(Object.keys(URLS).map((id) => [id, { visible: true, customImageSrc: '' }]));
  window.REGAARDER_CHAPTER_RUNTIME = window.REGAARDER_CHAPTER_RUNTIME || {};
  window.REGAARDER_CHAPTER_RUNTIME[ID] = {
    key: ID, title: "Barnum's Own Story", duration: DURATION, ready: true, loading: false,
    selectedLayer: 'seatedWriter', config: { schema: ID + '-v1', version: 1, speed: 1, reverse: false, layers },
    stageObjects: Object.keys(URLS).map((id, n) => ({
      id: ID + '-' + id, layerId: id, name: layerNames[id], variant: 'media',
      x: [50, 23, 50, 50, 75, 50, 50, 50, 50, 50][n],
      y: [50, 52, 50, 56, 78, 50, 55, 55, 50, 53][n],
      w: [100, 44, 100, 42, 48, 100, 84, 91, 100, 96][n],
      h: [100, 92, 100, 90, 52, 100, 89, 87, 100, 81][n]
    }))
  };
  const template = {
    id: ID, title: "Barnum's Own Story", category: 'Documentary', origCategory: 'Documentary',
    badge: 'REGAARDER MOTION · SCENE', difficulty: 'Editable Scene', timeToApply: '16 sec', duration: DURATION, previewDuration: DURATION,
    previewGradient: 'linear-gradient(135deg,rgba(48,31,23,.98),rgba(10,10,12,.99))',
    description: 'A five-beat Victorian documentary sequence: Barnum’s book, a writer in a library, the showman and his papers, performers, then a red-lit troupe.',
    tags: ['Regaarder Motion', 'Barnum', 'Victorian', 'Documentary', 'Paper Sweep', 'Layered Reveal'],
    defaultImage: URLS.barnumBook, secondaryImage: URLS.seatedWriter, featured: true
  };
  const catalog = typeof EFFECT_TEMPLATES_DATA !== 'undefined' ? EFFECT_TEMPLATES_DATA : window.EFFECT_TEMPLATES_DATA;
  if (Array.isArray(catalog) && !catalog.some(x => x.id === ID)) catalog.push(template);
  const keyframes = (rows) => rows.map(([time, value, easing]) => ({ time, value, ...(easing ? { easing } : {}) }));
  function clip(name, url, start, duration, fields = {}) {
    return { id: `${ID}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, name, url,
      file: { name, url, isImage: true }, start, duration, zIndex: 10, layerOrder: 'front', ...fields };
  }
  const originalBuild = window.buildClipsForTemplateScene;
  if (typeof originalBuild === 'function') window.buildClipsForTemplateScene = function (tpl, sceneStart, duration, opts) {
    if (tpl?.id !== ID) return originalBuild.call(this, tpl, sceneStart, duration, opts);
    const base = sceneStart || 0, total = Math.min(DURATION, duration || DURATION);
    const img = (id) => runtime()?.config?.layers?.[id]?.customImageSrc || URLS[id];
    const specifications = [
      ['Sewing room', 'sewingRoom', 0, 3.0, 1], ['Barnum book in hand', 'barnumBook', 0, 3.0, 4],
      ['Library', 'library', 2.28, 7.12, 1], ['Seated writer', 'seatedWriter', 2.28, 7.12, 4],
      ['Writing desk with props', 'writingDesk', 2.28, 7.12, 5], ['Sepia paper backplate', 'sepiaPlate', 8.68, 3.57, 1],
      ['Money stack left', 'moneyStack', 8.68, 3.57, 2], ['Money stack right', 'moneyStack', 8.68, 3.57, 3], ['Barnum portrait', 'barnumAndPapers', 8.68, 3.57, 4], ['Performer group', 'performers', 11.53, 3.15, 4],
      ['Damask and smoke', 'damaskSmoke', 13.96, 2.307, 1], ['Red lit troupe', 'redTroupe', 13.96, 2.307, 4]
    ];
    const imageClips = specifications.map(([name, id, localStart, localDur, z]) => clip(name, img(id), base + localStart, Math.max(.2, Math.min(localDur, total - localStart)), {
      zIndex: z, isBackgroundScene: z === 1, layerOrder: z === 1 ? 'back' : 'front',
      keyframes: { opacity: keyframes([[0, 0], [.28, 1], [Math.max(.3, Math.min(localDur, total - localStart) - .22), 1], [Math.max(.3, Math.min(localDur, total - localStart)), 0]]),
        scale: keyframes([[0, id === 'barnumAndPapers' ? .58 : .98], [Math.max(.3, Math.min(localDur, total - localStart)), id === 'barnumAndPapers' ? 1.04 : 1.02]]) }
    }));
    const textClips = [
      clip('title', 'FAR FROM OTHER', base + 6.55, 2.0, { text: 'FAR FROM OTHER', fontFamily: 'Georgia', fontSize: 52, color: '#dbad38', zIndex: 8,
        keyframes: { opacity: keyframes([[0, 0], [.2, 1], [1.8, 1], [2, 0]]) } }),
      clip('closing-line', 'AS WILD AND UNFEASIBLE AS A RAILROAD TO THE MOON', base + 14.95, Math.max(.2, total - 14.95), { text: 'AS WILD AND UNFEASIBLE AS A RAILROAD TO THE MOON', fontFamily: 'Georgia', fontSize: 29, color: '#f5eee6', zIndex: 8,
        keyframes: { opacity: keyframes([[0, 0], [.25, 1], [Math.max(.3, total - 15.2), 1]]) } })
    ];
    return { imageClips: imageClips.filter(c => c.duration >= .2), textClips, focusClip: imageClips[3] };
  };
  const originalPreview = window.renderTopTemplatePreviewStage;
  if (typeof originalPreview === 'function') window.renderTopTemplatePreviewStage = function (...args) {
    if (window.topCustomizerState?.currentTpl?.id === ID) return mountStage(document.getElementById('tpl-modal-preview-stage'));
    return originalPreview.apply(this, args);
  };
  const originalFrame = window.updateTopCustomizerFrame;
  if (typeof originalFrame === 'function') window.updateTopCustomizerFrame = function (time, now) {
    const result = originalFrame.apply(this, arguments);
    if (window.topCustomizerState?.currentTpl?.id === ID) renderAt(time);
    return result;
  };
  window.REGAARDER_RENDER_BARNUM_PREVIEW = (t) => { if (!ctx) ensureCanvas(document.getElementById('preview-stage')); renderAt(t); };
  if (typeof window.renderHomepageTemplates === 'function') window.renderHomepageTemplates();
})();
