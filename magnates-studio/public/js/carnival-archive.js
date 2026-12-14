(() => {
  const scene = 'Carnival Archive Reveal';
  const root = '/assets/carnival-archive/';
  const media = {
    facade: 'Carnival façade',
    ringmaster: 'Ringmaster cutout',
    'crowd-depth': 'Audience backdrop',
    'spectator-1': 'Left spectator',
    'spectator-2': 'Center spectator',
    'spectator-3': 'Right foreground spectator',
    'spectator-small': 'Distant spectator',
    'spectator-hat': 'Top hat spectator',
    crowd: 'Carnival photograph',
    mermaid: 'Mermaid photograph',
    'bearded-man': 'Bearded man photograph',
    'aged-161': 'Aged 161 Years photograph',
    table: 'Wooden table',
    frame: 'Custom photo frame',
    'face-cool': 'Cool-eyed portrait',
    'iris-left': 'Left iris cutout',
    'iris-right': 'Right iris cutout'
  };
  // [id, label, assetKey, endX, endTopY, endHeight, start, duration, startX, startTopY, mirror, entryScale, depth, zIndex, exitStart, exitDuration]
  // Coupled 3D perspective projection: startTopY & entryScale place only the close-up shoulder/head at the extreme camera edge on entry!
  const spectators = [
    ['left-hat',     'Left hat',      'spectator-hat',   .300, .440, .51, 4.68, 2.20, -.04, .27, false, 3.15, .45, 10, 18.0, .60],
    ['right-hat',    'Right hat',     'spectator-hat',   .695, .445, .50, 4.74, 2.20,  .99, .26, true,  3.20, .45, 20, 18.0, .60],
    ['distant',      'Distant woman', 'spectator-small', .385, .490, .56, 4.90, 2.65, -.02, .30, false, 8.40, .38, 30, 18.0, .60],
    ['left-middle',  'Left middle',   'spectator-1',     .195, .365, .76, 6.38, 1.45, -.08, .26, false, 2.35, .55, 40, 18.0, .60],
    ['right-middle', 'Right middle',  'spectator-3',     .825, .395, .67, 6.78, 1.38,  .96, .27, true,  1.85, .60, 50, 18.0, .60],
    ['near-woman',   'Near woman',    'spectator-2',     .605, .385, .76, 6.46, 1.88,  .87, .01, false, 3.45, .38, 60, 18.0, .60],
    ['left-edge',    'Left edge',     'spectator-1',     .065, .235, 1.02, 7.28, 1.12, -.10, .14, true,  1.75, .80, 70, 18.0, .60],
    ['right-edge',   'Right edge',    'spectator-3',     .935, .215, 1.14, 7.56, 1.05, 1.12, .12, false, 1.95, .80, 80, 18.0, .60]
  ];
  const layerKey = (id, property) => `archive-layer-${id}-${property}`;
  const layerFields = ([id, , , endX, endTopY, size, start, duration, startX, startTopY, , entry, depth, zIndex, exitStart, exitDuration]) => [
    [layerKey(id,'z'),'Z-index',-20,200,1,zIndex],
    [layerKey(id,'depth'),'Depth parallax',0,2,.01,depth],
    [layerKey(id,'start'),'Start time',3.0,9.0,.01,start],
    [layerKey(id,'duration'),'Entrance duration',.15,4.0,.01,duration],
    [layerKey(id,'delay'),'Delay offset',-2.0,2.0,.01,0],
    [layerKey(id,'exit'),'Exit time',4.0,18.0,.05,exitStart],
    [layerKey(id,'exitDuration'),'Exit duration',.10,3.0,.01,exitDuration],
    [layerKey(id,'dx'),'Start X',-40,140,1,Math.round(startX*100)],
    [layerKey(id,'dy'),'Start top Y',-40,110,1,Math.round(startTopY*100)],
    [layerKey(id,'entry'),'Entry scale',.6,9.5,.05,entry],
    [layerKey(id,'x'),'End X',-30,130,1,Math.round(endX*100)],
    [layerKey(id,'y'),'End top Y',-10,110,1,Math.round(endTopY*100)],
    [layerKey(id,'size'),'End height',10,180,1,Math.round(size*100)]
  ];
  const mediaSource = (key, c) => c['archive-' + key] || (key === 'crowd' ? '' : root + key + '.webp');
  const matches = (id, settings) => id === 'carnival-archive-reveal'
    || (id === 'freak-show-circus-25d' && settings?.freakScene === scene);
  const paperReveal = 8.62;
  const settledAudience = 8.62;
  const coolLayers = new WeakMap();

  function coolArtwork(image, amount) {
    if (!image?.complete || !image.naturalWidth || amount === 0) return image;
    const cached = coolLayers.get(image);
    if (cached?.amount === amount) return cached.canvas;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const layer = canvas.getContext('2d',{willReadFrequently:true});
    layer.drawImage(image,0,0);
    let pixels;
    try {
      pixels = layer.getImageData(0,0,canvas.width,canvas.height);
    } catch {
      return image;
    }
    const data = pixels.data;
    const saturation = 1-amount*.68;
    const tint = amount*.19;
    for (let i=0;i<data.length;i+=4) {
      const gray = data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722;
      data[i] = mix(mix(gray,data[i],saturation),35,tint);
      data[i+1] = mix(mix(gray,data[i+1],saturation),68,tint);
      data[i+2] = mix(mix(gray,data[i+2],saturation),98,tint);
    }
    layer.putImageData(pixels,0,0);
    coolLayers.set(image,{amount,canvas});
    return canvas;
  }

  const fields = [
    ['archiveTitle', 'Headline', 'LIES AND EXPLOITATION'],
    ['archiveTitleColor', 'Headline color', '#f1ebe2'],
    ['archiveTitleZ', 'Headline Z-index', -20, 200, 1, 5],
    ['archiveTitleCondense', 'Headline condense', .65, 1.15, .01, .86],
    ['archiveTitleFlare', 'Headline light streak', 0, 1.5, .02, .95],
    ...spectators.flatMap(layerFields),
    ...Object.entries(media).map(([key, label]) => ['archive-' + key, 'Replace ' + label, 'image', null, null, '']),
    ['archivePush', 'Push strength', 0, 1.4, .01, .23],
    ['archiveOpenZoom', 'Opening zoom', 1.65, 3.10, .01, 2.46],
    ['archivePeakZoom', 'Peak zoom', 2.22, 4.10, .01, 3.32],
    ['archiveFocusX', 'Peak focus X', 38, 62, 1, 50],
    ['archiveFocusY', 'Peak focus Y', 26, 48, 1, 34],
    ['archivePushEnd', 'Push duration', 1.5, 6.2, .01, 4.45],
    ['archivePullStart', 'Pullback start', 4.0, 7.0, .01, 4.45],
    ['archiveHeroEndScale', 'Ringmaster height', 25, 80, 1, 49],
    ['archiveHeroEndY', 'Ringmaster top Y', 10, 55, 1, 25],
    ['archiveTitleStartY', 'Headline start Y', 30, 80, 1, 54],
    ['archiveTitleEndY', 'Headline end Y', 35, 85, 1, 60],
    ['archiveDepth', 'Audience parallax', 0, 2, .05, 1],
    ['archiveStagger', 'Audience arrival spacing', .15, 1.2, .05, .6],
    ['archiveLensBlur', 'Foreground lens defocus', 0, 16, .5, 4.0],
    ['archiveFog', 'Moving haze opacity', 0, 1, .02, .22],
    ['archiveFogSpeed', 'Haze speed and direction', -2, 2, .05, .66],
    ['archiveStreaks', 'Blue streak intensity', 0, 1, .02, .56],
    ['archiveDust', 'Film dust intensity', 0, 1, .02, .28],
    ['archiveRain', 'Rain intensity', 0, 1, .02, .42],
    ['archiveRainSpeed', 'Rain fall speed', .2, 3, .05, 1.35],
    ['archiveRainAngle', 'Rain slant angle', -25, 25, 1, 7],
    ['archiveHalation', 'Atmospheric halation', 0, 1, .02, .32],
    ['archiveStreakColor', 'Streak color', '#41aaff'],
    ['archiveStreakSpeed', 'Streak speed and direction', -2,2,.05,.65],
    ['archiveStreakWidth', 'Streak thickness', .25,3,.05,1.35],
    ['archiveStreakBloom', 'Streak glow', 0,1,.02,.76],
    ['archiveStreakHeight', 'Streak offset Y', -26,26,1,0],
    ['archiveLift', 'Pullback lift', -15,15,1,2],
    ['archiveVignette', 'Vignette strength', 0, 1, .02, .44],
    ['archiveBottomShadow', 'Bottom shadow darkness', 0, 1, .02, .54],
    ['archiveSceneryPale', 'Scenery paleness (desaturate)', 0, 1, .02, .46],
    ['archiveStageContrast', 'Stage contrast', .7, 1.5, .02, 1.08],
    ['archiveGrade', 'Stage warmth', 0, 1, .02, .08],
    ['archiveAudienceCool', 'Audience cooling', 0, 1, .02, .80],
    ['archivePaperColor', 'Paper border color', '#dcd2c2'],
    ['archivePaperShadow', 'Paper shadow', 0, 1, .02, .74],
    ['archiveFrameStyle', 'Photo frame style', ['Curved Archive Frame', 'Vintage Polaroid (Chromatic)', 'Dark Cinema Matte', 'Torn Deckle Print', 'Borderless Full Bleed', 'Custom Frame Image']],
    ['archiveFrameWidth', 'Frame border thickness', 0, 2, .05, 1],
    ['archiveFrameCurve', 'Frame edge curvature', 0, 1, .02, .45],
    ['archiveTilt', 'First print tilt', -20, 20, 1, -2],
    ['archiveSpacing', 'Photo spread', .14, .4, .01, .28],
    ['archiveWipe', 'Table wipe duration', .3, 2, .05, 1.05],
    ['archiveEyeTime', 'Eye color change starts (seconds)', 15.5, 17.7, .05, 16.55],
    ['archiveEyeTint', 'Iris color treatment', ['Source colors', 'Custom tint']],
    ['archiveEyeColor', 'Custom iris tint', '#df291a']
  ];
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => {
    const p = clamp(x);
    return p * p * (3 - 2 * p);
  };
  const mix = (a,b,p) => a + (b-a)*p;
  const noise = i => (Math.sin(i * 96.82) * 1983.14) % 1 + 1;
  let eyes;

  // Coupled 3D perspective projection for a spectator at time `at`
  function projectSpectator(spec, c, at) {
    const [id, , key, endX, endTopY, size, start, duration, startX, startTopY, mirror, entry, plane, zIdx, exitStart, exitDur] = spec;
    const val = (prop, fb) => c[layerKey(id, prop)] ?? fb;
    const spacing = c.archiveStagger ?? .6;
    const globalDepth = c.archiveDepth ?? 1;

    const sTime = val('start', start) + val('delay', 0) + (spacing - .6);
    const dur = Math.max(.1, val('duration', duration));
    const eStart = val('exit', exitStart);
    const eDur = Math.max(.08, val('exitDuration', exitDur));

    if (at < sTime) return null;
    if (eStart < 17.95 && at > eStart + eDur) return null;

    const rawIn = clamp((at - sTime) / dur);
    const pIn = ease(rawIn);
    const proximity = Math.max(.05, val('depth', plane) * globalDepth);

    // Controlled 3D depth recess: holds close-up shoulder presence at camera edge on entry, then smoothly recedes into depth!
    const entryScale = Math.max(.5, val('entry', entry));
    const zNear = 1 / Math.pow(entryScale, 0.36 + 0.14 * proximity);
    const pDepth = Math.pow(pIn, 1.18);
    const invZ = 1 / mix(zNear, 1.0, pDepth);
    const perspective = 1 + (entryScale - 1) * clamp((invZ - 1) / Math.max(.001, (1 / zNear) - 1));

    // Coupled screen X/Y progression synchronized with perspective scale-down so waist/skirt never rides up prematurely!
    const scaleProg = (entryScale > 1.02) ? clamp(1 - (perspective - 1) / (entryScale - 1)) : pIn;
    const pScreenX = clamp(0.65 * scaleProg + 0.35 * pIn);
    const pScreenY = clamp(0.80 * scaleProg + 0.20 * pIn);

    const sx = val('dx', startX * 100) / 100;
    const sy = val('dy', startTopY * 100) / 100;
    const ex = val('x', endX * 100) / 100;
    const ey = val('y', endTopY * 100) / 100;
    const settledH = val('size', size * 100) / 100;

    let xNorm = mix(sx, ex, pScreenX);
    let yTopNorm = mix(sy, ey, pScreenY);
    let hNorm = settledH * perspective;
    let opacity = ease((at - sTime) / .18);

    // Optional procedural exit (if user sets Exit Time < 18s): steps back out toward outer edge & fades
    if (eStart < 17.95 && at > eStart) {
      const pOut = ease((at - eStart) / eDur);
      xNorm = mix(xNorm, sx + (sx < .5 ? -.12 : .12), pOut);
      yTopNorm = mix(yTopNorm, sy + .15, pOut);
      hNorm *= (1 + .35 * pOut);
      opacity *= (1 - pOut);
    }

    // Shallow depth-of-field camera defocus when character is right next to the lens (perspective > 1.85)
    const maxBlur = c.archiveLensBlur ?? 4.5;
    const blurPx = maxBlur * clamp((perspective - 1.85) / 2.25);

    return {
      id, key, mirror,
      z: val('z', zIdx),
      xNorm, yTopNorm, hNorm,
      opacity, blurPx,
      pScreen: pScreenX
    };
  }

  function draw(ctx, w, h, c, progress, loadImage) {
    const t = clamp(progress) * 18;
    const phase = (a,b) => ease((t-a)/(b-a));
    const images = Object.fromEntries(Object.keys(media).map(key =>
      [key, loadImage(mediaSource(key,c))]));
    const fill = (color, x, y, width, height) => {
      ctx.fillStyle = color;
      ctx.fillRect(x,y,width,height);
    };
    const place = (key,x,y,width,height,cooling=0) => {
      const img = images[key];
      if (img?.naturalWidth) ctx.drawImage(coolArtwork(img,cooling),x,y,width,height);
    };
    const alpha = (amount, paint) => {
      if (amount <= 0) return;
      ctx.save();
      ctx.globalAlpha *= clamp(amount);
      paint();
      ctx.restore();
    };

    function audience(at) {
      const shot = (start,end) => ease((at-start)/(end-start));
      const pullStart = c.archivePullStart ?? 4.45;
      const travel = clamp((at - pullStart) / Math.max(.4, 7.75 - pullStart));
      const eased = ease(travel);
      const pull = Math.pow(eased, 0.58);
      const cooling = c.archiveAudienceCool ?? .80;
      const pale = c.archiveSceneryPale ?? .46;
      const push = shot(0, c.archivePushEnd ?? 4.45);
      const openingZoom = c.archiveOpenZoom ?? 2.46;
      const peakZoom = (c.archivePeakZoom ?? 3.32) + (c.archivePush ?? .23) - .23;
      const zoom = mix(mix(openingZoom, peakZoom, push), 1, pull);
      const screenX = mix(mix(.50, (c.archiveFocusX ?? 50) / 100, push), .5, pull);
      const screenY = mix(mix(.34, (c.archiveFocusY ?? 34) / 100, push), .5, pull)
        + Math.sin(pull * Math.PI) * (c.archiveLift ?? 2) / 100;

      // Helper to draw stage world layers with controllable paleness/desaturation & contrast
      ctx.save();
      const stageSat = Math.round((1 - pale * 0.62) * 100);
      const stageCon = Math.round((c.archiveStageContrast ?? 1.08) * 100);
      const stageBri = Math.round((1.18 - pale * 0.04) * 100);
      ctx.filter = `saturate(${stageSat}%) contrast(${stageCon}%) brightness(${stageBri}%)`;
      ctx.translate(w * screenX, h * screenY);
      ctx.scale(zoom, zoom);
      ctx.translate(-w * .5, -h * mix(.395, .5, pull));
      place('crowd-depth', 0, 0, w, h, cooling);
      place('facade', w * .245, h * .255, w * .51, h * .49, pale * .28);
      alpha(c.archiveGrade ?? .08, () => fill('#8c521b', w * .245, h * .255, w * .51, h * .49));
      const hero = images.ringmaster;
      if (hero?.naturalWidth) {
        const height = h * ((c.archiveHeroEndScale ?? 49) / 100);
        const width = height * hero.naturalWidth / hero.naturalHeight;
        place('ringmaster', w * .5 - width / 2, h * ((c.archiveHeroEndY ?? 25) / 100), width, height, pale * .48);
      }
      ctx.filter = 'none';
      for (let i = 0; i < 4; i++) {
        const x = w * ((((at * (c.archiveFogSpeed ?? .66) * .11 + i * .37) % 1.6) + 1.6) % 1.6 - .3);
        const y = h * (.45 + i * .075);
        ctx.save();
        ctx.globalAlpha = (c.archiveFog ?? .22) * .35;
        ctx.translate(x, y);
        ctx.scale(1, .15 + i * .025);
        const haze = ctx.createRadialGradient(0, 0, 0, 0, 0, w * .31);
        haze.addColorStop(0, '#c0b49b');
        haze.addColorStop(1, '#c0b49b00');
        fill(haze, -w * .31, -w * .31, w * .62, w * .62);
        ctx.restore();
      }
      ctx.restore();

      // Mood & bottom-shadow darkness gradient concentrated at the lower edge during opening close-up
      const botDark = (c.archiveBottomShadow ?? .54) * mix(1.0, .25, pull);
      if (botDark > 0.01) {
        alpha(botDark, () => {
          const bGrad = ctx.createLinearGradient(0, h * .64, 0, h);
          bGrad.addColorStop(0, 'rgba(6,5,5,0)');
          bGrad.addColorStop(.55, 'rgba(6,5,5,.48)');
          bGrad.addColorStop(1, 'rgba(4,3,3,.95)');
          fill(bGrad, 0, h * .64, w, h * .36);
        });
      }

      // Build Z-sorted render queue of Headline + Active Spectators so Z-index controls real occlusion order!
      const renderQueue = [];
      const titleZ = c.archiveTitleZ ?? 5;
      const titleAlpha = shot(1.45, 1.95) * (1 - shot(7.55, 8.55));
      if (titleAlpha > 0.002) {
        renderQueue.push({
          z: titleZ,
          order: -1,
          paint: () => {
            ctx.save();
            ctx.translate(w * screenX, h * screenY);
            ctx.scale(zoom, zoom);
            ctx.translate(-w * .5, -h * mix(.395, .5, pull));
            const title = (c.archiveTitle ?? 'LIES AND EXPLOITATION').trim();
            const words = title.split(/\s+/u);
            const visible = at < 2.20 ? 1 : at < 2.62 ? 2 : words.length;
            const condense = c.archiveTitleCondense ?? .86;
            const ty = h * mix((c.archiveTitleStartY ?? 54) / 100, (c.archiveTitleEndY ?? 60) / 100, pull);
            alpha(titleAlpha, () => {
              ctx.save();
              ctx.translate(w * .5, ty);
              ctx.scale(condense, 1.08);
              ctx.font = `900 ${h * .040}px "Times New Roman", Georgia, serif`;
              ctx.textBaseline = 'middle';
              ctx.textAlign = 'left';
              const maxWidth = w * .42;
              const fullWidth = Math.min(maxWidth, ctx.measureText(title).width);
              const shown = words.slice(0, visible).join(' ');
              ctx.shadowColor = 'rgba(18, 4, 4, 0.85)';
              ctx.shadowBlur = h * .014;
              for (const [sx, sy, color] of [
                [.004, .002, '#050303'],
                [.0024, .001, '#7a1916'],
                [-.0018, 0, '#297a88'],
                [0, 0, c.archiveTitleColor || '#f1ebe2']
              ]) {
                ctx.fillStyle = color;
                ctx.fillText(shown, w * sx - fullWidth / 2, h * sy, maxWidth);
              }
              ctx.shadowColor = 'transparent';
              ctx.restore();

              // Anamorphic light streak positioned along the TOP edge of the headline + brow streak above eyes
              const flareStrength = (c.archiveTitleFlare ?? .95) * shot(2.15, 2.85) * (1 - shot(6.4, 7.6));
              if (flareStrength > 0.01) {
                const flareColor = c.archiveStreakColor || '#41aaff';
                const topFlareY = ty - h * .018;
                alpha(flareStrength, () => {
                  const glow = ctx.createRadialGradient(w * .5, topFlareY, 0, w * .5, topFlareY, w * .28);
                  glow.addColorStop(0, '#ffffffdd');
                  glow.addColorStop(.20, flareColor + 'aa');
                  glow.addColorStop(.55, flareColor + '32');
                  glow.addColorStop(1, flareColor + '00');
                  ctx.save();
                  ctx.translate(w * .5, topFlareY);
                  ctx.scale(1, .06);
                  fill(glow, -w * .28, -w * .28, w * .56, w * .56);
                  ctx.restore();

                  const beam = ctx.createLinearGradient(w * .10, 0, w * .90, 0);
                  beam.addColorStop(0, flareColor + '00');
                  beam.addColorStop(.25, flareColor + 'bb');
                  beam.addColorStop(.5, '#ffffff');
                  beam.addColorStop(.75, flareColor + 'bb');
                  beam.addColorStop(1, flareColor + '00');
                  fill(beam, w * .10, topFlareY - h * .0024, w * .80, h * .0048);

                  // Brow-level anamorphic streak above eyes
                  alpha(.58, () => fill(beam, w * .15, h * .285, w * .70, h * .0030));
                });
              }
            });
            ctx.restore();
          }
        });
      }

      spectators.forEach((spec, idx) => {
        const proj = projectSpectator(spec, c, at);
        if (!proj || proj.opacity <= 0.002) return;
        const person = images[proj.key];
        if (!person?.naturalWidth) return;
        renderQueue.push({
          z: proj.z,
          order: idx,
          paint: () => {
            const height = h * proj.hNorm;
            const width = height * person.naturalWidth / person.naturalHeight;
            const x = w * proj.xNorm;
            const y = h * proj.yTopNorm;
            ctx.save();
            if (proj.blurPx > 0.35) {
              ctx.filter = `blur(${(proj.blurPx * (h / 720)).toFixed(2)}px)`;
            }
            ctx.translate(x, y);
            if (proj.mirror) ctx.scale(-1, 1);
            alpha(proj.opacity, () => place(proj.key, -width / 2, 0, width, height, cooling));
            ctx.restore();
          }
        });
      });

      renderQueue.sort((a, b) => (a.z - b.z) || (a.order - b.order));
      for (const item of renderQueue) item.paint();
    }

    function print(key, x, y, width, height, angle, edge, chromatic=0) {
      ctx.save();
      ctx.translate(w * x, h * y);
      ctx.rotate(angle * Math.PI / 180);
      const style = c.archiveFrameStyle || 'Curved Archive Frame';
      const fw = c.archiveFrameWidth ?? 1;
      const curve = style === 'Curved Archive Frame' ? (c.archiveFrameCurve ?? .45) : 0;
      const effEdge = style === 'Borderless Full Bleed' ? 0 : edge * fw;
      const dw = w * width, dh = h * height, border = h * effEdge;
      const bx = -dw / 2 - border, by = -dh / 2 - border, bw = dw + border * 2, bh = dh + border * 2.1;

      ctx.shadowColor = `rgba(8,5,2,${c.archivePaperShadow ?? .74})`;
      ctx.shadowBlur = h * .028;
      ctx.shadowOffsetY = h * .018;

      const traceFramePath = (ox = 0, oy = 0, pad = 0) => {
        const x0 = bx + ox - pad, y0 = by + oy - pad, w0 = bw + pad * 2, h0 = bh + pad * 2;
        const bowY = h0 * curve * 0.045;
        const bowX = w0 * curve * 0.018;
        ctx.beginPath();
        if (style === 'Torn Deckle Print') {
          const steps = 14;
          ctx.moveTo(x0, y0);
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + (w0 * i) / steps, y0 + ((i % 2 ? 1 : -1) * h * .0035));
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + w0 + ((i % 2 ? 1 : -1) * h * .0035), y0 + (h0 * i) / steps);
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + w0 - (w0 * i) / steps, y0 + h0 + ((i % 2 ? 1 : -1) * h * .0035));
          for (let i = 1; i <= steps; i++) ctx.lineTo(x0 + ((i % 2 ? 1 : -1) * h * .0035), y0 + h0 - (h0 * i) / steps);
          ctx.closePath();
        } else if (curve > 0.01) {
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(x0 + w0 / 2, y0 + bowY, x0 + w0, y0);
          ctx.quadraticCurveTo(x0 + w0 - bowX, y0 + h0 / 2, x0 + w0, y0 + h0);
          ctx.quadraticCurveTo(x0 + w0 / 2, y0 + h0 - bowY, x0, y0 + h0);
          ctx.quadraticCurveTo(x0 + bowX, y0 + h0 / 2, x0, y0);
          ctx.closePath();
        } else {
          ctx.rect(x0, y0, w0, h0);
        }
      };

      if (effEdge > 0 && style !== 'Custom Frame Image') {
        const chromAmt = Math.max(chromatic, style === 'Curved Archive Frame' ? .55 : 0);
        if (chromAmt > 0.02) {
          ctx.strokeStyle = `rgba(60, 225, 235, ${chromAmt * 0.72})`;
          ctx.lineWidth = Math.max(2, h * .007);
          traceFramePath(-w * .0025, 0); ctx.stroke();
          ctx.strokeStyle = `rgba(235, 70, 55, ${chromAmt * 0.55})`;
          traceFramePath(w * .0025, 0); ctx.stroke();
        }
        ctx.fillStyle = style === 'Dark Cinema Matte' ? '#141210' : (c.archivePaperColor || '#dcd2c2');
        traceFramePath();
        ctx.fill();
        if (style === 'Dark Cinema Matte') {
          ctx.strokeStyle = 'rgba(205, 168, 108, 0.55)';
          ctx.lineWidth = Math.max(1, h * .0025);
          ctx.strokeRect(-dw / 2 - border * .2, -dh / 2 - border * .2, dw + border * .4, dh + border * .4);
        }
      }
      ctx.shadowColor = 'transparent';
      if (key !== 'crowd' || c['archive-crowd']) {
        place(key, -dw / 2, -dh / 2, dw, dh);
      } else {
        ctx.save();
        ctx.translate(-dw / 2, -dh / 2);
        ctx.scale(dw / w, dh / h);
        ctx.beginPath();
        ctx.rect(0, 0, w, h);
        ctx.clip();
        audience(settledAudience);
        ctx.restore();
      }
      if (style === 'Custom Frame Image' && images.frame?.naturalWidth) {
        place('frame', bx, by, bw, bh);
      }
      ctx.restore();
    }

    function portrait() {
      const rise = phase(15.62, 16.72);
      const irisStart = c.archiveEyeTime ?? 16.55;
      const red = phase(irisStart, Math.max(irisStart + .15, 17.85));
      const y = h * .65 * (1 - rise);
      const zoom = mix(.95, 1, phase(16.0, 17.7));
      ctx.save();
      ctx.translate(w * (1 - zoom) / 2, y);
      ctx.scale(zoom, zoom);
      place('face-cool', 0, 0, w, h);
      if (c.archiveEyeTint !== 'Custom tint') {
        alpha(red, () => {
          place('iris-left', 0, 0, w, h);
          place('iris-right', 0, 0, w, h);
        });
      } else if (red > 0) {
        eyes ||= document.createElement('canvas');
        if (eyes.width !== Math.ceil(w) || eyes.height !== Math.ceil(h)) {
          eyes.width = Math.ceil(w);
          eyes.height = Math.ceil(h);
        }
        const layer = eyes.getContext('2d');
        layer.clearRect(0, 0, w, h);
        layer.globalCompositeOperation = 'source-over';
        for (const key of ['iris-left', 'iris-right']) {
          if (images[key]?.naturalWidth) layer.drawImage(images[key], 0, 0, w, h);
        }
        layer.globalCompositeOperation = 'source-in';
        layer.fillStyle = c.archiveEyeColor || '#df291a';
        layer.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'color';
        ctx.globalAlpha = red;
        ctx.drawImage(eyes, 0, 0);
      }
      ctx.restore();
    }

    fill('#0a0808', 0, 0, w, h);
    if (t < paperReveal) {
      audience(t);
      alpha((c.archiveStreaks ?? .52) * phase(.92, 1.6) * (1 - phase(paperReveal - .25, paperReveal)), () => {
        const color = c.archiveStreakColor || '#41aaff';
        const speed = c.archiveStreakSpeed ?? .65;
        const thickness = c.archiveStreakWidth ?? 1.35;
        const bloom = c.archiveStreakBloom ?? .74;
        const offset = (c.archiveStreakHeight ?? 0) / 100;
        const bands = [[.31, .17, .72], [.42, .71, .64], [.72, .30, .74], [.86, .95, .45]];
        for (const [y, seed, strength] of bands) {
          const position = t * speed * .42 + seed;
          const x = w * ((position - Math.floor(position)) * 1.86 - .43);
          const cy = h * (y + offset);
          alpha(strength * bloom, () => {
            ctx.save();
            ctx.translate(x, cy);
            ctx.scale(w * .48, h * .025 * thickness);
            const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
            glow.addColorStop(0, color);
            glow.addColorStop(.22, color + '96');
            glow.addColorStop(.56, color + '35');
            glow.addColorStop(1, color + '00');
            fill(glow, -1, -1, 2, 2);
            ctx.restore();
          });
          const core = ctx.createLinearGradient(x - w * .38, 0, x + w * .38, 0);
          core.addColorStop(0, color + '00');
          core.addColorStop(.46, color);
          core.addColorStop(1, color + '00');
          alpha(strength, () => fill(core, x - w * .38, cy, w * .76, Math.max(1, h * .0028 * thickness)));
        }
      });
    } else {
      const wipeDur = (c.archiveWipe ?? 1.05);
      const wipe = phase(15.05, 15.05 + wipeDur);
      if (t >= 15.0) portrait();
      if (wipe < 1) {
        ctx.save();
        ctx.translate(0, -h * 1.18 * wipe);
        const border = phase(paperReveal, paperReveal + .18);
        const shrink = phase(8.68, 9.68);
        // Warm wooden tabletop surface behind shrinking photo!
        alpha(phase(paperReveal + .06, 9.18), () => {
          fill('#3e2615', 0, 0, w, h);
          const woodGlow = ctx.createRadialGradient(w * .5, h * .48, h * .08, w * .5, h * .48, w * .68);
          woodGlow.addColorStop(0, '#6c4527');
          woodGlow.addColorStop(.65, '#472b17');
          woodGlow.addColorStop(1, '#1e1109');
          fill(woodGlow, 0, 0, w, h);
          alpha(.88, () => place('table', 0, 0, w, h * 1.02));
        });
        alpha(1 - phase(10.35, 11.15), () => print(
          'crowd',
          .5,
          mix(.5, .49, shrink),
          mix(.95, .50, shrink),
          mix(.91, .51, shrink),
          (c.archiveTilt ?? -2) * shrink,
          .038 * border,
          border * (1 - shrink)
        ));
        const spacing = c.archiveSpacing ?? .28;
        // Cards enter large from bottom, then settle/fan onto the table matching reference 19.7s..25.0s
        const cards = [
          // [key, start, settleStart, endX, endY, startW, startH, endW, endH, angle]
          ['mermaid',     9.72,  10.22, .5 - spacing, .59, .58, .62, .35, .40, -1.6],
          ['bearded-man', 10.42, 11.48, .5 + spacing, .58, .88, .90, .37, .48,  1.2],
          ['aged-161',    11.72, 12.18, .5,           .51, .70, .78, .37, .48, -0.5]
        ];
        // Upward slide of cards at 14.45s..15.30s right before the tabletop wipes up at 15.05s..16.1s
        ctx.translate(0, -h * .30 * phase(14.45, 15.30));
        for (const [key, start, settleStart, endX, endY, startW, startH, endW, endH, angle] of cards) {
          if (t < start) continue;
          const enter = phase(start, start + .44);
          const settle = phase(settleStart, settleStart + .95);
          const cx = mix(.49, endX, settle);
          const cy = mix(1.36, mix(.565, endY, settle), enter);
          const cw = mix(startW, endW, settle);
          const ch = mix(startH, endH, settle);
          print(key, cx, cy, cw, ch, angle * enter, .030);
        }
        ctx.restore();
      }
    }
    // Soft atmospheric halation bloom over stage/text highlights
    const halation = (c.archiveHalation ?? .32) * (t < paperReveal ? 1.0 : .35);
    if (halation > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glow = ctx.createRadialGradient(w * .5, h * .44, h * .05, w * .5, h * .44, w * .46);
      glow.addColorStop(0, `rgba(255, 224, 185, ${(halation * 0.24).toFixed(3)})`);
      glow.addColorStop(.55, `rgba(180, 145, 115, ${(halation * 0.10).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      fill(glow, 0, 0, w, h);
      ctx.restore();
    }
    alpha(c.archiveVignette ?? .44, () => {
      const shade = ctx.createRadialGradient(w * .5, h * .48, h * .21, w * .5, h * .48, w * .59);
      shade.addColorStop(0, '#0000');
      shade.addColorStop(.52, '#0002');
      shade.addColorStop(1, '#000');
      fill(shade, 0, 0, w, h);
    });
    // Multi-depth procedural rain streaks (active over outdoor crowd 5.4s..8.68s and closing dark portrait 15.2s..18.0s)
    const rainPresence = t < paperReveal ? phase(5.4, 6.3) : phase(15.2, 16.0);
    const rainAmt = (c.archiveRain ?? .42) * rainPresence;
    if (rainAmt > 0.01) {
      const fallSpeed = c.archiveRainSpeed ?? 1.35;
      const slantRad = ((c.archiveRainAngle ?? 7) * Math.PI) / 180;
      const dxDrop = Math.sin(slantRad);
      const dyDrop = Math.cos(slantRad);
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i <= 78; i++) {
        const layer = i % 3; // 0: distant fine mist-rain, 1: midground streaks, 2: close crisp streaks
        const seedX = noise(i * 3.17) % 1;
        const seedY = noise(i * 7.91) % 1;
        const spd = (0.65 + layer * 0.35 + (noise(i * 1.3) % 0.45)) * fallSpeed;
        const prog = (seedY + t * spd) % 1.18 - 0.12;
        const x0 = w * ((seedX + prog * dxDrop * 0.35 + 1) % 1);
        const y0 = h * prog;
        const len = h * (0.028 + layer * 0.025 + (noise(i * 2.1) % 0.032));
        const op = rainAmt * (0.10 + layer * 0.11 + (noise(i * 5.3) % 0.14));
        const x1 = x0 + dxDrop * len;
        const y1 = y0 + dyDrop * len;
        const grad = ctx.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, 'rgba(205, 222, 238, 0)');
        grad.addColorStop(.55, `rgba(205, 224, 242, ${(op * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(235, 245, 255, ${op.toFixed(3)})`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.65, w * (0.00055 + layer * 0.00042));
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
    alpha(c.archiveDust ?? .28, () => {
      for (let i = 1; i <= 28; i++) {
        const x = w * ((noise(i) + t * .021) % 1), y = h * ((noise(i + 32) + t * .015) % 1);
        fill(i % 4 ? '#caad8e8f' : '#78939b82', x, y, w * .001, h * .0018);
      }
    });
  }

  function hitTest(c, progress, nx, ny) {
    const t = clamp(progress) * 18;
    if (t >= paperReveal) {
      if (t < 15.2 && nx >= 0.06 && nx <= 0.94 && ny >= 0.08 && ny <= 0.92) {
        return { kind: 'frame' };
      }
      return null;
    }
    const active = spectators
      .map((spec, idx) => ({ proj: projectSpectator(spec, c, t), idx }))
      .filter(item => item.proj && item.proj.opacity > 0.05)
      .sort((a, b) => (b.proj.z - a.proj.z) || (b.idx - a.idx));

    for (const { proj } of active) {
      const aspect = proj.key === 'spectator-hat' ? 0.34 : proj.key === 'spectator-small' ? 0.41 : 0.72;
      const wNorm = proj.hNorm * aspect;
      if (nx >= proj.xNorm - wNorm / 2 && nx <= proj.xNorm + wNorm / 2 && ny >= proj.yTopNorm && ny <= proj.yTopNorm + proj.hNorm) {
        return { kind: 'spectator', id: proj.id, mode: proj.pScreen < 0.5 ? 'start' : 'end' };
      }
    }
    const pullStart = c.archivePullStart ?? 5.55;
    const travel = clamp((t - pullStart) / Math.max(.4, 8.55 - pullStart));
    const pull = ease(travel) * (1.55 - .55 * ease(travel));
    const titleY = mix((c.archiveTitleStartY ?? 53) / 100, (c.archiveTitleEndY ?? 61) / 100, pull);
    if (t >= 1.45 && Math.abs(ny - titleY) < 0.08 && nx > 0.15 && nx < 0.85) {
      return { kind: 'headline', mode: pull < 0.5 ? 'start' : 'end' };
    }
    return null;
  }

  window.CarnivalArchive = { scene, fields, draw, hitTest, spectators, media, mediaSource, matches };
})();
