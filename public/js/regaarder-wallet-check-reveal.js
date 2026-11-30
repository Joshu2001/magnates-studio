/* Regaarder Motion scene: emotional pullback, wallet reveal, and check punch. */
(function () {
  'use strict';

  const ID = 'regaarder-wallet-check-reveal';
  const ROOT = '/assets/regaarder-wallet-check-reveal/assets/';
  const URLS = {
    roomBackground: ROOT + 'living-room-clean-plate.webp',
    characterSmile: ROOT + 'woman-pleased-cutout.webp',
    characterAngry: ROOT + 'woman-frustrated-cutout.webp',
    walletClosed: ROOT + 'wallet-closed.webp',
    walletOpen: ROOT + 'wallet-open.webp',
    check: ROOT + 'regaarder-check.webp'
  };
  const W = 1280;
  const H = 720;
  const DURATION = 10;
  const media = new Map();
  const textureComposites = new Map();
  let mountedStage = null;
  let canvas = null;
  let ctx = null;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, p) => a + (b - a) * p;

  function runtime() {
    return window.REGAARDER_CHAPTER_RUNTIME?.[ID];
  }

  function layerUrl(id) {
    const layer = runtime()?.config?.layers?.[id];
    const rig = runtime()?.config?.walletRig;
    return rig?.compositedLayers?.[id] || layer?.customImageSrc || URLS[id];
  }

  function walletRig() {
    const rt = runtime();
    if (!rt) return {};
    rt.config.walletRig = rt.config.walletRig || {
      schema: 'regaarder-wallet-hinge-rig-v1',
      hingeAngle: 88,
      textureSource: '',
      textureAmount: 0.38,
      baseSources: {},
      compositedLayers: {}
    };
    return rt.config.walletRig;
  }

  function loadImage(src) {
    if (!src) return Promise.reject(new Error('Missing image source'));
    const cached = media.get(src);
    if (cached?.complete && cached.naturalWidth) return Promise.resolve(cached);
    if (cached?.complete && !cached.naturalWidth) return Promise.reject(new Error('Texture image failed to load'));
    return new Promise((resolve, reject) => {
      const im = cached || new Image();
      if (!cached) { im.crossOrigin = 'anonymous'; media.set(src, im); }
      const loaded = () => { im.removeEventListener('load', loaded); im.removeEventListener('error', failed); resolve(im); };
      const failed = () => { im.removeEventListener('load', loaded); im.removeEventListener('error', failed); reject(new Error('Could not load texture image')); };
      im.addEventListener('load', loaded, { once: true });
      im.addEventListener('error', failed, { once: true });
      if (!cached) im.src = src;
    });
  }

  async function composeTexture(baseSrc, textureSrc, amount) {
    const cacheKey = `${baseSrc}|${textureSrc}|${amount}`;
    if (textureComposites.has(cacheKey)) return textureComposites.get(cacheKey);
    const [base, texture] = await Promise.all([loadImage(baseSrc), loadImage(textureSrc)]);
    const scale = Math.min(1, 2048 / Math.max(base.naturalWidth, base.naturalHeight));
    const w = Math.max(1, Math.round(base.naturalWidth * scale));
    const h = Math.max(1, Math.round(base.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const c = canvas.getContext('2d');
    c.drawImage(base, 0, 0, w, h);
    c.save();
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = clamp(Number(amount), 0, 1);
    c.drawImage(texture, 0, 0, w, h);
    c.restore();
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(base, 0, 0, w, h);
    const result = canvas.toDataURL('image/png');
    textureComposites.set(cacheKey, result);
    if (textureComposites.size > 12) textureComposites.delete(textureComposites.keys().next().value);
    return result;
  }

  async function applyRigTexture(src, amount = walletRig().textureAmount) {
    const rt = runtime();
    if (!rt || !src) return;
    const rig = walletRig();
    rig.textureSource = src;
    rig.textureAmount = clamp(Number(amount), 0, 1);
    rig.baseSources = rig.baseSources || {};
    rig.compositedLayers = rig.compositedLayers || {};
    for (const id of ['walletClosed', 'walletOpen']) {
      const current = rt.config.layers[id]?.customImageSrc || URLS[id];
      if (!rig.baseSources[id] && !rig.compositedLayers[id]) rig.baseSources[id] = current;
      const base = rig.baseSources[id] || URLS[id];
      rig.compositedLayers[id] = await composeTexture(base, src, rig.textureAmount);
    }
    renderAt(window.topCustomizerState?.currentTime || 0);
  }

  function clearRigTexture() {
    const rig = walletRig();
    rig.textureSource = '';
    rig.compositedLayers = {};
    rig.baseSources = {};
    renderAt(window.topCustomizerState?.currentTime || 0);
  }

  function imageFor(id) {
    const src = layerUrl(id);
    if (!src) return null;
    if (!media.has(src)) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      media.set(src, im);
      im.onload = () => {
        if (topCustomizerState?.currentTpl?.id === ID) renderAt(topCustomizerState.currentTime || 0);
      };
      im.src = src;
    }
    const im = media.get(src);
    return im?.complete && im.naturalWidth ? im : null;
  }

  function ensureCanvas(stage) {
    if (!stage) return null;
    if (mountedStage === stage && canvas?.isConnected) return canvas;
    mountedStage = stage;
    stage.innerHTML = '';
    stage.style.background = '#070a10';
    stage.style.overflow = 'hidden';
    canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    canvas.setAttribute('aria-label', 'Regaarder wallet and check scene preview');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    stage.appendChild(canvas);
    ctx = canvas.getContext('2d', { alpha: false });
    return canvas;
  }

  function drawCover(im, scale, blur = 0, alpha = 1, focusX = 0.5, focusY = 0.3) {
    if (!im) return;
    const cover = Math.max(W / im.naturalWidth, H / im.naturalHeight);
    const dw = im.naturalWidth * cover;
    const dh = im.naturalHeight * cover;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.filter = blur > 0.1 ? `blur(${blur}px)` : 'none';
    ctx.translate(W / 2 + (0.5 - focusX) * W * (scale - 1), H / 2 + (0.5 - focusY) * H * (scale - 1));
    ctx.scale(scale, scale);
    ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function drawProp(im, { x = 0, y = 0, scale = 1, scaleX = 1, shearX = 0, rotation = 0, alpha = 1, blur = 0, shadow = 24, reveal = 1 } = {}) {
    if (!im) return;
    const contain = Math.min(W * 0.84 / im.naturalWidth, H * 0.84 / im.naturalHeight);
    const dw = im.naturalWidth * contain * scale;
    const dh = im.naturalHeight * contain * scale;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.filter = blur > 0 ? `blur(${blur}px)` : 'none';
    ctx.translate(W / 2 + x, H / 2 + y);
    ctx.rotate(rotation * Math.PI / 180);
    ctx.shadowColor = 'rgba(0,0,0,.7)';
    ctx.shadowBlur = shadow;
    ctx.shadowOffsetY = 12;
    ctx.transform(1, 0, shearX, 1, 0, 0);
    ctx.scale(scaleX, 1);
    if (reveal < 0.999) {
      ctx.beginPath();
      ctx.rect(-dw / 2, -dh / 2, dw, dh * clamp(reveal));
      ctx.clip();
    }
    ctx.drawImage(im, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function renderAt(rawTime) {
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (!stage || topCustomizerState?.currentTpl?.id !== ID) return;
    ensureCanvas(stage);
    if (!ctx) return;
    const t = clamp(Number(rawTime) || 0, 0, DURATION);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#080b12';
    ctx.fillRect(0, 0, W, H);

    const room = imageFor('roomBackground');
    const smile = imageFor('characterSmile');
    const angry = imageFor('characterAngry');
    const closeWallet = imageFor('walletClosed');
    const openWallet = imageFor('walletOpen');
    const check = imageFor('check');

    // The room remains a full-bleed plate while the character is independently composited.
    // Keep a small overscan so the later defocus cannot expose canvas edges.
    const cameraScale = t < 1.5 ? mix(3.15, 1.06, ease(t / 1.5)) : mix(1.06, 0.82, ease((t - 1.5) / 1.8));
    const sceneScale = t < 1.5 ? Math.max(1.04, cameraScale) : 1.04;
    const handoffBlur = 7 * ease((t - 3.05) / 0.7);
    drawCover(room, sceneScale, handoffBlur, 1);
    drawCover(smile, cameraScale, handoffBlur, 1);
    if (angry && t >= 1.62) {
      const swap = ease((t - 1.62) / 0.12);
      drawCover(angry, cameraScale, handoffBlur, swap);
    }

    // One wallet object: the closed cover grows, turns edge-on, and the interior
    // spread opens from the same hinge plane. The complete wallet images never overlap.
    const closedP = ease((t - 3.75) / 1.33);
    const hingeP = ease((t - 5.08) / 0.4);
    const closedAngleScale = Math.max(0.035, Math.abs(Math.cos((Number(walletRig().hingeAngle || 88) * Math.PI) / 180)));
    if (t >= 3.75 && t < 5.48) {
      drawProp(imageFor('walletClosed'), {
        x: 8,
        y: mix(225, 150, closedP),
        scale: mix(0.1, 0.52, closedP),
        scaleX: mix(1, closedAngleScale, hingeP),
        shearX: Math.sin(hingeP * Math.PI / 2) * 0.08,
        rotation: mix(2, -3, hingeP),
        shadow: 30
      });
    }
    // The open interior widens from the edge-on hinge, then settles slightly left.
    const openP = ease((t - 5.48) / 0.55);
    if (t >= 5.48) {
      drawProp(imageFor('walletOpen'), {
        x: mix(8, -34, openP),
        y: mix(190, 145, openP),
        scale: mix(0.52, 0.55, openP),
        scaleX: mix(0.035, 1, openP),
        shearX: mix(0.08, 0, openP),
        rotation: mix(-3, -4, openP),
        shadow: 28
      });
    }

    // The check begins tucked in the wallet, reveals from its leading edge, slides
    // clear of the pocket, then punches toward camera as the wallet falls behind.
    if (t >= 5.82) {
      const exit = ease((t - 6.02) / 1.05);
      const punch = ease((t - 7.1) / 1.75);
      drawProp(check, {
        x: -26 + mix(0, -18, exit) + mix(0, 8, punch),
        y: 175 + mix(0, -190, exit) + mix(0, -24, punch),
        scale: mix(0.12, 0.34, exit) + punch * 0.78,
        rotation: mix(-2, 2, exit) + mix(0, -1, punch),
        alpha: ease((t - 5.82) / 0.12),
        reveal: ease((t - 5.82) / 0.62),
        shadow: 35
      });
    }

    // Dark blue-gray falloff and restrained amber practical-light bloom.
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(11, 17, 27, .22)';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    const warm = ctx.createRadialGradient(90, 225, 8, 90, 225, 430);
    warm.addColorStop(0, 'rgba(255,174,92,.12)');
    warm.addColorStop(1, 'rgba(255,174,92,0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, W, H);
    const vignette = ctx.createRadialGradient(W * .5, H * .47, 170, W * .5, H * .5, 770);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(.78, 'rgba(0,0,0,.12)');
    vignette.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  function mountStage(stage) {
    ensureCanvas(stage);
    renderAt(topCustomizerState?.currentTime || 0);
  }

  const layerNames = {
    roomBackground: 'Room · clean full-bleed plate',
    characterSmile: 'Character · pleased',
    characterAngry: 'Character · frustrated',
    walletClosed: 'Wallet · closed',
    walletOpen: 'Wallet · open',
    check: 'Check · Regaarder'
  };
  const layerConfig = {};
  Object.keys(URLS).forEach((id) => { layerConfig[id] = { visible: true, customImageSrc: '' }; });

  window.REGAARDER_CHAPTER_RUNTIME = window.REGAARDER_CHAPTER_RUNTIME || {};
  window.REGAARDER_CHAPTER_RUNTIME[ID] = {
    key: 'wallet-check-reveal', title: 'Wallet & Check Reveal', duration: DURATION,
    ready: true, loading: false, media: {}, selectedLayer: 'check',
    config: {
      schema: 'regaarder-wallet-check-reveal-v1', version: 3, speed: 1, reverse: false,
      walletRig: { schema: 'regaarder-wallet-hinge-rig-v1', hingeAngle: 88, textureSource: '', textureAmount: 0.38, baseSources: {}, compositedLayers: {} },
      layers: layerConfig
    },
    stageObjects: Object.keys(URLS).map((id, index) => ({
      id: `wallet_check_${id}`, layerId: id, name: layerNames[id], variant: 'media',
      x: 50, y: 50, w: index < 2 ? 100 : 54, h: index < 2 ? 100 : 40
    }))
  };

  function buildWalletRigPanes() {
    const rig = walletRig();
    return {
      content: `<section class="rg-inspector-section"><div class="rg-section-header"><span class="rg-section-title">Wallet rig</span><span class="rg-section-subtitle">Bifold hinge and shared leather material</span></div><div class="rg-section-body"><div class="rg-ctrl-row"><label class="rg-ctrl-label" for="rg-wallet-open-angle">Hinge turn <output id="rg-wallet-angle-value">${rig.hingeAngle}°</output></label><input id="rg-wallet-open-angle" type="range" min="75" max="90" value="${rig.hingeAngle}"></div><div class="rg-ctrl-row"><label class="rg-ctrl-label" for="rg-wallet-texture-source">Copy texture from an existing image</label><select id="rg-wallet-texture-source" class="rg-text-input">${Object.keys(URLS).map((id) => `<option value="${id}">${layerNames[id]}</option>`).join('')}</select><button type="button" class="rg-btn-secondary" id="rg-wallet-copy-texture">Apply copied texture</button></div><div class="rg-ctrl-row"><label class="rg-ctrl-label" for="rg-wallet-texture-file">Or import a texture image</label><input id="rg-wallet-texture-file" type="file" accept="image/png,image/jpeg,image/webp"></div><div class="rg-ctrl-row"><label class="rg-ctrl-label" for="rg-wallet-texture-amount">Texture blend <output id="rg-wallet-texture-value">${Math.round((rig.textureAmount || 0.38) * 100)}%</output></label><input id="rg-wallet-texture-amount" type="range" min="0" max="100" value="${Math.round((rig.textureAmount || 0.38) * 100)}"></div><button type="button" class="rg-btn-secondary" id="rg-wallet-clear-texture">Restore original wallet material</button><p class="rg-section-subtitle">The copied material is mapped across both wallet states; hinge motion and timeline timing stay editable.</p></div></section>`,
      motion: `<section class="rg-inspector-section"><div class="rg-section-header"><span class="rg-section-title">Rig motion</span></div><div class="rg-section-body"><p class="rg-section-subtitle">The wallet stays one grouped scene object: rise, hinge open, interior settle, then paper exit. Adjust the group with the existing timeline transform and depth controls.</p><button type="button" class="rg-btn-secondary" id="rg-wallet-preview-open">Preview wallet opening</button></div></section>`,
      look: '', effects: '',
      advanced: `<section class="rg-inspector-section"><div class="rg-section-header"><span class="rg-section-title">Rig construction</span></div><div class="rg-section-body"><p class="rg-section-subtitle">Current source uses two aligned wallet image states with a controllable hinge projection, plus the existing paper layer. Texture images are clipped to each state's alpha mask and baked into timeline-ready images.</p></div></section>`
    };
  }

  function wireWalletRigInspector(modal) {
    if (!modal) return;
    const angle = modal.querySelector('#rg-wallet-open-angle');
    const angleValue = modal.querySelector('#rg-wallet-angle-value');
    angle?.addEventListener('input', () => {
      walletRig().hingeAngle = Number(angle.value);
      if (angleValue) angleValue.value = `${angle.value}°`;
      renderAt(window.topCustomizerState?.currentTime || 0);
    });
    const amount = modal.querySelector('#rg-wallet-texture-amount');
    const amountValue = modal.querySelector('#rg-wallet-texture-value');
    amount?.addEventListener('input', async () => {
      const value = Number(amount.value) / 100;
      walletRig().textureAmount = value;
      if (amountValue) amountValue.value = `${amount.value}%`;
      if (walletRig().textureSource) await applyRigTexture(walletRig().textureSource, value);
    });
    modal.querySelector('#rg-wallet-copy-texture')?.addEventListener('click', async () => {
      const sourceId = modal.querySelector('#rg-wallet-texture-source')?.value;
      const src = runtime()?.config?.layers?.[sourceId]?.customImageSrc || URLS[sourceId];
      try { await applyRigTexture(src); } catch (err) { console.warn('[Wallet rig] Texture copy failed', err); }
    });
    modal.querySelector('#rg-wallet-texture-file')?.addEventListener('change', () => {
      const file = modal.querySelector('#rg-wallet-texture-file')?.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try { await applyRigTexture(String(reader.result)); } catch (err) { console.warn('[Wallet rig] Texture import failed', err); }
      };
      reader.readAsDataURL(file);
    });
    modal.querySelector('#rg-wallet-clear-texture')?.addEventListener('click', clearRigTexture);
    modal.querySelector('#rg-wallet-preview-open')?.addEventListener('click', () => {
      if (typeof window.renderCustomizerFrameAtTime === 'function') window.renderCustomizerFrameAtTime(5.5);
    });
  }

  window.tplBuildWalletRigInspector = buildWalletRigPanes;
  window.wireWalletRigInspector = wireWalletRigInspector;

  function mountWalletRigInspector() {
    if (window.topCustomizerState?.currentTpl?.id !== ID) return;
    const shell = document.querySelector('.rg-inspector-shell');
    const content = shell?.querySelector('[data-pane="content"]');
    if (!shell || !content || content.querySelector('#rg-wallet-open-angle')) return;
    const panes = Object.fromEntries(['content', 'motion', 'effects'].map((name) => [name, shell.querySelector(`[data-pane="${name}"]`)]));
    const built = buildWalletRigPanes();
    if (panes.content) panes.content.innerHTML = built.content;
    if (panes.motion) panes.motion.innerHTML = built.motion;
    if (panes.effects) panes.effects.innerHTML = built.effects;
    const advanced = shell.querySelector('[data-role="advanced-drawer"]');
    if (advanced) advanced.innerHTML = built.advanced;
    wireWalletRigInspector(document.getElementById('modal-top-template-customizer'));
  }

  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    const inspectorObserver = new MutationObserver(() => mountWalletRigInspector());
    inspectorObserver.observe(document.documentElement, { childList: true, subtree: true });
    queueMicrotask(mountWalletRigInspector);
  }

  const template = {
    id: ID,
    title: 'Wallet & Check Reveal',
    category: 'Documentary',
    origCategory: 'Documentary',
    badge: 'REGAARDER MOTION · SCENE',
    difficulty: 'Editable Scene',
    timeToApply: `${DURATION} sec`,
    previewGradient: 'linear-gradient(135deg, rgba(32, 34, 47, .96), rgba(7, 9, 14, .99))',
    description: 'A cinematic pullback and expression swap lead into a scaling wallet, opening reveal, and Regaarder check punch.',
    tags: ['Regaarder Motion', 'Wallet', 'Check', 'Pullback', 'Expression Swap', 'Layered Reveal', 'Documentary'],
    defaultImage: URLS.characterSmile,
    secondaryImage: URLS.characterAngry,
    featured: true
  };
  if (Array.isArray(window.EFFECT_TEMPLATES_DATA) && !window.EFFECT_TEMPLATES_DATA.some((item) => item.id === ID)) {
    window.EFFECT_TEMPLATES_DATA.push(template);
  }

  function keyframes(entries) {
    return entries.map(([time, value, easing]) => ({ time, value, ...(easing ? { easing } : {}) }));
  }

  function clip(id, name, url, start, duration, fields = {}) {
    return {
      id: `${ID}-${id}-${Date.now()}`,
      name,
      url,
      file: { name, url, isImage: true },
      start,
      duration,
      zIndex: 10,
      layerOrder: 'front',
      ...fields
    };
  }

  const originalBuild = window.buildClipsForTemplateScene;
  if (typeof originalBuild === 'function') {
    window.buildClipsForTemplateScene = function (tpl, sceneStart, duration, opts) {
      if (tpl?.id !== ID) return originalBuild.call(this, tpl, sceneStart, duration, opts);
      const rt = runtime();
      const url = (id) => layerUrl(id);
      const dur = Math.min(DURATION, duration || DURATION);
      const images = [
        clip('room-background', 'Room · clean full-bleed plate', url('roomBackground'), sceneStart, dur, {
          isBackgroundScene: true, zIndex: 1,
          keyframes: {
            scale: keyframes([[0, 3.15], [1.5, 1.06], [3.3, 0.82], [dur, 0.82]]),
            blur: keyframes([[0, 0], [3.05, 0], [3.75, 7], [dur, 7]])
          }
        }),
        clip('character-smile', 'Character · pleased cutout', url('characterSmile'), sceneStart, dur, {
          isBackgroundScene: true, zIndex: 2,
          keyframes: {
            scale: keyframes([[0, 3.15], [1.5, 1.06], [3.3, 0.82], [dur, 0.82]]),
            blur: keyframes([[0, 0], [3.05, 0], [3.75, 7], [dur, 7]])
          }
        }),
        clip('character-frustrated', 'Character · frustrated', url('characterAngry'), sceneStart + 1.62, Math.max(0.2, dur - 1.62), {
          isBackgroundScene: true, zIndex: 3,
          keyframes: {
            scale: keyframes([[0, 1.06], [1.68, 0.82], [Math.max(0.2, dur - 1.62), 0.82]]),
            blur: keyframes([[0, 0], [1.43, 0], [2.13, 7], [Math.max(0.2, dur - 1.62), 7]]),
            opacity: keyframes([[0, 0], [0.12, 1]])
          }
        }),
        clip('wallet-closed', 'Wallet · closed shell', url('walletClosed'), sceneStart + 3.75, Math.max(0.2, Math.min(1.73, dur - 3.75)), {
          zIndex: 30,
          keyframes: {
            scale: keyframes([[0, 0.1], [1.33, 0.52], [1.73, 0.52]]),
            scaleX: keyframes([[0, 1], [1.33, 1], [1.73, Math.max(0.035, Math.abs(Math.cos((Number(walletRig().hingeAngle || 88) * Math.PI) / 180)))] ]),
            shearX: keyframes([[0, 0], [1.33, 0], [1.73, 0.08]]),
            y: keyframes([[0, 225], [1.33, 150], [1.73, 150]]),
            rotation: keyframes([[0, 2], [1.33, 0], [1.73, -3]])
          }
        }),
        clip('wallet-open', 'Wallet · opening interior', url('walletOpen'), sceneStart + 5.48, Math.max(0.2, dur - 5.48), {
          zIndex: 31,
          keyframes: {
            scale: keyframes([[0, 0.52], [0.55, 0.55]]),
            scaleX: keyframes([[0, 0.035], [0.55, 1]]),
            shearX: keyframes([[0, 0.08], [0.55, 0]]),
            x: keyframes([[0, 8], [0.55, -34]]),
            y: keyframes([[0, 190], [0.55, 145]]),
            rotation: keyframes([[0, -3], [0.55, -4]])
          }
        }),
        clip('regaarder-check', 'Paper · Regaarder check', url('check'), sceneStart + 5.82, Math.max(0.2, dur - 5.82), {
          zIndex: 40,
          keyframes: {
            scale: keyframes([[0, 0.12], [1.25, 0.34], [3.03, 1.12]]),
            scaleX: keyframes([[0, 1], [3.03, 1]]),
            x: keyframes([[0, -26], [1.25, -44], [3.03, -36]]),
            y: keyframes([[0, 175], [1.25, -15], [3.03, -229]]),
            rotation: keyframes([[0, -2], [1.25, 2], [3.03, 1]]),
            revealProgress: keyframes([[0, 0], [0.62, 1], [3.03, 1]]),
            opacity: keyframes([[0, 0], [0.12, 1]])
          }
        })
      ].filter((item) => item.duration >= 0.2);
      return { imageClips: images, textClips: [], focusClip: images[2] };
    };
  }

  const originalPreview = window.renderTopTemplatePreviewStage;
  if (typeof originalPreview === 'function') {
    window.renderTopTemplatePreviewStage = function (...args) {
      if (window.topCustomizerState?.currentTpl?.id === ID) return mountStage(document.getElementById('tpl-modal-preview-stage'));
      return originalPreview.apply(this, args);
    };
  }

  const originalFrame = window.updateTopCustomizerFrame;
  if (typeof originalFrame === 'function') {
    window.updateTopCustomizerFrame = function (time, now) {
      const result = originalFrame.apply(this, arguments);
      if (window.topCustomizerState?.currentTpl?.id === ID) renderAt(time);
      return result;
    };
  }

  if (typeof window.renderHomepageTemplates === 'function') window.renderHomepageTemplates();
})();
