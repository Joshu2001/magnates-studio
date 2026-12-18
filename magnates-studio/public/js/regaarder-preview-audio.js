/* Preview-only volume routing. Does not alter export or clip volume. */
(() => {
  'use strict';
  if (window.RgPreviewAudio) return;
  const contexts = new WeakMap();
  const contextGains = new Set();
  const tracked = new Map();
  let slider, modal, raf = 0, enabled = false, level = 1;
  const clamp = v => Math.max(0, Math.min(1, Number.isFinite(Number(v)) ? Number(v) : 1));
  const isActive = () => !!(modal && modal.isConnected && !modal.hidden && getComputedStyle(modal).display !== 'none' && getComputedStyle(modal).visibility !== 'hidden');
  const effective = () => isActive() ? level : 1;
  const setParam = (gain, value) => {
    try { gain.gain.value = value; } catch (_) { /* closed context */ }
  };
  const updateGains = () => {
    const value = effective();
    for (const item of contextGains) {
      if (item.ctx.state === 'closed') contextGains.delete(item);
      else setParam(item.gain, value);
    }
  };
  function registerMedia(el) {
    if (!el || !isActive() || tracked.has(el) || typeof el.volume !== 'number') return;
    const entry = { base: clamp(el.volume), last: null, onVolume: null };
    const apply = () => {
      const next = clamp(entry.base * level);
      entry.last = next;
      if (Math.abs(el.volume - next) > 0.0001) el.volume = next;
    };
    entry.apply = apply;
    entry.onEnded = () => { if (!el.isConnected) { el.removeEventListener('volumechange', entry.onVolume); el.removeEventListener('ended', entry.onEnded); tracked.delete(el); } };
    entry.onVolume = () => {
      // Respect engine-controlled fade and per-clip levels without compounding.
      if (entry.last === null || Math.abs(el.volume - entry.last) > 0.0001) {
        entry.base = clamp(el.volume);
        apply();
      }
    };
    tracked.set(el, entry);
    el.addEventListener('volumechange', entry.onVolume);
    el.addEventListener('ended', entry.onEnded);
    apply();
  }
  function setMediaVolume(el, value) {
    value=clamp(value);
    if (!isActive()) { el.volume=value; return; }
    registerMedia(el);
    const entry=tracked.get(el);
    if (entry) { entry.base=value; entry.apply(); } else el.volume=value;
  }
  const releaseMedia = () => {
    for (const [el, entry] of tracked) {
      el.removeEventListener('volumechange', entry.onVolume);
      el.removeEventListener('ended', entry.onEnded);
      try { el.volume = entry.base; } catch (_) {}
    }
    tracked.clear();
  };
  const sync = () => {
    raf = 0;
    const active = isActive();
    if (!active && enabled) releaseMedia();
    enabled = active;
    updateGains();
    if (!active) return;
    for (const el of modal.querySelectorAll('audio,video')) registerMedia(el);
    for (const [el, entry] of tracked) {
      // Keep explicitly registered detached media; remove unmounted DOM media.
      if (entry.wasConnected && !el.isConnected) {
        el.removeEventListener('volumechange', entry.onVolume);
        el.removeEventListener('ended', entry.onEnded);
        tracked.delete(el);
      } else {
        entry.wasConnected = !!el.isConnected;
        entry.apply();
      }
    }
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(sync); };
  function destination(ctx) {
    if (!ctx || !isActive() || typeof ctx.createGain !== 'function') return ctx?.destination;
    let entry = contexts.get(ctx);
    if (!entry) {
      try {
        const gain = ctx.createGain();
        gain.connect(ctx.destination);
        entry = { ctx, gain };
        contexts.set(ctx, entry);
        contextGains.add(entry);
      } catch (_) { return ctx.destination; }
    }
    setParam(entry.gain, level);
    return entry.gain;
  }
  function init() {
    slider = document.getElementById('tpl-hud-volume');
    modal = document.getElementById('modal-top-template-customizer');
    if (!slider || !modal) return;
    level = clamp(Number(slider.value) / 100);
    const slider3d = document.getElementById('tpl-hud-volume-3d');
    const bindVolume = input => input?.addEventListener('input', () => { level = clamp(Number(input.value) / 100); slider.value=String(Math.round(level*100)); if(slider3d)slider3d.value=slider.value; schedule(); });
    bindVolume(slider);bindVolume(slider3d);
    new MutationObserver(schedule).observe(modal, { attributes: true, attributeFilter: ['style', 'hidden', 'class'] });
    new MutationObserver(schedule).observe(modal, { childList: true, subtree: true });
    sync();
  }
  window.RgPreviewAudio = { destination, registerMedia, setMediaVolume, getMediaBase: el => tracked.get(el)?.base ?? el.volume, sync, getVolume: () => level };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
