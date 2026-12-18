/**
 * Psychological 4-Beat Photo Sequence Engine
 * (Camera Flash Burst -> L-to-R Slide -> R-to-L Slide -> Sluggish Center Emergence)
 *
 * Choreography:
 * - Beat 1: Appears with an authentic camera flash + directional flashlight cone bloom,
 *   pre-flash retinal exposure dip, highlight overexposure blowout, and multi-profile camera shutter + capacitor whine SFX.
 * - Beat 2: Enters dynamically from Left to Right (supports Full Push, Evidence Photo Stack, or 3D Parallax).
 * - Beat 3: Enters dynamically from Right to Left (visual ping-pong momentum).
 * - Beat 4: Emerges from the center of Beat 3 with customizable "Sluggishness / Viscosity"
 *   (heavy exponential damping, deep center origin scale, optical defocus blur-to-sharp pull, ghost trail, and sub-bass swell).
 *
 * Includes 5 Psychological Mood Presets ("What We Want People to Feel") + granular NLE controls.
 */
(function () {
  'use strict';

  const TEMPLATE_ID = 'jani-flash-quad-sequence';

  const legacyPhotos = ['463745bd', 'c2fee6b7', '560b8340', '174cfa38'];
  function replaceLegacyPhotos(config) {
    legacyPhotos.forEach((asset, index) => {
      const key = `image${index + 1}Url`;
      if (config[key] === `/assets/aistudio/image_${asset}.png`) config[key] = DEFAULT_CONFIG[key];
    });
    return config;
  }

  // Psychological Mood Presets ("What We Want People to Feel")
  const MOOD_PRESETS = {
    genius: {
      id: 'genius',
      label: '🧠 Eccentric Genius Myth',
      feeling: 'Awe, Intrigue & Documentary Mystique',
      desc: 'Warm-white Leica flash, smooth L→R / R→L momentum, and a hypnotic, weighty center emergence into the trading terminal.',
      settings: {
        moodPreset: 'genius',
        // Flash & Flashlight (Beat 1)
        flashBrilliance: 210,       // % peak exposure
        flashColor: '#fff5e0',      // Warm studio xenon
        flashDecayDuration: 0.42,   // seconds
        preFlashDip: 35,            // % pre-flash darkness dip
        flashlightRadius: 68,       // % cone hotspot size
        flashlightFalloff: 55,      // % vignette edge darkness
        flashlightSpotX: 0,         // % offset from center
        flashlightSpotY: -6,        // % offset from center
        retinalAfterimage: 30,      // % chromatic afterglow

        // Audio / Photograph SFX
        shutterSoundProfile: 'slr_35mm',
        enableShutterSFX: true,
        shutterVolume: 85,          // %
        shutterPitch: 1.0,          // multiplier
        shutterPreRollMs: -25,      // ms (fires slightly before peak flash)
        enableSlideWhoosh: true,
        enableSubSwell: true,

        // Beat 2 (L->R) & Beat 3 (R->L)
        layoutStyle: 'stack',       // 'push' | 'stack' | 'parallax'
        ltrSpeed: 0.42,             // seconds
        rtlSpeed: 0.42,             // seconds
        slideOvershoot: 18,         // % spring/overshoot feel
        slideMotionBlur: 10,        // px
        prevFrameDim: 48,           // % dim of underlying image
        photoBorderWidth: 6,        // px frame border
        photoBorderColor: '#f8fafc',
        stackTiltAngle: 2.2,        // degrees

        // Beat 4 (Sluggish Center Emergence)
        sluggishness: 0.82,         // 0.10 (crisp) to 0.98 (heavy viscous drag)
        centerEmergenceDuration: 1.35, // seconds
        centerStartScale: 0.36,     // deep center scale origin
        centerFocusPullBlur: 16,    // px start blur resolving to 0
        centerGhostTrail: 55,       // % ghost echo opacity
        prevCenterSink: 65,         // % how much Image 3 sinks/darkens into center

        // Timing & Framing
        speedMultiplier: 1.0,
        beat1Duration: 1.45,
        beat2Duration: 1.35,
        beat3Duration: 1.35,
        beat4Duration: 2.25,
        kenBurnsDrift: 1.04         // subtle post-entrance life drift
      }
    },
    expose: {
      id: 'expose',
      label: '📸 Caught Red-Handed / Expose',
      feeling: 'Shock, Scrutiny & Leaked Insider Evidence',
      desc: 'Harsh cold-blue paparazzi xenon blowout with capacitor whine, whip-fast directional cuts, and an ominous center reveal.',
      settings: {
        moodPreset: 'expose',
        flashBrilliance: 275,
        flashColor: '#e0f2fe',
        flashDecayDuration: 0.28,
        preFlashDip: 52,
        flashlightRadius: 52,
        flashlightFalloff: 72,
        flashlightSpotX: 0,
        flashlightSpotY: -4,
        retinalAfterimage: 55,

        shutterSoundProfile: 'paparazzi_xenon',
        enableShutterSFX: true,
        shutterVolume: 100,
        shutterPitch: 1.08,
        shutterPreRollMs: -35,
        enableSlideWhoosh: true,
        enableSubSwell: true,

        layoutStyle: 'stack',
        ltrSpeed: 0.26,
        rtlSpeed: 0.26,
        slideOvershoot: 32,
        slideMotionBlur: 18,
        prevFrameDim: 62,
        photoBorderWidth: 8,
        photoBorderColor: '#ffffff',
        stackTiltAngle: 3.8,

        sluggishness: 0.76,
        centerEmergenceDuration: 1.15,
        centerStartScale: 0.28,
        centerFocusPullBlur: 20,
        centerGhostTrail: 68,
        prevCenterSink: 78,

        speedMultiplier: 1.15,
        beat1Duration: 1.25,
        beat2Duration: 1.15,
        beat3Duration: 1.15,
        beat4Duration: 2.05,
        kenBurnsDrift: 1.05
      }
    },
    burnout: {
      id: 'burnout',
      label: '🫗 4 AM Burnout / Delirium',
      feeling: 'Exhaustion, Obsession & Heavy Gravity',
      desc: 'Amber-tungsten flash with slow retinal burn, heavy slide friction, and maximum syrupy sluggishness on the 4th shot.',
      settings: {
        moodPreset: 'burnout',
        flashBrilliance: 175,
        flashColor: '#ffd699',
        flashDecayDuration: 0.72,
        preFlashDip: 45,
        flashlightRadius: 60,
        flashlightFalloff: 78,
        flashlightSpotX: 0,
        flashlightSpotY: 0,
        retinalAfterimage: 70,

        shutterSoundProfile: 'vintage_bulb',
        enableShutterSFX: true,
        shutterVolume: 80,
        shutterPitch: 0.82,
        shutterPreRollMs: -15,
        enableSlideWhoosh: true,
        enableSubSwell: true,

        layoutStyle: 'parallax',
        ltrSpeed: 0.58,
        rtlSpeed: 0.58,
        slideOvershoot: 8,
        slideMotionBlur: 14,
        prevFrameDim: 55,
        photoBorderWidth: 0,
        photoBorderColor: '#e2e8f0',
        stackTiltAngle: 1.2,

        sluggishness: 0.94,
        centerEmergenceDuration: 1.75,
        centerStartScale: 0.24,
        centerFocusPullBlur: 26,
        centerGhostTrail: 82,
        prevCenterSink: 85,

        speedMultiplier: 0.88,
        beat1Duration: 1.55,
        beat2Duration: 1.45,
        beat3Duration: 1.45,
        beat4Duration: 2.55,
        kenBurnsDrift: 1.03
      }
    },
    forensic: {
      id: 'forensic',
      label: '🗂️ Forensic Evidence Dossier',
      feeling: 'Cold, Clinical & Prosecutorial Objectivity',
      desc: 'Crisp pure-white strobe, silent mirrorless shutter, geometric 0° full-frame pushes, and a clinical optical center resolve.',
      settings: {
        moodPreset: 'forensic',
        flashBrilliance: 165,
        flashColor: '#ffffff',
        flashDecayDuration: 0.22,
        preFlashDip: 25,
        flashlightRadius: 80,
        flashlightFalloff: 45,
        flashlightSpotX: 0,
        flashlightSpotY: 0,
        retinalAfterimage: 15,

        shutterSoundProfile: 'mirrorless_silent',
        enableShutterSFX: true,
        shutterVolume: 75,
        shutterPitch: 1.12,
        shutterPreRollMs: -10,
        enableSlideWhoosh: true,
        enableSubSwell: false,

        layoutStyle: 'push',
        ltrSpeed: 0.34,
        rtlSpeed: 0.34,
        slideOvershoot: 0,
        slideMotionBlur: 6,
        prevFrameDim: 40,
        photoBorderWidth: 2,
        photoBorderColor: '#38bdf8',
        stackTiltAngle: 0,

        sluggishness: 0.65,
        centerEmergenceDuration: 1.05,
        centerStartScale: 0.45,
        centerFocusPullBlur: 10,
        centerGhostTrail: 30,
        prevCenterSink: 50,

        speedMultiplier: 1.0,
        beat1Duration: 1.35,
        beat2Duration: 1.25,
        beat3Duration: 1.25,
        beat4Duration: 2.00,
        kenBurnsDrift: 1.02
      }
    },
    nostalgic: {
      id: 'nostalgic',
      label: '🎞️ Archival Polaroid Memory',
      feeling: 'Intimate, Reflective & Bygone Era',
      desc: 'Warm sepia-halide flash, Polaroid motor eject sound, framed instant-photo borders, and a dreamy soft-focus center fade.',
      settings: {
        moodPreset: 'nostalgic',
        flashBrilliance: 185,
        flashColor: '#ffe4b5',
        flashDecayDuration: 0.55,
        preFlashDip: 30,
        flashlightRadius: 65,
        flashlightFalloff: 62,
        flashlightSpotX: 0,
        flashlightSpotY: -5,
        retinalAfterimage: 45,

        shutterSoundProfile: 'polaroid_instant',
        enableShutterSFX: true,
        shutterVolume: 90,
        shutterPitch: 0.96,
        shutterPreRollMs: -20,
        enableSlideWhoosh: true,
        enableSubSwell: true,

        layoutStyle: 'stack',
        ltrSpeed: 0.48,
        rtlSpeed: 0.48,
        slideOvershoot: 14,
        slideMotionBlur: 8,
        prevFrameDim: 42,
        photoBorderWidth: 12,
        photoBorderColor: '#fafaf9',
        stackTiltAngle: 3.4,

        sluggishness: 0.86,
        centerEmergenceDuration: 1.50,
        centerStartScale: 0.38,
        centerFocusPullBlur: 18,
        centerGhostTrail: 60,
        prevCenterSink: 55,

        speedMultiplier: 0.95,
        beat1Duration: 1.50,
        beat2Duration: 1.40,
        beat3Duration: 1.40,
        beat4Duration: 2.30,
        kenBurnsDrift: 1.04
      }
    }
  };

  const DEFAULT_CONFIG = Object.assign(
    {
      // 4 Placeholder Image Slots (from user's uploaded reference images)
      image1Url: '/assets/editorial-motion/quad-engineer-1.webp',
      image2Url: '/assets/editorial-motion/quad-engineer-2.webp',
      image3Url: '/assets/editorial-motion/quad-engineer-3.webp',
      image4Url: '/assets/editorial-motion/quad-engineer-4.webp',

      // Per-Slot Framing & Captions
      img1Scale: 1.0, img1OffsetX: 0, img1OffsetY: 0, img1Caption: 'EXHIBIT 01 // THE PUBLIC PERSONA',
      img2Scale: 1.0, img2OffsetX: 0, img2OffsetY: 0, img2Caption: 'EXHIBIT 02 // OFFICE FLOOR NAP',
      img3Scale: 1.0, img3OffsetX: 0, img3OffsetY: 0, img3Caption: 'EXHIBIT 03 // BEANBAG BY THE DESK',
      img4Scale: 1.0, img4OffsetX: 0, img4OffsetY: 0, img4Caption: 'EXHIBIT 04 // LOCKED IN AT THE TERMINAL',
      showCaptions: false,
      showFlashlightBeamCone: true,
      duration: 6.4
    },
    MOOD_PRESETS.genius.settings
  );

  // Image cache for synchronous 60fps Canvas rendering
  const imgCache = new Map();
  function getCachedImage(url) {
    if (!url) return null;
    let img = imgCache.get(url);
    if (!img) {
      img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = url;
      imgCache.set(url, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  }

  // Preload the 4 default images immediately
  getCachedImage(DEFAULT_CONFIG.image1Url);
  getCachedImage(DEFAULT_CONFIG.image2Url);
  getCachedImage(DEFAULT_CONFIG.image3Url);
  getCachedImage(DEFAULT_CONFIG.image4Url);

  // =========================================================================
  // PROCEDURAL WEB AUDIO CAMERA SHUTTER, FLASHLIGHT & TRANSITION SYNTHESIZER
  // =========================================================================
  let sharedAudioCtx = null;
  function getAudioCtx() {
    if (!sharedAudioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) sharedAudioCtx = new AC();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  function createNoiseBuffer(ctx, durationSec) {
    const sampleRate = ctx.sampleRate;
    const len = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, len, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Synthesizes 5 distinct photograph shutter + flash audio profiles
   */
  function playPhotographSound(profile = 'slr_35mm', volumePct = 85, pitchMult = 1.0) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = Math.max(0, Math.min(1.5, (volumePct || 85) / 100)) * 0.55;
      if (vol <= 0.001) return;
      const p = Math.max(0.5, Math.min(1.6, pitchMult || 1.0));

      const master = ctx.createGain();
      master.gain.setValueAtTime(vol, now);
      master.connect(window.RgPreviewAudio?.destination(ctx) || ctx.destination);

      if (profile === 'paparazzi_xenon') {
        // 1. Sharp metallic double-curtain snap
        const noise = ctx.createBufferSource();
        noise.buffer = createNoiseBuffer(ctx, 0.09);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(2400 * p, now);
        bp.Q.setValueAtTime(1.8, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(1.1, now);
        nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.045);
        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(master);
        noise.start(now);

        // Second curtain click +28ms
        const noise2 = ctx.createBufferSource();
        noise2.buffer = createNoiseBuffer(ctx, 0.08);
        const nGain2 = ctx.createGain();
        nGain2.gain.setValueAtTime(0.001, now);
        nGain2.gain.setValueAtTime(0.95, now + 0.028);
        nGain2.gain.exponentialRampToValueAtTime(0.008, now + 0.075);
        noise2.connect(bp);
        bp.connect(nGain2);
        nGain2.connect(master);
        noise2.start(now + 0.028);

        // 2. Xenon tube thump pop (low-mid capacitive discharge)
        const popOsc = ctx.createOscillator();
        popOsc.type = 'triangle';
        popOsc.frequency.setValueAtTime(320 * p, now + 0.01);
        popOsc.frequency.exponentialRampToValueAtTime(58 * p, now + 0.11);
        const popGain = ctx.createGain();
        popGain.gain.setValueAtTime(0.85, now + 0.01);
        popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        popOsc.connect(popGain);
        popGain.connect(master);
        popOsc.start(now + 0.01);
        popOsc.stop(now + 0.13);

        // 3. Signature High-Voltage Capacitor Recharge Whine (rising sine sweep)
        const whineOsc = ctx.createOscillator();
        whineOsc.type = 'sine';
        whineOsc.frequency.setValueAtTime(2600 * p, now + 0.05);
        whineOsc.frequency.exponentialRampToValueAtTime(7800 * p, now + 0.55);
        const whineGain = ctx.createGain();
        whineGain.gain.setValueAtTime(0.001, now);
        whineGain.gain.linearRampToValueAtTime(0.16, now + 0.08);
        whineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        whineOsc.connect(whineGain);
        whineGain.connect(master);
        whineOsc.start(now + 0.05);
        whineOsc.stop(now + 0.60);

      } else if (profile === 'polaroid_instant') {
        // 1. Heavy mechanical clunk
        const clunkOsc = ctx.createOscillator();
        clunkOsc.type = 'sawtooth';
        clunkOsc.frequency.setValueAtTime(190 * p, now);
        clunkOsc.frequency.exponentialRampToValueAtTime(45 * p, now + 0.08);
        const clunkGain = ctx.createGain();
        clunkGain.gain.setValueAtTime(0.9, now);
        clunkGain.gain.exponentialRampToValueAtTime(0.01, now + 0.085);
        clunkOsc.connect(clunkGain);
        clunkGain.connect(master);
        clunkOsc.start(now);
        clunkOsc.stop(now + 0.09);

        // 2. Motorized film roller eject whir (85ms to 460ms)
        const motorOsc = ctx.createOscillator();
        motorOsc.type = 'sawtooth';
        motorOsc.frequency.setValueAtTime(410 * p, now + 0.08);
        motorOsc.frequency.linearRampToValueAtTime(445 * p, now + 0.25);
        motorOsc.frequency.linearRampToValueAtTime(390 * p, now + 0.45);
        const motorFilter = ctx.createBiquadFilter();
        motorFilter.type = 'bandpass';
        motorFilter.frequency.setValueAtTime(850 * p, now + 0.08);
        motorFilter.Q.setValueAtTime(2.5, now + 0.08);
        const motorGain = ctx.createGain();
        motorGain.gain.setValueAtTime(0.001, now);
        motorGain.gain.linearRampToValueAtTime(0.32, now + 0.10);
        motorGain.gain.setValueAtTime(0.30, now + 0.38);
        motorGain.gain.exponentialRampToValueAtTime(0.001, now + 0.47);
        motorOsc.connect(motorFilter);
        motorFilter.connect(motorGain);
        motorGain.connect(master);
        motorOsc.start(now + 0.08);
        motorOsc.stop(now + 0.48);

      } else if (profile === 'vintage_bulb') {
        // 1. Deep magnesium flashbulb pop + warm sizzle
        const bulbOsc = ctx.createOscillator();
        bulbOsc.type = 'sine';
        bulbOsc.frequency.setValueAtTime(240 * p, now);
        bulbOsc.frequency.exponentialRampToValueAtTime(38 * p, now + 0.18);
        const bulbGain = ctx.createGain();
        bulbGain.gain.setValueAtTime(1.0, now);
        bulbGain.gain.exponentialRampToValueAtTime(0.005, now + 0.20);
        bulbOsc.connect(bulbGain);
        bulbGain.connect(master);
        bulbOsc.start(now);
        bulbOsc.stop(now + 0.21);

        // 2. Foil filament sizzle tail
        const sizzle = ctx.createBufferSource();
        sizzle.buffer = createNoiseBuffer(ctx, 0.32);
        const hp = ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(3600 * p, now);
        hp.Q.setValueAtTime(1.2, now);
        const sGain = ctx.createGain();
        sGain.gain.setValueAtTime(0.65, now + 0.01);
        sGain.gain.exponentialRampToValueAtTime(0.005, now + 0.30);
        sizzle.connect(hp);
        hp.connect(sGain);
        sGain.connect(master);
        sizzle.start(now + 0.01);

      } else if (profile === 'mirrorless_silent') {
        // Tight damped electronic shutter tick
        const tick = ctx.createBufferSource();
        tick.buffer = createNoiseBuffer(ctx, 0.035);
        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1800 * p, now);
        const tGain = ctx.createGain();
        tGain.gain.setValueAtTime(0.75, now);
        tGain.gain.exponentialRampToValueAtTime(0.005, now + 0.028);
        tick.connect(filter);
        filter.connect(tGain);
        tGain.connect(master);
        tick.start(now);

      } else {
        // Default: 'slr_35mm' — Classic 35mm Mechanical SLR Mirror Slap + Curtain
        const snap1 = ctx.createBufferSource();
        snap1.buffer = createNoiseBuffer(ctx, 0.055);
        const f1 = ctx.createBiquadFilter();
        f1.type = 'bandpass';
        f1.frequency.setValueAtTime(1650 * p, now);
        f1.Q.setValueAtTime(1.4, now);
        const g1 = ctx.createGain();
        g1.gain.setValueAtTime(1.0, now);
        g1.gain.exponentialRampToValueAtTime(0.01, now + 0.045);
        snap1.connect(f1);
        f1.connect(g1);
        g1.connect(master);
        snap1.start(now);

        // Mirror return clack +38ms
        const snap2 = ctx.createBufferSource();
        snap2.buffer = createNoiseBuffer(ctx, 0.065);
        const f2 = ctx.createBiquadFilter();
        f2.type = 'bandpass';
        f2.frequency.setValueAtTime(2200 * p, now + 0.038);
        f2.Q.setValueAtTime(1.9, now + 0.038);
        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.85, now + 0.038);
        g2.gain.exponentialRampToValueAtTime(0.008, now + 0.095);
        snap2.connect(f2);
        f2.connect(g2);
        g2.connect(master);
        snap2.start(now + 0.038);

        // Subtle mechanical body resonance
        const bodyOsc = ctx.createOscillator();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(180 * p, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(65 * p, now + 0.07);
        const bGain = ctx.createGain();
        bGain.gain.setValueAtTime(0.55, now);
        bGain.gain.exponentialRampToValueAtTime(0.005, now + 0.075);
        bodyOsc.connect(bGain);
        bGain.connect(master);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.08);
      }
    } catch (_) {}
  }

  /**
   * Plays directional whoosh for Beat 2 (L->R) & Beat 3 (R->L), or Sub-Bass Swell for Beat 4
   */
  function playTransitionAccentSFX(type, volumePct = 80) {
    try {
      const ctx = getAudioCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vol = Math.max(0, Math.min(1.5, (volumePct || 80) / 100)) * 0.38;
      if (vol <= 0.001) return;

      if (type === 'whoosh_ltr' || type === 'whoosh_rtl') {
        const dur = 0.28;
        const noise = ctx.createBufferSource();
        noise.buffer = createNoiseBuffer(ctx, dur);
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        const startFreq = type === 'whoosh_ltr' ? 280 : 920;
        const peakFreq = type === 'whoosh_ltr' ? 980 : 320;
        filter.frequency.setValueAtTime(startFreq, now);
        filter.frequency.exponentialRampToValueAtTime(peakFreq, now + dur * 0.75);
        filter.Q.setValueAtTime(2.2, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + dur * 0.35);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(window.RgPreviewAudio?.destination(ctx) || ctx.destination);
        noise.start(now);
      } else if (type === 'sub_swell') {
        // Deep visceral sub-bass swell + slow heart-thump for Beat 4 sluggish emergence
        const dur = 1.15;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(92, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + dur);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol * 1.35, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        osc.connect(gain);
        gain.connect(window.RgPreviewAudio?.destination(ctx) || ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.05);
      }
    } catch (_) {}
  }

  // Expose sound test helper globally
  window.playJaniFlashQuadTestSound = playPhotographSound;

  // Track which beat SFX last fired during preview playback so each beat fires once per cycle
  let lastTriggeredBeat = -1;
  let lastCycleIndex = -1;

  // =========================================================================
  // EASING & MATHEMATICAL CURVES
  // =========================================================================
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  }

  function easeOutBack(x, overshootPct = 18) {
    const t = clamp(x, 0, 1);
    const c1 = (overshootPct / 100) * 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  /**
   * Custom "Sluggish / Viscous Emergence" curve for Beat 4:
   * High sluggishness (e.g., 0.85 - 0.95) creates a heavy, syrupy initial resistance
   * followed by a slow, deliberate, hypnotic arrival from the center of Beat 3.
   */
  function easeSluggishViscous(x, sluggishness = 0.82) {
    const t = clamp(x, 0, 1);
    const s = clamp(sluggishness, 0.1, 0.98);
    // Combine an S-curve inertia start with a heavy viscous exponential settle
    const inertiaPower = 1.6 + s * 1.8; // higher sluggishness = heavier initial resistance
    const dragFactor = 1 - Math.pow(1 - t, 1.2 + (1 - s) * 2.5);
    const slowBuild = Math.pow(t, inertiaPower) / (Math.pow(t, inertiaPower) + Math.pow(1 - t, inertiaPower));
    return slowBuild * 0.72 + dragFactor * 0.28;
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#ffffff').replace('#', '');
    if (clean.length === 3) {
      return {
        r: parseInt(clean[0] + clean[0], 16) || 255,
        g: parseInt(clean[1] + clean[1], 16) || 255,
        b: parseInt(clean[2] + clean[2], 16) || 255
      };
    }
    return {
      r: parseInt(clean.substring(0, 2), 16) || 255,
      g: parseInt(clean.substring(2, 4), 16) || 255,
      b: parseInt(clean.substring(4, 6), 16) || 255
    };
  }

  function colorToRgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
  }

  // =========================================================================
  // DETERMINISTIC FRAME STATE CALCULATOR (60 FPS TIMELINE & PREVIEW)
  // =========================================================================
  function computeFlashQuadState(rawConfig, rawTime, allowAudioTrigger = false) {
    const d = replaceLegacyPhotos(Object.assign({}, DEFAULT_CONFIG, rawConfig || {}));
    const speedMult = clamp(parseFloat(d.speedMultiplier) || 1.0, 0.35, 2.5);

    const b1Dur = Math.max(0.4, (parseFloat(d.beat1Duration) || 1.45) / speedMult);
    const b2Dur = Math.max(0.4, (parseFloat(d.beat2Duration) || 1.35) / speedMult);
    const b3Dur = Math.max(0.4, (parseFloat(d.beat3Duration) || 1.35) / speedMult);
    const b4Dur = Math.max(0.6, (parseFloat(d.beat4Duration) || 2.25) / speedMult);

    const tBeat1Start = 0;
    const tBeat2Start = b1Dur;
    const tBeat3Start = b1Dur + b2Dur;
    const tBeat4Start = b1Dur + b2Dur + b3Dur;
    const totalCycle = tBeat4Start + b4Dur;

    const safeT = Math.max(0, rawTime || 0);
    const cycleIndex = Math.floor(safeT / totalCycle);
    const t = safeT % totalCycle;

    // Determine active beat index (1, 2, 3, or 4)
    let activeBeat = 1;
    if (t >= tBeat4Start) activeBeat = 4;
    else if (t >= tBeat3Start) activeBeat = 3;
    else if (t >= tBeat2Start) activeBeat = 2;

    // Trigger synchronized audio on beat transitions during live preview
    if (allowAudioTrigger) {
      if (cycleIndex !== lastCycleIndex) {
        lastCycleIndex = cycleIndex;
        lastTriggeredBeat = -1;
      }
      if (activeBeat !== lastTriggeredBeat) {
        lastTriggeredBeat = activeBeat;
        if (activeBeat === 1 && d.enableShutterSFX !== false) {
          playPhotographSound(d.shutterSoundProfile || 'slr_35mm', d.shutterVolume, d.shutterPitch);
        } else if (activeBeat === 2 && d.enableSlideWhoosh !== false) {
          playTransitionAccentSFX('whoosh_ltr', d.shutterVolume);
        } else if (activeBeat === 3 && d.enableSlideWhoosh !== false) {
          playTransitionAccentSFX('whoosh_rtl', d.shutterVolume);
        } else if (activeBeat === 4 && d.enableSubSwell !== false) {
          playTransitionAccentSFX('sub_swell', d.shutterVolume);
        }
      }
    }

    const driftAmount = Math.max(0, (parseFloat(d.kenBurnsDrift) || 1.04) - 1.0);

    // --- BEAT 1: Camera Flash & Flashlight Appearance ---
    const preDipWindow = 0.065; // 65ms pre-flash retinal dip before xenon ignition
    const flashDecay = Math.max(0.10, (parseFloat(d.flashDecayDuration) || 0.42) / speedMult);
    const peakBrilliance = clamp(parseFloat(d.flashBrilliance) || 210, 100, 360);

    let flashOverlayAlpha = 0;
    let img1Brightness = 100;
    let img1Contrast = 104;
    let img1ScaleDyn = 1.0;
    let img1Opacity = 1.0;
    let afterimageAlpha = 0;

    if (t < preDipWindow) {
      // Brief pre-flash darkness dip for maximum optical contrast
      const dipProg = t / preDipWindow;
      img1Brightness = 100 - (parseFloat(d.preFlashDip) || 35) * Math.sin(dipProg * Math.PI);
      img1Opacity = 0.25 + 0.75 * dipProg;
      img1ScaleDyn = 1.06 - 0.04 * dipProg;
    } else {
      const sinceFlash = t - preDipWindow;
      if (sinceFlash <= flashDecay) {
        const fp = sinceFlash / flashDecay;
        const decayCurve = Math.pow(1 - fp, 2.2);
        flashOverlayAlpha = clamp((peakBrilliance - 100) / 165, 0.15, 1.0) * decayCurve;
        img1Brightness = 100 + (peakBrilliance - 100) * decayCurve;
        img1Contrast = 104 + 28 * decayCurve;
      }
      // Retinal afterimage tail
      const afterDur = flashDecay * 1.65;
      if (sinceFlash <= afterDur) {
        afterimageAlpha = ((parseFloat(d.retinalAfterimage) || 30) / 100) * Math.pow(1 - sinceFlash / afterDur, 1.8) * 0.45;
      }
      const b1Progress = clamp(t / b1Dur, 0, 1);
      img1ScaleDyn = 1.02 - 0.02 * easeOutCubic(Math.min(1, sinceFlash / 0.35)) + b1Progress * driftAmount;
    }

    // --- BEAT 2: Left-to-Right (L -> R) Entrance ---
    const ltrDur = Math.max(0.12, (parseFloat(d.ltrSpeed) || 0.42) / speedMult);
    const b2LocalT = Math.max(0, t - tBeat2Start);
    const b2EnterProg = t >= tBeat2Start ? clamp(b2LocalT / ltrDur, 0, 1) : 0;
    const b2Eased = (parseFloat(d.slideOvershoot) || 0) > 0
      ? easeOutBack(b2EnterProg, parseFloat(d.slideOvershoot))
      : easeOutCubic(b2EnterProg);
    const b2HoldProg = t >= tBeat2Start ? clamp(b2LocalT / b2Dur, 0, 1) : 0;

    // Enters from Left (-108%) to Center (0%)
    const img2TranslateX = t < tBeat2Start ? -110 : (1 - b2Eased) * -108;
    const img2Opacity = t < tBeat2Start ? 0 : clamp(b2EnterProg * 3.2, 0, 1);
    const img2Blur = t >= tBeat2Start && b2EnterProg < 1 ? (1 - b2EnterProg) * (parseFloat(d.slideMotionBlur) || 10) : 0;
    const img2ScaleDyn = 1.0 + b2HoldProg * driftAmount;
    const img2Tilt = d.layoutStyle === 'stack' ? -(parseFloat(d.stackTiltAngle) || 2.2) * Math.min(1, b2EnterProg) : 0;

    // --- BEAT 3: Right-to-Left (R -> L) Entrance ---
    const rtlDur = Math.max(0.12, (parseFloat(d.rtlSpeed) || 0.42) / speedMult);
    const b3LocalT = Math.max(0, t - tBeat3Start);
    const b3EnterProg = t >= tBeat3Start ? clamp(b3LocalT / rtlDur, 0, 1) : 0;
    const b3Eased = (parseFloat(d.slideOvershoot) || 0) > 0
      ? easeOutBack(b3EnterProg, parseFloat(d.slideOvershoot))
      : easeOutCubic(b3EnterProg);
    const b3HoldProg = t >= tBeat3Start ? clamp(b3LocalT / b3Dur, 0, 1) : 0;

    // Enters from Right (+108%) to Center (0%)
    const img3TranslateX = t < tBeat3Start ? 110 : (1 - b3Eased) * 108;
    const img3Opacity = t < tBeat3Start ? 0 : clamp(b3EnterProg * 3.2, 0, 1);
    const img3Blur = t >= tBeat3Start && b3EnterProg < 1 ? (1 - b3EnterProg) * (parseFloat(d.slideMotionBlur) || 10) : 0;
    const img3ScaleDyn = 1.0 + b3HoldProg * driftAmount;
    const img3Tilt = d.layoutStyle === 'stack' ? (parseFloat(d.stackTiltAngle) || 2.2) * Math.min(1, b3EnterProg) : 0;

    // --- BEAT 4: Sluggish Center Fade-In Emergence ---
    const emergeDur = Math.max(0.35, (parseFloat(d.centerEmergenceDuration) || 1.35) / speedMult);
    const b4LocalT = Math.max(0, t - tBeat4Start);
    const b4RawProg = t >= tBeat4Start ? clamp(b4LocalT / emergeDur, 0, 1) : 0;
    const sluggishVal = clamp(parseFloat(d.sluggishness) !== undefined ? parseFloat(d.sluggishness) : 0.82, 0.1, 0.98);
    const b4Viscous = easeSluggishViscous(b4RawProg, sluggishVal);
    const b4HoldProg = t >= tBeat4Start ? clamp(b4LocalT / b4Dur, 0, 1) : 0;

    const startScale4 = clamp(parseFloat(d.centerStartScale) || 0.36, 0.15, 0.90);
    const img4ScaleDyn = t < tBeat4Start
      ? startScale4
      : startScale4 + (1.0 - startScale4) * b4Viscous + b4HoldProg * (driftAmount * 0.65);

    // Sluggish opacity curve: rises from center with viscous weight
    const img4Opacity = t < tBeat4Start ? 0 : clamp(Math.pow(b4Viscous, 0.78) * 1.12, 0, 1);
    const maxBlur4 = parseFloat(d.centerFocusPullBlur) !== undefined ? parseFloat(d.centerFocusPullBlur) : 16;
    const img4Blur = t >= tBeat4Start ? Math.max(0, (1 - b4Viscous) * maxBlur4) : maxBlur4;
    const img4GhostAlpha = t >= tBeat4Start
      ? ((parseFloat(d.centerGhostTrail) || 55) / 100) * Math.sin(b4RawProg * Math.PI) * 0.65
      : 0;

    // How previous layers react (push vs stack vs parallax, plus Beat 4 center sink)
    const prevDimRatio = clamp((parseFloat(d.prevFrameDim) || 48) / 100, 0, 0.9);
    const sinkRatio = clamp((parseFloat(d.prevCenterSink) || 65) / 100, 0, 1);

    let img1PushX = 0;
    let img2PushX = 0;
    let img3SinkScale = 1.0;
    let img3ExtraBlur = 0;

    if (d.layoutStyle === 'push') {
      if (t >= tBeat2Start) img1PushX = b2Eased * 100; // pushed right as img2 comes from left
      if (t >= tBeat3Start) img2PushX = -b3Eased * 100; // pushed left as img3 comes from right
    } else if (d.layoutStyle === 'parallax') {
      if (t >= tBeat2Start) img1PushX = b2Eased * 28;
      if (t >= tBeat3Start) img2PushX = -b3Eased * 28;
    }

    if (t >= tBeat4Start) {
      // As Image 4 emerges sluggishly from the center of Image 3, Image 3 sinks inward & defocuses
      img3SinkScale = 1.0 - b4Viscous * (0.14 * sinkRatio);
      img3ExtraBlur = b4Viscous * (12 * sinkRatio);
    }

    const img1FinalBrightness = img1Brightness * (t >= tBeat2Start ? 1 - b2EnterProg * prevDimRatio : 1);
    const img2FinalBrightness = 100 * (t >= tBeat3Start ? 1 - b3EnterProg * prevDimRatio : 1);
    const img3FinalBrightness = 100 * (t >= tBeat4Start ? 1 - b4Viscous * (0.72 * sinkRatio) : 1);

    const motion = d.beatMotion || 'Directional';
    function entrance(progress, x) {
      const amount = (1 - progress) * (d.beatTravel ?? 30);
      if (motion === 'Rise') return [0, amount];
      if (motion === 'Drop') return [0, -amount];
      if (motion === 'Diagonal') return [amount, -amount];
      if (motion === 'Orbit') return [Math.sin(progress * Math.PI * 2) * amount, Math.cos(progress * Math.PI * 2) * amount];
      return [x, 0];
    }
    const [move2X, move2Y] = entrance(b2EnterProg, img2TranslateX);
    const [move3X, move3Y] = entrance(b3EnterProg, img3TranslateX);
    const [move4X, move4Y] = entrance(b4Viscous, 0);
    return {
      t,
      totalCycle,
      activeBeat,
      tBeat1Start,
      tBeat2Start,
      tBeat3Start,
      tBeat4Start,

      // Beat 1
      img1Opacity,
      img1Scale: img1ScaleDyn * (parseFloat(d.img1Scale) || 1.0),
      img1TranslateX: img1PushX + (parseFloat(d.img1OffsetX) || 0),
      img1TranslateY: parseFloat(d.img1OffsetY) || 0,
      img1Brightness: img1FinalBrightness,
      img1Contrast,
      flashOverlayAlpha: flashOverlayAlpha * (d.beatFlashOpacity ?? 1),
      afterimageAlpha,

      // Beat 2 (L -> R)
      img2Visible: t >= tBeat2Start,
      img2Opacity,
      img2Scale: img2ScaleDyn * (parseFloat(d.img2Scale) || 1.0) * (d.layoutStyle === 'stack' ? 0.94 : 1.0),
      img2TranslateX: move2X + img2PushX + (parseFloat(d.img2OffsetX) || 0),
      img2TranslateY: move2Y + (parseFloat(d.img2OffsetY) || 0),
      img2Tilt,
      img2Blur,
      img2Brightness: img2FinalBrightness,

      // Beat 3 (R -> L)
      img3Visible: t >= tBeat3Start,
      img3Opacity,
      img3Scale: img3ScaleDyn * img3SinkScale * (parseFloat(d.img3Scale) || 1.0) * (d.layoutStyle === 'stack' ? 0.95 : 1.0),
      img3TranslateX: move3X + (parseFloat(d.img3OffsetX) || 0),
      img3TranslateY: move3Y + (parseFloat(d.img3OffsetY) || 0),
      img3Tilt,
      img3Blur: img3Blur + img3ExtraBlur,
      img3Brightness: img3FinalBrightness,

      // Beat 4 (Sluggish Center Emergence)
      img4Visible: t >= tBeat4Start,
      b4RawProg,
      b4Viscous,
      img4Opacity,
      img4Scale: img4ScaleDyn * (parseFloat(d.img4Scale) || 1.0),
      img4TranslateX: move4X + (parseFloat(d.img4OffsetX) || 0),
      img4TranslateY: move4Y + (parseFloat(d.img4OffsetY) || 0),
      img4Blur,
      img4GhostAlpha,
      img4GhostScale: img4ScaleDyn * 1.12
    };
  }

  // =========================================================================
  // DOM BUILDER & REACTIVE UPDATER (FOR MODAL CUSTOMIZER & HOVER PREVIEW)
  // =========================================================================
  function buildFlashQuadHtml(tplId, rawData) {
    const d = replaceLegacyPhotos(Object.assign({}, DEFAULT_CONFIG, rawData || {}));
    const st = computeFlashQuadState(d, 0, false);

    const borderPx = Math.max(0, parseFloat(d.photoBorderWidth) || 0);
    const borderClr = d.photoBorderColor || '#f8fafc';
    const borderStyle = borderPx > 0 ? `border: ${borderPx}px solid ${borderClr}; border-radius: 6px;` : '';

    const flashClr = d.flashColor || '#fff5e0';
    const spotX = 50 + (parseFloat(d.flashlightSpotX) || 0);
    const spotY = 50 + (parseFloat(d.flashlightSpotY) || -6);
    const coneRad = clamp(parseFloat(d.flashlightRadius) || 68, 20, 100);
    const falloffAlpha = clamp((parseFloat(d.flashlightFalloff) || 55) / 100, 0, 0.95);

    return `
      <div id="jani-flash-quad-viewport-${tplId}" class="jani-flash-quad-viewport" style="position: absolute; inset: 0; background: #04060b; overflow: hidden; display: flex; align-items: center; justify-content: center; user-select: none; font-family: 'Inter', sans-serif;">
        
        <!-- SHOT 1: Flash Entrance Layer -->
        <div id="jfq-layer-1-${tplId}" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; will-change: transform, filter, opacity;">
          <div id="jfq-card-1-${tplId}" style="position: relative; width: 100%; height: 100%; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.85);">
            <img id="jfq-img-1-${tplId}" src="${d.image1Url}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
            <!-- Directional Flashlight Cone Illumination Overlay on Shot 1 -->
            <div id="jfq-cone-1-${tplId}" style="position: absolute; inset: 0; pointer-events: none; mix-blend-mode: soft-light; opacity: ${d.showFlashlightBeamCone !== false ? '0.85' : '0'}; background: radial-gradient(circle at ${spotX}% ${spotY}%, ${colorToRgba(flashClr, 0.9)} 0%, ${colorToRgba(flashClr, 0.25)} ${coneRad * 0.55}%, rgba(0,0,0,${falloffAlpha}) 100%);"></div>
          </div>
        </div>

        <!-- SHOT 2: Left-to-Right (L -> R) Entrance Layer -->
        <div id="jfq-layer-2-${tplId}" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; opacity: 0; will-change: transform, filter, opacity; z-index: 2;">
          <div id="jfq-card-2-${tplId}" style="position: relative; width: 100%; height: 100%; overflow: hidden; box-shadow: -24px 20px 60px rgba(0,0,0,0.92); ${borderStyle}">
            <img id="jfq-img-2-${tplId}" src="${d.image2Url}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
          </div>
        </div>

        <!-- SHOT 3: Right-to-Left (R -> L) Entrance Layer -->
        <div id="jfq-layer-3-${tplId}" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; opacity: 0; will-change: transform, filter, opacity; z-index: 3;">
          <div id="jfq-card-3-${tplId}" style="position: relative; width: 100%; height: 100%; overflow: hidden; box-shadow: 24px 20px 60px rgba(0,0,0,0.92); ${borderStyle}">
            <img id="jfq-img-3-${tplId}" src="${d.image3Url}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
          </div>
        </div>

        <!-- SHOT 4: Sluggish Center Fade-In Emergence Layer -->
        <div id="jfq-layer-4-${tplId}" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; opacity: 0; will-change: transform, filter, opacity; z-index: 4;">
          <!-- Viscous Ghost Echo Trail -->
          <div id="jfq-ghost-4-${tplId}" style="position: absolute; inset: 0; opacity: 0; filter: blur(18px) brightness(135%); mix-blend-mode: screen; pointer-events: none;">
            <img id="jfq-ghost-img-4-${tplId}" src="${d.image4Url}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
          </div>
          <div id="jfq-card-4-${tplId}" style="position: relative; width: 100%; height: 100%; overflow: hidden; box-shadow: 0 0 90px rgba(0,0,0,0.98); ${borderPx > 0 ? `border: ${Math.max(2, borderPx * 0.6)}px solid ${borderClr};` : ''}">
            <img id="jfq-img-4-${tplId}" src="${d.image4Url}" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
          </div>
        </div>

        <!-- REALISTIC CAMERA FLASHLIGHT & XENON STROBE BURST OVERLAY -->
        <div id="jfq-flash-burst-${tplId}" style="position: absolute; inset: 0; pointer-events: none; z-index: 10; opacity: ${st.flashOverlayAlpha.toFixed(3)}; mix-blend-mode: screen; background: radial-gradient(circle at ${spotX}% ${spotY}%, #ffffff 0%, ${colorToRgba(flashClr, 0.92)} ${coneRad * 0.45}%, ${colorToRgba(flashClr, 0.25)} ${coneRad}%, rgba(0,0,0,0) 100%);"></div>

        <!-- RETINAL AFTERIMAGE HALO -->
        <div id="jfq-afterimage-${tplId}" style="position: absolute; inset: 0; pointer-events: none; z-index: 9; opacity: 0; mix-blend-mode: screen; background: radial-gradient(circle at ${spotX}% ${spotY}%, ${colorToRgba(flashClr, 0.65)} 0%, rgba(56,189,248,0.18) 45%, rgba(0,0,0,0) 75%);"></div>

        <!-- CINEMATIC PERIPHERAL VIGNETTE -->
        <div id="jfq-vignette-${tplId}" style="position: absolute; inset: 0; pointer-events: none; z-index: 8; background: radial-gradient(ellipse at center, rgba(0,0,0,0) ${coneRad * 0.75}%, rgba(0,0,0,${falloffAlpha}) 100%);"></div>

        <!-- OPTIONAL DOCUMENTARY EXHIBIT CAPTION BAR -->
        <div id="jfq-caption-pill-${tplId}" style="position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); z-index: 12; display: ${d.showCaptions ? 'flex' : 'none'}; align-items: center; gap: 8px; padding: 5px 14px; border-radius: 6px; background: rgba(4, 6, 11, 0.85); border: 1px solid rgba(255,255,255,0.16); backdrop-filter: blur(8px); color: #f8fafc; font-family: 'JetBrains Mono', monospace; font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; box-shadow: 0 8px 24px rgba(0,0,0,0.6);">
          <span id="jfq-caption-dot-${tplId}" style="width: 7px; height: 7px; border-radius: 50%; background: #38bdf8; box-shadow: 0 0 8px #38bdf8;"></span>
          <span id="jfq-caption-text-${tplId}">${d.img1Caption || 'EXHIBIT 01'}</span>
        </div>
      </div>
    `;
  }

  function applyFlashQuadStateToDOM(container, tplId, st, rawData) {
    if (!container) return;
    const d = replaceLegacyPhotos(Object.assign({}, DEFAULT_CONFIG, rawData || {}));

    const borderPx = Math.max(0, parseFloat(d.photoBorderWidth) || 0);
    const borderClr = d.photoBorderColor || '#f8fafc';
    const flashClr = d.flashColor || '#fff5e0';
    const spotX = 50 + (parseFloat(d.flashlightSpotX) || 0);
    const spotY = 50 + (parseFloat(d.flashlightSpotY) || -6);
    const coneRad = clamp(parseFloat(d.flashlightRadius) || 68, 20, 100);
    const falloffAlpha = clamp((parseFloat(d.flashlightFalloff) || 55) / 100, 0, 0.95);

    // Sync Image Sources if user uploaded custom photos
    const syncImg = (id, url) => {
      const el = container.querySelector(`#${id}-${tplId}`);
      if (el && url && el.getAttribute('src') !== url) el.src = url;
    };
    syncImg('jfq-img-1', d.image1Url);
    syncImg('jfq-img-2', d.image2Url);
    syncImg('jfq-img-3', d.image3Url);
    syncImg('jfq-img-4', d.image4Url);
    syncImg('jfq-ghost-img-4', d.image4Url);

    // Layer 1 (Flash Reveal)
    const l1 = container.querySelector(`#jfq-layer-1-${tplId}`);
    if (l1) {
      l1.style.display = d.layer1Visible === false ? 'none' : 'flex';
      l1.style.zIndex = String(d.layer1Z ?? 1);
      l1.style.mixBlendMode = d.layer1Blend || 'normal';
      const op1 = clamp((d.layer1Opacity ?? 100) / 100, 0, 1);
      l1.style.opacity = (st.img1Opacity * op1).toFixed(3);
      l1.style.transform = `translate3d(${st.img1TranslateX.toFixed(2)}%, ${st.img1TranslateY.toFixed(2)}%, 0) scale(${st.img1Scale.toFixed(4)})`;
      l1.style.filter = `brightness(${st.img1Brightness.toFixed(0)}%) contrast(${st.img1Contrast.toFixed(0)}%)`;
    }
    const cone1 = container.querySelector(`#jfq-cone-1-${tplId}`);
    if (cone1) {
      cone1.style.opacity = d.showFlashlightBeamCone !== false ? '0.85' : '0';
      cone1.style.background = `radial-gradient(circle at ${spotX}% ${spotY}%, ${colorToRgba(flashClr, 0.9)} 0%, ${colorToRgba(flashClr, 0.25)} ${coneRad * 0.55}%, rgba(0,0,0,${falloffAlpha}) 100%)`;
    }

    // Layer 2 (Left -> Right)
    const l2 = container.querySelector(`#jfq-layer-2-${tplId}`);
    const c2 = container.querySelector(`#jfq-card-2-${tplId}`);
    if (l2) {
      l2.style.display = d.layer2Visible === false ? 'none' : 'flex';
      l2.style.zIndex = String(d.layer2Z ?? 2);
      l2.style.mixBlendMode = d.layer2Blend || 'normal';
      const op2 = clamp((d.layer2Opacity ?? 100) / 100, 0, 1);
      l2.style.opacity = (st.img2Opacity * op2).toFixed(3);
      l2.style.transform = `translate3d(${st.img2TranslateX.toFixed(2)}%, ${st.img2TranslateY.toFixed(2)}%, 0) scale(${st.img2Scale.toFixed(4)}) rotate(${st.img2Tilt.toFixed(2)}deg)`;
      l2.style.filter = `brightness(${st.img2Brightness.toFixed(0)}%)${st.img2Blur > 0.3 ? ` blur(${st.img2Blur.toFixed(1)}px)` : ''}`;
    }
    if (c2) {
      c2.style.border = borderPx > 0 ? `${borderPx}px solid ${borderClr}` : 'none';
      c2.style.borderRadius = borderPx > 0 ? '6px' : '0px';
    }

    // Layer 3 (Right -> Left)
    const l3 = container.querySelector(`#jfq-layer-3-${tplId}`);
    const c3 = container.querySelector(`#jfq-card-3-${tplId}`);
    if (l3) {
      l3.style.display = d.layer3Visible === false ? 'none' : 'flex';
      l3.style.zIndex = String(d.layer3Z ?? 3);
      l3.style.mixBlendMode = d.layer3Blend || 'normal';
      const op3 = clamp((d.layer3Opacity ?? 100) / 100, 0, 1);
      l3.style.opacity = (st.img3Opacity * op3).toFixed(3);
      l3.style.transform = `translate3d(${st.img3TranslateX.toFixed(2)}%, ${st.img3TranslateY.toFixed(2)}%, 0) scale(${st.img3Scale.toFixed(4)}) rotate(${st.img3Tilt.toFixed(2)}deg)`;
      l3.style.filter = `brightness(${st.img3Brightness.toFixed(0)}%)${st.img3Blur > 0.3 ? ` blur(${st.img3Blur.toFixed(1)}px)` : ''}`;
    }
    if (c3) {
      c3.style.border = borderPx > 0 ? `${borderPx}px solid ${borderClr}` : 'none';
      c3.style.borderRadius = borderPx > 0 ? '6px' : '0px';
    }

    // Layer 4 (Sluggish Center Emergence)
    const l4 = container.querySelector(`#jfq-layer-4-${tplId}`);
    const g4 = container.querySelector(`#jfq-ghost-4-${tplId}`);
    const c4 = container.querySelector(`#jfq-card-4-${tplId}`);
    if (l4) {
      l4.style.display = d.layer4Visible === false ? 'none' : 'flex';
      l4.style.zIndex = String(d.layer4Z ?? 4);
      l4.style.mixBlendMode = d.layer4Blend || 'normal';
      const op4 = clamp((d.layer4Opacity ?? 100) / 100, 0, 1);
      l4.style.opacity = (st.img4Opacity * op4).toFixed(3);
      l4.style.transform = `translate3d(${st.img4TranslateX.toFixed(2)}%, ${st.img4TranslateY.toFixed(2)}%, 0) scale(${st.img4Scale.toFixed(4)})`;
      l4.style.filter = st.img4Blur > 0.35 ? `blur(${st.img4Blur.toFixed(1)}px)` : 'none';
    }
    if (g4) {
      g4.style.opacity = st.img4GhostAlpha.toFixed(3);
      g4.style.transform = `scale(${(st.img4GhostScale / Math.max(0.1, st.img4Scale)).toFixed(3)})`;
    }
    if (c4) {
      c4.style.border = borderPx > 0 ? `${Math.max(2, borderPx * 0.6)}px solid ${borderClr}` : 'none';
    }

    // Flash Burst & Afterimage Overlays
    const fb = container.querySelector(`#jfq-flash-burst-${tplId}`);
    if (fb) {
      fb.style.opacity = st.flashOverlayAlpha.toFixed(3);
      fb.style.background = `radial-gradient(circle at ${spotX}% ${spotY}%, #ffffff 0%, ${colorToRgba(flashClr, 0.92)} ${coneRad * 0.45}%, ${colorToRgba(flashClr, 0.25)} ${coneRad}%, rgba(0,0,0,0) 100%)`;
    }
    const ai = container.querySelector(`#jfq-afterimage-${tplId}`);
    if (ai) {
      ai.style.opacity = st.afterimageAlpha.toFixed(3);
      ai.style.background = `radial-gradient(circle at ${spotX}% ${spotY}%, ${colorToRgba(flashClr, 0.65)} 0%, rgba(56,189,248,0.18) 45%, rgba(0,0,0,0) 75%)`;
    }
    const vig = container.querySelector(`#jfq-vignette-${tplId}`);
    if (vig) {
      vig.style.background = `radial-gradient(ellipse at center, rgba(0,0,0,0) ${coneRad * 0.75}%, rgba(0,0,0,${falloffAlpha}) 100%)`;
    }

    // Caption bar
    const capPill = container.querySelector(`#jfq-caption-pill-${tplId}`);
    const capText = container.querySelector(`#jfq-caption-text-${tplId}`);
    if (capPill) {
      capPill.style.display = d.showCaptions ? 'flex' : 'none';
      if (capText && d.showCaptions) {
        const captions = [d.img1Caption, d.img2Caption, d.img3Caption, d.img4Caption];
        capText.textContent = captions[st.activeBeat - 1] || `EXHIBIT 0${st.activeBeat}`;
      }
    }
  }

  // =========================================================================
  // 2D CANVAS RENDERER FOR TIMELINE PLAYBACK & VIDEO EXPORT
  // =========================================================================
  function drawCoverImage(ctx, img, x, y, w, h) {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) * 0.5;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  window.renderJaniFlashQuadCanvas = function (ctx, clip, t, cw, ch, allowAudio = true) {
    if (!ctx) return;
    const data = Object.assign(
      {},
      DEFAULT_CONFIG,
      (clip && clip.fxScene && clip.fxScene.entry && clip.fxScene.entry.contextualData) || {}
    );
    const st = computeFlashQuadState(data, t, allowAudio);

    ctx.save();
    ctx.fillStyle = '#04060b';
    ctx.fillRect(0, 0, cw, ch);

    const borderPx = Math.max(0, parseFloat(data.photoBorderWidth) || 0);
    const borderClr = data.photoBorderColor || '#f8fafc';
    const flashClr = data.flashColor || '#fff5e0';
    const cx = cw * (0.5 + (parseFloat(data.flashlightSpotX) || 0) / 100);
    const cy = ch * (0.5 + (parseFloat(data.flashlightSpotY) || -6) / 100);
    const coneRadPx = Math.max(cw, ch) * (clamp(parseFloat(data.flashlightRadius) || 68, 20, 100) / 100);
    const falloffAlpha = clamp((parseFloat(data.flashlightFalloff) || 55) / 100, 0, 0.95);

    const drawLayer = (imgUrl, opacity, txPct, tyPct, scale, tiltDeg, brightness, contrast, blurPx, withBorder) => {
      if (opacity <= 0.01) return;
      const img = getCachedImage(imgUrl);
      ctx.save();
      ctx.globalAlpha = clamp(opacity, 0, 1);
      ctx.translate(cw / 2 + (txPct / 100) * cw, ch / 2 + (tyPct / 100) * ch);
      if (tiltDeg) ctx.rotate((tiltDeg * Math.PI) / 180);
      ctx.scale(scale, scale);

      let filterStr = `brightness(${brightness.toFixed(0)}%)`;
      if (contrast && contrast !== 100) filterStr += ` contrast(${contrast.toFixed(0)}%)`;
      if (blurPx > 0.35) filterStr += ` blur(${blurPx.toFixed(1)}px)`;
      ctx.filter = filterStr;

      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 32;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
      ctx.shadowColor = 'transparent';

      if (img) {
        drawCoverImage(ctx, img, -cw / 2, -ch / 2, cw, ch);
      }

      if (withBorder && borderPx > 0) {
        ctx.filter = 'none';
        ctx.strokeStyle = borderClr;
        ctx.lineWidth = borderPx * 2;
        ctx.strokeRect(-cw / 2 + borderPx, -ch / 2 + borderPx, cw - borderPx * 2, ch - borderPx * 2);
      }
      ctx.restore();
    };

    // 1. Beat 1 Layer
    drawLayer(data.image1Url, st.img1Opacity, st.img1TranslateX, st.img1TranslateY, st.img1Scale, 0, st.img1Brightness, st.img1Contrast, 0, false);

    // 2. Beat 2 Layer (L -> R)
    if (st.img2Visible) {
      drawLayer(data.image2Url, st.img2Opacity, st.img2TranslateX, st.img2TranslateY, st.img2Scale, st.img2Tilt, st.img2Brightness, 104, st.img2Blur, true);
    }

    // 3. Beat 3 Layer (R -> L)
    if (st.img3Visible) {
      drawLayer(data.image3Url, st.img3Opacity, st.img3TranslateX, st.img3TranslateY, st.img3Scale, st.img3Tilt, st.img3Brightness, 104, st.img3Blur, true);
    }

    // 4. Beat 4 Layer (Sluggish Center Emergence)
    if (st.img4Visible) {
      if (st.img4GhostAlpha > 0.02) {
        drawLayer(data.image4Url, st.img4GhostAlpha, st.img4TranslateX, st.img4TranslateY, st.img4GhostScale, 0, 130, 110, 14, false);
      }
      drawLayer(data.image4Url, st.img4Opacity, st.img4TranslateX, st.img4TranslateY, st.img4Scale, 0, 104, 108, st.img4Blur, borderPx > 0);
    }

    // 5. Camera Flash Strobe Burst + Flashlight Cone
    if (st.flashOverlayAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(st.flashOverlayAlpha, 0, 1);
      const fg = ctx.createRadialGradient(cx, cy, 4, cx, cy, coneRadPx);
      fg.addColorStop(0, '#ffffff');
      fg.addColorStop(0.45, colorToRgba(flashClr, 0.92));
      fg.addColorStop(0.85, colorToRgba(flashClr, 0.25));
      fg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }

    // 6. Retinal Afterimage Halo
    if (st.afterimageAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = clamp(st.afterimageAlpha, 0, 1);
      const ag = ctx.createRadialGradient(cx, cy, 10, cx, cy, coneRadPx * 0.85);
      ag.addColorStop(0, colorToRgba(flashClr, 0.65));
      ag.addColorStop(0.5, 'rgba(56,189,248,0.2)');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }

    // 7. Flashlight Edge Falloff Vignette
    ctx.save();
    const vg = ctx.createRadialGradient(cw / 2, ch / 2, coneRadPx * 0.45, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(0,0,0,${falloffAlpha})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();

    ctx.restore();
  };

  // =========================================================================
  // STAGE MOUNT & STEPPER HOOKS
  // =========================================================================
  window.tplMountJaniFlashQuadStage = function (container, data) {
    if (!container) return;
    const d = replaceLegacyPhotos(Object.assign({}, DEFAULT_CONFIG, data || {}));
    container.innerHTML = buildFlashQuadHtml(TEMPLATE_ID, d);
  };

  window.stepJaniFlashQuadAnimation = function (container, tplId, manualT, data) {
    if (!container) return;
    const d = replaceLegacyPhotos(Object.assign({}, DEFAULT_CONFIG, data || {}));
    if (!container.querySelector(`#jani-flash-quad-viewport-${tplId}`)) {
      container.innerHTML = buildFlashQuadHtml(tplId, d);
    }
    const isModalStage = container.id === 'tpl-modal-preview-stage';
    const st = computeFlashQuadState(d, manualT, isModalStage);
    applyFlashQuadStateToDOM(container, tplId, st, d);
  };

  // =========================================================================
  // GRANULAR CONTEXTUAL INSPECTOR WITH MOOD PSYCHOLOGY DIRECTOR
  // =========================================================================
  window.tplBuildJaniFlashQuadInspector = function (container, data, tplId) {
    if (!container) return;
    const d = replaceLegacyPhotos({...DEFAULT_CONFIG, ...data});
    const shell = container.closest('.rg-inspector-shell');
    const target = key => shell?.querySelector(`.rg-tab-pane[data-pane="${key}"]`) || container;
    container.replaceChildren();
    for (const key of ['motion','look','effects']) {
      const pane = target(key);
      if (pane !== container) pane.querySelector('[data-jfq-inspector]')?.remove();
    }
    d.beatMotion ||= 'Directional';
    d.beatTravel ??= 30;
    d.beatFlashOpacity ??= 1;
    for(let index=0;index<=5;index++){
      d[`layer${index}Opacity`] ??= 100;
      d[`layer${index}Blend`] ??= 'normal';
    }
    const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
      ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
    const range = (key, label, min, max, step = 1, unit = '') => `
      <label class="rm-property"><span>${label}<output>${esc(d[key] ?? min)}${unit}</output></span>
      <input type="range" data-jfq-field="${key}" min="${min}" max="${max}" step="${step}" value="${esc(d[key] ?? min)}" data-unit="${unit}"></label>`;
    const toggle = (key, label) => `<label class="rm-property-toggle">${label}
      <input type="checkbox" data-jfq-field="${key}" ${d[key] !== false ? 'checked' : ''}></label>`;
    const choose = (key, label, items) => `<label class="rm-property"><span>${label}</span>
      <select data-jfq-field="${key}">${items.map(item => {
        const [value, text] = Array.isArray(item) ? item : [item, item];
        return `<option value="${esc(value)}" ${d[key] === value ? 'selected' : ''}>${esc(text)}</option>`;
      }).join('')}</select></label>`;
    const color = (key,label) => window.tplBuildColorSwatchHtml?.(key,label,d[key]) || '';
    const disclosure = (title,body) => `<details class="rm-jfq-disclosure"><summary>${title}</summary><div>${body}</div></details>`;
    const layer = (index, name) => {
      const num = (key, fallback) => d[key] ?? fallback;
      const settings = range(`layer${index}Opacity`, 'Opacity', 0, 100, 1, '%') +
        choose(`layer${index}Blend`, 'Blend mode', [['normal','Normal'],['screen','Screen'],['multiply','Multiply'],['overlay','Overlay'],['lighten','Lighten']]) +
        `<label class="rm-property"><span>Layer order</span><input class="rg-input" type="number" data-jfq-field="layer${index}Z" value="${esc(num(`layer${index}Z`,index))}"></label>`;
      const isBeat = index > 0 && index < 5;
      const visible = toggle(index === 5 ? 'showFlashlightBeamCone' : `layer${index}Visible`, isBeat ? 'Show photo' : `Show ${name.toLowerCase()}`);
      if (!isBeat) return disclosure(name,visible + settings);
      return `<article class="rm-jfq-photo">
        <img src="${esc(d[`image${index}Url`])}" alt="" loading="lazy">
        <div class="rm-jfq-photo-title"><strong>${name}</strong>
        <label class="rm-editor-action rm-action-upload">Replace<input aria-label="Replace photo for ${name}" type="file" accept="image/*" data-jfq-image="${index}"></label></div>
        ${disclosure('Layer settings',visible + settings +
          `<label class="rm-property"><span>Caption</span><input type="text" class="rg-input" data-jfq-field="img${index}Caption" value="${esc(d[`img${index}Caption`])}"></label>` +
          range(`img${index}Scale`, 'Photo scale', .4, 3, .01, '×') +
          range(`img${index}OffsetX`, 'Horizontal position', -100, 100, 1, '%') +
          range(`img${index}OffsetY`, 'Vertical position', -100, 100, 1, '%'))}
      </article>`;
    };
    const panels = {
      content: `<div class="rm-jfq-photos">${[1,2,3,4].map(i=>layer(i,`Beat ${i}`)).join('')}</div>${layer(0,'Background')}`,
      motion: choose('beatMotion','Beat movement',['Directional','Rise','Drop','Diagonal','Orbit']) +
        '<div data-jfq-preview></div>' + range('beatTravel','Movement span',0,75,1,'%') +
        range('speedMultiplier','Playback speed',.35,2.5,.05,'×') +
        [1,2,3,4].map(i=>disclosure(`Beat ${i} timing`,range(`beat${i}Duration`,'Hold duration',.2,8,.05,' s') +
          (i===2?range('ltrSpeed','Entrance duration',.1,2,.02,' s'):i===3?range('rtlSpeed','Entrance duration',.1,2,.02,' s'):i===4?
            range('centerEmergenceDuration','Entrance duration',.4,2.5,.05,' s') + range('sluggishness','Ease',.15,.98,.02) +
            range('centerStartScale','Starting scale',.1,1,.01,'×'):''))).join('') +
        disclosure('Transition details',range('slideOvershoot','Overshoot',0,50,1,'%') + range('slideMotionBlur','Motion blur',0,28,1,' px') +
          range('centerFocusPullBlur','Focus blur',0,40,1,' px') + range('centerGhostTrail','Ghost trail',0,100,1,'%')),
      look: choose('layoutStyle','Photo layout',[['stack','Stack'],['push','Push'],['parallax','Parallax']]) +
        range('photoBorderWidth','Photo border',0,16,1,' px') + color('photoBorderColor','Border color') +
        toggle('showCaptions','Show captions') +
        disclosure('Look presets',choose('moodPreset','Preset',[['genius','Warm editorial'],['expose','Cool strobe'],['burnout','Tungsten'],['forensic','Neutral documentary'],['nostalgic','Warm instant film']].filter(([key])=>Object.hasOwn(MOOD_PRESETS,key))) +
          '<div data-jfq-look-preview></div>'),
      effects: range('beatFlashOpacity','Flash opacity',0,1,.01) + color('flashColor','Flash color') +
        range('flashBrilliance','Flash intensity',0,300,1,'%') + range('flashDecayDuration','Flash decay',.05,1.5,.01,' s') +
        disclosure('Flash overlay',layer(5,'Flash overlay') + range('flashlightRadius','Beam size',20,100,1,'%') +
          range('preFlashDip','Pre-flash dimming',0,100,1,'%') + range('retinalAfterimage','Afterimage',0,100,1,'%')) +
        disclosure('Sound',choose('shutterSoundProfile','Shutter sound',[['slr_35mm','35 mm SLR'],['paparazzi_xenon','Xenon flash'],['polaroid_instant','Instant camera'],['vintage_bulb','Flashbulb'],['mirrorless_silent','Mirrorless']]) +
          '<button type="button" class="rm-editor-action" data-jfq-audition>Audition shutter</button>' +
          range('shutterVolume','Volume',0,150,5,'%') + range('shutterPitch','Pitch',.5,1.5,.01,'×') +
          toggle('enableShutterSFX','Shutter sound') + toggle('enableSlideWhoosh','Slide sound') + toggle('enableSubSwell','Bass swell'))
    };
    const headings = {content:'Scene photos',motion:'Beat timing',look:'Photo appearance',effects:'Flash effects'};
    const roots = Object.entries(panels).map(([key,body])=>{
      const section=document.createElement('section');
      section.className='rg-inspector-section rm-jfq-section';
      section.dataset.jfqInspector=key;
      section.dataset.rmAlwaysOpen='true';
      section.innerHTML=`<div class="rg-section-header"><span class="rg-section-title">${headings[key]}</span></div>
        <div class="rm-jfq-fields">${body}</div>`;
      (key === 'content' ? container : target(key)).append(section);
      return section;
    });
    function refresh(patch) {
      Object.assign(d,patch);
      window.tplSetContextualData?.(tplId,patch);
      const stage=document.getElementById('tpl-modal-preview-stage');
      if (stage) applyFlashQuadStateToDOM(stage,tplId,computeFlashQuadState(d,window.topCustomizerState?.currentTime || 0,false),d);
      syncSamples();
    }
    const syncSamples = () => {
      for (const root of roots) for (const sample of root.querySelectorAll('[data-jfq-preview],[data-jfq-look-preview]')) sample.refreshSample?.();
    };
    for (const root of roots) {
      for (const image of root.querySelectorAll('.rm-jfq-photo img')) image.addEventListener('load',syncSamples);
      for (const field of root.querySelectorAll('[data-jfq-field]')) {
        field.addEventListener(field.tagName==='SELECT'?'change':'input',()=>{
          const key=field.dataset.jfqField;
          const value=field.type==='checkbox'?field.checked:['range','number'].includes(field.type)?field.valueAsNumber:field.value;
          if (typeof value==='number'&&!Number.isFinite(value)) return;
          if (key==='moodPreset'&&MOOD_PRESETS[value]) {
            refresh(MOOD_PRESETS[value].settings);
            window.tplBuildJaniFlashQuadInspector(container,d,tplId);
            const preset=target('look').querySelector('[data-jfq-field="moodPreset"]');
            if(preset){preset.closest('details').open=true;preset.focus();}
            return;
          }
          const output=field.closest('label')?.querySelector('output');
          if(output)output.textContent=value+field.dataset.unit;
          refresh({[key]:value});
        });
      }
      for (const field of root.querySelectorAll('[data-jfq-image]')) {
        field.addEventListener('change',()=>{
          const file=field.files?.[0];
          if (!file) return;
          const reader=new FileReader();
          reader.onload=()=>{
            if(!field.isConnected || typeof reader.result!=='string')return;
            getCachedImage(reader.result);
            field.closest('article').querySelector('img').src=reader.result;
            refresh({[`image${field.dataset.jfqImage}Url`]:reader.result});
          };
          reader.readAsDataURL(file);
        });
      }
      window.tplWireColorPickers?.(root,(key,hex)=>refresh({[key]:hex}));
      root.querySelector('[data-jfq-audition]')?.addEventListener('click',()=>playPhotographSound(d.shutterSoundProfile,d.shutterVolume,d.shutterPitch));
      for(const sample of root.querySelectorAll('[data-jfq-preview],[data-jfq-look-preview]')){
        window.tplMountInspectorSample?.(sample,(ctx,width,height,progress)=>{
          const length=computeFlashQuadState(d,0,false).totalCycle;
          window.renderJaniFlashQuadCanvas(ctx,{fxScene:{entry:{contextualData:d}}},progress*length,width,height,false);
        });
      }
    }
  };

  // Expose configuration & APIs globally
  window.JANI_FLASH_QUAD_CONFIG = DEFAULT_CONFIG;
  window.JANI_FLASH_QUAD_MOODS = MOOD_PRESETS;
  window.computeFlashQuadState = computeFlashQuadState;
  window.buildFlashQuadHtml = buildFlashQuadHtml;

  console.log('[Jani Flash Quad Engine] Initialized 4-Beat Flash, Directional & Sluggish Center Emergence Engine');
})();
