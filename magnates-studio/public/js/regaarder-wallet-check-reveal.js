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
  let mountedStage = null;
  let canvas = null;
  let ctx = null;
  let wallet3dCanvas = null;
  let wallet3dEngine = null;
  let wallet3dScene = null;
  let wallet3dScenePromise = null;
  let wallet3dModulePromise = null;
  let wallet3dFailure = null;

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const mix = (a, b, p) => a + (b - a) * p;

  function runtime() {
    return window.REGAARDER_CHAPTER_RUNTIME?.[ID];
  }

  function layerUrl(id) {
    const layer = runtime()?.config?.layers?.[id];
    return layer?.customImageSrc || URLS[id];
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
    mountRigButton(stage);
    return canvas;
  }

  function mountRigButton(stage) {
    if (!stage || stage.querySelector('[data-wallet-rig-editor]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.walletRigEditor = 'true';
    button.textContent = 'Edit 3D wallet rig';
    button.title = 'Open the Blender-authored wallet model in the Magnates 3D workshop';
    button.style.cssText = 'position:absolute;z-index:12;right:14px;top:14px;padding:9px 13px;border:1px solid rgba(185,132,255,.65);border-radius:10px;background:rgba(30,18,48,.92);color:#f3e9ff;font:600 12px Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 5px 24px rgba(0,0,0,.35)';
    button.addEventListener('click', async () => {
      button.disabled = true;
      const oldLabel = button.textContent;
      button.textContent = 'Loading wallet rig…';
      try {
        const scene = await loadWalletRig();
        window.REGAARDER_NATIVE3D_CONFIG = { ...(window.REGAARDER_NATIVE3D_CONFIG || {}), preset: 'wallet', templateId: ID, nativeScene: scene };
        if (typeof window.openNative3DWorkshop !== 'function') throw new Error('The Magnates 3D workshop is unavailable.');
        await window.openNative3DWorkshop();
        const dlg = document.getElementById('modal-native3d-editor');
        let lastScene = window.REGAARDER_NATIVE3D_CONFIG.nativeScene;
        const watch = window.setInterval(() => {
          const latest = window.REGAARDER_NATIVE3D_CONFIG?.nativeScene;
          if (latest && latest !== lastScene) { lastScene = latest; renderAt(topCustomizerState?.currentTime || 0); }
          if (!dlg || (dlg.style.display === 'none' && !dlg.open)) window.clearInterval(watch);
        }, 250);
        button.textContent = oldLabel;
      } catch (error) {
        console.error('[Wallet rig]', error);
        button.textContent = 'Could not open rig';
        window.setTimeout(() => { button.textContent = oldLabel; }, 1800);
      } finally { button.disabled = false; }
    });
    stage.appendChild(button);
  }

  async function loadWalletRig() {
    wallet3dScenePromise ||= fetch('/assets/regaarder-wallet-check-reveal/wallet-rig/regaarder-wallet-rig.scene.json')
      .then((response) => { if (!response.ok) throw new Error('Wallet rig scene JSON could not be loaded.'); return response.json(); })
      .then((scene) => { wallet3dScene = scene; return scene; });
    return wallet3dScenePromise;
  }

  async function renderWalletRig(time) {
    try {
      const scene = await loadWalletRig();
      if (!wallet3dCanvas) {
        wallet3dCanvas = document.createElement('canvas');
        wallet3dCanvas.width = W; wallet3dCanvas.height = H;
        wallet3dModulePromise ||= Promise.all([
          import('/native3d-v97/engine.js'),
          import('/native3d-v97/material-maps.js')
        ]);
        const [{ Native3DEngine }, { onMapReady }] = await wallet3dModulePromise;
        wallet3dEngine = new Native3DEngine(wallet3dCanvas, null, { width: W, height: H });
        onMapReady(() => { if (topCustomizerState?.currentTpl?.id === ID) renderAt(topCustomizerState.currentTime || 0); });
      }
      const current = window.REGAARDER_NATIVE3D_CONFIG?.templateId === ID ? window.REGAARDER_NATIVE3D_CONFIG.nativeScene : scene;
      wallet3dEngine.render(current, clamp(time, 0, current.duration));
      wallet3dFailure = null;
      return wallet3dCanvas;
    } catch (error) { wallet3dFailure = error; console.error('[Wallet rig render]', error); return null; }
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

    // Discrete pose sequence: one visible wallet pose per frame, with independently
    // hinged ID leaf and paper. Keep the Blender rig available as a source asset.
    const poseTime = Math.floor(t * 24) / 24;
    if (poseTime >= 3.75) {
      const grow = ease((poseTime - 3.75) / 1.33);
      const opening = ease((poseTime - 5.08) / .95);
      const wallet = imageFor(opening < .5 ? 'walletClosed' : 'walletOpen');
      drawProp(wallet, { x: mix(8, -34, opening), y: mix(225, 145, grow),
        scale: mix(.10, .55, grow), scaleX: opening < .5 ? Math.max(.06, 1-opening*1.88) : Math.max(.06,(opening-.5)*2),
        rotation: mix(2,-4,opening), shadow: 28 });
      // A separate photo leaf swings across the interior around its right spine.
      if (poseTime >= 5.85 && poseTime < 7.15) {
        const turn = ease((poseTime-5.85)/1.1);
        ctx.save(); ctx.translate(W/2-4,H/2+130); ctx.rotate(-4*Math.PI/180);
        ctx.transform(Math.cos(turn*Math.PI),0,Math.sin(turn*Math.PI)*.12,1,0,0);
        ctx.fillStyle='#33291f'; ctx.fillRect(-122,-78,122,150);
        ctx.fillStyle='#d2c6ad'; ctx.fillRect(-111,-66,99,125);
        const portrait=imageFor('characterSmile');
        if(portrait) ctx.drawImage(portrait,portrait.naturalWidth*.27,portrait.naturalHeight*.05,portrait.naturalWidth*.46,portrait.naturalHeight*.7,-105,-60,87,112);
        ctx.restore();
      }
      if (poseTime >= 6.15) {
        const exit=ease((poseTime-6.15)/1.05), punch=ease((poseTime-7.2)/1.65);
        drawProp(imageFor('check'), {x:mix(-10,-36,exit),y:mix(165,-15,exit)-punch*24,
          scale:mix(.12,.34,exit)+punch*.78,rotation:mix(-4,1,exit),
          reveal:ease((poseTime-6.15)/.8),shadow:35});
      }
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
    config: { schema: 'regaarder-wallet-check-reveal-v1', version: 2, speed: 1, reverse: false, layers: layerConfig },
    stageObjects: Object.keys(URLS).map((id, index) => ({
      id: `wallet_check_${id}`, layerId: id, name: layerNames[id], variant: 'media',
      x: 50, y: 50, w: index < 2 ? 100 : 54, h: index < 2 ? 100 : 40
    }))
  };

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
      const url = (id) => rt?.config?.layers?.[id]?.customImageSrc || URLS[id];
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
            scaleX: keyframes([[0, 1], [1.33, 1], [1.73, 0.035]]),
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
