/**
 * 3D Glassmorphic Instagram Post Animation Engine
 * Replicating First-Class Documentary & Social Artifact Standards (Vox, Magnates Media, James Jani)
 *
 * Implements:
 * 1. UI Container & Material Shader:
 *    - Frosted dark-mode Instagram UI casing with subtle 1px specular border highlight
 *    - Micro-glass glint specular highlights sweeping across the screen
 *    - Authentic vector icons (Heart, Comment, Share, Bookmark, Audio Track)
 *    - Blue verified checkmark badge option for @creator
 *    - Dynamic double-tap popping heart with soft shadow and pulse physics
 *    - Dynamic like count ticker (0 -> 1,248,900 likes) and expandable caption text
 * 2. Scale & 3D Spatial Framing:
 *    - Perspective Rig: Dynamic 20°-30° spatial pitch and yaw tilt in 3D space
 *    - Framing: Scaled to cover 55%-70% of viewport height
 * 3. Backdrop Environment & Optics:
 *    - Multi-layered dark background: Darkened, blurred 3x3 Instagram feed grid with f/2.8 lens bokeh pass
 *    - Subtle tactical coordinate grid with glowing particle dust motes
 *    - Top-down warm directional key spotlight casting contact drop shadow beneath the card
 *    - Full interactive OrbitControls (drag to tilt/orbit in 3D, wheel to zoom)
 *    - Realtime timeline scrub synchronization & video export canvas pipeline
 */
(function() {
  'use strict';

  const TEMPLATE_ID = 'instagram';

  const DEFAULT_CONFIG = {
    type: 'instagram',
    username: '@creator',
    verified: true,
    postImage: '/clean_mountain_backdrop.png',
    avatarImage: '/clean_traveler_bg.png',
    postStyle: 'glass',
    liked: true,
    saved: false,
    showComments: true,
    showShare: true,
    showLikes: true,
    showLocation: true,
    showTimestamp: true,
    postOpacity: 1,
    loopDuration: 3.8,
    heartDelay: 0.6,
    heartDuration: 2,
    likeTicker: true,
    likesCount: 1248900,
    likesFormatted: '1,248,900 likes',
    caption: 'A moment worth sharing.',
    location: 'Alpine Lake',
    timestamp: '2 HOURS AGO',
    audioTrack: '',
    // Atmospheric Optics & Cinema Depth
    frostedFilter: true,
    blurColor: 'rgba(18, 24, 38, 0.78)',
    keyLightColor: '#fff5ea',
    keyLightIntensity: 1.8,
    contactShadowColor: 'rgba(0, 0, 0, 0.85)',
    dropColor: '#000000',
    spatialPitch: 20, // 20° default pitch
    spatialTilt: 10,  // 10° default yaw / tilt
    spatialRoll: 2,
    zoomLevel: 1.05,
    backdropType: 'feed_grid', // 'feed_grid', 'tactical_grid', 'studio_spotlight'
    backdropBlur: 20,
    bgPreset: 'default',
    backdropStyle: 'default',
    fxEmbers: false,
    bottomFireGlow: false,
    doubleTapHeart: false,
    glareSweep: true,
    cameraDistance: 460
  };

  // Three.js Scene References
  let igScene = null;
  let igCamera = null;
  let igRenderer = null;
  let igAnimFrame = null;
  let igControls = null;
  let igCardGroup = null;

  // Meshes
  let cardMesh = null;
  let cardCanvas = null;
  let cardCtx = null;
  let cardTexture = null;

  let bgMesh = null;
  let bgCanvas = null;
  let bgCtx = null;
  let bgTexture = null;

  let shadowMesh = null;
  let particlesMesh = null;
  let keySpotLight = null;
  let rimLight = null;
  let ambientLight = null;

  // Animation state
  let animClock = 0;
  let lastTimestamp = 0;
  let isManualScrub = false;
  let manualT = 0;

  // Image cache
  const imageCache = new Map();

  function getCachedImage(src) {
    if (!src) return null;
    if (imageCache.has(src)) {
      const img = imageCache.get(src);
      return img.complete && img.naturalWidth > 0 ? img : null;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    imageCache.set(src, img);
    img.onload = () => {
      // Trigger canvas re-draw
    };
    return null;
  }

  // Pre-load default assets
  getCachedImage('/clean_mountain_backdrop.png');
  getCachedImage('/hiker_background_inpainted.png');
  getCachedImage('/clean_traveler_bg.png');
  getCachedImage('/tokyo_1987_cinematic.jpg');
  getCachedImage('/cinematic_cyber_neon.jpg');
  getCachedImage('/boardroom_scene_hd.jpg');

  // Format numbers with commas
  function formatNumber(num) {
    return Number(num || 0).toLocaleString('en-US');
  }

  /**
   * 1. Draw High-Fidelity 3D Glassmorphic Instagram Card Texture
   */
  function drawInstagramCardTexture(data, t) {
    if (!cardCanvas || !cardCtx) {
      cardCanvas = document.createElement('canvas');
      cardCanvas.width = 1024;
      cardCanvas.height = 1100;
      cardCtx = cardCanvas.getContext('2d');
    }
    const ctx = cardCtx;
    const w = cardCanvas.width;
    const h = cardCanvas.height;

    ctx.clearRect(0, 0, w, h);

    const username = data.username ?? '@creator';
    const verified = data.verified !== false;
    const rawLikes = Number(data.likesCount ?? 1248900);
    const caption = data.caption ?? '';
    const location = data.location ?? '';
    const timestamp = data.timestamp ?? '';
    const audioTrack = data.audioTrack ?? '';
    const lightStyle = data.postStyle === 'classic' || data.postStyle === 'gradient';
    const ink = lightStyle ? '#171717' : '#f8fafc';
    const mutedInk = lightStyle ? '#666' : '#94a3b8';

    // Animation physics: 3.8s loop
    const loopDuration = Math.max(1, Number(data.loopDuration ?? 3.8));
    const cycleTime = t % loopDuration;

    // Like counter ticker animation
    let currentLikes = rawLikes;
    if (data.likeTicker !== false && cycleTime < 0.8) {
      const p = cycleTime / 0.8;
      currentLikes = Math.floor(rawLikes * 0.94 + rawLikes * 0.06 * p);
    } else {
      currentLikes = rawLikes;
    }

    // Double-tap heart animation phase
    let heartScale = 0;
    let heartAlpha = 0;
    const heartDelay = Number(data.heartDelay ?? 0.6);
    const heartDuration = Math.max(.2, Number(data.heartDuration ?? 2));
    if (cycleTime >= heartDelay && cycleTime <= heartDelay + heartDuration) {
      const hp = (cycleTime - heartDelay) / heartDuration;
      if (hp < 0.22) {
        // Fast pop & overshoot bounce
        const sub = hp / 0.22;
        heartScale = Math.sin(sub * Math.PI * 0.5) * 1.35;
        heartAlpha = Math.min(1, sub * 1.8);
      } else if (hp < 0.38) {
        // Settle from 1.35 to 1.0
        const sub = (hp - 0.22) / 0.16;
        heartScale = 1.35 - 0.35 * sub;
        heartAlpha = 1;
      } else if (hp < 0.72) {
        // Subtle heartbeat pulse
        const sub = (hp - 0.38) / 0.34;
        heartScale = 1.0 + Math.sin(sub * Math.PI * 4) * 0.06;
        heartAlpha = 1;
      } else {
        // Smooth fade out
        const sub = (hp - 0.72) / 0.28;
        heartScale = 1.0 - 0.2 * sub;
        heartAlpha = Math.max(0, 1 - sub * 1.2);
      }
    }

    // Glass glare sweep phase (runs concurrently with heart pop)
    let glintPos = -0.5;
    if (cycleTime >= 0.5 && cycleTime <= 2.8) {
      glintPos = (cycleTime - 0.5) / 2.3; // 0.0 to 1.0
    }

    // --- CARD GEOMETRY & MATERIAL ---
    const pad = 24;
    const cardX = pad;
    const cardY = pad;
    const cardW = w - pad * 2;
    const cardH = h - pad * 2;
    const r = lightStyle ? 3 : 24;

    ctx.save();
    // Rounded Card Path
    ctx.beginPath();
    ctx.moveTo(cardX + r, cardY);
    ctx.lineTo(cardX + cardW - r, cardY);
    ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + r);
    ctx.lineTo(cardX + cardW, cardY + cardH - r);
    ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - r, cardY + cardH);
    ctx.lineTo(cardX + r, cardY + cardH);
    ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - r);
    ctx.lineTo(cardX, cardY + r);
    ctx.quadraticCurveTo(cardX, cardY, cardX + r, cardY);
    ctx.closePath();
    ctx.clip();

    // 1. Frosted Dark Glass Casing
    const glassGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    glassGrad.addColorStop(0, 'rgba(24, 30, 46, 0.88)');
    glassGrad.addColorStop(0.45, 'rgba(15, 20, 32, 0.82)');
    glassGrad.addColorStop(1, 'rgba(8, 12, 22, 0.92)');
    ctx.fillStyle = lightStyle ? '#fff' : glassGrad;
    ctx.fillRect(cardX, cardY, cardW, cardH);

    // Subtle glass noise / frosted texture simulation
    ctx.fillStyle = 'rgba(255, 255, 255, 0.015)';
    for (let py = cardY; !lightStyle && py < cardY + cardH; py += 6) {
      if (Math.sin(py * 3.7) > 0.3) {
        ctx.fillRect(cardX, py, cardW, 2.5);
      }
    }

    // 2. Micro-glass Glint Specular Sweep (diagonal glare)
    if (glintPos >= 0 && glintPos <= 1.0) {
      const glintX = cardX + (cardW + 500) * glintPos - 250;
      const glintGrad = ctx.createLinearGradient(glintX, cardY, glintX + 280, cardY + cardH);
      glintGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      glintGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.06)');
      glintGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.22)');
      glintGrad.addColorStop(0.58, 'rgba(255, 255, 255, 0.06)');
      glintGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glintGrad;
      ctx.fillRect(cardX, cardY, cardW, cardH);
    }

    // 3. Header Section
    const headerY = cardY + 28;
    const avatarX = cardX + 42;
    const avatarY = headerY + 36;
    const avatarR = 26;

    // Instagram gradient avatar ring
    ctx.save();
    const ringGrad = ctx.createLinearGradient(avatarX - avatarR, avatarY - avatarR, avatarX + avatarR, avatarY + avatarR);
    ringGrad.addColorStop(0, '#f59e0b');
    ringGrad.addColorStop(0.35, '#ec4899');
    ringGrad.addColorStop(0.7, '#8b5cf6');
    ringGrad.addColorStop(1, '#3b82f6');
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR + 3.5, 0, Math.PI * 2);
    ctx.stroke();

    // Inner avatar circle
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const avatarImg = getCachedImage(data.avatarImage || DEFAULT_CONFIG.avatarImage);
    if (avatarImg) {
      ctx.drawImage(avatarImg, avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(avatarX - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 22px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(username.charAt(1).toUpperCase() || 'C', avatarX, avatarY);
    }
    ctx.restore();

    // Username
    const textStartX = avatarX + avatarR + 18;
    ctx.font = '700 25px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(username, textStartX, avatarY - 8);

    const uWidth = ctx.measureText(username).width;

    // Verified Blue Badge SVG Checkmark
    if (verified) {
      const badgeX = textStartX + uWidth + 14;
      const badgeY = avatarY - 8;
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 10.5, 0, Math.PI * 2);
      ctx.fill();

      // Checkmark icon
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(badgeX - 4.5, badgeY - 0.5);
      ctx.lineTo(badgeX - 1, badgeY + 3.2);
      ctx.lineTo(badgeX + 5, badgeY - 3.5);
      ctx.stroke();
      ctx.restore();
    }

    // Audio attribution / subtitle row
    ctx.font = '500 16px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = mutedInk;
    ctx.fillText(audioTrack, textStartX, avatarY + 16);

    // Three horizontal dots icon (Right header)
    const dotsX = cardX + cardW - 52;
    ctx.fillStyle = mutedInk;
    for (let di = -1; di <= 1; di++) {
      ctx.beginPath();
      ctx.arc(dotsX + di * 9, avatarY - 2, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Main Media Frame (Mountain Sunrise Photo)
    const mediaPad = 28;
    const mediaX = cardX + mediaPad;
    const mediaY = avatarY + avatarR + 24;
    const mediaW = cardW - mediaPad * 2;
    const mediaH = 680;
    const mediaR = lightStyle ? 0 : 12;

    ctx.save();
    // Rounded Media Box
    ctx.beginPath();
    ctx.moveTo(mediaX + mediaR, mediaY);
    ctx.lineTo(mediaX + mediaW - mediaR, mediaY);
    ctx.quadraticCurveTo(mediaX + mediaW, mediaY, mediaX + mediaW, mediaY + mediaR);
    ctx.lineTo(mediaX + mediaW, mediaY + mediaH - mediaR);
    ctx.quadraticCurveTo(mediaX + mediaW, mediaY + mediaH, mediaX + mediaW - mediaR, mediaY + mediaH);
    ctx.lineTo(mediaX + mediaR, mediaY + mediaH);
    ctx.quadraticCurveTo(mediaX, mediaY + mediaH, mediaX, mediaY + mediaH - mediaR);
    ctx.lineTo(mediaX, mediaY + mediaR);
    ctx.quadraticCurveTo(mediaX, mediaY, mediaX + mediaR, mediaY);
    ctx.closePath();
    ctx.clip();

    // Draw Media Photo
    const postImg = getCachedImage(data.postImage) || getCachedImage('/clean_mountain_backdrop.png') || getCachedImage('/hiker_background_inpainted.png');
    if (postImg) {
      const scale = Math.max(mediaW / postImg.naturalWidth, mediaH / postImg.naturalHeight);
      const cropW = mediaW / scale, cropH = mediaH / scale;
      ctx.drawImage(postImg, (postImg.naturalWidth - cropW) / 2, (postImg.naturalHeight - cropH) / 2, cropW, cropH, mediaX, mediaY, mediaW, mediaH);
    } else {
      // Cinematic mountain sunrise fallback gradient
      const mtnGrad = ctx.createLinearGradient(mediaX, mediaY, mediaX, mediaY + mediaH);
      mtnGrad.addColorStop(0, '#0f172a');
      mtnGrad.addColorStop(0.35, '#38bdf8');
      mtnGrad.addColorStop(0.65, '#f59e0b');
      mtnGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = mtnGrad;
      ctx.fillRect(mediaX, mediaY, mediaW, mediaH);
    }

    // Media Inner Specular Glass Sheen
    const mediaSheen = ctx.createLinearGradient(mediaX, mediaY, mediaX + mediaW, mediaY + mediaH);
    mediaSheen.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
    mediaSheen.addColorStop(0.25, 'rgba(255, 255, 255, 0.03)');
    mediaSheen.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    if (!lightStyle) { ctx.fillStyle = mediaSheen; ctx.fillRect(mediaX, mediaY, mediaW, mediaH); }

    // Media Glass Glare Sweep (dynamic during heart pop)
    if (glintPos >= 0 && glintPos <= 1.0) {
      const mGlintX = mediaX + (mediaW + 400) * glintPos - 200;
      const mGlint = ctx.createLinearGradient(mGlintX, mediaY, mGlintX + 220, mediaY + mediaH);
      mGlint.addColorStop(0, 'rgba(255, 255, 255, 0)');
      mGlint.addColorStop(0.5, 'rgba(255, 255, 255, 0.28)');
      mGlint.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = mGlint;
      ctx.fillRect(mediaX, mediaY, mediaW, mediaH);
    }

    // Double-Tap Popping Heart Animation
    if (data.doubleTapHeart !== false && heartScale > 0.02 && heartAlpha > 0.02) {
      const hx = mediaX + mediaW / 2;
      const hy = mediaY + mediaH / 2;
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(heartScale, heartScale);
      ctx.globalAlpha = heartAlpha;

      // Glow & Drop Shadow
      ctx.shadowColor = 'rgba(239, 68, 68, 0.85)';
      ctx.shadowBlur = 38;

      // Heart Path
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      const s = 3.6; // Scale factor
      ctx.moveTo(0, 12 * s);
      ctx.bezierCurveTo(-14 * s, -4 * s, -28 * s, 8 * s, -28 * s, 22 * s);
      ctx.bezierCurveTo(-28 * s, 36 * s, -14 * s, 48 * s, 0, 62 * s);
      ctx.bezierCurveTo(14 * s, 48 * s, 28 * s, 36 * s, 28 * s, 22 * s);
      ctx.bezierCurveTo(28 * s, 8 * s, 14 * s, -4 * s, 0, 12 * s);
      ctx.closePath();
      ctx.fill();

      // Specular highlight on heart lobe
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-12 * s, 18 * s, 6 * s, 3.5 * s, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end media clip

    // 1px inner border on media frame
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(mediaX + mediaR, mediaY);
    ctx.lineTo(mediaX + mediaW - mediaR, mediaY);
    ctx.quadraticCurveTo(mediaX + mediaW, mediaY, mediaX + mediaW, mediaY + mediaR);
    ctx.lineTo(mediaX + mediaW, mediaY + mediaH - mediaR);
    ctx.quadraticCurveTo(mediaX + mediaW, mediaY + mediaH, mediaX + mediaW - mediaR, mediaY + mediaH);
    ctx.lineTo(mediaX + mediaR, mediaY + mediaH);
    ctx.quadraticCurveTo(mediaX, mediaY + mediaH, mediaX, mediaY + mediaH - mediaR);
    ctx.lineTo(mediaX, mediaY + mediaR);
    ctx.quadraticCurveTo(mediaX, mediaY, mediaX + mediaR, mediaY);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 5. Action Icons Bar
    const actY = mediaY + mediaH + 28;
    const actX = mediaX + 6;

    // Instagram-style vector action glyphs, drawn from reusable path geometry.
    function drawGlyph(path, x, y, fill = false) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1.45, 1.45);
      ctx.lineWidth = 1.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink;
      ctx.fillStyle = data.liked ? '#ed4956' : ink;
      const glyph = new Path2D(path);
      if (fill) ctx.fill(glyph);
      else ctx.stroke(glyph);
      ctx.restore();
    }

    // 5.1 Like
    ctx.save();
    drawGlyph('M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54Z', actX, actY, data.liked !== false);
    ctx.restore();

    if (data.showComments !== false) drawGlyph('M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3H13a8.48 8.48 0 0 1 8 8v.5Z', actX + 58, actY);

    if (data.showShare !== false) drawGlyph('m22 2-7 20-4-9-9-4Z M22 2 11 13', actX + 116, actY);

    drawGlyph('M5 3h14v18l-7-4-7 4Z', cardX + cardW - mediaPad - 35, actY, data.saved === true);

    // 6. Dynamic Likes Counter
    const likesY = actY + 54;
    ctx.font = '800 23px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    if (data.showLikes !== false) ctx.fillText(`${formatNumber(currentLikes)} likes`, mediaX + 4, likesY);

    // 7. Expandable Caption
    const capY = likesY + 34;
    ctx.font = '700 20px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = ink;
    ctx.fillText(username, mediaX + 4, capY);
    const uCapW = ctx.measureText(username).width;

    ctx.font = '400 19px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = mutedInk;
    // Truncate caption if too long for one line
    const maxCapW = mediaW - uCapW - 75;
    let dispCap = caption;
    if (ctx.measureText(dispCap).width > maxCapW) {
      while (dispCap.length > 10 && ctx.measureText(dispCap + '...').width > maxCapW) {
        dispCap = dispCap.slice(0, -1);
      }
      dispCap += '...';
    }
    ctx.fillText(dispCap, mediaX + 4 + uCapW + 12, capY);

    // Subtle 'more' link
    ctx.font = '600 18px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    if (dispCap !== caption) ctx.fillText(' more', mediaX + 4 + uCapW + 12 + ctx.measureText(dispCap).width, capY);

    // 8. Location Tag & Comment count
    const metaY = capY + 32;
    ctx.font = '500 17px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = mutedInk;
    if (data.showLocation !== false) ctx.fillText(location, mediaX + 4, metaY);

    // 9. Timestamp
    const timeY = metaY + 28;
    ctx.font = '500 15px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = mutedInk;
    if (data.showTimestamp !== false) ctx.fillText(timestamp.toUpperCase(), mediaX + 4, timeY);

    ctx.restore(); // end card clip

    // 10. Outer 1px Specular Border Highlight
    ctx.save();
    ctx.strokeStyle = data.borderHighlight || 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + r, cardY);
    ctx.lineTo(cardX + cardW - r, cardY);
    ctx.quadraticCurveTo(cardX + cardW, cardY, cardX + cardW, cardY + r);
    ctx.lineTo(cardX + cardW, cardY + cardH - r);
    ctx.quadraticCurveTo(cardX + cardW, cardY + cardH, cardX + cardW - r, cardY + cardH);
    ctx.lineTo(cardX + r, cardY + cardH);
    ctx.quadraticCurveTo(cardX, cardY + cardH, cardX, cardY + cardH - r);
    ctx.lineTo(cardX, cardY + r);
    ctx.quadraticCurveTo(cardX, cardY, cardX + r, cardY);
    ctx.closePath();
    ctx.stroke();

    // Top edge highlight bevel (extra specular reflection)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cardX + r + 20, cardY + 1);
    ctx.lineTo(cardX + cardW - r - 20, cardY + 1);
    ctx.stroke();
    ctx.restore();

    return cardCanvas;
  }

  /**
   * 2. Draw Multi-Layered Atmospheric Studio Backdrop (Blurred Feed + Grid + Bokeh)
   */
  function drawBackdropTexture(data) {
    if (!bgCanvas || !bgCtx) {
      bgCanvas = document.createElement('canvas');
      bgCanvas.width = 1536;
      bgCanvas.height = 1024;
      bgCtx = bgCanvas.getContext('2d');
    }
    const ctx = bgCtx;
    const w = bgCanvas.width;
    const h = bgCanvas.height;

    ctx.clearRect(0, 0, w, h);

    // Deep dark vignette canvas
    const baseGrad = ctx.createRadialGradient(w / 2, h * 0.35, 100, w / 2, h / 2, w * 0.75);
    baseGrad.addColorStop(0, '#101626');
    baseGrad.addColorStop(0.5, '#070a12');
    baseGrad.addColorStop(1, '#020306');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // 2.1 Blurred 3x3 Instagram Feed Grid
    const tileW = 280;
    const tileH = 340;
    const gap = 38;
    const cols = 5;
    const rows = 3;
    const startX = (w - (cols * tileW + (cols - 1) * gap)) / 2;
    const startY = (h - (rows * tileH + (rows - 1) * gap)) / 2;

    const bgTileImages = [
      getCachedImage('/boardroom_scene_hd.jpg'),
      getCachedImage('/hiker_background_inpainted.png'),
      getCachedImage('/tokyo_1987_cinematic.jpg'),
      getCachedImage('/clean_traveler_bg.png'),
      getCachedImage('/cinematic_cyber_neon.jpg'),
      getCachedImage('/clean_mountain_backdrop.png')
    ];

    ctx.save();
    ctx.filter = 'blur(14px) brightness(0.48) contrast(1.15)';
    ctx.globalAlpha = 0.55;

    let tileIdx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tx = startX + c * (tileW + gap);
        const ty = startY + r * (tileH + gap);
        const img = bgTileImages[tileIdx % bgTileImages.length];
        tileIdx++;

        if (img) {
          ctx.drawImage(img, tx, ty, tileW, tileH);
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(tx, ty, tileW, tileH);
        }

        // Dark card outline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx, ty, tileW, tileH);
      }
    }
    ctx.restore();

    // 2.2 Subtle Tactical Grid Overlay
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    const step = 64;
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Grid crosshairs & coordinate glyphs
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.font = '10px monospace';
    for (let i = 0; i < 14; i++) {
      const rx = (i * 211) % (w - 120) + 60;
      const ry = (i * 163) % (h - 120) + 60;
      ctx.fillText(`+ IG_SPATIAL_HUD // f/2.8 BOKEH // [SYS_0x${i.toString(16).toUpperCase()}]`, rx, ry);
    }
    ctx.restore();

    // 2.3 f/2.8 Bokeh pass (soft circular lens bokeh orbs)
    ctx.save();
    const bokehDiscs = [
      { x: w * 0.18, y: h * 0.25, r: 65, color: 'rgba(254, 240, 138, 0.07)' },
      { x: w * 0.82, y: h * 0.32, r: 85, color: 'rgba(56, 189, 248, 0.08)' },
      { x: w * 0.74, y: h * 0.78, r: 110, color: 'rgba(244, 114, 182, 0.06)' },
      { x: w * 0.12, y: h * 0.72, r: 90, color: 'rgba(56, 189, 248, 0.07)' },
      { x: w * 0.50, y: h * 0.15, r: 120, color: 'rgba(255, 245, 234, 0.09)' }
    ];
    bokehDiscs.forEach(b => {
      const bGrad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      bGrad.addColorStop(0, b.color);
      bGrad.addColorStop(0.7, b.color.replace(/[\d\.]+\)$/, '0.02)'));
      bGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    return bgCanvas;
  }

  /**
   * 3. Draw Contact Drop Shadow Texture
   */
  function createContactShadowTexture() {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const rad = ctx.createRadialGradient(256, 128, 10, 256, 128, 220);
    rad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
    rad.addColorStop(0.4, 'rgba(0, 0, 0, 0.55)');
    rad.addColorStop(0.8, 'rgba(0, 0, 0, 0.12)');
    rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.ellipse(256, 128, 230, 95, 0, 0, Math.PI * 2);
    ctx.fill();
    return new THREE.CanvasTexture(cv);
  }

  /**
   * 4. Floating Particle Dust Motes in 3D Space
   */
  function createParticleSystem() {
    const count = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 650;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 450;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 350 + 50;
      alphas[i] = 0.2 + Math.random() * 0.7;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Particle sprite canvas
    const pcv = document.createElement('canvas');
    pcv.width = 32;
    pcv.height = 32;
    const pctx = pcv.getContext('2d');
    const pgrad = pctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    pgrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    pgrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.6)');
    pgrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    pctx.fillStyle = pgrad;
    pctx.beginPath();
    pctx.arc(16, 16, 16, 0, Math.PI * 2);
    pctx.fill();

    const pTexture = new THREE.CanvasTexture(pcv);

    const material = new THREE.PointsMaterial({
      size: 7,
      map: pTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.75
    });

    return new THREE.Points(geometry, material);
  }

  /**
   * Cleanup Three.js Scene
   */
  function cleanupInstagram3DScene() {
    if (igAnimFrame) {
      cancelAnimationFrame(igAnimFrame);
      igAnimFrame = null;
    }
    if (igControls) {
      igControls.dispose();
      igControls = null;
    }
    if (igRenderer) {
      igRenderer.dispose();
      if (igRenderer.domElement && igRenderer.domElement.parentNode) {
        igRenderer.domElement.parentNode.removeChild(igRenderer.domElement);
      }
      igRenderer = null;
    }
    igScene = null;
    igCamera = null;
    igCardGroup = null;
    cardMesh = null;
    cardTexture = null;
    bgMesh = null;
    bgTexture = null;
  }

  /**
   * 5. Initialize Full 3D Glassmorphic Instagram Scene
   */
  window.initInstagram3DScene = function(container, customData) {
    if (!container) return;
    cleanupInstagram3DScene();

    const data = Object.assign({}, DEFAULT_CONFIG, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData('instagram') : null), customData || {});

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 450;

    // 1. Scene & Camera Setup
    igScene = new THREE.Scene();
    igScene.background = new THREE.Color(0x06080d);
    igScene.fog = new THREE.FogExp2(0x06080d, 0.0015);

    igCamera = new THREE.PerspectiveCamera(34, width / height, 1, 3000);
    igCamera.position.set(0, 8, data.cameraDistance || 460);
    igCamera.lookAt(0, 0, 0);

    // 2. WebGL Renderer
    igRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    igRenderer.setSize(width, height);
    igRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    igRenderer.shadowMap.enabled = true;
    igRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
    igRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    igRenderer.toneMappingExposure = 1.35;

    container.innerHTML = '';
    container.style.position = 'relative';
    container.style.overflow = 'hidden';
    container.appendChild(igRenderer.domElement);

    // 3. OrbitControls (Grab & Drag to tilt in 3D space, wheel to zoom)
    if (typeof THREE.OrbitControls !== 'undefined') {
      igControls = new THREE.OrbitControls(igCamera, igRenderer.domElement);
      igControls.enableDamping = true;
      igControls.dampingFactor = 0.06;
      igControls.maxDistance = 850;
      igControls.minDistance = 260;
      igControls.maxPolarAngle = Math.PI / 1.7;
      igControls.minPolarAngle = Math.PI / 3.5;
    }

    // 4. Lighting Rig
    ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    igScene.add(ambientLight);

    // Warm directional top-down key spotlight casting contact drop shadow
    keySpotLight = new THREE.DirectionalLight(data.keyLightColor || '#fff5ea', data.keyLightIntensity || 1.8);
    keySpotLight.position.set(20, 280, 220);
    keySpotLight.castShadow = true;
    keySpotLight.shadow.mapSize.width = 1024;
    keySpotLight.shadow.mapSize.height = 1024;
    keySpotLight.shadow.camera.near = 10;
    keySpotLight.shadow.camera.far = 800;
    igScene.add(keySpotLight);

    // Subtle cool edge rim light
    rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-240, 60, 120);
    igScene.add(rimLight);

    // 5. Multi-Layered Atmospheric Backdrop Mesh (Blurred Feed Grid + Bokeh)
    const bgCv = drawBackdropTexture(data);
    bgTexture = new THREE.CanvasTexture(bgCv);
    bgTexture.minFilter = THREE.LinearFilter;
    bgTexture.magFilter = THREE.LinearFilter;

    const bgGeo = new THREE.PlaneGeometry(1050, 700);
    const bgMat = new THREE.MeshBasicMaterial({
      map: bgTexture,
      depthWrite: false
    });
    bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.position.set(0, 0, -180);
    igScene.add(bgMesh);

    // 6. Floating Particle Dust Motes
    particlesMesh = createParticleSystem();
    igScene.add(particlesMesh);

    // 7. Contact Drop Shadow Plane Mesh
    const shadowGeo = new THREE.PlaneGeometry(280, 140);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    });
    shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2.3;
    shadowMesh.position.set(12, -125, -20);
    igScene.add(shadowMesh);

    // 8. 3D Glassmorphic Instagram Card Mesh
    igCardGroup = new THREE.Group();

    // Default dynamic 20°-30° spatial pitch and yaw tilt
    igCardGroup.rotation.x = THREE.MathUtils.degToRad(data.spatialPitch !== undefined ? data.spatialPitch : 20);
    igCardGroup.rotation.y = THREE.MathUtils.degToRad(data.spatialTilt !== undefined ? data.spatialTilt : 10);
    igCardGroup.rotation.z = THREE.MathUtils.degToRad(data.spatialRoll !== undefined ? data.spatialRoll : 2);

    const cardCv = drawInstagramCardTexture(data, 0);
    cardTexture = new THREE.CanvasTexture(cardCv);
    cardTexture.minFilter = THREE.LinearFilter;
    cardTexture.magFilter = THREE.LinearFilter;

    // Card dimensions covering 60%-70% of viewport
    const cardWidth = 215;
    const cardHeight = 277;
    const cardGeo = new THREE.PlaneGeometry(cardWidth, cardHeight, 16, 16);

    const cardMat = new THREE.MeshStandardMaterial({
      map: cardTexture,
      transparent: true,
      roughness: 0.18,
      metalness: 0.12,
      side: THREE.DoubleSide
    });

    cardMesh = new THREE.Mesh(cardGeo, cardMat);
    cardMesh.castShadow = true;
    cardMesh.receiveShadow = true;
    igCardGroup.add(cardMesh);

    igScene.add(igCardGroup);

    // 9. Animation Loop
    lastTimestamp = performance.now();
    animClock = 0;

    function renderLoop(now) {
      igAnimFrame = requestAnimationFrame(renderLoop);

      const delta = (now - lastTimestamp) / 1000;
      lastTimestamp = now;

      if (!isManualScrub) {
        animClock += delta;
      } else {
        animClock = manualT;
      }

      // Continuous texture update for animations (double-tap heart, like counter, glare sweep)
      drawInstagramCardTexture(data, animClock);
      if (cardTexture) cardTexture.needsUpdate = true;

      // Subtle atmospheric floating drift
      if (igCardGroup && !isManualScrub) {
        const basePitch = THREE.MathUtils.degToRad(data.spatialPitch !== undefined ? data.spatialPitch : 20);
        const baseTilt = THREE.MathUtils.degToRad(data.spatialTilt !== undefined ? data.spatialTilt : 10);
        igCardGroup.rotation.x = basePitch + Math.sin(animClock * 0.8) * 0.018;
        igCardGroup.rotation.y = baseTilt + Math.cos(animClock * 0.6) * 0.022;
        igCardGroup.position.y = Math.sin(animClock * 1.2) * 2.8;
      }

      // Particle floating drift
      if (particlesMesh && particlesMesh.geometry.attributes.position) {
        const pos = particlesMesh.geometry.attributes.position.array;
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += Math.sin(animClock + i) * 0.12;
        }
        particlesMesh.geometry.attributes.position.needsUpdate = true;
      }

      if (igControls) igControls.update();
      if (igRenderer && igScene && igCamera) {
        igRenderer.render(igScene, igCamera);
      }
    }

    igAnimFrame = requestAnimationFrame(renderLoop);
  };

  /**
   * 6. Mount Stage into the Top Template Customizer Modal
   */
  window.tplMountInstagram3DStage = function(stage, data) {
    if (!stage) return;
    const d = Object.assign({}, DEFAULT_CONFIG, (typeof window.tplGetContextualData === 'function' ? window.tplGetContextualData(TEMPLATE_ID) : null), data || {});

    stage.innerHTML = `
      <div id="instagram-3d-stage-container" style="position: absolute; inset: 0; overflow: hidden; background: #06080d;">
        <div id="instagram-3d-viewport" style="position: absolute; inset: 0; width: 100%; height: 100%;"></div>
      </div>
    `;

    const viewport = stage.querySelector('#instagram-3d-viewport');
    function triggerInit() {
      if (typeof window.initInstagram3DScene === 'function') {
        window.initInstagram3DScene(viewport, d);
      }
    }
    triggerInit();
    setTimeout(triggerInit, 60);
  };

  window.tplMountInstagramFallbackStage = function(stage) {
    if (!stage) return;
    stage.innerHTML = `<div class="tpl-instagram ig-editorial-stage">
      <div class="ig-editorial-grid" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <div class="ig-editorial-card"><canvas width="1024" height="1100" aria-label="Instagram post preview"></canvas></div>
    </div>`;
    const root = stage.querySelector('.ig-editorial-stage');
    const card = root.querySelector('.ig-editorial-card');
    const canvas = card.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const setDirectField = (field, value) => {
      window.tplSetContextualData?.(TEMPLATE_ID, { ...(window.tplGetContextualData?.(TEMPLATE_ID) || {}), [field]: value });
      window.tplRenderContextualInspector?.(TEMPLATE_ID);
    };
    let dragX = 0, dragY = 0, dragging = false, startX = 0, startY = 0;
    root.addEventListener('pointerdown', e => {
      if (e.target.closest('.ig-inline-editor')) return;
      dragging = true; startX = e.clientX; startY = e.clientY;
      root.setPointerCapture(e.pointerId);
      root.classList.add('is-dragging');
    });
    root.addEventListener('pointermove', e => {
      if (!dragging) return;
      dragX = Math.max(-26, Math.min(26, dragX + (e.clientX - startX) * .13));
      dragY = Math.max(-20, Math.min(20, dragY - (e.clientY - startY) * .13));
      startX = e.clientX; startY = e.clientY;
    });
    const stopDrag = () => { dragging = false; root.classList.remove('is-dragging'); };
    root.addEventListener('pointerup', stopDrag);
    root.addEventListener('pointercancel', stopDrag);
    root.addEventListener('wheel', e => {
      e.preventDefault();
      const cur = window.tplGetContextualData?.(TEMPLATE_ID) || {};
      window.tplSetContextualData?.(TEMPLATE_ID, { ...cur, zoomLevel: Math.max(.65, Math.min(1.5, Number(cur.zoomLevel || 1) - Math.sign(e.deltaY) * .05)) });
    }, { passive:false });
    root.addEventListener('dblclick', e => {
      e.stopPropagation();
      const bounds = canvas.getBoundingClientRect();
      const y = (e.clientY - bounds.top) / bounds.height;
      const x = (e.clientX - bounds.left) / bounds.width;
      const field = y < .13 ? (x < .13 ? 'avatarImage' : y > .08 ? 'audioTrack' : x > .42 ? 'verified' : 'username') : y < .78 ? 'postImage' : y < .82 ? (x < .08 ? 'liked' : x < .15 ? 'showComments' : x < .22 ? 'showShare' : x > .85 ? 'saved' : 'likesCount') : y < .86 ? 'likesCount' : y < .91 ? 'caption' : y < .95 ? 'location' : 'timestamp';
      const current = window.tplGetContextualData?.(TEMPLATE_ID) || {};
      if (['liked', 'saved', 'verified', 'showComments', 'showShare'].includes(field)) {
        setDirectField(field, !current[field]);
        return;
      }
      root.querySelector('.ig-inline-editor')?.remove();
      const editor = document.createElement('div');
      editor.className = 'ig-inline-editor';
      editor.style.left = `${Math.max(8, Math.min(root.clientWidth - 240, e.clientX - root.getBoundingClientRect().left))}px`;
      editor.style.top = `${Math.max(8, Math.min(root.clientHeight - 70, e.clientY - root.getBoundingClientRect().top))}px`;
      const label = document.createElement('label'); label.textContent = `Edit ${field}`;
      const input = document.createElement('input'); input.type = field.endsWith('Image') ? 'file' : field === 'likesCount' ? 'number' : 'text';
      if (input.type === 'file') input.accept = 'image/*'; else input.value = current[field] ?? DEFAULT_CONFIG[field] ?? '';
      const save = () => {
        if (input.type === 'file') {
          const file = input.files?.[0]; if (!file) return;
          const reader = new FileReader(); reader.onload = () => setDirectField(field, reader.result); reader.readAsDataURL(file);
        } else setDirectField(field, input.type === 'number' ? Number(input.value) : input.value);
        editor.remove();
      };
      input.addEventListener('change', save);
      input.addEventListener('keydown', ev => { if (ev.key === 'Enter') save(); if (ev.key === 'Escape') editor.remove(); });
      editor.append(label, input); root.append(editor); input.focus();
    });
    const started = performance.now();
    let lastFrame = 0;
    function render(now) {
      if (!root.isConnected) return;
      requestAnimationFrame(render);
      if (now - lastFrame < 50) return;
      lastFrame = now;
      const data = Object.assign({}, DEFAULT_CONFIG, window.tplGetContextualData?.(TEMPLATE_ID) || {});
      const artwork = drawInstagramCardTexture(data, (now - started) / 1000);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(artwork, 0, 0);
      card.style.transform = `perspective(1000px) rotateX(${Number(data.spatialPitch || 0) * .16 + dragY}deg) rotateY(${Number(data.spatialTilt || 0) * .5 + dragX}deg) rotateZ(${Number(data.spatialRoll || 0)}deg) scale(${Number(data.zoomLevel || 1)})`;
      card.style.opacity = String(data.postOpacity ?? 1);
      root.style.setProperty('--ig-scene-image', `url("${data.postImage || DEFAULT_CONFIG.postImage}")`);
      root.style.setProperty('--ig-bg-blur', `${Number(data.backdropBlur ?? 20)}px`);
      root.dataset.backdrop = data.postStyle === 'gradient' ? 'instagram_gradient' : data.postStyle === 'classic' ? 'soft_gradient' : data.backdropType || 'feed_grid';
    }
    requestAnimationFrame(render);
  };

  /**
   * 7. Stepper callback for hover preview loop & live customizer scrubbing
   */
  window.stepInstagramAnimation = function(container, tplId, t, data) {
    if (!container) return;
    manualT = t;
    isManualScrub = true;
    const d = Object.assign({}, DEFAULT_CONFIG, data || {});

    const viewport = container.querySelector('#instagram-3d-viewport');
    if (!viewport && !container.querySelector('.ig-editorial-stage') && !igRenderer && window.THREE) {
      window.initInstagram3DScene(container, d);
    }
    drawInstagramCardTexture(d, t);
    if (cardTexture) cardTexture.needsUpdate = true;
  };

  /**
   * 8. Canvas Renderer for Timeline Playback & Video Export
   */
  window.renderInstagramCanvas = function(ctx, clip, t, cw, ch) {
    if (!ctx) return;
    const d = Object.assign({}, DEFAULT_CONFIG, (clip && clip.fxScene && clip.fxScene.entry && clip.fxScene.entry.contextualData) || {});

    if (igRenderer && igRenderer.domElement) {
      drawInstagramCardTexture(d, t);
      if (cardTexture) cardTexture.needsUpdate = true;
      if (igScene && igCamera) {
        igRenderer.render(igScene, igCamera);
        ctx.drawImage(igRenderer.domElement, 0, 0, cw, ch);
        return;
      }
    }

    // Match the editor composition during timeline playback and export.
    if (d.postStyle === 'gradient' || d.postStyle === 'classic') {
      const bg = ctx.createLinearGradient(0, 0, cw, ch);
      if (d.postStyle === 'gradient') { bg.addColorStop(0, '#f66b39'); bg.addColorStop(.5, '#d92583'); bg.addColorStop(1, '#7835c8'); }
      else { bg.addColorStop(0, '#9a4ee0'); bg.addColorStop(.5, '#ec4189'); bg.addColorStop(1, '#faaa68'); }
      ctx.fillStyle = bg;
    } else ctx.fillStyle = d.backdropType === 'transparent' ? 'rgba(0,0,0,0)' : '#101822';
    if (d.backdropType !== 'transparent') ctx.fillRect(0, 0, cw, ch);
    if (d.postStyle !== 'gradient' && d.postStyle !== 'classic' && d.backdropType !== 'transparent') {
      const bgImage = getCachedImage(d.postImage || DEFAULT_CONFIG.postImage);
      if (bgImage) {
        ctx.save(); ctx.filter = `blur(${Number(d.backdropBlur ?? 20)}px) brightness(.28)`;
        ctx.drawImage(bgImage, -30, -30, cw + 60, ch + 60); ctx.restore();
      }
    }
    const cv = drawInstagramCardTexture(d, t);
    const height = ch * .86 * Number(d.zoomLevel || 1);
    const width = height * cv.width / cv.height;
    ctx.save();
    ctx.globalAlpha = Number(d.postOpacity ?? 1);
    ctx.translate(cw / 2, ch / 2);
    ctx.rotate(Number(d.spatialRoll || 0) * Math.PI / 180);
    ctx.drawImage(cv, -width / 2, -height / 2, width, height);
    ctx.restore();
  };

  /**
   * 9. Build Contextual Inspector Panel ('Atmosphere & Cinema Depth')
   */
  window.tplBuildInstagramInspector = function(container, data, tplId) {
    if (!container) return;
    const d = Object.assign({}, DEFAULT_CONFIG, data || {});
    const safe = value => String(value ?? '').replace(/[&"<>]/g, ch => ({'&':'&amp;','"':'&quot;','<':'&lt;','>':'&gt;'}[ch]));

    container.innerHTML = `
      <div style="background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(56, 189, 248, 0.28); border-radius: 12px; padding: 14px; display: flex; flex-direction: column; gap: 12px;">
        <div class="ig-inspector-grid">
          <label>Post style<select data-ig-field="postStyle"><option value="glass" ${d.postStyle === 'glass' ? 'selected' : ''}>Dark glass</option><option value="classic" ${d.postStyle === 'classic' ? 'selected' : ''}>Classic white</option><option value="gradient" ${d.postStyle === 'gradient' ? 'selected' : ''}>Gradient poster</option></select></label>
          <label>Avatar image<input type="file" data-ig-field="avatarImage" accept="image/*"></label>
          <label>Time posted<input data-ig-field="timestamp" value="${safe(d.timestamp)}"></label>
          <label>Audio label<input data-ig-field="audioTrack" value="${safe(d.audioTrack)}"></label>
          <label><input type="checkbox" data-ig-field="liked" ${d.liked !== false ? 'checked' : ''}> Liked heart</label>
          <label><input type="checkbox" data-ig-field="saved" ${d.saved ? 'checked' : ''}> Saved bookmark</label>
          <label><input type="checkbox" data-ig-field="showComments" ${d.showComments !== false ? 'checked' : ''}> Show comments icon</label>
          <label><input type="checkbox" data-ig-field="showShare" ${d.showShare !== false ? 'checked' : ''}> Show share icon</label>
          <label><input type="checkbox" data-ig-field="showLikes" ${d.showLikes !== false ? 'checked' : ''}> Show likes</label>
          <label><input type="checkbox" data-ig-field="showLocation" ${d.showLocation !== false ? 'checked' : ''}> Show location</label>
          <label><input type="checkbox" data-ig-field="showTimestamp" ${d.showTimestamp !== false ? 'checked' : ''}> Show time</label>
          <label><input type="checkbox" data-ig-field="doubleTapHeart" ${d.doubleTapHeart === true ? 'checked' : ''}> Animated heart</label>
          <label>Overlay opacity<input type="range" data-ig-field="postOpacity" min="0.2" max="1" step="0.05" value="${safe(d.postOpacity)}"></label>
          <label>Animation loop (seconds)<input type="number" data-ig-field="loopDuration" min="1" max="15" step="0.1" value="${safe(d.loopDuration)}"></label>
          <label>Heart start (seconds)<input type="number" data-ig-field="heartDelay" min="0" max="15" step="0.1" value="${safe(d.heartDelay)}"></label>
          <label>Heart duration (seconds)<input type="number" data-ig-field="heartDuration" min="0.2" max="10" step="0.1" value="${safe(d.heartDuration)}"></label>
          <label><input type="checkbox" data-ig-field="likeTicker" ${d.likeTicker !== false ? 'checked' : ''}> Animate like count</label>
          <button type="button" id="ig-copy-overlay">Copy post as PNG overlay</button>
          <small>Double-click the post to edit its image, name, likes, caption, location or time. Drag to tilt; scroll to resize.</small>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid rgba(255,255,255,.12);border-radius:8px;background:#101827;">
          <label style="font-size:11px;font-weight:700;color:#f8fafc;">Post image</label>
          <select id="ig-sel-image" style="background:#090e19;color:#f8fafc;border:1px solid #334155;border-radius:5px;padding:6px;">
            <option value="/clean_mountain_backdrop.png" ${d.postImage === '/clean_mountain_backdrop.png' ? 'selected' : ''}>Mountain editorial</option>
            <option value="/tokyo_1987_cinematic.jpg" ${d.postImage === '/tokyo_1987_cinematic.jpg' ? 'selected' : ''}>Night city</option>
            <option value="/boardroom_scene_hd.jpg" ${d.postImage === '/boardroom_scene_hd.jpg' ? 'selected' : ''}>Boardroom</option>
          </select>
          <input type="file" id="ig-inp-image" accept="image/*" aria-label="Upload post image" style="color:#cbd5e1;font-size:10px;" />
        </div>
        
        <!-- Section Title: Atmosphere & Cinema Depth -->
        <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px;">
          <div style="display: flex; align-items: center; gap: 7px;">
            <span style="font-size: 14px;">📷</span>
            <span style="font-size: 11px; font-weight: 800; color: #f8fafc; letter-spacing: 0.6px; text-transform: uppercase;">Atmosphere &amp; Cinema Depth</span>
          </div>
          <span style="font-size: 9.5px; font-weight: 700; color: #38bdf8; background: rgba(56,189,248,0.12); padding: 2px 7px; border-radius: 4px; border: 1px solid rgba(56,189,248,0.3);">3D HUD</span>
        </div>

        <!-- Frosted Filter Toggle -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Frosted Filter</label>
          <input type="checkbox" id="ig-inp-frosted" ${d.frostedFilter !== false ? 'checked' : ''} style="cursor: pointer; accent-color: #38bdf8;" />
        </div>

        <!-- Blur Color -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Blur Color</label>
          <input type="color" id="ig-inp-blur-color" value="#121826" style="width: 38px; height: 24px; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; background: transparent; cursor: pointer;" />
        </div>

        <!-- Key Light Color -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Key Light</label>
          <div style="display: flex; align-items: center; gap: 8px;">
            <input type="color" id="ig-inp-keylight" value="${d.keyLightColor || '#fff5ea'}" style="width: 38px; height: 24px; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; background: transparent; cursor: pointer;" />
            <span style="font-size: 10px; font-family: monospace; color: #fcd34d;">Warm Cream</span>
          </div>
        </div>

        <!-- Contact Inkolt / Drop Color -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Contact Shadow</label>
          <input type="color" id="ig-inp-drop-color" value="#000000" style="width: 38px; height: 24px; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; background: transparent; cursor: pointer;" />
        </div>

        <!-- Post Details: Username & Verified -->
        <div style="display: flex; flex-direction: column; gap: 4px; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px;">
          <label style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Creator Profile</label>
          <div style="display: flex; gap: 8px; align-items: center;">
            <input type="text" id="ig-inp-username" value="${d.username || '@creator'}" placeholder="@creator" style="flex: 1; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #f8fafc;" />
            <label style="display: flex; align-items: center; gap: 4px; font-size: 10px; color: #38bdf8; cursor: pointer;">
              <input type="checkbox" id="ig-inp-verified" ${d.verified !== false ? 'checked' : ''} style="accent-color: #38bdf8;" />
              Verified
            </label>
          </div>
        </div>

        <!-- Caption -->
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <label style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Caption Text</label>
          <textarea id="ig-inp-caption" rows="2" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #f8fafc; resize: vertical;">${d.caption || ''}</textarea>
        </div>

        <!-- Location Tag -->
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <label style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Location Tag &amp; Comments</label>
          <input type="text" id="ig-inp-location" value="${d.location || '📍 Location, 💬 Comment'}" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #f8fafc;" />
        </div>

        <!-- Likes Count Ticker -->
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Likes Count</label>
          <input type="number" id="ig-inp-likes" value="${d.likesCount || 1248900}" step="1000" style="width: 120px; background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 5px 8px; font-size: 11px; font-family: monospace; color: #f8fafc;" />
        </div>

        <!-- 3D Spatial Framing: Pitch & Tilt Sliders -->
        <div style="border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px; display: flex; flex-direction: column; gap: 8px;">
          <label style="font-size:11px;color:#cbd5e1;">Post size <span id="ig-val-zoom">${Math.round((d.zoomLevel || 1) * 100)}%</span></label>
          <input type="range" id="ig-slider-zoom" min="0.7" max="1.5" step="0.05" value="${d.zoomLevel || 1}" style="width:100%;accent-color:#38bdf8;" />
          <label style="font-size:11px;color:#cbd5e1;">Backdrop blur <span id="ig-val-bgblur">${d.backdropBlur ?? 20}px</span></label>
          <input type="range" id="ig-slider-bgblur" min="0" max="40" step="1" value="${d.backdropBlur ?? 20}" style="width:100%;accent-color:#38bdf8;" />
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Spatial Pitch</label>
            <span id="ig-val-pitch" style="font-size: 11px; font-family: monospace; font-weight: 700; color: #38bdf8;">${d.spatialPitch || 20}°</span>
          </div>
          <input type="range" id="ig-slider-pitch" min="-40" max="40" value="${d.spatialPitch || 20}" style="width: 100%; accent-color: #38bdf8;" />

          <div style="display: flex; justify-content: space-between; align-items: center;">
            <label style="font-size: 11px; font-weight: 600; color: #cbd5e1;">Spatial Tilt (Yaw)</label>
            <span id="ig-val-tilt" style="font-size: 11px; font-family: monospace; font-weight: 700; color: #38bdf8;">${d.spatialTilt || 10}°</span>
          </div>
          <input type="range" id="ig-slider-tilt" min="-40" max="40" value="${d.spatialTilt || 10}" style="width: 100%; accent-color: #38bdf8;" />
        </div>

        <!-- Atmosphere Backdrop Selector -->
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <label style="font-size: 10.5px; font-weight: 700; color: #94a3b8; text-transform: uppercase;">Atmosphere Backdrop</label>
          <select id="ig-sel-backdrop" style="background: rgba(0,0,0,0.4); border: 1px solid rgba(255,255,255,0.15); border-radius: 6px; padding: 6px 10px; font-size: 11px; color: #f8fafc;">
            <option value="feed_grid" ${d.backdropType === 'feed_grid' ? 'selected' : ''}>Instagram Feed Grid Blur (f/2.8 Bokeh)</option>
            <option value="tactical_grid" ${d.backdropType === 'tactical_grid' ? 'selected' : ''}>Dark Tactical Grid &amp; Telemetry</option>
            <option value="studio_spotlight" ${d.backdropType === 'studio_spotlight' ? 'selected' : ''}>Studio Key Spotlight</option>
            <option value="transparent" ${d.backdropType === 'transparent' ? 'selected' : ''}>Transparent overlay</option>
          </select>
        </div>

        <!-- Reset Button -->
        <button type="button" id="btn-ig-reset" style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); color: #cbd5e1; padding: 6px 12px; border-radius: 6px; font-size: 10.5px; font-weight: 600; cursor: pointer; margin-top: 4px; transition: all 0.2s;">
          ↺ Reset to Cinematic 3D Defaults
        </button>
      </div>
    `;

    function updateData(patch) {
      if (typeof window.tplSetContextualData === 'function') {
        const cur = window.tplGetContextualData(tplId) || {};
        const next = Object.assign({}, cur, patch);
        window.tplSetContextualData(tplId, next);
        window.tplUpdateStageWithContextualData(tplId, next);
      }
    }
    container.querySelectorAll('[data-ig-field]').forEach(input => input.addEventListener(input.type === 'file' || input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input', () => {
      const field = input.dataset.igField;
      if (input.type === 'file') {
        const file = input.files?.[0]; if (!file) return;
        const reader = new FileReader(); reader.onload = () => updateData({ [field]: reader.result }); reader.readAsDataURL(file);
      } else updateData({ [field]: input.type === 'checkbox' ? input.checked : input.type === 'range' || input.type === 'number' ? Number(input.value) : input.value });
    }));
    container.querySelector('#ig-copy-overlay')?.addEventListener('click', async () => {
      const canvas = document.querySelector('.ig-editorial-card canvas'); if (!canvas) return;
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': await new Promise(resolve => canvas.toBlob(resolve, 'image/png')) })]); }
      catch (_) { const a = document.createElement('a'); a.download = 'instagram-post-overlay.png'; a.href = canvas.toDataURL('image/png'); a.click(); }
    });

    container.querySelector('#ig-inp-username')?.addEventListener('input', (e) => {
      updateData({ username: e.target.value });
    });
    container.querySelector('#ig-sel-image')?.addEventListener('change', e => updateData({ postImage: e.target.value }));
    container.querySelector('#ig-inp-image')?.addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => updateData({ postImage: reader.result });
      reader.readAsDataURL(file);
    });

    container.querySelector('#ig-inp-verified')?.addEventListener('change', (e) => {
      updateData({ verified: e.target.checked });
    });

    container.querySelector('#ig-inp-caption')?.addEventListener('input', (e) => {
      updateData({ caption: e.target.value });
    });

    container.querySelector('#ig-inp-location')?.addEventListener('input', (e) => {
      updateData({ location: e.target.value });
    });

    container.querySelector('#ig-inp-likes')?.addEventListener('input', (e) => {
      updateData({ likesCount: parseInt(e.target.value, 10) || 1248900 });
    });

    container.querySelector('#ig-inp-keylight')?.addEventListener('input', (e) => {
      updateData({ keyLightColor: e.target.value });
    });

    container.querySelector('#ig-slider-pitch')?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      const valEl = container.querySelector('#ig-val-pitch');
      if (valEl) valEl.textContent = `${val}°`;
      updateData({ spatialPitch: val });
    });

    container.querySelector('#ig-slider-zoom')?.addEventListener('input', e => {
      container.querySelector('#ig-val-zoom').textContent = `${Math.round(Number(e.target.value) * 100)}%`;
      updateData({ zoomLevel: Number(e.target.value) });
    });
    container.querySelector('#ig-slider-bgblur')?.addEventListener('input', e => {
      container.querySelector('#ig-val-bgblur').textContent = `${e.target.value}px`;
      updateData({ backdropBlur: Number(e.target.value) });
    });

    container.querySelector('#ig-slider-tilt')?.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      const valEl = container.querySelector('#ig-val-tilt');
      if (valEl) valEl.textContent = `${val}°`;
      updateData({ spatialTilt: val });
    });

    container.querySelector('#ig-sel-backdrop')?.addEventListener('change', (e) => {
      updateData({ backdropType: e.target.value });
    });

    container.querySelector('#btn-ig-reset')?.addEventListener('click', () => {
      if (typeof window.tplSetContextualData === 'function') {
        window.tplSetContextualData(tplId, Object.assign({}, DEFAULT_CONFIG));
        window.tplRenderContextualInspector(tplId);
        window.tplUpdateStageWithContextualData(tplId, DEFAULT_CONFIG);
      }
    });
  };

  window.INSTAGRAM_3D_CONFIG = DEFAULT_CONFIG;
  console.log('[Instagram 3D Engine] Initialized 3D Glassmorphic Social Artifact Engine');
})();
