(() => {
  const ASSET_ROOT = '/assets/grid-timeline-callout/';
  const DURATION = 6.2;
  const MAX_LEN = 28;

  const clamp = (n, lo = 0, hi = 1) => Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
  const mix = (a, b, t) => a + (b - a) * t;
  const span = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  const smoother = t => { const x = clamp(t); return x * x * x * (x * (x * 6 - 15) + 10); };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeOutQuad = t => 1 - (1 - clamp(t)) * (1 - clamp(t));
  const cleanText = (v, max = MAX_LEN) => Array.from(String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '')).slice(0, max).join('');
  const pw = (t, pts) => {
    if (t <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], smooth(span(t, pts[i - 1][0], pts[i][0])));
    }
    return pts[pts.length - 1][1];
  };

  const PRESETS = {
    'Golden Grid (Classic)': {
      bg: '#010101', grid: 'rgba(64, 64, 68, 0.13)', gridEdge: 'rgba(72, 72, 76, 0.05)',
      textCore: '#f8f496', textGlow: '236, 196, 82', accent: '#bba959',
      arrowCore: '#f2830f', arrowRed: '#ca2a05',
      iconCol: '#f1c11b', laserY: '#f9fa9f', laserGlow: '245, 196, 48', greenLine: '#1ea634',
      billBg: '#d8cfb8', billInk: '#3d3324'
    },
    'Midnight Finance (Cyan)': {
      bg: '#010306', grid: 'rgba(60, 96, 122, 0.18)', gridEdge: 'rgba(78, 130, 175, 0.06)',
      textCore: '#e6f6ff', textGlow: '56, 189, 248', accent: '#7dd3fc',
      arrowCore: '#ef4444', arrowRed: '#991b1b',
      iconCol: '#7dd3fc', laserY: '#bae6fd', laserGlow: '56, 189, 248', greenLine: '#38bdf8',
      billBg: '#d4dce6', billInk: '#1e3a5f'
    },
    'Crisis Red (Crash)': {
      bg: '#040101', grid: 'rgba(92, 56, 56, 0.18)', gridEdge: 'rgba(130, 68, 68, 0.06)',
      textCore: '#fee2e2', textGlow: '239, 68, 68', accent: '#d97757',
      arrowCore: '#f97316', arrowRed: '#b91c1c',
      iconCol: '#fbbf24', laserY: '#fde68a', laserGlow: '245, 158, 11', greenLine: '#ef4444',
      billBg: '#e2d8ce', billInk: '#5c2620'
    }
  };
  const PRESET_NAMES = Object.keys(PRESETS);

  const fields = [
    ['gtPreset', 'Color preset', PRESET_NAMES],
    ['gtTimeText', 'Opening timeline text', 'OVER A DECADE'],
    ['gtAmountText', 'Callout amount / stat', '$ 15,000'],
    ['gtShowBills', 'Fanned vintage banknotes', ['On', 'Off']],
    ['gtShowTrend', 'Crash arrow & artifacts', ['On', 'Off']],
    ['gtShowArtifacts', 'Wireframe museum icons', ['On', 'Off']],
    ['gtAccent', 'Circle & glow color', '#bba959'],
    ['gtBillImg', 'Replace banknote photo', 'image', null, null, '']
  ];

  // Full cubic-Bezier handwritten italic marker glyph set (shared style with dual-comparison-bars.js)
  const GLYPHS = {
    '$': [
      [[0.80,0.31], [0.72,0.18, 0.24,0.18, 0.20,0.35], [0.17,0.49, 0.84,0.49, 0.80,0.67], [0.76,0.82, 0.26,0.85, 0.16,0.70]],
      [[0.51,0.10], [0.50,0.38, 0.49,0.64, 0.48,0.90]]
    ],
    '€': [
      [[0.84,0.30], [0.64,0.18, 0.24,0.20, 0.22,0.52], [0.20,0.82, 0.62,0.86, 0.84,0.74]],
      [[0.10,0.44], [0.34,0.44, 0.54,0.44, 0.72,0.44]],
      [[0.10,0.60], [0.34,0.60, 0.54,0.60, 0.70,0.60]]
    ],
    '£': [
      [[0.82,0.32], [0.74,0.18, 0.36,0.18, 0.34,0.44], [0.32,0.62, 0.26,0.74, 0.14,0.82], [0.36,0.80, 0.62,0.82, 0.86,0.80]],
      [[0.16,0.52], [0.36,0.52, 0.54,0.52, 0.72,0.52]]
    ],
    '¥': [
      [[0.16,0.22], [0.30,0.32, 0.42,0.40, 0.50,0.48]],
      [[0.84,0.22], [0.70,0.32, 0.58,0.40, 0.50,0.48]],
      [[0.50,0.48], [0.50,0.60, 0.50,0.72, 0.50,0.82]],
      [[0.22,0.56], [0.40,0.56, 0.60,0.56, 0.78,0.56]],
      [[0.24,0.73], [0.40,0.73, 0.60,0.73, 0.76,0.73]]
    ],
    '0': [[[0.52,0.22], [0.16,0.22, 0.10,0.52, 0.14,0.68], [0.18,0.82, 0.46,0.84, 0.62,0.80], [0.84,0.75, 0.90,0.46, 0.84,0.32], [0.79,0.23, 0.66,0.22, 0.52,0.22]]],
    '1': [[[0.22,0.36], [0.34,0.30, 0.46,0.24, 0.54,0.22], [0.52,0.42, 0.50,0.62, 0.48,0.82]], [[0.16,0.82], [0.38,0.81, 0.62,0.81, 0.84,0.80]]],
    '2': [[[0.14,0.37], [0.18,0.18, 0.78,0.16, 0.84,0.35], [0.88,0.50, 0.40,0.66, 0.12,0.82], [0.36,0.80, 0.64,0.81, 0.88,0.80]]],
    '3': [[[0.16,0.30], [0.38,0.18, 0.82,0.18, 0.82,0.36], [0.82,0.46, 0.58,0.50, 0.40,0.50], [0.64,0.50, 0.88,0.56, 0.86,0.70], [0.84,0.84, 0.34,0.86, 0.12,0.75]]],
    '4': [[[0.66,0.22], [0.46,0.36, 0.24,0.50, 0.10,0.62], [0.36,0.61, 0.64,0.60, 0.92,0.60]], [[0.68,0.22], [0.66,0.42, 0.65,0.62, 0.64,0.82]]],
    '5': [[[0.84,0.23], [0.62,0.22, 0.40,0.22, 0.20,0.23], [0.18,0.33, 0.18,0.42, 0.18,0.50], [0.42,0.42, 0.86,0.44, 0.86,0.64], [0.86,0.82, 0.38,0.86, 0.12,0.76]]],
    '6': [[[0.76,0.22], [0.44,0.22, 0.16,0.40, 0.14,0.64], [0.12,0.84, 0.48,0.85, 0.72,0.78], [0.88,0.72, 0.88,0.52, 0.64,0.48], [0.42,0.45, 0.22,0.52, 0.16,0.63]]],
    '7': [[[0.12,0.25], [0.38,0.21, 0.64,0.21, 0.88,0.22], [0.70,0.42, 0.50,0.64, 0.34,0.82]]],
    '8': [[[0.52,0.48], [0.16,0.42, 0.14,0.22, 0.50,0.22], [0.84,0.22, 0.86,0.42, 0.52,0.48], [0.14,0.56, 0.12,0.82, 0.50,0.82], [0.88,0.82, 0.88,0.56, 0.52,0.48]]],
    '9': [[[0.82,0.40], [0.68,0.54, 0.28,0.56, 0.16,0.42], [0.08,0.32, 0.22,0.20, 0.52,0.22], [0.82,0.23, 0.90,0.36, 0.74,0.58], [0.62,0.70, 0.46,0.78, 0.28,0.83]]],
    'A': [[[0.12,0.82], [0.24,0.56, 0.38,0.34, 0.50,0.22], [0.64,0.36, 0.78,0.58, 0.88,0.82]], [[0.24,0.58], [0.42,0.57, 0.60,0.57, 0.76,0.58]]],
    'B': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.22], [0.58,0.20, 0.82,0.24, 0.80,0.38], [0.78,0.48, 0.54,0.51, 0.22,0.51], [0.60,0.51, 0.88,0.56, 0.86,0.70], [0.84,0.82, 0.52,0.84, 0.20,0.82]]],
    'C': [[[0.84,0.32], [0.68,0.18, 0.22,0.18, 0.16,0.52], [0.12,0.82, 0.62,0.88, 0.86,0.72]]],
    'D': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.22], [0.66,0.20, 0.90,0.34, 0.88,0.54], [0.86,0.74, 0.62,0.84, 0.20,0.82]]],
    'E': [[[0.82,0.22], [0.58,0.22, 0.36,0.22, 0.18,0.23], [0.18,0.44, 0.18,0.64, 0.18,0.82], [0.42,0.82, 0.64,0.82, 0.86,0.81]], [[0.20,0.52], [0.40,0.52, 0.58,0.52, 0.74,0.52]]],
    'F': [[[0.82,0.22], [0.58,0.22, 0.36,0.22, 0.18,0.23], [0.18,0.44, 0.18,0.64, 0.18,0.82]], [[0.20,0.52], [0.40,0.52, 0.58,0.52, 0.74,0.52]]],
    'G': [[[0.84,0.32], [0.68,0.18, 0.20,0.18, 0.15,0.52], [0.11,0.82, 0.62,0.86, 0.84,0.74], [0.86,0.66, 0.86,0.58, 0.84,0.54], [0.70,0.54, 0.58,0.54, 0.48,0.54]]],
    'H': [[[0.18,0.22], [0.18,0.42, 0.18,0.62, 0.18,0.82]], [[0.82,0.22], [0.82,0.42, 0.82,0.62, 0.82,0.82]], [[0.18,0.52], [0.40,0.52, 0.60,0.52, 0.82,0.52]]],
    'I': [[[0.26,0.22], [0.44,0.22, 0.60,0.22, 0.74,0.22]], [[0.50,0.22], [0.50,0.42, 0.50,0.62, 0.50,0.82]], [[0.24,0.82], [0.44,0.82, 0.60,0.82, 0.76,0.82]]],
    'J': [[[0.74,0.22], [0.74,0.42, 0.74,0.60, 0.72,0.72], [0.68,0.84, 0.28,0.88, 0.18,0.72]]],
    'K': [[[0.18,0.22], [0.18,0.42, 0.18,0.62, 0.18,0.82]], [[0.82,0.22], [0.60,0.36, 0.38,0.48, 0.22,0.54]], [[0.34,0.48], [0.52,0.60, 0.68,0.72, 0.86,0.82]]],
    'L': [[[0.20,0.22], [0.20,0.44, 0.20,0.64, 0.20,0.82], [0.44,0.82, 0.66,0.82, 0.86,0.82]]],
    'M': [[[0.12,0.82], [0.14,0.58, 0.16,0.36, 0.20,0.22], [0.30,0.38, 0.42,0.52, 0.50,0.64], [0.60,0.52, 0.70,0.38, 0.80,0.22], [0.84,0.38, 0.86,0.60, 0.88,0.82]]],
    'N': [[[0.16,0.82], [0.16,0.58, 0.18,0.38, 0.18,0.22], [0.40,0.42, 0.60,0.62, 0.82,0.82], [0.82,0.62, 0.84,0.42, 0.84,0.22]]],
    'O': [[[0.50,0.22], [0.14,0.22, 0.10,0.52, 0.16,0.70], [0.22,0.84, 0.54,0.85, 0.76,0.78], [0.90,0.70, 0.90,0.36, 0.76,0.26], [0.68,0.22, 0.60,0.22, 0.50,0.22]]],
    'P': [[[0.20,0.82], [0.20,0.60, 0.20,0.40, 0.20,0.22], [0.62,0.20, 0.88,0.26, 0.86,0.42], [0.84,0.56, 0.56,0.58, 0.22,0.56]]],
    'Q': [[[0.50,0.22], [0.14,0.22, 0.10,0.52, 0.16,0.70], [0.22,0.84, 0.54,0.85, 0.76,0.78], [0.90,0.70, 0.90,0.36, 0.76,0.26], [0.68,0.22, 0.60,0.22, 0.50,0.22]], [[0.56,0.66], [0.68,0.74, 0.80,0.80, 0.90,0.86]]],
    'R': [[[0.20,0.82], [0.20,0.60, 0.20,0.40, 0.20,0.22], [0.62,0.20, 0.86,0.24, 0.84,0.40], [0.82,0.54, 0.54,0.56, 0.22,0.54]], [[0.46,0.55], [0.60,0.66, 0.74,0.74, 0.88,0.82]]],
    'S': [[[0.84,0.30], [0.70,0.16, 0.20,0.18, 0.18,0.36], [0.16,0.50, 0.88,0.48, 0.86,0.68], [0.84,0.84, 0.30,0.88, 0.14,0.72]]],
    'T': [[[0.10,0.23], [0.36,0.22, 0.64,0.22, 0.90,0.23]], [[0.50,0.23], [0.50,0.44, 0.50,0.64, 0.49,0.82]]],
    'U': [[[0.16,0.22], [0.16,0.46, 0.14,0.68, 0.24,0.76], [0.36,0.86, 0.66,0.86, 0.78,0.74], [0.86,0.66, 0.84,0.46, 0.84,0.22]]],
    'V': [[[0.12,0.22], [0.24,0.44, 0.38,0.64, 0.50,0.82], [0.62,0.64, 0.76,0.44, 0.88,0.22]]],
    'W': [[[0.08,0.22], [0.14,0.48, 0.20,0.68, 0.28,0.82], [0.36,0.66, 0.44,0.50, 0.50,0.38], [0.56,0.50, 0.64,0.66, 0.72,0.82], [0.80,0.68, 0.86,0.48, 0.92,0.22]]],
    'X': [[[0.14,0.22], [0.38,0.42, 0.62,0.62, 0.86,0.82]], [[0.86,0.22], [0.62,0.42, 0.38,0.62, 0.14,0.82]]],
    'Y': [[[0.14,0.22], [0.28,0.36, 0.40,0.46, 0.50,0.54]], [[0.86,0.22], [0.72,0.36, 0.60,0.46, 0.50,0.54]], [[0.50,0.54], [0.50,0.64, 0.50,0.74, 0.49,0.82]]],
    'Z': [[[0.14,0.23], [0.40,0.22, 0.64,0.22, 0.86,0.23], [0.62,0.44, 0.38,0.64, 0.14,0.82], [0.40,0.82, 0.64,0.82, 0.88,0.82]]],
    ',': [[[0.58,0.68], [0.54,0.76, 0.46,0.82, 0.36,0.87]]],
    '.': [[[0.48,0.79], [0.50,0.80, 0.51,0.81, 0.52,0.82]]],
    ':': [[[0.48,0.38], [0.50,0.39, 0.51,0.40, 0.52,0.41]], [[0.48,0.76], [0.50,0.77, 0.51,0.78, 0.52,0.79]]],
    '/': [[[0.78,0.20], [0.58,0.42, 0.40,0.64, 0.22,0.84]]],
    '%': [[[0.82,0.23], [0.60,0.43, 0.38,0.63, 0.18,0.82]], [[0.26,0.24], [0.12,0.24, 0.12,0.42, 0.26,0.42], [0.40,0.42, 0.40,0.24, 0.26,0.24]], [[0.74,0.62], [0.60,0.62, 0.60,0.80, 0.74,0.80], [0.88,0.80, 0.88,0.62, 0.74,0.62]]],
    '+': [[[0.18,0.52], [0.40,0.52, 0.62,0.52, 0.82,0.52]], [[0.50,0.28], [0.50,0.44, 0.50,0.60, 0.50,0.76]]],
    '-': [[[0.20,0.52], [0.40,0.52, 0.60,0.52, 0.80,0.52]]],
    '!': [[[0.50,0.22], [0.50,0.40, 0.50,0.54, 0.50,0.66]], [[0.49,0.79], [0.50,0.80, 0.51,0.81, 0.51,0.82]]],
    '?': [[[0.20,0.34], [0.24,0.18, 0.82,0.18, 0.80,0.38], [0.78,0.52, 0.52,0.54, 0.50,0.66]], [[0.49,0.79], [0.50,0.80, 0.51,0.81, 0.51,0.82]]],
    "'": [[[0.50,0.20], [0.48,0.28, 0.46,0.34, 0.44,0.38]]],
    '(': [[[0.66,0.18], [0.36,0.32, 0.36,0.68, 0.66,0.86]]],
    ')': [[[0.34,0.18], [0.64,0.32, 0.64,0.68, 0.34,0.86]]],
    'a': [[[0.78,0.50], [0.66,0.38, 0.20,0.40, 0.16,0.64], [0.14,0.82, 0.56,0.86, 0.78,0.70]], [[0.80,0.44], [0.78,0.58, 0.78,0.72, 0.80,0.82]]],
    'b': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.52], [0.42,0.38, 0.86,0.40, 0.86,0.62], [0.86,0.82, 0.44,0.86, 0.20,0.74]]],
    'c': [[[0.82,0.50], [0.66,0.38, 0.20,0.40, 0.18,0.62], [0.16,0.84, 0.64,0.86, 0.84,0.74]]],
    'd': [[[0.80,0.22], [0.80,0.42, 0.80,0.62, 0.80,0.82]], [[0.80,0.52], [0.58,0.38, 0.14,0.40, 0.14,0.62], [0.14,0.82, 0.56,0.86, 0.80,0.74]]],
    'e': [[[0.18,0.62], [0.42,0.61, 0.66,0.60, 0.84,0.58], [0.84,0.38, 0.20,0.36, 0.16,0.62], [0.14,0.84, 0.60,0.86, 0.84,0.76]]],
    'f': [[[0.78,0.26], [0.64,0.18, 0.44,0.20, 0.42,0.38], [0.40,0.54, 0.40,0.68, 0.40,0.82]], [[0.18,0.46], [0.36,0.46, 0.54,0.46, 0.72,0.46]]],
    'g': [[[0.80,0.48], [0.62,0.38, 0.18,0.40, 0.16,0.62], [0.14,0.82, 0.58,0.84, 0.80,0.70]], [[0.80,0.44], [0.80,0.62, 0.80,0.78, 0.76,0.90], [0.70,1.00, 0.34,1.00, 0.18,0.92]]],
    'h': [[[0.20,0.22], [0.20,0.42, 0.20,0.62, 0.20,0.82]], [[0.20,0.56], [0.38,0.40, 0.82,0.38, 0.82,0.58], [0.82,0.68, 0.82,0.76, 0.82,0.82]]],
    'i': [[[0.50,0.44], [0.50,0.58, 0.50,0.70, 0.50,0.82]], [[0.49,0.26], [0.50,0.27, 0.51,0.28, 0.52,0.28]]],
    'j': [[[0.58,0.44], [0.58,0.62, 0.58,0.78, 0.54,0.90], [0.48,1.00, 0.26,1.00, 0.16,0.90]], [[0.57,0.26], [0.58,0.27, 0.59,0.28, 0.60,0.28]]],
    'k': [[[0.22,0.22], [0.22,0.42, 0.22,0.62, 0.22,0.82]], [[0.78,0.44], [0.58,0.54, 0.40,0.60, 0.24,0.64]], [[0.38,0.60], [0.54,0.68, 0.68,0.76, 0.82,0.82]]],
    'l': [[[0.48,0.22], [0.48,0.42, 0.48,0.62, 0.48,0.74], [0.48,0.82, 0.58,0.84, 0.72,0.80]]],
    'm': [[[0.10,0.44], [0.10,0.58, 0.10,0.70, 0.10,0.82]], [[0.10,0.54], [0.24,0.40, 0.48,0.40, 0.50,0.56], [0.50,0.66, 0.50,0.74, 0.50,0.82]], [[0.50,0.54], [0.64,0.40, 0.88,0.40, 0.90,0.56], [0.90,0.66, 0.90,0.74, 0.90,0.82]]],
    'n': [[[0.18,0.44], [0.18,0.58, 0.18,0.70, 0.18,0.82]], [[0.18,0.56], [0.36,0.40, 0.82,0.38, 0.82,0.58], [0.82,0.68, 0.82,0.76, 0.82,0.82]]],
    'o': [[[0.50,0.42], [0.18,0.42, 0.14,0.62, 0.18,0.74], [0.24,0.84, 0.66,0.86, 0.80,0.76], [0.90,0.66, 0.86,0.44, 0.50,0.42]]],
    'p': [[[0.20,0.44], [0.20,0.62, 0.20,0.80, 0.20,0.98]], [[0.20,0.52], [0.42,0.38, 0.86,0.40, 0.86,0.62], [0.86,0.82, 0.44,0.86, 0.20,0.74]]],
    'q': [[[0.80,0.44], [0.80,0.62, 0.80,0.80, 0.80,0.98]], [[0.80,0.52], [0.58,0.38, 0.14,0.40, 0.14,0.62], [0.14,0.82, 0.56,0.86, 0.80,0.74]]],
    'r': [[[0.22,0.44], [0.22,0.58, 0.22,0.70, 0.22,0.82]], [[0.22,0.58], [0.34,0.42, 0.62,0.38, 0.80,0.46]]],
    's': [[[0.80,0.50], [0.64,0.38, 0.20,0.40, 0.18,0.54], [0.18,0.66, 0.84,0.62, 0.82,0.74], [0.78,0.86, 0.30,0.88, 0.16,0.76]]],
    't': [[[0.48,0.28], [0.48,0.46, 0.48,0.64, 0.50,0.76], [0.52,0.84, 0.68,0.84, 0.80,0.78]], [[0.20,0.45], [0.40,0.44, 0.60,0.44, 0.78,0.44]]],
    'u': [[[0.18,0.44], [0.18,0.58, 0.18,0.70, 0.26,0.78], [0.40,0.86, 0.68,0.84, 0.80,0.70]], [[0.80,0.44], [0.80,0.58, 0.80,0.70, 0.80,0.82]]],
    'v': [[[0.14,0.44], [0.26,0.58, 0.38,0.72, 0.50,0.82], [0.62,0.72, 0.74,0.58, 0.86,0.44]]],
    'w': [[[0.08,0.44], [0.16,0.60, 0.22,0.72, 0.28,0.82], [0.36,0.70, 0.44,0.60, 0.50,0.52], [0.56,0.60, 0.64,0.70, 0.72,0.82], [0.78,0.72, 0.86,0.60, 0.92,0.44]]],
    'x': [[[0.16,0.44], [0.38,0.56, 0.62,0.70, 0.84,0.82]], [[0.84,0.44], [0.62,0.56, 0.38,0.70, 0.16,0.82]]],
    'y': [[[0.18,0.44], [0.28,0.58, 0.40,0.70, 0.52,0.78]], [[0.84,0.44], [0.68,0.62, 0.50,0.82, 0.32,0.98]]],
    'z': [[[0.16,0.45], [0.40,0.44, 0.62,0.44, 0.84,0.45], [0.62,0.58, 0.40,0.70, 0.16,0.82], [0.40,0.82, 0.62,0.82, 0.86,0.82]]]
  };
  const GLYPH_BOX_W = { '$':0.66, '1':0.68, '4':0.82, 'I':0.46, 'M':0.94, 'W':0.98, 'i':0.30, 'l':0.34, 'j':0.34, 'f':0.48, 'r':0.52, 't':0.48, 'm':0.96, 'w':0.96, ',':0.38, '.':0.30, ':':0.30, '!':0.32, "'":0.28, '(':0.36, ')':0.36, '%':0.86, '+':0.72, '-':0.72, '/':0.54, ' ':0.56 };
  const GLYPH_ADV   = { '$':0.82, '1':0.74, '4':0.86, 'I':0.52, 'M':1.00, 'W':1.04, 'i':0.36, 'l':0.38, 'j':0.40, 'f':0.54, 'r':0.56, 't':0.54, 'm':1.02, 'w':1.02, ',':0.42, '.':0.30, ':':0.34, '!':0.38, "'":0.32, '(':0.40, ')':0.40, '%':0.94, '+':0.80, '-':0.80, '/':0.60, ' ':0.64 };
  const hasOwnGlyph = ch => Object.prototype.hasOwnProperty.call(GLYPHS, ch);
  const normGlyphKey = ch => hasOwnGlyph(ch) ? ch : (hasOwnGlyph(ch.toUpperCase()) ? ch.toUpperCase() : ch);

  const ready = im => im && im.complete && im.naturalWidth > 0;
  const texCache = {};

  function measureGlyphText(text, capH, tracking = 0.01) {
    const chars = Array.from(cleanText(text, MAX_LEN)).map(normGlyphKey);
    const getAdv = ch => (Object.prototype.hasOwnProperty.call(GLYPH_ADV, ch) ? GLYPH_ADV[ch] : 0.80) * capH;
    const track = tracking * capH;
    return Math.max(0.01, chars.reduce((s, ch) => s + getAdv(ch) + track, -track));
  }

  function strokeGlyphPass(ctx, chars, totalW, capH, tracking, lw, strokeStyle, blurCol, blurAmt, comp = 'source-over') {
    const getBox = ch => (Object.prototype.hasOwnProperty.call(GLYPH_BOX_W, ch) ? GLYPH_BOX_W[ch] : 0.82) * capH;
    const getAdv = ch => (Object.prototype.hasOwnProperty.call(GLYPH_ADV, ch) ? GLYPH_ADV[ch] : 0.80) * capH;
    const track = tracking * capH;
    let px = -totalW * 0.5;
    const py = -capH * 0.5;
    ctx.globalCompositeOperation = comp;
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = blurAmt > 0 ? blurCol : 'transparent';
    ctx.shadowBlur = Math.min(80, blurAmt);
    for (const ch of chars) {
      const advW = getAdv(ch);
      const boxW = getBox(ch);
      const ox = (advW - boxW) * 0.5;
      if (hasOwnGlyph(ch)) {
        for (const segs of GLYPHS[ch]) {
          ctx.beginPath();
          ctx.moveTo(px + ox + segs[0][0] * boxW, py + segs[0][1] * capH);
          for (let i = 1; i < segs.length; i++) {
            const s = segs[i];
            ctx.bezierCurveTo(
              px + ox + s[0] * boxW, py + s[1] * capH,
              px + ox + s[2] * boxW, py + s[3] * capH,
              px + ox + s[4] * boxW, py + s[5] * capH
            );
          }
          ctx.stroke();
        }
      }
      px += advW + track;
    }
  }

  function drawGlowMarkerText(ctx, text, cx, cy, capH, coreHex, glowRgb, alpha = 1, tracking = 0.01, maxW = 0) {
    if (alpha <= 0.01 || capH <= 2) return;
    const str = cleanText(text, MAX_LEN);
    const chars = Array.from(str).map(normGlyphKey);
    if (!chars.length) return;
    const totalW = measureGlyphText(str, capH, tracking);
    const sx = maxW > 0 && totalW > maxW ? maxW / totalW : 1;
    const lw = Math.max(2.0, capH * 0.106);

    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.translate(cx, cy);
    ctx.transform(1, 0, -0.21, 1, 0, 0); // MagnatesMedia italic slant ~11.8°
    ctx.scale(sx, 1);

    // Subtle warm-dominant chromatic aberration ghosts with gentle blur
    const ca = Math.max(1.2, capH * 0.024);
    ctx.save(); ctx.translate(-ca * 1.1, ca * 0.25);
    strokeGlyphPass(ctx, chars, totalW, capH, tracking, lw * 1.10, 'rgba(255, 74, 22, 0.24)', 'rgba(255, 74, 22, 0.42)', capH * 0.045, 'screen');
    ctx.restore();
    ctx.save(); ctx.translate(ca * 1.0, -ca * 0.2);
    strokeGlyphPass(ctx, chars, totalW, capH, tracking, lw * 1.06, 'rgba(68, 224, 90, 0.16)', 'rgba(68, 224, 90, 0.42)', capH * 0.04, 'screen');
    ctx.restore();

    // Golden-amber bloom matching REF H=20..25 + crisp cream-yellow core
    strokeGlyphPass(ctx, chars, totalW, capH, tracking, lw * 1.38, 'rgba(238, 166, 38, 0.58)', `rgba(${glowRgb}, 0.92)`, capH * 0.72, 'screen');
    strokeGlyphPass(ctx, chars, totalW, capH, tracking, lw * 1.16, 'rgba(252, 224, 116, 0.78)', `rgba(${glowRgb}, 0.94)`, capH * 0.34, 'screen');
    strokeGlyphPass(ctx, chars, totalW, capH, tracking, lw * 0.96, coreHex, 'rgba(255, 232, 112, 0.68)', capH * 0.10, 'source-over');
    ctx.restore();
  }

  // Dark metallic barrel-warped perspective grid (7x4 square cells, k=0.21, blurred charcoal + radial lens CA!)
  function drawGrungeGrid(ctx, w, h, preset, zoom, shiftX = 0, shiftY = 0, rotRad = 0) {
    ctx.fillStyle = preset.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w * 0.5 + shiftX, h * 0.5 + shiftY);
    ctx.rotate(rotRad);
    ctx.scale(zoom, zoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    const cols = 7, rows = 4; // odd cols keeps center clear of a vertical line slicing text!
    const warp = (u, v) => {
      const dx = u - 0.5, dy = v - 0.5;
      const r2 = dx * dx + dy * dy;
      const k = 0.21;
      return [(0.5 + dx * (1 + k * r2)) * w, (0.5 + dy * (1 + k * r2)) * h];
    };
    const drawSet = (col, lw) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      for (let i = -2; i <= cols + 2; i++) {
        const u = i / cols;
        ctx.beginPath();
        for (let s = 0; s <= 18; s++) {
          const v = -0.35 + (s / 18) * 1.7;
          const [px, py] = warp(u, v);
          const wob = Math.sin(v * 14 + i * 2.1) * w * 0.0022 + Math.sin(v * 47 + i * 5.3) * w * 0.0007;
          if (s === 0) ctx.moveTo(px + wob, py);
          else ctx.lineTo(px + wob, py);
        }
        ctx.stroke();
      }
      for (let j = -2; j <= rows + 2; j++) {
        const v = j / rows;
        ctx.beginPath();
        for (let s = 0; s <= 22; s++) {
          const u = -0.35 + (s / 22) * 1.7;
          const [px, py] = warp(u, v);
          const wob = Math.sin(u * 13 + j * 1.7) * h * 0.0028 + Math.sin(u * 43 + j * 4.1) * h * 0.0008;
          if (s === 0) ctx.moveTo(px, py + wob);
          else ctx.lineTo(px, py + wob);
        }
        ctx.stroke();
      }
    };
    const drawRadialPass = (col, lw, sx, sy) => {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(sx, sy);
      ctx.translate(-w * 0.5, -h * 0.5);
      drawSet(col, lw);
      ctx.restore();
    };

    const baseLW = Math.max(6.5, h * 0.0155);
    const canFilter = typeof ctx.filter === 'string';
    if (canFilter) ctx.filter = 'blur(3.0px)';
    // Radial outward lens CA (0px at center, ±3.5px at frame edges!)
    drawRadialPass('rgba(140, 48, 42, 0.07)', baseLW * 1.12, 1.006, 1.004);
    drawRadialPass('rgba(46, 120, 112, 0.07)', baseLW * 1.12, 0.995, 0.996);
    drawSet(preset.grid, baseLW);
    drawSet(preset.gridEdge, baseLW * 0.42);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  function drawLaserBar(ctx, x0, x1, y, thick, coreCol, glowRgb, alpha, tailRightCol = null, w = 1280, opts = null) {
    if (alpha <= 0.01) return;
    const o = opts || {};
    const hH = thick * (o.haloMult || 5.0);
    const barW = Math.max(0, x1 - x0);
    const softL = o.softLeft || 0;
    const softR = o.softRight || 0;

    // Optional soft-feathered horizontal mask via scratch canvas so tips never cliff!
    const useMask = softL > 0 || softR > 0;
    let target = ctx;
    if (useMask) {
      const ch = Math.max(24, Math.ceil(hH * 1.4));
      if (!texCache.laserSc || texCache.laserSc.width !== w || texCache.laserSc.height !== ch) {
        const lc = document.createElement('canvas'); lc.width = w; lc.height = ch;
        texCache.laserSc = lc;
      }
      target = texCache.laserSc.getContext('2d');
      target.clearRect(0, 0, w, ch);
      target.save();
      target.translate(0, ch * 0.5 - y);
    }

    target.save();
    target.globalAlpha = useMask ? 1 : clamp(alpha, 0, 1);
    target.globalCompositeOperation = 'screen';

    // Optional feathered green tail extending rightwards from x1 (drawn directly to ctx when masked so softR tapers cleanly!)
    if (!useMask && tailRightCol && x1 < w) {
      const th = Math.max(2.5, thick * 0.36);
      const tEnd = o.tailLen ? Math.min(w, x1 + o.tailLen) : w;
      const tStart = x1 + 2;
      if (tEnd > tStart) {
        const tv = target.createLinearGradient(tStart, 0, tEnd, 0);
        tv.addColorStop(0.0, tailRightCol);
        tv.addColorStop(1.0, 'rgba(0,0,0,0)');
        target.fillStyle = tv;
        target.fillRect(tStart, y - th * 0.5, tEnd - tStart, th);
      }
    }

    // Outer soft halo
    const hg = target.createLinearGradient(0, y - hH * 0.5, 0, y + hH * 0.5);
    hg.addColorStop(0.00, `rgba(${glowRgb}, 0)`);
    hg.addColorStop(0.30, `rgba(${glowRgb}, 0.24)`);
    hg.addColorStop(0.50, `rgba(${glowRgb}, 0.72)`);
    hg.addColorStop(0.70, `rgba(${glowRgb}, 0.24)`);
    hg.addColorStop(1.00, `rgba(${glowRgb}, 0)`);
    target.fillStyle = hg;
    target.fillRect(x0, y - hH * 0.5, barW, hH);

    // Core (soft Gaussian gradient optionally tinted L->R!)
    if (o.softCore) {
      const cg = target.createLinearGradient(0, y - thick * 0.72, 0, y + thick * 0.72);
      cg.addColorStop(0.00, 'rgba(255,255,255,0)');
      cg.addColorStop(0.24, coreCol);
      cg.addColorStop(0.50, o.corePeak || coreCol);
      cg.addColorStop(0.76, coreCol);
      cg.addColorStop(1.00, 'rgba(255,255,255,0)');
      target.fillStyle = cg;
      target.fillRect(x0, y - thick * 0.72, barW, thick * 1.44);
      if (o.coreGradEnd) {
        target.save();
        const lg = target.createLinearGradient(x0, 0, x1, 0);
        lg.addColorStop(0.0, 'rgba(255,255,210,0.22)');
        lg.addColorStop(1.0, 'rgba(0,0,0,0)');
        target.fillStyle = lg;
        target.fillRect(x0, y - thick * 0.38, barW, thick * 0.76);
        target.restore();
      }
    } else if (o.coreGradEnd) {
      const lg = target.createLinearGradient(x0, 0, x1, 0);
      lg.addColorStop(0.0, coreCol);
      lg.addColorStop(1.0, o.coreGradEnd);
      target.fillStyle = lg;
      target.fillRect(x0, y - thick * 0.48, barW, thick * 0.96);
    } else {
      target.fillStyle = coreCol;
      target.fillRect(x0, y - thick * 0.48, barW, thick * 0.96);
    }
    target.restore();

    if (useMask) {
      const ch = texCache.laserSc.height;
      target.restore();
      target.save();
      target.globalCompositeOperation = 'destination-in';
      const mg = target.createLinearGradient(0, 0, w, 0);
      const u0 = clamp(x0 / w, 0, 1);
      const uL = clamp((x0 + softL) / w, u0, 1);
      const uR = clamp((x1 - softR) / w, uL, 1);
      const u1 = clamp((x1 + 2) / w, uR, 1);
      if (softL > 0) {
        mg.addColorStop(0.0, 'rgba(255,255,255,0)');
        mg.addColorStop(u0, 'rgba(255,255,255,0)');
        mg.addColorStop(uL, 'rgba(255,255,255,1)');
      } else {
        mg.addColorStop(0.0, 'rgba(255,255,255,1)');
      }
      if (softR > 0) {
        mg.addColorStop(uR, 'rgba(255,255,255,1)');
        mg.addColorStop(u1, 'rgba(255,255,255,0)');
        mg.addColorStop(1.0, 'rgba(255,255,255,0)');
      } else {
        mg.addColorStop(1.0, 'rgba(255,255,255,1)');
      }
      target.fillStyle = mg;
      target.fillRect(0, 0, w, ch);
      target.restore();
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.globalCompositeOperation = 'screen';
      if (tailRightCol && x1 < w) {
        const th = Math.max(2.5, thick * 0.36);
        const tEnd = o.tailLen ? Math.min(w, x1 + o.tailLen) : w;
        const tStart = Math.max(0, x1 - softR * 0.5);
        if (tEnd > tStart) {
          const tv = ctx.createLinearGradient(tStart, 0, tEnd, 0);
          tv.addColorStop(0.0, tailRightCol);
          tv.addColorStop(1.0, 'rgba(0,0,0,0)');
          ctx.fillStyle = tv;
          ctx.fillRect(tStart, y - th * 0.5, tEnd - tStart, th);
        }
      }
      ctx.drawImage(texCache.laserSc, 0, y - ch * 0.5);
      ctx.restore();
    }
  }

  // Golden wireframe museum artifacts pinned along arrow vertices (subdivided shatter clouds!)
  function drawWireframeArtifact(ctx, type, cx, cy, sz, col, shatterP, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp(alpha, 0, 1);
    const sp = clamp(shatterP, 0, 1);

    const buildSegs = () => {
      const segs = [];
      const line = (x0, y0, x1, y1) => segs.push([[x0, y0], [x1, y1]]);
      const poly = pts => { for (let i = 1; i < pts.length; i++) segs.push([pts[i - 1], pts[i]]); };

      if (type === 'dino') {
        poly([[-0.54,0.10], [-0.36,-0.08], [-0.08,-0.16], [0.22,-0.10], [0.46,0.06], [0.56,0.16]]);
        poly([[-0.38,-0.06], [-0.54,-0.18], [-0.56,-0.04], [-0.42,0.04]]);
        poly([[-0.26,-0.08], [-0.28,0.28], [-0.14,0.32]]);
        poly([[0.20,-0.08], [0.24,0.28], [0.38,0.32]]);
        poly([[-0.44,0.32], [0.48,0.32]]);
        for (let r = -3; r <= 3; r++) line(r * 0.08, -0.14, r * 0.08 - 0.02, 0.16);
      } else if (type === 'bust') {
        // Organic curved classical Greek female bust (back-top chignon bun, oval face, sloped shoulders, draped waist)
        poly([[-0.08,-0.56], [-0.14,-0.64], [-0.02,-0.68], [0.06,-0.58]]);
        poly([[0.00,-0.56], [-0.12,-0.52], [-0.19,-0.40], [-0.17,-0.22], [-0.04,-0.11], [0.10,-0.16], [0.18,-0.32], [0.16,-0.48], [0.06,-0.56]]);
        line(-0.06, -0.12, -0.09, 0.03); line(0.06, -0.13, 0.10, 0.03);
        poly([[-0.30,0.16], [-0.26,0.06], [-0.14,0.01], [0.14,0.01], [0.27,0.07], [0.31,0.18], [0.24,0.34], [0.20,0.46], [-0.18,0.46], [-0.23,0.34], [-0.30,0.16]]);
        poly([[-0.22,0.18], [-0.10,0.28], [0.00,0.22], [0.10,0.28], [0.22,0.18]]);
        poly([[-0.20,0.36], [0.0,0.39], [0.20,0.36]]);
      } else if (type === 'easel') {
        // Wide canvas frame on tripod easel (no top mast!) with loose curved abstract strokes
        poly([[-0.36,-0.34], [0.36,-0.34], [0.36,0.22], [-0.36,0.22], [-0.36,-0.34]]);
        poly([[-0.28,-0.26], [0.28,-0.26], [0.28,0.14], [-0.28,0.14], [-0.28,-0.26]]);
        poly([[-0.20,-0.02], [-0.06,-0.14], [0.12,-0.06], [0.22,-0.14]]);
        poly([[-0.18,0.04], [-0.02,0.08], [0.16,0.00]]);
        line(-0.40, 0.26, 0.40, 0.26);
        line(-0.22, 0.26, -0.26, 0.50); line(0.22, 0.26, 0.26, 0.50); line(0.0, 0.26, 0.0, 0.48);
      } else if (type === 'vase') {
        // Smooth Greek amphora vase with tucked side handles & centered meander band
        poly([[-0.24,-0.50], [0.24,-0.50], [0.14,-0.34], [0.32,-0.18], [0.36,0.02], [0.32,0.24], [0.16,0.46], [-0.16,0.46], [-0.32,0.24], [-0.36,0.02], [-0.32,-0.18], [-0.14,-0.34], [-0.24,-0.50]]);
        poly([[-0.16,-0.36], [-0.31,-0.31], [-0.33,-0.16], [-0.26,-0.13]]);
        poly([[0.16,-0.36], [0.31,-0.31], [0.33,-0.16], [0.26,-0.13]]);
        line(-0.32, -0.14, 0.32, -0.14);
        line(-0.34, 0.14, 0.34, 0.14);
        const mPts = [];
        for (let k = -2; k <= 2; k++) { const x0 = k * 0.13 - 0.03; mPts.push([x0, -0.02]); mPts.push([x0, 0.11]); mPts.push([x0 + 0.06, 0.11]); mPts.push([x0 + 0.06, 0.02]); }
        poly(mPts);
      } else {
        // Filled classical bust silhouette with drapery base & flourishes
        poly([[-0.12,-0.46], [0.0,-0.56], [0.14,-0.46], [0.12,-0.26], [-0.08,-0.26], [-0.12,-0.46]]);
        poly([[-0.28,0.08], [-0.16,-0.16], [0.16,-0.16], [0.28,0.08], [0.16,0.30], [-0.16,0.30], [-0.28,0.08]]);
        poly([[-0.38,0.30], [-0.16,0.38], [0.16,0.38], [0.38,0.30]]);
        poly([[-0.44,0.22], [-0.50,0.36]]); poly([[0.44,0.22], [0.50,0.36]]);
      }

      // Subdivide segments into shorter shards when shattering so they burst cleanly!
      if (sp > 0.02) {
        const sub = [];
        segs.forEach(([a, b]) => {
          const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const n = sp > 0.5 ? (d > 0.22 ? 4 : 3) : (d > 0.24 ? 3 : 2);
          for (let i = 0; i < n; i++) {
            const t0 = i / n, t1 = (i + 1) / n;
            sub.push([[mix(a[0], b[0], t0), mix(a[1], b[1], t0)], [mix(a[0], b[0], t1), mix(a[1], b[1], t1)]]);
          }
        });
        return sub;
      }
      return segs;
    };

    const segs = buildSegs();

    // Solid golden inner silhouette fill for bust2 (matches REF 0.90s/1.20s!)
    if (type === 'bust2' && sp < 0.35) {
      ctx.save();
      ctx.fillStyle = col;
      ctx.globalAlpha = clamp(alpha, 0, 1) * (1 - sp / 0.35) * 0.85;
      ctx.beginPath(); ctx.ellipse(0, -0.36 * sz, 0.14 * sz, 0.18 * sz, 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.26 * sz, 0.08 * sz); ctx.quadraticCurveTo(0, -0.22 * sz, 0.26 * sz, 0.08 * sz); ctx.lineTo(0.16 * sz, 0.30 * sz); ctx.lineTo(-0.16 * sz, 0.30 * sz); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    const drawLines = (strokeCol, ox, oy, lw) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      segs.forEach((s, idx) => {
        const h1 = Math.sin(idx * 17.3 + 1.1), h2 = Math.cos(idx * 23.7 + 0.5);
        const dx = sp * h1 * 0.34;
        const dy = sp * (Math.abs(h2) * 0.30 - 0.10);
        const ang = sp * h1 * (sp > 0.5 ? 2.6 : 1.85);
        const mx = (s[0][0] + s[1][0]) * 0.5 + dx;
        const my = (s[0][1] + s[1][1]) * 0.5 + dy;
        const hx = (s[1][0] - s[0][0]) * 0.5;
        const hy = (s[1][1] - s[0][1]) * 0.5;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        ctx.beginPath();
        ctx.moveTo((mx - hx * ca + hy * sa) * sz, (my - hx * sa - hy * ca) * sz);
        ctx.lineTo((mx + hx * ca - hy * sa) * sz, (my + hx * sa + hy * ca) * sz);
        ctx.stroke();
      });
      ctx.restore();
    };

    const lw = Math.max(1.8, sz * 0.025);
    const caOff = 2.2 + sp * 6.0;
    drawLines('rgba(255, 68, 22, 0.48)', -caOff, 0, lw * 1.05);
    drawLines('rgba(64, 226, 78, 0.40)', caOff, 0.5, lw * 1.05);
    ctx.shadowColor = 'rgba(255, 198, 30, 0.70)'; ctx.shadowBlur = 9;
    drawLines(col, 0, 0, lw);
    ctx.restore();
  }

  function drawProceduralBillFallback(ctx, bw, bh, preset) {
    ctx.fillStyle = preset.billBg;
    ctx.fillRect(-bw * 0.5, -bh * 0.5, bw, bh);
    ctx.strokeStyle = preset.billInk;
    ctx.lineWidth = Math.max(1.5, bh * 0.045);
    ctx.strokeRect(-bw * 0.44, -bh * 0.40, bw * 0.88, bh * 0.80);
    ctx.beginPath(); ctx.ellipse(0, 0, bh * 0.34, bh * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = preset.billBg;
    ctx.font = `700 ${(bh * 0.34).toFixed(1)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('1', 0, 1);
  }

  // Fanned vintage Bank of Rahway wheel (zero donut hole, dynamic canvas size, sage-mint grade + lateral CA!)
  function drawVintageBillFan(ctx, w, side, cx, cy, count, startAng, endAng, bw, bh, billImg, preset, spinAng, alpha) {
    if (alpha <= 0.01) return;
    const outerR = Math.hypot(bw, bh * 0.5);
    const fw = Math.ceil(outerR * 1.45);
    const fh = Math.ceil(outerR * 2.40);
    const px = side < 0 ? Math.ceil(outerR * 0.25) : fw - Math.ceil(outerR * 0.25);
    const py = fh * 0.5;
    const k = side < 0 ? 'fanL' : 'fanR';
    if (!texCache[k] || texCache[k].width !== fw || texCache[k].height !== fh) {
      const fc = document.createElement('canvas'); fc.width = fw; fc.height = fh;
      texCache[k] = fc;
    }
    const fCtx = texCache[k].getContext('2d');
    fCtx.clearRect(0, 0, fw, fh);
    fCtx.save();
    fCtx.translate(px, py);
    fCtx.rotate(spinAng);
    for (let i = 0; i < count; i++) {
      const f = count === 1 ? 0.5 : i / (count - 1);
      const a = mix(startAng, endAng, f);
      fCtx.save();
      fCtx.rotate(a);
      fCtx.translate(bw * 0.50, 0); // innerR = 0 -> ZERO donut hole!
      fCtx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      fCtx.shadowBlur = Math.max(4, fh * 0.012);
      if (ready(billImg)) {
        fCtx.drawImage(billImg, -bw * 0.5, -bh * 0.5, bw, bh);
      } else {
        drawProceduralBillFallback(fCtx, bw, bh, preset);
      }
      fCtx.restore();
    }
    fCtx.restore();

    const drawX = cx - px;
    const drawY = cy - py;
    const blurPx = Math.max(0.6, w * 0.0010);
    const caPx = Math.max(1.0, w * 0.0019);
    const canFilter = typeof ctx.filter === 'string';

    ctx.save();
    // Subtle lateral cyan-green / warm optical CA ghost around fanned vintage notes
    ctx.globalAlpha = clamp(alpha, 0, 1) * 0.22;
    ctx.globalCompositeOperation = 'screen';
    if (canFilter) ctx.filter = `blur(${blurPx.toFixed(2)}px) brightness(1.1) hue-rotate(115deg) saturate(1.2)`;
    ctx.drawImage(texCache[k], drawX - side * caPx, drawY);
    ctx.globalAlpha = clamp(alpha, 0, 1) * 0.14;
    if (canFilter) ctx.filter = `blur(${blurPx.toFixed(2)}px) brightness(1.1) hue-rotate(-25deg) saturate(1.3)`;
    ctx.drawImage(texCache[k], drawX + side * caPx, drawY);
    // Calibrated creamy sage-mint vintage grade matching REF [182, 177, 141] with ~0.5% >240!
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = clamp(alpha, 0, 1);
    if (canFilter) ctx.filter = `blur(${blurPx.toFixed(2)}px) contrast(0.56) brightness(1.32) saturate(1.15) hue-rotate(19deg)`;
    ctx.drawImage(texCache[k], drawX, drawY);
    if (canFilter) ctx.filter = 'none';
    ctx.restore();
  }

  // Hand-drawn matte ochre-gold oval sweeping COUNTER-CLOCKWISE from ~1:00 o'clock with separated double-top overshoot!
  function drawMarkerOval(ctx, cx, cy, rx, ry, progress, color, glowRgb) {
    if (progress <= 0.01) return;
    const totalSweep = Math.PI * 2.16;
    const startAng = -0.96; // extends outer right tail cleanly to x=0.65-0.66
    const steps = 96;
    const maxI = Math.max(2, Math.floor(steps * clamp(progress, 0, 1)));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.068); // -3.9° organic tilt
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(9.5, ry * 0.106);
    ctx.shadowColor = `rgba(${glowRgb}, 0.22)`;
    ctx.shadowBlur = 5;

    ctx.beginPath();
    for (let i = 0; i <= maxI; i++) {
      const f = i / steps;
      const a = startAng - f * totalSweep; // COUNTER-CLOCKWISE!
      const startLift = Math.pow(Math.max(0, 1 - f / 0.22), 1.35) * 0.085;
      const endDip = smooth(span(f, 0.78, 0.90)) * 0.11;
      const wob = 1 + Math.sin(f * 13.0) * 0.010 + Math.cos(f * 7.0) * 0.008;
      const px = Math.cos(a) * rx * (wob + startLift * 0.18);
      const py = Math.sin(a) * ry * (wob + startLift - endDip);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawAct1Arrow(ctx, w, h, sec, preset, showArtifacts) {
    const fadeOut = 1 - smooth(span(sec, 1.30, 1.46));
    if (fadeOut <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = fadeOut;

    // Converging laser bars meeting Act 2 seamlessly!
    const gY = pw(sec, [[0.00, 0.115], [0.20, 0.144], [0.40, 0.203], [0.60, 0.255], [0.90, 0.324], [1.20, 0.352], [1.45, 0.362]]) * h;
    const gX0 = pw(sec, [[0.00, 0.56], [0.40, 0.48], [0.90, 0.46], [1.20, 0.44], [1.45, 0.434]]) * w;
    drawLaserBar(ctx, gX0, w, gY, Math.max(4.0, h * 0.014), 'rgba(34, 118, 36, 0.62)', '28, 128, 34', 0.90, null, w, { softLeft: w * 0.16, softCore: true });

    const yY = pw(sec, [[0.00, 0.905], [0.20, 0.866], [0.40, 0.805], [0.60, 0.750], [0.90, 0.685], [1.20, 0.634], [1.45, 0.613]]) * h;
    const yBarEnd = pw(sec, [[0.00, 0.25], [0.40, 0.398], [0.90, 0.415], [1.20, 0.488], [1.30, 0.520], [1.45, 0.525]]) * w;
    drawLaserBar(ctx, 0, yBarEnd, yY, Math.max(11, h * 0.031), 'rgba(235, 223, 108, 0.90)', '238, 192, 48', 0.98, 'rgba(34, 118, 38, 0.46)', w, { softRight: w * 0.032, tailLen: w * 0.18, softCore: true, haloMult: 4.4 });

    // Rigid diagonal camera pan (panY/panX = 0.312) matching REF polyline tracking!
    const panX = pw(sec, [[0.00, 0.000], [0.40, 0.295], [0.90, 0.622], [1.20, 0.702], [1.45, 0.745]]) * w;
    const panY = pw(sec, [[0.00, 0.000], [0.40, 0.094], [0.90, 0.194], [1.20, 0.219], [1.45, 0.232]]) * h;
    const ptsWorld = [
      [0.240, 0.180], [0.430, 0.330], [0.530, 0.526],
      [0.730, 0.516], [0.880, 0.670], [1.040, 0.580],
      [1.224, 0.812], [1.524, 0.861], [1.720, 1.200]
    ];
    const maxSeg = pw(sec, [[0.00, 4.35], [0.10, 4.65], [0.30, 5.05], [0.40, 6.00], [0.60, 6.24], [0.90, 6.99], [1.20, 7.68], [1.40, 8.00]]);
    const pts = [];
    let tipWorldX = ptsWorld[0][0];
    for (let i = 0; i < ptsWorld.length; i++) {
      if (i <= maxSeg) {
        pts.push([ptsWorld[i][0] * w - panX, ptsWorld[i][1] * h - panY]);
        tipWorldX = ptsWorld[i][0];
      } else if (i - 1 < maxSeg) {
        const f = maxSeg - (i - 1);
        tipWorldX = mix(ptsWorld[i - 1][0], ptsWorld[i][0], f);
        pts.push([
          tipWorldX * w - panX,
          mix(ptsWorld[i - 1][1], ptsWorld[i][1], f) * h - panY
        ]);
        break;
      }
    }

    if (pts.length >= 2) {
      const strokeW = Math.max(16, h * 0.041);
      const last = pts[pts.length - 1], prev = pts[pts.length - 2];
      const ang = Math.atan2(last[1] - prev[1], last[0] - prev[0]);
      const headLen = w * 0.108;
      const headHalfW = h * 0.104;
      const shaftEndX = last[0] - Math.cos(ang) * headLen * 0.56;
      const shaftEndY = last[1] - Math.sin(ang) * headLen * 0.56;

      const traceArrow = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.lineTo(shaftEndX, shaftEndY);
      };

      ctx.save();
      ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.miterLimit = 6;
      // Tight subtle crimson-red outer aura
      ctx.strokeStyle = 'rgba(202, 42, 5, 0.70)';
      ctx.lineWidth = strokeW * 1.04;
      ctx.shadowColor = 'rgba(202, 42, 5, 0.70)'; ctx.shadowBlur = Math.max(6, h * 0.015);
      traceArrow(); ctx.stroke();

      // Solid flat fiery orange shaft (zero inner highlight stripe!)
      ctx.strokeStyle = preset.arrowCore;
      ctx.lineWidth = strokeW;
      ctx.shadowBlur = 0;
      traceArrow(); ctx.stroke();

      // Sized triangular arrowhead
      ctx.save();
      ctx.translate(last[0], last[1]);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(headLen * 0.42, 0);
      ctx.lineTo(-headLen * 0.62, -headHalfW);
      ctx.lineTo(-headLen * 0.62, headHalfW);
      ctx.closePath();
      ctx.fillStyle = '#f2760d';
      ctx.shadowColor = 'rgba(202, 42, 5, 0.68)'; ctx.shadowBlur = Math.max(5, h * 0.013);
      ctx.fill();
      ctx.restore();
      ctx.restore();

      if (showArtifacts) {
        const artifacts = [
          { type: 'dino',  wx: 0.454, wy: 0.505, sz: h * 0.24,  shatterBias: 0.35 },
          { type: 'bust',  wx: 0.701, wy: 0.505, sz: h * 0.23,  shatterBias: -0.04 },
          { type: 'easel', wx: 0.850, wy: 0.669, sz: h * 0.175, shatterBias: 0.00 },
          { type: 'vase',  wx: 1.073, wy: 0.588, sz: h * 0.20,  shatterBias: 0.00 },
          { type: 'bust2', wx: 1.199, wy: 0.784, sz: h * 0.22,  shatterBias: 0.00 }
        ];
        for (const a of artifacts) {
          const sx = a.wx * w - panX;
          const sy = a.wy * h - panY;
          if (sx < -w * 0.2 || sx > w * 1.15) continue;
          const reveal = a.type === 'bust2' ? span(sec, 0.54, 0.72) : span(tipWorldX - a.wx, -0.02, 0.09);
          if (reveal <= 0.01) continue;
          const shatterP = clamp(span(0.425 * w - sx, 0, w * 0.27) + a.shatterBias, 0, 1);
          drawWireframeArtifact(ctx, a.type, sx, sy, a.sz, preset.iconCol, shatterP, (1 - shatterP * 0.32) * reveal);
        }
      }
    }
    ctx.restore();
  }

  function draw(ctx, w, h, rawCfg, time, loadImage) {
    const c = rawCfg || {};
    const preset = PRESETS[c.gtPreset] || PRESETS[PRESET_NAMES[0]];
    const sec = clamp(Number(time), 0, 1) * DURATION;
    const accent = c.gtAccent || preset.accent;
    const timeText = cleanText(c.gtTimeText || 'OVER A DECADE', 28).toUpperCase();
    const amountText = cleanText(c.gtAmountText || '$ 15,000', 22);
    const showBills = c.gtShowBills !== 'Off';
    const showTrend = c.gtShowTrend !== 'Off';
    const showArtifacts = c.gtShowArtifacts !== 'Off';
    const billImg = loadImage(c.gtBillImg || (ASSET_ROOT + 'bill-rahway.webp'));
    const capture = typeof c.captureImpactLayer === 'function' ? c.captureImpactLayer : null;

    // 1. Dark metallic barrel-warped grid (7x4 square cells, coupled motion!)
    let gZoom = 1.02, gX = 0, gY = 0, gRot = 0;
    if (sec < 1.45) {
      gZoom = mix(1.04, 1.00, sec / 1.45);
      gX = mix(w * 0.14, -w * 0.22, sec / 1.45);
    } else if (sec < 3.20) {
      const p2 = smooth(span(sec, 1.60, 3.20));
      gZoom = mix(1.02, 0.85, p2);
      gRot = mix(-0.015, 0.010, p2);
    } else {
      const p3 = smooth(span(sec, 3.20, 6.20));
      gZoom = mix(0.85, 1.00, p3);
      gRot = mix(0.010, -0.010, p3);
    }
    drawGrungeGrid(ctx, w, h, preset, gZoom, gX, gY, gRot);

    // Draw corner vignette BEFORE bright laser bars & bills so outer beam ends blaze hot!
    const vg = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.18, w * 0.5, h * 0.5, w * 0.68);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(0.55, 'rgba(0,0,0,0.22)');
    vg.addColorStop(1, 'rgba(0,0,0,0.78)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

    // 2. ACT 1 (0.00 -> 1.48s = 11:59.10 -> 12:00.58): Descending crash arrow + golden wireframe artifacts
    if (showTrend && sec < 1.48) {
      drawAct1Arrow(ctx, w, h, sec, preset, showArtifacts);
      if (capture && sec < 1.32) {
        capture({ id: 'trend-arrow', label: 'Trend Arrow & Artifacts', x: w * 0.52, y: h * 0.50, width: w * 0.86, height: h * 0.62, visible: true });
      }
    }

    // 3. ACT 2 (1.38 -> 3.28s = 12:00.48 -> 12:02.38): "OVER A DECADE" italic marker text + dynamic laser bars
    if (sec >= 1.38 && sec < 3.28) {
      const inP = smooth(span(sec, 1.40, 1.68));
      const outP = smooth(span(sec, 2.72, 3.24));
      const alpha = inP * (1 - outP);
      const act2Scale = pw(sec, [[1.45, 1.00], [1.75, 0.99], [1.95, 0.94], [2.25, 0.82], [2.45, 0.71], [2.65, 0.65], [2.95, 0.60]]);
      const capH = h * 0.136 * act2Scale;
      const tcx = w * mix(0.534, 0.520, span(sec, 1.65, 2.95));
      const tcy = h * mix(0.530, 0.518, span(sec, 1.65, 2.95));

      // Top-right green laser line (fades cleanly by 2.34s!)
      const gY2 = h * mix(0.350, 0.380, span(sec, 1.45, 2.30));
      const gX2 = w * pw(sec, [[1.45, 0.836], [1.65, 0.500], [1.90, 0.425], [2.05, 0.497], [2.25, 0.565]]);
      const gAlpha = (1 - smooth(span(sec, 2.02, 2.34))) * inP;
      drawLaserBar(ctx, gX2, w, gY2, Math.max(2.5, h * 0.0085), 'rgba(28, 120, 32, 0.56)', '20, 112, 26', gAlpha, null, w, { softLeft: w * 0.10, softCore: true });

      // Bottom-left blazing yellow laser bar (soft Gaussian vertical falloff + L->R gradient!)
      const yBarY = h * pw(sec, [[1.45, 0.653], [1.65, 0.653], [1.90, 0.644], [2.15, 0.630], [2.45, 0.606], [2.75, 0.593], [2.95, 0.588]]);
      const yFade = (1 - smooth(span(sec, 2.28, 3.02))) * inP;
      drawLaserBar(ctx, 0, w * 0.508, yBarY, Math.max(10.0, h * 0.030), '#f7f07e', preset.laserGlow, yFade, 'rgba(32, 148, 42, 0.52)', w, { softCore: true, coreGradEnd: '#ebd87e', tailLen: w * 0.34, haloMult: 6.2 });

      drawGlowMarkerText(ctx, timeText, tcx, tcy, capH, preset.textCore, preset.textGlow, alpha, 0.042, w * 0.88);
      if (capture && alpha > 0.3) {
        capture({ id: 'opening-timeline', label: 'Opening Timeline', x: tcx, y: tcy, width: w * 0.74, height: h * 0.22, visible: true });
      }
    }

    // 4. ACT 3 (2.74 -> 6.20s = 12:01.84 -> 12:04.10+): Unified camera zoom around bills + flare + "$ 15,000" + oval!
    if (sec >= 2.74) {
      const numIn = smooth(span(sec, 2.74, 3.04));
      const camScale = pw(sec, [[2.74, 1.00], [3.80, 1.00], [4.00, 1.09], [4.20, 1.19], [4.45, 1.23], [4.60, 1.23], [4.90, 1.06], [6.20, 1.06]]);

      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.scale(camScale, camScale);
      ctx.translate(-w * 0.5, -h * 0.5);

      // Wide soft olive-emerald horizontal flare behind "$ 15,000"
      const bgFlareA = smooth(span(sec, 3.85, 4.35)) * 0.62;
      if (bgFlareA > 0.02) {
        const fH = h * 0.22, fY = h * 0.496;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = bgFlareA;
        const fg = ctx.createLinearGradient(0, fY - fH * 0.5, 0, fY + fH * 0.5);
        fg.addColorStop(0.00, 'rgba(44, 178, 36, 0)');
        fg.addColorStop(0.50, 'rgba(68, 178, 42, 0.34)');
        fg.addColorStop(1.00, 'rgba(44, 178, 36, 0)');
        ctx.fillStyle = fg;
        ctx.fillRect(w * 0.16, fY - fH * 0.5, w * 0.68, fH);
        ctx.restore();
      }

      // Twin vintage Bank of Rahway fans (7 bills, zero hole, CW unfurl then LOCKED still!)
      if (showBills && sec >= 3.06) {
        const unfurlL = easeOutCubic(span(sec, 3.12, 3.52));
        const unfurlR = easeOutCubic(span(sec, 3.20, 3.56));
        const spinL = mix(-0.85, 0.0, unfurlL);
        const spinR = mix(-0.38, 0.0, unfurlR);
        const lx = mix(-w * 0.16, w * 0.056, unfurlL);
        const rx = mix(w * 1.16, w * 0.959, unfurlR);
        const bw = w * 0.202;
        const bh = bw * (279 / 640);
        const fAlpha = smooth(span(sec, 3.08, 3.24));

        drawVintageBillFan(ctx, w, -1, lx, h * 0.568, 7, -1.29, 1.29, bw, bh, billImg, preset, spinL, fAlpha);
        drawVintageBillFan(ctx, w,  1, rx, h * 0.536, 7, Math.PI - 1.29, Math.PI + 1.29, bw, bh, billImg, preset, spinR, fAlpha);
        if (capture) {
          capture({ id: 'bill-fans', label: 'Banknote Fans', x: w * 0.11, y: h * 0.55, width: w * 0.24, height: h * 0.64, visible: true });
        }
      }

      // Hero "$ 15,000" (un-clamped, golden-amber bloom, exact cx=0.490 locked to REF!)
      const textScale = pw(sec, [[2.74, 0.60], [3.45, 0.63], [3.75, 0.85], [4.45, 0.815], [6.20, 0.84]]);
      const capH = h * 0.162 * textScale;
      drawGlowMarkerText(ctx, amountText, w * 0.490, h * 0.514, capH, preset.textCore, preset.textGlow, numIn, 0.042, w * 0.76);

      // Hand-drawn matte ochre-gold oval ring sweeping COUNTER-CLOCKWISE from ~1:00 o'clock!
      const ovalP = easeOutQuad(span(sec, 3.36, 3.92));
      drawMarkerOval(ctx, w * 0.492, h * 0.508, w * 0.254, h * 0.190, ovalP, accent, preset.textGlow);
      ctx.restore();

      if (capture) {
        capture({ id: 'stat-callout', label: 'Dollar Callout', x: w * 0.50, y: h * 0.505, width: w * 0.56 * camScale, height: h * 0.42 * camScale, visible: true });
      }
    }
  }

  window.GridTimelineCallout = { id: 'grid-timeline-callout', duration: DURATION, fields, draw };
})();
