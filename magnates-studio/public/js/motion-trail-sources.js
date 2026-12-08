(() => {
  'use strict';

  const modelUrl = '/assets/3d/mocap-soldier.glb';
  const frameSize = 224;
  const neutral = '#ffffff';
  let rig;
  let bench;
  const poses = new Map();
  const videos = new Map();

  function canvas(width, height = width) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    return surface;
  }

  function refreshPausedPreview() {
    const state = window.topCustomizerState;
    const id = 'onion-skin-motion-trail';
    if (state?.currentTpl?.id !== id || state.isPlaying) return;
    const stage = document.getElementById('tpl-modal-preview-stage');
    const root = stage?.querySelector('.motion-template-effect');
    if (root) window.MotionTemplateEffects.step(stage, id, Number(root.dataset.time || 0));
  }

  function getBench() {
    if (bench !== undefined) return bench;
    const T = window.THREE;
    if (!T) return null;
    try {
      const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      renderer.setSize(frameSize, frameSize);
      renderer.outputEncoding = T.sRGBEncoding;
      const scene = new T.Scene();
      scene.add(new T.HemisphereLight('#eaf5ff', '#525579', 1.1));
      const key = new T.DirectionalLight('#fff3df', 1.82);
      key.position.set(3, 5, 6);
      const rim = new T.DirectionalLight('#9fbfff', .85);
      rim.position.set(-4, 3, -4);
      scene.add(key, rim);
      const camera = new T.OrthographicCamera(-1, 1, 1, -1, .01, 25);
      bench = { renderer, scene, camera, T };
    } catch (_) {
      bench = null;
    }
    return bench;
  }

  function loadRig(work) {
    if (rig || !work.T.GLTFLoader) return;
    rig = { loading: true };
    new work.T.GLTFLoader().load(modelUrl, gltf => {
      const model = gltf.scene;
      const bounds = new work.T.Box3().setFromObject(model);
      const center = bounds.getCenter(new work.T.Vector3());
      const height = bounds.max.y - bounds.min.y;
      if (!(height > 0)) { rig = { failed: true }; return; }
      const group = new work.T.Group();
      model.position.sub(new work.T.Vector3(center.x, bounds.min.y, center.z));
      group.add(model);
      group.scale.setScalar(1 / height);
      rig = {
        group, mixer: new work.T.AnimationMixer(model),
        clips: Object.fromEntries(gltf.animations.map(clip => [clip.name, clip]))
      };
      refreshPausedPreview();
    }, undefined, () => { rig = { failed: true }; });
  }

  function renderObject(work, object, aimY, azimuth, elevation) {
    const { scene, renderer, camera } = work;
    const a = azimuth * Math.PI / 180;
    const e = elevation * Math.PI / 180;
    camera.position.set(4 * Math.sin(a) * Math.cos(e), aimY + 4 * Math.sin(e), 4 * Math.cos(a) * Math.cos(e));
    camera.lookAt(0, aimY, 0);
    scene.add(object);
    try {
      renderer.render(scene, camera);
      const frame = canvas(frameSize);
      frame.getContext('2d').drawImage(renderer.domElement, 0, 0);
      return frame;
    } finally {
      scene.remove(object);
    }
  }

  function remember(key, make) {
    if (!poses.has(key)) {
      poses.set(key, make());
      if (poses.size > 300) poses.delete(poses.keys().next().value);
    }
    return poses.get(key);
  }

  function character(clipName, phase, angle, elevation) {
    const work = getBench();
    if (!work) return;
    loadRig(work);
    const clip = rig?.clips?.[clipName];
    if (!clip) return;
    const frame = Math.round(phase * 32) % 32;
    return remember([clipName, frame, angle, elevation].join(':'), () => {
      rig.mixer.stopAllAction();
      rig.mixer.clipAction(clip).reset().play();
      rig.mixer.setTime(frame / 32 * clip.duration);
      return renderObject(work, rig.group, .5, angle, elevation);
    });
  }

  function sphere(color, angle, elevation) {
    const work = getBench();
    if (!work) return;
    return remember(['sphere', color, angle, elevation].join(':'), () => {
      const { T } = work;
      const geometry = new T.SphereGeometry(.86, 40, 28);
      const material = new T.MeshStandardMaterial({ color, roughness: .36, metalness: .15 });
      try {
        return renderObject(work, new T.Mesh(geometry, material), 0, angle, elevation);
      } finally {
        geometry.dispose();
        material.dispose();
      }
    });
  }

  let tintCanvas;
  function drawTinted(ctx, image, x, y, width, height, tint) {
    if (!tint || tint === neutral) {
      ctx.drawImage(image, x, y, width, height);
      return;
    }
    tintCanvas ||= canvas(frameSize);
    const layer = tintCanvas.getContext('2d');
    layer.clearRect(0, 0, frameSize, frameSize);
    layer.drawImage(image, 0, 0, frameSize, frameSize);
    layer.globalCompositeOperation = 'source-atop';
    layer.globalAlpha = .68;
    layer.fillStyle = tint;
    layer.fillRect(0, 0, frameSize, frameSize);
    layer.globalAlpha = 1;
    layer.globalCompositeOperation = 'source-over';
    ctx.drawImage(tintCanvas, x, y, width, height);
  }

  // A bounded bank of decoded source frames serves both the editor and timeline.
  // Seek one decoder per source and prioritize the poses the viewer needs now.
  const fps = 15;
  const maxFrames = 100;
  function videoSource(url) {
    if (videos.has(url)) return videos.get(url);
    const video = document.createElement('video');
    const entry = { video, frames: new Map(), pending: [], busy: false };
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.addEventListener('loadeddata', () => {
      pump(entry);
      refreshPausedPreview();
    });
    video.addEventListener('error', () => { entry.failed = true; });
    video.src = url;
    videos.set(url, entry);
    if (videos.size > 4) {
      const first = videos.keys().next().value;
      const stale = videos.get(first);
      stale.failed = true;
      stale.video.removeAttribute('src');
      stale.video.load();
      videos.delete(first);
    }
    return entry;
  }

  function frameIndex(video, seconds) {
    const end = Number.isFinite(video.duration) ? Math.max(0, Math.floor(video.duration * fps - .01)) : Infinity;
    return Math.max(0, Math.min(end, Math.round(seconds * fps)));
  }

  async function pump(entry) {
    const { video, frames } = entry;
    if (entry.busy || entry.failed || video.readyState < 2) return;
    entry.busy = true;
    try {
      while (entry.pending.length && !entry.failed) {
        const index = entry.pending.shift();
        if (frames.has(index)) continue;
        const time = index / fps;
        if (Math.abs(video.currentTime - time) > .002) {
          const ready = await new Promise(resolve => {
            const done = success => {
              clearTimeout(timer);
              video.removeEventListener('seeked', seeked);
              resolve(success);
            };
            const seeked = () => done(true);
            const timer = setTimeout(() => done(false), 1200);
            video.addEventListener('seeked', seeked, { once: true });
            video.currentTime = time;
          });
          if (!ready || entry.failed) continue;
        }
        if (!video.videoWidth) continue;
        const width = Math.min(480, video.videoWidth);
        const surface = canvas(width, Math.max(1, Math.round(width * video.videoHeight / video.videoWidth)));
        surface.getContext('2d').drawImage(video, 0, 0, surface.width, surface.height);
        frames.set(index, surface);
        if (frames.size > maxFrames) frames.delete(frames.keys().next().value);
        refreshPausedPreview();
      }
    } finally {
      entry.busy = false;
    }
  }

  function videoFrames(url, now, samples) {
    const entry = videoSource(url);
    const index = time => frameIndex(entry.video, time);
    const center = index(now);
    const ahead = Array.from({ length: 8 }, (_, i) => index(now + (i + 1) / fps));
    entry.pending = [...new Set([center, ...samples.map(index), ...ahead])].filter(key => !entry.frames.has(key));
    pump(entry);
    return {
      exact: time => entry.frames.get(index(time)),
      current: entry.frames.get(center) || [...entry.frames].reduce((best, next) =>
        !best || Math.abs(next[0] - center) < Math.abs(best[0] - center) ? next : best, null)?.[1],
      failed: !!entry.failed
    };
  }

  window.MotionTrailSources = { character, sphere, drawTinted, videoFrames };
})();
