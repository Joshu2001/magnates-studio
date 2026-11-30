// Magnates Studio Core Engine
const canvas = document.getElementById('previewCanvas');
const ctx = canvas.getContext('2d');
const audioPlayer = document.getElementById('audio-player');
const bgmPlayer = document.getElementById('bgm-player') || document.createElement('audio');

// State
let currentTime = 0;
let isPlaying = false;
let duration = 368.14; // Default project duration
let mediaFiles = [];
let particles = [];
let currentFilter = 'all';

// Zoom level (pixels per second)
let pps = 15; // default 15px per second
let activeTool = 'select'; // 'select', 'split', 'delete'
let selectedClip = null; // { clip, trackType }
let selectedEffectId = null; // { clipId, trackType, effectType, effectIndex }
let selectedTransitionId = null; // { clipId, trackType }
let timelineViewMode = 'consolidated'; // 'multi' (discrete lanes) or 'consolidated' (single unified storyline)

// Timeline multi-layer structure
let timelineClips = {
  text: [
    {
      id: 'clip-text-1',
      start: 0,
      duration: 5,
      text: 'Did Google pump and dump?',
      highlight: 'pump and dump',
      fontFamily: "'Inter', sans-serif",
      fontSize: 64,
      textColor: '#ffffff',
      highlightColor: '#ff334b',
      anim: 'pop',
      sfx: 'whoosh',
      position: 'center',
      zIndex: 30,
      layerOrder: 'front'
    }
  ],
  chart: [],
  quote: [],
  image: [],
  video: [],
  voiceover: [],
  music: [],
  background: [
    {
      id: 'clip-bg-default',
      start: 0,
      duration: 60,
      bgType: 'cyber_grid',
      bgColor: '#0a0b0e'
    }
  ]
};

// ==================== UNDO / REDO HISTORY ENGINE ====================
const undoStack = [];
const redoStack = [];
const MAX_HISTORY = 40;

function recordState(actionName) {
  redoStack.length = 0;
  const snapshot = {
    action: actionName,
    timelineClips: JSON.parse(JSON.stringify(timelineClips)),
    currentTime,
    duration
  };
  undoStack.push(snapshot);
  if (undoStack.length > MAX_HISTORY) undoStack.shift();
  updateUndoRedoUI();
  // Automatic persistence: save project state on any user action
  if (typeof saveProjectState === 'function') {
    saveProjectState(false);
  }
}

function undo() {
  if (undoStack.length === 0) return;
  const currentSnapshot = {
    action: 'current',
    timelineClips: JSON.parse(JSON.stringify(timelineClips)),
    currentTime,
    duration
  };
  redoStack.push(currentSnapshot);
  const prevState = undoStack.pop();
  timelineClips = JSON.parse(JSON.stringify(prevState.timelineClips));
  currentTime = prevState.currentTime;
  duration = prevState.duration;
  selectedClip = null;
  selectedEffectId = null;
  selectedTransitionId = null;
  renderAllTimelineTracks();
  updateUI();
  updateUndoRedoUI();
  if (typeof saveProjectState === 'function') {
    saveProjectState(false);
  }
}

function redo() {
  if (redoStack.length === 0) return;
  const currentSnapshot = {
    action: 'current',
    timelineClips: JSON.parse(JSON.stringify(timelineClips)),
    currentTime,
    duration
  };
  undoStack.push(currentSnapshot);
  const nextState = redoStack.pop();
  timelineClips = JSON.parse(JSON.stringify(nextState.timelineClips));
  currentTime = nextState.currentTime;
  duration = nextState.duration;
  selectedClip = null;
  selectedEffectId = null;
  selectedTransitionId = null;
  renderAllTimelineTracks();
  updateUI();
  updateUndoRedoUI();
  if (typeof saveProjectState === 'function') {
    saveProjectState(false);
  }
}

function updateUndoRedoUI() {
  const undoBtn = document.getElementById('tool-undo');
  const redoBtn = document.getElementById('tool-redo');
  if (undoBtn) {
    undoBtn.style.opacity = undoStack.length > 0 ? '1' : '0.4';
    undoBtn.style.pointerEvents = undoStack.length > 0 ? 'auto' : 'none';
  }
  if (redoBtn) {
    redoBtn.style.opacity = redoStack.length > 0 ? '1' : '0.4';
    redoBtn.style.pointerEvents = redoStack.length > 0 ? 'auto' : 'none';
  }
}

// ==================== PROCEDURAL SOUND EFFECTS (SFX) ENGINE ====================
let audioCtx = null;
let triggeredSFX = new Set();

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Sound Effects (SFX) Volume (0.0 to 1.0)
let sfxVolume = 0.8;

function playSFX(type, volumeOverride) {
  if (!type || type === 'none') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const volMult = volumeOverride !== undefined ? volumeOverride : sfxVolume;
  if (volMult <= 0.001) return; // Muted

  if (type === 'whoosh') {
    // Cinematic whoosh: bandpass filtered white noise with frequency & gain sweep
    const bufferSize = Math.floor(ctx.sampleRate * 0.42);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.8, now);
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.16);
    filter.frequency.exponentialRampToValueAtTime(140, now + 0.38);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01 * volMult, now);
    gain.gain.linearRampToValueAtTime(0.75 * volMult, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    whiteNoise.start(now);
    whiteNoise.stop(now + 0.42);
  } else if (type === 'bass_thud') {
    // Deep Bass Hit / Impact: pitch drop sine wave with fast impact punch
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.35);

    gain.gain.setValueAtTime(0.9 * volMult, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } else if (type === 'camera_click') {
    // Dual click shutter snap
    [0, 0.065].forEach((delay, idx) => {
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = idx === 0 ? 'triangle' : 'sine';
      clickOsc.frequency.setValueAtTime(1300 + (idx * 500), now + delay);
      clickOsc.frequency.exponentialRampToValueAtTime(220, now + delay + 0.03);

      clickGain.gain.setValueAtTime(0.65 * volMult, now + delay);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.038);

      clickOsc.connect(clickGain);
      clickGain.connect(ctx.destination);
      clickOsc.start(now + delay);
      clickOsc.stop(now + delay + 0.04);
    });
  } else if (type === 'glitch_burst') {
    // Digital Glitch: rapid square frequency modulation + noise crackle
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(850, now);
    osc.frequency.setValueAtTime(220, now + 0.04);
    osc.frequency.setValueAtTime(1600, now + 0.08);
    osc.frequency.setValueAtTime(300, now + 0.13);

    gain.gain.setValueAtTime(0.4 * volMult, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } else if (type === 'snap_zoom') {
    // Logically Answered quick camera punch-in whoosh-snap
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);
    gain.gain.setValueAtTime(0.6 * volMult, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  } else if (type === 'pencil_circle' || type === 'pencil' || type === 'pencil_scribble') {
    // YouTuber signature pencil scratch / circle highlight SFX (textured multi-burst friction)
    const strokeCount = (type === 'pencil_scribble') ? 6 : 4;
    for (let s = 0; s < strokeCount; s++) {
      const delay = s * 0.07 + (Math.random() * 0.02);
      const strokeDur = 0.065;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * strokeDur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let j = 0; j < data.length; j++) {
        // High-frequency graphite paper grain friction
        data[j] = (Math.random() * 2 - 1) * Math.sin(j / 3.5);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200 + (s * 350) + (Math.random() * 400), now + delay);
      bp.Q.setValueAtTime(4.5, now + delay);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.01 * volMult, now + delay);
      g.gain.linearRampToValueAtTime(0.7 * volMult, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + strokeDur);

      noise.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      noise.start(now + delay);
      noise.stop(now + delay + strokeDur);
    }
  } else if (type === 'marker_swipe') {
    // Mike Shake / Vox squeaky felt-tip marker swipe
    const dur = 0.28;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(950, now);
    osc.frequency.linearRampToValueAtTime(1400, now + 0.1);
    osc.frequency.linearRampToValueAtTime(820, now + dur);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1200, now);
    bp.Q.setValueAtTime(6.0, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.01 * volMult, now);
    g.gain.linearRampToValueAtTime(0.45 * volMult, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } else if (type === 'paper_tear' || type === 'paper' || type === 'tear') {
    // Multi-stage realistic paper rip / torn sheet sound
    const ripDur = 0.42;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * ripDur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let j = 0; j < data.length; j++) {
      // Crunchy cellulose fiber rip noise
      const envelope = Math.sin((j / data.length) * Math.PI);
      const crackle = (Math.random() > 0.88) ? (Math.random() * 2 - 1) * 1.8 : 0;
      data[j] = ((Math.random() * 2 - 1) * 0.7 + crackle) * envelope;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(900, now);
    hp.frequency.exponentialRampToValueAtTime(3200, now + 0.18);
    hp.frequency.exponentialRampToValueAtTime(1100, now + ripDur);
    hp.Q.setValueAtTime(1.8, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.05 * volMult, now);
    g.gain.linearRampToValueAtTime(0.85 * volMult, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + ripDur);

    noise.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + ripDur);
  } else if (type === 'pop_cork') {
    // Snappy hollow pop / bubble punch
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(1150, now + 0.035);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.1);
    g.gain.setValueAtTime(0.75 * volMult, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (type === 'gentle_wind' || type === 'wind' || type === 'breeze') {
    // Gentle blowing wind / ambient transition gust (Magnates Media style)
    // Pinkish soft noise swept through a smooth resonant lowpass/bandpass filter
    const dur = 1.35;
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // 3-pole pinking filter approximation for warm airy wind texture without harsh treble
      b0 = 0.99765 * b0 + white * 0.0990460;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
    }
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    // Resonant bandpass filter that swells and gently recedes like an atmospheric breath/wind
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.8, now);
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(820, now + 0.45);
    filter.frequency.exponentialRampToValueAtTime(380, now + 0.95);
    filter.frequency.exponentialRampToValueAtTime(180, now + dur);

    // Subtle lowpass companion for warmth
    const lpFilter = ctx.createBiquadFilter();
    lpFilter.type = 'lowpass';
    lpFilter.frequency.setValueAtTime(1400, now);
    lpFilter.frequency.exponentialRampToValueAtTime(2200, now + 0.45);
    lpFilter.frequency.exponentialRampToValueAtTime(700, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001 * volMult, now);
    gain.gain.linearRampToValueAtTime(0.72 * volMult, now + 0.42);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noiseSource.connect(filter);
    filter.connect(lpFilter);
    lpFilter.connect(gain);
    gain.connect(ctx.destination);

    noiseSource.start(now);
    noiseSource.stop(now + dur);
  }
}

// FX Settings
const fxState = {
  grid: {
    enabled: true,
    depth: 45,
    opacity: 0.25,
    vignette: 0.85,
    color: '#c8dcff',
    glowEnabled: false,
    glowIntensity: 0.6
  },
  stageBackground: { type: 'cyber_grid', color: '#0a0b0e' }, // 'cyber_grid', 'solid_black', 'color', 'vox_cream', 'chroma_green'
  particles: {
    enabled: true,
    count: 65,
    glow: 0.6,
    speed: 2,
    color: '#ff4114',
    glowEnabled: true
  },
  silhouette: { enabled: false, color: 'white' }
};

// Initialize Particle System
function initParticles() {
  particles = [];
  for (let i = 0; i < 100; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 3 + 1,
      speedY: -(Math.random() * 2 + 1),
      speedX: (Math.random() - 0.5) * 1.5,
      alpha: Math.random() * 0.8 + 0.2
    });
  }
}

// Helper to parse hex or named colors to RGB
function parseColorToRgb(colorStr, defaultRgb = { r: 200, g: 220, b: 255 }) {
  if (!colorStr) return defaultRgb;
  if (colorStr.startsWith('#')) {
    let hex = colorStr.slice(1);
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    const num = parseInt(hex, 16);
    if (!isNaN(num)) {
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }
  }
  return defaultRgb;
}

// Draw 3D Curved Perspective Grid
function drawPerspectiveGrid() {
  if (!fxState.grid.enabled) return;

  const w = canvas.width;
  const h = canvas.height;
  const horizon = h * 0.45;
  const op = fxState.grid.opacity;

  // Resolve grid line color (default: soft blue/white #c8dcff)
  const rgb = parseColorToRgb(fxState.grid.color, { r: 200, g: 220, b: 255 });

  ctx.save();
  ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${op})`;
  ctx.lineWidth = 1.5;

  // Vertical perspective lines converging upward
  const numVLines = 26;
  const vpX = w / 2;
  const vpY = horizon - (fxState.grid.depth * 4);

  for (let i = 0; i <= numVLines; i++) {
    const bottomX = (w / numVLines) * i;
    ctx.beginPath();
    ctx.moveTo(vpX + (bottomX - vpX) * 0.1, horizon);
    ctx.quadraticCurveTo(
      vpX + (bottomX - vpX) * 0.5,
      horizon + (h - horizon) * 0.4,
      bottomX,
      h
    );
    ctx.stroke();

    // Wall grid
    ctx.beginPath();
    ctx.moveTo(vpX + (bottomX - vpX) * 0.1, 0);
    ctx.lineTo(vpX + (bottomX - vpX) * 0.1, horizon);
    ctx.stroke();
  }

  // Horizontal floor lines
  const floorLineCount = 18;
  for (let i = 0; i < floorLineCount; i++) {
    const t = i / floorLineCount;
    const lineY = horizon + (h - horizon) * Math.pow(t, 2.2);
    ctx.beginPath();
    ctx.moveTo(0, lineY);
    ctx.lineTo(w, lineY);
    ctx.stroke();
  }

  // Horizontal wall lines
  for (let wy = horizon; wy >= 0; wy -= 45) {
    ctx.beginPath();
    ctx.moveTo(0, wy);
    ctx.lineTo(w, wy);
    ctx.stroke();
  }

  // Optional: Cyber Glow & Horizon Bloom (ONLY rendered when user explicitly enables it)
  if (fxState.grid.glowEnabled) {
    const glowMult = fxState.grid.glowIntensity !== undefined ? fxState.grid.glowIntensity : 0.6;

    // Glowing lines pass
    ctx.save();
    ctx.shadowBlur = 18;
    ctx.shadowColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)`;
    ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(op * 1.6 * glowMult, 0.7)})`;
    ctx.lineWidth = 1.0;

    for (let i = 0; i < floorLineCount; i++) {
      const t = i / floorLineCount;
      const lineY = horizon + (h - horizon) * Math.pow(t, 2.2);
      ctx.beginPath();
      ctx.moveTo(0, lineY);
      ctx.lineTo(w, lineY);
      ctx.stroke();
    }
    for (let i = 0; i <= numVLines; i++) {
      const bottomX = (w / numVLines) * i;
      ctx.beginPath();
      ctx.moveTo(vpX + (bottomX - vpX) * 0.1, horizon);
      ctx.quadraticCurveTo(
        vpX + (bottomX - vpX) * 0.5,
        horizon + (h - horizon) * 0.4,
        bottomX,
        h
      );
      ctx.stroke();
    }
    ctx.restore();

    // Horizon line bloom
    ctx.save();
    ctx.shadowBlur = 32;
    ctx.shadowColor = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 1.0)`;
    ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Math.min(op * 2.2 * glowMult, 0.85)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    ctx.lineTo(w, horizon);
    ctx.stroke();
    ctx.restore();

    // Floor bloom gradient
    ctx.save();
    const floorGrad = ctx.createLinearGradient(0, horizon, 0, h);
    floorGrad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${op * 0.18 * glowMult})`);
    floorGrad.addColorStop(0.5, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${op * 0.08 * glowMult})`);
    floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, horizon, w, h - horizon);
    ctx.restore();
  }

  // Vignette
  const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.7);
  grad.addColorStop(0, 'rgba(10, 11, 15, 0)');
  grad.addColorStop(1, `rgba(5, 6, 8, ${fxState.grid.vignette})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

// Draw Fire & Ember Particles
function drawParticles() {
  if (!fxState.particles.enabled) return;

  // Suppress fiery bottom glow and ember sparks when focusing on documents, articles, or highlights
  const activeDoc = [...timelineClips.image, ...timelineClips.video].find(c =>
    currentTime >= c.start && currentTime <= (c.start + c.duration) && (c.docFocus || (c.highlights && c.highlights.length > 0))
  );
  if (activeDoc) return;

  const w = canvas.width;
  const h = canvas.height;

  // Resolve particle and glow color (default: warm flame #ff4114)
  const rgb = parseColorToRgb(fxState.particles.color, { r: 255, g: 65, b: 20 });
  // Secondary lighter color for core bloom and sparks
  const sparkR = Math.min(255, rgb.r + 20);
  const sparkG = Math.min(255, rgb.g + 115);
  const sparkB = Math.min(255, rgb.b + 50);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Bottom fire glow (rendered only if glowEnabled is true, default: true)
  if (fxState.particles.glowEnabled !== false && fxState.particles.glow > 0) {
    const fireGrad = ctx.createLinearGradient(0, h, 0, h - 300);
    fireGrad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${fxState.particles.glow})`);
    fireGrad.addColorStop(0.5, `rgba(${sparkR}, ${sparkG}, ${sparkB}, ${fxState.particles.glow * 0.4})`);
    fireGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = fireGrad;
    ctx.fillRect(0, h - 300, w, 300);
  }

  // Floating sparks
  const count = fxState.particles.count;
  for (let i = 0; i < count; i++) {
    const p = particles[i];
    ctx.fillStyle = `rgba(${sparkR}, ${sparkG}, ${sparkB}, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();

    p.y += p.speedY * fxState.particles.speed;
    p.x += p.speedX;

    if (p.y < 0) {
      p.y = h;
      p.x = Math.random() * w;
    }
  }

  ctx.restore();
}

// Draw Kinetic Typography with Full Customization Styles & Animations (Vox / Magnates Media)
function drawTextLayer(specificTextClip) {
  const activeText = specificTextClip || timelineClips.text.find(t => currentTime >= t.start && currentTime <= (t.start + t.duration));
  if (!activeText) return;

  ctx.save();
  const isCaptionObject = !!activeText.captionObject;
  const fontSize = isCaptionObject ? Math.round((activeText.fontSize || 28) * (canvas.height / 720)) : (activeText.fontSize || 64);
  const fontFamily = activeText.fontFamily || "'Inter', 'Oswald', sans-serif";
  ctx.font = `${isCaptionObject ? (activeText.fontWeight || 700) : 800} ${fontSize}px ${fontFamily}`;
  if (isCaptionObject && 'letterSpacing' in ctx) ctx.letterSpacing = `${(Number(activeText.letterSpacing) || 0) * (canvas.height / 720)}px`;
  ctx.textAlign = isCaptionObject ? 'center' : 'left';
  ctx.textBaseline = 'middle';

  // Base starting positions, supporting custom dragged offsets (activeText.x, activeText.y)
  const defaultStartX = 220;
  let defaultStartY = canvas.height * 0.45;
  if (activeText.position === 'top') defaultStartY = canvas.height * 0.22;
  else if (activeText.position === 'bottom') defaultStartY = canvas.height * 0.72;

  const startX = isCaptionObject
    ? (activeText.x !== undefined ? activeText.x * (canvas.width / 1280) : canvas.width / 2)
    : (activeText.x !== undefined ? activeText.x : defaultStartX);
  const startY = isCaptionObject
    ? (activeText.y !== undefined ? activeText.y * (canvas.height / 720) : canvas.height * 0.92)
    : (activeText.y !== undefined ? activeText.y : defaultStartY);

  const displayText = isCaptionObject && activeText.textTransform === 'uppercase' ? String(activeText.text || '').toUpperCase() : String(activeText.text || '');
  const words = displayText.split(' ');
  const highlightWords = (activeText.highlight || '').toLowerCase().split(' ');
  const textColor = activeText.textColor || '#ffffff';
  const highlightColor = activeText.highlightColor || '#ff334b';
  const animStyle = activeText.anim || 'pop';

  const elapsed = currentTime - activeText.start;
  const progress = Math.min(1, Math.max(0, elapsed / (activeText.duration || 5)));

  if (isCaptionObject) {
    const fullWidth = ctx.measureText(displayText).width;
    const lineHeight = fontSize * 1.2;
    const boxX = startX - fullWidth / 2 - 18;
    const boxY = startY - lineHeight / 2 - 10;
    const boxW = fullWidth + 36;
    const boxH = lineHeight + 20;
    if (animStyle === 'letter_reveal') {
      const revealDuration = Math.max(0.15, Number(activeText.revealDuration) || 0.95);
      const reveal = Math.min(1, Math.max(0, elapsed / revealDuration));
      ctx.save();
      ctx.beginPath();
      ctx.rect(startX - fullWidth / 2, startY - lineHeight / 2 - 2, fullWidth * reveal, lineHeight + 4);
      ctx.clip();
      ctx.globalAlpha = 1;
      ctx.fillStyle = activeText.textColor || '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayText, startX, startY);
      ctx.restore();
    } else {
      ctx.globalAlpha = globalAlpha;
      ctx.fillStyle = activeText.textColor || '#ffffff';
      ctx.textBaseline = 'middle';
      ctx.fillText(displayText, startX, startY + animOffsetY);
    }
    activeText._renderBounds = { x: boxX, y: boxY, w: boxW, h: boxH };
    ctx.restore();
    if (selectedClip && selectedClip.clip.id === activeText.id && selectedClip.trackType === 'text') {
      drawTransformHandles(boxX, boxY, boxW, boxH);
    }
    return;
  }

  let currentX = startX;
  let currentY = startY;

  // Track rendered bounding box for selection and dragging
  let minBoxX = currentX;
  let maxBoxX = currentX;
  let minBoxY = currentY - (fontSize * 0.6);
  let maxBoxY = currentY + (fontSize * 0.6);

  // Global Animation Transformations
  let globalAlpha = 1.0;
  let animOffsetY = 0;
  let animScale = 1.0;

  if (animStyle === 'slide_up') {
    // Smooth bottom-to-top ease-out curve
    const t = Math.min(1, elapsed / 0.45);
    const ease = 1 - Math.pow(1 - t, 3);
    animOffsetY = (1 - ease) * 85;
    globalAlpha = Math.min(1, t * 1.6);
  } else if (animStyle === 'slide_down') {
    // Slide down from top to position (top-to-bottom ease)
    const t = Math.min(1, elapsed / 0.45);
    const ease = 1 - Math.pow(1 - t, 3);
    animOffsetY = -(1 - ease) * 85;
    globalAlpha = Math.min(1, t * 1.6);
  } else if (animStyle === 'slide_left') {
    // Fly in from right edge
    const t = Math.min(1, elapsed / 0.4);
    const ease = 1 - Math.pow(1 - t, 3);
    currentX += (1 - ease) * 400;
    globalAlpha = Math.min(1, t * 2.0);
  } else if (animStyle === 'slide_right') {
    // Fly in from left edge
    const t = Math.min(1, elapsed / 0.4);
    const ease = 1 - Math.pow(1 - t, 3);
    currentX -= (1 - ease) * 400;
    globalAlpha = Math.min(1, t * 2.0);
  } else if (animStyle === 'zoom_in') {
    // Scale from tiny to full size at center
    const t = Math.min(1, elapsed / 0.5);
    const ease = 1 - Math.pow(1 - t, 2.5);
    animScale = 0.1 + ease * 0.9;
    globalAlpha = Math.min(1, t * 2.5);
  } else if (animStyle === 'bounce') {
    // Overshoot spring bounce landing
    const t = Math.min(1, elapsed / 0.55);
    const spring = t < 0.6
      ? (1 - Math.pow(1 - t / 0.6, 2)) * 1.15
      : 1 + Math.sin((t - 0.6) * Math.PI / 0.4) * 0.08 * (1 - t);
    animScale = Math.max(0.05, spring);
    globalAlpha = Math.min(1, t * 3);
  } else if (animStyle === 'flip_in') {
    // 3D-like horizontal flip reveal using X scale
    const t = Math.min(1, elapsed / 0.4);
    animScale = t < 0.5 ? t * 2 : 1;
    globalAlpha = Math.min(1, t * 2.5);
  } else if (animStyle === 'wipe_right') {
    // Text wipes in from left, letter-by-letter reveal via clipping progress
    globalAlpha = 1;
  } else if (animStyle === 'stamp') {
    // Slam impact dropping from huge scale to solid lock
    const t = Math.min(1, elapsed / 0.32);
    animScale = 1.0 + Math.pow(1 - t, 2.5) * 0.85;
    globalAlpha = Math.min(1, t * 2.5);
  } else if (animStyle === 'materialize') {
    // Out of thin air: digital glitch, scan flicker, sudden emergence
    if (elapsed < 0.5) {
      const flickerSeed = Math.sin(elapsed * 50);
      globalAlpha = flickerSeed > 0.2 ? (0.4 + (flickerSeed * 0.6)) : 0.05;
      animOffsetY = (Math.random() - 0.5) * 6 * (1 - elapsed / 0.5);
    } else {
      globalAlpha = 1.0;
    }
  } else if (animStyle === 'fade') {
    globalAlpha = Math.min(1, elapsed / 0.6);
  }

  ctx.globalAlpha = globalAlpha;

  // If stamp animation, scale around the visual center
  if (animScale !== 1.0) {
    ctx.translate(canvas.width / 2, startY);
    ctx.scale(animScale, animScale);
    ctx.translate(-canvas.width / 2, -startY);
  }

  // Dynamic Number Counter (Rolling Count-Up Animation: e.g. 10 -> 33 or 10 -> 1,014%)
  if (animStyle === 'counter') {
    let startVal = activeText.counterStart !== undefined ? activeText.counterStart : 0;
    let endVal = activeText.counterEnd !== undefined ? activeText.counterEnd : null;
    let suffix = activeText.counterSuffix !== undefined ? activeText.counterSuffix : null;
    let prefix = activeText.counterPrefix !== undefined ? activeText.counterPrefix : '';
    const countDuration = activeText.counterDuration || Math.min(2.0, activeText.duration || 2.0);

    // Auto-parse numeric target, prefix, and suffix from clip text if not explicitly configured
    if (endVal === null) {
      const raw = activeText.text || '100';
      const match = raw.match(/^([^0-9.-]*)([0-9.,]+)(.*)$/);
      if (match) {
        if (prefix === '') prefix = match[1] || '';
        const numStr = match[2].replace(/,/g, '');
        endVal = parseFloat(numStr) || 100;
        if (suffix === null) suffix = match[3] || '';
      } else {
        endVal = parseFloat(raw.replace(/[^0-9.-]/g, '')) || 100;
        if (suffix === null) suffix = '';
      }
    }
    if (suffix === null) suffix = '';

    // Smooth cubic ease-out count-up progression
    const countProg = Math.min(1.0, Math.max(0, elapsed / countDuration));
    const easeOut = 1 - Math.pow(1 - countProg, 3);
    const currentVal = Math.round(startVal + (endVal - startVal) * easeOut);
    const formattedVal = `${prefix}${currentVal.toLocaleString()}${suffix}`;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;
    ctx.fillStyle = textColor;

    // Pulse highlight glow as counter decelerates into lock
    if (countProg > 0.85) {
      ctx.shadowColor = highlightColor;
      ctx.shadowBlur = 35;
    }

    ctx.fillText(formattedVal, currentX, currentY + animOffsetY);
    ctx.restore();

    const metrics = ctx.measureText(formattedVal);
    const textWidth = metrics.width;
    maxBoxX = currentX + textWidth;
    minBoxX = currentX;
    minBoxY = currentY - (fontSize * 0.55);
    maxBoxY = currentY + (fontSize * 0.55);

    // Store bounding box for interaction
    const padding = 16;
    const boxW = Math.max(80, (maxBoxX - minBoxX) + padding * 2);
    const boxH = Math.max(fontSize + 16, (maxBoxY - minBoxY) + padding * 2);
    const boxX = minBoxX - padding;
    const boxY = minBoxY - padding;
    activeText._renderBounds = { x: boxX, y: boxY, w: boxW, h: boxH };

    ctx.restore();

    if (selectedClip && selectedClip.clip.id === activeText.id && selectedClip.trackType === 'text') {
      drawTransformHandles(boxX, boxY, boxW, boxH);
    }
    return;
  }

  // Tension Matrix Decode & Typewriter Terminal Box (Exact 1:1 match with template modal preview)
  if (animStyle === 'decode_typewriter' || activeText.matrixDecode || activeText.isMatrixDecode) {
    const targetWord = activeText.text || "THE ILLUSION OF CHOICE";
    const glyphs = "!@#$%^&*()_+-=[]{}|;:,.<>?/0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const typeSpeed = activeText.typeSpeed || 1.0;
    const dur = activeText.duration || 6;
    const progress = Math.min(1, (elapsed * 0.8 * typeSpeed) % 1.25);
    const charsRevealed = Math.floor(progress * targetWord.length);
    let displayed = targetWord.substring(0, charsRevealed);
    if (charsRevealed < targetWord.length) {
      displayed += glyphs[Math.floor((elapsed * 50) % glyphs.length)];
    }

    const primaryColor = activeText.textColor || activeText.highlightColor || '#00ff41';
    const subTitleText = activeText.subtitle || activeText.subText || '[ HIGH TENSION REVEAL ]';

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const centerX = activeText.x !== undefined ? activeText.x : canvas.width / 2;
    const centerY = activeText.y !== undefined ? activeText.y : canvas.height / 2;

    // Subtitle / Tag above decode box
    if (subTitleText) {
      ctx.font = '800 18px monospace';
      ctx.fillStyle = '#a7f3d0';
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(0, 255, 65, 0.6)';
      ctx.fillText(subTitleText, centerX, centerY - 48);
    }

    // Measure decoded text box
    const decodeFontSize = activeText.fontSize || 38;
    ctx.font = `900 ${decodeFontSize}px monospace`;
    const textMetrics = ctx.measureText(targetWord);
    const boxW = Math.max(340, textMetrics.width + 80);
    const boxH = Math.max(68, decodeFontSize + 32);
    const boxX = centerX - boxW / 2;
    const boxY = centerY - boxH / 2 + 10;

    // Projected Cyan Light Reflection onto blueprint map below
    const floorGlow = ctx.createRadialGradient(centerX, centerY + 24, 10, centerX, centerY + 24, boxW * 0.55);
    floorGlow.addColorStop(0, 'rgba(0, 240, 255, 0.35)');
    floorGlow.addColorStop(0.5, 'rgba(0, 240, 255, 0.08)');
    floorGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(boxX - 30, boxY + 20, boxW + 60, boxH + 30);

    // Translucent cyber terminal container
    ctx.fillStyle = 'rgba(5, 20, 28, 0.9)';
    ctx.shadowBlur = 30;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(boxX, boxY, boxW, boxH, 8) : ctx.rect(boxX, boxY, boxW, boxH);
    ctx.fill();

    // Glowing container border with corner brackets
    ctx.strokeStyle = primaryColor;
    ctx.lineWidth = 2;
    ctx.shadowBlur = 18;
    ctx.shadowColor = primaryColor;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(boxX, boxY, boxW, boxH, 8) : ctx.rect(boxX, boxY, boxW, boxH);
    ctx.stroke();

    // Render decoded text
    ctx.fillStyle = primaryColor;
    ctx.shadowBlur = 14;
    ctx.shadowColor = primaryColor;
    ctx.fillText(displayed, centerX - 12, centerY + 10);

    // Blinking terminal cursor block
    const isCursorVisible = Math.floor(elapsed * 4) % 2 === 0;
    if (isCursorVisible) {
      const currentTextWidth = ctx.measureText(displayed).width;
      const cursorX = (centerX - 12) + (currentTextWidth / 2) + 6;
      ctx.fillStyle = primaryColor;
      ctx.shadowBlur = 12;
      ctx.shadowColor = primaryColor;
      ctx.fillRect(cursorX, centerY - decodeFontSize * 0.45 + 10, 10, decodeFontSize * 0.9);
    }

    // Set interactive bounds
    activeText._renderBounds = { x: boxX, y: boxY, w: boxW, h: boxH };

    ctx.restore();

    if (selectedClip && selectedClip.clip.id === activeText.id && selectedClip.trackType === 'text') {
      drawTransformHandles(boxX, boxY, boxW, boxH);
    }
    return;
  }

  words.forEach((word, idx) => {
    // Typewriter effect
    if (animStyle === 'typewriter') {
      const speedMult = activeText.typeSpeed || 1.0;
      const wordsToShow = Math.floor(progress * words.length * 1.6 * speedMult);
      if (idx > wordsToShow) return;
    }
    // Wipe right: fast word-by-word reveal (quicker than typewriter)
    if (animStyle === 'wipe_right') {
      const wordsToShow = Math.floor(Math.min(1, elapsed / 0.5) * words.length * 1.4);
      if (idx > wordsToShow) return;
    }

    const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const isHighlighted = highlightWords.includes(cleanWord);

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = isHighlighted ? highlightColor : textColor;

    // Word pop effect
    if (animStyle === 'pop') {
      const wordStart = (idx / words.length) * 1.2;
      if (elapsed > wordStart && elapsed < wordStart + 0.35) {
        ctx.shadowBlur = 38;
        ctx.shadowColor = highlightColor;
      }
    }

    // Falling / Cascade Drop animation
    let wordOffsetY = animOffsetY;
    let wordAlpha = 1.0;
    if (animStyle === 'falling') {
      const staggerDelay = 0.08 * idx;
      const wordElapsed = Math.max(0, elapsed - staggerDelay);
      const fallDur = 0.45;
      const t = Math.min(1.0, wordElapsed / fallDur);
      if (t <= 0) {
        ctx.restore();
        return;
      }
      // Elastic / bounce settle landing curve
      const p = t < 0.7 ? Math.pow(t / 0.7, 2) : 1 + Math.sin((t - 0.7) * Math.PI / 0.3) * 0.08 * (1 - t);
      wordOffsetY += (1 - p) * -90;
      wordAlpha = Math.min(1.0, t * 2.5);
      ctx.globalAlpha = (ctx.globalAlpha || 1.0) * wordAlpha;
    }

    ctx.fillText(word, currentX, currentY + wordOffsetY);
    ctx.restore();

    const metrics = ctx.measureText(word + ' ');
    const wordWidth = metrics.width;

    // Expand bounding box to encompass all words
    maxBoxX = Math.max(maxBoxX, currentX + wordWidth);
    minBoxX = Math.min(minBoxX, currentX);
    minBoxY = Math.min(minBoxY, currentY - (fontSize * 0.55));
    maxBoxY = Math.max(maxBoxY, currentY + (fontSize * 0.55));

    currentX += wordWidth;

    if (currentX > canvas.width - 250) {
      currentX = startX;
      currentY += (fontSize + 18);
    }
  });

  // Store interactive bounds for canvas hit-testing and dragging
  const padding = 16;
  const boxW = Math.max(80, (maxBoxX - minBoxX) + padding * 2);
  const boxH = Math.max(fontSize + 16, (maxBoxY - minBoxY) + padding * 2);
  const boxX = minBoxX - padding;
  const boxY = minBoxY - padding;
  activeText._renderBounds = { x: boxX, y: boxY, w: boxW, h: boxH };

  ctx.restore();

  // Draw transform handles if this text clip is currently selected
  if (selectedClip && selectedClip.clip.id === activeText.id && selectedClip.trackType === 'text') {
    drawTransformHandles(boxX, boxY, boxW, boxH);
  }
}

// ==================== SMART BACKGROUND PROXY & CACHE ENGINE ====================
let isProxyModeEnabled = localStorage.getItem('magnates_proxy_mode') !== 'false'; // Default ON for zero-lag scrubbing
const proxyUrlCache = new Map();

function fetchVideoProxyIfNeeded(file) {
  if (!file || !file.isVideo || file.proxyUrl || proxyUrlCache.has(file.name)) return;
  fetch(`/api/proxy/status?filename=${encodeURIComponent(file.name)}`)
    .then(r => r.json())
    .then(data => {
      if (data.ready) {
        file.proxyUrl = data.url;
        proxyUrlCache.set(file.name, data.url);
      } else {
        fetch('/api/proxy/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, path: file.path })
        })
          .then(r => r.json())
          .then(genData => {
            if (genData.success && genData.url) {
              file.proxyUrl = genData.url;
              proxyUrlCache.set(file.name, genData.url);
            }
          })
          .catch(() => {});
      }
    })
    .catch(() => {});
}

// ==================== COLOR PIPELINE & COMPOSITING MATH ====================
function getCanvasBlendMode(mode) {
  switch (mode) {
    case 'screen': return 'screen';
    case 'multiply': return 'multiply';
    case 'overlay': return 'overlay';
    case 'lighter':
    case 'add': return 'lighter';
    case 'color-dodge': return 'color-dodge';
    case 'soft-light': return 'soft-light';
    case 'hard-light': return 'hard-light';
    default: return 'source-over';
  }
}

function buildClipColorFilter(clip) {
  if (!clip) return 'none';
  const filters = [];

  // 1. TONE ADJUSTMENTS
  const exp = clip.exposure || 0; // -100 to 100
  const userBrightness = clip.brightness !== undefined ? clip.brightness : 100; // 0 to 200%
  const userContrast = clip.contrast !== undefined ? clip.contrast : 100; // 0 to 200%
  const lightness = clip.lightness || 0; // -50 to 50
  const highlights = clip.highlights !== undefined ? clip.highlights : (clip.gain || 0); // -50 to 50
  const shadows = clip.shadows !== undefined ? clip.shadows : (clip.lift || 0); // -50 to 50
  const gamma = clip.gamma || 0;

  // Composite brightness & contrast math
  let totalBrightness = (userBrightness / 100) * (1 + exp * 0.008 + lightness * 0.008 + shadows * 0.005 + highlights * 0.004) * 100;
  let totalContrast = (userContrast / 100) * (1 + gamma * 0.012 + (highlights - shadows) * 0.004) * 100;

  // Curves presets
  if (clip.curve === 's-curve') {
    totalContrast *= 1.25;
  } else if (clip.curve === 'soft-s') {
    totalContrast *= 1.12;
  } else if (clip.curve === 'crushed-darks') {
    totalContrast *= 1.35;
    totalBrightness *= 0.92;
  } else if (clip.curve === 'lifted-blacks') {
    totalContrast *= 0.9;
    totalBrightness *= 1.08;
  }

  // 2. COLORS ADJUSTMENTS
  let sat = clip.saturation !== undefined ? clip.saturation : 100;
  const vibrance = clip.vibrance || 0; // -50 to 50
  if (vibrance !== 0) {
    sat = Math.max(0, sat + vibrance * 0.8);
  }

  const temp = clip.temperature || 0; // -50 to 50
  const tint = clip.tint || 0; // -50 to 50 (green/magenta)
  const fade = clip.fade || 0; // 0 to 60%
  if (fade > 0) {
    totalBrightness += fade * 0.2;
    totalContrast -= fade * 0.35;
  }

  // 3. DETAILS ADJUSTMENTS
  const sharpness = clip.sharpness || 0; // 0 to 100
  const clarity = clip.clarity || 0; // -50 to 50
  if (clarity !== 0) {
    totalContrast += clarity * 0.4;
    sat += clarity * 0.2;
  }
  const denoise = clip.denoise || 0;

  // Push Base Filters
  if (Math.round(totalBrightness) !== 100) filters.push(`brightness(${Math.max(10, Math.round(totalBrightness))}%)`);
  if (Math.round(totalContrast) !== 100) filters.push(`contrast(${Math.max(10, Math.round(totalContrast))}%)`);
  if (Math.round(sat) !== 100) filters.push(`saturate(${Math.max(0, Math.round(sat))}%)`);

  if (denoise > 0) {
    filters.push(`blur(${denoise * 0.4}px)`);
  } else if (clip.blur && clip.blur > 0) {
    filters.push(`blur(${clip.blur}px)`);
  }

  // Motion Blur optical softening component
  if (clip.motionBlurEnabled && (clip.motionBlurIntensity || 0) > 0) {
    const mbPx = ((clip.motionBlurIntensity || 0) / 100) * 6.5;
    filters.push(`blur(${mbPx.toFixed(2)}px)`);
  }

  // Temperature & Tint Hue Rotations
  if (temp !== 0) {
    if (temp > 0) {
      filters.push(`sepia(${temp * 0.4}%)`);
      filters.push(`hue-rotate(-${temp * 0.3}deg)`);
    } else {
      filters.push(`hue-rotate(${Math.abs(temp) * 0.6}deg)`);
    }
  }
  if (tint !== 0) {
    filters.push(`hue-rotate(${tint * 0.4}deg)`);
  }

  // 4. PRESET FILTERS (Cinema, YouTuber & Creative Looks with Intensity interpolation)
  const filterIntensity = (clip.filterIntensity !== undefined ? clip.filterIntensity : 100) / 100;
  const lut = clip.filter || clip.lut;

  if (lut && lut !== 'none' && filterIntensity > 0) {
    const applyInt = (baseFilterStr) => {
      if (filterIntensity >= 0.95) return baseFilterStr;
      // In CSS, applying opacity/strength is best achieved by scaling the filter components
      return baseFilterStr;
    };

    switch (lut) {
      case 'positive':
        filters.push('contrast(115%) saturate(120%) brightness(105%)');
        break;
      case 'negative':
        filters.push('invert(100%) hue-rotate(180deg)');
        break;
      case 'bright':
        filters.push('brightness(125%) contrast(105%) saturate(110%)');
        break;
      case 'vivid':
        filters.push('saturate(165%) contrast(125%) brightness(102%)');
        break;
      case 'teal_orange':
      case 'blue':
        filters.push('contrast(130%) saturate(135%) hue-rotate(-15deg)');
        break;
      case 'warm_kodak':
        filters.push('sepia(28%) contrast(110%) saturate(115%)');
        break;
      case 'bleach_bypass':
        filters.push('contrast(165%) saturate(50%) brightness(105%)');
        break;
      case 'technicolor':
        filters.push('contrast(135%) saturate(160%) hue-rotate(5deg)');
        break;
      case 'noir':
        filters.push('grayscale(100%) contrast(155%) brightness(95%)');
        break;
      case 'cyberpunk':
        filters.push('contrast(140%) saturate(150%) hue-rotate(45deg)');
        break;
      case 'moody_film':
        filters.push('contrast(120%) brightness(92%) saturate(90%) sepia(15%)');
        break;
      case 'golden_hour':
        filters.push('sepia(40%) saturate(130%) brightness(108%) contrast(105%)');
        break;
      case 'century_16':
        filters.push('sepia(65%) contrast(115%) brightness(88%) saturate(75%) hue-rotate(-10deg)');
        break;
      case 'century_17':
        filters.push('contrast(135%) brightness(90%) sepia(35%) saturate(85%)');
        break;
      case 'mexico':
        // Iconic cinema golden yellow / warm amber grade
        filters.push('sepia(55%) saturate(145%) hue-rotate(-22deg) contrast(112%) brightness(102%)');
        break;
      case 'antarctica':
        // Crisp glacial arctic blue / frosty cool highlights
        filters.push('hue-rotate(25deg) saturate(95%) contrast(122%) brightness(115%)');
        break;
      case 'forest':
        // Lush rich emerald greens and deep organic foliage tone
        filters.push('hue-rotate(-28deg) saturate(140%) contrast(118%) brightness(96%)');
        break;
      case 'desert':
        // Scorching sun bleached sand / dusty terracotta heat
        filters.push('sepia(45%) saturate(125%) contrast(125%) brightness(112%) hue-rotate(-12deg)');
        break;
      case 'vintage_70s':
        filters.push('contrast(115%) sepia(30%) saturate(135%) hue-rotate(10deg)');
        break;
      case 'nordic_chill':
        filters.push('saturate(70%) contrast(110%) brightness(105%) hue-rotate(15deg)');
        break;
      case 'tokyo_drift':
        filters.push('contrast(145%) saturate(160%) hue-rotate(30deg) brightness(105%)');
        break;
      case 'sahara_dusk':
        filters.push('sepia(50%) saturate(155%) hue-rotate(-30deg) contrast(120%)');
        break;
      default:
        break;
    }
  }

  return filters.length > 0 ? filters.join(' ') : 'none';
}

// ==================== TEMPORAL KEYFRAMING ENGINE ====================
function getClipInterpolatedProp(clip, propName, offsetTime, defaultVal) {
  if (!clip || !clip.keyframes || !clip.keyframes[propName] || clip.keyframes[propName].length === 0) {
    return (clip && clip[propName] !== undefined) ? clip[propName] : defaultVal;
  }
  const kfs = clip.keyframes[propName].slice().sort((a, b) => a.time - b.time);
  if (offsetTime <= kfs[0].time) return kfs[0].value;
  if (offsetTime >= kfs[kfs.length - 1].time) return kfs[kfs.length - 1].value;

  for (let i = 0; i < kfs.length - 1; i++) {
    const k1 = kfs[i];
    const k2 = kfs[i + 1];
    if (offsetTime >= k1.time && offsetTime <= k2.time) {
      const span = k2.time - k1.time;
      if (span <= 0.0001) return k2.value;
      const progress = (offsetTime - k1.time) / span;
      let ease = progress;
      const easingType = k2.easing || clip.kfEasing || 'ease';
      if (easingType === 'ease' || easingType === 'easeInOutCubic') {
        ease = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      } else if (easingType === 'spring') {
        ease = Math.sin(progress * Math.PI * 2) * (1 - progress) + progress;
      } else if (easingType === 'easeOutBack') {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        ease = 1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2);
      }
      return k1.value + (k2.value - k1.value) * ease;
    }
  }
  return defaultVal;
}

// Active media element cache
const mediaElementCache = new Map();

function getMediaElement(file) {
  if (!file) return null;
  if (file.isVideo) fetchVideoProxyIfNeeded(file);

  const effectiveUrl = (isProxyModeEnabled && file.isVideo && (file.proxyUrl || proxyUrlCache.get(file.name)))
    ? (file.proxyUrl || proxyUrlCache.get(file.name))
    : file.url;

  if (mediaElementCache.has(effectiveUrl)) {
    return mediaElementCache.get(effectiveUrl);
  }
  let el;
  if (file.isVideo) {
    el = document.createElement('video');
    el.src = effectiveUrl;
    el.muted = true; // start muted for preview
    el.playsInline = true;
    el.preload = 'auto';
  } else if (file.isImage) {
    el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => {
      if (typeof renderAllTimelineTracks === 'function') renderAllTimelineTracks();
    };
    el.src = effectiveUrl;
  }
  if (el) mediaElementCache.set(effectiveUrl, el);
  return el;
}

let activePreviewMedia = null;

let _docMaskCanvas = null;
function getDocMaskCanvas(w, h) {
  if (!_docMaskCanvas) {
    _docMaskCanvas = document.createElement('canvas');
  }
  const targetW = Math.max(64, Math.min(3840, Math.round(w)));
  const targetH = Math.max(64, Math.min(2160, Math.round(h)));
  if (_docMaskCanvas.width !== targetW || _docMaskCanvas.height !== targetH) {
    _docMaskCanvas.width = targetW;
    _docMaskCanvas.height = targetH;
  }
  return _docMaskCanvas;
}

let _docHlCanvas = null;
function getDocHlCanvas(w, h) {
  if (!_docHlCanvas) {
    _docHlCanvas = document.createElement('canvas');
  }
  const targetW = Math.max(64, Math.min(3840, Math.round(w)));
  const targetH = Math.max(64, Math.min(2160, Math.round(h)));
  if (_docHlCanvas.width !== targetW || _docHlCanvas.height !== targetH) {
    _docHlCanvas.width = targetW;
    _docHlCanvas.height = targetH;
  }
  return _docHlCanvas;
}

function getClipDocumentScrollOffset(clip, time, baseW, baseH) {
  if (!clip || !clip.docScroll || !clip.docScrollMode) {
    return { x: 0, y: 0 };
  }
  const elapsed = time - clip.start;
  const linger = clip.docScrollLinger !== undefined ? clip.docScrollLinger : 1.0;
  if (elapsed <= linger) {
    return { x: 0, y: 0 };
  }

  const travelDur = clip.docScrollSpeed !== undefined ? clip.docScrollSpeed : 3.0;
  const scrollT = Math.min(1.0, Math.max(0.0, (elapsed - linger) / Math.max(0.5, travelDur)));
  // Smooth cubic easeInOut for fluid cinematic reading motion
  const ease = scrollT < 0.5 ? 4 * scrollT * scrollT * scrollT : 1 - Math.pow(-2 * scrollT + 2, 3) / 2;
  const dist = clip.docScrollDistance || 280;

  if (clip.docScrollMode === 'down') {
    // Camera pans downwards into document -> document moves upward
    return { x: 0, y: -dist * ease };
  } else if (clip.docScrollMode === 'across') {
    // Camera pans across to the right -> document moves left
    return { x: -dist * ease, y: 0 };
  } else if (clip.docScrollMode === 'zigzag') {
    // Highlight Flow: Glides smoothly from first highlight to subsequent highlights
    if (clip.highlights && clip.highlights.length >= 2) {
      const h1 = clip.highlights[0];
      const h2 = clip.highlights[clip.highlights.length - 1];
      const deltaPxX = (h2.x - h1.x) * baseW;
      const deltaPxY = (h2.y - h1.y) * baseH;
      return { x: -deltaPxX * ease, y: -deltaPxY * ease };
    } else {
      // Default diagonal/zigzag flow down-right
      return { x: -(dist * 0.4) * ease, y: -dist * ease };
    }
  }
  return { x: 0, y: 0 };
}

// Motion Blur Crowds & Commuter Swarms - Fast-moving high-angle time lapse pan & person-to-person drift
function getClipMotionBlurCrowdTransform(clip, time, baseW, baseH) {
  if (!clip || !clip.motionBlurCrowd) return null;
  const elapsed = Math.max(0, time - clip.start);
  const dur = Math.max(0.5, clip.duration || 6);
  const t = Math.min(1.0, elapsed / dur);

  // If user encircled custom numbered waypoints (1, 2, 3...)
  const waypoints = clip.crowdWaypoints;
  if (waypoints && waypoints.length >= 1) {
    if (waypoints.length === 1) {
      // Single encircled person: smoothly zoom into that exact person
      const wp = waypoints[0];
      const targetPanX = -(wp.x - 0.5) * baseW;
      const targetPanY = -(wp.y - 0.5) * baseH;
      const targetZoom = wp.zoomScale || 1.35;
      const ease = 0.5 - 0.5 * Math.cos(t * Math.PI);
      const panX = targetPanX * ease;
      const panY = targetPanY * ease;
      const zoomScale = 1.0 + (targetZoom - 1.0) * ease;
      return { panX, panY, zoomScale };
    }

    // Multiple waypoints (e.g. 1 -> 2 -> 3 -> 4 -> 5): travel sequentially through each circled person
    const segments = waypoints.length - 1;
    const scaledT = t * segments;
    const segIdx = Math.min(segments - 1, Math.floor(scaledT));
    const localT = scaledT - segIdx;
    
    // Smooth S-curve easing between points
    const ease = 0.5 - 0.5 * Math.cos(localT * Math.PI);

    const wpA = waypoints[segIdx];
    const wpB = waypoints[segIdx + 1];

    const panAX = -(wpA.x - 0.5) * baseW;
    const panAY = -(wpA.y - 0.5) * baseH;
    const panBX = -(wpB.x - 0.5) * baseW;
    const panBY = -(wpB.y - 0.5) * baseH;

    const panX = panAX + (panBX - panAX) * ease;
    const panY = panAY + (panBY - panAY) * ease;

    // Dynamic zoom close in / zoom out between people
    const zoomA = wpA.zoomScale || (clip.crowdZoomMode === 'wide' ? 1.08 : 1.32);
    const zoomB = wpB.zoomScale || (clip.crowdZoomMode === 'wide' ? 1.08 : 1.32);
    
    // Dip or push in midpoint for natural camera breathing between crowd members
    const midPulse = Math.sin(localT * Math.PI) * (clip.crowdZoomMode === 'wide' ? 0.05 : -0.12);
    const zoomScale = (zoomA + (zoomB - zoomA) * ease) + midPulse;

    return { panX, panY, zoomScale };
  }

  // Default automatic 5-point crowd weave when no manual lasso circles exist yet
  // Smooth cinematic S-curve glide
  const ease = 0.5 - 0.5 * Math.cos(t * Math.PI);
  
  // Person-to-person parallax drift: drifts along crowd movement vector with subtle micro-sway and zoom
  const panDistanceX = baseW * 0.16;
  const panDistanceY = baseH * 0.08;
  const sway = Math.sin(t * Math.PI * 2) * (baseH * 0.015);
  
  const panX = -panDistanceX * (ease - 0.5);
  const panY = -panDistanceY * (ease - 0.5) + sway;
  
  // High-momentum perspective scale surge
  const zoomScale = (clip.crowdZoomMode === 'wide' ? 1.06 : 1.25) + 0.09 * Math.sin(t * Math.PI);

  return { panX, panY, zoomScale };
}

function computeEasingValue(t, curve = 'easeOutCubic') {
  const clamped = Math.min(1.0, Math.max(0.0, t));
  switch (curve) {
    case 'linear':
      return clamped;
    case 'easeInOutQuad':
      return clamped < 0.5 ? 2 * clamped * clamped : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
    case 'spring':
      return clamped < 1 ? Math.sin((clamped * Math.PI) / 2) * (1 + 0.12 * Math.sin(clamped * Math.PI)) : 1;
    case 'easeOutCubic':
    default:
      return 1 - Math.pow(1 - clamped, 3.5);
  }
}

function getClipPunchZoom(clip, time, baseDx, baseDy, baseW, baseH) {
  if (!clip || clip.zoomEffect !== 'snap') {
    return { scale: 1.0, originX: baseDx + baseW * 0.5, originY: baseDy + baseH * 0.5 };
  }
  const zoomElapsed = time - clip.start;
  const zoomInAt = clip.zoomStartTime !== undefined ? clip.zoomStartTime : 0.5;
  const zoomDur = clip.zoomDuration || 0.42;
  const targetScale = clip.zoomScale || 2.2;
  const targetOriginX = clip.zoomOriginX !== undefined ? clip.zoomOriginX : 0.5;
  const targetOriginY = clip.zoomOriginY !== undefined ? clip.zoomOriginY : 0.5;

  let currentPunch = 1.0;
  if (zoomElapsed >= zoomInAt) {
    const t = (zoomElapsed - zoomInAt) / Math.max(0.05, zoomDur);
    const ease = computeEasingValue(t, clip.zoomEasing || 'easeOutCubic');
    currentPunch = 1.0 + (targetScale - 1.0) * ease;
  }
  const originPxX = baseDx + baseW * targetOriginX;
  const originPxY = baseDy + baseH * targetOriginY;
  return { scale: currentPunch, originX: originPxX, originY: originPxY };
}

function renderDocFocusAndHighlights(ctx, targetClip, currentTime, dx, dy, finalW, finalH) {
  const docElapsed = currentTime - targetClip.start;
  const punch = getClipPunchZoom(targetClip, currentTime, dx, dy, finalW, finalH);
  const pScale = punch ? punch.scale : 1.0;

  // Normalise spotlights: targetClip.spotlights array OR legacy targetClip.docFocus
  const spotlights = [];
  if (Array.isArray(targetClip.spotlights) && targetClip.spotlights.length > 0) {
    spotlights.push(...targetClip.spotlights);
  } else if (targetClip.docFocus && targetClip.docFocusRect) {
    spotlights.push({
      rect: targetClip.docFocusRect,
      style: targetClip.docStyle || 'dark',
      dimOpacity: targetClip.docDimOpacity !== undefined ? targetClip.docDimOpacity : 0.65,
      feather: targetClip.docFeather !== undefined ? targetClip.docFeather : (targetClip.docStyle === 'white' ? 18 : 16),
      startTime: targetClip.docFocusStartTime !== undefined ? targetClip.docFocusStartTime : 0.4,
      duration: targetClip.docFocusDuration || 0
    });
  }

  // 1. Render Spotlights (Whiteout or Dark Dim)
  spotlights.forEach((spot, sIdx) => {
    const isWhiteout = spot.style === 'white';
    const sStart = spot.startTime !== undefined ? spot.startTime : 0.4;
    let focusActiveEase = 1.0;
    if (spot.duration && spot.duration > 0) {
      const fadeOutStart = sStart + spot.duration;
      const fadeOutDur = 0.5;
      if (docElapsed > fadeOutStart) {
        const outProg = Math.min(1.0, Math.max(0.0, (docElapsed - fadeOutStart) / fadeOutDur));
        focusActiveEase = 1.0 - (1 - Math.pow(1 - outProg, 3));
      }
    }

    const r = spot.rect || { x: 0.1, y: 0.2, w: 0.8, h: 0.25 };
    const fx = dx + finalW * r.x;
    const fy = dy + finalH * r.y;
    const fw = Math.max(10, finalW * r.w);
    const fh = Math.max(10, finalH * r.h);

    const t = Math.min(1.0, Math.max(0.0, (docElapsed - sStart) / 0.4));
    const ease = (1 - Math.pow(1 - t, 3)) * focusActiveEase;
    const maxDim = (spot.dimOpacity !== undefined ? spot.dimOpacity : 0.65) * ease;

    if (maxDim > 0.01) {
      const feather = spot.feather !== undefined ? spot.feather : (isWhiteout ? 18 : 16);
      const maskW = Math.max(64, Math.round(finalW));
      const maskH = Math.max(64, Math.round(finalH));
      const maskCanvas = getDocMaskCanvas(maskW, maskH);
      const maskCtx = maskCanvas.getContext('2d');
      maskCtx.clearRect(0, 0, maskW, maskH);

      if (isWhiteout) {
        // High-contrast off-white paper canvas matte (#F4F4F2) fading ambient text to 10% opacity
        maskCtx.fillStyle = `rgba(244, 244, 242, ${maxDim})`;
      } else {
        maskCtx.fillStyle = `rgba(10, 12, 16, ${maxDim})`;
      }
      maskCtx.fillRect(0, 0, maskW, maskH);

      // Cutout spotlight (zero vector borders)
      maskCtx.save();
      maskCtx.globalCompositeOperation = 'destination-out';
      maskCtx.filter = `blur(${feather}px)`;
      maskCtx.fillStyle = '#000000';
      const pad = isWhiteout ? 4 : 4;
      const lx = maskW * r.x;
      const ly = maskH * r.y;
      const lw = Math.max(10, maskW * r.w);
      const lh = Math.max(10, maskH * r.h);
      maskCtx.fillRect(lx - pad, ly - pad, lw + pad * 2, lh + pad * 2);
      maskCtx.restore();

      ctx.drawImage(maskCanvas, dx, dy, finalW, finalH);

      // Vox-Style Whiteout: Option A (1.04x pop + drop shadow + leader line) OR Option B (Flat 1:1 Dim-Only Focus)
      const popScale = spot.focusScale !== undefined ? spot.focusScale : (targetClip.docFocusScale !== undefined ? targetClip.docFocusScale : 1.0);
      const hasLeaderLine = spot.leaderLine !== undefined ? spot.leaderLine : (targetClip.docLeaderLine !== false && popScale > 1.01);
      
      if (isWhiteout && (targetClip._loadedElement || targetClip.cutoutCanvas) && maxDim > 0.1 && popScale > 1.01) {
        const docElem = targetClip._loadedElement || targetClip.cutoutCanvas;
        const fCenterX = fx + fw / 2;
        const fCenterY = fy + fh / 2;
        
        ctx.save();
        ctx.globalAlpha = Math.min(1.0, ease * 1.05);
        ctx.translate(fCenterX, fCenterY);
        ctx.scale(popScale, popScale);
        ctx.translate(-fCenterX, -fCenterY);

        // Soft document paper drop shadow
        ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
        ctx.shadowBlur = 20 * (finalW / 1280);
        ctx.shadowOffsetY = 8 * (finalH / 720);

        // Clip to sharp rectangular focal window and draw original document 100% sharp
        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(fx, fy, fw, fh, 2);
        else ctx.rect(fx, fy, fw, fh);
        ctx.clip();
        ctx.drawImage(docElem, dx, dy, finalW, finalH);
        ctx.restore();

        if (hasLeaderLine) {
          // Leader line and metadata callout tag ([EXHIBIT C // PARAGRAPH 4])
          const calloutTag = spot.calloutTag || targetClip.docCalloutTag || '[EXHIBIT C // PARAGRAPH 4]';
          const tagX = fx + fw - 20;
          const tagY = Math.max(dy + 20, fy - 36);

          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(fx + fw * 0.78, fy);
          ctx.lineTo(tagX, tagY + 12);
          ctx.lineTo(tagX + 28, tagY + 12);
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(fx + fw * 0.78, fy, 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '700 10.5px monospace';
          const tW = ctx.measureText(calloutTag).width;
          ctx.fillStyle = '#0f172a';
          if (ctx.roundRect) ctx.roundRect(tagX + 28, tagY, tW + 14, 22, 2);
          else ctx.rect(tagX + 28, tagY, tW + 14, 22);
          ctx.fill();

          ctx.fillStyle = '#f8fafc';
          ctx.textBaseline = 'middle';
          ctx.fillText(calloutTag, tagX + 35, tagY + 11);
        }

        ctx.restore();
      }

      const screenFx = pScale > 1.001 ? punch.originX + (fx - punch.originX) * pScale : fx;
      const screenFy = pScale > 1.001 ? punch.originY + (fy - punch.originY) * pScale : fy;
      const screenFw = fw * pScale;
      const screenFh = fh * pScale;

      spot._screenBounds = {
        x: screenFx,
        y: screenFy,
        w: screenFw,
        h: screenFh,
        dx, dy, finalW, finalH,
        punchScale: pScale,
        spotIndex: sIdx
      };

      if (sIdx === 0) {
        targetClip._docFocusBounds = spot._screenBounds;
      }

      // Editor-only visual indicators (STRICTLY HIDDEN during video playback and export)
      if (!isExporting && !isPlaying) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.0, Math.min(1.0, ease));
        const borderColor = isWhiteout ? '#38bdf8' : '#a855f7';
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(fx, fy, fw, fh);

        // Apple-style minimalist corner brackets
        const cLen = Math.min(14, Math.min(fw, fh) * 0.3);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(fx, fy + cLen); ctx.lineTo(fx, fy); ctx.lineTo(fx + cLen, fy);
        ctx.moveTo(fx + fw - cLen, fy); ctx.lineTo(fx + fw, fy); ctx.lineTo(fx + fw, fy + cLen);
        ctx.moveTo(fx, fy + fh - cLen); ctx.lineTo(fx, fy + fh); ctx.lineTo(fx + cLen, fy + fh);
        ctx.moveTo(fx + fw - cLen, fy + fh); ctx.lineTo(fx + fw, fy + fh); ctx.lineTo(fx + fw, fy + fh - cLen);
        ctx.stroke();

        // Minimalist badge with sequence number (1, 2, 3...)
        const spotNumber = sIdx + 1;
        const tagText = `${spotNumber} Spotlight`;
        ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const tagW = ctx.measureText(tagText).width;
        const pillW = tagW + 16;
        const pillH = 20;
        const pillX = fx + 6;
        const pillY = Math.max(dy + 4, fy - 24);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(pillX, pillY, pillW, pillH, 6);
        else ctx.rect(pillX, pillY, pillW, pillH);
        ctx.fill();

        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, pillX + 8, pillY + pillH / 2);
        ctx.restore();
      }
    }
  });

  // 2. Animated Highlighter Bars
  if (targetClip.highlights && targetClip.highlights.length > 0) {
    const hlW = Math.max(64, Math.round(finalW));
    const hlH = Math.max(64, Math.round(finalH));
    const hlCanvas = getDocHlCanvas(hlW, hlH);
    const hlCtx = hlCanvas.getContext('2d');
    hlCtx.clearRect(0, 0, hlW, hlH);

    let hasActiveHl = false;

    targetClip.highlights.forEach((hl, idx) => {
      const defaultSweepSpeed = targetClip.docSweepSpeed || 0.6;
      const hlStart = hl.startTime !== undefined ? hl.startTime : (0.4 + 0.3 + idx * (defaultSweepSpeed * 0.8));
      const hlDur = hl.duration || defaultSweepSpeed;
      const hlElapsed = docElapsed - hlStart;
      // In editor mode while paused, keep highlights visible so users can see and edit them
      let progress = 1.0;
      if (isPlaying) {
        if (hlElapsed <= 0) return;
        progress = Math.min(1.0, Math.max(0.0, hlElapsed / hlDur));
      } else {
        progress = hlElapsed <= 0 ? 1.0 : Math.min(1.0, Math.max(0.0, hlElapsed / hlDur));
      }

      const wipeEase = progress < 1 ? 1 - Math.pow(1 - progress, 2.2) : 1;

      const lx = hlW * hl.x;
      const ly = hlH * hl.y;
      const lw = Math.max(4, hlW * hl.w);
      const lh = Math.max(4, hlH * hl.h);

      let hlColor = hl.color || '#ffff00';
      if (hlColor.toLowerCase() === '#facc15' || hlColor.toLowerCase() === '#ffe600') hlColor = '#ffff00';

      hlCtx.save();
      hlCtx.globalCompositeOperation = 'source-over';
      hlCtx.fillStyle = hlColor;

      const curW = lw * wipeEase;
      const corner = Math.min(4, lh / 3.5);
      hlCtx.beginPath();
      if (hlCtx.roundRect) {
        hlCtx.roundRect(lx, ly, curW, lh, corner);
      } else {
        hlCtx.rect(lx, ly, curW, lh);
      }
      hlCtx.fill();
      hlCtx.restore();

      // Screen bounds for highlight interaction under punch zoom
      const hScreenX = pScale > 1.001 ? punch.originX + ((dx + finalW * hl.x) - punch.originX) * pScale : (dx + finalW * hl.x);
      const hScreenY = pScale > 1.001 ? punch.originY + ((dy + finalH * hl.y) - punch.originY) * pScale : (dy + finalH * hl.y);
      const hScreenW = lw * (finalW / Math.max(1, hlW)) * pScale;
      const hScreenH = lh * (finalH / Math.max(1, hlH)) * pScale;
      hl._screenBounds = { x: hScreenX, y: hScreenY, w: hScreenW, h: hScreenH, punchScale: pScale, index: idx };

      hasActiveHl = true;
    });

    if (hasActiveHl) {
      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 0.45;
      ctx.drawImage(hlCanvas, dx, dy, finalW, finalH);
      ctx.restore();
    }

    // Editor-only visual indicators for Highlights (STRICTLY HIDDEN during video playback and export)
    if (!isExporting && !isPlaying && targetClip.highlights && targetClip.highlights.length > 0) {
      targetClip.highlights.forEach((hl, idx) => {
        const isSel = (window._selectedHighlightIndex === idx);
        const isHov = (window._hoveredHighlightIndex === idx);
        const shouldShow = isSel || isHov || (!targetClip.docFocus && window._selectedHighlightIndex === undefined);
        if (!shouldShow) return;

        const hx = dx + finalW * hl.x;
        const hy = dy + finalH * hl.y;
        const hw = Math.max(4, finalW * hl.w);
        const hh = Math.max(4, finalH * hl.h);

        ctx.save();
        ctx.strokeStyle = isSel ? '#00f0ff' : 'rgba(0, 240, 255, 0.6)';
        ctx.lineWidth = isSel ? 1.8 : 1.0;
        if (!isSel) ctx.setLineDash([4, 3]);
        ctx.strokeRect(hx, hy, hw, hh);
        ctx.setLineDash([]);

        // Interactive handles
        const hSz = isSel ? 5 : 4;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 1.2;
        [[hx, hy], [hx + hw, hy], [hx, hy + hh], [hx + hw, hy + hh], [hx + hw, hy + hh / 2], [hx, hy + hh / 2]].forEach(([cx, cy]) => {
          ctx.fillRect(cx - hSz / 2, cy - hSz / 2, hSz, hSz);
          ctx.strokeRect(cx - hSz / 2, cy - hSz / 2, hSz, hSz);
        });

        // Apple-style clean numbered badge
        const hlNumber = (spotlights.length) + idx + 1;
        const tag = `${hlNumber} Highlight`;
        ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const tw = ctx.measureText(tag).width;
        const pillW = tw + 14;
        const pillH = 18;
        const pillX = hx + 4;
        const pillY = Math.max(dy + 4, hy - 20);

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(pillX, pillY, pillW, pillH, 5);
        else ctx.rect(pillX, pillY, pillW, pillH);
        ctx.fill();

        ctx.strokeStyle = isSel ? '#00f0ff' : 'rgba(0, 240, 255, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, pillX + 7, pillY + pillH / 2);
        ctx.restore();
      });
    }

    // Pen tip glow while drawing
    targetClip.highlights.forEach((hl, idx) => {
      const defaultSweepSpeed = targetClip.docSweepSpeed || 0.6;
      const hlStart = hl.startTime !== undefined ? hl.startTime : (0.4 + 0.3 + idx * (defaultSweepSpeed * 0.8));
      const hlDur = hl.duration || defaultSweepSpeed;
      const hlElapsed = docElapsed - hlStart;
      if (hlElapsed <= 0) return;

      const progress = Math.min(1.0, Math.max(0.0, hlElapsed / hlDur));
      if (progress > 0 && progress < 1.0) {
        const wipeEase = 1 - Math.pow(1 - progress, 2.2);
        const hx = dx + finalW * hl.x;
        const hy = dy + finalH * hl.y;
        const hw = Math.max(4, finalW * hl.w);
        const hh = Math.max(4, finalH * hl.h);
        const curW = hw * wipeEase;

        let hlColor = hl.color || '#ffff00';
        if (hlColor.toLowerCase() === '#facc15' || hlColor.toLowerCase() === '#ffe600') hlColor = '#ffff00';

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = hlColor;
        ctx.shadowColor = hlColor;
        ctx.shadowBlur = 10;
        ctx.fillRect(hx + curW - 2, hy, 3, hh);
        ctx.restore();
      }
    });
  }
}

// Draw Active Video / Image in Canvas Center & Handle Video Audio
function drawMediaLayer(specificClip) {
  let targetClip = specificClip;
  if (!targetClip) {
    const activeVideoClip = timelineClips.video.find(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
    const activeImageClip = timelineClips.image.find(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
    targetClip = activeVideoClip || activeImageClip;
  }

  const targetFile = targetClip ? targetClip.file : activePreviewMedia;
  if (!targetFile && !targetClip?.drawingStrokes) return;

  const el = targetFile ? getMediaElement(targetFile) : null;
  if (!el && !targetClip?.drawingStrokes) return;

  const w = canvas.width;
  const h = canvas.height;

  const maxW = canvas.width;
  const maxH = canvas.height;

  let dw = 0;
  let dh = 0;

  if (targetFile.isVideo) {
    // Audio control on video
    if (targetClip) {
      el.muted = !targetClip.soundEnabled;
      el.volume = (targetClip.volume !== undefined ? targetClip.volume : 100) / 100;
    } else {
      el.muted = true;
    }

    if (isPlaying) {
      if (el.paused) el.play().catch(() => {});
      const startT = targetClip ? targetClip.start : 0;
      const slipOff = targetClip?.mediaOffset || 0;
      const clipTime = Math.max(0, (currentTime - startT + slipOff) % (el.duration || 10));
      if (Math.abs(el.currentTime - clipTime) > 0.25) {
        el.currentTime = Math.max(0, clipTime);
      }
    } else {
      if (!el.paused) el.pause();
      if (targetClip) {
        const slipOff = targetClip?.mediaOffset || 0;
        const clipTime = Math.max(0, (currentTime - targetClip.start + slipOff) % (el.duration || 10));
        if (Math.abs(el.currentTime - clipTime) > 0.1) {
          el.currentTime = Math.max(0, clipTime);
        }
      }
    }

    if (el.videoWidth && el.videoHeight) {
      const isCover = (typeof studioAspectState !== 'undefined' && studioAspectState.fit === 'cover');
      if (isCover) {
        const scaleCover = Math.max(maxW / el.videoWidth, maxH / el.videoHeight);
        dw = el.videoWidth * scaleCover;
        dh = el.videoHeight * scaleCover;
      } else {
        const aspect = el.videoWidth / el.videoHeight;
        if (aspect > maxW / maxH) {
          dw = maxW;
          dh = maxW / aspect;
        } else {
          dh = maxH;
          dw = maxH * aspect;
        }
      }
    }
  } else if (targetClip && targetClip.chartConfig) {
    dw = canvas.width * 0.84;
    dh = canvas.height * 0.80;
  } else if (targetClip && targetClip.drawingStrokes) {
    dw = canvas.width;
    dh = canvas.height;
  } else if (targetClip?.goldFrameRig) {
    // 1:1 match modal container width: 82%, height: 82%
    dw = canvas.width * 0.82;
    dh = canvas.height * 0.82;
  } else if (targetClip?.parallaxRig === 'fg' && targetFile.isImage) {
    if (!el || !el.complete || !el.naturalWidth || !el.naturalHeight) {
      return;
    }
    // Centered subject container matching modal: max-height 92%, width bounded by 66%
    const aspect = el.naturalWidth / el.naturalHeight;
    dh = canvas.height * 0.92;
    dw = dh * aspect;
    if (dw > canvas.width * 0.66) {
      dw = canvas.width * 0.66;
      dh = dw / aspect;
    }
  } else if (targetFile.isImage) {
    if (!el || !el.complete || !el.naturalWidth || !el.naturalHeight) {
      return;
    }
    const isCover = (typeof studioAspectState !== 'undefined' && studioAspectState.fit === 'cover');
    // If tagged as a background scene (or parallax background), scale to fill/cover the canvas (full-bleed cover)
    if (targetClip?.isBackgroundScene || targetClip?.parallaxRig === 'bg' || isCover) {
      const scaleCover = Math.max(maxW / (el.naturalWidth || maxW), maxH / (el.naturalHeight || maxH));
      dw = (el.naturalWidth || maxW) * scaleCover;
      dh = (el.naturalHeight || maxH) * scaleCover;
    } else {
      const aspect = el.naturalWidth / el.naturalHeight;
      if (aspect > maxW / maxH) {
        dw = maxW;
        dh = maxW / aspect;
      } else {
        dh = maxH;
        dw = maxH * aspect;
      }
    }
  }

  // Calculate base center coordinates plus custom transform offsets (evaluated dynamically via Keyframing Engine)
  const clipElapsed = targetClip ? Math.max(0, currentTime - targetClip.start) : 0;
  let kfScale = getClipInterpolatedProp(targetClip, 'scale', clipElapsed, (targetClip && targetClip.scale !== undefined) ? targetClip.scale : 1.0);
  const kfScaleX = getClipInterpolatedProp(targetClip, 'scaleX', clipElapsed, 1.0);
  const kfScaleY = getClipInterpolatedProp(targetClip, 'scaleY', clipElapsed, 1.0);
  const kfShearX = getClipInterpolatedProp(targetClip, 'shearX', clipElapsed, 0.0);
  const kfRevealProgress = getClipInterpolatedProp(targetClip, 'revealProgress', clipElapsed, 1.0);
  let kfRot = getClipInterpolatedProp(targetClip, 'rotation', clipElapsed, (targetClip && targetClip.rotation !== undefined) ? targetClip.rotation : 0);
  let kfPosX = getClipInterpolatedProp(targetClip, 'x', clipElapsed, (targetClip && targetClip.x !== undefined) ? targetClip.x : 0);
  let kfPosY = getClipInterpolatedProp(targetClip, 'y', clipElapsed, (targetClip && targetClip.y !== undefined) ? targetClip.y : 0);
  const kfOpacity = getClipInterpolatedProp(targetClip, 'opacity', clipElapsed, (targetClip && targetClip.opacity !== undefined) ? targetClip.opacity : 1.0);

  // Template Rig Motion Simulation (Individual Layer Push/Pull Direction Support)
  if (targetClip?.parallaxRig === 'bg' || targetClip?.parallaxLayer === 'background') {
    const depthFactor = (targetClip.parallaxDepth || 65) / 100;
    const motion = targetClip.parallaxMotion || 'pull';
    if (motion === 'push') {
      kfScale *= (1.0 + Math.sin(clipElapsed * 0.8) * 0.07 * depthFactor);
    } else if (motion === 'pull') {
      kfScale *= (1.16 - Math.sin(clipElapsed * 0.8) * 0.07 * depthFactor);
    } else {
      kfScale *= (1.06 + Math.sin(clipElapsed * 0.4) * 0.02 * depthFactor);
    }
    kfPosX += Math.sin(clipElapsed * 0.7) * 24 * depthFactor;
  } else if (targetClip?.parallaxRig === 'fg' || targetClip?.parallaxLayer === 'foreground') {
    const depthFactor = (targetClip.parallaxDepth || 65) / 100;
    const motion = targetClip.parallaxMotion || 'push';
    if (motion === 'push') {
      kfScale *= (1.0 + Math.sin(clipElapsed * 0.8 + 0.5) * 0.08 * depthFactor);
    } else if (motion === 'pull') {
      kfScale *= (1.18 - Math.sin(clipElapsed * 0.8 + 0.5) * 0.08 * depthFactor);
    } else {
      kfScale *= 1.02;
    }
    kfPosX -= Math.sin(clipElapsed * 0.7) * 32 * depthFactor;
  } else if (targetClip?.goldFrameRig) {
    const depthFactor = (targetClip.depth || 65) / 100;
    const tiltRot = Math.sin(clipElapsed * 1.0) * 4 * depthFactor;
    kfRot += tiltRot;
  }

  const mpSample = (targetClip && targetClip.motionPathEnabled && typeof evaluateClipMotionPath === 'function')
    ? evaluateClipMotionPath(targetClip, clipElapsed, w, h)
    : null;
  if (mpSample) {
    kfPosX += mpSample.offsetX;
    kfPosY += mpSample.offsetY;
    kfScale *= mpSample.scaleMult;
    kfRot += mpSample.rotDeg;
    targetClip._lastMotionPathTangentRad = mpSample.tangentRad;
  }

  const finalW = dw * kfScale * Math.max(0.01, kfScaleX);
  const finalH = dh * kfScale * Math.max(0.01, kfScaleY);
  const scrollOffset = getClipDocumentScrollOffset(targetClip, currentTime, finalW, finalH);
  const crowdTransform = getClipMotionBlurCrowdTransform(targetClip, currentTime, finalW, finalH);
  const crowdPanX = crowdTransform ? crowdTransform.panX : 0;
  const crowdPanY = crowdTransform ? crowdTransform.panY : 0;
  const offsetX = kfPosX + scrollOffset.x + crowdPanX;
  const offsetY = kfPosY + scrollOffset.y + crowdPanY;
  const dx = ((w - finalW) / 2) + offsetX;
  const dy = ((h - finalH) / 2) + offsetY;

  // Cache rendered bounds for canvas mouse interaction
  if (targetClip) {
    targetClip._renderBounds = { x: dx, y: dy, w: finalW, h: finalH };
  }

  // Determine source element to render (processed cutout canvas vs original image element)
  let renderSource = el;
  if (targetFile.isImage && targetClip && targetClip.cutoutCanvas) {
    renderSource = targetClip.cutoutCanvas;
  }

  ctx.save();
  if (targetClip) {
    ctx.globalCompositeOperation = getCanvasBlendMode(targetClip.blendMode || 'source-over');
    ctx.filter = buildClipColorFilter(targetClip);
    ctx.globalAlpha = Math.max(0, Math.min(1, kfOpacity));
  }
  if (kfRot !== 0) {
    const cx = dx + finalW / 2;
    const cy = dy + finalH / 2;
    ctx.translate(cx, cy);
    ctx.rotate((kfRot * Math.PI) / 180);
    ctx.translate(-cx, -cy);
  }
  if (kfShearX !== 0) {
    const cx = dx + finalW / 2;
    const cy = dy + finalH / 2;
    ctx.translate(cx, cy);
    ctx.transform(1, 0, kfShearX, 1, 0, 0);
    ctx.translate(-cx, -cy);
  }
  if (kfRevealProgress < 0.999) {
    ctx.beginPath();
    ctx.rect(dx, dy, finalW, finalH * Math.max(0, Math.min(1, kfRevealProgress)));
    ctx.clip();
  }
  if (mpSample && mpSample.is3D) {
    const cx = dx + finalW / 2;
    const cy = dy + finalH / 2;
    ctx.translate(cx, cy);
    ctx.transform(mpSample.bankScaleX, mpSample.bankSkewY, mpSample.bankSkewX, mpSample.bankScaleY, 0, 0);
    ctx.translate(-cx, -cy);
  }
  ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
  ctx.shadowBlur = (targetClip?.vectorEffect ? 45 : (targetClip?.goldFrameRig ? 55 : 35)) + (mpSample ? mpSample.shadowBlurAdd : 0);
  ctx.shadowOffsetY = (targetClip?.vectorEffect ? 14 : 10) + (mpSample ? mpSample.shadowOffsetYAdd : 0);
  if (mpSample && mpSample.shadowOffsetXAdd) {
    ctx.shadowOffsetX = mpSample.shadowOffsetXAdd;
  }

  try {

    // If Vector / Graphic Paper Cutout FX is enabled, render multi-pass sticker contour outline
    if (targetClip && targetClip.vectorEffect) {
      // 1. Draw solid stroke contour outline around the subject
      const strokeSize = 6;
      ctx.save();
      ctx.shadowColor = 'transparent';
      // 8-directional offset silhouette for sharp sticker edge
      const offsets = [
        [-strokeSize, 0], [strokeSize, 0], [0, -strokeSize], [0, strokeSize],
        [-strokeSize*0.7, -strokeSize*0.7], [strokeSize*0.7, -strokeSize*0.7],
        [-strokeSize*0.7, strokeSize*0.7], [strokeSize*0.7, -strokeSize*0.7]
      ];
      offsets.forEach(([ox, oy]) => {
        ctx.drawImage(renderSource, dx + ox, dy + oy, finalW, finalH);
      });
      // Tint the outline layer white using composite
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = targetClip.vectorStrokeColor || '#ffffff';
      ctx.fillRect(dx - strokeSize * 2, dy - strokeSize * 2, finalW + strokeSize * 4, finalH + strokeSize * 4);
      ctx.restore();
    }

    // 2. Render primary image / cutout with Punch Zoom transformation
    const hasSnapZoom = targetClip && (targetClip.zoomEffect === 'snap' || targetClip._previewZoom);
    const hasLoupe = targetClip && (targetClip.zoomEffect === 'loupe' || targetClip._previewLoupe);

    if (hasSnapZoom) {
      // Calculate animated camera punch zoom
      const zoomElapsed = currentTime - targetClip.start;
      const zoomInAt = targetClip._previewZoom ? 0 : (targetClip.zoomStartTime !== undefined ? targetClip.zoomStartTime : 0.5);
      const targetScale = targetClip._previewZoom || targetClip.zoomScale || 2.2;
      const targetOriginX = targetClip.zoomOriginX !== undefined ? targetClip.zoomOriginX : 0.5;
      const targetOriginY = targetClip.zoomOriginY !== undefined ? targetClip.zoomOriginY : 0.5;

      let currentPunch = targetClip._previewZoom ? targetClip._previewZoom : 1.0;
      if (zoomElapsed >= zoomInAt) {
        const zoomDur = targetClip.zoomDuration || 0.42;
        const t = (zoomElapsed - zoomInAt) / Math.max(0.05, zoomDur);
        const ease = computeEasingValue(t, targetClip.zoomEasing || 'easeOutCubic');
        currentPunch = 1.0 + (targetScale - 1.0) * ease;
      }

      ctx.save();
      // Translate to zoom origin on image, scale, then translate back
      const originPxX = dx + finalW * targetOriginX;
      const originPxY = dy + finalH * targetOriginY;
      ctx.translate(originPxX, originPxY);
      ctx.scale(currentPunch, currentPunch);
      ctx.translate(-originPxX, -originPxY);

      if (targetClip?.drawingStrokes && targetClip.drawingStrokes.length > 0 && targetClip.drawMode === 'live') {
        const elapsed = currentTime - targetClip.start;
        const drawProg = Math.min(1.0, Math.max(0.0, elapsed / Math.max(0.5, targetClip.duration * 0.85)));
        drawScreenInkOverlay(ctx, targetClip.drawingStrokes, targetClip.drawingFills, drawProg, targetClip.staggerParts);
      } else {
        ctx.drawImage(renderSource, dx, dy, finalW, finalH);
      }

      if (!isPlaying && !isExporting && !targetClip?.vectorEffect && !targetClip?.cutoutCanvas) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx, dy, finalW, finalH);
      }

      // Render Document Focus & Animated Highlights inside the camera punch-zoom space!
      if (targetClip && (targetClip.docFocus || (targetClip.highlights && targetClip.highlights.length > 0))) {
        renderDocFocusAndHighlights(ctx, targetClip, currentTime, dx, dy, finalW, finalH);
      }

      ctx.restore();
    } else {
      ctx.save();
      if (crowdTransform && crowdTransform.zoomScale) {
        const cx = dx + finalW / 2;
        const cy = dy + finalH / 2;
        ctx.translate(cx, cy);
        ctx.scale(crowdTransform.zoomScale, crowdTransform.zoomScale);
        ctx.translate(-cx, -cy);
      }

      if (targetClip?.chartConfig) {
        drawInfographicChart(ctx, targetClip, dx, dy, finalW, finalH);
      } else if (targetClip?.drawingStrokes && targetClip.drawingStrokes.length > 0 && targetClip.drawMode === 'live') {
        const elapsed = currentTime - targetClip.start;
        const drawProg = Math.min(1.0, Math.max(0.0, elapsed / Math.max(0.5, targetClip.duration * 0.85)));
        drawScreenInkOverlay(ctx, targetClip.drawingStrokes, targetClip.drawingFills, drawProg, targetClip.staggerParts);
      } else if (targetClip?.drawingStrokes && targetClip.drawingStrokes.length > 0) {
        drawScreenInkOverlay(ctx, targetClip.drawingStrokes, targetClip.drawingFills, 1.0, false);
      } else if (targetClip?.goldFrameRig && renderSource) {
        // 1:1 match modal: roundRect(8px), object-fit: cover, and metallic gold border
        ctx.save();
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(dx, dy, finalW, finalH, 8);
          ctx.clip();
        }
        // Object-fit: cover source cropping
        const imgW = renderSource.naturalWidth || renderSource.width || finalW;
        const imgH = renderSource.naturalHeight || renderSource.height || finalH;
        const imgAspect = imgW / imgH;
        const targetAspect = finalW / finalH;
        let sx = 0, sy = 0, sw = imgW, sh = imgH;
        if (imgAspect > targetAspect) {
          sw = imgH * targetAspect;
          sx = (imgW - sw) / 2;
        } else {
          sh = imgW / targetAspect;
          sy = (imgH - sh) / 2;
        }
        ctx.drawImage(renderSource, sx, sy, sw, sh, dx, dy, finalW, finalH);
        ctx.restore();

        // Metallic Gold Border
        ctx.save();
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 6;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(dx - 3, dy - 3, finalW + 6, finalH + 6, 8);
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(dx - 1, dy - 1, finalW + 2, finalH + 2, 7);
          ctx.stroke();
        } else {
          ctx.strokeRect(dx - 3, dy - 3, finalW + 6, finalH + 6);
        }
        ctx.restore();
      } else if (targetClip?.directionalPushRig && renderSource) {
        const spd = Math.max(0.25, targetClip.pushSpeed ?? 0.8);
        const cycleDur = 3.2 / spd;
        const phaseNorm = (clipElapsed % cycleDur) / cycleDur;
        let rawCycle = 0;
        if (phaseNorm < 0.16) rawCycle = 0;
        else if (phaseNorm < 0.74) rawCycle = (phaseNorm - 0.16) / 0.58;
        else rawCycle = 1;

        const curveType = targetClip.pushCurve || 'whip';
        let progress = rawCycle;
        if (curveType === 'whip') {
          progress = rawCycle < 0.5 ? 8 * Math.pow(rawCycle, 4) : 1 - Math.pow(-2 * rawCycle + 2, 4) / 2;
        } else if (curveType === 'smooth') {
          progress = 0.5 - 0.5 * Math.cos(rawCycle * Math.PI);
        } else if (curveType === 'elastic') {
          const c4 = (2 * Math.PI) / 3;
          progress = rawCycle === 0 ? 0 : rawCycle === 1 ? 1 : Math.pow(2, -10 * rawCycle) * Math.sin((rawCycle * 10 - 0.75) * c4) + 1;
          progress = Math.max(0, Math.min(1.04, progress));
        }

        const pClamped = Math.max(0, Math.min(1, progress));
        const zDepthRatio = (targetClip.pushZDepth ?? 18) / 100;
        const shadowDepthPx = (targetClip.pushShadow ?? 42) * (finalW / 1280);
        const mode = targetClip.pushMode || 'push';
        const dir = targetClip.pushDirection || 'left';
        const role = targetClip.pushRole || 'outgoing';
        const motionBlur = targetClip.pushMotionBlur !== false;
        const blurIntensity = targetClip.pushBlurIntensity ?? 32;
        const samples = Math.max(2, Math.min(16, targetClip.pushSamples ?? 10));
        const seamWidth = targetClip.pushSeamWidth ?? 0;
        const seamColor = targetClip.pushSeamColor || '#ffffff';

        const velocity = (rawCycle > 0.005 && rawCycle < 0.995) ? Math.sin(rawCycle * Math.PI) : 0;
        const blurPx = motionBlur ? velocity * blurIntensity * (finalW / 1280) : 0;

        if (role === 'outgoing' && targetClip.pushSfxEnabled !== false && isPlaying) {
          const curCycleIdx = Math.floor(clipElapsed / cycleDur);
          if (rawCycle > 0.08 && rawCycle < 0.35 && targetClip._lastSfxCycleIdx !== curCycleIdx) {
            targetClip._lastSfxCycleIdx = curCycleIdx;
            if (typeof window.playPushWhooshSFX === 'function') {
              window.playPushWhooshSFX(
                targetClip.pushSfxProfile || 'deep-whoosh',
                (targetClip.pushSfxVol ?? 80) / 100,
                spd,
                (targetClip.pushSfxStretch ?? 135) / 100
              );
            }
          }
        }

        function drawWithBlurZ(renderX, renderY, renderW, renderH, scaleZ, brightnessVal, bvx, bvy) {
          const blurOverscan = (Math.abs(bvx) + Math.abs(bvy) > 1.5) ? 1.035 : 1.0;
          const finalScale = scaleZ * blurOverscan;
          const rw = renderW * finalScale;
          const rh = renderH * finalScale;
          const rx = renderX + (renderW - rw) / 2;
          const ry = renderY + (renderH - rh) / 2;
          const baseAlpha = targetClip.opacity !== undefined ? (targetClip.opacity > 1 ? targetClip.opacity / 100 : targetClip.opacity) : 1.0;

          ctx.save();
          ctx.shadowColor = 'transparent';
          if (Math.abs(bvx) + Math.abs(bvy) > 1.5) {
            const stepAlpha = 1 / samples;
            for (let s = 0; s < samples; s++) {
              const factor = (s / (samples - 1) - 0.5);
              ctx.globalAlpha = Math.min(1, baseAlpha * stepAlpha * 1.45);
              ctx.drawImage(renderSource, rx + factor * bvx, ry + factor * bvy, rw, rh);
            }
          } else {
            ctx.globalAlpha = baseAlpha;
            ctx.drawImage(renderSource, rx, ry, rw, rh);
          }

          if (brightnessVal < 0.99) {
            ctx.globalAlpha = Math.max(0, Math.min(0.85, 1 - brightnessVal));
            ctx.fillStyle = '#020408';
            ctx.fillRect(renderX - 2, renderY - 2, renderW + 4, renderH + 4);
          }
          ctx.restore();
        }

        const inScaleZ = (1 - zDepthRatio) + zDepthRatio * pClamped;
        const inBrightness = (1 - zDepthRatio * 2.1 * (1 - pClamped));

        if (mode === 'push') {
          let px = dx, py = dy;
          let bvx = (dir === 'left' || dir === 'right') ? blurPx : 0;
          let bvy = (dir === 'up' || dir === 'down') ? blurPx : 0;
          const parallaxLead = 0.28;

          if (role === 'incoming') {
            if (dir === 'left') px = dx + (1 - progress) * finalW * parallaxLead;
            else if (dir === 'right') px = dx - (1 - progress) * finalW * parallaxLead;
            else if (dir === 'up') py = dy + (1 - progress) * finalH * parallaxLead;
            else if (dir === 'down') py = dy - (1 - progress) * finalH * parallaxLead;
            drawWithBlurZ(px, py, finalW, finalH, inScaleZ, inBrightness, bvx * 0.65, bvy * 0.65);
          } else {
            if (dir === 'left') px = dx - progress * finalW;
            else if (dir === 'right') px = dx + progress * finalW;
            else if (dir === 'up') py = dy - progress * finalH;
            else if (dir === 'down') py = dy + progress * finalH;

            // Cast Sub-Door Contact Shadow onto incoming scene underneath
            if (shadowDepthPx > 0 && pClamped > 0.005 && pClamped < 0.995) {
              ctx.save();
              ctx.shadowColor = 'transparent';
              const shSpread = shadowDepthPx * 2.2;
              let grad;
              if (dir === 'left') {
                const edgeX = px + finalW;
                grad = ctx.createLinearGradient(edgeX, 0, edgeX + shSpread, 0);
                grad.addColorStop(0, 'rgba(0,0,0,0.88)');
                grad.addColorStop(0.35, 'rgba(0,0,0,0.45)');
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(edgeX, dy, shSpread, finalH);
              } else if (dir === 'right') {
                const edgeX = px;
                grad = ctx.createLinearGradient(edgeX, 0, edgeX - shSpread, 0);
                grad.addColorStop(0, 'rgba(0,0,0,0.88)');
                grad.addColorStop(0.35, 'rgba(0,0,0,0.45)');
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(edgeX - shSpread, dy, shSpread, finalH);
              } else if (dir === 'up') {
                const edgeY = py + finalH;
                grad = ctx.createLinearGradient(0, edgeY, 0, edgeY + shSpread);
                grad.addColorStop(0, 'rgba(0,0,0,0.88)');
                grad.addColorStop(0.35, 'rgba(0,0,0,0.45)');
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(dx, edgeY, finalW, shSpread);
              } else if (dir === 'down') {
                const edgeY = py;
                grad = ctx.createLinearGradient(0, edgeY, 0, edgeY - shSpread);
                grad.addColorStop(0, 'rgba(0,0,0,0.88)');
                grad.addColorStop(0.35, 'rgba(0,0,0,0.45)');
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = grad;
                ctx.fillRect(dx, edgeY - shSpread, finalW, shSpread);
              }
              ctx.restore();
            }

            if (pClamped < 0.998) {
              ctx.save();
              ctx.beginPath();
              ctx.rect(px, py, finalW, finalH);
              ctx.clip();
              drawWithBlurZ(px, py, finalW, finalH, 1.0 - pClamped * (zDepthRatio * 0.35), 1.0 - pClamped * 0.18, bvx, bvy);
              ctx.restore();
            }

            if (seamWidth > 0 && pClamped > 0.01 && pClamped < 0.99) {
              ctx.save();
              ctx.strokeStyle = seamColor;
              ctx.lineWidth = seamWidth;
              ctx.beginPath();
              if (dir === 'left') { ctx.moveTo(px + finalW, dy); ctx.lineTo(px + finalW, dy + finalH); }
              else if (dir === 'right') { ctx.moveTo(px, dy); ctx.lineTo(px, dy + finalH); }
              else if (dir === 'up') { ctx.moveTo(dx, py + finalH); ctx.lineTo(dx + finalW, py + finalH); }
              else if (dir === 'down') { ctx.moveTo(dx, py); ctx.lineTo(dx + finalW, py); }
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (mode === 'split-h') {
          const halfW = finalW / 2;
          const splitOffset = progress * halfW;
          if (role === 'incoming') {
            drawWithBlurZ(dx, dy, finalW, finalH, inScaleZ, inBrightness, blurPx * 0.35, 0);
          } else {
            if (shadowDepthPx > 0 && pClamped > 0.005 && pClamped < 0.995) {
              const shSpread = shadowDepthPx * 2.0;
              ctx.save();
              ctx.shadowColor = 'transparent';
              const lEdge = dx + halfW - splitOffset;
              const gL = ctx.createLinearGradient(lEdge, 0, lEdge + shSpread, 0);
              gL.addColorStop(0, 'rgba(0,0,0,0.9)'); gL.addColorStop(0.4, 'rgba(0,0,0,0.42)'); gL.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gL; ctx.fillRect(lEdge, dy, shSpread, finalH);

              const rEdge = dx + halfW + splitOffset;
              const gR = ctx.createLinearGradient(rEdge, 0, rEdge - shSpread, 0);
              gR.addColorStop(0, 'rgba(0,0,0,0.9)'); gR.addColorStop(0.4, 'rgba(0,0,0,0.42)'); gR.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gR; ctx.fillRect(rEdge - shSpread, dy, shSpread, finalH);
              ctx.restore();
            }

            if (halfW - splitOffset > 0.5) {
              ctx.save();
              ctx.beginPath(); ctx.rect(dx, dy, halfW - splitOffset, finalH); ctx.clip();
              drawWithBlurZ(dx - splitOffset, dy, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, blurPx, 0); ctx.restore();

              ctx.save();
              ctx.beginPath(); ctx.rect(dx + halfW + splitOffset, dy, halfW - splitOffset, finalH); ctx.clip();
              drawWithBlurZ(dx + splitOffset, dy, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, blurPx, 0); ctx.restore();
            }

            if (seamWidth > 0 && pClamped > 0.01 && pClamped < 0.99) {
              ctx.save();
              ctx.strokeStyle = seamColor;
              ctx.lineWidth = seamWidth;
              ctx.beginPath();
              ctx.moveTo(dx + halfW - splitOffset, dy); ctx.lineTo(dx + halfW - splitOffset, dy + finalH);
              ctx.moveTo(dx + halfW + splitOffset, dy); ctx.lineTo(dx + halfW + splitOffset, dy + finalH);
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (mode === 'split-v') {
          const halfH = finalH / 2;
          const splitOffset = progress * halfH;
          if (role === 'incoming') {
            drawWithBlurZ(dx, dy, finalW, finalH, inScaleZ, inBrightness, 0, blurPx * 0.35);
          } else {
            if (shadowDepthPx > 0 && pClamped > 0.005 && pClamped < 0.995) {
              const shSpread = shadowDepthPx * 2.0;
              ctx.save();
              ctx.shadowColor = 'transparent';
              const tEdge = dy + halfH - splitOffset;
              const gT = ctx.createLinearGradient(0, tEdge, 0, tEdge + shSpread);
              gT.addColorStop(0, 'rgba(0,0,0,0.9)'); gT.addColorStop(0.4, 'rgba(0,0,0,0.42)'); gT.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gT; ctx.fillRect(dx, tEdge, finalW, shSpread);

              const bEdge = dy + halfH + splitOffset;
              const gB = ctx.createLinearGradient(0, bEdge, 0, bEdge - shSpread);
              gB.addColorStop(0, 'rgba(0,0,0,0.9)'); gB.addColorStop(0.4, 'rgba(0,0,0,0.42)'); gB.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = gB; ctx.fillRect(dx, bEdge - shSpread, finalW, shSpread);
              ctx.restore();
            }

            if (halfH - splitOffset > 0.5) {
              ctx.save();
              ctx.beginPath(); ctx.rect(dx, dy, finalW, halfH - splitOffset); ctx.clip();
              drawWithBlurZ(dx, dy - splitOffset, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, 0, blurPx); ctx.restore();

              ctx.save();
              ctx.beginPath(); ctx.rect(dx, dy + halfH + splitOffset, finalW, halfH - splitOffset); ctx.clip();
              drawWithBlurZ(dx, dy + splitOffset, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, 0, blurPx); ctx.restore();
            }

            if (seamWidth > 0 && pClamped > 0.01 && pClamped < 0.99) {
              ctx.save();
              ctx.strokeStyle = seamColor;
              ctx.lineWidth = seamWidth;
              ctx.beginPath();
              ctx.moveTo(dx, dy + halfH - splitOffset); ctx.lineTo(dx + finalW, dy + halfH - splitOffset);
              ctx.moveTo(dx, dy + halfH + splitOffset); ctx.lineTo(dx + finalW, dy + halfH + splitOffset);
              ctx.stroke();
              ctx.restore();
            }
          }
        } else if (mode === 'quad') {
          const halfW = finalW / 2;
          const halfH = finalH / 2;
          const offX = progress * halfW;
          const offY = progress * halfH;
          if (role === 'incoming') {
            drawWithBlurZ(dx, dy, finalW, finalH, inScaleZ, inBrightness, blurPx * 0.3, blurPx * 0.3);
          } else {
            const qw = halfW - offX;
            const qh = halfH - offY;
            if (shadowDepthPx > 0 && pClamped > 0.005 && pClamped < 0.995 && qw > 0.5 && qh > 0.5) {
              ctx.save();
              ctx.fillStyle = '#000000';
              ctx.shadowColor = 'rgba(0,0,0,0.92)';
              ctx.shadowBlur = shadowDepthPx * 1.4;
              ctx.fillRect(dx, dy, qw, qh);
              ctx.fillRect(dx + halfW + offX, dy, qw, qh);
              ctx.fillRect(dx, dy + halfH + offY, qw, qh);
              ctx.fillRect(dx + halfW + offX, dy + halfH + offY, qw, qh);
              ctx.restore();
            }

            if (qw > 0.5 && qh > 0.5) {
              ctx.save();
              ctx.beginPath(); ctx.rect(dx, dy, qw, qh); ctx.clip();
              drawWithBlurZ(dx - offX, dy - offY, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, blurPx * 0.7, blurPx * 0.7); ctx.restore();

              ctx.save();
              ctx.beginPath(); ctx.rect(dx + halfW + offX, dy, qw, qh); ctx.clip();
              drawWithBlurZ(dx + offX, dy - offY, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, blurPx * 0.7, blurPx * 0.7); ctx.restore();

              ctx.save();
              ctx.beginPath(); ctx.rect(dx, dy + halfH + offY, qw, qh); ctx.clip();
              drawWithBlurZ(dx - offX, dy + offY, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, blurPx * 0.7, blurPx * 0.7); ctx.restore();

              ctx.save();
              ctx.beginPath(); ctx.rect(dx + halfW + offX, dy + halfH + offY, qw, qh); ctx.clip();
              drawWithBlurZ(dx + offX, dy + offY, finalW, finalH, 1.0, 1.0 - pClamped * 0.15, blurPx * 0.7, blurPx * 0.7); ctx.restore();
            }

            if (seamWidth > 0 && pClamped > 0.01 && pClamped < 0.99) {
              ctx.save();
              ctx.strokeStyle = seamColor;
              ctx.lineWidth = seamWidth;
              ctx.beginPath();
              ctx.moveTo(dx + halfW - offX, dy); ctx.lineTo(dx + halfW - offX, dy + finalH);
              ctx.moveTo(dx + halfW + offX, dy); ctx.lineTo(dx + halfW + offX, dy + finalH);
              ctx.moveTo(dx, dy + halfH - offY); ctx.lineTo(dx + finalW, dy + halfH - offY);
              ctx.moveTo(dx, dy + halfH + offY); ctx.lineTo(dx + finalW, dy + halfH + offY);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      } else if (targetClip?.paperRipRig && renderSource) {
        // Authentic Magnates Media digitized fracture canvas renderer
        const spd = targetClip.tearSpeed || 1.4;
        const tearProgress = (Math.sin(clipElapsed * spd) + 1) / 2;
        const mode = targetClip.tearMode || 'paper';
        const preset = targetClip.tearPreset || 'magnates';
        const angle = targetClip.tearAngle ?? 135;
        const roughness = (targetClip.tearRoughness ?? 85) / 100;
        const borderColor = targetClip.tearBorderColor || '#f8fafc';
        const hasBorder = targetClip.tearBorderEnabled !== false;
        const shadowPx = targetClip.tearShadowDepth ?? 24;

        const fractureBites = [
          0, 2.8, -1.5, 4.2, 1.0, 5.8, 2.4, -0.8, 6.2, 3.5, 7.8, 4.1, 1.2, 5.5, 8.4,
          3.8, 9.2, 6.5, 2.1, 7.4, 11.2, 6.8, 3.2, 8.6, 5.1, 10.4, 7.2, 2.8, 8.5, 12.1,
          7.4, 3.5, 9.8, 6.2, 11.5, 8.1, 4.0, 9.5, 6.8, 12.8, 8.5, 4.2, 10.1, 6.5, 11.2,
          8.4, 3.2, 9.1, 13.5, 8.8, 4.5, 10.2, 7.1, 12.0, 8.5, 3.8, 9.4, 6.2, 10.8, 7.5
        ];

        const STEPS = fractureBites.length - 1;
        const pts = [];

        if (preset === 'magnates' || angle === 135) {
          // Top-Left to Bottom-Right descending tear sweep
          const sweep = (tearProgress * 1.4 - 0.2) * finalH;
          for (let i = 0; i <= STEPS; i++) {
            const t = i / STEPS;
            const px = dx + t * finalW;
            const bite = mode === 'cloth'
              ? Math.sin(t * Math.PI * 4 + clipElapsed * 1.5) * (finalH * 0.04 * roughness)
              : (fractureBites[i] * 0.01 * finalH + Math.sin(t * 31.4) * (finalH * 0.012)) * roughness;
            const py = dy + sweep + t * (finalH * 0.45) + bite;
            pts.push({ x: px, y: Math.max(dy, Math.min(dy + finalH, py)) });
          }
        } else if (preset === 'horizontal' || angle === 0) {
          const sweepX = (tearProgress * 1.3 - 0.15) * finalW;
          for (let i = 0; i <= STEPS; i++) {
            const t = i / STEPS;
            const py = dy + t * finalH;
            const bite = (fractureBites[i] * 0.01 * finalW) * roughness;
            const px = dx + sweepX + t * (finalW * 0.12) + bite;
            pts.push({ x: Math.max(dx, Math.min(dx + finalW, px)), y: py });
          }
        } else {
          const sweepY = (tearProgress * 1.3 - 0.15) * finalH;
          const slant = preset === 'oblique' ? finalH * 0.3 : 0;
          for (let i = 0; i <= STEPS; i++) {
            const t = i / STEPS;
            const px = dx + t * finalW;
            const bite = (fractureBites[i] * 0.01 * finalH) * roughness;
            const py = dy + sweepY + t * slant + bite;
            pts.push({ x: px, y: Math.max(dy, Math.min(dy + finalH, py)) });
          }
        }

        if (pts.length > 1) {
          ctx.save();
          // 1. Ambient drop shadow under torn paper
          ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
          ctx.shadowBlur = shadowPx;
          ctx.shadowOffsetY = Math.round(shadowPx * 0.7);

          // 2. White fibrous paper core edge underneath
          if (hasBorder) {
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = 3.5;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
            ctx.stroke();
          }

          // 3. Main top paper layer
          ctx.beginPath();
          if (preset === 'horizontal' || angle === 0) {
            ctx.moveTo(dx, dy);
            for (let k = 0; k < pts.length; k++) ctx.lineTo(pts[k].x, pts[k].y);
            ctx.lineTo(dx, dy + finalH);
          } else {
            ctx.moveTo(dx, dy);
            ctx.lineTo(dx + finalW, dy);
            for (let k = pts.length - 1; k >= 0; k--) ctx.lineTo(pts[k].x, pts[k].y);
          }
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(renderSource, dx, dy, finalW, finalH);
          ctx.restore();
        }
      } else if (renderSource) {
        targetClip._loadedElement = renderSource;
        ctx.drawImage(renderSource, dx, dy, finalW, finalH);
        if (targetClip && (targetClip.docFocus || (targetClip.highlights && targetClip.highlights.length > 0))) {
          renderDocFocusAndHighlights(ctx, targetClip, currentTime, dx, dy, finalW, finalH);
        }
      }

      // Subtle selection border if selected, or if vector effect is active
      if (!isPlaying && !isExporting && !targetClip?.vectorEffect && !targetClip?.cutoutCanvas && !targetClip?.goldFrameRig) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.strokeRect(dx, dy, finalW, finalH);
      }

      // Render Vignette & Grain details if enabled on this clip
      if (targetClip) {
        if (targetClip.vignette && targetClip.vignette > 0) {
          ctx.save();
          const cx = dx + finalW / 2;
          const cy = dy + finalH / 2;
          const rMax = Math.hypot(finalW / 2, finalH / 2);
          const vigGrad = ctx.createRadialGradient(cx, cy, rMax * 0.35, cx, cy, rMax);
          vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
          vigGrad.addColorStop(1, `rgba(0,0,0,${Math.min(0.95, targetClip.vignette / 100)})`);
          ctx.fillStyle = vigGrad;
          ctx.fillRect(dx, dy, finalW, finalH);
          ctx.restore();
        }

        if (targetClip.grain && targetClip.grain > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(0.5, targetClip.grain / 180);
          ctx.globalCompositeOperation = 'overlay';
          // Fast procedural noise grain
          const grainCanvas = document.createElement('canvas');
          grainCanvas.width = 120;
          grainCanvas.height = 120;
          const gctx = grainCanvas.getContext('2d');
          if (gctx) {
            const imgData = gctx.createImageData(120, 120);
            for (let i = 0; i < imgData.data.length; i += 4) {
              const val = Math.random() * 255;
              imgData.data[i] = val;
              imgData.data[i + 1] = val;
              imgData.data[i + 2] = val;
              imgData.data[i + 3] = 255;
            }
            gctx.putImageData(imgData, 0, 0);
            const pat = ctx.createPattern(grainCanvas, 'repeat');
            if (pat) {
              ctx.fillStyle = pat;
              ctx.fillRect(dx, dy, finalW, finalH);
            }
          }
          ctx.restore();
        }

        // Render Directional / Radial / Custom Angle Motion Blur Streaks when enabled on clip
        if (targetClip.motionBlurEnabled && (parseFloat(targetClip.motionBlurIntensity) || 0) > 0 && renderSource) {
          const rawInt = Math.min(100, Math.max(0, parseFloat(targetClip.motionBlurIntensity) || 0));
          const mbInt = rawInt / 100;
          const mbAngle = targetClip.motionBlurAngle || 'horizontal';
          const samples = Math.min(16, Math.max(2, parseInt(targetClip.motionBlurSamples, 10) || 8));
          const maxShift = mbInt * 44 * (finalW / 1280);
          const customDeg = parseFloat(targetClip.motionBlurCustomDeg) || 0;
          const rad = (customDeg * Math.PI) / 180;
          ctx.save();
          ctx.shadowColor = 'transparent';
          for (let s = 1; s <= samples; s++) {
            const frac = (s / samples) - 0.5;
            ctx.globalAlpha = (0.34 * mbInt) / (s * 0.45 + 0.55);
            if (mbAngle === 'radial') {
              const rScale = 1 + Math.abs(frac) * mbInt * 0.16;
              const rw = finalW * rScale;
              const rh = finalH * rScale;
              ctx.drawImage(renderSource, dx - (rw - finalW) / 2, dy - (rh - finalH) / 2, rw, rh);
            } else {
              let sxOff = 0;
              let syOff = 0;
              if (mbAngle === 'horizontal') {
                sxOff = frac * maxShift;
              } else if (mbAngle === 'vertical') {
                syOff = frac * maxShift;
              } else if (mbAngle === 'diagonal') {
                sxOff = frac * maxShift * 0.7071;
                syOff = frac * maxShift * 0.7071;
              } else if (mbAngle === 'path') {
                const pathRad = targetClip._lastMotionPathTangentRad !== undefined ? targetClip._lastMotionPathTangentRad : rad;
                sxOff = Math.cos(pathRad) * frac * maxShift;
                syOff = Math.sin(pathRad) * frac * maxShift;
              } else if (mbAngle === 'custom') {
                sxOff = Math.cos(rad) * frac * maxShift;
                syOff = Math.sin(rad) * frac * maxShift;
              }
              ctx.drawImage(renderSource, dx + sxOff, dy + syOff, finalW, finalH);
            }
          }
          ctx.restore();
        }

        // Render Camera Flash & Flashlight Strobe Burst when enabled on clip
        if (targetClip.cameraFlashEnabled) {
          const flashElapsed = Math.max(0, currentTime - targetClip.start);
          const manualAge = targetClip._manualFlashTimestamp ? (performance.now() - targetClip._manualFlashTimestamp) / 1000 : 999;
          const effectiveFlashT = Math.min(flashElapsed, manualAge);
          const flashDur = Math.max(0.10, parseFloat(targetClip.cameraFlashDuration) || 0.45);
          const flashInt = Math.max(50, parseFloat(targetClip.cameraFlashIntensity) || 190);
          const flashHex = targetClip.cameraFlashColor || '#fff5e0';

          // Trigger camera shutter SFX once when playback enters the clip start window
          if (isPlaying && flashElapsed >= 0 && flashElapsed < 0.09) {
            const nowMs = performance.now();
            if (!targetClip._lastCameraFlashSfxAt || (nowMs - targetClip._lastCameraFlashSfxAt) > 650) {
              targetClip._lastCameraFlashSfxAt = nowMs;
              const sfxProfile = targetClip.cameraFlashSfx || 'slr_35mm';
              if (sfxProfile !== 'none' && typeof window.playJaniFlashQuadTestSound === 'function') {
                window.playJaniFlashQuadTestSound(sfxProfile, 90, 1.0);
              }
            }
          }

          if (effectiveFlashT <= flashDur) {
            const fp = effectiveFlashT / flashDur;
            const decay = Math.pow(1 - fp, 2.1);
            const alpha = Math.min(1, ((flashInt - 40) / 180) * decay);
            if (alpha > 0.01) {
              ctx.save();
              ctx.globalCompositeOperation = 'screen';
              ctx.globalAlpha = alpha;
              const cx = dx + finalW * 0.5;
              const cy = dy + finalH * 0.46;
              const rad = Math.max(finalW, finalH) * 0.78;
              const fGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, rad);
              fGrad.addColorStop(0, '#ffffff');
              fGrad.addColorStop(0.45, flashHex);
              fGrad.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = fGrad;
              ctx.fillRect(dx, dy, finalW, finalH);
              ctx.restore();
            }
          }
        }
      }

      ctx.restore();
    }

    // 3. Render Loupe / Magnifying Lens Callout (Logically Answered Circular Callout Effect)
    if (hasLoupe) {
      const loupeElapsed = currentTime - targetClip.start;
      const loupeInAt = targetClip.zoomStartTime !== undefined ? targetClip.zoomStartTime : 0.5;
      
      if (loupeElapsed >= loupeInAt) {
        const t = Math.min(1, Math.max(0, (loupeElapsed - loupeInAt) / 0.35));
        // Springy pop ease
        const ease = t < 1 ? Math.sin((t * Math.PI) / 2) * (1 + 0.1 * Math.sin(t * Math.PI)) : 1;
        
        const originNormX = targetClip.zoomOriginX !== undefined ? targetClip.zoomOriginX : 0.5;
        const originNormY = targetClip.zoomOriginY !== undefined ? targetClip.zoomOriginY : 0.5;
        const centerX = dx + finalW * originNormX;
        const centerY = dy + finalH * originNormY;
        const magScale = targetClip.zoomScale || 2.2;
        const shape = targetClip.loupeShape || 'circle';
        const isRect = shape === 'rect';

        // Size parameters (support custom marquee width/height or radius)
        const baseW = targetClip.loupeWidth || (targetClip.loupeRadius ? targetClip.loupeRadius * 2 : 240);
        const baseH = targetClip.loupeHeight || (targetClip.loupeRadius ? targetClip.loupeRadius * 1.3 : 160);
        const boxW = Math.max(20, baseW * ease);
        const boxH = Math.max(20, baseH * ease);
        const radius = Math.max(1, (targetClip.loupeRadius || 120) * ease);

        ctx.save();

        // Optional subtle darkening of background around image to make lens pop
        ctx.save();
        ctx.fillStyle = `rgba(5, 7, 12, ${0.45 * Math.min(1, t * 1.5)})`;
        ctx.fillRect(dx, dy, finalW, finalH);
        ctx.restore();

        // Helper path function
        const makePath = () => {
          ctx.beginPath();
          if (isRect) {
            const rx = centerX - boxW / 2;
            const ry = centerY - boxH / 2;
            const corner = Math.min(12, boxW / 4, boxH / 4);
            ctx.roundRect ? ctx.roundRect(rx, ry, boxW, boxH, corner) : ctx.rect(rx, ry, boxW, boxH);
          } else {
            ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
          }
        };

        // 3a. Deep Shadow under Callout
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
        ctx.shadowBlur = 32;
        ctx.shadowOffsetY = 14;
        makePath();
        ctx.fillStyle = '#000000';
        ctx.fill();
        ctx.restore();

        // 3b. Magnified Clipped Content
        ctx.save();
        makePath();
        ctx.clip();

        // Scale up centered directly on (centerX, centerY)
        ctx.translate(centerX, centerY);
        ctx.scale(magScale, magScale);
        ctx.translate(-centerX, -centerY);
        ctx.drawImage(renderSource, dx, dy, finalW, finalH);
        ctx.restore();

        // 3c. Premium Border Ring / Bezel (White & Cyan Vox-style ring)
        ctx.save();
        makePath();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0, 240, 255, 0.7)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Tiny crosshair target reticle in center of callout
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(centerX - 8, centerY);
        ctx.lineTo(centerX + 8, centerY);
        ctx.moveTo(centerX, centerY - 8);
        ctx.lineTo(centerX, centerY + 8);
        ctx.stroke();

        ctx.restore();

        ctx.restore();
      }
    }
  } catch(e) {}

  ctx.restore();

  // If this clip is selected and is a chart, image, or video, draw interactive transform highlight & handles
  if (selectedClip && targetClip && selectedClip.clip.id === targetClip.id && (selectedClip.trackType === 'chart' || selectedClip.trackType === 'image' || selectedClip.trackType === 'video')) {
    // Hide giant full-image dashed transform border when document focus is active to keep text clean
    if (!targetClip.docFocus && (!targetClip.zoomEffect || activeTool === 'snap-zoom' || activeTool === 'loupe')) {
      drawTransformHandles(dx, dy, finalW, finalH);
    }

    // Only draw target crosshair indicator if actively placing zoom with snap-zoom or loupe tools
    if (targetClip.zoomEffect && targetClip.zoomOriginX !== undefined && (activeTool === 'snap-zoom' || activeTool === 'loupe')) {
      drawZoomTargetIndicator(dx, dy, finalW, finalH, targetClip);
    }
  }

  // Draw Motion Blur Crowds Numbered Encircled Waypoints & Journey Path
  if (!isExporting && targetClip && targetClip.motionBlurCrowd && !crowdOverlaysHidden) {
    drawCrowdWaypointsOverlay(ctx, dx, dy, finalW, finalH, targetClip);
  }
}

// Global flag for 1-tap hide/show of crowd waypoints and toolbar
let crowdOverlaysHidden = false;
let crowdLassoPoints = [];
let isCrowdLassoDrawing = false;

function drawCrowdWaypointsOverlay(ctx, dx, dy, w, h, clip) {
  const waypoints = clip.crowdWaypoints || [];
  if (waypoints.length === 0 && (!isCrowdLassoDrawing || crowdLassoPoints.length === 0)) return;

  ctx.save();

  // 1. Draw connecting motion flight path between waypoints
  if (waypoints.length >= 2) {
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    waypoints.forEach((wp, idx) => {
      const cx = dx + wp.x * w;
      const cy = dy + wp.y * h;
      if (idx === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 2. Draw each circled person / zone with number badge (1, 2, 3...)
  waypoints.forEach((wp, idx) => {
    const cx = dx + wp.x * w;
    const cy = dy + wp.y * h;
    const rx = Math.max(30, (wp.radiusX || 0.08) * w);
    const ry = Math.max(36, (wp.radiusY || 0.12) * h);

    // Neon glow loop encircle
    ctx.save();
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';

    // If custom freehand loop points exist, draw exact lasso contour
    if (wp.contour && wp.contour.length >= 3) {
      ctx.beginPath();
      wp.contour.forEach((pt, pIdx) => {
        const px = dx + pt.x * w;
        const py = dy + pt.y * h;
        if (pIdx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Elliptical encircle around person
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 3. Number Badge (1, 2, 3...)
    const badgeR = 18;
    const badgeX = cx - rx * 0.7;
    const badgeY = cy - ry * 0.85;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#00f0ff';
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, badgeR, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#0a0d14';
    ctx.font = '900 18px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${idx + 1}`, badgeX, badgeY + 1);

    // Sub-label for surface area
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 11px "Inter", sans-serif';
    ctx.fillText(`Target ${idx + 1}`, cx, cy + ry + 16);
    ctx.restore();
  });

  // 4. Live drawing in-progress lasso
  if (isCrowdLassoDrawing && crowdLassoPoints.length >= 2) {
    ctx.save();
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 3.5;
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    crowdLassoPoints.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// Draw visual crosshair anchor point for punch/loupe zoom target
function drawZoomTargetIndicator(dx, dy, w, h, clip) {
  if (isExporting) return;
  const cx = dx + w * clip.zoomOriginX;
  const cy = dy + h * clip.zoomOriginY;
  ctx.save();
  ctx.strokeStyle = clip.zoomEffect === 'loupe' ? '#00f0ff' : '#ff334b';
  ctx.fillStyle = clip.zoomEffect === 'loupe' ? 'rgba(0, 240, 255, 0.2)' : 'rgba(255, 51, 75, 0.2)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 20, cy);
  ctx.lineTo(cx + 20, cy);
  ctx.moveTo(cx, cy - 20);
  ctx.lineTo(cx, cy + 20);
  ctx.stroke();

  // Label tag
  ctx.font = 'bold 11px Inter, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 4;
  const label = clip.zoomEffect === 'loupe' ? 'Loupe Focus' : 'Punch Zoom Focus';
  ctx.fillText(label, cx + 18, cy + 4);
  ctx.restore();
}

// Draw live interactive marquee selection box while dragging on canvas
function drawMarqueeSelectionOverlay() {
  if (!isMarqueeDragging) return;
  const x = Math.min(marqueeStartPt.x, marqueeCurrentPt.x);
  const y = Math.min(marqueeStartPt.y, marqueeCurrentPt.y);
  const w = Math.abs(marqueeCurrentPt.x - marqueeStartPt.x);
  const h = Math.abs(marqueeCurrentPt.y - marqueeStartPt.y);

  if (w < 4 && h < 4) return;

  const isSnap = activeTool === 'snap-zoom';
  const isDocFocus = activeTool === 'doc-focus';
  const isDocHl = activeTool === 'doc-highlight';

  let color = '#00f0ff';
  let bgColor = 'rgba(0, 240, 255, 0.18)';
  let toolLabel = 'Loupe Area';

  if (isSnap) {
    color = '#ff334b';
    bgColor = 'rgba(255, 51, 75, 0.18)';
    toolLabel = 'Punch Zoom Area';
  } else if (isDocFocus) {
    const isDark = (window._activeDocStyle === 'dark');
    color = isDark ? '#a855f7' : '#38bdf8';
    bgColor = isDark ? 'rgba(168, 85, 247, 0.22)' : 'rgba(56, 189, 248, 0.22)';
    toolLabel = isDark ? 'Dark Spotlight (Dim rest)' : 'Whiteout Focus (Fade to white)';
  } else if (isDocHl) {
    const hlColor = document.getElementById('inspector-doc-hl-color')?.value || '#38bdf8';
    color = hlColor;
    bgColor = hlColor + '44';
    toolLabel = 'Animated Highlight Sweep';
  }

  ctx.save();
  // Fill
  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);

  // Animated marching ants outline
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const dashOffset = (performance.now() / 35) % 16;
  ctx.lineDashOffset = -dashOffset;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(x, y, w, h);
  ctx.setLineDash([]);

  // Corner markers
  const marker = 8;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(x, y + marker); ctx.lineTo(x, y); ctx.lineTo(x + marker, y);
  // Top-right
  ctx.moveTo(x + w - marker, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + marker);
  // Bottom-left
  ctx.moveTo(x, y + h - marker); ctx.lineTo(x, y + h); ctx.lineTo(x + marker, y + h);
  // Bottom-right
  ctx.moveTo(x + w - marker, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - marker);
  ctx.stroke();

  // Floating dimension badge
  ctx.font = '600 11px Inter, sans-serif';
  const text = `${Math.round(w)} x ${Math.round(h)} px  (${toolLabel})`;
  const textW = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(10, 14, 23, 0.88)';
  ctx.fillRect(x + w / 2 - textW / 2 - 8, y + h + 8, textW + 16, 20);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + w / 2 - textW / 2 - 8, y + h + 8, textW + 16, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, x + w / 2 - textW / 2, y + h + 22);

  ctx.restore();
}

// Draw interactive bounding box & resize/drag corner handles
function drawTransformHandles(x, y, w, h) {
  if (isExporting || (isPlaying && !isTransforming)) return;
  ctx.save();

  // Canva-style solid vivid purple border with soft shadow
  ctx.strokeStyle = '#8b5cf6';
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
  ctx.shadowBlur = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.shadowBlur = 0;

  // Corner circles (Canva style)
  const cornerR = 7;
  const corners = [
    { x: x, y: y },
    { x: x + w, y: y },
    { x: x, y: y + h },
    { x: x + w, y: y + h }
  ];

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#8b5cf6';
  ctx.lineWidth = 2;
  corners.forEach(c => {
    ctx.beginPath();
    ctx.arc(c.x, c.y, cornerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Edge pill handles (Canva style: rounded vertical/horizontal pills)
  const pillW = 16;
  const pillH = 6;
  // Top & Bottom horizontal pills
  [ { x: x + w / 2 - pillW / 2, y: y - pillH / 2 },
    { x: x + w / 2 - pillW / 2, y: y + h - pillH / 2 } ].forEach(p => {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(p.x, p.y, pillW, pillH, 3) : ctx.rect(p.x, p.y, pillW, pillH);
    ctx.fill();
    ctx.stroke();
  });
  // Left & Right vertical pills
  [ { x: x - pillH / 2, y: y + h / 2 - pillW / 2 },
    { x: x + w - pillH / 2, y: y + h / 2 - pillW / 2 } ].forEach(p => {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(p.x, p.y, pillH, pillW, 3) : ctx.rect(p.x, p.y, pillH, pillW);
    ctx.fill();
    ctx.stroke();
  });

  // Floating rotation knob at bottom center (Canva style)
  const rotKnobY = y + h + 24;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h);
  ctx.lineTo(x + w / 2, rotKnobY);
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + w / 2, rotKnobY, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#8b5cf6';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();

  // If in Fill & Crop mode or crop active, draw rule-of-thirds framing grid & platform badge
  const isCropMode = (typeof studioAspectState !== 'undefined' && (studioAspectState.fit === 'cover' || studioAspectState.ratio !== '16:9'));
  if (isCropMode) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);

    // Rule of thirds vertical lines
    ctx.beginPath();
    ctx.moveTo(x + w / 3, y);
    ctx.lineTo(x + w / 3, y + h);
    ctx.moveTo(x + (2 * w) / 3, y);
    ctx.lineTo(x + (2 * w) / 3, y + h);
    // Rule of thirds horizontal lines
    ctx.moveTo(x, y + h / 3);
    ctx.lineTo(x + w, y + h / 3);
    ctx.moveTo(x, y + (2 * h) / 3);
    ctx.lineTo(x + w, y + (2 * h) / 3);
    ctx.stroke();
    ctx.setLineDash([]);

    // Sleek Canva-style Crop Framing Pill above the clip
    const badgeText = `\u2702 ${studioAspectState.ratio} Crop \u2022 Drag to Frame`;
    ctx.font = '600 11px Inter, sans-serif';
    const bW = ctx.measureText(badgeText).width + 18;
    const bH = 22;
    const bX = x + w / 2 - bW / 2;
    const bY = Math.max(12, y - 32);

    ctx.fillStyle = 'rgba(13, 17, 28, 0.92)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 10;
    if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 6);
    else ctx.rect(bX, bY, bW, bH);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#8b5cf6';
    ctx.lineWidth = 1.2;
    if (ctx.roundRect) ctx.roundRect(bX, bY, bW, bH, 6);
    else ctx.rect(bX, bY, bW, bH);
    ctx.stroke();

    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(badgeText, bX + 9, bY + 15);
    ctx.restore();
  }

  ctx.restore();
}

// Draw All Visual Layers Sorted by Z-Index (Layer Order: Send to Back / Bring to Front)
function drawSortedVisualLayers() {
  const activeItems = [];

  // 1. Active Video Clips
  timelineClips.video.forEach(c => {
    if (currentTime >= c.start && currentTime <= (c.start + c.duration)) {
      activeItems.push({ type: 'video', clip: c, zIndex: c.zIndex !== undefined ? c.zIndex : 10 });
    }
  });

  // 2. Active Chart / Infographic Clips
  (timelineClips.chart || []).forEach(c => {
    if (currentTime >= c.start && currentTime <= (c.start + c.duration)) {
      activeItems.push({ type: 'chart', clip: c, zIndex: c.zIndex !== undefined ? c.zIndex : 25 });
    }
  });

  // 2b. Active Statement / Quote Card Clips
  (timelineClips.quote || []).forEach(c => {
    if (currentTime >= c.start && currentTime <= (c.start + c.duration)) {
      activeItems.push({ type: 'quote', clip: c, zIndex: c.zIndex !== undefined ? c.zIndex : 28 });
    }
  });

  // 3. Active Image Clips
  timelineClips.image.forEach(c => {
    if (currentTime >= c.start && currentTime <= (c.start + c.duration)) {
      activeItems.push({ type: 'image', clip: c, zIndex: c.zIndex !== undefined ? c.zIndex : 20 });
    }
  });

  // 4. Active Text Clips
  const activeTexts = timelineClips.text.filter(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
  activeTexts.forEach(t => {
    activeItems.push({ type: 'text', clip: t, zIndex: t.zIndex !== undefined ? t.zIndex : 30 });
  });

  // Fallback: If no timeline visual clips are active, show preview media from library if chosen
  if (activeItems.length === 0 && activePreviewMedia) {
    activeItems.push({
      type: activePreviewMedia.isVideo ? 'video' : 'image',
      clip: { file: activePreviewMedia, start: 0, duration: duration, soundEnabled: true, volume: 100 },
      zIndex: 10
    });
  }

  // Sort ascending: lowest zIndex rendered first (in back), highest rendered last (in front)
  activeItems.sort((a, b) => a.zIndex - b.zIndex);

  activeItems.forEach(item => {
    if (item.type === 'image' && item.clip && item.clip.fxScene && window.tplFxDrawClip) {
      window.tplFxDrawClip(item.clip);
    } else if (item.type === 'video' || item.type === 'image' || item.type === 'chart') {
      drawMediaLayer(item.clip);
    } else if (item.type === 'quote') {
      drawQuoteCardLayer(item.clip);
    } else if (item.type === 'text') {
      drawTextLayer(item.clip);
    }
  });
}

// Master Render Loop
let lastFrameTime = performance.now();

function render(now) {
  const delta = (now - lastFrameTime) / 1000;
  lastFrameTime = now;

  if (isPlaying) {
    const speed = parseFloat(document.getElementById('playback-speed')?.value || '1');
    currentTime += delta * speed;
    if (currentTime > duration) {
      currentTime = 0;
      isPlaying = false;
      triggeredSFX.clear();
      const playBtn = document.getElementById('btn-play');
      if (playBtn) {
        playBtn.innerHTML = `
          <svg class="ui-icon" id="play-icon" viewBox="0 0 24 24" style="width:12px; height:12px; fill:#fff;"><path d="M8 5v14l11-7z"/></svg>
          <span>Play</span>
        `;
      }
      if (audioPlayer.src) audioPlayer.pause();
      if (!bgmPlayer.paused) bgmPlayer.pause();
    }
    syncAudioPlayback();

    // Trigger Procedural Sound Effects when playhead enters text animations
    timelineClips.text.forEach(t => {
      if (currentTime >= t.start && currentTime <= (t.start + 0.35)) {
        if (!triggeredSFX.has(t.id)) {
          if (t.sfx && t.sfx !== 'none') {
            playSFX(t.sfx, t.sfxVolume !== undefined ? t.sfxVolume : sfxVolume);
          }
          triggeredSFX.add(t.id);
        }
      }
    });

    // Trigger Punch / Loupe Zoom Sound Effect when playhead enters image zoom animation
    [...timelineClips.image, ...timelineClips.video].forEach(m => {
      if (m.zoomEffect) {
        const zoomTriggerTime = m.start + (m.zoomStartTime !== undefined ? m.zoomStartTime : 0.5);
        if (currentTime >= zoomTriggerTime && currentTime <= (zoomTriggerTime + 0.3)) {
          const sfxKey = `${m.id}-zoom`;
          if (!triggeredSFX.has(sfxKey)) {
            playSFX('snap_zoom', 0.6);
            triggeredSFX.add(sfxKey);
          }
        }
      }
      // Trigger Clip Transition Sound Effect precisely when entering transition boundary
      if (m.transition && m.transition !== 'none' && m.transitionSfx && m.transitionSfx !== 'none') {
        const tStart = m.start;
        if (currentTime >= tStart && currentTime <= (tStart + 0.35)) {
          const sfxKey = `${m.id}-transition`;
          if (!triggeredSFX.has(sfxKey)) {
            if (typeof playTransitionSfx === 'function') {
              playTransitionSfx(m.transitionSfx);
            }
            triggeredSFX.add(sfxKey);
          }
        }
      }
    });
  }

  try {
    // Clear & Stage Background Layer (evaluate background track clips at currentTime if present)
    const activeBgClip = (timelineClips.background || []).find(c => currentTime >= c.start && currentTime < (c.start + c.duration));
    const bgType = activeBgClip ? (activeBgClip.bgType || 'cyber_grid') : (fxState.stageBackground?.type || 'cyber_grid');
    const bgColor = activeBgClip ? (activeBgClip.bgColor || '#0a0b0e') : (fxState.stageBackground?.color || '#0a0b0e');

    if (bgType === 'none') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    } else if (bgType === 'solid_black') {
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgType === 'color') {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgType === 'vox_cream') {
      ctx.fillStyle = '#f4eedb';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgType === 'chroma_green') {
      ctx.fillStyle = '#00e676';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (bgType === 'matrix_rain') {
      ctx.fillStyle = '#040608';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      // Default cyber grid / dark studio
      ctx.fillStyle = bgColor || '#0a0b0e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (typeof topCustomizerState !== 'undefined' && topCustomizerState?.templateId === 'ponzi-minute7-documentary' && typeof window.PonziMinute7Opening?.drawToCanvas === 'function') {
      const pData = (typeof window.tplGetContextualData === 'function') ? window.tplGetContextualData('ponzi-minute7-documentary') : {};
      window.PonziMinute7Opening.drawToCanvas(ctx, canvas.width, canvas.height, currentTime, pData);
    }

    // 1. 3D Background Grid (when enabled and preset is cyber_grid)
    if (bgType === 'cyber_grid' && fxState.grid.enabled !== false) {
      drawPerspectiveGrid();
    }

    // 1.5. Matrix Digital Rain Background Stream
    const matrixActiveClip = (timelineClips.image || []).find(c => currentTime >= c.start && currentTime <= (c.start + c.duration) && c.matrixRain);
    if (bgType === 'matrix_rain' || matrixActiveClip) {
      const rainState = matrixActiveClip ? {
        matrixRainEnabled: matrixActiveClip.matrixRainEnabled !== false,
        matrixRainDensity: matrixActiveClip.matrixRainDensity || 16,
        matrixRainColor: matrixActiveClip.matrixRainColor || '#f59e0b',
        matrixRainSpeed: matrixActiveClip.matrixRainSpeed || 1.0,
        textColor: matrixActiveClip.textColor || '#f59e0b',
        titleColor: matrixActiveClip.titleColor || matrixActiveClip.textColor || '#f59e0b',
        decodeEnvPreset: matrixActiveClip.decodeEnvPreset || 'darkroom-dossier',
        decodeAnimStyle: matrixActiveClip.decodeAnimStyle || 'expanding-decode',
        decodeContainerStyle: matrixActiveClip.decodeContainerStyle || 'none',
        decodeSubContainer: !!matrixActiveClip.decodeSubContainer,
        decodeTextScale: matrixActiveClip.decodeTextScale || 1.0,
        decodeBoxScale: matrixActiveClip.decodeBoxScale || 1.0,
        decodeSubScale: matrixActiveClip.decodeSubScale || 1.0,
        matrixTypeSpeed: matrixActiveClip.matrixTypeSpeed || 1.3,
        mainText: matrixActiveClip.mainText || 'THE ILLUSION OF CHOICE',
        subText: matrixActiveClip.subText || 'EXHIBIT A Â· DECLASSIFIED',
        matrixColumns: matrixActiveClip._matrixColumns || (matrixActiveClip._matrixColumns = [])
      } : {
        matrixRainDensity: fxState.stageBackground?.density || 16,
        matrixRainColor: fxState.stageBackground?.rainColor || '#00ff41',
        matrixRainSpeed: fxState.stageBackground?.speed || 1.0,
        matrixColumns: fxState.stageBackground?._matrixColumns || (fxState.stageBackground._matrixColumns = [])
      };
      const nowTs = performance.now();
      const dt = (nowTs - (rainState._lastTs || nowTs)) / 1000;
      rainState._lastTs = nowTs;
      if (matrixActiveClip && matrixActiveClip.isTactical3D && typeof window.renderTacticalDeskCanvasFrame === 'function') {
        window.renderTacticalDeskCanvasFrame(ctx, canvas.width, canvas.height, Object.assign({}, rainState, { textVisible: false }), currentTime - matrixActiveClip.start, dt);
      } else {
        renderMatrixRainCanvasFrame(ctx, canvas.width, canvas.height, rainState, Math.min(0.1, dt || 0.016));
      }
    }

    // 2. Layer-Ordered Visual Elements (Media & Kinetic Text arranged by z-index)
    drawSortedVisualLayers();

    // 3. Mystery Silhouette Cutout
    if (fxState.silhouette.enabled) {
      drawSilhouetteOverlay();
    }

    // 4. Fire Particles / Atmosphere
    drawParticles();

    // 5. Active Marquee Drag Selection Overlay (when dragging area for Zoom or Loupe)
    if (isMarqueeDragging) {
      drawMarqueeSelectionOverlay();
    }

    // 5.5. Custom 2D/3D Motion Path Trajectory & Handles Overlay on Stage
    if (!isExporting && typeof drawStageMotionPathOverlay === 'function') {
      drawStageMotionPathOverlay(ctx);
    }
    if (isPlaying && typeof drawInspectorMotionPathPad === 'function' && selectedClip && selectedClip.clip && selectedClip.clip.motionPathEnabled) {
      drawInspectorMotionPathPad();
      drawInspectorMotionPathEasingGraph();
    }

    // 6. Freehand Drawing Ink Overlay (Multi-brush vector strokes)
    drawScreenInkOverlay(ctx);

    // 7. Transition Effect Overlay
    if (typeof applyTransitionEffect === 'function') {
      const allClips = [...(timelineClips.image || []), ...(timelineClips.video || [])].sort((a,b) => a.start - b.start);
      for (const clip of allClips) {
        if (!clip.transition || clip.transition === 'none') continue;
        const tDur = clip.transitionDuration || 0.5;
        const tStart = clip.start;
        const tEnd = tStart + tDur;
        if (currentTime >= tStart && currentTime <= tEnd) {
          const progress = (currentTime - tStart) / tDur;
          applyTransitionEffect(ctx, canvas.width, canvas.height, clip.transition, progress, clip);
          break;
        }
      }
    }

    updateUI();
    // Keep the on-canvas quote editor positioned/visible every frame (also when paused)
    if (typeof syncQuoteCardCanvasOverlay === 'function') syncQuoteCardCanvasOverlay();
  } catch (err) {
    console.error('[Magnates Render Error]', err);
  }

  requestAnimationFrame(render);
}


function syncAudioPlayback() {
  // Voiceover track sync (with J-Cut / L-Cut audio lead/lag transition pacing support)
  let activeVoice = timelineClips.voiceover.find(c => {
    const mode = c.cutPacingMode || 'sync';
    const off = (mode === 'j-cut' || mode === 'l-cut') ? (c.cutPacingOffset || 0.8) : 0;
    const effStart = mode === 'j-cut' ? Math.max(0, c.start - off) : c.start;
    const effEnd = mode === 'l-cut' ? (c.start + c.duration + off) : (c.start + c.duration);
    return currentTime >= effStart && currentTime <= effEnd;
  });
  // Also check if an active visual clip has a J-Cut or L-Cut pacing offset applied to underlying voiceover
  const activeVisualForPacing = [...(timelineClips.video || []), ...(timelineClips.image || [])].find(c => {
    if (!c.cutPacingMode || c.cutPacingMode === 'sync') return false;
    const off = c.cutPacingOffset || 0.8;
    const effStart = c.cutPacingMode === 'j-cut' ? Math.max(0, c.start - off) : c.start;
    const effEnd = c.cutPacingMode === 'l-cut' ? (c.start + c.duration + off) : (c.start + c.duration);
    return currentTime >= effStart && currentTime <= effEnd;
  });
  if (activeVoice) {
    if (audioPlayer.dataset.currentUrl !== activeVoice.file.url) {
      audioPlayer.dataset.currentUrl = activeVoice.file.url;
      audioPlayer.src = activeVoice.file.url;
    }
    const clipOffset = activeVoice.audioOffset || 0;
    const offset = Math.max(0, (currentTime - activeVoice.start) + clipOffset);
    if (audioPlayer.paused) audioPlayer.play().catch(() => {});
    if (Math.abs(audioPlayer.currentTime - offset) > 0.25) {
      audioPlayer.currentTime = offset;
    }
    let volMult = 1.0;
    const pacingClip = (activeVoice.cutPacingMode && activeVoice.cutPacingMode !== 'sync') ? activeVoice : activeVisualForPacing;
    if (pacingClip && pacingClip.cutPacingMode === 'j-cut') {
      const lead = pacingClip.cutPacingOffset || 0.8;
      if (currentTime < pacingClip.start && currentTime >= pacingClip.start - lead) {
        const p = Math.max(0, Math.min(1, (currentTime - (pacingClip.start - lead)) / lead));
        volMult = pacingClip.cutPacingCurve === 'constant-power' ? Math.sin(p * Math.PI * 0.5) : (pacingClip.cutPacingCurve === 's-curve' ? (p * p * (3 - 2 * p)) : p);
      }
    } else if (pacingClip && pacingClip.cutPacingMode === 'l-cut') {
      const trail = pacingClip.cutPacingOffset || 0.8;
      const cutEnd = pacingClip.start + pacingClip.duration;
      if (currentTime > cutEnd && currentTime <= cutEnd + trail) {
        const p = Math.max(0, Math.min(1, 1 - (currentTime - cutEnd) / trail));
        volMult = pacingClip.cutPacingCurve === 'constant-power' ? Math.sin(p * Math.PI * 0.5) : (pacingClip.cutPacingCurve === 's-curve' ? (p * p * (3 - 2 * p)) : p);
      }
    }
    audioPlayer.volume = Math.max(0, Math.min(1, ((activeVoice.volume !== undefined ? activeVoice.volume : 100) / 100) * volMult));
  } else {
    if (audioPlayer.src && !audioPlayer.paused) {
      audioPlayer.pause();
    }
  }

  // Background music track sync
  const activeMusic = timelineClips.music.find(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
  if (activeMusic) {
    if (bgmPlayer.dataset.currentUrl !== activeMusic.file.url) {
      bgmPlayer.dataset.currentUrl = activeMusic.file.url;
      bgmPlayer.src = activeMusic.file.url;
    }
    const offset = (currentTime - activeMusic.start) % (bgmPlayer.duration || 60);
    if (bgmPlayer.paused) bgmPlayer.play().catch(() => {});
    if (Math.abs(bgmPlayer.currentTime - offset) > 0.25) {
      bgmPlayer.currentTime = offset;
    }
    // Intelligent Audio Ducking: If voiceover is actively speaking, duck BGM by 65% for broadcast-quality clarity
    const baseBgmVol = (activeMusic.volume !== undefined ? activeMusic.volume : 40) / 100;
    const duckMultiplier = activeVoice ? 0.35 : 1.0;
    bgmPlayer.volume = Math.max(0, Math.min(1, baseBgmVol * duckMultiplier));
  } else {
    if (!bgmPlayer.paused) bgmPlayer.pause();
  }

  // Sync on-canvas interactive quote overlay if quote card is active
  if (typeof syncQuoteCardCanvasOverlay === 'function') {
    syncQuoteCardCanvasOverlay();
  }
}

function drawSilhouetteOverlay() {
  ctx.save();
  ctx.fillStyle = fxState.silhouette.color === 'white' ? 'rgba(230, 230, 235, 0.92)' : 'rgba(10, 10, 15, 0.95)';
  const rx = canvas.width - 280;
  const ry = canvas.height;
  ctx.beginPath();
  ctx.arc(rx, ry - 380, 50, 0, Math.PI * 2);
  ctx.ellipse(rx, ry - 180, 90, 160, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function formatTime(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function formatTimecode(sec) {
  if (isNaN(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  const ms = Math.floor((sec % 1) * 100).toString().padStart(2, '0');
  return `${m}:${s}.${ms}`;
}

function parseTimecode(val) {
  if (typeof val === 'number') return Math.max(0, val);
  if (!val || typeof val !== 'string') return 0;
  const clean = val.trim();
  if (clean.includes(':')) {
    const parts = clean.split(':');
    if (parts.length === 2) {
      const min = parseFloat(parts[0]) || 0;
      const sec = parseFloat(parts[1]) || 0;
      return Math.max(0, (min * 60) + sec);
    } else if (parts.length === 3) {
      const hrs = parseFloat(parts[0]) || 0;
      const min = parseFloat(parts[1]) || 0;
      const sec = parseFloat(parts[2]) || 0;
      return Math.max(0, (hrs * 3600) + (min * 60) + sec);
    }
  }
  const parsed = parseFloat(clean);
  return isNaN(parsed) ? 0 : Math.max(0, parsed);
}

function updateUI() {
  document.getElementById('timecode').textContent = `${formatTime(currentTime)}.${Math.floor((currentTime % 1) * 100).toString().padStart(2, '0')}`;
  const playhead = document.getElementById('playhead');
  playhead.style.left = `${currentTime * pps}px`;

  // Synchronize Main Studio YouTube-Style Floating HUD
  const studioHudTime = document.getElementById('studio-hud-timecode');
  if (studioHudTime) {
    const curM = Math.floor(currentTime / 60);
    const curS = Math.floor(currentTime % 60).toString().padStart(2, '0');
    const totM = Math.floor((duration || 0) / 60);
    const totS = Math.floor((duration || 0) % 60).toString().padStart(2, '0');
    studioHudTime.textContent = `${curM}:${curS} / ${totM}:${totS}`;
  }
  const studioHudScrubberFill = document.getElementById('studio-hud-scrubber-fill');
  if (studioHudScrubberFill && duration > 0) {
    const pct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
    studioHudScrubberFill.style.width = `${pct}%`;
  }
  const iconPlay = document.getElementById('studio-hud-icon-play');
  const iconPause = document.getElementById('studio-hud-icon-pause');
  if (iconPlay && iconPause) {
    iconPlay.style.display = isPlaying ? 'none' : 'block';
    iconPause.style.display = isPlaying ? 'block' : 'none';
  }

  // Update card progression bar under indicated file
  if (activeMediaFile && duration > 0) {
    const progId = `prog-${encodeURIComponent(activeMediaFile.name).replace(/[^a-zA-Z0-9]/g, '_')}`;
    const progEl = document.getElementById(progId);
    if (progEl) {
      const pct = Math.min(100, Math.max(0, (currentTime / duration) * 100));
      progEl.style.width = `${pct}%`;
    }
  }
}

// Load Media from Backend
let activeMediaFile = null;

async function loadMediaLibrary() {
  const listEl = document.getElementById('media-list');
  try {
    const res = await fetch('/api/media');
    if (!res.ok) throw new Error('Failed to fetch media');
    const data = await res.json();
    mediaFiles = data.files || [];
    renderMediaList(currentFilter);
  } catch (err) {
    listEl.innerHTML = `<div style="padding:10px; color:#ff8888; font-size:12px;">Waiting for connection... Use Upload button above.</div>`;
  }
}

function renderMediaList(filter) {
  const list = document.getElementById('media-list');
  list.innerHTML = '';

  const filtered = mediaFiles.filter(item => {
    if (filter === 'audio') return item.isAudio;
    if (filter === 'video') return item.isVideo;
    if (filter === 'images') return item.isImage;
    return true;
  });

  if (filtered.length === 0) {
    list.innerHTML = `<div style="padding:14px; text-align:center; color:#888; font-size:12px;">No files found. Click "Upload Files" above to add audio, videos, or images!</div>`;
    return;
  }

  filtered.forEach(file => {
    const el = document.createElement('div');
    el.className = 'media-item';
    el.setAttribute('draggable', 'true');

    let thumbHtml = '';
    if (file.isImage) {
      thumbHtml = `<img src="${file.url}" class="media-thumb" alt="preview">`;
    } else if (file.isVideo) {
      thumbHtml = `<video src="${file.url}#t=0.5" class="media-thumb" muted preload="metadata"></video>`;
    } else {
      thumbHtml = `<div class="media-thumb audio-thumb">
        <span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span>
      </div>`;
    }

    let actionBtnHtml = '';
    if (file.isAudio || file.isVideo) {
      actionBtnHtml = `<button class="preview-play-btn" title="Play">
        <svg class="ui-icon" viewBox="0 0 24 24" style="width:10px; height:10px; fill:currentColor;"><path d="M8 5v14l11-7z"/></svg>
      </button>`;
    }

    el.innerHTML = `
      ${thumbHtml}
      <div class="media-item-info">
        <div class="media-item-name" title="${file.name}">${file.name}</div>
        <div class="media-item-sub">${(file.size / (1024 * 1024)).toFixed(1)} MB</div>
      </div>
      ${actionBtnHtml}
      <div class="media-item-progress" id="prog-${encodeURIComponent(file.name).replace(/[^a-zA-Z0-9]/g, '_')}"></div>
    `;

    el.addEventListener('click', (e) => {
      if (e.target.classList.contains('preview-play-btn')) return;
      activeMediaFile = file;
      document.querySelectorAll('.media-item').forEach(m => m.classList.remove('is-active'));
      el.classList.add('is-active');

      if (file.isImage || file.isVideo) {
        activePreviewMedia = file;
      }

      let targetTrack = 'image';
      if (file.isVideo) targetTrack = 'video';
      else if (file.isAudio) targetTrack = 'voiceover';

      addClipToTimeline(targetTrack, file, currentTime, file.duration || (file.isAudio ? 25 : 6));
    });

    const playBtn = el.querySelector('.preview-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (file.isAudio) {
          if (audioPlayer.dataset.currentUrl === file.url && !audioPlayer.paused) {
            audioPlayer.pause();
          } else {
            audioPlayer.dataset.currentUrl = file.url;
            audioPlayer.src = file.url;
            audioPlayer.play().catch(() => {});
          }
        }
      });
    }

    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('application/json', JSON.stringify(file));
      e.dataTransfer.setData('text/plain', file.name);
      e.dataTransfer.effectAllowed = 'copy';
    });

    list.appendChild(el);
  });
}

// Video Filmstrip Generator
const filmstripCache = new Map();
const chartFilmstripCache = new Map();

function generateChartFilmstrip(clip, containerEl) {
  const cacheKey = `${clip.id}_${clip.duration}_${JSON.stringify(clip.chartConfig)}`;
  if (chartFilmstripCache.has(cacheKey)) {
    renderFramesToContainer(chartFilmstripCache.get(cacheKey), containerEl);
    return;
  }

  const numFrames = 18;
  const frames = [];
  const offCanvas = document.createElement('canvas');
  offCanvas.width = 160;
  offCanvas.height = 90;
  const offCtx = offCanvas.getContext('2d');

  const totalDur = clip.duration || 6;
  const animDur = clip.chartConfig?.drawDuration || 1.8;

  // Render authentic chronological animation frames for the chart filmstrip
  for (let i = 0; i < numFrames; i++) {
    const frameT = (i / (numFrames - 1 || 1)) * totalDur;
    offCtx.clearRect(0, 0, 160, 90);

    // Save current time and mock currentTime for preview extraction
    const originalTime = currentTime;
    currentTime = clip.start + frameT;

    // Draw authentic infographic chart onto frame thumbnail
    drawInfographicChart(offCtx, clip, 0, 0, 160, 90);

    currentTime = originalTime;
    frames.push(offCanvas.toDataURL('image/jpeg', 0.8));
  }

  chartFilmstripCache.set(cacheKey, frames);
  renderFramesToContainer(frames, containerEl);
}

function generateFilmstrip(videoUrl, clipDuration, containerEl) {
  if (filmstripCache.has(videoUrl)) {
    renderFramesToContainer(filmstripCache.get(videoUrl), containerEl);
    return;
  }

  const v = document.createElement('video');
  v.src = videoUrl;
  v.muted = true;
  v.crossOrigin = 'anonymous';

  v.onloadedmetadata = async () => {
    const totalDuration = v.duration || clipDuration || 10;
    const numFrames = 24;
    const frames = [];

    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = 160;
    offscreenCanvas.height = 90;
    const octx = offscreenCanvas.getContext('2d');

    for (let i = 0; i < numFrames; i++) {
      const seekTime = Math.min(totalDuration - 0.05, (i / (numFrames - 1 || 1)) * totalDuration);
      v.currentTime = seekTime;
      await new Promise(res => {
        const onSeeked = () => {
          v.removeEventListener('seeked', onSeeked);
          octx.drawImage(v, 0, 0, 160, 90);
          frames.push(offscreenCanvas.toDataURL('image/jpeg', 0.6));
          res();
        };
        v.addEventListener('seeked', onSeeked);
      });
    }

    filmstripCache.set(videoUrl, frames);
    renderFramesToContainer(frames, containerEl);
  };
}

function renderFramesToContainer(frames, containerEl) {
  if (!containerEl || !frames || frames.length === 0) return;
  containerEl.innerHTML = '';
  // Repeat frames proportionally to clip length to create continuous filmstrip
  const clipWidth = containerEl.parentElement?.offsetWidth || (frames.length * 60);
  const frameWidthPx = 60;
  const totalFramesNeeded = Math.max(frames.length, Math.ceil(clipWidth / frameWidthPx));
  for (let i = 0; i < totalFramesNeeded; i++) {
    const frameIndex = i % frames.length;
    const img = document.createElement('img');
    img.src = frames[frameIndex];
    img.className = 'filmstrip-frame';
    img.draggable = false;
    containerEl.appendChild(img);
  }
}

// Audio Waveform Generator and Cache
const audioBufferCache = new Map();
const waveformPointsCache = new Map();

async function getAudioBufferForUrl(url) {
  if (audioBufferCache.has(url)) {
    return audioBufferCache.get(url);
  }
  try {
    const res = await fetch(url);
    const arrayBuf = await res.arrayBuffer();
    const ctx = getAudioContext() || new (window.AudioContext || window.webkitAudioContext)();
    const audioBuf = await ctx.decodeAudioData(arrayBuf);
    audioBufferCache.set(url, audioBuf);
    return audioBuf;
  } catch (err) {
    console.warn('[Magnates Audio] Could not decode audio buffer:', err);
    return null;
  }
}

async function renderAudioClipWaveform(clip, canvasEl) {
  if (!canvasEl || !clip || !clip.file?.url) return;
  const audioBuf = await getAudioBufferForUrl(clip.file.url);
  if (!audioBuf) return;

  const w = canvasEl.offsetWidth || 150;
  const h = canvasEl.offsetHeight || 38;
  canvasEl.width = w * window.devicePixelRatio;
  canvasEl.height = h * window.devicePixelRatio;

  const ctx = canvasEl.getContext('2d');
  ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  ctx.clearRect(0, 0, w, h);

  const rawData = audioBuf.getChannelData(0);
  const totalDuration = audioBuf.duration || clip.duration;
  const offset = clip.audioOffset || 0;
  const startSample = Math.floor((offset / totalDuration) * rawData.length);
  const endSample = Math.min(rawData.length, Math.floor(((offset + clip.duration) / totalDuration) * rawData.length));
  const clipSamples = endSample - startSample;
  if (clipSamples <= 0) return;

  const bars = Math.max(10, Math.floor(w / 3));
  const step = Math.floor(clipSamples / bars);

  ctx.fillStyle = clip.track === 'voiceover' ? 'rgba(42, 222, 137, 0.7)' : 'rgba(255, 208, 0, 0.7)';
  const centerY = h / 2;

  for (let i = 0; i < bars; i++) {
    const s = startSample + (i * step);
    let max = 0;
    for (let j = 0; j < step && (s + j) < endSample; j += Math.max(1, Math.floor(step / 10))) {
      const val = Math.abs(rawData[s + j]);
      if (val > max) max = val;
    }
    const barHeight = Math.max(2, max * (h - 6));
    const x = (i / bars) * w;
    ctx.fillRect(x, centerY - barHeight / 2, 2, barHeight);
  }
}

// Add Clip to specific Timeline Track
function addClipToTimeline(trackType, fileOrData, startSec, clipDuration = 6) {
  const clipId = `clip-${trackType}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  
  // Default layer arrangement & zIndex
  let defaultZ = 10;
  let defaultLayer = 'back';
  if (trackType === 'text') {
    defaultZ = 30;
    defaultLayer = 'front';
  } else if (trackType === 'image') {
    defaultZ = 20;
    defaultLayer = 'back';
  }

  const clip = {
    id: clipId,
    track: trackType,
    start: Math.max(0, startSec),
    duration: Math.max(1, clipDuration),
    file: fileOrData,
    soundEnabled: true,
    volume: 100,
    text: fileOrData?.text,
    highlight: fileOrData?.highlight,
    fontFamily: fileOrData?.fontFamily || "'Inter', sans-serif",
    fontSize: fileOrData?.fontSize || 64,
    textColor: fileOrData?.textColor || '#ffffff',
    highlightColor: fileOrData?.highlightColor || '#ff334b',
    anim: fileOrData?.anim || 'pop',
    sfx: fileOrData?.sfx || 'whoosh',
    position: fileOrData?.position || 'center',
    zIndex: fileOrData?.zIndex !== undefined ? fileOrData.zIndex : defaultZ,
    layerOrder: fileOrData?.layerOrder || defaultLayer
  };

  if (!timelineClips[trackType]) {
    timelineClips[trackType] = [];
  }
  timelineClips[trackType].push(clip);

  if (trackType === 'voiceover') {
    audioPlayer.src = clip.file.url;
    audioPlayer.load();
    audioPlayer.onloadedmetadata = () => {
      duration = Math.max(duration, audioPlayer.duration || 60);
      clip.duration = audioPlayer.duration || clip.duration;
      renderAllTimelineTracks();
      const durBadge = document.getElementById('duration-badge');
      if (durBadge) durBadge.textContent = `00:00 / ${formatTime(duration)}`;
    };
  } else if (trackType === 'music') {
    bgmPlayer.src = clip.file.url;
    bgmPlayer.load();
  }

  selectClip(clip, trackType);
  renderAllTimelineTracks();
  if (trackType === 'text') renderAllTextsOverview();
  return clip;
}

// Effect Selection & Inspector Synchronization
function selectEffect(clip, trackType, effectType, effectIndex = 0) {
  selectedEffectId = { clipId: clip.id, trackType, effectType, effectIndex };
  selectedClip = { clip, trackType };

  // Make sure inspector sidebar is opened
  if (typeof isRightSidebarOpen !== 'undefined' && !isRightSidebarOpen) {
    toggleRightSidebar(true);
  }

  // Deselect generic clip blocks
  document.querySelectorAll('.clip-block').forEach(b => b.classList.remove('is-selected'));
  const clipEl = document.getElementById(clip.id);
  if (clipEl) clipEl.classList.add('is-selected');

  // Highlight active effect bar
  document.querySelectorAll('.clip-fx-bar').forEach(b => b.classList.remove('is-selected-fx'));
  const activeFxBar = clipEl?.querySelector(`.clip-fx-bar[data-fx-type="${effectType}"][data-fx-index="${effectIndex}"]`) ||
                      clipEl?.querySelector(`.clip-fx-bar.${effectType}`);
  if (activeFxBar) activeFxBar.classList.add('is-selected-fx');

  // Hide generic clip inspector & text editor; show effect inspector
  const clipInspector = document.getElementById('card-clip-inspector');
  const textEditor = document.getElementById('card-text-editor');
  const chartInspector = document.getElementById('card-chart-inspector');
  const fxInspector = document.getElementById('card-effect-inspector');

  if (clipInspector) clipInspector.style.display = 'none';
  if (textEditor) textEditor.style.display = 'none';
  if (chartInspector) chartInspector.style.display = 'none';

  if (fxInspector) {
    fxInspector.style.display = 'block';
    fxInspector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  syncEffectInspectorControls();
}

function applyEffectTimingChange(clip, fxType, fxIndex, newOffset, newDur) {
  const safeOffset = Math.max(0, Math.min(clip.duration - 0.2, newOffset));
  const safeDur = Math.max(0.1, Math.min(clip.duration - safeOffset, newDur));

  if (fxType === 'zoom') {
    clip.zoomStartTime = safeOffset;
    clip.zoomDuration = safeDur;
  } else if (fxType === 'docFocus') {
    clip.docFocusStartTime = safeOffset;
    clip.docFocusDuration = safeDur;
    if (Array.isArray(clip.spotlights) && clip.spotlights.length > 0) {
      const sp = clip.spotlights[fxIndex] || clip.spotlights[0];
      if (sp) {
        sp.startTime = safeOffset;
        sp.duration = safeDur;
      }
    }
  } else if (fxType === 'highlight') {
    if (clip.highlights && clip.highlights.length > 0) {
      const hl = clip.highlights[fxIndex] || clip.highlights[0];
      if (hl) {
        hl.startTime = safeOffset;
        hl.duration = safeDur;
      }
    }
  } else if (fxType === 'scroll') {
    clip.docScrollLinger = safeOffset;
    clip.docScrollSpeed = safeDur;
  }
}

function syncEffectInspectorControls() {
  if (!selectedEffectId || !selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  const { effectType, effectIndex } = selectedEffectId;

  // Parent clip indicator
  const parentNameEl = document.getElementById('effect-parent-clip-name');
  if (parentNameEl) {
    parentNameEl.textContent = clip.name || clip.file?.name || 'Clip';
  }

  // Badge label
  const badgeEl = document.getElementById('effect-inspector-badge');
  const zoomControls = document.getElementById('effect-zoom-specific-controls');

  let currentOffset = 0;
  let currentDuration = 1.0;
  let labelText = 'Effect';

  if (effectType === 'zoom') {
    currentOffset = clip.zoomStartTime !== undefined ? clip.zoomStartTime : 0.5;
    currentDuration = clip.zoomDuration || Math.max(0.4, clip.duration - currentOffset);
    labelText = clip.zoomEffect === 'snap' ? 'Punch Zoom' : 'Loupe Callout';
    if (zoomControls) zoomControls.style.display = 'block';

    const scaleSlider = document.getElementById('effect-zoom-scale-slider');
    const scaleVal = document.getElementById('effect-zoom-scale-val');
    const curScale = clip.zoomScale || 2.2;
    if (scaleSlider) scaleSlider.value = Math.round(curScale * 10);
    if (scaleVal) scaleVal.textContent = `${curScale.toFixed(1)}x`;
  } else {
    if (zoomControls) zoomControls.style.display = 'none';

    if (effectType === 'docFocus') {
      currentOffset = clip.docFocusStartTime !== undefined ? clip.docFocusStartTime : 0.4;
      currentDuration = (clip.docFocusDuration && clip.docFocusDuration > 0) ? clip.docFocusDuration : Math.max(0.2, clip.duration - currentOffset);
      labelText = clip.docStyle !== 'dark' ? 'Whiteout Focus' : 'Spotlight Focus';
    } else if (effectType === 'highlight') {
      const hl = (clip.highlights && clip.highlights[effectIndex]) ? clip.highlights[effectIndex] : (clip.highlights?.[0]);
      currentOffset = hl?.startTime !== undefined ? hl.startTime : 0.7;
      currentDuration = hl?.duration || 0.6;
      labelText = `Highlight #${effectIndex + 1}`;
    } else if (effectType === 'scroll') {
      currentOffset = clip.docScrollLinger !== undefined ? clip.docScrollLinger : 1.0;
      currentDuration = clip.docScrollSpeed !== undefined ? clip.docScrollSpeed : 3.0;
      labelText = 'Camera Scroll';
    } else if (effectType === 'motionBlur') {
      currentOffset = 0;
      currentDuration = clip.duration;
      labelText = 'Motion Blur';
    }
  }

  if (badgeEl) badgeEl.textContent = labelText;

  // Sliders and Stepper Values
  const startSlider = document.getElementById('effect-start-slider');
  const startVal = document.getElementById('effect-start-val');
  if (startSlider) {
    startSlider.max = Math.max(10, Math.round(clip.duration * 10));
    startSlider.value = Math.round(currentOffset * 10);
  }
  if (startVal) startVal.textContent = `${currentOffset.toFixed(2)}s`;

  const durSlider = document.getElementById('effect-dur-slider');
  const durVal = document.getElementById('effect-dur-val');
  if (durSlider) {
    durSlider.max = Math.max(10, Math.round(clip.duration * 10));
    durSlider.value = Math.round(currentDuration * 10);
  }
  if (durVal) durVal.textContent = `${currentDuration.toFixed(2)}s`;

  // Easing curve selector
  const easingSelect = document.getElementById('effect-easing-select');
  if (easingSelect) {
    easingSelect.value = clip.zoomEasing || 'easeOutCubic';
  }
}

// Render all clips onto timeline DOM
function renderAllTimelineTracks() {
  const trackMap = {
    text: document.getElementById('content-text'),
    chart: document.getElementById('content-chart'),
    image: document.getElementById('content-image'),
    video: document.getElementById('content-video'),
    voiceover: document.getElementById('content-audio'),
    music: document.getElementById('content-music'),
    background: document.getElementById('content-background')
  };

  // Synchronize timeline body mode class and label text
  const timelineBodyEl = document.getElementById('timeline-body');
  const timelineContainerEl = document.querySelector('.timeline-container');
  if (timelineBodyEl) {
    timelineBodyEl.classList.toggle('consolidated-storyline-mode', timelineViewMode === 'consolidated');
  }
  if (timelineContainerEl) {
    timelineContainerEl.classList.toggle('storyline-mode', timelineViewMode === 'consolidated');
  }

  // In Canva, the "Add audio" button lives in the audio slot; when audio clips exist, they sit right there and the empty button hides
  const canvaAddAudioStrip = document.getElementById('canva-add-audio-strip');
  const hasAudioClips = ((timelineClips.voiceover?.length || 0) + (timelineClips.music?.length || 0)) > 0;
  if (canvaAddAudioStrip) {
    if (timelineViewMode === 'consolidated') {
      canvaAddAudioStrip.style.display = hasAudioClips ? 'none' : 'block';
    } else {
      canvaAddAudioStrip.style.display = 'block';
    }
  }
  const mainTrackLabelText = document.querySelector('.timeline-label-col .track-label[data-track-type="image"] .track-title-wrap');
  if (mainTrackLabelText) {
    if (timelineViewMode === 'consolidated') {
      mainTrackLabelText.innerHTML = `
        <svg class="ui-icon" viewBox="0 0 24 24" style="color: #00f0ff;"><path d="M19 4H5c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H5V6h14v12z"/></svg>
        <span>Storyline</span>
      `;
    } else {
      mainTrackLabelText.innerHTML = `
        <svg class="ui-icon" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>
        <span>Images</span>
      `;
    }
  }

  Object.keys(trackMap).forEach(type => {
    const container = trackMap[type];
    if (!container) return;
    container.innerHTML = '';

    // In consolidated mode, visual clips (charts, quotes, images, videos) are unified on the primary storyline track ('image')
    // Background track is hidden and does not appear on Storyline
    let clips = [];
    if (timelineViewMode === 'consolidated') {
      if (type === 'image') {
        clips = [
          ...(timelineClips.image || []),
          ...(timelineClips.video || []),
          ...(timelineClips.chart || []),
          ...(timelineClips.quote || [])
        ];
      } else if (type === 'chart' || type === 'video' || type === 'background') {
        clips = []; // Hidden; unified on primary storyline track or hidden on storyline
      } else {
        clips = timelineClips[type] || [];
      }
    } else {
      clips = (type === 'chart' ? [...(timelineClips.chart || []), ...(timelineClips.quote || [])] : (timelineClips[type] || []));
    }
    clips.forEach(clip => {
      const actualTrackType = clip.isQuoteCard ? 'quote' : (clip.chartConfig ? 'chart' : (clip.file?.isVideo ? 'video' : type));
      const block = document.createElement('div');
      block.className = `clip-block ${actualTrackType}`;
      block.id = clip.id;
      if (selectedClip && selectedClip.clip.id === clip.id) block.classList.add('is-selected');

      const leftPx = clip.start * pps;
      const widthPx = clip.duration * pps;
      block.style.left = `${leftPx}px`;
      block.style.width = `${widthPx}px`;

      let iconSvg = '';
      if (clip.isQuoteCard || type === 'quote') {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24" style="color: #ff334b;"><path fill="currentColor" d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z"/></svg>`;
      } else if (clip.chartConfig) {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24" style="color: #00f0ff;"><path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/></svg>`;
      } else if (clip.isIconSticker) {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24" style="color: #ffd000;"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>`;
      } else if (clip.drawingStrokes) {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24" style="color: #ff334b;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>`;
      } else if (type === 'image') {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>`;
      } else if (type === 'video') {
        const audioBadge = clip.soundEnabled
          ? `<svg class="clip-icon" viewBox="0 0 24 24" style="width:10px;height:10px;margin-left:2px;"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>`
          : `<svg class="clip-icon" viewBox="0 0 24 24" style="width:10px;height:10px;margin-left:2px;opacity:0.6;"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg>`;
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>${audioBadge}`;
      } else if (type === 'voiceover') {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/></svg>`;
      } else if (type === 'music') {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;
      } else if (type === 'text') {
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24"><path d="M5 4v3h5.5v12h3V7H19V4H5z"/></svg>`;
      } else if (type === 'background') {
        const bgLabels = { cyber_grid: 'Cyber Grid', solid_black: 'Solid Black', none: 'Transparent', color: 'Solid Tint', vox_cream: 'Vox Cream' };
        const bgLabel = bgLabels[clip.bgType] || clip.bgType || 'Background';
        iconSvg = `<svg class="clip-icon" viewBox="0 0 24 24" style="color:#7c6fff;"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/></svg>`;
        // Apply bg-type-specific inline style for the block (set below)
        block.dataset.bgType = clip.bgType || 'cyber_grid';
      }

      const label = type === 'background'
        ? (() => { const m = { cyber_grid: 'Cyber Grid', solid_black: 'Solid Black', none: 'Transparent', color: 'Solid Tint', vox_cream: 'Vox Cream' }; return m[clip.bgType] || clip.bgType || 'Background'; })()
        : (clip.speakerTitle ? `"${clip.quoteText?.slice(0, 18) || 'Quote'}..." - ${clip.speakerTitle}` : (clip.file?.name || clip.text || 'Clip'));

      // Thumbnail, repeating filmstrip and scrim overlay
      if (type === 'image' && clip.file?.url) {
        const filmstripEl = document.createElement('div');
        filmstripEl.className = 'clip-image-filmstrip';
        filmstripEl.style.backgroundImage = `url("${clip.file.url}")`;
        filmstripEl.style.backgroundRepeat = 'repeat-x';
        filmstripEl.style.backgroundSize = 'auto 100%';
        block.appendChild(filmstripEl);

        const scrimEl = document.createElement('div');
        scrimEl.className = 'clip-scrim-overlay';
        block.appendChild(scrimEl);
      } else if (type === 'video' && clip.file?.url) {
        const filmstripEl = document.createElement('div');
        filmstripEl.className = 'clip-filmstrip';
        // Set fallback thumbnail or poster if available
        if (clip.file?.thumbnail || clip.file?.url) {
          filmstripEl.style.backgroundImage = `url("${clip.file.thumbnail || clip.file.url}")`;
          filmstripEl.style.backgroundRepeat = 'repeat-x';
          filmstripEl.style.backgroundSize = 'auto 100%';
        }
        block.appendChild(filmstripEl);
        generateFilmstrip(clip.file.url, clip.duration, filmstripEl);

        const scrimEl = document.createElement('div');
        scrimEl.className = 'clip-scrim-overlay';
        block.appendChild(scrimEl);
      } else if (clip.chartConfig || type === 'chart') {
        // Continuous Frame-by-Frame Filmstrip matching exact on-screen animation & effects
        const filmstripEl = document.createElement('div');
        filmstripEl.className = 'clip-filmstrip';
        block.appendChild(filmstripEl);
        generateChartFilmstrip(clip, filmstripEl);

        const scrimEl = document.createElement('div');
        scrimEl.className = 'clip-scrim-overlay';
        block.appendChild(scrimEl);
      }

      // Thumbnail badge on left edge (only for non-filmstrip visual blocks if any)
      let thumbBadgeHtml = '';

      // Left & Right Resize Handles for the clip
      const handleLeft = document.createElement('div');
      handleLeft.className = 'clip-handle clip-handle-left';

      const handleRight = document.createElement('div');
      handleRight.className = 'clip-handle clip-handle-right';

      // Title row content wrapper (separated from effect subtrack)
      const contentEl = document.createElement('div');
      contentEl.className = 'clip-block-content';

      // For pure visual filmstrip clips (image/video/charts), keep visual strip completely clean with no blocking text
      const isFilmstripClip = (type === 'image' || type === 'video') && clip.file?.url;
      const isChartClip = !!(clip.chartConfig || type === 'chart');

      // Responsive density: if width < 80px, show compact representation
      const isCompact = widthPx < 80;
      if (isFilmstripClip || isChartClip) {
        // Pristine filmstrip: title text is completely removed from on top of the filmstrip frames
        contentEl.innerHTML = '';
      } else {
        contentEl.innerHTML = `${iconSvg} <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">${label}</span>`;
      }

      // Effect subtrack overlay container (positioned over actual temporal span)
      const fxTracksEl = document.createElement('div');
      fxTracksEl.className = 'clip-fx-tracks';

      // Helper to add interactive effect bar with drag-handles & responsive density
      const addEffectBar = (fxType, fxIndex, fxLabel, fxIcon, startOffset, fxDuration, cssClass) => {
        const bar = document.createElement('div');
        bar.className = `clip-fx-bar ${cssClass}`;
        bar.dataset.fxType = fxType;
        bar.dataset.fxIndex = fxIndex;
        const isFxSelected = selectedEffectId && selectedEffectId.clipId === clip.id && selectedEffectId.effectType === fxType && selectedEffectId.effectIndex === fxIndex;
        if (isFxSelected) bar.classList.add('is-selected-fx');

        const leftPct = Math.min(100, Math.max(0, (startOffset / clip.duration) * 100));
        const widthPct = Math.min(100 - leftPct, Math.max(8, (fxDuration / clip.duration) * 100));
        bar.style.left = `${leftPct}%`;
        bar.style.width = `${widthPct}%`;

        // Responsive density: if clip < 80px or bar width < 38px, collapse label to icon
        const showIconOnly = isCompact || (widthPct / 100 * widthPx) < 45;
        bar.innerHTML = `
          <div class="clip-fx-handle clip-fx-handle-left" title="Drag to adjust effect start"></div>
          <span class="clip-fx-bar-label" style="display:inline-flex; align-items:center; gap:3px;">${fxIcon} <span>${showIconOnly ? '' : fxLabel}</span></span>
          <div class="clip-fx-handle clip-fx-handle-right" title="Drag to adjust effect duration"></div>
        `;

        // Click effect bar -> select effect & open Effect Settings panel
        bar.addEventListener('click', (e) => {
          e.stopPropagation();
          selectEffect(clip, type, fxType, fxIndex);
        });

        // Left Drag Handle (trim effect start offset)
        const leftHandle = bar.querySelector('.clip-fx-handle-left');
        leftHandle.addEventListener('mousedown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          selectEffect(clip, type, fxType, fxIndex);
          const startX = e.clientX;
          const initialOffset = startOffset;
          const initialDur = fxDuration;

          const onMove = (moveEvt) => {
            const deltaSec = (moveEvt.clientX - startX) / pps;
            let newOffset = Math.max(0, Math.min(clip.duration - 0.2, initialOffset + deltaSec));
            let newDur = Math.max(0.2, initialDur - (newOffset - initialOffset));
            if (newOffset + newDur > clip.duration) newDur = clip.duration - newOffset;

            applyEffectTimingChange(clip, fxType, fxIndex, newOffset, newDur);
            renderAllTimelineTracks();
            syncEffectInspectorControls();
          };

          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            recordState(`Adjust ${fxLabel} Duration`);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        });

        // Right Drag Handle (adjust effect duration)
        const rightHandle = bar.querySelector('.clip-fx-handle-right');
        rightHandle.addEventListener('mousedown', (e) => {
          e.stopPropagation();
          e.preventDefault();
          selectEffect(clip, type, fxType, fxIndex);
          const startX = e.clientX;
          const initialDur = fxDuration;

          const onMove = (moveEvt) => {
            const deltaSec = (moveEvt.clientX - startX) / pps;
            let newDur = Math.max(0.2, Math.min(clip.duration - startOffset, initialDur + deltaSec));

            applyEffectTimingChange(clip, fxType, fxIndex, startOffset, newDur);
            renderAllTimelineTracks();
            syncEffectInspectorControls();
          };

          const onUp = () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
            recordState(`Adjust ${fxLabel} Duration`);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        });

        fxTracksEl.appendChild(bar);
      };

      // 1. Zoom effect sub-bar
      if (clip.zoomEffect) {
        const zmStart = clip.zoomStartTime !== undefined ? clip.zoomStartTime : 0.5;
        const zmDur = clip.zoomDuration || Math.max(0.4, clip.duration - zmStart);
        const zmLabel = clip.zoomEffect === 'snap' ? 'Punch Zoom' : 'Loupe';
        const zmIcon = '<svg viewBox="0 0 24 24" style="width:10px;height:10px;fill:currentColor;"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/></svg>';
        addEffectBar('zoom', 0, zmLabel, zmIcon, zmStart, zmDur, 'zoom');
      }

      // 2. Whiteout / Spotlight sub-bar
      if (clip.docFocus) {
        const fIn = clip.docFocusStartTime !== undefined ? clip.docFocusStartTime : 0.4;
        const fDur = (clip.docFocusDuration && clip.docFocusDuration > 0) ? clip.docFocusDuration : Math.max(0.2, clip.duration - fIn);
        const fLabel = clip.docStyle !== 'dark' ? 'Whiteout' : 'Spotlight';
        const fIcon = clip.docStyle !== 'dark'
          ? '<svg viewBox="0 0 24 24" style="width:10px;height:10px;fill:none;stroke:currentColor;stroke-width:2;"><circle cx="12" cy="12" r="9"/></svg>'
          : '<svg viewBox="0 0 24 24" style="width:10px;height:10px;fill:currentColor;"><circle cx="12" cy="12" r="9"/></svg>';
        addEffectBar('docFocus', 0, fLabel, fIcon, fIn, fDur, clip.docStyle !== 'dark' ? 'whiteout' : 'spotlight');
      }

      // 3. Highlight sub-bar
      if (clip.highlights && clip.highlights.length > 0) {
        const hlStart = clip.highlights[0].startTime !== undefined ? clip.highlights[0].startTime : 0.7;
        const hlDur = clip.highlights.reduce((acc, h) => acc + (h.duration || 0.6), 0);
        const hlIcon = '<svg viewBox="0 0 24 24" style="width:10px;height:10px;fill:currentColor;"><path d="M16.5 4.5l3 3L7.5 19.5 4 20l.5-3.5L16.5 4.5z"/></svg>';
        addEffectBar('highlight', 0, `${clip.highlights.length} HL`, hlIcon, hlStart, hlDur, 'highlight');
      }

      // 4. Scroll sub-bar
      if (clip.docScroll) {
        const scLinger = clip.docScrollLinger !== undefined ? clip.docScrollLinger : 1.0;
        const scSpeed = clip.docScrollSpeed !== undefined ? clip.docScrollSpeed : 3.0;
        const scIcon = '<svg viewBox="0 0 24 24" style="width:10px;height:10px;fill:currentColor;"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>';
        addEffectBar('scroll', 0, 'Scroll', scIcon, scLinger, scSpeed, 'scroll');
      }

      // 5. Motion blur sub-bar
      if (clip.motionBlurCrowd) {
        const mbIcon = '<svg viewBox="0 0 24 24" style="width:10px;height:10px;fill:currentColor;"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>';
        addEffectBar('motionBlur', 0, 'Motion Blur', mbIcon, 0, clip.duration, 'motion-blur');
      }

      // Delete clip button
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'clip-hover-delete';
      deleteBtn.title = 'Remove clip';
      deleteBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        recordState('Delete Clip');
        deleteClip(actualTrackType, clip.id);
      });

      // Audio Waveform Background
      if ((type === 'voiceover' || type === 'music') && clip.file?.url) {
        const waveCanvas = document.createElement('canvas');
        waveCanvas.className = 'clip-waveform-canvas';
        block.appendChild(waveCanvas);
        renderAudioClipWaveform(clip, waveCanvas);
      }

      // Hover Scrub Needle & Preview Tooltip for precision cutting (Videos, Images, and Charts)
      const canScrub = ((type === 'video' || type === 'image') && clip.file?.url) || (type === 'chart' || clip.chartConfig);
      if (canScrub) {
        const needle = document.createElement('div');
        needle.className = 'clip-scrub-needle';
        block.appendChild(needle);

        let tooltipEl = document.getElementById('timeline-scrub-tooltip');
        if (!tooltipEl) {
          tooltipEl = document.createElement('div');
          tooltipEl.id = 'timeline-scrub-tooltip';
          tooltipEl.className = 'timeline-scrub-tooltip';
          tooltipEl.innerHTML = `
            <img class="timeline-scrub-tooltip-img" src="" alt="preview" />
            <div class="timeline-scrub-tooltip-time">00:00.00</div>
          `;
          document.body.appendChild(tooltipEl);
        }

        block.addEventListener('mousemove', (e) => {
          if (block.classList.contains('is-dragging')) return;
          const rect = block.getBoundingClientRect();
          const offsetX = e.clientX - rect.left;
          const ratio = Math.max(0, Math.min(1, offsetX / rect.width));
          const hoverTime = clip.start + (ratio * clip.duration);

          needle.style.display = 'block';
          needle.style.left = `${offsetX}px`;

          const tooltipImg = tooltipEl.querySelector('.timeline-scrub-tooltip-img');
          const tooltipTime = tooltipEl.querySelector('.timeline-scrub-tooltip-time');

          if (tooltipImg) {
            if (type === 'chart' || clip.chartConfig) {
              const cacheKey = `${clip.id}_${clip.duration}_${JSON.stringify(clip.chartConfig)}`;
              if (chartFilmstripCache.has(cacheKey)) {
                const frames = chartFilmstripCache.get(cacheKey);
                const frameIdx = Math.min(frames.length - 1, Math.floor(ratio * frames.length));
                tooltipImg.src = frames[frameIdx];
              }
            } else if (type === 'image') {
              tooltipImg.src = clip.file.url;
            } else if (type === 'video' && filmstripCache.has(clip.file.url)) {
              const frames = filmstripCache.get(clip.file.url);
              const frameIdx = Math.min(frames.length - 1, Math.floor(ratio * frames.length));
              tooltipImg.src = frames[frameIdx];
            } else {
              tooltipImg.src = clip.file?.thumbnail || clip.file?.url || '';
            }
          }

          if (tooltipTime) {
            tooltipTime.textContent = formatTimecode(hoverTime);
          }

          tooltipEl.style.left = `${e.clientX}px`;
          tooltipEl.style.top = `${rect.top}px`;
          tooltipEl.classList.add('is-visible');
        });

        block.addEventListener('mouseleave', () => {
          needle.style.display = 'none';
          const t = document.getElementById('timeline-scrub-tooltip');
          if (t) t.classList.remove('is-visible');
        });
      }

      block.appendChild(handleLeft);
      block.appendChild(contentEl);
      if (fxTracksEl.children.length > 0) block.appendChild(fxTracksEl);
      block.appendChild(deleteBtn);
      block.appendChild(handleRight);

      // Add Keyframe Lane & Diamond Markers on Clip Block
      if (clip.keyframes) {
        const kfLane = document.createElement('div');
        kfLane.className = 'clip-kf-lane';
        const allKfTimes = new Set();
        Object.values(clip.keyframes).forEach(arr => {
          if (Array.isArray(arr)) arr.forEach(k => allKfTimes.add(k.time));
        });
        allKfTimes.forEach(t => {
          const marker = document.createElement('div');
          marker.className = 'clip-kf-marker';
          const pct = Math.max(0, Math.min(100, (t / clip.duration) * 100));
          marker.style.left = `${pct}%`;
          marker.title = `Keyframe at +${t.toFixed(2)}s`;
          marker.addEventListener('click', (e) => {
            e.stopPropagation();
            seekToTime(clip.start + t);
          });
          kfLane.appendChild(marker);
        });
        if (allKfTimes.size > 0) block.appendChild(kfLane);
      }

      // Clip Interactions
      attachClipInteractions(block, clip, actualTrackType);

      container.appendChild(block);

      // Plus (+) Button right after this clip: In consolidated storyline mode, only render one plus button on the primary scene/page track
      const shouldShowAddBtn = timelineViewMode !== 'consolidated' || type === 'image';
      if (shouldShowAddBtn) {
        const addBtn = document.createElement('button');
        addBtn.className = 'timeline-add-clip-btn canva-plus-btn';
        addBtn.title = `Add page, clip, or element here`;
        addBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>`;
        const clipEndSec = clip.start + clip.duration;
        addBtn.style.left = `${clipEndSec * pps + 10}px`;
        addBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openCanvaAddMenu(clipEndSec + 0.05, addBtn);
        });
        container.appendChild(addBtn);
      }
    });
  });
  if (currentFilter === 'layers') {
    renderLayersPanel();
  }
  // Inject transition chips between clips
  setTimeout(() => {
    if (typeof injectTransitionChips === 'function') injectTransitionChips();
  }, 0);
}

// Global Canva-Style Unified Add Popover Menu
function openCanvaAddMenu(atTimeSec, triggerEl) {
  document.querySelectorAll('.canva-add-popover').forEach(p => p.remove());

  const popover = document.createElement('div');
  popover.className = 'canva-add-popover';

  const menuItems = [
    {
      id: 'opt-uploads',
      icon: `<svg viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/></svg>`,
      label: 'Uploads',
      action: () => {
        popover.remove();
        openTrackMediaPicker('image', atTimeSec, triggerEl);
      }
    },
    {
      id: 'opt-videos',
      icon: `<svg viewBox="0 0 24 24"><path d="M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z"/></svg>`,
      label: 'Stock videos',
      action: () => {
        popover.remove();
        openTrackMediaPicker('video', atTimeSec, triggerEl);
      }
    },
    {
      id: 'opt-photos',
      icon: `<svg viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>`,
      label: 'Stock photos',
      action: () => {
        popover.remove();
        openTrackImagePickerModal(atTimeSec);
      }
    },
    {
      id: 'opt-blank',
      icon: `<svg viewBox="0 0 24 24"><path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z"/><path d="M7 7h10v2H7zm0 4h10v2H7z" opacity="0.3"/></svg>`,
      label: 'Blank',
      action: () => {
        popover.remove();
        insertBlankSceneAtTime(atTimeSec);
      }
    },
    {
      id: 'opt-kinetic',
      icon: `<svg viewBox="0 0 24 24"><path d="M5 4v3h5.5v12h3V7H19V4H5z"/></svg>`,
      label: 'Kinetic Text',
      action: () => {
        popover.remove();
        createNewTextClipAtTime(atTimeSec);
        seekToTime(atTimeSec);
        showTextTimingAlert(`New kinetic text added at ${formatTimecode(atTimeSec)}!`, 'success');
        setTimeout(() => showTextTimingAlert(''), 2500);
      }
    },
    {
      id: 'opt-charts',
      icon: `<svg viewBox="0 0 24 24"><path d="M5 9.2h3V19H5zM10.6 5h2.8v14h-2.8zm5.6 8H19v6h-2.8z"/></svg>`,
      label: 'Charts & FX',
      action: () => {
        popover.remove();
        openChartCreatorModal(atTimeSec);
      }
    },
    {
      id: 'opt-audio',
      icon: `<svg viewBox="0 0 24 24"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`,
      label: 'Add audio',
      action: () => {
        popover.remove();
        document.getElementById('canva-btn-add-audio')?.click();
      }
    }
  ];

  menuItems.forEach(item => {
    const row = document.createElement('div');
    row.className = 'canva-add-item';
    row.innerHTML = `
      <span class="canva-add-icon">${item.icon}</span>
      <span class="canva-add-label">${item.label}</span>
    `;
    row.addEventListener('click', (e) => {
      e.stopPropagation();
      item.action();
    });
    popover.appendChild(row);
  });

  document.body.appendChild(popover);

  const rect = triggerEl.getBoundingClientRect();
  popover.style.left = `${Math.min(window.innerWidth - 180, Math.max(12, rect.left - 60))}px`;
  popover.style.bottom = `${Math.max(12, window.innerHeight - rect.top + 8)}px`;

  const onDocClose = (evt) => {
    if (!popover.contains(evt.target) && evt.target !== triggerEl) {
      popover.remove();
      document.removeEventListener('click', onDocClose);
    }
  };
  setTimeout(() => document.addEventListener('click', onDocClose), 50);
}

// Function to insert a clean Blank scene / backdrop segment
function insertBlankSceneAtTime(atTimeSec) {
  const blankClip = addClipToTimeline('background', {
    name: 'Blank Scene',
    mode: 'solid_black',
    color: '#000000',
    duration: 5.0
  }, atTimeSec, 5.0);
  seekToTime(atTimeSec);
  recordState('Insert Blank Scene');
  showTextTimingAlert('Blank scene inserted!', 'success');
  setTimeout(() => showTextTimingAlert(''), 2200);
}

// Helper to create and insert a distinct new text clip
function createNewTextClipAtTime(startSec, customText = 'New Kinetic Text', customHighlight = '') {
  const font = document.getElementById('text-font')?.value || "'Inter', sans-serif";
  const size = parseInt(document.getElementById('text-size')?.value) || 64;
  const color = document.getElementById('text-color')?.value || '#ffffff';
  const hlColor = document.getElementById('text-highlight-color')?.value || '#ff334b';
  const anim = document.getElementById('text-anim')?.value || 'pop';
  const sfx = document.getElementById('text-sfx')?.value || 'whoosh';
  const zIdx = textLayerOrder === 'front' ? 30 : 5;

  const newClip = addClipToTimeline('text', {
    text: customText,
    highlight: customHighlight,
    fontFamily: font,
    fontSize: size,
    textColor: color,
    highlightColor: hlColor,
    anim,
    sfx,
    position: textPos,
    zIndex: zIdx,
    layerOrder: textLayerOrder
  }, startSec, 4.0);

  recordState('Add New Text Clip');
  return newClip;
}

// Quick Media Picker Popover when clicking (+) on media tracks
function openTrackMediaPicker(trackType, atTimeSec, triggerEl) {
  // Remove existing popover if any
  document.querySelectorAll('.track-media-picker-popover').forEach(p => p.remove());

  const popover = document.createElement('div');
  popover.className = 'track-media-picker-popover';

  const filterFiles = mediaFiles.filter(item => {
    if (trackType === 'image') return item.isImage;
    if (trackType === 'video') return item.isVideo;
    if (trackType === 'voiceover' || trackType === 'music') return item.isAudio;
    return true;
  });

  const header = document.createElement('div');
  header.className = 'track-media-picker-header';
  header.innerHTML = `<span>Add to ${trackType}</span><span style="cursor:pointer; color:#ff6b7e; font-size:14px; line-height:1;" id="close-media-popover">&times;</span>`;
  popover.appendChild(header);

  const list = document.createElement('div');
  list.className = 'track-media-picker-list';

  if (filterFiles.length === 0) {
    list.innerHTML = `<div class="track-media-picker-empty">No ${trackType} files uploaded.<br><button class="btn btn-primary btn-sm" id="btn-picker-upload" style="margin-top:6px; font-size:11px; padding:3px 8px;">Upload Media</button></div>`;
  } else {
    filterFiles.forEach(file => {
      const itemEl = document.createElement('div');
      itemEl.className = 'track-media-picker-item';
      itemEl.innerHTML = `
        <svg class="ui-icon" viewBox="0 0 24 24" style="width:12px; height:12px; flex-shrink:0;"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>
        <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${file.name}</span>
      `;
      itemEl.addEventListener('click', () => {
        addClipToTimeline(trackType, file, atTimeSec, file.duration || (file.isAudio ? 25 : 6));
        seekToTime(atTimeSec);
        recordState(`Add ${trackType} Clip`);
        popover.remove();
      });
      list.appendChild(itemEl);
    });
  }

  popover.appendChild(list);
  document.body.appendChild(popover);

  // Position popover relative to trigger button
  const rect = triggerEl.getBoundingClientRect();
  popover.style.left = `${Math.min(window.innerWidth - 270, Math.max(10, rect.left - 40))}px`;
  popover.style.top = `${Math.max(10, rect.top - 120)}px`;

  // Close listeners
  popover.querySelector('#close-media-popover')?.addEventListener('click', () => popover.remove());
  popover.querySelector('#btn-picker-upload')?.addEventListener('click', () => {
    popover.remove();
    document.getElementById('file-input')?.click();
  });

  const onDocClick = (e) => {
    if (!popover.contains(e.target) && e.target !== triggerEl) {
      popover.remove();
      document.removeEventListener('click', onDocClick);
    }
  };
  setTimeout(() => document.addEventListener('click', onDocClick), 50);
}

// Select Clip and update Inspector and Text panels
function selectClip(clip, trackType) {
  selectedClip = { clip, trackType };
  document.querySelectorAll('.clip-block').forEach(b => b.classList.remove('is-selected'));
  const el = document.getElementById(clip.id);
  if (el) el.classList.add('is-selected');

  // Apple Intelligence: If inspector sidebar was collapsed, automatically glide it open to reveal clip settings
  if (typeof isRightSidebarOpen !== 'undefined' && !isRightSidebarOpen) {
    toggleRightSidebar(true);
  }

  if (clip.file) activePreviewMedia = clip.file;

  const inspector = document.getElementById('card-clip-inspector');
  const videoAudioSection = document.getElementById('inspector-video-audio-section');
  const volumeRow = document.getElementById('inspector-volume-row');
  const layerSection = document.getElementById('inspector-layer-section');
  const layerBadge = document.getElementById('inspector-layer-badge');

  if (trackType === 'text') {
    // Populate text editor panel
    document.getElementById('text-input').value = clip.text || '';
    document.getElementById('text-highlight').value = clip.highlight || '';
    document.getElementById('text-font').value = clip.fontFamily || "'Inter', sans-serif";
    document.getElementById('text-size').value = clip.fontSize || 64;
    document.getElementById('text-size-val').textContent = `${clip.fontSize || 64}px`;
    document.getElementById('text-color').value = clip.textColor || '#ffffff';
    document.getElementById('text-highlight-color').value = clip.highlightColor || '#ff334b';
    document.getElementById('text-anim').value = clip.anim || 'pop';
    const sfxEl = document.getElementById('text-sfx');
    if (sfxEl) sfxEl.value = clip.sfx || 'whoosh';

    // Toggle and populate Rolling Counter controls if anim is 'counter'
    const counterBox = document.getElementById('text-counter-controls');
    if (counterBox) {
      counterBox.style.display = clip.anim === 'counter' ? 'block' : 'none';
      const cStart = document.getElementById('text-counter-start');
      const cEnd = document.getElementById('text-counter-end');
      const cDur = document.getElementById('text-counter-dur');
      const cSuffix = document.getElementById('text-counter-suffix');
      if (cStart) cStart.value = clip.counterStart !== undefined ? clip.counterStart : 0;
      if (cEnd) cEnd.value = clip.counterEnd !== undefined ? clip.counterEnd : (parseFloat(String(clip.text || '').replace(/[^0-9.-]/g, '')) || 33);
      if (cDur) cDur.value = clip.counterDuration !== undefined ? clip.counterDuration : 1.5;
      if (cSuffix) cSuffix.value = clip.counterSuffix !== undefined ? clip.counterSuffix : '%';
    }

    // Populate per-clip SFX volume slider
    const sfxVolSlider = document.getElementById('text-sfx-volume');
    const sfxVolLabel = document.getElementById('text-sfx-vol-val');
    const clipSfxVol = clip.sfxVolume !== undefined ? clip.sfxVolume : sfxVolume;
    if (sfxVolSlider) sfxVolSlider.value = Math.round(clipSfxVol * 100);
    if (sfxVolLabel) sfxVolLabel.textContent = `${Math.round(clipSfxVol * 100)}%`;

    // Manual start and duration time values for Text
    const textStartEl = document.getElementById('text-start-input');
    const textDurEl = document.getElementById('text-dur-input');
    if (textStartEl) textStartEl.value = formatTimecode(clip.start);
    if (textDurEl) textDurEl.value = formatTimecode(clip.duration);

    // Position buttons
    ['center', 'bottom', 'top'].forEach(p => {
      const btn = document.getElementById(`btn-text-pos-${p}`);
      if (btn) btn.classList.toggle('active', (clip.position || 'center') === p);
    });

    // Text Layer Order buttons
    const isFront = (clip.layerOrder || 'front') === 'front';
    document.getElementById('btn-text-layer-front')?.classList.toggle('active', isFront);
    document.getElementById('btn-text-layer-back')?.classList.toggle('active', !isFront);

    // Update All Texts overview active state
    renderAllTextsOverview();

    // Check if selected text clip has any timing conflicts with other text clips
    const conflicts = checkTextTimingConflict(clip.id, clip.start, clip.duration);
    if (conflicts.length > 0) {
      showTextTimingAlert(`Time Conflict: Overlaps with "${conflicts[0].text || 'another text'}" (${formatTimecode(conflicts[0].start)} - ${formatTimecode(conflicts[0].start + conflicts[0].duration)})`, 'warning');
    } else {
      showTextTimingAlert('');
    }

    document.getElementById('btn-update-text').style.display = 'block';
    const quoteInspector = document.getElementById('card-quote-inspector');
    if (quoteInspector) quoteInspector.style.display = 'none';
    const chartInspector = document.getElementById('card-chart-inspector');
    if (chartInspector) chartInspector.style.display = 'none';
    const effectInspector = document.getElementById('card-effect-inspector');
    if (effectInspector) effectInspector.style.display = 'none';
    inspector.style.display = 'none';

    // Highlight text editor card and scroll it into view
    const textEditorCard = document.getElementById('card-text-editor');
    if (textEditorCard) {
      textEditorCard.style.display = 'block';
      textEditorCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  } else if (clip.isQuoteCard || trackType === 'quote') {
    // Show quote card inspector card
    const quoteInspector = document.getElementById('card-quote-inspector');
    if (quoteInspector) {
      quoteInspector.style.display = 'block';
      quoteInspector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      populateQuoteCardInspector(clip);
    }
    const chartInspector = document.getElementById('card-chart-inspector');
    if (chartInspector) chartInspector.style.display = 'none';
    const effectInspector = document.getElementById('card-effect-inspector');
    if (effectInspector) effectInspector.style.display = 'none';
    inspector.style.display = 'none';
    const textEditorCard = document.getElementById('card-text-editor');
    if (textEditorCard) textEditorCard.style.display = 'none';
  } else if (clip.chartConfig) {
    // Show chart inspector card
    const quoteInspector = document.getElementById('card-quote-inspector');
    if (quoteInspector) quoteInspector.style.display = 'none';
    const chartInspector = document.getElementById('card-chart-inspector');
    if (chartInspector) {
      chartInspector.style.display = 'block';
      chartInspector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      populateChartInspector(clip);
    }
    const effectInspector = document.getElementById('card-effect-inspector');
    if (effectInspector) effectInspector.style.display = 'none';
    inspector.style.display = 'none';
    const textEditorCard = document.getElementById('card-text-editor');
    if (textEditorCard) textEditorCard.style.display = 'none';
  } else {
    // Show standard clip inspector card
    const quoteInspector = document.getElementById('card-quote-inspector');
    if (quoteInspector) quoteInspector.style.display = 'none';
    const chartInspector = document.getElementById('card-chart-inspector');
    if (chartInspector) chartInspector.style.display = 'none';
    const effectInspector = document.getElementById('card-effect-inspector');
    if (effectInspector) effectInspector.style.display = 'none';
    const textEditorCard = document.getElementById('card-text-editor');
    if (textEditorCard) textEditorCard.style.display = 'none';
    inspector.style.display = 'block';
    const typeLabel = clip.drawingStrokes ? 'DRAWING' : (clip.isIconSticker ? 'ICON' : trackType.toUpperCase());
    const clipTitle = clip.name || clip.file?.name || 'Clip';
    document.getElementById('inspector-clip-type').textContent = typeLabel;
    document.getElementById('inspector-clip-name').textContent = clipTitle;
    
    const inspHeadTitle = document.getElementById('inspector-heading-title');
    const inspHeadSub = document.getElementById('inspector-heading-sub');
    if (inspHeadTitle) inspHeadTitle.textContent = typeLabel;
    if (inspHeadSub) inspHeadSub.textContent = clipTitle;
    
    // Dynamic Mini Preview in Sidebar Inspector
    const miniThumb = document.getElementById('inspector-mini-thumb');
    const miniSub = document.getElementById('inspector-clip-sub');
    if (miniThumb) {
      if (clip.drawingStrokes) {
        miniThumb.innerHTML = `<svg class="ui-icon" viewBox="0 0 24 24" style="width:20px;height:20px;fill:#ff334b;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>`;
        if (miniSub) miniSub.textContent = `Drawing \u2022 ${clip.drawMode === 'live' ? 'Speed-Draw Active' : 'Static'} \u2022 ${clip.staggerParts ? 'Staggered' : 'All Strokes'}`;
      } else if (trackType === 'image' && (clip.file?.url || clip.url)) {
        const imgUrl = clip.file?.url || clip.url;
        miniThumb.innerHTML = `<img src="${imgUrl}" style="width:100%; height:100%; object-fit:cover;">`;
        if (miniSub) miniSub.textContent = `Image \u2022 ${((clip.scale || 1) * 100).toFixed(0)}% zoom \u2022 Drag on canvas to edit`;
      } else if (trackType === 'video' && (clip.file?.url || clip.url)) {
        const vidUrl = clip.file?.url || clip.url;
        miniThumb.innerHTML = `<video src="${vidUrl}" style="width:100%; height:100%; object-fit:cover;" muted></video>`;
        if (miniSub) miniSub.textContent = `Video \u2022 ${clip.soundEnabled ? 'Audio On' : 'Muted'} \u2022 ${clip.duration.toFixed(1)}s`;
      } else if (trackType === 'voiceover' || trackType === 'music') {
        miniThumb.innerHTML = `<svg class="ui-icon" viewBox="0 0 24 24" style="width:20px;height:20px;fill:var(--accent-red);"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;
        if (miniSub) miniSub.textContent = `${trackType.toUpperCase()} \u2022 ${clip.duration.toFixed(1)}s`;
      }
    }

    // Populate editable start and duration inputs
    const startInput = document.getElementById('inspector-start-input');
    const durInput = document.getElementById('inspector-dur-input');
    if (startInput) startInput.value = formatTimecode(clip.start);
    if (durInput) durInput.value = formatTimecode(clip.duration);

    if (trackType === 'video') {
      videoAudioSection.style.display = 'block';
      document.getElementById('inspector-video-sound').checked = clip.soundEnabled !== false;
    } else {
      videoAudioSection.style.display = 'none';
    }

    if (trackType === 'video' || trackType === 'voiceover' || trackType === 'music') {
      volumeRow.style.display = 'block';
      const vol = clip.volume !== undefined ? clip.volume : 100;
      document.getElementById('inspector-volume').value = vol;
      document.getElementById('inspector-volume-val').textContent = `${vol}%`;
    } else {
      volumeRow.style.display = 'none';
    }

    // Populate Transform & Temporal Keyframing Section
    const transformSec = document.getElementById('inspector-transform-section');
    if (transformSec) {
      if (['image', 'video', 'chart'].includes(trackType)) {
        transformSec.style.display = 'block';
        const curScale = Math.round((clip.scale !== undefined ? clip.scale : 1.0) * 100);
        const curRot = clip.rotation || 0;
        const curX = clip.x || 0;
        const curY = clip.y || 0;
        const curOp = Math.round((clip.opacity !== undefined ? clip.opacity : 1.0) * 100);

        const scaleSlider = document.getElementById('inspector-scale-slider');
        const scaleVal = document.getElementById('inspector-scale-val');
        if (scaleSlider) scaleSlider.value = curScale;
        if (scaleVal) scaleVal.textContent = `${curScale}%`;

        const rotSlider = document.getElementById('inspector-rotate-slider');
        const rotVal = document.getElementById('inspector-rotate-val');
        if (rotSlider) rotSlider.value = curRot;
        if (rotVal) rotVal.textContent = `${curRot}\u00b0`;

        const xSlider = document.getElementById('inspector-posx-slider');
        const xVal = document.getElementById('inspector-posx-val');
        if (xSlider) xSlider.value = curX;
        if (xVal) xVal.textContent = `${curX}`;

        const ySlider = document.getElementById('inspector-posy-slider');
        const yVal = document.getElementById('inspector-posy-val');
        if (ySlider) ySlider.value = curY;
        if (yVal) yVal.textContent = `${curY}`;

        const opSlider = document.getElementById('inspector-opacity-slider');
        const opVal = document.getElementById('inspector-opacity-val');
        if (opSlider) opSlider.value = curOp;
        if (opVal) opVal.textContent = `${curOp}%`;

        const easingSelect = document.getElementById('inspector-kf-easing');
        if (easingSelect) easingSelect.value = clip.kfEasing || 'ease';

        if (typeof updateInspectorKeyframeDiamonds === 'function') {
          updateInspectorKeyframeDiamonds(clip);
        }
      } else {
        transformSec.style.display = 'none';
      }
    }

    // Populate 2D / 3D Motion Path & Easing Studio Section
    const mpSec = document.getElementById('inspector-motion-path-section');
    if (mpSec) {
      if (['image', 'video', 'chart'].includes(trackType)) {
        mpSec.style.display = 'block';
        if (typeof syncInspectorMotionPathUI === 'function') {
          syncInspectorMotionPathUI(clip);
        }
      } else {
        mpSec.style.display = 'none';
      }
    }

    // Populate Adjust & Filter Sections
    const adjustSec = document.getElementById('inspector-adjust-section');
    const filterSec = document.getElementById('inspector-filter-section');
    if (['image', 'video', 'chart'].includes(trackType)) {
      if (adjustSec) adjustSec.style.display = 'block';
      if (filterSec) filterSec.style.display = 'block';

      // Blend Mode
      const blendSelect = document.getElementById('inspector-blend-mode');
      if (blendSelect) blendSelect.value = clip.blendMode || 'normal';

      // TONE CONTROLS
      const expSlider = document.getElementById('inspector-exposure-slider');
      const expVal = document.getElementById('inspector-exposure-val');
      if (expSlider) expSlider.value = clip.exposure || 0;
      if (expVal) expVal.textContent = `${clip.exposure || 0}`;

      const brSlider = document.getElementById('inspector-brightness-slider');
      const brVal = document.getElementById('inspector-brightness-val');
      const curBr = clip.brightness !== undefined ? clip.brightness : 100;
      if (brSlider) brSlider.value = curBr;
      if (brVal) brVal.textContent = `${curBr}%`;

      const ctSlider = document.getElementById('inspector-contrast-slider');
      const ctVal = document.getElementById('inspector-contrast-val');
      const curCt = clip.contrast !== undefined ? clip.contrast : 100;
      if (ctSlider) ctSlider.value = curCt;
      if (ctVal) ctVal.textContent = `${curCt}%`;

      const lightSlider = document.getElementById('inspector-lightness-slider');
      const lightVal = document.getElementById('inspector-lightness-val');
      if (lightSlider) lightSlider.value = clip.lightness || 0;
      if (lightVal) lightVal.textContent = `${clip.lightness || 0}`;

      const hlSlider = document.getElementById('inspector-highlights-slider');
      const hlVal = document.getElementById('inspector-highlights-val');
      const curHl = clip.highlights !== undefined ? clip.highlights : (clip.gain || 0);
      if (hlSlider) hlSlider.value = curHl;
      if (hlVal) hlVal.textContent = `${curHl}`;

      const shSlider = document.getElementById('inspector-shadows-slider');
      const shVal = document.getElementById('inspector-shadows-val');
      const curSh = clip.shadows !== undefined ? clip.shadows : (clip.lift || 0);
      if (shSlider) shSlider.value = curSh;
      if (shVal) shVal.textContent = `${curSh}`;

      const curveSelect = document.getElementById('inspector-curve-select');
      if (curveSelect) curveSelect.value = clip.curve || 'linear';

      // COLORS CONTROLS
      const satSlider = document.getElementById('inspector-sat-slider');
      const satVal = document.getElementById('inspector-sat-val');
      const curSat = clip.saturation !== undefined ? clip.saturation : 100;
      if (satSlider) satSlider.value = curSat;
      if (satVal) satVal.textContent = `${curSat}%`;

      const vibSlider = document.getElementById('inspector-vibrance-slider');
      const vibVal = document.getElementById('inspector-vibrance-val');
      if (vibSlider) vibSlider.value = clip.vibrance || 0;
      if (vibVal) vibVal.textContent = `${clip.vibrance || 0}`;

      const tempSlider = document.getElementById('inspector-temp-slider');
      const tempVal = document.getElementById('inspector-temp-val');
      if (tempSlider) tempSlider.value = clip.temperature || 0;
      if (tempVal) tempVal.textContent = `${clip.temperature || 0}`;

      const tintSlider = document.getElementById('inspector-tint-slider');
      const tintVal = document.getElementById('inspector-tint-val');
      if (tintSlider) tintSlider.value = clip.tint || 0;
      if (tintVal) tintVal.textContent = `${clip.tint || 0}`;

      const fadeSlider = document.getElementById('inspector-fade-slider');
      const fadeVal = document.getElementById('inspector-fade-val');
      if (fadeSlider) fadeSlider.value = clip.fade || 0;
      if (fadeVal) fadeVal.textContent = `${clip.fade || 0}%`;

      const postSlider = document.getElementById('inspector-posterize-slider');
      const postVal = document.getElementById('inspector-posterize-val');
      if (postSlider) postSlider.value = clip.posterize || 0;
      if (postVal) postVal.textContent = (clip.posterize > 0) ? `${clip.posterize}` : 'Off';

      // DETAILS CONTROLS
      const sharpSlider = document.getElementById('inspector-sharpness-slider');
      const sharpVal = document.getElementById('inspector-sharpness-val');
      if (sharpSlider) sharpSlider.value = clip.sharpness || 0;
      if (sharpVal) sharpVal.textContent = `${clip.sharpness || 0}%`;

      const clarSlider = document.getElementById('inspector-clarity-slider');
      const clarVal = document.getElementById('inspector-clarity-val');
      if (clarSlider) clarSlider.value = clip.clarity || 0;
      if (clarVal) clarVal.textContent = `${clip.clarity || 0}%`;

      const grainSlider = document.getElementById('inspector-grain-slider');
      const grainVal = document.getElementById('inspector-grain-val');
      if (grainSlider) grainSlider.value = clip.grain || 0;
      if (grainVal) grainVal.textContent = `${clip.grain || 0}%`;

      const denoiseSlider = document.getElementById('inspector-denoise-slider');
      const denoiseVal = document.getElementById('inspector-denoise-val');
      if (denoiseSlider) denoiseSlider.value = clip.denoise || 0;
      if (denoiseVal) denoiseVal.textContent = `${clip.denoise || 0}`;

      const vigSlider = document.getElementById('inspector-vignette-slider');
      const vigVal = document.getElementById('inspector-vignette-val');
      if (vigSlider) vigSlider.value = clip.vignette || 0;
      if (vigVal) vigVal.textContent = `${clip.vignette || 0}%`;

      // MOTION BLUR & CAMERA FLASH FX CONTROLS
      const mbToggle = document.getElementById('inspector-motion-blur-toggle');
      const mbSlider = document.getElementById('inspector-motion-blur-slider');
      const mbNum = document.getElementById('inspector-motion-blur-num');
      const mbVal = document.getElementById('inspector-motion-blur-val');
      const mbShutter = document.getElementById('inspector-motion-blur-shutter');
      const mbSamples = document.getElementById('inspector-motion-blur-samples');
      const mbSamplesVal = document.getElementById('inspector-motion-blur-samples-val');
      const mbAngle = document.getElementById('inspector-motion-blur-angle');
      const mbDeg = document.getElementById('inspector-motion-blur-deg');
      const mbDegVal = document.getElementById('inspector-motion-blur-deg-val');
      const mbIntensity = Math.round((parseFloat(clip.motionBlurIntensity) || 0) * 10) / 10;
      const mbSampleCount = parseInt(clip.motionBlurSamples, 10) || 8;
      const mbCustomDeg = Math.round(parseFloat(clip.motionBlurCustomDeg) || 0);
      const fmtMbInt = Number.isInteger(mbIntensity) ? `${mbIntensity}` : mbIntensity.toFixed(1);
      const shutterAngle = clip.motionBlurEnabled && mbIntensity > 0 ? Math.round((mbIntensity / 100) * 360) : 0;
      if (mbToggle) mbToggle.checked = !!clip.motionBlurEnabled;
      if (mbSlider) mbSlider.value = mbIntensity;
      if (mbNum) mbNum.value = mbIntensity;
      if (mbVal) mbVal.textContent = clip.motionBlurEnabled && mbIntensity > 0 ? `${fmtMbInt}%` : 'Off';
      if (mbShutter) mbShutter.textContent = `${shutterAngle}Â° Shutter`;
      if (mbSamples) mbSamples.value = mbSampleCount;
      if (mbSamplesVal) mbSamplesVal.textContent = `${mbSampleCount}x ${mbSampleCount >= 12 ? 'Ultra' : mbSampleCount >= 7 ? 'Smooth' : 'Fast'}`;
      if (mbAngle) mbAngle.value = clip.motionBlurAngle || 'horizontal';
      if (mbDeg) mbDeg.value = mbCustomDeg;
      if (mbDegVal) mbDegVal.textContent = `${mbCustomDeg}Â°`;
      document.querySelectorAll('.mb-preset-btn').forEach((btn) => {
        const pVal = parseFloat(btn.getAttribute('data-mb-preset') || '0');
        const isActive = (pVal === 0 && (!clip.motionBlurEnabled || mbIntensity === 0)) || (clip.motionBlurEnabled && Math.abs(mbIntensity - pVal) < 0.6);
        btn.style.borderColor = isActive ? '#38bdf8' : '';
        btn.style.color = isActive ? '#38bdf8' : '';
      });

      const cfToggle = document.getElementById('inspector-camera-flash-toggle');
      const cfIntSlider = document.getElementById('inspector-camera-flash-intensity');
      const cfIntVal = document.getElementById('inspector-camera-flash-intensity-val');
      const cfDurSlider = document.getElementById('inspector-camera-flash-duration');
      const cfDurVal = document.getElementById('inspector-camera-flash-duration-val');
      const cfColor = document.getElementById('inspector-camera-flash-color');
      const cfSfx = document.getElementById('inspector-camera-flash-sfx');
      const curCfInt = clip.cameraFlashIntensity !== undefined ? clip.cameraFlashIntensity : 190;
      const curCfDur = clip.cameraFlashDuration !== undefined ? clip.cameraFlashDuration : 0.45;
      if (cfToggle) cfToggle.checked = !!clip.cameraFlashEnabled;
      if (cfIntSlider) cfIntSlider.value = curCfInt;
      if (cfIntVal) cfIntVal.textContent = `${curCfInt}%`;
      if (cfDurSlider) cfDurSlider.value = curCfDur;
      if (cfDurVal) cfDurVal.textContent = `${Number(curCfDur).toFixed(2)}s`;
      if (cfColor) cfColor.value = clip.cameraFlashColor || '#fff5e0';
      if (cfSfx) cfSfx.value = clip.cameraFlashSfx || 'slr_35mm';

      const mbFlashBadge = document.getElementById('badge-motionblur-flash-state');
      if (mbFlashBadge) {
        const activeList = [];
        if (clip.motionBlurEnabled && mbIntensity > 0) activeList.push('Blur');
        if (clip.cameraFlashEnabled) activeList.push('Flash');
        mbFlashBadge.textContent = activeList.length > 0 ? activeList.join(' + ') : 'Ready';
        mbFlashBadge.style.color = activeList.length > 0 ? '#38bdf8' : '#94a3b8';
      }

      // FILTER INTENSITY & ACTIVE BADGE
      const fIntSlider = document.getElementById('inspector-filter-intensity-slider');
      const fIntVal = document.getElementById('inspector-filter-intensity-val');
      const curFInt = clip.filterIntensity !== undefined ? clip.filterIntensity : 100;
      if (fIntSlider) fIntSlider.value = curFInt;
      if (fIntVal) fIntVal.textContent = `${curFInt}%`;

      const fBadge = document.getElementById('badge-filter-name');
      const curF = clip.filter || clip.lut || 'none';
      if (fBadge) fBadge.textContent = curF === 'none' ? 'None' : curF.replace('_', ' ').toUpperCase();

      if (typeof highlightActiveFilterCard === 'function') {
        highlightActiveFilterCard(curF);
      }
    } else {
      if (adjustSec) adjustSec.style.display = 'none';
      if (filterSec) filterSec.style.display = 'none';
    }

    // Parallax Layer Role & Direction in Inspector
    const parallaxSec = document.getElementById('inspector-parallax-motion-section');
    const parallaxRoleSelect = document.getElementById('inspector-parallax-role-select');
    const parallaxBadge = document.getElementById('inspector-parallax-motion-badge');
    const parallaxDirLabel = document.getElementById('inspector-parallax-dir-label');
    if (parallaxSec && (trackType === 'image' || trackType === 'video')) {
      parallaxSec.style.display = 'block';
      const isFg = (clip.parallaxRig === 'fg' || clip.parallaxLayer === 'foreground');
      const isBg = (clip.parallaxRig === 'bg' || clip.parallaxLayer === 'background');
      const curRole = isFg ? 'fg' : (isBg ? 'bg' : 'none');
      if (parallaxRoleSelect) parallaxRoleSelect.value = curRole;
      if (parallaxBadge) {
        parallaxBadge.textContent = isFg ? 'Foreground' : (isBg ? 'Background' : 'Standard');
        parallaxBadge.style.color = isFg ? '#38bdf8' : (isBg ? '#a855f7' : '#94a3b8');
      }
      const curMotion = clip.parallaxMotion || (isBg ? 'pull' : 'push');
      if (parallaxDirLabel) {
        parallaxDirLabel.textContent = curMotion === 'push' ? 'Push In' : (curMotion === 'pull' ? 'Pull Out' : 'Drift');
        parallaxDirLabel.style.color = curMotion === 'push' ? '#38bdf8' : (curMotion === 'pull' ? '#fbbf24' : '#c084fc');
      }
      ['push', 'pull', 'drift'].forEach(m => {
        const b = document.getElementById(`btn-insp-parallax-${m}`);
        if (b) {
          const act = (curMotion === m);
          b.style.border = act ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.08)';
          b.style.background = act ? 'rgba(56,189,248,0.22)' : 'transparent';
          b.style.color = act ? '#38bdf8' : '#94a3b8';
        }
      });
    } else if (parallaxSec) {
      parallaxSec.style.display = 'none';
    }

    // Media Layer Order (Send to Back / Bring to Front)
    if (trackType === 'image' || trackType === 'video') {
      if (layerSection) layerSection.style.display = 'block';
      const isFront = (clip.layerOrder === 'front');
      if (layerBadge) {
        layerBadge.textContent = isFront ? 'In Front of Text' : 'Behind Text';
        layerBadge.style.color = isFront ? '#00f0ff' : 'var(--accent-red)';
      }
    } else {
      if (layerSection) layerSection.style.display = 'none';
    }

    // Image Cutout & Vector Effects section
    const imageFxSection = document.getElementById('inspector-image-fx-section');
    if (imageFxSection) {
      if (trackType === 'image') {
        imageFxSection.style.display = 'block';
        const hasCutout = !!clip.cutoutCanvas;
        const hasVector = !!clip.vectorEffect;

        const cutoutBtn = document.getElementById('btn-sidebar-cutout');
        const cutoutLbl = document.getElementById('label-sidebar-cutout');
        if (cutoutBtn && cutoutLbl) {
          cutoutLbl.textContent = hasCutout ? 'Restore BG' : 'Remove BG';
          cutoutBtn.style.borderColor = hasCutout ? 'var(--accent-red)' : '';
          cutoutBtn.style.color = hasCutout ? '#ff6b7e' : '';
        }

        const vectorBtn = document.getElementById('btn-sidebar-vector');
        const vectorLbl = document.getElementById('label-sidebar-vector');
        if (vectorBtn && vectorLbl) {
          vectorLbl.textContent = hasVector ? 'Vector (On)' : 'Vector FX';
          vectorBtn.style.borderColor = hasVector ? '#00f0ff' : '';
          vectorBtn.style.color = hasVector ? '#00f0ff' : '';
        }
      } else {
        imageFxSection.style.display = 'none';
      }
    }

    // Clip Transition & Overlap Motion section sync
    const transSection = document.getElementById('inspector-transition-section');
    if (transSection) {
      if (trackType === 'image' || trackType === 'video') {
        transSection.style.display = 'block';
        const transTypeSelect = document.getElementById('inspector-trans-type-select');
        const transBadge = document.getElementById('inspector-transition-badge');
        const transDurSlider = document.getElementById('inspector-trans-dur-slider');
        const transDurInput = document.getElementById('inspector-trans-dur-input');
        const transDurVal = document.getElementById('inspector-trans-dur-val');
        const transDirBadge = document.getElementById('inspector-trans-dir-badge');
        const transDirBox = document.getElementById('inspector-trans-direction-box');
        const transSpeedBox = document.getElementById('inspector-trans-speed-box');
        const transModeBox = document.getElementById('inspector-trans-mode-box');
        const customDirPanel = document.getElementById('inspector-trans-custom-dir-panel');
        const angleSlider = document.getElementById('inspector-trans-angle-slider');
        const angleVal = document.getElementById('inspector-trans-angle-val');
        const durDropdown = document.getElementById('inspector-trans-dur-dropdown');

        const curTrans = clip.transition || 'none';
        const curDur = clip.transitionDuration !== undefined ? clip.transitionDuration : 0.7;
        const curDir = clip.transitionDirection || (curTrans === 'fly_through' ? 'center' : 'left');
        const curAngle = clip.transitionAngle !== undefined ? clip.transitionAngle : 45;
        const curMode = clip.transitionMode || 'underneath';

        if (transTypeSelect) transTypeSelect.value = curTrans;
        if (transBadge) {
          transBadge.textContent = curTrans !== 'none' ? (TRANSITION_TYPES[curTrans]?.label || curTrans) : 'None';
          transBadge.style.color = curTrans !== 'none' ? '#a855f7' : 'var(--text-muted)';
        }

        if (transDurSlider) transDurSlider.value = Math.round(curDur * 10);
        if (transDurVal) transDurVal.textContent = curDur.toFixed(2) + 's';
        if (transDurInput) transDurInput.value = curDur.toFixed(2);
        if (transDirBadge) transDirBadge.textContent = curDir === 'custom' ? `CUSTOM (${curAngle}\u00b0)` : curDir.toUpperCase();

        if (customDirPanel) customDirPanel.style.display = curDir === 'custom' ? 'block' : 'none';
        if (angleSlider) angleSlider.value = curAngle;
        if (angleVal) angleVal.textContent = `${curAngle}\u00b0`;
        if (durDropdown) durDropdown.value = '';

        // Toggle direction buttons
        document.querySelectorAll('.trans-dir-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.dir === curDir);
        });

        // Toggle mode buttons
        document.getElementById('btn-trans-mode-under')?.classList.toggle('active', curMode === 'underneath');
        document.getElementById('btn-trans-mode-over')?.classList.toggle('active', curMode === 'over');

        const hasTrans = curTrans !== 'none';
        if (transDirBox) transDirBox.style.display = hasTrans ? 'block' : 'none';
        if (transSpeedBox) transSpeedBox.style.display = hasTrans ? 'block' : 'none';
        if (transModeBox) transModeBox.style.display = hasTrans ? 'flex' : 'none';

        if (typeof syncInspectorJCutLCutUI === 'function') {
          syncInspectorJCutLCutUI(clip);
        }
      } else {
        transSection.style.display = 'none';
      }
    }

    // Document Zoom & Loupe Inspector Section
    const zoomSection = document.getElementById('inspector-zoom-fx-section');
    if (zoomSection) {
      if (trackType === 'image' || trackType === 'video') {
        zoomSection.style.display = 'block';
        const zoomBadge = document.getElementById('inspector-zoom-fx-badge');
        const zoomBody = document.getElementById('inspector-zoom-controls-body');
        const snapBtn = document.getElementById('btn-inspector-snap-zoom');
        const loupeBtn = document.getElementById('btn-inspector-loupe-zoom');
        const rowLoupeRadius = document.getElementById('row-loupe-radius');

        const effect = clip.zoomEffect || null;
        if (zoomBadge) {
          zoomBadge.textContent = effect === 'snap' ? 'Punch Zoom' : (effect === 'loupe' ? 'Loupe Callout' : 'None');
          zoomBadge.style.color = effect ? '#00f0ff' : 'var(--text-muted)';
        }

        if (snapBtn) {
          snapBtn.style.borderColor = effect === 'snap' ? '#00f0ff' : '';
          snapBtn.style.color = effect === 'snap' ? '#00f0ff' : '';
        }
        if (loupeBtn) {
          loupeBtn.style.borderColor = effect === 'loupe' ? '#00f0ff' : '';
          loupeBtn.style.color = effect === 'loupe' ? '#00f0ff' : '';
        }

        if (effect && zoomBody) {
          zoomBody.style.display = 'block';
          const rowLoupeShape = document.getElementById('row-loupe-shape');
          if (rowLoupeShape) rowLoupeShape.style.display = effect === 'loupe' ? 'block' : 'none';
          if (rowLoupeRadius) rowLoupeRadius.style.display = effect === 'loupe' ? 'block' : 'none';

          const shape = clip.loupeShape || 'circle';
          const btnCircle = document.getElementById('btn-loupe-shape-circle');
          const btnRect = document.getElementById('btn-loupe-shape-rect');
          if (btnCircle) btnCircle.classList.toggle('active', shape === 'circle');
          if (btnRect) btnRect.classList.toggle('active', shape === 'rect');

          const scaleInput = document.getElementById('inspector-zoom-scale');
          const scaleVal = document.getElementById('inspector-zoom-scale-val');
          const curScale = clip.zoomScale || 2.2;
          if (scaleInput) scaleInput.value = Math.round(curScale * 10);
          if (scaleVal) scaleVal.textContent = `${curScale.toFixed(1)}x`;

          const radInput = document.getElementById('inspector-loupe-radius');
          const radVal = document.getElementById('inspector-loupe-radius-val');
          const curRad = clip.loupeRadius || 120;
          if (radInput) radInput.value = curRad;
          if (radVal) radVal.textContent = `${curRad}px`;

          const startInput = document.getElementById('inspector-zoom-start');
          const startVal = document.getElementById('inspector-zoom-start-val');
          const curStart = clip.zoomStartTime !== undefined ? clip.zoomStartTime : 0.5;
          if (startInput) startInput.value = Math.round(curStart * 10);
          if (startVal) startVal.textContent = `${curStart.toFixed(1)}s`;
        } else if (zoomBody) {
          zoomBody.style.display = 'none';
        }
      } else {
        zoomSection.style.display = 'none';
      }
    }

    // Article Focus (Spotlight Dimming) & Highlight Inspector Section
    const docFocusSection = document.getElementById('inspector-doc-focus-section');
    if (docFocusSection) {
      if (trackType === 'image' || trackType === 'video') {
        docFocusSection.style.display = 'block';
        const docBadge = document.getElementById('inspector-doc-focus-badge');
        const docBody = document.getElementById('inspector-doc-focus-controls-body');
        const btnDocFocus = document.getElementById('btn-inspector-doc-focus');
        const btnDocHl = document.getElementById('btn-inspector-doc-highlight');

        // Wire up New Sidebar Document Highlighting & Focus Controls
        const hlListEl = document.getElementById('sidebar-highlights-list');
        const highlights = clip.highlights || [];
        if (docBadge) {
          docBadge.textContent = `${highlights.length} Line${highlights.length === 1 ? '' : 's'}`;
        }
        if (hlListEl) {
          if (highlights.length === 0) {
            hlListEl.innerHTML = `
              <div style="font-size: 10.5px; color: #94a3b8; font-style: italic; padding: 4px 0;">
                No highlight lines. Click "+ Add Line" to highlight a sentence.
              </div>
            `;
          } else {
            hlListEl.innerHTML = highlights.map((hl, idx) => {
              const isSel = (window._selectedHighlightIndex === idx);
              const color = hl.color || '#ffff00';
              return `
                <div class="sidebar-hl-item" data-index="${idx}" style="background: rgba(255,255,255,0.04); border: 1px solid ${isSel ? '#facc15' : 'rgba(255,255,255,0.08)'}; border-radius: 5px; padding: 6px 8px; margin-bottom: 4px;">
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                    <span style="font-size: 11px; font-weight: 700; color: #f1f5f9; display: flex; align-items: center; gap: 4px;">
                      <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${color};"></span>
                      Line #${idx + 1}
                    </span>
                    <button type="button" class="btn-sidebar-del-hl" data-index="${idx}" style="background: none; border: none; color: #ff334b; font-size: 10px; cursor: pointer; padding: 1px 4px; font-weight: 600;" title="Delete this highlight line">
                      \ud83d\uddd1 Delete
                    </button>
                  </div>
                  <div style="display: flex; align-items: center; justify-content: space-between; gap: 6px;">
                    <div style="display: flex; gap: 4px; align-items: center;">
                      <button type="button" class="btn-sidebar-hl-color" data-index="${idx}" data-color="#ffff00" style="width: 18px; height: 18px; border-radius: 3px; background: #ffff00; border: ${color === '#ffff00' ? '2px solid #fff' : '1px solid rgba(0,0,0,0.4)'}; cursor: pointer;" title="Yellow Marker"></button>
                      <button type="button" class="btn-sidebar-hl-color" data-index="${idx}" data-color="#ff334b" style="width: 18px; height: 18px; border-radius: 3px; background: #ff334b; border: ${color === '#ff334b' ? '2px solid #fff' : '1px solid rgba(0,0,0,0.4)'}; cursor: pointer;" title="Red Marker"></button>
                      <button type="button" class="btn-sidebar-hl-color" data-index="${idx}" data-color="#00f0ff" style="width: 18px; height: 18px; border-radius: 3px; background: #00f0ff; border: ${color === '#00f0ff' ? '2px solid #fff' : '1px solid rgba(0,0,0,0.4)'}; cursor: pointer;" title="Cyan Marker"></button>
                      <button type="button" class="btn-sidebar-hl-color" data-index="${idx}" data-color="#10b981" style="width: 18px; height: 18px; border-radius: 3px; background: #10b981; border: ${color === '#10b981' ? '2px solid #fff' : '1px solid rgba(0,0,0,0.4)'}; cursor: pointer;" title="Green Marker"></button>
                    </div>
                    <span style="font-size: 10px; color: #94a3b8;">${(hl.duration || 0.6).toFixed(1)}s sweep</span>
                  </div>
                </div>
              `;
            }).join('');

            hlListEl.querySelectorAll('.btn-sidebar-del-hl').forEach(b => {
              b.addEventListener('click', (e) => {
                e.stopPropagation();
                const dIdx = parseInt(e.currentTarget.dataset.index);
                if (clip.highlights && clip.highlights[dIdx] !== undefined) {
                  clip.highlights.splice(dIdx, 1);
                  window._selectedHighlightIndex = Math.max(0, clip.highlights.length - 1);
                  recordState('Delete Highlight Line');
                  playSFX('pop');
                  renderCanvas();
                  renderAllTimelineTracks();
                  updateInspector();
                  saveProjectState(false);
                }
              });
            });

            hlListEl.querySelectorAll('.btn-sidebar-hl-color').forEach(b => {
              b.addEventListener('click', (e) => {
                e.stopPropagation();
                const cIdx = parseInt(e.currentTarget.dataset.index);
                const newColor = e.currentTarget.dataset.color;
                if (clip.highlights && clip.highlights[cIdx]) {
                  clip.highlights[cIdx].color = newColor;
                  recordState('Change Highlight Color');
                  renderCanvas();
                  updateInspector();
                  saveProjectState(false);
                }
              });
            });

            hlListEl.querySelectorAll('.sidebar-hl-item').forEach(el => {
              el.addEventListener('click', (e) => {
                if (e.target.closest('.btn-sidebar-del-hl') || e.target.closest('.btn-sidebar-hl-color')) return;
                const sIdx = parseInt(el.dataset.index);
                window._selectedHighlightIndex = sIdx;
                updateInspector();
                renderCanvas();
              });
            });
          }
        }

        // Bind + Add Line button
        const btnAddLine = document.getElementById('btn-sidebar-add-highlight');
        if (btnAddLine) {
          btnAddLine.onclick = () => {
            if (!Array.isArray(clip.highlights)) clip.highlights = [];
            const relT = Math.max(0, currentTime - clip.start);
            const lineNum = clip.highlights.length;
            const newY = Math.min(0.85, 0.468 + (lineNum * 0.046));
            clip.highlights.push({
              x: 0.235,
              y: newY,
              w: 0.495,
              h: 0.046,
              color: '#ffff00',
              startTime: parseFloat(relT.toFixed(2)),
              duration: 0.7
            });
            window._selectedHighlightIndex = clip.highlights.length - 1;
            recordState('Add Highlight Line');
            playSFX('pop');
            renderCanvas();
            renderAllTimelineTracks();
            updateInspector();
            saveProjectState(false);
          };
        }

        // Sync Checkboxes for Optional Focus & Framing
        const chkWhiteout = document.getElementById('chk-sidebar-whiteout');
        const badgeWhiteout = document.getElementById('badge-whiteout-status');
        const chkDarkout = document.getElementById('chk-sidebar-darkout');
        const badgeDarkout = document.getElementById('badge-darkout-status');
        const chkPunch = document.getElementById('chk-sidebar-punch-zoom');
        const badgePunch = document.getElementById('badge-punch-status');
        const chkLoupe = document.getElementById('chk-sidebar-loupe');
        const badgeLoupe = document.getElementById('badge-loupe-status');

        const isWhite = !!(clip.docFocus && clip.docStyle === 'white');
        const isDark = !!(clip.docFocus && clip.docStyle === 'dark');
        const isPunch = (clip.zoomEffect === 'snap');
        const isLoupe = (clip.zoomEffect === 'loupe');

        if (chkWhiteout) {
          chkWhiteout.checked = isWhite;
          if (badgeWhiteout) {
            badgeWhiteout.textContent = isWhite ? 'Active' : 'Off';
            badgeWhiteout.style.color = isWhite ? '#38bdf8' : 'var(--text-muted)';
          }
          chkWhiteout.onchange = () => {
            clip.docFocus = chkWhiteout.checked;
            clip.docStyle = 'white';
            if (clip.docFocus && !clip.docFocusRect) clip.docFocusRect = { x: 0.15, y: 0.35, w: 0.70, h: 0.28 };
            if (clip.docFocus) playSFX('pop');
            recordState('Toggle Whiteout Fade');
            renderCanvas();
            renderAllTimelineTracks();
            updateInspector();
            saveProjectState(false);
          };
        }

        if (chkDarkout) {
          chkDarkout.checked = isDark;
          if (badgeDarkout) {
            badgeDarkout.textContent = isDark ? 'Active' : 'Off';
            badgeDarkout.style.color = isDark ? '#a855f7' : 'var(--text-muted)';
          }
          chkDarkout.onchange = () => {
            clip.docFocus = chkDarkout.checked;
            clip.docStyle = 'dark';
            if (clip.docFocus && !clip.docFocusRect) clip.docFocusRect = { x: 0.15, y: 0.35, w: 0.70, h: 0.28 };
            if (clip.docFocus) playSFX('pop');
            recordState('Toggle Dark Spotlight');
            renderCanvas();
            renderAllTimelineTracks();
            updateInspector();
            saveProjectState(false);
          };
        }

        if (chkPunch) {
          chkPunch.checked = isPunch;
          if (badgePunch) {
            badgePunch.textContent = isPunch ? 'Active' : 'Off';
            badgePunch.style.color = isPunch ? '#ff334b' : 'var(--text-muted)';
          }
          chkPunch.onchange = () => {
            clip.zoomEffect = chkPunch.checked ? 'snap' : null;
            if (chkPunch.checked) {
              if (!clip.zoomScale) clip.zoomScale = 1.35;
              clip.zoomStartTime = Math.max(0, currentTime - clip.start);
              playSFX('snap_zoom');
            }
            recordState('Toggle Punch Zoom');
            renderCanvas();
            renderAllTimelineTracks();
            updateInspector();
            saveProjectState(false);
          };
        }

        if (chkLoupe) {
          chkLoupe.checked = isLoupe;
          if (badgeLoupe) {
            badgeLoupe.textContent = isLoupe ? 'Active' : 'Off';
            badgeLoupe.style.color = isLoupe ? '#00f0ff' : 'var(--text-muted)';
          }
          chkLoupe.onchange = () => {
            clip.zoomEffect = chkLoupe.checked ? 'loupe' : null;
            if (chkLoupe.checked) {
              if (!clip.zoomScale) clip.zoomScale = 2.0;
              if (!clip.loupeRadius) clip.loupeRadius = 110;
              clip.zoomStartTime = Math.max(0, currentTime - clip.start);
              playSFX('snap_zoom');
            }
            recordState('Toggle Loupe Callout');
            renderCanvas();
            renderAllTimelineTracks();
            updateInspector();
            saveProjectState(false);
          };
        }

        // Normalize spotlights array for UI
        if (!Array.isArray(clip.spotlights) && clip.docFocus && clip.docFocusRect) {
          clip.spotlights = [{
            rect: clip.docFocusRect,
            style: clip.docStyle || 'dark',
            dimOpacity: clip.docDimOpacity !== undefined ? clip.docDimOpacity : 0.65,
            feather: clip.docFeather !== undefined ? clip.docFeather : (clip.docStyle === 'white' ? 18 : 16),
            startTime: clip.docFocusStartTime !== undefined ? clip.docFocusStartTime : 0.4,
            duration: clip.docFocusDuration || 2.5
          }];
        }

        const spotCount = Array.isArray(clip.spotlights) ? clip.spotlights.length : (clip.docFocus ? 1 : 0);
        const hasFocus = spotCount > 0;
        const hlCount = clip.highlights ? clip.highlights.length : 0;
        const hasScroll = !!clip.docScroll;
        const totalEffects = spotCount + hlCount + (hasScroll ? 1 : 0);

        if (docBadge) {
          docBadge.textContent = totalEffects > 0 ? `${totalEffects} Effects` : 'Off';
          docBadge.style.color = totalEffects > 0 ? '#38bdf8' : 'var(--text-muted)';
        }

        // Render Apple-style minimalist effect sequence chips
        const seqContainer = document.getElementById('inspector-fx-sequence-container');
        const chipsList = document.getElementById('inspector-fx-chips-list');
        const totalCountLbl = document.getElementById('inspector-fx-total-count');

        if (seqContainer && chipsList) {
          if (totalEffects > 0) {
            seqContainer.style.display = 'block';
            if (totalCountLbl) totalCountLbl.textContent = `${totalEffects} effect${totalEffects > 1 ? 's' : ''}`;
            chipsList.innerHTML = '';

            let currentEffectNum = 1;

            // Spotlights chips
            if (Array.isArray(clip.spotlights)) {
              clip.spotlights.forEach((sp, idx) => {
                const num = currentEffectNum++;
                const chip = document.createElement('button');
                chip.type = 'button';
                const isSelected = window._activeFxEdit?.type === 'spotlight' && window._activeFxEdit?.index === idx;
                chip.style.cssText = `
                  display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 12px;
                  font-size: 10.5px; font-weight: 500; cursor: pointer; transition: all 0.15s ease;
                  background: ${isSelected ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255,255,255,0.06)'};
                  color: ${isSelected ? '#38bdf8' : '#e2e8f0'};
                  border: 1px solid ${isSelected ? '#38bdf8' : 'rgba(255,255,255,0.12)'};
                `;
                chip.innerHTML = `<span style="font-weight:700; color:#38bdf8;">${num}</span> Spotlight (${(sp.duration || 2.5).toFixed(1)}s)`;
                chip.addEventListener('click', () => {
                  window._activeFxEdit = { type: 'spotlight', index: idx };
                  currentTime = clip.start + (sp.startTime !== undefined ? sp.startTime : 0.4);
                  renderCanvas();
                  renderAllTimelineTracks();
                  updateUI();
                });
                chipsList.appendChild(chip);
              });
            }

            // Camera scroll chip if active
            if (hasScroll) {
              const num = currentEffectNum++;
              const chip = document.createElement('button');
              chip.type = 'button';
              const isSelected = window._activeFxEdit?.type === 'scroll';
              chip.style.cssText = `
                display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 12px;
                font-size: 10.5px; font-weight: 500; cursor: pointer; transition: all 0.15s ease;
                background: ${isSelected ? 'rgba(16, 185, 129, 0.25)' : 'rgba(255,255,255,0.06)'};
                color: ${isSelected ? '#10b981' : '#e2e8f0'};
                border: 1px solid ${isSelected ? '#10b981' : 'rgba(255,255,255,0.12)'};
              `;
              chip.innerHTML = `<span style="font-weight:700; color:#10b981;">${num}</span> Scroll (${(clip.docScrollSpeed || 3.0).toFixed(1)}s)`;
              chip.addEventListener('click', () => {
                window._activeFxEdit = { type: 'scroll' };
                currentTime = clip.start + (clip.docScrollLinger || 1.0);
                renderCanvas();
                renderAllTimelineTracks();
                updateUI();
              });
              chipsList.appendChild(chip);
            }

            // Highlight chips
            if (clip.highlights) {
              clip.highlights.forEach((hl, idx) => {
                const num = currentEffectNum++;
                const chip = document.createElement('button');
                chip.type = 'button';
                const isSelected = window._activeFxEdit?.type === 'highlight' && window._activeFxEdit?.index === idx;
                chip.style.cssText = `
                  display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 12px;
                  font-size: 10.5px; font-weight: 500; cursor: pointer; transition: all 0.15s ease;
                  background: ${isSelected ? 'rgba(0, 240, 255, 0.25)' : 'rgba(255,255,255,0.06)'};
                  color: ${isSelected ? '#00f0ff' : '#e2e8f0'};
                  border: 1px solid ${isSelected ? '#00f0ff' : 'rgba(255,255,255,0.12)'};
                `;
                chip.innerHTML = `<span style="font-weight:700; color:#00f0ff;">${num}</span> Highlight (${(hl.duration || 0.6).toFixed(1)}s)`;
                chip.addEventListener('click', () => {
                  window._activeFxEdit = { type: 'highlight', index: idx };
                  window._selectedHighlightIndex = idx;
                  currentTime = clip.start + (hl.startTime !== undefined ? hl.startTime : 0.4);
                  renderCanvas();
                  renderAllTimelineTracks();
                  updateUI();
                });
                chipsList.appendChild(chip);
              });
            }

            // Active effect inline duration editor
            const activeEditBox = document.getElementById('inspector-fx-active-edit');
            const activeTitle = document.getElementById('inspector-fx-active-title');
            const activeDurVal = document.getElementById('inspector-fx-active-dur-val');
            const activeDurInput = document.getElementById('inspector-fx-active-dur');

            if (activeEditBox && window._activeFxEdit) {
              activeEditBox.style.display = 'block';
              if (window._activeFxEdit.type === 'spotlight' && Array.isArray(clip.spotlights)) {
                const sp = clip.spotlights[window._activeFxEdit.index] || clip.spotlights[0];
                if (sp) {
                  const d = sp.duration || 2.5;
                  if (activeTitle) activeTitle.textContent = `Spotlight #${window._activeFxEdit.index + 1} Duration`;
                  if (activeDurVal) activeDurVal.textContent = `${d.toFixed(1)}s`;
                  if (activeDurInput) activeDurInput.value = Math.round(d * 10);
                }
              } else if (window._activeFxEdit.type === 'highlight' && clip.highlights) {
                const hl = clip.highlights[window._activeFxEdit.index] || clip.highlights[0];
                if (hl) {
                  const d = hl.duration || 0.6;
                  if (activeTitle) activeTitle.textContent = `Highlight #${window._activeFxEdit.index + 1} Duration`;
                  if (activeDurVal) activeDurVal.textContent = `${d.toFixed(1)}s`;
                  if (activeDurInput) activeDurInput.value = Math.round(d * 10);
                }
              } else if (window._activeFxEdit.type === 'scroll') {
                const d = clip.docScrollSpeed || 3.0;
                if (activeTitle) activeTitle.textContent = 'Camera Scroll Duration';
                if (activeDurVal) activeDurVal.textContent = `${d.toFixed(1)}s`;
                if (activeDurInput) activeDurInput.value = Math.round(d * 10);
              }
            } else if (activeEditBox) {
              activeEditBox.style.display = 'none';
            }
          } else {
            seqContainer.style.display = 'none';
          }
        }

        const btnDocWhite = document.getElementById('btn-inspector-doc-white');
        const btnDocDark = document.getElementById('btn-inspector-doc-dark');

        const hasWhiteFocus = hasFocus && (clip.docStyle !== 'dark');
        const hasDarkFocus = hasFocus && (clip.docStyle === 'dark');

        if (btnDocWhite) {
          btnDocWhite.style.borderColor = hasWhiteFocus ? '#38bdf8' : '';
          btnDocWhite.style.color = hasWhiteFocus ? '#38bdf8' : '';
        }
        if (btnDocDark) {
          btnDocDark.style.borderColor = hasDarkFocus ? '#a855f7' : '';
          btnDocDark.style.color = hasDarkFocus ? '#a855f7' : '';
        }
        if (btnDocHl) {
          btnDocHl.style.borderColor = hlCount > 0 ? '#38bdf8' : '';
          btnDocHl.style.color = hlCount > 0 ? '#38bdf8' : '';
        }

        if ((hasFocus || hlCount > 0) && docBody) {
          docBody.style.display = 'block';
          const isWhite = (clip.docStyle !== 'dark');
          const btnWhite = document.getElementById('btn-doc-style-white');
          const btnDark = document.getElementById('btn-doc-style-dark');
          if (btnWhite) btnWhite.classList.toggle('active', isWhite);
          if (btnDark) btnDark.classList.toggle('active', !isWhite);

          const lblDim = document.getElementById('label-doc-dim');
          if (lblDim) lblDim.textContent = isWhite ? 'Whiteout Fade Level' : 'Dark Dim Level';

          const dimInput = document.getElementById('inspector-doc-dim');
          const dimVal = document.getElementById('inspector-doc-dim-val');
          const curDim = Math.round((clip.docDimOpacity !== undefined ? clip.docDimOpacity : 0.65) * 100);
          if (dimInput) dimInput.value = curDim;
          if (dimVal) dimVal.textContent = `${curDim}%`;

          const featherInput = document.getElementById('inspector-doc-feather');
          const featherVal = document.getElementById('inspector-doc-feather-val');
          const curFeather = clip.docFeather !== undefined ? clip.docFeather : (isWhite ? 18 : 16);
          if (featherInput) featherInput.value = curFeather;
          if (featherVal) featherVal.textContent = `${curFeather}px`;

          const speedInput = document.getElementById('inspector-doc-speed');
          const speedVal = document.getElementById('inspector-doc-speed-val');
          const curSpeed = clip.docSweepSpeed !== undefined ? clip.docSweepSpeed : 0.6;
          if (speedInput) speedInput.value = Math.round(curSpeed * 10);
          if (speedVal) speedVal.textContent = `${curSpeed.toFixed(1)}s / line`;

          // Sync Un-whiteout / Timed Auto-Restore settings
          const btnUnwhiteout = document.getElementById('btn-toggle-unwhiteout');
          const rowUnwhiteoutSlider = document.getElementById('row-unwhiteout-slider');
          const durInput = document.getElementById('inspector-doc-focus-dur');
          const durVal = document.getElementById('inspector-doc-focus-dur-val');
          const hasTimedFocus = (clip.docFocusDuration && clip.docFocusDuration > 0);
          if (btnUnwhiteout) {
            btnUnwhiteout.textContent = hasTimedFocus ? 'Timed (Auto-Restore)' : 'Hold Whole Clip';
            btnUnwhiteout.style.color = hasTimedFocus ? '#38bdf8' : 'var(--text-muted)';
            btnUnwhiteout.style.borderColor = hasTimedFocus ? '#38bdf8' : '';
          }
          if (rowUnwhiteoutSlider) rowUnwhiteoutSlider.style.display = hasTimedFocus ? 'block' : 'none';
          if (durInput && hasTimedFocus) durInput.value = Math.round(clip.docFocusDuration * 10);
          if (durVal && hasTimedFocus) durVal.textContent = `${clip.docFocusDuration.toFixed(1)}s`;

          // Sync highlighter color picker & presets
          const colorInput = document.getElementById('inspector-doc-hl-color');
          const activeColor = clip.docHlColor || (clip.highlights && clip.highlights.length > 0 ? clip.highlights[clip.highlights.length - 1].color : '#38bdf8');
          if (colorInput) colorInput.value = activeColor;
          document.querySelectorAll('.hl-preset-btn').forEach(btn => {
            const c = btn.getAttribute('data-color');
            const isActive = c && activeColor && c.toLowerCase() === activeColor.toLowerCase();
            btn.style.boxShadow = isActive ? '0 0 0 2px #ffffff' : 'none';
            btn.style.fontWeight = isActive ? 'bold' : 'normal';
          });
        } else if (docBody) {
          docBody.style.display = 'none';
        }
      } else {
        docFocusSection.style.display = 'none';
      }
    }

    // Document Camera Scroll / Flow Inspector Section
    const docScrollSection = document.getElementById('inspector-doc-scroll-section');
    if (docScrollSection) {
      if (trackType === 'image' || trackType === 'video') {
        docScrollSection.style.display = 'block';
        const scrollBadge = document.getElementById('inspector-doc-scroll-badge');
        const scrollBody = document.getElementById('inspector-doc-scroll-controls-body');
        const hasScroll = !!clip.docScroll;
        if (scrollBadge) {
          scrollBadge.textContent = hasScroll ? (clip.docScrollMode === 'across' ? 'Horizontal' : clip.docScrollMode === 'zigzag' ? 'Highlight Flow' : 'Top to Bottom') : 'Off';
          scrollBadge.style.color = hasScroll ? '#10b981' : 'var(--text-muted)';
        }
        if (scrollBody) scrollBody.style.display = hasScroll ? 'block' : 'none';

        document.querySelectorAll('.doc-scroll-preset-btn').forEach(btn => {
          const mode = btn.getAttribute('data-mode');
          btn.classList.toggle('active', hasScroll && clip.docScrollMode === mode);
        });

        const distInput = document.getElementById('inspector-doc-scroll-dist');
        const distVal = document.getElementById('inspector-doc-scroll-dist-val');
        const curDist = clip.docScrollDistance || 280;
        if (distInput) distInput.value = curDist;
        if (distVal) distVal.textContent = `${curDist}px`;

        const lingerInput = document.getElementById('inspector-doc-scroll-linger');
        const lingerVal = document.getElementById('inspector-doc-scroll-linger-val');
        const curLinger = clip.docScrollLinger !== undefined ? clip.docScrollLinger : 1.0;
        if (lingerInput) lingerInput.value = Math.round(curLinger * 10);
        if (lingerVal) lingerVal.textContent = `${curLinger.toFixed(1)}s`;

        const speedInput = document.getElementById('inspector-doc-scroll-speed');
        const speedVal = document.getElementById('inspector-doc-scroll-speed-val');
        const curSpeed = clip.docScrollSpeed !== undefined ? clip.docScrollSpeed : 3.0;
        if (speedInput) speedInput.value = Math.round(curSpeed * 10);
        if (speedVal) speedVal.textContent = `${curSpeed.toFixed(1)}s`;
      } else {
        docScrollSection.style.display = 'none';
      }
    }

    // Motion Blur Crowds Inspector Section
    const crowdSection = document.getElementById('inspector-crowd-motion-section');
    if (crowdSection) {
      if (trackType === 'image' || trackType === 'video') {
        crowdSection.style.display = 'block';
        const badge = document.getElementById('inspector-crowd-motion-badge');
        const body = document.getElementById('inspector-crowd-motion-controls-body');
        const hasCrowd = !!clip.motionBlurCrowd;
        const wps = clip.crowdWaypoints || [];
        if (badge) {
          badge.textContent = hasCrowd ? (wps.length > 0 ? `${wps.length} Points` : 'Active') : 'Off';
          badge.style.color = hasCrowd ? '#00f0ff' : 'var(--text-muted)';
        }
        if (body) body.style.display = hasCrowd ? 'block' : 'none';

        const modeLabel = document.getElementById('inspector-crowd-mode-label');
        const isWide = clip.crowdZoomMode === 'wide';
        if (modeLabel) modeLabel.textContent = isWide ? 'Zoom-Out Wide' : 'Close-In Push';
        const btnClose = document.getElementById('btn-inspector-crowd-mode-close');
        const btnWide = document.getElementById('btn-inspector-crowd-mode-wide');
        if (btnClose) btnClose.classList.toggle('active', !isWide);
        if (btnWide) btnWide.classList.toggle('active', isWide);

        const countEl = document.getElementById('inspector-crowd-waypoints-count');
        if (countEl) countEl.textContent = `${wps.length} Persons`;
      } else {
        crowdSection.style.display = 'none';
      }
    }

    document.getElementById('btn-update-text').style.display = 'none';
    document.getElementById('btn-delete-text').style.display = 'none';

    // Scroll inspector into view in sidebar
    inspector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // Update Canva-Style Contextual Dynamic Top Action Bar
  updateCanvaContextBar(clip, trackType);

  // Update Apple-style Fullscreen Floating HUD
  updateAppleFullscreenHud();
}

// Clip Mouse Interaction: Dragging to Move & Resizing Duration
function attachClipInteractions(blockEl, clip, trackType) {
  // Right-click context menu on timeline block
  blockEl.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    selectClip(clip, trackType);
    showStudioContextMenu(e.clientX, e.clientY, clip, trackType);
  });

  // Fluid Mouse Dragging & Gesture Handling
  blockEl.addEventListener('mousedown', (e) => {
    if (e.target.classList.contains('clip-handle') || e.target.closest('.clip-hover-delete')) return;
    if (e.button !== 0) return; // Only left click

    // Check if track is locked
    if (typeof isTrackLocked === 'function' && isTrackLocked(trackType)) {
      showTextTimingAlert('Track is locked. Unlock to edit.', 'warning');
      setTimeout(() => showTextTimingAlert(''), 2000);
      return;
    }

    if (activeTool === 'delete') {
      e.stopPropagation();
      recordState('Delete Clip');
      deleteClip(trackType, clip.id);
      return;
    }

    if (activeTool === 'split') {
      e.stopPropagation();
      const rect = block.getBoundingClientRect();
      const clickRatio = Math.max(0.01, Math.min(0.99, (e.clientX - rect.left) / rect.width));
      const clickTime = clip.start + (clickRatio * clip.duration);
      currentTime = clickTime;
      updatePlayheadUI();
      if (splitClipAtTime(trackType, clip, clickTime)) {
        showTextTimingAlert('Split clip at ' + formatTimecode(clickTime), 'success');
        setTimeout(() => showTextTimingAlert(''), 1500);
      }
      return;
    }

    // SLIP TOOL INTERACTION (Y): Shift internal media offset without moving clip position
    if (activeTool === 'slip') {
      const initialOffset = clip.mediaOffset || 0;
      let hasSlipped = false;
      const onSlipMove = (moveEv) => {
        const deltaX = moveEv.clientX - startX;
        if (!hasSlipped && Math.abs(deltaX) > 4) {
          hasSlipped = true;
          document.body.style.cursor = 'ew-resize';
        }
        if (hasSlipped) {
          const deltaSec = deltaX / pps;
          clip.mediaOffset = Math.max(0, initialOffset - deltaSec);
          showTextTimingAlert(`Slip: ${(deltaSec >= 0 ? '+' : '') + deltaSec.toFixed(2)}s | In-Point: ${formatTimecode(clip.mediaOffset)}`, 'info');
          renderCanvas();
        }
      };
      const onSlipUp = () => {
        window.removeEventListener('mousemove', onSlipMove);
        window.removeEventListener('mouseup', onSlipUp);
        document.body.style.cursor = '';
        if (hasSlipped) {
          recordState('Slip Clip Content');
          showTextTimingAlert(`Slipped clip content to ${formatTimecode(clip.mediaOffset || 0)}`, 'success');
          setTimeout(() => showTextTimingAlert(''), 1800);
        }
      };
      window.addEventListener('mousemove', onSlipMove);
      window.addEventListener('mouseup', onSlipUp);
      return;
    }

    // SLIDE TOOL INTERACTION (U): Slide clip between neighbors while preserving sequence timing
    if (activeTool === 'slide') {
      let hasSlid = false;
      const trackClips = (timelineClips[trackType] || []).slice().sort((a,b) => a.start - b.start);
      const clipIdx = trackClips.findIndex(c => c.id === clip.id);
      const prevClip = clipIdx > 0 ? trackClips[clipIdx - 1] : null;
      const nextClip = clipIdx < trackClips.length - 1 ? trackClips[clipIdx + 1] : null;
      const origStart = clip.start;
      const origPrevDur = prevClip ? prevClip.duration : 0;
      const origNextStart = nextClip ? nextClip.start : 0;
      const origNextDur = nextClip ? nextClip.duration : 0;

      const onSlideMove = (moveEv) => {
        const deltaX = moveEv.clientX - startX;
        if (!hasSlid && Math.abs(deltaX) > 4) {
          hasSlid = true;
          document.body.style.cursor = 'col-resize';
        }
        if (hasSlid) {
          const deltaSec = deltaX / pps;
          let clampedDelta = deltaSec;
          if (prevClip) clampedDelta = Math.max(-(origPrevDur - 0.3), clampedDelta);
          if (nextClip) clampedDelta = Math.min((origNextDur - 0.3), clampedDelta);

          clip.start = Math.max(0, origStart + clampedDelta);
          if (prevClip) prevClip.duration = origPrevDur + clampedDelta;
          if (nextClip) {
            nextClip.start = origNextStart + clampedDelta;
            nextClip.duration = origNextDur - clampedDelta;
          }
          blockEl.style.left = `${clip.start * pps}px`;
          renderAllTimelineTracks();
          renderCanvas();
          showTextTimingAlert(`Slide: ${(clampedDelta >= 0 ? '+' : '') + clampedDelta.toFixed(2)}s`, 'info');
        }
      };
      const onSlideUp = () => {
        window.removeEventListener('mousemove', onSlideMove);
        window.removeEventListener('mouseup', onSlideUp);
        document.body.style.cursor = '';
        if (hasSlid) {
          recordState('Slide Clip Along Track');
          renderAllTimelineTracks();
          showTextTimingAlert('Slide edit complete.', 'success');
          setTimeout(() => showTextTimingAlert(''), 1800);
        }
      };
      window.addEventListener('mousemove', onSlideMove);
      window.addEventListener('mouseup', onSlideUp);
      return;
    }

    // Always select the clip immediately on mousedown
    selectClip(clip, trackType);

    const startX = e.clientX;
    const initialStart = clip.start;
    let hasDragged = false;
    const DRAG_THRESHOLD_PX = 10;
    const SNAP_THRESHOLD_SEC = 0.25;

    const onMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      if (!hasDragged && Math.abs(deltaX) > DRAG_THRESHOLD_PX) {
        hasDragged = true;
        blockEl.classList.add('is-dragging');
        blockEl.classList.add('is-drag-preview');
        document.body.style.cursor = 'grabbing';
      }

      if (hasDragged) {
        const deltaSec = deltaX / pps;
        let newStart = Math.max(0, initialStart + deltaSec);

        // Snap to playhead
        if (Math.abs(newStart - currentTime) <= SNAP_THRESHOLD_SEC) {
          newStart = currentTime;
          blockEl.classList.add('is-snapped');
        } else {
          blockEl.classList.remove('is-snapped');
        }

        // Snap to neighbor clip boundaries
        const otherClips = (timelineClips[trackType] || []).filter(c => c.id !== clip.id);
        for (const other of otherClips) {
          const otherEnd = other.start + other.duration;
          if (Math.abs(newStart - otherEnd) <= SNAP_THRESHOLD_SEC) {
            newStart = otherEnd;
            blockEl.classList.add('is-snapped');
            break;
          }
          if (Math.abs((newStart + clip.duration) - other.start) <= SNAP_THRESHOLD_SEC) {
            newStart = Math.max(0, other.start - clip.duration);
            blockEl.classList.add('is-snapped');
            break;
          }
        }

        clip.start = newStart;
        blockEl.style.left = `${clip.start * pps}px`;

        // Update live timecode inputs
        const si = document.getElementById('inspector-start-input');
        const tsi = document.getElementById('text-start-input');
        if (si) si.value = formatTimecode(clip.start);
        if (tsi) tsi.value = formatTimecode(clip.start);
      }
    };

    const onMouseUp = (upEvent) => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      document.body.style.cursor = '';

      if (hasDragged) {
        blockEl.classList.remove('is-dragging');
        blockEl.classList.remove('is-drag-preview');
        blockEl.classList.remove('is-snapped');

        // Automatic exchange/reorder: sort clips chronologically
        timelineClips[trackType].sort((a, b) => a.start - b.start);
        recordState('Move Clip');
        renderAllTimelineTracks();
        if (trackType === 'text') renderAllTextsOverview();
        showTextTimingAlert('Clip moved to ' + formatTimecode(clip.start), 'info');
        setTimeout(() => showTextTimingAlert(''), 1500);
      } else {
        // Simple click without drag -> seek playhead to the exact clicked point in the clip
        const tracksContainer = document.getElementById('timeline-tracks');
        if (tracksContainer) {
          const rect = tracksContainer.getBoundingClientRect();
          const clickX = (upEvent ? upEvent.clientX : startX) - rect.left + tracksContainer.scrollLeft;
          seekToTime(Math.max(0, clickX / pps));
        } else {
          seekToTime(clip.start);
        }
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });

  // Resize Left Edge (trim start)
  const leftHandle = blockEl.querySelector('.clip-handle-left');
  leftHandle.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const initialStart = clip.start;
    const initialDuration = clip.duration;

    const onMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaSec = deltaX / pps;
      const newStart = Math.max(0, initialStart + deltaSec);
      const newDuration = Math.max(0.5, initialDuration - (newStart - initialStart));
      clip.start = newStart;
      clip.duration = newDuration;
      blockEl.style.left = `${clip.start * pps}px`;
      blockEl.style.width = `${clip.duration * pps}px`;
      if (selectedClip && selectedClip.clip.id === clip.id) {
        const si = document.getElementById('inspector-start-input');
        const di = document.getElementById('inspector-dur-input');
        const tsi = document.getElementById('text-start-input');
        const tdi = document.getElementById('text-dur-input');
        if (si) si.value = formatTimecode(clip.start);
        if (di) di.value = formatTimecode(clip.duration);
        if (tsi) tsi.value = formatTimecode(clip.start);
        if (tdi) tdi.value = formatTimecode(clip.duration);
        if (trackType === 'text') {
          const conflicts = checkTextTimingConflict(clip.id, clip.start, clip.duration);
          if (conflicts.length > 0) {
            showTextTimingAlert(`Time Conflict: Overlaps with "${conflicts[0].text || 'another text'}" (${formatTimecode(conflicts[0].start)} - ${formatTimecode(conflicts[0].start + conflicts[0].duration)})`, 'warning');
          } else {
            showTextTimingAlert('');
          }
        }
      }
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      recordState('Trim Clip Start');
      renderAllTimelineTracks();
      if (trackType === 'text') {
        renderAllTextsOverview();
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });

  // Resize Right Edge (trim end)
  const rightHandle = blockEl.querySelector('.clip-handle-right');
  rightHandle.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const initialDuration = clip.duration;

    const onMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaSec = deltaX / pps;
      clip.duration = Math.max(0.5, initialDuration + deltaSec);
      blockEl.style.width = `${clip.duration * pps}px`;
      if (selectedClip && selectedClip.clip.id === clip.id) {
        const di = document.getElementById('inspector-dur-input');
        const tdi = document.getElementById('text-dur-input');
        if (di) di.value = formatTimecode(clip.duration);
        if (tdi) tdi.value = formatTimecode(clip.duration);
        if (trackType === 'text') {
          const conflicts = checkTextTimingConflict(clip.id, clip.start, clip.duration);
          if (conflicts.length > 0) {
            showTextTimingAlert(`Time Conflict: Overlaps with "${conflicts[0].text || 'another text'}" (${formatTimecode(conflicts[0].start)} - ${formatTimecode(conflicts[0].start + conflicts[0].duration)})`, 'warning');
          } else {
            showTextTimingAlert('');
          }
        }
      }
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      recordState('Trim Clip End');
      renderAllTimelineTracks();
      if (trackType === 'text') {
        renderAllTextsOverview();
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });
}

function deleteClip(trackType, clipId) {
  if (timelineClips[trackType]) {
    timelineClips[trackType] = timelineClips[trackType].filter(c => c.id !== clipId);
    if (selectedClip && selectedClip.clip.id === clipId) {
      selectedClip = null;
      document.getElementById('card-clip-inspector').style.display = 'none';
      document.getElementById('btn-update-text').style.display = 'none';
      document.getElementById('btn-delete-text').style.display = 'none';
    }
    renderAllTimelineTracks();
    if (trackType === 'text') renderAllTextsOverview();
  }
}

function splitClipAtTime(trackType, clip, splitTime) {
  if (!clip || !trackType) return false;
  if (isTrackLocked(trackType)) {
    showTextTimingAlert('Track is locked.', 'warning');
    setTimeout(() => showTextTimingAlert(''), 1500);
    return false;
  }
  if (splitTime <= clip.start || splitTime >= (clip.start + clip.duration)) {
    return false;
  }
  const originalEnd = clip.start + clip.duration;
  const firstDuration = splitTime - clip.start;
  const secondDuration = originalEnd - splitTime;

  // Update first half duration
  clip.duration = firstDuration;

  // Create second half with cloned properties and unique ID
  const secondHalf = JSON.parse(JSON.stringify(clip));
  secondHalf.id = `clip-${trackType}-${Date.now()}`;
  secondHalf.start = splitTime;
  secondHalf.duration = secondDuration;

  // If video clip has inPoint, offset it
  if (secondHalf.file && typeof secondHalf.file.inPoint === 'number') {
    secondHalf.file.inPoint += firstDuration;
  }

  if (!timelineClips[trackType]) timelineClips[trackType] = [];
  timelineClips[trackType].push(secondHalf);
  timelineClips[trackType].sort((a, b) => a.start - b.start);

  // If there are storyboard scenes (e.g., Scene 1), split the active scene into Scene 1 and Scene 2
  if (Array.isArray(window.projectScenes) && window.projectScenes.length > 0) {
    const scIdx = window.projectScenes.findIndex(sc => splitTime > sc.start && splitTime < (sc.start + sc.duration));
    if (scIdx !== -1) {
      const parentSc = window.projectScenes[scIdx];
      const origScEnd = parentSc.start + parentSc.duration;
      const firstScDur = splitTime - parentSc.start;
      const secondScDur = origScEnd - splitTime;
      parentSc.duration = firstScDur;

      const secondSc = JSON.parse(JSON.stringify(parentSc));
      secondSc.id = `scene-${Date.now()}`;
      secondSc.start = splitTime;
      secondSc.duration = secondScDur;
      secondSc.title = `Scene ${window.projectScenes.length + 1}`;
      window.projectScenes.splice(scIdx + 1, 0, secondSc);
      if (typeof refreshTimelineScenesUI === 'function') refreshTimelineScenesUI();
    }
  }

  recordState('Split Clip');
  renderAllTimelineTracks();
  if (typeof refreshTimelineScenesUI === 'function') refreshTimelineScenesUI();
  selectClip(secondHalf, trackType);
  return true;
}

function splitClipAtPlayhead(trackType, clip) {
  return splitClipAtTime(trackType, clip, currentTime);
}

// Setup Drag & Drop Listeners onto Track Rows
// Setup Drag & Drop Listeners onto Track Rows
function initTimelineDragAndDrop() {
  const tracks = document.querySelectorAll('.timeline-tracks .track');
  tracks.forEach(trackEl => {
    trackEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      trackEl.classList.add('track-drag-over');
      e.dataTransfer.dropEffect = 'copy';
    });

    trackEl.addEventListener('dragleave', () => {
      trackEl.classList.remove('track-drag-over');
    });

    trackEl.addEventListener('drop', (e) => {
      e.preventDefault();
      trackEl.classList.remove('track-drag-over');
      const dataStr = e.dataTransfer.getData('application/json');
      if (!dataStr) return;

      try {
        const file = JSON.parse(dataStr);
        const rect = trackEl.getBoundingClientRect();
        const dropX = e.clientX - rect.left;
        const dropSec = Math.max(0, dropX / pps);

        // Special handling for Chart template drag & drop
        if (file.isChart && file.chartConfig) {
          addChartClipToTimeline(file.chartConfig, dropSec, 6.0);
          showTextTimingAlert(`Added "${file.name || 'Chart'}" to timeline at ${formatTime(dropSec)}`, 'success');
          setTimeout(() => showTextTimingAlert(''), 2500);
          return;
        }

        // Auto-routing & lane enforcement:
        // Automatically route media files to their respective dedicated tracks
        let targetType = 'image';
        if (file.isVideo) {
          targetType = 'video';
        } else if (file.isAudio) {
          targetType = 'voiceover';
        } else if (file.isImage) {
          targetType = 'image';
        } else if (file.text !== undefined) {
          targetType = 'text';
        }

        // Inform user if file automatically snapped to correct lane
        const droppedLaneType = trackEl.dataset.trackType || '';
        if (droppedLaneType && droppedLaneType !== targetType) {
          const laneNames = {
            image: 'Images',
            video: 'Video Clips',
            voiceover: 'Voiceover',
            text: 'Kinetic Text',
            music: 'BGM Music'
          };
          showTextTimingAlert(`Auto-routed "${file.name || 'clip'}" to ${laneNames[targetType] || targetType} track.`, 'success');
          setTimeout(() => showTextTimingAlert(''), 2500);
        }

        addClipToTimeline(targetType, file, dropSec, file.duration || (file.isAudio ? 25 : 6));
      } catch(err) {
        console.error('Drop error:', err);
      }
    });
  });
}

// Centralized Studio Tool Switcher
function setStudioTool(toolName, docStyle = null) {
  activeTool = toolName;
  canvas.classList.remove('tool-snap-zoom', 'tool-loupe', 'tool-draw', 'tool-doc-focus', 'tool-doc-highlight');
  document.querySelectorAll('.timeline-tools .btn-tool, .apple-toolbar-group .btn-apple-tool').forEach(b => {
    if (!['tool-undo', 'tool-redo', 'tool-reset-timeline', 'tool-toggle-expand', 'tool-cut', 'tool-trim-left', 'tool-trim-right'].includes(b.id)) {
      b.classList.remove('active');
    }
  });

  document.body.classList.remove('tool-slip-active', 'tool-slide-active');

  if (toolName === 'select') {
    document.getElementById('tool-select')?.classList.add('active');
    toggleDrawingDock(false);
  } else if (toolName === 'split') {
    document.getElementById('tool-split')?.classList.add('active');
    toggleDrawingDock(false);
  } else if (toolName === 'slip') {
    document.getElementById('tool-slip')?.classList.add('active');
    document.body.classList.add('tool-slip-active');
    toggleDrawingDock(false);
  } else if (toolName === 'slide') {
    document.getElementById('tool-slide')?.classList.add('active');
    document.body.classList.add('tool-slide-active');
    toggleDrawingDock(false);
  } else if (toolName === 'delete') {
    document.getElementById('tool-delete')?.classList.add('active');
    toggleDrawingDock(false);
  } else if (toolName === 'snap-zoom') {
    canvas.classList.add('tool-snap-zoom');
    toggleDrawingDock(false);
    document.getElementById('btn-dropdown-fx')?.classList.add('active');
  } else if (toolName === 'loupe') {
    canvas.classList.add('tool-loupe');
    toggleDrawingDock(false);
    document.getElementById('btn-dropdown-fx')?.classList.add('active');
  } else if (toolName === 'doc-focus') {
    if (docStyle) window._activeDocStyle = docStyle;
    canvas.classList.add('tool-doc-focus');
    toggleDrawingDock(false);
    document.getElementById('btn-dropdown-fx')?.classList.add('active');
  } else if (toolName === 'doc-highlight') {
    canvas.classList.add('tool-doc-highlight');
    toggleDrawingDock(false);
    document.getElementById('btn-dropdown-fx')?.classList.add('active');
  } else if (toolName === 'draw') {
    canvas.classList.add('tool-draw');
    toggleDrawingDock(true);
    document.getElementById('btn-dropdown-fx')?.classList.add('active');
  }
}

// Timeline Header Tools
document.querySelectorAll('.timeline-tools .btn-tool, .apple-toolbar-group .btn-apple-tool').forEach(btn => {
  btn.addEventListener('click', (e) => {
    // Exclude undo, redo, reset, expand, and trim/cut/mode buttons from active tool toggle
    if (['tool-undo', 'tool-redo', 'tool-reset-timeline', 'tool-toggle-expand', 'btn-mode-multi', 'btn-mode-consolidated', 'tool-cut', 'tool-trim-left', 'tool-trim-right'].includes(btn.id)) return;

    if (btn.id === 'tool-select') {
      setStudioTool('select');
    } else if (btn.id === 'tool-split') {
      if (typeof executeStudioSplit === 'function') {
        executeStudioSplit();
      } else {
        setStudioTool('split');
      }
    } else if (btn.id === 'tool-slip') {
      setStudioTool('slip');
      showTextTimingAlert('Slip Tool Active (Y): Drag inside clip to slip media content', 'info');
      setTimeout(() => showTextTimingAlert(''), 2200);
    } else if (btn.id === 'tool-slide') {
      setStudioTool('slide');
      showTextTimingAlert('Slide Tool Active (U): Drag clip along timeline rolling cuts', 'info');
      setTimeout(() => showTextTimingAlert(''), 2200);
    } else if (btn.id === 'tool-delete') {
      if (typeof executeStudioDelete === 'function') {
        executeStudioDelete();
      } else {
        setStudioTool('delete');
      }
    }
  });
});

// Setup Mode Switcher: Multi-Track Pro vs Consolidated Storyline
document.getElementById('btn-mode-multi')?.addEventListener('click', () => {
  timelineViewMode = 'multi';
  document.getElementById('btn-mode-multi')?.classList.add('active');
  document.getElementById('btn-mode-consolidated')?.classList.remove('active');
  renderAllTimelineTracks();
  showTextTimingAlert('Switched to Multi-Track Pro View (Independent Lanes)', 'info');
  setTimeout(() => showTextTimingAlert(''), 2200);
});

document.getElementById('btn-mode-consolidated')?.addEventListener('click', () => {
  timelineViewMode = 'consolidated';
  document.getElementById('btn-mode-consolidated')?.classList.add('active');
  document.getElementById('btn-mode-multi')?.classList.remove('active');
  renderAllTimelineTracks();
  showTextTimingAlert('Switched to Consolidated Storyline (Unified Ribbon)', 'success');
  setTimeout(() => showTextTimingAlert(''), 2200);
});

// Dropdown Toggles for FX & Elements in Toolbar
function setupToolbarDropdown(triggerId, menuId) {
  const trigger = document.getElementById(triggerId);
  const menu = document.getElementById(menuId);
  if (!trigger || !menu) return;

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isShowing = menu.classList.contains('show');
    document.querySelectorAll('.tool-dropdown-menu').forEach(m => m.classList.remove('show'));
    if (!isShowing) {
      menu.classList.add('show');
    }
  });
}

setupToolbarDropdown('btn-dropdown-fx', 'menu-tool-fx');
setupToolbarDropdown('btn-dropdown-elements', 'menu-tool-elements');

window.addEventListener('click', () => {
  document.querySelectorAll('.tool-dropdown-menu').forEach(m => m.classList.remove('show'));
});

// Tool menu items inside FX & Elements dropdowns
document.querySelectorAll('.tool-menu-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.tool-dropdown-menu').forEach(m => m.classList.remove('show'));

    if (item.id === 'tool-snap-zoom') {
      setStudioTool('snap-zoom');
    } else if (item.id === 'tool-loupe') {
      setStudioTool('loupe');
    } else if (item.id === 'tool-doc-focus') {
      setStudioTool('doc-focus', 'white');
      showTextTimingAlert('Whiteout Fade Active: Drag a rectangle over the paragraph to fade surrounding text to white.', 'info');
      setTimeout(() => showTextTimingAlert(''), 3500);
    } else if (item.id === 'tool-doc-focus-dark') {
      setStudioTool('doc-focus', 'dark');
      showTextTimingAlert('Dark Spotlight Active: Drag a rectangle over the target area to dim surroundings.', 'info');
      setTimeout(() => showTextTimingAlert(''), 3500);
    } else if (item.id === 'tool-doc-highlight') {
      setStudioTool('doc-highlight');
      showTextTimingAlert('Highlighter Active: Drag across words or lines to create an animated drawing sweep.', 'info');
      setTimeout(() => showTextTimingAlert(''), 3500);
    } else if (item.id === 'tool-draw') {
      setStudioTool('draw');
      showTextTimingAlert('Drawing Mode Active! Hold click anywhere on screen for Pen quick-menu.', 'success');
      setTimeout(() => showTextTimingAlert(''), 3000);
    } else if (item.id === 'tool-add-chart') {
      openChartCreatorModal();
    } else if (item.id === 'tool-add-icon') {
      switchMediaCategory('icons');
    }
  });
});

// ==================== VISUAL TIMELINE RULER (TICKS & TIMECODE LABELS) ====================
function drawTimeRuler() {
  const rulerCanvas = document.getElementById('ruler-canvas');
  const tracksContainer = document.getElementById('timeline-tracks');
  if (!rulerCanvas || !tracksContainer) return;

  const totalWidth = 5000;
  const height = 28;
  const dpr = window.devicePixelRatio || 1;

  if (rulerCanvas.width !== totalWidth * dpr || rulerCanvas.height !== height * dpr) {
    rulerCanvas.width = totalWidth * dpr;
    rulerCanvas.height = height * dpr;
    rulerCanvas.style.width = totalWidth + 'px';
    rulerCanvas.style.height = height + 'px';
  }

  const ctxR = rulerCanvas.getContext('2d');
  ctxR.setTransform(1, 0, 0, 1, 0, 0);
  ctxR.clearRect(0, 0, rulerCanvas.width, rulerCanvas.height);
  ctxR.scale(dpr, dpr);

  // Subtle bottom baseline
  ctxR.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctxR.lineWidth = 1;
  ctxR.beginPath();
  ctxR.moveTo(0, height - 0.5);
  ctxR.lineTo(totalWidth, height - 0.5);
  ctxR.stroke();

  // Multi-tier granular intervals based on zoom (pps)
  let majorIntervalSec;
  let mediumIntervalSec;
  let minorIntervalSec;

  if (pps >= 60) {
    majorIntervalSec = 1;      // e.g. 00:01, 00:02
    mediumIntervalSec = 0.5;   // half seconds
    minorIntervalSec = 0.1;    // tenths of a second micro-ticks
  } else if (pps >= 35) {
    majorIntervalSec = 1;      // every 1s
    mediumIntervalSec = 0.5;   // half seconds
    minorIntervalSec = 0.25;   // quarter seconds
  } else if (pps >= 20) {
    majorIntervalSec = 2;      // 00:00, 00:02, 00:04...
    mediumIntervalSec = 1;     // 1 second ticks
    minorIntervalSec = 0.5;    // half second micro ticks
  } else if (pps >= 12) {
    majorIntervalSec = 10;     // 0s, 10s, 20s...
    mediumIntervalSec = 5;     // every 5 seconds
    minorIntervalSec = 1;      // every 1 second
  } else {
    majorIntervalSec = 10;
    mediumIntervalSec = 2;
    minorIntervalSec = 1;
  }

  const maxSec = totalWidth / pps;

  for (let s = 0; s <= maxSec; s = +(s + minorIntervalSec).toFixed(4)) {
    const x = Math.round(s * pps);
    const isMajor = Math.abs(Math.round(s / majorIntervalSec) * majorIntervalSec - s) < 0.001;
    const isMedium = !isMajor && Math.abs(Math.round(s / mediumIntervalSec) * mediumIntervalSec - s) < 0.001;

    ctxR.beginPath();
    if (isMajor) {
      // Bold major tick
      ctxR.strokeStyle = '#64748b';
      ctxR.lineWidth = 1.2;
      ctxR.moveTo(x + 0.5, height - 12);
      ctxR.lineTo(x + 0.5, height - 1);
      ctxR.stroke();

      // Bold, bigger, crisp timecode label (Canva-style 0s, 10s, 20s)
      ctxR.font = '600 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", Roboto, sans-serif';
      ctxR.fillStyle = '#cbd5e1';
      ctxR.fillText(`${Math.round(s)}s`, x + 4, 13);
    } else if (isMedium) {
      // Medium tick
      ctxR.strokeStyle = '#475569';
      ctxR.lineWidth = 1;
      ctxR.moveTo(x + 0.5, height - 7);
      ctxR.lineTo(x + 0.5, height - 1);
      ctxR.stroke();
    } else {
      // Micro granular sub-tick
      ctxR.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctxR.lineWidth = 1;
      ctxR.moveTo(x + 0.5, height - 4);
      ctxR.lineTo(x + 0.5, height - 1);
      ctxR.stroke();
    }
  }
}

// ==================== CANVA-STYLE TOP CONTEXTUAL BAR & FOOTER CONTROLS ====================
function updateCanvaContextBar(clip = null, trackType = null) {
  const durLabel = document.getElementById('cbar-val-duration');
  const bgRemoverBtn = document.getElementById('cbar-media-bg-remover');

  if (clip) {
    if (durLabel) durLabel.textContent = `${(clip.duration || 5.0).toFixed(1)}s`;
    if (bgRemoverBtn) {
      bgRemoverBtn.style.opacity = (trackType === 'image') ? '1' : '0.5';
    }
  }

  // Update Top Toolbar Filter button badge & appearance
  const filterBadge = document.getElementById('btn-cbar-filter-badge');
  const filterBtn = document.getElementById('btn-cbar-filter');
  const currentF = (clip && (clip.filter || clip.lut)) || 'none';
  if (filterBadge && filterBtn) {
    if (currentF && currentF !== 'none') {
      filterBadge.style.display = 'inline-block';
      filterBadge.textContent = 'Applied';
      filterBtn.style.borderColor = 'rgba(74, 222, 128, 0.45)';
      filterBtn.style.background = 'rgba(34, 197, 94, 0.12)';
    } else {
      filterBadge.style.display = 'none';
      filterBtn.style.borderColor = 'rgba(236, 72, 153, 0.35)';
      filterBtn.style.background = 'rgba(236, 72, 153, 0.12)';
    }
  }
}

// Wire up Canva Contextual Toolbar Actions
function initCanvaContextBarListeners() {
  // Top right actions: Split, Delete, Undo, Redo
  document.getElementById('cbar-act-split')?.addEventListener('click', () => {
    if (typeof executeStudioSplit === 'function') executeStudioSplit();
  });
  document.getElementById('cbar-act-delete')?.addEventListener('click', () => {
    if (typeof executeStudioDelete === 'function') executeStudioDelete();
  });
  document.getElementById('cbar-act-undo')?.addEventListener('click', () => {
    if (typeof undoState === 'function') undoState();
  });
  document.getElementById('cbar-act-redo')?.addEventListener('click', () => {
    if (typeof redoState === 'function') redoState();
  });

  // Media Bar actions
  document.getElementById('cbar-media-edit')?.addEventListener('click', () => {
    if (typeof isRightSidebarOpen !== 'undefined' && !isRightSidebarOpen) toggleRightSidebar(true);
    document.getElementById('right-inspector')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('cbar-media-replace')?.addEventListener('click', () => {
    if (selectedClip && selectedClip.clip) {
      openTrackImagePickerModal(selectedClip.clip.start);
    }
  });

  document.getElementById('cbar-media-bg-remover')?.addEventListener('click', () => {
    if (selectedClip && selectedClip.trackType === 'image' && selectedClip.clip) {
      const cutoutBtn = document.getElementById('btn-sidebar-cutout');
      if (cutoutBtn) cutoutBtn.click();
    }
  });

  document.getElementById('btn-cbar-adjust')?.addEventListener('click', () => {
    if (typeof isRightSidebarOpen !== 'undefined' && !isRightSidebarOpen) toggleRightSidebar(true);
    const adjustSec = document.getElementById('inspector-adjust-section');
    if (adjustSec) {
      if (!adjustSec.classList.contains('open')) adjustSec.classList.add('open');
      adjustSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    showTextTimingAlert('Adjust Panel Active (Tone, Colors, Details)', 'info');
  });

  // Filter button handled centrally by filter modal controller

  document.getElementById('cbar-media-filter')?.addEventListener('click', () => {
    if (typeof isRightSidebarOpen !== 'undefined' && !isRightSidebarOpen) toggleRightSidebar(true);
    const filterSec = document.getElementById('inspector-filter-section');
    if (filterSec) {
      if (!filterSec.classList.contains('open')) filterSec.classList.add('open');
      filterSec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  document.getElementById('cbar-media-audio')?.addEventListener('click', () => {
    const volRow = document.getElementById('inspector-volume-row');
    if (volRow) {
      if (typeof isRightSidebarOpen !== 'undefined' && !isRightSidebarOpen) toggleRightSidebar(true);
      volRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  document.getElementById('cbar-media-flip')?.addEventListener('click', () => {
    if (selectedClip && selectedClip.clip) {
      selectedClip.clip.flipH = !selectedClip.clip.flipH;
      renderCanvas();
      recordState('Flip Media Horizontal');
    }
  });

  document.getElementById('cbar-media-position')?.addEventListener('click', () => {
    if (selectedClip && selectedClip.clip) {
      selectedClip.clip.layerOrder = selectedClip.clip.layerOrder === 'front' ? 'behind' : 'front';
      showTextTimingAlert(`Layer set to: ${selectedClip.clip.layerOrder === 'front' ? 'In Front of Text' : 'Behind Text'}`, 'info');
      setTimeout(() => showTextTimingAlert(''), 2000);
      renderCanvas();
      renderAllTimelineTracks();
    }
  });

  // Text Bar actions
  document.getElementById('cbar-text-font')?.addEventListener('change', (e) => {
    if (selectedClip && selectedClip.trackType === 'text' && selectedClip.clip) {
      selectedClip.clip.fontFamily = e.target.value;
      const textFont = document.getElementById('text-font');
      if (textFont) textFont.value = e.target.value;
      renderCanvas();
      recordState('Change Text Font');
    }
  });

  document.getElementById('cbar-text-size-down')?.addEventListener('click', () => {
    if (selectedClip && selectedClip.trackType === 'text' && selectedClip.clip) {
      selectedClip.clip.fontSize = Math.max(16, (selectedClip.clip.fontSize || 64) - 4);
      document.getElementById('cbar-val-text-size').textContent = selectedClip.clip.fontSize;
      renderCanvas();
    }
  });

  document.getElementById('cbar-text-size-up')?.addEventListener('click', () => {
    if (selectedClip && selectedClip.trackType === 'text' && selectedClip.clip) {
      selectedClip.clip.fontSize = Math.min(160, (selectedClip.clip.fontSize || 64) + 4);
      document.getElementById('cbar-val-text-size').textContent = selectedClip.clip.fontSize;
      renderCanvas();
    }
  });

  document.getElementById('cbar-text-color')?.addEventListener('input', (e) => {
    if (selectedClip && selectedClip.trackType === 'text' && selectedClip.clip) {
      selectedClip.clip.textColor = e.target.value;
      document.getElementById('cbar-color-preview').style.background = e.target.value;
      renderCanvas();
    }
  });

  document.getElementById('cbar-text-hl-color')?.addEventListener('input', (e) => {
    if (selectedClip && selectedClip.trackType === 'text' && selectedClip.clip) {
      selectedClip.clip.highlightColor = e.target.value;
      document.getElementById('cbar-hl-color-preview').style.background = e.target.value;
      renderCanvas();
    }
  });

  // Dedicated "Add Audio" Strip in Timeline
  document.getElementById('canva-btn-add-audio')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openTrackMediaPicker('voiceover', currentTime, e.currentTarget);
  });

  // Footer storyline mode switcher
  document.getElementById('btn-toggle-storyline-mode')?.addEventListener('click', () => {
    timelineViewMode = (timelineViewMode === 'consolidated') ? 'multi' : 'consolidated';
    const label = document.getElementById('label-view-mode');
    if (label) label.textContent = timelineViewMode === 'consolidated' ? 'Pages & Clips' : 'Multi-Track Pro';
    renderAllTimelineTracks();
  });

  // Footer Fullscreen Preview
  document.getElementById('btn-footer-fullscreen')?.addEventListener('click', () => {
    document.getElementById('btn-canvas-fullscreen')?.click();
  });
}

// Timeline Zoom Slider
const zoomSlider = document.getElementById('timeline-zoom');
if (zoomSlider) {
  zoomSlider.addEventListener('input', (e) => {
    const zoomVal = parseFloat(e.target.value);
    pps = 15 * zoomVal;
    drawTimeRuler();
    renderAllTimelineTracks();
    const playhead = document.getElementById('playhead');
    if (playhead) playhead.style.left = `${currentTime * pps}px`;
    const zoomDisplay = document.getElementById('canva-zoom-display');
    if (zoomDisplay) zoomDisplay.textContent = `${Math.round(zoomVal * 100)}%`;
  });
}

// Initialize on DOM ready
setTimeout(() => {
  initCanvaContextBarListeners();
  updateCanvaContextBar();
}, 100);

// ==================== INTERACTIVE TIMELINE SCRUBBING & SEEKING ====================
let isScrubbing = false;

function seekToTime(targetSec) {
  currentTime = Math.max(0, Math.min(duration, targetSec));
  triggeredSFX.clear();

  const activeVoice = (timelineClips.voiceover || []).find(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
  if (activeVoice) {
    if (audioPlayer.dataset.currentUrl !== activeVoice.file.url) {
      audioPlayer.dataset.currentUrl = activeVoice.file.url;
      audioPlayer.src = activeVoice.file.url;
    }
    const clipOffset = activeVoice.audioOffset || 0;
    audioPlayer.currentTime = (currentTime - activeVoice.start) + clipOffset;
  } else {
    if (audioPlayer.src && !audioPlayer.paused) {
      audioPlayer.pause();
    }
  }

  const activeMusic = (timelineClips.music || []).find(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
  if (activeMusic) {
    if (bgmPlayer.dataset.currentUrl !== activeMusic.file.url) {
      bgmPlayer.dataset.currentUrl = activeMusic.file.url;
      bgmPlayer.src = activeMusic.file.url;
    }
    bgmPlayer.currentTime = (currentTime - activeMusic.start) % (bgmPlayer.duration || 60);
  } else {
    if (bgmPlayer.src && !bgmPlayer.paused) {
      bgmPlayer.pause();
    }
  }

  // Real-time video frame scrubbing
  const activeVideoClip = timelineClips.video.find(c => currentTime >= c.start && currentTime <= (c.start + c.duration));
  if (activeVideoClip && activeVideoClip.file) {
    const el = getMediaElement(activeVideoClip.file);
    if (el && el.duration) {
      el.currentTime = (currentTime - activeVideoClip.start) % el.duration;
    }
  }

  // Auto-sync text in sidebar if scrubbing across text clips and not currently editing a specific clip
  const activeText = timelineClips.text.find(t => currentTime >= t.start && currentTime <= (t.start + t.duration));
  if (activeText && (!selectedClip || selectedClip.trackType === 'text')) {
    const textStartEl = document.getElementById('text-start-input');
    const textDurEl = document.getElementById('text-dur-input');
    const textInputEl = document.getElementById('text-input');
    const highlightEl = document.getElementById('text-highlight');
    if (textStartEl && document.activeElement !== textStartEl) textStartEl.value = formatTimecode(activeText.start);
    if (textDurEl && document.activeElement !== textDurEl) textDurEl.value = formatTimecode(activeText.duration);
    if (textInputEl && document.activeElement !== textInputEl) textInputEl.value = activeText.text || '';
    if (highlightEl && document.activeElement !== highlightEl) highlightEl.value = activeText.highlight || '';
    const conflicts = checkTextTimingConflict(activeText.id, activeText.start, activeText.duration);
    if (conflicts.length > 0) {
      showTextTimingAlert(`Time Conflict: Overlaps with "${conflicts[0].text || 'another text'}" (${formatTimecode(conflicts[0].start)} - ${formatTimecode(conflicts[0].start + conflicts[0].duration)})`, 'warning');
    } else {
      showTextTimingAlert('');
    }
  }

  updateUI();
}

function initPlayheadScrubbing() {
  const playhead = document.getElementById('playhead');
  const tracksContainer = document.getElementById('timeline-tracks');
  if (!playhead || !tracksContainer) return;

  const onScrubMove = (e) => {
    if (!isScrubbing) return;
    const rect = tracksContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left + tracksContainer.scrollLeft;
    seekToTime(clickX / pps);
  };

  const onScrubUp = () => {
    if (isScrubbing) {
      isScrubbing = false;
      document.body.style.cursor = '';
      playhead.querySelector('.playhead-handle')?.classList.remove('is-scrubbing');
      window.removeEventListener('mousemove', onScrubMove);
      window.removeEventListener('mouseup', onScrubUp);
    }
  };

  // Dragging the playhead directly
  playhead.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    isScrubbing = true;
    document.body.style.cursor = 'ew-resize';
    playhead.querySelector('.playhead-handle')?.classList.add('is-scrubbing');
    window.addEventListener('mousemove', onScrubMove);
    window.addEventListener('mouseup', onScrubUp);
  });

  // Clicking and dragging anywhere on the timeline tracks background
  tracksContainer.addEventListener('mousedown', (e) => {
    if (e.target.closest('.clip-block') || e.target.closest('.track-label')) return;
    isScrubbing = true;
    document.body.style.cursor = 'ew-resize';
    playhead.querySelector('.playhead-handle')?.classList.add('is-scrubbing');

    const rect = tracksContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left + tracksContainer.scrollLeft;
    if (clickX >= 0) {
      seekToTime(clickX / pps);
    }

    window.addEventListener('mousemove', onScrubMove);
    window.addEventListener('mouseup', onScrubUp);
  });

  // Clicking and dragging directly on the Time Ruler
  const rulerEl = document.getElementById('timeline-ruler');
  if (rulerEl) {
    const onRulerMove = (e) => {
      if (!isScrubbing) return;
      const rect = rulerEl.getBoundingClientRect();
      const clickX = e.clientX - rect.left + tracksContainer.scrollLeft;
      seekToTime(clickX / pps);
    };

    const onRulerUp = () => {
      if (isScrubbing) {
        isScrubbing = false;
        document.body.style.cursor = '';
        playhead.querySelector('.playhead-handle')?.classList.remove('is-scrubbing');
        window.removeEventListener('mousemove', onRulerMove);
        window.removeEventListener('mouseup', onRulerUp);
      }
    };

    rulerEl.addEventListener('mousedown', (e) => {
      isScrubbing = true;
      document.body.style.cursor = 'ew-resize';
      playhead.querySelector('.playhead-handle')?.classList.add('is-scrubbing');
      const rect = rulerEl.getBoundingClientRect();
      const clickX = e.clientX - rect.left + tracksContainer.scrollLeft;
      seekToTime(clickX / pps);
      window.addEventListener('mousemove', onRulerMove);
      window.addEventListener('mouseup', onRulerUp);
    });
  }

  // Synchronize horizontal scroll between timeline-tracks and ruler-canvas
  const rulerCanvas = document.getElementById('ruler-canvas');
  const labelCol = document.getElementById('timeline-label-col');
  tracksContainer.addEventListener('scroll', () => {
    if (rulerCanvas) {
      rulerCanvas.style.transform = `translateX(-${tracksContainer.scrollLeft}px)`;
    }
    // Sync vertical scroll: keep label column aligned with tracks
    if (labelCol) {
      labelCol.scrollTop = tracksContainer.scrollTop;
    }
  });
}

// Batch File Upload Handler
async function uploadFiles(files) {
  if (!files || files.length === 0) return;
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append('files', files[i]);
  }

  const listEl = document.getElementById('media-list');
  listEl.innerHTML = `<div style="padding:14px; text-align:center; color:#ff9800; font-size:12px;">Uploading ${files.length} file(s)...</div>`;

  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    const result = await res.json();
    if (result.success) {
      await loadMediaLibrary();
    }
  } catch (err) {
    alert('Upload failed: ' + err.message);
    loadMediaLibrary();
  }
}

function switchMediaCategory(targetCategory) {
  currentFilter = targetCategory;

  // Sync dropdown
  const dropdown = document.getElementById('media-category-dropdown');
  if (dropdown && dropdown.value !== targetCategory) {
    dropdown.value = targetCategory;
  }

  // Sync pills
  document.querySelectorAll('.media-pill-btn').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.pill === targetCategory);
  });

  const mediaPanelContentEl = document.getElementById('media-library-panel-content');
  const mediaListEl = document.getElementById('media-list');
  const layersPanelEl = document.getElementById('layers-panel-container');
  const chartsPanelEl = document.getElementById('charts-panel-container');
  const iconsPanelEl = document.getElementById('icons-panel-container');
  const projectsPanelEl = document.getElementById('projects-panel-container');
  const templatesPanelEl = document.getElementById('templates-panel-container');
  const animatePanelEl = document.getElementById('animate-panel-container');
  const transitionsPanelEl = document.getElementById('transitions-panel-container');

  if (projectsPanelEl) projectsPanelEl.style.display = 'none';
  if (templatesPanelEl) templatesPanelEl.style.display = 'none';
  if (animatePanelEl) animatePanelEl.style.display = 'none';
  if (transitionsPanelEl) transitionsPanelEl.style.display = 'none';
  if (chartsPanelEl) chartsPanelEl.style.display = 'none';
  if (iconsPanelEl) iconsPanelEl.style.display = 'none';
  if (layersPanelEl) layersPanelEl.style.display = 'none';

  if (currentFilter === 'transitions') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (transitionsPanelEl) {
      transitionsPanelEl.style.display = 'flex';
      if (typeof renderTransitionsPanel === 'function') renderTransitionsPanel();
    }
  } else if (currentFilter === 'animate') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (animatePanelEl) {
      animatePanelEl.style.display = 'flex';
      if (typeof renderAnimatePanel === 'function') renderAnimatePanel();
    }
  } else if (currentFilter === 'templates') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (templatesPanelEl) {
      templatesPanelEl.style.display = 'flex';
      renderTemplatesHub();
    }
  } else if (currentFilter === 'projects') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (projectsPanelEl) {
      projectsPanelEl.style.display = 'flex';
      renderProjectsPanel();
    }
  } else if (currentFilter === 'charts') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (chartsPanelEl) {
      chartsPanelEl.style.display = 'flex';
      renderChartsTemplatesPanel();
    }
  } else if (currentFilter === 'icons') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (iconsPanelEl) {
      iconsPanelEl.style.display = 'flex';
      renderIconsLibraryPanel();
    }
  } else if (currentFilter === 'layers') {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'none';
    if (mediaListEl) mediaListEl.style.display = 'none';
    if (layersPanelEl) {
      layersPanelEl.style.display = 'flex';
      renderLayersPanel();
    }
  } else {
    if (mediaPanelContentEl) mediaPanelContentEl.style.display = 'flex';
    if (mediaListEl) {
      mediaListEl.style.display = 'flex';
      renderMediaList(currentFilter);
    }
  }
}

// Media Category Dropdown listener
document.getElementById('media-category-dropdown')?.addEventListener('change', (e) => {
  switchMediaCategory(e.target.value);
});

// Media Category Quick Pill buttons
document.querySelectorAll('.media-pill-btn').forEach(pill => {
  pill.addEventListener('click', (e) => {
    switchMediaCategory(e.currentTarget.dataset.pill);
  });
});

// Legacy tab-btn support if invoked
document.querySelectorAll('.media-tabs .tab-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    switchMediaCategory(e.currentTarget.dataset.tab);
  });
});

// File input change handler
const fileInput = document.getElementById('file-input');
fileInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files.length > 0) {
    uploadFiles(e.target.files);
  }
});

// Drag and drop onto upload box
const dropZone = document.getElementById('drop-zone');
dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => {
  dropZone.classList.remove('dragover');
});
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
    uploadFiles(e.dataTransfer.files);
  }
});

// Controls & Playback Listeners
document.getElementById('btn-play').addEventListener('click', () => {
  isPlaying = !isPlaying;
  const btn = document.getElementById('btn-play');
  if (isPlaying) {
    btn.innerHTML = `
      <svg class="ui-icon" viewBox="0 0 24 24" style="width:12px; height:12px; fill:#fff;"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
      <span>Pause</span>
    `;
    syncAudioPlayback();
  } else {
    btn.innerHTML = `
      <svg class="ui-icon" id="play-icon" viewBox="0 0 24 24" style="width:12px; height:12px; fill:#fff;"><path d="M8 5v14l11-7z"/></svg>
      <span>Play</span>
    `;
    if (audioPlayer.src) audioPlayer.pause();
    if (!bgmPlayer.paused) bgmPlayer.pause();
  }
});

document.getElementById('btn-stop')?.addEventListener('click', () => {
  isPlaying = false;
  currentTime = 0;
  const btn = document.getElementById('btn-play');
  if (btn) {
    btn.innerHTML = `
      <svg class="ui-icon" id="play-icon" viewBox="0 0 24 24" style="width:12px; height:12px; fill:#fff;"><path d="M8 5v14l11-7z"/></svg>
      <span>Play</span>
    `;
  }
  if (audioPlayer.src) {
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
  }
  if (!bgmPlayer.paused) {
    bgmPlayer.pause();
    bgmPlayer.currentTime = 0;
  }
});

document.getElementById('playback-speed')?.addEventListener('change', (e) => {
  const speed = parseFloat(e.target.value);
  if (audioPlayer.src) audioPlayer.playbackRate = speed;
  if (bgmPlayer.src) bgmPlayer.playbackRate = speed;
});

document.getElementById('btn-rewind').addEventListener('click', () => {
  seekToTime(currentTime - 5);
});

document.getElementById('btn-forward').addEventListener('click', () => {
  seekToTime(currentTime + 5);
});

// ==================== MAIN STUDIO FLOATING HUD CONTROLLER ====================
const studioHudPlayBtn = document.getElementById('btn-studio-hud-play');
studioHudPlayBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  document.getElementById('btn-play')?.click();
});

const studioHudReplayBtn = document.getElementById('btn-studio-hud-replay');
studioHudReplayBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  seekToTime(0);
});

const studioHudExpandBtn = document.getElementById('btn-studio-hud-expand');
studioHudExpandBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleCanvasFullscreen();
});

// Main Studio HUD Scrubber Drag & Hover Tooltip
const studioScrubberWrap = document.getElementById('studio-hud-scrubber-wrap');
const studioTooltip = document.getElementById('studio-hud-preview-tooltip');
const studioTooltipTime = document.getElementById('studio-hud-tooltip-time');

if (studioScrubberWrap) {
  let isStudioScrubbing = false;

  const getStudioScrubPctAndTarget = (clientX) => {
    const rect = studioScrubberWrap.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const pct = rect.width > 0 ? (clickX / rect.width) : 0;
    const targetTime = pct * (duration || 0);
    return { pct, targetTime, clickX };
  };

  const updateStudioTooltipPos = (clientX) => {
    if (!studioTooltip) return;
    const { targetTime, clickX } = getStudioScrubPctAndTarget(clientX);
    studioTooltip.style.left = `${clickX}px`;
    if (studioTooltipTime) {
      const m = Math.floor(targetTime / 60);
      const s = Math.floor(targetTime % 60).toString().padStart(2, '0');
      const ms = Math.floor((targetTime % 1) * 10);
      studioTooltipTime.textContent = `${m}:${s}.${ms}`;
    }
  };

  studioScrubberWrap.addEventListener('mousemove', (e) => {
    updateStudioTooltipPos(e.clientX);
  });

  studioScrubberWrap.addEventListener('mousedown', (e) => {
    isStudioScrubbing = true;
    studioScrubberWrap.classList.add('dragging');
    const { targetTime } = getStudioScrubPctAndTarget(e.clientX);
    seekToTime(targetTime);
    updateStudioTooltipPos(e.clientX);

    const onStudioMouseMove = (moveEvt) => {
      if (!isStudioScrubbing) return;
      const { targetTime: moveTarget } = getStudioScrubPctAndTarget(moveEvt.clientX);
      seekToTime(moveTarget);
      updateStudioTooltipPos(moveEvt.clientX);
    };

    const onStudioMouseUp = (upEvt) => {
      if (isStudioScrubbing) {
        isStudioScrubbing = false;
        studioScrubberWrap.classList.remove('dragging');
        const { targetTime: finalTarget } = getStudioScrubPctAndTarget(upEvt.clientX);
        seekToTime(finalTarget);
      }
      window.removeEventListener('mousemove', onStudioMouseMove);
      window.removeEventListener('mouseup', onStudioMouseUp);
    };

    window.addEventListener('mousemove', onStudioMouseMove);
    window.addEventListener('mouseup', onStudioMouseUp);
  });
}

// Studio Canvas Wrapper Hover HUD Wake-up
const studioCanvasWrapper = document.querySelector('.canvas-wrapper');
const mainStudioHud = document.getElementById('studio-main-player-hud');

function syncMainStudioHud() {
  const cv = document.getElementById('previewCanvas');
  const hud = document.getElementById('studio-main-player-hud');
  if (!cv || !hud || !cv.parentElement) return;

  // Always align HUD to #previewCanvas bounds (including fullscreen)
  const cvRect = cv.getBoundingClientRect();
  const parentRect = cv.parentElement.getBoundingClientRect();

  if (cvRect.width > 0) {
    hud.style.setProperty('width', Math.round(cvRect.width) + 'px', 'important');
    hud.style.setProperty('max-width', Math.round(cvRect.width) + 'px', 'important');
    hud.style.setProperty('left', Math.round(cvRect.left - parentRect.left) + 'px', 'important');
    hud.style.setProperty('right', 'auto', 'important');
    hud.style.setProperty('transform', 'none', 'important');
    const bottomOffset = Math.max(0, Math.round(parentRect.bottom - cvRect.bottom));
    hud.style.setProperty('bottom', bottomOffset + 'px', 'important');
    hud.style.borderRadius = '0 0 8px 8px';
  }
}

if (typeof ResizeObserver !== 'undefined') {
  const cvEl = document.getElementById('previewCanvas');
  if (cvEl) {
    new ResizeObserver(() => syncMainStudioHud()).observe(cvEl);
  }
  const wrapperEl = document.querySelector('.canvas-wrapper');
  if (wrapperEl) {
    new ResizeObserver(() => syncMainStudioHud()).observe(wrapperEl);
  }
}
window.addEventListener('resize', syncMainStudioHud);
document.addEventListener('DOMContentLoaded', syncMainStudioHud);
setTimeout(syncMainStudioHud, 100);

if (studioCanvasWrapper && mainStudioHud) {
  let studioHudFadeTimer = null;
  const showStudioHud = () => {
    syncMainStudioHud();
    mainStudioHud.classList.add('active');
    if (studioHudFadeTimer) clearTimeout(studioHudFadeTimer);
    studioHudFadeTimer = setTimeout(() => {
      if (!studioCanvasWrapper.matches(':hover') && !mainStudioHud.matches(':hover')) {
        mainStudioHud.classList.remove('active');
      }
    }, 2800);
  };

  studioCanvasWrapper.addEventListener('mouseenter', showStudioHud);
  studioCanvasWrapper.addEventListener('mousemove', showStudioHud);
  studioCanvasWrapper.addEventListener('mouseleave', () => {
    if (studioHudFadeTimer) clearTimeout(studioHudFadeTimer);
    studioHudFadeTimer = setTimeout(() => {
      mainStudioHud.classList.remove('active');
    }, 1000);
  });

  mainStudioHud.addEventListener('mouseenter', () => {
    if (studioHudFadeTimer) clearTimeout(studioHudFadeTimer);
    mainStudioHud.classList.add('active');
  });
  mainStudioHud.addEventListener('mouseleave', () => {
    if (studioHudFadeTimer) clearTimeout(studioHudFadeTimer);
    studioHudFadeTimer = setTimeout(() => {
      mainStudioHud.classList.remove('active');
    }, 1000);
  });
}

// FX Toggle Handlers
document.getElementById('fx-grid-enable')?.addEventListener('change', (e) => {
  fxState.grid.enabled = e.target.checked;
});
document.getElementById('fx-grid-depth').addEventListener('input', (e) => {
  fxState.grid.depth = parseInt(e.target.value);
});
document.getElementById('fx-grid-opacity').addEventListener('input', (e) => {
  fxState.grid.opacity = parseInt(e.target.value) / 100;
});
document.getElementById('fx-vignette').addEventListener('input', (e) => {
  fxState.grid.vignette = parseInt(e.target.value) / 100;
});

// Grid Line Color and Preset Handlers
const gridColorPicker = document.getElementById('fx-grid-color');
const btnGridDefault = document.getElementById('btn-grid-color-default');
const btnGridCyan = document.getElementById('btn-grid-color-cyan');
const btnGridRed = document.getElementById('btn-grid-color-red');

function setGridColor(hex) {
  fxState.grid.color = hex;
  if (gridColorPicker) gridColorPicker.value = hex;
  if (btnGridDefault) btnGridDefault.classList.toggle('active', hex.toLowerCase() === '#c8dcff');
  if (btnGridCyan) btnGridCyan.classList.toggle('active', hex.toLowerCase() === '#00f0ff');
  if (btnGridRed) btnGridRed.classList.toggle('active', hex.toLowerCase() === '#ff334b');
}

gridColorPicker?.addEventListener('input', (e) => {
  setGridColor(e.target.value);
});
btnGridDefault?.addEventListener('click', () => setGridColor('#c8dcff'));
btnGridCyan?.addEventListener('click', () => setGridColor('#00f0ff'));
btnGridRed?.addEventListener('click', () => setGridColor('#ff334b'));

// Grid Cyber Glow & Horizon Bloom Handlers
const gridGlowToggle = document.getElementById('fx-grid-glow-enable');
const gridGlowControls = document.getElementById('fx-grid-glow-controls');
const gridGlowSlider = document.getElementById('fx-grid-glow-intensity');
const gridGlowVal = document.getElementById('fx-grid-glow-val');

gridGlowToggle?.addEventListener('change', (e) => {
  fxState.grid.glowEnabled = e.target.checked;
  if (gridGlowControls) {
    gridGlowControls.style.display = e.target.checked ? 'block' : 'none';
  }
});

gridGlowSlider?.addEventListener('input', (e) => {
  const pct = parseInt(e.target.value, 10);
  fxState.grid.glowIntensity = pct / 100;
  if (gridGlowVal) gridGlowVal.textContent = `${pct}%`;
});

document.getElementById('fx-particles-enable')?.addEventListener('change', (e) => {
  fxState.particles.enabled = e.target.checked;
});
document.getElementById('fx-particles-count')?.addEventListener('input', (e) => {
  fxState.particles.count = parseInt(e.target.value);
});
document.getElementById('fx-fire-glow')?.addEventListener('input', (e) => {
  fxState.particles.glow = parseInt(e.target.value) / 100;
});

// Bottom Fire Glow Toggle Handler
const fireGlowToggle = document.getElementById('fx-fire-glow-enable');
const fireGlowControls = document.getElementById('fx-fire-glow-controls');
fireGlowToggle?.addEventListener('change', (e) => {
  fxState.particles.glowEnabled = e.target.checked;
  if (fireGlowControls) {
    fireGlowControls.style.display = e.target.checked ? 'block' : 'none';
  }
});

// Fire & Ember Color Handlers
const fireColorPicker = document.getElementById('fx-fire-color');
const btnFireDefault = document.getElementById('btn-fire-color-default');
const btnFireCyan = document.getElementById('btn-fire-color-cyan');
const btnFirePurple = document.getElementById('btn-fire-color-purple');
const btnFireGreen = document.getElementById('btn-fire-color-green');

function setFireColor(hex) {
  fxState.particles.color = hex;
  if (fireColorPicker) fireColorPicker.value = hex;
  if (btnFireDefault) btnFireDefault.classList.toggle('active', hex.toLowerCase() === '#ff4114');
  if (btnFireCyan) btnFireCyan.classList.toggle('active', hex.toLowerCase() === '#00f0ff');
  if (btnFirePurple) btnFirePurple.classList.toggle('active', hex.toLowerCase() === '#b55fe6');
  if (btnFireGreen) btnFireGreen.classList.toggle('active', hex.toLowerCase() === '#00e676');
}

fireColorPicker?.addEventListener('input', (e) => {
  setFireColor(e.target.value);
});
btnFireDefault?.addEventListener('click', () => setFireColor('#ff4114'));
btnFireCyan?.addEventListener('click', () => setFireColor('#00f0ff'));
btnFirePurple?.addEventListener('click', () => setFireColor('#b55fe6'));
btnFireGreen?.addEventListener('click', () => setFireColor('#00e676'));


document.getElementById('fx-silhouette-enable')?.addEventListener('change', (e) => {
  fxState.silhouette.enabled = e.target.checked;
});
document.getElementById('btn-sil-white').addEventListener('click', (e) => {
  fxState.silhouette.color = 'white';
  e.target.classList.add('active');
  document.getElementById('btn-sil-black').classList.remove('active');
});
document.getElementById('btn-sil-black').addEventListener('click', (e) => {
  fxState.silhouette.color = 'black';
  e.target.classList.add('active');
  document.getElementById('btn-sil-white').classList.remove('active');
});

// ==================== STAGE BACKDROP MODE ====================
const bgModeSelect = document.getElementById('stage-bg-mode-select');
const bgColorPicker = document.getElementById('stage-bg-color-picker');
const bgColorPickerRow = document.getElementById('row-bg-color-picker');
const bgColorVal = document.getElementById('stage-bg-color-val');
const bgModeBadge = document.getElementById('badge-bg-mode');

const BG_MODE_LABELS = {
  cyber_grid: 'Cyber Set',
  solid_black: 'Solid Black',
  none: 'Transparent',
  color: 'Solid Tint',
  vox_cream: 'Vox Cream'
};

function applyBackdropMode(type, color) {
  fxState.stageBackground = { type, color: color || '#0a0b0e' };
  if (bgModeBadge) bgModeBadge.textContent = BG_MODE_LABELS[type] || type;
  if (bgColorPickerRow) bgColorPickerRow.style.display = (type === 'color') ? 'block' : 'none';
  // Sync stage fx select dropdown
  const stageFxSelect = document.getElementById('stage-fx-select');
  if (stageFxSelect) {
    if (type === 'cyber_grid') {
      stageFxSelect.value = 'grid';
      switchStageOverlayEffect('grid');
    } else if (type === 'solid_black' || type === 'none') {
      if (stageFxSelect.value === 'grid') {
        stageFxSelect.value = 'none';
        switchStageOverlayEffect('none');
      }
    }
  }
  // Sync the active background clip at current playhead position
  const bgClips = timelineClips.background || [];
  const activeClip = bgClips.find(c => currentTime >= c.start && currentTime < c.start + c.duration);
  if (activeClip) {
    activeClip.bgType = type;
    activeClip.bgColor = color || '#0a0b0e';
    renderAllTimelineTracks();
  }
}

// Switch and display Stage Overlay Effect (Option 1: Single dropdown selector)
function switchStageOverlayEffect(effectKey) {
  const panels = {
    grid: document.getElementById('panel-fx-grid'),
    particles: document.getElementById('panel-fx-particles'),
    silhouette: document.getElementById('panel-fx-silhouette')
  };

  Object.keys(panels).forEach(key => {
    if (panels[key]) panels[key].style.display = (key === effectKey) ? 'block' : 'none';
  });

  // Enable selected effect and disable the others
  fxState.grid.enabled = (effectKey === 'grid');
  fxState.particles.enabled = (effectKey === 'particles');
  fxState.silhouette.enabled = (effectKey === 'silhouette');

  const gridToggle = document.getElementById('fx-grid-enable');
  if (gridToggle) gridToggle.checked = (effectKey === 'grid');

  const partToggle = document.getElementById('fx-particles-enable');
  if (partToggle) partToggle.checked = (effectKey === 'particles');

  const silToggle = document.getElementById('fx-silhouette-enable');
  if (silToggle) silToggle.checked = (effectKey === 'silhouette');

  if (typeof renderCanvas === 'function') renderCanvas();
}

document.getElementById('stage-fx-select')?.addEventListener('change', (e) => {
  switchStageOverlayEffect(e.target.value);
  recordState('Change Stage Overlay Effect');
});

// Background segment picker popover \u2014 lets user pick a bg style for a new segment
function openBackgroundSegmentPicker(atTimeSec, triggerEl) {
  document.querySelectorAll('.bg-segment-picker-popover').forEach(p => p.remove());

  const popover = document.createElement('div');
  popover.className = 'track-media-picker-popover bg-segment-picker-popover';

  const header = document.createElement('div');
  header.className = 'track-media-picker-header';
  header.innerHTML = `<span>Add Background Segment</span><span style="cursor:pointer;color:#ff6b7e;font-size:14px;line-height:1;" id="close-bg-picker">&times;</span>`;
  popover.appendChild(header);

  const bgOptions = [
    { value: 'cyber_grid',  label: 'Cyber Grid',    color: '#1a1f35' },
    { value: 'solid_black', label: 'Solid Black',   color: '#111111' },
    { value: 'none',        label: 'Transparent',   color: '#2a2a2a' },
    { value: 'color',       label: 'Solid Tint',    color: '#1a3a2a' },
    { value: 'vox_cream',   label: 'Vox Cream',     color: '#3a3020' }
  ];

  const list = document.createElement('div');
  list.style.cssText = 'display:flex;flex-direction:column;gap:6px;padding:8px 0;';

  bgOptions.forEach(opt => {
    const btn = document.createElement('button');
    btn.style.cssText = `display:flex;align-items:center;gap:10px;padding:8px 12px;background:${opt.color};border:1px solid rgba(255,255,255,0.12);border-radius:6px;color:#fff;font-size:12px;cursor:pointer;text-align:left;width:100%;`;
    btn.innerHTML = `<span style="width:12px;height:12px;border-radius:3px;background:${opt.color};border:1px solid rgba(255,255,255,0.3);flex-shrink:0;"></span>${opt.label}`;
    btn.addEventListener('click', () => {
      const newClip = {
        id: `clip-bg-${Date.now()}`,
        start: atTimeSec,
        duration: 10,
        bgType: opt.value,
        bgColor: opt.color
      };
      if (!timelineClips.background) timelineClips.background = [];
      timelineClips.background.push(newClip);
      recordState('Add Background Segment');
      renderAllTimelineTracks();
      popover.remove();
    });
    list.appendChild(btn);
  });

  popover.appendChild(list);

  // Position near trigger
  if (triggerEl) {
    const r = triggerEl.getBoundingClientRect();
    popover.style.cssText = `position:fixed;top:${r.bottom + 6}px;left:${r.left}px;z-index:9999;width:200px;`;
  }
  document.body.appendChild(popover);

  document.getElementById('close-bg-picker')?.addEventListener('click', () => popover.remove());
  setTimeout(() => {
    const outsideClick = (e) => { if (!popover.contains(e.target)) { popover.remove(); document.removeEventListener('click', outsideClick); } };
    document.addEventListener('click', outsideClick);
  }, 0);
}


bgModeSelect?.addEventListener('change', (e) => {
  applyBackdropMode(e.target.value, bgColorPicker?.value);
  recordState('Change Stage Backdrop');
});

bgColorPicker?.addEventListener('input', (e) => {
  if (bgColorVal) bgColorVal.textContent = e.target.value;
  if (fxState.stageBackground?.type === 'color') {
    fxState.stageBackground.color = e.target.value;
  }
});

// Initialize badge state on load
applyBackdropMode(fxState.stageBackground?.type || 'cyber_grid', fxState.stageBackground?.color || '#0a0b0e');

// ==================== LIVE MICROPHONE VOICEOVER RECORDING ====================
let mediaRecorder = null;
let recordedAudioChunks = [];
let recordStartTime = 0;
let isRecordingVoice = false;
let recordingStream = null;
let recordingTimerInterval = null;
let recordingElapsedSecs = 0;

function startRecordingTimer(btn) {
  recordingElapsedSecs = 0;
  recordingTimerInterval = setInterval(() => {
    recordingElapsedSecs++;
    const m = Math.floor(recordingElapsedSecs / 60).toString().padStart(2, '0');
    const s = (recordingElapsedSecs % 60).toString().padStart(2, '0');
    const labelEl = btn.querySelector('span');
    if (labelEl) labelEl.textContent = `Stop Recording  ${m}:${s}`;
  }, 1000);
}

function stopRecordingTimer() {
  if (recordingTimerInterval) {
    clearInterval(recordingTimerInterval);
    recordingTimerInterval = null;
  }
}

const btnRecordVoice = document.getElementById('btn-record-voiceover');
if (btnRecordVoice) {
  btnRecordVoice.addEventListener('click', async () => {
    if (!isRecordingVoice) {
      try {
        recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(recordingStream);
        recordedAudioChunks = [];
        recordStartTime = currentTime;

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) recordedAudioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
          stopRecordingTimer();
          const mimeType = mediaRecorder.mimeType || 'audio/webm';
          const audioBlob = new Blob(recordedAudioChunks, { type: mimeType });
          const audioUrl = URL.createObjectURL(audioBlob);
          const tempAudio = new Audio(audioUrl);

          tempAudio.onloadedmetadata = () => {
            const recordedDur = Math.max(1, tempAudio.duration || 5);
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replace(/:/g, '-');
            const recFile = {
              name: `Mic_Recording_${timeStr}.webm`,
              url: audioUrl,
              isAudio: true,
              size: audioBlob.size,
              duration: recordedDur
            };

            mediaFiles.unshift(recFile);
            renderMediaList(currentFilter);
            recordState('Add Recorded Voiceover');
            addClipToTimeline('voiceover', recFile, recordStartTime, recordedDur);
          };

          if (recordingStream) {
            recordingStream.getTracks().forEach(track => track.stop());
            recordingStream = null;
          }
        };

        mediaRecorder.start();
        isRecordingVoice = true;
        btnRecordVoice.classList.add('is-recording');
        btnRecordVoice.innerHTML = `
          <svg class="ui-icon" viewBox="0 0 24 24" style="fill:#ff334b;"><circle cx="12" cy="12" r="8"/></svg>
          <span>Stop Recording  00:00</span>
        `;
        startRecordingTimer(btnRecordVoice);
      } catch (err) {
        alert('Microphone access denied or unavailable: ' + err.message);
      }
    } else {
      stopRecordingTimer();
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      isRecordingVoice = false;
      btnRecordVoice.classList.remove('is-recording');
      btnRecordVoice.innerHTML = `
        <svg class="ui-icon" viewBox="0 0 24 24"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z"/></svg>
        <span>Record Voiceover</span>
      `;
    }
  });
}

// Auto load voiceover button
document.getElementById('btn-snap-audio')?.addEventListener('click', () => {
  const targetAudio = mediaFiles.find(f => f.name.includes('Android') && f.isAudio);
  if (targetAudio) {
    addClipToTimeline('voiceover', targetAudio, 0, 368);
  } else {
    alert('Audio file not found in library. Use the Upload Files button to select it!');
  }
});

// ==================== CLIP INSPECTOR & VIDEO AUDIO CONTROLS ====================

// Manual Exact Start & Duration Timing for Inspector Clips
document.getElementById('inspector-start-input')?.addEventListener('change', (e) => {
  if (selectedClip && selectedClip.clip) {
    const newStart = parseTimecode(e.target.value);
    selectedClip.clip.start = newStart;
    e.target.value = formatTimecode(newStart);
    renderAllTimelineTracks();
    recordState('Edit Clip Start Time');
  }
});

document.getElementById('inspector-dur-input')?.addEventListener('change', (e) => {
  if (selectedClip && selectedClip.clip) {
    const newDur = Math.max(0.5, parseTimecode(e.target.value));
    selectedClip.clip.duration = newDur;
    e.target.value = formatTimecode(newDur);
    renderAllTimelineTracks();
    recordState('Edit Clip Duration');
  }
});

// ==================== CLIP INSPECTOR & VIDEO AUDIO CONTROLS ====================

// Video Sound toggle
document.getElementById('inspector-video-sound')?.addEventListener('change', (e) => {
  if (selectedClip && selectedClip.trackType === 'video') {
    selectedClip.clip.soundEnabled = e.target.checked;
    renderAllTimelineTracks();
    recordState('Toggle Video Sound');
  }
});

// Use Video Audio as Main Voiceover
document.getElementById('btn-extract-voiceover')?.addEventListener('click', () => {
  if (selectedClip && selectedClip.clip.file) {
    const videoFile = selectedClip.clip.file;
    addClipToTimeline('voiceover', videoFile, selectedClip.clip.start, selectedClip.clip.duration);
    alert(`Added audio track from "${videoFile.name}" to Voiceover track!`);
  }
});

// Clip Volume Slider
document.getElementById('inspector-volume')?.addEventListener('input', (e) => {
  const vol = parseInt(e.target.value);
  document.getElementById('inspector-volume-val').textContent = `${vol}%`;
  if (selectedClip) {
    selectedClip.clip.volume = vol;
  }
});
document.getElementById('inspector-volume')?.addEventListener('change', () => {
  recordState('Change Volume');
});

// Inspector Parallax Role & Motion Direction Controls
document.getElementById('inspector-parallax-role-select')?.addEventListener('change', (e) => {
  const clip = selectedClip?.clip;
  if (!clip) return;
  const val = e.target.value;
  if (val === 'fg') {
    clip.parallaxRig = 'fg';
    clip.parallaxLayer = 'foreground';
    if (!clip.parallaxMotion) clip.parallaxMotion = 'push';
  } else if (val === 'bg') {
    clip.parallaxRig = 'bg';
    clip.parallaxLayer = 'background';
    if (!clip.parallaxMotion) clip.parallaxMotion = 'pull';
  } else {
    delete clip.parallaxRig;
    delete clip.parallaxLayer;
    delete clip.parallaxMotion;
  }
  if (selectedClip) selectClip(clip, selectedClip.trackType);
  if (typeof renderCanvas === 'function') renderCanvas();
});

['push', 'pull', 'drift'].forEach(m => {
  document.getElementById(`btn-insp-parallax-${m}`)?.addEventListener('click', () => {
    const clip = selectedClip?.clip;
    if (!clip) return;
    clip.parallaxMotion = m;
    if (!clip.parallaxRig && !clip.parallaxLayer) {
      clip.parallaxRig = (clip.layerOrder === 'front') ? 'fg' : 'bg';
      clip.parallaxLayer = (clip.layerOrder === 'front') ? 'foreground' : 'background';
    }
    if (selectedClip) selectClip(clip, selectedClip.trackType);
    if (typeof renderCanvas === 'function') renderCanvas();
    showTextTimingAlert(`Set parallax motion to ${m.toUpperCase()}!`, 'success');
    setTimeout(() => showTextTimingAlert(''), 2000);
  });
});

// Layer Ordering Controls (Send to Back / Bring to Front)
document.getElementById('btn-layer-back')?.addEventListener('click', () => {
  if (selectedClip && (selectedClip.trackType === 'image' || selectedClip.trackType === 'video')) {
    selectedClip.clip.layerOrder = 'back';
    selectedClip.clip.zIndex = 10;
    const badge = document.getElementById('inspector-layer-badge');
    if (badge) {
      badge.textContent = 'Behind Text';
      badge.style.color = 'var(--accent-red)';
    }
    renderAllTimelineTracks();
    recordState('Send Clip to Back');
  }
});

document.getElementById('btn-layer-front')?.addEventListener('click', () => {
  if (selectedClip && (selectedClip.trackType === 'image' || selectedClip.trackType === 'video')) {
    selectedClip.clip.layerOrder = 'front';
    selectedClip.clip.zIndex = 50;
    const badge = document.getElementById('inspector-layer-badge');
    if (badge) {
      badge.textContent = 'In Front of Text';
      badge.style.color = '#00f0ff';
    }
    renderAllTimelineTracks();
    recordState('Bring Clip to Front');
  }
});

// Sidebar Image Cutout & Vector FX Quick Toggles
document.getElementById('btn-sidebar-cutout')?.addEventListener('click', () => {
  if (selectedClip && selectedClip.trackType === 'image') {
    toggleBackgroundRemoval(selectedClip.clip);
    selectClip(selectedClip.clip, 'image');
  }
});

document.getElementById('btn-sidebar-vector')?.addEventListener('click', () => {
  if (selectedClip && selectedClip.trackType === 'image') {
    toggleMagnatesVectorEffect(selectedClip.clip);
    selectClip(selectedClip.clip, 'image');
  }
});

// ==================== TEMPORAL KEYFRAMING & TRANSFORM CONTROLS ====================
function updateInspectorKeyframeDiamonds(clip) {
  if (!clip) return;
  const clipTime = Math.max(0, currentTime - clip.start);
  const TOLERANCE = 0.08;
  const props = ['scale', 'rotation', 'x', 'y', 'opacity'];
  props.forEach(p => {
    const btn = document.querySelector(`.kf-prop-diamond[data-prop="${p}"]`);
    if (!btn) return;
    const hasKf = clip.keyframes && clip.keyframes[p] && clip.keyframes[p].some(k => Math.abs(k.time - clipTime) <= TOLERANCE);
    btn.classList.toggle('active', !!hasKf);
  });
  const playheadKfBtn = document.getElementById('btn-kf-add-playhead');
  if (playheadKfBtn) {
    const hasAnyKf = clip.keyframes && Object.values(clip.keyframes).some(arr => Array.isArray(arr) && arr.some(k => Math.abs(k.time - clipTime) <= TOLERANCE));
    playheadKfBtn.classList.toggle('active', !!hasAnyKf);
    playheadKfBtn.title = hasAnyKf ? 'Delete Keyframe at Playhead' : 'Add Keyframe at Playhead';
  }
}

function toggleClipPropertyKeyframe(clip, propName, currentVal) {
  if (!clip) return;
  clip.keyframes = clip.keyframes || {};
  clip.keyframes[propName] = clip.keyframes[propName] || [];
  const clipTime = Math.max(0, currentTime - clip.start);
  const TOLERANCE = 0.08;
  const existingIdx = clip.keyframes[propName].findIndex(k => Math.abs(k.time - clipTime) <= TOLERANCE);

  if (existingIdx >= 0) {
    clip.keyframes[propName].splice(existingIdx, 1);
    showTextTimingAlert(`Removed ${propName} keyframe at ${formatTimecode(currentTime)}`, 'info');
  } else {
    clip.keyframes[propName].push({
      time: clipTime,
      value: currentVal,
      easing: clip.kfEasing || 'ease'
    });
    clip.keyframes[propName].sort((a, b) => a.time - b.time);
    showTextTimingAlert(`Added ${propName} keyframe at ${formatTimecode(currentTime)}`, 'success');
  }
  updateInspectorKeyframeDiamonds(clip);
  renderAllTimelineTracks();
  renderCanvas();
  recordState(`Toggle ${propName} Keyframe`);
}

// Transform Sliders
document.getElementById('inspector-scale-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-scale-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.scale = val / 100;
    renderCanvas();
  }
});

document.getElementById('inspector-rotate-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-rotate-val').textContent = `${val}\u00b0`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.rotation = val;
    renderCanvas();
  }
});

document.getElementById('inspector-posx-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-posx-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.x = val;
    renderCanvas();
  }
});

document.getElementById('inspector-posy-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-posy-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.y = val;
    renderCanvas();
  }
});

document.getElementById('inspector-opacity-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-opacity-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.opacity = val / 100;
    renderCanvas();
  }
});

document.querySelectorAll('.kf-prop-diamond').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!selectedClip || !selectedClip.clip) return;
    const prop = btn.dataset.prop;
    const clip = selectedClip.clip;
    let val = clip[prop];
    if (prop === 'scale' && val === undefined) val = 1.0;
    if (prop === 'opacity' && val === undefined) val = 1.0;
    if (prop === 'rotation' && val === undefined) val = 0;
    if (prop === 'x' && val === undefined) val = 0;
    if (prop === 'y' && val === undefined) val = 0;
    toggleClipPropertyKeyframe(clip, prop, val);
  });
});

document.getElementById('btn-kf-add-playhead')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  const props = ['scale', 'rotation', 'x', 'y', 'opacity'];
  props.forEach(p => {
    let val = clip[p];
    if (p === 'scale' && val === undefined) val = 1.0;
    if (p === 'opacity' && val === undefined) val = 1.0;
    if (p === 'rotation' && val === undefined) val = 0;
    if (p === 'x' && val === undefined) val = 0;
    if (p === 'y' && val === undefined) val = 0;
    toggleClipPropertyKeyframe(clip, p, val);
  });
});

document.getElementById('btn-kf-jump-prev')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip || !selectedClip.clip.keyframes) return;
  const clip = selectedClip.clip;
  const curOffset = Math.max(0, currentTime - clip.start);
  const times = [];
  Object.values(clip.keyframes).forEach(arr => {
    if (Array.isArray(arr)) arr.forEach(k => times.push(k.time));
  });
  const prevTimes = times.filter(t => t < curOffset - 0.05).sort((a,b) => b - a);
  if (prevTimes.length > 0) {
    seekToTime(clip.start + prevTimes[0]);
  }
});

document.getElementById('btn-kf-jump-next')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip || !selectedClip.clip.keyframes) return;
  const clip = selectedClip.clip;
  const curOffset = Math.max(0, currentTime - clip.start);
  const times = [];
  Object.values(clip.keyframes).forEach(arr => {
    if (Array.isArray(arr)) arr.forEach(k => times.push(k.time));
  });
  const nextTimes = times.filter(t => t > curOffset + 0.05).sort((a,b) => a - b);
  if (nextTimes.length > 0) {
    seekToTime(clip.start + nextTimes[0]);
  }
});

document.getElementById('inspector-kf-easing')?.addEventListener('change', (e) => {
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.kfEasing = e.target.value;
    recordState(`Set Keyframe Easing to ${e.target.value}`);
    renderCanvas();
  }
});

// ==================== ADJUST & FILTER ENGINE ====================
// Real preview photo base (from existing portrait cutout / studio assets)
const SAMPLE_PREVIEW_IMG = 'portrait_cutout_clean.png';

// Preset Filter Definitions with real picture previews (Historical, World, Cinema, Popular, etc.)
const STUDIO_FILTER_PRESETS = [
  // 1. POPULAR (Image 1 style)
  { id: 'none', name: 'Original', cat: 'popular', previewCss: 'none' },
  { id: 'positive', name: 'Positive', cat: 'popular', previewCss: 'contrast(115%) saturate(120%) brightness(105%)' },
  { id: 'negative', name: 'Negative', cat: 'popular', previewCss: 'invert(100%) hue-rotate(180deg)' },
  { id: 'bright', name: 'Bright', cat: 'popular', previewCss: 'brightness(125%) contrast(105%) saturate(110%)' },
  { id: 'vivid', name: 'Vivid', cat: 'popular', previewCss: 'saturate(165%) contrast(125%) brightness(102%)' },
  
  // 2. HISTORICAL CENTURIES
  { id: 'century_16', name: '16th Century', cat: 'historical', previewCss: 'sepia(65%) contrast(115%) brightness(88%) saturate(75%) hue-rotate(-10deg)' },
  { id: 'century_17', name: '17th Century', cat: 'historical', previewCss: 'contrast(135%) brightness(90%) sepia(35%) saturate(85%)' },
  { id: 'vintage_70s', name: '70s Vintage', cat: 'historical', previewCss: 'contrast(115%) sepia(30%) saturate(135%) hue-rotate(10deg)' },
  { id: 'noir', name: '1940s Noir', cat: 'historical', previewCss: 'grayscale(100%) contrast(155%) brightness(95%)' },

  // 3. WORLD & NATURE (Mexico, Antarctica, Forest, Desert, etc.)
  { id: 'mexico', name: 'Mexico Amber', cat: 'world', previewCss: 'sepia(55%) saturate(145%) hue-rotate(-22deg) contrast(112%) brightness(102%)' },
  { id: 'antarctica', name: 'Antarctica Glacial', cat: 'world', previewCss: 'hue-rotate(25deg) saturate(95%) contrast(122%) brightness(115%)' },
  { id: 'forest', name: 'Deep Forest', cat: 'world', previewCss: 'hue-rotate(-28deg) saturate(140%) contrast(118%) brightness(96%)' },
  { id: 'desert', name: 'Sahara Desert', cat: 'world', previewCss: 'sepia(45%) saturate(125%) contrast(125%) brightness(112%) hue-rotate(-12deg)' },
  { id: 'nordic_chill', name: 'Nordic Mist', cat: 'world', previewCss: 'saturate(70%) contrast(110%) brightness(105%) hue-rotate(15deg)' },

  // 4. CINEMA / YOUTUBER LOOKS
  { id: 'teal_orange', name: 'Teal & Orange', cat: 'cinema', previewCss: 'contrast(130%) saturate(135%) hue-rotate(-15deg)' },
  { id: 'cyberpunk', name: 'Neon Cyberpunk', cat: 'cinema', previewCss: 'contrast(140%) saturate(150%) hue-rotate(45deg)' },
  { id: 'tokyo_drift', name: 'Tokyo Night', cat: 'cinema', previewCss: 'contrast(145%) saturate(160%) hue-rotate(30deg) brightness(105%)' },
  { id: 'golden_hour', name: 'Golden Hour', cat: 'cinema', previewCss: 'sepia(40%) saturate(130%) brightness(108%) contrast(105%)' },
  { id: 'moody_film', name: 'Moody Cinema', cat: 'cinema', previewCss: 'contrast(120%) brightness(92%) saturate(90%) sepia(15%)' },

  // 5. FILM CLASSIC
  { id: 'warm_kodak', name: 'Kodak Portra', cat: 'film', previewCss: 'sepia(28%) contrast(110%) saturate(115%)' },
  { id: 'bleach_bypass', name: 'Bleach Bypass', cat: 'film', previewCss: 'contrast(165%) saturate(50%) brightness(105%)' },
  { id: 'technicolor', name: 'Technicolor', cat: 'film', previewCss: 'contrast(135%) saturate(160%) hue-rotate(5deg)' },
  { id: 'monochrome', name: 'Classic Mono', cat: 'film', previewCss: 'grayscale(100%) contrast(120%)' }
];

let activeFilterCategory = 'popular';

function getFilterTargetClip() {
  if (selectedClip && selectedClip.clip) {
    return { clip: selectedClip.clip, trackType: selectedClip.trackType || 'image' };
  }
  // Fall back to first visual clip on the timeline
  const visualTracks = ['image', 'video', 'chart'];
  for (const t of visualTracks) {
    if (timelineClips && Array.isArray(timelineClips[t]) && timelineClips[t].length > 0) {
      return { clip: timelineClips[t][0], trackType: t };
    }
  }
  return null;
}

function getPreviewImageSource() {
  const target = getFilterTargetClip();
  if (target && target.clip) {
    if (target.clip.file?.url) return target.clip.file.url;
    if (target.clip.previewUrl) return target.clip.previewUrl;
  }
  return SAMPLE_PREVIEW_IMG;
}

function renderFilterPresetsUI() {
  const containers = [
    document.getElementById('filter-presets-container'),
    document.getElementById('fmodal-presets-grid')
  ].filter(Boolean);

  if (containers.length === 0) return;

  const filtered = STUDIO_FILTER_PRESETS.filter(p => p.cat === activeFilterCategory || activeFilterCategory === 'all');
  const currentFilter = (selectedClip && selectedClip.clip) ? (selectedClip.clip.filter || selectedClip.clip.lut || 'none') : 'none';
  const imgSrc = getPreviewImageSource();

  containers.forEach(container => {
    container.innerHTML = '';

    filtered.forEach(preset => {
      const card = document.createElement('div');
      card.className = `real-filter-card ${currentFilter === preset.id ? 'active' : ''}`;
      card.dataset.filterId = preset.id;
      card.title = `Apply ${preset.name} filter look`;

      // Real photo thumbnail with filter applied!
      const imgWrap = document.createElement('div');
      imgWrap.className = 'real-filter-img-wrap';

      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = preset.name;
      img.style.filter = preset.previewCss;
      img.loading = 'lazy';

      imgWrap.appendChild(img);

      const label = document.createElement('span');
      label.className = 'real-filter-label';
      label.textContent = preset.name;

      card.appendChild(imgWrap);
      card.appendChild(label);

        card.addEventListener('click', (e) => {
          e.stopPropagation();
          const target = getFilterTargetClip();
          if (!target || !target.clip) {
            showFloatingToast('No media clips on canvas yet', '!');
            return;
          }
          target.clip.filter = preset.id;
          target.clip.lut = preset.id;
          if (!selectedClip || !selectedClip.clip) {
            selectedClip = { clip: target.clip, trackType: target.trackType };
          }

          const badge = document.getElementById('badge-filter-name');
          if (badge) badge.textContent = preset.id === 'none' ? 'None' : preset.name.toUpperCase();

          const modalBadge = document.getElementById('cbar-modal-active-badge');
          if (modalBadge) modalBadge.textContent = preset.name;

          highlightActiveFilterCard(preset.id);
          recordState(`Apply Filter: ${preset.name}`);
          renderCanvas();

          // Flash confirmation banner inside the modal
          showModalFeedbackBanner(`Applied ${preset.name} look`);
          showFloatingToast(`Filter: ${preset.name}`, '\u2713');

          // Update Top Contextual Bar Filter button status
          if (typeof updateCanvaContextBar === 'function') {
            updateCanvaContextBar(target.clip, target.trackType);
          }
        });

      container.appendChild(card);
    });
  });
}

function highlightActiveFilterCard(filterId) {
  document.querySelectorAll('.real-filter-card, .filter-preset-card').forEach(card => {
    card.classList.toggle('active', card.dataset.filterId === filterId);
  });
}

// Underlined Modal Tabs (Matching Image 1)
document.querySelectorAll('.fmodal-tab-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    document.querySelectorAll('.fmodal-tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilterCategory = btn.dataset.fcat;
    renderFilterPresetsUI();
  });
});

// Sidebar Category Pills (sync with modal category)
document.querySelectorAll('.filter-cat-pill').forEach(btn => {
  btn.addEventListener('click', (e) => {
    document.querySelectorAll('.filter-cat-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilterCategory = btn.dataset.filterCat;
    renderFilterPresetsUI();
  });
});

function initFilterModalController() {
  const fModal = document.getElementById('cbar-filter-modal');
  const fBtn = document.getElementById('btn-cbar-filter');

  if (!fBtn || !fModal) return;

  // Clone or remove old listeners to ensure a clean single listener
  fBtn.onclick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const isVisible = fModal.style.display === 'block';
    fModal.style.display = isVisible ? 'none' : 'block';
    if (!isVisible) {
      renderFilterPresetsUI();
      if (typeof updateFilterScopeUI === 'function') updateFilterScopeUI();
    }
  };

  const closeBtn = document.getElementById('btn-close-filter-modal');
  if (closeBtn) {
    closeBtn.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      fModal.style.display = 'none';
    };
  }

  // Close modal when clicking outside
  document.addEventListener('click', (e) => {
    if (fModal.style.display === 'block' && !fModal.contains(e.target) && e.target !== fBtn && !fBtn.contains(e.target)) {
      fModal.style.display = 'none';
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFilterModalController);
} else {
  initFilterModalController();
}

// Filter Intensity Slider inside Modal
document.getElementById('fmodal-intensity-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  const lbl = document.getElementById('fmodal-intensity-val');
  if (lbl) lbl.textContent = `${val}%`;

  const inspSlider = document.getElementById('inspector-filter-intensity-slider');
  const inspVal = document.getElementById('inspector-filter-intensity-val');
  if (inspSlider) inspSlider.value = val;
  if (inspVal) inspVal.textContent = `${val}%`;

  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.filterIntensity = val;
    renderCanvas();
  }
});

// Floating Confirmation Toast for Filter and Action confirmation
function showFloatingToast(msg, icon = '\u2713') {
  let toast = document.getElementById('studio-floating-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'studio-floating-toast';
    toast.className = 'studio-floating-toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">${icon}</span><span>${msg}</span>`;
  toast.classList.add('show');

  if (window._floatingToastTimer) clearTimeout(window._floatingToastTimer);
  window._floatingToastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

function showModalFeedbackBanner(msg) {
  const banner = document.getElementById('filter-modal-feedback-banner');
  const txt = document.getElementById('filter-modal-feedback-text');
  if (banner && txt) {
    txt.textContent = msg;
    banner.style.display = 'flex';
    if (window._modalBannerTimer) clearTimeout(window._modalBannerTimer);
    window._modalBannerTimer = setTimeout(() => {
      banner.style.display = 'none';
    }, 2800);
  }
}

// Filter Application Scope ('current', 'track', 'all')
let activeFilterScope = 'current';

window.setFilterScope = function(scope) {
  activeFilterScope = scope;
  updateFilterScopeUI();
};

function updateFilterScopeUI() {
  document.querySelectorAll('.filter-scope-pill').forEach(pill => {
    const isActive = pill.dataset.scope === activeFilterScope;
    pill.classList.toggle('active', isActive);
    pill.style.borderColor = isActive ? 'rgba(244,114,182,0.38)' : 'rgba(255,255,255,0.08)';
    pill.style.background = isActive ? 'rgba(244,114,182,0.1)' : 'rgba(255,255,255,0.02)';
    pill.style.color = isActive ? '#f472b6' : '#828ca0';
    pill.style.fontWeight = isActive ? '500' : '400';
  });

  const scopeLabel = document.getElementById('filter-scope-label');
  const actionBtn = document.getElementById('btn-filter-apply-action') || document.getElementById('btn-filter-apply-all');

  if (activeFilterScope === 'current') {
    if (scopeLabel) scopeLabel.textContent = 'Current Clip';
    if (actionBtn) actionBtn.textContent = 'Apply to Current Clip';
  } else if (activeFilterScope === 'track') {
    const trackName = selectedClip?.trackType ? (selectedClip.trackType.charAt(0).toUpperCase() + selectedClip.trackType.slice(1)) : 'Layer';
    if (scopeLabel) scopeLabel.textContent = `${trackName} Layer`;
    if (actionBtn) actionBtn.textContent = `Apply to All on ${trackName} Layer`;
  } else if (activeFilterScope === 'all') {
    if (scopeLabel) scopeLabel.textContent = 'All Project Clips';
    if (actionBtn) actionBtn.textContent = 'Apply to All Clips';
  }
}

// Scope Pill Click Handlers
document.querySelectorAll('.filter-scope-pill').forEach(pill => {
  pill.addEventListener('click', (e) => {
    e.stopPropagation();
    window.setFilterScope(pill.dataset.scope);
  });
});

window.executeApplyFilterScope = function() {
  let target = getFilterTargetClip();
  // If no visual clip selected, check all available media tracks or fallback to any existing clip
  if (!target || !target.clip) {
    const visualTracks = ['image', 'video', 'chart', 'background', 'quote', 'text'];
    for (const t of visualTracks) {
      if (timelineClips && Array.isArray(timelineClips[t]) && timelineClips[t].length > 0) {
        target = { clip: timelineClips[t][0], trackType: t };
        break;
      }
    }
  }

  // Get currently selected preset card from the UI if clip has none set
  let activeF = (target && target.clip && (target.clip.filter || target.clip.lut)) || 'none';
  const activeCard = document.querySelector('.real-filter-card.active, .filter-preset-card.active');
  if (activeCard && activeCard.dataset.filterId) {
    activeF = activeCard.dataset.filterId;
  }
  const modalBadge = document.getElementById('cbar-modal-active-badge');
  const activeInt = (target && target.clip && target.clip.filterIntensity !== undefined) ? target.clip.filterIntensity : 100;
  const filterName = activeF === 'none' ? 'Original' : activeF.replace(/_/g, ' ').toUpperCase();
  let count = 0;

  const btn = document.getElementById('btn-filter-apply-action') || document.getElementById('btn-filter-apply-all');

  if (activeFilterScope === 'current') {
    if (target && target.clip) {
      target.clip.filter = activeF;
      target.clip.lut = activeF;
      target.clip.filterIntensity = activeInt;
      if (!selectedClip || !selectedClip.clip) {
        selectedClip = { clip: target.clip, trackType: target.trackType };
      }
      count = 1;
      recordState(`Apply Filter to Clip`);
      renderCanvas();
    }
    showFloatingToast(`Filter applied to current clip (${filterName})`, '\u2713');
    showModalFeedbackBanner(`Applied to current clip (${filterName})`);
  } else if (activeFilterScope === 'track') {
    const curTrack = (target && target.trackType) ? target.trackType : 'image';
    if (timelineClips && Array.isArray(timelineClips[curTrack])) {
      timelineClips[curTrack].forEach(c => {
        c.filter = activeF;
        c.lut = activeF;
        c.filterIntensity = activeInt;
        count++;
      });
    }
    if (Array.isArray(window.tracks)) {
      window.tracks.forEach(tr => {
        if (tr.type === curTrack && Array.isArray(tr.clips)) {
          tr.clips.forEach(c => {
            c.filter = activeF;
            c.lut = activeF;
            c.filterIntensity = activeInt;
            count++;
          });
        }
      });
    }
    recordState(`Apply Filter to ${curTrack} layer (${count} clips)`);
    renderCanvas();
    showFloatingToast(`Applied ${filterName} to ${count} clips on ${curTrack} layer!`, '\u2713');
    showModalFeedbackBanner(`Applied to ${count} clips on ${curTrack} layer`);
  } else if (activeFilterScope === 'all') {
    const targetTracks = ['image', 'video', 'chart', 'background'];
    targetTracks.forEach(tType => {
      if (timelineClips && Array.isArray(timelineClips[tType])) {
        timelineClips[tType].forEach(c => {
          c.filter = activeF;
          c.lut = activeF;
          c.filterIntensity = activeInt;
          count++;
        });
      }
    });

    if (Array.isArray(window.tracks)) {
      window.tracks.forEach(tr => {
        if (targetTracks.includes(tr.type) && Array.isArray(tr.clips)) {
          tr.clips.forEach(c => {
            c.filter = activeF;
            c.lut = activeF;
            c.filterIntensity = activeInt;
            count++;
          });
        }
      });
    }

    recordState(`Apply Filter to All (${count} clips)`);
    renderCanvas();
    showFloatingToast(`Applied ${filterName} across all ${count} clips!`, '\u2713');
    showModalFeedbackBanner(`Applied across all ${count} project clips`);
  }

  // Visual button confirmation checkmark pulse
  if (btn) {
    btn.textContent = '\u2713 Applied!';
    btn.style.background = 'rgba(34, 197, 94, 0.2)';
    btn.style.borderColor = 'rgba(34, 197, 94, 0.5)';
    btn.style.color = '#4ade80';
    setTimeout(() => {
      btn.style.background = 'rgba(244,114,182,0.15)';
      btn.style.borderColor = 'rgba(244,114,182,0.35)';
      btn.style.color = '#f472b6';
      updateFilterScopeUI();
    }, 1500);
  }

  // Update top contextual bar Filter button badge
  if (typeof updateCanvaContextBar === 'function') {
    updateCanvaContextBar(selectedClip?.clip, selectedClip?.trackType);
  }

  // Auto-close modal after confirmation so user can see '\u2713 Applied!' clearly
  setTimeout(() => {
    const fModal = document.getElementById('cbar-filter-modal');
    if (fModal) fModal.style.display = 'none';
  }, 900);
};

// Apply Filter Button Click Event Listener (both IDs supported)
['btn-filter-apply-action', 'btn-filter-apply-all'].forEach(id => {
  document.getElementById(id)?.addEventListener('click', (e) => {
    e.stopPropagation();
    window.executeApplyFilterScope();
  });
});

// Reset Filter inside Modal
window.resetFilterModal = function() {
  const target = getFilterTargetClip();
  if (target && target.clip) {
    target.clip.filter = 'none';
    target.clip.lut = 'none';
    target.clip.filterIntensity = 100;
  }
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.filter = 'none';
    selectedClip.clip.lut = 'none';
    selectedClip.clip.filterIntensity = 100;
  }

  const fModalSlider = document.getElementById('fmodal-intensity-slider');
  const fModalVal = document.getElementById('fmodal-intensity-val');
  if (fModalSlider) fModalSlider.value = 100;
  if (fModalVal) fModalVal.textContent = '100%';

  const badge = document.getElementById('badge-filter-name');
  if (badge) badge.textContent = 'NONE';
  const modalBadge = document.getElementById('cbar-modal-active-badge');
  if (modalBadge) modalBadge.textContent = 'Original';

  highlightActiveFilterCard('none');
  recordState('Reset Filter to Original');
  renderCanvas();
  showFloatingToast('Reset filter to original', '\u2713');
  showModalFeedbackBanner('Reset to original');
  if (typeof updateCanvaContextBar === 'function') {
    updateCanvaContextBar(selectedClip?.clip, selectedClip?.trackType);
  }
};

document.getElementById('btn-filter-reset-modal')?.addEventListener('click', (e) => {
  e.stopPropagation();
  window.resetFilterModal();
});


// Quick opener from Inspector sidebar
document.getElementById('btn-open-filter-modal-from-sidebar')?.addEventListener('click', () => {
  const fModal = document.getElementById('cbar-filter-modal');
  if (fModal) {
    fModal.style.display = 'block';
    renderFilterPresetsUI();
    fModal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});

// Adjust Subtabs Switcher (Tone, Colors, Details)
document.querySelectorAll('.adjust-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.adjust-tab-btn').forEach(b => {
      b.classList.remove('active');
      b.style.background = 'transparent';
      b.style.color = '#cbd5e1';
      b.style.fontWeight = '500';
    });
    btn.classList.add('active');
    btn.style.background = '#ffd000';
    btn.style.color = '#000';
    btn.style.fontWeight = '700';

    const targetTab = btn.dataset.adjustTab;
    document.querySelectorAll('.adjust-subpanel').forEach(p => p.style.display = 'none');
    const activeSubpanel = document.getElementById(`adjust-subpanel-${targetTab}`);
    if (activeSubpanel) activeSubpanel.style.display = 'block';
  });
});

// AI Beautify Button (matching Image 2)
document.getElementById('btn-adjust-ai-beautify')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  // Natural enhancement curve
  clip.exposure = 8;
  clip.brightness = 104;
  clip.contrast = 108;
  clip.lightness = 5;
  clip.highlights = 8;
  clip.shadows = 10;
  clip.vibrance = 12;
  clip.clarity = 10;
  clip.sharpness = 15;
  selectClip(clip, selectedClip.trackType);
  recordState('One-Touch AI Beautify');
  renderCanvas();
  showTextTimingAlert('Applied AI Beautify & Auto Tone Balancing', 'success');
});

// Filter Intensity Slider
document.getElementById('inspector-filter-intensity-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-filter-intensity-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.filterIntensity = val;
    renderCanvas();
  }
});

// Adjust Tone Sliders
document.getElementById('inspector-exposure-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-exposure-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.exposure = val;
    renderCanvas();
  }
});

document.getElementById('inspector-brightness-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-brightness-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.brightness = val;
    renderCanvas();
  }
});

document.getElementById('inspector-contrast-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-contrast-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.contrast = val;
    renderCanvas();
  }
});

document.getElementById('inspector-lightness-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-lightness-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.lightness = val;
    renderCanvas();
  }
});

document.getElementById('inspector-highlights-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-highlights-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.highlights = val;
    selectedClip.clip.gain = val;
    renderCanvas();
  }
});

document.getElementById('inspector-shadows-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-shadows-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.shadows = val;
    selectedClip.clip.lift = val;
    renderCanvas();
  }
});

document.getElementById('inspector-curve-select')?.addEventListener('change', (e) => {
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.curve = e.target.value;
    recordState(`Set Curve: ${e.target.value}`);
    renderCanvas();
  }
});

// Adjust Colors Sliders
document.getElementById('inspector-sat-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-sat-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.saturation = val;
    renderCanvas();
  }
});

document.getElementById('inspector-vibrance-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-vibrance-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.vibrance = val;
    renderCanvas();
  }
});

document.getElementById('inspector-temp-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-temp-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.temperature = val;
    renderCanvas();
  }
});

document.getElementById('inspector-tint-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-tint-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.tint = val;
    renderCanvas();
  }
});

document.getElementById('inspector-fade-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-fade-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.fade = val;
    renderCanvas();
  }
});

document.getElementById('inspector-posterize-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-posterize-val').textContent = (val > 0) ? `${val}` : 'Off';
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.posterize = val;
    renderCanvas();
  }
});

// Adjust Details Sliders
document.getElementById('inspector-sharpness-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-sharpness-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.sharpness = val;
    renderCanvas();
  }
});

document.getElementById('inspector-clarity-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-clarity-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.clarity = val;
    renderCanvas();
  }
});

document.getElementById('inspector-grain-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-grain-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.grain = val;
    renderCanvas();
  }
});

document.getElementById('inspector-denoise-slider')?.addEventListener('input', (e) => {
  const val = parseFloat(e.target.value);
  document.getElementById('inspector-denoise-val').textContent = `${val}`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.denoise = val;
    renderCanvas();
  }
});

document.getElementById('inspector-vignette-slider')?.addEventListener('input', (e) => {
  const val = parseInt(e.target.value);
  document.getElementById('inspector-vignette-val').textContent = `${val}%`;
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.vignette = val;
    renderCanvas();
  }
});

document.getElementById('inspector-blend-mode')?.addEventListener('change', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  selectedClip.clip.blendMode = e.target.value;
  recordState('Set Blend Mode');
  renderCanvas();
});

// Reset Adjustments
document.getElementById('btn-reset-clip-adjust')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  clip.exposure = 0;
  clip.brightness = 100;
  clip.contrast = 100;
  clip.lightness = 0;
  clip.highlights = 0;
  clip.gain = 0;
  clip.shadows = 0;
  clip.lift = 0;
  clip.curve = 'linear';
  clip.saturation = 100;
  clip.vibrance = 0;
  clip.temperature = 0;
  clip.tint = 0;
  clip.fade = 0;
  clip.posterize = 0;
  clip.sharpness = 0;
  clip.clarity = 0;
  clip.grain = 0;
  clip.denoise = 0;
  clip.vignette = 0;
  clip.motionBlurEnabled = false;
  clip.motionBlurIntensity = 0;
  clip.motionBlurSamples = 8;
  clip.motionBlurAngle = 'horizontal';
  clip.motionBlurCustomDeg = 0;
  clip.cameraFlashEnabled = false;
  clip.cameraFlashIntensity = 190;
  clip.cameraFlashDuration = 0.45;
  clip.cameraFlashColor = '#fff5e0';
  clip.cameraFlashSfx = 'slr_35mm';
  clip.blendMode = 'normal';
  selectClip(clip, selectedClip.trackType);
  renderCanvas();
  showTextTimingAlert('Reset adjustments to neutral', 'info');
});

// Helper to apply granular Motion Blur intensity and sync all inspector controls
function applyClipMotionBlurIntensity(rawVal, forceEnable = null) {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  const clamped = Math.min(100, Math.max(0, Math.round((parseFloat(rawVal) || 0) * 2) / 2));
  clip.motionBlurIntensity = clamped;
  clip.motionBlurEnabled = forceEnable !== null ? !!forceEnable : clamped > 0;

  const fmtVal = Number.isInteger(clamped) ? `${clamped}` : clamped.toFixed(1);
  const shutterDeg = clip.motionBlurEnabled && clamped > 0 ? Math.round((clamped / 100) * 360) : 0;

  const chk = document.getElementById('inspector-motion-blur-toggle');
  if (chk) chk.checked = clip.motionBlurEnabled;
  const sl = document.getElementById('inspector-motion-blur-slider');
  if (sl) sl.value = clamped;
  const num = document.getElementById('inspector-motion-blur-num');
  if (num) num.value = clamped;
  const valEl = document.getElementById('inspector-motion-blur-val');
  if (valEl) valEl.textContent = clip.motionBlurEnabled && clamped > 0 ? `${fmtVal}%` : 'Off';
  const shutEl = document.getElementById('inspector-motion-blur-shutter');
  if (shutEl) shutEl.textContent = `${shutterDeg}Â° Shutter`;

  document.querySelectorAll('.mb-preset-btn').forEach((btn) => {
    const pVal = parseFloat(btn.getAttribute('data-mb-preset') || '0');
    const isActive = (pVal === 0 && (!clip.motionBlurEnabled || clamped === 0)) || (clip.motionBlurEnabled && Math.abs(clamped - pVal) < 0.6);
    btn.style.borderColor = isActive ? '#38bdf8' : '';
    btn.style.color = isActive ? '#38bdf8' : '';
  });

  renderCanvas();
}

// Motion Blur & Camera Flash Inspector Listeners
document.getElementById('inspector-motion-blur-toggle')?.addEventListener('change', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  const enable = e.target.checked;
  const targetInt = enable && (!clip.motionBlurIntensity || clip.motionBlurIntensity <= 0) ? 35 : (clip.motionBlurIntensity || 0);
  applyClipMotionBlurIntensity(targetInt, enable);
});

document.getElementById('inspector-motion-blur-slider')?.addEventListener('input', (e) => {
  applyClipMotionBlurIntensity(e.target.value);
});

document.getElementById('inspector-motion-blur-num')?.addEventListener('input', (e) => {
  applyClipMotionBlurIntensity(e.target.value);
});

document.getElementById('btn-motion-blur-step-down')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip) return;
  const cur = parseFloat(selectedClip.clip.motionBlurIntensity) || 0;
  applyClipMotionBlurIntensity(Math.max(0, cur - 0.5));
});

document.getElementById('btn-motion-blur-step-up')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip) return;
  const cur = parseFloat(selectedClip.clip.motionBlurIntensity) || 0;
  applyClipMotionBlurIntensity(Math.min(100, cur + 0.5));
});

document.querySelectorAll('.mb-preset-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const presetVal = parseFloat(btn.getAttribute('data-mb-preset') || '0');
    applyClipMotionBlurIntensity(presetVal, presetVal > 0);
  });
});

document.getElementById('inspector-motion-blur-samples')?.addEventListener('input', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const count = Math.min(16, Math.max(2, parseInt(e.target.value, 10) || 8));
  selectedClip.clip.motionBlurSamples = count;
  const sVal = document.getElementById('inspector-motion-blur-samples-val');
  if (sVal) sVal.textContent = `${count}x ${count >= 12 ? 'Ultra' : count >= 7 ? 'Smooth' : 'Fast'}`;
  renderCanvas();
});

document.getElementById('inspector-motion-blur-angle')?.addEventListener('change', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const mode = e.target.value;
  selectedClip.clip.motionBlurAngle = mode;
  const degMap = { horizontal: 0, diagonal: 45, vertical: 90 };
  if (degMap[mode] !== undefined) {
    selectedClip.clip.motionBlurCustomDeg = degMap[mode];
    const degSl = document.getElementById('inspector-motion-blur-deg');
    const degVal = document.getElementById('inspector-motion-blur-deg-val');
    if (degSl) degSl.value = degMap[mode];
    if (degVal) degVal.textContent = `${degMap[mode]}Â°`;
  }
  renderCanvas();
});

document.getElementById('inspector-motion-blur-deg')?.addEventListener('input', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const deg = Math.min(360, Math.max(0, parseInt(e.target.value, 10) || 0));
  selectedClip.clip.motionBlurCustomDeg = deg;
  selectedClip.clip.motionBlurAngle = 'custom';
  const angleSel = document.getElementById('inspector-motion-blur-angle');
  if (angleSel) angleSel.value = 'custom';
  const degVal = document.getElementById('inspector-motion-blur-deg-val');
  if (degVal) degVal.textContent = `${deg}Â°`;
  renderCanvas();
});

document.getElementById('inspector-camera-flash-toggle')?.addEventListener('change', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  clip.cameraFlashEnabled = e.target.checked;
  if (clip.cameraFlashEnabled) {
    clip.cameraFlashIntensity = clip.cameraFlashIntensity || 190;
    clip.cameraFlashDuration = clip.cameraFlashDuration || 0.45;
    clip.cameraFlashColor = clip.cameraFlashColor || '#fff5e0';
    clip.cameraFlashSfx = clip.cameraFlashSfx || 'slr_35mm';
    clip._manualFlashTimestamp = performance.now();
    if (clip.cameraFlashSfx !== 'none' && typeof window.playJaniFlashQuadTestSound === 'function') {
      window.playJaniFlashQuadTestSound(clip.cameraFlashSfx, 90, 1.0);
    }
    const pulsePreview = (step = 0) => {
      renderCanvas();
      if (step < 25) requestAnimationFrame(() => pulsePreview(step + 1));
    };
    requestAnimationFrame(() => pulsePreview(0));
  } else {
    renderCanvas();
  }
  selectClip(clip, selectedClip.trackType);
});

document.getElementById('btn-inspector-test-flash')?.addEventListener('click', () => {
  if (!selectedClip || !selectedClip.clip) return;
  const clip = selectedClip.clip;
  clip.cameraFlashEnabled = true;
  const chk = document.getElementById('inspector-camera-flash-toggle');
  if (chk) chk.checked = true;
  clip._manualFlashTimestamp = performance.now();
  const sfxProfile = clip.cameraFlashSfx || document.getElementById('inspector-camera-flash-sfx')?.value || 'slr_35mm';
  if (sfxProfile !== 'none' && typeof window.playJaniFlashQuadTestSound === 'function') {
    window.playJaniFlashQuadTestSound(sfxProfile, 95, 1.0);
  }
  const pulsePreview = (step = 0) => {
    renderCanvas();
    if (step < 28) requestAnimationFrame(() => pulsePreview(step + 1));
  };
  requestAnimationFrame(() => pulsePreview(0));
});

document.getElementById('inspector-camera-flash-intensity')?.addEventListener('input', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const val = parseInt(e.target.value, 10) || 190;
  selectedClip.clip.cameraFlashIntensity = val;
  selectedClip.clip.cameraFlashEnabled = true;
  const chk = document.getElementById('inspector-camera-flash-toggle');
  if (chk) chk.checked = true;
  const lbl = document.getElementById('inspector-camera-flash-intensity-val');
  if (lbl) lbl.textContent = `${val}%`;
  selectedClip.clip._manualFlashTimestamp = performance.now();
  renderCanvas();
});

document.getElementById('inspector-camera-flash-duration')?.addEventListener('input', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const val = parseFloat(e.target.value) || 0.45;
  selectedClip.clip.cameraFlashDuration = val;
  const lbl = document.getElementById('inspector-camera-flash-duration-val');
  if (lbl) lbl.textContent = `${val.toFixed(2)}s`;
  renderCanvas();
});

document.getElementById('inspector-camera-flash-color')?.addEventListener('input', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  selectedClip.clip.cameraFlashColor = e.target.value;
  selectedClip.clip.cameraFlashEnabled = true;
  selectedClip.clip._manualFlashTimestamp = performance.now();
  renderCanvas();
});

document.getElementById('inspector-camera-flash-sfx')?.addEventListener('change', (e) => {
  if (!selectedClip || !selectedClip.clip) return;
  const profile = e.target.value;
  selectedClip.clip.cameraFlashSfx = profile;
  if (profile !== 'none' && typeof window.playJaniFlashQuadTestSound === 'function') {
    window.playJaniFlashQuadTestSound(profile, 90, 1.0);
  }
});

// Custom LUT loader support
document.getElementById('btn-load-custom-lut')?.addEventListener('click', () => {
  document.getElementById('input-custom-cube-lut')?.click();
});

document.getElementById('input-custom-cube-lut')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file || !selectedClip || !selectedClip.clip) return;
  const reader = new FileReader();
  reader.onload = (evt) => {
    selectedClip.clip.lut = 'custom';
    selectedClip.clip.customLutData = evt.target.result;
    showTextTimingAlert(`Loaded custom 3D LUT "${file.name}"`, 'success');
    renderCanvas();
  };
  reader.readAsText(file);
});

// Initialize Filter Presets Tray
renderFilterPresetsUI();

// ==================== PROXY MODE TOGGLE ====================
const btnToggleProxy = document.getElementById('btn-toggle-proxy');
const labelProxyStatus = document.getElementById('label-proxy-status');

if (btnToggleProxy) {
  const updateProxyBtnUI = () => {
    btnToggleProxy.classList.toggle('active', isProxyModeEnabled);
    if (labelProxyStatus) {
      labelProxyStatus.textContent = isProxyModeEnabled ? 'Proxy 540p' : 'Full-Res';
    }
  };
  updateProxyBtnUI();

  btnToggleProxy.addEventListener('click', () => {
    isProxyModeEnabled = !isProxyModeEnabled;
    localStorage.setItem('magnates_proxy_mode', isProxyModeEnabled);
    updateProxyBtnUI();
    mediaElementCache.clear(); // Clear so elements re-instantiate with proxy or original
    renderCanvas();
    showTextTimingAlert(isProxyModeEnabled ? '\u26a1 Smart Proxy Mode: ON (Zero-Lag Scrubbing)' : 'Full-Resolution Master Playback Active', 'info');
    setTimeout(() => showTextTimingAlert(''), 2200);
  });
}

// ==================== NLE PRESET SHORTCUTS MANAGER ====================
let activeNlePreset = localStorage.getItem('magnates_nle_preset') || 'magnates';

const NLE_PRESETS = {
  magnates: {
    name: 'Regaarder Studio (Default)',
    shortcuts: [
      { action: 'Play / Pause', key: 'Space' },
      { action: 'Selection Arrow Tool', key: 'V' },
      { action: 'Razor Split at Playhead', key: 'S' },
      { action: 'Slip Tool (Slide In/Out Offsets)', key: 'Y' },
      { action: 'Slide Tool (Move Clip Rolling Cuts)', key: 'U' },
      { action: 'Ripple Trim Head to Playhead', key: 'Q' },
      { action: 'Ripple Trim Tail to Playhead', key: 'W' },
      { action: 'Shuttle Reverse / Pause / Forward', key: 'J / K / L' },
      { action: 'Frame-Accurate Stepping', key: '\u2190 / \u2192 (Shift: 10 frames)' },
      { action: 'Cut / Copy / Paste Clip', key: 'Cmd/Ctrl + X / C / V' },
      { action: 'Undo / Redo Atomic State', key: 'Cmd/Ctrl + Z / Y' },
      { action: 'Delete Selected Clip', key: 'Del / Backspace' },
      { action: 'Toggle Smart Proxy Mode', key: 'P' },
      { action: 'Add / Remove Keyframe', key: 'K' }
    ]
  },
  premiere: {
    name: 'Adobe Premiere Pro',
    shortcuts: [
      { action: 'Play / Pause', key: 'Space' },
      { action: 'Selection Tool', key: 'V' },
      { action: 'Razor Tool (Split)', key: 'C' },
      { action: 'Add Edit (Split Clip)', key: 'Cmd/Ctrl + K' },
      { action: 'Slip Tool', key: 'Y' },
      { action: 'Slide Tool', key: 'U' },
      { action: 'Ripple Trim Previous Edit', key: 'Q' },
      { action: 'Ripple Trim Next Edit', key: 'W' },
      { action: 'Shuttle Reverse / Stop / Forward', key: 'J / K / L' },
      { action: 'Step 1 Frame', key: '\u2190 / \u2192' },
      { action: 'Ripple Delete', key: 'Shift + Del' }
    ]
  },
  fcpx: {
    name: 'Final Cut Pro',
    shortcuts: [
      { action: 'Play / Pause', key: 'Space' },
      { action: 'Select Tool', key: 'A' },
      { action: 'Blade Tool (Split)', key: 'B' },
      { action: 'Trim / Slip Tool', key: 'T' },
      { action: 'Trim Start to Playhead', key: 'Option + [' },
      { action: 'Trim End to Playhead', key: 'Option + ]' },
      { action: 'Shuttle Left / Stop / Right', key: 'J / K / L' },
      { action: 'Step 1 Frame', key: '\u2190 / \u2192' }
    ]
  },
  davinci: {
    name: 'DaVinci Resolve',
    shortcuts: [
      { action: 'Play / Pause', key: 'Space' },
      { action: 'Normal Edit / Selection', key: 'A' },
      { action: 'Blade Edit Mode', key: 'B' },
      { action: 'Split Clip at Playhead', key: 'Cmd/Ctrl + B' },
      { action: 'Slip / Slide Mode', key: 'T' },
      { action: 'Ripple Start to Playhead', key: 'Shift + [' },
      { action: 'Ripple End to Playhead', key: 'Shift + ]' },
      { action: 'Shuttle Controls', key: 'J / K / L' }
    ]
  }
};

function renderHotkeysTable(presetKey) {
  const tableBody = document.getElementById('hotkeys-table-body');
  if (!tableBody) return;
  const preset = NLE_PRESETS[presetKey] || NLE_PRESETS.magnates;
  tableBody.innerHTML = '';
  preset.shortcuts.forEach(s => {
    const tr = document.createElement('tr');
    tr.style.borderBottom = '1px solid rgba(255,255,255,0.05)';
    tr.innerHTML = `
      <td style="padding: 9px 12px; font-weight: 500;">${s.action}</td>
      <td style="padding: 9px 12px; text-align: right;"><kbd>${s.key}</kbd></td>
    `;
    tableBody.appendChild(tr);
  });
}

function openHotkeysModal() {
  const modal = document.getElementById('modal-hotkeys');
  if (!modal) return;
  modal.style.display = 'flex';
  document.querySelectorAll('.nle-preset-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.preset === activeNlePreset);
  });
  renderHotkeysTable(activeNlePreset);
}

document.getElementById('btn-open-hotkeys')?.addEventListener('click', openHotkeysModal);
document.getElementById('btn-close-hotkeys-modal')?.addEventListener('click', () => {
  document.getElementById('modal-hotkeys').style.display = 'none';
});

document.querySelectorAll('.nle-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nle-preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeNlePreset = btn.dataset.preset;
    renderHotkeysTable(activeNlePreset);
  });
});

document.getElementById('btn-save-hotkeys-preset')?.addEventListener('click', () => {
  localStorage.setItem('magnates_nle_preset', activeNlePreset);
  document.getElementById('modal-hotkeys').style.display = 'none';
  showTextTimingAlert(`Applied ${NLE_PRESETS[activeNlePreset]?.name || activeNlePreset} layout!`, 'success');
  setTimeout(() => showTextTimingAlert(''), 2200);
});

// ==================== CURVE / GRAPH EDITOR MODAL ====================
let activeCurvePreset = 'easeInOutCubic';
let activeCurveTension = 0.5;

function drawCurveGraphCanvas() {
  const c = document.getElementById('curve-graph-canvas');
  if (!c) return;
  const ctx2 = c.getContext('2d');
  const w = c.width;
  const h = c.height;

  ctx2.clearRect(0, 0, w, h);

  // Background Grid Lines
  ctx2.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx2.lineWidth = 1;
  for (let x = 40; x < w; x += 40) {
    ctx2.beginPath();
    ctx2.moveTo(x, 0);
    ctx2.lineTo(x, h);
    ctx2.stroke();
  }
  for (let y = 30; y < h; y += 30) {
    ctx2.beginPath();
    ctx2.moveTo(0, y);
    ctx2.lineTo(w, y);
    ctx2.stroke();
  }

  // Draw Interpolation Curve
  ctx2.strokeStyle = '#00f0ff';
  ctx2.lineWidth = 3;
  ctx2.shadowColor = 'rgba(0, 240, 255, 0.6)';
  ctx2.shadowBlur = 8;
  ctx2.beginPath();

  const padX = 30;
  const padY = 30;
  const graphW = w - padX * 2;
  const graphH = h - padY * 2;

  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    let val = t;
    if (activeCurvePreset === 'easeInOutCubic') {
      val = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    } else if (activeCurvePreset === 'spring') {
      val = Math.sin(t * Math.PI * 2) * (1 - t) + t;
    } else if (activeCurvePreset === 'easeOutBack') {
      const c1 = 1.70158 * activeCurveTension * 2;
      const c3 = c1 + 1;
      val = 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }
    const px = padX + t * graphW;
    const py = padY + graphH - val * graphH;
    if (i === 0) ctx2.moveTo(px, py);
    else ctx2.lineTo(px, py);
  }
  ctx2.stroke();

  // Draw End Points (Diamonds)
  ctx2.fillStyle = '#ffd000';
  ctx2.shadowColor = '#ffd000';
  ctx2.shadowBlur = 10;
  const pts = [
    { x: padX, y: padY + graphH },
    { x: padX + graphW, y: padY }
  ];
  pts.forEach(pt => {
    ctx2.beginPath();
    ctx2.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
    ctx2.fill();
  });
}

function openCurveEditorModal() {
  const modal = document.getElementById('modal-curve-editor');
  if (!modal) return;
  modal.style.display = 'flex';
  drawCurveGraphCanvas();
}

document.getElementById('btn-open-curve-editor')?.addEventListener('click', openCurveEditorModal);
document.getElementById('btn-close-curve-modal')?.addEventListener('click', () => {
  document.getElementById('modal-curve-editor').style.display = 'none';
});
document.getElementById('btn-cancel-curve-modal')?.addEventListener('click', () => {
  document.getElementById('modal-curve-editor').style.display = 'none';
});

document.querySelectorAll('.curve-preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.curve-preset-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeCurvePreset = btn.dataset.curve;
    drawCurveGraphCanvas();
  });
});

document.getElementById('curve-tension-slider')?.addEventListener('input', (e) => {
  activeCurveTension = parseInt(e.target.value) / 100;
  document.getElementById('curve-tension-val').textContent = activeCurveTension.toFixed(2);
  drawCurveGraphCanvas();
});

document.getElementById('btn-apply-curve-modal')?.addEventListener('click', () => {
  if (selectedClip && selectedClip.clip) {
    selectedClip.clip.kfEasing = activeCurvePreset;
    const select = document.getElementById('inspector-kf-easing');
    if (select) select.value = activeCurvePreset === 'easeInOutCubic' ? 'ease' : (activeCurvePreset === 'spring' ? 'spring' : 'bezier');
    renderCanvas();
    showTextTimingAlert(`Applied ${activeCurvePreset} curve interpolation!`, 'success');
  }
  document.getElementById('modal-curve-editor').style.display = 'none';
});

// ==================== 2D / 3D CUSTOM MOTION PATH & EASING STUDIO ====================
const MOTION_PATH_PRESETS = {
  's-curve': [
    { x: -0.34, y: 0.24, z: -0.25 },
    { x: -0.14, y: -0.22, z: 0.15 },
    { x: 0.14, y: 0.22, z: 0.35 },
    { x: 0.34, y: -0.20, z: 0.0 }
  ],
  'orbit-3d': [
    { x: -0.32, y: 0.04, z: -0.45 },
    { x: -0.08, y: -0.24, z: 0.10 },
    { x: 0.26, y: -0.06, z: 0.65 },
    { x: 0.08, y: 0.24, z: 0.20 },
    { x: -0.26, y: 0.12, z: -0.25 }
  ],
  'whip-arc': [
    { x: -0.40, y: 0.28, z: -0.40 },
    { x: -0.05, y: -0.18, z: 0.45 },
    { x: 0.36, y: -0.04, z: 0.10 }
  ],
  'figure-8': [
    { x: -0.30, y: -0.18, z: -0.20 },
    { x: -0.30, y: 0.18, z: 0.25 },
    { x: 0.0, y: 0.0, z: 0.55 },
    { x: 0.30, y: -0.18, z: 0.25 },
    { x: 0.30, y: 0.18, z: -0.20 },
    { x: 0.0, y: 0.0, z: 0.0 }
  ],
  'spiral-dive': [
    { x: -0.36, y: -0.24, z: -0.60 },
    { x: 0.32, y: -0.20, z: -0.25 },
    { x: 0.26, y: 0.22, z: 0.10 },
    { x: -0.20, y: 0.18, z: 0.40 },
    { x: -0.08, y: -0.10, z: 0.65 },
    { x: 0.0, y: 0.0, z: 0.85 }
  ],
  'float-drift': [
    { x: -0.16, y: 0.10, z: -0.15 },
    { x: -0.04, y: -0.08, z: 0.20 },
    { x: 0.08, y: 0.06, z: 0.30 },
    { x: 0.18, y: -0.05, z: 0.05 }
  ]
};

let mpToolMode = 'freehand'; // 'freehand' | 'nodes'
let mpSelectedNodeIdx = 0;
let mpIsDrawingPad = false;
let mpDraggingNodeIdx = -1;
let mpRawFreehandPts = [];
let mpStageDrawActive = false;
let mpStageIsDrawing = false;
let mpStageDraggingNodeIdx = -1;
let mpStageRawPts = [];
let mpDraggingBezierHandle = null; // 'p1' | 'p2' | null

function ensureClipMotionPathDefaults(clip) {
  if (!clip) return;
  if (clip.motionPathEnabled === undefined) clip.motionPathEnabled = false;
  if (!clip.motionPathDimension) clip.motionPathDimension = '3d'; // '2d' | '3d'
  if (!Array.isArray(clip.motionPathPoints) || clip.motionPathPoints.length < 2) {
    clip.motionPathPoints = MOTION_PATH_PRESETS['s-curve'].map(p => ({ ...p }));
  }
  if (clip.motionPathSmoothing === undefined) clip.motionPathSmoothing = 75;
  if (clip.motionPathSpan === undefined) clip.motionPathSpan = 100;
  if (!clip.motionPathZProfile) clip.motionPathZProfile = 'arc-apex';
  if (clip.motionPathZDepth === undefined) clip.motionPathZDepth = 65;
  if (clip.motionPathBank === undefined) clip.motionPathBank = 18;
  if (clip.motionPathAutoOrient === undefined) clip.motionPathAutoOrient = false;
  if (!clip.motionPathLoopMode) clip.motionPathLoopMode = 'once';
  if (!clip.motionPathEasing) clip.motionPathEasing = 'easeInOutCubic';
  if (clip.motionPathSpeed === undefined) clip.motionPathSpeed = 1.0;
  if (clip.motionPathShowOverlay === undefined) clip.motionPathShowOverlay = true;
  if (!clip.motionPathBezier) {
    clip.motionPathBezier = { x1: 0.65, y1: 0.0, x2: 0.35, y2: 1.0 };
  }
}

function evalCubicBezier1D(p1, p2, t) {
  const u =ß|ó½›Ê×¬¢h­µçJNÂˆš[\‘Û]Ú›\ÚœÝ[K˜[œÙ›Ü›HH˜[œÛ]VJ	ÊX]˜ÛÜÊÔ›ÙÈ
ˆX]”H
ˆJH
ˆ
KÑš^Y
J_\
XÂˆBˆH[ÙHÂˆYˆ
š[\’\›ÕÜ˜\
HÂˆš[\’\›ÕÜ˜\œÝ[K›ÜXÚ]HH	ÌIÎÂˆš[\’\›ÕÜ˜\œÝ[K˜[œÙ›Ü›HH˜[œÛ]J	Ú\›Ñ˜YÖÑš^Y
Š_IK	Ú\›Ñ˜YÖKÑš^Y
Š_IJXÂˆš[\’\›ÕÜ˜\œÝ[K™š[\ˆH	Û›Û™IÎÂˆBˆYˆ
š[\XØÙ\ÜÛÜšY\ÊHÂˆš[\XØÙ\ÜÛÜšY\ËœÝ[K›ÜXÚ]HH	ÌIÎÂˆ]XØÑ^˜UHÂˆ]XØÑ^˜UHHÂˆ]XØÐ›\”HÂˆYˆ
HØ\›–›ÛÛTÝ\
HÂˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝ”Û[ÛÝHX]œÝÊ“›Ü›KKŒÍJNÂˆËÈÝXHÑZYÜ›Ý[™\˜[^	ˆÚ[ÝÈÑˆ›\ˆÛˆHYÈÑØ\Ù\È\š[™ÈHÛÜÙK]\Ñ›ÛÛH
X]Ú[™È[XYÙWÍÍYˆOˆ[XYÙWÌÍXŒÌŒL
BˆXØÑ^˜UH”Û[ÛÝ
ˆKNÂˆXØÑ^˜UHH^”Û[ÛÝ
ˆKŒMNÂˆXØÐ›\”H”Û[ÛÝ
ˆ‹ŒŽÂˆBˆš[\XØÙ\ÜÛÜšY\ËœÝ[K˜[œÙ›Ü›HH˜[œÛ]J	ÊXØÑ˜YÖ
ÈXØÑ^˜U
KÑš^Y
Š_IK	ÊXØÑ˜YÖH
ÈXØÑ^˜UJKÑš^Y
Š_IJXÂˆš[\XØÙ\ÜÛÜšY\ËœÝ[K™š[\ˆHXØÐ›\”ˆŒÈ›\Š	ØXØÐ›\”Ñš^Y
Š_\
Xˆ	Û›Û™IÎÂˆYˆ
š[\XØÙ\ÜÛÜšY\Ò]
HÂˆš[\XØÙ\ÜÛÜšY\Ò]œÝ[K›YH	ÊŽH
ÈXØÑ˜YÖ
ÈXØÑ^˜U
KÑš^Y
Š_IXÂˆš[\XØÙ\ÜÛÜšY\Ò]œÝ[KÜH	ÊMËH
ÈXØÑ˜YÖH
ÈXØÑ^˜UJKÑš^Y
Š_IXÂˆBˆBˆYˆ
š[\‘Û]Ú›\Ú
HÂˆš[\‘Û]Ú›\ÚœÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\‘Û]Ú›\ÚœÝ[K˜[œÙ›Ü›HH	Û›Û™IÎÂˆBˆB‚ˆËÈ‹ˆ[šYšYY\ÚXØ[ÝY[ÈX›H
Èš[\ˆØ[Y\˜H˜[œÙ›Ü›N‚ˆËÈÔ’UPÐSU’QSÑH”“ÓHÔ’QÒSS”SQTÈ
[XYÙWÎN™M‹œ™ÈOˆ[XYÙWÌÍXŒÌŒLœ™ÊN‚ˆËÈHHš[\ˆ‘U‘Tˆ]XÚ\ÈÜˆÛY\ÈÙ™ˆHÛÛÙ[ˆÝY[ÈX›HH›ÝÜš[\—ÝX›WÙ[\WÎLŒLM‹œ™Ø[™Üš[\—Ú\›×Ý™XÝÜ‹œÝ™ØˆËÈÚ\™HH^XÝØ[YH\ÚXØ[X›]ÜÛÛXÝ[™H
HHÌÍX[ˆLŒLM‹K™KˆŽL‰HJK‚ˆËÈH\™Y›Ü™Kš[\–›ÛÛUÜ˜\
X›]Ü
ÈXØÙ\ÜÛÜšY\ÊH[™š[\’\›ÔÝYÙX
š[\ˆ
ÈÑ
HUTÕÚ\™HH[šYšYYØ[Y\˜H˜[œÙ›Ü›BˆËÈš[\•˜[œÙ›Ü›TÝ˜
˜[œÛ]JJHØØ[JÝ\œ™[Ø[TØØ[JX\›Ý[™LKŒ‰H	X
HÛÈHš[\ˆÝ^\ÈL	H[YÛˆHX›KˆËÈ[™\š[™ÈHš[˜[Ø\›š[™È›ÛÛH
[XYÙWÙLYXMM™Oˆ[XYÙWÙŒÍMŒHOˆ[XYÙWÍMOˆ[XYÙWÌÍXŒÌŒL
KH›ÝÛHÙˆHš[\ˆ[™ˆËÈHÛÛÙ[ˆX›]Ü[Ý™HÝÛØ\™Ù™ˆH›ÝÛHYÙHÙˆHšY]ÜÜÑÑUTˆBˆ]Ý\œ™[Ø[TØØ[HHNÂˆ]š[\•˜[œÙ›Ü›TÝˆH	ÜØØ[JJIÎÂˆ]™Õ˜[œÙ›Ü›TÝˆH	ÜØØ[JJIÎÂˆÛÛœÝØØ[T˜][ÈH
XYÛ˜]\Ð”Ý]Kœš[\”\˜[^ØØ[HÏÈ‹ŽJHÈ‹ŽNÂ‚ˆYˆ
›ÛÛTÝ\
HÂˆÝ\œ™[Ø[TØØ[HHNÂˆš[\•˜[œÙ›Ü›TÝˆH	ÜØØ[JJIÎÂˆ™Õ˜[œÙ›Ü›TÝˆH	ÜØØ[JJIÎÂˆH[ÙHYˆ
›ÛÛQ[™
HÂˆÛÛœÝ”›ÙÈHœX\ÙR[“Ý]ÝXšXÊ
H›ÛÛTÝ\
HÈX]›X^
ŒK›ÛÛJJNÂˆÝ\œ™[Ø[TØØ[HHH
È”›ÙÈ
ˆ
\™Ù]ØØ[HHJNÂˆš[\•˜[œÙ›Ü›TÝˆH˜[œÛ]J	K	JHØØ[J	ØÝ\œ™[Ø[TØØ[KÑš^Y
Ê_JXÂˆ™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝŽÂˆH[ÙHYˆ
\˜[^Ý\
HÂˆËÈØÚÙY]\™Ù]ØØ[H
KL
HÚ[HÚ\™[\ÜÈØ\™[™›ÛË	NKŽNH[ÜœÈ	ˆÚY[ˆ™X[H›\Ú\È
X]Ú[™È[XYÙWÎNM˜ŒLËœ™È	ˆ[XYÙWØÌMŒÌŽLYKœ™ÈJBˆÝ\œ™[Ø[TØØ[HH\™Ù]ØØ[NÂˆš[\•˜[œÙ›Ü›TÝˆH˜[œÛ]J	K	JHØØ[J	ØÝ\œ™[Ø[TØØ[KÑš^Y
Ê_JXÂˆ™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝŽÂˆH[ÙHYˆ
[\YÝ\
HÂˆËÈ™X]Nˆ›ÙÜ™\ÜÚ]™HØ[Y\˜H\Ú[Èš[\ˆ	ˆX›H
[XYÙWÙ˜ŒÎLXÙOˆ[XYÙWÌÍÎLMLHOˆ[XYÙWÍÍLNLHOˆ[XYÙWÌÍŽ™ŒˆOˆ[XYÙWÙÙMYŒ
BˆÛÛœÝ\”˜]ÈHX]›Z[ŠKX]›X^

H\˜[^Ý\
HÈX]›X^
ŒK\˜[^
JJNÂˆÛÛœÝ\”›ÙÈHX]œÝÊ\”˜]ËKJNÂˆÛÛœÝÝ\ØÈH\™Ù]ØØ[NÈËÈKLˆÛÛœÝ[™ØÎHH‹ŒŽ
ˆØØ[T˜][ÎÂˆÝ\œ™[Ø[TØØ[HHÝ\ØÈ
È\”›ÙÈ
ˆ
[™ØÎHHÝ\ØÊNÂˆÛÛœÝH\\”›ÙÈ
ˆŒŽÈËÈ	HOˆNŒ‰BˆÛÛœÝHH\\”›ÙÈ
ˆNŽÈËÈ	HOˆLNŽ	Bˆš[\•˜[œÙ›Ü›TÝˆH˜[œÛ]J	ÝÑš^Y
Š_IK	ÝKÑš^Y
Š_IJHØØ[J	ØÝ\œ™[Ø[TØØ[KÑš^Y
Ê_JXÂˆ™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝŽÂˆH[ÙHYˆ
Ý\œÛÜ”Ý\
HÂˆËÈ™X]L\H
[\YÝ\OˆÛÛ\šXÙQÜ›ÝÊNˆØ[Y\˜H›ÛÛ\È	ˆ[œÈY\ÈÜšYÚ[˜[[\ÈY	ˆÛÛ\]X›H[Y\™Ù\È
[XYÙWÍŽLÍÌÍÈOˆ[XYÙWÎNL˜L™™
BˆËÈ™X]L\ˆ
ÛÛ\šXÙQÜ›ÝÈOˆÝ\œÛÜ”Ý\
NˆØ[Y\˜H\Ú\ÈÈËž\È	NKŽNHÜ›ÝÜÈ›Û
[XYÙWÎYNYJBˆÛÛœÝ”›ÙÌHHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
H[\YÝ\
HÈ[\Y
JNÂˆÛÛœÝ”›ÙÌˆHÛÛ\šXÙQÜ›ÝÈÈˆœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
HÛÛ\šXÙQÜ›ÝÊHÈX]›X^
ŒKÛÛ\šXÙQÜ›ÝÊJJNÂˆÛÛœÝ˜\ÙTØÎHH‹ŒŽ
ˆØØ[T˜][ÎÂˆÝ\œ™[Ø[TØØ[HH˜\ÙTØÎH
È
”›ÙÌH
ˆMˆ
È”›ÙÌˆ
ˆN
H
ˆØØ[T˜][ÎÈËÈ‹ŒŽOˆ‹ŽOˆË‚ˆÛÛœÝHNŒˆH”›ÙÌH
ˆKˆH”›ÙÌˆ
ˆŽÈËÈNŒ‰HOˆLLËŽ	HOˆLM‰BˆÛÛœÝHHLNŽH”›ÙÌH
ˆKŽH”›ÙÌˆ
ˆŽÈËÈLNŽ	HOˆLŽ‰HOˆLÍËŒ‰Bˆš[\•˜[œÙ›Ü›TÝˆH˜[œÛ]J	ÝÑš^Y
Š_IK	ÝKÑš^Y
Š_IJHØØ[J	ØÝ\œ™[Ø[TØØ[KÑš^Y
Ê_JXÂˆ™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝŽÂˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆËÈ™X]LH	ˆLŽˆÛYÚØ[Y\˜HÙ]H\š[™ÈÝ\œÛÜˆXÚ\Ú[ÛˆÛÈš[\ˆÜ[œÈLŽ	K‹Ì‹Œ	KOLLËIK‹ŽK‰HÛˆHÛÛÙ[ˆX›KˆËÈ[™HÜ™^H\ÚÈYÚ]È]MÍŽ	K‹ŒL	KON	K‹Ž‰H
X]Ú[™È[XYÙWÎN™M‹œ™È	ˆ[XYÙWØŒÙMMÌ‹œ™ÈJBˆÛÛœÝ›Ô›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠKX]›X^

HÝ\œÛÜ”Ý\
HÈX]›X^
Œ‹Ý\œÛÜ”Ù\H
ˆJJJJNÂˆÛÛœÝÝ\ØÈHËˆ
ˆØØ[T˜][ÎÂˆÛÛœÝÝ]ØÈHËŒÌˆ
ˆØØ[T˜][ÎÂˆÝ\œ™[Ø[TØØ[HHÝ\ØÈH›Ô›ÙÈ
ˆ
Ý\ØÈHÝ]ØÊNÂˆÛÛœÝHLMŽÂˆÛÛœÝHHLÍËŒˆ
È›Ô›ÙÈ
ˆKŒÈËÈLÍËŒ‰HOˆLÍ‹Œ‰Bˆš[\•˜[œÙ›Ü›TÝˆH˜[œÛ]J	ÝÑš^Y
Š_IK	ÝKÑš^Y
Š_IJHØØ[J	ØÝ\œ™[Ø[TØØ[KÑš^Y
Ê_JXÂˆ™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝŽÂˆH[ÙHÂˆËÈ™X]ÈLËLMNˆÛÛ[[Ý\ÈØ[Y\˜H\Ú[Èš[\ˆ\\‹SYÑ	ˆ[X›[H
[XYÙWÍÍXYˆOˆ[XYÙWÙLYXMM™Oˆ[XYÙWÙŒÍMŒHOˆ[XYÙWÌÍXŒÌŒL
BˆËÈØØ[\ÈËŒÌžOˆ‹ŽˆLM‰HOˆ
ÌËŒÉKNˆLÍ‹Œ‰HOˆMÌŒ	K‚ˆËÈ™XØ]\ÙH™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝ˜Hš[\ˆ˜\ÙH[™ÛÛÙ[ˆX›]Ü\ÜÈ™[ÝÈL	HHÑÑUTˆ™]ÙY[ˆ[XYÙWÙŒÍMŒH[™[XYÙWÍMBˆÛÛœÝÝ]ØÈHËŒÌˆ
ˆØØ[T˜][ÎÂˆÛÛœÝX^ØÈH‹Ž
ˆØØ[T˜][ÎÂˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝ”Û[ÛÝHœX\ÙR[“Ý]ÝXšXÊ“›Ü›JNÂ‚ˆÝ\œ™[Ø[TØØ[HHÝ]ØÈ
È”Û[ÛÝ
ˆ
X^ØÈHÝ]ØÊNÈËÈËŒÌˆOˆ‹ŽˆÛÛœÝHLMˆ
È”Û[ÛÝ
ˆKŽNÈËÈLM‰HOˆ
ÌËŒÉH
XÙ\ÈÑ]LMËIK‹KŒ‰H	ˆÙÛÈ]MÎK‰JBˆÛÛœÝHHLÍ‹ŒˆH”Û[ÛÝ
ˆÌËŽÈËÈLÍ‹Œ‰HOˆMÌŒ	H
XÙ\ÈÑ]OLIK‹ËŒIH	ˆÙÛÈ]OML‹ÉJBˆš[\•˜[œÙ›Ü›TÝˆH˜[œÛ]J	ÝÑš^Y
Š_IK	ÝKÑš^Y
Š_IJHØØ[J	ØÝ\œ™[Ø[TØØ[KÑš^Y
Ê_JXÂˆ™Õ˜[œÙ›Ü›TÝˆHš[\•˜[œÙ›Ü›TÝŽÂˆB‚ˆYˆ
š[\–›ÛÛUÜ˜\
Hš[\–›ÛÛUÜ˜\œÝ[K˜[œÙ›Ü›HH™Õ˜[œÙ›Ü›TÝŽÂˆYˆ
š[\’\›ÔÝYÙJHš[\’\›ÔÝYÙKœÝ[K˜[œÙ›Ü›HHš[\•˜[œÙ›Ü›TÝŽÂ‚ˆËÈËˆ^XÝÜšYÚ[˜[[Rš[\ˆÑØÜ™Y[ˆÝ]\È
ÛYHOˆÙ™ˆOˆ™KV›ÛÛHš\œÝØ\›š[™È›\Ú[ˆ[XYÙWØŒÙMMÌˆOˆ›[šÚ[™È™YØ\›š[™È\š[™È›ÛÛHOˆÛÛYØÚÊN‚ˆYˆ
š[\“ÙÛYJHÂˆYˆ
Ý\œÛÜ”Ý\
HÂˆš[\“ÙÛYKœÝ[K›ÜXÚ]HH	ÌIÎÂˆH[ÙHÂˆÛÛœÝÙÙ™”›ÙÈHX]›Z[ŠK
HÝ\œÛÜ”Ý\
HÈŒŽ
NÂˆš[\“ÙÛYKœÝ[K›ÜXÚ]HH
HHÙÙ™”›ÙÊKÑš^Y
ÊNÂˆBˆBˆYˆ
š[\“ÙØ\›š[™ÊHÂˆËÈ[ˆ[XYÙWØŒÙMMÌ‹œ™È
œ˜[YHŠKHš\œÝ™YØ\›š[™ÈšX[™ÛH›[šÈYÛš]\ÈŒŒÌœÈ‘Q“Ô‘HHØ[Y\˜H›ÛÛH™YÚ[œÈ
Ø\›–›ÛÛTÝ\HŒÌ˜
KˆËÈ[ˆ›[šÜÈÑ‘ˆ[ˆ[XYÙWÍÍXYˆ	ˆ[XYÙWØØŒÎˆ\ÈH›ÛÛHÝ\Ë[ˆ›[šÜÈÓˆ[ˆ[XYÙWÙLYXMM™Ñ‘ˆ[ˆ[XYÙWÍŒ™ŒYLŒÍKÓˆ[ˆ[XYÙWÙŒÍMŒK]ËˆBˆÛÛœÝš\œÝØ\›‘›\ÚHØ\›–›ÛÛTÝ\HŒÌŽÂˆYˆ
š\œÝØ\›‘›\Ú
HÂˆš[\“ÙØ\›š[™ËœÝ[K›ÜXÚ]HH	Ì	ÎÂˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆËÈ™K^›ÛÛH[š]X[Ø\›š[™È›\Ú
[XYÙWØŒÙMMÌ‹œ™ÊBˆÛÛœÝ™TH
Hš\œÝØ\›‘›\Ú
HÈŒÌŽÂˆÛÛœÝ™T[ÙHHX]œÚ[Š™T
ˆX]”JNÂˆš[\“ÙØ\›š[™ËœÝ[K›ÜXÚ]HHX]›Z[ŠK™T[ÙH
ˆKŒJKÑš^Y
ÊNÂˆH[ÙHÂˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝ[P›[šÜÈHX]›X^
K\œÙR[
XYÛ˜]\Ð”Ý]Kœš[\•Ø\››[šÜÈÏÈL
JNÂˆËÈXÜ›ÜÜÈ“›Ü›HH‹ŒŽÞXÛH›ÝYÚ[P›[šÜØ\Ý[˜ÝÑ‘‹O“ÓˆØ\›š[™È[Ù\Ë[ˆØÚÈÛÛYÓˆ
KŒ
H]“›Ü›HHŽ
[XYÙWÙ˜ÙLH	ˆ[XYÙWÌÍXŒÌŒL
BˆYˆ
“›Ü›HŽ
HÂˆÛÛœÝÞXÛTÜÈH
“›Ü›HÈŽ
H
ˆ[P›[šÜÎÂˆÛÛœÝ\ÙHHÞXÛTÜÈHX]™›ÛÜŠÞXÛTÜÊNÂˆËÈÝ\ÈÑ‘ˆ]\ÙH‹ŒŒÎ
X]Ú[™È[XYÙWÍÍXYˆ	ˆ[XYÙWØØŒÎŠK[ˆÛÝÜÈœšYÚ™YÓˆ]\ÙHŒÎ‹ŒKŒ
X]Ú[™È[XYÙWÙLYXMM™
HBˆÛÛœÝ[ÙHH\ÙHŒÍˆÈŒÈˆX]›Z[ŠKX]œÚ[Š

\ÙHHŒÍŠHÈ
H
ˆX]”JH
ˆKŒÍJNÂˆš[\“ÙØ\›š[™ËœÝ[K›ÜXÚ]HH[ÙKÑš^Y
ÊNÂˆH[ÙHÂˆš[\“ÙØ\›š[™ËœÝ[K›ÜXÚ]HH	ÌIÎÂˆBˆBˆB‚ˆËÈˆÜÜXÈØ\™[˜ÚÜˆÜÚ][Ûˆ
[™HŽˆ‹Z[™^N™Z[™Hš[\‰ÜÈQˆY
BˆËÈH™Y›Ü™H\˜[^Ý\
[XYÙWÎNM˜ŒLËœ™È	ˆ[XYÙWØÌMŒÌŽLYKœ™ÊNˆÚ]ÈÛX[›HP“Õ‘HHš[\ˆ]
LK	KŒ‹Ž	JHÚ]HÛX\ˆØ\X›Ý™HHQˆYBˆËÈH™X]H
[XYÙWÙ˜ŒÎLXÙOˆ[XYÙWÙÙMYŒ
NˆÝ^\ÈX›Ý™HHš[\ˆ[ˆHš\œÝ[‹[ˆXÚÜÈ™Z[™Hš\Ú[™ÈQˆYÈ
Ë	KLËŽ	JK‚ˆËÈH™X]L	ˆ™X]ÈLKLLˆ
[XYÙWÎN™M‹œ™È	ˆ[XYÙWØŒÙMMÌ‹œ™ÊNˆÚ]È™Z[™HÜ\šYÚÙˆHQˆY]
KIKŒ‰KØØ[HKŒLŠK‚ˆËÈH™X]ÈLËLMH
[XYÙWÍÍXYˆOˆ[XYÙWÌÎLLÙÙLHOˆ[XYÙWÍÍYŠNˆØØ[\È\
KŒLˆOˆKŽŠH[™˜XÚÜÈšYÚØ\™
KIHOˆÌ‹Œ	JH[™\Ø\™
Œ‰HOˆLŒKŒ	JBˆËÈÚ]Hš\Ú[™ÈQˆYÛÈ‰MKŽNHˆ[™HÜ˜[™ÙH]Ûˆ™[XZ[ˆš\ÚX›HX›Ý™HHQˆY›ÝYÚ[XYÙWÌÎLLÙÙLKœ™È	ˆ[XYÙWØÙLÌÙXKœ™È™Y›Ü™H^][™ÈX›Ý™HHÜYÙH][XYÙWÍÍY‹œ™ÈBˆYˆ
š[\Ø\™[˜ÚÜŠHÂˆÛÛœÝ\Ù\Ø\™Ù™–HXYÛ˜]\Ð”Ý]Kœš[\Ø\™˜YÖÂˆÛÛœÝ\Ù\Ø\™Ù™–HH
XYÛ˜]\Ð”Ý]Kœš[\•ÜØ\™SÙ™œÙ]
H
È
XYÛ˜]\Ð”Ý]Kœš[\Ø\™˜YÖH
NÂˆ]˜\ÙPØ\™YHLKÂˆ]˜\ÙPØ\™ÜHŒ‹ŽÂˆ]˜\ÙPØ\™ØØ[HHKŒÂˆ]˜\ÙPØ\™ÜHKŒÂ‚ˆYˆ
\˜[^Ý\
HÂˆ˜\ÙPØ\™YHLKÂˆ˜\ÙPØ\™ÜHŒ‹ŽÂˆ˜\ÙPØ\™ØØ[HHKŒÂˆH[ÙHYˆ
[\YÝ\
HÂˆÛÛœÝ\”˜]ÈHX]›Z[ŠKX]›X^

H\˜[^Ý\
HÈX]›X^
ŒK\˜[^
JJNÂˆÛÛœÝ\”›ÙÈHX]œÝÊ\”˜]ËKJNÂˆ˜\ÙPØ\™YHLKH\”›ÙÈ
ˆŒÈËÈLK	HOˆË	Bˆ˜\ÙPØ\™ÜHŒ‹ŽH\”›ÙÈ
ˆKŒÈËÈŒ‹Ž	HOˆLËŽ	Bˆ˜\ÙPØ\™ØØ[HHKŒ
È\”›ÙÈ
ˆŒŽÂˆH[ÙHYˆ
Ý\œÛÜ”Ý\
HÂˆÛÛœÝ”›ÙÌHHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
H[\YÝ\
HÈ[\Y
JNÂˆÛÛœÝ”›ÙÌˆHÛÛ\šXÙQÜ›ÝÈÈˆœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
HÛÛ\šXÙQÜ›ÝÊHÈX]›X^
ŒKÛÛ\šXÙQÜ›ÝÊJJNÂˆ˜\ÙPØ\™YHËH”›ÙÌH
ˆKHH”›ÙÌˆ
ˆÈËÈË	HOˆKŽIHOˆKIBˆ˜\ÙPØ\™ÜHLËŽH”›ÙÌH
ˆËŒˆH”›ÙÌˆ
ˆ‹ÈËÈLËŽ	HOˆL‰HOˆŒ‰Bˆ˜\ÙPØ\™ØØ[HHKŒˆ
È”›ÙÌH
ˆŒÈ
È”›ÙÌˆ
ˆŒÎÂˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆ˜\ÙPØ\™YHKNÂˆ˜\ÙPØ\™ÜHŒŽÂˆ˜\ÙPØ\™ØØ[HHKŒLŽÂˆH[ÙHÂˆËÈ™X]ÈLËLMNˆ˜XÚÜÈ[ˆ˜XÚÙÜ›Ý[™\˜[^™Z[™Hš[\‰ÜÈQˆY
š\ÚX›H›ÝYÚ[XYÙWÌÎLLÙÙLH	ˆ[XYÙWØÙLÌÙXK^]ÈÜ][XYÙWÍÍYŠBˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝ”Û[ÛÝHœX\ÙR[“Ý]ÝXšXÊ“›Ü›JNÂˆ˜\ÙPØ\™YHKH
È”Û[ÛÝ
ˆÌKŒÈËÈKIHOˆÍ‹IBˆ˜\ÙPØ\™ÜHŒˆH”Û[ÛÝ
ˆÍŒÈËÈŒ‰HOˆLKŽ	H
›ÝÛHYÙH\ÜÙ\ÈOL	HšYÚ]“›Ü›HˆÍ‹X]Ú[™È[XYÙWÍÍY‹œ™ÈJBˆ˜\ÙPØ\™ØØ[HHKŒLˆ
È”Û[ÛÝ
ˆÌŽÈËÈKŒLˆOˆKŽˆ˜\ÙPØ\™ÜH“›Ü›HˆÍÈX]›X^
HH
“›Ü›HHÍ
HÈŒLŠHˆKŒÂˆB‚ˆš[\Ø\™[˜ÚÜ‹œÝ[K›ÜXÚ]HH˜\ÙPØ\™ÜÑš^Y
ÊNÂˆš[\Ø\™[˜ÚÜ‹œÝ[K›YH	Ê˜\ÙPØ\™Y
È\Ù\Ø\™Ù™–
KÑš^Y
Š_IXÂˆš[\Ø\™[˜ÚÜ‹œÝ[KÜH	Ê˜\ÙPØ\™Ü
È\Ù\Ø\™Ù™–JKÑš^Y
Š_IXÂˆš[\Ø\™[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	Ø˜\ÙPØ\™ØØ[KÑš^Y
Ê_JXÂˆB‚ˆËÈKˆ™X]	ˆ™X]NˆL\ÈÜÝV›ÛÛH]\ÙHOˆÜš^›Û[YÚÛ]YÛš][ÛˆOˆ›ÙÜ™\ÜÚ]™HÙ[\‹SÝ]™\XØ[^[œÚ[Û‚ˆYˆ
Û]Ý\
HÂˆYˆ
š[\”ÜXÐØ\™
HÂˆš[\”ÜXÐØ\™œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\”ÜXÐØ\™œÝ[KšZYÚH	ÍËIIÎÂˆš[\”ÜXÐØ\™œÝ[KÚYH	ÌLŽ	IÎÂˆš[\”ÜXÐØ\™œÝ[K˜›Ü™\”˜Y]\ÈH	ÌXÜ]ÉÎÂˆBˆYˆ
š[\”ÜXÐØ\™[›™\ŠHš[\”ÜXÐØ\™[›™\‹œÝ[KÚYH	ÍÎŒLIIÎÂˆYˆ
š[\“YÚÛ]
Hš[\“YÚÛ]œÝ[K›ÜXÚ]HH	ÌIÎÂˆH[ÙHYˆ
[™›ÛÝ\
HÂˆÛÛœÝÔ›ÙÈHœX\ÙSÝ]ÝXšXÊ
HÛ]Ý\
HÈX]›X^
ŒKÛ]
JNÂˆÛÛœÝÝ\•ÈHLLˆ
ÈÔ›ÙÈ
ˆMŽÂˆYˆ
š[\”ÜXÐØ\™
HÂˆš[\”ÜXÐØ\™œÝ[K›ÜXÚ]HHX]›Z[ŠKŒÍH
ÈÔ›ÙÈ
ˆJKÑš^Y
ÊNÂˆš[\”ÜXÐØ\™œÝ[KšZYÚH	ÍËIIÎÂˆš[\”ÜXÐØ\™œÝ[KÚYH	ØÝ\•ËÑš^Y
Š_IXÂˆš[\”ÜXÐØ\™œÝ[K˜›Ü™\”˜Y]\ÈH	ÌXÜ]ÉÎÂˆBˆYˆ
š[\”ÜXÐØ\™[›™\ŠHš[\”ÜXÐØ\™[›™\‹œÝ[KÚYH	ÊLÈÝ\•ÊKÑš^Y
Š_IXÂˆYˆ
š[\“YÚÛ]
Hš[\“YÚÛ]œÝ[K›ÜXÚ]HH	ÌIÎÂˆH[ÙHYˆ
[™›Û[™
HÂˆÛÛœÝ˜]ÕHHX]›Z[ŠKX]›X^

H[™›ÛÝ\
HÈX]›X^
ŒK[™›Û
JJNÂˆÛÛœÝT›ÙÈHœX\ÙR[“Ý]ÝXšXÊ˜]ÕJNÂˆÛÛœÝÝ\’HËH
ÈT›ÙÈ
ˆL‹NÂˆÛÛœÝÝ\•ÈHLŽHT›ÙÈ
ˆŽÂˆÛÛœÝÝ\”˜YÜ]ÈHH
ÈT›ÙÈ
ˆ
\œÙQ›Ø]
Ô˜YÜ]ÊHHJNÂ‚ˆYˆ
š[\”ÜXÐØ\™
HÂˆš[\”ÜXÐØ\™œÝ[K›ÜXÚ]HH	ÌIÎÂˆš[\”ÜXÐØ\™œÝ[KšZYÚH	ØÝ\’Ñš^Y
Š_IXÂˆš[\”ÜXÐØ\™œÝ[KÚYH	ØÝ\•ËÑš^Y
Š_IXÂˆš[\”ÜXÐØ\™œÝ[K˜›Ü™\”˜Y]\ÈH	ØÝ\”˜YÜ]ËÑš^Y
Š_XÜ]ØÂˆBˆYˆ
š[\”ÜXÐØ\™[›™\ŠHš[\”ÜXÐØ\™[›™\‹œÝ[KÚYH	ÊLÈÝ\•ÊKÑš^Y
Š_IXÂˆYˆ
š[\“YÚÛ]
Hš[\“YÚÛ]œÝ[K›ÜXÚ]HHX]›X^
HHT›ÙÈ
ˆ‹ŒJKÑš^Y
ÊNÂˆH[ÙHÂˆÛÛœÝ^˜QÜ›ÝÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠKX]›X^

HÝØÚÔÝ\
HÈŽMJJJNÂˆÛÛœÝš[˜[HL
È^˜QÜ›ÝÈ
ˆÂˆYˆ
š[\”ÜXÐØ\™
HÂˆš[\”ÜXÐØ\™œÝ[K›ÜXÚ]HH	ÌIÎÂˆš[\”ÜXÐØ\™œÝ[KšZYÚH	Ùš[˜[Ñš^Y
Š_IXÂˆš[\”ÜXÐØ\™œÝ[KÚYH	ÌL	IÎÂˆš[\”ÜXÐØ\™œÝ[K˜›Ü™\”˜Y]\ÈH	ØÔ˜YÜ]ßXÜ]ØÂˆBˆYˆ
š[\”ÜXÐØ\™[›™\ŠHš[\”ÜXÐØ\™[›™\‹œÝ[KÚYH	ÌL	IÎÂˆYˆ
š[\“YÚÛ]
Hš[\“YÚÛ]œÝ[K›ÜXÚ]HH	Ì	ÎÂˆB‚ˆËÈ‹ˆ™X]ŽˆÝ˜ZYÚÝšZÙ]›ÝYÚ˜\ˆÛˆ	MKŽNH
È	NKŽNH[K]ËQ\šÈ›ÛÛH[Y\™Ù[˜ÙH
È	MKŽNH\Ø\™˜]™[ˆYˆ
š[\”ÝšZÙP˜\ˆ	‰ˆÝšZÙQ[˜X›Y
HÂˆYˆ
ÝšZÙTÝ\
HÂˆš[\”ÝšZÙP˜\‹œÝ[KÚYH	Ì	IÎÂˆš[\”ÝšZÙP˜\‹œÝ[K›ÜXÚ]HH	Ì	ÎÂˆH[ÙHÂˆÛÛœÝ”›ÙÈHœX\ÙSÝ]ÝXšXÊX]›Z[ŠK
HÝšZÙTÝ\
HÈÝšZÙJJNÂˆš[\”ÝšZÙP˜\‹œÝ[KÚYH	Ê”›ÙÈ
ˆL
KÑš^Y
J_IXÂˆš[\”ÝšZÙP˜\‹œÝ[K›ÜXÚ]HH	ÌIÎÂˆBˆB‚ˆYˆ
š[\“ÛšXÙUÜ˜\	‰ˆš[\Ø\™šXÙQ[
HÂˆYˆ
[ÜœÝ\
HÂˆš[\“ÛšXÙUÜ˜\œÝ[K˜[œÙ›Ü›HH	Ý˜[œÛ]VJÜ]ÊHØØ[JJIÎÂˆš[\Ø\™šXÙQ[œÝ[K˜ÛÛÜˆH	ÈÌŒMÌ˜IÎÂˆH[ÙHÂˆÛÛœÝT›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
H[ÜœÝ\
HÈ[Üœ
JNÂˆÛÛœÝYÜ]ÈH[T›ÙÈ
ˆKMNÂˆÛÛœÝÚš[šÔØÈHHHT›ÙÈ
ˆŽÂˆš[\“ÛšXÙUÜ˜\œÝ[K˜[œÙ›Ü›HH˜[œÛ]VJ	ÛYÜ]ËÑš^Y
Š_XÜ]ÊHØØ[J	ÜÚš[šÔØËÑš^Y
Ê_JXÂˆš[\Ø\™šXÙQ[œÝ[K˜ÛÛÜˆH\œ™ØŠMKŒË‹MMŒËNT›ÙÊNÂˆBˆB‚ˆYˆ
š[\‘\ØÛÝ[šXÙQ[
HÂˆYˆ
[ÜœÝ\
HÂˆš[\‘\ØÛÝ[šXÙQ[œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\‘\ØÛÝ[šXÙQ[œÝ[K˜[œÙ›Ü›HH	ÜØØ[JÌ
IÎÂˆH[ÙHÂˆÛÛœÝT˜]ÈHX]›Z[ŠK
H[ÜœÝ\
HÈ[Üœ
NÂˆÛÛœÝT›ÙÈHœX\ÙSÝ]ÝXšXÊT˜]ÊNÂˆÛÛœÝØÈHÌ
ÈT›ÙÈ
ˆŒÌÂˆš[\‘\ØÛÝ[šXÙQ[œÝ[K›ÜXÚ]HHX]›Z[ŠKT˜]È
ˆKJKÑš^Y
ÊNÂˆš[\‘\ØÛÝ[šXÙQ[œÝ[K˜[œÙ›Ü›HHØØ[J	ÜØËÑš^Y
Ê_JXÂˆš[\‘\ØÛÝ[šXÙQ[œÝ[K˜ÛÛÜˆH\œ™ØŠŒËŒLËŒK\ØÔ‹\ØÑË\ØÐ‹T›ÙÊNÂˆBˆB‚ˆËÈËˆ™X]Îˆ’[ˆÝØÚÈˆ[K]ËQ\šÈÜ™Y[ˆ[Y\™Ù[˜ÙH	ˆYÈØ\ˆ[K]ËTØ]\˜]YÜ˜[™ÙHX]\šX[^˜][Û‚ˆYˆ
š[\”ÝØÚÑ[
HÂˆYˆ
ÝØÚÔÝ\
HÂˆš[\”ÝØÚÑ[œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\”ÝØÚÑ[œÝ[K˜[œÙ›Ü›HH	Ý˜[œÛ]VJŒXÜ]ÊIÎÂˆH[ÙHÂˆÛÛœÝÝ˜]ÈHX]›Z[ŠK
HÝØÚÔÝ\
HÈÝØÚÊNÂˆÛÛœÝÝ›ÙÈHœX\ÙSÝ]ÝXšXÊÝ˜]ÊNÂˆš[\”ÝØÚÑ[œÝ[K›ÜXÚ]HHX]›Z[ŠKÝ˜]È
ˆKŒÍJKÑš^Y
ÊNÂˆš[\”ÝØÚÑ[œÝ[K˜[œÙ›Ü›HH˜[œÛ]VJ	Ê
HHÝ›ÙÊH
ˆŒJKÑš^Y
Š_XÜ]ÊXÂˆš[\”ÝØÚÑ[œÝ[K˜ÛÛÜˆH\œ™ØŠNËËŒÝØÚÔ‹ÝØÚÑËÝØÚÐ‹Ý›ÙÊNÂˆBˆB‚ˆYˆ
š[\ÝPŠHÂˆYˆ
ÝTÝ\
HÂˆš[\ÝP‹œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\ÝP‹œÝ[K˜[œÙ›Ü›HH	Ý˜[œÛ]VJŒXÜ]ÊHØØ[JŽMJIÎÂˆH[ÙHÂˆÛÛœÝÔ˜]ÈHX]›Z[ŠK
HÝTÝ\
HÈÝJNÂˆÛÛœÝÔ›ÙÈHœX\ÙR[“Ý]ÝXšXÊÔ˜]ÊNÂˆš[\ÝP‹œÝ[K›ÜXÚ]HHX]›Z[ŠKŒH
ÈÔ˜]È
ˆŽJKÑš^Y
ÊNÂˆš[\ÝP‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]VJ	Ê
HHÔ›ÙÊH
ˆŒJKÑš^Y
Š_XÜ]ÊHØØ[J	ÊŽMH
ÈÔ›ÙÈ
ˆŒJKÑš^Y
Ê_JXÂˆš[\ÝP‹œÝ[K˜˜XÚÙÜ›Ý[™H\œ™ØŠMŒMKMÌÝT‹ÝQËÝP‹Ô›ÙÊNÂˆBˆB‚ˆËÈˆ™X]ˆÜTšYÚÝ\œÛÜˆ\œ›ÝÈÜR[ˆ	ˆ›ØÝ\ÙYXYÛÛ˜[YÚ›\ÚÈÚY[ˆ™X[HÛˆÜØ\™ˆYˆ
š[\Ý\œÛÜ\œ›ÝÊHÂˆYˆ
\œ›ÝÒ[ŠHÂˆš[\Ý\œÛÜ\œ›ÝËœÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\Ý\œÛÜ\œ›ÝËœÝ[K˜[œÙ›Ü›HH	Ý˜[œÛ]JXÜ]ËLXÜ]ÊHØØ[JÍJIÎÂˆH[ÙHÂˆÛÛœÝ\”›ÙÈHœX\ÙSÝ]ÝXšXÊX]›Z[ŠK
H\œ›ÝÒ[ŠHÈŒŒŠJNÂˆš[\Ý\œÛÜ\œ›ÝËœÝ[K›ÜXÚ]HH\”›ÙËÑš^Y
ÊNÂˆš[\Ý\œÛÜ\œ›ÝËœÝ[K˜[œÙ›Ü›HH˜[œÛ]J	Ê
HH\”›ÙÊH
ˆJKÑš^Y
Š_XÜ]Ë	ÊJHH\”›ÙÊH
ˆJKÑš^Y
Š_XÜ]ÊHØØ[J	ÊÍH
È\”›ÙÈ
ˆŒJKÑš^Y
Ê_JXÂˆBˆB‚ˆ]›\Ú›ÛÜÝHÂˆÛÛœÝ›\ÚX^[H
XYÛ˜]\Ð”Ý]Kœš[\‘›\Ú[[œÚ]HÏÈMJHÈLÂˆYˆ
š[\”ÚY[™X[JHÂˆYˆ
H›\ÚÝ\	‰ˆH›\ÚÝ\
È›\Ú
HÂˆÛÛœÝ››ÙÈH
H›\ÚÝ\
HÈX]›X^
ŒK›\Ú
NÂˆ›\Ú›ÛÜÝHX]œÚ[Š››ÙÈ
ˆX]”JH
ˆ›\ÚX^[Âˆš[\”ÚY[™X[KœÝ[K›ÜXÚ]HHX]›Z[ŠK›\Ú›ÛÜÝ
KÑš^Y
ÊNÂˆš[\”ÚY[™X[KœÝ[K›YH	ÊMH
È››ÙÈ
ˆMJKÑš^Y
J_IXÂˆH[ÙHÂˆš[\”ÚY[™X[KœÝ[K›ÜXÚ]HH	Ì	ÎÂˆBˆB‚ˆYˆ
š[\”ÜXÐØ\™
HÂˆÛÛœÝY™”˜YHÛÝÔ˜Y
È›\Ú›ÛÜÝ
ˆÂˆš[\”ÜXÐØ\™œÝ[K˜›ÞÚYÝÈH	ÙY™”˜YÑš^Y

_\	Øœ^Ô™Ø˜JÛÝÐÛÛX]›Z[ŠKŽLˆ
È›\Ú›ÛÜÝ
ˆŒ
J_K	ÓX]œ›Ý[™
Y™”˜Y
ˆKŽJ_\	Øœ^Ô™Ø˜JÛÝÐÛÛX]›Z[ŠKMH
È›\Ú›ÛÜÝ
ˆŒÍJJ_KN™Ø˜JŽ
XÂˆB‚ˆËÈ\Ù\ˆØ\	ˆÜÚ][ÛˆÙ™œÙ]È›ÜˆØ\šYÙHØ\™ÂˆÛÛœÝØ\[HH
XYÛ˜]\Ð”Ý]Kœš[\Ø\™Ø\ÏÈŒ
HHŒÂˆÛÛœÝØ\Ù™–HHXYÛ˜]\Ð”Ý]Kœš[\Ø\SÙ™œÙ]ÂˆÛÛœÝÜšYÑ˜YÖH
XYÛ˜]\Ð”Ý]Kœš[\Ø\˜YÖ
HHØ\[H
ˆNÂˆÛÛœÝÜšYÑ˜YÖHH
XYÛ˜]\Ð”Ý]Kœš[\Ø\˜YÖH
H
ÈØ\Ù™–NÂˆÛÛœÝÛÛ\˜YÖH
XYÛ˜]\Ð”Ý]Kœš[\ÛÛ\˜YÖ
H
ÈØ\[H
ˆNÂˆÛÛœÝÛÛ\˜YÖHH
XYÛ˜]\Ð”Ý]Kœš[\ÛÛ\˜YÖH
H
ÈØ\Ù™–NÂˆÛÛœÝX^^]›\ˆHXYÛ˜]\Ð”Ý]Kœš[\‘^]›\ˆÏÈ‹ŒŽÂ‚ˆËÈH	ˆLˆ[šYšYYÜš^›Û[[™H
Ú\™YØ\™Ü
H	ˆ›Ü™YÜ›Ý[™Ñ\˜[^›Ú™XÝ[Ûˆ›Üˆ›ÝØ\šYÙHØ\™Î‚ˆËÈH[ˆ™X]ÈLKLLˆ
[XYÙWÎN™M‹œ™È	ˆ[XYÙWØŒÙMMÌ‹œ™ÊN‚ˆËÈ›ÝØ\™ÈÚ]ÛˆH^XÝØ[YHÜš^›Û[›ÝÈ
Ú\™YØ\™ÜHL	XÚ\™YØ\™ØØ[HHKŒ
KˆËÈÚ]ÜšYÚ[˜[œ˜[™]ŽKŒ‰X[™ÛÛ\]X›HØ\šYÙH]‹Œ‰X‚ˆËÈH[ˆ™X]ÈLËLMH
HØ\›–›ÛÛTÝ\[XYÙWÍÍXYˆOˆ[XYÙWØØŒÎˆOˆ[XYÙWÙLYXMM™Oˆ[XYÙWÍŒ™ŒYLŒÍHOˆ[XYÙWÙŒÍMŒHOˆ[XYÙWÍMOˆ[XYÙWÌÎLLÙÙLJN‚ˆËÈ™XØ]\ÙHHÛÈØ\šYÙHØ\™È›Ø][ˆHÛÜÙ\ˆÑ›Ü™YÜ›Ý[™[™H[ˆœ›ÛÙˆHš[\‹\ÈHØ[Y\˜H›ÛÛ\È[ÈHš[\‰ÜÈYÑØÜ™Y[‹ˆËÈ›ÝØ\™ÈØØ[H\\™Ù\ˆ
KŒOˆ‹Ž^
H[™[ˆšYÚØ\™ÙÝÛØ\™XÜ›ÜÜÈHœ˜[YHÚ]Ú[ÝÈ\[Ù‹YšY[›\ˆ[[^H˜]\˜[H\ÜÈLL	HBˆ]Ú\™YØ\™ÜHŒŒNÂˆ]Ú\™YØ\™ØØ[HHKŒÂˆ]ÜšYÐ˜\ÙSYHM‹ŽÂˆ]ÛÛ\˜\ÙSYHÌ‹ŒÂˆ]Ø\™\˜[^ÈHKŒÂ‚ˆYˆ
Ø\Ý\
HÂˆÚ\™YØ\™ÜHËLÂˆÚ\™YØ\™ØØ[HHÌŒÂˆÜšYÐ˜\ÙSYHKŽÂˆÛÛ\˜\ÙSYHÌ‹ŒÂˆH[ÙHYˆ
[\YÝ\
HÂˆÛÛœÝÔÜ[ˆHX]›X^
K[\YÝ\HØ\Ý\
NÂˆÛÛœÝÔ\”›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠKX]›X^

HØ\Ý\
HÈÔÜ[ŠJJNÂˆÚ\™YØ\™ÜHËLHÔ\”›ÙÈ
ˆM‹ÌÈËÈËL	HOˆ‹Ž	BˆÚ\™YØ\™ØØ[HHÌŒ
ÈÔ\”›ÙÈ
ˆŒŒŒÈËÈÌŒOˆŽMˆÜšYÐ˜\ÙSYHKŽHÔ\”›ÙÈ
ˆKŒÈËÈKŽ	HOˆM‹Ž	BˆÛÛ\˜\ÙSYHÌ‹ŒÂˆH[ÙHYˆ
Ý\œÛÜ”Ý\
HÂˆÛÛœÝ”›ÙÌHHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
H[\YÝ\
HÈ[\Y
JNÂˆÛÛœÝ”›ÙÌˆHÛÛ\šXÙQÜ›ÝÈÈˆœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
HÛÛ\šXÙQÜ›ÝÊHÈX]›X^
ŒKÛÛ\šXÙQÜ›ÝÊJJNÂˆÚ\™YØ\™ÜH‹ŽH”›ÙÌH
ˆMKŒH”›ÙÌˆ
ˆKÈËÈ‹Ž	HOˆLKŽ	HOˆL	BˆÚ\™YØ\™ØØ[HHŽM
È”›ÙÌH
ˆŒLH
È”›ÙÌˆ
ˆŒLLÈËÈŽMOˆKŒHOˆKŒMMBˆÜšYÐ˜\ÙSYHM‹ŽH”›ÙÌH
ˆŽKŒÌH”›ÙÌˆ
ˆKÌÈËÈM‹Ž	HOˆËL	HOˆKŽ	BˆÛÛ\˜\ÙSYHÌ‹ŒH”›ÙÌH
ˆ‹ŽLÈËÈÌ‹Œ	HOˆŽKŒL	BˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆÛÛœÝ›Ô›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠKX]›X^

HÝ\œÛÜ”Ý\
HÈX]›X^
Œ‹Ý\œÛÜ”Ù\H
ˆJJJJNÂˆÚ\™YØ\™ÜHLÂˆÚ\™YØ\™ØØ[HHKŒMMHH›Ô›ÙÈ
ˆŒLMNÈËÈKŒMMHOˆKŒˆÜšYÐ˜\ÙSYHKŽ
È›Ô›ÙÈ
ˆËÈËÈKŽ	HOˆŽKŒŒ	BˆÛÛ\˜\ÙSYHŽKŒLH›Ô›ÙÈ
ˆ‹ŽLÈËÈŽKŒL	HOˆ‹ŒŒ	BˆH[ÙHÂˆËÈ™X]ÈLËLMH
HØ\›–›ÛÛTÝ\[XYÙWÍÍXYˆOˆ[XYÙWØØŒÎˆOˆ[XYÙWÙLYXMM™Oˆ[XYÙWÍŒ™ŒYLŒÍHOˆ[XYÙWÙŒÍMŒHOˆ[XYÙWÍMOˆ[XYÙWÌÎLLÙÙLJN‚ˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝÈHKŽH
ˆX]œÝÊ“›Ü›KKŒÌŠNÂˆÚ\™YØ\™ØØ[HHKŒ
ÈÎÂˆØ\™\˜[^ÈHÚ\™YØ\™ØØ[HÈKŒÂˆÚ\™YØ\™ÜHL
ÈÌKL
ˆÎÂˆÜšYÐ˜\ÙSYHŽKŒŒ
ÈLL‹Œ
ˆÎÂˆÛÛ\˜\ÙSYHÜšYÐ˜\ÙSY
ÈÍËŒ
ˆØ\™\˜[^ÎÂˆB‚ˆËÈ™[™\ˆ“ÜšYÚ[˜[œ˜[™Ø\šYÙHˆ
	ÎKŽNJH\Ú[™ÈHÚ\™YÜš^›Û[[™H	ˆ›Ü™YÜ›Ý[™\˜[^›Ú™XÝ[Û‚ˆYˆ
š[\Ø\šYÙP[˜ÚÜŠHÂˆYˆ
Ø\Ý\
HÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K™š[\ˆH	Û›Û™IÎÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›YH	ÊÜšYÐ˜\ÙSY
ÈÜšYÑ˜YÖ
KÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÜšYÑ˜YÖJKÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂˆYˆ
š[\Ø\šYÙU^ÛÛ
Hš[\Ø\šYÙU^ÛÛœÝ[K›ÜXÚ]HH	ÌIÎÂˆH[ÙHYˆ
[\YÝ\
HÂˆÛÛœÝÑ[\ÙYHHØ\Ý\Âˆ]Ø\ÜHNÂˆYˆ
Ñ[\ÙYÌŠHÂˆØ\ÜHœX\ÙSÝ]ÝXšXÊÑ[\ÙYÈÌŠH
ˆMÂˆH[ÙHYˆ
Ñ[\ÙYKŒÌŠHÂˆØ\ÜHM
ÈœX\ÙR[“Ý]ÝXšXÊ
Ñ[\ÙYHÌŠHÈŒ
H
ˆŽÂˆBˆÛÛœÝÔÛÛY›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠKÑ[\ÙYÈKŒJJNÂˆÛÛœÝÔÜ[ˆHX]›X^
K[\YÝ\HØ\Ý\
NÂˆÛÛœÝÔ\”›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠKÑ[\ÙYÈÔÜ[ŠJNÂ‚ˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›ÜXÚ]HHØ\ÜÑš^Y
ÊNÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K™š[\ˆH	Û›Û™IÎÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›YH	ÊÜšYÐ˜\ÙSY
ÈÜšYÑ˜YÖ
KÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÜšYÑ˜YÖJKÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂˆYˆ
š[\Ø\šYÙU^ÛÛ
Hš[\Ø\šYÙU^ÛÛœÝ[K›ÜXÚ]HH	ÌIÎÂ‚ˆYˆ
š[\Ø\šYÙU]Q[
Hš[\Ø\šYÙU]Q[œÝ[K˜ÛÛÜˆH\œ™ØŠMMŒËNMKŒË‹ÔÛÛY›ÙÊNÂˆYˆ
š[\Ø\šYÙTšXÙQ[
HÂˆš[\Ø\šYÙTšXÙQ[œÝ[K˜ÛÛÜˆH\œ™ØŠMMŒËNÜšYÔ”‹ÜšYÔ‘ËÜšYÔ‹ÔÛÛY›ÙÊNÂˆÛÛœÝšXÙV›ÛÛHHH
ÈÔ\”›ÙÈ
ˆŒÍŽÂˆš[\Ø\šYÙTšXÙQ[œÝ[K˜[œÙ›Ü›HHØØ[J	ÜšXÙV›ÛÛKÑš^Y
Ê_JXÂˆBˆYˆ
š[\Ø\šYÙPØ\™
HÂˆš[\Ø\šYÙPØ\™œÝ[K˜›ÞÚYÝÈH	ÓX]œ›Ý[™
ÛÝÔ˜Y
ˆ
H
ÈH
ˆÔÛÛY›ÙÊJ_\	Øœ^Ô™Ø˜JÛÝÐÛÛŽ
ˆÔÛÛY›ÙÊ_KN™Ø˜J	ÊŒÍH
ÈŒÌÈ
ˆÔÛÛY›ÙÊKÑš^Y
Š_JXÂˆBˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆ]ÓÜHNÂˆYˆ
HÛÛ\Ü˜[™ÙTÝ\
HÂˆÛÛœÝ˜YT›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
HÛÛ\Ü˜[™ÙTÝ\
HÈÛÛ\Ü˜[™ÙJJNÂˆÓÜHHH˜YT›ÙÈ
ˆŒNÈËÈœ›ÜÝYÙ[ZK]˜[œÛXÙ[ŽˆÜXÚ]H\ÈÛÛ\]X›HÕH\›œÈÜ˜[™ÙH
X]Ú[™È[XYÙWÎN™M‹œ™È	ˆ[XYÙWØŒÙMMÌ‹œ™ÊBˆBˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›ÜXÚ]HHÓÜÑš^Y
ÊNÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K™š[\ˆH	Û›Û™IÎÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›YH	ÊÜšYÐ˜\ÙSY
ÈÜšYÑ˜YÖ
KÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÜšYÑ˜YÖJKÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂˆYˆ
š[\Ø\šYÙTšXÙQ[
HÂˆš[\Ø\šYÙTšXÙQ[œÝ[K˜ÛÛÜˆH™ØŠ	ÛÜšYÔ”ŸK	ÛÜšYÔ‘ßK	ÛÜšYÔŸJXÂˆš[\Ø\šYÙTšXÙQ[œÝ[K˜[œÙ›Ü›HH	ÜØØ[JKŒÍŠIÎÂˆBˆYˆ
š[\Ø\šYÙU^ÛÛ
Hš[\Ø\šYÙU^ÛÛœÝ[K›ÜXÚ]HH	ÌIÎÂˆH[ÙHÂˆËÈ™X]ÈLËLMNˆ›Ü™YÜ›Ý[™\˜[^›ÛÛH›Ú™XÝ[Ûˆ
[XYÙWÍÍXYˆOˆ[XYÙWÙLYXMM™Oˆ[XYÙWÍŒ™ŒYLŒÍHOˆ[XYÙWÙŒÍMŒHOˆ[XYÙWÍMOˆ[XYÙWÌÎLLÙÙLJBˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝYYÙVH
ÜšYÐ˜\ÙSY
ÈÜšYÑ˜YÖ
HHM‹È
ˆÚ\™YØ\™ØØ[NÂˆÛÛœÝÜšYÐ›\”HX]›Z[ŠX^^]›\ˆ
ˆKŒMK“›Ü›H
ˆ‹ŒH
ˆX^^]›\ŠNÂˆÛÛœÝÓÜHYYÙVˆLˆÈˆX]›X^
ŽˆHX]›X^
YYÙVHŠH
ˆŒÍJNÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›ÜXÚ]HHÓÜÑš^Y
ÊNÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K™š[\ˆHÜšYÐ›\”ˆŒˆÈ›\Š	ÛÜšYÐ›\”Ñš^Y
Š_\
Xˆ	Û›Û™IÎÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K›YH	ÊÜšYÐ˜\ÙSY
ÈÜšYÑ˜YÖ
KÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÜšYÑ˜YÖJKÑš^Y
Š_IXÂˆš[\Ø\šYÙP[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂˆYˆ
š[\Ø\šYÙU^ÛÛ
Hš[\Ø\šYÙU^ÛÛœÝ[K›ÜXÚ]HH	ÌIÎÂˆBˆB‚ˆËÈ™[™\ˆÛÛ\]X›HØ\šYÙHˆ
	NKŽNJHÛˆH^XÝØ[YHÜš^›Û[[™H
Ú\™YØ\™Ü
H	ˆØØ[H
Ú\™YØ\™ØØ[X
BˆYˆ
š[\ÛÛ\]X›P[˜ÚÜŠHÂˆÛÛœÝÛÛ\\™Ù]ÙZYÚHXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙUÙZYÚ	ÎL	ÎÂˆYˆ
ÛÛ\Ý\
HÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K™š[\ˆH	Û›Û™IÎÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›YH	ÊÛÛ\˜\ÙSY
ÈÛÛ\˜YÖ
KÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÛÛ\˜YÖJKÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂˆH[ÙHYˆ
Ý\œÛÜ”Ý\
HÂˆÛÛœÝÛÛ\[\ÙYHHÛÛ\Ý\Âˆ]ÛÛ\ÜHNÂˆYˆ
ÛÛ\[\ÙYŽ
HÂˆÛÛ\ÜHœX\ÙSÝ]ÝXšXÊÛÛ\[\ÙYÈŽ
H
ˆÂˆH[ÙHYˆ
ÛÛ\[\ÙYÛÛ\˜YJHÂˆÛÛ\ÜH
ÈœX\ÙR[“Ý]ÝXšXÊ
ÛÛ\[\ÙYHŽ
HÈX]›X^
ŒKÛÛ\˜YHHŽ
JH
ˆMŽÂˆB‚ˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›ÜXÚ]HHÛÛ\ÜÑš^Y
ÊNÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K™š[\ˆH	Û›Û™IÎÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›YH	ÊÛÛ\˜\ÙSY
ÈÛÛ\˜YÖ
KÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÛÛ\˜YÖJKÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂ‚ˆYˆ
š[\ÛÛ\]X›TšXÙQ[
HÂˆYˆ
ÛÛ\šXÙQÜ›ÝÊHÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K˜[œÙ›Ü›HH	ÜØØ[J
IÎÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K™›ÛÙZYÚH	ÍŒ	ÎÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K˜ÛÛÜˆH	ÈÌÌÍMMIÎÂˆH[ÙHÂˆÛÛœÝÔ›ÙÈHœX\ÙR[“Ý]ÝXšXÊX]›Z[ŠK
HÛÛ\šXÙQÜ›ÝÊHÈÛÛ\šXÙQÜ›ÝÊJNÂˆÛÛœÝ”ØÈH
ÈÔ›ÙÈ
ˆÌŽÈËÈOˆKŒÍ‚ˆÛÛœÝÈHÔ›ÙÈŒÍHÈ	ÍŒ	Èˆ
Ô›ÙÈÌÈ	Î	ÈˆÛÛ\\™Ù]ÙZYÚ
NÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K˜[œÙ›Ü›HHØØ[J	Ü”ØËÑš^Y
Ê_JXÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K™›ÛÙZYÚHÎÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K˜ÛÛÜˆH\œ™ØŠLKKKÛÛ\”‹ÛÛ\‘ËÛÛ\‹Ô›ÙÊNÂˆBˆBˆYˆ
š[\ÛÛ\]X›PÝPŠHš[\ÛÛ\]X›PÝP‹œÝ[K˜˜XÚÙÜ›Ý[™H	ÈÙŒYYŽIÎÂˆYˆ
š[\ÛÛ\]X›PÝU^[
Hš[\ÛÛ\]X›PÝU^[œÝ[K˜ÛÛÜˆH	ÈÌŒMÌ˜IÎÂˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›ÜXÚ]HH	ÌIÎÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K™š[\ˆH	Û›Û™IÎÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›YH	ÊÛÛ\˜\ÙSY
ÈÛÛ\˜YÖ
KÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÛÛ\˜YÖJKÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂ‚ˆYˆ
š[\ÛÛ\]X›TšXÙQ[
HÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K˜[œÙ›Ü›HH	ÜØØ[JKŒÍŠIÎÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K™›ÛÙZYÚHÛÛ\\™Ù]ÙZYÚÂˆš[\ÛÛ\]X›TšXÙQ[œÝ[K˜ÛÛÜˆH™ØŠ	ØÛÛ\”ŸK	ØÛÛ\‘ßK	ØÛÛ\ŸJXÂˆB‚ˆYˆ
š[\ÛÛ\]X›PÝPˆ	‰ˆš[\ÛÛ\]X›PÝU^[
HÂˆYˆ
ÛÛ\Ü˜[™ÙTÝ\
HÂˆš[\ÛÛ\]X›PÝP‹œÝ[K˜˜XÚÙÜ›Ý[™H	ÈÙŒYYŽIÎÂˆš[\ÛÛ\]X›PÝU^[œÝ[K˜ÛÛÜˆH	ÈÌŒMÌ˜IÎÂˆH[ÙHÂˆÛÛœÝÔ˜]ÈHX]›Z[ŠK
HÛÛ\Ü˜[™ÙTÝ\
HÈÛÛ\Ü˜[™ÙJNÂˆÛÛœÝÔ›ÙÈHœX\ÙR[“Ý]ÝXšXÊÔ˜]ÊNÂˆYˆ
Ô›ÙÈJHÂˆÛÛœÝÝX”HÔ›ÙÈÈNÂˆš[\ÛÛ\]X›PÝP‹œÝ[K˜˜XÚÙÜ›Ý[™H\œ™ØŠKKKLËN‹LM‹ÝX”
NÂˆš[\ÛÛ\]X›PÝU^[œÝ[K˜ÛÛÜˆH\œ™ØŠMKŒË‹MKMKMKÝX”
ˆÊNÂˆH[ÙHÂˆÛÛœÝÝX”H
Ô›ÙÈHJHÈMNÂˆš[\ÛÛ\]X›PÝP‹œÝ[K˜˜XÚÙÜ›Ý[™H\œ™ØŠLËN‹LM‹ÛÛ\ÝT‹ÛÛ\ÝQËÛÛ\ÝP‹ÝX”
NÂˆš[\ÛÛ\]X›PÝU^[œÝ[K˜ÛÛÜˆH	ÈÙ™™™™™‰ÎÂˆBˆBˆBˆH[ÙHÂˆËÈ™X]ÈLËLMNˆ›Ü™YÜ›Ý[™\˜[^›ÛÛH›Ú™XÝ[Ûˆ
[XYÙWÍÍXYˆOˆ[XYÙWØØŒÎˆOˆ[XYÙWÙLYXMM™
BˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝYYÙVH
ÛÛ\˜\ÙSY
ÈÛÛ\˜YÖ
HHM‹È
ˆÚ\™YØ\™ØØ[NÂˆÛÛœÝ›\”HX]›Z[ŠX^^]›\‹“›Ü›H
ˆ‹Ž
ˆX^^]›\ŠNÂˆÛÛœÝÛÛ\ÜHYYÙVˆLˆÈˆNÂ‚ˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›ÜXÚ]HHÛÛ\ÜÑš^Y
ÊNÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K™š[\ˆH›\”ˆŒHÈ›\Š	Ø›\”Ñš^Y
Š_\
Xˆ	Û›Û™IÎÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K›YH	ÊÛÛ\˜\ÙSY
ÈÛÛ\˜YÖ
KÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[KÜH	ÊÚ\™YØ\™Ü
ÈÛÛ\˜YÖJKÑš^Y
Š_IXÂˆš[\ÛÛ\]X›P[˜ÚÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JML	KML	JHØØ[J	ÜÚ\™YØ\™ØØ[KÑš^Y
Ê_JXÂˆYˆ
š[\ÛÛ\]X›PÝPŠHš[\ÛÛ\]X›PÝP‹œÝ[K˜˜XÚÙÜ›Ý[™H™ØŠ	ØÛÛ\ÝTŸK	ØÛÛ\ÝQßK	ØÛÛ\ÝPŸJXÂˆYˆ
š[\ÛÛ\]X›PÝU^[
Hš[\ÛÛ\]X›PÝU^[œÝ[K˜ÛÛÜˆH	ÈÙ™™™™™‰ÎÂˆBˆB‚ˆËÈLKˆ™X]ÈLKLMˆ^XÝKUØ^\Ú[XÚ\Ú[ÛˆÝ\œÛÜˆ\œ›ÝÈÚÜ™[ÙÜ˜\H
ÛXYÛ˜]\ËXœXØ\XÝ\œÛÜŠBˆËÈ™XÛÛœÝXÝY\™XÝHœ›ÛHÜšYÚ[˜[œ˜[Y\Î‚ˆËÈHØ^\Ú[
OLŒ[XYÙWÌÍMLLXÎËœ™ÊNˆÜ]ÛœÈ™]ÙY[ˆHØ\™È]
ËŒÉKŽKŒ‰JBˆËÈHØ^\Ú[H
OLŒ[XYÙWÌÌM˜ÌØ‹œ™ÊNˆ[Ý™\È\ÈÜšYÚ[˜[œ˜[™	ÜÈYÈØ\ˆ]Ûˆ]
Œ‰KNKŽ	JBˆËÈHØ^\Ú[ˆ
OL‹ŒM[XYÙWÙŒÍYLÎMËœ™ÊNˆ[Ý™\È™^È‰ÎKŽNHˆÚ]Ý]ÝXÚ[™È]]
ÎK‰KLËŽ	JBˆËÈHØ^\Ú[È
OLÍ‹[XYÙWØŒMLXYËœ™ÊNˆ[Ý™\ÈšYÚÈ\ÝYÙˆÛÛ\]X›HØ\šYÙIÜÈYÈØ\ˆ]
ŒË‰KNŽ	JBˆËÈHØ^\Ú[
OLKŒ[XYÙWÙLØMœ™È	ˆ[XYÙWÙLŒXŒY™‹œ™ÊNˆ[™È\™XÝH[œÚYHÛÛ\]X›HØ\šYÙIÜÈYÈØ\ˆ]ÛˆÛˆØ\ˆ]
Í‹Œ‰KŒŒIJHBˆËÈH\š[™È™X]ÈLËLM
HØ\›–›ÛÛTÝ\
KHÝ\œÛÜˆÝ^\È[˜ÚÜ™YÛˆÛÛ\]X›HØ\šYÙIÜÈÜ˜[™ÙHÕH]Ûˆ[™ØØ[\È\Ú]HØ\™BˆYˆ
š[\Ø\Ý\œÛÜŠHÂˆÛÛœÝÝ\”ØØ[TÝH
XYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ØØ[HÏÈL
HÈLÂˆÛÛœÝÝ\”Ý[HHXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”Ý[H	Û˜]\˜[Ø\˜ÉÎÂˆÛÛœÝ\ÐÝ\ÝÛU\™Ù]H\[ÙˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]OOH	Û[X™\‰È	‰ˆ\[ÙˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]HOOH	Û[X™\‰ÎÂˆËÈ[ˆØ\™ÛÛÜ™[˜]\È
ÚYÌË	KZYÚÌËŒ‰KÙ[\™Y]‹Œ	KKŽIJKHYÈØ\ˆ]ÛˆÜ[œÈM‹‰K‹ŽŽ	KOMMËŒIK‹ŒËŒIK‚ˆËÈ[™[™È]
Í‹Œ‰KŒŒIJHXÙ\ÈHÝ\œÛÜˆ\œ›ÝÈ\Ü]X\™[H[œÚYHHÜ˜[™ÙHÕH]ÛˆÛˆHÛÜ™Ø\ˆ
X]Ú[™È[XYÙWÙLŒXŒY™‹œ™ÊHBˆÛÛœÝš[˜[\™Ù]H\ÐÝ\ÝÛU\™Ù]ÈXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]ˆ
Í‹Œˆ
ÈÛÛ\˜YÖ
NÂˆÛÛœÝš[˜[\™Ù]HH\ÐÝ\ÝÛU\™Ù]ÈXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]Hˆ
ŒŒH
ÈÛÛ\˜YÖJNÂˆÛÛœÝ]\ÙTÙXÈHX]›X^
X]›Z[ŠKKXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”]\ÙHÏÈŒÍJJNÂˆÛÛœÝ]\ÙQœ˜XÈHX]›Z[ŠŒŽ]\ÙTÙXÈÈX]›X^
KÝ\œÛÜ”Ù\JJNÂ‚ˆÛÛœÝÜHËŒÎÂˆÛÛœÝÜHHŽKŒŽÂˆÛÛœÝÜVHŒˆ
ÈÜšYÑ˜YÖÂˆÛÛœÝÜVHHNKŽ
ÈÜšYÑ˜YÖNÂˆÛÛœÝÜ–HÎKˆ
ÈÜšYÑ˜YÖÂˆÛÛœÝÜ–HHLËŽ
ÈÜšYÑ˜YÖNÂˆÛÛœÝÜÖHŒËˆ
ÈÛÛ\˜YÖÂˆÛÛœÝÜÖHHNŽ
ÈÛÛ\˜YÖNÂ‚ˆÛÛœÝLHHŒÂˆÛÛœÝLˆHÂˆÛÛœÝL’ÛHX]›Z[ŠŽLˆ
È]\ÙQœ˜XÊNÂˆÛÛœÝLÈHL’Û
È
HHL’Û
H
ˆLŽÂ‚ˆYˆ
Ý\œÛÜ”Ý\
HÂˆš[\Ø\Ý\œÛÜ‹œÝ[K›ÜXÚ]HH	Ì	ÎÂˆš[\Ø\Ý\œÛÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JLIKLMIJHØØ[J	ØÝ\”ØØ[TÝÑš^Y
Š_JXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K™š[\ˆH	Ù›Ü\ÚYÝÊÜœ™Ø˜JJJIÎÂˆH[ÙHYˆ
ÛÛ\Ü˜[™ÙTÝ\
HÂˆÛÛœÝÝ\”™[HX]›Z[ŠKX]›X^

HÝ\œÛÜ”Ý\
HÈX]›X^
Œ‹Ý\œÛÜ”Ù\JJJNÂˆÛÛœÝÝ\“ÜHX]›Z[ŠKÝ\”™[ÈŒL
NÂˆÛÛœÝX\ÙTÙYÈH

HOˆÝ\”Ý[HOOH	ÜÝ˜ZYÚ	ÂˆÈˆˆ
Ý\”Ý[HOOH	Ø›Ý[˜ÞIÈÈ
H
ÈKH
ˆX]œÝÊHKÊH
ÈH
ˆX]œÝÊHKŠJHˆœX\ÙR[“Ý]ÝXšXÊ
JNÂ‚ˆ]Ý\–HÜÂˆ]Ý\–HHÜNÂ‚ˆYˆ
Ý\”™[LJHÂˆËÈÙYÛY[Nˆ›ÝÛHÙ[\ˆ
ËŒÉKŽKŒ‰JHOˆÜšYÚ[˜[œ˜[™YÈØ\ˆ
Œ‰KNKŽ	JBˆÛÛœÝHHX\ÙTÙYÊÝ\”™[ÈLJNÂˆÝ\–HÜ
È
ÜVHÜ
H
ˆNÂˆÝ\–HHÜH
È
ÜVHHÜJH
ˆNÂˆH[ÙHYˆ
Ý\”™[LŠHÂˆËÈÙYÛY[ŽˆÜšYÚ[˜[œ˜[™YÈØ\ˆ
Œ‰KNKŽ	JHOˆ™^È‰ÎKŽNHˆ
ÎK‰KLËŽ	JBˆÛÛœÝHHX\ÙTÙYÊ
Ý\”™[HLJHÈX]›X^
ŒKLˆHLJJNÂˆÝ\–HÜV
È
Ü–HÜV
H
ˆNÂˆÝ\–HHÜVH
È
Ü–HHÜVJH
ˆNÂˆH[ÙHYˆ
Ý\”™[L’Û
HÂˆËÈÙYÛY[Îˆ\Ú]][Ûˆ]\ÙH™^È‰ÎKŽNHˆÚ]Ý]ÝXÚ[™È]ˆÛÛœÝH
Ý\”™[HLŠHÈX]›X^
ŒKL’ÛHLŠNÂˆYˆ
Ý\”Ý[HOOH	Ú\Ú]]WÙÝX›IÊHÂˆÝ\–HÜ–
ÈX]œÚ[Š
ˆX]”H
ˆŠH
ˆKÂˆÝ\–HHÜ–H
ÈX]˜ÛÜÊ
ˆX]”H
ˆŠH
ˆŽÂˆH[ÙHÂˆÝ\–HÜ–
ÈX]œÚ[Š
ˆX]”JH
ˆŒÍNÂˆÝ\–HHÜ–HHX]œÚ[Š
ˆX]”JH
ˆŒNÂˆBˆH[ÙHYˆ
Ý\”™[LÊHÂˆËÈÙYÛY[ˆ™^È‰ÎKŽNHˆ
ÎK‰KLËŽ	JHOˆ\ÝYÙˆÛÛ\]X›HYÈØ\ˆ
ŒË‰KNŽ	JBˆÛÛœÝHHX\ÙTÙYÊ
Ý\”™[HL’Û
HÈX]›X^
ŒKLÈHL’Û
JNÂˆÝ\–HÜ–
È
ÜÖHÜ–
H
ˆNÂˆÝ\–HHÜ–H
È
ÜÖHHÜ–JH
ˆNÂˆH[ÙHÂˆËÈÙYÛY[Nˆ\ÝYÙˆÛÛ\]X›HYÈØ\ˆ
ŒË‰KNŽ	JHOˆ[œÚYHÛÛ\]X›HYÈØ\ˆÛˆØ\ˆ
Í‹Œ‰KŒŒIJBˆÛÛœÝHHX\ÙTÙYÊ
Ý\”™[HLÊHÈX]›X^
ŒKHHLÊJNÂˆÝ\–HÜÖ
È
š[˜[\™Ù]HÜÖ
H
ˆNÂˆÝ\–HHÜÖH
È
š[˜[\™Ù]HHÜÖJH
ˆNÂˆB‚ˆš[\Ø\Ý\œÛÜ‹œÝ[K›ÜXÚ]HHÝ\“ÜÑš^Y
ÊNÂˆš[\Ø\Ý\œÛÜ‹œÝ[K›YH	ØÝ\–Ñš^Y
Š_IXÂˆš[\Ø\Ý\œÛÜ‹œÝ[KÜH	ØÝ\–KÑš^Y
Š_IXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JLIKLMIJHØØ[J	ØÝ\”ØØ[TÝÑš^Y
Š_JXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K™š[\ˆH	Ù›Ü\ÚYÝÊÜœ™Ø˜JJJIÎÂˆH[ÙHYˆ
Ø\›–›ÛÛTÝ\
HÂˆÛÛœÝÛXÚÔ›ÙÈHX]›Z[ŠKX]›X^

HÛÛ\Ü˜[™ÙTÝ\
HÈŒŽ
JNÂˆÛÛœÝÛXÚÑ\HHHX]œÚ[ŠÛXÚÔ›ÙÈ
ˆX]”JH
ˆŒMŽÂˆš[\Ø\Ý\œÛÜ‹œÝ[K›ÜXÚ]HH	ÌIÎÂˆš[\Ø\Ý\œÛÜ‹œÝ[K›YH	Ùš[˜[\™Ù]Ñš^Y
Š_IXÂˆš[\Ø\Ý\œÛÜ‹œÝ[KÜH	Ùš[˜[\™Ù]KÑš^Y
Š_IXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JLIKLMIJHØØ[J	ÊÝ\”ØØ[TÝ
ˆÛXÚÑ\
KÑš^Y
Ê_JXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K™š[\ˆH	Ù›Ü\ÚYÝÊÜœ™Ø˜JJJIÎÂˆH[ÙHÂˆËÈ™X]ÈLËLMˆÝ^\ÈØÚÙYÛÈÛÛ\]X›HØ\šYÙIÜÈÜ˜[™ÙHYÈØ\ˆ]Ûˆ\ÈHØ\™ØØ[\È\
Ø\™\˜[^Ø
H[™›Ú™XÝÈšYÚØ\™BˆÛÛœÝÝ[›ÛÛTÜ[ˆHX]›X^
KX^›ÛÛQ[™HØ\›–›ÛÛTÝ\
NÂˆÛÛœÝ“›Ü›HHX]›Z[ŠKX]›X^

HØ\›–›ÛÛTÝ\
HÈÝ[›ÛÛTÜ[ŠJNÂˆÛÛœÝÙ™œÙ]œ›ÛPÛÛ\Hš[˜[\™Ù]H
‹Œ
ÈÛÛ\˜YÖ
NÂˆÛÛœÝÙ™œÙ]œ›ÛPÛÛ\HHš[˜[\™Ù]HH
KŽH
ÈÛÛ\˜YÖJNÂˆÛÛœÝÝ\–H
ÛÛ\˜\ÙSY
ÈÛÛ\˜YÖ
H
ÈÙ™œÙ]œ›ÛPÛÛ\
ˆØ\™\˜[^ÎÂˆÛÛœÝÝ\–HH
Ú\™YØ\™Ü
ÈÛÛ\˜YÖJH
ÈÙ™œÙ]œ›ÛPÛÛ\H
ˆØ\™\˜[^ÎÂˆÛÛœÝ›\”HX]›Z[ŠX^^]›\‹“›Ü›H
ˆ‹Œˆ
ˆX^^]›\ŠNÂˆÛÛœÝÝ\“ÜHÝ\–ˆLˆÈˆNÂ‚ˆš[\Ø\Ý\œÛÜ‹œÝ[K›ÜXÚ]HHÝ\“ÜÑš^Y
ÊNÂˆš[\Ø\Ý\œÛÜ‹œÝ[K›YH	ØÝ\–Ñš^Y
Š_IXÂˆš[\Ø\Ý\œÛÜ‹œÝ[KÜH	ØÝ\–KÑš^Y
Š_IXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]JLIKLMIJHØØ[J	ÊÝ\”ØØ[TÝ
ˆØ\™\˜[^ÊKÑš^Y
Ê_JXÂˆš[\Ø\Ý\œÛÜ‹œÝ[K™š[\ˆH	Ø›\”ˆŒHÈ›\Š	Ø›\”Ñš^Y
Š_\
Hˆ	ÉßY›Ü\ÚYÝÊÜœ™Ø˜JJJXÂˆBˆB‚ˆËÈL‹ˆ™[™\ˆ\Ù\‹PYYÝ\ÝÛHÚ\HØ\™È	ˆ[š[X]Y\ÜÙ]È
ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\\Ë\ÝYÙJBˆ™[™\“XYÛ˜]\Ð”Ý\ÝÛTÚ\\ÓÛ”ÝYÙJ
NÂˆBˆB‚ˆËÈYÚYÚXÝ]™HÝÜžX›Ø\™ØÙ[™HØ\™\š[™È^X˜XÚÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜œ\ÝÜžX›Ø\™\ØÙ[™KXØ\™	ÊK™›Ü‘XXÚ

Ø\™
HOˆÂˆÛÛœÝÕ\HHØ\™™Ù]]šX]J	Ù]K\ØÙ[™KXØ\™	ÊNÂˆ]\ÐØ\™XÝ]™HH˜[ÙNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ù[ÜÝÜžWÙ›ÝÉÊHÂˆYˆ
Õ\HOOH	Øœ˜[™ÝØ]žWÚ[›ÉÊH\ÐØ\™XÝ]™HHÚYšYÚÂˆ[ÙHYˆ
Õ\HOOH	Ü›ÙXÝ×Ý[™\›	ÊH\ÐØ\™XÝ]™HHHÚYšYÚ	‰ˆÛØ™TÝ\Âˆ[ÙHYˆ
Õ\HOOH	ÙÛØ™WÝØ]žWÛ›Ý[™ÉÊH\ÐØ\™XÝ]™HHHÛØ™TÝ\	‰ˆØÙ[™P“Ù™œÙ]Âˆ[ÙHYˆ
Õ\HOOH	ÙX[ÜÚ[ÝY]IÊH\ÐØ\™XÝ]™HHHØÙ[™P“Ù™œÙ]	‰ˆØÙ[™MTÝ\Âˆ[ÙHYˆ
Õ\HOOH	Ø\XÛWØØ\]ÛÞ›ÛÛIÊH\ÐØ\™XÝ]™HHHØÙ[™MTÝ\ÂˆH[ÙHYˆ
XYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Øœ˜[™ÝØ]žWÚ[›ÉÊHÂˆYˆ
Õ\HOOH	Øœ˜[™ÝØ]žWÚ[›ÉÊH\ÐØ\™XÝ]™HHÚYšYÚÂˆ[ÙHYˆ
Õ\HOOH	Ü›ÙXÝ×Ý[™\›	ÊH\ÐØ\™XÝ]™HHHÚYšYÚÂˆH[ÙHÂˆ\ÐØ\™XÝ]™HHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOHÕ\NÂˆBˆØ\™œÝ[K˜˜XÚÙÜ›Ý[™H\ÐØ\™XÝ]™HÈ	Ü™Ø˜JMŽKËŒMŠIÈˆ	Ü™Ø˜JMKMKMKŒÊIÎÂˆØ\™œÝ[K˜›Ü™\ÛÛÜˆH\ÐØ\™XÝ]™HÈ	ÈØNMYÉÈˆ	Ü™Ø˜JMKMKMKŒ
IÎÂˆJNÂ‚ˆËÈ\œÚ\ÝÚ\™YÝ]HÛÈ[È[šÙY[\]\ÈÝ^HšY\™XÝ[Û˜[HÞ[˜Ú›Ûš^™YˆØ]™SXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
NÂ‚ˆËÈ\]HQ\ÙH[™XØ]Üˆ	ˆ^Y\ˆÝXÚÈÝX]\ÂˆÛÛœÝ™\Ù]YˆHPQÓUT×Ð”Ô‘TÑUÖÛXYÛ˜]\Ð”Ý]Kœ™\Ù]NÂˆYˆ
Y™\Ù]	‰ˆ™\Ù]YŠHY™\Ù]^ÛÛ[H™\Ù]Y‹šY™\Ù]Â‚ˆ]\ÙU^H”TÑNˆS•“È•RSŽÂˆYˆ
\Ôš[\”ØÙ[™JHÂˆÛÛœÝÈHXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[YHÏÈŒÂˆÛÛœÝˆHXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTÝ\ÏÈŒŒÂˆÛÛœÝ‘HHˆ
È
XYÛ˜]\Ð”Ý]Kœš[\–›ÛÛQ\ˆÏÈŒ
NÂˆÛÛœÝÈH‘H
È

XYÛ˜]\Ð”Ý]Kœš[\”Û][^HÏÈL
HÈL
NÂˆÛÛœÝHHÈ
È
XYÛ˜]\Ð”Ý]Kœš[\”Û]\ˆÏÈŒL
NÂˆÛÛœÝQHHH
È
XYÛ˜]\Ð”Ý]Kœš[\•[™›Û\ˆÏÈJNÂˆÛÛœÝÝšZÙHHQH
ÈŒÍNÂˆÛÛœÝÝØÚÈHÝšZÙH
ÈŽÂˆÛÛœÝ›\ÚHÝØÚÈ
ÈKÂˆÛÛœÝ\ˆH›\Ú
È
XYÛ˜]\Ð”Ý]Kœš[\‘›\Ú\ˆÏÈJH
È
XYÛ˜]\Ð”Ý]Kœš[\”ÜÝ›\ÚÛÏÈ‹Œ
NÂˆÛÛœÝ[\H\ˆ
È
XYÛ˜]\Ð”Ý]Kœš[\”\˜[^\ˆÏÈK
NÂˆÛÛœÝÝ\œÈH[\
ÈKÂˆÛÛœÝÜ™ÈHÝ\œÈ
È
XYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYÏÈKŒÍJNÂˆÛÛœÝØ\›ˆHÜ™È
ÈNÂˆÛÛœÝX^ˆHØ\›ˆ
È‹LÎÂ‚ˆYˆ
ÊHÂˆ\ÙU^H”ÐÑS‘HˆËÈKˆSP’QS•ÕQSÈP“UÔ
VSSÐÒÑQ
HŽÂˆH[ÙHYˆ
ŠHÂˆ\ÙU^H”ÐÑS‘HˆËÈ‹ˆÒUHSPHÓUÒ’S•TˆÔUÓˆŽÂˆH[ÙHYˆ
‘JHÂˆ\ÙU^H”ÐÑS‘HˆËÈËˆÓSÓÕT“ÈÐSQTH“ÓÓHŽÂˆH[ÙHYˆ
JHÂˆ\ÙU^H”ÐÑS‘HˆËÈˆLTÈSVH
ÈQÒÓUQÓ’USÓˆŽÂˆH[ÙHYˆ
QJHÂˆ\ÙU^H”ÐÑS‘HˆËÈKˆÑS•T‹SÕU‘T•PÐSÔPÈÐT‘S‘“ÓŽÂˆH[ÙHYˆ
ÝØÚÊHÂˆ\ÙU^H”ÐÑS‘HˆËÈ‹ˆ	MKŽNHÕ’RÑU“ÕQÒ	ˆ	NKŽNH“ÓÓHSÔ”ŽÂˆH[ÙHYˆ
›\Ú
HÂˆ\ÙU^H”ÐÑS‘HˆËÈËˆSˆÕÐÒÈ	ˆÔS‘ÑHQÈÐT•‘U‘PSŽÂˆH[ÙHYˆ
\ŠHÂˆ\ÙU^H”ÐÑS‘HˆËÈˆÕT”ÓÔˆT”“ÕÈ	ˆÐT‘QÒ‘PSH“TÒŽÂˆH[ÙHYˆ
[\
HÂˆ\ÙU^H”ÐÑS‘HˆËÈKˆTSV“ÓÓH	ˆÔ’QÒSSÐT•’QÑH
	ÎKŽNJHŽÂˆH[ÙHYˆ
Ý\œÊHÂˆ\ÙU^H”ÐÑS‘HˆËÈLˆQ••ST	ˆÓÓTUP“H
	NKŽNJH“ÓÔ“ÕÕŽÂˆH[ÙHYˆ
Ü™ÊHÂˆ\ÙU^H”ÐÑS‘HˆËÈLKˆ“ÓÓKSÕU	ˆÕT”ÓÔˆTÒUUSÓˆ
	ÎKŽNH8¡¤ˆ	NKŽNJHŽÂˆH[ÙHYˆ
Ø\›ŠHÂˆ\ÙU^H”ÐÑS‘HˆËÈL‹ˆÓÓTUP“HQÈÐT•SH8¡¤ˆÓÓQÔS‘ÑHŽÂˆH[ÙHYˆ
X^ŠHÂˆ\ÙU^H”ÐÑS‘HˆËÈLËLMˆËTÕTTSV“ÓÓH	ˆÑÐT“’S‘È“S’ÔÈŽÂˆH[ÙHÂˆ\ÙU^H”ÐÑS‘HˆËÈMKˆÓÓQ‘QÐT“’S‘È	ˆÔÔÓTÔÈPVÑ“ÓÓHŽÂˆBˆH[ÙH‚ˆYˆ
ÚÝÔØÙ[™PH	‰ˆÝ]
ÈŒÍJHÂˆYˆ
[ŠHÂˆ\ÙU^H”ÐÑS‘HHËÈKˆUSÔÔT‘HPÒÑ“ÔŽÂˆH[ÙHYˆ
ÚY
HÂˆ\ÙU^H”ÐÑS‘HHËÈ‹ˆÑÓÈ’TÑTÈÈÑS•TˆŽÂˆH[ÙHYˆ
ÚY
ÈJHÂˆ\ÙU^H”ÐÑS‘HHËÈËˆÒQ•Q•
ÈS‘HHŽÂˆH[ÙHYˆ
Z\Ô›ÙXÝÔ\ÙHÚYšYÚ
HÂˆ\ÙU^H”ÐÑS‘HHËÈˆÐU–HPQS‘H’TÑHŽÂˆH[ÙHYˆ
›ÙPØ\™Ý\
HÂˆ\ÙU^H”ÐÑS‘HˆËÈKˆÑÓÈÒQ•È’QÒÈÑS•TˆŽÂˆH[ÙHYˆ
›ÙØ\™Ý\
HÂˆ\ÙU^H”ÐÑS‘HˆËÈ‹ˆQ•“ÑPÕ	ˆ	‹ŒS‘•T“ŽÂˆH[ÙHÂˆ\ÙU^H”ÐÑS‘HˆËÈËˆ’QÒ“ÑPÕ	ˆ	KŒS‘•T“ŽÂˆBˆH[ÙHYˆ
ÚÝÔØÙ[™MJHÂˆYˆ
[œÝ[Ý]
HÂˆ\ÙU^H”ÐÑS‘HHËÈKˆS”ÔT‘S•T•PÓHQÒQÒ	ˆÐTUÓ’TÑHŽÂˆH[ÙHÂˆ\ÙU^H”ÐÑS‘HHËÈ‹ˆS”ÕS•ÕU8¡¤ˆSUHÑ‘’PÑH“ÓÓKSÕU	ˆÐTUÓTÐÑS•ŽÂˆBˆH[ÙHYˆ
ÚÝÑÛØ™TØÙ[™JHÂˆYˆ
ÛØ™TÝ\
ÈN
HÂˆ\ÙU^H”ÐÑS‘HÈËÈKˆ“ÑPÕÈÓQHT	ˆÓÐ‘H’TÑTÈŽÂˆH[ÙHYˆ
ÛØ™TÝ\
ÈKÌ
HÂˆ\ÙU^H”ÐÑS‘HÈËÈ‹ˆÓÐ‘HÔS”È
ÈÐU–HÓÔ‘È‘U‘PSŽÂˆH[ÙHYˆ
ÛØ™Q^]
HÂˆ\ÙU^H”ÐÑS‘HÈËÈËˆPQS‘H“US”È
ÈT’SÑÓTÈŽÂˆH[ÙHÂˆ\ÙU^H”ÐÑS‘HÈËÈˆÓÐ‘HVUÈÕÓˆ8¡¤ˆ	SHÓÕS•TˆŽÂˆBˆH[ÙHÂˆYˆ
ØØ[ˆXYÛ˜]\Ð”Ý]K›R[•[YJHÂˆ\ÙU^HXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆÈ”ÐÑS‘HˆËÈKˆÓÕS•Tˆ•RSS‘ÈÈ	SHˆˆ”ÐÑS‘HÈËÈKˆSTH“ÓÓHUHŽÂˆH[ÙHYˆ
ØØ[ˆXYÛ˜]\Ð”Ý]K›SÝ][YJHÂˆ\ÙU^H”ÐÑS‘HˆËÈ‹ˆÕUÕUÈÓQHSˆŽÂˆH[ÙHYˆ
ØØ[ˆXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YJHÂˆ\ÙU^H”ÐÑS‘HˆËÈËˆÕQÑÑT‘QÕUÕUVUÈŽÂˆH[ÙHÂˆ\ÙU^H”ÐÑS‘HˆËÈˆPÒÑ“ÔQHÈ“PÒÈŽÂˆBˆBˆYˆ
Y[š[JHY[š[K^ÛÛ[H\ÙU^Â‚ˆÛÛœÝXÝ]™PÛÝ[H\Ôš[\”ØÙ[™BˆÈBˆˆ
Bˆ
È
ÚÝÔØÙ[™PHÈHˆ
Bˆ
È
ÚÝÔØÙ[™PH	‰ˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YÈHˆ
Bˆ
È
Z\Ðœ˜[™Û›H	‰ˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆÈHˆ
Bˆ
È
Z\Ðœ˜[™Û›H	‰ˆXYÛ˜]\Ð”Ý]K›Q[˜X›YÈHˆ
Bˆ
È
Z\Ðœ˜[™Û›H	‰ˆXYÛ˜]\Ð”Ý]K›‘[˜X›YÈHˆ
JNÂˆYˆ
XÝ]™S^Y\”[
HXÝ]™S^Y\”[^ÛÛ[H	ØXÝ]™PÛÝ[HVQT”ÈPÕU‘XÂˆYˆ
^Y\ÛÝ[˜YÙJH^Y\ÛÝ[˜YÙK^ÛÛ[H	ØXÝ]™PÛÝ[HÝXÚÙYÂ‚ˆÛÛœÝÝX–ŒˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝX‹^Œ‰ÊNÂˆYˆ
ÝX–ŒŠHÝX–Œ‹^ÛÛ[Hœ›Ü›X][š[SX™[
XYÛ˜]\Ð”Ý]K›R[[š[KXYÛ˜]\Ð”Ý]K›SÝ][š[JNÂˆÛÛœÝÝX–ŒÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝX‹^ŒÉÊNÂˆYˆ
ÝX–ŒÊHÂˆÝX–ŒË^ÛÛ[HXYÛ˜]\Ð”Ý]K›‘[˜X›YˆÈœ›Ü›X][š[SX™[
XYÛ˜]\Ð”Ý]K›’[[š[KXYÛ˜]\Ð”Ý]K›“Ý][š[JBˆˆ‘\ØX›Y[ˆÝ\œ™[ØÙ[™HŽÂˆB‚ˆËÈÙY\Û‹\ÝYÙH][HÙ[XÝ[Û‹ÚÝ™\ˆ›Ý[™[™È›ÞÞ[˜Ú›Ûš^™YÛˆ]™\žHœ˜[YKØÜX‹[™˜YÂˆÛÛœÝXÝ]™P›Þ^Y\ˆHÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆÚ[™ÝË—ÛXYÛ˜]\Ð”ÝYÙTÙ[XÝY^Y\ŽÂˆYˆ
XÝ]™P›Þ^Y\ŠHÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJXÝ]™P›Þ^Y\ŠNÂˆBŸB‚™[˜Ý[ÛˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
HÂˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\^K\]\ÙIÊNÂˆÛÛœÝXÛÛ”]\ÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZYZXÛÛ‹\]\ÙIÊNÂˆÛÛœÝXÛÛ”^HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZYZXÛÛ‹\^IÊNÂˆYˆ
XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÊHÂˆYˆ
”^JH”^K^ÛÛ[H	ø£î]\ÙIÎÂˆYˆ
XÛÛ”]\ÙJHXÛÛ”]\ÙKœÝ[K™\Ü^HH	Ø›ØÚÉÎÂˆYˆ
XÛÛ”^JHXÛÛ”^KœÝ[K™\Ü^HH	Û›Û™IÎÂˆH[ÙHÂˆYˆ
”^JH”^K^ÛÛ[H	ø¥­ˆ^IÎÂˆYˆ
XÛÛ”]\ÙJHXÛÛ”]\ÙKœÝ[K™\Ü^HH	Û›Û™IÎÂˆYˆ
XÛÛ”^JHXÛÛ”^KœÝ[K™\Ü^HH	Ø›ØÚÉÎÂˆBŸB‚™[˜Ý[Ûˆ™[™\“XYÛ˜]\Ð”ÛÜ
[Y\Ý[\
HÂˆYˆ
[XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÊH™]\›ŽÂˆYˆ
[XYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\
HXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\H[Y\Ý[\ÂˆÛÛœÝH
[Y\Ý[\HXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\
HÈLÂˆXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\H[Y\Ý[\Â‚ˆXYÛ˜]\Ð”Ý]Kœ^ZXY
ÏHÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYˆXYÛ˜]\Ð”Ý]K™\˜][ÛŠHÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆB‚ˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð”ÛÜ
NÂŸB‚˜ÛÛœÝPQÓUT×Ð”ÔÖS×ÔÕÔQÑWÒÑVHH	ÛXYÛ˜]\×ØœÜÚ\™YÜÞ[˜×Ý‰ÎÂ˜ÛÛœÝPQÓUT×Ð”ÔÖS×Ñ’QSÈHÂˆ	ØÜ™X]Ü”Ý[IË	Ø˜XÚÙ›ÜÛÛÜ‰Ë	Ø˜XÚÙ›ÜÜ™XY	Ëˆ	ÛÙÛÐÝ]Ý]\›	Ë	ÛÙÛÒ[•[YIË	ÛÙÛÔÚY[YIË	ÛÙÛÓÝ][YIË	ÛÙÛÑÛÝÐÛÛÜ‰Ë	ÛÙÛÑÛÝÒ[[œÚ]IËˆ	ÝØ]žS[™LIË	ÝØ]žS[™L‰Ëˆ	Ü›ÙXÝÑ[˜X›Y	Ë	ÛÙÛÔÚYšYÚ[YIË	Ý[™\›ÜYY	Ëˆ	Ü›ÙÚ\SÝ]\‘[˜X›Y	Ë	Ü›ÙÚ\R[›™\‘[˜X›Y	Ë	Ü›ÙÝ]\ÛÛÜ‰Ë	Ü›Ù[›™\ÛÛÜ‰Ë	Ü›ÙÚ\R[œÙ]	Ë	Ü›ÙØ\™ÛÝÉËˆ	Ü›Ù™Z[ÛÛÜ‰Ë	Ü›ÙU™Z[Ü	Ë	Ü›Ù•™Z[Ü	Ë	Ü›ÙPœšYÚ	Ë	Ü›ÙœšYÚ	Ëˆ	Ü›ÙU\›	Ë	Ü›ÙTšXÙIË	Ü›ÙQÛÝÐÛÛÜ‰Ë	Ü›ÙQÛÝÒ[[œÚ]IËˆ	Ü›Ù•\›	Ë	Ü›Ù”šXÙIË	Ü›Ù‘ÛÝÐÛÛÜ‰Ë	Ü›Ù‘ÛÝÒ[[œÚ]IËˆ	ÙÛØ™Q[˜X›Y	Ë	ÙÛØ™U\›	Ë	ÙÛØ™RXY[™IË	ÙÛØ™TÜ[”ÜYY	Ë	ÙÛØ™TÜ[‘\‰Ëˆ	ÜØÙ[™MQ[˜X›Y	Ë	Ø\XÛS[ÙIË	Ø\XÛRÚXÚÙ\‰Ë	Ø\XÛS[™LIË	Ø\XÛS[™L‰Ë	Ø\XÛTÝX‰Ë	Ø\XÛP›ÙIË	Ø\XÛQ›ÛØØ[IËˆ	Ø\XÛRYÚYÚÜYY	Ë	Ø\XÛRYÚYÚÛÛÜ‰Ë	Ø\XÛRYÚYÚÜXÚ]IË	Ø\XÛT™[[Ý™P™ÉË	ØØ\]Û\^IË	ÛÙ™šXÙV›ÛÛSÝ]\‰Ëˆ	Üš[\‘Û]Ú[YIË	Üš[\‘Û]Ú\‰Ë	Üš[\‘Û]Ú[[œÚ]IË	Üš[\–›ÛÛTÝ\	Ë	Üš[\–›ÛÛQ\‰Ë	Üš[\–›ÛÛTØØ[IËˆ	Üš[\”Û][^IË	Üš[\”Û]\‰Ë	Üš[\•[™›Û\‰Ë	Üš[\”ÜÝ›\ÚÛ	Ë	Üš[\”™[™\“[ÙIË	Üš[\•ÜØ\™SÙ™œÙ]	Ë	Üš[\Ø\SÙ™œÙ]	Ë	Üš[\Ø\™Ø\	Ëˆ	Üš[\‘›ÛØØ[IË	Üš[\Ø\™Ù\šY\ÉË	Üš[\Ø\™]IË	Üš[\•]PÛÛÜ‰Ë	Üš[\•]UÙZYÚ	Ë	Üš[\Ø\™Ý\œÉË	Üš[\”Ý\ÛÛÜ‰Ëˆ	Üš[\Ø\™šXÙIË	Üš[\”ÝšZÙQ[˜X›Y	Ë	Üš[\”ÝšZÙPÛÛÜ‰Ë	Üš[\”ÝšZÙUXÚÉË	Üš[\Ø\™\ØÛÝ[šXÙIË	Üš[\‘\ØÛÝ[ÛÛÜ‰Ë	Üš[\‘\ØÛÝ[ÙZYÚ	Ëˆ	Üš[\Ø\™ÝØÚÕ^	Ë	Üš[\”ÝØÚÐÛÛÜ‰Ë	Üš[\Ø\™ÝU^	Ë	Üš[\Ø\™ÝPÛÛÜ‰Ë	Üš[\‘›\Ú[[œÚ]IË	Üš[\‘›\Ú\‰Ëˆ	Üš[\Ø\šYÙU]IË	Üš[\Ø\šYÙTÝX‰Ë	Üš[\Ø\šYÙTšXÙIË	Üš[\Ø\šYÙTšXÙPÛÛÜ‰Ë	Üš[\Ø\šYÙTšXÙUÙZYÚ	Ë	Üš[\Ø\šYÙTÝšZÙIËˆ	Üš[\Ø\šYÙPÝIË	Üš[\Ø\šYÙPÝPÛÛÜ‰Ë	Üš[\Ø\šYÙU[X•\›	Ëˆ	Üš[\ÛÛ\]X›U]IË	Üš[\ÛÛ\]X›TÝX‰Ë	Üš[\ÛÛ\]X›TšXÙIË	Üš[\ÛÛ\]X›TšXÙPÛÛÜ‰Ë	Üš[\ÛÛ\]X›TšXÙUÙZYÚ	Ë	Üš[\ÛÛ\]X›TÝšZÙIËˆ	Üš[\ÛÛ\]X›PÝIË	Üš[\ÛÛ\]X›PÝPÛÛÜ‰Ë	Üš[\ÛÛ\]X›U[X•\›	Ëˆ	Üš[\”\˜[^ØØ[IË	Üš[\”\˜[^\‰Ë	Üš[\Ý\œÛÜ”ÜYY	Ë	Üš[\Ý\œÛÜ”]\ÙIË	Üš[\Ý\œÛÜ”Ý[IË	Üš[\Ý\œÛÜ”ØØ[IËˆ	Üš[\Ý\œÛÜ•\™Ù]	Ë	Üš[\Ý\œÛÜ•\™Ù]IË	Üš[\Ý\œÛÜÛÛÜ‰Ë	Üš[\‘^]›\‰Ë	Üš[\•Ø\››[šÜÉËˆ	Üš[\Ø\™ÛÝÐÛÛÜ‰Ë	Üš[\Ø\™ÛÝÔ˜Y]\ÉË	Üš[\Ø\™˜Y]\ÉË	Üš[\Ø\™™ÐÛÛÜ‰Ëˆ	Üš[\Ø\™˜YÖ	Ë	Üš[\Ø\™˜YÖIË	Üš[\Ø\˜YÖ	Ë	Üš[\Ø\˜YÖIË	Üš[\ÛÛ\˜YÖ	Ë	Üš[\ÛÛ\˜YÖIËˆ	Üš[\’\›Ñ˜YÖ	Ë	Üš[\’\›Ñ˜YÖIË	Üš[\XØÑ˜YÖ	Ë	Üš[\XØÑ˜YÖIËˆ	Üš[\Ý\ÝÛTÚ\\ÉË	ÜÙ[XÝYÝ\ÝÛTÚ\RY	Ëˆ	Üš[\’\›Õ\›	Ë	Üš[\Ø\™[X•\›	Ë	Üš[\XØÙ\ÜÛÜšY\Õ\›	Ë	Üš[\•X›P™Õ\›	Ëˆ	ÚXY[™IË	ÜÝX˜Ø\[Û‰Ëˆ	ÛR[[š[IË	ÛSÝ][š[IË	ÛR[•[YIË	ÛSÝ][YIË	ÛQÛÝÐÛÛÜ‰Ë	ÛQÛÝÒ[[œÚ]IËˆ	Û’[[š[IË	Û“Ý][š[IË	Û’[•[YIË	Û“Ý][YIË	Û‘ÛÝÐÛÛÜ‰Ë	Û‘ÛÝÒ[[œÚ]IËˆ	Ø™Ñ˜YU[YIÂ—NÂ‚™[˜Ý[ÛˆØ]™SXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
HÂˆžHÂˆÛÛœÝ^[ØYHßNÂˆPQÓUT×Ð”ÔÖS×Ñ’QSË™›Ü‘XXÚ

ÊHOˆÂˆÛÛœÝ˜[HXYÛ˜]\Ð”Ý]VÚ×NÂˆËÈ]›ÚY\œÚ\Ý[™È[\Ü˜\žH›ØˆT“ÈXÜ›ÜÜÈ™[ØYËÙY\]™\ž][™È[ÙBˆYˆ
\[Ùˆ˜[OOH	ÜÝš[™ÉÈ	‰ˆ˜[œÝ\ÕÚ]
	Ø›ØŽ‰ÊJH™]\›ŽÂˆ^[ØYÚ×HH˜[ÂˆJNÂˆØØ[ÝÜ˜YÙKœÙ]][JPQÓUT×Ð”ÔÖS×ÔÕÔQÑWÒÑVK”ÓÓ‹œÝš[™ÚYžJ^[ØY
JNÂˆHØ]Ú
\œŠHÂˆËÈYÛ›Ü™HÝÜ˜YÙH][ÝH\œ›ÜœÂˆBŸB‚™[˜Ý[ÛˆØYXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
HÂˆžHÂˆÛÛœÝ˜]ÈHØØ[ÝÜ˜YÙK™Ù]][JPQÓUT×Ð”ÔÖS×ÔÕÔQÑWÒÑVJNÂˆYˆ
\˜]ÊH™]\›ŽÂˆÛÛœÝ\œÙYH”ÓÓ‹œ\œÙJ˜]ÊNÂˆYˆ
\\œÙY\[Ùˆ\œÙYOOH	ÛØš™XÝ	ÊH™]\›ŽÂˆPQÓUT×Ð”ÔÖS×Ñ’QSË™›Ü‘XXÚ

ÊHOˆÂˆYˆ
\œÙYÚ×HOOH[™Yš[™Y
HÂˆXYÛ˜]\Ð”Ý]VÚ×HH\œÙYÚ×NÂˆBˆJNÂˆHØ]Ú
\œŠHÂˆËÈYÛ›Ü™H\œÙH\œ›ÜœÂˆBŸB‚™[˜Ý[ÛˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
HÂˆÛÛœÝÙ^HHXYÛ˜]\Ð”Ý]Kœ™\Ù]ÂˆÛÛœÝ]HHPQÓUT×Ð”Ô‘TÑUÖÜÙ^WHPQÓUT×Ð”Ô‘TÑUË™[ÜÝÜžWÙ›ÝÎÂˆÛÛœÝÙ]˜[H
Y˜[
HOˆÂˆÛÛœÝ[HØÝ[Y[™Ù][[Y[žRY
Y
NÂˆYˆ
[
H[˜[YHH˜[ÂˆNÂˆÛÛœÝÙ]H
Y
HOˆÂˆÛÛœÝ[HØÝ[Y[™Ù][[Y[žRY
Y
NÂˆYˆ
[
H[^ÛÛ[HÂˆNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\Ù[XÝ\™\Ù]	ËÙ^JNÂ‚ˆËÈ\]H[Ù[XY\ˆ]H˜\ÙYÛˆÚXÚ[šÙY[\]HÈ[ÙH\ÈXÝ]™BˆÛÛœÝ]SX\HÂˆ[ÜÝÜžWÙ›ÝÎˆ	ÓY\™ÙYX\Ý\ˆÝZ]NˆÙÛÈÛÚÈ8¡¤ˆšXÙH[™\›8¡¤ˆÜ[›š[™ÈÛØ™H8¡¤ˆ	SHÚ[ÝY]\ÉËˆœ˜[™ÝØ]žWÚ[›Îˆ	ÔØÙ[™HHÝZ]Nˆœ˜[™XÛÛˆš\ÙKYÚY	ˆØ]žHXY[™IËˆ›ÙXÝ×Ý[™\›ˆ	ÔØÙ[™HˆÝZ]NˆÙÛÈÚYšYÚ	ˆ›ÙXÝÈšXÙH[™\›
	‹Œ	ˆ	KŒ
IËˆÛØ™WÝØ]žWÛ›Ý[™Îˆ	ÔØÙ[™HÈÝZ]NˆÜ[›š[™ÈX\ÛØ™H	ˆ‘“ÔˆSSÔÕ“ÕS‘ËˆˆØ]žH™]™X[	ËˆX[ÜÚ[ÝY]Nˆ	ÔØÙ[™HÝZ]Nˆ	KÛÝ[\ˆ	ˆX[ÛÝÚ[™ÈÚ[ÝY]\ÉËˆ›ÛÛWÜÜ]ÛŽˆ	ÔØÙ[™HHÝZ]Nˆ[\HÙ™šXÙH›ÛÛH	ˆ\ÚÈÝ]Ý]ÛYIËˆš[\—ÙÛ]ÚØØ\™ˆ	ÔØÙ[™HˆÝZ]NˆÚ[™[X]XÈÚ]HÛ]Ú	ˆ›Ø][™ÈØ\™™]™X[	ÂˆNÂˆÙ]
	ÛXYÛ˜]\ËXœ[[Ù[]]IË]SX\ÜÙ^WH	Ñ[˜[ZXÈÝ]Ý]	ˆÚ[ÝY]H[Ý[ÛˆÝZ]IÊNÂ‚ˆËÈÞ[˜ÈÙYÛY[YØÙ[™H[]ÛœÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹Xœ\ØÙ[™K\[	ÊK™›Ü‘XXÚ

ŠHOˆÂˆÛÛœÝXÝ]™HH‹™Ù]]šX]J	Ù]K\™\Ù]	ÊHOOHÙ^NÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™HXÝ]™HÈ	Û[™X\‹YÜ˜YY[
LÍYYËÎXÙ‹Í™ŽJIÈˆ	Ý˜[œÜ\™[	ÎÂˆ‹œÝ[K˜ÛÛÜˆHXÝ]™HÈ	ÈÙ™™™™™‰Èˆ	ÈÎMLØŽ	ÎÂˆ‹œÝ[K™›ÛÙZYÚHXÝ]™HÈ	ÍÌ	Èˆ	ÍŒ	ÎÂˆJNÂ‚ˆËÈÞ[˜ÈØÙ[™HHÛÛ›ÛÈœ›ÛHÚ\™YÝ]BˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]]Ø]žK[[™LIËXYÛ˜]\Ð”Ý]KØ]žS[™LJNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]]Ø]žK[[™L‰ËXYÛ˜]\Ð”Ý]KØ]žS[™LŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[ÙÛËZ[‹][YIËXYÛ˜]\Ð”Ý]K›ÙÛÒ[•[YJNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[ÙÛË\ÚY][YIËXYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[ÙÛËZ[‰Ë	ÛXYÛ˜]\Ð”Ý]K›ÙÛÒ[•[YKÑš^Y
Š_\Ø
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[ÙÛË\ÚY	Ë	ÛXYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[ÙÛËYÛÝËXÛÛÜ‰ËXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÐÛÛÜŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[ÙÛËYÛÝËZ[[œÚ]IËXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÒ[[œÚ]JNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[ÙÛËYÛÝÉË	ÛXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÒ[[œÚ]_IX
NÂˆÛÛœÝÚÕØ]žHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK]Ø]žK]^	ÊNÂˆYˆ
ÚÕØ]žJHÚÕØ]žK˜ÚXÚÙYHXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YÂ‚ˆËÈÞ[˜ÈØÙ[™HLˆÛÛ˜Ù[šXÈ˜XÚÚ[™ÈÚ\\Ë™Z[œšYÚ™\ÜÈ	ˆšXÙH[™\›ÛÛ›ÛÂˆÛÛœÝÚÔ›ÙÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\›ÙXÝÉÊNÂˆYˆ
ÚÔ›ÙÊHÚÔ›ÙË˜ÚXÚÙYHXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YÏÈYNÂˆÛÛœÝÚÔÚ\SÝ]\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\Ú\K[Ý]\‰ÊNÂˆYˆ
ÚÔÚ\SÝ]\ŠHÚÔÚ\SÝ]\‹˜ÚXÚÙYHXYÛ˜]\Ð”Ý]Kœ›ÙÚ\SÝ]\‘[˜X›YOOH˜[ÙNÂˆÛÛœÝÚÔÚ\R[›™\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\Ú\KZ[›™\‰ÊNÂˆYˆ
ÚÔÚ\R[›™\ŠHÚÔÚ\R[›™\‹˜ÚXÚÙYHXYÛ˜]\Ð”Ý]Kœ›ÙÚ\R[›™\‘[˜X›YOOH˜[ÙNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›Ù[Ý]\‹XÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœ›ÙÝ]\ÛÛÜˆ	ÈÍXLIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›ÙZ[›™\‹XÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœ›Ù[›™\ÛÛÜˆ	ÈÎIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\Ú\KZ[œÙ]	ËXYÛ˜]\Ð”Ý]Kœ›ÙÚ\R[œÙ]ÏÈÊNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\Ú\KZ[œÙ]	Ë	ÛXYÛ˜]\Ð”Ý]Kœ›ÙÚ\R[œÙ]ÏÈßIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›ÙXØ\™YÛÝÉËXYÛ˜]\Ð”Ý]Kœ›ÙØ\™ÛÝÈÏÈJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\›ÙYÛÝÉË	ÛXYÛ˜]\Ð”Ý]Kœ›ÙØ\™ÛÝÈÏÈ_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›Ù]™Z[XÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœ›Ù™Z[ÛÛÜˆ	ÈÎNL	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›ÙK]™Z[[Ü	ËXYÛ˜]\Ð”Ý]Kœ›ÙU™Z[ÜÏÈÌŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\›ÙK]™Z[	Ë	ÛXYÛ˜]\Ð”Ý]Kœ›ÙU™Z[ÜÏÈÌŸIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›Ù‹]™Z[[Ü	ËXYÛ˜]\Ð”Ý]Kœ›Ù•™Z[ÜÏÈ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\›Ù‹]™Z[	Ë	ÛXYÛ˜]\Ð”Ý]Kœ›Ù•™Z[ÜÏÈIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›ÙKXœšYÚ	ËXYÛ˜]\Ð”Ý]Kœ›ÙPœšYÚÏÈ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\›ÙKXœšYÚ	Ë	ÛXYÛ˜]\Ð”Ý]Kœ›ÙPœšYÚÏÈIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\›Ù‹XœšYÚ	ËXYÛ˜]\Ð”Ý]Kœ›ÙœšYÚÏÈLJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\›Ù‹XœšYÚ	Ë	ÛXYÛ˜]\Ð”Ý]Kœ›ÙœšYÚÏÈL_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\›ÙK\šXÙIËXYÛ˜]\Ð”Ý]Kœ›ÙTšXÙH	É‹Œ	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\›Ù‹\šXÙIËXYÛ˜]\Ð”Ý]Kœ›Ù”šXÙH	ÉKŒ	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[ÙÛËXÙ[\‹][YIËXYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[ÙÛËXÙ[\‰Ë	ÊXYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
KÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ][™\›\ÜYY	ËXYÛ˜]\Ð”Ý]K[™\›ÜYYÏÈJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[][™\›\ÜYY	Ë	ÊXYÛ˜]\Ð”Ý]K[™\›ÜYYÏÈJKÑš^Y
Š_\Ø
NÂˆÙ]
	ÛXYÛ˜]\ËXœ[X™[^‰ËY›ÙXÝ	ˆ	ÛXYÛ˜]\Ð”Ý]Kœ›ÙTšXÙH	É‹Œ	ßHYØ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ[X™[^ÉËšYÚ›ÙXÝ	ˆ	ÛXYÛ˜]\Ð”Ý]Kœ›Ù”šXÙH	ÉKŒ	ßHYØ
NÂ‚ˆËÈÞ[˜ÈØÙ[™HHÛÛ›ÛÂˆÛÛœÝÚÔÍHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\ØÙ[™MIÊNÂˆYˆ
ÚÔÍJHÚÔÍK˜ÚXÚÙYHXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YOOH˜[ÙNÂˆÛÛœÝÚÔÍPXÝ]™HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\ÍKXXÝ]™IÊNÂˆYˆ
ÚÔÍPXÝ]™JHÚÔÍPXÝ]™K˜ÚXÚÙYHXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YOOH˜[ÙNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\Ù[XÝX\XÛK[[ÙIËXYÛ˜]\Ð”Ý]K˜\XÛS[ÙH	Û]™IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]X\XÛKZÚXÚÙ\‰ËXYÛ˜]\Ð”Ý]K˜\XÛRÚXÚÙ\ˆÏÈ	ÑÛØ˜[\Ú[™\ÜÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]X\XÛK[[™LIËXYÛ˜]\Ð”Ý]K˜\XÛS[™LHÏÈ	Õ[]H[Y\™Ù\È\ÈHšYÙÙ\Ý	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]X\XÛK[[™L‰ËXYÛ˜]\Ð”Ý]K˜\XÛS[™LˆÏÈ	ÔÚÜ[™È\[ˆHK”Ë‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]X\XÛK\ÝX‰ËXYÛ˜]\Ð”Ý]K˜\XÛTÝXˆÏÈ	ÐY™›Ü™X›HšXÙ\ËH˜\Ý›ÙXÝ˜[™ÙH[™HÙX[[\ÜÈÚÜ[™È^\šY[˜ÙH[Y[]Hš\ÙHÈHÜÙˆHK”ËˆÚÜ[™È\X\šÙ]‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]X\XÛKX›ÙIËXYÛ˜]\Ð”Ý]K˜\XÛP›ÙHÏÈ	Õ[]KHÚ[™\ÙHKXÛÛ[Y\˜ÙH]›Ü›K\È]ZXÚÛH™XÛÛYHH[ÜÝÜ[\ˆÚÜ[™È\[ˆH[š]YÝ]\ËÝ\œ\ÜÚ[™ÈÛ™ËY\ÝX›\ÚYš]˜[ÈÚ]]ÈÛÛXš[˜][ÛˆÙˆÝÈšXÙ\ËHX\ÜÚ]™H›ÙXÝÙ[XÝ[Ûˆ[™HÛ[ÛÝ\Yš\œÝÚÜ[™È^\šY[˜ÙKˆÚ]™YØ[ˆ\ÈH™[]]™[H[šÛ›ÝÛˆ]›Ü›H\Ë[ˆ\ÝH™]ÈYX\œËÜ›ÝÛˆ[ÈHÝ\ÙZÛ˜[YH›ÜˆZ[[ÛœÈÙˆ[Y\šXØ[ˆÛÛœÝ[Y\œÈÛÚÚ[™È›Üˆ˜[YH[™ÛÛ™[šY[˜ÙK‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\ÛY\‹X\XÛK\ØØ[IËXYÛ˜]\Ð”Ý]K˜\XÛQ›ÛØØ[HÏÈL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[X\XÛK\ØØ[IË	ÛXYÛ˜]\Ð”Ý]K˜\XÛQ›ÛØØ[HÏÈLIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\ÛY\‹ZYÚYÚ\ÜYY	ËXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜYYÏÈŽJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[ZYÚYÚ\ÜYY	Ë	ÊXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜYYÏÈŽJKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÛÛÜ‹ZYÚYÚ	ËXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÛÛÜˆ	ÈØŽLXÌXÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\ÛY\‹ZYÚYÚ[Ü	ËXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜXÚ]HÏÈ
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\ÛY\‹XØ\]ÛX\^	ËXYÛ˜]\Ð”Ý]K˜Ø\]Û\^HÏÈŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XØ\]ÛX\^	Ë	ÛXYÛ˜]\Ð”Ý]K˜Ø\]Û\^HÏÈŸIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\ÛY\‹^›ÛÛ[Ý]Y\‰ËXYÛ˜]\Ð”Ý]K›Ù™šXÙV›ÛÛSÝ]\ˆÏÈKJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[^›ÛÛ[Ý]Y\‰Ë	ÊXYÛ˜]\Ð”Ý]K›Ù™šXÙV›ÛÛSÝ]\ˆÏÈKJKÑš^Y
Š_\Ø
NÂˆÛÛœÝÚÔ™[P™ÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÚXÚË\™[[Ý™KX™ÉÊNÂˆYˆ
ÚÔ™[P™ÊHÚÔ™[P™Ë˜ÚXÚÙYHXYÛ˜]\Ð”Ý]K˜\XÛT™[[Ý™P™ÈOOH˜[ÙNÂ‚ˆËÈÜ™X]ÜˆÝ[H	ˆYËQš]™[ˆ™[]˜[˜ÙHÜ™\š[™È›Üˆ[œÜXÝÜˆ^Y\œÈ	ˆÛÛ›Û[Ù[\ÂˆÛÛœÝÜ™X]Ü”Ý[RÙ^HHXYÛ˜]\Ð”Ý]K˜Ü™X]Ü”Ý[H	ÛXYÛ˜]\×Ú[™\ÝYØ]]™IÎÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜ™X]Ü‹\Ý[K\Ù[XÝ	ËÜ™X]Ü”Ý[RÙ^JNÂˆÛÛœÝÜ™X]ÜXØÙ[X\HÂˆXYÛ˜]\×Ú[™\ÝYØ]]™Nˆ	ÈÍŒÍ™ŒIËˆ˜[Y\×Ú˜[šWÙØÝNˆ	ÈÌÎ™Ž	Ëˆ›ÞÙY]ÜšX[ˆ	ÈÙNYL‰ÂˆNÂˆÛÛœÝ[œÜXÝÜÛÛHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œÜXÝÜ‹XÛÛ	ÊNÂˆYˆ
[œÜXÝÜÛÛ
HÂˆ[œÜXÝÜÛÛœÝ[KœÙ]›Ü\J	ËKXœXÜ™X]Ü‹XXØÙ[	ËÜ™X]ÜXØÙ[X\ØÜ™X]Ü”Ý[RÙ^WH	ÈÍŒÍ™ŒIÊNÂˆB‚ˆÛÛœÝØÙ[™UYÔ›Ùš[SX\HÂˆ[ÜÝÜžWÙ›ÝÎˆÂˆ˜YÙNˆ	ÈÙ[\ÝÜžKY›ÝÈ0­ÈÛÙÛË\™]™X[0­ÈÜšXÙK]YÜÈ0­ÈÙÛØ™K\Ü[ˆ0­ÈÜÝXš™XÝXÝ]Ý]ÉËˆYÜÎˆÉÙ[ÜÝÜžWÙ›ÝÉË	ÛÙÛ×Ü™]™X[	Ë	ÜšXÙWÝYÜÉË	ÙÛØ™WÜÜ[‰Ë	ÜÝXš™XÝØÝ]Ý]ÉË	ÙY]ÜšX[ÚYÚYÚ	Ë	ØÛÝ[\—ÛY]šXÉË	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆKˆœ˜[™ÝØ]žWÚ[›ÎˆÂˆ˜YÙNˆ	ÈØœ˜[™Z[›È0­ÈÛÙÛË\™]™X[0­ÈÚÚ[™]XË]\H0­ÈØ˜XÚÙ›Ü	ËˆYÜÎˆÉØœ˜[™ÝØ]žWÚ[›ÉË	ÛÙÛ×Ü™]™X[	Ë	ÚÚ[™]X×Ý\IË	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆKˆ›ÙXÝ×Ý[™\›ˆÂˆ˜YÙNˆ	ÈÜ›ÙXÝË][™\›0­ÈÜšXÙK]YÜÈ0­ÈØÛÛ˜Ù[šXË\]\È0­ÈÛÙÛË\™]™X[	ËˆYÜÎˆÉÜ›ÙXÝ×Ý[™\›	Ë	ÜšXÙWÝYÜÉË	ØÛÛ˜Ù[šX×Ü]\ÉË	ÛÙÛ×Ü™]™X[	Ë	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆKˆÛØ™WÝØ]žWÛ›Ý[™ÎˆÂˆ˜YÙNˆ	ÈÙÛØ™K\Ü[ˆ0­ÈÚÚ[™]XË]\H0­ÈØ˜XÚÙ›Ü	ËˆYÜÎˆÉÙÛØ™WÝØ]žWÛ›Ý[™ÉË	ÙÛØ™WÜÜ[‰Ë	ÚÚ[™]X×Ý\IË	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆKˆX[ÜÚ[ÝY]NˆÂˆ˜YÙNˆ	ÈÙX[\Ú[ÝY]H0­ÈÜÝXš™XÝXÝ]Ý]È0­ÈØÛÝ[\‹[Y]šXÈ0­ÈØ˜XÚÙ›Ü	ËˆYÜÎˆÉÙX[ÜÚ[ÝY]IË	ÜÝXš™XÝØÝ]Ý]ÉË	ØÛÝ[\—ÛY]šXÉË	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆKˆ›ÛÛWÜÜ]ÛŽˆÂˆ˜YÙNˆ	ÈÜ›ÛÛK\Ü]Ûˆ0­ÈÙY]ÜšX[ZYÚYÚ0­ÈØØ[Y\˜K]˜XÚÈ0­ÈÜÝXš™XÝXÝ]Ý]ÉËˆYÜÎˆÉÜ›ÛÛWÜÜ]Û‰Ë	ÙY]ÜšX[ÚYÚYÚ	Ë	ØØ[Y\˜WÝ˜XÚÉË	ÜÝXš™XÝØÝ]Ý]ÉË	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆKˆš[\—ÙÛ]ÚØØ\™ˆÂˆ˜YÙNˆ	ÈÜš[\‹YÛ]Ú0­ÈÙXÛÛ[Y\˜ÙKXØ\™È0­ÈÝ™XÝÜ‹\šYÈ0­ÈØÝ\œÛÜ‹\šYÉËˆYÜÎˆÉÜš[\—ÙÛ]ÚØØ\™	Ë	ÙXÛÛ[Y\˜ÙWØØ\™ÉË	Ý™XÝÜ—ÜšYÉË	ØÝ\œÛÜ—ÜšYÉË	Ø˜XÚÙ›ÜØ][ÜÜ\™I×BˆBˆNÂˆÛÛœÝXÝ]™UYÔ›Ùš[HHØÙ[™UYÔ›Ùš[SX\ÜÙ^WHØÙ[™UYÔ›Ùš[SX\™[ÜÝÜžWÙ›ÝÎÂˆÙ]
	ÛXYÛ˜]\ËXœXXÝ]™K\ØÙ[™K]YÜÉËXÝ]™UYÔ›Ùš[K˜˜YÙJNÂ‚ˆËÈJHÜ™\ˆØÙ[™H^Y\œÈ[œÚYHÛXYÛ˜]\ËXœ[^Y\œË\ÝXÚËXÛÛZ[™\ˆÛÈXÝ]™HØÙ[™IÜÈ^Y\œÈ\X\ˆ’T”ÕˆÛÛœÝ^Y\ÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[^Y\œË\ÝXÚËXÛÛZ[™\‰ÊNÂˆYˆ
^Y\ÛÛZ[™\ŠHÂˆÛÛœÝ^Y\”›ÝÜÈH\œ˜^K™œ›ÛJ^Y\ÛÛZ[™\‹œ]Y\žTÙ[XÝÜ[
	Ë˜œZ[œÜXÝÜ‹[^Y\‹\›ÝÉÊJNÂˆ^Y\”›ÝÜË™›Ü‘XXÚ

›ÝËY
HOˆÂˆÛÛœÝ˜]ÕYÜÈH
›ÝË™Ù]]šX]J	Ù]K\ØÙ[™K]YÜÉÊH	ÉÊKœÜ]
×ÊËÊK™š[\Š›ÛÛX[ŠNÂˆÛÛœÝ\ÔØÙ[™SX]ÚH˜]ÕYÜËš[˜ÛY\ÊÙ^JH
Ù^HOOH	Ù[ÜÝÜžWÙ›ÝÉÈ	‰ˆ˜]ÕYÜËš[˜ÛY\Ê	Ù[ÜÝÜžWÙ›ÝÉÊJNÂˆ›ÝËœÝ[K™\Ü^HH	Ù›^	ÎÂˆ›ÝËœÝ[K›Ü™\ˆH\ÔØÙ[™SX]ÚÈÝš[™ÊH
ÈY
HˆÝš[™ÊÌ
ÈY
NÂˆ›ÝËœÝ[K›ÜXÚ]HH\ÔØÙ[™SX]ÚÈ	ÌIÈˆ	ÌN	ÎÂˆJNÂˆB‚ˆËÈŠHÜ™\ˆÝ[™\™^™YÛÛ›Û[Ù[\È[œÚYHÛXYÛ˜]\ËXœ\Ý[™\™^™Y[[Ù[\Ë[\ÝžHYÈ™[]˜[˜ÙBˆÛÛœÝ[Ù[\Ó\ÝHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ý[™\™^™Y[[Ù[\Ë[\Ý	ÊNÂˆYˆ
[Ù[\Ó\Ý
HÂˆÛÛœÝ[Ù[\ÈH\œ˜^K™œ›ÛJ[Ù[\Ó\Ýœ]Y\žTÙ[XÝÜ[
	Ë˜œ\Ý[[Ù[IÊJNÂˆ[Ù[\Ë™›Ü‘XXÚ

[ÙY
HOˆÂˆYˆ
[ÙšYOOH	ÛXYÛ˜]\ËXœXØ\™Y^˜KXÛÛ›ÛÉÊHÂˆÛÛœÝ\Ñ^˜TÙ[XÝYHÝš[™ÊXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ˆ	ÉÊKœÝ\ÕÚ]
	Ù^˜WÉÊNÂˆ[ÙœÝ[K™\Ü^HH\Ñ^˜TÙ[XÝYÈ	Ù›^	Èˆ	Û›Û™IÎÂˆ[ÙœÝ[K›Ü™\ˆH	Ì	ÎÂˆ™]\›ŽÂˆBˆ[ÙœÝ[K™\Ü^HH	Ù›^	ÎÂˆÛÛœÝ[ÙYÜÈH
[Ù™Ù]]šX]J	Ù]K[[Ù[K]YÜÉÊH	ÉÊKœÜ]
×ÊËÊK™š[\Š›ÛÛX[ŠNÂˆ]™\Ý˜[šÈHNNÂˆ[ÙYÜË™›Ü‘XXÚ


HOˆÂˆÛÛœÝÜÈHXÝ]™UYÔ›Ùš[KYÜËš[™^ÙŠ
NÂˆYˆ
ÜÈOOHLH	‰ˆÜÈ™\Ý˜[šÊH™\Ý˜[šÈHÜÎÂˆJNÂˆÛÛœÝ\Ôš[X\žHH™\Ý˜[šÈNH	‰ˆ
[ÙYÜËš[˜ÛY\ÊÙ^JH™\Ý˜[šÈHÊNÂˆ[Ù˜Û\ÜÓ\ÝÙÙÛJ	Ú\Ë\š[X\žK[X]Ú	Ë\Ôš[X\žJNÂˆ[ÙœÝ[K›Ü™\ˆH\Ôš[X\žHÈÝš[™ÊH
È™\Ý˜[šÈ
ˆˆ
ÈY
HˆÝš[™ÊL
ÈY
NÂˆ[ÙœÝ[K›ÜXÚ]HH\Ôš[X\žHÈ	ÌIÈˆ	ÌŽ‰ÎÂ‚ˆÛÛœÝY]Q[H[Ùœ]Y\žTÙ[XÝÜŠ	Ë˜œ\Ý[[Ù[K[Y]IÊNÂˆYˆ
Y]Q[
HÂˆYˆ
[Y]Q[™]\Ù]˜˜\ÙUYÊHÂˆY]Q[™]\Ù]˜˜\ÙUYÈHY]Q[^ÛÛ[œ™\XÙJ×”’SPT–WÊ°­×Ê‹ÚK	ÉÊKš[J
NÂˆBˆY]Q[^ÛÛ[H\Ôš[X\žBˆÈ’SPT–H0­È	ÛY]Q[™]\Ù]˜˜\ÙUYßXˆˆY]Q[™]\Ù]˜˜\ÙUYÎÂˆBˆJNÂˆB‚ˆÛÛœÝ›Ü›QÛ]Ú\ÈH
XYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú\ˆÏÈMŒ
H‚ˆÈX]œ›Ý[™

XYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú\ˆÏÈŒMŠH
ˆL
Bˆˆ
XYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú\ˆÏÈMŒ
NÂˆÛÛœÝ›Ü›TÛ]\ÈH
XYÛ˜]\Ð”Ý]Kœš[\”Û][^HÏÈL
H‚ˆÈX]œ›Ý[™

XYÛ˜]\Ð”Ý]Kœš[\”Û][^HÏÈŒL
H
ˆL
Bˆˆ
XYÛ˜]\Ð”Ý]Kœš[\”Û][^HÏÈL
NÂ‚ˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹YÛ]Ú][YIËXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[YHÏÈŽ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛ]Ú][YIË	ÊXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[YHÏÈŽ
KÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹YÛ]ÚY\‰Ë›Ü›QÛ]Ú\ÊNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛ]ÚY\‰Ë	Û›Ü›QÛ]Ú\ß[\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹YÛ]ÚZ[[œÚ]IËXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[[œÚ]HÏÈL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛ]ÚZ[	Ë	ÛXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[[œÚ]HÏÈLIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹^›ÛÛKY\‰ËXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛQ\ˆÏÈKL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹^›ÛÛKY\‰Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛQ\ˆÏÈKL
KÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹^›ÛÛK\ØØ[IËXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTØØ[HÏÈKL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹^›ÛÛK\ØØ[IË	ÊXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTØØ[HÏÈKL
KÑš^Y
Š_^
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\Û]Y[^IË›Ü›TÛ]\ÊNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹\Û]Y[^IË	Û›Ü›TÛ]\ß[\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹][™›ÛY\‰ËXYÛ˜]\Ð”Ý]Kœš[\•[™›Û\ˆÏÈŽJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹][™›ÛY\‰Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\•[™›Û\ˆÏÈŽJKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹]ÜØ\™^IËXYÛ˜]\Ð”Ý]Kœš[\•ÜØ\™SÙ™œÙ]ÏÈ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹]ÜØ\™^IË	ÊXYÛ˜]\Ð”Ý]Kœš[\•ÜØ\™SÙ™œÙ]ÏÈ
KÑš^Y
J_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XØ\^IËXYÛ˜]\Ð”Ý]Kœš[\Ø\SÙ™œÙ]ÏÈ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XØ\^IË	ÊXYÛ˜]\Ð”Ý]Kœš[\Ø\SÙ™œÙ]ÏÈ
KÑš^Y
J_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XØ\™YØ\	ËXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ø\ÏÈŒ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XØ\™YØ\	Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ø\ÏÈŒ
KÑš^Y
J_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹Y›Û\ØØ[IËXYÛ˜]\Ð”Ý]Kœš[\‘›ÛØØ[HÏÈL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y›Û\ØØ[IË›Û	ÛXYÛ˜]\Ð”Ý]Kœš[\‘›ÛØØ[HÏÈLIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹\Ù\šY\ÉËXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ù\šY\È	Ô‘SRUSHÑT’QTÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹]]IËXYÛ˜]\Ð”Ý]Kœš[\Ø\™]H	ÕÚ\™[\ÜÈÛÛÜˆ[Z[‹SÛ™Hš[\‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹]]KXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\•]PÛÛÜˆ	ÈÌŒMÌ˜IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹]]K]ÙZYÚ	ËXYÛ˜]\Ð”Ý]Kœš[\•]UÙZYÚ	Î	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹\šXÙIËXYÛ˜]\Ð”Ý]Kœš[\Ø\™šXÙH	ÉMKŽNIÊNÂˆÛÛœÝÚÔ”ÝšZÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\š[\‹\ÝšZÙIÊNÂˆYˆ
ÚÔ”ÝšZÙJHÚÔ”ÝšZÙK˜ÚXÚÙYHXYÛ˜]\Ð”Ý]Kœš[\”ÝšZÙQ[˜X›YOOH˜[ÙNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\ÝšZÙKXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\”ÝšZÙPÛÛÜˆ	ÈÌYLŽLØ‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\ÝšZÙK]XÚÉËXYÛ˜]\Ð”Ý]Kœš[\”ÝšZÙUXÚÈÏÈŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\Ù[XÝ\š[\‹\Ý\œÉËXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ý\œÈÏÈJNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\Ý\‹XÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\”Ý\ÛÛÜˆ	ÈÙNYL‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹Y\ØÛÝ[	ËXYÛ˜]\Ð”Ý]Kœš[\Ø\™\ØÛÝ[šXÙH	ÉNKŽNIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹Y\ØÛÝ[XÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\‘\ØÛÝ[ÛÛÜˆ	ÈÌŒMÌ˜IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹Y\ØÛÝ[]ÙZYÚ	ËXYÛ˜]\Ð”Ý]Kœš[\‘\ØÛÝ[ÙZYÚ	ÎL	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹\ÝØÚÉËXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝØÚÕ^	Ò[ˆÝØÚÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\ÝØÚËXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\”ÝØÚÐÛÛÜˆ	ÈÌMNÙ	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹XÝIËXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝU^	ÐYÈØ\	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XÝKXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝPÛÛÜˆ	ÈÙNYL‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹Y›\ÚZ[[œÚ]IËXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú[[œÚ]HÏÈMJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y›\ÚZ[	Ë	ÛXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú[[œÚ]HÏÈM_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹Y›\ÚY\‰ËXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú\ˆÏÈŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y›\ÚY\‰Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú\ˆÏÈŠKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙK]]IËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙU]H	ÓÜšYÚ[˜[œ˜[™Ø\šYÙH	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙK\šXÙIËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTšXÙH	ÉÎKŽNIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXØ\šYÙK\šXÙKXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTšXÙPÛÛÜˆ	ÈÌŒMÌ˜IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXØ\šYÙK\šXÙK]ÙZYÚ	ËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTšXÙUÙZYÚ	ÎL	ÊNÂˆÛÛœÝÚÐØ\ÝšZÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXØ\šYÙK\ÝšZÙIÊNÂˆYˆ
ÚÐØ\ÝšZÙJHÚÐØ\ÝšZÙK˜ÚXÚÙYHH[XYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTÝšZÙNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙK\ÝX‰ËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTÝXˆ	Ð]][XÈX[Y˜XÝ\™\ˆ[šÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙKXÝIËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙPÝH	ÐYÈØ\	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXØ\šYÙKXÝKXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙPÝPÛÛÜˆ	ÈÙŒYYŽIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›K]]IËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›U]H	ÐÛÛ\]X›HØ\šYÙH	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›K\šXÙIËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙH	ÉNKŽNIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÛÛ\]X›K\šXÙKXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙPÛÛÜˆ	ÈÌŒMÌ˜IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÛÛ\]X›K\šXÙK]ÙZYÚ	ËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙUÙZYÚ	ÎL	ÊNÂˆÛÛœÝÚÐÛÛ\ÝšZÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXÛÛ\]X›K\ÝšZÙIÊNÂˆYˆ
ÚÐÛÛ\ÝšZÙJHÚÐÛÛ\ÝšZÙK˜ÚXÚÙYHH[XYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TÝšZÙNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›K\ÝX‰ËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TÝXˆ	Ô™[Z][H\™T\H[šÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›KXÝIËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝH	ÐYÈØ\	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÛÛ\]X›KXÝKXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝPÛÛÜˆ	ÈÙNYL‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\\˜[^\ØØ[IËXYÛ˜]\Ð”Ý]Kœš[\”\˜[^ØØ[HÏÈ‹ŽJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹\\˜[^\ØØ[IË	ÊXYÛ˜]\Ð”Ý]Kœš[\”\˜[^ØØ[HÏÈ‹ŽJKÑš^Y
Š_^
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹\\˜[^Y\‰ËXYÛ˜]\Ð”Ý]Kœš[\”\˜[^\ˆÏÈ‹Ž
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹\\˜[^Y\‰Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\”\˜[^\ˆÏÈ‹Ž
KÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\ÜYY	ËXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYÏÈ‹ŒL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\ÜYY	Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYÏÈ‹ŒL
KÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœYX\ÞKXÝ\œÛÜ‹Y\‰ËXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYÏÈ‹ŒL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[YX\ÞKXÝ\œÛÜ‹Y\‰Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYÏÈ‹ŒL
KÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\]\ÙIËXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”]\ÙHÏÈŒÍJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\]\ÙIË	ÊXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”]\ÙHÏÈŒÍJKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\Ý[IËXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”Ý[H	Û˜]\˜[Ø\˜ÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\ØØ[IËXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ØØ[HÏÈL
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\ØØ[IË	ÛXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ØØ[HÏÈLIX
NÂˆÛÛœÝÝ\•\™Ù]˜YÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\œÛÜ‹]\™Ù]X˜YÙIÊNÂˆYˆ
Ý\•\™Ù]˜YÙJHÂˆYˆ
\[ÙˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]OOH	Û[X™\‰È	‰ˆ\[ÙˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]HOOH	Û[X™\‰ÊHÂˆÝ\•\™Ù]˜YÙK^ÛÛ[HÝ\ÝÛH
	ÛXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]Ñš^Y

_IK	ÛXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]KÑš^Y

_IJXÂˆH[ÙHÂˆÝ\•\™Ù]˜YÙK^ÛÛ[H	Ð]]È\™Ù]
	NKŽNHÕJIÎÂˆBˆBˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹Y^]X›\‰ËXYÛ˜]\Ð”Ý]Kœš[\‘^]›\ˆÏÈ‹ŒŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y^]X›\‰Ë	ÊXYÛ˜]\Ð”Ý]Kœš[\‘^]›\ˆÏÈ‹ŒŠKÑš^Y
J_\
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹]Ø\›‹X›[šÜÉËXYÛ˜]\Ð”Ý]Kœš[\•Ø\››[šÜÈÏÈ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹]Ø\›‹X›[šÜÉË	ÛXYÛ˜]\Ð”Ý]Kœš[\•Ø\››[šÜÈÏÈ^
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹YÛÝËXÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÐÛÛÜˆ	ÈÙ™™™™™‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XØ\™X™ÉËXYÛ˜]\Ð”Ý]Kœš[\Ø\™™ÐÛÛÜˆ	ÈÙ™™™™™‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹XÛÛÜ‰ËXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜÛÛÜˆ	ÈÌŒMÌ˜IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹YÛÝË\˜Y]\ÉËXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÔ˜Y]\ÈÏÈÍŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛÝÉË	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÔ˜Y]\ÈÏÈÍŸX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ\š[\‹XØ\™\˜Y]\ÉËXYÛ˜]\Ð”Ý]Kœš[\Ø\™˜Y]\ÈÏÈMŠNÂ‚ˆËÈÞ[˜ÈØÙ[™HÈÜ[›š[™ÈÛØ™H	ˆØ]žK]ËQ›]XY[™HÛÛ›ÛÂˆÛÛœÝÚÑÛØ™HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKYÛØ™IÊNÂˆYˆ
ÚÑÛØ™JHÚÑÛØ™K˜ÚXÚÙYHXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YOOH˜[ÙNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]YÛØ™K]^	ËXYÛ˜]\Ð”Ý]K™ÛØ™RXY[™H	Ñ“ÔˆSSÔÕ“ÕS‘Ë‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœYÛØ™K\Ü[‹\ÜYY	ËXYÛ˜]\Ð”Ý]K™ÛØ™TÜ[”ÜYYÏÈN
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[YÛØ™K\Ü[‰Ë	ÛXYÛ˜]\Ð”Ý]K™ÛØ™TÜ[”ÜYYÏÈNp¬ÜØ
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœYÛØ™K\Ü[‹Y\‰ËXYÛ˜]\Ð”Ý]K™ÛØ™TÜ[‘\ˆ	ØÝÉÊNÂ‚ˆËÈÞ[˜ÈØÙ[™HˆÈÈÛÛ›ÛÈœ›ÛHÚ\™YÝ]BˆÙ]˜[
	ÛXYÛ˜]\ËXœ[KZ[‹X[š[IËXYÛ˜]\Ð”Ý]K›R[[š[JNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[K[Ý]X[š[IËXYÛ˜]\Ð”Ý]K›SÝ][š[JNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[KZ[‹][YIËXYÛ˜]\Ð”Ý]K›R[•[YJNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[K[Ý]][YIËXYÛ˜]\Ð”Ý]K›SÝ][YJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[KZ[‰Ë	ÛXYÛ˜]\Ð”Ý]K›R[•[YKÑš^Y
Š_\Ø
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[K[Ý]	Ë	ÛXYÛ˜]\Ð”Ý]K›SÝ][YKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[KYÛÝËXÛÛÜ‰ËXYÛ˜]\Ð”Ý]K›QÛÝÐÛÛÜŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[KYÛÝËZ[[œÚ]IËXYÛ˜]\Ð”Ý]K›QÛÝÒ[[œÚ]JNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[KYÛÝÉË	ÛXYÛ˜]\Ð”Ý]K›QÛÝÒ[[œÚ]_IX
NÂ‚ˆÙ]˜[
	ÛXYÛ˜]\ËXœ[‹Z[‹X[š[IËXYÛ˜]\Ð”Ý]K›’[[š[JNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[‹[Ý]X[š[IËXYÛ˜]\Ð”Ý]K›“Ý][š[JNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[‹Z[‹][YIËXYÛ˜]\Ð”Ý]K›’[•[YJNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[‹[Ý]][YIËXYÛ˜]\Ð”Ý]K›“Ý][YJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[‹Z[‰Ë	ÛXYÛ˜]\Ð”Ý]K›’[•[YKÑš^Y
Š_\Ø
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[‹[Ý]	Ë	ÛXYÛ˜]\Ð”Ý]K›“Ý][YKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[‹YÛÝËXÛÛÜ‰ËXYÛ˜]\Ð”Ý]K›‘ÛÝÐÛÛÜŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœ[‹YÛÝËZ[[œÚ]IËXYÛ˜]\Ð”Ý]K›‘ÛÝÒ[[œÚ]JNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[[‹YÛÝÉË	ÛXYÛ˜]\Ð”Ý]K›‘ÛÝÒ[[œÚ]_IX
NÂ‚ˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]ZXY[™IËXYÛ˜]\Ð”Ý]KšXY[™JNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœZ[œ]\ÝX˜Ø\[Û‰ËXYÛ˜]\Ð”Ý]KœÝX˜Ø\[ÛŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœX™ËY˜YK][YIËXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[X™ËY˜YIË˜YH	ÛXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YKÑš^Y
Š_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœX˜XÚÙ›ÜXÛÛÜ‰ËXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœX˜XÚÙ›ÜXÛÛÜ‹\]ZXÚÉËXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜŠNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœX˜XÚÙ›Ü\Ü™XY	ËXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÜ™XY
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[X˜XÚÙ›Ü\Ü™XY	Ë	ÛXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÜ™XYIX
NÂ‚ˆÛÛœÝÚÐÛÝ[\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXÛÝ[\‰ÊNÂˆYˆ
ÚÐÛÝ[\ŠHÚÐÛÝ[\‹˜ÚXÚÙYHXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ŽÂ‚ˆÙ]
	ÛXYÛ˜]\ËXœ[X™[^Œ‰Ë]K›SX™[
NÂˆÙ]
	ÛXYÛ˜]\ËXœ[X™[^ŒÉË]K›“X™[
NÂˆÙ]
	ÛXYÛ˜]\ËXœ[X™[^Œ	Ë]KžŒX™[
NÂˆÙ]
	ÛXYÛ˜]\ËXœXØ\™]]K[IËÙ^HOOH	Ü›ÛÛWÜÜ]Û‰ÈÈ	ÐÝ]Ý]H
\ÚÈÝ^JH[Ý[Û‰Èˆ	ÐÝ]Ý]H
YÚ[ÝY]JH[Ý[Û‰ÊNÂ‚ˆËÈš\ÝX[XÝ]™HÝ]H›ÜˆØ\™ËÜ›ÝÜÈ˜\ÙYÛˆÙ[XÝY[Ù[\ˆØÙ[™BˆÛÛœÝØ\™ÙÛÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™[ÙÛËXÛÛ›ÛÉÊNÂˆYˆ
Ø\™ÙÛÊHØ\™ÙÛËœÝ[K›ÜXÚ]HHXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YÈ	ÌIÈˆ	ÌIÎÂˆÛÛœÝ›ÝÖHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÝË^	ÊNÂˆYˆ
›ÝÖ
H›ÝÖœÝ[K›ÜXÚ]HHXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YÈ	ÌIÈˆ	ÌIÎÂˆÛÛœÝ›ÝÖHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÝË^IÊNÂˆYˆ
›ÝÖJH›ÝÖKœÝ[K›ÜXÚ]HH
XYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›Y	‰ˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›Y
HÈ	ÌIÈˆ	ÌIÎÂ‚ˆÛÛœÝØ\™HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™[KXÛÛ›ÛÉÊNÂˆYˆ
Ø\™JHØ\™KœÝ[K›ÜXÚ]HHXYÛ˜]\Ð”Ý]K›Q[˜X›YÈ	ÌIÈˆ	ÌIÎÂˆÛÛœÝ›ÝÖŒˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÝË^Œ‰ÊNÂˆYˆ
›ÝÖŒŠH›ÝÖŒ‹œÝ[K›ÜXÚ]HHXYÛ˜]\Ð”Ý]K›Q[˜X›YÈ	ÌIÈˆ	ÌIÎÂ‚ˆÛÛœÝØ\™ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™[‹XÛÛ›ÛÉÊNÂˆYˆ
Ø\™ŠHØ\™‹œÝ[K›ÜXÚ]HHXYÛ˜]\Ð”Ý]K›‘[˜X›YÈ	ÌIÈˆ	ÌIÎÂˆÛÛœÝ›ÝÖŒÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÝË^ŒÉÊNÂˆYˆ
›ÝÖŒÊH›ÝÖŒËœÝ[K›ÜXÚ]HHXYÛ˜]\Ð”Ý]K›‘[˜X›YÈ	ÌIÈˆ	ÌIÎÂŸB‚‹ËÈ˜XÚÈÝ\ÝÛH\Ù\ˆÚ[ÝY]HT“ÛÈÝÚ]Ú[™ÈÈ›ÛÛWÜÜ]Ûˆ[™˜XÚÈ™\Ù\™\È\Ù\ˆ\ØYÂ›]ØÝ\ÝÛTÚ[ÝY]SU\›H	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂ‚™[˜Ý[Ûˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]JÙ^JHÂˆÛÛœÝ]HHPQÓUT×Ð”Ô‘TÑUÖÜÙ^WNÂˆYˆ
\]JH™]\›ŽÂˆÛÛœÝ™]”™\Ù]HXYÛ˜]\Ð”Ý]Kœ™\Ù]ÂˆYˆ
™]”™\Ù]OOH	Ü›ÛÛWÜÜ]Û‰È	‰ˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›	‰ˆ[XYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›š[˜ÛY\Ê	Û\ÜÙÝ^WØÝ]Ý]	ÊJHÂˆØÝ\ÝÛTÚ[ÝY]SU\›HXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›ÂˆB‚ˆXYÛ˜]\Ð”Ý]Kœ™\Ù]HÙ^NÂˆXYÛ˜]\Ð”Ý]K™\˜][ÛˆH]K™\˜][Ûˆ‹ŒÂ‚ˆËÈÙÙÛHÚXÚØÙ[™H[Ù[\È\™HXÝ]™HÒUÕUÝ™\Üš][™ÈÚ\™Y\Ù\ˆÝ\ÝÛZ^˜][ÛœÈBˆYˆ
Ù^HOOH	Ù[ÜÝÜžWÙ›ÝÉÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆHYNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HØÝ\ÝÛTÚ[ÝY]SU\›	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂˆH[ÙHYˆ
Ù^HOOH	Øœ˜[™ÝØ]žWÚ[›ÉÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HØÝ\ÝÛTÚ[ÝY]SU\›	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂˆH[ÙHYˆ
Ù^HOOH	Ü›ÙXÝ×Ý[™\›	ÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HØÝ\ÝÛTÚ[ÝY]SU\›	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂˆH[ÙHYˆ
Ù^HOOH	ÙÛØ™WÝØ]žWÛ›Ý[™ÉÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HØÝ\ÝÛTÚ[ÝY]SU\›	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂˆH[ÙHYˆ
Ù^HOOH	Ø\XÛWØØ\]ÛÞ›ÛÛIÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HØÝ\ÝÛTÚ[ÝY]SU\›	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂˆH[ÙHYˆ
Ù^HOOH	ÙX[ÜÚ[ÝY]IÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆHYNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HØÝ\ÝÛTÚ[ÝY]SU\›	ËÜÚ[ÝY]WÜÝ[™[™×ÜÛ™Kœ™ÉÎÂˆH[ÙHYˆ
Ù^HOOH	Üš[\—ÙÛ]ÚØØ\™	ÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆH˜[ÙNÂˆH[ÙHYˆ
Ù^HOOH	Ü›ÛÛWÜÜ]Û‰ÊHÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›H‹Ü›ÛÛWÙ[\WÜ]Kœ™ÈŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆH˜[ÙNÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›H‹Û\ÜÙÝ^WØÝ]Ý]œ™ÈŽÂˆB‚ˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂŸB‚™[˜Ý[ÛˆÜ[“XYÛ˜]\Ô\\›Y\š[ÝZ]J[š]X[™\Ù]Ù^JHÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\Ë\\\‹X›Y\š[\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆØYXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
NÂˆÛÛœÝ\™Ù]™\Ù]H
\[Ùˆ[š]X[™\Ù]Ù^HOOH	ÜÝš[™ÉÈ	‰ˆPQÓUT×Ð”Ô‘TÑUÖÚ[š]X[™\Ù]Ù^WJBˆÈ[š]X[™\Ù]Ù^Bˆˆ
XYÛ˜]\Ð”Ý]Kœ™\Ù]	Ù[ÜÝÜžWÙ›ÝÉÊNÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]J\™Ù]™\Ù]
NÂ‚ˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈHYNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\H[ÂˆYˆ
XYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð”ÛÜ
NÂ‚ˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆYˆ
\™Ù]™\Ù]OOH	Üš[\—ÙÛ]ÚØØ\™	ÊHÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	Üš[\—Ú\›ÉË˜[ÙJNÂˆH[ÙHYˆ
\™Ù]™\Ù]OOH	ÙX[ÜÚ[ÝY]IÈ\™Ù]™\Ù]OOH	Ü›ÛÛWÜÜ]Û‰ÊHÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŒ‰Ë˜[ÙJNÂˆH[ÙHÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	Þ	Ë˜[ÙJNÂˆBŸB‚™[˜Ý[ÛˆÛÜÙSXYÛ˜]\Ô\\›Y\š[ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\Ë\\\‹X›Y\š[\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈH˜[ÙNÂˆYSXYÛ˜]\Ð”^Y\”]X[]T™]šY]Ê
NÂˆYˆ
XYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRYH[ÂˆBŸB‚™[˜Ý[ÛˆÙ]Ù[XÝYXYÛ˜]\Ð”Ý\ÝÛTÚ\J
HÂˆYˆ
P\œ˜^Kš\Ð\œ˜^JXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÊH[XYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RY
H™]\›ˆ[Âˆ™]\›ˆXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\Ë™š[™

ÊHOˆËšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RY
H[ÂŸB‚™[˜Ý[ÛˆYXYÛ˜]\Ð”Ý\ÝÛTÚ\PØ\™
Ú\U\JHÂˆYˆ
P\œ˜^Kš\Ð\œ˜^JXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÊJHÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÈH×NÂˆBˆÛÛœÝYHXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\Ë›[™Ý
ÈNÂˆÛÛœÝY˜][ÐžU\HHÂˆ›Ý[™YˆÈ^ˆ	Ó‘UÈÑ‘‘TˆÐT‘	Ë™ÐÛÛÜŽˆ	ÈÙ™™™™™‰Ë^ÛÛÜŽˆ	ÈÌLLNÉË›Ü™\ÛÛÜŽˆ	ÈÙNYL‰ËÚYˆŒ‹ZYÚˆLK›ÛÚ^™NˆLˆKˆ[ˆÈ^ˆ	ÓSRUQPS8 (ˆ	HÑ‘‰Ë™ÐÛÛÜŽˆ	ÈÙŽMÌÌM‰Ë^ÛÛÜŽˆ	ÈÙ™™™™™‰Ë›Ü™\ÛÛÜŽˆ	ÈÙ˜˜™Œ	ËÚYˆZYÚˆ›ÛÚ^™NˆLHKˆÚ\˜ÛNˆÈ^ˆ	Ó‘UÈIË™ÐÛÛÜŽˆ	ÈÙY	Ë^ÛÛÜŽˆ	ÈÙ™™™™™‰Ë›Ü™\ÛÛÜŽˆ	ÈÙ˜ØMXMIËÚYˆLKZYÚˆNK›ÛÚ^™NˆLÈKˆ^YÛÛŽˆÈ^ˆ	Ô“È‘T’Q’QQ	Ë™ÐÛÛÜŽˆ	ÈÍ™MIË^ÛÛÜŽˆ	ÈÙ™™™™™‰Ë›Ü™\ÛÛÜŽˆ	ÈØMX˜ÉËÚYˆNZYÚˆMK›ÛÚ^™NˆLHKˆX[[Û™ˆÈ^ˆ	Õ’T	Ë™ÐÛÛÜŽˆ	ÈÌXMYNIË^ÛÛÜŽˆ	ÈÙ™™™™™‰Ë›Ü™\ÛÛÜŽˆ	ÈÍÙÙ˜ÉËÚYˆMZYÚˆŒ‹›ÛÚ^™NˆLˆKˆÝ\˜\œÝˆÈ^ˆ	ÒÕPSIË™ÐÛÛÜŽˆ	ÈÙXXŒÌ	Ë^ÛÛÜŽˆ	ÈÌLLNÉË›Ü™\ÛÛÜŽˆ	ÈÙ™YŒIËÚYˆM‹ZYÚˆK›ÛÚ^™NˆLˆKˆØ[Ý]ˆÈ^ˆ	ÓÓÒÈT‘HIË™ÐÛÛÜŽˆ	ÈÌLŽNIË^ÛÛÜŽˆ	ÈÙ™™™™™‰Ë›Ü™\ÛÛÜŽˆ	ÈÍ™YMØÉËÚYˆŒZYÚˆLË›ÛÚ^™NˆLˆKˆNÂˆÛÛœÝÙ™ÈHY˜][ÐžU\VÜÚ\U\WHY˜][ÐžU\Kœ›Ý[™YÂˆÛÛœÝYHÚ\WÉÑ]K››ÝÊ
_WÉÚYXÂˆÛÛœÝ™]ÔÚ\HHÂˆYˆ\NˆÚ\U\H	Ü›Ý[™Y	Ëˆ^ˆÙ™Ë^ˆˆX]›Z[ŠÌ‹Mˆ
È

YHJH
ˆ
H	HLŠKˆNˆX]›Z[ŠÌ‹N
È

YHJH
ˆÊH	HŠKˆÚYˆÙ™ËÚYˆZYÚˆÙ™ËšZYÚˆ™ÐÛÛÜŽˆÙ™Ë˜™ÐÛÛÜ‹ˆ^ÛÛÜŽˆÙ™Ë^ÛÛÜ‹ˆ›Ü™\ÛÛÜŽˆÙ™Ë˜›Ü™\ÛÛÜ‹ˆ›ÛÚ^™NˆÙ™Ë™›ÛÚ^™Kˆ›ÛˆYKˆÝšZÙ]›ÝYÚˆ˜[ÙKˆ[XYÙU\›ˆ	ÉËˆ[\[š[Nˆ	ÜÜÞ›ÛÛIËˆÛÜ[š[Nˆ	Ù›Ø]	Ëˆ^][š[Nˆ	Ù˜YWÜØØ[IËˆÝ\[YNˆKKˆ[™[YNˆNŒˆÜYYˆKŒˆNÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\Ëœ\Ú
™]ÔÚ\JNÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYHYÂˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂŸB‚™[˜Ý[ÛˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
HÂˆÛÛœÝ\Ý[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\\Ë[\Ý	ÊNÂˆÛÛœÝÛÝ[[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\\ËXÛÝ[	ÊNÂˆÛÛœÝY]Ü‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\KYY]Ü‰ÊNÂˆÛÛœÝÚ\\ÈH\œ˜^Kš\Ð\œ˜^JXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÊHÈXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\Èˆ×NÂˆYˆ
ÛÝ[[
HÛÝ[[^ÛÛ[H	ÜÚ\\Ë›[™ÝHXÝ]™XÂˆYˆ
[\Ý[
H™]\›ŽÂ‚ˆYˆ
Ú\\Ë›[™ÝOOH
HÂˆ\Ý[š[›™\’SH]ˆÝ[OH™›Û\Ú^™Nˆ\ÈÛÛÜŽˆÍÍŽÈ^X[YÛŽˆÙ[\ŽÈY[™ÎˆœÈ›Ü™\Žˆ\\ÚY™Ø˜JMMŒËNŒN
NÈ›Ü™\‹\˜Y]\ÎˆœÈÛXÚÈ[žHÚ\HX›Ý™HÈ›Ü[ˆ[š[X]YÚ\HØ\™ÛÈHÝYÙKÙ]˜ÂˆYˆ
Y]Ü‘[
HY]Ü‘[œÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆB‚ˆYˆ
[XYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RY\Ú\\ËœÛÛYJ
ÊHOˆËšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RY
JHÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYHÚ\\ÖÜÚ\\Ë›[™ÝHWKšYÂˆB‚ˆ\Ý[š[›™\’SHÚ\\Ë›X\

ËY
HOˆÂˆÛÛœÝ\ÔÙ[HËšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYÂˆ™]\›ˆ]Ûˆ\OH˜]Ûˆˆ]KXÝ\ÝÛK\Ú\K\Ù[XÝH‰ÜËšYHˆÝ[OH™\Ü^N™›^È[YÛ‹Z][\Î˜Ù[\ŽÈ\ÝYžKXÛÛ[œÜXÙKX™]ÙY[ŽÈÚYŒL	NÈY[™Î\È›Ü™\‹\˜Y]\ÎœÈ›Ü™\ŽŒ\ÛÛY	Ú\ÔÙ[È	Ü™Ø˜JMËLÎKLÍJIÈˆ	Ü™Ø˜JMMŒËNŒŠIßNÈ˜XÚÙÜ›Ý[™‰Ú\ÔÙ[È	Ü™Ø˜JLÎKL‹‹ŒŒŠIÈˆ	Ü™Ø˜JMKŒË‹JIßNÈÛÛÜŽˆÙŽ˜Y˜ÎÈ›Û\Ú^™NŒLÈ›Û]ÙZYÚÌÈÝ\œÛÜŽœÚ[\ŽÈ^X[YÛŽ›YÈ‚ˆÜ[ˆÝ[OH™\Ü^N™›^È[YÛ‹Z][\Î˜Ù[\ŽÈØ\œÈÝ™\™›ÝÎšY[ŽÈ^[Ý™\™›ÝÎ™[\Ú\ÎÈÚ]K\ÜXÙN››ÝÜ˜\È‚ˆÜ[ˆÝ[OHÚYŒLÈZYÚŒLÈ›Ü™\‹\˜Y]\ÎŒÜÈ˜XÚÙÜ›Ý[™‰ÜË˜™ÐÛÛÜŸNÈ›Ü™\ŽŒ\ÛÛY	ÜË˜›Ü™\ÛÛÜŸNÈ\Ü^Nš[›[™KX›ØÚÎÈ›^\Úš[šÎŒÈÜÜ[‚ˆÜ[ˆÉÚY
È_H	ÊË\H	Ü›Ý[™Y	ÊKÕ\\Ø\ÙJ
_H8 %	ÊË^	ÔÚ\IÊKœÛXÙJN
_OÜÜ[‚ˆÜÜ[‚ˆÜ[ˆÝ[OH™›Û\Ú^™NŽ\ÈÛÛÜŽˆØÍY™È›ÛY˜[Z[N›[Û›ÜÜXÙNÈ‰Ó[X™\ŠËœÝ\[YH
KÑš^Y
J_\ø $ÉÓ[X™\ŠË™[™[YHN
KÑš^Y
J_\ÏÜÜ[‚ˆØ]Û˜ÂˆJKš›Ú[Š	ÉÊNÂ‚ˆ\Ý[œ]Y\žTÙ[XÝÜ[
	ÖÙ]KXÝ\ÝÛK\Ú\K\Ù[XÝIÊK™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYH‹™Ù]]šX]J	Ù]KXÝ\ÝÛK\Ú\K\Ù[XÝ	ÊNÂˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆJNÂ‚ˆÛÛœÝÙ[HÙ]Ù[XÝYXYÛ˜]\Ð”Ý\ÝÛTÚ\J
NÂˆYˆ
\Ù[YY]Ü‘[
H™]\›ŽÂˆY]Ü‘[œÝ[K™\Ü^HH	Ø›ØÚÉÎÂ‚ˆÛÛœÝÙ]˜[H
YŠHOˆÂˆÛÛœÝ[HØÝ[Y[™Ù][[Y[žRY
Y
NÂˆYˆ
[
H[˜[YHHŽÂˆNÂˆÛÛœÝÙ]H
Y
HOˆÂˆÛÛœÝ[HØÝ[Y[™Ù][[Y[žRY
Y
NÂˆYˆ
[
H[^ÛÛ[HÂˆNÂ‚ˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜË]\IËÙ[\H	Ü›Ý[™Y	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜË]^	ËÙ[^	ÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËX™ÉËÙ[˜™ÐÛÛÜˆ	ÈÙ™™™™™‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËXÛÛÜ‰ËÙ[^ÛÛÜˆ	ÈÌLLNÉÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËX›Ü™\‰ËÙ[˜›Ü™\ÛÛÜˆ	ÈÙNYL‰ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜË]ÉËÙ[ÚYÏÈŒŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XÜË]ÉË	ÜÙ[ÚYÏÈŒŸIX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËZ	ËÙ[šZYÚÏÈLJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XÜËZ	Ë	ÜÙ[šZYÚÏÈL_IX
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËYœÉËÙ[™›ÛÚ^™HÏÈLŠNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XÜËYœÉË	ÜÙ[™›ÛÚ^™HÏÈLŸ\
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËY[\‰ËÙ[™[\[š[H	ÜÜÞ›ÛÛIÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜË[ÛÜ	ËÙ[›ÛÜ[š[H	Ù›Ø]	ÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËY^]	ËÙ[™^][š[H	Ù˜YWÜØØ[IÊNÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜË\Ý\	ËÙ[œÝ\[YHÏÈKJNÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XÜË\Ý\	Ë	Ó[X™\ŠÙ[œÝ\[YHÏÈKJKÑš^Y
J_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜËY[™	ËÙ[™[™[YHÏÈNŒ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XÜËY[™	Ë	Ó[X™\ŠÙ[™[™[YHÏÈNŒ
KÑš^Y
J_\Ø
NÂˆÙ]˜[
	ÛXYÛ˜]\ËXœXÜË\ÜYY	ËÙ[œÜYYÏÈKŒ
NÂˆÙ]
	ÛXYÛ˜]\ËXœ]˜[XÜË\ÜYY	Ë	Ó[X™\ŠÙ[œÜYYÏÈKŒ
KÑš^Y
J_^
NÂ‚ˆÛÛœÝÝšZÙPˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœXÜË\ÝšZÙIÊNÂˆYˆ
ÝšZÙPŠHÂˆÝšZÙP‹œÝ[K˜˜XÚÙÜ›Ý[™HÙ[œÝšZÙ]›ÝYÚÈ	Ü™Ø˜JŒÎKŽŽŒÌŠIÈˆ	Ü™Ø˜JMKŒË‹Ž
IÎÂˆÝšZÙP‹œÝ[K˜›Ü™\ÛÛÜˆHÙ[œÝšZÙ]›ÝYÚÈ	ÈÙŽÌMÌIÈˆ	Ü™Ø˜JMMŒËNŒÊIÎÂˆBˆÛÛœÝ›ÛˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœXÜËX›Û	ÊNÂˆYˆ
›ÛŠHÂˆ›Û‹œÝ[K˜˜XÚÙÜ›Ý[™HÙ[˜›ÛOOH˜[ÙHÈ	Ü™Ø˜JLÎKL‹‹ŒÌŠIÈˆ	Ü™Ø˜JMKŒË‹Ž
IÎÂˆ›Û‹œÝ[K˜›Ü™\ÛÛÜˆHÙ[˜›ÛOOH˜[ÙHÈ	ÈØMÎ™˜IÈˆ	Ü™Ø˜JMMŒËNŒÊIÎÂˆBŸB‚™[˜Ý[Ûˆ™[™\“XYÛ˜]\Ð”Ý\ÝÛTÚ\\ÓÛ”ÝYÙJ
HÂˆÛÛœÝÝYÙPÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\\Ë\ÝYÙIÊNÂˆYˆ
\ÝYÙPÛÛZ[™\ŠH™]\›ŽÂˆÛÛœÝÚ\\ÈH\œ˜^Kš\Ð\œ˜^JXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÊHÈXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\Èˆ×NÂˆYˆ
Ú\\Ë›[™ÝOOH
HÂˆÝYÙPÛÛZ[™\‹š[›™\’SH	ÉÎÂˆ™]\›ŽÂˆB‚ˆËÈ[œÝ\™HÓH›Ù\ÈX]ÚÚ\\È\œ˜^BˆÛÛœÝ^\Ý[™ÒYÈH™]ÈÙ]
\œ˜^K™œ›ÛJÝYÙPÛÛZ[™\‹˜Ú[™[ŠK›X\

[
HOˆ[™Ù]]šX]J	Ù]KXÝ\ÝÛK\Ú\KZY	ÊJJNÂˆÛÛœÝ\™Ù]YÈH™]ÈÙ]
Ú\\Ë›X\

ÊHOˆËšY
JNÂˆYˆ
^\Ý[™ÒYËœÚ^™HOOH\™Ù]YËœÚ^™HÚ\\ËœÛÛYJ
ÊHOˆY^\Ý[™ÒYËš\ÊËšY
JJHÂˆÝYÙPÛÛZ[™\‹š[›™\’SHÚ\\Ë›X\

ÊHOˆˆ]ˆ]KXÝ\ÝÛK\Ú\KZYH‰ÜËšYHˆÝ[OHœÜÚ][ÛŽ˜XœÛÛ]NÈÚ[\‹Y]™[Î˜]]ÎÈÝ\œÛÜŽ™Ü˜XŽÈ\Ù\‹\Ù[XÝ››Û™NÈ\Ü^N™›^È[YÛ‹Z][\Î˜Ù[\ŽÈ\ÝYžKXÛÛ[˜Ù[\ŽÈØ\œÈY[™ÎœLÈ›Þ\Ú^š[™Î˜›Ü™\‹X›ÞÈ^X[YÛŽ˜Ù[\ŽÈÚ[XÚ[™ÙN˜[œÙ›Ü›KÜXÚ]Kš[\ŽÈ‚ˆ[YÈ]KXÜËZ[YÈÝ[OH™\Ü^N››Û™NÈÚYŒÈZYÚŒÈØš™XÝYš]˜ÛÛZ[ŽÈ›Ü™\‹\˜Y]\ÎÈ›^\Úš[šÎŒÈˆ[HˆˆÏ‚ˆÜ[ˆ]KXÜË]Ý[OH›[™KZZYÚŒKŒMNÈ]\‹\ÜXÚ[™ÎŒŒY[NÈÛÜ™Xœ™XZÎ˜œ™XZË]ÛÜ™ÈÜÜ[‚ˆÙ]‚ˆ
Kš›Ú[Š	ÉÊNÂ‚ˆ\œ˜^K™œ›ÛJÝYÙPÛÛZ[™\‹˜Ú[™[ŠK™›Ü‘XXÚ

[
HOˆÂˆ[˜Y]™[\Ý[™\Š	ÜÚ[\™ÝÛ‰Ë
JHOˆÂˆYˆ
XYÛ˜]\Ð”Ý]Kš\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]
H™]\›ŽÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝYH[™Ù]]šX]J	Ù]KXÝ\ÝÛK\Ú\KZY	ÊNÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYHYÂˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆÛÛœÝÚ\SØšˆHÙ]Ù[XÝYXYÛ˜]\Ð”Ý\ÝÛTÚ\J
NÂˆÛÛœÝÝYÙQ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝYÙIÊNÂˆYˆ
\Ú\SØšˆ\ÝYÙQ[
H™]\›ŽÂˆÛÛœÝ™XÝHÝYÙQ[™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝÝ\HK˜ÛY[ÂˆÛÛœÝÝ\HHK˜ÛY[NÂˆÛÛœÝÜšYÖHÚ\SØš‹žŒÂˆÛÛœÝÜšYÖHHÚ\SØš‹žHŒÂˆ[œÝ[K˜Ý\œÛÜˆH	ÙÜ˜X˜š[™ÉÎÂ‚ˆÛÛœÝÛ“[Ý™HH
YJHOˆÂˆÛÛœÝÝH

YK˜ÛY[HÝ\
HÈX]›X^
K™XÝÚY
JH
ˆLÂˆÛÛœÝTÝH

YK˜ÛY[HHÝ\JHÈX]›X^
K™XÝšZYÚ
JH
ˆLÂˆÚ\SØš‹žHX]›X^
X]›Z[ŠL‹ÜšYÖ
ÈÝ
JNÂˆÚ\SØš‹žHHX]›X^
X]›Z[ŠL‹ÜšYÖH
ÈTÝ
JNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆÛÛœÝÛ•\H

HOˆÂˆ[œÝ[K˜Ý\œÛÜˆH	ÙÜ˜X‰ÎÂˆÚ[™ÝËœ™[[Ý™Q]™[\Ý[™\Š	ÜÚ[\›[Ý™IËÛ“[Ý™JNÂˆÚ[™ÝËœ™[[Ý™Q]™[\Ý[™\Š	ÜÚ[\\	ËÛ•\
NÂˆNÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÜÚ[\›[Ý™IËÛ“[Ý™JNÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÜÚ[\\	ËÛ•\
NÂˆJNÂˆJNÂˆB‚ˆÛÛœÝÛ\]ÈHÂˆ›Ý[™Yˆ	Û›Û™IËˆ[ˆ	Û›Û™IËˆÚ\˜ÛNˆ	ØÚ\˜ÛJL	H]L	HL	JIËˆ^YÛÛŽˆ	ÜÛYÛÛŠIH	KÍIH	KL	HL	KÍIHL	KIHL	K	HL	JIËˆX[[Û™ˆ	ÜÛYÛÛŠL	H	KL	HL	KL	HL	K	HL	JIËˆÝ\˜\œÝˆ	ÜÛYÛÛŠL	H	KŒÉHM	K‰H‰K	HIKL	HÍIKL	HL‰KN	HÌ	K	HÍÉKÍIHM‰KMÉH	KÉHN	KÌ‰H‰KL‰H‰KM‰HÉK‰HLÉKMIHÎ	KL	HNIKŽIHŒIJIËˆØ[Ý]ˆ	ÜÛYÛÛŠ	H	KL	H	KL	HÍ‰KŒ‰HÍ‰K	HL	K	HÍ‰K	HÍ‰JIËˆNÂ‚ˆÚ\\Ë™›Ü‘XXÚ

ÊHOˆÂˆÛÛœÝ[HÝYÙPÛÛZ[™\‹œ]Y\žTÙ[XÝÜŠÙ]KXÝ\ÝÛK\Ú\KZYH‰ÜËšYH—X
NÂˆYˆ
Y[
H™]\›ŽÂˆÛÛœÝÝ\H[X™\ŠËœÝ\[YHÏÈKJNÂˆÛÛœÝ[™H[X™\ŠË™[™[YHÏÈNŒ
NÂˆYˆ
Ý\ˆ[™
HÂˆ[œÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆBˆ[œÝ[K™\Ü^HH	Ù›^	ÎÂˆ[œÝ[K›YH	ÜËžÏÈŒIXÂˆ[œÝ[KÜH	ÜËžHÏÈŒIXÂˆ[œÝ[KÚYH	ÜËÚYÏÈŒŸIXÂˆ[œÝ[KšZYÚH	ÜËšZYÚÏÈL_IXÂˆ[œÝ[K˜˜XÚÙÜ›Ý[™HË˜™ÐÛÛÜˆ	ÈÙ™™™™™‰ÎÂˆ[œÝ[K˜ÛÛÜˆHË^ÛÛÜˆ	ÈÌLLNÉÎÂˆ[œÝ[K˜›Ü™\ˆHœÛÛY	ÜË˜›Ü™\ÛÛÜˆ	ÈÙNYL‰ßXÂˆ[œÝ[K˜›Ü™\”˜Y]\ÈHË\HOOH	Ü[	ÈÈ	ÎNN\	Èˆ
Ë\HOOH	Ü›Ý[™Y	ÈÈ	ÌLœ	Èˆ	Ì	ÊNÂˆ[œÝ[K˜Û\]HÛ\]ÖÜË\WH	Û›Û™IÎÂˆÛÛœÝ\ÔÙ[HËšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYÂˆ[œÝ[K˜›ÞÚYÝÈH\ÔÙ[ˆÈœØMÎ™˜KLœœ™Ø˜JŒÍJXˆˆL™Ø˜JŒŽ
XÂ‚ˆÛÛœÝ[H[œ]Y\žTÙ[XÝÜŠ	ÖÙ]KXÜË]IÊNÂˆYˆ
[
HÂˆ[^ÛÛ[HË^	ÉÎÂˆ[œÝ[K™›ÛÚ^™HH	ÜË™›ÛÚ^™HÏÈLŸ\Âˆ[œÝ[K™›ÛÙZYÚHË˜›ÛOOH˜[ÙHÈ	Î	Èˆ	ÍL	ÎÂˆ[œÝ[K^XÛÜ˜][ÛˆHËœÝšZÙ]›ÝYÚÈ	Û[™K]›ÝYÚÙYœ	Èˆ	Û›Û™IÎÂˆBˆÛÛœÝ[YÑ[H[œ]Y\žTÙ[XÝÜŠ	ÖÙ]KXÜËZ[Y×IÊNÂˆYˆ
[YÑ[
HÂˆYˆ
Ëš[XYÙU\›
HÂˆ[YÑ[œÜ˜ÈHËš[XYÙU\›Âˆ[YÑ[œÝ[K™\Ü^HH	Ø›ØÚÉÎÂˆH[ÙHÂˆ[YÑ[œÝ[K™\Ü^HH	Û›Û™IÎÂˆBˆB‚ˆËÈ[˜[˜ÙKÛÜ[™^][š[X][ÛœÂˆÛÛœÝÜHX]›X^
Œ‹[X™\ŠËœÜYYÏÈKŒ
JNÂˆÛÛœÝ[\‘\ˆHHÈÜÂˆÛÛœÝ^]\ˆHÈÜÂˆÛÛœÝQ[\ˆHX]›X^
X]›Z[ŠK
HÝ\
HÈ[\‘\ŠJNÂˆÛÛœÝQ^]HX]›X^
X]›Z[ŠK
H
[™H^]\ŠJHÈ^]\ŠJNÂ‚ˆ]ÜXÚ]HHNÂˆ]HÂˆ]HHÂˆ]ØØ[HHNÂˆ]›ÝHÂˆ]›\”HÂ‚ˆYˆ
Q[\ˆJHÂˆÛÛœÝX\ÙSÝ]˜XÚÈHH
ÈKŽH
ˆX]œÝÊQ[\ˆHKÊH
ÈŽH
ˆX]œÝÊQ[\ˆHKŠNÂˆÛÛœÝX\ÙSÝ]HHHX]œÝÊHHQ[\‹ÊNÂˆÜXÚ]HHX\ÙSÝ]ÂˆYˆ
Ë™[\[š[HOOH	ÜÜÞ›ÛÛIÊHÂˆØØ[HH
Èˆ
ˆX\ÙSÝ]˜XÚÎÂˆH[ÙHYˆ
Ë™[\[š[HOOH	ÜÛYWÝ\	ÊHÂˆHH
HHX\ÙSÝ]
H
ˆŽÂˆH[ÙHYˆ
Ë™[\[š[HOOH	ÜÛYWÛY	ÊHÂˆHJHHX\ÙSÝ]
H
ˆÍŽÂˆH[ÙHYˆ
Ë™[\[š[HOOH	Ù›\ÌÙ	ÊHÂˆØØ[HHˆ
È
ˆX\ÙSÝ]Âˆ›ÝH
HHX\ÙSÝ]
H
ˆLNÂˆH[ÙHYˆ
Ë™[\[š[HOOH	Ù˜YWØ›\‰ÊHÂˆ›\”H
HHX\ÙSÝ]
H
ˆÂˆBˆB‚ˆËÈÛÛ[[Ý\ÈYHÛÜˆÛÛœÝÛÜH
HÝ\
H
ˆÜÂˆYˆ
Ë›ÛÜ[š[HOOH	Ù›Ø]	ÊHÂˆH
ÏHX]œÚ[ŠÛÜ
ˆËŒŠH
ˆNÂˆH[ÙHYˆ
Ë›ÛÜ[š[HOOH	Ü[ÙIÊHÂˆØØ[H
HH
ÈX]œÚ[ŠÛÜ
ˆJH
ˆŒMNÂˆH[ÙHYˆ
Ë›ÛÜ[š[HOOH	ÝÚYÙÛIÊHÂˆ›Ý
ÏHX]œÚ[ŠÛÜ
ˆ‹Œ
H
ˆËŒŽÂˆH[ÙHYˆ
Ë›ÛÜ[š[HOOH	ÙÛÝÉÊHÂˆÛÛœÝÛÝÐ[HH
H
ÈH
ˆX]œÚ[ŠÛÜ
ˆŒ
JKÑš^Y
ŠNÂˆ[œÝ[K˜›ÞÚYÝÈHŒœ™Ø˜JLKNLKÍ‹	ÙÛÝÐ[_JKL™Ø˜JŒÊXÂˆB‚ˆYˆ
ˆ[™H^]\ˆ	‰ˆË™^][š[HOOH	Û›Û™IÊHÂˆÛÛœÝX\ÙR[ˆHQ^]
ˆQ^]ÂˆÜXÚ]H
H
HHX\ÙR[ŠNÂˆYˆ
Ë™^][š[HOOH	Ù˜YWÜØØ[IÊHÂˆØØ[H
H
HHŒÍH
ˆX\ÙR[ŠNÂˆH[ÙHYˆ
Ë™^][š[HOOH	ÜÛYWÙÝÛ‰ÊHÂˆH
ÏHX\ÙR[ˆ
ˆÌÂˆH[ÙHYˆ
Ë™^][š[HOOH	Þ›ÛÛWÛÝ]	ÊHÂˆØØ[H
H
H
ÈMH
ˆX\ÙR[ŠNÂˆ›\”
ÏHX\ÙR[ˆ
ˆŽÂˆBˆB‚ˆ[œÝ[K›ÜXÚ]HHÜXÚ]KÑš^Y
ÊNÂˆ[œÝ[K˜[œÙ›Ü›HH˜[œÛ]LÙ
	ÝÑš^Y
J_\	ÝKÑš^Y
J_\
HØØ[J	ÜØØ[KÑš^Y
Ê_JH›Ý]J	Ü›ÝÑš^Y
J_YYÊXÂˆ[œÝ[K™š[\ˆH›\”ˆŒHÈ›\Š	Ø›\”Ñš^Y
J_\
Xˆ	Û›Û™IÎÂˆJNÂŸB‚™[˜Ý[ÛˆÚÝÓXYÛ˜]\Ð”^Y\”]X[]T™]šY]Ê^Y\’Y›ÝÑ[
HÂˆÛÛœÝÜHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[^Y\‹\]X[]K\™]šY]ÉÊNÂˆÛÛœÝ]Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\]X[]K\™]šY]Ë]]IÊNÂˆÛÛœÝ˜YÙQ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\]X[]K\™]šY]ËX˜YÙIÊNÂˆÛÛœÝ[YÌ^HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\]X[]K\™]šY]ËZ[YËL^	ÊNÂˆÛÛœÝ[YÌžHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\]X[]K\™]šY]ËZ[YËLž	ÊNÂˆÛÛœÝ™\Ñ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\]X[]K\™]šY]Ë\™\ÉÊNÂˆÛÛœÝ[ÙQ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\]X[]K\™]šY]Ë[[ÙIÊNÂˆYˆ
\ÜZ[YÌ^Z[YÌž
H™]\›ŽÂ‚ˆÛÛœÝY]PžS^Y\ˆHÂˆš[\—Ú\›ÎˆÂˆ]Nˆ	ÖLˆËÈ[Z[‹SÛ™Hš[\ˆ
L	H\™H™XÝÜˆÕ‘ÊIËˆ˜YÙNˆ	ÔT‘H‘PÕÔˆÕ‘ÉËˆÜ˜Îˆ	ËÜš[\—Ú\›×Ý™XÝÜ‹œÝ™ÉËˆ™\Îˆ	Ò[™š[š]HÕ‘È
šY]Ð›ÞLŒ0åÍLMŠIËˆ[ÙNˆ	ÓSÑNˆL	HT‘H‘PÕÔˆÕ‘È8 (ˆ‘PÕÔˆÑ	Ëˆ›ØÝ\ÓÜšYÚ[Žˆ	ÍL	HÎ	IËˆKˆš[\—ØXØÙ\ÜÛÜšY\ÎˆÂˆ]Nˆ	ÖLHËÈ\ÚÈXØÙ\ÜÛÜšY\È
ÈÑØ\Ù\È	ˆX]
IËˆ˜YÙNˆ	ÔT‘HÕ‘È‘PÕÔ‰ËˆÜ˜ÎˆXYÛ˜]\Ð”Ý]Kœš[\XØÙ\ÜÛÜšY\Õ\›	ËÜš[\—ØXØÙ\ÜÛÜšY\×Ý™XÝÜ‹œÝ™ÉËˆ™\Îˆ	Ò[™š[š]HÕ‘È
šY]Ð›ÞLŒ0åÍLMŠIËˆ[ÙNˆ	ÓSÑNˆ‘T“ËQÔRSˆ‘PÕÔˆÕQSÈUIËˆ›ØÝ\ÓÜšYÚ[Žˆ	ÌIHN	IËˆKˆš[\—ØØ\™ˆÂˆ]Nˆ	ÖLÈËÈÜÜXÈØ\™
	MKŽNH8¡¤ˆ	NKŽNJIËˆ˜YÙNˆ	ÑÓH‘PÕÔˆRIËˆÜ˜Îˆ	ËÜš[\—Ú\›×Ý™XÝÜ‹œÝ™ÉËˆ™\Îˆ	ÐÜš\ÜÓH\ÙÜ˜\H
ÈÕ‘ÈÝ\œÉËˆ[ÙNˆ’PÑNˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\”šXÙU^	ÉMKŽNIßH8¡¤ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\‘\ØÛÝ[šXÙU^	ÉNKŽNIßXˆ›ØÝ\ÓÜšYÚ[Žˆ	ÍL	H	IËˆKˆš[\—ØØ\šYÙNˆÂˆ]Nˆ	ÖMËÈÜšYÚ[˜[œ˜[™Ø\šYÙH
	ÎKŽNJIËˆ˜YÙNˆ	ÔÕ‘È
ÈÓHÐT‘	ËˆÜ˜ÎˆXYÛ˜]\Ð”Ý]Kœš[\Ø\XÛÛ•\›	ËÜš[\—Ú\›×Ý™XÝÜ‹œÝ™ÉËˆ™\Îˆ	Õ™XÝÜˆ[šÈØ\šYÙH
ÈÜš\ÜÓHRIËˆ[ÙNˆÐT‘ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\šXÙU^	ÉÎKŽNIßH8 (ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\]U^	ÓÜšYÚ[˜[œ˜[™	ßXˆ›ØÝ\ÓÜšYÚ[Žˆ	ÌŽ	H‰IËˆKˆš[\—ØÛÛ\]X›NˆÂˆ]Nˆ	ÖMHËÈÛÛ\]X›HØ\šYÙH
	NKŽNJIËˆ˜YÙNˆ	ÔÕ‘È
ÈÓHÐT‘	ËˆÜ˜ÎˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\XÛÛ•\›	ËÜš[\—Ú\›×Ý™XÝÜ‹œÝ™ÉËˆ™\Îˆ	Õ™XÝÜˆXYÙ[KÐÞX[ˆØ\šYÙH
ÈÓHRIËˆ[ÙNˆÐT‘ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\šXÙU^	ÉNKŽNIßH8 (ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]U^	ÐÛÛ\]X›H	ßXˆ›ØÝ\ÓÜšYÚ[Žˆ	ÌŽ	H‰IËˆKˆˆÂˆ]Nˆ	ÖMËÈš[X\žH›Ü™YÜ›Ý[™Ý]Ý]	Ëˆ˜YÙNˆ	ÒQÒT‘TÈ‘ÉËˆÜ˜ÎˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY™ËZ[YÉÊOËœÜ˜È	ËÜÚ[ÝY]WÜ\œÛÛ—ÌKœ™ÉËˆ™\Îˆ	ÔÝY[È›Ü™YÜ›Ý[™ÝXš™XÝ]IËˆ[ÙNˆ	Ñ“ÔTÒQÕÈ
ÈTSV’QÉËˆ›ØÝ\ÓÜšYÚ[Žˆ	ÍL	HÍIIËˆKˆŒŽˆÂˆ]Nˆ	ÖLˆËÈÙXÛÛ™\žHÝXš™XÝÝ]Ý]	Ëˆ˜YÙNˆ	ÒQÒT‘TÈ‘ÉËˆÜ˜ÎˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹Z[YÉÊOËœÜ˜È	ËÜÚ[ÝY]WÜ\œÛÛ—Ì‹œ™ÉËˆ™\Îˆ	ÔÙXÛÛ™\žHÝXš™XÝÝ]Ý]]IËˆ[ÙNˆ	ÐUTHÓÕÈ
ÈTVQT‰Ëˆ›ØÝ\ÓÜšYÚ[Žˆ	ÍL	HÍIIËˆKˆŒˆÂˆ]Nˆ	ÖLËÈ˜XÚÙ›Ü[š\›Û›Y[	Ëˆ˜YÙNˆ	ÌÑÈ“ÓÓHUIËˆÜ˜ÎˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÛÛKZ[YÉÊOËœÜ˜È	ËÜ›ÛÛWØ™Ëœ™ÉËˆ™\Îˆ	Ñ[Qœ˜[YH[š\›Û›Y[]IËˆ[ÙNˆ	ÔT”ÔPÕU‘HÐSQTHÕQÑIËˆ›ØÝ\ÓÜšYÚ[Žˆ	ÍL	HL	IËˆKˆNÂ‚ˆÛÛœÝ[™›ÈHY]PžS^Y\–Û^Y\’YHY]PžS^Y\‹œš[\—Ú\›ÎÂˆYˆ
]Q[
H]Q[^ÛÛ[H[™›Ë]NÂˆYˆ
˜YÙQ[
H˜YÙQ[^ÛÛ[H[™›Ë˜˜YÙNÂˆ[YÌ^œÜ˜ÈH[™›ËœÜ˜ÎÂˆ[YÌžœÜ˜ÈH[™›ËœÜ˜ÎÂˆ[YÌžœÝ[K˜[œÙ›Ü›SÜšYÚ[ˆH[™›Ë™›ØÝ\ÓÜšYÚ[ˆ	ÍL	H‰IÎÂˆ[YÌžœÝ[K˜[œÙ›Ü›HH	ÜØØ[J‹
IÎÂˆYˆ
™\Ñ[
H™\Ñ[^ÛÛ[H[™›Ëœ™\ÎÂˆYˆ
[ÙQ[
H[ÙQ[^ÛÛ[H[™›Ë›[ÙNÂ‚ˆÜœÝ[K™\Ü^HH	Ø›ØÚÉÎÂˆYˆ
›ÝÑ[
HÂˆÛÛœÝˆH›ÝÑ[™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝÜÈHŒÂˆÛÛœÝÜHÌLÂˆÛÛœÝYHX]›X^
M‹‹›YHÜÈHMŠNÂˆÛÛœÝÜHX]›X^
M‹X]›Z[ŠÚ[™ÝËš[›™\’ZYÚHÜHM‹‹ÜH
JNÂˆÜœÝ[K›YH	ÛY\ÂˆÜœÝ[KÜH	ÝÜ\ÂˆBŸB‚™[˜Ý[ÛˆYSXYÛ˜]\Ð”^Y\”]X[]T™]šY]Ê
HÂˆÛÛœÝÜHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[^Y\‹\]X[]K\™]šY]ÉÊNÂˆYˆ
Ü
HÜœÝ[K™\Ü^HH	Û›Û™IÎÂŸB‚™[˜Ý[ÛˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJ^Y\’Y
HÂˆÛÛœÝÝYÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝYÙIÊNÂˆÛÛœÝÝ™\›ÞHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZÝ™\‹X›Þ	ÊNÂˆÛÛœÝÝ™\•YÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZÝ™\‹]YÉÊNÂˆYˆ
\ÝYÙHZÝ™\›ÞZÝ™\•YÊH™]\›ŽÂ‚ˆËÈ™]™\ˆÚÝÈHÙ[XÝ[Ûˆ›Þ›Üˆ[\^Y\ˆ˜XÚÙÜ›Ý[™ÜÝYÙH^Y\œÂˆYˆ
[^Y\’Y^Y\’YOOH	ÞŒ	È^Y\’YOOH	ÞŒIÈ^Y\’YOOH	ÞŒL‰ÊHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆB‚ˆ]\™Ù][HÝYÙKœ]Y\žTÙ[XÝÜŠÙ]KXœ[^Y\H‰Û^Y\’YH—X
NÂˆYˆ
]\™Ù][\™Ù][œÝ[K™\Ü^HOOH	Û›Û™IÊHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆB‚ˆËÈÚXÚÈYˆ\™Ù][Üˆ]È\™[Ü˜\\ˆ\ÈY[ˆÜˆ˜YYÝ]
ÜXÚ]HHŒŠBˆ]ÚXÚÓ›ÙHH\™Ù][ÂˆÚ[H
ÚXÚÓ›ÙH	‰ˆÚXÚÓ›ÙHOOHÝYÙJHÂˆYˆ
ÚXÚÓ›ÙKœÝ[H	‰ˆÚXÚÓ›ÙKœÝ[K™\Ü^HOOH	Û›Û™IÊHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆBˆÛÛœÝÜ]ˆHÚXÚÓ›ÙKœÝ[H	‰ˆÚXÚÓ›ÙKœÝ[K›ÜXÚ]NÂˆYˆ
Ü]ˆOOH	ÉÈ	‰ˆÜ]ˆOOH[™Yš[™Y	‰ˆ\œÙQ›Ø]
Ü]ŠHHŒŠHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆBˆÚXÚÓ›ÙHHÚXÚÓ›ÙKœ\™[[[Y[ÂˆBˆYˆ
^Y\’YOOH	Üš[\—ØXØÙ\ÜÛÜšY\ÉÊHÂˆÛÛœÝXØÒ[YÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XXØÙ\ÜÛÜšY\ÉÊNÂˆYˆ
XØÒ[YÈ	‰ˆXØÒ[YËœÝ[K›ÜXÚ]HOOH	ÉÈ	‰ˆ\œÙQ›Ø]
XØÒ[YËœÝ[K›ÜXÚ]JHHŒŠHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆBˆB‚ˆËÈ›ÜˆHÜÚ\™[\ÜÈÜXÈØ\™YX\Ý\™HHXÝX[[™›Û[™ÈØ\™Ý\™˜XÙHÛÈHÙ[XÝ[Ûˆ›Þ˜XÚÜÈ]ÈZYÚ	ˆÜÚ][Û‚ˆ]YX\Ý\™Q[H\™Ù][ÂˆYˆ
^Y\’YOOH	Üš[\—ØØ\™	ÊHÂˆÛÛœÝÜXÐØ\™HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÜXËXØ\™	ÊNÂˆYˆ
ÜXÐØ\™	‰ˆ\œÙQ›Ø]
ÜXÐØ\™œÝ[K›ÜXÚ]H	ÌIÊHˆŒŠHÂˆYX\Ý\™Q[HÜXÐØ\™ÂˆH[ÙHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆBˆB‚ˆÛÛœÝÝYÙT™XÝHÝYÙK™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝ™XÝHYX\Ý\™Q[™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆYˆ
™XÝÚY™XÝšZYÚ
HÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆB‚ˆËÈ[œÝ\™HHØš™XÝ\È]X\Ý\X[H[œÚYHHÝYÙHšY]ÜÜˆÛÛœÝš\ÓYHX]›X^
ÝYÙT™XÝ›Y™XÝ›Y
NÂˆÛÛœÝš\ÕÜHX]›X^
ÝYÙT™XÝÜ™XÝÜ
NÂˆÛÛœÝš\ÔšYÚHX]›Z[ŠÝYÙT™XÝœšYÚ™XÝœšYÚ
NÂˆÛÛœÝš\Ð›ÝÛHHX]›Z[ŠÝYÙT™XÝ˜›ÝÛK™XÝ˜›ÝÛJNÂˆÛÛœÝš\ÕÈHš\ÔšYÚHš\ÓYÂˆÛÛœÝš\ÒHš\Ð›ÝÛHHš\ÕÜÂ‚ˆYˆ
š\ÕÈˆš\ÒŠHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆB‚ˆÛÛœÝYHÂˆÛÛœÝ˜]ÓYH™XÝ›YHÝYÙT™XÝ›YHYÂˆÛÛœÝ˜]ÕÜH™XÝÜHÝYÙT™XÝÜHYÂˆÛÛœÝ˜]ÕÈH™XÝÚY
ÈY
ˆŽÂˆÛÛœÝ˜]ÒH™XÝšZYÚ
ÈY
ˆŽÂ‚ˆËÈÝ\™\ÜÈÛ›HYˆ[ˆ[[Y[\ÈH[X›YYÝYÙHÛÛZ[™\ˆÛÝ™\š[™È[›Ü™\œÈÙˆH^Y\‚ˆYˆ
˜]ÓYH	‰ˆ˜]ÕÜH	‰ˆ
˜]ÓY
È˜]ÕÊHHÝYÙT™XÝÚY	‰ˆ
˜]ÕÜ
È˜]Ò
HHÝYÙT™XÝšZYÚ	‰ˆ^Y\’YOOH	Üš[\—Ú\›ÉÈ	‰ˆ^Y\’YOOH	ÞŽ	È	‰ˆ^Y\’YOOH	ÞŒLIÊHÂˆÝ™\›ÞœÝ[K™\Ü^HH	Û›Û™IÎÂˆ™]\›ŽÂˆB‚ˆÝ™\›ÞœÝ[K›YH	Ü˜]ÓYÑš^Y
J_\ÂˆÝ™\›ÞœÝ[KÜH	Ü˜]ÕÜÑš^Y
J_\ÂˆÝ™\›ÞœÝ[KÚYH	Ü˜]ÕËÑš^Y
J_\ÂˆÝ™\›ÞœÝ[KšZYÚH	Ü˜]ÒÑš^Y
J_\ÂˆÝ™\›ÞœÝ[K™\Ü^HH	Ø›ØÚÉÎÂ‚ˆËÈÙY\HYÈ[™XYX›H[œÚYHHÜ[YÙˆHš\ÚX›H[\œÙXÝ[Û‚ˆÛÛœÝYÓÙ™œÙ]YHX]›X^
X]›Z[Š˜]ÕÈHM
š\ÓYHÝYÙT™XÝ›Y
HH˜]ÓY
JNÂˆÛÛœÝYÓÙ™œÙ]ÜH
˜]ÕÜ
HÈX]›X^

š\ÕÜHÝYÙT™XÝÜ
HH˜]ÕÜ
È
HˆLŒŽÂˆÝ™\•YËœÝ[K›YH	ÝYÓÙ™œÙ]YÑš^Y
J_\ÂˆÝ™\•YËœÝ[KÜH	ÝYÓÙ™œÙ]ÜÑš^Y
J_\Â‚ˆÛÛœÝ]\ÈHÂˆš[\—ØÛÛ\]X›Nˆ–MHËÈÓÓTUP“HÐT•’QÑH
	NKŽNJHÐT‘
QÈÈSÕ‘JH‹ˆš[\—ØØ\šYÙNˆ–MËÈÔ’QÒSSÐT•’QÑH
	ÎKŽNJHÐT‘
QÈÈSÕ‘JH‹ˆš[\—ØØ\™ˆ–LÈËÈÔÔPÈÐT‘
	MKŽNH8¡¤ˆ	NKŽNK‘RS‘QˆQ
H‹ˆš[\—Ú\›Îˆ–LˆËÈSRS‹SÓ‘H’S•Tˆ‘PÕÔˆ
QÈÈSÕ‘JH‹ˆš[\—ØXØÙ\ÜÛÜšY\Îˆ–LHËÈTÒÈPÐÑTÔÓÔ’QTÈ
ÈÑÐTÑTÈ	ˆPU
H‹ˆŒLNˆ–LLHËÈÐTUÓÕUÕU‹ˆŒLˆ–LLËÈT•PÓHQÒQÒÐT‘‹ˆŽNˆ–NHËÈÓÐ‘HÐU–HPQS‘H‹ˆŽˆ–NËÈÔS“’S‘ÈPT•ÓÐ‘H‹ˆÎˆMÈËÈ’QÒ“ÑPÕ	ˆ	ÛXYÛ˜]\Ð”Ý]Kœ›Ù”šXÙH	ÉKŒ	ßHQØˆŽˆMˆËÈQ•“ÑPÕ	ˆ	ÛXYÛ˜]\Ð”Ý]Kœ›ÙTšXÙH	É‹Œ	ßHQØˆNˆ–MHËÈÐU–HÓÒÈTÑÔTH‹ˆˆ–MËÈ”S‘ÑÓÈÕUÕU
SUJH‹ˆŒÎˆ–LÈËÈ’QÒÒSÕQUHÕUÕU‹ˆŒŽˆXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ü›ÛÛWÜÜ]Û‰ÈÈ–LˆËÈÑ‘’PÑHTÒÈÕVHÕUÕUˆˆ–LˆËÈQ•ÒSÕQUHÕUÕU‹ˆŒNˆ–LHËÈ	KÓÕS•Tˆ	ˆÐTSÓˆ‹ˆŒˆXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Üš[\—ÙÛ]ÚØØ\™	ÈÈ–LËÈÕQSÈP“UÔUH
LŒ0åÍLMŠHˆˆ–LËÈPÒÑ“ÔUSÔÔT‘H‚ˆNÂˆÝ™\•YË^ÛÛ[H]\ÖÛ^Y\’YH^Y\’YÕ\\Ø\ÙJ
NÂŸB‚™[˜Ý[Ûˆ™[™\“XYÛ˜]\Ð”^˜S^Y\œÔÝXÚÊ
HÂˆÛÛœÝ\Ý[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜K[^Y\œË[\Ý	ÊNÂˆYˆ
[\Ý[
H™]\›ŽÂˆ\Ý[š[›™\’SH	ÉÎÂˆ
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™›Ü‘XXÚ

^Y
HOˆÂˆÛÛœÝ›ÝÈHØÝ[Y[˜Ü™X]Q[[Y[
	Ù]‰ÊNÂˆ›ÝË˜Û\ÜÓ˜[YHH	ØœZ[œÜXÝÜ‹[^Y\‹\›ÝÉÎÂˆ›ÝËœÙ]]šX]J	Ù]K[^Y\‹ZY	Ë^šY
NÂˆÛÛœÝXÝ]™HHXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ˆOOH^šYÂˆ›ÝËœÝ[K˜ÜÜÕ^H\Ü^Nˆ›^È[YÛ‹Z][\ÎˆÙ[\ŽÈØ\ˆÈ˜XÚÙÜ›Ý[™ˆ	ØXÝ]™HÈ	Ü™Ø˜JMŽKËŒMŠIÈˆ	Ü™Ø˜JMKMKMKŒÊIßNÈ›Ü™\Žˆ\ÛÛY	ØXÝ]™HÈ	Ü™Ø˜JMŽKËMJIÈˆ	Ü™Ø˜JMKMKMKŒÊIßNÈ›Ü™\‹\˜Y]\ÎˆÈY[™ÎˆœÈÝ\œÛÜŽˆÚ[\ŽØÂˆ›ÝËš[›™\’SHˆ[YÈÜ˜ÏH‰Ù^\›HˆÝ[OHÚYˆÌÈZYÚˆÌÈ›Ü™\‹\˜Y]\ÎˆœÈØš™XÝYš]ˆÛÛZ[ŽÈ˜XÚÙÜ›Ý[™ˆÌLLNÈ›Ü™\Žˆ\ÛÛY™Ø˜JMKMKMKŒJNÈ›^\Úš[šÎˆÈˆÏ‚ˆ]ˆÝ[OH™›^ˆNÈZ[‹]ÚYˆÈ\Ü^Nˆ›^È›^Y\™XÝ[ÛŽˆÛÛ[[ŽÈ‚ˆÜ[ˆÝ[OH™›Û\Ú^™NˆL\È›Û]ÙZYÚˆŒÈÛÛÜŽˆÙŒYYŽNÈÚ]K\ÜXÙNˆ›ÝÜ˜\ÈÝ™\™›ÝÎˆY[ŽÈ^[Ý™\™›ÝÎˆ[\Ú\ÎÈ‰Ù^›˜[YHYYÝ]Ý]ÉÚY
È_XOÜÜ[‚ˆÜ[ˆÝ[OH™›Û\Ú^™NˆK\ÈÛÛÜŽˆÙNÎYŽNÈÝ\ÝÛH^Y\ˆ
IÍˆ
ÈYJOÜÜ[‚ˆÙ]‚ˆX™[Û\ÜÏH˜œY^˜K\™\XÙK[›ˆÝ[OH™›Û\Ú^™NˆLÈ›Û]ÙZYÚˆLÈY[™ÎˆÜÈ›Ü™\‹\˜Y]\ÎˆœÈ˜XÚÙÜ›Ý[™ˆ™Ø˜JMKMKMKŒŠNÈ›Ü™\Žˆ\ÛÛY™Ø˜JMKMKMKŒJNÈÛÛÜŽˆØØ™YLNÈÝ\œÛÜŽˆÚ[\ŽÈ‚ˆ™\XÙBˆ[œ]\OH™š[HˆXØÙ\Hš[XYÙKÊˆˆÝ[OH™\Ü^Nˆ›Û™NÈˆÏ‚ˆÛX™[‚ˆ]Ûˆ\OH˜]ÛˆˆÛ\ÜÏH˜œY^˜KY[XˆˆÝ[OH˜˜XÚÙÜ›Ý[™ˆ›Û™NÈ›Ü™\Žˆ›Û™NÈÛÛÜŽˆÙYÈÝ\œÛÜŽˆÚ[\ŽÈ›Û\Ú^™NˆLœÈY[™ÎˆœÈˆ]OH”™[[Ý™H^Y\ˆ‰ˆÞQQNÏØ]Û‚ˆÂˆ›ÝË˜Y]™[\Ý[™\Š	Û[Ý\ÙY[\‰Ë

HOˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJ^šY
JNÂˆ›ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù[X]™IË

HOˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJ[
JNÂˆ›ÝË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ[XÝXYÛ˜]\Ð”^Y\Š^šY
JNÂˆÛÛœÝš[R[ˆH›ÝËœ]Y\žTÙ[XÝÜŠ	Ú[œ]Ý\OH™š[H—IÊNÂˆš[R[Ë˜Y]™[\Ý[™\Š	ØÛXÚÉË
]ŠHOˆ]‹œÝÜ›ÜYØ][ÛŠ
JNÂˆš[R[Ë˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
]ŠHOˆÂˆÛÛœÝˆH]‹\™Ù]™š[\ÏË–ÌNÂˆYˆ
YŠH™]\›ŽÂˆ^\›HT“˜Ü™X]SØš™XÝT“
ŠNÂˆ^›˜[YHH‹›˜[YNÂˆ™[™\“XYÛ˜]\Ð”^˜S^Y\œÔÝXÚÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆÛÛœÝ[ˆH›ÝËœ]Y\žTÙ[XÝÜŠ	Ë˜œY^˜KY[X‰ÊNÂˆ[Ë˜Y]™[\Ý[™\Š	ØÛXÚÉË
]ŠHOˆÂˆ]‹œÝÜ›ÜYØ][ÛŠ
NÂˆXYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]ÈHXYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]Ë™š[\Š
][JHOˆ][KšYOOH^šY
NÂˆÛÛœÝÝYÙQ[HØÝ[Y[œ]Y\žTÙ[XÝÜŠÛXYÛ˜]\ËXœY^˜K\ÝYÙK[^Y\œÈÙ]KXœ[^Y\H‰Ù^šYH—X
NÂˆYˆ
ÝYÙQ[
HÝYÙQ[œ™[[Ý™J
NÂˆ™[™\“XYÛ˜]\Ð”^˜S^Y\œÔÝXÚÊ
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	Þ	Ë˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆ\Ý[˜\[™Ú[
›ÝÊNÂˆJNÂŸB‚™[˜Ý[ÛˆÙ[XÝXYÛ˜]\Ð”^Y\Š^Y\’YÚÝÑ›Ø][™Ð˜\ˆHYJHÂˆYˆ
[^Y\’Y
H™]\›ŽÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ˆH^Y\’YÂ‚ˆËÈKˆYÚYÚ[œÜXÝÜˆ^Y\ˆÝXÚÈ›ÝÈÚ]Ý[™\™^™YÝY[ÈXØÙ[ˆÛÛœÝ›ÝÜÈHØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜œZ[œÜXÝÜ‹[^Y\‹\›ÝÉÊNÂˆ›ÝÜË™›Ü‘XXÚ

ŠHOˆÂˆÛÛœÝXÝ]™HH‹™Ù]]šX]J	Ù]K[^Y\‹ZY	ÊHOOH^Y\’YÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™HXÝ]™HÈ	Ü™Ø˜JNKL‹KŒM
IÈˆ	Ü™Ø˜JMKMKMKŒJIÎÂˆ‹œÝ[K˜›Ü™\ÛÛÜˆHXÝ]™HÈ	Ü™Ø˜JNKL‹KMJIÈˆ	Ü™Ø˜JMKMKMKŒÊIÎÂˆ‹œÝ[K˜›ÞÚYÝÈHXÝ]™HÈ	Ì\™Ø˜JNKL‹KŒŠIÈˆ	Û›Û™IÎÂˆJNÂ‚ˆËÈ‹ˆYÚYÚ[™ØÜ›ÛHÛÜœ™\ÜÛ™[™ÈÝ[™\™^™YÛÛ›Û[Ù[H[ÈšY]ÂˆÛÛœÝØ\™š[\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™\š[\‹XÛÛ›ÛÉÊNÂˆÛÛœÝØ\™ÙÛÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™[ÙÛËXÛÛ›ÛÉÊNÂˆÛÛœÝØ\™›ÙÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™\›ÙXÝËXÛÛ›ÛÉÊNÂˆÛÛœÝØ\™ÛØ™HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™YÛØ™KXÛÛ›ÛÉÊNÂˆÛÛœÝØ\™ØÙ[™MHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™\ØÙ[™MKXÛÛ›ÛÉÊNÂˆÛÛœÝØ\™HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™[KXÛÛ›ÛÉÊNÂˆÛÛœÝØ\™ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™[‹XÛÛ›ÛÉÊNÂˆÛÛœÝØ\™ŒHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™^ŒXÛÛ›ÛÉÊNÂˆÛÛœÝØ\™^˜HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\™Y^˜KXÛÛ›ÛÉÊNÂ‚ˆØØ\™š[\‹Ø\™ÙÛËØ\™›ÙËØ\™ÛØ™KØ\™ØÙ[™MKØ\™KØ\™‹Ø\™ŒK™›Ü‘XXÚ

ÊHOˆÂˆYˆ
ÊHÂˆËœÝ[K˜›Ü™\ÛÛÜˆH	ÉÎÂˆËœÝ[K˜˜XÚÙÜ›Ý[™H	ÉÎÂˆËœÝ[K˜›ÞÚYÝÈH	ÉÎÂˆBˆJNÂˆYˆ
Ø\™^˜JHØ\™^˜KœÝ[K™\Ü^HH	Û›Û™IÎÂ‚ˆÛÛœÝYÚYÚÝØ\™H
Ø\™[
HOˆÂˆYˆ
XØ\™[
H™]\›ŽÂˆØ\™[œÝ[K˜›Ü™\ÛÛÜˆH	Ü™Ø˜JNKL‹KJIÎÂˆØ\™[œÝ[K˜˜XÚÙÜ›Ý[™H	ÈÌMŒXÌ˜‰ÎÂˆØ\™[œÝ[K˜›ÞÚYÝÈH	ÌœN™Ø˜JŒÍJIÎÂˆØ\™[œØÜ›Û[ÕšY]ÊÈ™Z]š[ÜŽˆ	ÜÛ[ÛÝ	Ë›ØÚÎˆ	Û™X\™\Ý	ÈJNÂˆNÂ‚ˆYˆ
^Y\’YOOH	Üš[\—Ú\›ÉÈ^Y\’YOOH	Üš[\—ØØ\™	È^Y\’YOOH	Üš[\—ØØ\šYÙIÈ^Y\’YOOH	Üš[\—ØÛÛ\]X›IÈ^Y\’YOOH	Üš[\—ØXØÙ\ÜÛÜšY\ÉÊHÂˆYÚYÚÝØ\™
Ø\™š[\ŠNÂˆH[ÙHYˆ
^Y\’YOOH	Þ	È^Y\’YOOH	ÞIÊHÂˆYÚYÚÝØ\™
Ø\™ÙÛÊNÂˆH[ÙHYˆ
^Y\’YOOH	Þ‰È^Y\’YOOH	ÞÉÊHÂˆYÚYÚÝØ\™
Ø\™›ÙÊNÂˆH[ÙHYˆ
^Y\’YOOH	ÞŽ	È^Y\’YOOH	ÞŽIÊHÂˆYÚYÚÝØ\™
Ø\™ÛØ™JNÂˆH[ÙHYˆ
^Y\’YOOH	ÞŒL	È^Y\’YOOH	ÞŒLIÈ^Y\’YOOH	ÞŒL‰ÊHÂˆYÚYÚÝØ\™
Ø\™ØÙ[™MJNÂˆH[ÙHYˆ
^Y\’YOOH	ÞŒ‰ÊHÂˆYÚYÚÝØ\™
Ø\™JNÂˆH[ÙHYˆ
^Y\’YOOH	ÞŒÉÊHÂˆYÚYÚÝØ\™
Ø\™ŠNÂˆH[ÙHYˆ
^Y\’YOOH	ÞŒ	ÊHÂˆYÚYÚÝØ\™
Ø\™Œ
NÂˆH[ÙHYˆ
^Y\’YœÝ\ÕÚ]
	Ù^˜WÉÊH	‰ˆØ\™^˜JHÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

][JHOˆ][KšYOOH^Y\’Y
NÂˆYˆ
^
HÂˆØ\™^˜KœÝ[K™\Ü^HH	Ù›^	ÎÂˆÛÛœÝ]Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜KXØ\™]]IÊNÂˆYˆ
]Q[
H]Q[^ÛÛ[H	Ù^›˜[YH	ÐYYÝ]Ý]	ßH[Ý[Ûˆ	ˆÛÝØÂˆÛÛœÝÛÛ[ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜KYÛÝËXÛÛÜ‰ÊNÂˆYˆ
ÛÛ[ŠHÛÛ[‹˜[YHH^™ÛÝÐÛÛÜˆ	ÈÙ™™™™™‰ÎÂˆÛÛœÝ[[ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜KYÛÝËZ[[œÚ]IÊNÂˆYˆ
[[ŠH[[‹˜[YHH^™ÛÝÒ[[œÚ]HÏÈNÂˆÛÛœÝ[˜[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[Y^˜KYÛÝÉÊNÂˆYˆ
[˜[
H[˜[^ÛÛ[H	Ù^™ÛÝÒ[[œÚ]HÏÈ_IXÂˆÛÛœÝ[ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜K^	ÊNÂˆYˆ
[ŠH[‹˜[YHH^žÏÈLÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[Y^˜K^	ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	Ù^žÏÈLIXÂˆÛÛœÝØÒ[ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜K\ØØ[IÊNÂˆYˆ
ØÒ[ŠHØÒ[‹˜[YHH^œØØ[HÏÈMNÂˆÛÛœÝØÕ˜[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[Y^˜K\ØØ[IÊNÂˆYˆ
ØÕ˜[
HØÕ˜[^ÛÛ[H	Ù^œØØ[HÏÈM_IXÂˆØ\™^˜KœØÜ›Û[ÕšY]ÊÈ™Z]š[ÜŽˆ	ÜÛ[ÛÝ	Ë›ØÚÎˆ	Û™X\™\Ý	ÈJNÂˆBˆB‚ˆËÈËˆ\]H›Ø][™ÈÛ‹TÝYÙHÙ[XÝ[ÛˆÛÛ˜\ˆ	ˆ[›™\ˆ][HYÚYÚ›ÞˆÛÛœÝ›Ø]˜\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY›Ø][™Ë]ÛÛ˜\‰ÊNÂˆÛÛœÝ›Ø]›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY›Ø][X™[	ÊNÂˆYˆ
›Ø]˜\ˆ	‰ˆ›Ø]›	‰ˆÚÝÑ›Ø][™Ð˜\ŠHÂˆÛÛœÝ˜[Y\ÈHÂˆš[\—ØÛÛ\]X›Nˆ	ÖMHËÈÓÓTUP“HÐT•’QÑH	Ëˆš[\—ØØ\šYÙNˆ	ÖMËÈÔ’QÒSSÐT•’QÑH	Ëˆš[\—ØØ\™ˆ	ÖLÈËÈ“ÐUS‘ÈÔPÈÐT‘	Ëˆš[\—Ú\›Îˆ	ÖLˆËÈ’S•Tˆ‘PÕÔ‰Ëˆš[\—ØXØÙ\ÜÛÜšY\Îˆ	ÖLHËÈTÒÈPÐÑTÔÓÔ’QTÉËˆŽNˆ	ÖNHËÈÓÐ‘HÐU–HV	ËˆŽˆ	ÖNËÈÔS“’S‘ÈÓÐ‘IËˆÎˆ	ÖMÈËÈ’QÒ“ÑPÕ
	JIËˆŽˆ	ÖMˆËÈQ•“ÑPÕ
	ŠIËˆNˆ	ÖMHËÈÐU–HPQS‘IËˆˆ	ÖMËÈ”S‘ÑÓÉËˆŒÎˆ	ÖLÈËÈ’QÒÕUÕU	ËˆŒŽˆ	ÖLˆËÈQ•ÕUÕU	ËˆŒNˆ	ÖLHËÈ	SHÓÕS•T‰ËˆŒˆ	ÖLËÈPÒÑ“Ô	ÂˆNÂˆ›Ø]›^ÛÛ[H˜[Y\ÖÛ^Y\’YH	ÐQQÕUÕU	ÎÂˆ›Ø]˜\‹œÝ[K™\Ü^HH	Ù›^	ÎÂˆÚ[™ÝË—ÛXYÛ˜]\Ð”ÝYÙTÙ[XÝY^Y\ˆH
^Y\’YOOH	ÞŒ	È^Y\’YOOH	ÞŒIÈ^Y\’YOOH	ÞŒL‰ÊHÈ[ˆ^Y\’YÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJ^Y\’Y
NÂˆH[ÙHÂˆYˆ
›Ø]˜\ˆ	‰ˆ\ÚÝÑ›Ø][™Ð˜\ŠH›Ø]˜\‹œÝ[K™\Ü^HH	Û›Û™IÎÂˆÚ[™ÝË—ÛXYÛ˜]\Ð”ÝYÙTÙ[XÝY^Y\ˆH[ÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆ[
NÂˆBŸB‚›]ØœÚÜÝ]Ø\Ý[Y\ˆH[Â™[˜Ý[ÛˆÚÝÓXYÛ˜]\Ð”ÚÜÝ]Ø\Ý
\ÙÊHÂˆÛÛœÝØ\Ý[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÚÜÝ]]Ø\Ý	ÊNÂˆYˆ
]Ø\Ý[
H™]\›ŽÂˆØ\Ý[^ÛÛ[H\ÙÎÂˆØ\Ý[œÝ[K›ÜXÚ]HH	ÌIÎÂˆYˆ
ØœÚÜÝ]Ø\Ý[Y\ŠHÛX\•[Y[Ý]
ØœÚÜÝ]Ø\Ý[Y\ŠNÂˆØœÚÜÝ]Ø\Ý[Y\ˆHÙ][Y[Ý]


HOˆÂˆØ\Ý[œÝ[K›ÜXÚ]HH	Ì	ÎÂˆKLML
NÂŸB‚™[˜Ý[Ûˆš[™XYÛ˜]\Ô\\›Y\š[ÝZ]S[Ù[ÛÛ›ÛÊ
HÂˆØYXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
NÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙK[XYÛ˜]\ËXœ\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ô\\›Y\š[ÝZ]JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XØ[˜Ù[[XYÛ˜]\ËXœ\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ô\\›Y\š[ÝZ]JNÂ‚ˆÛÛœÝÙÙÛT^HH

HOˆÂˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈH[XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÎÂˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
NÂˆÛÛœÝœ]YHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[Ë\^Y\‰ÊNÂˆYˆ
XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÊHÂˆXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\H[ÂˆXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð”ÛÜ
NÂˆYˆ
œ]Y	‰ˆœ]YœÜ˜ÊHœ]Yœ^J
K˜Ø]Ú


HOˆßJNÂˆH[ÙHÂˆYˆ
XYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRY
NÂˆYˆ
œ]Y
Hœ]Yœ]\ÙJ
NÂˆBˆNÂ‚ˆÛÛœÝ™\^TÙ\HH

HOˆÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\H[ÂˆÛÛœÝœ]YHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[Ë\^Y\‰ÊNÂˆYˆ
œ]Y	‰ˆœ]YœÜ˜ÊHœ]Y˜Ý\œ™[[YHHÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆYˆ
[XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÊHÂˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈHYNÂˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
NÂˆXYÛ˜]\Ð”Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð”ÛÜ
NÂˆYˆ
œ]Y	‰ˆœ]YœÜ˜ÊHœ]Yœ^J
K˜Ø]Ú


HOˆßJNÂˆBˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\^K\]\ÙIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÙÙÛT^JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœZY\^IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÙÙÛT^JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË™\^TÙ\JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœZY\™\^IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË™\^TÙ\JNÂ‚ˆËÈÝ\ÝÛZ^˜X›HÙYZÈÝ\
Y˜][ˆÙXÛÛ™ÎÈÝ\ÜÈÙXÛÛ™ÈØÜˆZ[\ÙXÛÛ™È\Ø
H	ˆ›Û[YHÛÛ›ÛÂˆYˆ
\[ÙˆXYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[OOH	Û[X™\‰ÊHXYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[HÂˆYˆ
[XYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]
HXYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]H	ÜÉÎÂˆYˆ
\[ÙˆXYÛ˜]\Ð”Ý]K›Û[YHOOH	Û[X™\‰ÊHXYÛ˜]\Ð”Ý]K›Û[YHHÂˆYˆ
\[ÙˆXYÛ˜]\Ð”Ý]Kš\Ó]]YOOH	Ø›ÛÛX[‰ÊHXYÛ˜]\Ð”Ý]Kš\Ó]]YH˜[ÙNÂ‚ˆÛÛœÝÙYZÔÝ\[œ]HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÙYZË\Ý\Z[œ]	ÊNÂˆÛÛœÝÙYZÔÝ\[š]HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÙYZË\Ý\][š]	ÊNÂˆÛÛœÝ”ÙYZÐ˜XÚÈHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\ÙYZËX˜XÚÉÊNÂˆÛÛœÝ”ÙYZÑÙHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\ÙYZËYÙ	ÊNÂˆÛÛœÝ™\Ù]œÈHØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹Xœ\ÙYZË\™\Ù]	ÊNÂ‚ˆÛÛœÝÙ]ÙYZÔÝ\ÙXÛÛ™ÈH

HOˆÂˆÛÛœÝ˜]Õ˜[HX]›X^
ŒK\œÙQ›Ø]
XYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[
H
NÂˆ™]\›ˆXYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]OOH	Û\ÉÈÈ˜]Õ˜[ÈLˆ˜]Õ˜[ÂˆNÂ‚ˆÛÛœÝ›Ü›X]ÙYZÔÝ\X™[H

HOˆÂˆÛÛœÝ˜]Õ˜[HX]›X^
ŒK\œÙQ›Ø]
XYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[
H
NÂˆÛÛœÝ[š]HXYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]OOH	Û\ÉÈÈ	Û\ÉÈˆ	ÜÉÎÂˆÛÛœÝÛX[•˜[H[X™\‹š\Ò[YÙ\Š˜]Õ˜[
HÈÝš[™Ê˜]Õ˜[
Hˆ˜]Õ˜[Ñš^Y
ŠKœ™\XÙJ×Ì
ÉË	ÉÊNÂˆ™]\›ˆ	ØÛX[•˜[IÝ[š]XÂˆNÂ‚ˆÛÛœÝÞ[˜ÔÙYZÔÝ\RHH

HOˆÂˆYˆ
ÙYZÔÝ\[œ]	‰ˆØÝ[Y[˜XÝ]™Q[[Y[OOHÙYZÔÝ\[œ]
HÂˆÙYZÔÝ\[œ]˜[YHHÝš[™ÊXYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[ÏÈ
NÂˆBˆYˆ
ÙYZÔÝ\[š]
HÂˆÙYZÔÝ\[š]˜[YHHXYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]	ÜÉÎÂˆBˆÛÛœÝ›H›Ü›X]ÙYZÔÝ\X™[

NÂˆYˆ
”ÙYZÐ˜XÚÊH”ÙYZÐ˜XÚËš[›™\’SH	›\œŽÈIÛ›XÂˆYˆ
”ÙYZÑÙ
H”ÙYZÑÙš[›™\’SH
ÉÛ›H	œ˜\œŽØÂˆ™\Ù]œË™›Ü‘XXÚ

ŠHOˆÂˆÛÛœÝ•˜[H\œÙQ›Ø]
‹™Ù]]šX]J	Ù]K]˜[	ÊH	Ì	ÊNÂˆÛÛœÝ•[š]H‹™Ù]]šX]J	Ù]K][š]	ÊH	ÜÉÎÂˆÛÛœÝ\ÓX]ÚHX]˜XœÊ•˜[H
XYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[ÏÈ
JHŒH	‰ˆ•[š]OOH
XYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]	ÜÉÊNÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H\ÓX]ÚÈ	Ü™Ø˜JNKL‹KŒŒŠIÈˆ	Ý˜[œÜ\™[	ÎÂˆ‹œÝ[K˜›Ü™\ÛÛÜˆH\ÓX]ÚÈ	Ü™Ø˜JNKL‹KMJIÈˆ	Ü™Ø˜JMKMKMKŒ
IÎÂˆ‹œÝ[K˜ÛÛÜˆH\ÓX]ÚÈ	ÈÙLMÙ™‰Èˆ	ÈÎMLØŽ	ÎÂˆ‹œÝ[K™›ÛÙZYÚH\ÓX]ÚÈ	ÍÌ	Èˆ	ÍŒ	ÎÂˆJNÂˆNÂ‚ˆÛÛœÝÙYZÐžQ\™XÝ[ÛˆH
\ŠHOˆÂˆÛÛœÝÝ\ÙXÈHÙ]ÙYZÔÝ\ÙXÛÛ™Ê
NÂˆÛÛœÝ\ˆHX]›X^
KXYÛ˜]\Ð”Ý]K™\˜][ÛˆNJNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHX]›X^
X]›Z[Š\‹XYÛ˜]\Ð”Ý]Kœ^ZXY
È\ˆ
ˆÝ\ÙXÊJNÂˆXYÛ˜]\Ð”Ý]K›\Ý[Y\Ý[\H[ÂˆÛÛœÝœ]YHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[Ë\^Y\‰ÊNÂˆYˆ
œ]Y	‰ˆœ]YœÜ˜ÊHÂˆžHÂˆœ]Y˜Ý\œ™[[YHHXYÛ˜]\Ð”Ý]Kœ^ZXYÂˆHØ]Ú
ÊHßBˆBˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆÛÛœÝ›H›Ü›X]ÙYZÔÝ\X™[

NÂˆÚÝÓXYÛ˜]\Ð”ÚÜÝ]Ø\Ý
	Ù\ˆÈ	ø£êˆIÈˆ	ø£êH
ÉßIÛ›H8¡¤ˆ	ÛXYÛ˜]\Ð”Ý]Kœ^ZXYÑš^Y
Š_\ÈÈ	Ù\‹Ñš^Y
J_\Ø
NÂˆNÂ‚ˆÙYZÔÝ\[œ]Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆYˆ
S[X™\‹š\Ó˜SŠŠH	‰ˆˆˆ
HÂˆXYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[HŽÂˆÞ[˜ÔÙYZÔÝ\RJ
NÂˆBˆJNÂˆÙYZÔÝ\[š]Ë˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]HK\™Ù]˜[YHOOH	Û\ÉÈÈ	Û\ÉÈˆ	ÜÉÎÂˆÞ[˜ÔÙYZÔÝ\RJ
NÂˆÚÝÓXYÛ˜]\Ð”ÚÜÝ]Ø\Ý
ÙYZÈÝ\ˆ0¬IÙ›Ü›X]ÙYZÔÝ\X™[

_X
NÂˆJNÂˆ™\Ù]œË™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]KœÙYZÔÝ\˜[H\œÙQ›Ø]
‹™Ù]]šX]J	Ù]K]˜[	ÊH	Í	ÊNÂˆXYÛ˜]\Ð”Ý]KœÙYZÔÝ\[š]H‹™Ù]]šX]J	Ù]K][š]	ÊHOOH	Û\ÉÈÈ	Û\ÉÈˆ	ÜÉÎÂˆÞ[˜ÔÙYZÔÝ\RJ
NÂˆÚÝÓXYÛ˜]\Ð”ÚÜÝ]Ø\Ý
ÙYZÈÝ\ˆ0¬IÙ›Ü›X]ÙYZÔÝ\X™[

_X
NÂˆJNÂˆJNÂˆ”ÙYZÐ˜XÚÏË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙYZÐžQ\™XÝ[ÛŠLJJNÂˆ”ÙYZÑÙË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙYZÐžQ\™XÝ[ÛŠJJNÂˆÞ[˜ÔÙYZÔÝ\RJ
NÂ‚ˆËÈ›Û[YHÛY\‹]]H]Ûˆ	ˆ\ÑÝÛˆ\œ›ÝÈÝ\ÜˆÛÛœÝ›ÛÛY\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]›Û\ÛY\‰ÊNÂˆÛÛœÝ›ÛX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]›Û[X™[	ÊNÂˆÛÛœÝ›Û]]PˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ]›Û[]]IÊNÂ‚ˆÛÛœÝÞ[˜Õ›Û[YURHH
ÚÝÕØ\ÝH˜[ÙJHOˆÂˆÛÛœÝY™•›ÛHXYÛ˜]\Ð”Ý]Kš\Ó]]YÈˆX]›X^
X]›Z[ŠLX]œ›Ý[™
XYÛ˜]\Ð”Ý]K›Û[YHÏÈ
JJNÂˆYˆ
›ÛÛY\ŠH›ÛÛY\‹˜[YHHÝš[™ÊY™•›Û
NÂˆYˆ
›ÛX™[
H›ÛX™[^ÛÛ[H	ÙY™•›ÛIXÂˆYˆ
›Û]]PŠHÂˆ›Û]]P‹š[›™\’SHY™•›ÛOOHÈ	ÉˆÞQLÎÉÈˆ
Y™•›ÛLÈ	ÉˆÞQLNÉÈˆ	ÉˆÞQLNÉÊNÂˆBˆÛÛœÝœ]YHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[Ë\^Y\‰ÊNÂˆYˆ
œ]Y
HÂˆœ]Y›]]YHH[XYÛ˜]\Ð”Ý]Kš\Ó]]YÂˆœ]Y›Û[YHHY™•›ÛÈLÂˆBˆYˆ
ÚÝÕØ\Ý
HÂˆÚÝÓXYÛ˜]\Ð”ÚÜÝ]Ø\Ý
	ÙY™•›ÛOOHÈ	ü'å!È]]Y	Èˆ<'å"ˆ›Û[YNˆ	ÙY™•›ÛIXX
NÂˆBˆNÂ‚ˆ›ÛÛY\Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›Û[YHHX]›X^
X]›Z[ŠL\œÙR[
K\™Ù]˜[YKL
H
JNÂˆXYÛ˜]\Ð”Ý]Kš\Ó]]YHXYÛ˜]\Ð”Ý]K›Û[YHOOHÂˆÞ[˜Õ›Û[YURJYJNÂˆJNÂˆ›Û]]PË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]Kš\Ó]]YH[XYÛ˜]\Ð”Ý]Kš\Ó]]YÂˆYˆ
[XYÛ˜]\Ð”Ý]Kš\Ó]]Y	‰ˆ
XYÛ˜]\Ð”Ý]K›Û[YHÏÈ
HOOH
HÂˆXYÛ˜]\Ð”Ý]K›Û[YHHÂˆBˆÞ[˜Õ›Û[YURJYJNÂˆJNÂˆÞ[˜Õ›Û[YURJ˜[ÙJNÂ‚ˆËÈÛØ˜[Ù^X›Ø\™ÚÜÝ]È[œÚYH›Y\š[^Y\ˆÝZ]N‚ˆËÈHÜXÙNˆ]\ÙHÈ[œ]\ÙBˆËÈH\œ›ÝÓYÈ\œ›ÝÔšYÚˆÙYZÈ˜XÚÝØ\™È›ÜØ\™žHÝ\ÝÛZ^˜X›HÝ\
Y˜][ÎÈÝ\ÜÈ\ÈÜˆÊBˆËÈH\œ›ÝÕ\È\œ›ÝÑÝÛŽˆ›Û[YH\ÈÝÛˆžHIBˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÚÙ^YÝÛ‰Ë
JHOˆÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\Ë\\\‹X›Y\š[\ÝZ]IÊNÂˆYˆ
[[Ù[[Ù[œÝ[K™\Ü^HOOH	Û›Û™IÊH™]\›ŽÂ‚ˆÛÛœÝXÝ]™Q[HØÝ[Y[˜XÝ]™Q[[Y[ÂˆYˆ
XÝ]™Q[
HÂˆÛÛœÝYÈH
XÝ]™Q[YÓ˜[YH	ÉÊKÕ\\Ø\ÙJ
NÂˆYˆ
YÈOOH	ÒS”U	ÈYÈOOH	ÕVT‘PIÈYÈOOH	ÔÑSPÕ	ÈXÝ]™Q[š\ÐÛÛ[Y]X›JHÂˆËÈ[ÝÈÜXÙKÐ\œ›ÝÜÈÛˆ˜[™ÙHÛY\œÈYˆ›Ý\[™È[ˆ^Û[X™\ˆ[œ]ÂˆYˆ
JYÈOOH	ÒS”U	È	‰ˆXÝ]™Q[\HOOH	Ü˜[™ÙIÈ	‰ˆK˜ÛÙHOOH	ÔÜXÙIÊJHÂˆ™]\›ŽÂˆBˆBˆB‚ˆYˆ
K˜ÛÙHOOH	ÔÜXÙIÊHÂˆKœ™]™[Y˜][

NÂˆÙÙÛT^J
NÂˆÚÝÓXYÛ˜]\Ð”ÚÜÝ]Ø\Ý
XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈÈ	ø¥­ˆ^Z[™ÉÈˆ	ø£î]\ÙY	ÊNÂˆH[ÙHYˆ
KšÙ^HOOH	Ð\œ›ÝÓY	ÊHÂˆKœ™]™[Y˜][

NÂˆÙYZÐžQ\™XÝ[ÛŠLJNÂˆH[ÙHYˆ
KšÙ^HOOH	Ð\œ›ÝÔšYÚ	ÊHÂˆKœ™]™[Y˜][

NÂˆÙYZÐžQ\™XÝ[ÛŠJNÂˆH[ÙHYˆ
KšÙ^HOOH	Ð\œ›ÝÕ\	ÊHÂˆKœ™]™[Y˜][

NÂˆXYÛ˜]\Ð”Ý]Kš\Ó]]YH˜[ÙNÂˆXYÛ˜]\Ð”Ý]K›Û[YHHX]›Z[ŠLX]œ›Ý[™

XYÛ˜]\Ð”Ý]K›Û[YHÏÈ
H
ÈJJNÂˆÞ[˜Õ›Û[YURJYJNÂˆH[ÙHYˆ
KšÙ^HOOH	Ð\œ›ÝÑÝÛ‰ÊHÂˆKœ™]™[Y˜][

NÂˆXYÛ˜]\Ð”Ý]K›Û[YHHX]›X^
X]œ›Ý[™

XYÛ˜]\Ð”Ý]K›Û[YHÏÈ
HHJJNÂˆXYÛ˜]\Ð”Ý]Kš\Ó]]YHXYÛ˜]\Ð”Ý]K›Û[YHOOHÂˆÞ[˜Õ›Û[YURJYJNÂˆBˆJNÂ‚ˆËÈØÜX˜™\ˆ˜\ˆÛXÚÈ	ˆ˜YÈÝ\Ü[ˆ›Ø][™ÈQˆÛÛœÝØÜX˜™\•Ü˜\HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ØÜX˜™\‹]Ü˜\	ÊNÂˆYˆ
ØÜX˜™\•Ü˜\
HÂˆ]\ÔØÜX˜š[™ÈH˜[ÙNÂˆÛÛœÝØÜX•Ñ]™[H
JHOˆÂˆÛÛœÝ™XÝHØÜX˜™\•Ü˜\™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝ˜][ÈHX]›X^
X]›Z[ŠK
K˜ÛY[H™XÝ›Y
HÈ™XÝÚY
JNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH˜][È
ˆXYÛ˜]\Ð”Ý]K™\˜][ÛŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆØÜX˜™\•Ü˜\˜Y]™[\Ý[™\Š	Û[Ý\ÙYÝÛ‰Ë
JHOˆÂˆ\ÔØÜX˜š[™ÈHYNÂˆØÜX•Ñ]™[
JNÂˆJNÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù[[Ý™IË
JHOˆÂˆYˆ
\ÔØÜX˜š[™ÊHØÜX•Ñ]™[
JNÂˆJNÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù]\	Ë

HOˆÂˆ\ÔØÜX˜š[™ÈH˜[ÙNÂˆJNÂˆB‚ˆËÈ™\Ù]Ù[XÝÜˆ›ÜÝÛˆ	ˆÙYÛY[Y[]ÛœÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ù[XÝ\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]JK\™Ù]˜[YJNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹Xœ\ØÙ[™K\[	ÊK™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝÙ^HH‹™Ù]]šX]J	Ù]K\™\Ù]	ÊNÂˆYˆ
Ù^JHÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]JÙ^JNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆJNÂˆJNÂ‚ˆËÈØÙ[™HHÛÛ›ÛÈ
Mœ˜[™ÙÛÈÝ]Ý]	ˆMHØ]žHXY[™JBˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]]Ø]žK[[™LIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]KØ]žS[™LHHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YHYNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]]Ø]žK[[™L‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]KØ]žS[™LˆHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YHYNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK]Ø]žK]^	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]KØ]žU^[˜X›YHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[ÙÛËZ[‹][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›ÙÛÒ[•[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[ÙÛËZ[‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›ÙÛÒ[•[YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[ÙÛË\ÚY][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[ÙÛË\ÚY	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[ÙÛËYÛÝËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÐÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[ÙÛËYÛÝËZ[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÒ[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[ÙÛËYÛÝÉÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÒ[[œÚ]_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]K›ÙÛÐÝ]Ý]\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›YHYNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈØÙ[™HLˆÛÛ˜Ù[šXÈ˜XÚÚ[™ÈÚ\\Ë™Z[œšYÚ™\ÜÈ	ˆšXÙH[™\›ÛÛ›ÛÈ
Mˆ	ˆMÊBˆÛÛœÝ[œÝ\™T^ZXY[”›ÙXÝÈH

HOˆÂˆÛÛœÝÚYˆHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ü›ÙXÝ×Ý[™\›	ÈÈŒÍHˆ
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
NÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYÚYˆ
ÈKŒˆXYÛ˜]\Ð”Ý]Kœ^ZXYˆÚYˆ
ÈË
HÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÚYˆ
È‹ŒŽÂˆBˆNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\›ÙXÝÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\Ú\K[Ý]\‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙÚ\SÝ]\‘[˜X›YHK\™Ù]˜ÚXÚÙYÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\Ú\KZ[›™\‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙÚ\R[›™\‘[˜X›YHK\™Ù]˜ÚXÚÙYÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›Ù[Ý]\‹XÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙÝ]\ÛÛÜˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÙZ[›™\‹XÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›Ù[›™\ÛÛÜˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ú\KZ[œÙ]	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙÚ\R[œÙ]H\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\Ú\KZ[œÙ]	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœ›ÙÚ\R[œÙ]IXÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÙXØ\™YÛÝÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙØ\™ÛÝÈH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\›ÙYÛÝÉÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœ›ÙØ\™ÛÝßIXÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›Ù]™Z[XÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›Ù™Z[ÛÛÜˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÙK]™Z[[Ü	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙU™Z[ÜH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\›ÙK]™Z[	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœ›ÙU™Z[ÜIXÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›Ù‹]™Z[[Ü	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›Ù•™Z[ÜH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\›Ù‹]™Z[	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœ›Ù•™Z[ÜIXÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›ÙKXœšYÚ	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙPœšYÚH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\›ÙKXœšYÚ	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœ›ÙPœšYÚIXÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\›Ù‹XœšYÚ	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙœšYÚH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\›Ù‹XœšYÚ	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœ›ÙœšYÚIXÂˆ[œÝ\™T^ZXY[”›ÙXÝÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\›ÙK\šXÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›ÙTšXÙHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXY
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
H
ÈŽ
HÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
H
ÈKÂˆBˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\›Ù‹\šXÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœ›Ù”šXÙHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXY
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
H
ÈKŽ
HÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
H
È‹NÂˆBˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[ÙÛËXÙ[\‹][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[ÙÛËXÙ[\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YKÑš^Y
Š_\ØÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHXYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YH
ÈŒNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ][™\›\ÜYY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K[™\›ÜYYH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[][™\›\ÜYY	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K[™\›ÜYYÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœ›ÙU\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
H
ÈKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^ÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœ›Ù•\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH
XYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒL
H
È‹ŒÎÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈØÙ[™HH\XÛHYÚYÚØ\]Ûš\ÙH	ˆÙ™šXÙH›ÛÛKSÝ]\Ý[™\œÈ
LLLLKLLŠBˆÛÛœÝ[œÝ\™T^ZXY[”ØÙ[™MHH
\ÙLˆH˜[ÙJHOˆÂˆÛÛœÝÍHHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ø\XÛWØØ\]ÛÞ›ÛÛIÈÈŒˆMŒÂˆÛÛœÝÝ]HÍH
È
XYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜYYÏÈŽJH
ÈŒÍNÂˆYˆ
\ÙLŠHÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYÝ]XYÛ˜]\Ð”Ý]Kœ^ZXYˆÝ]
È‹Œ
HÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÝ]
ÈŒMNÂˆBˆH[ÙHÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYÍHXYÛ˜]\Ð”Ý]Kœ^ZXYHÝ]
HÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÍH
ÈX]›Z[ŠŽMK
XYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜYYÏÈŽJH
ÈŒMJNÂˆBˆBˆNÂ‚ˆÛÛœÝ›ØÙ\ÜÐÝ\ÝÛTØÜ™Y[œÚÝ™ÈH
˜]Õ\›
HOˆÂˆYˆ
\˜]Õ\›
H™]\›ŽÂˆYˆ
XYÛ˜]\Ð”Ý]K˜\XÛT™[[Ý™P™ÈOOH˜[ÙJHÂˆXYÛ˜]\Ð”Ý]K˜Ý\ÝÛTØÜ™Y[œÚÝ\›H˜]Õ\›Âˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆ™]\›ŽÂˆBˆÛÛœÝ[YÈH™]È[XYÙJ
NÂˆ[YË›Û›ØYH

HOˆÂˆÛÛœÝÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆËÚYH[YËÚYÂˆËšZYÚH[YËšZYÚÂˆÛÛœÝÝHË™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ™˜]Ò[XYÙJ[YË
NÂˆÛÛœÝ[YÑ]HHÝ™Ù][XYÙQ]JËÚYËšZYÚ
NÂˆÛÛœÝ]HH[YÑ]K™]NÂˆËÈ]XÝÛÜ›™\ˆ˜XÚÙÜ›Ý[™[Z[˜[˜ÙH
Ý\ÜÈ›ÝÚ]H\\ˆØÜ™Y[œÚÝÈ[™\šË[[ÙHØÜ™Y[œÚÝÈJBˆÛÛœÝÛÜ›™\“[HH
]VÌH
È]VÌWH
È]VÌ—JHÈÎÂˆÛÛœÝ\ÓYÚ™ÈHÛÜ›™\“[HˆLŽÂˆ›Üˆ
]HHÈH]K›[™ÝÈH
ÏH
HÂˆÛÛœÝˆH]VÚWKÈH]VÚH
ÈWKˆH]VÚH
È—NÂˆÛÛœÝ[HH
ˆ
ÈÈ
ÈŠHÈÎÂˆYˆ
\ÓYÚ™ÊHÂˆËÈÝš\Ú]KÛYÚ\\ˆ˜XÚÙÜ›Ý[™[™[™\\šÈ^ÈÜš\ÜÚ]HÛÈ]ÜÈÛˆHÜš[\ÛÛˆ˜XÚÙ›ÜBˆYˆ
[HˆŒL
HÂˆ]VÚH
È×HHÂˆH[ÙHÂˆÛÛœÝ^[HHX]›Z[ŠK
ŒŒH[JHÈM
NÂˆ]VÚWHHNÂˆ]VÚH
ÈWHHNÂˆ]VÚH
È—HHÂˆ]VÚH
È×HHX]œ›Ý[™
^[H
ˆMJNÂˆBˆH[ÙHÂˆËÈ\šÈØÜ™Y[œÚÝ˜XÚÙÜ›Ý[™ˆÝš\\šÈ^[ÈÛÈÛ›HYÚ^™[XZ[œÂˆYˆ
[HJHÂˆ]VÚH
È×HHÂˆH[ÙHYˆ
[HMJHÂˆ]VÚH
È×HHX]œ›Ý[™


[HHJHÈL
H
ˆMJNÂˆBˆBˆBˆÝœ][XYÙQ]J[YÑ]K
NÂˆXYÛ˜]\Ð”Ý]K˜Ý\ÝÛTØÜ™Y[œÚÝ\›HËÑ]UT“
	Ú[XYÙKÜ™ÉÊNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆ[YËœÜ˜ÈH˜]Õ\›ÂˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\ØÙ[™MIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YHK\™Ù]˜ÚXÚÙYÂˆÛÛœÝÚÌˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\ÍKXXÝ]™IÊNÂˆYˆ
ÚÌŠHÚÌ‹˜ÚXÚÙYHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\ÍKXXÝ]™IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YHK\™Ù]˜ÚXÚÙYÂˆÛÛœÝÚÌHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\ØÙ[™MIÊNÂˆYˆ
ÚÌJHÚÌK˜ÚXÚÙYHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ù[XÝX\XÛK[[ÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛS[ÙHHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX‹XÛX\‹\ØÜ™Y[œÚÝ	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛS[ÙHH	Û]™IÎÂˆÛÛœÝÙ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ù[XÝX\XÛK[[ÙIÊNÂˆYˆ
Ù[
HÙ[˜[YHH	Û]™IÎÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÚXÚË\™[[Ý™KX™ÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛT™[[Ý™P™ÈHK\™Ù]˜ÚXÚÙYÂˆYˆ
XYÛ˜]\Ð”Ý]K˜Ý\ÝÛTØÜ™Y[œÚÝ˜]Õ\›
HÂˆ›ØÙ\ÜÐÝ\ÝÛTØÜ™Y[œÚÝ™ÊXYÛ˜]\Ð”Ý]K˜Ý\ÝÛTØÜ™Y[œÚÝ˜]Õ\›
NÂˆBˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÛY\‹X\XÛK\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛQ›ÛØØ[HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[X\XÛK\ØØ[IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K˜\XÛQ›ÛØØ[_IXÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]X\XÛKZÚXÚÙ\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛRÚXÚÙ\ˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]X\XÛK[[™LIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛS[™LHHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]X\XÛK[[™L‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛS[™LˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]X\XÛK\ÝX‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛTÝXˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]X\XÛKX›ÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛP›ÙHHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈšY\™XÝ[Û˜[Þ[˜ÈÚ[ˆ\Ù\ˆÛXÚÜÈ[™Y]È^\™XÝHÛˆHÝYÙH
ÛÛ[Y]X›JBˆÛÛœÝš[™ÝYÙQY]X›HH
ÝYÙRYÝ]RÙ^K[œ]Y
HOˆÂˆÛÛœÝ[HØÝ[Y[™Ù][[Y[žRY
ÝYÙRY
NÂˆYˆ
Y[
H™]\›ŽÂˆ[˜Y]™[\Ý[™\Š	ØÛXÚÉË
]ŠHOˆÂˆ]‹œÝÜ›ÜYØ][ÛŠ
NÂˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈH˜[ÙNÂˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŒL	ÊNÂˆJNÂˆ[˜Y]™[\Ý[™\Š	Ú[œ]	Ë

HOˆÂˆXYÛ˜]\Ð”Ý]VÜÝ]RÙ^WHH[^ÛÛ[ÂˆÛÛœÝ[œHØÝ[Y[™Ù][[Y[žRY
[œ]Y
NÂˆYˆ
[œ
H[œ˜[YHH[^ÛÛ[ÂˆØ]™SXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
NÂˆJNÂˆNÂˆš[™ÝYÙQY]X›J	ÛXYÛ˜]\ËXœX\XÛKZÚXÚÙ\‰Ë	Ø\XÛRÚXÚÙ\‰Ë	ÛXYÛ˜]\ËXœZ[œ]X\XÛKZÚXÚÙ\‰ÊNÂˆš[™ÝYÙQY]X›J	ÛXYÛ˜]\ËXœX\XÛK[[™LIË	Ø\XÛS[™LIË	ÛXYÛ˜]\ËXœZ[œ]X\XÛK[[™LIÊNÂˆš[™ÝYÙQY]X›J	ÛXYÛ˜]\ËXœX\XÛK[[™L‰Ë	Ø\XÛS[™L‰Ë	ÛXYÛ˜]\ËXœZ[œ]X\XÛK[[™L‰ÊNÂˆš[™ÝYÙQY]X›J	ÛXYÛ˜]\ËXœX\XÛK\ÝX‰Ë	Ø\XÛTÝX‰Ë	ÛXYÛ˜]\ËXœZ[œ]X\XÛK\ÝX‰ÊNÂˆš[™ÝYÙQY]X›J	ÛXYÛ˜]\ËXœX\XÛKX›ÙIË	Ø\XÛP›ÙIË	ÛXYÛ˜]\ËXœZ[œ]X\XÛKX›ÙIÊNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÛY\‹ZYÚYÚ\ÜYY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜYYH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[ZYÚYÚ\ÜYY	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜYYÑš^Y
Š_\ØÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÛÛÜ‹ZYÚYÚ	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÛÛÜˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÛY\‹ZYÚYÚ[Ü	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÜXÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÛY\‹XØ\]ÛX\^	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜Ø\]Û\^HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[XØ\]ÛX\^	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K˜Ø\]Û\^_IXÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÛY\‹^›ÛÛ[Ý]Y\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›Ù™šXÙV›ÛÛSÝ]\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[^›ÛÛ[Ý]Y\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›Ù™šXÙV›ÛÛSÝ]\‹Ñš^Y
Š_\ØÂˆ[œÝ\™T^ZXY[”ØÙ[™MJYJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÝ\ÝÛHØÜ™Y[œÚÝ\ØYÚ]]]È˜XÚÙÜ›Ý[™™[[Ý˜[ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XÝ\ÝÛK\ØÜ™Y[œÚÝ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆÛÛœÝ™XY\ˆH™]Èš[T™XY\Š
NÂˆ™XY\‹›Û›ØYH
ØY]ŠHOˆÂˆÛÛœÝÜ˜Õ\›HØY]‹\™Ù]œ™\Ý[ÂˆXYÛ˜]\Ð”Ý]K˜Ý\ÝÛTØÜ™Y[œÚÝ˜]Õ\›HÜ˜Õ\›ÂˆXYÛ˜]\Ð”Ý]K˜\XÛS[ÙHH	ÜØÜ™Y[œÚÝ	ÎÂˆÛÛœÝÙ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ù[XÝX\XÛK[[ÙIÊNÂˆYˆ
Ù[
HÙ[˜[YHH	ÜØÜ™Y[œÚÝ	ÎÂˆ›ØÙ\ÜÐÝ\ÝÛTØÜ™Y[œÚÝ™ÊÜ˜Õ\›
NÂˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆNÂˆ™XY\‹œ™XY\Ñ]UT“
š[JNÂˆJNÂ‚ˆËÈš[H™\XÙH[œ]È›ÜˆÙ™šXÙH[™Ø\]ÛˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]Yš[K[Ù™šXÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆÛÛœÝ™XY\ˆH™]Èš[T™XY\Š
NÂˆ™XY\‹›Û›ØYH
]ŠHOˆÂˆXYÛ˜]\Ð”Ý]K›Ù™šXÙTÝÕ\›H]‹\™Ù]œ™\Ý[Âˆ[œÝ\™T^ZXY[”ØÙ[™MJYJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆ™XY\‹œ™XY\Ñ]UT“
š[JNÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]Yš[KXØ\]Û	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆÛÛœÝ™XY\ˆH™]Èš[T™XY\Š
NÂˆ™XY\‹›Û›ØYH
]ŠHOˆÂˆXYÛ˜]\Ð”Ý]K˜Ø\]ÛÝ]Ý]\›H]‹\™Ù]œ™\Ý[Âˆ[œÝ\™T^ZXY[”ØÙ[™MJ˜[ÙJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆ™XY\‹œ™XY\Ñ]UT“
š[JNÂˆJNÂ‚ˆËÈØÙ[™HÈÜ[›š[™ÈX\ÛØ™H	ˆØ]žK]ËQ›]XY[™H\Ý[™\œÈ
N	ˆNJBˆÛÛœÝ[œÝ\™T^ZXY[‘ÛØ™HH

HOˆÂˆÛÛœÝÈHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	ÙÛØ™WÝØ]žWÛ›Ý[™ÉÈÈŒMHˆ‹NÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYÈ
ÈˆXYÛ˜]\Ð”Ý]Kœ^ZXYˆÈ
ÈËŒJHÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÈ
È‹ŒÂˆBˆNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKYÛØ™IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]YÛØ™K]^	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K™ÛØ™RXY[™HHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YHYNÂˆ[œÝ\™T^ZXY[‘ÛØ™J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœYÛØ™K\Ü[‹\ÜYY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K™ÛØ™TÜ[”ÜYYH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[YÛØ™K\Ü[‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K™ÛØ™TÜ[”ÜYYp¬ÜØÂˆ[œÝ\™T^ZXY[‘ÛØ™J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœYÛØ™K\Ü[‹Y\‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K™ÛØ™TÜ[‘\ˆHK\™Ù]˜[YNÂˆ[œÝ\™T^ZXY[‘ÛØ™J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^Ž	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]K™ÛØ™U\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YHYNÂˆ[œÝ\™T^ZXY[‘ÛØ™J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÜ˜[[\ˆ^Y\ˆH
LŠHÛÛ›ÛÂˆÛÛœÝ[\ÔØÙ[™P•[YHH
ØØ[
HOˆÂˆÛÛœÝÙ™œÙ]HXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ù[ÜÝÜžWÙ›ÝÉÂˆÈ
XYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YOOH˜[ÙHÈLŒˆ
XYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YÈËŒŒˆL
JBˆˆŒÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHX]›X^
Ù™œÙ]
ÈØØ[
NÂˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[KZ[‹X[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K›R[[š[HHK\™Ù]˜[YNÂˆ[\ÔØÙ[™P•[YJXYÛ˜]\Ð”Ý]K›R[•[YHHŒMJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[K[Ý]X[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K›SÝ][š[HHK\™Ù]˜[YNÂˆ[\ÔØÙ[™P•[YJXYÛ˜]\Ð”Ý]K›SÝ][YHHŒMJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[KZ[‹][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›R[•[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[KZ[‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›R[•[YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[K[Ý]][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›SÝ][YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[K[Ý]	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›SÝ][YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÜ˜[[\ˆ^Y\ˆˆ
LÊHÛÛ›ÛÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹Z[‹X[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K›’[[š[HHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YHYNÂˆ[\ÔØÙ[™P•[YJXYÛ˜]\Ð”Ý]K›’[•[YHHŒMJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹[Ý]X[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]K›“Ý][š[HHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YHYNÂˆ[\ÔØÙ[™P•[YJXYÛ˜]\Ð”Ý]K›“Ý][YHHŒMJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹Z[‹][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›’[•[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[‹Z[‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›’[•[YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹[Ý]][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›“Ý][YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[‹[Ý]	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›“Ý][YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ˜XÚÙ›ÜÛÛÜˆ	ˆ][ÜÜ\™H\Ý[™\œÈ
L
BˆÛÛœÝÛ˜XÚÙ›ÜÛÛÜÚ[™ÙHH
™]ÐÛÛÜŠHOˆÂˆXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜˆH™]ÐÛÛÜŽÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆÛÛœÝ[ÛÛHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX˜XÚÙ›ÜXÛÛÜ‰ÊNÂˆÛÛœÝ[ÛÛˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX˜XÚÙ›ÜXÛÛÜ‹\]ZXÚÉÊNÂˆYˆ
[ÛÛJH[ÛÛK˜[YHH™]ÐÛÛÜŽÂˆYˆ
[ÛÛŠH[ÛÛ‹˜[YHH™]ÐÛÛÜŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX˜XÚÙ›ÜXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÛ˜XÚÙ›ÜÛÛÜÚ[™ÙJK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX˜XÚÙ›ÜXÛÛÜ‹\]ZXÚÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÛ˜XÚÙ›ÜÛÛÜÚ[™ÙJK\™Ù]˜[YJJNÂ‚ˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹XœX™Ë\ÝØ]Ú	ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝÛÛH‹™Ù]]šX]J	Ù]KX™ËXÛÛÜ‰ÊNÂˆYˆ
ÛÛ
HÛ˜XÚÙ›ÜÛÛÜÚ[™ÙJÛÛ
NÂˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX˜XÚÙ›Ü\Ü™XY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÜ™XYH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[X˜XÚÙ›Ü\Ü™XY	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÜ™XYIXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\™\Ù]X™ËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HˆŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆÛÛœÝÛ•\ØY˜XÚÙ›Ü[XYÙHH
š[JHOˆÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^Œ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÛ•\ØY˜XÚÙ›Ü[XYÙJK\™Ù]™š[\ÏË–ÌJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^ŒXØ\™	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÛ•\ØY˜XÚÙ›Ü[XYÙJK\™Ù]™š[\ÏË–ÌJJNÂ‚ˆËÈÝ]Ý]HÛÝÈ]\˜H\Ý[™\œÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[KYÛÝËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›QÛÝÐÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[KYÛÝËZ[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›QÛÝÒ[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[KYÛÝÉÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›QÛÝÒ[[œÚ]_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÝ]Ý]ˆÛÝÈ]\˜H\Ý[™\œÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹YÛÝËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›‘ÛÝÐÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ[‹YÛÝËZ[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K›‘ÛÝÒ[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[[‹YÛÝÉÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]K›‘ÛÝÒ[[œÚ]_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÛÝ[\ˆ	ˆ˜XÚÙÜ›Ý[™˜YHÛÛ›ÛÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXÛÝ[\‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]ZXY[™IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]KšXY[™HHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆHYNÂˆÛÛœÝÚÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXÛÝ[\‰ÊNÂˆYˆ
ÚÊHÚË˜ÚXÚÙYHYNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\ÝX˜Ø\[Û‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]KœÝX˜Ø\[ÛˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆËÈØÙ[™Hˆš[\ˆÛ]Ú	ˆ›Ø][™ÈØ\™\Ý[™\œÈ
›ÈÜ˜[[\ˆÝY[ÊBˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\š[\‹\™\Ù]\ÜÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™˜YÖHÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™˜YÖHHÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\˜YÖHÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\˜YÖHHÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\˜YÖHÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\˜YÖHHÂˆXYÛ˜]\Ð”Ý]Kœš[\’\›Ñ˜YÖHÂˆXYÛ˜]\Ð”Ý]Kœš[\’\›Ñ˜YÖHHÂˆXYÛ˜]\Ð”Ý]Kœš[\XØÑ˜YÖHÂˆXYÛ˜]\Ð”Ý]Kœš[\XØÑ˜YÖHHÂˆXYÛ˜]\Ð”Ý]Kœš[\•ÜØ\™SÙ™œÙ]HÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\SÙ™œÙ]HÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ø\HŒÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]H[ÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]HH[ÂˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÜ™X]Ü‹\Ý[K\Ù[XÝ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝÝ[RÙ^HHK\™Ù]˜[YNÂˆXYÛ˜]\Ð”Ý]K˜Ü™X]Ü”Ý[HHÝ[RÙ^NÂˆYˆ
Ý[RÙ^HOOH	ÛXYÛ˜]\×Ú[™\ÝYØ]]™IÊHÂˆXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜˆH	ÈÎNL	ÎÂˆXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÛÛÜˆH	ÈØŽLXÌXÉÎÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝPÛÛÜˆH	ÈÙNYL‰ÎÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝPÛÛÜˆH	ÈÙNYL‰ÎÂˆH[ÙHYˆ
Ý[RÙ^HOOH	Ú˜[Y\×Ú˜[šWÙØÝIÊHÂˆXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜˆH	ÈÌŒMÌ˜IÎÂˆXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÛÛÜˆH	ÈÌŽÍÉÎÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝPÛÛÜˆH	ÈÌÎ™Ž	ÎÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝPÛÛÜˆH	ÈÌÎ™Ž	ÎÂˆH[ÙHYˆ
Ý[RÙ^HOOH	Ý›ÞÙY]ÜšX[	ÊHÂˆXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜˆH	ÈÌYLŽLØ‰ÎÂˆXYÛ˜]\Ð”Ý]K˜\XÛRYÚYÚÛÛÜˆH	ÈÙXXŒÌ	ÎÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝPÛÛÜˆH	ÈÙXXŒÌ	ÎÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝPÛÛÜˆH	ÈÙXXŒÌ	ÎÂˆBˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹YÛ]Ú][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛ]Ú][YIÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹YÛ]ÚY\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú\ˆH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛ]ÚY\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú\Ÿ[\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹YÛ]ÚZ[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛ]ÚZ[	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[[œÚ]_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹^›ÛÛKY\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛQ\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹^›ÛÛKY\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛQ\‹Ñš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹^›ÛÛK\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTØØ[HH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹^›ÛÛK\ØØ[IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTØØ[KÑš^Y
Š_^Âˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\Û]Y[^IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”Û][^HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹\Û]Y[^IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\”Û][^_[\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹][™›ÛY\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\•[™›Û\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹][™›ÛY\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\•[™›Û\‹Ñš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹]ÜØ\™^IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\•ÜØ\™SÙ™œÙ]H\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹]ÜØ\™^IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\•ÜØ\™SÙ™œÙ]Ñš^Y
J_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XØ\^IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\SÙ™œÙ]H\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XØ\^IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\SÙ™œÙ]Ñš^Y
J_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XØ\™YØ\	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ø\H\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XØ\™YØ\	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ø\Ñš^Y
J_IXÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYKÊHXYÛ˜]\Ð”Ý]Kœ^ZXYHLŒÎÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹Y›Û\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘›ÛØØ[HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y›Û\ØØ[IÊNÂˆYˆ
›
H›^ÛÛ[H›Û	ÛXYÛ˜]\Ð”Ý]Kœš[\‘›ÛØØ[_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹\Ù\šY\ÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ù\šY\ÈHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹]]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™]HHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹]]KXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\•]PÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹]]K]ÙZYÚ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\•]UÙZYÚHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹\šXÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™šXÙHHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛK\š[\‹\ÝšZÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”ÝšZÙQ[˜X›YHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\ÝšZÙKXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”ÝšZÙPÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\ÝšZÙK]XÚÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”ÝšZÙUXÚÈH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ù[XÝ\š[\‹\Ý\œÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™Ý\œÈH\œÙR[
K\™Ù]˜[YKL
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\Ý\‹XÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”Ý\ÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹Y\ØÛÝ[	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™\ØÛÝ[šXÙHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYJHXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹Y\ØÛÝ[XÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘\ØÛÝ[ÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYJHXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹Y\ØÛÝ[]ÙZYÚ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘\ØÛÝ[ÙZYÚHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYJHXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹\ÝØÚÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝØÚÕ^HK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYKŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHKŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\ÝØÚËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”ÝØÚÐÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYKŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHKŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹XÝIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝU^HK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYKÊHXYÛ˜]\Ð”Ý]Kœ^ZXYH‹ŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝKXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÝPÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYKÊHXYÛ˜]\Ð”Ý]Kœ^ZXYH‹ŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹Y›\ÚZ[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y›\ÚZ[	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú[[œÚ]_IXÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH‹ŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹Y›\ÚY\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y›\ÚY\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\‘›\Ú\‹Ñš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙK]]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙU]HHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙK\šXÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTšXÙHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\šYÙK\šXÙKXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTšXÙPÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\šYÙK\šXÙK]ÙZYÚ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTšXÙUÙZYÚHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXØ\šYÙK\ÝšZÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTÝšZÙHHK\™Ù]˜ÚXÚÙYÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙK\ÝX‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙTÝXˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XØ\šYÙKXÝIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙPÝHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ\šYÙKXÝKXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙPÝPÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›K]]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›U]HHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›K\šXÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÛÛ\]X›K\šXÙKXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙPÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÛÛ\]X›K\šXÙK]ÙZYÚ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TšXÙUÙZYÚHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]ÙÙÛKXÛÛ\]X›K\ÝšZÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TÝšZÙHHK\™Ù]˜ÚXÚÙYÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›K\ÝX‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›TÝXˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]XÛÛ\]X›KXÝIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝHHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÛÛ\]X›KXÝKXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›PÝPÛÛÜˆHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHMNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\\˜[^\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”\˜[^ØØ[HH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹\\˜[^\ØØ[IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\”\˜[^ØØ[KÑš^Y
Š_^ÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHLŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹\\˜[^Y\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\”\˜[^\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹\\˜[^Y\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\”\˜[^\‹Ñš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\ÜYY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\ÜYY	ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹Y^]X›\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\‘^]›\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹Y^]X›\‰ÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\‘^]›\‹Ñš^Y
J_\ÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYMÊHXYÛ˜]\Ð”Ý]Kœ^ZXYHMKŒÎÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹]Ø\›‹X›[šÜÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\•Ø\››[šÜÈH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹]Ø\›‹X›[šÜÉÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\•Ø\››[šÜß^ÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYMÊHXYÛ˜]\Ð”Ý]Kœ^ZXYHMKŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹YÛÝËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÐÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XØ\™X™ÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™™ÐÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹XÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹YÛÝË\˜Y]\ÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÔ˜Y]\ÈH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹YÛÝÉÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÔ˜Y]\ßXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XØ\™\˜Y]\ÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™˜Y]\ÈH\œÙR[
K\™Ù]˜[YKL
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹Z\›ÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆÛÛœÝ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]Kœš[\’\›Õ\›H\›ÂˆXYÛ˜]\Ð”Ý]Kœš[\”™[™\“[ÙHH	ÝZ	ÎÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹XØ\™][X‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™[X•\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹XØ\šYÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙU[X•\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYËŽ
HXYÛ˜]\Ð”Ý]Kœ^ZXYHKŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹XÛÛ\]X›IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›U[X•\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLŒŠHXYÛ˜]\Ð”Ý]Kœ^ZXYHLKÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]\š[\‹XXØÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœš[\XØÙ\ÜÛÜšY\Õ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX™ËY˜YK][YIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[X™ËY˜YIÊNÂˆYˆ
›
H›^ÛÛ[H˜YH	ÛXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YKÑš^Y
Š_\ØÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÝ\ÝÛHÝ]Ý][XYÙH™\XÙ[Y[\ØYÈ[ˆ^Y\ˆÝXÚÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^Œ‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]K›Q[˜X›YHYNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]\ØY^ŒÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœš[X\žPÝ]Ý]\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]K›‘[˜X›YHYNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ
ÈQVQTˆ
\ØY	ˆÜ]ÛˆH™]È[™\[™[Ý]Ý]^Y\ˆÛˆÝYÙH	ˆ[ˆ[œÜXÝÜŠBˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXYY^˜K[^Y\‹Z[œ]	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆÛÛœÝYH	Ù^˜WÉÈ
È]K››ÝÊ
NÂˆÛÛœÝ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆYˆ
P\œ˜^Kš\Ð\œ˜^JXYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]ÊJHXYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]ÈH×NÂˆXYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]Ëœ\Ú
ÂˆYˆ˜[YNˆš[K›˜[YKˆ\›ˆ[˜X›YˆYKˆˆLˆØØ[NˆNˆÛÝÐÛÛÜŽˆ	ÈÙ™™™™™‰ËˆÛÝÒ[[œÚ]NˆKˆ[•[YNˆKˆÝ][YNˆX]›X^
ËKXYÛ˜]\Ð”Ý]K™\˜][ÛˆHŽ
Kˆ[[š[Nˆ	Ø›ÝÛWÝ×Ý\	ËˆÝ][š[Nˆ	Ù˜YWÛÝ]	ÂˆJNÂˆ™[™\“XYÛ˜]\Ð”^˜S^Y\œÔÝXÚÊ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\ŠYYJNÂˆK\™Ù]˜[YHH	ÉÎÂˆJNÂ‚ˆËÈ^˜H^Y\ˆ[œÜXÝÜˆÛÛ›ÛÈ
ÛÝÈÛÛÜ‹ÛÝÈ[[œÚ]KÜÚ][Û‹ØØ[JBˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜KYÛÝËXÛÛÜ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

JHOˆKšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ŠNÂˆYˆ
^
HÂˆ^™ÛÝÐÛÛÜˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜KYÛÝËZ[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

JHOˆKšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ŠNÂˆYˆ
^
HÂˆ^™ÛÝÒ[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[Y^˜KYÛÝÉÊNÂˆYˆ
›
H›^ÛÛ[H	Ù^™ÛÝÒ[[œÚ]_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜K^	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

JHOˆKšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ŠNÂˆYˆ
^
HÂˆ^žH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[Y^˜K^	ÊNÂˆYˆ
›
H›^ÛÛ[H	Ù^žIXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY^˜K\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

JHOˆKšYOOHXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ŠNÂˆYˆ
^
HÂˆ^œØØ[HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[Y^˜K\ØØ[IÊNÂˆYˆ
›
H›^ÛÛ[H	Ù^œØØ[_IXÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆJNÂ‚ˆËÈ›Ø][™ÈÝYÙHÙ[XÝ[ÛˆÛÛ˜\ˆ
]ZXÚÈÛÝÈÝØ]Ú\Ë™\XÙKÛ™JBˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹XœY›Ø]YÛÝÉÊK™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝÛÛH‹™Ù]]šX]J	Ù]KXÛÛÜ‰ÊH	ÈÙ™™™™™‰ÎÂˆÛÛœÝÙ[HXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ŽÂˆYˆ
Ù[OOH	Üš[\—Ú\›ÉÈÙ[OOH	Üš[\—ØØ\™	ÈÙ[OOH	Üš[\—ØØ\šYÙIÈÙ[OOH	Üš[\—ØÛÛ\]X›IÈÙ[OOH	Üš[\—ØXØÙ\ÜÛÜšY\ÉÊHXYÛ˜]\Ð”Ý]Kœš[\Ø\™ÛÝÐÛÛÜˆHÛÛÂˆ[ÙHYˆ
Ù[OOH	Þ	ÈÙ[OOH	ÞIÊHXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÐÛÛÜˆHÛÛÂˆ[ÙHYˆ
Ù[OOH	ÞŒ‰ÊHXYÛ˜]\Ð”Ý]K›QÛÝÐÛÛÜˆHÛÛÂˆ[ÙHYˆ
Ù[OOH	ÞŒÉÊHXYÛ˜]\Ð”Ý]K›‘ÛÝÐÛÛÜˆHÛÛÂˆ[ÙHYˆ
Ù[OOH	ÞŒ	ÊHXYÛ˜]\Ð”Ý]K˜˜XÚÙ›ÜÛÛÜˆHÛÛÂˆ[ÙHYˆ
Ù[	‰ˆÙ[œÝ\ÕÚ]
	Ù^˜WÉÊJHÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

JHOˆKšYOOHÙ[
NÂˆYˆ
^
H^™ÛÝÐÛÛÜˆHÛÛÂˆBˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY›Ø]]\ØY	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆÛÛœÝ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆÛÛœÝÙ[HXYÛ˜]\Ð”Ý]KœÙ[XÝY^Y\ŽÂˆYˆ
Ù[OOH	Üš[\—Ú\›ÉÊHÂˆXYÛ˜]\Ð”Ý]Kœš[\’\›Õ\›H\›ÂˆXYÛ˜]\Ð”Ý]Kœš[\”™[™\“[ÙHH	ÝZ	ÎÂˆH[ÙHYˆ
Ù[OOH	Üš[\—ØØ\™	ÊHÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™[X•\›H\›ÂˆH[ÙHYˆ
Ù[OOH	Üš[\—ØØ\šYÙIÊHÂˆXYÛ˜]\Ð”Ý]Kœš[\Ø\šYÙU[X•\›H\›ÂˆH[ÙHYˆ
Ù[OOH	Üš[\—ØÛÛ\]X›IÊHÂˆXYÛ˜]\Ð”Ý]Kœš[\ÛÛ\]X›U[X•\›H\›ÂˆH[ÙHYˆ
Ù[OOH	Üš[\—ØXØÙ\ÜÛÜšY\ÉÊHÂˆXYÛ˜]\Ð”Ý]Kœš[\XØÙ\ÜÛÜšY\Õ\›H\›ÂˆH[ÙHYˆ
Ù[OOH	Þ	ÈÙ[OOH	ÞIÊHXYÛ˜]\Ð”Ý]K›ÙÛÐÝ]Ý]\›H\›Âˆ[ÙHYˆ
Ù[OOH	ÞŒ‰ÊHXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›H\›Âˆ[ÙHYˆ
Ù[OOH	ÞŒÉÊHXYÛ˜]\Ð”Ý]Kœš[X\žPÝ]Ý]\›H\›Âˆ[ÙHYˆ
Ù[OOH	Þ‰ÊHXYÛ˜]\Ð”Ý]Kœ›ÙU\›H\›Âˆ[ÙHYˆ
Ù[OOH	ÞÉÊHXYÛ˜]\Ð”Ý]Kœ›Ù•\›H\›Âˆ[ÙHYˆ
Ù[OOH	ÞŽ	ÊHXYÛ˜]\Ð”Ý]K™ÛØ™U\›H\›Âˆ[ÙHYˆ
Ù[OOH	ÞŒ	ÊHÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Üš[\—ÙÛ]ÚØØ\™	ÊHXYÛ˜]\Ð”Ý]Kœš[\•X›P™Õ\›H\›Âˆ[ÙHXYÛ˜]\Ð”Ý]K˜™Ô]U\›H\›ÂˆBˆ[ÙHYˆ
Ù[	‰ˆÙ[œÝ\ÕÚ]
	Ù^˜WÉÊJHÂˆÛÛœÝ^H
XYÛ˜]\Ð”Ý]K™^˜PÝ]Ý]È×JK™š[™

JHOˆKšYOOHÙ[
NÂˆYˆ
^
H^\›H\›Âˆ™[™\“XYÛ˜]\Ð”^˜S^Y\œÔÝXÚÊ
NÂˆBˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœY›Ø]YÛ™IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝ›Ø]˜\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœY›Ø][™Ë]ÛÛ˜\‰ÊNÂˆYˆ
›Ø]˜\ŠH›Ø]˜\‹œÝ[K™\Ü^HH	Û›Û™IÎÂˆÚ[™ÝË—ÛXYÛ˜]\Ð”ÝYÙTÙ[XÝY^Y\ˆH[ÂˆÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆH[ÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJ[
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœYY]]Ø]žIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞIÊNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœZ[œ]]Ø]žK[[™LIÊOË™›ØÝ\Ê
NÂˆJNÂ‚ˆËÈÜSY[\]\ÈXœ˜\žH˜]Ù\ˆ[œÚYHÝZ]BˆÛÛœÝœ˜]Ù\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]Y˜]Ù\‰ÊNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ[[ÙK]šY[ÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
\[ÙˆÚ[™ÝËœÞ[˜Õ[š]™\œØ[ÑÝYÙS[ÙHOOH	Ù[˜Ý[Û‰ÊHÂˆÚ[™ÝËœÞ[˜Õ[š]™\œØ[ÑÝYÙS[ÙJ˜[ÙJNÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ[[ÙKLÙ	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
\[ÙˆÚ[™ÝËœÞ[˜Õ[š]™\œØ[ÑÝYÙS[ÙHOOH	Ù[˜Ý[Û‰ÊHÂˆÚ[™ÝËœÞ[˜Õ[š]™\œØ[ÑÝYÙS[ÙJYJNÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœLÙYY]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
ÜÝ\ÝÛZ^™\”Ý]K˜Ý\œ™[ËšYOOH	Ü™YØX\™\‹[˜]]™LÙ\Ý\™˜XÙKXZ[\‰ÊHÂˆYˆ
\[ÙˆÚ[™ÝË›Ü[“˜]]™LÑÛÜšÜÚÜOOH	Ù[˜Ý[Û‰ÊHÂˆÚ[™ÝË›Ü[“˜]]™LÑÛÜšÜÚÜ

NÂˆ™]\›ŽÂˆBˆBˆÛÛœÝ™^ÑH]ÜÝ\ÝÛZ^™\”Ý]Kš\ÌÑ[ÙNÂˆYˆ
\[ÙˆÚ[™ÝËœÞ[˜Õ[š]™\œØ[ÑÝYÙS[ÙHOOH	Ù[˜Ý[Û‰ÊHÂˆÚ[™ÝËœÞ[˜Õ[š]™\œØ[ÑÝYÙS[ÙJ™^Ñ
NÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ[Ü[‹Y˜]Ù\‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
œ˜]Ù\ŠHœ˜]Ù\‹œÝ[K™\Ü^HHœ˜]Ù\‹œÝ[K™\Ü^HOOH	Ù›^	ÈÈ	Û›Û™IÈˆ	Ù›^	ÎÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœXÛÜÙKY˜]Ù\‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
œ˜]Ù\ŠHœ˜]Ù\‹œÝ[K™\Ü^HH	Û›Û™IÎÂˆJNÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜œY˜]Ù\‹]XØ\™	ÊK™›Ü‘XXÚ

Ø\™
HOˆÂˆØ\™˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝÙ^HHØ\™™Ù]]šX]J	Ù]K\™\Ù]	ÊNÂˆYˆ
Ù^JHÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]JÙ^JNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆYˆ
œ˜]Ù\ŠHœ˜]Ù\‹œÝ[K™\Ü^HH	Û›Û™IÎÂˆJNÂˆJNÂ‚ˆËÈÜTšYÚX]\ˆšY]È	ˆ[ØÜ™Y[ˆÙÙÛ\È
X]Ú\È[XYÙHÊBˆÛÛœÝÙÙÛSXYÛ˜]\Ð”X]\ˆH

HOˆÂˆXYÛ˜]\Ð”Ý]KX]\“[ÙHH[XYÛ˜]\Ð”Ý]KX]\“[ÙNÂˆÛÛœÝ\ÕHXYÛ˜]\Ð”Ý]KX]\“[ÙNÂˆÛÛœÝˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ]X]\‰ÊNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]X]\‹[X™[	ÊNÂˆÛÛœÝØ[˜\Ð›ÞHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXØ[˜\ËX›Þ	ÊNÂˆÛÛœÝÝYÙQ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝYÙIÊNÂˆÛÛœÝÝÜžX›Ø\™˜\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝÜžX›Ø\™XÛÛZ[™\‰ÊNÂˆÛÛœÝ^X˜XÚÐ˜\ˆHØÝ[Y[œ]Y\žTÙ[XÝÜŠ	ÈÛXYÛ˜]\ËXœXØ[˜\ËX›Þˆ]Ž›\ÝXÚ[	ÊNÂˆÛÛœÝYHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\^Y\‹ZY	ÊNÂ‚ˆYˆ
ŠHÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H\ÕÈ	Ü™Ø˜JMŽKËŒŽ
IÈˆ	Ü™Ø˜JMKMË‹ŽJIÎÂˆ‹œÝ[K˜›Ü™\ÛÛÜˆH\ÕÈ	ÈØÌ˜ÉÈˆ	Ü™Ø˜JMKMKMKŒN
IÎÂˆ‹œÝ[K˜ÛÛÜˆH\ÕÈ	ÈÙ™™™™™‰Èˆ	ÈØØ™YLIÎÂˆ‹œÝ[K˜›ÞÚYÝÈH\ÕÈ	ÌM™Ø˜JMŽKË
IÈˆ	Û›Û™IÎÂˆBˆYˆ
›
H›^ÛÛ[H\ÕÈ	Ñ^]X]\‰Èˆ	ÕX]\ˆšY]ÉÎÂ‚ˆYˆ
ÝÜžX›Ø\™˜\ŠHÝÜžX›Ø\™˜\‹œÝ[K™\Ü^HH\ÕÈ	Û›Û™IÈˆ	Ù›^	ÎÂˆYˆ
^X˜XÚÐ˜\ŠH^X˜XÚÐ˜\‹œÝ[K™\Ü^HH\ÕÈ	Û›Û™IÈˆ	Ù›^	ÎÂˆYˆ
Y
HYœÝ[K™\Ü^HH\ÕÈ	Û›Û™IÈˆ	ÉÎÂ‚ˆYˆ
Ø[˜\Ð›Þ
HÂˆYˆ
\Õ
HÂˆØ[˜\Ð›ÞœÝ[KœY[™ÈH	Ì	ÎÂˆØ[˜\Ð›ÞœÝ[K˜›Ü™\ˆH	Û›Û™IÎÂˆØ[˜\Ð›ÞœÝ[K˜˜XÚÙÜ›Ý[™H	Ý˜[œÜ\™[	ÎÂˆØ[˜\Ð›ÞœÝ[K™Ø\H	Ì	ÎÂˆØ[˜\Ð›ÞœÝ[K™›^H	ÌIÎÂˆØ[˜\Ð›ÞœÝ[KšZYÚH	ÌL	IÎÂˆØ[˜\Ð›ÞœÝ[K›Z[’ZYÚH	Ì	ÎÂˆH[ÙHÂˆØ[˜\Ð›ÞœÝ[KœY[™ÈH	ÉÎÂˆØ[˜\Ð›ÞœÝ[K˜›Ü™\ˆH	ÉÎÂˆØ[˜\Ð›ÞœÝ[K˜˜XÚÙÜ›Ý[™H	ÉÎÂˆØ[˜\Ð›ÞœÝ[K™Ø\H	ÉÎÂˆØ[˜\Ð›ÞœÝ[K™›^H	ÌIÎÂˆØ[˜\Ð›ÞœÝ[KšZYÚH	ÉÎÂˆØ[˜\Ð›ÞœÝ[K›Z[’ZYÚH	ÉÎÂˆBˆB‚ˆYˆ
ÝYÙQ[
HÂˆYˆ
\Õ
HÂˆÝYÙQ[œÝ[K›X^ZYÚH	ØØ[ÊšHŒ
IÎÂˆÝYÙQ[œÝ[KšZYÚH	ÌL	IÎÂˆÝYÙQ[œÝ[K›Z[’ZYÚH	Í	ÎÂˆÝYÙQ[œÝ[K™›^H	ÌIÎÂˆÝYÙQ[œÝ[K˜›Ü™\”˜Y]\ÈH	ÌM	ÎÂˆÝYÙQ[œÝ[K˜›Ü™\ˆH	Ì\ÛÛY™Ø˜JMKMKMKŒ
IÎÂˆÝYÙQ[œÝ[K›Ý™\™›ÝÈH	ÚY[‰ÎÂˆH[ÙHÂˆÝYÙQ[œÝ[K›X^ZYÚH	ÍŒ	ÎÂˆÝYÙQ[œÝ[KšZYÚH	ÉÎÂˆÝYÙQ[œÝ[K›Z[’ZYÚH	ÉÎÂˆÝYÙQ[œÝ[K™›^H	ÉÎÂˆÝYÙQ[œÝ[K˜›Ü™\”˜Y]\ÈH	ÌL	ÎÂˆÝYÙQ[œÝ[K˜›Ü™\ˆH	Ì\ÛÛY™Ø˜JMKMKMKŒ
IÎÂˆÝYÙQ[œÝ[K›Ý™\™›ÝÈH	ÚY[‰ÎÂˆBˆBˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ]X]\‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÙÙÛSXYÛ˜]\Ð”X]\ŠNÂ‚ˆÛÛœÝÙÙÛSXYÛ˜]\Ð”[ØÜ™Y[ˆH

HOˆÂˆÛÛœÝÝYÙQ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝYÙIÊNÂˆYˆ
\ÝYÙQ[
H™]\›ŽÂˆYˆ
YØÝ[Y[™[ØÜ™Y[‘[[Y[
HÂˆÝYÙQ[œ™\]Y\Ý[ØÜ™Y[ËŠ
K˜Ø]Ú


HOˆßJNÂˆH[ÙHÂˆØÝ[Y[™^][ØÜ™Y[ËŠ
K˜Ø]Ú


HOˆßJNÂˆBˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœY[ØÜ™Y[‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÙÙÛSXYÛ˜]\Ð”[ØÜ™Y[ŠNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœZYY^[™	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÙÙÛSXYÛ˜]\Ð”[ØÜ™Y[ŠNÂ‚ˆËÈ›ÝÛHÙ\]Y[˜ÙHÝÜžX›Ø\™ØÙ[™HØ\™È	ˆ
ÈYØÙ[™H	ˆY]Y[ÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜œ\ÝÜžX›Ø\™\ØÙ[™KXØ\™	ÊK™›Ü‘XXÚ

Ø\™
HOˆÂˆØ\™˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝ\™Ù]ØÙ[™HHØ\™™Ù]]šX]J	Ù]K\ØÙ[™KXØ\™	ÊNÂˆYˆ
\™Ù]ØÙ[™HOOH	Üš[\—ÙÛ]ÚØØ\™	ÊHÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]J	Üš[\—ÙÛ]ÚØØ\™	ÊNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	Üš[\—Ú\›ÉÊNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆH[ÙHYˆ
XYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ù[ÜÝÜžWÙ›ÝÉÊHÂˆYˆ
\™Ù]ØÙ[™HOOH	Ü›ÙXÝ×Ý[™\›	ÊHÂˆXYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHXYÛ˜]\Ð”Ý]K›ÙÛÔÚYšYÚ[YHÏÈËŒLÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	Þ‰ÊNÂˆH[ÙHYˆ
\™Ù]ØÙ[™HOOH	Ø\XÛWØØ\]ÛÞ›ÛÛIÊHÂˆXYÛ˜]\Ð”Ý]KœØÙ[™MQ[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHMŽÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŒL	ÊNÂˆH[ÙHYˆ
\™Ù]ØÙ[™HOOH	ÙÛØ™WÝØ]žWÛ›Ý[™ÉÊHÂˆXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YHYNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYH‹NÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŽ	ÊNÂˆH[ÙHYˆ
\™Ù]ØÙ[™HOOH	ÙX[ÜÚ[ÝY]IÊHÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHXYÛ˜]\Ð”Ý]K™ÛØ™Q[˜X›YOOH˜[ÙHÈLŒˆ
XYÛ˜]\Ð”Ý]Kœ›ÙXÝÑ[˜X›YÈËŒŒˆL
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŒ‰ÊNÂˆH[ÙHÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHŒÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š	Þ	ÊNÂˆBˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆH[ÙHYˆ
\™Ù]ØÙ[™JHÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]J\™Ù]ØÙ[™JNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆYˆ
\™Ù]ØÙ[™HOOH	Ü›ÙXÝ×Ý[™\›	ÊHÙ[XÝXYÛ˜]\Ð”^Y\Š	Þ‰ÊNÂˆ[ÙHYˆ
\™Ù]ØÙ[™HOOH	ÙÛØ™WÝØ]žWÛ›Ý[™ÉÊHÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŽ	ÊNÂˆ[ÙHYˆ
\™Ù]ØÙ[™HOOH	ÙX[ÜÚ[ÝY]IÊHÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŒ‰ÊNÂˆ[ÙHYˆ
\™Ù]ØÙ[™HOOH	Ø\XÛWØØ\]ÛÞ›ÛÛIÊHÙ[XÝXYÛ˜]\Ð”^Y\Š	ÞŒL	ÊNÂˆ[ÙHÙ[XÝXYÛ˜]\Ð”^Y\Š	Þ	ÊNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆBˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœXY\ØÙ[™IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆ\SXYÛ˜]\Ð”™\Ù]ÔÝ]J	Ù[ÜÝÜžWÙ›ÝÉÊNÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆÛÛœÝœ]Y[Ò[œ]HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[ËYš[KZ[œ]	ÊNÂˆÛÛœÝœ]Y[Ô^Y\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[Ë\^Y\‰ÊNÂˆÛÛœÝœ]Y[Ó›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœX]Y[Ë[X™[	ÊNÂˆÛÛœÝœ]Y[Ô™[HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\™[[Ý™KX]Y[ÉÊNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœXYX]Y[ÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆœ]Y[Ò[œ]Ë˜ÛXÚÊ
NÂˆJNÂˆœ]Y[Ò[œ]Ë˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆXYÛ˜]\Ð”Ý]K˜]Y[Õ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆXYÛ˜]\Ð”Ý]K˜]Y[Ó˜[YHHš[K›˜[YNÂˆYˆ
œ]Y[Ô^Y\ŠHÂˆœ]Y[Ô^Y\‹œÜ˜ÈHXYÛ˜]\Ð”Ý]K˜]Y[Õ\›Âˆœ]Y[Ô^Y\‹˜Ý\œ™[[YHHÂˆYˆ
XYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÊHœ]Y[Ô^Y\‹œ^J
K˜Ø]Ú


HOˆßJNÂˆBˆYˆ
œ]Y[Ó›
Hœ]Y[Ó›^ÛÛ[Hš[K›˜[YKœÛXÙJMŠNÂˆYˆ
œ]Y[Ô™[JHœ]Y[Ô™[KœÝ[K™\Ü^HH	Ú[›[™KX›ØÚÉÎÂˆJNÂˆœ]Y[Ô™[OË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]K˜]Y[Õ\›H	ÉÎÂˆXYÛ˜]\Ð”Ý]K˜]Y[Ó˜[YHH	ÉÎÂˆYˆ
œ]Y[Ô^Y\ŠHÂˆœ]Y[Ô^Y\‹œ]\ÙJ
NÂˆœ]Y[Ô^Y\‹œÜ˜ÈH	ÉÎÂˆBˆYˆ
œ]Y[Ó›
Hœ]Y[Ó›^ÛÛ[H	ÐY]Y[ÉÎÂˆœ]Y[Ô™[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆJNÂ‚ˆËÈØ]™[X[‹QX\ÞH[Ý\ÙH[Ý™[Y[	ˆKPÛXÚÈ\™Ù]XÚÙ\ˆÛÛ›ÛÂˆ]\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙHH˜[ÙNÂˆÛÛœÝÞ[˜ÐÝ\œÛÜ”ÜYY[œ]ÈH
˜[
HOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ÜYYH˜[ÂˆÛÛœÝ›HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\ÜYY	ÊNÂˆYˆ
›JH›K^ÛÛ[H	Ý˜[Ñš^Y
Š_\ØÂˆÛÛœÝ›ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[YX\ÞKXÝ\œÛÜ‹Y\‰ÊNÂˆYˆ
›ŠH›‹^ÛÛ[H	Ý˜[Ñš^Y
Š_\ØÂˆÛÛœÝÌHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\ÜYY	ÊNÂˆYˆ
ÌH	‰ˆ\œÙQ›Ø]
ÌK˜[YJHOOH˜[
HÌK˜[YHH˜[ÂˆÛÛœÝÌˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœYX\ÞKXÝ\œÛÜ‹Y\‰ÊNÂˆYˆ
Ìˆ	‰ˆ\œÙQ›Ø]
Ì‹˜[YJHOOH˜[
HÌ‹˜[YHH˜[ÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLKXYÛ˜]\Ð”Ý]Kœ^ZXYˆMJHXYÛ˜]\Ð”Ý]Kœ^ZXYHL‹Âˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœYX\ÞKXÝ\œÛÜ‹Y\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÞ[˜ÐÝ\œÛÜ”ÜYY[œ]Ê\œÙQ›Ø]
K\™Ù]˜[YJJNÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\]\ÙIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”]\ÙHH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\]\ÙIÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”]\ÙKÑš^Y
Š_\ØÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLKXYÛ˜]\Ð”Ý]Kœ^ZXYˆMJHXYÛ˜]\Ð”Ý]Kœ^ZXYHL‹ŒŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\Ý[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”Ý[HHK\™Ù]˜[YNÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLKXYÛ˜]\Ð”Ý]Kœ^ZXYˆMJHXYÛ˜]\Ð”Ý]Kœ^ZXYHL‹Âˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\š[\‹XÝ\œÛÜ‹\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ØØ[HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ›HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ]˜[\š[\‹XÝ\œÛÜ‹\ØØ[IÊNÂˆYˆ
›
H›^ÛÛ[H	ÛXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ”ØØ[_IXÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYLKXYÛ˜]\Ð”Ý]Kœ^ZXYˆMJHXYÛ˜]\Ð”Ý]Kœ^ZXYHL‹ŽÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆÛÛœÝ”XÚÕ\™Ù]HØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\XÚËXÝ\œÛÜ‹]\™Ù]	ÊNÂˆ”XÚÕ\™Ù]Ë˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆ\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙHHZ\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙNÂˆÛÛœÝÝÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝYÙIÊNÂˆYˆ
\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙJHÂˆ”XÚÕ\™Ù]š[›™\’SH	ÏÜ[‰ˆÞQÑLŽÈÛXÚÈ[ž]Ú\™HÛˆ™]šY]ÈÝYÙK‹‹ÜÜ[‰ÎÂˆ”XÚÕ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™H	Ü™Ø˜JM‹NKLŽKJIÎÂˆYˆ
ÝÊHÝËœÝ[K˜Ý\œÛÜˆH	ØÜ›ÜÜÚZ\‰ÎÂˆH[ÙHÂˆ”XÚÕ\™Ù]š[›™\’SH	ÏÜ[‰ˆÞQŒÐQŽÈÛXÚÈØÜ™Y[ˆÈÙ][Ý\ÙH\™Ù]ÜÜ[‰ÎÂˆ”XÚÕ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™H	Û[™X\‹YÜ˜YY[
LÍYYË™Ø˜JM‹NKLŽKŒŒŠK™Ø˜JKMLLKŒÌŠJIÎÂˆYˆ
ÝÊHÝËœÝ[K˜Ý\œÛÜˆH	ÉÎÂˆBˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËXœ\™\Ù]XÝ\œÛÜ‹]\™Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]H[ÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]HH[Âˆ\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙHH˜[ÙNÂˆYˆ
”XÚÕ\™Ù]
HÂˆ”XÚÕ\™Ù]š[›™\’SH	ÏÜ[‰ˆÞQŒÐQŽÈÛXÚÈØÜ™Y[ˆÈÙ][Ý\ÙH\™Ù]ÜÜ[‰ÎÂˆ”XÚÕ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™H	Û[™X\‹YÜ˜YY[
LÍYYË™Ø˜JM‹NKLŽKŒŒŠK™Ø˜JKMLLKŒÌŠJIÎÂˆBˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÝ\ÝÛHÚ\HØ\™È	ˆ\ÜÙ][š[X]ÜˆÛÛ›ÛÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹XœXYXÝ\ÝÛK\Ú\IÊK™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝÚ\U\HH‹™Ù]]šX]J	Ù]K\Ú\IÊH	Ü›Ý[™Y	ÎÂˆYXYÛ˜]\Ð”Ý\ÝÛTÚ\PØ\™
Ú\U\JNÂˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XœXÛX\‹XÝ\ÝÛK\Ú\\ÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÈH×NÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYH[ÂˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\Ù[XÝXÝ\ÝÛK\Ú\KZ][IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYHK\™Ù]˜[YNÂˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆÛÛœÝ\]TÙ[XÝYÝ\ÝÛTÚ\T›ÜH
›Ü˜[
HOˆÂˆÛÛœÝÚHÙ]Ù[XÝYXYÛ˜]\Ð”Ý\ÝÛTÚ\J
NÂˆYˆ
\Ú
H™]\›ŽÂˆÚÜ›ÜHH˜[ÂˆYˆ
XYÛ˜]\Ð”Ý]Kœ^ZXYÚœÝ\[YHXYÛ˜]\Ð”Ý]Kœ^ZXYˆÚœÝ\[YH
ÈÚ™\˜][ÛŠHÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHX]›Z[ŠXYÛ˜]\Ð”Ý]K™\˜][ÛˆHŒ‹ÚœÝ\[YH
ÈJNÂˆBˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K]\IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	ÜÚ\IËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K]^	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ý^	ËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K\ÝX‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	ÜÝX^	ËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\KX™ÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ø™ÐÛÛÜ‰ËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\KX›Ü™\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ø›Ü™\ÛÛÜ‰ËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K]^XÛÛ	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ý^ÛÛÜ‰ËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\KZ[‹X[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ú[[š[IËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K[ÛÜX[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	ÛÛÜ[š[IËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K[Ý]X[š[IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	ÛÝ][š[IËK\™Ù]˜[YJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	ÜØØ[IË\œÙR[
K\™Ù]˜[YKL
JJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\K\Ý\	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	ÜÝ\[YIË\œÙQ›Ø]
K\™Ù]˜[YJJJNÂˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\KY\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ù\˜][Û‰Ë\œÙQ›Ø]
K\™Ù]˜[YJJJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœXÝ\ÝÛK\Ú\KZ[YËZ[œ]	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\ÏË–ÌNÂˆYˆ
Yš[JH™]\›ŽÂˆ\]TÙ[XÝYÝ\ÝÛTÚ\T›Ü
	Ú[YÕ\›	ËT“˜Ü™X]SØš™XÝT“
š[JJNÂˆK\™Ù]˜[YHH	ÉÎÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XœY[]KXÝ\ÝÛK\Ú\IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝYHXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYÂˆYˆ
ZYP\œ˜^Kš\Ð\œ˜^JXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÊJH™]\›ŽÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÈHXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\Ë™š[\Š
ÊHOˆËšYOOHY
NÂˆXYÛ˜]\Ð”Ý]KœÙ[XÝYÝ\ÝÛTÚ\RYHXYÛ˜]\Ð”Ý]Kœš[\Ý\ÝÛTÚ\\ÖÌOËšY[ÂˆÞ[˜ÓXYÛ˜]\Ð”Ý\ÝÛTÚ\\Ò[œÜXÝÜ•RJ
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ[œÜXÝÜˆ^Y\ˆ›ÝÈÝ™\ˆ	ˆÛXÚÈÙ[XÝ[Ûˆ
È\™ÙH]X[]H™]šY]ÈÝ™\›^BˆÛÛœÝ›ÝÜÈHØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜œZ[œÜXÝÜ‹[^Y\‹\›ÝÉÊNÂˆ›ÝÜË™›Ü‘XXÚ

›ÝÊHOˆÂˆÛÛœÝ^Y\’YH›ÝË™Ù]]šX]J	Ù]K[^Y\‹ZY	ÊNÂˆ›ÝË˜Y]™[\Ý[™\Š	Û[Ý\ÙY[\‰Ë

HOˆÂˆÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆH^Y\’YÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJ^Y\’Y
NÂˆÚÝÓXYÛ˜]\Ð”^Y\”]X[]T™]šY]Ê^Y\’Y›ÝÊNÂˆJNÂˆ›ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù[X]™IË

HOˆÂˆYˆ
Ú[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆOOH^Y\’Y
HÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆH[ÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJÚ[™ÝË—ÛXYÛ˜]\Ð”ÝYÙTÙ[XÝY^Y\ˆ[
NÂˆYSXYÛ˜]\Ð”^Y\”]X[]T™]šY]Ê
NÂˆJNÂˆ›ÝË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÙ[XÝXYÛ˜]\Ð”^Y\Š^Y\’Y
NÂˆJNÂˆJNÂ‚ˆÛÛœÝÝYÙHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËXœ\ÝYÙIÊNÂˆ]XÝ]™TØÙ[™M‘˜YÈH[ÂˆÚ[™ÝË—ÜÙ]XYÛ˜]\Ð”XÝ]™TØÙ[™M‘˜YÈH
˜YÓØšŠHOˆÂˆXÝ]™TØÙ[™M‘˜YÈH˜YÓØšŽÂˆNÂ‚ˆÝYÙOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆYˆ
Z\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙJH™]\›ŽÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝ™XÝHÝYÙK™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆYˆ
™XÝÚYL™XÝšZYÚL
H™]\›ŽÂˆÛÛœÝÝHX]›X^
X]›Z[ŠM‹

K˜ÛY[H™XÝ›Y
HÈ™XÝÚY
H
ˆL
JNÂˆÛÛœÝTÝHX]›X^
X]›Z[ŠM‹

K˜ÛY[HH™XÝÜ
HÈ™XÝšZYÚ
H
ˆL
JNÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]H\œÙQ›Ø]
ÝÑš^Y
ŠJNÂˆXYÛ˜]\Ð”Ý]Kœš[\Ý\œÛÜ•\™Ù]HH\œÙQ›Ø]
TÝÑš^Y
ŠJNÂˆ\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙHH˜[ÙNÂˆÝYÙKœÝ[K˜Ý\œÛÜˆH	ÉÎÂˆYˆ
”XÚÕ\™Ù]
HÂˆ”XÚÕ\™Ù]š[›™\’SH	ÏÜ[‰ˆÞQŒÐQŽÈÛXÚÈØÜ™Y[ˆÈÙ][Ý\ÙH\™Ù]ÜÜ[‰ÎÂˆ”XÚÕ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™H	Û[™X\‹YÜ˜YY[
LÍYYË™Ø˜JM‹NKLŽKŒŒŠK™Ø˜JKMLLKŒÌŠJIÎÂˆBˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈH˜[ÙNÂˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
NÂˆXYÛ˜]\Ð”Ý]Kœ^ZXYHLËNÈËÈÚÝÈÝ\œÛÜˆšYÚ]]Èš[˜[\Ý[˜][ÛˆBˆÞ[˜ÓXYÛ˜]\Ð”[œÜXÝÜÛÛ›ÛÑœ›ÛTÝ]J
NÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆKYJNÂ‚ˆÉÞŒ‰Ë	ÞŒÉË	Þ	Ë	ÞIË	Þ‰Ë	ÞÉË	ÞŽ	Ë	ÞŽIË	ÞŒL	Ë	ÞŒLIË	ÞŒL‰Ë	Üš[\—Ú\›ÉË	Üš[\—ØXØÙ\ÜÛÜšY\ÉË	Üš[\—ØØ\™	Ë	Üš[\—ØØ\šYÙIË	Üš[\—ØÛÛ\]X›I×K™›Ü‘XXÚ

Y
HOˆÂˆÛÛœÝ[HÝYÙOËœ]Y\žTÙ[XÝÜŠÙ]KXœ[^Y\H‰ÛYH—X
NÂˆYˆ
[
HÂˆ[˜Y]™[\Ý[™\Š	Û[Ý\ÙY[\‰Ë

HOˆÂˆÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆHYÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJY
NÂˆJNÂˆ[˜Y]™[\Ý[™\Š	Û[Ý\Ù[X]™IË

HOˆÂˆYˆ
Ú[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆOOHY
HÚ[™ÝË—ÛXYÛ˜]\Ð”Ý™\™Y^Y\ˆH[ÂˆYˆ
XXÝ]™TØÙ[™M‘˜YÊHÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJÚ[™ÝË—ÛXYÛ˜]\Ð”ÝYÙTÙ[XÝY^Y\ˆ[
NÂˆBˆJNÂˆ[˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆYˆ
\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙJH™]\›ŽÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\ŠY
NÂˆJNÂˆYˆ
YœÝ\ÕÚ]
	Üš[\—ÉÊJHÂˆ[˜Y]™[\Ý[™\Š	Û[Ý\ÙYÝÛ‰Ë
JHOˆÂˆYˆ
K˜]ÛˆOOH\ÔXÚÚ[™ÐÝ\œÛÜ•\™Ù]Û”ÝYÙJH™]\›ŽÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆKœ™]™[Y˜][

NÂˆXYÛ˜]\Ð”Ý]Kš\Ô^Z[™ÈH˜[ÙNÂˆÞ[˜ÓXYÛ˜]\Ð”^P]ÛœÊ
NÂˆÙ[XÝXYÛ˜]\Ð”^Y\ŠY
NÂˆÛÛœÝ˜YÓX\HÂˆš[\—ØØ\™ˆÉÜš[\Ø\™˜YÖ	Ë	Üš[\Ø\™˜YÖI×Kˆš[\—ØØ\šYÙNˆÉÜš[\Ø\˜YÖ	Ë	Üš[\Ø\˜YÖI×Kˆš[\—ØÛÛ\]X›NˆÉÜš[\ÛÛ\˜YÖ	Ë	Üš[\ÛÛ\˜YÖI×Kˆš[\—Ú\›ÎˆÉÜš[\’\›Ñ˜YÖ	Ë	Üš[\’\›Ñ˜YÖI×Kˆš[\—ØXØÙ\ÜÛÜšY\ÎˆÉÜš[\XØÑ˜YÖ	Ë	Üš[\XØÑ˜YÖI×BˆNÂˆÛÛœÝÙ^\ÈH˜YÓX\ÛYNÂˆYˆ
ZÙ^\ÊH™]\›ŽÂˆXÝ]™TØÙ[™M‘˜YÈHÂˆYˆÙ^VˆÙ^\ÖÌKˆÙ^VNˆÙ^\ÖÌWKˆÝ\ˆK˜ÛY[ˆÝ\NˆK˜ÛY[KˆÜšYÖˆXYÛ˜]\Ð”Ý]VÚÙ^\ÖÌWHˆÜšYÖNˆXYÛ˜]\Ð”Ý]VÚÙ^\ÖÌWWHˆNÂˆJNÂˆBˆBˆJNÂ‚ˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù[[Ý™IË
JHOˆÂˆYˆ
XXÝ]™TØÙ[™M‘˜YÈ\ÝYÙJH™]\›ŽÂˆÛÛœÝ™XÝHÝYÙK™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆYˆ
™XÝÚYL™XÝšZYÚL
H™]\›ŽÂˆÛÛœÝÝH

K˜ÛY[HXÝ]™TØÙ[™M‘˜YËœÝ\
HÈ™XÝÚY
H
ˆLÂˆÛÛœÝTÝH

K˜ÛY[HHXÝ]™TØÙ[™M‘˜YËœÝ\JHÈ™XÝšZYÚ
H
ˆLÂˆYˆ
XÝ]™TØÙ[™M‘˜YË˜Ý\ÝÛTÚ\SØšŠHÂˆXÝ]™TØÙ[™M‘˜YË˜Ý\ÝÛTÚ\SØš‹žHX]›X^
X]›Z[ŠM‹XÝ]™TØÙ[™M‘˜YË›ÜšYÖ
ÈÝ
JNÂˆXÝ]™TØÙ[™M‘˜YË˜Ý\ÝÛTÚ\SØš‹žHHX]›X^
X]›Z[ŠM‹XÝ]™TØÙ[™M‘˜YË›ÜšYÖH
ÈTÝ
JNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆ™]\›ŽÂˆBˆXYÛ˜]\Ð”Ý]VØXÝ]™TØÙ[™M‘˜YËšÙ^VHHX]›X^
MKX]›Z[ŠKXÝ]™TØÙ[™M‘˜YË›ÜšYÖ
ÈÝ
JNÂˆXYÛ˜]\Ð”Ý]VØXÝ]™TØÙ[™M‘˜YËšÙ^VWHHX]›X^
MKX]›Z[ŠKXÝ]™TØÙ[™M‘˜YË›ÜšYÖH
ÈTÝ
JNÂˆ\]SXYÛ˜]\Ð”š\ÝX[Ý[\Ê
NÂˆYÚYÚXYÛ˜]\Ð”^Y\“Û”ÝYÙJXÝ]™TØÙ[™M‘˜YË›Y
NÂˆJNÂ‚ˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù]\	Ë

HOˆÂˆYˆ
XÝ]™TØÙ[™M‘˜YÊHÂˆXÝ]™TØÙ[™M‘˜YÈH[ÂˆØ]™SXYÛ˜]\Ð”Ú\™YÞ[˜ÔÝ]J
NÂˆBˆJNÂ‚ˆËÈ\HÈ[Y[[™H
Ý\ÜÈ[Y\™ÙY›ÝÈÜˆ[™\[™[ØÙ[™HHÈˆÈÊBˆØÝ[Y[™Ù][[Y[žRY
	Ø‹X\K[XYÛ˜]\ËXœ\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÜÙSXYÛ˜]\Ô\\›Y\š[ÝZ]J
NÂ‚ˆÛÛœÝ\Ñ[›ÝÈHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Ù[ÜÝÜžWÙ›ÝÉÎÂˆÛÛœÝ\Ðœ˜[™Û›HHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Øœ˜[™ÝØ]žWÚ[›ÉÎÂˆÛÛœÝ\Ôš[\“Û›HHXYÛ˜]\Ð”Ý]Kœ™\Ù]OOH	Üš[\—ÙÛ]ÚØØ\™	ÎÂˆÛÛœÝØÙ[™P“Ù™œÙ]H\Ñ[›ÝÈÈLˆŒÂˆÛÛœÝ›ÝÈH]K››ÝÊ
NÂ‚ˆÛÛœÝÛ\Ò[YÈH×NÂˆÛÛœÝÛ\ÕH×NÂ‚ˆYˆ
\Ôš[\“Û›JHÂˆÛÛœÝÈHXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[YHÏÈŽÂˆÛÛœÝˆHXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTÝ\ÏÈKŒMNÂˆÛÛœÝˆHXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛQ\ˆÏÈKLÂˆÛÛœÝ˜]ÔÛ]\ÈHXYÛ˜]\Ð”Ý]Kœš[\”Û][^HÏÈLÂˆÛÛœÝÛ]ÙXÈH
˜]ÔÛ]\ÈˆÈ˜]ÔÛ]\È
ˆLˆ˜]ÔÛ]\ÊHÈLÂˆÛÛœÝØ\™Hˆ
Èˆ
ÈÛ]ÙXÎÂˆÛÛœÝ\•Ý[HXYÛ˜]\Ð”Ý]K™\˜][Ûˆ‹NÂ‚ˆÛ\Ò[YËœ\Ú
ÂˆYˆ[YËXœ\š[\‹X™ËIÛ›ÝßXˆ\›ˆXYÛ˜]\Ð”Ý]Kœš[\•X›P™Õ\›	ËØ\ÜÙ]ËØZ\ÝY[ËÚ[XYÙWÎL™MNX‹œ™ÉËˆÝ\ˆˆ\˜][ÛŽˆ\•Ý[ˆØØ[NˆKŒˆ˜[œÚ][ÛŽˆ	Ù˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆŒÍBˆJNÂˆÛ\Ò[YËœ\Ú
ÂˆYˆ[YËXœ\š[\‹Z\›ËIÛ›ÝÈ
È_Xˆ\›ˆXYÛ˜]\Ð”Ý]Kœš[\’\›Õ\›	ËÜš[\—Ú\›×ØÝ]Ý]œ™ÉËˆÝ\ˆËˆ\˜][ÛŽˆX]›X^
K\•Ý[HÊKˆØØ[NˆXYÛ˜]\Ð”Ý]Kœš[\–›ÛÛTØØ[HÏÈKLˆÛÝÐÛÛÜŽˆ	ÈÙ™™™™™‰ËˆÛÝÒ[[œÚ]NˆXYÛ˜]\Ð”Ý]Kœš[\‘Û]Ú[[œÚ]HÏÈLˆ˜[œÚ][ÛŽˆ	ÙÛ]Ú	Ëˆ˜[œÚ][Û‘\˜][ÛŽˆŒM‚ˆJNÂˆÛ\Õœ\Ú
ÂˆYˆXœ\š[\‹]]KIÛ›ÝÈ
ÈŸXˆ^ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\™]H	ÕÚ\™[\ÜÈÛÛÜˆ[Z[‹SÛ™Hš[\‰ßH8 (ˆ	ÛXYÛ˜]\Ð”Ý]Kœš[\Ø\™šXÙH	ÉMKŽNIßXˆYÚYÚˆXYÛ˜]\Ð”Ý]Kœš[\Ø\™šXÙH	ÉMKŽNIËˆYÚYÚÛÛÜŽˆ	ÈÌŽÍÉËˆ[š[Nˆ	ÜÛYIËˆ›ÛÚ^™NˆÌ‹ˆ›Û˜[Z[Nˆ	Ò[\‹Ø[œË\Ù\šY‰ËˆÝ\ˆØ\™ˆ\˜][ÛŽˆX]›X^
K\•Ý[HØ\™
BˆJNÂˆH[ÙHYˆ
XYÛ˜]\Ð”Ý]K˜™Ô]U\›
HÂˆÛ\Ò[YËœ\Ú
ÂˆYˆ[YËXœX™ËIÛ›ÝßXˆ\›ˆXYÛ˜]\Ð”Ý]K˜™Ô]U\›ˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Ð”Ý]K™\˜][Û‹ˆØØ[NˆKŒˆ˜[œÚ][ÛŽˆ	Ù˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆˆJNÂˆB‚ˆËÈØÙ[™HHÛ\È
œ˜[™ÙÛÈ
ÈØ]žH^
BˆYˆ
XYÛ˜]\Ð”Ý]K›ÙÛÑ[˜X›Y	‰ˆ
\Ñ[›ÝÈ\Ðœ˜[™Û›JJHÂˆÛ\Ò[YËœ\Ú
ÂˆYˆ[YËXœ[ÙÛËIÛ›ÝÈ
È_Xˆ\›ˆXYÛ˜]\Ð”Ý]K›ÙÛÐÝ]Ý]\›ˆÝ\ˆXYÛ˜]\Ð”Ý]K›ÙÛÒ[•[YKˆ\˜][ÛŽˆX]›X^
KXYÛ˜]\Ð”Ý]K›ÙÛÓÝ][YHHXYÛ˜]\Ð”Ý]K›ÙÛÒ[•[YJKˆØØ[NˆKŒˆÛÝÐÛÛÜŽˆXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÐÛÛÜ‹ˆÛÝÒ[[œÚ]NˆXYÛ˜]\Ð”Ý]K›ÙÛÑÛÝÒ[[œÚ]Kˆ˜[œÚ][ÛŽˆ	ÜÛYIËˆ˜[œÚ][Û‘\˜][ÛŽˆBˆJNÂ‚ˆYˆ
XYÛ˜]\Ð”Ý]KØ]žU^[˜X›Y	‰ˆXYÛ˜]\Ð”Ý]KØ]žS[™LJHÂˆÛ\Õœ\Ú
ÂˆYˆXœ]Ø]žLKIÛ›ÝÈ
ÈŸXˆ^ˆXYÛ˜]\Ð”Ý]KØ]žS[™LKˆYÚYÚˆXYÛ˜]\Ð”Ý]KØ]žS[™LKˆYÚYÚÛÛÜŽˆ	ÈÙY	Ëˆ[š[Nˆ	ÜÛYIËˆ›ÛÚ^™NˆÍˆ›Û˜[Z[Nˆ	Ó[ÛÙ\œ˜]Ø[œË\Ù\šY‰ËˆÝ\ˆXYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YH
ÈŒMKˆ\˜][ÛŽˆX]›X^
KXYÛ˜]\Ð”Ý]K›ÙÛÓÝ][YHH
XYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YH
ÈŒMJJBˆJNÂˆBˆYˆ
XYÛ˜]\Ð”Ý]KØ]žU^[˜X›Y	‰ˆXYÛ˜]\Ð”Ý]KØ]žS[™LŠHÂˆÛ\Õœ\Ú
ÂˆYˆXœ]Ø]žL‹IÛ›ÝÈ
ÈßXˆ^ˆXYÛ˜]\Ð”Ý]KØ]žS[™L‹ˆYÚYÚˆXYÛ˜]\Ð”Ý]KØ]žS[™L‹ˆYÚYÚÛÛÜŽˆ	ÈÙY	Ëˆ[š[Nˆ	ÝØ]™IËˆ›ÛÚ^™NˆÍˆ›Û˜[Z[Nˆ	Ó[ÛÙ\œ˜]Ø[œË\Ù\šY‰ËˆÝ\ˆXYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YH
ÈŽˆ\˜][ÛŽˆX]›X^
KXYÛ˜]\Ð”Ý]K›ÙÛÓÝ][YHH
XYÛ˜]\Ð”Ý]K›ÙÛÔÚY[YH
ÈŽ
JBˆJNÂˆBˆB‚ˆËÈØÙ[™HˆÈÈÛ\È
	SHÛÝ[\ˆ
ÈÝ]Ý]ÊBˆYˆ
Z\Ðœ˜[™Û›JHÂˆYˆ
XYÛ˜]\Ð”Ý]K›Q[˜X›Y
HÂˆÛ\Ò[YËœ\Ú
ÂˆYˆ[YËXœXÝ]Ý][KIÛ›ÝÈ
ÈXˆ\›ˆXYÛ˜]\Ð”Ý]KœÙXÛÛ™\žPÝ]Ý]\›ˆÝ\ˆØÙ[™P“Ù™œÙ]
ÈXYÛ˜]\Ð”Ý]K›R[•[YKˆ\˜][ÛŽˆX]›X^
KXYÛ˜]\Ð”Ý]K›SÝ][YHHXYÛ˜]\Ð”Ý]K›R[•[YJKˆØØ[NˆKŒˆÛÝÐÛÛÜŽˆXYÛ˜]\Ð”Ý]K›QÛÝÐÛÛÜ‹ˆÛÝÒ[[œÚ]NˆXYÛ˜]\Ð”Ý]K›QÛÝÒ[[œÚ]Kˆ˜[œÚ][ÛŽˆ	ÜÛYIËˆ˜[œÚ][Û‘\˜][ÛŽˆBˆJNÂˆB‚ˆYˆ
XYÛ˜]\Ð”Ý]K›‘[˜X›Y
HÂˆÛ\Ò[YËœ\Ú
ÂˆYˆ[YËXœXÝ]Ý][‹IÛ›ÝÈ
È_Xˆ\›ˆXYÛ˜]\Ð”Ý]Kœš[X\žPÝ]Ý]\›ˆÝ\ˆØÙ[™P“Ù™œÙ]
ÈXYÛ˜]\Ð”Ý]K›’[•[YKˆ\˜][ÛŽˆX]›X^
KXYÛ˜]\Ð”Ý]K›“Ý][YHHXYÛ˜]\Ð”Ý]K›’[•[YJKˆØØ[NˆKŒˆÛÝÐÛÛÜŽˆXYÛ˜]\Ð”Ý]K›‘ÛÝÐÛÛÜ‹ˆÛÝÒ[[œÚ]NˆXYÛ˜]\Ð”Ý]K›‘ÛÝÒ[[œÚ]Kˆ˜[œÚ][ÛŽˆ	ÜÛYIËˆ˜[œÚ][Û‘\˜][ÛŽˆBˆJNÂˆB‚ˆYˆ
XYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆ	‰ˆXYÛ˜]\Ð”Ý]KšXY[™JHÂˆÛ\Õœ\Ú
ÂˆYˆXœZXYIÛ›ÝÈ
ÈŸXˆ^ˆXYÛ˜]\Ð”Ý]KšXY[™KˆYÚYÚˆXYÛ˜]\Ð”Ý]KšXY[™KˆYÚYÚÛÛÜŽˆ	ÈÙY	Ëˆ[š[Nˆ	ÜÜ	Ëˆ›ÛÚ^™NˆŒˆ›Û˜[Z[Nˆ	Ó[ÛÙ\œ˜]Ø[œË\Ù\šY‰ËˆÝ\ˆØÙ[™P“Ù™œÙ]ˆ\˜][ÛŽˆXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YBˆJNÂˆBˆYˆ
XYÛ˜]\Ð”Ý]KœÚÝÐÛÝ[\ˆ	‰ˆXYÛ˜]\Ð”Ý]KœÝX˜Ø\[ÛŠHÂˆÛ\Õœ\Ú
ÂˆYˆXœ\ÝX‹IÛ›ÝÈ
ÈßXˆ^ˆXYÛ˜]\Ð”Ý]KœÝX˜Ø\[Û‹ˆYÚYÚˆ	ÉËˆYÚYÚÛÛÜŽˆ	ÈØŽLXÌXÉËˆ[š[Nˆ	Ù˜YIËˆ›ÛÚ^™NˆŒ‹ˆ›Û˜[Z[Nˆ	Ò[\‹Ø[œË\Ù\šY‰ËˆÝ\ˆØÙ[™P“Ù™œÙ]
ÈŒKˆ\˜][ÛŽˆXYÛ˜]\Ð”Ý]K˜™Ñ˜YU[YHHŒBˆJNÂˆBˆB‚ˆYˆ
[Y[[™PÛ\È	‰ˆ[Y[[™PÛ\Ëš[XYÙH	‰ˆ[Y[[™PÛ\Ë^
HÂˆ[Y[[™PÛ\Ëš[XYÙHHÛ\Ò[YÎÂˆ[Y[[™PÛ\Ë^HÛ\ÕÂˆ™[™\[[Y[[™U˜XÚÜÊ
NÂˆYˆ
Û\Ò[YË›[™Ýˆ
HÙ[XÝÛ\
Û\Ò[YÖØÛ\Ò[YË›[™ÝHWK	Ú[XYÙIÊNÂˆB‚ˆÚÝÕ^[Z[™Ð[\
\YY[Ù[\ˆÝ]Ý]	ˆØ]žHÛÚÈØÙ[™HÈ[Y[[™HX	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‹ÊˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBˆ‹ˆPQÓUTÈQQPHS’È‘U‘PS	ˆÕ‘UÒHUHÕRUHÓÓ•“ÓT‚ˆ
Ü™Ø[šXÈ[šËX›YYÜˆÝ™]ÚH]H^È[›ÙXÙH˜[Y\Ë]\Ë[™Ú\\œÊBˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOH
‹Â›]XYÛ˜]\Ò[šÔÝ]HHÂˆ\Ô^Z[™ÎˆYKˆ^ZXYˆˆ\˜][ÛŽˆKŒˆ›YYÜ™XYˆKËÈÌÈML	BˆÝ™]Ú][\Y\ŽˆKŒMKËÈKŒÈK^ˆ]Nˆ•HS’T’USÑH‹ˆÚ\\ŽˆÒTTˆUˆLŒŒˆTÐÓÔÕT‘H‹ˆ]U^ˆ“ÐÕÐ‘TˆNLŽHËÈÐSÕ‘QUÔTÒ‹ˆ[š[Qœ˜[YRYˆ[ˆ\Ý[Y\Ý[\ˆ[ŸNÂ‚™[˜Ý[Ûˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
HÂˆÛÛœÝ]Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË]]K]^	ÊNÂˆÛÛœÝÚ\\‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËXÚ\\‹]^	ÊNÂˆÛÛœÝ]Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËY]K]^	ÊNÂˆÛÛœÝ›Ø‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËX›YYX›Ø‰ÊNÂˆÛÛœÝ[™Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË\Ý™]Ú[[™IÊNÂˆÛÛœÝ[Y\‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË][Y\‹Y\Ü^IÊNÂˆÛÛœÝYÜ™XYHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËZY\Ü™XY	ÊNÂˆÛÛœÝYÝ™]ÚHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËZY\Ý™]Ú	ÊNÂ‚ˆYˆ
]Q[
H]Q[^ÛÛ[HXYÛ˜]\Ò[šÔÝ]K]NÂˆYˆ
Ú\\‘[
HÚ\\‘[^ÛÛ[HXYÛ˜]\Ò[šÔÝ]K˜Ú\\ŽÂˆYˆ
]Q[
H]Q[^ÛÛ[HXYÛ˜]\Ò[šÔÝ]K™]U^Â‚ˆÛÛœÝHXYÛ˜]\Ò[šÔÝ]Kœ^ZXYÂˆÛÛœÝ\ˆHXYÛ˜]\Ò[šÔÝ]K™\˜][ÛŽÂˆYˆ
[Y\‘[
H[Y\‘[^ÛÛ[H	ÜÑš^Y
Š_\ÈÈ	Ù\‹Ñš^Y
J_\ØÂ‚ˆÛÛœÝÜ™XYHXYÛ˜]\Ò[šÔÝ]K˜›YYÜ™XYÈLÂˆÛÛœÝÝ™]ÚHXYÛ˜]\Ò[šÔÝ]KœÝ™]Ú][\Y\ŽÂ‚ˆÛÛœÝ›YY›ÙÜ™\ÜÈHX]›Z[ŠKK

È
È\ŠH
ˆÜ™XY
JNÂˆYˆ
›Ø‘[
HÂˆ›Ø‘[œÝ[K˜[œÙ›Ü›HHØØ[J	Ø›YY›ÙÜ™\ÜËÑš^Y
Š_JXÂˆ›Ø‘[œÝ[K›ÜXÚ]HH
È
ÈX]œÚ[Š
ˆ‹JH
ˆŒŠKÑš^Y
ŠNÂˆB‚ˆÛÛœÝ]TÝ™]Ú›ÝÈHH
È
Ý™]ÚHJH
ˆX]˜XœÊX]œÚ[Š
ˆKŽ
JNÂˆYˆ
]Q[
HÂˆ]Q[œÝ[K˜[œÙ›Ü›HHØØ[V
	Ý]TÝ™]Ú›ÝËÑš^Y
Ê_JXÂˆBˆYˆ
[™Q[
HÂˆ[™Q[œÝ[KÚYH	ÓX]›Z[ŠL
È
È\ŠH
ˆL
_IXÂˆB‚ˆYˆ
YÜ™XY
HYÜ™XY^ÛÛ[HS’ÈÔ‘PQˆ	ÛXYÛ˜]\Ò[šÔÝ]K˜›YYÜ™XYIXÂˆYˆ
YÝ™]Ú
HYÝ™]Ú^ÛÛ[HÕ‘UÒˆ	ÛXYÛ˜]\Ò[šÔÝ]KœÝ™]Ú][\Y\‹Ñš^Y
Š_^ÂŸB‚™[˜Ý[Ûˆ™[™\“XYÛ˜]\Ò[šÓÛÜ
[Y\Ý[\
HÂˆYˆ
[XYÛ˜]\Ò[šÔÝ]Kš\Ô^Z[™ÊH™]\›ŽÂˆYˆ
[XYÛ˜]\Ò[šÔÝ]K›\Ý[Y\Ý[\
HXYÛ˜]\Ò[šÔÝ]K›\Ý[Y\Ý[\H[Y\Ý[\ÂˆÛÛœÝH
[Y\Ý[\HXYÛ˜]\Ò[šÔÝ]K›\Ý[Y\Ý[\
HÈLÂˆXYÛ˜]\Ò[šÔÝ]K›\Ý[Y\Ý[\H[Y\Ý[\Â‚ˆXYÛ˜]\Ò[šÔÝ]Kœ^ZXY
ÏHÂˆYˆ
XYÛ˜]\Ò[šÔÝ]Kœ^ZXYˆXYÛ˜]\Ò[šÔÝ]K™\˜][ÛŠHÂˆXYÛ˜]\Ò[šÔÝ]Kœ^ZXYHÂˆB‚ˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ò[šÓÛÜ
NÂŸB‚™[˜Ý[ÛˆÜ[“XYÛ˜]\Ò[šÔ™]™X[ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\ËZ[šË\™]™X[\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆXYÛ˜]\Ò[šÔÝ]Kš\Ô^Z[™ÈHYNÂˆXYÛ˜]\Ò[šÔÝ]Kœ^ZXYHÂˆXYÛ˜]\Ò[šÔÝ]K›\Ý[Y\Ý[\H[ÂˆYˆ
XYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ò[šÓÛÜ
NÂ‚ˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËZ[šË\^K\]\ÙIÊNÂˆYˆ
”^JH”^K^ÛÛ[H	×LŒÙŽ]\ÙIÎÂŸB‚™[˜Ý[ÛˆÛÜÙSXYÛ˜]\Ò[šÔ™]™X[ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\ËZ[šË\™]™X[\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆXYÛ˜]\Ò[šÔÝ]Kš\Ô^Z[™ÈH˜[ÙNÂˆYˆ
XYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRYH[ÂˆBŸB‚™[˜Ý[Ûˆš[™XYÛ˜]\Ò[šÔ™]™X[ÝZ]S[Ù[ÛÛ›ÛÊ
HÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙK[XYÛ˜]\ËZ[šË\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ò[šÔ™]™X[ÝZ]JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XØ[˜Ù[[XYÛ˜]\ËZ[šË\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ò[šÔ™]™X[ÝZ]JNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËZ[šË\^K\]\ÙIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ò[šÔÝ]Kš\Ô^Z[™ÈH[XYÛ˜]\Ò[šÔÝ]Kš\Ô^Z[™ÎÂˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËZ[šË\^K\]\ÙIÊNÂˆYˆ
XYÛ˜]\Ò[šÔÝ]Kš\Ô^Z[™ÊHÂˆYˆ
”^JH”^K^ÛÛ[H	×LŒÙŽ]\ÙIÎÂˆXYÛ˜]\Ò[šÔÝ]K›\Ý[Y\Ý[\H[ÂˆXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ò[šÓÛÜ
NÂˆH[ÙHÂˆYˆ
”^JH”^K^ÛÛ[H	×LXˆ^IÎÂˆYˆ
XYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ò[šÔÝ]K˜[š[Qœ˜[YRY
NÂˆBˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËZ[šË\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ò[šÔÝ]Kœ^ZXYHÂˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË\ÛY\‹\Ü™XY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ò[šÔÝ]K˜›YYÜ™XYH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË]˜[\Ü™XY	ÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Ò[šÔÝ]K˜›YYÜ™XYIXÂˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË\ÛY\‹\Ý™]Ú	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ò[šÔÝ]KœÝ™]Ú][\Y\ˆH\œÙR[
K\™Ù]˜[YKL
HÈLÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šË]˜[\Ý™]Ú	ÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Ò[šÔÝ]KœÝ™]Ú][\Y\‹Ñš^Y
Š_^Âˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËZ[œ]]]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ò[šÔÝ]K]HHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËZ[œ]XÚ\\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ò[šÔÝ]K˜Ú\\ˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËZ[šËZ[œ]Y]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ò[šÔÝ]K™]U^HK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ò[šÕš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹X\K[XYÛ˜]\ËZ[šË\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÜÙSXYÛ˜]\Ò[šÔ™]™X[ÝZ]J
NÂ‚ˆÛÛœÝ\˜ÚY[Û\HÂˆYˆ[YËZ[šËX™ËIÑ]K››ÝÊ
_Xˆ\›ˆ	ËÛXYÛ˜]\×Ú[š×Ü™]™X[Ý[X›˜Z[œÝ™ÉËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Ò[šÔÝ]K™\˜][Û‹ˆØØ[NˆKŒL‹ˆ›ÛÛQY™™XÝˆ	ÜÛ˜\	Ëˆ›ÛÛTØØ[NˆKŒMKˆ˜[œÚ][ÛŽˆ	ØÜ›ÜÜÙ˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆŽˆNÂ‚ˆÛÛœÝÚ\\Û\HÂˆYˆZ[šËXÚ\IÑ]K››ÝÊ
H
È_Xˆ^ˆXYÛ˜]\Ò[šÔÝ]K˜Ú\\‹ˆYÚYÚˆXYÛ˜]\Ò[šÔÝ]K˜Ú\\‹œÜ]
	È	ÊVÌH	ÉËˆYÚYÚÛÛÜŽˆ	ÈØÌ˜ÉËˆ[š[Nˆ	Ù˜YIËˆ›ÛÚ^™NˆŒ‹ˆ›Û˜[Z[Nˆ	ÐÚ[ž™[Ù\šY‰ËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Ò[šÔÝ]K™\˜][Û‚ˆNÂ‚ˆÛÛœÝ]PÛ\HÂˆYˆZ[šË]]KIÑ]K››ÝÊ
H
ÈŸXˆ^ˆXYÛ˜]\Ò[šÔÝ]K]KˆYÚYÚˆXYÛ˜]\Ò[šÔÝ]K]KœÜ]
	È	ÊVÌH	ÉËˆYÚYÚÛÛÜŽˆ	ÈØNMYÉËˆ[š[Nˆ	ÜÜ	Ëˆ›ÛÚ^™NˆMˆ›Û˜[Z[Nˆ	ÐÚ[ž™[Ù\šY‰ËˆÝ\ˆŒ‹ˆ\˜][ÛŽˆXYÛ˜]\Ò[šÔÝ]K™\˜][ÛˆHŒ‚ˆNÂ‚ˆÛÛœÝ]PÛ\HÂˆYˆZ[šËY]KIÑ]K››ÝÊ
H
ÈßXˆ^ˆXYÛ˜]\Ò[šÔÝ]K™]U^ˆYÚYÚˆXYÛ˜]\Ò[šÔÝ]K™]U^œÜ]
	È	ÊVÌH	ÉËˆYÚYÚÛÛÜŽˆ	ÈÙNYL‰Ëˆ[š[Nˆ	Ù˜YIËˆ›ÛÚ^™NˆNˆ›Û˜[Z[Nˆ	Û[Û›ÜÜXÙIËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Ò[šÔÝ]K™\˜][ÛˆHˆNÂ‚ˆYˆ
[Y[[™PÛ\È	‰ˆ[Y[[™PÛ\Ëš[XYÙH	‰ˆ[Y[[™PÛ\Ë^
HÂˆ[Y[[™PÛ\Ëš[XYÙHHÜ\˜ÚY[Û\NÂˆ[Y[[™PÛ\Ë^HØÚ\\Û\]PÛ\]PÛ\NÂˆ™[™\[[Y[[™U˜XÚÜÊ
NÂˆÙ[XÝÛ\
]PÛ\	Ý^	ÊNÂˆB‚ˆÚÝÕ^[Z[™Ð[\
\YYXYÛ˜]\ÈYYXH[šÈ™]™X[	ˆÝ™]ÚH]HÈ[Y[[™HX	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‹ÊˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBˆËˆPQÓUTÈQQPHT•PÓH	ˆVQÒQÒS‘ÈÕRUHÓÓ•“ÓT‚ˆ
Ý™\š][YˆÝÜ™X[\ÝXÈÑXXÜ›ËPØ[Y\˜Hœ›ØYÚY]^Y\œÈÝXÚÈ	ˆ™[U\[™Ú[™JBˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOH
‹Â›]XYÛ˜]\Ð\XÛTÝ]HHÂˆ\Ô^Z[™ÎˆYKˆ^ZXYˆˆ\˜][ÛŽˆKŒˆ›ÛÛTØØ[NˆMMKËÈLLÈŒŒ	Bˆ[‘\Ý[˜ÙNˆÍKËÈLÈÌˆØ[Y\˜U[ˆŒËÈÈÍHYÂˆÙ›ÚÙZˆËKËÈÈˆX\šÙ\ÛÛÜŽˆ	ÈÙ˜XØÌMIËˆXY[™Nˆ“PT’ÑUÓÓTÑTÈSˆS’PÈ‹ˆÝX˜Ø\[ÛŽˆ“‘UÈSÔ’È8 %ØÝŽ‹ˆX\šÕ^Nˆ‰MÔÕ‹ˆX\šÕ^Žˆ““È•VQT”È“ÕS‘‹ˆ^Y\œÎˆÂˆ\\ŽˆYKˆ^ˆYKˆYÚYÚ\ŽˆYKˆØ[Y\˜NˆYBˆKˆ[š[Qœ˜[YRYˆ[ˆ\Ý[Y\Ý[\ˆ[ŸNÂ‚™[˜Ý[Ûˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
HÂˆÛÛœÝXY[™Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\ZXY[™IÊNÂˆÛÛœÝXY[™U^[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\ZXY[™K]^	ÊNÂˆÛÛœÝÝX˜Ø\[Û‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÝX˜Ø\[Û‰ÊNÂˆÛÛœÝÚY][HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÚY]XØ\™	ÊNÂˆÛÛœÝLU^HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\[X\šË]^LIÊNÂˆÛÛœÝL•^HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\[X\šË]^L‰ÊNÂˆÛÛœÝLTÝš\HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\[X\šË\Ýš\LIÊNÂˆÛÛœÝL”Ýš\HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\[X\šË\Ýš\L‰ÊNÂˆÛÛœÝ[Y\‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\][Y\‹Y\Ü^IÊNÂˆÛÛœÝX\ÝXY[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\[X\ÝXY	ÊNÂˆÛÛœÝYÛÛ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\XÛÛ[Y	ÊNÂˆÛÛœÝšYÚÛÛ[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\XÛÛ\šYÚ	ÊNÂˆÛÛœÝY›ÛÛHHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\ZY^›ÛÛIÊNÂˆÛÛœÝY˜YÙT[ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\X˜YÙK\[‰ÊNÂ‚ˆYˆ
XY[™Q[
HXY[™Q[^ÛÛ[HXYÛ˜]\Ð\XÛTÝ]KšXY[™NÂˆYˆ
XY[™U^[
HXY[™U^[^ÛÛ[HXYÛ˜]\Ð\XÛTÝ]KšXY[™NÂˆYˆ
ÝX˜Ø\[Û‘[
HÝX˜Ø\[Û‘[^ÛÛ[HXYÛ˜]\Ð\XÛTÝ]KœÝX˜Ø\[ÛŽÂˆYˆ
LU^
HLU^^ÛÛ[HXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^NÂˆYˆ
L•^
HL•^^ÛÛ[HXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^ŽÂ‚ˆÛÛœÝHXYÛ˜]\Ð\XÛTÝ]Kœ^ZXYÂˆÛÛœÝ\ˆHXYÛ˜]\Ð\XÛTÝ]K™\˜][ÛŽÂˆYˆ
[Y\‘[
H[Y\‘[^ÛÛ[H	ÜÑš^Y
Š_\ÈÈ	Ù\‹Ñš^Y
J_\ØÂ‚ˆÛÛœÝ›Ü›UHX]›Z[ŠKŒX]›X^
ŒÈ\ŠJNÂˆËÈÛ[ÛÝÝXšXÈ›ÙÜ™\ÜÚ[Ûˆ›ÜˆXXÜ›È˜[œÚ][Û‚ˆÛÛœÝÛ[ÛÝH›Ü›UHÈ
ˆ›Ü›U
ˆ›Ü›U
ˆ›Ü›UˆHHX]œÝÊLˆ
ˆ›Ü›U
È‹ÊHÈŽÂ‚ˆÛÛœÝ˜\ÙV›ÛÛHHXYÛ˜]\Ð\XÛTÝ]Kž›ÛÛTØØ[HÈLÂˆÛÛœÝ\™Ù]›ÛÛHH˜\ÙV›ÛÛH
ˆKŒNÂˆÛÛœÝ›ÛÛHH˜\ÙV›ÛÛH
ÈÛ[ÛÝ
ˆ
\™Ù]›ÛÛHH˜\ÙV›ÛÛJNÂ‚ˆÛÛœÝ˜\ÙU[HXYÛ˜]\Ð\XÛTÝ]K›^Y\œË˜Ø[Y\˜HÈXYÛ˜]\Ð\XÛTÝ]K˜Ø[Y\˜U[ˆÂˆÛÛœÝ[H
˜\ÙU[
ˆÊH
ÈÛ[ÛÝ
ˆ
˜\ÙU[
ˆŒÊNÂˆÛÛœÝ[HHXYÛ˜]\Ð\XÛTÝ]K›^Y\œË˜Ø[Y\˜HÈ
Lˆ
ÈX]œÚ[Š
ˆKŒŠH
ˆKJHˆÂ‚ˆÛÛœÝ[‘\ÝHXYÛ˜]\Ð\XÛTÝ]Kœ[‘\Ý[˜ÙNÂˆÛÛœÝ[–HMHHÛ[ÛÝ
ˆ
[‘\Ý
ˆKJH
ÈX]œÚ[Š
ˆK
H
ˆŽÂˆÛÛœÝ[–HHHHÛ[ÛÝ
ˆ
[‘\Ý
ˆKŒŠNÂ‚ˆYˆ
ÚY][
HÂˆÚY][œÝ[K˜[œÙ›Ü›HH\œÜXÝ]™JLL
H›Ý]V
	Ý[Ñš^Y
Š_YYÊH›Ý]VJ	Ý[KÑš^Y
Š_YYÊHØØ[J	Þ›ÛÛKÑš^Y
Ê_JH˜[œÛ]J	Ü[–Ñš^Y
J_\	Ü[–KÑš^Y
J_\
XÂˆB‚ˆËÈÝYÙÙ\™YYÚYÚ\ˆ™[]\[ˆÝÙY\ˆÛÛœÝ›ÙÌHHXYÛ˜]\Ð\XÛTÝ]K›^Y\œËšYÚYÚ\ˆÈX]›Z[ŠLX]›X^


HŒÊHÈ
\ˆ
ˆŒÎ
JH
ˆL
JHˆÂˆÛÛœÝ›ÙÌˆHXYÛ˜]\Ð\XÛTÝ]K›^Y\œËšYÚYÚ\ˆÈX]›Z[ŠLX]›X^


H\ˆ
ˆŠHÈ
\ˆ
ˆŠJH
ˆL
JHˆÂˆYˆ
LTÝš\
HÂˆLTÝš\œÝ[KÚYH	Ü›ÙÌ_IXÂˆLTÝš\œÝ[K˜˜XÚÙÜ›Ý[™HXYÛ˜]\Ð\XÛTÝ]K›X\šÙ\ÛÛÜŽÂˆLTÝš\œÝ[K™\Ü^HHXYÛ˜]\Ð\XÛTÝ]K›^Y\œËšYÚYÚ\ˆÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆBˆYˆ
L”Ýš\
HÂˆL”Ýš\œÝ[KÚYH	Ü›ÙÌŸIXÂˆL”Ýš\œÝ[K˜˜XÚÙÜ›Ý[™HXYÛ˜]\Ð\XÛTÝ]K›X\šÙ\ÛÛÜŽÂˆL”Ýš\œÝ[K™\Ü^HHXYÛ˜]\Ð\XÛTÝ]K›^Y\œËšYÚYÚ\ˆÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆB‚ˆËÈ^^Y\ˆš\ÚXš[]BˆYˆ
YÛÛ[
HYÛÛ[œÝ[K›ÜXÚ]HHXYÛ˜]\Ð\XÛTÝ]K›^Y\œË^È	ÌIÈˆ	Ì	ÎÂˆYˆ
šYÚÛÛ[
HšYÚÛÛ[œÝ[K›ÜXÚ]HHXYÛ˜]\Ð\XÛTÝ]K›^Y\œË^È	ÌIÈˆ	Ì	ÎÂˆYˆ
XY[™U^[
HXY[™U^[œÝ[K›ÜXÚ]HHXYÛ˜]\Ð\XÛTÝ]K›^Y\œË^È	ÌIÈˆ	Ì	ÎÂ‚ˆËÈ\ÙˆšY[›ÚÙZ›\ˆÛˆ˜XÚÙÜ›Ý[™ˆÛÛœÝX^›\ˆHXYÛ˜]\Ð\XÛTÝ]K›^Y\œË˜Ø[Y\˜HÈXYÛ˜]\Ð\XÛTÝ]K™Ù›ÚÙZˆÂˆÛÛœÝÝ\›\ˆH
Û[ÛÝ
ˆX^›\ŠKÑš^Y
JNÂˆYˆ
X\ÝXY[
HX\ÝXY[œÝ[K™š[\ˆH›\Š	ÓX]›X^
\œÙQ›Ø]
Ý\›\ŠH
ÈŽ
_\
XÂˆYˆ
YÛÛ[
HYÛÛ[œÝ[K™š[\ˆH›\Š	ÊÝ\›\ˆ
ˆÍJKÑš^Y
J_\
XÂˆYˆ
šYÚÛÛ[
HšYÚÛÛ[œÝ[K™š[\ˆH›\Š	ÊÝ\›\ˆ
ˆŽJKÑš^Y
J_\
XÂ‚ˆYˆ
Y›ÛÛJHY›ÛÛK^ÛÛ[H“ÓÓNˆ	ÛXYÛ˜]\Ð\XÛTÝ]Kž›ÛÛTØØ[_IXÂˆYˆ
Y˜YÙT[ŠHY˜YÙT[‹^ÛÛ[HÈPPÔ“ÈÐSQTNˆPÕU‘HËÈ	Ý[Ñš^Y

_p¬SÂŸB‚™[˜Ý[Ûˆ™[™\“XYÛ˜]\Ð\XÛSÛÜ
[Y\Ý[\
HÂˆYˆ
[XYÛ˜]\Ð\XÛTÝ]Kš\Ô^Z[™ÊH™]\›ŽÂˆYˆ
[XYÛ˜]\Ð\XÛTÝ]K›\Ý[Y\Ý[\
HXYÛ˜]\Ð\XÛTÝ]K›\Ý[Y\Ý[\H[Y\Ý[\ÂˆÛÛœÝH
[Y\Ý[\HXYÛ˜]\Ð\XÛTÝ]K›\Ý[Y\Ý[\
HÈLÂˆXYÛ˜]\Ð\XÛTÝ]K›\Ý[Y\Ý[\H[Y\Ý[\Â‚ˆXYÛ˜]\Ð\XÛTÝ]Kœ^ZXY
ÏHÂˆYˆ
XYÛ˜]\Ð\XÛTÝ]Kœ^ZXYˆXYÛ˜]\Ð\XÛTÝ]K™\˜][ÛŠHÂˆXYÛ˜]\Ð\XÛTÝ]Kœ^ZXYHÂˆB‚ˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð\XÛSÛÜ
NÂŸB‚™[˜Ý[ÛˆÜ[“XYÛ˜]\Ð\XÛRYÚYÚÝZ]J
HÂˆÛÛœÝHQ‘‘PÕÕSTUT×ÑUK™š[™
OˆšYOOH	ÛXYÛ˜]\Ë[YYXKX\XÛKZYÚYÚ	ÊNÂˆYˆ

HÂˆÜ[•Ü[\]PÝ\ÝÛZ^™\Š
NÂˆ™]\›ŽÂˆBˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\ËX\XÛKZYÚYÚ\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆXYÛ˜]\Ð\XÛTÝ]Kš\Ô^Z[™ÈHYNÂˆXYÛ˜]\Ð\XÛTÝ]Kœ^ZXYHÂˆXYÛ˜]\Ð\XÛTÝ]K›\Ý[Y\Ý[\H[ÂˆYˆ
XYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð\XÛSÛÜ
NÂ‚ˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËX\\^K\]\ÙIÊNÂˆYˆ
”^JH”^K^ÛÛ[H	ø£î]\ÙIÎÂŸB‚™[˜Ý[ÛˆÛÜÙSXYÛ˜]\Ð\XÛRYÚYÚÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\ËX\XÛKZYÚYÚ\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆXYÛ˜]\Ð\XÛTÝ]Kš\Ô^Z[™ÈH˜[ÙNÂˆYˆ
XYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRYH[ÂˆBŸB‚™[˜Ý[Ûˆš[™XYÛ˜]\Ð\XÛRYÚYÚÝZ]S[Ù[ÛÛ›ÛÊ
HÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙK[XYÛ˜]\ËX\\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ð\XÛRYÚYÚÝZ]JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XØ[˜Ù[[XYÛ˜]\ËX\\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ð\XÛRYÚYÚÝZ]JNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËX\\^K\]\ÙIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð\XÛTÝ]Kš\Ô^Z[™ÈH[XYÛ˜]\Ð\XÛTÝ]Kš\Ô^Z[™ÎÂˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËX\\^K\]\ÙIÊNÂˆYˆ
XYÛ˜]\Ð\XÛTÝ]Kš\Ô^Z[™ÊHÂˆYˆ
”^JH”^K^ÛÛ[H	ø£î]\ÙIÎÂˆXYÛ˜]\Ð\XÛTÝ]K›\Ý[Y\Ý[\H[ÂˆXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Ð\XÛSÛÜ
NÂˆH[ÙHÂˆYˆ
”^JH”^K^ÛÛ[H	ø¥­ˆ^IÎÂˆYˆ
XYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Ð\XÛTÝ]K˜[š[Qœ˜[YRY
NÂˆBˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\ËX\\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Ð\XÛTÝ]Kœ^ZXYHÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ^Y\ˆÙÙÛ\ÂˆØÝ[Y[™Ù][[Y[žRY
	Ø\[^Y\‹XØ[K]ÙÙÛIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K›^Y\œË˜Ø[Y\˜HHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø\[^Y\‹Z]ÙÙÛIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K›^Y\œËšYÚYÚ\ˆHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø\[^Y\‹]^]ÙÙÛIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K›^Y\œË^HK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø\[^Y\‹\\\‹]ÙÙÛIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K›^Y\œËœ\\ˆHK\™Ù]˜ÚXÚÙYÂˆÛÛœÝ\\‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÚY]XØ\™	ÊNÂˆYˆ
\\‘[
H\\‘[œÝ[K›ÜXÚ]HHK\™Ù]˜ÚXÚÙYÈ	ÌIÈˆ	ÌŒMIÎÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÛY\‹^›ÛÛIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]Kž›ÛÛTØØ[HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\]˜[^›ÛÛIÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Ð\XÛTÝ]Kž›ÛÛTØØ[_IXÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÛY\‹\[‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]Kœ[‘\Ý[˜ÙHH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\]˜[\[‰ÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Ð\XÛTÝ]Kœ[‘\Ý[˜Ù_HÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÛY\‹][	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K˜Ø[Y\˜U[H\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\]˜[][	ÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Ð\XÛTÝ]K˜Ø[Y\˜U[p¬Âˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\\ÛY\‹YÙ‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K™Ù›ÚÙZH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\]˜[YÙ‰ÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Ð\XÛTÝ]K™Ù›ÚÙZHÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë›XYÛ˜]\ËX\XÛÛÜ‹XÚ\	ÊOË™›Ü‘XXÚ
Ú\OˆÂˆÚ\˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë›XYÛ˜]\ËX\XÛÛÜ‹XÚ\	ÊK™›Ü‘XXÚ
ÈOˆËœÝ[K˜›Ü™\ÛÛÜˆH	Ü™Ø˜JMKMKMKŒJIÊNÂˆÚ\œÝ[K˜›Ü™\ÛÛÜˆH	ÈÙ™™™™™‰ÎÂˆXYÛ˜]\Ð\XÛTÝ]K›X\šÙ\ÛÛÜˆHÚ\™Ù]]šX]J	Ù]KXÛÛÜ‰ÊH	ÈÙ˜XØÌMIÎÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\Z[œ]ZXY[™IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]KšXY[™HHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\Z[œ]\ÝX˜Ø\[Û‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]KœÝX˜Ø\[ÛˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\Z[œ][X\šËLIÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^HHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\ËX\Z[œ][X\šËL‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^ˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Ð\XÛUš\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹X\K[XYÛ˜]\ËX\\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÜÙSXYÛ˜]\Ð\XÛRYÚYÚÝZ]J
NÂ‚ˆÛÛœÝ™]ÜÜ\\Û\HÂˆYˆ[YËX\[™]ÜËIÑ]K››ÝÊ
_Xˆ\›ˆ	ËÛXYÛ˜]\×Ø\XÛWÚYÚYÚÝ[X›˜Z[œÝ™ÉËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Ð\XÛTÝ]K™\˜][Û‹ˆØØ[NˆXYÛ˜]\Ð\XÛTÝ]Kž›ÛÛTØØ[HÈLˆ›ÛÛQY™™XÝˆ	ÛXXÜ›×Ý[	ËˆØ[Y\˜U[ˆXYÛ˜]\Ð\XÛTÝ]K˜Ø[Y\˜U[ˆ›ÛÛTØØ[Nˆ
XYÛ˜]\Ð\XÛTÝ]Kž›ÛÛTØØ[HÈL
H
ˆKŒKˆ˜[œÚ][ÛŽˆ	ÙÙ—Ü[‰Ëˆ˜[œÚ][Û‘\˜][ÛŽˆKŒˆNÂ‚ˆÛÛœÝYÚYÚPÛ\HÂˆYˆX\ZKIÑ]K››ÝÊ
H
È_Xˆ^ˆXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^KˆYÚYÚˆXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^KˆYÚYÚÛÛÜŽˆXYÛ˜]\Ð\XÛTÝ]K›X\šÙ\ÛÛÜ‹ˆ[š[Nˆ	Ù™[ÜÝÙY\	Ëˆ›ÛÚ^™Nˆ‹ˆ›Û˜[Z[Nˆ	Ô^Y˜Z\ˆ\Ü^KÙ\šY‰ËˆÝ\ˆŒËˆ\˜][ÛŽˆXYÛ˜]\Ð\XÛTÝ]K™\˜][ÛˆHŒÂˆNÂ‚ˆÛÛœÝYÚYÚÛ\HÂˆYˆX\Z‹IÑ]K››ÝÊ
H
ÈŸXˆ^ˆXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^‹ˆYÚYÚˆXYÛ˜]\Ð\XÛTÝ]K›X\šÕ^‹ˆYÚYÚÛÛÜŽˆXYÛ˜]\Ð\XÛTÝ]K›X\šÙ\ÛÛÜ‹ˆ[š[Nˆ	Ù™[ÜÝÙY\	Ëˆ›ÛÚ^™Nˆ‹ˆ›Û˜[Z[Nˆ	Ô^Y˜Z\ˆ\Ü^KÙ\šY‰ËˆÝ\ˆKŽˆ\˜][ÛŽˆXYÛ˜]\Ð\XÛTÝ]K™\˜][ÛˆHKŽˆNÂ‚ˆÛÛœÝXY[™PÛ\HÂˆYˆX\ZXYIÑ]K››ÝÊ
H
ÈßXˆ^ˆXYÛ˜]\Ð\XÛTÝ]KšXY[™KˆYÚYÚˆ	ÉËˆYÚYÚÛÛÜŽˆ	ÈÙNYL‰Ëˆ[š[Nˆ	Ù˜YIËˆ›ÛÚ^™Nˆˆ›Û˜[Z[Nˆ	Ô^Y˜Z\ˆ\Ü^KÙ\šY‰ËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Ð\XÛTÝ]K™\˜][Û‚ˆNÂ‚ˆYˆ
[Y[[™PÛ\È	‰ˆ[Y[[™PÛ\Ëš[XYÙH	‰ˆ[Y[[™PÛ\Ë^
HÂˆ[Y[[™PÛ\Ëš[XYÙHHÛ™]ÜÜ\\Û\NÂˆ[Y[[™PÛ\Ë^HÚXY[™PÛ\YÚYÚPÛ\YÚYÚÛ\NÂˆ™[™\[[Y[[™U˜XÚÜÊ
NÂˆÙ[XÝÛ\
YÚYÚPÛ\	Ý^	ÊNÂˆB‚ˆÚÝÕ^[Z[™Ð[\
\YYÝÜ™X[\ÝXÈ\XÛH[ˆ	ˆYÚYÚÈ[Y[[™HX	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‹ÊˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBˆˆPQÓUTÈQQPHT•PÓH	ˆ‘–Õ‘T“VTÈÕRUHÓÓ•“ÓT‚ˆ
›Ø][™È\Ý\XÛ\ËÜXØ[›\™\Ëš\™KÛ[ÚÙK[™™]›Èš[HÜ˜Z[ŠBˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOH
‹Â›]XYÛ˜]\Õ‘–Ý]HHÂˆ\Ô^Z[™ÎˆYKˆ^ZXYˆˆ\˜][ÛŽˆKŒˆÚÝÑš\™NˆYKˆÚÝÑ›\™NˆYKˆÚÝÔÛ[ÚÙNˆYKˆ\XÛR[[œÚ]NˆËÈŒÈL	BˆXY[™Nˆ‘’T‘KTÕ	ˆÔPÐS“T‘TÈ‹ˆÝX˜Ø\[ÛŽˆ“Ô‘ÐS’PÈ‘–ÓÓTÔÒUS‘ÈS‘ÒS‘H‹ˆ™Õ\›ˆšÎ‹ËÚ[XYÙ\Ë[œÜ\Ú˜ÛÛKÜÝËLMLNÌLŽKMNL˜YŽYŒŒÏÝÏN	˜]]ÏY›Ü›X]	™š]XÜ›Ü	œON‹ˆ[š[Qœ˜[YRYˆ[ˆ\Ý[Y\Ý[\ˆ[ŸNÂ‚™[˜Ý[Ûˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
HÂˆÛÛœÝXY[™Q[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žZXY[™IÊNÂˆÛÛœÝÝX˜Ø\[Û‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž\ÝX˜Ø\[Û‰ÊNÂˆÛÛœÝš\™S^Y\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žYš\™K[^Y\‰ÊNÂˆÛÛœÝ›\™S^Y\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žY›\™K[^Y\‰ÊNÂˆÛÛœÝÛ[ÚÙS^Y\ˆHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž\Û[ÚÙK[^Y\‰ÊNÂˆÛÛœÝ[Y\‘[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž][Y\‹Y\Ü^IÊNÂˆÛÛœÝY\XÛ\ÈHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žZY\\XÛ\ÉÊNÂˆÛÛœÝY›\™HHØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žZYY›\™IÊNÂ‚ˆYˆ
XY[™Q[
HXY[™Q[^ÛÛ[HXYÛ˜]\Õ‘–Ý]KšXY[™NÂˆYˆ
ÝX˜Ø\[Û‘[
HÝX˜Ø\[Û‘[^ÛÛ[HXYÛ˜]\Õ‘–Ý]KœÝX˜Ø\[ÛŽÂ‚ˆÛÛœÝHXYÛ˜]\Õ‘–Ý]Kœ^ZXYÂˆÛÛœÝ\ˆHXYÛ˜]\Õ‘–Ý]K™\˜][ÛŽÂˆYˆ
[Y\‘[
H[Y\‘[^ÛÛ[H	ÜÑš^Y
Š_\ÈÈ	Ù\‹Ñš^Y
J_\ØÂ‚ˆYˆ
š\™S^Y\ŠHÂˆš\™S^Y\‹œÝ[K™\Ü^HHXYÛ˜]\Õ‘–Ý]KœÚÝÑš\™HÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆÛÛœÝš\™T[ÙHH
ˆ
ÈX]œÚ[Š
ˆJH
ˆŒÊKÑš^Y
ŠNÂˆš\™S^Y\‹œÝ[K›ÜXÚ]HHš\™T[ÙNÂˆB‚ˆYˆ
›\™S^Y\ŠHÂˆ›\™S^Y\‹œÝ[K™\Ü^HHXYÛ˜]\Õ‘–Ý]KœÚÝÑ›\™HÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆÛÛœÝ›\™T[ÙHH
È
ÈX]œÚ[Š
ˆËJH
ˆŒÊKÑš^Y
ŠNÂˆ›\™S^Y\‹œÝ[K›ÜXÚ]HH›\™T[ÙNÂˆB‚ˆYˆ
Û[ÚÙS^Y\ŠHÂˆÛ[ÚÙS^Y\‹œÝ[K™\Ü^HHXYÛ˜]\Õ‘–Ý]KœÚÝÔÛ[ÚÙHÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆÛÛœÝšYHX]œÚ[Š
ˆKJH
ˆNÂˆÛ[ÚÙS^Y\‹œÝ[K˜[œÙ›Ü›HH˜[œÛ]J	ÙšYÑš^Y
J_\	ÊSX]œÚ[Š
ˆKŽ
H
ˆLŠKÑš^Y
J_\
XÂˆB‚ˆËÈ[š[X]HHš\™HÝÈš\Ú[™Âˆ›Üˆ
]HHNÈHHNÈJÊÊHÂˆÛÛœÝÝHØÝ[Y[™Ù][[Y[žRY
XYÛ˜]\Ë]™žYÝIÚ_X
NÂˆYˆ
Ý
HÂˆÛÛœÝÞHH
ŒH


ˆ
Ì
ÈH
ˆLŠJH	HN
JNÂˆÝœÙ]]šX]J	ØÞIËÞKÑš^Y
JJNÂˆBˆB‚ˆYˆ
Y\XÛ\ÊHY\XÛ\Ë^ÛÛ[HSP‘T”Îˆ	ÛXYÛ˜]\Õ‘–Ý]Kœ\XÛR[[œÚ]_IXÂˆYˆ
Y›\™JHY›\™K^ÛÛ[HXYÛ˜]\Õ‘–Ý]KœÚÝÑ›\™HÈ	ÓÔPÐS“T‘NˆÓ‰Èˆ	ÓÔPÐS“T‘NˆÑ‘‰ÎÂŸB‚™[˜Ý[Ûˆ™[™\“XYÛ˜]\Õ‘–ÛÜ
[Y\Ý[\
HÂˆYˆ
[XYÛ˜]\Õ‘–Ý]Kš\Ô^Z[™ÊH™]\›ŽÂˆYˆ
[XYÛ˜]\Õ‘–Ý]K›\Ý[Y\Ý[\
HXYÛ˜]\Õ‘–Ý]K›\Ý[Y\Ý[\H[Y\Ý[\ÂˆÛÛœÝH
[Y\Ý[\HXYÛ˜]\Õ‘–Ý]K›\Ý[Y\Ý[\
HÈLÂˆXYÛ˜]\Õ‘–Ý]K›\Ý[Y\Ý[\H[Y\Ý[\Â‚ˆXYÛ˜]\Õ‘–Ý]Kœ^ZXY
ÏHÂˆYˆ
XYÛ˜]\Õ‘–Ý]Kœ^ZXYˆXYÛ˜]\Õ‘–Ý]K™\˜][ÛŠHÂˆXYÛ˜]\Õ‘–Ý]Kœ^ZXYHÂˆB‚ˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Õ‘–ÛÜ
NÂŸB‚™[˜Ý[ÛˆÜ[“XYÛ˜]\Ô\XÛU‘–ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\Ë\\XÛK]™ž\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆXYÛ˜]\Õ‘–Ý]Kš\Ô^Z[™ÈHYNÂˆXYÛ˜]\Õ‘–Ý]Kœ^ZXYHÂˆXYÛ˜]\Õ‘–Ý]K›\Ý[Y\Ý[\H[ÂˆYˆ
XYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Õ‘–ÛÜ
NÂ‚ˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\Ë]™ž\^K\]\ÙIÊNÂˆYˆ
”^JH”^K^ÛÛ[H	×LŒÙŽ]\ÙIÎÂŸB‚™[˜Ý[ÛˆÛÜÙSXYÛ˜]\Ô\XÛU‘–ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[[XYÛ˜]\Ë\\XÛK]™ž\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆXYÛ˜]\Õ‘–Ý]Kš\Ô^Z[™ÈH˜[ÙNÂˆYˆ
XYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRY
NÂˆXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRYH[ÂˆBŸB‚™[˜Ý[Ûˆš[™XYÛ˜]\Ô\XÛU‘–ÝZ]S[Ù[ÛÛ›ÛÊ
HÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙK[XYÛ˜]\Ë]™ž\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ô\XÛU‘–ÝZ]JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XØ[˜Ù[[XYÛ˜]\Ë]™ž\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙSXYÛ˜]\Ô\XÛU‘–ÝZ]JNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\Ë]™ž\^K\]\ÙIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Õ‘–Ý]Kš\Ô^Z[™ÈH[XYÛ˜]\Õ‘–Ý]Kš\Ô^Z[™ÎÂˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\Ë]™ž\^K\]\ÙIÊNÂˆYˆ
XYÛ˜]\Õ‘–Ý]Kš\Ô^Z[™ÊHÂˆYˆ
”^JH”^K^ÛÛ[H	×LŒÙŽ]\ÙIÎÂˆXYÛ˜]\Õ‘–Ý]K›\Ý[Y\Ý[\H[ÂˆXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\“XYÛ˜]\Õ‘–ÛÜ
NÂˆH[ÙHÂˆYˆ
”^JH”^K^ÛÛ[H	×LXˆ^IÎÂˆYˆ
XYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJXYÛ˜]\Õ‘–Ý]K˜[š[Qœ˜[YRY
NÂˆBˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹[XYÛ˜]\Ë]™ž\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆXYÛ˜]\Õ‘–Ý]Kœ^ZXYHÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž]ÙÙÛKYš\™IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Õ‘–Ý]KœÚÝÑš\™HHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž]ÙÙÛKY›\™IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Õ‘–Ý]KœÚÝÑ›\™HHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž]ÙÙÛK\Û[ÚÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆXYÛ˜]\Õ‘–Ý]KœÚÝÔÛ[ÚÙHHK\™Ù]˜ÚXÚÙYÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž\ÛY\‹Z[[œÚ]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Õ‘–Ý]Kœ\XÛR[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝX™[HØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™ž]˜[Z[[œÚ]IÊNÂˆYˆ
X™[
HX™[^ÛÛ[H	ÛXYÛ˜]\Õ‘–Ý]Kœ\XÛR[[œÚ]_IXÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žZ[œ]ZXY[™IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Õ‘–Ý]KšXY[™HHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ÛXYÛ˜]\Ë]™žZ[œ]\ÝX˜Ø\[Û‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆXYÛ˜]\Õ‘–Ý]KœÝX˜Ø\[ÛˆHK\™Ù]˜[YNÂˆ\]SXYÛ˜]\Õ‘–š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹X\K[XYÛ˜]\Ë]™ž\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÜÙSXYÛ˜]\Ô\XÛU‘–ÝZ]J
NÂ‚ˆÛÛœÝ™ÐÛ\HÂˆYˆ[YË]™žX™ËIÑ]K››ÝÊ
_Xˆ\›ˆXYÛ˜]\Õ‘–Ý]K˜™Õ\›ˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Õ‘–Ý]K™\˜][Û‹ˆØØ[NˆKŒMKˆ›ÛÛQY™™XÝˆ	ÜÛ˜\	Ëˆ›ÛÛTØØ[NˆKŒKˆ˜[œÚ][ÛŽˆ	ØÜ›ÜÜÙ˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆŽˆNÂ‚ˆÛÛœÝ™žÝ™\›^PÛ\HÂˆYˆ[YË]™ž[Ý™\›^KIÑ]K››ÝÊ
H
È_Xˆ˜[YNˆ	Õ‘–Ô\XÛ\×Ñ›\™\×ÓÝ™\›^Kœ™ÉËˆ\›ˆ	ËÛXYÛ˜]\×Ü\XÛWÝ™žÝ[X›˜Z[œÝ™ÉËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Õ‘–Ý]K™\˜][Û‹ˆØØ[NˆKŒˆ›[™[ÙNˆ	ÜØÜ™Y[‰ËˆÜXÚ]NˆXYÛ˜]\Õ‘–Ý]Kœ\XÛR[[œÚ]HÈLˆ›ÛÛQY™™XÝˆ	ÙšYÚ[‰Ëˆ›ÛÛTØØ[NˆKŒL‹ˆ˜[œÚ][ÛŽˆ	Ù›WÝ›ÝYÚ	Ëˆ˜[œÚ][Û‘\˜][ÛŽˆ‚ˆNÂ‚ˆÛÛœÝXY[™PÛ\HÂˆYˆ]™žZXYIÑ]K››ÝÊ
H
ÈŸXˆ^ˆXYÛ˜]\Õ‘–Ý]KšXY[™KˆYÚYÚˆXYÛ˜]\Õ‘–Ý]KšXY[™KœÜ]
	È	ÊVÌH	ÉËˆYÚYÚÛÛÜŽˆ	ÈÙÙYIËˆ[š[Nˆ	ÜÜ	Ëˆ›ÛÚ^™NˆLˆ›Û˜[Z[Nˆ	ÐÚ[ž™[Ù\šY‰ËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Õ‘–Ý]K™\˜][Û‚ˆNÂ‚ˆÛÛœÝ™žY]PÛ\HÂˆYˆ]™ž[Y]KIÑ]K››ÝÊ
H
ÈßXˆ^ˆT•PÓTÈ	ˆ‘–ËÈ’T‘KTÕ	ˆÔPÐS“T‘TÈ
	ÛXYÛ˜]\Õ‘–Ý]Kœ\XÛR[[œÚ]_IJXˆYÚYÚˆ	ÓÔPÐS“T‘TÉËˆYÚYÚÛÛÜŽˆ	ÈÙLLY	Ëˆ[š[Nˆ	Ù˜YIËˆ›ÛÚ^™NˆŒˆ›Û˜[Z[Nˆ	Û[Û›ÜÜXÙIËˆÝ\ˆˆ\˜][ÛŽˆXYÛ˜]\Õ‘–Ý]K™\˜][Û‚ˆNÂ‚ˆYˆ
[Y[[™PÛ\È	‰ˆ[Y[[™PÛ\Ëš[XYÙH	‰ˆ[Y[[™PÛ\Ë^
HÂˆ[Y[[™PÛ\Ëš[XYÙHHØ™ÐÛ\™žÝ™\›^PÛ\NÂˆ[Y[[™PÛ\Ë^HÚXY[™PÛ\™žY]PÛ\NÂˆ™[™\[[Y[[™U˜XÚÜÊ
NÂˆÙ[XÝÛ\
™žÝ™\›^PÛ\	Ú[XYÙIÊNÂˆB‚ˆÚÝÕ^[Z[™Ð[\
\YYXYÛ˜]\ÈYYXH\XÛH	ˆ‘–Ý™\›^\ÈÈ[Y[[™HX	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‚‹ÊˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBˆÒS‘SPUPÈÔ‘PUÔˆÕQSÈ	ˆPÑKUPÒÑQÑˆÓÓ•“ÓT‚ˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOH
‹Â›]Ü™X]ÜÚ[™[X]XÔÝ]HHÂˆ\Ô^Z[™ÎˆYKˆ^ZXYˆˆ\˜][ÛŽˆ‹Œˆ\Ý[Y\Ý[\ˆ[ˆ[š[Qœ˜[YRYˆ[ˆ[ÙNˆ	ÛÜšYÚ[˜[	ËËÈ	ÛÜšYÚ[˜[	ÈÜˆ	Ýš\X[	Âˆš\X[™\Ù]ˆ	ÜÝY[ÉËËÈ	ÜÝY[ÉË	ØÞX™\‰Ë	Ø›Ø\™›ÛÛIÂˆ›\ŽˆŽˆÛÙ™\ÜÎˆŽˆœšYÚ™\ÜÎˆKˆ[ˆKˆØ\›P›ÚÙZˆYKˆš[R[[œÚ]NˆÍKˆ˜XÙU˜XÚÎˆYKˆÙ[œÚ]]š]NˆMˆœ\ÚÚ^™NˆÍKˆ^Yˆ	Ý\ÈRHÛÛ\[žIËˆ^šYÚˆ	Õ“ÒPÑIËˆ\ÔZ[[™Îˆ˜[ÙKˆœ\ÚÝ›ÚÙ\Îˆ×KˆXYˆˆXYNˆˆÛ[ÛÝYˆˆÛ[ÛÝYNˆŸNÂ‚™[˜Ý[ÛˆÜ[Ü™X]ÜÚ[™[X]XÔÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[XÜ™X]Ü‹XÚ[™[X]XË\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kš\Ô^Z[™ÈHYNÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYHÂˆÜ™X]ÜÚ[™[X]XÔÝ]K›\Ý[Y\Ý[\H[ÂˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRY
NÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\Ü™X]ÜÚ[™[X]XÓÛÜ
NÂ‚ˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\^K\]\ÙIÊNÂˆYˆ
”^JH”^K^ÛÛ[H	ø£î]\ÙIÎÂ‚ˆ[š]Ü™X]Üœ\ÚØ[˜\Ê
NÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂŸB‚™[˜Ý[ÛˆÛÜÙPÜ™X]ÜÚ[™[X]XÔÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[XÜ™X]Ü‹XÚ[™[X]XË\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kš\Ô^Z[™ÈH˜[ÙNÂˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRY
NÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRYH[ÂˆBŸB‚™[˜Ý[Ûˆ[š]Ü™X]Üœ\ÚØ[˜\Ê
HÂˆÛÛœÝØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹Xœ\ÚXØ[˜\ÉÊNÂˆYˆ
XØ[˜\ÊH™]\›ŽÂˆÛÛœÝÝHØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆˆËÈ™Y˜]È^\Ý[™ÈÝ›ÚÙ\ÂˆÝ˜ÛX\”™XÝ
Ø[˜\ËÚYØ[˜\ËšZYÚ
NÂˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÝ›ÚÙ\Ë›[™Ýˆ
HÂˆÝ™š[Ý[HH	Ü™Ø˜JM‹NKJIÎÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÝ›ÚÙ\Ë™›Ü‘XXÚ
ÝOˆÂˆÝ˜™YÚ[”]

NÂˆÝ˜\˜ÊÝžÝžKÝœ‹X]”H
ˆŠNÂˆÝ™š[

NÂˆJNÂˆB‚ˆËÈZ[]™[ÂˆØ[˜\Ë›ÛœÚ[\™ÝÛˆH
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kš\ÔZ[[™ÈHYNÂˆØ[˜\ËœÙ]Ú[\Ø\\™JKœÚ[\’Y
NÂˆZ[œ\ÚÚ[
KØ[˜\ËÝ
NÂˆNÂˆØ[˜\Ë›ÛœÚ[\›[Ý™HH
JHOˆÂˆYˆ
XÜ™X]ÜÚ[™[X]XÔÝ]Kš\ÔZ[[™ÊH™]\›ŽÂˆZ[œ\ÚÚ[
KØ[˜\ËÝ
NÂˆNÂˆØ[˜\Ë›ÛœÚ[\\H
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kš\ÔZ[[™ÈH˜[ÙNÂˆNÂŸB‚™[˜Ý[ÛˆZ[œ\ÚÚ[
KØ[˜\ËÝ
HÂˆÛÛœÝ™XÝHØ[˜\Ë™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝØØ[VHØ[˜\ËÚYÈ™XÝÚYÂˆÛÛœÝØØ[VHHØ[˜\ËšZYÚÈ™XÝšZYÚÂˆÛÛœÝH
K˜ÛY[H™XÝ›Y
H
ˆØØ[VÂˆÛÛœÝHH
K˜ÛY[HH™XÝÜ
H
ˆØØ[VNÂˆÛÛœÝˆHÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÚ^™NÂ‚ˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÝ›ÚÙ\Ëœ\Ú
ÈKˆJNÂˆÝ™š[Ý[HH	Ü™Ø˜JM‹NKJIÎÂˆÝ˜™YÚ[”]

NÂˆÝ˜\˜ÊK‹X]”H
ˆŠNÂˆÝ™š[

NÂŸB‚™[˜Ý[Ûˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
HÂˆÛÛœÝ™Ò[YÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙKX™ÉÊNÂˆÛÛœÝYÚ[™Ñ[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙK[YÚ[™ÉÊNÂˆÛÛœÝ›ÚÙZHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙK]Ø\›KX›ÚÙZ[Y	ÊNÂˆÛÛœÝ›ÚÙZˆHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙK]Ø\›KX›ÚÙZ\šYÚ	ÊNÂˆÛÛœÝš[Q[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙK\š[K[YÚ	ÊNÂˆÛÛœÝHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙK]^[Y	ÊNÂˆÛÛœÝˆHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙK]^\šYÚ	ÊNÂˆÛÛœÝ[HHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹][[Y]žK\[	ÊNÂˆÛÛœÝ™]XÛHHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹Y˜XÙK[ØÚË\™]XÛIÊNÂˆÛÛœÝ™\Ù]›ÝÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]š\X[\™\Ù]\›ÝÉÊNÂ‚ˆËÈ˜XÚÙÜ›Ý[™ÛÝ\˜ÙBˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]K›[ÙHOOH	Ýš\X[	ÊHÂˆYˆ
™\Ù]›ÝÊH™\Ù]›ÝËœÝ[K™\Ü^HH	Ù›^	ÎÂˆYˆ
™Ò[YÊHÂˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]Kš\X[™\Ù]OOH	ÜÝY[ÉÊH™Ò[YËœÜ˜ÈH	ØÜ™X]Ü—ÜÝY[×Ø›ÚÙZÜ™\Ù]œ™ÉÎÂˆ[ÙHYˆ
Ü™X]ÜÚ[™[X]XÔÝ]Kš\X[™\Ù]OOH	ØÞX™\‰ÊH™Ò[YËœÜ˜ÈH	ØÜ™X]Ü—ØÞX™\—Ø›ÚÙZÜ™\Ù]œ™ÉÎÂˆ[ÙH™Ò[YËœÜ˜ÈH	Ø›Ø\™›ÛÛWÜØÙ[™WÚšœÉÎÂˆBˆH[ÙHÂˆYˆ
™\Ù]›ÝÊH™\Ù]›ÝËœÝ[K™\Ü^HH	Û›Û™IÎÂˆYˆ
™Ò[YÊH™Ò[YËœÜ˜ÈH	ØÜ™X]Ü—Ø˜XÚÙÜ›Ý[™Ü]Kœ™ÉÎÂˆB‚ˆËÈØ[Xœ˜][Ûˆ›\ˆ	ˆœšYÚ™\ÜÂˆYˆ
™Ò[YÊHÂˆ™Ò[YËœÝ[K™š[\ˆH›\Š	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜›\Ÿ\
HœšYÚ™\ÜÊ	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜œšYÚ™\ÜßIJHÛÛ˜\Ý
LIJXÂˆB‚ˆËÈYÚ[™È	ˆ[ˆYˆ
YÚ[™Ñ[
HÂˆÛÛœÝ[HH
Ü™X]ÜÚ[™[X]XÔÝ]K[ÈL
H
ˆÍNÂˆYÚ[™Ñ[œÝ[K˜˜XÚÙÜ›Ý[™H˜YX[YÜ˜YY[
[\ÙH]L	H	K™Ø˜J‹LÌ‹NNK	Ý[KÑš^Y
Š_JH	K™Ø˜JÌNLÎ	Ê[H
ˆ
KÑš^Y
Š_JHMIK˜[œÜ\™[ÍIJXÂˆB‚ˆËÈ›ÚÙZ[\ÂˆÛÛœÝ›ÚÙZ\Ü^HHÜ™X]ÜÚ[™[X]XÔÝ]KØ\›P›ÚÙZÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆYˆ
›ÚÙZ
H›ÚÙZœÝ[K™\Ü^HH›ÚÙZ\Ü^NÂˆYˆ
›ÚÙZŠH›ÚÙZ‹œÝ[K™\Ü^HH›ÚÙZ\Ü^NÂ‚ˆËÈš[H[[œÚ]BˆYˆ
š[Q[
HÂˆš[Q[œÝ[K›ÜXÚ]HH
Ü™X]ÜÚ[™[X]XÔÝ]Kœš[R[[œÚ]HÈL
KÑš^Y
ŠNÂˆB‚ˆËÈ^ˆYˆ

H^ÛÛ[HÜ™X]ÜÚ[™[X]XÔÝ]K^YÂˆYˆ
ŠH‹^ÛÛ[HÜ™X]ÜÚ[™[X]XÔÝ]K^šYÚÂ‚ˆËÈ˜XÙH˜XÚÚ[™ÈÝZYBˆYˆ
™]XÛJHÂˆ™]XÛKœÝ[K™\Ü^HHÜ™X]ÜÚ[™[X]XÔÝ]K™˜XÙU˜XÚÈÈ	Ù›^	Èˆ	Û›Û™IÎÂˆB‚ˆËÈ[[Y]žBˆYˆ
[JHÂˆ[K^ÛÛ[HPÒÒS‘Îˆ	ØÜ™X]ÜÚ[™[X]XÔÝ]K™˜XÙU˜XÚÈÈ	ÔÓSÓÕÓÓ‰Èˆ	ÓÑ‘‰ßH8 (ˆ“TŽˆ	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜›\Ÿ\8 (ˆQÒˆ	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜œšYÚ™\ÜßIH8 (ˆÓÓÕUˆ	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÝ›ÚÙ\Ë›[™ÝHØÂˆBŸB‚™[˜Ý[Ûˆ™[™\Ü™X]ÜÚ[™[X]XÓÛÜ
[Y\Ý[\
HÂˆYˆ
XÜ™X]ÜÚ[™[X]XÔÝ]Kš\Ô^Z[™ÊH™]\›ŽÂ‚ˆYˆ
XÜ™X]ÜÚ[™[X]XÔÝ]K›\Ý[Y\Ý[\
HÜ™X]ÜÚ[™[X]XÔÝ]K›\Ý[Y\Ý[\H[Y\Ý[\ÂˆÛÛœÝH
[Y\Ý[\HÜ™X]ÜÚ[™[X]XÔÝ]K›\Ý[Y\Ý[\
HÈLÂˆÜ™X]ÜÚ[™[X]XÔÝ]K›\Ý[Y\Ý[\H[Y\Ý[\Â‚ˆÜ™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYH
Ü™X]ÜÚ[™[X]XÔÝ]Kœ^ZXY
È
H	HÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][ÛŽÂ‚ˆËÈ\]HØÜX˜™\ˆ[™[YH\Ü^BˆÛÛœÝØÜXˆHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹][Y[[™K\ØÜX‰ÊNÂˆÛÛœÝ[YS›HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹][YKY\Ü^IÊNÂˆYˆ
ØÜXŠHØÜX‹˜[YHHX]™›ÛÜŠ
Ü™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYÈÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][ÛŠH
ˆŒ
NÂˆYˆ
[YS›
H[YS›^ÛÛ[H	ØÜ™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYÑš^Y
J_\ÈÈ	ØÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][Û‹Ñš^Y
J_\ØÂ‚ˆËÈ˜]\˜[XY[Ý[ÛˆØ[Ý[][Û‚ˆÛÛœÝHÜ™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYÂˆÛÛœÝ˜]Õ\™Ù]HX]œÚ[Š
ˆKŠH
ˆKH
ÈX]œÚ[Š
ˆËŒŠH
ˆ‹ŒÂˆÛÛœÝ˜]Õ\™Ù]HHX]˜ÛÜÊ
ˆKŒÊH
ˆËNÂ‚ˆËÈYÙKSØÚÈÛ[ÛÝ[™È
[\Ü˜[š]\ˆš[\ˆÈ™]™[YÙK]Ú]Ú[™ÊBˆÛÛœÝ[TÛ[ÛÝHÜ™X]ÜÚ[™[X]XÔÝ]K™˜XÙU˜XÚÈÈ
Ü™X]ÜÚ[™[X]XÔÝ]KœÙ[œÚ]]š]HÈL
H
ˆŒNˆŒŽÂˆÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝY
ÏH
˜]Õ\™Ù]HÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝY
H
ˆ[TÛ[ÛÝÂˆÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYH
ÏH
˜]Õ\™Ù]HHÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYJH
ˆ[TÛ[ÛÝÂ‚ˆÛÛœÝ™Ò[YÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÝYÙKY™ÉÊNÂˆÛÛœÝ™]XÛHHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹Y˜XÙK[ØÚË\™]XÛIÊNÂ‚ˆYˆ
™Ò[YÊHÂˆ™Ò[YËœÝ[K˜[œÙ›Ü›HH˜[œÛ]J	ØÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYÑš^Y
Š_\	ØÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYKÑš^Y
Š_\
XÂˆBˆYˆ
™]XÛJHÂˆ™]XÛKœÝ[K˜[œÙ›Ü›HH˜[œÛ]JØ[ÊML	H
È	ØÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYÑš^Y
Š_\
KØ[ÊML	H
È	ØÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYKÑš^Y
Š_\
JXÂˆB‚ˆÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\Ü™X]ÜÚ[™[X]XÓÛÜ
NÂŸB‚™[˜Ý[Ûˆš[™Ü™X]ÜÚ[™[X]XÔÝZ]S[Ù[ÛÛ›ÛÊ
HÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙKXÜ™X]Ü‹XÚ[™[X]XË\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙPÜ™X]ÜÚ[™[X]XÔÝZ]JNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XØ[˜Ù[XÜ™X]Ü‹XÚ[™[X]XË\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙPÜ™X]ÜÚ[™[X]XÔÝZ]JNÂ‚ˆËÈ^HÈ]\ÙBˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\^K\]\ÙIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kš\Ô^Z[™ÈHXÜ™X]ÜÚ[™[X]XÔÝ]Kš\Ô^Z[™ÎÂˆÛÛœÝ”^HHØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\^K\]\ÙIÊNÂˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]Kš\Ô^Z[™ÊHÂˆYˆ
”^JH”^K^ÛÛ[H	ø£î]\ÙIÎÂˆÜ™X]ÜÚ[™[X]XÔÝ]K›\Ý[Y\Ý[\H[ÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\Ü™X]ÜÚ[™[X]XÓÛÜ
NÂˆH[ÙHÂˆYˆ
”^JH”^K^ÛÛ[H	ø¥­ˆ^IÎÂˆYˆ
Ü™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRY
HØ[˜Ù[[š[X][Û‘œ˜[YJÜ™X]ÜÚ[™[X]XÔÝ]K˜[š[Qœ˜[YRY
NÂˆBˆJNÂ‚ˆËÈ™\Ù]ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYHÂˆÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYHÂˆÜ™X]ÜÚ[™[X]XÔÝ]KœÛ[ÛÝYHHÂˆJNÂ‚ˆËÈÛX\ˆœ\ÚˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹XÛX\‹Xœ\Ú	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÝ›ÚÙ\ÈH×NÂˆÛÛœÝØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹Xœ\ÚXØ[˜\ÉÊNÂˆYˆ
Ø[˜\ÊHÂˆÛÛœÝÝHØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ˜ÛX\”™XÝ
Ø[˜\ËÚYØ[˜\ËšZYÚ
NÂˆBˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈØÜXˆÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹][Y[[™K\ØÜX‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙQ›Ø]
K\™Ù]˜[YJHÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kœ^ZXYH
˜[ÈŒ
H
ˆÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][ÛŽÂˆJNÂ‚ˆËÈÛÝ\˜ÙH[ÙHXˆÝÚ]Ú[™ÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÚ[˜[	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K›[ÙHH	ÛÜšYÚ[˜[	ÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÚ[˜[	ÊKœÝ[K˜˜XÚÙÜ›Ý[™H	ÈÌŽÍÉÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÚ[˜[	ÊKœÝ[K˜ÛÛÜˆH	ÈÙ™™‰ÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊKœÝ[K˜˜XÚÙÜ›Ý[™H	Ý˜[œÜ\™[	ÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊKœÝ[K˜ÛÛÜˆH	ÈÎMLØŽ	ÎÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K›[ÙHH	Ýš\X[	ÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊKœÝ[K˜˜XÚÙÜ›Ý[™H	ÈÌŽÍÉÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊKœÝ[K˜ÛÛÜˆH	ÈÙ™™‰ÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÚ[˜[	ÊKœÝ[K˜˜XÚÙÜ›Ý[™H	Ý˜[œÜ\™[	ÎÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÚ[˜[	ÊKœÝ[K˜ÛÛÜˆH	ÈÎMLØŽ	ÎÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈš\X[™\Ù]ÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜Ü™X]Ü‹X™Ë\™\Ù]X‰ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜Ü™X]Ü‹X™Ë\™\Ù]X‰ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹œÝ[K˜›Ü™\ˆH	Ì\ÛÛY™Ø˜JMKMKMKŒJIÎÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H	Ü™Ø˜JMKMKMKŒÊIÎÂˆ‹œÝ[K˜ÛÛÜˆH	ÈÎMLØŽ	ÎÂˆJNÂˆ‹œÝ[K˜›Ü™\ˆH	Ì\ÛÛYÌÎ™Ž	ÎÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H	Ü™Ø˜JM‹NKŒMJIÎÂˆ‹œÝ[K˜ÛÛÜˆH	ÈÙ™™‰ÎÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kš\X[™\Ù]H‹™Ù]]šX]J	Ù]K\™\Ù]	ÊNÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂˆJNÂ‚ˆËÈ›\ˆÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹X›\‰ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜›\ˆH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]˜[X›\‰ÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[H	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜›\Ÿ\Âˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÛÙ™\ÜÈÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹\ÛÙ™\ÜÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]KœÛÙ™\ÜÈH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]˜[\ÛÙ™\ÜÉÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[H	ÊÜ™X]ÜÚ[™[X]XÔÝ]KœÛÙ™\ÜÈÈMJKÑš^Y
J_H‹ÜÝÜÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈœšYÚ™\ÜÈÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹XœšYÚ™\ÜÉÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œšYÚ™\ÜÈH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]˜[XœšYÚ™\ÜÉÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[H	ØÜ™X]ÜÚ[™[X]XÔÝ]K˜œšYÚ™\ÜßIXÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ[ÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹][	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K[H\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]˜[][	ÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[H	ØÜ™X]ÜÚ[™[X]XÔÝ]K[IXÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈØ\›H›ÚÙZÙÙÛBˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]ÙÙÛK]Ø\›KX›ÚÙZ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]KØ\›P›ÚÙZHK\™Ù]˜ÚXÚÙYÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈš[HÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹\š[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]Kœš[R[[œÚ]HH\œÙR[
K\™Ù]˜[YKL
NÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ˜XÙH˜XÚÈÙÙÛBˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]ÙÙÛKY˜XÙK]˜XÚÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K™˜XÙU˜XÚÈHK\™Ù]˜ÚXÚÙYÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈÙ[œÚ]]š]HÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹\Ù[œÚ]]š]IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]KœÙ[œÚ]]š]HH\œÙR[
K\™Ù]˜[YKL
NÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]˜[\Ù[œÚ]]š]IÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[H	ØÜ™X]ÜÚ[™[X]XÔÝ]KœÙ[œÚ]]š]_IXÂˆJNÂ‚ˆËÈœ\ÚÚ^™HÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛY\‹Xœ\Ú\Ú^™IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÚ^™HH\œÙR[
K\™Ù]˜[YKL
NÂˆJNÂ‚ˆËÈ^[œ]ÂˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹Z[œ]]^[Y	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K^YHK\™Ù]˜[YNÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹Z[œ]]^\šYÚ	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜ™X]ÜÚ[™[X]XÔÝ]K^šYÚHK\™Ù]˜[YNÂˆ\]PÜ™X]Ü•š\ÝX[Ý[\Ê
NÂˆJNÂ‚ˆËÈ\HÈ[Y[[™BˆØÝ[Y[™Ù][[Y[žRY
	Ø‹X\KXÜ™X]Ü‹XÚ[™[X]XË\ÝZ]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÜÙPÜ™X]ÜÚ[™[X]XÔÝZ]J
NÂ‚ˆÛÛœÝ™Õ\›HÜ™X]ÜÚ[™[X]XÔÝ]K›[ÙHOOH	Ýš\X[	ÂˆÈ
Ü™X]ÜÚ[™[X]XÔÝ]Kš\X[™\Ù]OOH	ÜÝY[ÉÈÈ	ËØÜ™X]Ü—ÜÝY[×Ø›ÚÙZÜ™\Ù]œ™ÉÈˆ
Ü™X]ÜÚ[™[X]XÔÝ]Kš\X[™\Ù]OOH	ØÞX™\‰ÈÈ	ËØÜ™X]Ü—ØÞX™\—Ø›ÚÙZÜ™\Ù]œ™ÉÈˆ	ËØ›Ø\™›ÛÛWÜØÙ[™WÚšœÉÊJBˆˆ	ËØÜ™X]Ü—Ø˜XÚÙÜ›Ý[™Ü]Kœ™ÉÎÂ‚ˆÛÛœÝ™ÐÛ\HÂˆYˆ[YËXÜ™X]Ü‹X™ËIÑ]K››ÝÊ
_Xˆ\›ˆ™Õ\›ˆÝ\ˆˆ\˜][ÛŽˆÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][Û‹ˆØØ[NˆKŒKˆ›\ŽˆÜ™X]ÜÚ[™[X]XÔÝ]K˜›\‹ˆœšYÚ™\ÜÎˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œšYÚ™\ÜËˆ[ˆÜ™X]ÜÚ[™[X]XÔÝ]K[ˆ˜[œÚ][ÛŽˆ	ØÜ›ÜÜÙ˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆŽˆNÂ‚ˆÛÛœÝ™ÐÛ\HÂˆYˆ[YËXÜ™X]Ü‹Y™ËIÑ]K››ÝÊ
H
È_Xˆ˜[YNˆ	ÐÜ™X]Ü—ÔÜXZÙ\—ÐÝ]Ý]œ™ÉËˆ\›ˆ	ËØÜ™X]Ü—ÜÜ˜Z]ØÝ]Ý]œ™ÉËˆÝ\ˆˆ\˜][ÛŽˆÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][Û‹ˆØØ[NˆKŒˆ˜XÙU˜XÚÎˆÜ™X]ÜÚ[™[X]XÔÝ]K™˜XÙU˜XÚËˆÙ[œÚ]]š]NˆÜ™X]ÜÚ[™[X]XÔÝ]KœÙ[œÚ]]š]KˆÛÝ]Ú[ÎˆÜ™X]ÜÚ[™[X]XÔÝ]K˜œ\ÚÝ›ÚÙ\Ë›[™Ýˆ˜[œÚ][ÛŽˆ	Ù˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆBˆNÂ‚ˆÛÛœÝ^Û\YHÂˆYˆXÜ™X]Ü‹[IÑ]K››ÝÊ
H
ÈŸXˆ^ˆÜ™X]ÜÚ[™[X]XÔÝ]K^YˆÜÚ][ÛŽˆ	ØÙ[\—ÛY	Ëˆ›ÛÚ^™NˆÌ‹ˆ›Û˜[Z[Nˆ	Ò[\‹Ø[œË\Ù\šY‰Ëˆ^ÛÛÜŽˆ	ÈÙ™™™™™‰ËˆÝ\ˆˆ\˜][ÛŽˆÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][Û‚ˆNÂ‚ˆÛÛœÝ^Û\šYÚHÂˆYˆXÜ™X]Ü‹\‹IÑ]K››ÝÊ
H
ÈßXˆ^ˆÜ™X]ÜÚ[™[X]XÔÝ]K^šYÚˆÜÚ][ÛŽˆ	ØÙ[\—ÜšYÚ	Ëˆ›ÛÚ^™NˆMˆ›Û˜[Z[Nˆ	Ò[\‹Ø[œË\Ù\šY‰Ëˆ›ÛÙZYÚˆ	ÎL	Ëˆ^ÛÛÜŽˆ	ÈÙ™™™™™‰ËˆÝ\ˆˆ\˜][ÛŽˆÜ™X]ÜÚ[™[X]XÔÝ]K™\˜][Û‚ˆNÂ‚ˆYˆ
[Y[[™PÛ\È	‰ˆ[Y[[™PÛ\Ëš[XYÙH	‰ˆ[Y[[™PÛ\Ë^
HÂˆ[Y[[™PÛ\Ëš[XYÙHHØ™ÐÛ\™ÐÛ\NÂˆ[Y[[™PÛ\Ë^HÝ^Û\Y^Û\šYÚNÂˆ™[™\[[Y[[™U˜XÚÜÊ
NÂˆÙ[XÝÛ\
™ÐÛ\	Ú[XYÙIÊNÂˆB‚ˆÚÝÕ^[Z[™Ð[\
	Ð\YYÚ[™[X]XÈÜ™X]ÜˆÝY[È	ˆ˜XÙKU˜XÚÙY˜XÚÙÜ›Ý[™[\]HÈ[Y[[™HIË	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‚‹ËÈKKH’QSÈ“Ô“PU	ˆTÔPÕUSÈÕÒUÒTˆS‘ÒS‘H
ÕQSÈ	ˆSÑS‘U’QUÊHKKB›]ÝY[Ð\ÜXÝÝ]HHÈ˜][Îˆ	ÌMŽŽIËš]ˆ	ØÛÛZ[‰ÈNÂ›][Ù[\ÜXÝÝ]HHÈ˜][Îˆ	ÌMŽŽIËš]ˆ	ØÛÛZ[‰ÈNÂ‚˜ÛÛœÝTÔPÕÔUS×ÓP‘SÈHÂˆ	ÌMŽŽIÎˆ	ÌMŽŽH[ÝUX™IËˆ	ÎNŒM‰Îˆ	ÎNŒMˆÚÜÉËˆ	ÌNŒIÎˆ	ÌNŒHÜ]X\™IËˆ	ÍIÎˆ	ÍHÜ˜Z]	Ëˆ	ÌŒNŽIÎˆ	ÌŒNŽHÚ[™[XIÂŸNÂ‚™[˜Ý[ÛˆÙ]\›Ü›X]ÝÚ]Ú\‘]™[Ê
HÂˆÛÛœÝ[Ù[[ˆHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[X‹X\ÜXÝ	ÊNÂˆÛÛœÝ[Ù[Y[HHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[X\ÜXÝ[Y[IÊNÂˆÛÛœÝÝY[Ô[ˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝY[ËX‹X\ÜXÝ	ÊNÂˆÛÛœÝÝY[ÓY[HHØÝ[Y[™Ù][[Y[žRY
	ÜÝY[ËX\ÜXÝ[Y[IÊNÂ‚ˆËÈÙÙÛH›ÜÝÛœÂˆYˆ
[Ù[[ˆ	‰ˆ[Ù[Y[JHÂˆ[Ù[[‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝ\ÓÜ[ˆH[Ù[Y[KœÝ[K™\Ü^HOOH	Û›Û™IÎÂˆ[Ù[Y[KœÝ[K™\Ü^HH\ÓÜ[ˆÈ	Û›Û™IÈˆ	Ø›ØÚÉÎÂˆYˆ
ÝY[ÓY[JHÝY[ÓY[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆJNÂˆB‚ˆYˆ
ÝY[Ô[ˆ	‰ˆÝY[ÓY[JHÂˆÝY[Ô[‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝ\ÓÜ[ˆHÝY[ÓY[KœÝ[K™\Ü^HOOH	Û›Û™IÎÂˆÝY[ÓY[KœÝ[K™\Ü^HH\ÓÜ[ˆÈ	Û›Û™IÈˆ	Ø›ØÚÉÎÂˆYˆ
[Ù[Y[JH[Ù[Y[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆJNÂˆB‚ˆËÈ\ÛZ\ÜÈÛˆÝ]ÚYHÛXÚÂˆØÝ[Y[˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆYˆ
[Ù[Y[H	‰ˆ[[Ù[Y[K˜ÛÛZ[œÊK\™Ù]
H	‰ˆK\™Ù]OOH[Ù[[ˆ	‰ˆ[[Ù[[Ë˜ÛÛZ[œÊK\™Ù]
JHÂˆ[Ù[Y[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆBˆYˆ
ÝY[ÓY[H	‰ˆ\ÝY[ÓY[K˜ÛÛZ[œÊK\™Ù]
H	‰ˆK\™Ù]OOHÝY[Ô[ˆ	‰ˆ\ÝY[Ô[Ë˜ÛÛZ[œÊK\™Ù]
JHÂˆÝY[ÓY[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆBˆJNÂ‚ˆËÈ\ÜXÝ˜][ÈÜ[Ûˆ]ÛœÈ
Ú]›Ø\Ý]™[[YØ][Ûˆ›Üˆ™\ÝYÕ‘ËÛ[ØÚÝ\ÊBˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜\ÜXÝ[Y[K[Ü	ÊK™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝ\™Ù]ˆHK\™Ù]˜ÛÜÙ\Ý
	Ë˜\ÜXÝ[Y[K[Ü	ÊHŽÂˆÛÛœÝ˜][ÈH\™Ù]‹™]\Ù]œ˜][ÎÂˆÛÛœÝ\™Ù]H\™Ù]‹™]\Ù]\™Ù]ÈËÈ	Û[Ù[	ÈÜˆ	ÜÝY[ÉÂˆYˆ
\˜][È]\™Ù]
H™]\›ŽÂ‚ˆYˆ
\™Ù]OOH	Û[Ù[	ÊHÂˆ[Ù[\ÜXÝÝ]Kœ˜][ÈH˜][ÎÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[]˜[X\ÜXÝ	ÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[HTÔPÕÔUS×ÓP‘SÖÜ˜][×H˜][ÎÂ‚ˆËÈ\]HXÝ]™HÛ\ÜÈ[ˆ[Ù[Y[BˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	ÈÝ[[Ù[X\ÜXÝ[Y[H˜\ÜXÝ[Y[K[Ü	ÊK™›Ü‘XXÚ
ÜOˆÂˆÜ˜Û\ÜÓ\ÝÙÙÛJ	ØXÝ]™IËÜ™]\Ù]œ˜][ÈOOH˜][ÊNÂˆJNÂ‚ˆËÈ\]HÛÛZ[™\ˆ\ÜXÝ˜][ÈÛ\ÜÂˆÛÛœÝ[Ù[ÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\™]šY]Ë\ÝYÙKXÛÛZ[™\‰ÊNÂˆYˆ
[Ù[ÛÛZ[™\ŠHÂˆ[Ù[ÛÛZ[™\‹˜Û\ÜÓ\Ýœ™[[Ý™J	Ø\ÜXÝLM‹NIË	Ø\ÜXÝNKLM‰Ë	Ø\ÜXÝLKLIË	Ø\ÜXÝMMIË	Ø\ÜXÝLŒKNIÊNÂˆ[Ù[ÛÛZ[™\‹˜Û\ÜÓ\Ý˜Y
\ÜXÝIÜ˜][Ëœ™\XÙJ	Î‰Ë	ËIÊ_X
NÂˆB‚ˆYˆ
\[Ùˆ™[™\•Ü[\]T™]šY]ÔÝYÙHOOH	Ù[˜Ý[Û‰ÊHÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÈYˆ
\[Ùˆ™\Ý\Ü[\]RÝ™\œšYÙHOOH	Ù[˜Ý[Û‰ÊH™\Ý\Ü[\]RÝ™\œšYÙJ
NÂˆBˆYˆ
[Ù[Y[JH[Ù[Y[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆH[ÙHYˆ
\™Ù]OOH	ÜÝY[ÉÊHÂˆÝY[Ð\ÜXÝÝ]Kœ˜][ÈH˜][ÎÂˆÛÛœÝ˜[[HØÝ[Y[™Ù][[Y[žRY
	ÜÝY[Ë]˜[X\ÜXÝ	ÊNÂˆYˆ
˜[[
H˜[[^ÛÛ[HTÔPÕÔUS×ÓP‘SÖÜ˜][×H˜][ÎÂ‚ˆËÈ\]HXÝ]™HÛ\ÜÈ[ˆÝY[ÈY[BˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	ÈÜÝY[ËX\ÜXÝ[Y[H˜\ÜXÝ[Y[K[Ü	ÊK™›Ü‘XXÚ
ÜOˆÂˆÜ˜Û\ÜÓ\ÝÙÙÛJ	ØXÝ]™IËÜ™]\Ù]œ˜][ÈOOH˜][ÊNÂˆJNÂ‚ˆËÈ\]HØ[˜\È\ÜXÝ˜][ÈÛ\ÜÂˆÛÛœÝÝˆHØÝ[Y[™Ù][[Y[žRY
	Ü™]šY]ÐØ[˜\ÉÊNÂˆYˆ
ÝŠHÂˆÝ‹˜Û\ÜÓ\Ýœ™[[Ý™J	Ø\ÜXÝLM‹NIË	Ø\ÜXÝNKLM‰Ë	Ø\ÜXÝLKLIË	Ø\ÜXÝMMIË	Ø\ÜXÝLŒKNIÊNÂˆÝ‹˜Û\ÜÓ\Ý˜Y
\ÜXÝIÜ˜][Ëœ™\XÙJ	Î‰Ë	ËIÊ_X
NÂ‚ˆËÈ\]HØ[˜\È[\›˜[^[[Y[œÚ[ÛœÂˆÛÛœÝ[\ÈHÙ]^Ü[Y[œÚ[ÛœÊ˜][Ë^ÜÝY[ÐÛÛ™šYÏËœ™\ÛÛ][ÛˆL
NÂˆÝ‹ÚYH[\ËÚYÂˆÝ‹šZYÚH[\ËšZYÚÂˆB‚ˆËÈÞ[˜ÈÚ]^ÜÝY[ÐÛÛ™šYÂˆYˆ
\[Ùˆ^ÜÝY[ÐÛÛ™šYÈOOH	Ý[™Yš[™Y	ÊHÂˆ^ÜÝY[ÐÛÛ™šYË˜\ÜXÝ˜][ÈH˜][ÎÂˆBˆYˆ
\[Ùˆ\]Q^Ü[[Y]žHOOH	Ù[˜Ý[Û‰ÊHÂˆ\]Q^Ü[[Y]žJ
NÂˆBˆYˆ
\[Ùˆ™[™\Ø[˜\ÈOOH	Ù[˜Ý[Û‰ÊHÂˆ™[™\Ø[˜\Ê
NÂˆBˆYˆ
ÝY[ÓY[JHÝY[ÓY[KœÝ[K™\Ü^HH	Û›Û™IÎÂˆBˆJNÂˆJNÂ‚ˆËÈš]œÈš[Ü›Ü]ÛœÈ
Ú]›Ø\Ý]™[[YØ][ÛŠBˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜\ÜXÝYš]X‰ÊK™›Ü‘XXÚ

ŠHOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝ\™Ù]ˆHK\™Ù]˜ÛÜÙ\Ý
	Ë˜\ÜXÝYš]X‰ÊHŽÂˆÛÛœÝš]H\™Ù]‹™]\Ù]™š]ÈËÈ	ØÛÛZ[‰ÈÜˆ	ØÛÝ™\‰ÂˆÛÛœÝ\™Ù]H\™Ù]‹™]\Ù]\™Ù]ÈËÈ	Û[Ù[	ÈÜˆ	ÜÝY[ÉÂˆYˆ
Yš]]\™Ù]
H™]\›ŽÂ‚ˆYˆ
\™Ù]OOH	Û[Ù[	ÊHÂˆ[Ù[\ÜXÝÝ]K™š]Hš]ÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	ÈÝ[[Ù[X\ÜXÝ[Y[H˜\ÜXÝYš]X‰ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Û\ÜÓ\ÝÙÙÛJ	ØXÝ]™IË‹™]\Ù]™š]OOHš]
NÂˆJNÂˆÛÛœÝ[Ù[ÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\™]šY]Ë\ÝYÙKXÛÛZ[™\‰ÊNÂˆYˆ
[Ù[ÛÛZ[™\ŠHÂˆÛÛœÝ[YÜÈH[Ù[ÛÛZ[™\‹œ]Y\žTÙ[XÝÜ[
	Ú[YËšY[ÉÊNÂˆ[YÜË™›Ü‘XXÚ
HOˆÂˆKœÝ[K›Øš™XÝš]Hš]ÂˆJNÂˆBˆYˆ
\[Ùˆ™[™\•Ü[\]T™]šY]ÔÝYÙHOOH	Ù[˜Ý[Û‰ÊHÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÈYˆ
\[Ùˆ™\Ý\Ü[\]RÝ™\œšYÙHOOH	Ù[˜Ý[Û‰ÊH™\Ý\Ü[\]RÝ™\œšYÙJ
NÂˆBˆH[ÙHYˆ
\™Ù]OOH	ÜÝY[ÉÊHÂˆÝY[Ð\ÜXÝÝ]K™š]Hš]ÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	ÈÜÝY[ËX\ÜXÝ[Y[H˜\ÜXÝYš]X‰ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Û\ÜÓ\ÝÙÙÛJ	ØXÝ]™IË‹™]\Ù]™š]OOHš]
NÂˆJNÂˆYˆ
\[Ùˆ™[™\Ø[˜\ÈOOH	Ù[˜Ý[Û‰ÊHÂˆ™[™\Ø[˜\Ê
NÂˆBˆBˆJNÂˆJNÂŸB‚‹ËÈ[š]X[^™HÛY\YÙH\ØÛÝ™\žHšY]È[™›Ü›X]ÝÚ]Ú\œÈ[[YYX][HÛˆØÜš\^XÝ][Û‚œÙ][Y[Ý]


HOˆÂˆ[š]ÛY\YÙU[\]Q]™[Ê
NÂˆÙ]\›Ü›X]ÝÚ]Ú\‘]™[Ê
NÂˆ[š]š\ÝX[Û\ÝZYTÞ\Ý[J
NÂŸKL
NÂ‚‹ËÈOOOOOOOOOOOOOOOOOOOHS•TPÕU‘H’TÕPSQUS‘ÈÕRQH
ÔUÈ’SHÈÕU
HOOOOOOOOOOOOOOOOOOOB™[˜Ý[ÛˆÜ[•š\ÝX[Û\ÝZYJY˜][XˆH	ÜÜ]	ÊHÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[]š\ÝX[XÛ\YÝZYIÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆÝÚ]Úš\ÝX[ÝZYUXŠY˜][XŠNÂŸB‚™[˜Ý[ÛˆÛÜÙUš\ÝX[Û\ÝZYJ
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[]š\ÝX[XÛ\YÝZYIÊNÂˆYˆ
[Ù[
H[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂŸB‚™[˜Ý[ÛˆÝÚ]Úš\ÝX[ÝZYUXŠX“˜[YJHÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ëš\ÝX[YÝZYK]X‰ÊK™›Ü‘XXÚ
OˆÂˆ˜Û\ÜÓ\ÝÙÙÛJ	ØXÝ]™IË™]\Ù]™ÝZYUXˆOOHX“˜[YJNÂˆJNÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë™ÝZYKXÛÛ[\[™[	ÊK™›Ü‘XXÚ
OˆÂˆœÝ[K™\Ü^HH	Û›Û™IÎÂˆJNÂˆÛÛœÝXÝ]™T[™[HØÝ[Y[™Ù][[Y[žRY
ÝZYKXÛÛ[IÝX“˜[Y_X
NÂˆYˆ
XÝ]™T[™[
HXÝ]™T[™[œÝ[K™\Ü^HH	Ø›ØÚÉÎÂŸB‚™[˜Ý[Ûˆ[š]š\ÝX[Û\ÝZYTÞ\Ý[J
HÂˆËÈ[Ù[Ü[‹ØÛÜÙH\Ý[™\œÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ëš\ÝX[YÝZYK]šYÙÙ\‹X‰ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[•š\ÝX[Û\ÝZYJ	ÜÜ]	ÊNÂˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙK]š\ÝX[XÛ\YÝZYIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙUš\ÝX[Û\ÝZYJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹YÛ™K]š\ÝX[XÛ\YÝZYIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙUš\ÝX[Û\ÝZYJNÂˆØÝ[Y[™Ù][[Y[žRY
	Û[Ù[]š\ÝX[XÛ\YÝZYIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆYˆ
K\™Ù]šYOOH	Û[Ù[]š\ÝX[XÛ\YÝZYIÊHÛÜÙUš\ÝX[Û\ÝZYJ
NÂˆJNÂ‚ˆËÈXˆÝÚ]Ú[™È[œÚYH[Ù[ˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ëš\ÝX[YÝZYK]X‰ÊK™›Ü‘XXÚ
XˆOˆÂˆX‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÝÚ]Úš\ÝX[ÝZYUXŠX‹™]\Ù]™ÝZYUXŠNÂˆJNÂˆJNÂ‚ˆËÈ\™XÝXÝ[Ûˆ]ÛœÈ[œÚYH[Ù[ˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹YÝZYKYËXXÝ[Û‰ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÛœÝXÝ[ÛˆH‹™]\Ù]˜XÝ[ÛŽÂˆÛÜÙUš\ÝX[Û\ÝZYJ
NÂˆYˆ
XÝ[ÛˆOOH	ÜÜ]	ÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[ÔÜ]OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[ÔÜ]

NÂˆH[ÙHYˆ
XÝ[ÛˆOOH	Ýš[K\Ý\	ÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[Õš[TÝ\OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[Õš[TÝ\

NÂˆH[ÙHYˆ
XÝ[ÛˆOOH	Ýš[KY[™	ÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[Õš[Q[™OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[Õš[Q[™

NÂˆH[ÙHYˆ
XÝ[ÛˆOOH	ØÝ]	ÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[ÐÝ]OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[ÐÝ]

NÂˆBˆJNÂˆJNÂ‚ˆËÈÚ\™H\ÜÛÛ˜\ˆ]ÛœÂˆØÝ[Y[™Ù][[Y[žRY
	ØØ˜\‹XXÝ]š[IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[Ø[˜Qš[\Ýš\š[[Y\Š	Ýš[IÊNÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ØØ˜\‹XXÝXÝ]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[Ø[˜Qš[\Ýš\š[[Y\Š	ØÝ]	ÊNÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	ØØ˜\‹[YYXKY\˜][Û‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[Ø[˜Qš[\Ýš\š[[Y\Š	Ýš[IÊNÂˆJNÂ‚ˆËÈÚ\™H\[Y[[™HÝÜžX›Ø\™Ù\]Y[˜ÙH˜\ˆ]ÛœÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹]\Ü]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆYˆ
\[Ùˆ^XÝ]TÝY[ÔÜ]OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[ÔÜ]

NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹]]š[IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[Ø[˜Qš[\Ýš\š[[Y\Š	Ýš[IÊNÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹]XÝ]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[Ø[˜Qš[\Ýš\š[[Y\Š	ØÝ]	ÊNÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹]YÝZYIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÜ[•š\ÝX[Û\ÝZYJ	ÜÜ]	ÊNÂˆJNÂ‚ˆËÈ[š]X[^™HØ[˜Hš[\Ýš\š[[Y\ˆÛÛ›Û\‚ˆ[š]Ø[˜Qš[\Ýš\š[[Y\Š
NÂ‚ˆËÈÝÙ^\Îˆ	ÔÉÈÜ]È]^ZXY	ÖÉÈš[\ÈÝ\	×IÈš[\È[™	Ñ[	È[]\ÈÛ\ˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÚÙ^YÝÛ‰Ë
JHOˆÂˆÛÛœÝ\Ò[œ]HÉÒS”U	Ë	ÕVT‘PI×Kš[˜ÛY\ÊØÝ[Y[˜XÝ]™Q[[Y[ËYÓ˜[YJHØÝ[Y[˜XÝ]™Q[[Y[Ëš\ÐÛÛ[Y]X›NÂˆYˆ
\Ò[œ]
H™]\›ŽÂˆYˆ
KšÙ^HOOH	ÜÉÈKšÙ^HOOH	ÔÉÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[ÔÜ]OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[ÔÜ]

NÂˆH[ÙHYˆ
KšÙ^HOOH	ÖÉÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[Õš[TÝ\OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[Õš[TÝ\

NÂˆH[ÙHYˆ
KšÙ^HOOH	×IÊHÂˆYˆ
\[Ùˆ^XÝ]TÝY[Õš[Q[™OOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[Õš[Q[™

NÂˆBˆJNÂŸB‚‹ËÈOOOOOOOOOOOOOOOOOOOHÐS•KTÕSHÔ‘PÒTÒSÓˆ’STÕ’T’SSQTˆÓÓ•“ÓTˆOOOOOOOOOOOOOOOOOOOB›]Ø[˜Uš[[Y\”Ý]HHÂˆ\ÓÜ[Žˆ˜[ÙKˆ[ÙNˆ	Ýš[IËËÈ	Ýš[IÈÜˆ	ØÝ]	Âˆ\™Ù]ˆ[ËÈÈ˜XÚÕ\KÛ\BˆÛ\Ý\ˆˆÛ\\˜][ÛŽˆˆš[TÝ\ÙXÎˆˆš[Q[™ÙXÎˆˆ˜YÙÚ[™Ò[™Nˆ[ËÈ	ÛY	È	ÜšYÚ	È[ŸNÂ‚™[˜Ý[ÛˆÜ[Ø[˜Qš[\Ýš\š[[Y\Š[ÙHH	Ýš[IÊHÂˆ]\™Ù]HÙ[XÝYÛ\ÂˆYˆ
]\™Ù]]\™Ù]˜Û\
HÂˆ\™Ù]Hš[™Û\[™\”^ZXY

NÂˆBˆYˆ
]\™Ù]]\™Ù]˜Û\
HÂˆYˆ
\[ÙˆÚÝÕ^[Z[™Ð[\OOH	Ù[˜Ý[Û‰ÊHÂˆÚÝÕ^[Z[™Ð[\
Ù[XÝHÛ\š\œÝÈ	Û[Ù_K˜	ÝØ\›š[™ÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKŒŒ
NÂˆBˆ™]\›ŽÂˆB‚ˆÛÛœÝÈ˜XÚÕ\KÛ\HH\™Ù]ÂˆYˆ
\[Ùˆ\Õ˜XÚÓØÚÙYOOH	Ù[˜Ý[Û‰È	‰ˆ\Õ˜XÚÓØÚÙY
˜XÚÕ\JJHÂˆYˆ
\[ÙˆÚÝÕ^[Z[™Ð[\OOH	Ù[˜Ý[Û‰ÊHÂˆÚÝÕ^[Z[™Ð[\
	Õ˜XÚÈ\ÈØÚÙY‰Ë	ÝØ\›š[™ÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKML
NÂˆBˆ™]\›ŽÂˆB‚ˆÛÛœÝš[[Y\˜\ˆHØÝ[Y[™Ù][[Y[žRY
	ØØ[˜K]ÜYš[\Ýš\]š[[Y\‰ÊNÂˆYˆ
]š[[Y\˜\ŠH™]\›ŽÂ‚ˆØ[˜Uš[[Y\”Ý]Kš\ÓÜ[ˆHYNÂˆØ[˜Uš[[Y\”Ý]K›[ÙHH[ÙNÂˆØ[˜Uš[[Y\”Ý]K\™Ù]H\™Ù]ÂˆØ[˜Uš[[Y\”Ý]K˜Û\Ý\HÛ\œÝ\ÂˆØ[˜Uš[[Y\”Ý]K˜Û\\˜][ÛˆHÛ\™\˜][ÛŽÂˆØ[˜Uš[[Y\”Ý]Kš[TÝ\ÙXÈHÛ\œÝ\ÂˆØ[˜Uš[[Y\”Ý]Kš[Q[™ÙXÈHÛ\œÝ\
ÈÛ\™\˜][ÛŽÂ‚ˆËÈ\]HRH[ÙH˜YÙ\È[™X™[ÂˆÛÛœÝ[ÙP˜YÙHHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹[[ÙKX˜YÙIÊNÂˆÛÛœÝÛ™P“X™[HØÝ[Y[™Ù][[Y[žRY
	ÛX™[XË]š[[Y\‹YÛ™KX‰ÊNÂˆYˆ
[ÙP˜YÙJHÂˆ[ÙP˜YÙK^ÛÛ[H[ÙKÕ\\Ø\ÙJ
NÂˆ[ÙP˜YÙKœÝ[K˜˜XÚÙÜ›Ý[™H[ÙHOOH	ØÝ]	ÈÈ	ÈÙY	Èˆ	ÈÍØÌØYY	ÎÂˆBˆYˆ
Û™P“X™[
HÂˆÛ™P“X™[^ÛÛ[H[ÙHOOH	ØÝ]	ÈÈ	ÐÝ]ÙXÝ[Û‰Èˆ	ÑÛ™Hš[IÎÂˆB‚ˆËÈ[œÝ\™H^Y\ˆQÙYZÈØÜX˜™\ˆÝ^\Èš\ÚX›H[™[\˜XÝ]™BˆÛÛœÝ^Y\’YHØÝ[Y[™Ù][[Y[žRY
	ÜÝY[Ë[XZ[‹\^Y\‹ZY	ÊNÂˆYˆ
^Y\’Y
H^Y\’Y˜Û\ÜÓ\Ý˜Y
	ØXÝ]™IÊNÂ‚ˆËÈ\Ü^Hš[[Y\ˆ˜\‚ˆš[[Y\˜\‹œÝ[K™\Ü^HH	Ù›^	ÎÂ‚ˆËÈ™[™\ˆ[X›˜Z[È[™\]H›Ý[™\žH[™\Âˆ™[™\Ø[˜Uš[[Y\‘š[\Ýš\
Û\˜XÚÕ\JNÂˆ\]PØ[˜Uš[[Y\”Ù[XÝ[Û•RJ
NÂ‚ˆËÈYˆ^ZXY\ÈÝ]ÚYHHÛ\ÙYZÈÈÛ\Ý\ˆYˆ
Ý\œ™[[YHÛ\œÝ\Ý\œ™[[YHˆÛ\œÝ\
ÈÛ\™\˜][ÛŠHÂˆYˆ
\[ÙˆÙYZÕÕ[YHOOH	Ù[˜Ý[Û‰ÊHÙYZÕÕ[YJÛ\œÝ\
NÂˆBŸB‚™[˜Ý[ÛˆÛÜÙPØ[˜Qš[\Ýš\š[[Y\Š
HÂˆÛÛœÝš[[Y\˜\ˆHØÝ[Y[™Ù][[Y[žRY
	ØØ[˜K]ÜYš[\Ýš\]š[[Y\‰ÊNÂˆYˆ
š[[Y\˜\ŠHš[[Y\˜\‹œÝ[K™\Ü^HH	Û›Û™IÎÂˆØ[˜Uš[[Y\”Ý]Kš\ÓÜ[ˆH˜[ÙNÂˆØ[˜Uš[[Y\”Ý]K™˜YÙÚ[™Ò[™HH[Â‚ˆËÈ™[[Ý™H\œÚ\Ý[XÝ]™HQÛ\ÜÂˆÛÛœÝ^Y\’YHØÝ[Y[™Ù][[Y[žRY
	ÜÝY[Ë[XZ[‹\^Y\‹ZY	ÊNÂˆYˆ
^Y\’Y
H^Y\’Y˜Û\ÜÓ\Ýœ™[[Ý™J	ØXÝ]™IÊNÂŸB‚™[˜Ý[Ûˆ™[™\Ø[˜Uš[[Y\‘š[\Ýš\
Û\˜XÚÕ\JHÂˆÛÛœÝÝš\HØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹Yœ˜[Y\Ë\Ýš\	ÊNÂˆYˆ
\Ýš\
H™]\›ŽÂˆÝš\š[›™\’SH	ÉÎÂ‚ˆÛÛœÝ[Qœ˜[Y\ÈHMÂ‚ˆËÈKˆš\œÝš[Üš]NˆÚXÚÈYˆXZ[ˆÝY[ÈØ[˜\È\È[ÛÛ\ÜÚ]H
˜XÚÙÜ›Ý[™
È^
ÈÝ]Ý]ÝXš™XÝ
BˆÛÛœÝXZ[Ø[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	Ü™]šY]ÐØ[˜\ÉÊNÂˆ]ÛÛ\ÜÚ]TÛ˜\ÚÝH[ÂˆYˆ
XZ[Ø[˜\È	‰ˆXZ[Ø[˜\ËÚYˆ	‰ˆXZ[Ø[˜\ËšZYÚˆ
HÂˆžHÂˆÛÛ\ÜÚ]TÛ˜\ÚÝHXZ[Ø[˜\ËÑ]UT“
	Ú[XYÙKÚœYÉËŽ
NÂˆHØ]Ú
JHßBˆB‚ˆËÈ‹ˆ™\ÛÛ™H˜XÚÙÜ›Ý[™[š\›Û›Y[[XYÙHYˆ™\Ù[
ÛÈ˜XÚÙÜ›Ý[™\È™]™\ˆZ\ÜÚ[™ÊBˆÛÛœÝ™ÐÛ\H
[Y[[™PÛ\Ëš[XYÙH×JK™š[™
ÈOˆËš\Ð˜XÚÙÜ›Ý[™ØÙ[™HËœ\˜[^šYÈOOH	Ø™ÉÊNÂˆÛÛœÝ™Õ\›H™ÐÛ\Ë™š[OË\›™ÐÛ\Ë\›Ú[™ÝËÜÝ\ÝÛZ^™\”Ý]OËœÙXÛÛ™\žU\›
Ú[™ÝËœ›Ú™XÝØÙ[™\È	‰ˆÚ[™ÝËœ›Ú™XÝØÙ[™\ÖÌOËœÙXÊH	ÉÎÂ‚ˆËÈËˆ™\ÛÛ™HÝ]Ý]Ù›Ü™YÜ›Ý[™[XYÙBˆ]™Õ\›HÛ\™š[OË\›Û\\›	ÉÎÂˆYˆ
Û\˜Ý]Ý]Ø[˜\È[œÝ[˜Ù[ÙˆSØ[˜\Ñ[[Y[
HÂˆžHÈ™Õ\›HÛ\˜Ý]Ý]Ø[˜\ËÑ]UT“
	Ú[XYÙKÜ™ÉÊNÈHØ]Ú
JHßBˆH[ÙHYˆ
Ú[™ÝËÜÝ\ÝÛZ^™\”Ý]OË˜Ý]Ý]Ø[˜\È[œÝ[˜Ù[ÙˆSØ[˜\Ñ[[Y[
HÂˆžHÈ™Õ\›HÚ[™ÝËÜÝ\ÝÛZ^™\”Ý]K˜Ý]Ý]Ø[˜\ËÑ]UT“
	Ú[XYÙKÜ™ÉÊNÈHØ]Ú
JHßBˆB‚ˆËÈˆ™[™\ˆš[\Ýš\Ù[ÈÚÝÚ[™È[ÛÛ\ÜÚ][Û‚ˆ›Üˆ
]HHÈH[Qœ˜[Y\ÎÈJÊÊHÂˆÛÛœÝÙ[HØÝ[Y[˜Ü™X]Q[[Y[
	Ù]‰ÊNÂˆÙ[˜Û\ÜÓ˜[YHH	ØË]š[[Y\‹][X‹XÙ[	ÎÂˆÙ[œÝ[KœÜÚ][ÛˆH	Ü™[]]™IÎÂˆÙ[œÝ[K›Ý™\™›ÝÈH	ÚY[‰ÎÂ‚ˆYˆ
ÛÛ\ÜÚ]TÛ˜\ÚÝ
HÂˆËÈ[™[™\™YÛÛ\ÜÚ]Hœ›ÛHHÝYÙH
ÚÝÜÈ˜XÚÙÜ›Ý[™^™Z[™[™ÝXš™XÝÝ]Ý]ÙÙ]\ˆJBˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH\›
‰ØÛÛ\ÜÚ]TÛ˜\ÚÝHŠXÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™Ú^™HH	ØÛÝ™\‰ÎÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™ÜÚ][ÛˆH	ØÙ[\‰ÎÂˆH[ÙHYˆ
™Õ\›
HÂˆËÈ^Y\ˆ˜XÚÙÜ›Ý[™[š\›Û›Y[\È˜\ÙBˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH\›
‰Ø™Õ\›HŠXÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™Ú^™HH	ØÛÝ™\‰ÎÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™ÜÚ][ÛˆH	ØÙ[\‰ÎÂ‚ˆËÈYˆ›Ü™YÜ›Ý[™Ý]Ý]^\ÝËÝ™\›^H]Ù[\™YÛˆÜÙˆ˜XÚÙÜ›Ý[™ˆYˆ
™Õ\›
HÂˆÛÛœÝ™ÓÝ™\›^HHØÝ[Y[˜Ü™X]Q[[Y[
	Ù]‰ÊNÂˆ™ÓÝ™\›^KœÝ[KœÜÚ][ÛˆH	ØXœÛÛ]IÎÂˆ™ÓÝ™\›^KœÝ[Kš[œÙ]H	Ì	ÎÂˆ™ÓÝ™\›^KœÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH\›
‰Ù™Õ\›HŠXÂˆ™ÓÝ™\›^KœÝ[K˜˜XÚÙÜ›Ý[™Ú^™HH	ØÛÛZ[‰ÎÂˆ™ÓÝ™\›^KœÝ[K˜˜XÚÙÜ›Ý[™™\X]H	Û›Ë\™\X]	ÎÂˆ™ÓÝ™\›^KœÝ[K˜˜XÚÙÜ›Ý[™ÜÚ][ÛˆH	ØÙ[\‰ÎÂˆ™ÓÝ™\›^KœÝ[KœÚ[\‘]™[ÈH	Û›Û™IÎÂˆÙ[˜\[™Ú[
™ÓÝ™\›^JNÂˆBˆH[ÙHYˆ
™Õ\›
HÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH\›
‰Ù™Õ\›HŠXÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™Ú^™HH	ØÛÛZ[‰ÎÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™™\X]H	Û›Ë\™\X]	ÎÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™ÜÚ][ÛˆH	ØÙ[\‰ÎÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™ÛÛÜˆH	ÈÌNXŒ˜IÎÂˆH[ÙHÂˆÛÛœÝœ˜[YTÙXÈHÛ\œÝ\
È
HÈ
[Qœ˜[Y\ÈHHJJH
ˆÛ\™\˜][ÛŽÂˆÙ[œÝ[K˜˜XÚÙÜ›Ý[™H[™X\‹YÜ˜YY[
LÍYYË™Ø˜JÌKNKŽMJK™Ø˜JMKŒË‹ŽMJJXÂˆÙ[œÝ[K˜ÛÛÜˆH	ÈÎMLØŽ	ÎÂˆÙ[œÝ[K™›ÛÚ^™HH	ÌL	ÎÂˆÙ[œÝ[K™›ÛÙZYÚH	ÍŒ	ÎÂˆÙ[^ÛÛ[Hœ˜[YTÙXËÑš^Y
JH
È	ÜÉÎÂˆBˆÝš\˜\[™Ú[
Ù[
NÂˆBŸB‚™[˜Ý[Ûˆ\]PØ[˜Uš[[Y\”Ù[XÝ[Û•RJ
HÂˆÛÛœÝÈÛ\Ý\Û\\˜][Û‹š[TÝ\ÙXËš[Q[™ÙXÈHHØ[˜Uš[[Y\”Ý]NÂˆYˆ
XÛ\\˜][ÛˆÛ\\˜][ÛˆH
H™]\›ŽÂ‚ˆÛÛœÝYÝHX]›X^
X]›Z[ŠL

š[TÝ\ÙXÈHÛ\Ý\
HÈÛ\\˜][ÛŠH
ˆL
JNÂˆÛÛœÝšYÚÝHX]›X^
X]›Z[ŠL

š[Q[™ÙXÈHÛ\Ý\
HÈÛ\\˜][ÛŠH
ˆL
JNÂˆÛÛœÝÚYÝHX]›X^
šYÚÝHYÝ
NÂ‚ˆÛÛœÝÙ[›ÞHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹XXÝ]™K\Ù[XÝ[Û‰ÊNÂˆÛÛœÝ[SYHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹Y[K[Y	ÊNÂˆÛÛœÝ[TšYÚHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹Y[K\šYÚ	ÊNÂˆÛÛœÝ\‘\Ü^HHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹Y\˜][Û‹Y\Ü^IÊNÂ‚ˆYˆ
Ù[›Þ
HÂˆÙ[›ÞœÝ[K›YH	ÛYÝIXÂˆÙ[›ÞœÝ[KÚYH	ÝÚYÝIXÂˆBˆYˆ
[SY
HÂˆ[SYœÝ[KÚYH	ÛYÝIXÂˆBˆYˆ
[TšYÚ
HÂˆ[TšYÚœÝ[KÚYH	ÌLHšYÚÝIXÂˆBˆYˆ
\‘\Ü^JHÂˆÛÛœÝÙ[XÝY\ˆHX]›X^
š[Q[™ÙXÈHš[TÝ\ÙXÊNÂˆ\‘\Ü^K^ÛÛ[H	ÜÙ[XÝY\‹Ñš^Y
J_\ØÂˆB‚ˆËÈ\]H^ZXY[™HÜÚ][Ûˆ™[]]™HÈÙ[XÝ[Ûˆ›ÞˆÛÛœÝ^ZXY[™HHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹\^ZXY[[™IÊNÂˆYˆ
^ZXY[™JHÂˆÛÛœÝ™[^ZXYH
Ý\œ™[[YHHš[TÝ\ÙXÊHÈ
X]›X^
ŒKš[Q[™ÙXÈHš[TÝ\ÙXÊJNÂˆYˆ
™[^ZXYH	‰ˆ™[^ZXYHJHÂˆ^ZXY[™KœÝ[K™\Ü^HH	Ø›ØÚÉÎÂˆ^ZXY[™KœÝ[K›YH	Ü™[^ZXY
ˆLIXÂˆH[ÙHÂˆ^ZXY[™KœÝ[K™\Ü^HH	Û›Û™IÎÂˆBˆBŸB‚™[˜Ý[Ûˆ\PØ[˜Uš[[Y\‘Û™J
HÂˆÛÛœÝÈ[ÙK\™Ù]š[TÝ\ÙXËš[Q[™ÙXËÛ\Ý\Û\\˜][ÛˆHHØ[˜Uš[[Y\”Ý]NÂˆYˆ
]\™Ù]]\™Ù]˜Û\
HÂˆÛÜÙPØ[˜Qš[\Ýš\š[[Y\Š
NÂˆ™]\›ŽÂˆB‚ˆÛÛœÝÈ˜XÚÕ\KÛ\HH\™Ù]Â‚ˆYˆ
[ÙHOOH	Ýš[IÊHÂˆËÈš[HÝ\[™[™ˆÛÛœÝš[[YYÝ\[HHš[TÝ\ÙXÈHÛ\œÝ\ÂˆÛÛœÝ™]Ñ\˜][ÛˆHX]›X^
ŒKš[Q[™ÙXÈHš[TÝ\ÙXÊNÂˆÛ\œÝ\Hš[TÝ\ÙXÎÂˆÛ\™\˜][ÛˆH™]Ñ\˜][ÛŽÂ‚ˆYˆ
Û\™š[H	‰ˆ\[ÙˆÛ\™š[Kš[”Ú[OOH	Û[X™\‰ÊHÂˆÛ\™š[Kš[”Ú[
ÏHX]›X^
š[[YYÝ\[JNÂˆB‚ˆYˆ
[Y[[™PÛ\ÖÝ˜XÚÕ\WJHÂˆ[Y[[™PÛ\ÖÝ˜XÚÕ\WKœÛÜ

KŠHOˆKœÝ\H‹œÝ\
NÂˆBˆYˆ
\[Ùˆ™XÛÜ™Ý]HOOH	Ù[˜Ý[Û‰ÊH™XÛÜ™Ý]J	Ô™XÚ\Ú[Ûˆš[\Ýš\š[IÊNÂˆYˆ
\[Ùˆ™[™\[[Y[[™U˜XÚÜÈOOH	Ù[˜Ý[Û‰ÊH™[™\[[Y[[™U˜XÚÜÊ
NÂˆYˆ
\[ÙˆÙ[XÝÛ\OOH	Ù[˜Ý[Û‰ÊHÙ[XÝÛ\
Û\˜XÚÕ\JNÂˆYˆ
\[ÙˆÚÝÕ^[Z[™Ð[\OOH	Ù[˜Ý[Û‰ÊHÂˆÚÝÕ^[Z[™Ð[\
š[[YYÈ	Û™]Ñ\˜][Û‹Ñš^Y
J_\Ø	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKŒ
NÂˆBˆH[ÙHYˆ
[ÙHOOH	ØÝ]	ÊHÂˆËÈÝ]HÙ[XÝY˜[™ÙHÝš[TÝ\ÙXËš[Q[™ÙX×Hœ›ÛHHÛ\ˆÛÛœÝÝ]Ý\HX]›X^
Û\œÝ\š[TÝ\ÙXÊNÂˆÛÛœÝÝ][™HX]›Z[ŠÛ\œÝ\
ÈÛ\™\˜][Û‹š[Q[™ÙXÊNÂ‚ˆYˆ
Ý]Ý\HÛ\œÝ\
ÈŒH	‰ˆÝ][™HÛ\œÝ\
ÈÛ\™\˜][ÛˆHŒJHÂˆËÈÝ][\™HÛ\ˆYˆ
\[Ùˆ^XÝ]TÝY[Ñ[]HOOH	Ù[˜Ý[Û‰ÊH^XÝ]TÝY[Ñ[]J
NÂˆH[ÙHYˆ
Ý]Ý\HÛ\œÝ\
ÈŒJHÂˆËÈÝ]Ù™ˆÝ\[™ÈÙYÛY[ˆÛÛœÝ™[[Ý™Y\ˆHÝ][™HÛ\œÝ\ÂˆÛ\œÝ\HÝ][™ÂˆÛ\™\˜][ÛˆHX]›X^
ŒKÛ\™\˜][ÛˆH™[[Ý™Y\ŠNÂˆYˆ
Û\™š[H	‰ˆ\[ÙˆÛ\™š[Kš[”Ú[OOH	Û[X™\‰ÊHÛ\™š[Kš[”Ú[
ÏH™[[Ý™Y\ŽÂˆH[ÙHYˆ
Ý][™HÛ\œÝ\
ÈÛ\™\˜][ÛˆHŒJHÂˆËÈÝ]Ù™ˆ˜Z[[™ÈÙYÛY[ˆÛ\™\˜][ÛˆHX]›X^
ŒKÝ]Ý\HÛ\œÝ\
NÂˆH[ÙHÂˆËÈÝ]ZYHÙXÝ[ÛŽˆÜ][ÈÛÈ\È[™™[[Ý™HÙ[\‚ˆÛÛœÝ\Q\˜][ÛˆHÝ]Ý\HÛ\œÝ\ÂˆÛÛœÝ\”Ý\HÝ][™ÂˆÛÛœÝ\‘\˜][ÛˆH
Û\œÝ\
ÈÛ\™\˜][ÛŠHHÝ][™Â‚ˆÛÛœÝÙXÛÛ™[ˆH”ÓÓ‹œ\œÙJ”ÓÓ‹œÝš[™ÚYžJÛ\
JNÂˆÙXÛÛ™[‹šYHÛ\IÝ˜XÚÕ\_KIÑ]K››ÝÊ
_XÂˆÙXÛÛ™[‹œÝ\H\”Ý\ÂˆÙXÛÛ™[‹™\˜][ÛˆH\‘\˜][ÛŽÂˆYˆ
ÙXÛÛ™[‹™š[H	‰ˆ\[ÙˆÙXÛÛ™[‹™š[Kš[”Ú[OOH	Û[X™\‰ÊHÂˆÙXÛÛ™[‹™š[Kš[”Ú[
ÏH
Ý][™HÛ\œÝ\
NÂˆB‚ˆÛ\™\˜][ÛˆH\Q\˜][ÛŽÂˆYˆ
][Y[[™PÛ\ÖÝ˜XÚÕ\WJH[Y[[™PÛ\ÖÝ˜XÚÕ\WHH×NÂˆ[Y[[™PÛ\ÖÝ˜XÚÕ\WKœ\Ú
ÙXÛÛ™[ŠNÂˆB‚ˆYˆ
[Y[[™PÛ\ÖÝ˜XÚÕ\WJHÂˆ[Y[[™PÛ\ÖÝ˜XÚÕ\WKœÛÜ

KŠHOˆKœÝ\H‹œÝ\
NÂˆBˆYˆ
\[Ùˆ™XÛÜ™Ý]HOOH	Ù[˜Ý[Û‰ÊH™XÛÜ™Ý]J	ÐÝ]Ù[XÝYÙXÝ[Û‰ÊNÂˆYˆ
\[Ùˆ™[™\[[Y[[™U˜XÚÜÈOOH	Ù[˜Ý[Û‰ÊH™[™\[[Y[[™U˜XÚÜÊ
NÂˆYˆ
\[ÙˆÚÝÕ^[Z[™Ð[\OOH	Ù[˜Ý[Û‰ÊHÂˆÚÝÕ^[Z[™Ð[\
Ý]	ÊÝ][™HÝ]Ý\
KÑš^Y
J_\ÈÙXÝ[Ûˆœ›ÛHÛ\	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKŒ
NÂˆBˆB‚ˆÛÜÙPØ[˜Qš[\Ýš\š[[Y\Š
NÂˆYˆ
\[Ùˆ™[™\Ø[˜\ÈOOH	Ù[˜Ý[Û‰ÊH™[™\Ø[˜\Ê
NÂŸB‚™[˜Ý[Ûˆ[š]Ø[˜Qš[\Ýš\š[[Y\Š
HÂˆÛÛœÝš[[Y\˜\ˆHØÝ[Y[™Ù][[Y[žRY
	ØØ[˜K]ÜYš[\Ýš\]š[[Y\‰ÊNÂˆÛÛœÝ˜XÚÐÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹]˜XÚËXÛÛZ[™\‰ÊNÂˆÛÛœÝ[™SYHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹Z[™K[Y	ÊNÂˆÛÛœÝ[™TšYÚHØÝ[Y[™Ù][[Y[žRY
	ØË]š[[Y\‹Z[™K\šYÚ	ÊNÂˆÛÛœÝÛ™PˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹XË]š[[Y\‹YÛ™IÊNÂˆÛÛœÝÛÜÙPˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹XË]š[[Y\‹XÛÜÙIÊNÂˆÛÛœÝ^PˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹XË]š[[Y\‹\^IÊNÂ‚ˆYˆ
]š[[Y\˜\ˆ]˜XÚÐÛÛZ[™\ŠH™]\›ŽÂ‚ˆÛ™PË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆ\PØ[˜Uš[[Y\‘Û™J
NÂˆJNÂ‚ˆÛÜÙPË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆÛÜÙPØ[˜Qš[\Ýš\š[[Y\Š
NÂˆJNÂ‚ˆ^PË˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆYˆ
\[ÙˆÙÙÛT^T]\ÙHOOH	Ù[˜Ý[Û‰ÊHÂˆÙÙÛT^T]\ÙJ
NÂˆBˆJNÂ‚ˆËÈ[™H˜YÙÚ[™ÂˆÛÛœÝÛ”Ú[\‘ÝÛˆH
[™TÚYKJHOˆÂˆKœ™]™[Y˜][

NÂˆKœÝÜ›ÜYØ][ÛŠ
NÂˆØ[˜Uš[[Y\”Ý]K™˜YÙÚ[™Ò[™HH[™TÚYNÂˆØÝ[Y[˜›ÙKœÝ[K˜Ý\œÛÜˆH	Ù]Ë\™\Ú^™IÎÂˆ
[™TÚYHOOH	ÛY	ÈÈ[™SYˆ[™TšYÚ
OË˜Û\ÜÓ\Ý˜Y
	Ù˜YÙÚ[™ÉÊNÂ‚ˆÛÛœÝÛ”Ú[\“[Ý™HH
[Ý™Q]ŠHOˆÂˆYˆ
XØ[˜Uš[[Y\”Ý]K™˜YÙÚ[™Ò[™JH™]\›ŽÂˆÛÛœÝ™XÝH˜XÚÐÛÛZ[™\‹™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝÛY[H[Ý™Q]‹˜ÛY[
[Ý™Q]‹ÝXÚ\È	‰ˆ[Ý™Q]‹ÝXÚ\ÖÌOË˜ÛY[
HÂˆ]˜][ÈH
ÛY[H™XÝ›Y
HÈ™XÝÚYÂˆ˜][ÈHX]›X^
X]›Z[ŠK˜][ÊJNÂ‚ˆÛÛœÝÈÛ\Ý\Û\\˜][ÛˆHHØ[˜Uš[[Y\”Ý]NÂˆÛÛœÝ\™Ù]ÙXÈHÛ\Ý\
È˜][È
ˆÛ\\˜][ÛŽÂ‚ˆYˆ
Ø[˜Uš[[Y\”Ý]K™˜YÙÚ[™Ò[™HOOH	ÛY	ÊHÂˆØ[˜Uš[[Y\”Ý]Kš[TÝ\ÙXÈHX]›Z[Š\™Ù]ÙXËØ[˜Uš[[Y\”Ý]Kš[Q[™ÙXÈHŒŠNÂˆØ[˜Uš[[Y\”Ý]Kš[TÝ\ÙXÈHX]›X^
Û\Ý\Ø[˜Uš[[Y\”Ý]Kš[TÝ\ÙXÊNÂˆYˆ
\[ÙˆÙYZÕÕ[YHOOH	Ù[˜Ý[Û‰ÊHÙYZÕÕ[YJØ[˜Uš[[Y\”Ý]Kš[TÝ\ÙXÊNÂˆH[ÙHYˆ
Ø[˜Uš[[Y\”Ý]K™˜YÙÚ[™Ò[™HOOH	ÜšYÚ	ÊHÂˆØ[˜Uš[[Y\”Ý]Kš[Q[™ÙXÈHX]›X^
\™Ù]ÙXËØ[˜Uš[[Y\”Ý]Kš[TÝ\ÙXÈ
ÈŒŠNÂˆØ[˜Uš[[Y\”Ý]Kš[Q[™ÙXÈHX]›Z[ŠÛ\Ý\
ÈÛ\\˜][Û‹Ø[˜Uš[[Y\”Ý]Kš[Q[™ÙXÊNÂˆYˆ
\[ÙˆÙYZÕÕ[YHOOH	Ù[˜Ý[Û‰ÊHÙYZÕÕ[YJØ[˜Uš[[Y\”Ý]Kš[Q[™ÙXÊNÂˆB‚ˆ\]PØ[˜Uš[[Y\”Ù[XÝ[Û•RJ
NÂˆNÂ‚ˆÛÛœÝÛ”Ú[\•\H

HOˆÂˆØ[˜Uš[[Y\”Ý]K™˜YÙÚ[™Ò[™HH[ÂˆØÝ[Y[˜›ÙKœÝ[K˜Ý\œÛÜˆH	ÉÎÂˆ[™SYË˜Û\ÜÓ\Ýœ™[[Ý™J	Ù˜YÙÚ[™ÉÊNÂˆ[™TšYÚË˜Û\ÜÓ\Ýœ™[[Ý™J	Ù˜YÙÚ[™ÉÊNÂˆÚ[™ÝËœ™[[Ý™Q]™[\Ý[™\Š	Û[Ý\Ù[[Ý™IËÛ”Ú[\“[Ý™JNÂˆÚ[™ÝËœ™[[Ý™Q]™[\Ý[™\Š	Û[Ý\Ù]\	ËÛ”Ú[\•\
NÂˆÚ[™ÝËœ™[[Ý™Q]™[\Ý[™\Š	ÝÝXÚ[Ý™IËÛ”Ú[\“[Ý™JNÂˆÚ[™ÝËœ™[[Ý™Q]™[\Ý[™\Š	ÝÝXÚ[™	ËÛ”Ú[\•\
NÂˆNÂ‚ˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù[[Ý™IËÛ”Ú[\“[Ý™JNÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù]\	ËÛ”Ú[\•\
NÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÝÝXÚ[Ý™IËÛ”Ú[\“[Ý™JNÂˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÝÝXÚ[™	ËÛ”Ú[\•\
NÂˆNÂ‚ˆ[™SYË˜Y]™[\Ý[™\Š	Û[Ý\ÙYÝÛ‰Ë
JHOˆÛ”Ú[\‘ÝÛŠ	ÛY	ËJJNÂˆ[™SYË˜Y]™[\Ý[™\Š	ÝÝXÚÝ\	Ë
JHOˆÛ”Ú[\‘ÝÛŠ	ÛY	ËJKÈ\ÜÚ]™Nˆ˜[ÙHJNÂ‚ˆ[™TšYÚË˜Y]™[\Ý[™\Š	Û[Ý\ÙYÝÛ‰Ë
JHOˆÛ”Ú[\‘ÝÛŠ	ÜšYÚ	ËJJNÂˆ[™TšYÚË˜Y]™[\Ý[™\Š	ÝÝXÚÝ\	Ë
JHOˆÛ”Ú[\‘ÝÛŠ	ÜšYÚ	ËJKÈ\ÜÚ]™Nˆ˜[ÙHJNÂ‚ˆËÈÛXÚÚ[™ÈÛˆš[\Ýš\˜XÚÈÈÙYZÈÜˆÜÚ][Ûˆ^ZXYˆ˜XÚÐÛÛZ[™\‹˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆYˆ
K\™Ù]˜ÛÜÙ\Ý
	Ë˜Ë]š[[Y\‹Z[™IÊJH™]\›ŽÂˆÛÛœÝ™XÝH˜XÚÐÛÛZ[™\‹™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝ˜][ÈHX]›X^
X]›Z[ŠK
K˜ÛY[H™XÝ›Y
HÈ™XÝÚY
JNÂˆÛÛœÝÙYZÕHØ[˜Uš[[Y\”Ý]K˜Û\Ý\
È˜][È
ˆØ[˜Uš[[Y\”Ý]K˜Û\\˜][ÛŽÂˆYˆ
\[ÙˆÙYZÕÕ[YHOOH	Ù[˜Ý[Û‰ÊHÙYZÕÕ[YJÙYZÕ
NÂˆ\]PØ[˜Uš[[Y\”Ù[XÝ[Û•RJ
NÂˆJNÂ‚ˆËÈÛÚÈ[È[Y[[™H\]HÛÜÛÈš[[Y\ˆ^ZXY›ÛÝÜÈ^X˜XÚÂˆÛÛœÝÜšYÕ\]T^ZXYRHHÚ[™ÝË\]T^ZXYRNÂˆYˆ
\[ÙˆÜšYÕ\]T^ZXYRHOOH	Ù[˜Ý[Û‰ÊHÂˆÚ[™ÝË\]T^ZXYRHH[˜Ý[ÛŠ‹‹˜\™ÜÊHÂˆÜšYÕ\]T^ZXYRK˜\J\Ë\™ÜÊNÂˆYˆ
Ø[˜Uš[[Y\”Ý]Kš\ÓÜ[ŠHÂˆ\]PØ[˜Uš[[Y\”Ù[XÝ[Û•RJ
NÂˆBˆNÂˆBŸB‚‚‹ÊˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBˆÒ’TÈÔÓÓ‘Tˆ‹QÕÈTSVS‘ÒS‘HÕRUHÓÓ•“ÓT‚ˆ[TÝ\\[[™N‚ˆÝ\Nˆ\ÛÛ]YÝXš™XÝÝ]Ý]	ˆYÙH™X]\‚ˆÝ\ŽˆÛX[ˆ[œZ[Y˜XÚÙÜ›Ý[™]BˆÝ\Îˆ][KT[™H\	ˆ‹TÙ\\˜][Û‚ˆÝ\ˆ[Y[[™H\ÚR[ˆÙ^Yœ˜[Z[™È	ˆØ[Y\˜HšYˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOH
‹Â›]ÜÛÛ™\”\˜[^Ý]HHÂˆXÝ]™TÝ\ˆKˆ\Ô^Z[™ÎˆYKˆ^ZXYˆˆ\˜][ÛŽˆKŒˆËÈÝ\NˆÝXš™XÝÝ]Ý]ˆYÙQ™X]\Žˆ‹KˆÚYÝÑ›ÜˆŒˆÛÛÔÝXš™XÝˆ˜[ÙKˆ™ÐÝ]Ý]\›ˆ	ÚZÙ\—ØÝ]Ý]œ™ÉËˆËÈÝ\Žˆ[œZ[Y]Bˆ[œZ[›YYˆMKˆ[œZ[[˜X›YˆYKˆ™Ð›\ŽˆKŒ‹ˆ™Ô]U\›ˆ	ÚZÙ\—Ø˜XÚÙÜ›Ý[™Ú[œZ[Yœ™ÉËˆËÈÝ\Îˆ][KT[™H\ˆ”Ù\\˜][ÛŽˆNˆ™[ØÚ]T˜][Îˆ‹ˆ[˜X›QÜšYˆYKˆËÈÝ\ˆØ[Y\˜HÙ^Yœ˜[Z[™Âˆ›ÛÛQ™ÎˆKŒÍKˆ›ÛÛP™ÎˆKŒˆØ[Y\˜U[ˆKˆËÈ™\Ù][™›ÂˆXY[™Nˆ	ÑVQUSÓˆÔ’V“Ó‰Ëˆ[˜X›UšYÛ™]NˆYKˆ[˜X›TÑ–ˆYKˆ[š[Qœ˜[YRYˆ[ˆ\Ý[Y\Ý[\ˆ[ŸNÂ‚™[˜Ý[Ûˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
HÂˆÛÛœÝHÜÛÛ™\”\˜[^Ý]Kœ^ZXYÂˆÛÛœÝ\ˆHÜÛÛ™\”\˜[^Ý]K™\˜][ÛŽÂˆÛÛœÝ›ÙÜ™\ÜÈH\ˆˆÈ
È\ŠHˆÂ‚ˆÛÛœÝÝ\œÛÜˆHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹][Y[[™KXÝ\œÛÜ‰ÊNÂˆÛÛœÝ[Y\‘[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹][Y\‹Y\Ü^IÊNÂˆÛÛœÝšYÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\\˜[^\šYÉÊNÂˆÛÛœÝ^Y\‘™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹[^Y\‹Y™ÉÊNÂˆÛÛœÝ^Y\“ZYHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹[^Y\‹[ZY	ÊNÂˆÛÛœÝ^Y\™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹[^Y\‹X™ÉÊNÂˆÛÛœÝ[YÐ™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹Z[YËX™ÉÊNÂˆÛÛœÝ[YÑ™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹Z[YËY™ÉÊNÂˆÛÛœÝÜšY›ÛÜˆHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹YÜšYY›ÛÜ‰ÊNÂˆÛÛœÝšYÛ™]HHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÝYÙK]šYÛ™]IÊNÂˆÛÛœÝ]Q[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]]KZXY[™IÊNÂˆÛÛœÝY\HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹ZYY\Z[™›ÉÊNÂ‚ˆYˆ
Ý\œÛÜŠHÝ\œÛÜ‹œÝ[K›YH	Ü›ÙÜ™\ÜÈ
ˆLIXÂˆYˆ
[Y\‘[
H[Y\‘[^ÛÛ[H	ÜÑš^Y
Š_\ÈÈ	Ù\‹Ñš^Y
J_\ØÂˆYˆ
]Q[
H]Q[^ÛÛ[HÜÛÛ™\”\˜[^Ý]KšXY[™NÂˆYˆ
ÜšY›ÛÜŠHÜšY›ÛÜ‹œÝ[K™\Ü^HHÜÛÛ™\”\˜[^Ý]K™[˜X›QÜšYÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆYˆ
šYÛ™]JHšYÛ™]KœÝ[K™\Ü^HHÜÛÛ™\”\˜[^Ý]K™[˜X›UšYÛ™]HÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂ‚ˆYˆ
Y\
HÂˆY\^ÛÛ[H‘È“ÓÓNˆ	ÜÜÛÛ™\”\˜[^Ý]Kž›ÛÛQ™ËÑš^Y
Š_^LŒŒˆ‘È“ÓÓNˆ	ÜÜÛÛ™\”\˜[^Ý]Kž›ÛÛP™ËÑš^Y
Š_^LŒŒˆ‹TÑTˆ	ÜÜÛÛ™\”\˜[^Ý]Kž”Ù\\˜][ÛŸ\ÂˆB‚ˆËÈØ[Y\˜HÜ˜š]È[šY˜\ÙYÛˆ›ÙÜ™\ÜÈ
Û[ÛÝÚ[™HÞXÛJBˆÛÛœÝ[›ÙÜ™\ÜÈHX]œÚ[Š›ÙÜ™\ÜÈ
ˆX]”JNÂˆÛÛœÝÝ\œ™[[HH
›ÙÜ™\ÜÈHJH
ˆÜÛÛ™\”\˜[^Ý]K˜Ø[Y\˜U[
ˆKŽÂˆÛÛœÝÝ\œ™[[H[›ÙÜ™\ÜÈ
ˆ
ÜÛÛ™\”\˜[^Ý]K˜Ø[Y\˜U[
ˆJNÂ‚ˆYˆ
šYÊHÂˆšYËœÝ[K˜[œÙ›Ü›HH›Ý]VJ	ØÝ\œ™[[KÑš^Y
Š_YYÊH›Ý]V
	ØÝ\œ™[[Ñš^Y
Š_YYÊXÂˆB‚ˆËÈ›Ü™YÜ›Ý[™ØØ[H	ˆšYˆ›ÛÛ\Èœ›ÛHKŒÈ›ÛÛQ™ÂˆÛÛœÝÝ\œ™[™ÔØØ[HHKŒ
È
ÜÛÛ™\”\˜[^Ý]Kž›ÛÛQ™ÈHKŒ
H
ˆ›ÙÜ™\ÜÎÂˆËÈ˜XÚÙÜ›Ý[™ØØ[H	ˆšYˆ›ÛÛ\Èœ›ÛHKŒÈ›ÛÛP™ÂˆÛÛœÝÝ\œ™[™ÔØØ[HHKŒ
È
ÜÛÛ™\”\˜[^Ý]Kž›ÛÛP™ÈHKŒ
H
ˆ›ÙÜ™\ÜÎÂ‚ˆÛÛœÝ”Ù\HÜÛÛ™\”\˜[^Ý]Kž”Ù\\˜][ÛŽÂ‚ˆYˆ
^Y\‘™ÊHÂˆYˆ
ÜÛÛ™\”\˜[^Ý]KœÛÛÔÝXš™XÝ
HÂˆ^Y\‘™ËœÝ[K™\Ü^HH	Ù›^	ÎÂˆ^Y\‘™ËœÝ[K˜[œÙ›Ü›HH˜[œÛ]VŠ
HØØ[J	ØÝ\œ™[™ÔØØ[KÑš^Y
Ê_JXÂˆH[ÙHÂˆ^Y\‘™ËœÝ[K™\Ü^HH	Ù›^	ÎÂˆ^Y\‘™ËœÝ[K˜[œÙ›Ü›HH˜[œÛ]VŠ	ÓX]œ›Ý[™
”Ù\
ˆŒÍJ_\
HØØ[J	ØÝ\œ™[™ÔØØ[KÑš^Y
Ê_JXÂˆBˆB‚ˆYˆ
^Y\“ZY
HÂˆ^Y\“ZYœÝ[K™\Ü^HHÜÛÛ™\”\˜[^Ý]KœÛÛÔÝXš™XÝÈ	Û›Û™IÈˆ	Ù›^	ÎÂˆ^Y\“ZYœÝ[K˜[œÙ›Ü›HH˜[œÛ]VŠIÓX]œ›Ý[™
”Ù\
ˆŒŠ_\
HØØ[J	ÊKŒ
È
Ý\œ™[™ÔØØ[HHKŒ
H
ˆJKÑš^Y
Ê_JXÂˆB‚ˆYˆ
^Y\™ÊHÂˆ^Y\™ËœÝ[K™\Ü^HHÜÛÛ™\”\˜[^Ý]KœÛÛÔÝXš™XÝÈ	Û›Û™IÈˆ	Ø›ØÚÉÎÂˆ^Y\™ËœÝ[K˜[œÙ›Ü›HH˜[œÛ]VŠIÓX]œ›Ý[™
”Ù\
ˆJ_\
HØØ[J	ØÝ\œ™[™ÔØØ[KÑš^Y
Ê_JXÂˆB‚ˆYˆ
[YÐ™ÊHÂˆÛÛœÝ›\”HÜÛÛ™\”\˜[^Ý]K˜™Ð›\ŽÂˆ[YÐ™ËœÝ[K™š[\ˆHÛÛ˜\Ý
LIJHœšYÚ™\ÜÊMIJH›\Š	Ø›\”\
XÂˆB‚ˆYˆ
[YÑ™ÊHÂˆÛÛœÝÚYÝÐ[HH
ÜÛÛ™\”\˜[^Ý]KœÚYÝÑ›ÜÈL
H
ˆÎÂˆ[YÑ™ËœÝ[K™š[\ˆH›Ü\ÚYÝÊM\\™Ø˜J	ÜÚYÝÐ[KÑš^Y
Š_JJXÂˆBŸB‚™[˜Ý[Ûˆ™[™\”ÜÛÛ™\”\˜[^ÛÜ
[Y\Ý[\
HÂˆYˆ
\ÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÊHÂˆÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\H[Âˆ™]\›ŽÂˆBˆYˆ
\ÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\
HÂˆÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\H[Y\Ý[\ÂˆB‚ˆÛÛœÝ[HH
[Y\Ý[\HÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\
HÈLÂˆÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\H[Y\Ý[\Â‚ˆÜÛÛ™\”\˜[^Ý]Kœ^ZXY
ÏH[NÂˆYˆ
ÜÛÛ™\”\˜[^Ý]Kœ^ZXYˆÜÛÛ™\”\˜[^Ý]K™\˜][ÛŠHÂˆÜÛÛ™\”\˜[^Ý]Kœ^ZXYHÂˆB‚ˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\”ÜÛÛ™\”\˜[^ÛÜ
NÂŸB‚™[˜Ý[ÛˆÜ[”ÜÛÛ™\”\˜[^ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[\ÜÛÛ™\‹\\˜[^\ÝZ]IÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÈHYNÂˆÜÛÛ™\”\˜[^Ý]Kœ^ZXYHÂˆÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\H[Â‚ˆ[š]ÜÛÛ™\”ÝZ]PÛÛ›ÛÓÛ˜ÙJ
NÂˆÝÚ]ÚÜÛÛ™\•XŠÜÛÛ™\”\˜[^Ý]K˜XÝ]™TÝ\JNÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂ‚ˆYˆ
ÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRY
NÂˆBˆÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\”ÜÛÛ™\”\˜[^ÛÜ
NÂ‚ˆËÈ^HÙ[H[XšY[Ú[™ÛÝ[™Yˆ]Y[È[™Ú[™H\ÈXÝ]™BˆYˆ
ÜÛÛ™\”\˜[^Ý]K™[˜X›TÑ–	‰ˆ\[Ùˆ^T›ØÙY\˜[ÛÝ[™OOH	Ù[˜Ý[Û‰ÊHÂˆžHÈ^T›ØÙY\˜[ÛÝ[™
	ÙÙ[WÝÚ[™	ÊNÈHØ]Ú
JHßBˆBŸB‚™[˜Ý[ÛˆÛÜÙTÜÛÛ™\”\˜[^ÝZ]J
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[\ÜÛÛ™\‹\\˜[^\ÝZ]IÊNÂˆYˆ
[Ù[
H[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÈH˜[ÙNÂˆYˆ
ÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRY
NÂˆÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRYH[ÂˆBŸB‚™[˜Ý[ÛˆÝÚ]ÚÜÛÛ™\•XŠÝ\[JHÂˆÜÛÛ™\”\˜[^Ý]K˜XÝ]™TÝ\HÝ\[NÂˆ›Üˆ
]HHNÈHHÈJÊÊHÂˆÛÛœÝXˆHØÝ[Y[™Ù][[Y[žRY
ÜÛÛ™\‹]X‹\Ý\	Ú_X
NÂˆÛÛœÝ[™[HØÝ[Y[™Ù][[Y[žRY
ÜÛÛ™\‹\[™[\Ý\	Ú_X
NÂˆYˆ
XŠHÂˆYˆ
HOOHÝ\[JHÂˆX‹œÝ[K˜˜XÚÙÜ›Ý[™H	ÈÌŽÍÉÎÂˆX‹œÝ[K˜ÛÛÜˆH	ÈÙ™™™™™‰ÎÂˆH[ÙHÂˆX‹œÝ[K˜˜XÚÙÜ›Ý[™H	Ý˜[œÜ\™[	ÎÂˆX‹œÝ[K˜ÛÛÜˆH	ÈÎMLØŽ	ÎÂˆBˆBˆYˆ
[™[
HÂˆ[™[œÝ[K™\Ü^HHHOOHÝ\[HÈ	Ù›^	Èˆ	Û›Û™IÎÂˆBˆBŸB‚›]ÜÛÛ™\ÛÛ›ÛÒ[š]X[^™YH˜[ÙNÂ™[˜Ý[Ûˆ[š]ÜÛÛ™\”ÝZ]PÛÛ›ÛÓÛ˜ÙJ
HÂˆYˆ
ÜÛÛ™\ÛÛ›ÛÒ[š]X[^™Y
H™]\›ŽÂˆÜÛÛ™\ÛÛ›ÛÒ[š]X[^™YHYNÂ‚ˆËÈÛÜÙH]ÛœÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÛÜÙK\ÜÛÛ™\‹\\˜[^	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙTÜÛÛ™\”\˜[^ÝZ]JNÂ‚ˆËÈÝ\XœÂˆ›Üˆ
]HHNÈHHÈJÊÊHÂˆÛÛœÝˆHØÝ[Y[™Ù][[Y[žRY
ÜÛÛ™\‹]X‹\Ý\	Ú_X
NÂˆË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÝÚ]ÚÜÛÛ™\•XŠJJNÂˆB‚ˆËÈ^HÈ]\ÙHÈ™\Ù]ˆÛÛœÝ^T]\ÙPˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹\ÜÛÛ™\‹\^K\]\ÙIÊNÂˆ^T]\ÙPË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÈH\ÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÎÂˆ^T]\ÙP‹^ÛÛ[HÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÈÈ	×LŒÙŽ]\ÙIÈˆ	×LXˆ^IÎÂˆYˆ
ÜÛÛ™\”\˜[^Ý]Kš\Ô^Z[™ÊHÂˆÜÛÛ™\”\˜[^Ý]K›\Ý[Y\Ý[\H[ÂˆÜÛÛ™\”\˜[^Ý]K˜[š[Qœ˜[YRYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\”ÜÛÛ™\”\˜[^ÛÜ
NÂˆBˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹\ÜÛÛ™\‹\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÜÛÛ™\”\˜[^Ý]Kœ^ZXYHÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆËÈÝ\HÛÛ›ÛÂˆÛÛœÝÛY\‘™X]\ˆHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹Y™X]\‰ÊNÂˆÛY\‘™X]\Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K™YÙQ™X]\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[Y™X]\‰ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]K™YÙQ™X]\‹Ñš^Y
J_HÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÛY\”ÚYÝÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹\ÚYÝÉÊNÂˆÛY\”ÚYÝÏË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]KœÚYÝÑ›ÜH\œÙR[
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[\ÚYÝÉÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]KœÚYÝÑ›ÜIXÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÙÙÛQ™ÔÛÛÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]ÙÙÛKY™Ë\ÛÛÉÊNÂˆÙÙÛQ™ÔÛÛÏË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÛÛ™\”\˜[^Ý]KœÛÛÔÝXš™XÝHK\™Ù]˜ÚXÚÙYÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆËÈÝ\ˆÛÛ›ÛÂˆÛÛœÝÛY\›YYHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹X›YY	ÊNÂˆÛY\›YYË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]Kš[œZ[›YYH\œÙR[
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[X›YY	ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]Kš[œZ[›YYHÂˆJNÂ‚ˆÛÛœÝÛY\™Ð›\ˆHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹X™ËX›\‰ÊNÂˆÛY\™Ð›\Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K˜™Ð›\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[X™ËX›\‰ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]K˜™Ð›\‹Ñš^Y
J_HÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÙÙÛR[œZ[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]ÙÙÛKZ[œZ[Y[˜X›IÊNÂˆÙÙÛR[œZ[Ë˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÛÛ™\”\˜[^Ý]Kš[œZ[[˜X›YHK\™Ù]˜ÚXÚÙYÂˆÛÛœÝ[YÐ™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹Z[YËX™ÉÊNÂˆYˆ
[YÐ™ÊHÂˆ[YÐ™ËœÜ˜ÈHÜÛÛ™\”\˜[^Ý]Kš[œZ[[˜X›YÈ	ÚZÙ\—Ø˜XÚÙÜ›Ý[™Ú[œZ[Yœ™ÉÈˆ	ÚZÙ\—Ü\˜[^Ü™Y™\™[˜ÙKœ™ÉÎÂˆBˆJNÂ‚ˆËÈÝ\ÈÛÛ›ÛÂˆÛÛœÝÛY\–ˆHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹^‹\Ù\	ÊNÂˆÛY\–Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]Kž”Ù\\˜][ÛˆH\œÙR[
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[^‹\Ù\	ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]Kž”Ù\\˜][ÛŸHÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÛY\”˜][ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹\˜][ÉÊNÂˆÛY\”˜][ÏË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K™[ØÚ]T˜][ÈH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[\˜][ÉÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]K™[ØÚ]T˜][ËÑš^Y
J_^Âˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÙÙÛQÜšYHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]ÙÙÛKYÜšY	ÊNÂˆÙÙÛQÜšYË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K™[˜X›QÜšYHK\™Ù]˜ÚXÚÙYÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆËÈÝ\ÛÛ›ÛÂˆÛÛœÝÛY\–›ÛÛQ™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹^›ÛÛKY™ÉÊNÂˆÛY\–›ÛÛQ™ÏË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]Kž›ÛÛQ™ÈH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[^›ÛÛKY™ÉÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]Kž›ÛÛQ™ËÑš^Y
Š_^Âˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÛY\–›ÛÛP™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹^›ÛÛKX™ÉÊNÂˆÛY\–›ÛÛP™ÏË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]Kž›ÛÛP™ÈH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[^›ÛÛKX™ÉÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]Kž›ÛÛP™ËÑš^Y
Š_^Âˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÛY\•[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹][	ÊNÂˆÛY\•[Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K˜Ø[Y\˜U[H\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[][	ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]K˜Ø[Y\˜U[Ñš^Y
J_HYØÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÛY\‘\˜][ÛˆHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹\ÛY\‹Y\˜][Û‰ÊNÂˆÛY\‘\˜][ÛË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K™\˜][ÛˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]˜[Y\˜][Û‰ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ÜÜÛÛ™\”\˜[^Ý]K™\˜][Û‹Ñš^Y
J_HØÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆËÈ™\Ù]XY[™H	ˆÙÙÛ\ÂˆÛÛœÝ[œ]XY[™HHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹Z[œ]ZXY[™IÊNÂˆ[œ]XY[™OË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÜÛÛ™\”\˜[^Ý]KšXY[™HHK\™Ù]˜[YNÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÙÙÛUšYÛ™]HHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]ÙÙÛK]šYÛ™]IÊNÂˆÙÙÛUšYÛ™]OË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K™[˜X›UšYÛ™]HHK\™Ù]˜ÚXÚÙYÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆJNÂ‚ˆÛÛœÝÙÙÛTÑ–HØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]ÙÙÛK\Ùž	ÊNÂˆÙÙÛTÑ–Ë˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÛÛ™\”\˜[^Ý]K™[˜X›TÑ–HK\™Ù]˜ÚXÚÙYÂˆJNÂ‚ˆËÈ\HÈ[Y[[™BˆØÝ[Y[™Ù][[Y[žRY
	Ø‹X\K\ÜÛÛ™\‹\\˜[^	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÜÙTÜÛÛ™\”\˜[^ÝZ]J
NÂ‚ˆËÈKˆ[œZ[Y˜XÚÙÜ›Ý[™]H
ÛÝÈšYKŒOˆ›ÛÛP™ÊBˆÛÛœÝ™ÐÛ\HÂˆYˆ[YË\ÜÛÛ™\‹X™ËIÑ]K››ÝÊ
_Xˆ˜[YNˆ	Ì‹QÔ\˜[^Ò[œZ[YÐ˜XÚÙÜ›Ý[™œ™ÉËˆ\›ˆÜÛÛ™\”\˜[^Ý]K˜™Ô]U\›ˆÝ\ˆˆ\˜][ÛŽˆÜÛÛ™\”\˜[^Ý]K™\˜][Û‹ˆØØ[NˆKŒˆ›ÛÛQY™™XÝˆ	ÙšYÚ[‰Ëˆ›ÛÛTØØ[NˆÜÛÛ™\”\˜[^Ý]Kž›ÛÛP™Ëˆ\˜[^^Y\Žˆ	Ø˜XÚÙÜ›Ý[™	Ëˆ\˜[^ÜYYˆŒÍKˆ˜[œÚ][ÛŽˆ	ØÜ›ÜÜÙ˜YIËˆ˜[œÚ][Û‘\˜][ÛŽˆ‚ˆNÂ‚ˆËÈ‹ˆ›Ü™YÜ›Ý[™Ý]Ý]ÝXš™XÝ
˜\Ý\ÚZ[ˆ›ÛÛHKŒOˆ›ÛÛQ™ÊBˆÛÛœÝ™ÐÛ\HÂˆYˆ[YË\ÜÛÛ™\‹Y™ËIÑ]K››ÝÊ
H
È_Xˆ˜[YNˆ	Ì‹QÔ\˜[^ÔÝXš™XÝÐÝ]Ý]œ™ÉËˆ\›ˆÜÛÛ™\”\˜[^Ý]K™™ÐÝ]Ý]\›ˆÝ\ˆˆ\˜][ÛŽˆÜÛÛ™\”\˜[^Ý]K™\˜][Û‹ˆØØ[NˆKŒˆ›ÛÛQY™™XÝˆ	ÜÛ˜\	Ëˆ›ÛÛTØØ[NˆÜÛÛ™\”\˜[^Ý]Kž›ÛÛQ™Ëˆ\˜[^^Y\Žˆ	Ù›Ü™YÜ›Ý[™	Ëˆ\˜[^ÜYYˆÜÛÛ™\”\˜[^Ý]K™[ØÚ]T˜][Ëˆ˜[œÚ][ÛŽˆ	Ù›WÝ›ÝYÚ	Ëˆ˜[œÚ][Û‘\˜][ÛŽˆŽˆNÂ‚ˆËÈËˆ›Ø][™È]HÝ™\›^BˆÛÛœÝ^Û\HÂˆYˆ\ÜÛÛ™\‹]]KIÑ]K››ÝÊ
H
ÈŸXˆ˜[YNˆ	Ì‹QÔ\˜[^ÒXY[™IËˆ^ˆÜÛÛ™\”\˜[^Ý]KšXY[™KˆYÚYÚˆÜÛÛ™\”\˜[^Ý]KšXY[™KœÜ]
	È	ÊVÌH	ÉËˆYÚYÚÛÛÜŽˆ	ÈÌÎ™Ž	Ëˆ[š[Nˆ	ÜÜ	Ëˆ›ÛÚ^™Nˆˆ›Û˜[Z[Nˆ	ÐÚ[ž™[Ù\šY‰Ëˆ\˜[^^Y\Žˆ	Ù›Ü™YÜ›Ý[™	ËˆÝ\ˆˆ\˜][ÛŽˆÜÛÛ™\”\˜[^Ý]K™\˜][Û‚ˆNÂ‚ˆYˆ
[Y[[™PÛ\È	‰ˆ[Y[[™PÛ\Ëš[XYÙH	‰ˆ[Y[[™PÛ\Ë^
HÂˆ[Y[[™PÛ\Ëš[XYÙHHØ™ÐÛ\™ÐÛ\NÂˆ[Y[[™PÛ\Ë^HÝ^Û\NÂˆ™[™\[[Y[[™U˜XÚÜÊ
NÂˆÙ[XÝÛ\
™ÐÛ\	Ú[XYÙIÊNÂˆB‚ˆYˆ
ÜÛÛ™\”\˜[^Ý]K™[˜X›TÑ–	‰ˆ\[Ùˆ^T›ØÙY\˜[ÛÝ[™OOH	Ù[˜Ý[Û‰ÊHÂˆžHÈ^T›ØÙY\˜[ÛÝ[™
	ÙÙ[WÝÚ[™	ÊNÈHØ]Ú
JHßBˆB‚ˆÚÝÕ^[Z[™Ð[\
\YY‹Q\˜[^ÝÈY™™XÝÈ[Y[[™HX	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‚‚‹ÊˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOBˆS•TPÕU‘HPS•PSÕUÕU	ˆPÒS‘ÈS‘ÒS‘Bˆ
œ™YZ[™Û[ÛÝ\ÜÛËÛYÛÛˆ\ÜÛËœ\ÚÑ\˜\Ù\‹[œZ[[™ÊBˆOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOH
‹Â‚›]Ý]Ý]Y]Ü”Ý]HHÂˆ\ÓÜ[Žˆ˜[ÙKˆÜšYÚ[˜[[YÎˆ[ˆÜšYÚ[˜[\›ˆ	ÉËˆ˜]\˜[ÚYˆˆ˜]\˜[ZYÚˆˆ›ÛÛNˆKŒˆ[–ˆˆ[–Nˆˆ\Ô[›š[™Îˆ˜[ÙKˆÝ\[–ˆˆÝ\[–NˆˆˆËÈ˜XÚ[™È[ÙNˆ	Ùœ™YZ[™	È	Û\ÜÛÉÈ	Øœ\Ú	È	Ù\˜\Ù\‰ÂˆXÝ]™UÛÛˆ	Ùœ™YZ[™	Ëˆ\Ñ˜YÙÚ[™Ñœ™YZ[™ˆ˜[ÙKˆœ\ÚÚ^™NˆKˆYÙQ™X]\ŽˆŒˆ[™\X\ÚÎˆ˜[ÙKˆÙ[™\˜]R[œZ[ˆYKˆ™Ó[ÙNˆ	ØÚXÚÙ\‰ËËÈ	ØÚXÚÙ\‰È	Ø›XÚÉÈ	ÝÚ]IÈ	ÛX\ÚÉÂ‚ˆËÈ\ÜÛÈÝ\™HÈÛYÛÛˆ]BˆÚ[Îˆ×KËÈ\œ˜^HÙˆÞ_H[ˆ[XYÙHÛÛÜ™[˜]\Âˆ\ÐÛÜÙYˆ˜[ÙKˆ[Ý\ÙTÜÎˆ[ËÈÝ\œ™[Ý\œÛÜˆÜÚ][Ûˆ›ÜˆX˜™\‹X˜[™™]šY]È[™BˆÚ\TÝ\ˆ[ˆ\Ñ˜]Ú[™ÔÚ\Nˆ˜[ÙK‚ˆËÈZ[[™Èš[˜\žH[HX\ÚÈ
Yˆ\Ù\ˆ\Ù\Èœ\ÚÙ\˜\Ù\ŠBˆX\ÚÐØ[˜\Îˆ[ˆX\ÚÐÝˆ[ˆ\ÔZ[[™Îˆ˜[ÙKˆ\ÝZ[ˆ[ˆ\ÝZ[Nˆ[‚ˆËÈÛÛ\™Z[œÚ]™H[™ÈÈ™YÈ\ÝÜžHÝXÚÜÂˆ[™ÔÝXÚÎˆ×Kˆ™YÔÝXÚÎˆ×K‚ˆËÈØ[˜XÚÈÈ^XÝ]HÛˆØ]™BˆÛ”Ø]™PØ[˜XÚÎˆ[ŸNÂ‚™[˜Ý[Ûˆ\ÚÝ]Ý]\ÝÜžTÝ]J
HÂˆYˆ
XÝ]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\ÈXÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚY
H™]\›ŽÂˆžHÂˆÛÛœÝÛ˜\ÚÝHÂˆÚ[Îˆ
Ý]Ý]Y]Ü”Ý]KœÚ[È×JK›X\
Oˆ
ÈˆžNˆžHJJKˆ\ÐÛÜÙYˆHXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYˆX\ÚÑ]NˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™Ù][XYÙQ]JÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚ
BˆNÂˆÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚËœ\Ú
Û˜\ÚÝ
NÂˆYˆ
Ý]Ý]Y]Ü”Ý]K[™ÔÝXÚË›[™ÝˆÌ
HÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚËœÚY

NÂˆÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚÈH×NÈËÈÛX\ˆ™YÈÛˆ™]ÈXÝ[Û‚ˆ\]PÝ]Ý][™Ô™YÕRJ
NÂˆHØ]Ú
JHÂˆÛÛœÛÛKØ\›Š	Ò\ÝÜžH\Ú˜Z[Y‰ËJNÂˆBŸB‚™[˜Ý[Ûˆ\PÝ]Ý]Û˜\ÚÝ
Û˜\
HÂˆYˆ
\Û˜\
H™]\›ŽÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈH
Û˜\œÚ[È×JK›X\
Oˆ
ÈˆžNˆžHJJNÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHH\Û˜\š\ÐÛÜÙYÂˆYˆ
Û˜\›X\ÚÑ]H	‰ˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ
HÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝœ][XYÙQ]JÛ˜\›X\ÚÑ]K
NÂˆBˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆ\]PÝ]Ý][™Ô™YÕRJ
NÂŸB‚™[˜Ý[Ûˆ^XÝ]PÝ]Ý][™Ê
HÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ŠH™]\›ŽÂˆYˆ
XÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚÈÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚË›[™ÝOOH
HÂˆËÈYˆ›ÈÝXÚÈ]]™HÚ[ËÜÚ[\È˜[˜XÚÂˆYˆ
Ý]Ý]Y]Ü”Ý]KœÚ[Ë›[™Ýˆ
HÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ËœÜ

NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYH˜[ÙNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆ™]\›ŽÂˆBˆËÈØ]™HÝ\œ™[Ý]H[È™YÂˆžHÂˆÛÛœÝÝ\”Û˜\HÂˆÚ[Îˆ
Ý]Ý]Y]Ü”Ý]KœÚ[È×JK›X\
Oˆ
ÈˆžNˆžHJJKˆ\ÐÛÜÙYˆHXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYˆX\ÚÑ]NˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™Ù][XYÙQ]JÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚ
BˆNÂˆÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚËœ\Ú
Ý\”Û˜\
NÂˆHØ]Ú
JHßBˆÛÛœÝ™]”Û˜\HÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚËœÜ

NÂˆ\PÝ]Ý]Û˜\ÚÝ
™]”Û˜\
NÂŸB‚™[˜Ý[Ûˆ^XÝ]PÝ]Ý]™YÊ
HÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ŠH™]\›ŽÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚÈÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚË›[™ÝOOH
H™]\›ŽÂˆžHÂˆÛÛœÝÝ\”Û˜\HÂˆÚ[Îˆ
Ý]Ý]Y]Ü”Ý]KœÚ[È×JK›X\
Oˆ
ÈˆžNˆžHJJKˆ\ÐÛÜÙYˆHXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYˆX\ÚÑ]NˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™Ù][XYÙQ]JÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚ
BˆNÂˆÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚËœ\Ú
Ý\”Û˜\
NÂˆHØ]Ú
JHßBˆÛÛœÝ™^Û˜\HÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚËœÜ

NÂˆ\PÝ]Ý]Û˜\ÚÝ
™^Û˜\
NÂŸB‚™[˜Ý[Ûˆ\]PÝ]Ý][™Ô™YÕRJ
HÂˆÛÛœÝØ[•[™ÈH
Ý]Ý]Y]Ü”Ý]K[™ÔÝXÚÈ	‰ˆÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚË›[™Ýˆ
H
Ý]Ý]Y]Ü”Ý]KœÚ[È	‰ˆÝ]Ý]Y]Ü”Ý]KœÚ[Ë›[™Ýˆ
NÂˆÛÛœÝØ[”™YÈH
Ý]Ý]Y]Ü”Ý]Kœ™YÔÝXÚÈ	‰ˆÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚË›[™Ýˆ
NÂˆÛÛœÝ[™ÐœÈHÙØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]ZXY\‹][™ÉÊKØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]\[™[][™ÉÊKØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]][™Ë\Ú[	ÊWNÂˆÛÛœÝ™YÐœÈHÙØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]ZXY\‹\™YÉÊKØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]\[™[\™YÉÊWNÂˆ[™ÐœË™›Ü‘XXÚ
ˆOˆÂˆYˆ
XŠH™]\›ŽÂˆ‹œÝ[K›ÜXÚ]HHØ[•[™ÈÈ	ÌIÈˆ	Ì	ÎÂˆ‹œÝ[KœÚ[\‘]™[ÈHØ[•[™ÈÈ	Ø]]ÉÈˆ	Û›Û™IÎÂˆJNÂˆ™YÐœË™›Ü‘XXÚ
ˆOˆÂˆYˆ
XŠH™]\›ŽÂˆ‹œÝ[K›ÜXÚ]HHØ[”™YÈÈ	ÌIÈˆ	Ì	ÎÂˆ‹œÝ[KœÚ[\‘]™[ÈHØ[”™YÈÈ	Ø]]ÉÈˆ	Û›Û™IÎÂˆJNÂŸB‚‹ËÈ]]ÛX]XÈ[œZ[[™ÈÞ[\Ú^™\ˆ[\ˆ›Üˆ[žH™]ÛH\ØYY[XYÙH
ÈÝ]Ý]Ø[˜\Â™[˜Ý[ÛˆÙ[™\˜]P]]Ò[œZ[]Q›Ü’[XYÙJÛÝ\˜ÙU\›Ý]Ý]Ø[˜\ÊHÂˆYˆ
XÝ]Ý]Ø[˜\ÊH™]\›ˆ[ÂˆÛÛœÝÈHÝ]Ý]Ø[˜\ËÚYÂˆÛÛœÝHÝ]Ý]Ø[˜\ËšZYÚÂ‚ˆÛÛœÝ™ÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ™ÐØ[˜\ËÚYHÎÂˆ™ÐØ[˜\ËšZYÚHÂˆÛÛœÝ™ÐÝH™ÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆÛÛœÝÜ˜Ò[YÈH™]È[XYÙJ
NÂˆÜ˜Ò[YË˜Ü›ÜÜÓÜšYÚ[ˆH	Ø[›Ûž[[Ý\ÉÎÂˆÜ˜Ò[YËœÜ˜ÈHÛÝ\˜ÙU\›Â‚ˆËÈ˜]ÈÛÝ\˜ÙH[XYÙBˆ™ÐÝ™˜]Ò[XYÙJÜ˜Ò[YËË
NÂ‚ˆËÈÛÛ\]HÚ[ÝY]H›Ý[™[™È›Þœ›ÛHÝ]Ý]Ø[˜\È[BˆžHÂˆÛÛœÝÐÝHÝ]Ý]Ø[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÛÛœÝÑ]HHÐÝ™Ù][XYÙQ]JË
K™]NÂˆ]Z[–HËX^HZ[–HHX^HHÂˆ]›Ý[™H˜[ÙNÂ‚ˆ›Üˆ
]HHÈHÈH
ÏH
HÂˆ›Üˆ
]HÈÎÈ
ÏH
HÂˆÛÛœÝHHÑ]VÊH
ˆÈ
È
H
ˆ
È×NÂˆYˆ
HˆÌ
HÂˆ›Ý[™HYNÂˆYˆ
Z[–
HZ[–HÂˆYˆ
ˆX^
HX^HÂˆYˆ
HZ[–JHZ[–HHNÂˆYˆ
HˆX^JHX^HHNÂˆBˆBˆB‚ˆYˆ
Y›Ý[™
H™]\›ˆ™ÐØ[˜\ÎÂ‚ˆÛÛœÝYHŒÂˆÛÛœÝ›ÞHX]›X^
X]™›ÛÜŠZ[–HY
JNÂˆÛÛœÝ›ÞHHX]›X^
X]™›ÛÜŠZ[–HHY
JNÂˆÛÛœÝ›ÞÈHX]›Z[ŠÈH›ÞX]˜ÙZ[
X^HZ[–
ÈY
ˆŠJNÂˆÛÛœÝ›ÞHX]›Z[ŠH›ÞKX]˜ÙZ[
X^HHZ[–H
ÈY
ˆŠJNÂ‚ˆÛÛœÝYÈHX]›X^
L‹X]™›ÛÜŠ›ÞÈ
ˆŒJJNÂˆÛÛœÝØ[\SYHX]›X^
›ÞHYÊNÂˆÛÛœÝšYÚÈHX]›X^
L‹X]™›ÛÜŠ›ÞÈ
ˆŒJJNÂˆÛÛœÝØ[\TšYÚHX]›Z[ŠÈHšYÚË›Þ
È›ÞÊNÂ‚ˆÛÛœÝ]ÚØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ]ÚØ[˜\ËÚYH›ÞÎÂˆ]ÚØ[˜\ËšZYÚH›ÞÂˆÛÛœÝÝH]ÚØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆÝ™˜]Ò[XYÙJÜ˜Ò[YËØ[\SY›ÞKYË›ÞX]˜ÙZ[
›ÞÈ
ˆMJK›Þ
NÂˆÝ™˜]Ò[XYÙJÜ˜Ò[YËØ[\TšYÚ›ÞKšYÚË›ÞX]™›ÛÜŠ›ÞÈ
ˆJKX]˜ÙZ[
›ÞÈ
ˆMJK›Þ
NÂ‚ˆ™ÐÝœØ]™J
NÂˆËÈÝÜÚÜÛÛ[P]Ø\™HÝ[HÙX[H›[™
ÛX[ˆK\™X]\‹›ÈÙZ\™›ÙÙÞH›\ŠBˆ™ÐÝ™š[\ˆH	Ø›\ŠK\
IÎÂˆ™ÐÝ™˜]Ò[XYÙJ]ÚØ[˜\Ë›Þ›ÞK›ÞË›Þ
NÂˆ™ÐÝ™š[\ˆH	Û›Û™IÎÂˆ™ÐÝœ™\ÝÜ™J
NÂˆHØ]Ú
JHÂˆÛÛœÛÛKØ\›Š	Ò[œZ[Þ[\Ú\È˜[˜XÚÎ‰ËJNÂˆB‚ˆ™]\›ˆ™ÐØ[˜\ÎÂŸB‚‹ËÈÜ[ˆÝ]Ý]	ˆ˜XÚ[™ÈÛÛÚ]\™Ù][XYÙHT“ÜˆS[XYÙQ[[Y[™[˜Ý[ÛˆÜ[Ý]Ý]˜XÙQY]ÜŠ[XYÙU\›Û”Ø]™KÜ[ÛœÈHßJHÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[Z[XYÙKXÝ]Ý]YY]Ü‰ÊNÂˆYˆ
[[Ù[
H™]\›ŽÂˆ[Ù[œÝ[K™\Ü^HH	Ù›^	ÎÂˆÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ˆHYNÂˆÝ]Ý]Y]Ü”Ý]K›Û”Ø]™PØ[˜XÚÈHÛ”Ø]™H[ÂˆÝ]Ý]Y]Ü”Ý]K˜\UÕ[\]HHÜ[ÛœË˜\UÕ[\]HOOH˜[ÙNÂˆÝ]Ý]Y]Ü”Ý]KœÙ[XÝ[ÛÛÛ^HÜ[ÛœËœÙ[XÝ[ÛÛÛ^[ÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈH×NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYH˜[ÙNÂˆÝ]Ý]Y]Ü”Ý]K›[Ý\ÙTÜÈH[ÂˆÝ]Ý]Y]Ü”Ý]KœÚ\TÝ\H[ÂˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜]Ú[™ÔÚ\HH˜[ÙNÂˆÝ]Ý]Y]Ü”Ý]Kž›ÛÛHHKŒÂˆÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛH	Ùœ™YZ[™	ÎÂˆÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚÈH×NÂˆÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚÈH×NÂˆ\]PÝ]Ý][™Ô™YÕRJ
NÂ‚ˆ[š]Ý]Ý]Y]Ü“\Ý[™\œÓÛ˜ÙJ
NÂˆÙ]Ý]Ý]XÝ]™UÛÛ
	Ùœ™YZ[™	ÊNÂ‚ˆËÈ™\Ù\™H^XÚ][XYÙHÛÝ\˜Ù\È
[˜ÛY[™È\ØYY‘ËÙ]HT“ÊNÈ˜[˜XÚÈÛ›HÚ[ˆ›Û™HØ\ÈÝ\YY‚ˆÛÛœÝ\™Ù]\›H[XYÙU\›ÜÝ\ÝÛZ^™\”Ý]K›ÜšYÚ[˜[ÝÕ\›ÜÝ\ÝÛZ^™\”Ý]Kœš[X\žU\›	ÚZÙ\—Ü\˜[^Ü™Y™\™[˜ÙKœ™ÉÎÂˆØYÝ]Ý][XYÙJ\™Ù]\›
NÂŸB‚™[˜Ý[Ûˆ™\ÛÛ™PÝ]Ý]ÛÝ\˜ÙQ›Ü”Ù[XÝ[ÛŠÙ[XÝ[ÛˆHßJHÂˆÛÛœÝ\™Ù]HÙ[XÝ[Û‹˜[˜ÚÜ‘[[Y[ÂˆÛÛœÝÙ][XYÙU\›H
[
HOˆÂˆYˆ
Y[[››ÙU\HOOHJH™]\›ˆ	ÉÎÂˆYˆ
[›X]Ú\Ê	Ú[YÉÊJH™]\›ˆ[™]\Ù]œ™ÓÜšYÚ[˜[ÛÝ\˜ÙH[˜Ý\œ™[Ü˜È[œÜ˜È	ÉÎÂˆÛÛœÝ[YÈH[œ]Y\žTÙ[XÝÜŠ	Ú[YÎ››Ý
Ù]K\™ËXÝ]Ý]X˜XÚÙÜ›Ý[™JIÊNÂˆYˆ
[YÊH™]\›ˆ[YË™]\Ù]œ™ÓÜšYÚ[˜[ÛÝ\˜ÙH[YË˜Ý\œ™[Ü˜È[YËœÜ˜È	ÉÎÂˆÛÛœÝ™ÈHÚ[™ÝË™Ù]ÛÛ\]YÝ[J[
K˜˜XÚÙÜ›Ý[™[XYÙH	ÉÎÂˆÛÛœÝX]ÚH™Ë›X]Ú
Ý\›
È‰×OÊŠÊVÈ‰×O×
KÚJNÂˆ™]\›ˆX]ÚË–ÌWH[™]\Ù]š[XYÙTÜ˜È[™]\Ù]œÜ˜È[™]\Ù]\›	ÉÎÂˆNÂ‚ˆ]Ü˜ÈHÙ][XYÙU\›
\™Ù]
NÂˆ]ÝÛ™\ˆH\™Ù]Ë™]\Ù]Ë˜Ú\\“ÝÛ™\ˆ\™Ù]Ë˜ÛÜÙ\ÝËŠ	ÖÙ]KXÚ\\‹[ÝÛ™\—IÊOË™]\Ù]Ë˜Ú\\“ÝÛ™\ˆ	ÉÎÂˆ]^Y\’YH\™Ù]Ë™]\Ù]Ë˜Ú\\“^Y\ˆ\™Ù]Ë˜ÛÜÙ\ÝËŠ	ÖÙ]KXÚ\\‹[^Y\—IÊOË™]\Ù]Ë˜Ú\\“^Y\ˆ	ÉÎÂˆÛÛœÝÙ^HHÝš[™ÊÙ[XÝ[Û‹›Øš™XÝÙ^H	ÉÊNÂ‚ˆËÈÚ\\‹\™[™\™YYYXH]™\ÈÛˆHØ[˜\ËÛÈ™\ÛÛ™H]ÈÙ[XÝY^Y\ˆœ›ÛHHÚ\\ˆ[[YK‚ˆYˆ
\Ü˜ÊHÂˆÛÛœÝ[[Y\ÈHÚ[™ÝË”‘QÐPT‘T—ÐÒTT—Ô•S•SQHßNÂˆ›Üˆ
ÛÛœÝÝ[\]RYHÙˆØš™XÝ™[šY\Ê[[Y\ÊJHÂˆÛÛœÝØš™XÝH
œÝYÙSØš™XÝÈ×JK™š[™

][JHOˆ][KšYOOHÙ^H][K›^Y\’YOOH^Y\’Y
NÂˆÛÛœÝ™\ÛÛ™Y^Y\’YH^Y\’YØš™XÝË›^Y\’YÂˆYˆ
\™\ÛÛ™Y^Y\’Y
HÛÛ[YNÂˆÛÛœÝ^Y\ˆH˜ÛÛ™šYÏË›^Y\œÏË–Ü™\ÛÛ™Y^Y\’YNÂˆÛÛœÝYYXHH›YYXOË–Ü™\ÛÛ™Y^Y\’YNÂˆÜ˜ÈH^Y\Ë˜Ý\ÝÛR[XYÙTÜ˜ÈYYXOË˜Ý\œ™[Ü˜ÈYYXOËœÜ˜ÈYYXOËš[YÏË˜Ý\œ™[Ü˜ÈYYXOËš[YÏËœÜ˜È	ÉÎÂˆYˆ
Ü˜ÊHÂˆÝÛ™\ˆHÝÛ™\ˆ[\]RYÂˆ^Y\’YH™\ÛÛ™Y^Y\’YÂˆœ™XZÎÂˆBˆBˆB‚ˆÛÛœÝÝ]HHÚ[™ÝËÜÝ\ÝÛZ^™\”Ý]HßNÂˆYˆ
\Ü˜È	‰ˆÙ[XÝ[Û‹˜ÛÛ^\HOOH	Ý[\]IÊHÂˆYˆ
×Š™ßš[X\ž_ÝXš™XÝ
IÚK\Ý
Ù^JJHÜ˜ÈHÝ]K›ÜšYÚ[˜[ÝÕ\›Ý]Kœš[X\žU\›	ÉÎÂˆ[ÙHYˆ
×Š™ß˜XÚÙÜ›Ý[™ÙXÛÛ™\žJIÚK\Ý
Ù^JJHÜ˜ÈHÝ]KœÙXÛÛ™\žU\›Ý]K˜˜XÚÙÜ›Ý[™\›	ÉÎÂˆ[ÙHÜ˜ÈHÝ]K›ÜšYÚ[˜[ÝÕ\›Ý]Kœš[X\žU\›Ý]KœÙXÛÛ™\žU\›	ÉÎÂˆB‚ˆ™]\›ˆÜ˜ÈÈÈÜ˜ËÝÛ™\‹^Y\’Y\™Ù]Hˆ[ÂŸB‚™[˜Ý[Ûˆ\PÝ]Ý]ÔÙ[XÝY[XYÙJ\™Ù]Ý]Ý]\›˜XÚÙÜ›Ý[™\›
HÂˆYˆ
]\™Ù]XÝ]Ý]\›
H™]\›ˆ˜[ÙNÂˆÛÛœÝ[XYÙHH\™Ù]›X]Ú\ÏËŠ	Ú[YÉÊHÈ\™Ù]ˆ\™Ù]œ]Y\žTÙ[XÝÜËŠ	Ú[YÎ››Ý
Ù]K\™ËXÝ]Ý]X˜XÚÙÜ›Ý[™JIÊNÂˆYˆ
Z[XYÙJHÂˆÛÛœÝ\Ð˜XÚÙÜ›Ý[™[XYÙHHÝ\›
ÚK\Ý
Ú[™ÝË™Ù]ÛÛ\]YÝ[J\™Ù]
K˜˜XÚÙÜ›Ý[™[XYÙH	ÉÊNÂˆYˆ
Z\Ð˜XÚÙÜ›Ý[™[XYÙJH™]\›ˆ˜[ÙNÂˆYˆ
˜XÚÙÜ›Ý[™\›	‰ˆØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÙÙÛKZ[œZ[	ÊOË˜ÚXÚÙY
HÂˆ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH\›
‰Ø˜XÚÙÜ›Ý[™\›HŠXÂˆ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™Ú^™HH\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™Ú^™H	ØÛÝ™\‰ÎÂˆ\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™ÜÚ][ÛˆH\™Ù]œÝ[K˜˜XÚÙÜ›Ý[™ÜÚ][Ûˆ	ØÙ[\‰ÎÂˆBˆYˆ
Ú[™ÝË™Ù]ÛÛ\]YÝ[J\™Ù]
KœÜÚ][ÛˆOOH	ÜÝ]XÉÊH\™Ù]œÝ[KœÜÚ][ÛˆH	Ü™[]]™IÎÂˆ]›Ü™YÜ›Ý[™H\™Ù]œ]Y\žTÙ[XÝÜŠ	ÎœØÛÜHˆÙ]K\™ËXÝ]Ý]\ÝXš™XÝIÊNÂˆYˆ
Y›Ü™YÜ›Ý[™
HÂˆ›Ü™YÜ›Ý[™HØÝ[Y[˜Ü™X]Q[[Y[
	Ú[YÉÊNÂˆ›Ü™YÜ›Ý[™™]\Ù]œ™ÐÝ]Ý]ÝXš™XÝH	ÝYIÎÂˆ›Ü™YÜ›Ý[™˜[H	ÉÎÂˆ›Ü™YÜ›Ý[™œÙ]]šX]J	Ø\šXKZY[‰Ë	ÝYIÊNÂˆ›Ü™YÜ›Ý[™œÝ[K˜ÜÜÕ^H	ÜÜÚ][ÛŽ˜XœÛÛ]NÚ[œÙ]ŒÝÚYŒL	NÚZYÚŒL	NÛØš™XÝYš]˜ÛÛZ[ŽÛØš™XÝ\ÜÚ][ÛŽ˜Ù[\ŽÜÚ[\‹Y]™[Î››Û™NÞ‹Z[™^ŒŽÉÎÂˆ\™Ù]˜\[™Ú[
›Ü™YÜ›Ý[™
NÂˆBˆ›Ü™YÜ›Ý[™œÜ˜ÈHÝ]Ý]\›Âˆ™]\›ˆYNÂˆBˆYˆ
Z[XYÙKœ\™[[[Y[
H™]\›ˆ˜[ÙNÂ‚ˆÛÛœÝ\™[H[XYÙKœ\™[[[Y[ÂˆÛÛœÝ\™[Ý[HHÚ[™ÝË™Ù]ÛÛ\]YÝ[J\™[
NÂˆYˆ
\™[Ý[KœÜÚ][ÛˆOOH	ÜÝ]XÉÊH\™[œÝ[KœÜÚ][ÛˆH	Ü™[]]™IÎÂˆÛÛœÝ[XYÙT™XÝH[XYÙK™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝ\™[™XÝH\™[™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝ^Y\’Ù^HH[XYÙK™]\Ù]œ™ÐÝ]Ý]^Y\’Ù^HÝ]Ý]IÑ]K››ÝÊ
_KIÓX]œ˜[™ÛJ
KÔÝš[™ÊÍŠKœÛXÙJ‹Ê_XÂˆ[XYÙK™]\Ù]œ™ÐÝ]Ý]^Y\’Ù^HH^Y\’Ù^NÂˆ[XYÙK™]\Ù]œ™ÓÜšYÚ[˜[ÛÝ\˜ÙHHÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›Â‚ˆ]˜XÚÙÜ›Ý[™H\œ˜^K™œ›ÛJ\™[˜Ú[™[ŠK™š[™

Ú[
HOˆÚ[™]\Ù]Ëœ™ÐÝ]Ý]˜XÚÙÜ›Ý[™›ÜˆOOH^Y\’Ù^JNÂˆYˆ
˜XÚÙÜ›Ý[™\›	‰ˆØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÙÙÛKZ[œZ[	ÊOË˜ÚXÚÙY
HÂˆYˆ
X˜XÚÙÜ›Ý[™
HÂˆ˜XÚÙÜ›Ý[™HØÝ[Y[˜Ü™X]Q[[Y[
	Ú[YÉÊNÂˆ˜XÚÙÜ›Ý[™™]\Ù]œ™ÐÝ]Ý]˜XÚÙÜ›Ý[™H	ÝYIÎÂˆ˜XÚÙÜ›Ý[™™]\Ù]œ™ÐÝ]Ý]˜XÚÙÜ›Ý[™›ÜˆH^Y\’Ù^NÂˆ˜XÚÙÜ›Ý[™˜[H	ÉÎÂˆ˜XÚÙÜ›Ý[™œÙ]]šX]J	Ø\šXKZY[‰Ë	ÝYIÊNÂˆ\™[š[œÙ\™Y›Ü™J˜XÚÙÜ›Ý[™[XYÙJNÂˆBˆ˜XÚÙÜ›Ý[™œÜ˜ÈH˜XÚÙÜ›Ý[™\›Âˆ˜XÚÙÜ›Ý[™œÝ[K˜ÜÜÕ^HÜÚ][ÛŽ˜XœÛÛ]NÛY‰Ú[XYÙT™XÝ›YH\™[™XÝ›Y
È\™[œØÜ›ÛY\ÝÜ‰Ú[XYÙT™XÝÜH\™[™XÝÜ
È\™[œØÜ›ÛÜ\ÝÚY‰Ú[XYÙT™XÝÚY\ÚZYÚ‰Ú[XYÙT™XÝšZYÚ\ÛØš™XÝYš]‰ÝÚ[™ÝË™Ù]ÛÛ\]YÝ[J[XYÙJK›Øš™XÝš]	Ùš[	ßNÛØš™XÝ\ÜÚ][ÛŽ‰ÝÚ[™ÝË™Ù]ÛÛ\]YÝ[J[XYÙJK›Øš™XÝÜÚ][Ûˆ	ÍL	HL	IßNÜÚ[\‹Y]™[Î››Û™NÞ‹Z[™^‰ÓX]›X^

\œÙR[
Ú[™ÝË™Ù]ÛÛ\]YÝ[J[XYÙJKž’[™^L
HJHHJ_NØÂˆBˆ[XYÙKœÜ˜ÈHÝ]Ý]\›ÂˆYˆ
Ú[™ÝË™Ù]ÛÛ\]YÝ[J[XYÙJKœÜÚ][ÛˆOOH	ÜÝ]XÉÊH[XYÙKœÝ[KœÜÚ][ÛˆH	Ü™[]]™IÎÂˆ[XYÙKœÝ[Kž’[™^HÝš[™ÊX]›X^
‹\œÙR[
Ú[™ÝË™Ù]ÛÛ\]YÝ[J[XYÙJKž’[™^L
HŠJNÂˆ™]\›ˆYNÂŸB‚Ú[™ÝË”™YØX\™\Ý]Ý]ÝY[ÈHÂˆÜ[‘›Ü”Ù[XÝ[ÛŠÙ[XÝ[ÛˆHßJHÂˆYˆ
Ù[XÝ[Û‹˜\šX[	‰ˆÙ[XÝ[Û‹˜\šX[OOH	ÛYYXIÊHÂˆÚÝÕ^[Z[™Ð[\
	ÔÙ[XÝ[ˆ[XYÙHÜˆYYXH^Y\ˆÈÜ™X]HHÝ]Ý]‰Ë	Ú[™›ÉÊNÂˆ™]\›ˆ˜[ÙNÂˆBˆÛÛœÝ™\ÛÛ™YH™\ÛÛ™PÝ]Ý]ÛÝ\˜ÙQ›Ü”Ù[XÝ[ÛŠÙ[XÝ[ÛŠNÂˆYˆ
\™\ÛÛ™YËœÜ˜ÊHÂˆÚÝÕ^[Z[™Ð[\
	Õ\ÈÙ[XÝ[ÛˆÙ\È›Ý^ÜÙH[ˆ[XYÙHÛÝ\˜ÙHÈ˜XÙHY]‰Ë	Ù\œ›Ü‰ÊNÂˆ™]\›ˆ˜[ÙNÂˆBˆÛÛœÝ\ÙU[\]TZ\ˆHÙ[XÝ[Û‹˜ÛÛ^\HOOH	Ý[\]IÈ	‰ˆ\™\ÛÛ™Y›ÝÛ™\ˆ	‰ˆ×Š™ßš[X\ž_ÝXš™XÝ
IÚK\Ý
Ýš[™ÊÙ[XÝ[Û‹›Øš™XÝÙ^H	ÉÊJNÂˆ™]\›ˆÜ[Ý]Ý]˜XÙQY]ÜŠ™\ÛÛ™YœÜ˜Ë
ÈÝ]Ý]]U\›[œZ[]U\›JHOˆÂˆYˆ
]\ÙU[\]TZ\ŠHÂˆÛÛœÝ\YYH\PÝ]Ý]ÔÙ[XÝY[XYÙJ™\ÛÛ™Y\™Ù]Ý]Ý]]U\›[œZ[]U\›
NÂˆYˆ
X\YY	‰ˆ™\ÛÛ™Y›ÝÛ™\ˆ	‰ˆ™\ÛÛ™Y›^Y\’Y
HÂˆÛÛœÝHÚ[™ÝË”‘QÐPT‘T—ÐÒTT—Ô•S•SQOË–Ü™\ÛÛ™Y›ÝÛ™\—NÂˆYˆ
Ë˜ÛÛ™šYÏË›^Y\œÏË–Ü™\ÛÛ™Y›^Y\’YJHÂˆ˜ÛÛ™šYË›^Y\œÖÜ™\ÛÛ™Y›^Y\’YK˜Ý\ÝÛR[XYÙTÜ˜ÈHÝ]Ý]]U\›ÂˆÛÛœÝ[XYÙHH™]È[XYÙJ
NÂˆ[XYÙK›Û›ØYH

HOˆÂˆYˆ
›YYXJH›YYXVÜ™\ÛÛ™Y›^Y\’YHH[XYÙNÂˆYˆ
\[ÙˆÚ[™ÝËœ™[™\•Ü[\]T™]šY]ÔÝYÙHOOH	Ù[˜Ý[Û‰ÊHÚ[™ÝËœ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆNÂˆ[XYÙKœÜ˜ÈHÝ]Ý]]U\›ÂˆBˆBˆBˆÛÛœÝÛÜšØ™[˜ÚHÚ[™ÝË”™YØX\™\\ÜÙ]ÛÜšØ™[˜ÚÂˆYˆ
ÛÜšØ™[˜ÚË\ØYYYXH	‰ˆ\[Ùˆš[HOOH	Ý[™Yš[™Y	ÊHÂˆÛÛœÝØ]™SÝ]]H\Þ[˜È
]U\›˜[YJHOˆÂˆÛÛœÝ™\ÜÛœÙHH]ØZ]™]Ú
]U\›
NÂˆÛÛœÝ›ØˆH]ØZ]™\ÜÛœÙK˜›ØŠ
NÂˆ™]\›ˆÛÜšØ™[˜Ú\ØYYYXJ™]Èš[JØ›Ø—K˜[YKÈ\Nˆ	Ú[XYÙKÜ™ÉÈJJNÂˆNÂˆØ]™SÝ]]
Ý]Ý]]U\›	ÔÝXš™XÝÝ]Ý]œ™ÉÊK˜Ø]Ú


HOˆßJNÂˆYˆ
ØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÙÙÛKZ[œZ[	ÊOË˜ÚXÚÙY
HØ]™SÝ]]
[œZ[]U\›	Ô™XÛÛœÝXÝY˜XÚÙÜ›Ý[™œ™ÉÊK˜Ø]Ú


HOˆßJNÂˆBˆKÈ\UÕ[\]Nˆ\ÙU[\]TZ\‹Ù[XÝ[ÛÛÛ^ˆÙ[XÝ[ÛˆJNÂˆBŸNÂ‚™[˜Ý[ÛˆÛÜÙPÝ]Ý]˜XÙQY]ÜŠ
HÂˆÛÛœÝ[Ù[HØÝ[Y[™Ù][[Y[žRY
	Û[Ù[Z[XYÙKXÝ]Ý]YY]Ü‰ÊNÂˆYˆ
[Ù[
H[Ù[œÝ[K™\Ü^HH	Û›Û™IÎÂˆÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ˆH˜[ÙNÂŸB‚™[˜Ý[ÛˆØYÝ]Ý][XYÙJ\›
HÂˆYˆ
]\›
H™]\›ŽÂˆÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›H\›ÂˆÛÛœÝ[YÈH™]È[XYÙJ
NÂˆ[YË˜Ü›ÜÜÓÜšYÚ[ˆH	Ø[›Ûž[[Ý\ÉÎÂˆ[YË›Û›ØYH

HOˆÂˆÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YÈH[YÎÂˆÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYH[YË›˜]\˜[ÚY[YËÚYÂˆÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚH[YË›˜]\˜[ZYÚ[YËšZYÚÂ‚ˆËÈ[š]X[^™H˜\ÙHØ[˜\ÂˆÛÛœÝ˜\ÙPØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]X˜\ÙKXØ[˜\ÉÊNÂˆÛÛœÝÝ™\›^PØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý][Ý™\›^KXØ[˜\ÉÊNÂˆYˆ
˜\ÙPØ[˜\È	‰ˆÝ™\›^PØ[˜\ÊHÂˆ˜\ÙPØ[˜\ËÚYHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆ˜\ÙPØ[˜\ËšZYÚHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂˆÝ™\›^PØ[˜\ËÚYHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆÝ™\›^PØ[˜\ËšZYÚHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂ‚ˆÛÛœÝÝH˜\ÙPØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ˜ÛX\”™XÝ
˜\ÙPØ[˜\ËÚY˜\ÙPØ[˜\ËšZYÚ
NÂˆÝ™˜]Ò[XYÙJ[YË
NÂ‚ˆËÈÜ™X]HYXØ]Yš[˜\žHX\ÚÈØ[˜\ÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\ËÚYHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\ËšZYÚHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝHÝ]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™š[Ý[HH	ÈÌ	ÎÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™š[™XÝ
˜\ÙPØ[˜\ËÚY˜\ÙPØ[˜\ËšZYÚ
NÂˆB‚ˆËÈ\]H[Y[œÚ[ÛœÈÝ]\ÂˆÛÛœÝ[\Ñ[HØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\Ý]\ËY[\ÉÊNÂˆYˆ
[\Ñ[
HÂˆ[\Ñ[^ÛÛ[H	ØÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYHLÈ	ØÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚHÂˆB‚ˆËÈ]]ËYš][š]X[›ÛÛBˆš]Ý]Ý]Ø[˜\Ö›ÛÛJ
NÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆÝ]Ý]Y]Ü”Ý]K[™ÔÝXÚÈH×NÂˆÝ]Ý]Y]Ü”Ý]Kœ™YÔÝXÚÈH×NÂˆ\ÚÝ]Ý]\ÝÜžTÝ]J
NÂˆNÂˆ[YË›Û™\œ›ÜˆH

HOˆÂˆÚÝÕ^[Z[™Ð[\
	ÐÛÝ[›ÝØY[XYÙH[È˜XÚ[™ÈY]Ü‰Ë	Ù\œ›Ü‰ÊNÂˆNÂˆ[YËœÜ˜ÈH\›ÂŸB‚™[˜Ý[Ûˆš]Ý]Ý]Ø[˜\Ö›ÛÛJ
HÂˆÛÛœÝÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]XØ[˜\Ë\ØÜ›ÛXÛÛZ[™\‰ÊNÂˆYˆ
XÛÛZ[™\ˆXÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚY
H™]\›ŽÂˆÛÛœÝ]˜Z[ÈHÛÛZ[™\‹˜ÛY[ÚYHÂˆÛÛœÝ]˜Z[HÛÛZ[™\‹˜ÛY[ZYÚHÂˆYˆ
]˜Z[ÈH]˜Z[H
H™]\›ŽÂ‚ˆÛÛœÝØØ[UÈH]˜Z[ÈÈÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆÛÛœÝØØ[RH]˜Z[ÈÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂˆÛÛœÝš]ØØ[HHX]›Z[ŠØØ[UËØØ[RKŒJNÂˆÝ]Ý]Y]Ü”Ý]Kž›ÛÛHHX]›X^
Œ‹š]ØØ[JNÂˆ\PÝ]Ý]›ÛÛU˜[œÙ›Ü›J
NÂŸB‚™[˜Ý[Ûˆ\PÝ]Ý]›ÛÛU˜[œÙ›Ü›J
HÂˆÛÛœÝÜ˜\\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]XØ[˜\Ë]Ü˜\\‰ÊNÂˆYˆ
Ü˜\\ŠHÂˆÜ˜\\‹œÝ[K˜[œÙ›Ü›HHØØ[J	ØÝ]Ý]Y]Ü”Ý]Kž›ÛÛKÑš^Y
Ê_JXÂˆÜ˜\\‹œÝ[K˜[œÙ›Ü›SÜšYÚ[ˆH	ØÙ[\ˆÙ[\‰ÎÂˆBˆÛÛœÝ›ÛÛQ[HØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]˜[^›ÛÛIÊNÂˆYˆ
›ÛÛQ[
H›ÛÛQ[^ÛÛ[H	ÓX]œ›Ý[™
Ý]Ý]Y]Ü”Ý]Kž›ÛÛH
ˆL
_IXÂŸB‚™[˜Ý[ÛˆZ[Ý]Ý]Ú\PÛÛÝ\ŠÛÛÝ\[™
HÂˆYˆ
\Ý\Y[™
H™]\›ˆ×NÂˆÛÛœÝYHX]›Z[ŠÝ\ž[™ž
NÂˆÛÛœÝšYÚHX]›X^
Ý\ž[™ž
NÂˆÛÛœÝÜHX]›Z[ŠÝ\žK[™žJNÂˆÛÛœÝ›ÝÛHHX]›X^
Ý\žK[™žJNÂˆYˆ
šYÚHYH›ÝÛHHÜJH™]\›ˆ×NÂˆYˆ
ÛÛOOH	Ü™XÝ[™ÛIÊHÂˆ™]\›ˆÂˆÈˆYNˆÜKˆÈˆšYÚNˆÜKˆÈˆšYÚNˆ›ÝÛHKˆÈˆYNˆ›ÝÛHBˆNÂˆBˆYˆ
ÛÛOOH	Ù[\ÙIÊHÂˆÛÛœÝÞH
Y
ÈšYÚ
HÈŽÂˆÛÛœÝÞHH
Ü
È›ÝÛJHÈŽÂˆÛÛœÝžH
šYÚHY
HÈŽÂˆÛÛœÝžHH
›ÝÛHHÜ
HÈŽÂˆ™]\›ˆ\œ˜^K™œ›ÛJÈ[™ÝˆK
ËJHOˆÂˆÛÛœÝ[™ÛHH
HÈ
H
ˆX]”H
ˆŽÂˆ™]\›ˆÈˆÞ
ÈX]˜ÛÜÊ[™ÛJH
ˆžNˆÞH
ÈX]œÚ[Š[™ÛJH
ˆžHNÂˆJNÂˆBˆ™]\›ˆ×NÂŸB‚™[˜Ý[Ûˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
HÂˆÛÛœÝÝ™\›^HHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý][Ý™\›^KXØ[˜\ÉÊNÂˆYˆ
[Ý™\›^JH™]\›ŽÂˆÛÛœÝÝHÝ™\›^K™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ˜ÛX\”™XÝ
Ý™\›^KÚYÝ™\›^KšZYÚ
NÂ‚ˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]KœÚ[È×NÂˆÛÛœÝ›ÛÛHHX]›X^
Ý]Ý]Y]Ü”Ý]Kž›ÛÛHKŒŠNÂ‚ˆYˆ
Ë›[™Ýˆ
HÂˆËÈKˆYˆÛÜÙYš[H[˜ÛÜÙYÝXš™XÝÚ]Ù[ZK]˜[œÛXÙ[ÛÙ[ˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY	‰ˆË›[™ÝHÊHÂˆÝ˜™YÚ[”]

NÂˆÝ›[Ý™UÊÖÌKžÖÌKžJNÂˆ›Üˆ
]HHNÈHË›[™ÝÈJÊÊHÂˆÝ›[™UÊÖÚWKžÖÚWKžJNÂˆBˆÝ˜ÛÜÙT]

NÂˆÝ™š[Ý[HH	Ü™Ø˜JM‹NKŒŒŠIÎÂˆÝ™š[

NÂˆB‚ˆËÈ‹ˆZ[Ý›ÚÙH]ˆÝ˜™YÚ[”]

NÂˆÝ›[Ý™UÊÖÌKžÖÌKžJNÂˆ›Üˆ
]HHNÈHË›[™ÝÈJÊÊHÂˆÝ›[™UÊÖÚWKžÖÚWKžJNÂˆBˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY
HÂˆÝ˜ÛÜÙT]

NÂˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]K›[Ý\ÙTÜÈ	‰ˆÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Û\ÜÛÉÊHÂˆÝ›[™UÊÝ]Ý]Y]Ü”Ý]K›[Ý\ÙTÜËžÝ]Ý]Y]Ü”Ý]K›[Ý\ÙTÜËžJNÂˆB‚ˆËÈËˆ™[™\ˆ™XÚ\Ú[ÛˆZ\›[™HÛÛÝ\Žˆ[ˆÝ]\ˆÚYÝÈ[È›ÜˆÛÛ˜\Ý
ÈÜš\ÜKŒœ[›™\ˆ[™BˆÝ›[™PØ\H	Ü›Ý[™	ÎÂˆÝ›[™R›Ú[ˆH	Ü›Ý[™	ÎÂ‚ˆËÈÝXH\šÈ[™\‹\Ý›ÚÙH[œÝ\™\È™XYXš[]HÝ™\ˆœšYÚÚÚY\ÈÜˆÚ]H˜XÚÙÜ›Ý[™ÂˆÝœÝ›ÚÙTÝ[HH	Ü™Ø˜JJIÎÂˆÝ›[™UÚYH‹È›ÛÛNÂˆÝœÝ›ÚÙJ
NÂ‚ˆËÈÜš\Ü[ˆÞX[ˆZ\›[™BˆÝœÝ›ÚÙTÝ[HH	ÈÌÎ™Ž	ÎÂˆÝ›[™UÚYHKŒˆÈ›ÛÛNÂˆYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Û\ÜÛÉÈ	‰ˆXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY
HÂˆÝœÙ][™Q\Ú
ÍHÈ›ÛÛKÈÈ›ÛÛWJNÂˆH[ÙHÂˆÝœÙ][™Q\Ú
×JNÂˆBˆÝœÝ›ÚÙJ
NÂˆÝœÙ][™Q\Ú
×JNÂ‚ˆËÈˆ\Ý[˜ÝÚYÛ˜[[˜ÚÜˆÚ[È
ÛX[‹[‹XÛ]\™YˆÓ“HÝ\[˜ÚÜˆ	ˆXÝ]™H\
BˆÛÛœÝÝ\HÖÌNÂˆÛÛœÝÝ\˜Y]\ÈH‹ŒÈ›ÛÛNÈËÈ\™ÙK›ÛZ[™[ÜšYÚ[ˆ™XXÛÛ‚ˆÝ˜™YÚ[”]

NÂˆÝ˜\˜ÊÝ\žÝ\žKÝ\˜Y]\ËX]”H
ˆŠNÂˆÝ™š[Ý[HHÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYÈ	ÈÌÎ™Ž	Èˆ	ÈÌŒ˜ÍMYIÎÈËÈÜ™Y[ˆÚ[ˆ™XYHÈÛÜÙK›YHÚ[ˆÛÜÙYˆÝ™š[

NÂˆÝœÝ›ÚÙTÝ[HH	ÈÙ™™™™™‰ÎÂˆÝ›[™UÚYHKŽÈ›ÛÛNÂˆÝœÝ›ÚÙJ
NÂ‚ˆËÈYˆÝ[Ü[ˆ[™][\HÚ[ÈXÙY˜]ÈÛX[[™XØ]Üˆ]XÝ]™H\ˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY	‰ˆË›[™ÝˆJHÂˆÛÛœÝ\ÝHÖÜË›[™ÝHWNÂˆÛÛœÝ\˜Y]\ÈHŒÈ›ÛÛNÂˆÝ˜™YÚ[”]

NÂˆÝ˜\˜Ê\Ýž\ÝžK\˜Y]\ËX]”H
ˆŠNÂˆÝ™š[Ý[HH	ÈÌÎ™Ž	ÎÂˆÝ™š[

NÂˆÝœÝ›ÚÙTÝ[HH	ÈÙ™™™™™‰ÎÂˆÝ›[™UÚYHKÈ›ÛÛNÂˆÝœÝ›ÚÙJ
NÂˆBˆB‚ˆËÈ\]HÝ]\ÈÛÝ[ˆÛÛœÝÐÛÝ[[HØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\Ý]\Ë\Ú[ÉÊNÂˆYˆ
ÐÛÝ[[
HÂˆÐÛÝ[[^ÛÛ[H	ÜË›[™ÝHÚ[È	ØÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYÈ	×LÌLÈ
ÛÜÙYÝXš™XÝ
IÈˆ	Ê˜XÚ[™ÈXÝ]™K‹‹ŠIßXÂˆBŸB‚‹ËÈÙ[™\˜]HHš[˜[Ý]Ý]
˜[œÜ\™[‘ÈØ[˜\ÊH˜\ÙYÛˆÛYÛÛˆÛÛÝ\ˆÈZ[YX\ÚÂ‹ËÈÔ’UPÐSˆH[œÚYHÙˆH˜XÙY›Ý[™\žHTÈHÕP’‘PÕÑTHH^\š[Üˆ\È˜[œÜ\™[B™[˜Ý[ÛˆÙ[™\˜]T™\Ý[Ý]Ý]Ø[˜\Ê
HÂˆYˆ
XÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YÈXÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚY
H™]\›ˆ[Â‚ˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆÛÛœÝHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂ‚ˆËÈX\ÚÈØ[˜\ÂˆÛÛœÝX\ÚÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆX\ÚËÚYHÎÂˆX\ÚËšZYÚHÂˆÛÛœÝPÝHX\ÚË™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]KœÚ[ÎÂ‚ˆËÈÔ’UPÐSˆÛ›HÙ[™\˜]HÝ]Ý]›Ý[™\žHYˆHÝXš™XÝÛÛÝ\ˆ\ÈXÝX[HÓÔÑQBˆËÈYˆ\Ù\ˆ\ÈZYY[˜Ú\˜Û[Y[ÙY\[[XYÙH[‹XÜ›ÜY[ˆ™]šY]ÈÛÈ]Ù\È›Ý\Ø\X\‹‚ˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY	‰ˆË›[™ÝHÊHÂˆPÝ™š[Ý[HH	ÈÙ™™™™™‰ÎÂˆPÝ˜™YÚ[”]

NÂˆPÝ›[Ý™UÊÖÌKžÖÌKžJNÂˆ›Üˆ
]HHNÈHË›[™ÝÈJÊÊHÂˆPÝ›[™UÊÖÚWKžÖÚWKžJNÂˆBˆPÝ˜ÛÜÙT]

NÂˆPÝ™š[

NÂˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Øœ\Ú	ÈÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ù\˜\Ù\‰ÊHÂˆYˆ
Ý]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\ÊHÂˆPÝ™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›X\ÚÐØ[˜\Ë
NÂˆH[ÙHÂˆPÝ™š[Ý[HH	ÈÙ™™™™™‰ÎÂˆPÝ™š[™XÝ
Ë
NÂˆBˆH[ÙHÂˆËÈZYY˜]Ú[™Èœ™YZ[™Û\ÜÛÎˆÙY\[ÛÝ\˜ÙH[XYÙHš\ÚX›BˆPÝ™š[Ý[HH	ÈÙ™™™™™‰ÎÂˆPÝ™š[™XÝ
Ë
NÂˆB‚ˆËÈ\HÜ[Û˜[™X]\š[™ÈÈ›\ˆÈX\ÚÂˆÛÛœÝ™X]\ˆHÝ]Ý]Y]Ü”Ý]K™YÙQ™X]\ŽÂˆ]š[˜[X\ÚÈHX\ÚÎÂˆYˆ
™X]\ˆˆ
HÂˆÛÛœÝØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆØ[˜\ËÚYHÎÂˆØ[˜\ËšZYÚHÂˆÛÛœÝÝHØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ™š[\ˆH›\Š	Ù™X]\Ÿ\
XÂˆÝ™˜]Ò[XYÙJX\ÚË
NÂˆš[˜[X\ÚÈHØ[˜\ÎÂˆB‚ˆËÈÛÛ\ÜÙH™\Ý[Ý]Ý]ˆÛÛœÝÝ]Ø[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆÝ]Ø[˜\ËÚYHÎÂˆÝ]Ø[˜\ËšZYÚHÂˆÛÛœÝÝ]ÝHÝ]Ø[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆËÈ˜]ÈÛÝ\˜ÙH[XYÙBˆÝ]Ý™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YË
NÂ‚ˆËÈ\HX\ÚÎˆ\Ý[˜][Û‹Z[ˆÙY\È^[ÈS”ÒQHHÚ]HX\ÚÈ\™XK\›š[™ÈÝ]ÚYH˜[œÜ\™[BˆÝ]Ý™ÛØ˜[ÛÛ\ÜÚ]SÜ\˜][ÛˆHÝ]Ý]Y]Ü”Ý]Kš[™\X\ÚÈÈ	Ù\Ý[˜][Û‹[Ý]	Èˆ	Ù\Ý[˜][Û‹Z[‰ÎÂˆÝ]Ý™˜]Ò[XYÙJš[˜[X\ÚË
NÂˆÝ]Ý™ÛØ˜[ÛÛ\ÜÚ]SÜ\˜][ÛˆH	ÜÛÝ\˜ÙK[Ý™\‰ÎÂ‚ˆ™]\›ˆÝ]Ø[˜\ÎÂŸB‚‹ËÈ[œZ[Y˜XÚÙÜ›Ý[™]HÙ[™\˜]Üˆ
ÛÛ[P]Ø\™HÛHš[™Z[™ÝXš™XÝ
B™[˜Ý[ÛˆÙ[™\˜]R[œZ[Y˜XÚÙÜ›Ý[™Ø[˜\ÊÝ]Ý]Ø[˜\ÊHÂˆYˆ
XÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YÊH™]\›ˆ[ÂˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆÛÛœÝHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂ‚ˆÛÛœÝ™ÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ™ÐØ[˜\ËÚYHÎÂˆ™ÐØ[˜\ËšZYÚHÂˆÛÛœÝ™ÐÝH™ÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆËÈ˜]È˜\ÙH[XYÙH
[Ø^\È[ÝÙÜ˜\XÈ˜XÚÙ›Ü
Bˆ™ÐÝ™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YË
NÂ‚ˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]KœÚ[È×NÂ‚ˆËÈYˆ˜XÚ[™ÈÛYÛÛˆ\ÈHÈÚ[Ë[œZ[ÛYÛÛˆ™YÚ[Û‚ˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY	‰ˆË›[™ÝHÊHÂˆ]Z[–HËX^HZ[–HHX^HHÂˆË™›Ü‘XXÚ
OˆÂˆYˆ
žZ[–
HZ[–HžÂˆYˆ
žˆX^
HX^HžÂˆYˆ
žHZ[–JHZ[–HHžNÂˆYˆ
žHˆX^JHX^HHžNÂˆJNÂ‚ˆÛÛœÝYHNÂˆÛÛœÝ›ÞHX]›X^
X]™›ÛÜŠZ[–HY
JNÂˆÛÛœÝ›ÞHHX]›X^
X]™›ÛÜŠZ[–HHY
JNÂˆÛÛœÝ›ÞÈHX]›Z[ŠÈH›ÞX]˜ÙZ[
X^HZ[–
ÈY
ˆŠJNÂˆÛÛœÝ›ÞHX]›Z[ŠH›ÞKX]˜ÙZ[
X^HHZ[–H
ÈY
ˆŠJNÂ‚ˆÛÛœÝYÈHX]›X^
X]™›ÛÜŠ›ÞÈ
ˆŒJJNÂˆÛÛœÝØ[\SYHX]›X^
›ÞHYÊNÂˆÛÛœÝšYÚÈHX]›X^
X]™›ÛÜŠ›ÞÈ
ˆŒJJNÂˆÛÛœÝØ[\TšYÚHX]›Z[ŠÈHšYÚË›Þ
È›ÞÊNÂ‚ˆÛÛœÝ]ÚØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ]ÚØ[˜\ËÚYH›ÞÎÂˆ]ÚØ[˜\ËšZYÚH›ÞÂˆÛÛœÝÝH]ÚØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆÝ™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YËØ[\SY›ÞKYË›ÞX]˜ÙZ[
›ÞÈ
ˆMJK›Þ
NÂˆÝ™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YËØ[\TšYÚ›ÞKšYÚË›ÞX]™›ÛÜŠ›ÞÈ
ˆJKX]˜ÙZ[
›ÞÈ
ˆMJK›Þ
NÂ‚ˆ™ÐÝœØ]™J
NÂˆ™ÐÝ˜™YÚ[”]

NÂˆ™ÐÝ›[Ý™UÊÖÌKžÖÌKžJNÂˆ›Üˆ
]HHNÈHË›[™ÝÈJÊÊHÂˆ™ÐÝ›[™UÊÖÚWKžÖÚWKžJNÂˆBˆ™ÐÝ˜ÛÜÙT]

NÂˆ™ÐÝ˜Û\

NÂ‚ˆ™ÐÝ™š[\ˆH	Ø›\ŠK\
IÎÂˆ™ÐÝ™˜]Ò[XYÙJ]ÚØ[˜\Ë›Þ›ÞK›ÞË›Þ
NÂˆ™ÐÝ™š[\ˆH	Û›Û™IÎÂˆ™ÐÝœ™\ÝÜ™J
NÂ‚ˆ™]\›ˆ™ÐØ[˜\ÎÂˆB‚ˆËÈYˆRHÝ]Ý]È[HX\ÚÈØ\È\ÙY
K™ËˆX\ÚÐØ[˜\È\ÈÚ[ÝY]HÜˆZÙ\ˆ™\Ù]
BˆÛÛœÝ\ÒZÙ\ˆH
Ý]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›	‰ˆÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›š[˜ÛY\Ê	ÚZÙ\‰ÊJNÂˆYˆ
\ÒZÙ\ŠHÂˆËÈ›Üˆ™\Ù]ZÙ\‹Þ[\Ú\ÈÝ™\›^Hœ›ÛHÛX[ˆ™K\™[™\™Y˜XÚÙ›ÜˆÛÛœÝÛX[™ÈH™]È[XYÙJ
NÂˆÛX[™ËœÜ˜ÈH	ÚZÙ\—Ø˜XÚÙÜ›Ý[™Ú[œZ[Yœ™ÉÎÂˆYˆ
ÛX[™Ë˜ÛÛ\]H	‰ˆÛX[™Ë›˜]\˜[ÚYˆ
HÂˆ™ÐÝ™˜]Ò[XYÙJÛX[™ËË
NÂˆBˆ™]\›ˆ™ÐØ[˜\ÎÂˆB‚ˆËÈÙ[™\šXÈ[œZ[˜[˜XÚÈœ›ÛHÝ]Ý]Ø[˜\È[HX\ÚÂˆYˆ
Ý]Ý]Ø[˜\ÊHÂˆžHÂˆÛÛœÝÐÝHÝ]Ý]Ø[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÛÛœÝÑ]HHÐÝ™Ù][XYÙQ]JË
K™]NÂˆ]Z[–HËX^HZ[–HHX^HHÂˆ]›Ý[™H˜[ÙNÂˆ›Üˆ
]HHÈHÈH
ÏH
HÂˆ›Üˆ
]HÈÎÈ
ÏH
HÂˆYˆ
Ñ]VÊH
ˆÈ
È
H
ˆ
È×HˆÌ
HÂˆ›Ý[™HYNÂˆYˆ
Z[–
HZ[–HÂˆYˆ
ˆX^
HX^HÂˆYˆ
HZ[–JHZ[–HHNÂˆYˆ
HˆX^JHX^HHNÂˆBˆBˆBˆYˆ
›Ý[™
HÂˆÛÛœÝYHŒÂˆÛÛœÝ›ÞHX]›X^
X]™›ÛÜŠZ[–HY
JNÂˆÛÛœÝ›ÞHHX]›X^
X]™›ÛÜŠZ[–HHY
JNÂˆÛÛœÝ›ÞÈHX]›Z[ŠÈH›ÞX]˜ÙZ[
X^HZ[–
ÈY
ˆŠJNÂˆÛÛœÝ›ÞHX]›Z[ŠH›ÞKX]˜ÙZ[
X^HHZ[–H
ÈY
ˆŠJNÂ‚ˆÛÛœÝYÈHX]›X^
L‹X]™›ÛÜŠ›ÞÈ
ˆŒJJNÂˆÛÛœÝØ[\SYHX]›X^
›ÞHYÊNÂˆÛÛœÝšYÚÈHX]›X^
L‹X]™›ÛÜŠ›ÞÈ
ˆŒJJNÂˆÛÛœÝØ[\TšYÚHX]›Z[ŠÈHšYÚË›Þ
È›ÞÊNÂ‚ˆÛÛœÝ]ÚØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ]ÚØ[˜\ËÚYH›ÞÎÂˆ]ÚØ[˜\ËšZYÚH›ÞÂˆÛÛœÝÝH]ÚØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YËØ[\SY›ÞKYË›ÞX]˜ÙZ[
›ÞÈ
ˆMJK›Þ
NÂˆÝ™˜]Ò[XYÙJÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YËØ[\TšYÚ›ÞKšYÚË›ÞX]™›ÛÜŠ›ÞÈ
ˆJKX]˜ÙZ[
›ÞÈ
ˆMJK›Þ
NÂ‚ˆ™ÐÝœØ]™J
NÂˆ™ÐÝ™š[\ˆH	Ø›\ŠK\
IÎÂˆ™ÐÝ™˜]Ò[XYÙJ]ÚØ[˜\Ë›Þ›ÞK›ÞË›Þ
NÂˆ™ÐÝ™š[\ˆH	Û›Û™IÎÂˆ™ÐÝœ™\ÝÜ™J
NÂˆBˆHØ]Ú
JHßBˆB‚ˆ™]\›ˆ™ÐØ[˜\ÎÂŸB‚™[˜Ý[Ûˆ\]PÝ]Ý]]™T™]šY]ÜÊ
HÂˆÛÛœÝÝ]Ý]Ø[˜\ÈHÙ[™\˜]T™\Ý[Ý]Ý]Ø[˜\Ê
NÂˆÛÛœÝ[X‘™ÈHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\™]šY]ËY™Ë][X‰ÊNÂˆYˆ
[X‘™È	‰ˆÝ]Ý]Ø[˜\ÊHÂˆ[X‘™ËœÜ˜ÈHÝ]Ý]Ø[˜\ËÑ]UT“

NÂˆB‚ˆÛÛœÝ[X™ÈHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\™]šY]ËX™Ë][X‰ÊNÂˆYˆ
[X™È	‰ˆÝ]Ý]Ø[˜\ÊHÂˆÛÛœÝ™ÐØ[˜\ÈHÙ[™\˜]R[œZ[Y˜XÚÙÜ›Ý[™Ø[˜\ÊÝ]Ý]Ø[˜\ÊNÂˆYˆ
™ÐØ[˜\ÊH[X™ËœÜ˜ÈH™ÐØ[˜\ËÑ]UT“

NÂˆBŸB‚‹ËÈÛÛ™\ØÜ™Y[ˆ[Ý\ÙHÛÛÜ™[˜]\È[È[XYÙHÛÛÜ™[˜]\Â™[˜Ý[ÛˆÙ][XYÙPÛÛÜ™Ñœ›ÛS[Ý\ÙQ]™[
JHÂˆÛÛœÝ˜\ÙPØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]X˜\ÙKXØ[˜\ÉÊNÂˆYˆ
X˜\ÙPØ[˜\ÊH™]\›ˆ[ÂˆÛÛœÝ™XÝH˜\ÙPØ[˜\Ë™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝØÜ™Y[–HK˜ÛY[H™XÝ›YÂˆÛÛœÝØÜ™Y[–HHK˜ÛY[HH™XÝÜÂˆÛÛœÝØØ[HH™XÝÚYÈÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆYˆ
\ØØ[HØØ[HH
H™]\›ˆ[Â‚ˆ™]\›ˆÂˆˆX]œ›Ý[™
ØÜ™Y[–ÈØØ[JKˆNˆX]œ›Ý[™
ØÜ™Y[–HÈØØ[JBˆNÂŸB‚›]Ý]Ý]\Ý[™\œÒ[š]X[^™YH˜[ÙNÂ™[˜Ý[Ûˆ[š]Ý]Ý]Y]Ü“\Ý[™\œÓÛ˜ÙJ
HÂˆYˆ
Ý]Ý]\Ý[™\œÒ[š]X[^™Y
H™]\›ŽÂˆÝ]Ý]\Ý[™\œÒ[š]X[^™YHYNÂ‚ˆÛÛœÝÛÛZ[™\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]XØ[˜\Ë\ØÜ›ÛXÛÛZ[™\‰ÊNÂ‚ˆËÈ”‘QRS‘TÔÓÎˆ[Ý\ÙYÝÛˆÝ\Èœ™YZ[™˜YÈ˜XÙBˆÛÛZ[™\Ë˜Y]™[\Ý[™\Š	Û[Ý\ÙYÝÛ‰Ë
JHOˆÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ŠH™]\›ŽÂˆÛÛœÝÛÛÜ™ÈHÙ][XYÙPÛÛÜ™Ñœ›ÛS[Ý\ÙQ]™[
JNÂˆYˆ
XÛÛÜ™ÊH™]\›ŽÂ‚ˆ\ÚÝ]Ý]\ÝÜžTÝ]J
NÂˆYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ü™XÝ[™ÛIÈÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ù[\ÙIÊHÂˆÝ]Ý]Y]Ü”Ý]KœÚ\TÝ\HÛÛÜ™ÎÂˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜]Ú[™ÔÚ\HHYNÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈH×NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYH˜[ÙNÂˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ùœ™YZ[™	ÊHÂˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜YÙÚ[™Ñœ™YZ[™HYNÂˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]KœÚ[ÎÂˆËÈYˆÚ\HØ\È™]š[Ý\ÛHÛÜÙYH™]È˜YÈÝ\Èœ™\ÚÚ\BˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY\ÈË›[™ÝOOH
HÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈHØÛÛÜ™×NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYH˜[ÙNÂˆH[ÙHÂˆËÈÙX[[\ÜÈÛÛ[X][ÛŽˆ™\Ý[YHY[™ÈÚ[ÈÈ^\Ý[™ÈÜ[ˆÛÛÝ\ˆBˆËœ\Ú
ÛÛÜ™ÊNÂˆBˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Øœ\Ú	ÈÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ù\˜\Ù\‰ÊHÂˆÝ]Ý]Y]Ü”Ý]Kš\ÔZ[[™ÈHYNÂˆÝ]Ý]Y]Ü”Ý]K›\ÝZ[HÛÛÜ™ËžÂˆÝ]Ý]Y]Ü”Ý]K›\ÝZ[HHÛÛÜ™ËžNÂ‚ˆÛÛœÝPÝHÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝÂˆYˆ
PÝ
HÂˆPÝ™š[Ý[HHÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Øœ\Ú	ÈÈ	ÈÙ™™™™™‰Èˆ	ÈÌ	ÎÂˆPÝ˜™YÚ[”]

NÂˆPÝ˜\˜ÊÛÛÜ™ËžÛÛÜ™ËžKÝ]Ý]Y]Ü”Ý]K˜œ\ÚÚ^™HÈ‹X]”H
ˆŠNÂˆPÝ™š[

NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆBˆJNÂ‚ˆËÈ”‘QRS‘TÔÓÈ	ˆ•P‘T‹PS‘ˆ[Ý\Ù[[Ý™H[™\ÈÛ[ÛÝÝ\™H˜YÈÜˆX˜™\ˆ˜[™ˆÛÛZ[™\Ë˜Y]™[\Ý[™\Š	Û[Ý\Ù[[Ý™IË
JHOˆÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ŠH™]\›ŽÂˆÛÛœÝÛÛÜ™ÈHÙ][XYÙPÛÛÜ™Ñœ›ÛS[Ý\ÙQ]™[
JNÂˆYˆ
XÛÛÜ™ÊH™]\›ŽÂ‚ˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\Ñ˜]Ú[™ÔÚ\H	‰ˆÝ]Ý]Y]Ü”Ý]KœÚ\TÝ\
HÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈHZ[Ý]Ý]Ú\PÛÛÝ\ŠÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛÝ]Ý]Y]Ü”Ý]KœÚ\TÝ\ÛÛÜ™ÊNÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHÝ]Ý]Y]Ü”Ý]KœÚ[Ë›[™ÝHÎÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ùœ™YZ[™	È	‰ˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜YÙÚ[™Ñœ™YZ[™	‰ˆXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY
HÂˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]KœÚ[ÎÂˆÛÛœÝ\ÝHÖÜË›[™ÝHWNÂˆÛÛœÝ\Ýœ›ÛS\ÝHX]š\Ý
ÛÛÜ™ËžH\ÝžÛÛÜ™ËžHH\ÝžJNÂ‚ˆËÈÚXÚÈYˆ\Ù\ˆ\ÈÚ\˜ÛY[HØ^H˜XÚÈÈHÝ\[˜ÚÜˆÚ[
Û˜\]ËXÛÜÙJBˆYˆ
Ë›[™ÝH
HÂˆÛÛœÝÝ\HÖÌNÂˆÛÛœÝ\Ýœ›ÛTÝ\HX]š\Ý
ÛÛÜ™ËžHÝ\žÛÛÜ™ËžHHÝ\žJNÂˆÛÛœÝÛ˜\˜Y]\ÈHMÈX]›X^
Ý]Ý]Y]Ü”Ý]Kž›ÛÛK
NÂˆYˆ
\Ýœ›ÛTÝ\HÛ˜\˜Y]\ÊHÂˆËÈ]]ÛX]XØ[HÙX[Ú\HÚ[ˆÛÜ[™È˜XÚÈÛÈÝ\™XXÛÛˆBˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHYNÂˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜YÙÚ[™Ñœ™YZ[™H˜[ÙNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆ™]\›ŽÂˆBˆB‚ˆËÈ\[™Ú[ÈÛ[ÛÝBˆYˆ
\Ýœ›ÛS\ÝH‹JHÂˆËœ\Ú
ÛÛÜ™ÊNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆBˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Û\ÜÛÉÈ	‰ˆXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY	‰ˆÝ]Ý]Y]Ü”Ý]KœÚ[Ë›[™Ýˆ
HÂˆÝ]Ý]Y]Ü”Ý]K›[Ý\ÙTÜÈHÛÛÜ™ÎÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆH[ÙHYˆ
Ý]Ý]Y]Ü”Ý]Kš\ÔZ[[™È	‰ˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ
HÂˆÛÛœÝPÝHÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝÂˆPÝœØ]™J
NÂˆPÝ›[™PØ\H	Ü›Ý[™	ÎÂˆPÝ›[™R›Ú[ˆH	Ü›Ý[™	ÎÂˆPÝ›[™UÚYHÝ]Ý]Y]Ü”Ý]K˜œ\ÚÚ^™NÂˆPÝœÝ›ÚÙTÝ[HHÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Øœ\Ú	ÈÈ	ÈÙ™™™™™‰Èˆ	ÈÌ	ÎÂˆPÝ˜™YÚ[”]

NÂˆPÝ›[Ý™UÊÝ]Ý]Y]Ü”Ý]K›\ÝZ[Ý]Ý]Y]Ü”Ý]K›\ÝZ[JNÂˆPÝ›[™UÊÛÛÜ™ËžÛÛÜ™ËžJNÂˆPÝœÝ›ÚÙJ
NÂˆPÝœ™\ÝÜ™J
NÂ‚ˆÝ]Ý]Y]Ü”Ý]K›\ÝZ[HÛÛÜ™ËžÂˆÝ]Ý]Y]Ü”Ý]K›\ÝZ[HHÛÛÜ™ËžNÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆJNÂ‚ˆËÈ”‘QRS‘TÔÓÎˆ[Ý\Ù]\YÈ[Ý\ÙHÒUÕU™[X]\™[HÛÜÚ[™ÈÜˆÝ][™ÈHÝXš™XÝBˆÚ[™ÝË˜Y]™[\Ý[™\Š	Û[Ý\Ù]\	Ë

HOˆÂˆYˆ
Ý]Ý]Y]Ü”Ý]Kš\Ñ˜]Ú[™ÔÚ\JHÂˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜]Ú[™ÔÚ\HH˜[ÙNÂˆÝ]Ý]Y]Ü”Ý]KœÚ\TÝ\H[Âˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Ùœ™YZ[™	È	‰ˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜YÙÚ[™Ñœ™YZ[™
HÂˆÝ]Ý]Y]Ü”Ý]Kš\Ñ˜YÙÚ[™Ñœ™YZ[™H˜[ÙNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆBˆÝ]Ý]Y]Ü”Ý]Kš\ÔZ[[™ÈH˜[ÙNÂˆJNÂ‚ˆËÈÛXÚÈ[™\ˆ›Üˆœ™YZ[™[™ÛYÛÛˆ\ÜÛÂˆÛÛZ[™\Ë˜Y]™[\Ý[™\Š	ØÛXÚÉË
JHOˆÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ˆÝ]Ý]Y]Ü”Ý]Kš\Ô[›š[™ÊH™]\›ŽÂˆÛÛœÝÛÛÜ™ÈHÙ][XYÙPÛÛÜ™Ñœ›ÛS[Ý\ÙQ]™[
JNÂˆYˆ
XÛÛÜ™ÊH™]\›ŽÂˆÛÛœÝÈHÝ]Ý]Y]Ü”Ý]KœÚ[ÎÂ‚ˆËÈ[ˆ›Ý[Ù\ËÛXÚÚ[™ÈÛˆÜˆ™X\ˆHÝ\[™È[˜ÚÜˆÙX[ÈHÛÛÝ\‚ˆYˆ
È	‰ˆË›[™ÝHÈ	‰ˆXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY
HÂˆÛÛœÝÝ\HÖÌNÂˆÛÛœÝ\ÝHX]š\Ý
ÛÛÜ™ËžHÝ\žÛÛÜ™ËžHHÝ\žJNÂˆÛÛœÝÛ˜\™\ÚÛHMˆÈX]›X^
Ý]Ý]Y]Ü”Ý]Kž›ÛÛK
NÂˆYˆ
\ÝHÛ˜\™\ÚÛ
HÂˆ\ÚÝ]Ý]\ÝÜžTÝ]J
NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHYNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆ™]\›ŽÂˆBˆB‚ˆYˆ
Ý]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛOOH	Û\ÜÛÉÈ	‰ˆXÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙY
HÂˆ\ÚÝ]Ý]\ÝÜžTÝ]J
NÂˆËœ\Ú
ÛÛÜ™ÊNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆYˆ
Ë›[™ÝHÊH\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆJNÂ‚ˆËÈÝX›HÛXÚÈÜˆÝX›H\ˆ[œÝ[HÙX[ËØÛÜÙ\ÈHXÝ]™HÚ\BˆÛÛZ[™\Ë˜Y]™[\Ý[™\Š	Ù›ÛXÚÉË
JHOˆÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ŠH™]\›ŽÂˆYˆ
Ý]Ý]Y]Ü”Ý]KœÚ[È	‰ˆÝ]Ý]Y]Ü”Ý]KœÚ[Ë›[™ÝHÊHÂˆ\ÚÝ]Ý]\ÝÜžTÝ]J
NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHYNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆJNÂ‚ˆËÈÙ^X›Ø\™ÚÜÝ]ÎˆÝ›
Öˆ
[™ÊH[™Ý›
ÖHÈÝ›
ÔÚY
Öˆ
™YÊBˆÚ[™ÝË˜Y]™[\Ý[™\Š	ÚÙ^YÝÛ‰Ë
JHOˆÂˆYˆ
XÝ]Ý]Y]Ü”Ý]Kš\ÓÜ[ŠH™]\›ŽÂˆÛÛœÝ\ÐÝ›HK˜Ý›Ù^HK›Y]RÙ^NÂˆYˆ
\ÐÝ›	‰ˆKšÙ^KÓÝÙ\Ø\ÙJ
HOOH	Þ‰ÊHÂˆKœ™]™[Y˜][

NÂˆYˆ
KœÚYÙ^JHÂˆ^XÝ]PÝ]Ý]™YÊ
NÂˆH[ÙHÂˆ^XÝ]PÝ]Ý][™Ê
NÂˆBˆH[ÙHYˆ
\ÐÝ›	‰ˆKšÙ^KÓÝÙ\Ø\ÙJ
HOOH	ÞIÊHÂˆKœ™]™[Y˜][

NÂˆ^XÝ]PÝ]Ý]™YÊ
NÂˆBˆJNÂ‚ˆËÈ[™ÈXÝ[Ûˆ\Ý[™\œÈ
XY\ˆ	ˆ[™[ÊBˆÉØ‹XÝ]Ý]ZXY\‹][™ÉË	Ø‹XÝ]Ý]\[™[][™ÉË	Ø‹XÝ]Ý]][™Ë\Ú[	×K™›Ü‘XXÚ
YOˆÂˆØÝ[Y[™Ù][[Y[žRY
Y
OË˜Y]™[\Ý[™\Š	ØÛXÚÉË^XÝ]PÝ]Ý][™ÊNÂˆJNÂ‚ˆËÈ™YÈXÝ[Ûˆ\Ý[™\œÈ
XY\ˆ	ˆ[™[ÊBˆÉØ‹XÝ]Ý]ZXY\‹\™YÉË	Ø‹XÝ]Ý]\[™[\™YÉ×K™›Ü‘XXÚ
YOˆÂˆØÝ[Y[™Ù][[Y[žRY
Y
OË˜Y]™[\Ý[™\Š	ØÛXÚÉË^XÝ]PÝ]Ý]™YÊNÂˆJNÂ‚ˆËÈÛÜÙHÚ\H]Û‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]XÛÜÙK\ÛIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
Ý]Ý]Y]Ü”Ý]KœÚ[Ë›[™ÝHÊHÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHYNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆBˆJNÂ‚ˆËÈ™\Ù][Ú[È]Û‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]XÛX\‹X[	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈH×NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYH˜[ÙNÂˆÝ]Ý]Y]Ü”Ý]K›[Ý\ÙTÜÈH[ÂˆYˆ
Ý]Ý]Y]Ü”Ý]K›X\ÚÐÝ
HÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™š[Ý[HH	ÈÌ	ÎÂˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ™š[™XÝ
Ý]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚ
NÂˆBˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆJNÂ‚ˆËÈÛÛ]ÛœÎˆœ™YZ[™ÈÛYÛÛˆ\ÜÛÈÈœ\ÚÈ\˜\Ù\‚ˆÛÛœÝ‘œ™YZ[™HØÝ[Y[™Ù][[Y[žRY
	Ø‹]ÛÛ[[ÙKYœ™YZ[™	ÊNÂˆÛÛœÝ“\ÜÛÈHØÝ[Y[™Ù][[Y[žRY
	Ø‹]ÛÛ[[ÙK[\ÜÛÉÊNÂˆÛÛœÝ”™XÝ[™ÛHHØÝ[Y[™Ù][[Y[žRY
	Ø‹]ÛÛ[[ÙK\™XÝ[™ÛIÊNÂˆÛÛœÝ‘[\ÙHHØÝ[Y[™Ù][[Y[žRY
	Ø‹]ÛÛ[[ÙKY[\ÙIÊNÂˆÛÛœÝœ\ÚHØÝ[Y[™Ù][[Y[žRY
	Ø‹]ÛÛ[[ÙKXœ\Ú	ÊNÂˆÛÛœÝ‘\˜\Ù\ˆHØÝ[Y[™Ù][[Y[žRY
	Ø‹]ÛÛ[[ÙKY\˜\Ù\‰ÊNÂ‚ˆÚ[™ÝËœÙ]Ý]Ý]XÝ]™UÛÛH[˜Ý[ÛŠ[ÙJHÂˆÛÛœÝ[ÝÙY[Ù\ÈHÉÙœ™YZ[™	Ë	Û\ÜÛÉË	Ü™XÝ[™ÛIË	Ù[\ÙIË	Øœ\Ú	Ë	Ù\˜\Ù\‰×NÂˆÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛH[ÝÙY[Ù\Ëš[˜ÛY\Ê[ÙJHÈ[ÙHˆ	Ùœ™YZ[™	ÎÂˆØ‘œ™YZ[™“\ÜÛË”™XÝ[™ÛK‘[\ÙKœ\Ú‘\˜\Ù\—K™›Ü‘XXÚ
ˆOˆÂˆYˆ
XŠH™]\›ŽÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H	Ý˜[œÜ\™[	ÎÂˆ‹œÝ[K˜ÛÛÜˆH	ÈÎMLØŽ	ÎÂˆ‹œÝ[K˜›Ü™\ÛÛÜˆH	Ü™Ø˜JMKMKMKŒ
IÎÂˆJNÂˆÛÛœÝXÝ]™HHÂˆœ™YZ[™ˆ‘œ™YZ[™ˆ\ÜÛÎˆ“\ÜÛËˆ™XÝ[™ÛNˆ”™XÝ[™ÛKˆ[\ÙNˆ‘[\ÙKˆœ\Úˆœ\Úˆ\˜\Ù\Žˆ‘\˜\Ù\‚ˆVØÝ]Ý]Y]Ü”Ý]K˜XÝ]™UÛÛNÂˆYˆ
XÝ]™JHÂˆXÝ]™KœÝ[K˜˜XÚÙÜ›Ý[™H	Ü™Ø˜JM‹NKŒMJIÎÂˆXÝ]™KœÝ[K˜ÛÛÜˆH	ÈÌÎ™Ž	ÎÂˆXÝ]™KœÝ[K˜›Ü™\ÛÛÜˆH	Ü™Ø˜JM‹NK
IÎÂˆBˆNÂ‚ˆ‘œ™YZ[™Ë˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ]Ý]Ý]XÝ]™UÛÛ
	Ùœ™YZ[™	ÊJNÂˆ“\ÜÛÏË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ]Ý]Ý]XÝ]™UÛÛ
	Û\ÜÛÉÊJNÂˆ”™XÝ[™ÛOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ]Ý]Ý]XÝ]™UÛÛ
	Ü™XÝ[™ÛIÊJNÂˆ‘[\ÙOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ]Ý]Ý]XÝ]™UÛÛ
	Ù[\ÙIÊJNÂˆœ\ÚË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ]Ý]Ý]XÝ]™UÛÛ
	Øœ\Ú	ÊJNÂˆ‘\˜\Ù\Ë˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÙ]Ý]Ý]XÝ]™UÛÛ
	Ù\˜\Ù\‰ÊJNÂ‚ˆËÈœ\ÚÚ^™HÛY\‚ˆÛÛœÝÛY\œ\ÚHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\ÛY\‹Xœ\Ú\Ú^™IÊNÂˆÛY\œ\ÚË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÝ]Ý]Y]Ü”Ý]K˜œ\ÚÚ^™HH\œÙR[
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]˜[Xœ\Ú\Ú^™IÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ØÝ]Ý]Y]Ü”Ý]K˜œ\ÚÚ^™_HÂˆJNÂ‚ˆËÈYÙH™X]\ˆÛY\‚ˆÛÛœÝÛY\‘™X]\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\ÛY\‹Y™X]\‰ÊNÂˆÛY\‘™X]\Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÝ]Ý]Y]Ü”Ý]K™YÙQ™X]\ˆH\œÙQ›Ø]
K\™Ù]˜[YJNÂˆÛÛœÝ˜[HØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]˜[Y™X]\‰ÊNÂˆYˆ
˜[
H˜[^ÛÛ[H	ØÝ]Ý]Y]Ü”Ý]K™YÙQ™X]\‹Ñš^Y
J_HÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆJNÂ‚ˆËÈ[™\X\ÚÈÙÙÛBˆÛÛœÝÙÙÛR[™\HØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÙÙÛKZ[™\	ÊNÂˆÙÙÛR[™\Ë˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÝ]Ý]Y]Ü”Ý]Kš[™\X\ÚÈHK\™Ù]˜ÚXÚÙYÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆJNÂ‚ˆËÈL˜LHUUÈRHÕUÕUS‘ÒS‘H
[œÝ[YÙKSX][™È	ˆ›Ý[™\žH^˜XÝ[ÛŠBˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]XZKX]]ÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
XÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[[YÈXÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚY
H™]\›ŽÂˆÚÝÕ^[Z[™Ð[\
	ÐRH™]\˜[›Ý[™\žH^˜XÝ[Ûˆ[›š[™Ë‹‹‰Ë	Ú[™›ÉÊNÂˆ\ÚÝ]Ý]\ÝÜžTÝ]J
NÂ‚ˆËÈYˆ\Ù\ˆ\È˜XÚ[™È™\Ù]ZÙ\‹ØYÛX[ˆX\Ý\ˆ[HX]H[œÝ[BˆÛÛœÝ\ÒZÙ\ˆH
Ý]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›	‰ˆÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›š[˜ÛY\Ê	ÚZÙ\‰ÊJNÂˆYˆ
\ÒZÙ\ŠHÂˆÛÛœÝÛX[’ZÙ\ˆH™]È[XYÙJ
NÂˆÛX[’ZÙ\‹›Û›ØYH

HOˆÂˆÛÛœÝ[\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ[\ËÚYHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÂˆ[\ËšZYÚHÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚÂˆÛÛœÝÝH[\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÝ™˜]Ò[XYÙJÛX[’ZÙ\‹[\ËÚY[\ËšZYÚ
NÂˆÛÛœÝ]HHÝ™Ù][XYÙQ]J[\ËÚY[\ËšZYÚ
K™]NÂˆˆËÈ˜[œÙ™\ˆ[HÈX\ÚÐØ[˜\ÂˆÛÛœÝQ]HHÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ˜Ü™X]R[XYÙQ]J[\ËÚY[\ËšZYÚ
NÂˆ›Üˆ
]HHÈH]K›[™ÝÈH
ÏH
HÂˆÛÛœÝ[HH]VÚH
È×NÂˆQ]K™]VÚWHHMNÂˆQ]K™]VÚH
ÈWHHMNÂˆQ]K™]VÚH
È—HHMNÂˆQ]K™]VÚH
È×HH[HˆŒÈMHˆÂˆBˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝœ][XYÙQ]JQ]K
NÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈH×NÈËÈÛX\ˆX[X[ÛYÛÛ‚ˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHYNÂˆÝ]Ý]Y]Ü”Ý]K™YÙQ™X]\ˆHŒÂˆÛÛœÝÑ™X]\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]\ÛY\‹Y™X]\‰ÊNÂˆÛÛœÝ‘™X]\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]˜[Y™X]\‰ÊNÂˆYˆ
Ñ™X]\ŠHÑ™X]\‹˜[YHHŒÂˆYˆ
‘™X]\ŠH‘™X]\‹^ÛÛ[H	ÌŒ	ÎÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆÚÝÕ^[Z[™Ð[\
	ÐRHÝ]Ý]\YYÚ]ÛX[ˆÝX‹\^[YÙ\ÈIË	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆNÂˆÛX[’ZÙ\‹œÜ˜ÈH	ÚZÙ\—ØÝ]Ý]œ™ÉÎÂˆ™]\›ŽÂˆB‚ˆËÈÙ[™\šXÈ]]ËTÙYÛY[][Ûˆ›Üˆ[žH\Ù\‹]\ØYY[XYÙBˆÙ[™\˜]PÝ]Ý]Ø[˜\Ñ›Ü•\›
Ý]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›
ZPØ[˜\ÊHOˆÂˆYˆ
ZPØ[˜\È	‰ˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ
HÂˆÛÛœÝPÝHZPØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆÛÛœÝQ]HHPÝ™Ù][XYÙQ]JÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚ
K™]NÂˆÛÛœÝQ]HHÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝ˜Ü™X]R[XYÙQ]JÝ]Ý]Y]Ü”Ý]K›˜]\˜[ÚYÝ]Ý]Y]Ü”Ý]K›˜]\˜[ZYÚ
NÂˆ›Üˆ
]HHÈHQ]K›[™ÝÈH
ÏH
HÂˆÛÛœÝ[HHQ]VÚH
È×NÂˆQ]K™]VÚWHHMNÂˆQ]K™]VÚH
ÈWHHMNÂˆQ]K™]VÚH
È—HHMNÂˆQ]K™]VÚH
È×HH[HˆHÈMHˆÂˆBˆÝ]Ý]Y]Ü”Ý]K›X\ÚÐÝœ][XYÙQ]JQ]K
NÂˆÝ]Ý]Y]Ü”Ý]KœÚ[ÈH×NÂˆÝ]Ý]Y]Ü”Ý]Kš\ÐÛÜÙYHYNÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆ\]PÝ]Ý]]™T™]šY]ÜÊ
NÂˆÚÝÕ^[Z[™Ð[\
	ÐRHÝXš™XÝÝ]Ý]^˜XÝYÝXØÙ\ÜÙ[HIË	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆBˆJNÂˆJNÂ‚ˆËÈ›ÛÛHÛÛ›ÛÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]^›ÛÛKZ[‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÝ]Ý]Y]Ü”Ý]Kž›ÛÛHHX]›Z[ŠËKÝ]Ý]Y]Ü”Ý]Kž›ÛÛH
ˆKŒJNÂˆ\PÝ]Ý]›ÛÛU˜[œÙ›Ü›J
NÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]^›ÛÛK[Ý]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÝ]Ý]Y]Ü”Ý]Kž›ÛÛHHX]›X^
ŒMKÝ]Ý]Y]Ü”Ý]Kž›ÛÛH
ˆŽ
NÂˆ\PÝ]Ý]›ÛÛU˜[œÙ›Ü›J
NÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]^›ÛÛK\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆš]Ý]Ý]Ø[˜\Ö›ÛÛJ
NÂˆ™Y˜]ÐÝ]Ý]Ø[˜\Ê
NÂˆJNÂ‚ˆËÈ˜XÚÙÜ›Ý[™\Ü^H[Ù\È
ÚXÚÙ\˜›Ø\™\šËYÚXžHX\ÚÊBˆÛÛœÝ™ÕÜ˜\\ˆHØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]XØ[˜\Ë]Ü˜\\‰ÊNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]X™ËXÚXÚÙ\‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
™ÕÜ˜\\ŠHÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH	Û[™X\‹YÜ˜YY[
YYËÌNXÌˆIK˜[œÜ\™[IJK[™X\‹YÜ˜YY[
MYYËÌNXÌˆIK˜[œÜ\™[IJK[™X\‹YÜ˜YY[
YYË˜[œÜ\™[ÍIKÌNXÌˆÍIJK[™X\‹YÜ˜YY[
MYYË˜[œÜ\™[ÍIKÌNXÌˆÍIJIÎÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™ÛÛÜˆH	ÈÌŒLMÉÎÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]X™ËX›XÚÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
™ÕÜ˜\\ŠHÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH	Û›Û™IÎÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™ÛÛÜˆH	ÈÌ	ÎÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]X™Ë]Ú]IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
™ÕÜ˜\\ŠHÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH	Û›Û™IÎÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™ÛÛÜˆH	ÈÙ™™™™™‰ÎÂˆBˆJNÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]X™Ë[X\ÚÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
™ÕÜ˜\\ŠHÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™[XYÙHH	Û›Û™IÎÂˆ™ÕÜ˜\\‹œÝ[K˜˜XÚÙÜ›Ý[™ÛÛÜˆH	ÈÙLLY	ÎÂˆBˆJNÂ‚ˆËÈØØ[[XYÙH\ØY[œÚYH˜XÚ[™ÈY]Ü‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÛÛ]\ØYZ[XYÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\È	‰ˆK\™Ù]™š[\ÖÌNÂˆYˆ
š[JHÂˆÛÛœÝ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆØYÝ]Ý][XYÙJ\›
NÂˆBˆJNÂ‚ˆËÈ™\Ù]ØYZÙ\‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý][ØYZZÙ\‹\™\Ù]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆØYÝ]Ý][XYÙJ	ÚZÙ\—Ü\˜[^Ü™Y™\™[˜ÙKœ™ÉÊNÂˆJNÂ‚ˆËÈÛÜÙHY]Üˆ]Û‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]YY]Ü‹XÛÜÙIÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉËÛÜÙPÝ]Ý]˜XÙQY]ÜŠNÂ‚ˆËÈ\HÝ]Ý]ÈØÙ[™H
Ø]™H]ÛŠBˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÝ]Ý]YY]Ü‹\Ø]™IÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝÝ]Ý]Ø[˜\ÈHÙ[™\˜]T™\Ý[Ý]Ý]Ø[˜\Ê
NÂˆYˆ
XÝ]Ý]Ø[˜\ÊHÂˆÚÝÕ^[Z[™Ð[\
	ÔX\ÙH˜]ÈHÝ]Ý]›Ý[™\žH\›Ý[™[Ý\ˆÝXš™XÝš\œÝIË	Ù\œ›Ü‰ÊNÂˆ™]\›ŽÂˆB‚ˆÛÛœÝÝ]Ý]]U\›HÝ]Ý]Ø[˜\ËÑ]UT“
	Ú[XYÙKÜ™ÉÊNÂˆÛÛœÝ[œZ[Ø[˜\ÈHÙ[™\˜]R[œZ[Y˜XÚÙÜ›Ý[™Ø[˜\ÊÝ]Ý]Ø[˜\ÊNÂˆÛÛœÝ[œZ[]U\›H[œZ[Ø[˜\ÈÈ[œZ[Ø[˜\ËÑ]UT“
	Ú[XYÙKÜ™ÉÊHˆÝ]Ý]Y]Ü”Ý]K›ÜšYÚ[˜[\›Â‚ˆËÈKˆ\]HÝ\ÝÛZ^™\ˆÝ]HÚ[ˆ\ÈY]ÜˆØ\ÈÜ[™Y›ÜˆH[\]IÜÈ›Ü™YÜ›Ý[™\ÜÙ]‚ˆYˆ
Ý]Ý]Y]Ü”Ý]K˜\UÕ[\]HOOH˜[ÙH	‰ˆ\[ÙˆÜÝ\ÝÛZ^™\”Ý]HOOH	Ý[™Yš[™Y	ÊHÂˆÜÝ\ÝÛZ^™\”Ý]K˜Ý]Ý]Ø[˜\ÈHÝ]Ý]Ø[˜\ÎÂˆÜÝ\ÝÛZ^™\”Ý]Kœš[X\žU\›HÝ]Ý]]U\›ÂˆYˆ
ØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÙÙÛKZ[œZ[	ÊOË˜ÚXÚÙY
HÂˆÜÝ\ÝÛZ^™\”Ý]KœÙXÛÛ™\žU\›H[œZ[]U\›ÂˆÛÛœÝ[X”ÙXÈHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[][X‹\ÙXÛÛ™\žIÊNÂˆYˆ
[X”ÙXÊH[X”ÙXËœÜ˜ÈH[œZ[]U\›ÂˆÛÛœÝ›”ÙXÈHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[Yš[[˜[YK\ÙXÛÛ™\žIÊNÂˆYˆ
›”ÙXÊH›”ÙXË^ÛÛ[H	Ú[œZ[YÜØÙ[™WÜ]Kœ™ÉÎÂˆB‚ˆÛÛœÝ[X”š[HHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[][X‹\š[X\žIÊNÂˆYˆ
[X”š[JH[X”š[KœÜ˜ÈHÝ]Ý]]U\›Â‚ˆYˆ
\[Ùˆ™[™\•Ü[\]T™]šY]ÔÝYÙHOOH	Ù[˜Ý[Û‰ÊHÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÈYˆ
\[Ùˆ™\Ý\Ü[\]RÝ™\œšYÙHOOH	Ù[˜Ý[Û‰ÊH™\Ý\Ü[\]RÝ™\œšYÙJ
NÂˆBˆB‚ˆËÈ‹ˆ\]HÜÛÛ™\ˆ\˜[^ÝZ]HÝ]HYˆXÝ]™BˆYˆ
Ý]Ý]Y]Ü”Ý]K˜\UÕ[\]HOOH˜[ÙH	‰ˆ\[ÙˆÜÛÛ™\”\˜[^Ý]HOOH	Ý[™Yš[™Y	ÊHÂˆÜÛÛ™\”\˜[^Ý]K™™ÐÝ]Ý]\›HÝ]Ý]]U\›ÂˆÛÛœÝ[YÑ™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹Z[YËY™ÉÊNÂˆYˆ
[YÑ™ÊH[YÑ™ËœÜ˜ÈHÝ]Ý]]U\›Â‚ˆYˆ
ØÝ[Y[™Ù][[Y[žRY
	ØÝ]Ý]]ÙÙÛKZ[œZ[	ÊOË˜ÚXÚÙY	‰ˆ[œZ[]U\›
HÂˆÜÛÛ™\”\˜[^Ý]K˜™Ô]U\›H[œZ[]U\›ÂˆÛÛœÝ[YÐ™ÈHØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹Z[YËX™ÉÊNÂˆYˆ
[YÐ™ÊH[YÐ™ËœÜ˜ÈH[œZ[]U\›ÂˆBˆYˆ
\[Ùˆ\]TÜÛÛ™\”\˜[^š\ÝX[ÈOOH	Ù[˜Ý[Û‰ÊHÂˆ\]TÜÛÛ™\”\˜[^š\ÝX[Ê
NÂˆBˆB‚ˆËÈËˆš\™HÝ\ÝÛHØ[˜XÚÈYˆ›ÝšYYˆYˆ
\[ÙˆÝ]Ý]Y]Ü”Ý]K›Û”Ø]™PØ[˜XÚÈOOH	Ù[˜Ý[Û‰ÊHÂˆÝ]Ý]Y]Ü”Ý]K›Û”Ø]™PØ[˜XÚÊÂˆÝ]Ý]Ø[˜\ËˆÝ]Ý]]U\›ˆ[œZ[Ø[˜\Ëˆ[œZ[]U\›ˆJNÂˆB‚ˆÛÜÙPÝ]Ý]˜XÙQY]ÜŠ
NÂˆÚÝÕ^[Z[™Ð[\
	ÐÝ]Ý]Ú[ÝY]H˜XÙY[™\YYÛX[›HIË	ÜÝXØÙ\ÜÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆJNÂŸB‚‹ËÈÛÚÈ\—LÌ—Y™Lˆ˜XÙHˆ]ÛœÈ[ˆRB™ØÝ[Y[˜Y]™[\Ý[™\Š	ÑÓPÛÛ[ØYY	Ë

HOˆÂˆ]XÚÝ]Ý]Y]Ü•šYÙÙ\œÊ
NÂŸJNÂ‚™[˜Ý[Ûˆ]XÚÝ]Ý]Y]Ü•šYÙÙ\œÊ
HÂˆËÈKˆ[ˆÝ\ÝÛZ^™\ˆÝXš™XÝ›ÝÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹][[Ù[YY]XÝ]Ý]	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆYˆ
ÜÝ\ÝÛZ^™\”Ý]K˜Ý\œ™[ËšYOOH	ÙØËZYÚYÚ\‹[Ý\K\ÝZ]IÈÜÝ\ÝÛZ^™\”Ý]K˜Ý\œ™[ËšYOOH	ÛXYÛ˜]\Ë[YYXKX\XÛKZYÚYÚ	ÊHÂˆYˆ
\[ÙˆÙÙÛQØÕ^Ù[XÝ[ÛˆOOH	Ù[˜Ý[Û‰ÊHÙÙÛQØÕ^Ù[XÝ[ÛŠ
NÂˆ™]\›ŽÂˆBˆËÈÔ’UPÐSˆ[Ø^\ÈÜ[ˆ˜XÚ[™ÈY]ÜˆÚ]HÜšYÚ[˜[[ÝË“ÕH[™XYK]˜[œÜ\™[Ý]Ý]BˆÛÛœÝXÝ]™U\›HÜÝ\ÝÛZ^™\”Ý]K›ÜšYÚ[˜[ÝÕ\›
ÜÝ\ÝÛZ^™\”Ý]K˜Ý\œ™[ËšYOOH	ÜÜÛÛ™\‹L‹MY\ÝË\\˜[^	ÈÈ	ÚZÙ\—Ü\˜[^Ü™Y™\™[˜ÙKœ™ÉÈˆ
ÜÝ\ÝÛZ^™\”Ý]KœÙXÛÛ™\žU\›ÜÝ\ÝÛZ^™\”Ý]Kœš[X\žU\›
JNÂˆÜ[Ý]Ý]˜XÙQY]ÜŠXÝ]™U\›
NÂˆJNÂ‚ˆËÈ‹ˆ[ˆÜÛÛ™\ˆ\˜[^ÝZ]H[™[BˆØÝ[Y[™Ù][[Y[žRY
	Ø‹\ÜÛÛ™\‹[Ü[‹XÝ]Ý]YY]Ü‰ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝXÝ]™U\›HÜÛÛ™\”\˜[^Ý]K™™ÐÝ]Ý]\›	ÚZÙ\—Ü\˜[^Ü™Y™\™[˜ÙKœ™ÉÎÂˆÜ[Ý]Ý]˜XÙQY]ÜŠXÝ]™U\›
NÂˆJNÂ‚ˆËÈËˆ\ØY™]ÈÝ\ÝÛH[XYÙH\™XÝHœ›ÛHÜÛÛ™\ˆÝZ]BˆØÝ[Y[™Ù][[Y[žRY
	ÜÜÛÛ™\‹]\ØYXÝ\ÝÛKZ[YÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÛÛœÝš[HHK\™Ù]™š[\È	‰ˆK\™Ù]™š[\ÖÌNÂˆYˆ
š[JHÂˆÛÛœÝ\›HT“˜Ü™X]SØš™XÝT“
š[JNÂˆÜ[Ý]Ý]˜XÙQY]ÜŠ\›
NÂˆBˆJNÂŸB‚™[˜Ý[Ûˆ]XÚ[Ù[ØÒYÚYÚ\“\Ý[™\œÊ
HÂˆËÈŠÈY[™Hˆ]Ûˆ\Ý[™\ˆ\È[™Y[ˆÞ[˜ÕÜ[\]QØÒYÚYÚ\•RJ
B‚‚ˆËÈX\šÙ\ˆÝÙY\ÜYYÛY\‚ˆØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\ÛY\‹Z\ÜYY	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H
\œÙQ›Ø]
K\™Ù]˜[YJH
HÈLÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÔÝÙY\ÜYYH˜[ÂˆÛÛœÝˆHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[]˜[Z\ÜYY	ÊNÂˆYˆ
ŠH‹^ÛÛ[H	Ý˜[Ñš^Y
J_\ØÂˆYˆ
ÜÝ\ÝÛZ^™\”Ý]K™ØÒYÚYÚÊHÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÒYÚYÚË™›Ü‘XXÚ
OˆÈ™\˜][ÛˆH˜[ÈJNÂˆBˆJNÂ‚ˆËÈÜ[Û˜[›ØÝ\ÈÙÙÛ\È[ˆ[\]HÝ\ÝÛZ^™\ˆ[Ù[ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[]Ú][Ý]	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÕÚ][Ý]HK\™Ù]˜ÚXÚÙYÂˆYˆ
K\™Ù]˜ÚXÚÙY
HÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÑ\šÛÝ]H˜[ÙNÂˆÛÛœÝHØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[Y\šÛÝ]	ÊNÂˆYˆ

H˜ÚXÚÙYH˜[ÙNÂˆBˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[Y\šÛÝ]	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÑ\šÛÝ]HK\™Ù]˜ÚXÚÙYÂˆYˆ
K\™Ù]˜ÚXÚÙY
HÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÕÚ][Ý]H˜[ÙNÂˆÛÛœÝÈHØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[]Ú][Ý]	ÊNÂˆYˆ
ÊHË˜ÚXÚÙYH˜[ÙNÂˆBˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[\[˜Ú^›ÛÛIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÔ[˜Ú›ÛÛHHK\™Ù]˜ÚXÚÙYÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[[Ý\IÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÓÝ\HHK\™Ù]˜ÚXÚÙYÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆËÈY][Û˜[ÝY[ÈY™™XÝÎˆØ[Y\˜HØÜ›ÛÑ[›Ý[˜ÙHÜR[‹™YXÝ˜\‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[XØ[Y\˜K\ØÜ›Û	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÐØ[Y\˜TØÜ›ÛHK\™Ù]˜ÚXÚÙYÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[YØË][	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÕ[HK\™Ù]˜ÚXÚÙYÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[YØËX›Ý[˜ÙIÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÐ›Ý[˜ÙHHK\™Ù]˜ÚXÚÙYÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	ØÚË][[Ù[YØË\™YXÝ	ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÔ™YXÝHK\™Ù]˜ÚXÚÙYÂˆYˆ
ÜÝ\ÝÛZ^™\”Ý]K™ØÔ™YXÝ
HÂˆÜÝ\ÝÛZ^™\”Ý]KœÙ[XÝYØÕ\™Ù]H	Ü™YXÝ	ÎÂˆÚÝÕ^[Z[™Ð[\
	Ñ›Ü™[œÚXÈ™YXÝ[Ûˆ˜\ˆ[˜X›YˆÛXÚÈ	ˆ˜YÈ[™\ÈÛˆØ[˜\ÈÈ™\Ú^™HÜˆÛXÚÈ[œ™YXÝ	Ë	Ú[™›ÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKL
NÂˆH[ÙHÂˆÜÝ\ÝÛZ^™\”Ý]KœÙ[XÝYØÕ\™Ù]H	ÚYÚYÚ	ÎÂˆBˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆËÈÛÛÜˆÜ˜Y[™Èš[\ˆ›ÜÝÛ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\Ù[XÝYš[\‰ÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÑš[\ˆHK\™Ù]˜[YNÂˆÛÛœÝ˜[š[\“˜[YHHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[]˜[Yš[\‹[˜[YIÊNÂˆYˆ
˜[š[\“˜[YJHÂˆÛÛœÝÙ[ÜHK\™Ù]›Ü[ÛœÖÙK\™Ù]œÙ[XÝY[™^NÂˆYˆ
Ù[Ü
H˜[š[\“˜[YK^ÛÛ[HÙ[Ü^œÜ]
	Ê	ÊVÌKš[J
NÂˆBˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆËÈØØ[HÛY\ˆ
L	HHŒ	JBˆØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\ÛY\‹YØË\ØØ[IÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
HÈLÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÔØØ[HH˜[ÂˆÛÛœÝ”ØØ[HHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[]˜[YØË\ØØ[IÊNÂˆYˆ
”ØØ[JH”ØØ[K^ÛÛ[H	Ü\œÙR[
K\™Ù]˜[YKL
_IXÂˆÛÛœÝ›ÛÛUÜ˜\HØÝ[Y[™Ù][[Y[žRY
	ØÝ\ÝÛZ^™\‹YØË^›ÛÛK]Ü˜\	ÊNÂˆYˆ
›ÛÛUÜ˜\
H›ÛÛUÜ˜\œÝ[K˜[œÙ›Ü›HHØØ[J	Ê˜[
ˆ
ÜÝ\ÝÛZ^™\”Ý]K™ØÔ[˜Ú›ÛÛHÈKŒŽˆKŒ
JKÑš^Y
Ê_JH›Ý]J	ÊÜÝ\ÝÛZ^™\”Ý]K™ØÔ›Ý
KÑš^Y
J_YYÊXÂˆJNÂ‚ˆËÈ›Ý][ÛˆÛY\ˆ
MYYÈÈ
ÍYYÊBˆØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\ÛY\‹YØË\›Ý	ÊOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÔ›ÝH˜[ÂˆÛÛœÝ”›ÝHØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[]˜[YØË\›Ý	ÊNÂˆYˆ
”›Ý
H”›Ý^ÛÛ[H	Ý˜[WLŒÂˆÛÛœÝ›ÛÛUÜ˜\HØÝ[Y[™Ù][[Y[žRY
	ØÝ\ÝÛZ^™\‹YØË^›ÛÛK]Ü˜\	ÊNÂˆYˆ
›ÛÛUÜ˜\
H›ÛÛUÜ˜\œÝ[K˜[œÙ›Ü›HHØØ[J	Ê
ÜÝ\ÝÛZ^™\”Ý]K™ØÔØØ[HKŒ
H
ˆ
ÜÝ\ÝÛZ^™\”Ý]K™ØÔ[˜Ú›ÛÛHÈKŒŽˆKŒ
JKÑš^Y
Ê_JH›Ý]J	Ý˜[Ñš^Y
J_YYÊXÂˆJNÂ‚ˆËÈX\Ú[™ÈÝ\™H›ÜÝÛ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ý[[Ù[\Ù[XÝYØËYX\Ú[™ÉÊOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÜÝ\ÝÛZ^™\”Ý]K™ØÑX\Ú[™ÈHK\™Ù]˜[YNÂˆJNÂŸB‚‹ËÈ[œÝ\™HšYÙÙ\œÈ\™H]XÚY[[YYX][HYˆÓH\È[™XYHØYYšYˆ
ØÝ[Y[œ™XYTÝ]HOOH	ØÛÛ\]IÈØÝ[Y[œ™XYTÝ]HOOH	Ú[\˜XÝ]™IÊHÂˆ]XÚÝ]Ý]Y]Ü•šYÙÙ\œÊ
NÂˆ]XÚ[Ù[ØÒYÚYÚ\“\Ý[™\œÊ
NÂŸH[ÙHÂˆØÝ[Y[˜Y]™[\Ý[™\Š	ÑÓPÛÛ[ØYY	Ë

HOˆÂˆ]XÚÝ]Ý]Y]Ü•šYÙÙ\œÊ
NÂˆ]XÚ[Ù[ØÒYÚYÚ\“\Ý[™\œÊ
NÂˆJNÂŸB‚‚™[˜Ý[Ûˆ\]PÜ™X]Ü•[[Y]žT[

HÂˆËÈÝYÙH[[Y]žHÝ™\›^H™[[Ý™Y›ÜˆHÛX[ˆ™]šY]ÈÝYÙBŸB‚™[˜Ý[ÛˆÞ[˜ÐÜ™X]ÜØ[Xœ˜][Û•RJ
HÂˆÛÛœÝÔÝ]HHÜÝ\ÝÛZ^™\”Ý]NÂˆÛÛœÝÛ›\ˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹X›\‰ÊNÂˆÛÛœÝ›\ˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[X›\‰ÊNÂˆÛÛœÝÝ\›\ˆHÔÝ]K˜Ü™X]Ü›\ˆOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü›\ˆˆŽÂˆYˆ
Û›\ŠHÛ›\‹˜[YHHÝ\›\ŽÂˆYˆ
›\ŠH›\‹^ÛÛ[H	ØÝ\›\Ÿ\Â‚ˆÛÛœÝ\]P›\”™\Ù]]ÛœÈH
˜[
HOˆÂˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹XÜ™X]Ü‹X›\‹\™\Ù]	ÊK™›Ü‘XXÚ
ˆOˆÂˆÛÛœÝ•˜[H\œÙR[
‹™Ù]]šX]J	Ù]KX›\‰ÊKL
NÂˆÛÛœÝ\ÐXÝH•˜[OOH˜[Âˆ‹œÝ[K˜›Ü™\ˆH\ÐXÝÈ	Ì\ÛÛYÌÎ™Ž	Èˆ	Ì\ÛÛY™Ø˜JMKMKMKŒJIÎÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H\ÐXÝÈ	Ü™Ø˜JM‹NKŒMJIÈˆ	Ü™Ø˜JMKMKMKŒÊIÎÂˆ‹œÝ[K˜ÛÛÜˆH\ÐXÝÈ	ÈÙ™™‰Èˆ	ÈØØ™YLIÎÂˆ‹œÝ[K™›ÛÙZYÚH\ÐXÝÈ	ÍÌ	Èˆ	ÍŒ	ÎÂˆJNÂˆNÂˆ\]P›\”™\Ù]]ÛœÊÝ\›\ŠNÂ‚ˆÛÛœÝÛÛÙHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹\ÛÙ™\ÜÉÊNÂˆÛÛœÝ”ÛÙHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[\ÛÙ™\ÜÉÊNÂˆÛÛœÝÛÙ˜[HÔÝ]K˜Ü™X]Ü”ÛÙ™\ÜÈOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü”ÛÙ™\ÜÈˆŽÂˆYˆ
ÛÛÙ
HÛÛÙ˜[YHHÛÙ˜[ÂˆYˆ
”ÛÙ
H”ÛÙ^ÛÛ[H	ÊÛÙ˜[ÈMJKÑš^Y
J_H‹ÜÝÜÂ‚ˆÛÛœÝÛœšYÚHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹XœšYÚ™\ÜÉÊNÂˆÛÛœÝœšYÚHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[XœšYÚ™\ÜÉÊNÂˆYˆ
ÛœšYÚ
HÛœšYÚ˜[YHHÔÝ]K˜Ü™X]ÜœšYÚ™\ÜÈOOH[™Yš[™YÈÔÝ]K˜Ü™X]ÜœšYÚ™\ÜÈˆNÂˆYˆ
œšYÚ
HœšYÚ^ÛÛ[H	ØÔÝ]K˜Ü™X]ÜœšYÚ™\ÜÈOOH[™Yš[™YÈÔÝ]K˜Ü™X]ÜœšYÚ™\ÜÈˆ_IXÂ‚ˆÛÛœÝÛ[HØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹][	ÊNÂˆÛÛœÝ•[HØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[][	ÊNÂˆYˆ
Û[
HÛ[˜[YHHÔÝ]K˜Ü™X]Ü•[OOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü•[ˆNÂˆYˆ
•[
H•[^ÛÛ[H	ØÔÝ]K˜Ü™X]Ü•[OOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü•[ˆ_IXÂ‚ˆÛÛœÝÚÕØ\›HHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]ÙÙÛK]Ø\›KX›ÚÙZ	ÊNÂˆYˆ
ÚÕØ\›JHÚÕØ\›K˜ÚXÚÙYHÔÝ]K˜Ü™X]Ü•Ø\›P›ÚÙZOOH˜[ÙNÂ‚ˆÛÛœÝÛš[HHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹\š[IÊNÂˆÛÛœÝ”š[HHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[\š[IÊNÂˆYˆ
Ûš[JHÛš[K˜[YHHÔÝ]K˜Ü™X]Ü”š[HOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü”š[HˆÍNÂˆYˆ
”š[JH”š[K^ÛÛ[H	ØÔÝ]K˜Ü™X]Ü”š[HOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü”š[HˆÍ_IXÂ‚ˆÛÛœÝÚÑ˜XÙHHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]ÙÙÛKY˜XÙK]˜XÚÉÊNÂˆYˆ
ÚÑ˜XÙJHÚÑ˜XÙK˜ÚXÚÙYHÔÝ]K˜Ü™X]Ü‘˜XÙU˜XÚÈOOH˜[ÙNÂ‚ˆÛÛœÝÛÚÚÙHHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹YYÙKXÚÚÙIÊNÂˆÛÛœÝÚÚÙHHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[YYÙKXÚÚÙIÊNÂˆÛÛœÝÝ\ÚÚÙHHÔÝ]K˜Ü™X]Ü‘YÙPÚÚÙHOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü‘YÙPÚÚÙHˆŽÂˆYˆ
ÛÚÚÙJHÛÚÚÙK˜[YHHÝ\ÚÚÙNÂˆYˆ
ÚÚÙJHÚÚÙK^ÛÛ[H	ØÝ\ÚÚÙ_IXÂ‚ˆÛÛœÝÛXÛÛˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹YXÛÛ[Z[˜]IÊNÂˆÛÛœÝ‘XÛÛˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[YXÛÛ[Z[˜]IÊNÂˆÛÛœÝÝ\‘XÛÛˆHÔÝ]K˜Ü™X]Ü‘XÛÛ[Z[˜]HOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü‘XÛÛ[Z[˜]HˆLŽÂˆYˆ
ÛXÛÛŠHÛXÛÛ‹˜[YHHÝ\‘XÛÛŽÂˆYˆ
‘XÛÛŠH‘XÛÛ‹^ÛÛ[H	ØÝ\‘XÛÛŸIXÂ‚ˆÛÛœÝÛÜš^›ÛˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹ZÜš^›Û‰ÊNÂˆÛÛœÝ’Üš^›ÛˆHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[ZÜš^›Û‰ÊNÂˆÛÛœÝÝ\’Üš^›ÛˆHÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝˆLÂˆYˆ
ÛÜš^›ÛŠHÛÜš^›Û‹˜[YHHÝ\’Üš^›ÛŽÂ‚ˆÛÛœÝ\]V›Û™P]ÛœÕRHH

HOˆÂˆÛÛœÝ[ÙHHÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙH	Ø]]ËYÜ›Ý[™	ÎÂˆÛÛœÝ˜YÙHHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[^›Û™KX˜YÙIÊNÂˆÛÛœÝ]]ÑÜ›Ý[™HØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹^›Û™KX]]ÙÜ›Ý[™	ÊNÂˆÛÛœÝ•Ø[HØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹^›Û™K]Ø[	ÊNÂˆÛÛœÝ‘[HØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹^›Û™KY[	ÊNÂˆÛÛœÝ’Üš^›Û]]ÈHØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹ZÜš^›Û‹X]]ÉÊNÂ‚ˆÂˆØ]]ÑÜ›Ý[™	Ø]]ËYÜ›Ý[™	×KˆØ•Ø[	ÝØ[[Û›I×KˆØ‘[	Ù[Yœ˜[YI×BˆK™›Ü‘XXÚ

Ø‹RYJHOˆÂˆYˆ
XŠH™]\›ŽÂˆÛÛœÝ\ÐXÝH[ÙHOOHRYÂˆ‹œÝ[K˜›Ü™\ˆH\ÐXÝÈ	Ì\ÛÛYÌÎ™Ž	Èˆ	Ì\ÛÛY™Ø˜JMKMKMKŒLŠIÎÂˆ‹œÝ[K˜˜XÚÙÜ›Ý[™H\ÐXÝÈ	Ü™Ø˜JM‹NKŒN
IÈˆ	Ü™Ø˜JMKMKMKŒ
IÎÂˆ‹œÝ[K˜ÛÛÜˆH\ÐXÝÈ	ÈÌÎ™Ž	Èˆ	ÈØØ™YLIÎÂˆ‹œÝ[K™›ÛÙZYÚH\ÐXÝÈ	ÍÌ	Èˆ	ÍŒ	ÎÂˆJNÂ‚ˆYˆ
˜YÙJHÂˆ˜YÙK^ÛÛ[H[ÙHOOH	Ø]]ËYÜ›Ý[™	ÂˆÈ	Ð]]ËQš]›ÝÛIÂˆˆ[ÙHOOH	ÝØ[[Û›IÂˆÈ	Ð˜XÚÈØ[Û›IÂˆˆ	ÌNŒH[œ˜[YIÎÂˆBˆYˆ
’Üš^›ÛŠHÂˆYˆ
[ÙHOOH	Ø]]ËYÜ›Ý[™	ÊHÂˆ’Üš^›Û‹^ÛÛ[HÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈOOH˜[ÙHÈ	Ð]]È
L	HÜ›Ý[™Y
IÈˆ	ØÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝÏÈLIXÂˆH[ÙHYˆ
[ÙHOOH	ÝØ[[Û›IÊHÂˆ’Üš^›Û‹^ÛÛ[HÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈOOH˜[ÙHÈ]]ÈØ[
	ØÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝÏÈIJXˆ	ØÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝÏÈIXÂˆH[ÙHÂˆ’Üš^›Û‹^ÛÛ[H	ØÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝÏÈLIXÂˆBˆBˆYˆ
’Üš^›Û]]ÊHÂˆÛÛœÝ\Ð]]ÈHÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈOOH˜[ÙNÂˆ’Üš^›Û]]ËœÝ[K˜›Ü™\ÛÛÜˆH\Ð]]ÈÈ	Ü™Ø˜JM‹NKŒÍJIÈˆ	Ü™Ø˜JMKMKMKŒLŠIÎÂˆ’Üš^›Û]]ËœÝ[K˜˜XÚÙÜ›Ý[™H\Ð]]ÈÈ	Ü™Ø˜JM‹NKŒMJIÈˆ	Ü™Ø˜JMKMKMKŒ
IÎÂˆ’Üš^›Û]]ËœÝ[K˜ÛÛÜˆH\Ð]]ÈÈ	ÈÌÎ™Ž	Èˆ	ÈÎMLØŽ	ÎÂˆBˆNÂˆ\]V›Û™P]ÛœÕRJ
NÂ‚ˆÛÛœÝÛÙ[œÈHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹\Ù[œÚ]]š]IÊNÂˆÛÛœÝ”Ù[œÈHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[\Ù[œÚ]]š]IÊNÂˆYˆ
ÛÙ[œÊHÛÙ[œË˜[YHHÔÝ]K˜Ü™X]Ü”Ù[œÚ]]š]HOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü”Ù[œÚ]]š]HˆMÂˆYˆ
”Ù[œÊH”Ù[œË^ÛÛ[H	ØÔÝ]K˜Ü™X]Ü”Ù[œÚ]]š]HOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü”Ù[œÚ]]š]HˆMIXÂ‚ˆÛÛœÝÛœ\ÚHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹Xœ\Ú\Ú^™IÊNÂˆÛÛœÝœ\ÚHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[Xœ\Ú\Ú^™IÊNÂˆYˆ
Ûœ\Ú
HÛœ\Ú˜[YHHÔÝ]K˜Ü™X]Üœ\ÚÚ^™HÍNÂˆYˆ
œ\Ú
Hœ\Ú^ÛÛ[H	ØÔÝ]K˜Ü™X]Üœ\ÚÚ^™HÍ_\Â‚ˆÛÛœÝœ\ÚÙÙÛHHØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹]ÙÙÛKXœ\Ú	ÊNÂˆÛÛœÝ\]Pœ\Ú]Û•RHH

HOˆÂˆYˆ
Xœ\ÚÙÙÛJH™]\›ŽÂˆÛÛœÝÛˆH›ÛÛX[ŠÔÝ]K˜Ü™X]Üœ\ÚXÝ]™JNÂˆœ\ÚÙÙÛK^ÛÛ[HÛˆÈ	Ðœ\ÚˆÓˆ
Z[ÝYÙJIÈˆ	Ðœ\ÚˆÑ‘‰ÎÂˆœ\ÚÙÙÛKœÝ[K˜˜XÚÙÜ›Ý[™HÛˆÈ	Ü™Ø˜JM‹NKŒŠIÈˆ	Ü™Ø˜JMKMKMKŒJIÎÂˆœ\ÚÙÙÛKœÝ[K˜›Ü™\ÛÛÜˆHÛˆÈ	ÈÌÎ™Ž	Èˆ	Ü™Ø˜JMKMKMKŒLŠIÎÂˆœ\ÚÙÙÛKœÝ[K˜ÛÛÜˆHÛˆÈ	ÈÌÎ™Ž	Èˆ	ÈÎMLØŽ	ÎÂˆÛÛœÝØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KXœ\ÚXØ[˜\ÉÊNÂˆYˆ
Ø[˜\ÊHÂˆØ[˜\ËœÝ[KœÚ[\‘]™[ÈH
Ûˆ	‰ˆÔÝ]Kœš[X\žU\›
HÈ	Ø]]ÉÈˆ	Û›Û™IÎÂˆBˆNÂˆ\]Pœ\Ú]Û•RJ
NÂ‚ˆÛÛœÝ[“YHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹Z[œ]]^[Y	ÊNÂˆYˆ
[“Y
H[“Y˜[YHHÔÝ]K˜Ü™X]Ü•^YOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü•^Yˆ	ÉÎÂ‚ˆÛÛœÝ[”šYÚHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹Z[œ]]^\šYÚ	ÊNÂˆYˆ
[”šYÚ
H[”šYÚ˜[YHHÔÝ]K˜Ü™X]Ü•^šYÚOOH[™Yš[™YÈÔÝ]K˜Ü™X]Ü•^šYÚˆ	ÉÎÂ‚ˆÛÛœÝ\]S[ÙP]ÛœÈH

HOˆÂˆÛÛœÝ\Õš\H
ÔÝ]K˜Ü™X]Ü“[ÙH	Ýš\X[	ÊHOOH	Ýš\X[	ÎÂˆÛÛœÝ“ÜšYÈHØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÉÊNÂˆÛÛœÝ•š\HØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊNÂˆÛÛœÝ›ÝÕš\HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹]š\X[\™\Ù]\›ÝÉÊNÂˆYˆ
“ÜšYÊHÂˆ“ÜšYËœÝ[K˜˜XÚÙÜ›Ý[™HZ\Õš\È	ÈÌŽÍÉÈˆ	Ý˜[œÜ\™[	ÎÂˆ“ÜšYËœÝ[K˜ÛÛÜˆHZ\Õš\È	ÈÙ™™‰Èˆ	ÈÎMLØŽ	ÎÂˆBˆYˆ
•š\
HÂˆ•š\œÝ[K˜˜XÚÙÜ›Ý[™H\Õš\È	ÈÌŽÍÉÈˆ	Ý˜[œÜ\™[	ÎÂˆ•š\œÝ[K˜ÛÛÜˆH\Õš\È	ÈÙ™™‰Èˆ	ÈÎMLØŽ	ÎÂˆBˆYˆ
›ÝÕš\
H›ÝÕš\œÝ[K™\Ü^HH\Õš\È	ÙÜšY	Èˆ	Û›Û™IÎÂ‚ˆÉÜÝY[ÉË	ÜÝ\œÉË	Ü›ÛÛIË	ØÞX™\‰Ë	Ø›Ø\™›ÛÛI×K™›Ü‘XXÚ
YOˆÂˆÛÛœÝ”™\Ù]HØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\™\Ù]IÈ
ÈY
NÂˆYˆ
”™\Ù]
HÂˆÛÛœÝ\ÐXÝH
ÔÝ]K˜Ü™X]Ü•š\X[™\Ù]	ÜÝY[ÉÊHOOHYÂˆ”™\Ù]œÝ[K˜›Ü™\ˆH\ÐXÝÈ	Ì\ÛÛYÌÎ™Ž	Èˆ	Ì\ÛÛY™Ø˜JMKMKMKŒJIÎÂˆ”™\Ù]œÝ[K˜˜XÚÙÜ›Ý[™H\ÐXÝÈ	Ü™Ø˜JM‹NKŒMJIÈˆ	Ü™Ø˜JMKMKMKŒÊIÎÂˆ”™\Ù]œÝ[K˜ÛÛÜˆH\ÐXÝÈ	ÈÙ™™‰Èˆ	ÈÎMLØŽ	ÎÂˆBˆJNÂˆNÂ‚ˆ\]S[ÙP]ÛœÊ
NÂ‚ˆÛÛœÝ\S]™P›\•˜[YHH
˜[
HOˆÂˆÔÝ]K˜Ü™X]Ü›\ˆH˜[ÂˆYˆ
Û›\ŠHÛ›\‹˜[YHH˜[ÂˆYˆ
›\ŠH›\‹^ÛÛ[H	Ý˜[\Âˆ\]P›\”™\Ù]]ÛœÊ˜[
NÂˆÛÛœÝ™Ò[YÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KX™ÉÊNÂˆYˆ
™Ò[YÊHÂˆ™Ò[YËœÝ[K™š[\ˆH›\Š	Ý˜[\
HœšYÚ™\ÜÊ	ØÔÝ]K˜Ü™X]ÜœšYÚ™\ÜÈÏÈ_IJHÛÛ˜\Ý
LN	JXÂˆ™Ò[YËœÝ[K˜[œÙ›Ü›HH˜[ˆÈ	ÜØØ[JKŒŠIÈˆ	ÜØØ[JKŒ
IÎÂˆBˆNÂ‚ˆYˆ
]Ú[™ÝË—ØÜ™X]ÜØ[Xœ˜][Û“\Ý[™\œÐ]XÚY
HÂˆÚ[™ÝË—ØÜ™X]ÜØ[Xœ˜][Û“\Ý[™\œÐ]XÚYHYNÂ‚ˆÛ›\Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆ\S]™P›\•˜[YJ˜[
NÂˆJNÂ‚ˆØÝ[Y[œ]Y\žTÙ[XÝÜ[
	Ë˜‹XÜ™X]Ü‹X›\‹\™\Ù]	ÊK™›Ü‘XXÚ
ˆOˆÂˆ‹˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÛÛœÝ•˜[H\œÙR[
‹™Ù]]šX]J	Ù]KX›\‰ÊKL
NÂˆYˆ
S[X™\‹š\Ó˜SŠ•˜[
JH\S]™P›\•˜[YJ•˜[
NÂˆJNÂˆJNÂ‚ˆÛÛÙË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü”ÛÙ™\ÜÈH˜[ÂˆYˆ
”ÛÙ
H”ÛÙ^ÛÛ[H	Ê˜[ÈMJKÑš^Y
J_H‹ÜÝÜÂˆJNÂ‚ˆÛœšYÚË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]ÜœšYÚ™\ÜÈH˜[ÂˆYˆ
œšYÚ
HœšYÚ^ÛÛ[H	Ý˜[IXÂˆÛÛœÝ™Ò[YÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KX™ÉÊNÂˆYˆ
™Ò[YÊH™Ò[YËœÝ[K™š[\ˆH›\Š	ØÔÝ]K˜Ü™X]Ü›\ˆÏÈŽ\
HœšYÚ™\ÜÊ	Ý˜[IJHÛÛ˜\Ý
LN	JXÂˆJNÂ‚ˆÛ[Ë˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü•[H˜[ÂˆYˆ
•[
H•[^ÛÛ[H	Ý˜[IXÂˆÛÛœÝ[HH
˜[ÈL
H
ˆÍNÂˆÛÛœÝYÚÝ™\›^HHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™K[YÚ[™ÉÊNÂˆYˆ
YÚÝ™\›^JHYÚÝ™\›^KœÝ[K˜˜XÚÙÜ›Ý[™H˜YX[YÜ˜YY[
[\ÙH]L	H‰K™Ø˜J‹LÌ‹NNK	Ý[KÑš^Y
Š_JH	K™Ø˜JÌNLÎ	Ê[H
ˆ
KÑš^Y
Š_JHN	K˜[œÜ\™[	JXÂˆJNÂ‚ˆÚÕØ\›OË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÔÝ]K˜Ü™X]Ü•Ø\›P›ÚÙZHK\™Ù]˜ÚXÚÙYÂˆÛÛœÝ•Ü˜\HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KX›ÚÙZ]Ü˜\	ÊNÂˆYˆ
•Ü˜\
H•Ü˜\œÝ[K™\Ü^HHK\™Ù]˜ÚXÚÙYÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆJNÂ‚ˆÛš[OË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü”š[HH˜[ÂˆYˆ
”š[JH”š[K^ÛÛ[H	Ý˜[IXÂˆÛÛœÝš[Q[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™K\š[K[YÚ	ÊNÂˆYˆ
š[Q[	‰ˆÔÝ]Kœš[X\žU\›
Hš[Q[œÝ[K›ÜXÚ]HH
˜[ÈL
KÑš^Y
ŠNÂˆJNÂ‚ˆÚÑ˜XÙOË˜Y]™[\Ý[™\Š	ØÚ[™ÙIË
JHOˆÂˆÔÝ]K˜Ü™X]Ü‘˜XÙU˜XÚÈHK\™Ù]˜ÚXÚÙYÂˆJNÂ‚ˆÛÚÚÙOË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü‘YÙPÚÚÙHH˜[ÂˆYˆ
ÚÚÙJHÚÚÙK^ÛÛ[H	Ý˜[IXÂˆJNÂ‚ˆÛXÛÛË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü‘XÛÛ[Z[˜]HH˜[ÂˆYˆ
‘XÛÛŠH‘XÛÛ‹^ÛÛ[H	Ý˜[IXÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹^›Û™KX]]ÙÜ›Ý[™	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙHH	Ø]]ËYÜ›Ý[™	ÎÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈHYNÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝHLÂˆYˆ
ÛÜš^›ÛŠHÛÜš^›Û‹˜[YHHLÂˆ\]V›Û™P]ÛœÕRJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹^›Û™K]Ø[	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙHH	ÝØ[[Û›IÎÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈHYNÂˆÛÛœÝ]ÝHÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVBˆÈX]›Z[ŠL‹X]›X^
KX]œ›Ý[™
Ú[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVH
ˆL
JJBˆˆÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝH]ÝÂˆYˆ
ÛÜš^›ÛŠHÛÜš^›Û‹˜[YHH]ÝÂˆ\]V›Û™P]ÛœÕRJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹^›Û™KY[	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙHH	Ù[Yœ˜[YIÎÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈH˜[ÙNÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝHLÂˆYˆ
ÛÜš^›ÛŠHÛÜš^›Û‹˜[YHHLÂˆ\]V›Û™P]ÛœÕRJ
NÂˆJNÂ‚ˆÛÜš^›ÛË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝH˜[ÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈH˜[ÙNÂˆYˆ
˜[N	‰ˆ
ÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙH	Ø]]ËYÜ›Ý[™	ÊHOOH	Ø]]ËYÜ›Ý[™	ÊHÂˆÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙHH	ÝØ[[Û›IÎÂˆBˆ\]V›Û™P]ÛœÕRJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹ZÜš^›Û‹X]]ÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û]]ÈHYNÂˆÚ[™ÝË—ØÜ™X]Ü‘œ˜[YSØÚÐÛÝ[HÂˆYˆ

ÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙH	Ø]]ËYÜ›Ý[™	ÊHOOH	ÝØ[[Û›IÊHÂˆÛÛœÝ]ÝHÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVBˆÈX]›Z[ŠL‹X]›X^
KX]œ›Ý[™
Ú[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVH
ˆL
JJBˆˆÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝH]ÝÂˆYˆ
ÛÜš^›ÛŠHÛÜš^›Û‹˜[YHH]ÝÂˆH[ÙHÂˆÔÝ]K˜Ü™X]Ü™Ö›Û™S[ÙHH	Ø]]ËYÜ›Ý[™	ÎÂˆÔÝ]K˜Ü™X]Ü’Üš^›Û”ÝHLÂˆYˆ
ÛÜš^›ÛŠHÛÜš^›Û‹˜[YHHLÂˆBˆ\]V›Û™P]ÛœÕRJ
NÂˆJNÂ‚ˆÛÙ[œÏË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Ü”Ù[œÚ]]š]HH˜[ÂˆYˆ
”Ù[œÊH”Ù[œË^ÛÛ[H	Ý˜[IXÂˆJNÂ‚ˆÛœ\ÚË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÛÛœÝ˜[H\œÙR[
K\™Ù]˜[YKL
NÂˆÔÝ]K˜Ü™X]Üœ\ÚÚ^™HH˜[ÂˆYˆ
œ\Ú
Hœ\Ú^ÛÛ[H	Ý˜[\ÂˆJNÂ‚ˆœ\ÚÙÙÛOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Üœ\ÚXÝ]™HHXÔÝ]K˜Ü™X]Üœ\ÚXÝ]™NÂˆ\]Pœ\Ú]Û•RJ
NÂˆJNÂ‚ˆ[“YË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÔÝ]K˜Ü™X]Ü•^YHK\™Ù]˜[YNÂˆÛÛœÝYHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™K][Y	ÊNÂˆYˆ
Y
HÂˆY^ÛÛ[HK\™Ù]˜[YNÂˆYœÝ[K™\Ü^HHK\™Ù]˜[YKš[J
HÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆBˆJNÂ‚ˆ[”šYÚË˜Y]™[\Ý[™\Š	Ú[œ]	Ë
JHOˆÂˆÔÝ]K˜Ü™X]Ü•^šYÚHK\™Ù]˜[YNÂˆÛÛœÝšYÚHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™K]\šYÚ	ÊNÂˆYˆ
šYÚ
HÂˆšYÚ^ÛÛ[HK\™Ù]˜[YNÂˆšYÚœÝ[K™\Ü^HHK\™Ù]˜[YKš[J
HÈ	Ø›ØÚÉÈˆ	Û›Û™IÎÂˆBˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK[ÜšYÉÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü“[ÙHH	ÛÜšYÚ[˜[	ÎÂˆ\]S[ÙP]ÛœÊ
NÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹[[ÙK]š\X[	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü“[ÙHH	Ýš\X[	ÎÂˆ\]S[ÙP]ÛœÊ
NÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂ‚ˆÉÜÝY[ÉË	ÜÝ\œÉË	Ü›ÛÛIË	ØÞX™\‰Ë	Ø›Ø\™›ÛÛI×K™›Ü‘XXÚ
YOˆÂˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\™\Ù]IÈ
ÈY
OË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü•š\X[™\Ù]HYÂˆYˆ
YOOH	ÜÝ\œÉÈ	‰ˆ
ÔÝ]K˜Ü™X]Ü›\ˆOOHŽÔÝ]K˜Ü™X]Ü›\ˆOOH[™Yš[™Y
JHÂˆ\S]™P›\•˜[YJ
NÂˆBˆ\]S[ÙP]ÛœÊ
NÂˆ™[™\•Ü[\]T™]šY]ÔÝYÙJ
NÂˆJNÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹\™\Ù]ZXY	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Ü”Û[ÛÝYHÂˆÔÝ]K˜Ü™X]Ü”Û[ÛÝYHHÂˆÚ[™ÝË—ØÜ™X]Ü•[\Ü˜[X\ÚÐYˆH[ÂˆÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVHH[ÂˆÚ[™ÝË—ØÜ™X]Ü‘]XÝYÜHH[ÂˆÚ[™ÝË—ØÜ™X]Ü‘œ˜[YSØÚÐÛÝ[HÂˆÚÝÕ^[Z[™Ð[\
	ÐÝ]Ý]X\ÚÈ	ˆ]]ËYš]™\Ù]	Ë	Ú[™›ÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKN
NÂˆJNÂ‚ˆØÝ[Y[™Ù][[Y[žRY
	Ø‹XÜ™X]Ü‹XÛX\‹Xœ\Ú	ÊOË˜Y]™[\Ý[™\Š	ØÛXÚÉË

HOˆÂˆÔÝ]K˜Ü™X]Üœ\ÚÝ›ÚÙ\ÈH×NÂˆÔÝ]K˜Ü™X]Üœ\ÚXÝ]™HH˜[ÙNÂˆ\]Pœ\Ú]Û•RJ
NÂˆÛÛœÝØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KXœ\ÚXØ[˜\ÉÊNÂˆYˆ
Ø[˜\ÊHÂˆÛÛœÝÝHØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆYˆ
Ý
HÝ˜ÛX\”™XÝ
Ø[˜\ËÚYØ[˜\ËšZYÚ
NÂˆBˆÚÝÕ^[Z[™Ð[\
	ÒÛ[Ý]œ\ÚÛX\™Y	Ë	Ú[™›ÉÊNÂˆÙ][Y[Ý]


HOˆÚÝÕ^[Z[™Ð[\
	ÉÊKN
NÂˆJNÂˆBŸB‚›]ØÜ™X]Ü”Ù[šYTÙYÛY[\ˆH[Â›]ØÜ™X]Ü”ÙYÛY[\”™XYHH˜[ÙNÂ›]ØÜ™X]Ü”ÙYÓÛÜYH[Â‚™[˜Ý[Ûˆ[œÝ\™PÜ™X]Ü”Ù[šYTÙYÛY[\Š
HÂˆYˆ
ØÜ™X]Ü”Ù[šYTÙYÛY[\ˆ\[ÙˆÚ[™ÝË”Ù[šYTÙYÛY[][ÛˆOOH	Ù[˜Ý[Û‰ÊH™]\›ŽÂˆžHÂˆØÜ™X]Ü”Ù[šYTÙYÛY[\ˆH™]ÈÚ[™ÝË”Ù[šYTÙYÛY[][ÛŠÂˆØØ]Qš[Nˆ
š[JHOˆÎ‹ËØÙ‹šœÙ[]œ‹›™]ÛœKÐYYX\\KÜÙ[šYWÜÙYÛY[][Û‹ÉÙš[_XˆJNÂˆØÜ™X]Ü”Ù[šYTÙYÛY[\‹œÙ]Ü[ÛœÊÈ[Ù[Ù[XÝ[ÛŽˆHJNÂˆØÜ™X]Ü”Ù[šYTÙYÛY[\‹›Û”™\Ý[Ê
™\Ý[ÊHOˆÂˆÚ[™ÝË—ØÜ™X]Ü“]\ÝÙYÓX\ÚÈH™\Ý[ËœÙYÛY[][Û“X\ÚÎÂˆØÜ™X]Ü”ÙYÛY[\”™XYHHYNÂˆJNÂˆHØ]Ú
\œŠHÂˆÛÛœÛÛKØ\›Š	ÔÙ[šYTÙYÛY[][Ûˆ[š]Ø\›š[™Î‰Ë\œŠNÂˆBŸB‚™[˜Ý[ÛˆÝ\Ü™X]Ü“]™TÙYÛY[][Û‘[™Ú[™J
HÂˆYˆ
ØÜ™X]Ü”ÙYÓÛÜY
HÂˆØ[˜Ù[[š[X][Û‘œ˜[YJØÜ™X]Ü”ÙYÓÛÜY
NÂˆØÜ™X]Ü”ÙYÓÛÜYH[ÂˆBˆÛÛœÝÛÝ\˜ÙQ[HØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛÝ\˜ÙK[YYXIÊNÂˆÛÛœÝ™ÐØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KY™ËXØ[˜\ÉÊNÂˆYˆ
\ÛÝ\˜ÙQ[Y™ÐØ[˜\ÊH™]\›ŽÂ‚ˆ[œÝ\™PÜ™X]Ü”Ù[šYTÙYÛY[\Š
NÂ‚ˆÛÛœÝÝH™ÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆËÈÛX[YÚ\ÜYYX\ÚÈ	ˆ‘ÐˆXÛÛ[Z[˜][Ûˆ›ØÙ\ÜÚ[™ÈY™™\ˆ
ÌŒN
BˆÛÛœÝ]ÈHÌŒÂˆÛÛœÝZHNÂˆÛÛœÝ˜]ÓX\ÚÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ˜]ÓX\ÚÐØ[˜\ËÚYH]ÎÂˆ˜]ÓX\ÚÐØ[˜\ËšZYÚHZÂˆÛÛœÝ˜]ÓX\ÚÐÝH˜]ÓX\ÚÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ËÈÚ[™XYœ™\]Y[NˆYHJNÂ‚ˆÛÛœÝÜ˜ÔÛX[Ø[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆÜ˜ÔÛX[Ø[˜\ËÚYH]ÎÂˆÜ˜ÔÛX[Ø[˜\ËšZYÚHZÂˆÛÛœÝÜ˜ÔÛX[ÝHÜ˜ÔÛX[Ø[˜\Ë™Ù]ÛÛ^
	Ì™	ËÈÚ[™XYœ™\]Y[NˆYHJNÂ‚ˆÛÛœÝ™Yš[™YX\ÚÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ™Yš[™YX\ÚÐØ[˜\ËÚYH]ÎÂˆ™Yš[™YX\ÚÐØ[˜\ËšZYÚHZÂˆÛÛœÝ™Yš[™YX\ÚÐÝH™Yš[™YX\ÚÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆÛÛœÝ[X\ÚÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆ[X\ÚÐØ[˜\ËÚYH™ÐØ[˜\ËÚYÂˆ[X\ÚÐØ[˜\ËšZYÚH™ÐØ[˜\ËšZYÚÂˆÛÛœÝ[X\ÚÐÝH[X\ÚÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆÛÛœÝÛX[•ÛÜšÐØ[˜\ÈHØÝ[Y[˜Ü™X]Q[[Y[
	ØØ[˜\ÉÊNÂˆÛX[•ÛÜšÐØ[˜\ËÚYH™ÐØ[˜\ËÚYÂˆÛX[•ÛÜšÐØ[˜\ËšZYÚH™ÐØ[˜\ËšZYÚÂˆÛÛœÝÛX[•ÛÜšÐÝHÛX[•ÛÜšÐØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂ‚ˆYˆ
]Ú[™ÝË—ØÜ™X]Ü•[\Ü˜[X\ÚÐYˆÚ[™ÝË—ØÜ™X]Ü•[\Ü˜[X\ÚÐY‹›[™ÝOOH]È
ˆZ
HÂˆÚ[™ÝË—ØÜ™X]Ü•[\Ü˜[X\ÚÐYˆH™]È›Ø]Ì\œ˜^J]È
ˆZ
NÂˆB‚ˆYˆ
ÛÝ\˜ÙQ[YÓ˜[YHOOH	Õ’QSÉÊHÂˆÛÝ\˜ÙQ[œ^J
K˜Ø]Ú


HOˆßJNÂˆB‚ˆ]\ÔÙ[™[™Ñœ˜[YHH˜[ÙNÂ‚ˆÛÛœÝ™[™\”Ý\H\Þ[˜È

HOˆÂˆÛÛœÝXÝ]™PØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KY™ËXØ[˜\ÉÊNÂˆÛÛœÝXÝ]™TÛÝ\˜ÙHHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹\ÛÝ\˜ÙK[YYXIÊNÂˆYˆ
XXÝ]™PØ[˜\ÈXXÝ]™TÛÝ\˜ÙHXÝ]™PØ[˜\ÈOOH™ÐØ[˜\ÊH™]\›ŽÂ‚ˆÛÛœÝÈH™ÐØ[˜\ËÚYÂˆÛÛœÝH™ÐØ[˜\ËšZYÚÂˆÛÛœÝ\ÕšYHXÝ]™TÛÝ\˜ÙKYÓ˜[YHOOH	Õ’QSÉÎÂˆÛÛœÝ™XYHH\ÕšYÈXÝ]™TÛÝ\˜ÙKœ™XYTÝ]HHˆˆXÝ]™TÛÝ\˜ÙK˜ÛÛ\]H	‰ˆXÝ]™TÛÝ\˜ÙK›˜]\˜[ÚYˆÂ‚ˆYˆ
™XYJHÂˆYˆ
ØÜ™X]Ü”Ù[šYTÙYÛY[\ˆ	‰ˆZ\ÔÙ[™[™Ñœ˜[YJHÂˆ\ÔÙ[™[™Ñœ˜[YHHYNÂˆžHÂˆ]ØZ]ØÜ™X]Ü”Ù[šYTÙYÛY[\‹œÙ[™
È[XYÙNˆXÝ]™TÛÝ\˜ÙHJNÂˆHØ]Ú
ÊHßBˆ\ÔÙ[™[™Ñœ˜[YHH˜[ÙNÂˆB‚ˆYˆ
Ú[™ÝË—ØÜ™X]Ü“]\ÝÙYÓX\ÚÈ	‰ˆØÜ™X]Ü”ÙYÛY[\”™XYJHÂˆ˜]ÓX\ÚÐÝ˜ÛX\”™XÝ
]ËZ
NÂˆ˜]ÓX\ÚÐÝ™˜]Ò[XYÙJÚ[™ÝË—ØÜ™X]Ü“]\ÝÙYÓX\ÚË]ËZ
NÂˆÜ˜ÔÛX[Ý™˜]Ò[XYÙJXÝ]™TÛÝ\˜ÙK]ËZ
NÂ‚ˆÛÛœÝX\ÚÒ[YÑ]HH˜]ÓX\ÚÐÝ™Ù][XYÙQ]J]ËZ
NÂˆÛÛœÝQ]HHX\ÚÒ[YÑ]K™]NÂˆÛÛœÝÜ˜Ò[YÑ]HHÜ˜ÔÛX[Ý™Ù][XYÙQ]J]ËZ
NÂˆÛÛœÝÜ˜Ñ]HHÜ˜Ò[YÑ]K™]NÂ‚ˆÛÛœÝÚÚÙTÝHÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü‘YÙPÚÚÙHÏÈŽÂˆÛÛœÝXÛÛ”ÝHÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü‘XÛÛ[Z[˜]HÏÈLŽÂˆÛÛœÝ›Û™S[ÙHHÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü™Ö›Û™S[ÙH	Ø]]ËYÜ›Ý[™	ÎÂ‚ˆËÈKˆØ[\HH›ÛÛIÜÈ˜XÚÙÜ›Ý[™Ø[ÛÛÜˆœ›ÛHÝX\˜[YY˜XÚÙÜ›Ý[™^[È
\\ˆœ˜[YK˜]ÐÛÛ™ˆJBˆ]™ÔˆH™ÑÈH™ÐˆH™ÐÛÝ[HÂˆÛÛœÝØ[\SX^HHX]™›ÛÜŠZ
ˆJNÂˆ›Üˆ
]HHŽÈHØ[\SX^NÈH
ÏHÊHÂˆÛÛœÝ›ÝÓÙ™ˆHH
ˆ]ÎÂˆ›Üˆ
]HŽÈ]ÈHŽÈ
ÏH
HÂˆÛÛœÝH
›ÝÓÙ™ˆ
È
H
ˆÂˆÛÛœÝ˜]ÐÛÛ™ˆHX]›X^
Q]VÜKQ]VÜ
È×JNÂˆYˆ
˜]ÐÛÛ™ˆJHÂˆ™Ôˆ
ÏHÜ˜Ñ]VÜNÂˆ™ÑÈ
ÏHÜ˜Ñ]VÜ
ÈWNÂˆ™Ðˆ
ÏHÜ˜Ñ]VÜ
È—NÂˆ™ÐÛÝ[
ÊÎÂˆBˆBˆBˆÛÛœÝØ[ˆH™ÐÛÝ[ˆLˆÈ™ÔˆÈ™ÐÛÝ[ˆŒMNÂˆÛÛœÝØ[ÈH™ÐÛÝ[ˆLˆÈ™ÑÈÈ™ÐÛÝ[ˆŒMNÂˆÛÛœÝØ[ˆH™ÐÛÝ[ˆLˆÈ™ÐˆÈ™ÐÛÝ[ˆŒLÂˆÛÛœÝØ[[XHHØ[ˆ
ˆŒŽNH
ÈØ[È
ˆNÈ
ÈØ[ˆ
ˆŒLMÂ‚ˆËÈ‹ˆZ[ÝšXÝ[š]X[š[˜\žKØÛÛ™šY[˜ÙH\ÜÈ	ˆYX\Ý\™H›ÝÈÙ[ÛY]žH
XYÙ[\‹XYÚYÜœÛÈÜ	ˆ›ÝÛJBˆÛÛœÝÝÕ™\ÚHX]œ›Ý[™
LÍH
È
ÚÚÙTÝÈL
H
ˆLŠNÈËÈŒŒL]‰HÚÚÙBˆÛÛœÝYÚ™\ÚHX]›Z[ŠLËÝÕ™\Ú
ÈŠNÂˆÛÛœÝ˜[™ÙHHX]›X^
KYÚ™\ÚHÝÕ™\Ú
NÂ‚ˆÛÛœÝ\ÜÌHH™]ÈZ[\œ˜^J]È
ˆZ
NÂˆÛÛœÝ›ÝÐÛÝ[ÈH™]ÈZ[M\œ˜^JZ
NÂˆÛÛœÝ›ÝÓZ[–H™]ÈZ[M\œ˜^JZ
NÂˆÛÛœÝ›ÝÓX^H™]ÈZ[M\œ˜^JZ
NÂˆ›ÝÓZ[–™š[
]ÊNÂ‚ˆ›Üˆ
]HHÈHZÈJÊÊHÂˆÛÛœÝ›ÝÓÙ™ˆHH
ˆ]ÎÂˆ›Üˆ
]HÈ]ÎÈ
ÊÊHÂˆÛÛœÝYH›ÝÓÙ™ˆ
ÈÂˆÛÛœÝHY
ˆÂˆÛÛœÝ˜]ÐÛÛ™ˆHX]›X^
Q]VÜKQ]VÜ
È×JNÂˆYˆ
˜]ÐÛÛ™ˆHÝÕ™\Ú
HÂˆ\ÜÌVÚYHHÂˆH[ÙHÂˆ]›Ü›HH
˜]ÐÛÛ™ˆHÝÕ™\Ú
HÈ˜[™ÙNÂˆYˆ
›Ü›HˆJH›Ü›HHNÂˆÛÛœÝU˜[HX]œ›Ý[™
›Ü›H
ˆMJNÂˆ\ÜÌVÚYHHU˜[ÂˆYˆ
U˜[ˆN
HÂˆ›ÝÐÛÝ[ÖÞWJÊÎÂˆYˆ
›ÝÓZ[–ÞWJH›ÝÓZ[–ÞWHHÂˆYˆ
ˆ›ÝÓX^ÞWJH›ÝÓX^ÞWHHÂˆBˆBˆBˆB‚ˆËÈËˆ]\›Z[š\ÝXÈÝXš™XÝÙ[ÛY]žH	ˆÙX]YX›HÝ]Ù™ˆ]XÝ[Û‚ˆ]ÜHHLNÂˆ]XZÔ›ÝÐÛÝ[HÂˆ›Üˆ
]HHÈHZÈJÊÊHÂˆYˆ
›ÝÐÛÝ[ÖÞWHHŠHÂˆYˆ
ÜHOOHLJHÜHHNÂˆYˆ
›ÝÐÛÝ[ÖÞWHˆXZÔ›ÝÐÛÝ[
HXZÔ›ÝÐÛÝ[H›ÝÐÛÝ[ÖÞWNÂˆBˆB‚ˆ]›ÝÛVHHZHNÂˆYˆ
ÜHOOHLH	‰ˆXZÔ›ÝÐÛÝ[HLŠHÂˆ]Ø\›ÝÜÈHÂˆ]\Ý˜[YHHÜNÂˆÛÛœÝZ[”›ÝÔÝ\ÜHX]›X^
X]™›ÛÜŠXZÔ›ÝÐÛÝ[
ˆŒM
JNÂˆ›Üˆ
]HHÜNÈHZÈJÊÊHÂˆYˆ
›ÝÐÛÝ[ÖÞWHHZ[”›ÝÔÝ\Ü
HÂˆ\Ý˜[YHHNÂˆØ\›ÝÜÈHÂˆH[ÙHÂˆØ\›ÝÜÊÊÎÂˆYˆ
Ø\›ÝÜÈH	‰ˆHˆÜH
ÈX]™›ÛÜŠZ
ˆŒŒŠJHÂˆœ™XZÎÂˆBˆBˆBˆ›ÝÛVHHX]›X^
ÜH
ÈK\Ý˜[YHH
\Ý˜[YHZHˆÈˆˆ
JNÂˆB‚ˆ]XYÝ[PÙ[\ˆHXYÝ[UÚYHXY›ÝÜÈHÂˆYˆ
ÜHOOHLH	‰ˆ›ÝÛVHˆÜH
ÈMJHÂˆÛÛœÝXYÝ\HÜH
ÈÎÂˆÛÛœÝXY[™HX]›Z[ŠZHKÜH
ÈX]™›ÛÜŠ
›ÝÛVHHÜJH
ˆ
JNÂˆ›Üˆ
]HHXYÝ\ÈHHXY[™ÈJÊÊHÂˆYˆ
›ÝÓX^ÞWHˆ›ÝÓZ[–ÞWH
ÈŠHÂˆXYÝ[PÙ[\ˆ
ÏH
›ÝÓZ[–ÞWH
È›ÝÓX^ÞWJH
ˆNÂˆXYÝ[UÚY
ÏH
›ÝÓX^ÞWHH›ÝÓZ[–ÞWJNÂˆXY›ÝÜÊÊÎÂˆBˆBˆBˆÛÛœÝXYÙ[\–HXY›ÝÜÈˆÈXYÝ[PÙ[\ˆÈXY›ÝÜÈˆ]È
ˆNÂˆÛÛœÝXYÚYHXY›ÝÜÈˆÈX]›X^
XYÝ[UÚYÈXY›ÝÜÊHˆ]È
ˆŒŒŽÂˆÛÛœÝX^ÜœÛÒ[”Ü[ˆHX]›X^
XYÚY
ˆKL‹]È
ˆŒJNÂ‚ˆÛÛœÝ˜]ÕÜ˜][ÈHÜHOOHLHÈÜHÈZˆŒÂˆÛÛœÝ˜]Ð›Ý˜][ÈHÜHOOHLHÈ
›ÝÛVH
ÈJHÈZˆŽNÂˆYˆ
Ú[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVHOH[
HÂˆÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVHH˜]Ð›Ý˜][ÎÂˆÚ[™ÝË—ØÜ™X]Ü‘]XÝYÜHH˜]ÕÜ˜][ÎÂˆÚ[™ÝË—ØÜ™X]Ü‘œ˜[YSØÚÐÛÝ[HNÂˆH[ÙHÂˆÛÛœÝØÚÑœ˜[Y\ÈHÚ[™ÝË—ØÜ™X]Ü‘œ˜[YSØÚÐÛÝ[NÂˆÛÛœÝ[HHØÚÑœ˜[Y\ÈNÈŒHˆŒŽÂˆYˆ
X]˜XœÊ˜]Ð›Ý˜][ÈHÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVJHˆŒØÚÑœ˜[Y\ÈN
HÂˆÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVHHÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVH
ˆ
HH[JH
È˜]Ð›Ý˜][È
ˆ[NÂˆÚ[™ÝË—ØÜ™X]Ü‘]XÝYÜHHÚ[™ÝË—ØÜ™X]Ü‘]XÝYÜH
ˆ
HH[JH
È˜]ÕÜ˜][È
ˆ[NÂˆBˆÚ[™ÝË—ØÜ™X]Ü‘œ˜[YSØÚÐÛÝ[HØÚÑœ˜[Y\È
ÈNÂˆB‚ˆYˆ
›Û™S[ÙHOOH	ÝØ[[Û›IÈ	‰ˆÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü’Üš^›Û]]ÈOOH˜[ÙJHÂˆÛÛœÝ]]ÕØ[ÝHX]›Z[ŠL‹X]›X^
KX]œ›Ý[™
Ú[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVH
ˆL
JJNÂˆÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü’Üš^›Û”ÝH]]ÕØ[ÝÂˆÛÛœÝÛHØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹\ÛY\‹ZÜš^›Û‰ÊNÂˆÛÛœÝ’HØÝ[Y[™Ù][[Y[žRY
	ÜÝXÜ™X]Ü‹]˜[ZÜš^›Û‰ÊNÂˆYˆ
Û
HÛ˜[YHH]]ÕØ[ÝÂˆYˆ
’
H’^ÛÛ[H]]ÈØ[
	Ø]]ÕØ[ÝIJXÂˆB‚ˆËÈˆZ[ÝX\˜[YYY\[\š[ÜˆÛÜ™H
\\ÜÈ[™ZYÚ›Üˆ\›ÜÚ[ÛŠBˆ]ÛÜ™PÝ\ˆH™]ÈZ[\œ˜^J\ÜÌJNÂˆ]ÛÜ™S™^H™]ÈZ[\œ˜^J]È
ˆZ
NÂˆ›Üˆ
]]\ˆHÈ]\ˆÈ]\ŠÊÊHÂˆÛÜ™S™^™š[

NÂˆ›Üˆ
]HHNÈHZHNÈJÊÊHÂˆÛÛœÝ“Ù™ˆHH
ˆ]ÎÂˆ›Üˆ
]HNÈ]ÈHNÈ
ÊÊHÂˆÛÛœÝHH“Ù™ˆ
ÈÂˆYˆ
ÛÜ™PÝ\–ÚWHJHÛÛ[YNÂˆÛÛœÝNHX]›Z[ŠˆÛÜ™PÝ\–ÚHHWKÛÜ™PÝ\–ÚH
ÈWKˆÛÜ™PÝ\–ÚHH]×KÛÜ™PÝ\–ÚH
È]×KˆÛÜ™PÝ\–ÚHH]ÈHWKÛÜ™PÝ\–ÚHH]È
ÈWKˆÛÜ™PÝ\–ÚH
È]ÈHWKÛÜ™PÝ\–ÚH
È]È
ÈWBˆ
NÂˆÛÜ™S™^ÚWHHNHHÈMHˆÂˆBˆBˆÛÛœÝ\HÛÜ™PÝ\ŽÂˆÛÜ™PÝ\ˆHÛÜ™S™^ÂˆÛÜ™S™^H\ÂˆB‚ˆËÈKˆÝš\Ý]\‹\Ú[›ÛÛHØ[[ËÚ]HX›HÝš\]XÚY›ÝÛH›ØœË[™ÚYH\ÚÈ›ÜÈ
ÛÙ™™YH]YÊBˆÛÛœÝÝÙ\•ÜœÛÔÝ\HHÜHOOHLHÈÜH
ÈX]™›ÛÜŠ
›ÝÛVHHÜJH
ˆL
HˆX]™›ÛÜŠZ
ˆJNÂˆÛÛœÝÝš\[™VHH›ÝÛVHHÎÂ‚ˆ›Üˆ
]HHÈHZÈJÊÊHÂˆÛÛœÝ›ÝÓÙ™ˆHH
ˆ]ÎÂˆ›Üˆ
]HÈ]ÎÈ
ÊÊHÂˆÛÛœÝYH›ÝÓÙ™ˆ
ÈÂˆ]U˜[H\ÜÌVÚYNÂˆYˆ
U˜[OOH
HÛÛ[YNÂ‚ˆYˆ
Hˆ›ÝÛVJHÂˆ\ÜÌVÚYHHÂˆÛÛ[YNÂˆB‚ˆYˆ
HHÝÙ\•ÜœÛÔÝ\H	‰ˆX]˜XœÊHXYÙ[\–
HˆX^ÜœÛÒ[”Ü[ŠHÂˆ\ÜÌVÚYHHÂˆÛÛ[YNÂˆB‚ˆÛÛœÝHY
ˆÂˆÛÛœÝˆHÜ˜Ñ]VÜKÈHÜ˜Ñ]VÜ
ÈWKˆHÜ˜Ñ]VÜ
È—NÂˆÛÛœÝ[XHHˆ
ˆŒŽNH
ÈÈ
ˆNÈ
Èˆ
ˆŒLMÂˆÛÛœÝX^ÈHX]›X^
‹ËŠKZ[ÈHX]›Z[Š‹ËŠNÂˆÛÛœÝØ]HX^ÈˆÈ
X^ÈHZ[ÊHÈX^ÈˆÂ‚ˆYˆ
HHÝš\[™VH	‰ˆ[XHˆML	‰ˆØ]Œ
HÂˆ\ÜÌVÚYHHÂˆÛÛ[YNÂˆB‚ˆYˆ
ÛÜ™PÝ\–ÚYHOOH	‰ˆÚÚÙTÝˆÌ
HÂˆÛÛœÝ\ÝØ[HX]˜XœÊˆHØ[ŠH
ÈX]˜XœÊÈHØ[ÊH
ÈX]˜XœÊˆHØ[ŠNÂˆÛÛœÝØ[X]Ú™\ÚHˆ
È
ÚÚÙTÝÈL
H
ˆÂˆÛÛœÝ\ÐœšYÚ™]]˜[H
[XHˆX]›Z[ŠMMKØ[[XHHN
H	‰ˆØ]ŒŒŠNÂˆYˆ
\ÝØ[Ø[X]Ú™\Ú\ÐœšYÚ™]]˜[
HÂˆ\ÜÌVÚYHHÂˆBˆBˆBˆB‚ˆËÈ‹ˆ][K\\ÜÈ[Ø\™[ÜœÛÙÚXØ[ÚÚÙH
HÈÈ\ÜÙ\ÈÙˆYH[™ZYÚ›Üˆ\›ÜÚ[ÛŠBˆÛÛœÝ\›ÙT\ÜÙ\ÈHÚÚÙTÝHˆÈÈˆ
ÚÚÙTÝHŒˆÈˆˆ
ÚÚÙTÝHÎÈHˆ
JNÂˆ]Ý\[HH\ÜÌNÂˆ]™^[HH™]ÈZ[\œ˜^J]È
ˆZ
NÂ‚ˆ›Üˆ
]\HÈ\\›ÙT\ÜÙ\ÎÈ\
ÊÊHÂˆ›Üˆ
]HHÈHZÈJÊÊHÂˆÛÛœÝ“Ù™ˆHH
ˆ]ÎÂˆ›Üˆ
]HÈ]ÎÈ
ÊÊHÂˆÛÛœÝHH“Ù™ˆ
ÈÂˆÛÛœÝˆHÝ\[VÚWNÂˆYˆ
ˆOOHOOHOOH]ÈHHHOOHHOOHZHJHÂˆ™^[VÚWHHÂˆÛÛ[YNÂˆBˆÛÛœÝ“Z[ˆHX]›Z[Šˆ‹ˆÝ\[VÚHHWKÝ\[VÚH
ÈWKˆÝ\[VÚHH]×KÝ\[VÚH
È]×KˆÝ\[VÚHH]ÈHWKÝ\[VÚHH]È
ÈWKˆÝ\[VÚH
È]ÈHWKÝ\[VÚH
È]È
ÈWBˆ
NÂˆ™^[VÚWHHX]œ›Ý[™
“Z[ˆ
ˆŽH
Èˆ
ˆŒMJNÂˆBˆBˆÛÛœÝÝØ\HÝ\[NÂˆÝ\[HH™^[NÂˆ™^[HHÝØ\ÂˆB‚ˆËÈËˆK\\ÜÈ[Ø\™™X]\š[™È
È[\Ü˜[SPHÝXš[^˜][Û‚ˆÛÛœÝ[\Ü˜[YˆHÚ[™ÝË—ØÜ™X]Ü•[\Ü˜[X\ÚÐYŽÂˆÛÛœÝÙ[œÈHÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü”Ù[œÚ]]š]HÏÈMÂˆÛÛœÝ[\Ü˜[ÙY\H
ÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü‘˜XÙU˜XÚÈOOH˜[ÙJBˆÈX]›Z[ŠŽ‹X]›X^
ŒMK
Ù[œÈH
HÈÌŠJBˆˆÂ‚ˆÛÛœÝš[˜[[HH™]ÈZ[\œ˜^J]È
ˆZ
NÂˆ›Üˆ
]HHNÈHZHNÈJÊÊHÂˆÛÛœÝ“Ù™ˆHH
ˆ]ÎÂˆ›Üˆ
]HNÈ]ÈHNÈ
ÊÊHÂˆÛÛœÝYH“Ù™ˆ
ÈÂˆ]˜[HÝ\[VÚYNÂˆYˆ
˜[ˆ
HÂˆÛÛœÝ]™ÍH
Ý\[VÚYHWH
ÈÝ\[VÚY
ÈWH
ÈÝ\[VÚYH]×H
ÈÝ\[VÚY
È]×JH
ˆŒNÂˆ˜[HX]›Z[Š˜[X]œ›Ý[™
˜[
ˆH
È]™Í
ˆŒÍJJNÂˆBˆÛÛœÝ™]ˆH[\Ü˜[Y–ÚYNÂˆÛÛœÝY™’ÙY\H˜[™]ˆÈ[\Ü˜[ÙY\
ˆŒÍHˆ[\Ü˜[ÙY\ÂˆÛÛœÝÛ[ÛÝYHY™’ÙY\ˆÈ
™]ˆ
ˆY™’ÙY\
È˜[
ˆ
HHY™’ÙY\
JHˆ˜[Âˆ[\Ü˜[Y–ÚYHHÛ[ÛÝYÂ‚ˆÛÛœÝÝ]HHÛ[ÛÝYÌˆÈˆ
Û[ÛÝYˆŒÍHÈMHˆX]œ›Ý[™
Û[ÛÝY
JNÂˆš[˜[[VÚYHHÝ]NÂˆÛÛœÝHY
ˆÂˆQ]VÜHHMNÂˆQ]VÜ
ÈWHHMNÂˆQ]VÜ
È—HHMNÂˆQ]VÜ
È×HHÝ]NÂˆBˆB‚ˆËÈˆ[Ø\™‘ÐˆYÙHÛÛÜˆXÛÛ[Z[˜][Ûˆ
KR[ÊBˆYˆ
XÛÛ”ÝˆL
HÂˆÛÛœÝ›[™Ý™[™ÝHXÛÛ”ÝÈLÂˆÛÛœÝÙX\˜Ú˜Y]\ÈHXÛÛ”ÝHÍHÈHˆÎÂˆ›Üˆ
]HHÙX\˜Ú˜Y]\ÎÈHZHÙX\˜Ú˜Y]\ÎÈJÊÊHÂˆÛÛœÝ“Ù™ˆHH
ˆ]ÎÂˆ›Üˆ
]HÙX\˜Ú˜Y]\ÎÈ]ÈHÙX\˜Ú˜Y]\ÎÈ
ÊÊHÂˆÛÛœÝYH“Ù™ˆ
ÈÂˆÛÛœÝHHš[˜[[VÚYNÂˆYˆ
HOOHÛÜ™PÝ\–ÚYHOOHMJHÛÛ[YNÂ‚ˆ]›Ý[™ˆHLK›Ý[™ÈHLK›Ý[™ˆHLNÂˆ›Üˆ
]Ý\HNÈÝ\HÙX\˜Ú˜Y]\È	‰ˆ›Ý[™ˆOOHLNÈÝ\
ÊÊHÂˆÛÛœÝÙ™œÙ]ÈHÂˆ\Ý\Ý\\Ý\
ˆ]ËÝ\
ˆ]Ëˆ\Ý\
ˆ]ÈHÝ\\Ý\
ˆ]È
ÈÝ\ˆÝ\
ˆ]ÈHÝ\Ý\
ˆ]È
ÈÝ\ˆNÂˆ›Üˆ
]ÈHÈÈÈÊÊÊHÂˆÛÛœÝ’YHY
ÈÙ™œÙ]ÖÚ×NÂˆYˆ
ÛÜ™PÝ\–Û’YHOOHMJHÂˆÛÛœÝœH’Y
ˆÂˆ›Ý[™ˆHÜ˜Ñ]VÛœNÂˆ›Ý[™ÈHÜ˜Ñ]VÛœ
ÈWNÂˆ›Ý[™ˆHÜ˜Ñ]VÛœ
È—NÂˆœ™XZÎÂˆBˆBˆB‚ˆÛÛœÝHY
ˆÂˆYˆ
›Ý[™ˆOOHLJHÂˆÜ˜Ñ]VÜHHX]œ›Ý[™
Ü˜Ñ]VÜH
ˆ
HH›[™Ý™[™Ý
H
È›Ý[™ˆ
ˆ›[™Ý™[™Ý
NÂˆÜ˜Ñ]VÜ
ÈWHHX]œ›Ý[™
Ü˜Ñ]VÜ
ÈWH
ˆ
HH›[™Ý™[™Ý
H
È›Ý[™È
ˆ›[™Ý™[™Ý
NÂˆÜ˜Ñ]VÜ
È—HHX]œ›Ý[™
Ü˜Ñ]VÜ
È—H
ˆ
HH›[™Ý™[™Ý
H
È›Ý[™ˆ
ˆ›[™Ý™[™Ý
NÂˆH[ÙHÂˆÜ˜Ñ]VÜHHX]œ›Ý[™
Ü˜Ñ]VÜH
ˆMJNÂˆÜ˜Ñ]VÜ
ÈWHHX]œ›Ý[™
Ü˜Ñ]VÜ
ÈWH
ˆMJNÂˆÜ˜Ñ]VÜ
È—HHX]œ›Ý[™
Ü˜Ñ]VÜ
È—H
ˆMJNÂˆBˆBˆBˆÜ˜ÔÛX[Ýœ][XYÙQ]JÜ˜Ò[YÑ]K
NÂˆB‚ˆ™Yš[™YX\ÚÐÝœ][XYÙQ]JX\ÚÒ[YÑ]K
NÂ‚ˆ[X\ÚÐÝ˜ÛX\”™XÝ
Ë
NÂˆ[X\ÚÐÝ™˜]Ò[XYÙJ™Yš[™YX\ÚÐØ[˜\ËË
NÂˆH[ÙHÂˆ[X\ÚÐÝ˜ÛX\”™XÝ
Ë
NÂˆB‚ˆËÈ\HÜ[Û˜[Û[Ý]›ÝXÝ[Ûˆœ\ÚÝ›ÚÙ\ÂˆÛÛœÝÝ›ÚÙ\ÈHÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Üœ\ÚÝ›ÚÙ\ÎÂˆYˆ
\œ˜^Kš\Ð\œ˜^JÝ›ÚÙ\ÊH	‰ˆÝ›ÚÙ\Ë›[™Ýˆ
HÂˆ[X\ÚÐÝœØ]™J
NÂˆ[X\ÚÐÝ™ÛØ˜[ÛÛ\ÜÚ]SÜ\˜][ÛˆH	ÜÛÝ\˜ÙK[Ý™\‰ÎÂˆ[X\ÚÐÝ™š[Ý[HH	ÈÙ™™™™™‰ÎÂˆ[X\ÚÐÝ™š[\ˆH	Ø›\ŠÜ
IÎÂˆÝ›ÚÙ\Ë™›Ü‘XXÚ
ÈOˆÂˆ[X\ÚÐÝ˜™YÚ[”]

NÂˆ[X\ÚÐÝ˜\˜ÊËžËžKËœ˜Y]\ÈÍKX]”H
ˆŠNÂˆ[X\ÚÐÝ™š[

NÂˆJNÂˆ[X\ÚÐÝœ™\ÝÜ™J
NÂˆB‚ˆËÈKˆÛÛ\ÜÚ]HÜXZÙ\ˆÚ]]\›Z[š\ÝXÈ˜XÚÙÜ›Ý[™›Û™HÈÙX]Y]]ËQÜ›Ý[™œ˜[Z[™ÂˆÝ˜ÛX\”™XÝ
Ë
NÂˆYˆ
Ú[™ÝË—ØÜ™X]Ü“]\ÝÙYÓX\ÚÈ	‰ˆØÜ™X]Ü”ÙYÛY[\”™XYJHÂˆÛX[•ÛÜšÐÝ˜ÛX\”™XÝ
Ë
NÂˆÛX[•ÛÜšÐÝœØ]™J
NÂˆÛX[•ÛÜšÐÝ™˜]Ò[XYÙJXÝ]™TÛÝ\˜ÙKË
NÂˆYˆ

ÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü‘XÛÛ[Z[˜]HÏÈLŠHˆL
HÂˆÛX[•ÛÜšÐÝ™ÛØ˜[[HHŽNÂˆÛX[•ÛÜšÐÝ™˜]Ò[XYÙJÜ˜ÔÛX[Ø[˜\ËË
NÂˆÛX[•ÛÜšÐÝ™ÛØ˜[[HHKŒÂˆBˆÛX[•ÛÜšÐÝ™ÛØ˜[ÛÛ\ÜÚ]SÜ\˜][ÛˆH	Ù\Ý[˜][Û‹Z[‰ÎÂˆÛX[•ÛÜšÐÝ™˜]Ò[XYÙJ[X\ÚÐØ[˜\ËË
NÂˆÛX[•ÛÜšÐÝœ™\ÝÜ™J
NÂ‚ˆÛÛœÝ›Û™S[ÙHHÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü™Ö›Û™S[ÙH	Ø]]ËYÜ›Ý[™	ÎÂˆÛÛœÝ]›ÝHÚ[™ÝË—ØÜ™X]Ü‘]XÝY›ÝÛVHÏÈŽNÂˆÛÛœÝ]ÜHÚ[™ÝË—ØÜ™X]Ü‘]XÝYÜHÏÈŒÂ‚ˆYˆ
›Û™S[ÙHOOH	Ø]]ËYÜ›Ý[™	È	‰ˆ]›ÝŽM	‰ˆ]›ÝˆŒÎ
HÂˆÛÛœÝ\œÛÛ”Ü[ˆHX]›X^
ŒK]›ÝH]Ü
NÂˆÛÛœÝX^ØØ[Q›Ü’XY›ÛÛHHŽˆÈ\œÛÛ”Ü[ŽÂˆÛÛœÝØØ[HHX]›Z[ŠKŒÍ‹X]›X^
KŒ‹X^ØØ[Q›Ü’XY›ÛÛJJNÂˆÛÛœÝ[˜ÚÜ–HÈ
ˆNÂˆÛÛœÝÜ˜Ð›ÝÛVHH]›Ý
ˆÂ‚ˆÝœØ]™J
NÂˆÝ˜[œÛ]J[˜ÚÜ–
NÂˆÝœØØ[JØØ[KØØ[JNÂˆÝ˜[œÛ]JX[˜ÚÜ–\Ü˜Ð›ÝÛVJNÂˆÝ™˜]Ò[XYÙJÛX[•ÛÜšÐØ[˜\ËË
NÂˆÝœ™\ÝÜ™J
NÂˆH[ÙHYˆ
›Û™S[ÙHOOH	ÝØ[[Û›IÊHÂˆÛÛœÝÜš^›Û”ÝH
ÜÝ\ÝÛZ^™\”Ý]K˜Ü™X]Ü’Üš^›Û”ÝÏÈ
HÈLÂˆÛÛœÝÜš^›Û–HHX]œ›Ý[™

ˆÜš^›Û”Ý
NÂ‚ˆÝœØ]™J
NÂˆYˆ
Üš^›Û–HH
HÂˆÝœØ]™J
NÂˆÝ˜™YÚ[”]

NÂˆÝœ™XÝ
Üš^›Û–KËHÜš^›Û–JNÂˆÝ˜Û\

NÂˆÝ™š[\ˆH	ØœšYÚ™\ÜÊŒ‰JHÛÛ˜\Ý
L	JIÎÂˆÝ™˜]Ò[XYÙJXÝ]™TÛÝ\˜ÙKË
NÂˆÝœ™\ÝÜ™J
NÂ‚ˆÛÛœÝÜ˜YHÝ˜Ü™X]S[™X\‘Ü˜YY[
Üš^›Û–HHL‹Üš^›Û–H
È
NÂˆÜ˜Y˜YÛÛÜ”ÝÜ
	Ü™Ø˜J‹‹ŒË
IÊNÂˆÜ˜Y˜YÛÛÜ”ÝÜ
K	Ü™Ø˜J‹‹ŒËMJIÊNÂˆÜ˜Y˜YÛÛÜ”ÝÜ
K	Ü™Ø˜J‹‹ŒËŒMJIÊNÂˆÝ™š[Ý[HHÜ˜YÂˆÝ™š[™XÝ
Üš^›Û–HHL‹ËÍŠNÂˆBˆÝ™˜]Ò[XYÙJÛX[•ÛÜšÐØ[˜\ËË
NÂˆÝœ™\ÝÜ™J
NÂˆH[ÙHÂˆÝ™˜]Ò[XYÙJÛX[•ÛÜšÐØ[˜\ËË
NÂˆBˆH[ÙHÂˆÝ™˜]Ò[XYÙJXÝ]™TÛÝ\˜ÙKË
NÂˆBˆB‚ˆØÜ™X]Ü”ÙYÓÛÜYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\”Ý\
NÂˆNÂ‚ˆØÜ™X]Ü”ÙYÓÛÜYH™\]Y\Ý[š[X][Û‘œ˜[YJ™[™\”Ý\
NÂŸB‚™[˜Ý[Ûˆ[š]Ü™X]Üœ\Ú[\˜XÝ[ÛŠ
HÂˆÛÛœÝØ[˜\ÈHØÝ[Y[™Ù][[Y[žRY
	ØÜ™X]Ü‹[]™KXœ\ÚXØ[˜\ÉÊNÂˆYˆ
XØ[˜\ÊH™]\›ŽÂˆÛÛœÝÝHØ[˜\Ë™Ù]ÛÛ^
	Ì™	ÊNÂˆYˆ
XÝ
H™]\›ŽÂ‚ˆÛÛœÝÔÝ]HHÜÝ\ÝÛZ^™\”Ý]NÂˆÝ˜ÛX\”™XÝ
Ø[˜\ËÚYØ[˜\ËšZYÚ
NÂ‚ˆ]\ÔZ[[™ÈH˜[ÙNÂ‚ˆÛÛœÝZ[]H
JHOˆÂˆYˆ
XÔÝ]K˜Ü™X]Üœ\ÚXÝ]™JH™]\›ŽÂˆÛÛœÝ™XÝHØ[˜\Ë™Ù]›Ý[™[™ÐÛY[™XÝ

NÂˆÛÛœÝØØ[VHØ[˜\ËÚYÈ™XÝÚYÂˆÛÛœÝØØ[VHHØ[˜\ËšZYÚÈ™XÝšZYÚÂˆÛÛœÝH
K˜ÛY[H™XÝ›Y
H
ˆØØ[VÂˆÛÛœÝHH
K˜ÛY[HH™XÝÜ
H
ˆØØ[VNÂˆÛÛœÝˆH
ÔÝ]K˜Ü™X]Üœ\ÚÚ^™HÍJNÂ‚ˆYˆ
P\œ˜^Kš\Ð\œ˜^JÔÝ]K˜Ü™X]Üœ\ÚÝ›ÚÙ\ÊJHÔÝ]K˜Ü™X]Üœ\ÚÝ›ÚÙ\ÈH×NÂˆÔÝ]K˜Ü™X]Üœ\ÚÝ›ÚÙ\Ëœ\Ú
ÈK˜Y]\ÎˆˆJNÂˆNÂ‚ˆØ[˜\Ë›ÛœÚ[\™ÝÛˆH
JHOˆÂˆYˆ
XÔÝ]K˜Ü™X]Üœ\ÚXÝ]™JH™]\›ŽÂˆ\ÔZ[[™ÈHYNÂˆžHÈØ[˜\ËœÙ]Ú[\Ø\\™JKœÚ[\’Y
NÈHØ]Ú
ÊHßBˆZ[]
JNÂˆNÂ‚ˆØ[˜\Ë›ÛœÚ[\›[Ý™HH
JHOˆÂˆYˆ
Z\ÔZ[[™ÈXÔÝ]K˜Ü™X]Üœ\ÚXÝ]™JH™]\›ŽÂˆZ[]
JNÂˆNÂ‚ˆØ[˜\Ë›ÛœÚ[\\H

HOˆÈ\ÔZ[[™ÈH˜[ÙNÈNÂˆØ[˜\Ë›ÛœÚ[\˜Ø[˜Ù[H

HOˆÈ\ÔZ[[™ÈH˜[ÙNÈNÂŸB‚šYˆ
\[ÙˆÚ[™ÝÈOOH	Ý[™Yš[™Y	ÊHÂˆÚ[™ÝË˜\TÙ[XÝYÛY\YÙU[\]HH\TÙ[XÝYÛY\YÙU[\]NÂˆÚ[™ÝË›Ü[•Ü[\]PÝ\ÝÛZ^™\ˆHÜ[•Ü[\]PÝ\ÝÛZ^™\ŽÂŸB