(() => {
  const base = '/assets/cinematic-motion/';
  const images = new Map();
  const clamp = x => Math.max(0, Math.min(1, x));
  const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

  function plate(ctx, src, width, height, cover = true) {
    if (!src) return;
    if (!images.has(src)) {
      const image = new Image();
      image.src = src;
      images.set(src, image);
    }
    const image = images.get(src);
    if (!image.naturalWidth) return;
    const fit = cover ? Math.max : Math.min;
    const scale = fit(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * scale, h = image.naturalHeight * scale;
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  }

  function slide(ctx, width, height, sample, background, next, drawSubject) {
    ctx.save();
    ctx.translate(-sample * width, 0);
    plate(ctx, background, width, height);
    drawSubject();
    ctx.translate(width, 0);
    plate(ctx, next, width, height);
    ctx.restore();
  }

  let subjectCanvas;
  function studioPortrait(ctx, w, h, c, zoom, progress, time) {
    const base = '/assets/editorial-motion/';
    const direction = c.direction || 'Centered';
    const sign = direction.toLowerCase().endsWith('left') ? -1 : direction === 'Centered' ? 0 : 1;
    const foregroundTravel = sign * w * (c.travel ?? 9) / 100 * progress;
    const backgroundTravel = direction.startsWith('Countermotion')
      ? -sign * w * (c.parallax ?? 8) / 100 * progress : 0;
    const glow = ctx.createRadialGradient(w * .44 + backgroundTravel, h * .38, 0,
      w * .44 + backgroundTravel, h * .38, w * .72);
    glow.addColorStop(0, c.studioColor || '#543383');
    glow.addColorStop(1, '#10091a');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    if (c.studioLook !== 'Procedural studio') {
      const margin = Math.abs(backgroundTravel);
      ctx.save();
      ctx.globalAlpha = c.studioLook === 'Dark purple studio' ? .55 : .82;
      ctx.translate(backgroundTravel - margin, -margin * h / w);
      plate(ctx, c.studioImage || base + 'punch-purple-studio.webp', w + margin * 2, h + margin * 2 * h / w);
      ctx.restore();
    }
    subjectCanvas ||= document.createElement('canvas');
    if (subjectCanvas.width !== w) subjectCanvas.width = w;
    if (subjectCanvas.height !== h) subjectCanvas.height = h;
    const layer = subjectCanvas.getContext('2d');
    layer.clearRect(0, 0, w, h);
    const focusX = w * (c.x ?? 50) / 100;
    const focusY = h * (c.y ?? 38) / 100;
    layer.save();
    layer.translate(focusX + foregroundTravel - progress * w * (c.pan ?? 0) / 100, focusY);
    layer.scale(zoom, zoom);
    layer.translate(-focusX, -focusY);
    const size = c.portraitSize ?? 1;
    layer.translate(w * (1 - size) / 2, h * (1 - size));
    const front = c.cutoutImage || base + 'punch-subject-front.webp';
    const turned = c.turnedImage || base + 'punch-subject-right.webp';
    const pose = c.pose || 'Turned right';
    plate(layer, pose === 'Straight on' || pose === 'Turn on impact' && progress < (c.poseAt ?? .55) ? front : turned,
      w * size, h * size, false);
    layer.restore();

    const angle = (c.lightAngle ?? 330) * Math.PI / 180;
    const dx = Math.cos(angle) * w * .25, dy = Math.sin(angle) * h * .43;
    layer.save();
    layer.globalCompositeOperation = 'source-atop';
    layer.globalAlpha = c.spill ?? .24;
    layer.fillStyle = c.studioColor || '#543383';
    layer.fillRect(0, 0, w, h);
    const lighting = layer.createLinearGradient(w / 2 + dx, h / 2 + dy, w / 2 - dx, h / 2 - dy);
    lighting.addColorStop(0, c.lightColor || '#eee3ff');
    lighting.addColorStop(.54, 'transparent');
    layer.globalAlpha = c.lightIntensity ?? .24;
    layer.fillStyle = lighting;
    layer.fillRect(0, 0, w, h);
    const shadow = layer.createLinearGradient(w / 2 - dx, h / 2 - dy, w / 2 + dx, h / 2 + dy);
    shadow.addColorStop(0, c.shadeColor || '#161023');
    shadow.addColorStop(.65, 'transparent');
    layer.globalAlpha = c.shade ?? .22;
    layer.fillStyle = shadow;
    layer.fillRect(0, 0, w, h);
    layer.restore();
    ctx.save();
    ctx.shadowColor = c.outlineColor || '#ac85ff';
    const shimmer = c.outlineShimmer ? .55 + .45*Math.sin(time*c.outlineShimmer)**2 : 1;
    ctx.shadowBlur = (c.outlineGlow ?? 0) * shimmer;
    ctx.drawImage(subjectCanvas, 0, 0);
    ctx.restore();
  }

  function vignette(ctx, w, h, c) {
    if (c.edgeStyle === 'Off') return;
    ctx.save();
    const radius = Math.max(w, h);
    const edge = ctx.createRadialGradient(w / 2, h / 2, radius * (c.edgeRadius ?? .4) / 2,
      w / 2, h / 2, radius * .64);
    edge.addColorStop(0, 'transparent');
    edge.addColorStop(1, c.edgeStyle === 'Light' ? '#fff3db' : c.edgeColor || '#080411');
    ctx.globalAlpha = (c.edgeStrength ?? .28) * (c.studioLook === 'Dark purple studio' ? 1 : .8);
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
  function paintSeam(ctx, w, h, progress, c) {
    if (progress <= 0 || progress >= 1 || c.seam === 'Off') return;
    const x = w * (1 - progress);
    const width = w * c.seamWidth;
    const tint = c.seam === 'Fire' ? '#ff922d' : c.seamTint;
    const fade = ctx.createLinearGradient(x - width, 0, x + width, 0);
    fade.addColorStop(0, 'transparent');
    fade.addColorStop(.5, tint);
    fade.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha = c.seamStrength * Math.sin(Math.PI * progress);
    ctx.fillStyle = fade;
    ctx.fillRect(x - width, 0, width * 2, h);
    ctx.restore();
  }
  function draw(ctx, width, height, template, c, time, duration) {
    const punch = template.id === 'anim-punch-zoom';
    const t = clamp(time / (punch ? 2 : duration));
    const film = template.id === 'vintage-film-burn';
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();
    ctx.fillStyle = '#111820';
    ctx.fillRect(0, 0, width, height);
    if (template.id === 'anim-loupe-callout') {
      const start = Math.min(c.loopStart, c.loopEnd - .01);
      const phase = (Math.max(0, t - start) % (c.loopEnd - start)) / (c.loopEnd - start);
      const travel = Math.sin(Math.PI * phase) ** 2;
      const x = width * (c.startX + (c.endX - c.startX) * travel) / 100;
      const y = height * (c.startY + (c.endY - c.startY) * travel) / 100;
      const radius = height * c.lensSize / 2;
      function scene() {
        ctx.save();
        ctx.translate(-width * (.025 + travel * .024 * c.drift), -height * .025);
        ctx.scale(1.07 + travel * .035 * c.drift, 1.07 + travel * .035 * c.drift);
        if (template.defaultImage === base + 'thumb-punch.webp') {
          plate(ctx, base + 'desk.webp', width, height);
          ctx.save();
          ctx.translate(width * travel * .012 * c.drift, 0);
          plate(ctx, base + 'document.webp', width, height, false);
          ctx.restore();
        } else {
          plate(ctx, template.defaultImage, width, height);
        }
        ctx.restore();
      }
      scene();
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.translate(x, y);
      ctx.scale(c.magnification, c.magnification);
      ctx.translate(-x, -y);
      scene();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#b6d4d9';
      ctx.lineWidth = Math.max(2, height * .003);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (template.id === 'anim-punch-zoom' && c.subject !== 'Case file') {
      const newspaper = c.subject === 'Newspaper';
      const src = newspaper
        ? c.newspaperImage || '/assets/editorial-motion/newspaper.webp'
        : c.portraitImage || '/assets/editorial-motion/punch-portrait-hd.webp';
      const elapsed = Math.max(0, t - c.timing);
      const ease = c.motion === 'Hard cut' ? Number(t >= c.timing) : smooth(elapsed / (c.zoomTime * (c.motion === 'Smooth punch' ? 1.6 : 1)));
      const settle = c.motion === 'Snap and settle' ? Math.sin(Math.PI * clamp((elapsed - c.zoomTime) / .26)) * c.bounce : 0;
      const zoom = 1 + smooth(t / c.timing) * (c.preZoom ?? .04) * (1 - ease) + (c.scale - 1) * (ease + settle);
      const settleProgress = smooth((time - 2 * (c.timing + c.zoomTime)) / (c.settleTime ?? .45));
      const size = zoom + ((c.sizeAfter ?? 1.2) - zoom) * settleProgress;
      const tilt = (c.tilt ?? 0) * ease * Math.PI / 180;
      const reveal = c.reveal === 'Left slide' ? smooth(punch ? (time - 2 * c.revealAt) / c.revealTime : (t - c.revealAt) / c.revealTime) : 0;
      slide(ctx, width, height, reveal, null, c.exitImage || template.secondaryImage || '/paper_tear_revealed_city.jpg', () => {
        if (c.subject === 'Portrait' && !c.portraitImage) {
          ctx.translate(width / 2, height / 2);
          ctx.rotate(tilt);
          ctx.translate(-width / 2, -height / 2);
          studioPortrait(ctx, width, height, c, size, ease, time);
          return;
        }
        const x = width * c.x / 100;
        const y = height * c.y / 100;
        ctx.save();
        const pan = ease * width * c.pan / 100;
        const safePan = newspaper ? pan : Math.max(-(zoom - 1) * (width - x), Math.min((zoom - 1) * x, pan));
        ctx.translate(x - safePan, y);
        ctx.rotate(tilt);
        ctx.scale(size, size);
        ctx.translate(-x, -y);
        if (newspaper) {
          ctx.translate(0, -ease * height * c.pageTravel / 100);
          ctx.rotate((1 - ease) * -.025);
          plate(ctx, src, width, height, false);
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = c.highlight * ease;
          ctx.fillStyle = '#ffd150';
          const pageWidth = Math.min(width, height * 1800 / 2254);
          const left = (width - pageWidth) / 2;
          ctx.fillRect(left + pageWidth * (c.highlightX ?? 4) / 100, height * (c.highlightY ?? 12) / 100,
            pageWidth * (c.highlightWidth ?? 92) / 100, height * (c.highlightHeight ?? 7) / 100);
        } else {
          plate(ctx, src, width, height);
        }
        ctx.restore();
      });
      paintSeam(ctx, width, height, reveal, c);
      vignette(ctx, width, height, c);
      ctx.restore();
      return;
    }
    if (film) {
      const delta = (t - c.cut) / c.burnWidth;
      const afterCut = delta >= 0;
      ctx.save();
      ctx.translate(-width * .012 * t * c.parallax, 0);
      ctx.scale(1.03, 1.03);
      plate(ctx, afterCut ? template.secondaryImage : template.defaultImage, width, height);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = c.fog * .55;
      ctx.translate(width * (-.08 + Math.sin(time * c.fogSpeed * .3) * .08), height * .24);
      plate(ctx, '/assets/fog-rolling-bank.png', width * 1.2, height * .76);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = c.fog * .5;
      for (let i = 0; i < 9; ++i) {
        const x = width * (.5 + .65 * Math.sin(i * 3.71 + time * c.fogSpeed * .21));
        const y = height * (.38 + i * .053 + .026 * Math.sin(time + i));
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, .22);
        const radius = width * (.15 + (i % 3) * .065);
        const mist = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        mist.addColorStop(0, '#eaddc6aa');
        mist.addColorStop(1, '#eaddc600');
        ctx.fillStyle = mist;
        ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
        ctx.restore();
      }
      ctx.restore();
      if (!afterCut) {
        ctx.save();
        ctx.translate(width * t * .025 * c.parallax, 0);
        plate(ctx, base + 'film-subject.webp', width, height, false);
        ctx.restore();
      }
      const burn = (1 - clamp(Math.abs(delta))) ** .65 * c.burn;
      if (burn > 0) {
        const flip = c.burnMotion === 'Right edge' ? -1 : 1;
        const x = width * (.5 + delta * .7 * flip);
        const radius = Math.hypot(width, height) * (.15 + burn * .8);
        const light = ctx.createRadialGradient(x, height * .49, 0, x, height * .49, radius);
        light.addColorStop(0, '#fff8de');
        light.addColorStop(.32, c.burnColor);
        light.addColorStop(.65, '#d1221600');
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = burn;
        ctx.fillStyle = light;
        ctx.fillRect(0, 0, width, height);
      }
    } else {
      const standalone = template.id === 'horizontal-scene-reveal';
      const elapsed = Math.max(0, t - c.timing);
      const approach = c.motion === 'Hard cut' ? Number(t >= c.timing) : smooth(elapsed / (c.motion === 'Smooth punch' ? c.zoomTime * 1.6 : c.zoomTime));
      const bounce = c.motion === 'Snap and settle' ? Math.sin(Math.PI * clamp((elapsed - c.zoomTime) / .26)) * c.bounce * approach : 0;
      const impactScale = 1 + (c.scale - 1) * (approach + bounce);
      const recovery = smooth((time - 2 * (c.timing + c.zoomTime)) / (c.settleTime ?? .45));
      const scale = standalone ? 1 : impactScale + ((c.sizeAfter ?? 1.2) - impactScale) * recovery;
      const reveal = c.reveal === 'Left slide' ? smooth(punch ? (time - 2 * c.revealAt) / c.revealTime : (t - c.revealAt) / c.revealTime) : 0;
      slide(ctx, width, height, reveal, standalone ? template.defaultImage : base + 'desk.webp', c.exitImage || template.secondaryImage || '/paper_tear_revealed_city.jpg', () => {
        ctx.save();
        const x = width * (c.x ?? 50) / 100, y = height * (c.y ?? 50) / 100;
        ctx.translate(x, y);
        if (punch) ctx.rotate((c.tilt ?? 0) * approach * Math.PI / 180);
        ctx.scale(scale, scale);
        ctx.translate(-x - width * (standalone ? 0 : approach * c.pan / 100), -y);
        plate(ctx, base + 'document.webp', width, height, false);
        ctx.restore();
      });
      if (punch) { paintSeam(ctx, width, height, reveal, c); vignette(ctx, width, height, c); }
    }
    ctx.restore();
  }
  window.CinematicPlates = {draw, plate};
})();
