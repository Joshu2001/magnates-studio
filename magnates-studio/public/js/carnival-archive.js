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
  const spectators = [
    ['left-edge','Left edge','spectator-1',.02,1.19,.97,4.64,.83,-.065,.01,true],
    ['right-edge','Right edge','spectator-3',.98,1.16,.92,4.62,.86,.065,.01,false],
    ['left-hat','Left hat','spectator-hat',.32,1.04,.55,5.07,.65,-.09,.02,false],
    ['right-hat','Right hat','spectator-hat',.71,1.04,.55,5.10,.68,.10,.02,true],
    ['distant','Distant woman','spectator-small',.43,.98,.49,5.45,.65,-.03,.04,false],
    ['left-middle','Left middle','spectator-1',.18,1.15,.82,5.79,.72,-.23,.04,false],
    ['right-middle','Right middle','spectator-3',.81,1.12,.79,5.92,.78,.22,.04,true],
    ['near-woman','Near woman','spectator-2',.62,1.21,.84,5.04,2.05,-.31,.02,false]
  ];
  const layerKey = (id, property) => `archive-layer-${id}-${property}`;
  const layerFields = ([id, , , x, y, size, start, duration, dx, dy]) => [
    [layerKey(id,'x'),'Position X',-60,160,1,Math.round(x*100)],
    [layerKey(id,'y'),'Bottom position',0,180,1,Math.round(y*100)],
    [layerKey(id,'size'),'Height',10,180,1,Math.round(size*100)],
    [layerKey(id,'start'),'Start time',3.5,8.4,.01,start],
    [layerKey(id,'duration'),'Travel duration',.1,3,.01,duration],
    [layerKey(id,'dx'),'Start offset X',-70,70,1,Math.round(dx*100)],
    [layerKey(id,'dy'),'Start offset Y',-40,80,1,Math.round(dy*100)]
  ];
  const mediaSource = (key, c) => c['archive-' + key] || (key === 'crowd' ? '' : root + key + '.webp');
  const matches = (id, settings) => id === 'carnival-archive-reveal'
    || (id === 'freak-show-circus-25d' && settings?.freakScene === scene);
  const fields = [
    ['archiveTitle', 'Headline', 'LIES AND EXPLOITATION'],
    ['archiveTitleColor', 'Headline color', '#e7d7b9'],
    ...spectators.flatMap(layerFields),
    ...Object.entries(media).map(([key, label]) => ['archive-' + key, 'Replace ' + label, 'image', null, null, '']),
    ['archivePush', 'Push strength', 0, 1.4, .01, .23],
    ['archiveOpenZoom', 'Opening zoom', 1.65, 2.35, .01, 1.94],
    ['archivePeakZoom', 'Peak zoom', 2.22, 3.48, .01, 2.84],
    ['archiveFocusX', 'Peak focus X', 38, 62, 1, 51],
    ['archiveFocusY', 'Peak focus Y', 33, 48, 1, 40],
    ['archivePushEnd', 'Push duration', 1.5, 4.55, .01, 4.34],
    ['archiveDepth', 'Audience parallax', 0, 2, .05, 1],
    ['archiveStagger', 'Audience arrival spacing', .15, 1.2, .05, .6],
    ['archiveFog', 'Moving haze opacity', 0, 1, .02, .22],
    ['archiveFogSpeed', 'Haze speed and direction', -2, 2, .05, .66],
    ['archiveStreaks', 'Blue streak intensity', 0, 1, .02, .48],
    ['archiveDust', 'Film dust intensity', 0, 1, .02, .28],
    ['archiveVignette', 'Vignette strength', 0, 1, .02, .38],
    ['archiveGrade', 'Warmth', 0, 1, .02, .13],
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
    const place = (key,x,y,width,height) => {
      const img = images[key];
      if (img?.naturalWidth) ctx.drawImage(img,x,y,width,height);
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
      const pull = .67*shot(4.64,6.17) + .33*shot(6.08,8.5);
      const push = shot(0,c.archivePushEnd ?? 4.34);
      const openingZoom = c.archiveOpenZoom ?? 1.94;
      const peakZoom = (c.archivePeakZoom ?? 2.84) + (c.archivePush ?? .23) - .23;
      const zoom = mix(mix(openingZoom,peakZoom,push),1,pull);
      const screenX = mix(mix(.51,(c.archiveFocusX ?? 51)/100,push),.5,pull);
      const screenY = mix(mix(.34,(c.archiveFocusY ?? 40)/100,push),.5,pull);
      ctx.save();
      ctx.translate(w*screenX,h*screenY);
      ctx.scale(zoom,zoom);
      ctx.translate(-w*.5,-h*mix(.405,.5,pull));
      place('crowd-depth',0,0,w,h);
      // The opening image occupies the stage opening throughout the camera move.
      place('facade',w*.245,h*.255,w*.51,h*.49);
      const hero = images.ringmaster;
      if (hero?.naturalWidth) {
        const height = h*.445;
        const width = height*hero.naturalWidth/hero.naturalHeight;
        place('ringmaster',w*.5-width/2,h*.288,width,height);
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
          ctx.fillText(shown,w*(.5+shift)-fullWidth/2,h*mix(.541,.635,pull),maxWidth);
        }
      });
      ctx.restore();

      const depth = c.archiveDepth ?? 1;
      const spacing = c.archiveStagger ?? .6;
      for (const [id, ,key,cx,bottom,scale,start,duration,dx,dy,mirror] of spectators) {
        const value = (property, fallback) => c[layerKey(id,property)] ?? fallback;
        const startTime = value('start',start) + (spacing-.6);
        const arrive = shot(startTime,startTime+value('duration',duration));
        if (at < startTime) continue;
        const person = images[key];
        if (!person?.naturalWidth) continue;
        const height = h*value('size',scale*100)/100;
        const width = height*person.naturalWidth/person.naturalHeight;
        const x = w*(value('x',cx*100)/100+(1-arrive)*value('dx',dx*100)/100*depth);
        const y = h*(value('y',bottom*100)/100+(1-arrive)*value('dy',dy*100)/100*depth)-height;
        ctx.save();
        ctx.translate(x,y);
        if (mirror) ctx.scale(-1,1);
        place(key,-width/2,0,width,height);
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
        audience(8.5);
      }
      ctx.restore();
    }

    function portrait() {
      const rise = phase(15.52,17.03);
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
    if (t < 8.5) {
      audience(t);
      alpha((c.archiveStreaks ?? .48) * phase(.92,1.6) * (1-phase(7.42,8.51)),()=>{
        for (const [i,y] of [.27,.73].entries()) {
          const x = w*((t*.28+i*.43)%1.35-.34);
          const streak = ctx.createLinearGradient(x,0,x+w*.76,0);
          streak.addColorStop(0,'#2e9aff00');
          streak.addColorStop(.58,'#4fb7ed');
          streak.addColorStop(1,'#6aaaff00');
          fill(streak,x,h*y,w*.76,Math.max(1,h*.0028));
        }
      });
    } else {
      const wipe = phase(15.08,15.08+(c.archiveWipe ?? 1.35)*1.18);
      if(t>=14.67) portrait();
      if(wipe<1) {
        ctx.save();
        ctx.translate(0,-h*1.48*wipe);
        const border = phase(8.5,8.79);
        const tilt = phase(8.51,9.38);
        alpha(phase(8.52,9.1),()=>{
          place('table',0,h*.21,w,h*.83);
          fill('#17100f',0,h*1.01,w,h*.075);
        });
        alpha(1-phase(10.7,12.18),()=>print('crowd',.5,mix(.5,.53,tilt),mix(1,.68,tilt),
          mix(1,.61,tilt),(c.archiveTilt ?? -3)*tilt,.04*border));
        ctx.translate(0,-h*.86*phase(14.73,15.73));
        const spacing = c.archiveSpacing ?? .29;
        const cards = [
          ['mermaid',.5-spacing,.67,9.84,-1.6,.46,.47],
          ['bearded-man',.5+spacing,.62,10.94,1.1,.46,.52],
          ['aged-161',.5,.51,11.9,-.5,.43,.57]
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
    alpha(c.archiveGrade ?? .13,()=>fill('#8c521b',0,0,w,h));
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

  window.CarnivalArchive = { scene, fields, draw, spectators, media, mediaSource, matches };
})();
