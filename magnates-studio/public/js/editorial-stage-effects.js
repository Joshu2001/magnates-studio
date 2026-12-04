(() => {
  const base = '/assets/editorial-motion/';
  const photo = (key, label) => [key, label, 'image', null, null, ''];
  const range = (key, label, min, max, value, step = .01) => [key, label, min, max, step, value];
  const opacity = (key, label, value = 1) => range(key, label, 0, 1, value);
  const fields = {
    'subject-25d-parallax': [
      photo('subjectImage', 'Subject cutout'), photo('backdropImage', 'Backdrop image'), photo('nextImage', 'Next scene image'),
      ['title', 'First background title', 'MAGNATES'], ['subtitle', 'Second background title', 'EXPOSED'],
      ['stamp', 'Chest stamp', 'THE SUBJECT'], ['stampColor', 'Stamp color', '#ff443e'],
      ['titleMotion', 'Title entrance', ['Slide down', 'Fade in', 'Word by word']],
      range('overlap', 'Title overlap', 0, .5, .16), range('stampAt', 'Stamp timing', .15, .75, .39),
      opacity('subjectOpacity', 'Subject opacity'), range('glow', 'Cutout glow radius', 0, 50, 0, 1),
      ['glowColor', 'Cutout glow color', '#7addff'], range('shimmer', 'Cutout shimmer speed', 0, 8, 0),
      range('titleGlow', 'Title glow radius', 0, 35, 0, 1), ['titleGlowColor', 'Title glow color', '#82c9ff'], opacity('backdropOpacity', 'Backdrop opacity'),
      opacity('fog', 'Fog around subject', .37), range('fogDepth', 'Fog depth', 0, 1, .48),
      range('fogSpeed', 'Fog speed', 0, 4, .65), ['fogColor', 'Fog color', '#7191a6'],
      range('exitAt', 'Reverse exit timing', .55, .9, .74)
    ],
    zoom: [
      photo('device', 'Replace product image'), ['stageColor', 'Stage light color', '#3273b5'],
      ['motion', 'Product movement', ['Orbit', 'Rock', 'Turntable', 'Still']],
      range('speed', 'Spin speed', 0, 4, 1), range('angle', 'Spin angle', 0, 180, 50, 1),
      range('tilt', 'Product roll', -40, 40, 0, 1), range('size', 'Product size', .4, 1.4, .85),
      range('push', 'Zoom amount', 0, .65, .23), opacity('productOpacity', 'Product opacity'),
      opacity('depth', 'Stage layer depth', .55)
    ],
    'kinetic-decode-typewriter': [
      ['title', 'Decode text', 'THE TRUTH IS IN THE DETAILS'],
      ['backdrop', 'Backdrop', ['Black fog', 'Archival dossier', 'Solid black']],
      ['motion', 'Text animation', ['Scramble', 'Typewriter', 'Slide up', 'Focus pull']],
      range('size', 'Text size', .035, .17, .086), range('speed', 'Decode speed', .25, 3, 1),
      opacity('fog', 'Fog strength', .5), range('fogSpeed', 'Fog speed', 0, 3, .55),
      ['color', 'Text color', '#f4f7fb'], ['fogColor', 'Fog color', '#536687']
    ],
    'cyber-glitch-pass': [
      photo('image', 'Replace glitch image'), ['motion', 'Glitch motion', ['Burst', 'Wave', 'Scan', 'Stutter']],
      range('speed', 'Glitch speed', .1, 4, 1), range('split', 'Channel separation', 0, .1, .025),
      opacity('strength', 'Glitch opacity', .55), ['red', 'First channel color', '#ff204b'], ['blue', 'Second channel color', '#28dbff'],
      opacity('imageOpacity', 'Image opacity')
    ],
    'light-rays-lens-leaks': [
      photo('image', 'Replace scene image'), ['motion', 'Beam motion', ['Sweep', 'Orbit', 'Pulse', 'Still']],
      ['color', 'Beam color', '#ffc178'], ['flare', 'Flare color', '#89d4ff'],
      range('speed', 'Beam speed', 0, 5, .8), opacity('strength', 'Beam intensity', .65),
      range('angle', 'Beam angle', -180, 180, -35, 1), range('span', 'Beam spread', .04, 1.5, .4),
      range('count', 'Beam count', 1, 20, 8, 1), range('reach', 'Beam reach', .1, 2, 1),
      range('x', 'Light origin X', 0, 1, .82), range('y', 'Light origin Y', 0, 1, .4),
      opacity('flareOpacity', 'Flare opacity', .48), opacity('imageOpacity', 'Image opacity')
    ]
  };
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = value => { const x = clamp(value); return x*x*(3-2*x); };
  const cache = new Map();
  function image(ctx, url, w, h, {contain = false, scale = 1} = {}) {
    if (!url) return;
    if (!cache.has(url)) { const asset = new Image(); asset.src = url; cache.set(url, asset); }
    const asset = cache.get(url);
    if (!asset.naturalWidth) return;
    const fit = (contain ? Math.min : Math.max)(w / asset.naturalWidth, h / asset.naturalHeight) * scale;
    const width = asset.naturalWidth * fit, height = asset.naturalHeight * fit;
    ctx.drawImage(asset, (w-width)/2, (h-height)/2, width, height);
  }
  function glow(ctx, x, y, radius, color, strength) {
    if (strength <= 0) return;
    ctx.save(); ctx.globalAlpha *= strength;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color); gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(x-radius, y-radius, radius*2, radius*2);
    ctx.restore();
  }
  function title(ctx, text, x, y, size, color, width) {
    ctx.fillStyle = color; ctx.font = `900 ${size}px Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y, width);
  }
  function draw(ctx, w, h, tpl, c, seconds, duration) {
    const time = clamp(seconds / Math.max(.01, duration));
    ctx.save(); ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
    ctx.fillStyle = '#040509'; ctx.fillRect(0,0,w,h);
    const stage = (src, alpha = 1, scale = 1) => {
      ctx.save(); ctx.globalAlpha = alpha; image(ctx, src, w,h,{scale}); ctx.restore();
    };
    if (tpl.id === 'subject-25d-parallax') {
      const exit = smooth((time-c.exitAt)/Math.max(.02, .9-c.exitAt));
      const wipe = smooth((time-.88)/.12);
      ctx.save();
      ctx.translate(w/2,h/2); ctx.scale(1+wipe*.48,1+wipe*.48); ctx.translate(-w/2,-h/2);
      stage(c.backdropImage || tpl.secondaryImage || base+'rain-street.webp', c.backdropOpacity, 1.08+time*.1);
      const line = (text, y, p, color) => {
        ctx.save(); ctx.globalAlpha = p * (1-exit);
        ctx.shadowBlur = c.titleGlow; ctx.shadowColor = c.titleGlowColor;
        const visible = c.titleMotion === 'Word by word' ? text.split(/\s+/).slice(0,Math.ceil(p*text.split(/\s+/).length)).join(' ') : text;
        title(ctx, visible, w/2, h*y-(c.titleMotion==='Slide down'?(1-p+exit)*h*.09:0),h*.115,color,w*.88); ctx.restore();
      };
      line(c.title,.42,smooth(time/.22),'#f7f7ff');
      line(c.subtitle,.53,smooth((time-.31+c.overlap)/.21),'#62a8db');
      const fogX = w*(.46+Math.sin(seconds*c.fogSpeed)*.17);
      glow(ctx,fogX,h*.59,w*.43,c.fogColor,c.fog*c.fogDepth);
      ctx.save(); ctx.globalAlpha = c.subjectOpacity * (1-exit);
      ctx.shadowColor = c.glowColor;
      ctx.shadowBlur = c.glow * (c.shimmer ? .62 + .38*Math.sin(seconds*c.shimmer)**2 : 1);
      image(ctx,c.subjectImage || '/portrait_cutout_clean.png',w,h,{contain:true,scale:.74+.15*smooth(time/.5)-exit*.1});
      ctx.restore();
      glow(ctx,w-fogX,h*.76,w*.4,c.fogColor,c.fog*(1-c.fogDepth));
      const stamp = smooth((time-c.stampAt)/.16);
      ctx.save(); ctx.globalAlpha = stamp*(1-exit);
      title(ctx,c.stamp,w/2,h*(.72-(1-stamp+exit)*.15),h*.075*(1+(1-stamp+exit)*.85),c.stampColor,w*.68);
      ctx.restore(); ctx.restore();
      if (wipe > 0) {
        stage(c.nextImage || '/paper_tear_revealed_city.jpg',wipe,1+.26*(1-wipe));
        glow(ctx,w/2,h/2,w*.7,'#dbeaff',Math.sin(Math.PI*wipe)*.6);
      }
    } else if (tpl.id === 'zoom') {
      const depth = c.depth;
      glow(ctx,w*.52,h*.39,w*.68,c.stageColor,.8);
      const phase = seconds*c.speed*2;
      const yaw = c.motion === 'Still' ? 0 : c.motion === 'Turntable' ? seconds*c.speed*c.angle*Math.PI/180 : Math.sin(phase)*(c.angle*Math.PI/180);
      for (let i=1;i<=7;i++) {
        ctx.strokeStyle = c.stageColor; ctx.globalAlpha = depth*.17;
        ctx.beginPath(); ctx.ellipse(w*.5,h*.78+i*3,w*(.12+i*.035),h*(.025+i*.014),0,0,2*Math.PI); ctx.stroke();
      }
      ctx.globalAlpha = c.productOpacity;
      ctx.translate(w/2,h*.47); ctx.rotate((c.tilt+(c.motion==='Rock'?Math.sin(phase)*8:0))*Math.PI/180);
      ctx.scale(Math.max(.035,Math.abs(Math.cos(yaw))),1);
      const size = c.size*(1+c.push*smooth(time));
      if (c.device) {
        ctx.translate(-w/2,-h/2); image(ctx,c.device,w,h,{contain:true,scale:size});
      } else {
        const height = h*.75*size, width = height*.49, bevel = Math.max(2,Math.abs(Math.sin(yaw))*width*.10);
        ctx.fillStyle = '#394759'; ctx.beginPath(); ctx.roundRect(-width/2+bevel,-height/2,width,height,width*.1); ctx.fill();
        ctx.fillStyle = '#0a101a'; ctx.beginPath(); ctx.roundRect(-width/2,-height/2,width,height,width*.1); ctx.fill();
        const screen = ctx.createLinearGradient(-width/2,-height/2,width/2,height/2);
        screen.addColorStop(0,'#142136'); screen.addColorStop(.47,c.stageColor); screen.addColorStop(1,'#0b152c');
        ctx.fillStyle = screen; ctx.beginPath(); ctx.roundRect(-width*.46,-height*.477,width*.92,height*.954,width*.075); ctx.fill();
      }
    } else if (tpl.id === 'kinetic-decode-typewriter') {
      if (c.backdrop === 'Archival dossier') stage('/clean_terminal_warroom_plate.png',.42);
      if (c.backdrop !== 'Solid black') for (let i=0;i<5;i++) {
        glow(ctx,w*(.24+i*.13+Math.sin(seconds*c.fogSpeed+i)*.14),h*(.48+.17*Math.cos(i)),w*.35,c.fogColor,c.fog*.34);
      }
      const p = clamp(time*c.speed*1.48);
      const symbols = '0123456789/×#';
      const text = c.motion==='Scramble' ? Array.from(c.title,(char,i)=>i<c.title.length*p||char===' '?char:symbols[(Math.floor(seconds*22)+i*7)%symbols.length]).join('')
        : c.motion==='Typewriter' ? c.title.slice(0,Math.ceil(p*c.title.length)) : c.title;
      ctx.globalAlpha = c.motion==='Slide up'||c.motion==='Focus pull' ? smooth(p) : 1;
      if (c.motion==='Focus pull') ctx.filter = `blur(${10*(1-p)}px)`;
      title(ctx,text,w/2,h*(.5+(c.motion==='Slide up'?.19*(1-smooth(p)):0)),w*c.size,c.color,w*.9);
    } else if (tpl.id === 'cyber-glitch-pass') {
      const url = c.image || tpl.defaultImage;
      stage(url,c.imageOpacity,1.06);
      const tick = seconds*c.speed;
      const pulse = c.motion==='Burst' ? Math.max(0,Math.sin(tick*7))**9 : c.motion==='Stutter' ? (Math.floor(tick*15)%4===0?1:.05) : .5+.5*Math.sin(tick*6);
      const band = c.motion==='Scan' ? (tick*.55)%1 : .5;
      for (const direction of [-1,1]) {
        ctx.save(); ctx.beginPath(); ctx.rect(0,c.motion==='Scan'?h*band-h*.09:0,w,c.motion==='Scan'?h*.18:h); ctx.clip();
        ctx.translate(direction*w*c.split*pulse,0); ctx.globalAlpha = c.strength*pulse;
        ctx.globalCompositeOperation = 'screen'; image(ctx,url,w,h,{scale:1.06});
        ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = direction<0?c.red:c.blue; ctx.fillRect(0,0,w,h);
        ctx.restore();
      }
    } else {
      stage(c.image || tpl.defaultImage,c.imageOpacity,1.04);
      const phase = seconds*c.speed;
      const x = w*(c.x+(c.motion==='Orbit'?Math.sin(phase)*.12:0));
      const y = h*(c.y+(c.motion==='Orbit'?Math.cos(phase)*.1:0));
      const angle = c.angle*Math.PI/180+(c.motion==='Sweep'?Math.sin(phase)*.55:0);
      const strength = c.strength*(c.motion==='Pulse'?.56+.44*Math.sin(phase)**2:1);
      const radius = w*c.reach;
      ctx.globalCompositeOperation = 'screen';
      for (let i=0;i<c.count;i++) {
        const a = angle+(i/Math.max(1,c.count-1)-.5)*c.span;
        const gradient = ctx.createLinearGradient(x,y,x+radius*Math.cos(a),y+radius*Math.sin(a));
        gradient.addColorStop(0,c.color); gradient.addColorStop(1,'transparent');
        ctx.globalAlpha = strength*(.18+(i%4)*.04); ctx.fillStyle = gradient;
        ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,radius,a-.035,a+.035); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      glow(ctx,x,y,w*.22,c.flare,c.flareOpacity);
    }
    ctx.restore();
  }
  window.EditorialStage = {fields, draw};
})();
