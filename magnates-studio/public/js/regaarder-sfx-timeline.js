/* Polyphonic timeline sound effects. The owner supplies clips and timeline time;
   this module never changes timeline state or the source clip objects. */
(function (global) {
  'use strict';
  if (global.RgSfxTimeline) return;
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const number = (value, fallback) => value != null && Number.isFinite(Number(value)) ? Number(value) : fallback;
  const clipUrl = clip => clip?.file?.url || clip?.url || '';
  let context, mix, previewGain, capture, onError = error => console.warn('[SFX timeline]', error);
  const players = new Map(), exportLinks = new Set();

  function graph() {
    if (context && context.state !== 'closed') return context;
    const Ctor = global.AudioContext || global.webkitAudioContext;
    if (!Ctor) throw new Error('Web Audio is unavailable');
    context = new Ctor();
    mix = context.createGain();
    previewGain = context.createGain();
    mix.connect(previewGain);
    previewGain.connect(context.destination);
    capture = typeof context.createMediaStreamDestination === 'function' ? context.createMediaStreamDestination() : null;
    if (capture) mix.connect(capture);
    return context;
  }
  function report(error, clip) { try { onError(error, clip); } catch (_) {} }
  function removeEntry(entry) {
    entry.wanted = false;
    try { entry.audio.pause(); } catch (_) {}
    try { entry.source.disconnect(); } catch (_) {}
    try { entry.gain.disconnect(); } catch (_) {}
    entry.audio.removeEventListener?.('loadedmetadata', entry.onMetadata);
    entry.audio.removeEventListener?.('error', entry.onError);
    entry.audio.removeAttribute?.('src');
    entry.audio.load?.();
  }
  function ensureEntry(clip) {
    const id = String(clip?.id || ''), url = clipUrl(clip);
    if (!id || !url) return null;
    if (context?.state === 'closed') { reset(); context = mix = previewGain = capture = null; }
    let entry = players.get(id);
    if (entry && entry.url === url) return entry;
    if (entry) { removeEntry(entry); players.delete(id); }
    const ctx = graph(), audio = new Audio();
    audio.preload = 'auto';
    if (/^https?:\/\//i.test(url)) audio.crossOrigin = 'anonymous';
    const source = ctx.createMediaElementSource(audio), gain = ctx.createGain();
    source.connect(gain); gain.connect(mix);
    entry = { id, url, audio, source, gain, wanted: false, pending: false, desiredTime: 0, metadataReady: false, error: null, clip };
    entry.onMetadata = () => { entry.metadataReady = true; seek(entry, entry.desiredTime, true); };
    entry.onError = () => { entry.error = new Error('Unable to load sound: ' + url); report(entry.error, entry.clip); };
    audio.addEventListener('loadedmetadata', entry.onMetadata);
    audio.addEventListener('error', entry.onError);
    audio.src = url;
    players.set(id, entry);
    audio.load();
    return entry;
  }
  function seek(entry, time, force) {
    entry.desiredTime = Math.max(0, time);
    if (!entry.metadataReady && entry.audio.readyState < 1) return;
    try {
      const duration = Number(entry.audio.duration);
      const target = Number.isFinite(duration) && duration > 0 ? Math.min(entry.desiredTime, Math.max(0, duration - .001)) : entry.desiredTime;
      if (force || Math.abs(number(entry.audio.currentTime, 0) - target) > .15) entry.audio.currentTime = target;
    } catch (error) { report(error, entry.clip); }
  }
  function requestPlay(entry) {
    if (entry.pending || !entry.audio.paused || entry.error) return;
    entry.pending = true;
    let promise;
    try { promise = entry.audio.play(); } catch (error) { entry.pending = false; report(error, entry.clip); return; }
    Promise.resolve(promise).then(() => {
      // A pending play can resolve after a seek or pause.
      if (!entry.wanted) entry.audio.pause();
    }, error => { if (entry.wanted) report(error, entry.clip); }).finally(() => { entry.pending = false; });
  }
  function sync(clips, seconds, playing, options) {
    const time = Math.max(0, number(seconds, 0)), list = Array.isArray(clips) ? clips : [];
    const ids = new Set(list.filter(Boolean).map(c => String(c.id || '')));
    for (const [id, entry] of players) if (!ids.has(id)) { removeEntry(entry); players.delete(id); }
    for (const clip of list) {
      const start = Math.max(0, number(clip?.start, 0)), duration = Math.max(0, number(clip?.duration, 0));
      const active = time >= start && time < start + duration;
      let entry = players.get(String(clip?.id || ''));
      if (active) {
        try { entry = ensureEntry(clip); } catch (error) { report(error, clip); continue; }
        if (!entry) continue;
        entry.clip = clip;
        entry.gain.gain.value = clamp(number(clip.volume, 100) / 100, 0, 1);
        entry.audio.playbackRate = clamp(number(options?.playbackRate, 1), .0625, 16);
        seek(entry, time - start + number(clip.audioOffset, 0), !!options?.seek);
      }
      if (!entry) continue;
      const mediaDuration = Number(entry.audio.duration);
      const withinMedia = !Number.isFinite(mediaDuration) || mediaDuration <= 0 || entry.desiredTime < mediaDuration;
      entry.wanted = !!playing && active && withinMedia;
      if (entry.wanted) requestPlay(entry);
      else if (!entry.audio.paused) entry.audio.pause();
    }
    if (playing && context?.state === 'suspended') context.resume().catch(error => report(error));
  }
  function prepare(clips, timeoutMs = 8000) {
    const list = Array.isArray(clips) ? clips : [];
    return Promise.all(list.map(clip => {
      let entry;
      try { entry = ensureEntry(clip); } catch (error) { report(error, clip); return Promise.reject(error); }
      if (!entry) return Promise.reject(new Error('A sound clip is missing its id or URL'));
      if (entry.audio.readyState >= 2) return Promise.resolve();
      return new Promise((resolve, reject) => {
        let timer;
        const clean = () => { clearTimeout(timer); entry.audio.removeEventListener('canplay', ready); entry.audio.removeEventListener('error', failed); };
        const ready = () => { clean(); resolve(); };
        const failed = () => { clean(); reject(entry.error || new Error('Unable to load sound: ' + entry.url)); };
        entry.audio.addEventListener('canplay', ready, { once: true });
        entry.audio.addEventListener('error', failed, { once: true });
        timer = setTimeout(() => { clean(); reject(new Error('Timed out loading sound: ' + entry.url)); }, timeoutMs);
        if (entry.audio.readyState >= 2) ready();
      });
    }));
  }
  function attachToExport(exportContext, destination) {
    graph();
    if (!capture?.stream || !exportContext?.createMediaStreamSource || !destination) throw new Error('Audio capture is unavailable or an export destination is missing');
    const source = exportContext.createMediaStreamSource(capture.stream);
    source.connect(destination);
    exportLinks.add(source);
    return () => { try { source.disconnect(); } finally { exportLinks.delete(source); } };
  }
  function setPreviewVolume(value) { graph(); previewGain.gain.value = clamp(number(value, 1), 0, 1); }
  function stop() { for (const entry of players.values()) { entry.wanted = false; entry.audio.pause(); } }
  function reset() { stop(); for (const entry of players.values()) removeEntry(entry); players.clear(); for (const source of exportLinks) { try { source.disconnect(); } catch (_) {} } exportLinks.clear(); }
  async function dispose() { reset(); if (context && context.state !== 'closed') await context.close(); context = mix = previewGain = capture = null; }
  global.RgSfxTimeline = { sync, prepare, attachToExport, setPreviewVolume, stop, reset, dispose, setErrorHandler(handler) { if (typeof handler === 'function') onError = handler; } };
})(window);
