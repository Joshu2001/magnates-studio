/**
 * Active-Speaker Podcast & Debate Split Engine
 * Template ID: 'podcast-speaker-split'
 *
 * - Real photorealistic studio portraits & full <video> playback/scrub support
 * - Animated portrait motion (Breathing Zoom, Subtle Pan, Static)
 * - Mirrored center-axis audiogram waveform placed cleanly underneath the active card
 * - Selectable & customizable frame shapes (Rounded, Rectangle, Square, Circle, Star) + hairline/border thickness
 * - Whole-caption drag-to-move + double-click inline editing on stage
 * - Reuses Regaarder's Universal Stage Backdrop (tplSyncUniversalBgStageLayer)
 * - 4-Tab Inspector buckets (Content, Motion, Look, Effects) with colored section headers
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'podcast-speaker-split';

  // Web Audio API analyser cache per <video> element for real-time voice reactivity
  const videoAnalyserMap = new WeakMap();
  let sharedAudioCtx = null;

  function getAudioAnalyserForVideo(vid) {
    if (!vid || typeof window === 'undefined') return null;
    if (videoAnalyserMap.has(vid)) {
      const entry = videoAnalyserMap.get(vid);
      if (entry && entry.ctx && entry.ctx.state === 'suspended') {
        entry.ctx.resume().catch(() => {});
      }
      return entry;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
      const source = sharedAudioCtx.createMediaElementSource(vid);
      const analyser = sharedAudioCtx.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      analyser.connect(sharedAudioCtx.destination);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const entry = { ctx: sharedAudioCtx, analyser, data };
      videoAnalyserMap.set(vid, entry);
      return entry;
    } catch (_err) {
      videoAnalyserMap.set(vid, null);
      return null;
    }
  }

  let previewVolume = 1;
  let lastPreviewVolume = 1;
  const clampVolume = value => Math.max(0, Math.min(1, Number(value) || 0));

  function syncPodcastVolume(video) {
    video.volume = clampVolume(video.dataset.clipVolume ?? 1) * previewVolume;
  }

  function bindPreviewVolume(container) {
    if (container.id !== 'tpl-modal-preview-stage') return;
    const speed = document.getElementById('tpl-hud-speed-select');
    if (!speed || document.getElementById('pss-preview-volume')) return;
    const group = document.createElement('span');
    group.id = 'pss-preview-volume';
    group.style.cssText = 'display:inline-flex;align-items:center;gap:4px;position:relative';
    const styles = document.createElement('style');
    styles.textContent = '#pss-preview-volume button{border:0;background:none;color:inherit;display:grid;place-items:center;width:32px;height:30px;cursor:pointer;padding:5px} #pss-preview-volume svg{width:18px;height:18px} #pss-preview-volume input{width:0;opacity:0;margin:0;accent-color:#a77af7;transition:width .16s,opacity .16s} #pss-preview-volume:hover input,#pss-preview-volume:focus-within input{width:68px;opacity:1}';
    group.append(styles);
    const button = document.createElement('button');
    button.type = 'button';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1';
    slider.step = '.01';
    slider.style.width = '64px';
    slider.setAttribute('aria-label', 'Preview volume');
    const update = () => {
      slider.value = previewVolume;
      const indicator = previewVolume
        ? '<path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>'
        : '<path d="m16 10 5 5m0-5-5 5"/>';
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9z"/>' + indicator + '</svg>';
      button.title = previewVolume ? 'Mute' : 'Unmute';
      button.setAttribute('aria-pressed', String(!previewVolume));
      button.setAttribute('aria-label', previewVolume ? 'Mute preview' : 'Unmute preview');
      container.querySelectorAll('video[data-clip-volume]').forEach(syncPodcastVolume);
    };
    button.onclick = () => {
      if (previewVolume) { lastPreviewVolume = previewVolume; previewVolume = 0; }
      else previewVolume = lastPreviewVolume;
      update();
    };
    slider.oninput = () => { previewVolume = Number(slider.value); update(); };
    group.append(button, slider);
    speed.before(group);
    update();
    new MutationObserver((_, observer) => {
      if (container.querySelector('#pss-stage-root')) return;
      group.remove();
      observer.disconnect();
    }).observe(container, {childList:true});
  }

  const waveSamples = new Map();
  function loadWaveSamples(src) {
    if (waveSamples.has(src)) return;
    waveSamples.set(src, null);
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || !src) return;
    const context = new Audio();
    fetch(src).then(response => response.arrayBuffer())
      .then(buffer => context.decodeAudioData(buffer))
      .then(audio => {
        const pcm = audio.getChannelData(0);
        const block = Math.max(1, Math.round(audio.sampleRate / 50));
        const values = [];
        for (let start = 0; start < pcm.length; start += block) {
          let energy = 0;
          const end = Math.min(start + block, pcm.length);
          for (let i = start; i < end; i++) energy += pcm[i] ** 2;
          values.push(Math.sqrt(energy / (end - start)));
        }
        waveSamples.set(src, values);
      }).catch(() => {}).finally(() => context.close().catch(() => {}));
  }

  function captionOpacity(cfg, time) {
    const opening = cfg.textEntrance ? clampVolume(time / .32) : 1;
    const closing = cfg.textExit ? clampVolume((cfg.duration - time) / .35) : 1;
    return Math.min(opening, closing);
  }

  const AUDIOGRAM_SAMPLE = 'It’s not about working more, it’s about working smarter.';

  function revealCaption(heading, text, progress, cfg) {
    const words = String(text).trim().split(/\s+/).filter(Boolean);
    const active = Math.min(words.length - 1, Math.floor(clampVolume(progress) * words.length));
    heading.innerHTML = words.map((word, index) => {
      const current = index === active;
      let style = '';
      if (current && cfg.captionMotion === 'highlight') style = 'background:' + cfg.highlightColor + ';color:white;border-radius:.15em';
      if (current && cfg.captionMotion === 'underline') style = 'text-decoration:underline;text-decoration-color:' + cfg.highlightColor + ';text-underline-offset:.16em';
      if (current && cfg.captionMotion === 'color') style = 'color:' + cfg.highlightColor;
      const visible = cfg.captionMotion !== 'reveal' || index <= active;
      return '<span style="visibility:' + (visible ? 'visible' : 'hidden') + ';' + style + '">' + escapeHtml(word) + '</span>' + (text === AUDIOGRAM_SAMPLE && [2, 4, 6].includes(index) ? '<br>' : '');
    }).join(' ');
  }

  const THEMES = {
    'dark-studio': {
      bg: '#0d0d14',
      cardBg: '#141420',
      pillBg: 'rgba(20, 20, 32, 0.88)',
      pillBorder: 'rgba(255, 255, 255, 0.16)',
      textColor: '#f8fafc',
      defaultAccent: '#823CF0'
    },
    'editorial-paper': {
      bg: '#f2ede2',
      cardBg: '#ffffff',
      pillBg: 'rgba(24, 24, 27, 0.92)',
      pillBorder: 'rgba(24, 24, 27, 0.22)',
      textColor: '#18181b',
      defaultAccent: '#d97706'
    },
    'crimson-debate': {
      bg: '#11080c',
      cardBg: '#1a0e13',
      pillBg: 'rgba(28, 16, 21, 0.88)',
      pillBorder: 'rgba(239, 68, 68, 0.28)',
      textColor: '#fef2f2',
      defaultAccent: '#ef4444'
    }
  };

  const STYLES = {
    split: 'Active Speaker & Debate Split',
    focus: 'Active Speaker Focus',
    audiogram: 'Podcast Audiogram',
    quote: 'Best Quote',
    context: 'Clip Context Card',
    reaction: 'Two-Person Reaction',
    chapter: 'Chapter Marker',
    question: 'Question → Answer',
    guest: 'Guest Introduction',
    takeaways: 'Key Takeaways',
    transcript: 'Live Transcript Highlight',
    pullQuote: 'Podcast Pull Quote',
    teaser: 'Soundbite Teaser',
    remote: 'Remote Guest Frame',
    launch: 'Episode Launch Card',
    factcheck: 'Podcast PiP Fact-Check Cutaway'
  };

  const PODCAST_LAYOUTS = {
    focus: {media: [[0, 0, 43, 100], [43, 0, 57, 100]], title: [52, 75, 43, 22]},
    audiogram: {media: [[0, 0, 60, 100]], title: [49, 12, 45, 62], wave: [7, 80, 86, 13]},
    quote: {media: [[0, 0, 54, 100]], title: [52, 15, 43, 72], serif: true},
    context: {media: [[34, 0, 66, 100]], title: [6, 19, 40, 67]},
    reaction: {media: [[0, 0, 100, 100], [72, 7, 23, 38]], accentFrame: true},
    chapter: {media: [[0, 0, 100, 100]], title: [16, 13, 68, 74], centered: true, serif: true},
    question: {media: [[0, 0, 50, 49], [50, 51, 50, 49]], title: [53, 3, 43, 44], secondary: [5, 54, 42, 42]},
    guest: {media: [[0, 0, 100, 100]], title: [8, 63, 74, 30], serif: true},
    takeaways: {media: [[0, 0, 46, 100]], title: [50, 10, 45, 80]},
    transcript: {media: [[0, 0, 100, 100]], title: [8, 70, 84, 24], centered: true},
    pullQuote: {media: [[0, 0, 58, 100]], title: [52, 12, 43, 77], serif: true},
    teaser: {media: [[0, 0, 62, 100]], title: [54, 10, 41, 57], wave: [55, 74, 38, 12]},
    remote: {media: [[2, 3, 61, 84], [73, 13, 17, 38]], title: [65, 55, 33, 25], wave: [70, 51, 24, 5]},
    launch: {media: [[48, 0, 52, 100]], title: [6, 8, 53, 84], serif: true},
    factcheck: {media: [[0, 0, 100, 100], [70, 7, 25, 37]], title: [7, 65, 62, 26], accentFrame: true}
  };

  function positionPodcastElement(element, box) {
    const [left, top, width, height] = box;
    Object.assign(element.style, {position:'absolute', left:left+'%', top:top+'%', width:width+'%', height:height+'%'});
  }

  function mountPodcastComposition(container, cfg, layout) {
    const root = document.createElement('div');
    root.id = 'pss-stage-root';
    root.dataset.podcastComposition = cfg.podcastStyle;
    root.style.cssText = 'position:absolute;inset:0;overflow:hidden;container-type:size;background:#110d17;color:#fff7f2;font-family:Inter,system-ui,sans-serif';
    const style = cfg.podcastStyle;
    root.style.color = cfg.textColor;
    const guestFirst = ['audiogram', 'quote', 'pullQuote', 'launch', 'guest'].includes(style);
    const preview = container.hasAttribute('data-podcast-preview');
    if (style === 'remote') {
      const card = document.createElement('div');
      positionPodcastElement(card, [65, 6, 33, 80]);
      card.style.cssText += ';border-radius:2cqw;border:1px solid #a679b680;background:linear-gradient(145deg,#21152c,#382424)';
      root.append(card);
    }
    const media = layout.media.map((box, index) => {
      const speaker = cfg.speakers[guestFirst ? 1 : index];
      const frame = document.createElement('div');
      positionPodcastElement(frame, box);
      frame.style.overflow = 'hidden';
      if (index === 1 && layout.accentFrame) {
        frame.style.border = '2px solid ' + cfg.accentColor;
        frame.style.borderRadius = '8px';
      }
      const avatar = style === 'remote' && index === 1;
      if (avatar) { frame.style.borderRadius = '50%'; frame.style.border = '2px solid ' + cfg.accentColor; }
      const asset = document.createElement(speaker.mediaType === 'video' && !avatar ? 'video' : 'img');
      asset.src = avatar && speaker.mediaType === 'video' ? '/assets/podcast-split/guest.jpg' : speaker.src;
      asset.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
      if (asset.tagName === 'VIDEO') {
        asset.poster = speaker.src === '/assets/podcast-split/guest.mp4' ? '/assets/podcast-split/guest.jpg'
          : speaker.src === '/assets/podcast-split/host.mp4' ? '/assets/podcast-split/host.jpg' : '';
        asset.dataset.speakerVolumeIndex = guestFirst ? 1 : index;
        asset.dataset.clipVolume = speaker.volume ?? 1;
        syncPodcastVolume(asset);
        asset.muted = preview || speaker.muted !== false;
        if (style === 'audiogram') loadWaveSamples(speaker.src);
        asset.playsInline = true;
        asset.preload = 'auto';
      }
      if (style === 'chapter') asset.style.filter = 'blur(4px) brightness(.49)';
      frame.append(asset);
      root.append(frame);
      return frame;
    });
    const shade = document.createElement('div');
    shade.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    const rightCopy = ['audiogram','quote','pullQuote','teaser','takeaways'].includes(style);
    if (rightCopy) shade.style.background = 'linear-gradient(90deg,transparent 30%,#110d17 62%)';
    if (['context','launch'].includes(style)) shade.style.background = 'linear-gradient(90deg,#110d17 35%,transparent 70%)';
    if (['guest','transcript','focus','factcheck'].includes(style)) shade.style.background = 'linear-gradient(0deg,#110d17e8,transparent 50%)';
    root.append(shade);
    const addCopy = (box, kicker, title, detail) => {
      const wrap = document.createElement('div');
      wrap.dataset.objectType = 'text';
      positionPodcastElement(wrap, box);
      wrap.style.cssText += ';display:flex;flex-direction:column;justify-content:center;gap:2cqh;overflow:hidden';
      if (layout.centered) wrap.style.textAlign = 'center';
      const heading = document.createElement('strong');
      heading.style.cssText = 'font-size:4.65cqw;line-height:1.05;font-weight:750;overflow-wrap:anywhere';
      if (layout.serif) heading.style.cssText += ';font-family:Georgia,serif;font-weight:500';
      if (style === 'pullQuote' || style === 'teaser') heading.style.fontStyle = 'italic';
      if (style === 'audiogram') heading.style.cssText += ';font-size:4.4cqw;line-height:1.12;font-weight:700';
      if (style === 'transcript') heading.style.fontSize = '3.8cqw';
      const label = document.createElement('span');
      label.style.cssText = 'font-size:1.55cqw;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#e1bbff';
      const footer = document.createElement('span');
      footer.style.cssText = 'font-size:2cqw;line-height:1.2;white-space:pre-line';
      label.textContent = kicker;
      heading.textContent = title;
      if (['pullQuote', 'teaser', 'launch'].includes(style)) {
        const words = title.trim().split(/\s+/);
        const emphasized = document.createElement('em');
        emphasized.textContent = words.splice(-Math.min(words.length, style === 'pullQuote' ? 1 : 3)).join(' ');
        emphasized.style.color = style === 'pullQuote' ? '#160b20' : cfg.highlightColor;
        if (style === 'pullQuote') emphasized.style.background = cfg.highlightColor;
        heading.replaceChildren(words.join(' ') + ' ', emphasized);
      }
      footer.textContent = detail;
      if (kicker) wrap.append(label);
      wrap.append(heading);
      if (detail) wrap.append(footer);
      root.append(wrap);
      return heading;
    };
    const guest = cfg.speakers[1];
    const copy = {
      focus: ['', guest.handle, guest.role],
      audiogram: ['', cfg.captionText === 'THEY NEVER CHECKED THE LEDGER.'
        ? AUDIOGRAM_SAMPLE : cfg.captionText, ''],
      quote: ['', '“' + cfg.captionText + '”', '— ' + guest.handle],
      context: [cfg.showName, cfg.topicPillText, 'with ' + guest.handle],
      chapter: [cfg.episodeDetail, cfg.topicPillText, ''],
      question: ['Q', cfg.topicPillText, ''],
      guest: ['', guest.handle, guest.role],
      takeaways: ['Key takeaways', cfg.captionText, ''],
      transcript: ['', cfg.captionText, ''],
      pullQuote: ['', '“' + cfg.captionText + '”', cfg.showName + '\n' + cfg.episodeDetail],
      teaser: ['', cfg.captionText, ''],
      remote: ['Guest audio', guest.handle, cfg.showName],
      launch: [cfg.showName + ' · New episode', cfg.topicPillText, cfg.episodeDetail],
      factcheck: ['Fact check', cfg.topicPillText, cfg.episodeDetail]
    };
    const heading = layout.title ? addCopy(layout.title, ...copy[style]) : null;
    if (style === 'remote') {
      const footer = document.createElement('div');
      footer.style.cssText = 'position:absolute;left:3%;bottom:4%;font-size:2cqw;font-weight:650;color:#f5e8ff';
      footer.textContent = cfg.showName + '  ·  ' + cfg.episodeDetail;
      root.append(footer);
    }
    if (layout.secondary) addCopy(layout.secondary, 'A', cfg.captionText, '');
    const audiogramText = style === 'audiogram' ? heading.textContent : '';
    const bars = [];
    if (layout.wave) {
      const wave = document.createElement('div');
      positionPodcastElement(wave, layout.wave);
      wave.style.cssText += ';display:flex;align-items:center;gap:.55%';
      for (let i = 0; i < (style === 'audiogram' ? 64 : 35); i++) {
        const bar = document.createElement('i');
        bar.style.cssText = 'flex:1;border-radius:5px;background:' + cfg.waveColor;
        wave.append(bar);
        bars.push(bar);
      }
      root.append(wave);
    }
    root.stepPodcast = (time) => {
      const active = resolveActiveIndex(cfg, time);
      media.forEach((frame, index) => {
        if (style === 'focus') {
          frame.style.background = cfg.inactiveColor;
          frame.firstElementChild.style.opacity = index === active ? '1' : String(cfg.inactiveDim);
        }
        const video = frame.querySelector('video');
        if (video?.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) {
          const target = time % video.duration;
          const playing = !preview && container.id === 'tpl-modal-preview-stage' && window.topCustomizerState?.isPlaying;
          const audible = media.length === 1 || index === active;
          video.muted = preview || !audible || cfg.speakers[guestFirst ? 1 : index].muted !== false;
          if (playing && video.paused) video.play().catch(() => {});
          if (!playing && !video.paused) video.pause();
          if (Math.abs(video.currentTime - target) > (playing ? .24 : .04)) video.currentTime = target;
        }
      });
      if (style === 'focus') {
        const speaker = cfg.speakers[Math.min(active, 1)];
        heading.textContent = speaker.handle;
        if (heading.nextElementSibling) heading.nextElementSibling.textContent = speaker.role;
        positionPodcastElement(heading.parentElement, active === 0 ? [5, 75, 36, 22] : layout.title);
      }
      if (style === 'audiogram') revealCaption(heading, audiogramText, time / Math.max(.5, cfg.duration - .7), cfg);
      if (style === 'transcript') revealCaption(heading, cfg.captionText, time / Math.max(.5, cfg.duration - .5), cfg);
      if (heading) heading.parentElement.style.opacity = captionOpacity(cfg, time);
      if (style === 'takeaways') {
        heading.style.fontSize = '3.4cqw';
        heading.style.whiteSpace = 'pre-line';
        heading.textContent = cfg.captionText.split('|').slice(0, 1 + Math.floor(time * 1.5)).map(line => '• ' + line.trim()).join('\n');
      }
      const samples = style === 'audiogram' ? waveSamples.get(guest.src) : null;
      const video = media[0]?.querySelector('video');
      const waveTime = video?.duration ? time % video.duration : time;
      bars.forEach((bar, i) => {
        const sample = samples?.[Math.round(waveTime * 50) + i - Math.floor(bars.length / 2)] ?? 0;
        const height = samples ? Math.max(4, Math.min(100, sample * 370 * cfg.waveformSensitivity))
          : computeWaveBarHeight(i, bars.length, time, cfg.waveformSensitivity, null);
        bar.style.height = height + '%';
      });
    };
    container.replaceChildren(root);
    bindPreviewVolume(container);
    root.stepPodcast(0);
    if (container.id !== 'tpl-modal-preview-stage' && !preview) {
      const start = performance.now();
      const tick = (now) => {
        if (!root.isConnected) return;
        root.stepPodcast(((now - start) / 1000) % Math.max(.5, cfg.duration));
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  function getDefaultConfig() {
    return {
      type: TEMPLATE_ID,
      podcastStyle: 'split',
      styleAppearance: {},
      showName: 'The Insight Podcast',
      episodeDetail: 'Episode 42',
      aspectMode: '16:9',
      theme: 'dark-studio',
      speakerCount: 2,
      activeSpeakerIndex: 'auto',
      switchIntervalSec: 3.0,
      accentColor: '#823CF0',
      inactiveDim: 0.56,
      inactiveDesaturate: 0.55,
      // Frame shape & border
      frameShape: 'rounded', // 'rounded' | 'rectangle' | 'square' | 'circle' | 'star'
      borderWidth: 1.5,      // 0 to 8 px
      borderRadius: 16,      // 0 to 36 px
      glowIntensity: 0.45,
      colorGrade: 'pure',    // 'pure' | 'obsidian' | 'warm' | 'cyber'
      // Portrait motion
      portraitMotion: 'breathing', // 'breathing' | 'pan' | 'static'
      motionStrength: 0.05,
      gridAnimate: false,
      gridSpeed: 1.0,
      // Topic pill & captions
      showTopicPill: true,
      topicPillText: '02 • THE $4B QUESTION',
      showSpeakerBadges: true,
      showCaptions: true,
      captionText: 'THEY NEVER CHECKED THE LEDGER.',
      captionHighlightMode: 'climax', // 'climax' | 'word'
      captionAnimation: 'pop', captionAnimationSpeed: 1,
      captionFontSize: 22,
      captionX: 0,
      captionY: 0,
      // Waveform
      showWaveform: true,
      waveformStyle: 'mirrored', // 'mirrored' | 'bars' | 'dots'
      waveformBars: 44,
      waveformHeight: 34,
      waveformSensitivity: 1.0,
      // Universal Stage Backdrop defaults (subtle neutral flat-grid hairline)
      bgPreset: 'default',
      backdropStyle: 'solid_black',
      fxGrid: true,
      gridStyle: 'flat-grid',
      gridColor: '#94a3b8',
      gridOpacity: 0.09,
      gridThickness: 0.75,
      vignetteStrength: 0.35,
      editingEnabled: true,
      selectedObjectKey: null,
      duration: 6.0,
      speakers: [
        {
          id: 'speaker-1',
          name: 'Host Frame',
          role: 'HOST',
          handle: 'ALEX MERCER',
          mediaType: 'video',
          muted: true,
          src: '/assets/podcast-split/host.mp4'
        },
        {
          id: 'speaker-2',
          name: 'Guest Frame',
          role: 'GUEST',
          handle: 'ELENA ROSTOVA',
          mediaType: 'video',
          muted: true,
          src: '/assets/podcast-split/guest.mp4'
        },
        {
          id: 'speaker-3',
          name: 'Analyst Frame',
          role: 'ANALYST',
          handle: 'MARCUS VANCE',
          mediaType: 'image',
          muted: true,
          src: '/assets/podcast-split/host.jpg'
        }
      ]
    };
  }

  function cloneConfig(cfg) {
    const base = getDefaultConfig();
    const merged = Object.assign({}, base, cfg || {});
    const appearance = cfg?.styleAppearance?.[merged.podcastStyle] || {};
    for (const [key, fallback] of Object.entries({textColor:'#fff7f2', highlightColor:merged.accentColor, waveColor:merged.accentColor, inactiveColor:'#141420'})) {
      merged[key] = /^#[0-9a-f]{6}$/i.test(appearance[key]) ? appearance[key] : fallback;
    }
    const captionMotions = ['highlight', 'underline', 'color', 'reveal', 'none'];
    merged.captionMotion = captionMotions.includes(appearance.captionMotion) ? appearance.captionMotion : 'highlight';
    merged.textEntrance = appearance.textEntrance ?? true;
    merged.textExit = appearance.textExit ?? false;
    const srcSpeakers = Array.isArray(cfg && cfg.speakers) && cfg.speakers.length ? cfg.speakers : base.speakers;
    merged.speakers = base.speakers.map((defSpk, idx) => Object.assign({}, defSpk, srcSpeakers[idx] || {}));
    // Upgrade the two shipped sample sources while preserving uploaded media.
    merged.speakers.slice(0, 2).forEach((speaker, index) => {
      const stem = index === 0 ? 'host' : 'guest';
      if (speaker.src === '/assets/podcast-split/' + stem + '.jpg') {
        speaker.src = base.speakers[index].src;
        speaker.mediaType = 'video';
      }
    });
    return merged;
  }

  function getLiveData() {
    if (typeof window.tplGetContextualData === 'function') {
      return cloneConfig(window.tplGetContextualData(TEMPLATE_ID));
    }
    return getDefaultConfig();
  }

  function commitData(patch, opts) {
    const next = Object.assign(getLiveData(), patch || {});
    if (typeof window.tplSetContextualData === 'function') {
      window.tplSetContextualData(TEMPLATE_ID, next);
    }
    const stage = document.getElementById('tpl-modal-preview-stage');
    if (stage) {
      tplMountPodcastSpeakerSplitStage(stage, next);
    }
    if (opts && opts.rebuildInspector && typeof window.tplBuildPodcastSpeakerSplitInspector === 'function') {
      const dyn = document.getElementById('tpl-modal-dynamic-controls');
      if (dyn) window.tplBuildPodcastSpeakerSplitInspector(dyn, next);
      if (typeof window.organizeUniversalTemplateControls === 'function') {
        window.organizeUniversalTemplateControls();
      }
    }
  }

  function resolveActiveIndex(cfg, t) {
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));
    if (cfg.activeSpeakerIndex === 'auto' || cfg.activeSpeakerIndex === undefined) {
      const interval = Math.max(0.8, Number(cfg.switchIntervalSec) || 3.0);
      return Math.floor(Math.max(0, t) / interval) % count;
    }
    return Math.max(0, Math.min(count - 1, Number(cfg.activeSpeakerIndex) || 0));
  }

  function syncToolbar(anchorEl, objectKey, label, variant) {
    const toolbar = window.RegaarderContextualToolbar;
    if (!toolbar) return;
    if (!anchorEl || !objectKey) {
      if (typeof toolbar.hide === 'function') toolbar.hide();
      return;
    }
    if (typeof toolbar.showForObject === 'function') {
      toolbar.showForObject({
        contextType: 'template',
        objectKey: objectKey,
        label: label,
        variant: variant || 'media',
        anchorElement: anchorEl
      });
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildCaptionHtml(text, progress, accentColor, textColor, highlightMode, animation='pop', speed=1) {
    const words=String(text||'').trim().split(/\s+/).filter(Boolean); if(!words.length)return '';
    const climaxStart=Math.max(0,words.length-Math.min(2,Math.max(1,Math.floor(words.length/2))));
    const p=Math.max(0,Math.min(1,Number(progress)||0));
    const pace=Math.max(.25,Math.min(3,Number(speed)||1));
    const revealProgress=animation==='static'?p:Math.min(1,p*pace*1.7);
    const active=Math.min(words.length-1,Math.floor(revealProgress*words.length));
    return words.map((word,index)=>{
      const local=Math.max(0,Math.min(1,(p*pace*1.7-index/words.length)*words.length));
      const reveal=animation==='static'?1:local;
      const current=highlightMode==='word'?index===active:index>=climaxStart;
      const color=current?accentColor:textColor;
      const shadow=current?`0 0 18px ${accentColor}88`:'0 2px 10px rgba(0,0,0,0.72)';
      let shown=word;
      if(animation==='typewriter') shown=word.slice(0,Math.floor(reveal*word.length));
      const opacity=animation==='typewriter'?(shown?1:0):reveal;
      const scale=animation==='pop'||animation==='kinetic' ? .82+.18*reveal : 1;
      const rise=animation==='rise'||animation==='slide-up' ? (1-reveal)*10 : 0;
      return `<span style="display:inline-block;color:${color};text-shadow:${shadow};opacity:${opacity};transform:translateY(${rise}px) scale(${scale});${current&&highlightMode==='word'?'text-decoration:underline;text-underline-offset:.16em':''}">${escapeHtml(shown)}</span>`;
    }).join(' ');
  }

  function getShapeStyles(cfg) {
    const shape = cfg.frameShape || 'rounded';
    const r = Number(cfg.borderRadius ?? 16);
    if (shape === 'rectangle') {
      return { radius: '0px', aspect: '', clip: '' };
    }
    if (shape === 'square') {
      return { radius: `${Math.min(18, r)}px`, aspect: '1 / 1', clip: '' };
    }
    if (shape === 'circle') {
      return { radius: '9999px', aspect: '1 / 1', clip: '' };
    }
    if (shape === 'star') {
      // Soft rounded 8-point badge star clip-path
      return {
        radius: '0px',
        aspect: '1 / 1',
        clip: 'polygon(50% 2%, 63% 18%, 84% 16%, 82% 37%, 98% 50%, 82% 63%, 84% 84%, 63% 82%, 50% 98%, 37% 82%, 16% 84%, 18% 63%, 2% 50%, 18% 37%, 16% 16%, 37% 18%)'
      };
    }
    return { radius: `${r}px`, aspect: '', clip: '' };
  }

  function computeWaveBarHeight(bIdx, totalBars, t, sensitivity, audioEntry) {
    const norm = totalBars > 1 ? bIdx / (totalBars - 1) : 0.5;
    const edgeTaper = Math.pow(Math.sin(Math.PI * norm), 0.55);
    const sens = Number(sensitivity) || 1.0;

    // Real audio intensity when an unmuted <video> is playing
    if (audioEntry && audioEntry.analyser && audioEntry.data) {
      const bins = audioEntry.data;
      const binIdx = Math.min(bins.length - 1, Math.max(1, Math.floor(norm * (bins.length * 0.65))));
      const raw = (bins[binIdx] || 0) / 255;
      const boosted = Math.pow(raw, 0.85) * sens;
      return Math.min(100, Math.max(8, Math.round((0.08 + edgeTaper * boosted * 0.95) * 100)));
    }

    // Multi-burst speech envelope fallback for static images / muted clips
    const burst1 = Math.exp(-Math.pow((norm - 0.24) / 0.11, 2));
    const burst2 = Math.exp(-Math.pow((norm - 0.50) / 0.13, 2));
    const burst3 = Math.exp(-Math.pow((norm - 0.77) / 0.10, 2));
    const speechClusters = 0.22 + 0.78 * Math.max(burst1 * 0.85, burst2 * 1.0, burst3 * 0.7);
    const cadence = 0.35 + 0.65 * Math.abs(Math.sin(t * 5.4 + norm * 4.2));
    const fine = 0.45 + 0.55 * Math.abs(Math.sin(t * 9.8 + bIdx * 0.75) * Math.cos(t * 6.3 - bIdx * 0.42));
    const energy = Math.pow(speechClusters * cadence * fine, 0.9) * sens;
    return Math.min(100, Math.max(8, Math.round((0.08 + edgeTaper * energy * 0.96) * 100)));
  }

  function buildWaveformMarkup(cfg, accent, isActive, t, audioEntry) {
    const count = Math.max(16, Math.min(64, Number(cfg.waveformBars) || 44));
    const style = cfg.waveformStyle || 'mirrored';
    let html = '';
    for (let b = 0; b < count; b++) {
      const pct = isActive ? computeWaveBarHeight(b, count, t, cfg.waveformSensitivity, audioEntry) : 10;
      if (style === 'dots') {
        html += `<div class="pss-wave-bar" style="flex:0 0 3px; height:${Math.max(14, pct)}%; border-radius:999px; background:${accent}; opacity:${isActive ? 0.95 : 0.25};"></div>`;
      } else if (style === 'bars') {
        html += `<div class="pss-wave-bar" style="flex:1; max-width:3px; height:${pct}%; align-self:flex-end; border-radius:999px; background:${accent}; opacity:${isActive ? 0.95 : 0.25};"></div>`;
      } else {
        // Mirrored center-axis audiogram (default)
        html += `<div class="pss-wave-bar" style="flex:1; max-width:2.5px; height:${pct}%; align-self:center; border-radius:999px; background:linear-gradient(180deg, ${accent}dd 0%, #c084fc 50%, ${accent}dd 100%); box-shadow:0 0 8px ${accent}77; opacity:${isActive ? 1 : 0.2};"></div>`;
      }
    }
    return html;
  }

  function tplMountPodcastSpeakerSplitStage(container, customData) {
    if (!container) return;
    const cfg = cloneConfig(customData || getLiveData());
    const layout = PODCAST_LAYOUTS[cfg.podcastStyle];
    if (layout) {
      mountPodcastComposition(container, cfg, layout);
      return;
    }
    const theme = THEMES[cfg.theme] || THEMES['dark-studio'];
    const accent = cfg.accentColor || theme.defaultAccent;
    const isVertical = cfg.aspectMode === '9:16';
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));
    const activeIdx = resolveActiveIndex(cfg, 0);
    const isModalStage = container.id === 'tpl-modal-preview-stage';
    const isStylePreview = container.hasAttribute('data-podcast-preview');
    if (cfg.podcastStyle === 'transcript') {
      cfg.captionHighlightMode = 'word';
      cfg.showCaptions = true;
    }
    if (cfg.podcastStyle === 'audiogram' || cfg.podcastStyle === 'teaser') cfg.showWaveform = true;
    const shapeInfo = getShapeStyles(cfg);
    const borderW = Math.max(0, Math.min(8, Number(cfg.borderWidth ?? 2)));

    container.innerHTML = '';

    const gradeFilter = cfg.colorGrade === 'obsidian'
      ? 'contrast(1.08) saturate(0.85) brightness(0.92)'
      : cfg.colorGrade === 'warm'
        ? 'sepia(0.14) saturate(1.12) contrast(1.04)'
        : cfg.colorGrade === 'cyber'
          ? 'saturate(1.22) contrast(1.08) hue-rotate(-6deg)'
          : 'none';

    const root = document.createElement('div');
    root.id = 'pss-stage-root';
    root.style.cssText = `
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${theme.bg};
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      user-select: none;
      filter: ${gradeFilter};
    `;

    // Reuse Regaarder's Universal Stage Backdrop (grid, particles, lighting, custom bg)
    if (typeof window.tplSyncUniversalBgStageLayer === 'function') {
      window.tplSyncUniversalBgStageLayer(root, cfg);
    }

    // Subtle ambient radial glow behind active speaker
    const glow = document.createElement('div');
    glow.id = 'pss-ambient-glow';
    glow.style.cssText = `
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 1;
      background: radial-gradient(circle at ${count === 2 ? (activeIdx === 0 ? 30 : 70) : 50}% 46%, ${accent}2b 0%, transparent 56%);
      transition: background 0.35s ease;
    `;
    root.appendChild(glow);

    // Viewport frame (16:9 full or centered 9:16 card)
    const viewport = document.createElement('div');
    viewport.id = 'pss-viewport';
    viewport.style.cssText = isVertical ? `
      position: relative;
      height: 92%;
      aspect-ratio: 9 / 16;
      max-width: 92%;
      border-radius: 18px;
      overflow: hidden;
      background: rgba(13,13,20,0.45);
      border: 1px solid ${theme.pillBorder};
      box-shadow: 0 24px 60px rgba(0,0,0,0.65);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 18px 14px 36px;
      box-sizing: border-box;
      z-index: 2;
    ` : `
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 20px 36px 48px;
      box-sizing: border-box;
      z-index: 2;
    `;

    // Top Topic Pill (squarish rounded-rectangle badge matching target)
    const topZone = document.createElement('div');
    topZone.style.cssText = 'display:flex; justify-content:center; align-items:center; z-index:4; min-height: 36px;';
    if (cfg.showTopicPill) {
      const pill = document.createElement('div');
      pill.id = 'pss-topic-pill';
      pill.dataset.objectKey = 'topic-pill';
      const isSelected = isModalStage && cfg.selectedObjectKey === 'topic-pill';
      pill.style.cssText = `
        padding: ${isVertical ? '6px 14px' : '8px 20px'};
        border-radius: 9px;
        background: rgba(34, 34, 48, 0.88);
        border: 1px solid ${isSelected ? '#9B6BFF' : 'rgba(255, 255, 255, 0.16)'};
        box-shadow: ${isSelected ? '0 0 0 2px rgba(155,107,255,0.5)' : '0 10px 28px rgba(0,0,0,0.48), inset 0 1px 0 rgba(255,255,255,0.08)'};
        backdrop-filter: blur(12px);
        color: #f8fafc;
        font-size: ${isVertical ? '11px' : '13px'};
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: ${isModalStage ? 'pointer' : 'default'};
        display: inline-flex;
        align-items: center;
        gap: 8px;
      `;
      const rawPill = cfg.topicPillText || '02 • THE $4B QUESTION';
      if (rawPill.includes('•')) {
        const [left, ...rest] = rawPill.split('•');
        pill.innerHTML = `<span>${escapeHtml(left.trim())}</span><span style="color:rgba(255,255,255,0.38); font-size:10px;">•</span><span>${escapeHtml(rest.join('•').trim())}</span>`;
      } else {
        pill.textContent = rawPill;
      }
      topZone.appendChild(pill);
    }
    viewport.appendChild(topZone);

    // Speaker Grid (each column holds Speaker Card + External Waveform Slot underneath)
    const grid = document.createElement('div');
    grid.id = 'pss-speaker-grid';
    grid.style.cssText = `
      display: flex;
      flex-direction: ${isVertical ? 'column' : 'row'};
      align-items: center;
      justify-content: center;
      gap: ${isVertical ? '10px' : (count === 3 ? '18px' : '28px')};
      flex: 1;
      width: 100%;
      min-height: 0;
      z-index: 3;
      padding: 6px 0;
    `;

    for (let i = 0; i < count; i++) {
      const spk = cfg.speakers[i];
      const isActive = i === activeIdx;
      const isSelected = isModalStage && cfg.selectedObjectKey === spk.id;

      const col = document.createElement('div');
      col.className = 'pss-speaker-col';
      col.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        flex: 1;
        width: ${isVertical ? '100%' : 'auto'};
        height: ${isVertical ? '100%' : '100%'};
        max-width: ${isVertical ? '100%' : (count === 3 ? '32%' : '46%')};
        min-height: 0;
        gap: 10px;
      `;

      const cardWrap = document.createElement('div');
      cardWrap.className = 'pss-speaker-card';
      cardWrap.dataset.speakerIndex = String(i);
      cardWrap.dataset.objectKey = spk.id;
      const glowAlpha = Math.round(Math.min(1, Math.max(0, Number(cfg.glowIntensity ?? 0.45))) * 255).toString(16).padStart(2, '0');
      const resolvedAspect = shapeInfo.aspect || (cfg.frameShape === 'square' || cfg.frameShape === 'circle' ? '1 / 1' : '4 / 3');
      cardWrap.style.cssText = `
        position: relative;
        width: auto;
        height: ${isVertical ? '74%' : (count === 3 ? '66%' : '74%')};
        max-width: 100%;
        aspect-ratio: ${resolvedAspect};
        border-radius: ${shapeInfo.radius};
        ${shapeInfo.clip ? `clip-path: ${shapeInfo.clip};` : ''}
        overflow: hidden;
        background: ${theme.cardBg};
        border: ${borderW}px solid ${isSelected ? '#9B6BFF' : (isActive ? accent : 'rgba(255,255,255,0.14)')};
        box-shadow: ${isActive ? `0 0 34px ${accent}${glowAlpha}, 0 18px 42px rgba(0,0,0,0.62)` : '0 10px 26px rgba(0,0,0,0.42)'};
        transform: scale(${isActive ? 1.03 : 0.96});
        transition: transform 0.28s cubic-bezier(0.22,1,0.36,1), border-color 0.25s ease, box-shadow 0.25s ease;
        cursor: ${isModalStage ? 'pointer' : 'default'};
      `;

      const mediaInner = document.createElement('div');
      mediaInner.className = 'pss-speaker-media';
      mediaInner.style.cssText = `width:100%; height:100%; transform-origin:center center; will-change:transform; opacity:${isActive ? 1 : cfg.inactiveDim}; filter:${isActive ? 'none' : `saturate(${1 - (cfg.inactiveDesaturate ?? 0.55)}) brightness(0.75)`}; transition: opacity 0.28s ease, filter 0.28s ease;`;

      if (spk.mediaType === 'video') {
        const vid = document.createElement('video');
        vid.className = 'pss-speaker-video';
        vid.src = spk.src;
        vid.dataset.speakerVolumeIndex = i;
        vid.dataset.clipVolume = spk.volume ?? 1;
        syncPodcastVolume(vid);
        vid.muted = isStylePreview || spk.muted !== false;
        vid.loop = true;
        vid.autoplay = !isStylePreview;
        vid.playsInline = true;
        vid.style.cssText = 'width:100%; height:100%; object-fit:cover; display:block; pointer-events:none;';
        mediaInner.appendChild(vid);
      } else {
        const img = document.createElement('img');
        img.src = spk.src;
        img.alt = spk.name || `Speaker ${i + 1}`;
        img.draggable = false;
        img.style.cssText = 'width:100%; height:100%; object-fit:cover; display:block; pointer-events:none;';
        mediaInner.appendChild(img);
      }
      cardWrap.appendChild(mediaInner);

      // Clean Speaker Handle Pill (optional, never collides with waveform)
      if (cfg.showSpeakerBadges !== false && spk.handle && shapeInfo.clip === '') {
        const badge = document.createElement('div');
        badge.style.cssText = `
          position: absolute;
          left: 12px;
          bottom: 10px;
          padding: 4px 10px;
          border-radius: 7px;
          background: rgba(10, 10, 18, 0.76);
          border: 1px solid rgba(255,255,255,0.12);
          color: #f8fafc;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          pointer-events: none;
        `;
        badge.textContent = spk.handle;
        cardWrap.appendChild(badge);
      }

      col.appendChild(cardWrap);

      // External Mirrored Waveform underneath the card (selectable as 'shape')
      if (cfg.showWaveform) {
        const waveWrap = document.createElement('div');
        waveWrap.className = 'pss-waveform';
        waveWrap.dataset.speakerIndex = String(i);
        waveWrap.dataset.objectKey = 'waveform';
        const waveSelected = isModalStage && cfg.selectedObjectKey === 'waveform';
        const waveH = Math.max(16, Math.min(60, Number(cfg.waveformHeight) || 34));
        waveWrap.style.cssText = `
          width: 88%;
          height: ${waveH}px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 3px;
          opacity: ${isActive ? 1 : 0};
          transition: opacity 0.25s ease;
          cursor: ${isModalStage ? 'pointer' : 'default'};
          border-radius: 8px;
          padding: 2px 6px;
          outline: ${waveSelected ? '2px solid #9B6BFF' : 'none'};
        `;
        waveWrap.innerHTML = buildWaveformMarkup(cfg, cfg.waveColor, isActive, 0.8);
        col.appendChild(waveWrap);
      }

      grid.appendChild(col);
    }

    viewport.appendChild(grid);

    // Bottom Kinetic Captions (draggable as a whole + double-click to edit inline)
    const bottomZone = document.createElement('div');
    bottomZone.style.cssText = 'position:relative; display:flex; justify-content:center; align-items:center; z-index:5; min-height: 40px; text-align:center;';
    if (cfg.showCaptions) {
      const cap = document.createElement('div');
      cap.id = 'pss-captions';
      cap.dataset.objectKey = 'captions';
      const isSelected = isModalStage && cfg.selectedObjectKey === 'captions';
      const fontSize = isVertical ? Math.max(13, Math.round((cfg.captionFontSize || 22) * 0.75)) : (cfg.captionFontSize || 22);
      cap.style.cssText = `
        position: relative;
        transform: translate(${cfg.captionX || 0}px, ${cfg.captionY || 0}px);
        padding: 5px 14px;
        border-radius: 8px;
        font-size: ${fontSize}px;
        font-weight: 900;
        letter-spacing: 0.04em;
        line-height: 1.2;
        text-transform: uppercase;
        outline: ${isSelected ? '2px solid #9B6BFF' : 'none'};
        cursor: ${isModalStage ? 'grab' : 'default'};
        max-width: 92%;
      `;
      cap.innerHTML = buildCaptionHtml(cfg.captionText, 0.72, cfg.highlightColor, cfg.textColor, cfg.captionHighlightMode || 'climax', cfg.captionAnimation || 'pop', cfg.captionAnimationSpeed || 1);
      bottomZone.appendChild(cap);
    }
    viewport.appendChild(bottomZone);

    root.appendChild(viewport);

    // Subtle Vignette
    if ((cfg.vignetteStrength || 0) > 0) {
      const vig = document.createElement('div');
      vig.style.cssText = `
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 6;
        background: radial-gradient(circle at center, transparent 52%, rgba(0,0,0,${Math.min(0.85, cfg.vignetteStrength)}) 100%);
      `;
      root.appendChild(vig);
    }

    container.appendChild(root);
    if (!isStylePreview && typeof ResizeObserver !== 'undefined') {
      const syncScale = () => {
        if (!root.isConnected) return;
        const cw = root.clientWidth || container.clientWidth;
        const ch = root.clientHeight || container.clientHeight;
        if (!cw || !ch) return;
        const baseW = isVertical ? 405 : 720;
        const baseH = Math.max(220, Math.round(baseW * (ch / cw)));
        const sc = cw / baseW;
        viewport.style.position = 'absolute';
        viewport.style.top = '0';
        viewport.style.left = '0';
        viewport.style.width = baseW + 'px';
        viewport.style.height = baseH + 'px';
        viewport.style.transformOrigin = 'top left';
        viewport.style.transform = `scale(${sc.toFixed(4)})`;
      };
      syncScale();
      const ro = new ResizeObserver(syncScale);
      ro.observe(root);
    }
    bindPreviewVolume(container);


    // Live hover preview animation loop when mounted outside the modal editor
    if (!isModalStage && !isStylePreview && typeof window.requestAnimationFrame === 'function') {
      const startMs = performance.now();
      const tickHover = (now) => {
        if (!root.isConnected) return;
        const elapsed = ((now - startMs) / 1000) % (cfg.duration || 6.0);
        stepPodcastSpeakerSplitAnimation(container, TEMPLATE_ID, elapsed, cfg);
        window.requestAnimationFrame(tickHover);
      };
      window.requestAnimationFrame(tickHover);
    }

    // Stage selection, caption drag, & direct inline text editing
    if (isModalStage && cfg.editingEnabled) {
      let dragCap = null;

      root.addEventListener('pointerdown', (e) => {
        if (e.target && e.target.isContentEditable) return;
        const capEl = e.target.closest('#pss-captions');
        const pillEl = e.target.closest('#pss-topic-pill');
        const waveEl = e.target.closest('.pss-waveform');
        const spkEl = e.target.closest('.pss-speaker-card');

        if (capEl) {
          const live = getLiveData();
          dragCap = {
            startX: e.clientX,
            startY: e.clientY,
            origX: live.captionX || 0,
            origY: live.captionY || 0,
            moved: false
          };
          capEl.style.cursor = 'grabbing';
          if (live.selectedObjectKey !== 'captions') {
            commitData({ selectedObjectKey: 'captions' });
          }
          const nextCap = document.getElementById('pss-captions');
          syncToolbar(nextCap, 'captions', 'Captions', 'text');
          return;
        }
        if (pillEl) {
          commitData({ selectedObjectKey: 'topic-pill' });
          syncToolbar(document.getElementById('pss-topic-pill'), 'topic-pill', 'Topic Pill', 'text');
          return;
        }
        if (waveEl) {
          commitData({ selectedObjectKey: 'waveform' });
          syncToolbar(document.querySelector('#pss-stage-root .pss-waveform[data-speaker-index="' + waveEl.dataset.speakerIndex + '"]'), 'waveform', 'Audio Waveform', 'shape');
          return;
        }
        if (spkEl) {
          const idx = Number(spkEl.dataset.speakerIndex) || 0;
          const spk = cfg.speakers[idx];
          commitData({ selectedObjectKey: spk.id });
          const nextEl = document.querySelector(`#pss-stage-root .pss-speaker-card[data-object-key="${spk.id}"]`);
          syncToolbar(nextEl, spk.id, spk.name, 'media');
          return;
        }
        if (cfg.selectedObjectKey) {
          commitData({ selectedObjectKey: null });
        }
        syncToolbar(null, null, null, null);
      });

      window.addEventListener('pointermove', (e) => {
        if (!dragCap) return;
        const dx = e.clientX - dragCap.startX;
        const dy = e.clientY - dragCap.startY;
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragCap.moved = true;
        const capEl = document.getElementById('pss-captions');
        if (capEl) {
          capEl.style.transform = `translate(${dragCap.origX + dx}px, ${dragCap.origY + dy}px)`;
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (!dragCap) return;
        const dx = e.clientX - dragCap.startX;
        const dy = e.clientY - dragCap.startY;
        const wasMoved = dragCap.moved;
        const origX = dragCap.origX;
        const origY = dragCap.origY;
        dragCap = null;
        if (wasMoved) {
          commitData({ captionX: Math.round(origX + dx), captionY: Math.round(origY + dy) });
        }
      });

      // Double-click direct inline editing for Captions and Topic Pill
      root.addEventListener('dblclick', (e) => {
        const capEl = e.target.closest('#pss-captions');
        const pillEl = e.target.closest('#pss-topic-pill');
        const target = capEl || pillEl;
        if (!target) return;
        const isCap = Boolean(capEl);
        const live = getLiveData();
        target.contentEditable = 'true';
        target.textContent = isCap ? live.captionText : live.topicPillText;
        target.style.outline = '2px solid #9B6BFF';
        target.style.background = 'rgba(13, 13, 20, 0.85)';
        target.focus();

        const finishEdit = () => {
          target.contentEditable = 'false';
          const val = target.textContent.trim();
          if (isCap) {
            commitData({ captionText: val || live.captionText }, { rebuildInspector: true });
          } else {
            commitData({ topicPillText: val || live.topicPillText }, { rebuildInspector: true });
          }
        };
        target.addEventListener('blur', finishEdit, { once: true });
        target.addEventListener('keydown', (ke) => {
          if (ke.key === 'Enter') {
            ke.preventDefault();
            target.blur();
          }
        });
      });
    }
  }

  function stepPodcastSpeakerSplitAnimation(stage, tplId, t, customData) {
    if (!stage) return;
    const root = stage.querySelector('#pss-stage-root');
    if (!root) return;
    if (root.stepPodcast) { root.stepPodcast(t); return; }

    const cfg = cloneConfig(customData || getLiveData());
    const theme = THEMES[cfg.theme] || THEMES['dark-studio'];
    const accent = cfg.accentColor || theme.defaultAccent;
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));
    const activeIdx = resolveActiveIndex(cfg, t);
    const glowAlpha = Math.round(Math.min(1, Math.max(0, Number(cfg.glowIntensity ?? 0.45))) * 255).toString(16).padStart(2, '0');
    const motionMode = cfg.portraitMotion || 'breathing';
    const motionAmp = Number(cfg.motionStrength ?? 0.05);

    // Update ambient glow toward active speaker
    const glow = root.querySelector('#pss-ambient-glow');
    if (glow) {
      const xPct = count === 2 ? (activeIdx === 0 ? 30 : 70) : (activeIdx === 0 ? 22 : activeIdx === 1 ? 50 : 78);
      glow.style.background = `radial-gradient(circle at ${xPct}% 46%, ${accent}33 0%, transparent 56%)`;
    }

    // Update speaker spotlight & animate portrait/video inside each frame
    root.querySelectorAll('.pss-speaker-card').forEach((card) => {
      const idx = Number(card.dataset.speakerIndex) || 0;
      const isActive = idx === activeIdx;
      const isSelected = cfg.selectedObjectKey === card.dataset.objectKey;
      card.style.transform = `scale(${isActive ? 1.03 : 0.96})`;
      card.style.borderColor = isSelected ? '#9B6BFF' : (isActive ? accent : 'rgba(255,255,255,0.14)');
      card.style.boxShadow = isActive
        ? `0 0 34px ${accent}${glowAlpha}, 0 18px 42px rgba(0,0,0,0.62)`
        : '0 10px 26px rgba(0,0,0,0.42)';

      card.style.backgroundColor = isActive ? '' : cfg.inactiveColor;
      const mediaInner = card.querySelector('.pss-speaker-media');
      if (mediaInner) {
        mediaInner.style.opacity = isActive ? '1' : String(cfg.inactiveDim);
        mediaInner.style.filter = isActive ? 'none' : `saturate(${1 - (cfg.inactiveDesaturate ?? 0.55)}) brightness(0.75)`;
        if (motionMode === 'breathing') {
          const z = isActive ? (1.0 + motionAmp * (0.5 + 0.5 * Math.sin(t * 1.4))) : 1.0;
          const yShift = isActive ? Math.sin(t * 0.9) * -2 : 0;
          mediaInner.style.transform = `scale(${z.toFixed(4)}) translateY(${yShift.toFixed(2)}px)`;
        } else if (motionMode === 'pan') {
          const xShift = isActive ? Math.sin(t * 0.85) * (motionAmp * 40) : 0;
          mediaInner.style.transform = `scale(${(1 + motionAmp).toFixed(3)}) translateX(${xShift.toFixed(2)}px)`;
        } else {
          mediaInner.style.transform = 'scale(1)';
        }
      }

      const vid = card.querySelector('.pss-speaker-video');
      if (vid && vid.paused && vid.readyState >= 2 && Number.isFinite(vid.duration) && vid.duration > 0) {
        vid.currentTime = t % vid.duration;
      }
    });

    // Update mirrored waveform underneath active speaker (real Web Audio intensity when unmuted video plays)
    const activeCard = root.querySelector(`.pss-speaker-card[data-speaker-index="${activeIdx}"]`);
    const activeVid = activeCard ? activeCard.querySelector('.pss-speaker-video') : null;
    let activeAudioEntry = null;
    if (activeVid && !activeVid.muted && !activeVid.paused) {
      activeAudioEntry = getAudioAnalyserForVideo(activeVid);
      if (activeAudioEntry && activeAudioEntry.analyser) {
        activeAudioEntry.analyser.getByteFrequencyData(activeAudioEntry.data);
      }
    }

    root.querySelectorAll('.pss-waveform').forEach((wave) => {
      const idx = Number(wave.dataset.speakerIndex) || 0;
      const isActive = idx === activeIdx;
      wave.style.opacity = isActive ? '1' : '0';
      if (!isActive) return;
      const bars = wave.querySelectorAll('.pss-wave-bar');
      const total = bars.length;
      bars.forEach((bar, bIdx) => {
        const pct = computeWaveBarHeight(bIdx, total, t, cfg.waveformSensitivity, activeAudioEntry);
        bar.style.height = `${pct}%`;
      });
    });

    // Update caption highlight
    const cap = root.querySelector('#pss-captions');
    if (cap && (cfg.showCaptions || cfg.podcastStyle === 'transcript') && !cap.isContentEditable) {
      const dur = Math.max(0.5, Number(cfg.duration) || 6.0);
      const progress = (t % dur) / dur;
      cap.style.opacity = captionOpacity(cfg, t);
      cap.innerHTML = buildCaptionHtml(cfg.captionText, progress, cfg.highlightColor, cfg.textColor, cfg.podcastStyle === 'transcript' ? 'word' : (cfg.captionHighlightMode || 'climax'), cfg.captionAnimation || 'pop', cfg.captionAnimationSpeed || 1);
    }
  }

  function makeSection(bucket, title, colorHex, bodyHtml) {
    return `
      <details class="pss-sec" data-pss-bucket="${bucket}" open style="background:rgba(19,17,28,0.88); border:1px solid rgba(59,42,95,0.72); border-radius:12px; padding:10px 12px; margin-bottom:10px;">
        <summary style="cursor:pointer; list-style:none; font-size:11px; font-weight:800; letter-spacing:0.08em; text-transform:uppercase; color:${colorHex}; display:flex; align-items:center; gap:6px; user-select:none;">
          <span>▾</span><span>${title}</span>
        </summary>
        <div style="margin-top:10px; display:flex; flex-direction:column; gap:10px;">
          ${bodyHtml}
        </div>
      </details>
    `;
  }

  function tplBuildPodcastSpeakerSplitInspector(container, data) {
    if (!container) return;
    const cfg = cloneConfig(data || getLiveData());
    const count = Math.max(2, Math.min(3, Number(cfg.speakerCount) || 2));

    let speakersHtml = `<label style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:#AEABB8;">Editing speaker<select id="pss-edit-speaker-sel">${cfg.speakers.slice(0, count).map((s, idx) => `<option value="${idx}" ${idx === 0 ? 'selected' : ''}>${escapeHtml(s.name || ('Speaker ' + (idx + 1)))}</option>`).join('')}</select></label>`;
    for (let i = 0; i < count; i++) {
      const spk = cfg.speakers[i];
      const isVid = spk.mediaType === 'video';
      speakersHtml += `
        <div class="pss-single-spk-card" data-pss-spk-idx="${i}" ${i === 0 ? '' : 'hidden'} style="background:#1C1B23; border:1px solid #36333F; border-radius:10px; padding:12px; display:${i === 0 ? 'flex' : 'none'}; flex-direction:column; gap:12px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
            <span style="font-size:12px; font-weight:600; color:#EDEBF2;">${escapeHtml(spk.name)} ${isVid ? '<span style="font-size:10px;color:#B794F4;">• VIDEO</span>' : ''}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              ${isVid ? `<button type="button" class="pss-speaker-mute" data-idx="${i}" style="font-size:11px; padding:4px 10px; border-radius:6px; border:1px solid #9863E5; background:#35234E; color:#E1CEFF; cursor:pointer;">${spk.muted !== false ? 'Muted' : 'Audio On'}</button>` : ''}
              <input type="file" accept="image/*,video/*" class="pss-speaker-file" data-idx="${i}" style="display:none;" />
            </div>
          </div>
          ${isVid ? `<label style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:#AEABB8;">Clip volume <input class="pss-clip-volume" data-idx="${i}" type="range" min="0" max="1" step=".01" value="${clampVolume(spk.volume ?? 1)}"></label>` : ''}
          <input type="text" class="pss-speaker-handle" data-idx="${i}" value="${escapeHtml(spk.handle)}" placeholder="Speaker Name"
            style="width:100%; box-sizing:border-box; background:#1C1B23; border:1px solid #36333F; border-radius:8px; padding:8px 10px; color:#EDEBF2; font-size:12px;" />
        </div>
      `;
    }

    const contentBody = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Speakers</label>
          <select id="pss-speaker-count" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="2" ${count === 2 ? 'selected' : ''}>2 Speakers (Split)</option>
            <option value="3" ${count === 3 ? 'selected' : ''}>3 Speakers (Panel)</option>
          </select>
        </div>
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Active Spotlight</label>
          <select id="pss-active-speaker" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="auto" ${cfg.activeSpeakerIndex === 'auto' ? 'selected' : ''}>Auto-Switch</option>
            <option value="0" ${String(cfg.activeSpeakerIndex) === '0' ? 'selected' : ''}>Speaker 1</option>
            <option value="1" ${String(cfg.activeSpeakerIndex) === '1' ? 'selected' : ''}>Speaker 2</option>
            ${count === 3 ? `<option value="2" ${String(cfg.activeSpeakerIndex) === '2' ? 'selected' : ''}>Speaker 3</option>` : ''}
          </select>
        </div>
      </div>
      ${speakersHtml}
    `;

    const captionsBody = `
      <div>
        <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
          <span>Topic Pill (double-click stage to edit)</span>
          <input type="checkbox" id="pss-show-pill" ${cfg.showTopicPill ? 'checked' : ''} />
        </label>
        <input type="text" id="pss-topic-text" value="${escapeHtml(cfg.topicPillText)}"
          style="width:100%; box-sizing:border-box; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px 9px; color:#f8fafc; font-size:12px;" />
      </div>
      <div>
        <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
          <span>Captions (drag or double-click on stage)</span>
          <input type="checkbox" id="pss-show-captions" ${cfg.showCaptions ? 'checked' : ''} />
        </label>
        <input type="text" id="pss-caption-text" value="${escapeHtml(cfg.captionText)}"
          style="width:100%; box-sizing:border-box; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px 9px; color:#f8fafc; font-size:12px;" />
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Caption Size</span><span>${cfg.captionFontSize || 22}px</span>
          </label>
          <input type="range" id="pss-caption-size" min="14" max="36" step="1" value="${cfg.captionFontSize || 22}" style="width:100%;" />
        </div>
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Highlight Style</label>
          <select id="pss-caption-highlight" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:6px; color:#f8fafc; font-size:12px;">
            <option value="climax" ${(cfg.captionHighlightMode || 'climax') === 'climax' ? 'selected' : ''}>Climax Phrase</option>
            <option value="word" ${cfg.captionHighlightMode === 'word' ? 'selected' : ''}>Word-by-Word</option>
          </select>
        </div>
      </div>
      <label style="display:block;font-size:11px;color:#a89ec4">Caption animation
        <select id="pss-caption-animation" style="display:block;width:100%;background:#09090f;color:#f8fafc;border:1px solid #3b2a5f;border-radius:8px;padding:7px">
          ${[['pop','Pop'],['typewriter','Typewriter'],['fade','Fade'],['slide-up','Slide up'],['static','None']].map(([v,n])=>`<option value="${v}" ${cfg.captionAnimation===v?'selected':''}>${n}</option>`).join('')}
        </select>
      </label>
      <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; gap:6px;">
        <input type="checkbox" id="pss-show-badges" ${cfg.showSpeakerBadges !== false ? 'checked' : ''} />
        Show Speaker Name Badges
      </label>
    `;

    const motionBody = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Portrait Motion</label>
          <select id="pss-portrait-motion" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="breathing" ${cfg.portraitMotion === 'breathing' ? 'selected' : ''}>Breathing Zoom</option>
            <option value="pan" ${cfg.portraitMotion === 'pan' ? 'selected' : ''}>Subtle Pan</option>
            <option value="static" ${cfg.portraitMotion === 'static' ? 'selected' : ''}>Static</option>
          </select>
        </div>
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Switch Interval (s)</label>
          <input type="number" id="pss-switch-interval" min="0.8" max="15" step="0.2" value="${cfg.switchIntervalSec || 3.0}"
            style="width:100%; box-sizing:border-box; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;" />
        </div>
      </div>
      <div>
        <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
          <span>Portrait Motion Strength</span><span>${Math.round((cfg.motionStrength ?? 0.05) * 100)}%</span>
        </label>
        <input type="range" id="pss-motion-strength" min="0" max="0.14" step="0.01" value="${cfg.motionStrength ?? 0.05}" style="width:100%;" />
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; align-items:center;">
        <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; gap:6px;">
          <input type="checkbox" id="pss-grid-animate" ${cfg.gridAnimate ? 'checked' : ''} />
          Animate Backdrop Grid
        </label>
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:2px;">
            <span>Backdrop Speed</span><span>${(cfg.gridSpeed ?? 1.0).toFixed(1)}x</span>
          </label>
          <input type="range" id="pss-grid-speed" min="0.2" max="3" step="0.2" value="${cfg.gridSpeed ?? 1.0}" style="width:100%;" />
        </div>
      </div>
    `;

    const lookBody = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Layout Aspect</label>
          <select id="pss-aspect" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="16:9" ${cfg.aspectMode === '16:9' ? 'selected' : ''}>16:9 Widescreen</option>
            <option value="9:16" ${cfg.aspectMode === '9:16' ? 'selected' : ''}>9:16 Vertical</option>
          </select>
        </div>
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Theme Preset</label>
          <select id="pss-theme" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="dark-studio" ${cfg.theme === 'dark-studio' ? 'selected' : ''}>Dark Studio</option>
            <option value="editorial-paper" ${cfg.theme === 'editorial-paper' ? 'selected' : ''}>Editorial Paper</option>
            <option value="crimson-debate" ${cfg.theme === 'crimson-debate' ? 'selected' : ''}>Crimson Debate</option>
          </select>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Color Grade</label>
          <select id="pss-color-grade" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="pure" ${(cfg.colorGrade || 'pure') === 'pure' ? 'selected' : ''}>Pure Studio</option>
            <option value="obsidian" ${cfg.colorGrade === 'obsidian' ? 'selected' : ''}>Obsidian Noir</option>
            <option value="warm" ${cfg.colorGrade === 'warm' ? 'selected' : ''}>Warm Editorial</option>
            <option value="cyber" ${cfg.colorGrade === 'cyber' ? 'selected' : ''}>Cyber Violet</option>
          </select>
        </div>
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Frame Shape</label>
          <select id="pss-frame-shape" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:7px; color:#f8fafc; font-size:12px;">
            <option value="rounded" ${cfg.frameShape === 'rounded' ? 'selected' : ''}>Rounded</option>
            <option value="rectangle" ${cfg.frameShape === 'rectangle' ? 'selected' : ''}>Rectangle</option>
            <option value="square" ${cfg.frameShape === 'square' ? 'selected' : ''}>Square</option>
            <option value="circle" ${cfg.frameShape === 'circle' ? 'selected' : ''}>Circle</option>
            <option value="star" ${cfg.frameShape === 'star' ? 'selected' : ''}>Rounded Star</option>
          </select>
        </div>
      </div>
      <div style="display:flex; align-items:center; justify-content:space-between;">
        <label style="font-size:11px; color:#a89ec4;">Active Accent Color</label>
        <input type="color" id="pss-accent" value="${cfg.accentColor}" style="width:34px; height:26px; border:none; background:none; cursor:pointer;" />
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Border Thickness</span><span>${cfg.borderWidth ?? 2}px</span>
          </label>
          <input type="range" id="pss-border-width" min="0" max="8" step="0.5" value="${cfg.borderWidth ?? 2}" style="width:100%;" />
        </div>
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Corner Radius</span><span>${cfg.borderRadius ?? 16}px</span>
          </label>
          <input type="range" id="pss-border-radius" min="0" max="36" step="1" value="${cfg.borderRadius ?? 16}" style="width:100%;" />
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Inactive Dim</span><span>${Math.round((cfg.inactiveDim ?? 0.56) * 100)}%</span>
          </label>
          <input type="range" id="pss-inactive-dim" min="0.2" max="1" step="0.02" value="${cfg.inactiveDim ?? 0.56}" style="width:100%;" />
        </div>
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Active Glow</span><span>${Math.round((cfg.glowIntensity ?? 0.45) * 100)}%</span>
          </label>
          <input type="range" id="pss-glow-intensity" min="0" max="1" step="0.05" value="${cfg.glowIntensity ?? 0.45}" style="width:100%;" />
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr 1fr; gap:8px; align-items:end;">
        <div>
          <label style="display:block; font-size:11px; color:#a89ec4; margin-bottom:4px;">Grid Color</label>
          <input type="color" id="pss-grid-color" value="${cfg.gridColor || '#94a3b8'}" style="width:100%; height:26px; border:none; background:none; cursor:pointer;" />
        </div>
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Grid Opacity</span><span>${Math.round((cfg.gridOpacity ?? 0.11) * 100)}%</span>
          </label>
          <input type="range" id="pss-grid-opacity" min="0" max="0.6" step="0.02" value="${cfg.gridOpacity ?? 0.11}" style="width:100%;" />
        </div>
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Grid Line</span><span>${cfg.gridThickness ?? 0.75}px</span>
          </label>
          <input type="range" id="pss-grid-thickness" min="0" max="4" step="0.25" value="${cfg.gridThickness ?? 0.75}" style="width:100%;" />
        </div>
      </div>
    `;

    const effectsBody = `
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <label style="font-size:11px; color:#a89ec4; display:flex; align-items:center; gap:6px;">
          <input type="checkbox" id="pss-show-wave" ${cfg.showWaveform ? 'checked' : ''} />
          Waveform Bar
        </label>
        <select id="pss-wave-style" style="width:100%; background:#09090f; border:1px solid #3b2a5f; border-radius:8px; padding:6px; color:#f8fafc; font-size:12px;">
          <option value="mirrored" ${cfg.waveformStyle === 'mirrored' ? 'selected' : ''}>Mirrored Audiogram</option>
          <option value="bars" ${cfg.waveformStyle === 'bars' ? 'selected' : ''}>Classic Bars</option>
          <option value="dots" ${cfg.waveformStyle === 'dots' ? 'selected' : ''}>Pulse Dots</option>
        </select>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Bar Count</span><span>${cfg.waveformBars || 44}</span>
          </label>
          <input type="range" id="pss-wave-bars" min="16" max="64" step="2" value="${cfg.waveformBars || 44}" style="width:100%;" />
        </div>
        <div>
          <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
            <span>Wave Height</span><span>${cfg.waveformHeight || 34}px</span>
          </label>
          <input type="range" id="pss-wave-height" min="16" max="60" step="2" value="${cfg.waveformHeight || 34}" style="width:100%;" />
        </div>
      </div>
      <div>
        <label style="display:flex; justify-content:space-between; font-size:11px; color:#a89ec4; margin-bottom:4px;">
          <span>Vignette</span><span>${Math.round((cfg.vignetteStrength ?? 0.35) * 100)}%</span>
        </label>
        <input type="range" id="pss-vignette" min="0" max="0.85" step="0.05" value="${cfg.vignetteStrength ?? 0.35}" style="width:100%;" />
      </div>
    `;

    const styles = Object.entries(STYLES).map(([key, name]) =>
      `<option value="${key}" ${cfg.podcastStyle === key ? 'selected' : ''}>${name}</option>`).join('');
    const styleBody = `
      <label>Podcast style <select id="pss-podcast-style">${styles}</select></label>
      <div data-podcast-preview aria-hidden="true" style="position:relative;aspect-ratio:${cfg.aspectMode === '9:16' ? '9/16' : '16/9'};overflow:hidden;border-radius:8px;background:#101017"></div>
      <button type="button" class="rm-preset-play" id="pss-play-style">Play preview</button>
      <div id="pss-color-target-host"></div>
      ${['audiogram','transcript'].includes(cfg.podcastStyle) ? `<label>Caption motion
        <select data-style-appearance="captionMotion">
          ${Object.entries({highlight:'Moving highlight', underline:'Moving underline', color:'Moving text color', reveal:'Reveal word by word', none:'None'}).map(([key, label]) =>
            `<option value="${key}" ${cfg.captionMotion === key ? 'selected' : ''}>${label}</option>`).join('')}
        </select></label>` : ''}
      <label><input type="checkbox" data-style-appearance="textEntrance" ${cfg.textEntrance ? 'checked' : ''}> Text fade in</label>
      <label><input type="checkbox" data-style-appearance="textExit" ${cfg.textExit ? 'checked' : ''}> Text fade out</label>
      <label>Show name <input id="pss-show-name" value="${escapeHtml(cfg.showName)}"></label>
      <label>Episode details <input id="pss-episode-detail" value="${escapeHtml(cfg.episodeDetail)}"></label>
    `;

    container.innerHTML = `
      <div class="rg-pss-inspector-root" style="display:flex; flex-direction:column; width:100%; color:#f3effe;">
        ${makeSection('content', 'TOPIC PILL & CAPTIONS', '#9863E5', captionsBody)}
        ${makeSection('content', 'SPEAKERS & MEDIA', '#9863E5', contentBody)}
        ${makeSection('content', 'Podcast style', '#9863E5', styleBody)}
        ${makeSection('motion', 'PORTRAIT & CAMERA MOTION', '#c084fc', motionBody)}
        ${makeSection('look', 'FRAME SHAPE & STYLING', '#34d399', lookBody)}
        ${makeSection('effects', 'WAVEFORM & AUDIO', '#fb923c', effectsBody)}
      </div>
    `;

    const bind = (id, ev, fn) => {
      const el = container.querySelector(id);
      if (el) el[ev] = fn;
    };

    const preview = container.querySelector('[data-podcast-preview]');
    let previewFrame;
    function refreshStylePreview() {
      cancelAnimationFrame(previewFrame);
      const values = getLiveData();
      values.speakers.forEach(speaker => { speaker.muted = true; });
      tplMountPodcastSpeakerSplitStage(preview, values);
      stepPodcastSpeakerSplitAnimation(preview, TEMPLATE_ID, 1, values);
      if (preview && preview.firstElementChild) {
        const w = preview.clientWidth || 280;
        const baseW = values.aspectMode === '9:16' ? 405 : 720;
        const baseH = values.aspectMode === '9:16' ? 720 : 405;
        const sc = w / baseW;
        const inner = preview.firstElementChild;
        inner.style.width = baseW + 'px';
        inner.style.height = baseH + 'px';
        inner.style.transformOrigin = 'top left';
        inner.style.transform = `scale(${sc.toFixed(4)})`;
      }
      return values;
    }
    const styleSel = container.querySelector('#pss-podcast-style');
    if (styleSel) {
      styleSel.addEventListener('change', event => {
        commitData({podcastStyle: event.target.value}, {rebuildInspector:true});
      });
    }
    const ctHost = container.querySelector('#pss-color-target-host');
    if (ctHost && window.RgInspectorUI?.colorTargetPicker && window.RgInspectorUI?.wireColorTargetPicker) {
      const targets = [
        { key: 'textColor', label: 'Text', color: cfg.textColor || '#FFF7F2' },
        { key: 'highlightColor', label: 'Highlight', color: cfg.highlightColor || '#823CF0' },
        { key: 'waveColor', label: 'Waveform', color: cfg.waveColor || '#823CF0' },
        { key: 'inactiveColor', label: 'Inactive tint', color: cfg.inactiveColor || '#141420' }
      ];
      ctHost.innerHTML = window.RgInspectorUI.colorTargetPicker({ idPrefix: 'pss-ct', targets, activeTarget: 'textColor' });
      window.RgInspectorUI.wireColorTargetPicker(ctHost, {
        idPrefix: 'pss-ct', targets, activeTarget: 'textColor',
        onColorChange: (key, hex) => {
          const {podcastStyle, styleAppearance} = getLiveData();
          commitData({styleAppearance: {...styleAppearance, [podcastStyle]: { ...styleAppearance[podcastStyle], [key]: hex }}});
          refreshStylePreview();
        }
      });
    }
    for (const [selector, key] of [['#pss-show-name', 'showName'], ['#pss-episode-detail', 'episodeDetail']]) {
      bind(selector, 'oninput', event => {
        commitData({[key]: event.target.value});
        refreshStylePreview();
      });
    }
    container.querySelectorAll('[data-style-appearance]').forEach(input => {
      input.oninput = () => {
        const {podcastStyle, styleAppearance} = getLiveData();
        commitData({styleAppearance: {...styleAppearance, [podcastStyle]: {
          ...styleAppearance[podcastStyle], [input.dataset.styleAppearance]:
            input.type === 'checkbox' ? input.checked : input.value
        }}});
        refreshStylePreview();
      };
    });
    container.querySelectorAll('.pss-clip-volume').forEach(input => {
      input.oninput = () => {
        const {speakers} = getLiveData();
        const index = Number(input.dataset.idx);
        speakers[index].volume = clampVolume(input.value);
        window.tplSetContextualData(TEMPLATE_ID, {speakers});
        const stage = document.getElementById('tpl-modal-preview-stage');
        stage?.querySelectorAll(`video[data-speaker-volume-index="${index}"]`).forEach(video => {
          video.dataset.clipVolume = input.value;
          syncPodcastVolume(video);
        });
      };
      input.onchange = () => commitData({speakers:getLiveData().speakers});
    });
    bind('#pss-play-style', 'onclick', () => {
      const values = refreshStylePreview();
      const start = performance.now();
      function tick(now) {
        if (!preview.isConnected) return;
        const elapsed = Math.min(values.duration, (now - start) / 1000);
        stepPodcastSpeakerSplitAnimation(preview, TEMPLATE_ID, elapsed, values);
        if (elapsed < values.duration) previewFrame = requestAnimationFrame(tick);
      }
      previewFrame = requestAnimationFrame(tick);
    });
    container.querySelector('.rg-pss-inspector-root').addEventListener('change', event => {
      if (!event.target.closest('[data-podcast-preview]') && event.target.id !== 'pss-podcast-style') refreshStylePreview();
    });
    refreshStylePreview();

    bind('#pss-speaker-count', 'onchange', (e) => commitData({ speakerCount: Number(e.target.value) }, { rebuildInspector: true }));
    container.querySelector('#pss-edit-speaker-sel')?.addEventListener('change', (e) => {
      const idx = String(e.target.value);
      container.querySelectorAll('.pss-single-spk-card').forEach((card) => {
        const match = card.dataset.pssSpkIdx === idx;
        card.hidden = !match;
        card.style.display = match ? 'flex' : 'none';
      });
    });
    bind('#pss-active-speaker', 'onchange', (e) => commitData({ activeSpeakerIndex: e.target.value === 'auto' ? 'auto' : Number(e.target.value) }));
    bind('#pss-show-pill', 'onchange', (e) => commitData({ showTopicPill: e.target.checked }));
    bind('#pss-topic-text', 'oninput', (e) => commitData({ topicPillText: e.target.value }));
    bind('#pss-show-captions', 'onchange', (e) => commitData({ showCaptions: e.target.checked }));
    bind('#pss-caption-text', 'oninput', (e) => commitData({ captionText: e.target.value }));
    bind('#pss-caption-size', 'oninput', (e) => commitData({ captionFontSize: Number(e.target.value) }));
    bind('#pss-caption-highlight', 'onchange', (e) => commitData({ captionHighlightMode: e.target.value }));
    bind('#pss-caption-animation', 'onchange', (e) => commitData({ captionAnimation: e.target.value }));
    bind('#pss-show-badges', 'onchange', (e) => commitData({ showSpeakerBadges: e.target.checked }));

    bind('#pss-portrait-motion', 'onchange', (e) => commitData({ portraitMotion: e.target.value }));
    bind('#pss-switch-interval', 'onchange', (e) => commitData({ switchIntervalSec: Number(e.target.value) || 3.0 }));
    bind('#pss-motion-strength', 'oninput', (e) => commitData({ motionStrength: Number(e.target.value) }));
    bind('#pss-grid-animate', 'onchange', (e) => commitData({ fxGrid: true, gridAnimate: e.target.checked }));
    bind('#pss-grid-speed', 'oninput', (e) => commitData({ fxGrid: true, gridSpeed: Number(e.target.value) }));

    bind('#pss-aspect', 'onchange', (e) => commitData({ aspectMode: e.target.value }));
    bind('#pss-theme', 'onchange', (e) => {
      const preset = THEMES[e.target.value] || THEMES['dark-studio'];
      commitData({ theme: e.target.value, accentColor: preset.defaultAccent }, { rebuildInspector: true });
    });
    bind('#pss-color-grade', 'onchange', (e) => commitData({ colorGrade: e.target.value }));
    bind('#pss-frame-shape', 'onchange', (e) => commitData({ frameShape: e.target.value }));
    bind('#pss-accent', 'oninput', (e) => commitData({ accentColor: e.target.value }));
    bind('#pss-border-width', 'oninput', (e) => commitData({ borderWidth: Number(e.target.value) }));
    bind('#pss-border-radius', 'oninput', (e) => commitData({ borderRadius: Number(e.target.value) }));
    bind('#pss-inactive-dim', 'oninput', (e) => commitData({ inactiveDim: Number(e.target.value) }));
    bind('#pss-glow-intensity', 'oninput', (e) => commitData({ glowIntensity: Number(e.target.value) }));
    bind('#pss-grid-color', 'oninput', (e) => commitData({ fxGrid: true, gridColor: e.target.value }));
    bind('#pss-grid-opacity', 'oninput', (e) => commitData({ fxGrid: true, gridOpacity: Number(e.target.value) }));
    bind('#pss-grid-thickness', 'oninput', (e) => {
      const val = Number(e.target.value);
      commitData({ fxGrid: val > 0, gridThickness: val });
    });

    bind('#pss-show-wave', 'onchange', (e) => commitData({ showWaveform: e.target.checked }));
    bind('#pss-wave-style', 'onchange', (e) => commitData({ waveformStyle: e.target.value }));
    bind('#pss-wave-bars', 'oninput', (e) => commitData({ waveformBars: Number(e.target.value) }));
    bind('#pss-wave-height', 'oninput', (e) => commitData({ waveformHeight: Number(e.target.value) }));
    bind('#pss-vignette', 'oninput', (e) => commitData({ vignetteStrength: Number(e.target.value) }));

    container.querySelectorAll('.pss-speaker-handle').forEach((inp) => {
      inp.oninput = () => {
        const idx = Number(inp.dataset.idx);
        const latest = getLiveData();
        latest.speakers[idx].handle = inp.value;
        commitData({ speakers: latest.speakers });
      };
    });

    container.querySelectorAll('.pss-speaker-mute').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        const latest = getLiveData();
        latest.speakers[idx].muted = latest.speakers[idx].muted === false ? true : false;
        commitData({ speakers: latest.speakers }, { rebuildInspector: true });
      };
    });

    container.querySelectorAll('.pss-speaker-file').forEach((inp) => {
      inp.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const idx = Number(inp.dataset.idx);
        const latest = getLiveData();
        latest.speakers[idx].src = URL.createObjectURL(file);
        latest.speakers[idx].mediaType = file.type && file.type.startsWith('video/') ? 'video' : 'image';
        commitData({ speakers: latest.speakers }, { rebuildInspector: true });
      };
    });
  }

  window.getPodcastSpeakerSplitDefaultConfig = getDefaultConfig;
  window.tplMountPodcastSpeakerSplitStage = tplMountPodcastSpeakerSplitStage;
  window.stepPodcastSpeakerSplitAnimation = stepPodcastSpeakerSplitAnimation;
  window.tplBuildPodcastSpeakerSplitInspector = tplBuildPodcastSpeakerSplitInspector;
})();
