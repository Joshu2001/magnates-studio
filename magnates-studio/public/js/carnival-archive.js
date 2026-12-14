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
    'face-cool': 'Cool-eyed portrait',
    'iris-left': 'Left iris cutout',
    'iris-right': 'Right iris cutout'
  };
  // Back to front. Positive dy offsets keep every spectator shoulders-first from bottom/side edges on entry.
  const spectators = [
    ['left-hat','Left hat','spectator-hat',.34,1.00,.48,5.10,1.25,-.24,.48,false,1.75,.40],
    ['right-hat','Right hat','spectator-hat',.69,1.01,.49,5.15,1.25,.28,.48,true,1.75,.40],
    ['distant','Distant woman','spectator-small',.43,1.065,.60,4.65,1.75,-.38,.68,false,2.05,.65],
    ['left-middle','Left middle','spectator-1',.22,1.20,.95,6.15,1.35,-.28,.75,false,1.65,.70],
    ['right-middle','Right middle','spectator-3',.82,1.20,.91,6.35,1.25,.30,.70,true,1.60,.70],
    ['near-woman','Near woman','spectator-2',.62,1.24,.89,6.25,1.80,.36,.82,false,1.95,1.05],
    ['left-edge','Left edge','spectator-1',.015,1.26,1.16,7.35,.95,-.22,.65,true,1.45,1.1],
    ['right-edge','Right edge','spectator-3',.985,1.26,1.13,7.45,.95,.24,.65,false,1.45,1.1]
  ];
  const layerKey = (id, property) => `archive-layer-${id}-${property}`;
  const layerFields = ([id, , , x, y, size, start, duration, dx, dy, , entry, depth]) => [
    [layerKey(id,'x'),'Position X',-60,160,1,Math.round(x*100)],
    [layerKey(id,'y'),'Bottom position',0,180,1,Math.round(y*100)],
    [layerKey(id,'size'),'Height',10,180,1,Math.round(size*100)],
    [layerKey(id,'start'),'Start time',3.5,8.4,.01,start],
    [layerKey(id,'duration'),'Travel duration',.1,3,.01,duration],
    [layerKey(id,'dx'),'Start offset X',-80,80,1,Math.round(dx*100)],
    [layerKey(id,'dy'),'Start offset Y',-60,120,1,Math.round(dy*100)],
    [layerKey(id,'entry'),'Entry scale',.6,2.8,.01,entry],
    [layerKey(id,'depth'),'Depth',0,1.5,.01,depth]
  ];
  const mediaSource = (key, c) => c['archive-' + key] || (key === 'crowd' ? '' : root + key + '.webp');
  const matches = (id, settings) => id === 'carnival-archive-reveal'
    || (id === 'freak-show-circus-25d' && settings?.freakScene === scene);
  const paperReveal = 8.08;
  const settledAudience = 8.5;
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
    ['archiveTitleColor', 'Headline color', '#e7d7b9'],
    ...spectators.flatMap(layerFields),
    ...Object.entries(media).map(([key, label]) => ['archive-' + key, 'Replace ' + label, 'image', null, null, '']),
    ['archivePush', 'Push strength', 0, 1.4, .01, .23],
    ['archiveOpenZoom', 'Opening zoom', 1.65, 2.85, .01, 2.28],
    ['archivePeakZoom', 'Peak zoom', 2.22, 3.85, .01, 3.15],
    ['archiveFocusX', 'Peak focus X', 38, 62, 1, 50],
    ['archiveFocusY', 'Peak focus Y', 30, 48, 1, 38],
    ['archivePushEnd', 'Push duration', 1.5, 5.5, .01, 4.65],
    ['archiveHeroEndScale', 'Ringmaster height', 25, 80, 1, 46],
    ['archiveHeroEndY', 'Ringmaster top Y', 10, 55, 1, 28],
    ['archiveTitleStartY', 'Headline start Y', 30, 80, 1, 52],
    ['archiveTitleEndY', 'Headline end Y', 35, 85, 1, 63],
    ['archiveDepth', 'Audience parallax', 0, 2, .05, 1],
    ['archiveStagger', 'Audience arrival spacing', .15, 1.2, .05, .6],
    ['archiveFog', 'Moving haze opacity', 0, 1, .02, .22],
    ['archiveFogSpeed', 'Haze speed and direction', -2, 2, .05, .66],
    ['archiveStreaks', 'Blue streak intensity', 0, 1, .02, .48],
    ['archiveDust', 'Film dust intensity', 0, 1, .02, .28],
    ['archiveStreakColor', 'Streak color', '#41aaff'],
    ['archiveStreakSpeed', 'Streak speed and direction', -2,2,.05,.65],
    ['archiveStreakWidth', 'Streak thickness', .25,3,.05,1.35],
    ['archiveStreakBloom', 'Streak glow', 0,1,.02,.72],
    ['archiveStreakHeight', 'Streak offset Y', -26,26,1,0],
    ['archiveLift', 'Pullback lift', -15,15,1,4],
    ['archiveVignette', 'Vignette strength', 0, 1, .02, .38],
    ['archiveGrade', 'Stage warmth', 0, 1, .02, .13],
    ['archiveAudienceCool', 'Audience cooling', 0, 1, .02, .76],
    ['archivePaperColor', 'Paper border color', '#d4c4a9'],
    ['archivePaperShadow', 'Paper shadow', 0, 1, .02, .72],
    ['archiveTilt', 'First print tilt', -20, 20, 1, -3],
    ['archiveSpacing', 'Photo spread', .14, .4, .01, .29],
    ['archiveWipe', 'Table wipe duration', .3, 2, .05, 1.35],
    ['archiveEyeTime', 'Eye color change starts (seconds)', 16, 17.7, .05, 16.85],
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
      const travel = clamp((at-5.15)/3.35);
      const eased = ease(travel);
      const pull = eased*(1.75-.75*eased);
      const cooling = c.archiveAudienceCool ?? .76;
      const push = shot(0,c.archivePushEnd ?? 4.65);
      const openingZoom = c.archiveOpenZoom ?? 2.28;
      const peakZoom = (c.archivePeakZoom ?? 3.15) + (c.archivePush ?? .23) - .23;
      const zoom = mix(mix(openingZoom,peakZoom,push),1,pull);
      const screenX = mix(mix(.50,(c.archiveFocusX ?? 50)/100,push),.5,pull);
      const screenY = mix(mix(.34,(c.archiveFocusY ?? 38)/100,push),.5,pull)
        + Math.sin(pull*Math.PI)*(c.archiveLift ?? 4)/100;
      ctx.save();
      ctx.translate(w*screenX,h*screenY);
      ctx.scale(zoom,zoom);
      ctx.translate(-w*.5,-h*mix(.405,.5,pull));
      place('crowd-depth',0,0,w,h,cooling);
      // The opening image occupies the stage opening throughout the camera move.
      place('facade',w*.245,h*.255,w*.51,h*.49);
      alpha(c.archiveGrade ?? .13,()=>fill('#8c521b',w*.245,h*.255,w*.51,h*.49));
      const hero = images.ringmaster;
      if (hero?.naturalWidth) {
        const height = h * ((c.archiveHeroEndScale ?? 46) / 100);
        const width = height*hero.naturalWidth/hero.naturalHeight;
        place('ringmaster',w*.5-width/2,h*((c.archiveHeroEndY ?? 28)/100),width,height);
      }
      for (let i=0;i<4;i++) {
        const x = w * ((((at * (c.archiveFogSpeed ?? .66) * .11 + i * .37) % 1.6) + 1.6) % 1.6 - .3);
        const y = h * (.45 + i*.075);
        ctx.save();
        ctx.globalAlpha = (c.archiveFog ?? .22) * .35;
        ctx.translate(x,y);
        ctx.scale(1,.15+i*.025);
        const haze = ctx.createRadialGradient(0,0,0,0,0,w*.31);
        haze.addColorStop(0,'#c0b49b');
        haze.addColorStop(1,'#c0b49b00');
        fill(haze,-w*.31,-w*.31,w*.62,w*.62);
        ctx.restore();
      }
      const title = (c.archiveTitle ?? 'LIES AND EXPLOITATION').trim();
      const words = title.split(/\s+/u);
      const visible = at < 2.25 ? 1 : at < 2.68 ? 2 : words.length;
      alpha(shot(1.45,2) * (1-shot(7.3,8.6)), () => {
        ctx.font = `900 ${h*.044}px "Times New Roman", serif`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const maxWidth = w*.40;
        const fullWidth = Math.min(maxWidth, ctx.measureText(title).width);
        const shown = words.slice(0,visible).join(' ');
        for (const [shift, color] of [[.004,'#050303'],[-.0015,'#22656d'],[0,c.archiveTitleColor || '#e7d7b9']]) {
          ctx.fillStyle = color;
          ctx.fillText(shown,w*(.5+shift)-fullWidth/2,h*mix((c.archiveTitleStartY ?? 52)/100,(c.archiveTitleEndY ?? 63)/100,pull),maxWidth);
        }
      });
      ctx.restore();

      const depth = c.archiveDepth ?? 1;
      const spacing = c.archiveStagger ?? .6;
      for (const [id, ,key,cx,bottom,scale,start,duration,dx,dy,mirror,entry,plane] of spectators) {
        const value = (property, fallback) => c[layerKey(id,property)] ?? fallback;
        const startTime = value('start',start) + (spacing-.6);
        const arrive = shot(startTime,startTime+value('duration',duration));
        if (at < startTime) continue;
        const person = images[key];
        if (!person?.naturalWidth) continue;
        // Camera depth affects the rate of change, while the entrance can still be staged per layer.
        const proximity = value('depth',plane)*depth;
        const startPull = clamp((startTime-5.15)/3.35);
        const retreat = clamp((travel-startPull)/Math.max(.12,1-startPull));
        const perspective = 1 + (value('entry',entry)-1) * (1-retreat) ** (1+proximity*1.4);
        const settledHeight = value('size',scale*100)/100;
        const height = h*settledHeight*perspective;
        const width = height*person.naturalWidth/person.naturalHeight;
        const x = w*(value('x',cx*100)/100+(1-arrive)*value('dx',dx*100)/100);
        const anchor = value('y',bottom*100)/100;
        const y = h*(anchor+(anchor-.74)*(perspective-1)*.3
          +(1-arrive)*value('dy',dy*100)/100)-height;
        ctx.save();
        ctx.translate(x,y);
        if (mirror) ctx.scale(-1,1);
        alpha(shot(startTime,startTime+.18),()=>place(key,-width/2,0,width,height,cooling));
        ctx.restore();
      }
    }

    function print(key, x,y,width,height, angle, edge) {
      ctx.save();
      ctx.translate(w*x,h*y);
      ctx.rotate(angle*Math.PI/180);
      const dw=w*width, dh=h*height, border=h*edge;
      ctx.shadowColor = `rgba(8,5,2,${c.archivePaperShadow ?? .72})`;
      ctx.shadowBlur = h*.025;
      ctx.shadowOffsetY = h*.017;
      fill(c.archivePaperColor || '#d4c4a9',-dw/2-border,-dh/2-border,dw+border*2,dh+border*2.1);
      ctx.shadowColor='transparent';
      if (key !== 'crowd' || c['archive-crowd']) {
        place(key,-dw/2,-dh/2,dw,dh);
      } else {
        ctx.translate(-dw/2,-dh/2);
        ctx.scale(dw/w,dh/h);
        ctx.beginPath();
        ctx.rect(0,0,w,h);
        ctx.clip();
        audience(settledAudience);
      }
      ctx.restore();
    }

    function portrait() {
      const rise = phase(15.05,16.55);
      const irisStart = c.archiveEyeTime ?? 16.85;
      const red = phase(irisStart,Math.max(irisStart+.15,17.88));
      const y = h*.59*(1-rise);
      const zoom = mix(.94,1,phase(16.1,17.65));
      ctx.save();
      ctx.translate(w*(1-zoom)/2,y);
      ctx.scale(zoom,zoom);
      place('face-cool',0,0,w,h);
      if (c.archiveEyeTint !== 'Custom tint') {
        alpha(red,()=>{
          place('iris-left',0,0,w,h);
          place('iris-right',0,0,w,h);
        });
      } else if(red > 0) {
        eyes ||= document.createElement('canvas');
        if (eyes.width!==Math.ceil(w) || eyes.height!==Math.ceil(h)) {
          eyes.width=Math.ceil(w);
          eyes.height=Math.ceil(h);
        }
        const layer=eyes.getContext('2d');
        layer.clearRect(0,0,w,h);
        layer.globalCompositeOperation='source-over';
        for (const key of ['iris-left','iris-right']) {
          if (images[key]?.naturalWidth) layer.drawImage(images[key],0,0,w,h);
        }
        layer.globalCompositeOperation='source-in';
        layer.fillStyle=c.archiveEyeColor || '#df291a';
        layer.fillRect(0,0,w,h);
        ctx.globalCompositeOperation='color';
        ctx.globalAlpha=red;
        ctx.drawImage(eyes,0,0);
      }
      ctx.restore();
    }

    fill('#0a0808',0,0,w,h);
    if (t < paperReveal) {
      audience(t*settledAudience/paperReveal);
      alpha((c.archiveStreaks ?? .48)*phase(.92,1.6)*(1-phase(paperReveal-.32,paperReveal)),()=>{
        const color = c.archiveStreakColor || '#41aaff';
        const speed = c.archiveStreakSpeed ?? .65;
        const thickness = c.archiveStreakWidth ?? 1.35;
        const bloom = c.archiveStreakBloom ?? .72;
        const offset = (c.archiveStreakHeight ?? 0)/100;
        const bands = [[.26,.17,.64],[.39,.71,.74],[.64,.30,.67],[.80,.95,.43]];
        for (const [y,seed,strength] of bands) {
          const position = t*speed*.42+seed;
          const x = w*((position-Math.floor(position))*1.86-.43);
          const cy = h*(y+offset);
          alpha(strength*bloom,()=>{
            ctx.save();
            ctx.translate(x,cy);
            ctx.scale(w*.47,h*.025*thickness);
            const glow = ctx.createRadialGradient(0,0,0,0,0,1);
            glow.addColorStop(0,color);
            glow.addColorStop(.22,color+'96');
            glow.addColorStop(.56,color+'35');
            glow.addColorStop(1,color+'00');
            fill(glow,-1,-1,2,2);
            ctx.restore();
          });
          const core = ctx.createLinearGradient(x-w*.38,0,x+w*.38,0);
          core.addColorStop(0,color+'00');
          core.addColorStop(.46,color);
          core.addColorStop(1,color+'00');
          alpha(strength,()=>fill(core,x-w*.38,cy,w*.76,Math.max(1,h*.0026*thickness)));
        }
      });
    } else {
      const wipe = phase(15.08,15.08+(c.archiveWipe ?? 1.35)*1.18);
      if(t>=14.67) portrait();
      if(wipe<1) {
        ctx.save();
        ctx.translate(0,-h*1.48*wipe);
        const border = phase(paperReveal,paperReveal+.20);
        const tilt = phase(paperReveal,9.10);
        const shrink = phase(8.80,10.20);
        alpha(phase(paperReveal,8.84),()=>{
          place('table',0,h*.21,w,h*.83);
          fill('#17100f',0,h*1.01,w,h*.075);
        });
        alpha(1-phase(10.7,12.18),()=>print('crowd',.5,mix(.5,.53,tilt),mix(.96,.72,shrink),
          mix(.96,.66,shrink),(c.archiveTilt ?? -3)*tilt,.04*border));
        ctx.translate(0,-h*.86*phase(14.73,15.73));
        const spacing = c.archiveSpacing ?? .29;
        const cards = [
          ['mermaid',.5-spacing,.62,9.75,-1.6,.50,.66],
          ['bearded-man',.5+spacing,.56,10.85,1.1,.46,.70],
          ['aged-161',.5,.51,11.85,-.5,.46,.63]
        ];
        for (const [key,x,y,start,angle,width,height] of cards) {
          if(t<start) continue;
          const enter=phase(start,start+.60);
          const fan=key==='aged-161' ? 1 : phase(start+.6,start+2.28);
          print(key,mix(.5,x,fan),mix(1.44,y,enter),width,height,angle*enter,.033);
        }
        ctx.restore();
      }
    }
    alpha(c.archiveVignette ?? .38,()=>{
      const shade=ctx.createRadialGradient(w*.5,h*.48,h*.21,w*.5,h*.48,w*.59);
      shade.addColorStop(0,'#0000');
      shade.addColorStop(.52,'#0002');
      shade.addColorStop(1,'#000');
      fill(shade,0,0,w,h);
    });
    alpha(c.archiveDust ?? .28,()=>{
      for(let i=1;i<=28;i++){
        const x=w*((noise(i)+t*.021)%1), y=h*((noise(i+32)+t*.015)%1);
        fill(i%4 ? '#caad8e8f' : '#78939b82',x,y,w*.001,h*.0018);
      }
    });
  }

  function hitTest(c, progress, nx, ny) {
    const t = clamp(progress) * 18;
    const at = t * settledAudience / paperReveal;
    if (t >= paperReveal) return null;
    const spacing = c.archiveStagger ?? .6;
    const depth = c.archiveDepth ?? 1;
    const travel = clamp((at - 5.15) / 3.35);
    // Check front-to-back spectators
    for (let idx = spectators.length - 1; idx >= 0; idx--) {
      const [id, , , cx, bottom, scale, start, dur, dx, dy, , entry, plane] = spectators[idx];
      const val = (p, fb) => c[layerKey(id, p)] ?? fb;
      const startTime = val('start', start) + (spacing - .6);
      if (at < startTime) continue;
      const arrive = ease((at - startTime) / val('duration', dur));
      const proximity = val('depth', plane) * depth;
      const startPull = clamp((startTime - 5.15) / 3.35);
      const retreat = clamp((travel - startPull) / Math.max(.12, 1 - startPull));
      const perspective = 1 + (val('entry', entry) - 1) * (1 - retreat) ** (1 + proximity * 1.4);
      const hNorm = (val('size', scale * 100) / 100) * perspective;
      const wNorm = hNorm * 0.36;
      const xCenter = val('x', cx * 100) / 100 + (1 - arrive) * val('dx', dx * 100) / 100;
      const anchor = val('y', bottom * 100) / 100;
      const yTop = anchor + (anchor - .74) * (perspective - 1) * .3 + (1 - arrive) * val('dy', dy * 100) / 100 - hNorm;
      if (nx >= xCenter - wNorm / 2 && nx <= xCenter + wNorm / 2 && ny >= yTop && ny <= yTop + hNorm) {
        return { kind: 'spectator', id, mode: arrive < 0.5 ? 'start' : 'end' };
      }
    }
    const pull = ease(travel) * (1.75 - .75 * ease(travel));
    const titleY = mix((c.archiveTitleStartY ?? 52) / 100, (c.archiveTitleEndY ?? 63) / 100, pull);
    if (at >= 1.45 && Math.abs(ny - titleY) < 0.08 && nx > 0.15 && nx < 0.85) {
      return { kind: 'headline', mode: pull < 0.5 ? 'start' : 'end' };
    }
    return null;
  }

  window.CarnivalArchive = { scene, fields, draw, hitTest, spectators, media, mediaSource, matches };
})();
