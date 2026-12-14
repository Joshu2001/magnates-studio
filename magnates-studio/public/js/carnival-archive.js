(() => {
  const scene = 'Carnival Archive Reveal';
  const root = '/assets/carnival-archive/';
  const media = {
    facade: 'Carnival façade',
    ringmaster: 'Ringmaster cutout',
    'crowd-depth': 'Audience backdrop',
    'spectator-1': 'Left spectator',
    'spectator-2': 'Center spectator',
    'spectator-3': 'Right spectator',
    crowd: 'Carnival photograph',
    mermaid: 'Mermaid photograph',
    'bearded-man': 'Bearded man photograph',
    'aged-161': 'Aged 161 Years photograph',
    table: 'Wooden table',
    'face-cool': 'Cool-eyed portrait',
    'face-warm': 'Red-eyed portrait',
    'iris-left': 'Left iris cutout',
    'iris-right': 'Right iris cutout'
  };
  const fields = [
    ['archiveTitle', 'Headline', 'LIES AND EXPLOITATION'],
    ['archiveTitleColor', 'Headline color', '#e7d7b9'],
    ...Object.entries(media).map(([key, label]) => ['archive-' + key, 'Replace ' + label, 'image', null, null, '']),
    ['archivePush', 'Opening camera push', 0, .45, .01, .23],
    ['archiveDepth', 'Audience parallax', 0, 2, .05, 1],
    ['archiveStagger', 'Audience arrival spacing', .15, 1.2, .05, .6],
    ['archiveFog', 'Moving haze opacity', 0, 1, .02, .22],
    ['archiveFogSpeed', 'Haze speed and direction', -2, 2, .05, .66],
    ['archiveStreaks', 'Blue streak intensity', 0, 1, .02, .48],
    ['archiveDust', 'Film dust intensity', 0, 1, .02, .28],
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
      [key, loadImage(c['archive-' + key] || root + key + '.webp')]));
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

    function opening() {
      const push = phase(0,4.5) * (c.archivePush ?? .23);
      const pull = phase(4.6,7.9);
      const fac = 1 + push - pull * .43;
      const foreground = 1 + push * 1.04 - pull * .51;
      place('facade',w*(1-fac)/2,h*(1-fac)/2,w*fac,h*fac);
      place('ringmaster',w*(1-foreground)/2,h*(1-foreground)*.36,w*foreground,h*foreground);
      for (let i=0;i<4;i++) {
        const x = w * ((((t * (c.archiveFogSpeed ?? .66) * .11 + i * .37) % 1.6) + 1.6) % 1.6 - .3);
        const y = h * (.55 + i*.097);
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
      const visible = t < 2.25 ? 1 : t < 2.68 ? 2 : words.length;
      alpha(phase(1.45,2) * (1-phase(5.65,6.5)), () => {
        ctx.font = `900 ${h*.105}px "Times New Roman", serif`;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';
        const maxWidth = w*.72;
        const fullWidth = Math.min(maxWidth, ctx.measureText(title).width);
        const shown = words.slice(0,visible).join(' ');
        for (const [shift, color] of [[.004,'#050303'],[-.0015,'#22656d'],[0,c.archiveTitleColor || '#e7d7b9']]) {
          ctx.fillStyle = color;
          ctx.fillText(shown,w*(.5+shift)-fullWidth/2,h*.77,maxWidth);
        }
      });
    }

    function audience() {
      opening();
      const spread = c.archiveDepth ?? 1;
      alpha(phase(5.05,5.88), () => {
        const zoom = 1 + (1-phase(5.2,7.8))*.23*spread;
        place('crowd-depth', w*(1-zoom)/2,h*(1-zoom)*.43,w*zoom,h*zoom);
      });
      for (const [index,key] of ['spectator-1','spectator-3','spectator-2'].entries()) {
        const start = 4.98+index*(c.archiveStagger ?? .6);
        const arrive = phase(start,start+.85);
        const scale = 1+(1-phase(5.9,7.8)) * (.2+index*.04) * spread;
        const x = w*((1-scale)/2 + (1-arrive)*spread*(index===0 ? -.25 : index===1 ? .24 : 0));
        const y = h*((1-scale)*.45 +(1-arrive)*.24*spread);
        alpha(phase(start,start+.28),()=>place(key,x,y,w*scale,h*scale));
      }
      // Rejoin the exact photo plate at the end of the parallax move.
      alpha(phase(7.8,8.52),()=>place('crowd',0,0,w,h));
    }

    function print(key, x,y,width,height, angle, edge) {
      ctx.save();
      ctx.translate(w*x,h*y);
      ctx.rotate(angle*Math.PI/180);
      const dw=w*width, dh=h*height, border=h*edge;
      ctx.shadowColor = '#080502b0';
      ctx.shadowBlur = h*.025;
      ctx.shadowOffsetY = h*.017;
      fill('#d4c4a9',-dw/2-border,-dh/2-border,dw+border*2,dh+border*2.1);
      ctx.shadowColor='transparent';
      place(key,-dw/2,-dh/2,dw,dh);
      ctx.restore();
    }

    function portrait() {
      const rise = phase(15.08,16.65);
      const irisStart = c.archiveEyeTime ?? 16.85;
      const red = phase(irisStart,Math.max(irisStart+.15,17.88));
      place('face-cool',0,h*(.61*(1-rise)-red*.15),w,h*(1+red*.15));
      alpha(red,()=>place('face-warm',0,h*(1-rise)*.6,w,h));
      if (c.archiveEyeTint !== 'Custom tint' || red === 0) return;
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
      ctx.save();
      ctx.globalCompositeOperation='color';
      ctx.globalAlpha=red;
      ctx.drawImage(eyes,0,0);
      ctx.restore();
    }

    fill('#0a0808',0,0,w,h);
    if (t < 8.52) {
      audience();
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
      const wipe = phase(15.03,15.03+(c.archiveWipe ?? 1.35));
      if(t>=15) portrait();
      if(wipe<1) {
        ctx.save();
        ctx.translate(0,-h*1.15*wipe);
        const border = phase(8.52,8.89);
        const tilt = phase(8.84,9.65);
        alpha(phase(8.57,9.2),()=>{
          place('table',0,h*.21,w,h*.83);
          fill('#17100f',0,h*1.01,w,h*.075);
        });
        alpha(1-phase(10.7,12.18),()=>print('crowd',.5,mix(.5,.61,tilt),mix(1,.66,tilt),
          mix(1,.65,tilt),(c.archiveTilt ?? -3)*tilt,.04*border));
        const spacing = c.archiveSpacing ?? .29;
        const cards = [
          ['mermaid',.5-spacing,.67,9.84,-1.6,.46,.47],
          ['bearded-man',.5+spacing,.62,10.94,1.1,.46,.52],
          ['aged-161',.5,.53,12.17,-.5,.43,.64]
        ];
        for (const [key,x,y,start,angle,width,height] of cards) {
          if(t<start) continue;
          const enter=phase(start,start+.83);
          const fan=key==='aged-161' ? 1 : phase(start+.6,start+2.28);
          print(key,mix(.5,x,fan),mix(1.44,y,enter),width,height,angle*enter,.033);
        }
        ctx.restore();
      }
    }
    alpha(c.archiveDust ?? .28,()=>{
      for(let i=1;i<=28;i++){
        const x=w*((noise(i)+t*.021)%1), y=h*((noise(i+32)+t*.015)%1);
        fill(i%4 ? '#caad8e8f' : '#78939b82',x,y,w*.001,h*.0018);
      }
    });
  }

  window.CarnivalArchive = { scene, fields, draw };
})();
