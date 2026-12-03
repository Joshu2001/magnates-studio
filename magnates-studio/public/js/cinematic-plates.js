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

  function draw(ctx, width, height, template, c, time, duration) {
    const t = clamp(time / duration);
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
        : c.portraitImage || '/assets/editorial-motion/portrait.webp';
      const elapsed = Math.max(0, t - c.timing);
      const ease = c.motion === 'Hard cut' ? Number(t >= c.timing) : smooth(elapsed / (c.zoomTime * (c.motion === 'Smooth punch' ? 1.6 : 1)));
      const settle = c.motion === 'Snap and settle' ? Math.sin(Math.PI * clamp((elapsed - c.zoomTime) / .26)) * c.bounce : 0;
      const zoom = 1 + t * .09 + (c.scale - 1) * (ease + settle);
      const reveal = c.reveal === 'Left slide' ? smooth((t - c.revealAt) / c.revealTime) : 0;
      slide(ctx, width, height, reveal, null, template.secondaryImage, () => {
        const x = width * c.x / 100;
        const y = height * c.y / 100;
        ctx.save();
        ctx.translate(x - ease * width * c.pan / 100, y);
        ctx.scale(zoom, zoom);
        ctx.translate(-x, -y);
        if (newspaper) {
          ctx.translate(0, -ease * height * c.pageTravel / 100);
          ctx.rotate((1 - ease) * -.025);
          plate(ctx, src, width, height, false);
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = c.highlight * ease;
          ctx.fillStyle = '#ffd150';
          ctx.fillRect(width * .294, height * .16, width * .41, height * .085);
        } else {
          plate(ctx, src, width, height);
        }
        ctx.restore();
      });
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
      const scale = standalone ? 1 : 1 + (c.scale - 1) * (approach + bounce);
      const reveal = c.reveal === 'Left slide' ? smooth((t - c.revealAt) / c.revealTime) : 0;
      slide(ctx, width, height, reveal, standalone ? template.defaultImage : base + 'desk.webp', template.secondaryImage, () => {
        ctx.save();
        const x = width * (c.x ?? 50) / 100, y = height * (c.y ?? 50) / 100;
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.translate(-x - width * (standalone ? 0 : approach * c.pan / 100), -y);
        plate(ctx, standalone ? base + 'document.webp' : base + 'document.webp', width, height, false);
        ctx.restore();
      });
    }
    ctx.restore();
  }
  window.CinematicPlates = {draw, plate};
})();
