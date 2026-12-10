(() => {
  const scriptUrl=document.currentScript?.src;
  const bundledFonts=[['Caveat','caveat.ttf'],['Great Vibes','great-vibes.ttf'],['Orbitron','orbitron.ttf']];
  let fontsReady;
  function loadScriptFonts(){
    if(!fontsReady)fontsReady=Promise.allSettled(bundledFonts.map(async ([name,file])=>{
      const url=new URL('../assets/trailer-fonts/'+file,scriptUrl||document.baseURI);
      const face=await new FontFace(name,'url("'+url.href+'")').load();
      document.fonts.add(face);
    }));
    return fontsReady;
  }
  loadScriptFonts();
  function createEditor(id, isEmber){
  const cinematicCards = [
    ['CINEMATIC','TRAILER','',6,4.6,.75], ['CREATED BY','YOUR STUDIO','',4,.22,.65],
    ['FILM BY','YOUR TEAM','',4,.12,.48], ['NO PLUGINS','REQUIRED','',4,.28,.72],
    ['EASY','TO EDIT','',3,.10,.38], ['MUSIC BY','ARTIST NAME','',5,.21,.84],
    ['GREAT','HISTORY','',4,4.2,.50], ['','YOUR','STUDIO',4,.35,.30],
    ['','19 SEPTEMBER','IN THE CINEMA',4,0,.08]
  ].map(([kicker,title,footer,duration,zoom,texture],i)=>({
    kicker,title,footer,duration,zoom,texture,spacing:i===7?.08:i===8?.12:.40,
    size:i===8?.043:i===7?.075:.074,tint:i===8?'#08080a':'#17607e',ink:'#e3e8f2',media:'',
    material:'polished-steel',backgroundStyle:'cinematic-haze',backgroundMotion:.35,animateTint:false,tintEnd:"#423058",tintSpeed:.35,shimmer:i===8?.12:.8,shimmerSpeed:1,shimmerDirection:22,grain:.72,light:.75,vignette:.78
  }));
  const emberCards=['A NEW ERA','BEYOND THE HORIZON','RISE FROM THE ASHES','YOUR STUDIO'].map((title,index)=>({
    ...cinematicCards[0], title, duration:index===3?4.5:3.5, kicker:'',footer:'',
    zoom:.18, size:.085, spacing:.14, font:'Square display', weight:400,
    material:'ember-metal', bevelDepth:.55, grain:.16, vignette:.40,
    backgroundStyle:'ember-flare',tint:'#7b2314',ink:'#f4e8ff',shimmer:.8,
    shimmerDirection:8, light:.85, flareColor:'#ff581c', beamColor:'#b374ff',
    flarePower:1, beamPower:.85, flareX:.5, flareY:.554, flareSpeed:1,
    revealTime:.7, revealWarp:.8, revealFlash:.9, emberBurst:.85,
    sparks:65, sparkColor:'#ff9c48', sparkSpeed:1, sparkTrail:.72, smoke:.55
  }));
  const defaults=isEmber?emberCards:cinematicCards;
  const cards = data => defaults.map((card,i)=>({...card,...data?.cards?.[i]}));
  const duration = data => cards(data).reduce((sum,card)=>sum+card.duration,0);
  const media = new Map();
  const surfaces = {
    bark: ['#27170f','#ad7954', 6, 72],
    leather: ['#301713','#bc8061', 48, 52],
    earth: ['#292015','#ad8860', 42, 35],
    'brushed-steel': ['#48596a','#c3d1de', 4, 100],
    'frosted-glass': ['#7094a5','#e8faff', 70, 65]
  };
  const surfaceTiles = new Map();
  function surfaceTile(name) {
    if (surfaceTiles.has(name)) return surfaceTiles.get(name);
    const [dark, light, width, height] = surfaces[name];
    const tile = document.createElement('canvas');
    tile.width = tile.height = 128;
    const ctx = tile.getContext('2d');
    ctx.fillStyle = dark;
    ctx.fillRect(0,0,128,128);
    for (let i=0;i<1700;i++) {
      const x=(i*7919)%127, y=(i*3539)%131;
      ctx.fillStyle=light;
      ctx.globalAlpha=.03+(i%13)*.015;
      ctx.fillRect(x,y,1+i%width,1+i%height);
    }
    surfaceTiles.set(name,tile);
    return tile;
  }
  let grainMap;
  function atmosphereTexture(){
    if(grainMap)return grainMap;
    grainMap=document.createElement('canvas');
    grainMap.width=480;grainMap.height=270;
    const ctx=grainMap.getContext('2d');
    let seed=817;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    for(const [width,height,opacity] of [[12,7,.52],[48,27,.32],[480,270,.24]]){
      const layer=document.createElement('canvas');
      layer.width=width;layer.height=height;
      const paint=layer.getContext('2d'), pixels=paint.createImageData(width,height);
      for(let i=0;i<pixels.data.length;i+=4){
        const value=random()*255;
        pixels.data.set([value,value,value,255],i);
      }
      paint.putImageData(pixels,0,0);ctx.globalAlpha=opacity;
      ctx.drawImage(layer,0,0,480,270);
    }
    return grainMap;
  }
  function mixColor(a,b,fraction) {
    const channel = offset => Math.round(
      parseInt(a.slice(offset,offset+2),16)*(1-fraction)+parseInt(b.slice(offset,offset+2),16)*fraction
    ).toString(16).padStart(2,'0');
    return '#'+[1,3,5].map(channel).join('');
  }
  function revealProgress(card,t){
    return card.revealTime>0?Math.min(1,t/card.revealTime):1;
  }
  function flareGlow(ctx,x,y,width,height,color,core){
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(width,height);
    const glow=ctx.createRadialGradient(0,0,0,0,0,1);
    glow.addColorStop(0,core?'#fff5d2':color+'ce');
    glow.addColorStop(.19,core?color+'c0':color+'85');
    glow.addColorStop(.52,color+'38');
    glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  function emberLight(ctx,w,h,card,t){
    const phase=revealProgress(card,t);
    const x=w*(card.flareX+.035*Math.sin(t*card.flareSpeed*1.2));
    const bend=h*.20*(1-phase)**2*card.revealWarp;
    const y=h*card.flareY;
    const pulse=.86+.14*Math.cos(t*card.flareSpeed*2.4);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    for(let i=0;i<4;i++){
      const hazeX=w*(.2+i*.2+Math.sin(t*card.backgroundMotion+i)*.065);
      const hazeY=h*(.25+i*.14), radius=w*.32;
      const haze=ctx.createRadialGradient(hazeX,hazeY,0,hazeX,hazeY,radius);
      haze.addColorStop(0,card.tint+'75');
      haze.addColorStop(1,card.tint+'00');
      ctx.globalAlpha=card.smoke*(.55+i*.1);
      ctx.fillStyle=haze;
      ctx.fillRect(0,0,w,h);
    }
    // Draw uneven ribbons through the haze, including below the light streak.
    for(let i=0;i<8;i++){
      const lower=i>=4;
      const row=h*(lower?.64+(i-4)*.048:.22+i*.055);
      const center=w*(lower?.59:.29);
      const reach=w*(.30+(i%3)*.055);
      const light=ctx.createLinearGradient(center-reach,0,center+reach,0);
      light.addColorStop(0,'#0000');
      light.addColorStop(.46,lower?card.tint+'75':'#b394b353');
      light.addColorStop(1,'#0000');
      ctx.save();
      ctx.globalAlpha=card.smoke;
      ctx.strokeStyle=light;
      ctx.filter='blur('+Math.max(1,h*.008)+'px)';
      ctx.lineWidth=h*(.012+i%3*.005);
      ctx.beginPath();
      for(let j=0;j<=30;j++){
        const px=center+reach*(j/15-1);
        const wave=Math.sin(j*.28+i*.5+t*card.backgroundMotion)*.014
          +Math.sin(j*.53+i)*.005;
        const py=row+h*(wave+j*.001);
        if(j===0)ctx.moveTo(px,py);
        else ctx.lineTo(px,py);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha=Math.min(1,card.flarePower*pulse);
    flareGlow(ctx,x,y,w*.37,h*.21,card.flareColor,false);
    // The source streak curves during the reveal and settles at about 55% of frame height.
    ctx.save();
    ctx.lineCap='round';
    for(const [width,opacity,color] of [[.025,.16,card.beamColor],[.011,.36,card.beamColor],[.003,.9,'#f2acff']]){
      ctx.globalAlpha=Math.min(1,card.beamPower*pulse*opacity);
      ctx.strokeStyle=color;
      ctx.shadowColor=card.beamColor;
      ctx.shadowBlur=h*.012;
      ctx.lineWidth=h*width;
      ctx.beginPath();
      ctx.moveTo(-.02*w,y+bend);
      ctx.quadraticCurveTo(x,y-bend,w*1.02,y+bend);
      ctx.stroke();
    }
    ctx.restore();
    const flash=(1-phase)**3*card.revealFlash;
    if(flash>0){
      const transition=ctx.createRadialGradient(x,y-h*.10,0,x,y-h*.10,w*.83);
      transition.addColorStop(0,'#fff6ce');
      transition.addColorStop(.18,card.flareColor);
      transition.addColorStop(.7,card.flareColor+'e0');
      transition.addColorStop(1,card.flareColor+'65');
      ctx.globalAlpha=flash;
      ctx.fillStyle=transition;
      ctx.fillRect(0,0,w,h);
      ctx.save();
      ctx.translate(x,y-h*.10);
      ctx.scale(w,h);
      ctx.globalAlpha=flash*.8;
      ctx.strokeStyle='#fff4c4';
      ctx.lineWidth=.018;
      ctx.shadowColor='#ffe087';
      ctx.shadowBlur=h*.035;
      ctx.beginPath();
      ctx.moveTo(-1,-.55);
      ctx.quadraticCurveTo(-.36,-.21,0,0);
      ctx.quadraticCurveTo(.24,.04,1,-.72);
      ctx.moveTo(-1,.86);
      ctx.quadraticCurveTo(-.17,.13,0,0);
      ctx.lineTo(1,.4);
      ctx.stroke();
      ctx.restore();
    }
    const wrap=value=>((value%1)+1)%1;
    for(let i=0;i<card.sparks;i++){
      const speed=.025+(i%9)*.012;
      const direction=i%3===0?-1:1;
      const drift=t*card.sparkSpeed;
      const px=wrap(i*.6180339+drift*speed*direction)*w;
      const py=wrap(i*.4142136-drift*speed*.67)*h;
      const life=.19+.81*Math.pow(.5+.5*Math.sin(i*2.8+t*card.sparkSpeed*(2+i%4)),1.8);
      const distant=i%4===0;
      const near=i%7===0;
      const angle=i*2.399963;
      const tail=h*(distant?.001:near?.045:.008+i%5*.004)*card.sparkTrail;
      const dx=tail*Math.cos(angle),dy=tail*Math.sin(angle);
      const size=h*(distant?.0009:near?.004:.0018+(i%5)*.00035);
      ctx.globalAlpha=life*(distant?.48:1);
      ctx.shadowColor=card.sparkColor;
      ctx.shadowBlur=near?h*.025:distant?0:h*.008;
      if(tail>.1){
        const trail=ctx.createLinearGradient(px-dx,py+dy,px,py);
        trail.addColorStop(0,card.sparkColor+'00');
        trail.addColorStop(.75,card.sparkColor+'cc');
        trail.addColorStop(1,'#ffe6a9');
        ctx.strokeStyle=trail;
        ctx.lineCap='round';
        ctx.lineWidth=size*1.25;
        ctx.beginPath();
        ctx.moveTo(px-dx,py+dy);
        ctx.lineTo(px,py);
        ctx.stroke();
      }
      ctx.fillStyle=distant?card.sparkColor:near?'#fff0cb':'#ffd399';
      ctx.beginPath();
      ctx.arc(px,py,size*.65,0,Math.PI*2);
      ctx.fill();
    }
    const burst=card.emberBurst*(1-phase);
    if(burst>0){
      ctx.shadowColor=card.sparkColor;
      ctx.shadowBlur=h*.014;
      ctx.lineCap='round';
      for(let i=0;i<card.sparks;i++){
        const angle=i*2.399963;
        const radius=h*(.03+phase*(.26+(i%17)*.075));
        const dx=Math.cos(angle),dy=Math.sin(angle);
        const px=x+dx*radius*1.5,py=y+dy*radius;
        const tail=h*(.01+(i%7)*.007)*(1-phase)*card.sparkTrail;
        if(tail<.01)continue;
        const trail=ctx.createLinearGradient(px-dx*tail,py-dy*tail,px,py);
        trail.addColorStop(0,card.sparkColor+'00');
        trail.addColorStop(.75,card.sparkColor);
        trail.addColorStop(1,'#fff0b8');
        ctx.strokeStyle=trail;
        ctx.globalAlpha=burst*(.35+(i%5)*.13);
        ctx.lineWidth=h*(.001+(i%4)*.0006);
        ctx.beginPath();
        ctx.moveTo(px-dx*tail,py-dy*tail);
        ctx.lineTo(px,py);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  function background(ctx,w,h,card,t) {
    ctx.fillStyle='#040509'; ctx.fillRect(0,0,w,h);
    if(card.media && !media.has(card.media)){
      const image = new Image(); image.src=card.media; media.set(card.media,image);
    }
    const image=media.get(card.media);
    if(image?.naturalWidth){
      const scale=Math.max(w/image.width,h/image.height);
      ctx.drawImage(image,(w-image.width*scale)/2,(h-image.height*scale)/2,image.width*scale,image.height*scale);
      if(card.backgroundStyle!=='ember-flare')return;
    }
    ctx.save();
    const style=card.backgroundStyle||'cinematic-haze';
    const tint=card.animateTint ? mixColor(card.tint,card.tintEnd,(1-Math.cos(t*card.tintSpeed*Math.PI))/2) : card.tint;
    if(style==='ember-flare'){
      emberLight(ctx,w,h,{...emberCards[0],...card,tint},t);
    } else if(style==='solid'){
      ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
    } else if(style==='deep-space') {
      ctx.fillStyle=mixColor('#03050a',tint,.25);ctx.fillRect(0,0,w,h);
      ctx.globalAlpha=card.light*.5;
      for(let i=0;i<70;i++){
        const x=((((i*7919)%997)/997+t*(card.backgroundMotion||0)*(.018+i%4*.006))%1)*w;
        const y=((((i*3571)%991)/991+t*(card.backgroundMotion||0)*(.008+i%3*.004))%1)*h,r=1+(i%3);
        ctx.fillStyle=i%7===0?'#a9d8ff':'#d5e5fa';ctx.globalAlpha=card.light*(i%5===0?.7:.25);
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
    }
    if(style!=='solid'&&style!=='deep-space'&&style!=='ember-flare'){
      ctx.globalAlpha=card.light;
      const sources=style==='studio-light'?[[.18,'99'],[.82,'66']]:[[.27,'75'],[.69,'a8'],[.51,'42']];
      for(const [origin,strength] of sources){
        const x=w*(origin+Math.sin(t*(card.backgroundMotion||0)*.7+origin*4)*.026);
        const glow=ctx.createRadialGradient(x,-h*.12,0,x,-h*.12,h*(style==='studio-light'?.78:1.08));
        glow.addColorStop(0,tint+strength);glow.addColorStop(.48,tint+'30');glow.addColorStop(1,tint+'00');
        ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
      }
      if(style==='cinematic-haze'||style==='smoke'){
        ctx.globalAlpha=card.light*(style==='smoke'?.19:.10);
        for(let i=0;i<5;i++){
          const y=h*(.17+i*.17)+Math.sin(t*(card.backgroundMotion||0)*.55+i*1.7)*h*.025;
          const haze=ctx.createRadialGradient(w*(.18+i*.15),y,0,w*(.18+i*.15),y,w*.6);
          haze.addColorStop(0,'#b8d8f0aa');haze.addColorStop(1,'#b8d8f000');
          ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
        }
      }
    }
    // Add a soft low-frequency mottled layer as well as the finer film grain.
    if(style==='cinematic-haze'||style==='smoke'){
      ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=card.grain*(style==='smoke'?.24:.16);ctx.filter='blur(20px)';
      ctx.drawImage(atmosphereTexture(),-w*.025,-h*.025,w*1.05,h*1.05);ctx.restore();
    }
    ctx.globalAlpha=card.grain*.48;
    ctx.globalCompositeOperation='soft-light';
    ctx.drawImage(atmosphereTexture(),0,0,w,h);
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=card.vignette;
    const edges=ctx.createRadialGradient(w/2,h*.40,h*.13,w/2,h*.40,w*.53);
    edges.addColorStop(0,'transparent');edges.addColorStop(1,'#000');
    ctx.fillStyle=edges;ctx.fillRect(0,0,w,h);
    ctx.restore();
  }

  function line(ctx,text,x,y,size,spacing,width,weight) {
    ctx.font=weight+' '+size+'px "Barlow Condensed","Arial Narrow",sans-serif';
    ctx.letterSpacing=spacing+'px';
    ctx.textAlign='center';
    ctx.fillText(text,x,y,width);
  }
  function frame(data,time,span){
    const sequence=cards(data);
    let t=Math.max(0,Math.min(duration(data)-.001,time*duration(data)/Math.max(.01,span)));
    let index=0;
    if(Number.isInteger(data?.solo)){index=data.solo;t%=sequence[index]?.duration||1;}
    else while(index<sequence.length-1 && t>=sequence[index].duration){t-=sequence[index++].duration;}
    return {card:sequence[index],index,t};
  }
  const fonts = {
    'Square display': 'Orbitron, Arial, sans-serif',
    'Trailer condensed': '"Barlow Condensed", "Liberation Sans Narrow", "Arial Narrow", sans-serif',
    'Modern sans': 'Arial, "Liberation Sans", sans-serif',
    'Humanist sans': 'Verdana, "DejaVu Sans", sans-serif',
    'Heavy display': 'Impact, "Arial Black", "DejaVu Sans", sans-serif',
    'Editorial serif': 'Georgia, "DejaVu Serif", serif',
    'Classic serif': '"Times New Roman", "Liberation Serif", serif',
    'Book serif': 'Palatino, "Book Antiqua", "Liberation Serif", serif',
    'Typewriter': '"Courier New", "Liberation Mono", monospace',
    'Screen mono': '"Lucida Console", "DejaVu Sans Mono", monospace',
    'Handwritten': 'Caveat, "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive',
    'Signature': '"Great Vibes", "Brush Script MT", "Segoe Script", "Apple Chancery", cursive'
  };
  const finishes = {
    'ember-metal':'Ember bevel metal', plain:'Plain text', outline:'Outline', 'polished-steel':'Silver chrome',
    'brushed-steel':'Brushed steel', 'blue-titanium':'Blue titanium',
    'ice-chrome':'Ice chrome', 'cobalt-chrome':'Cobalt chrome', 'indigo-chrome':'Indigo chrome',
    'warm-gold':'Warm gold', 'frosted-glass':'Frosted glass', 'black-chrome':'Black chrome',
    bark:'Tree bark', leather:'Leather', earth:'Earth'
  };
  function textStyle(card,key){
    if(key==='title')return card;
    return {...card,font:'Modern sans',weight:400,spacing:.05,material:'plain',motion:null,...card.textStyles?.[key]};
  }
  function titleLayout(card,index,t){
    const entrance=Math.max(0,t-.34);
    const zoom=isEmber&&!card.motion
      ? 1+card.zoom*9*(1-revealProgress(card,t))**2.2
      : 1+(card.motion?0:card.zoom)*(.78*Math.exp(-23*entrance)+.22*Math.exp(-1.7*entrance));
    const size=card.size*1.75;
    const baseline=isEmber?.55:index>=7?.53:.57;
    const bottom=baseline+size*(.35*(zoom-1)+.13*zoom);
    const footerSize=card.textStyles?.footer?.size??(index>=7?.027:.014);
    const footer=Math.max(index>=7?.635:.875,bottom+footerSize+.025);
    const kicker=Math.min(.447,baseline-size*(.35+.48*zoom)-.025);
    return {zoom,size,baseline,footer,footerSize,kicker};
  }
  function paintText(ctx,w,card,x,baseline,size,zoom,t){
    ctx.save();
    ctx.translate(x,baseline-size*.35);
    ctx.scale(zoom,zoom);
    ctx.translate(0,size*.35);
    const compression=card.font?.length&&card.font!=='Trailer condensed'?1:.57;
    ctx.scale(compression,1);
    ctx.font=(card.italic?'italic ':'')+(card.weight||700)+' '+size+'px '+(fonts[card.font]||fonts['Trailer condensed']);
    ctx.letterSpacing=size*card.spacing+'px';
    ctx.textAlign='center';
    ctx.lineJoin='round';
    const titleWidth=w*(card.material==='ember-metal'?.74:.87)/compression;
    if(card.material==='plain'||card.material==='outline'){
      ctx.fillStyle=ctx.strokeStyle=card.ink;
      ctx.lineWidth=Math.max(1,size*.025);
      if(card.material==='plain')ctx.fillText(card.title,0,0,titleWidth);
      else ctx.strokeText(card.title,0,0,titleWidth);
      ctx.restore();
      return;
    }
    const emberMetal=card.material==='ember-metal';
    const bevel=Math.max(.8,size*(emberMetal?.009+.021*(card.bevelDepth??.55):.028));
    if(!emberMetal){
      ctx.shadowColor='#000b';ctx.shadowBlur=size*.17;ctx.shadowOffsetY=size*.07;
      ctx.strokeStyle='#172338';ctx.lineWidth=bevel*2.7;
      ctx.strokeText(card.title,0,bevel,titleWidth);
    }
    ctx.shadowColor='transparent';
    const material=card.material||'polished-steel';
    const palettes={
      'polished-steel':['#ffffff','#68788e','#f2f6ff'], 'brushed-steel':['#dce3ec','#718198','#c5d1df'],
      'blue-titanium':['#e4f5ff','#527fa4','#c5e6ff'], 'warm-gold':['#fff1c2','#9d7131','#ffe2a0'],
      'ice-chrome':['#efffff','#4795ac','#abecff'], 'cobalt-chrome':['#ebf7ff','#2958b3','#75bfff'],
      'indigo-chrome':['#eae9ff','#333178','#a29aff'],
      'frosted-glass':['#f4fbff','#91b8c9','#d7f5ff'], 'black-chrome':['#cbd1df','#303747','#9ba8bc']
    };
    const palette=emberMetal?['#fff2ff','#765d7e','#ffc6f5']:(palettes[material]||palettes['polished-steel']);
    const rim=ctx.createLinearGradient(0,-size*.72,0,0);
    rim.addColorStop(0,palette[0]);rim.addColorStop(.48,palette[1]);rim.addColorStop(1,palette[2]);
    ctx.strokeStyle=rim;ctx.lineWidth=bevel*1.45;
    ctx.strokeText(card.title,0,0,titleWidth);
    const face=ctx.createLinearGradient(0,-size*.76,0,0);
    const dark=material.endsWith('-chrome')?palette[1]:material==='warm-gold'?'#55421d':material==='blue-titanium'?'#203e58':material==='frosted-glass'?'#7996a5':material==='black-chrome'?'#11151d':'#24344e';
    const light=material.endsWith('-chrome')?palette[2]:material==='warm-gold'?'#fff2c7':material==='blue-titanium'?'#e2f5ff':material==='frosted-glass'?'#ffffff':material==='black-chrome'?'#9da8bb':'#e8edf7';
    face.addColorStop(0,'color-mix(in srgb, '+card.ink+', '+light+' '+Math.round(card.texture*72)+'%)');
    face.addColorStop(.18,'color-mix(in srgb, '+card.ink+', '+dark+' '+Math.round(card.texture*62)+'%)');
    face.addColorStop(.37,'color-mix(in srgb, '+card.ink+', '+light+' '+Math.round(card.texture*22)+'%)');
    face.addColorStop(.49,'color-mix(in srgb, '+card.ink+', '+dark+' '+Math.round(card.texture*72)+'%)');
    face.addColorStop(.61,'color-mix(in srgb, '+card.ink+', '+light+' '+Math.round(card.texture*48)+'%)');
    face.addColorStop(1,'color-mix(in srgb, '+card.ink+', '+dark+' '+Math.round(card.texture*56)+'%)');
    if(emberMetal){
      const metal=ctx.createLinearGradient(0,-size*.78,0,0);
      const strength=card.texture;
      for(const [stop,color,mix] of [
        [0,'#fff7ff',.95],[.10,'#f9edff',.78],[.23,'#483948',.99],
        [.48,'#615363',.92],[.67,'#826a79',.80],[.86,'#be90ac',.75],
        [.96,'#fff0fc',.92],[1,'#efbdff',.7]
      ])metal.addColorStop(stop,mixColor(card.ink,color,strength*mix));
      ctx.fillStyle=metal;
    }else{
      ctx.fillStyle=face;
    }
    ctx.fillText(card.title,0,0,titleWidth);
    if(surfaces[material]){
      ctx.save();
      ctx.globalAlpha*=card.texture*.8;
      ctx.fillStyle=ctx.createPattern(surfaceTile(material),'repeat');
      ctx.fillText(card.title,0,0,titleWidth);
      ctx.restore();
    }
    if(card.shimmer>0){
      const travel=Math.sin(t*card.shimmerSpeed*1.8)*w*.28;
      const angle=card.shimmerDirection*Math.PI/180;
      const band=size*.95;
      const reflection=ctx.createLinearGradient(travel-band*Math.cos(angle),-size*.35-band*Math.sin(angle),
        travel+band*Math.cos(angle),-size*.35+band*Math.sin(angle));
      reflection.addColorStop(0,'transparent');
      reflection.addColorStop(.27,'rgba(24,40,61,'+card.shimmer*.65+')');
      reflection.addColorStop(.42,'rgba(124,162,204,'+card.shimmer*.38+')');
      reflection.addColorStop(.52,'rgba(255,255,255,'+card.shimmer*.94+')');
      reflection.addColorStop(.66,'rgba(209,232,255,'+card.shimmer*.36+')');
      reflection.addColorStop(1,'transparent');
      ctx.fillStyle=reflection;
      ctx.fillText(card.title,0,0,titleWidth);
      ctx.strokeStyle=reflection;ctx.lineWidth=bevel*.68;
      ctx.strokeText(card.title,0,0,titleWidth);
    }
    ctx.restore();
  }
  function paintCaption(ctx,w,h,card,key,baseline,size,t){
    const style=textStyle(card,key);
    if(!card.textStyles?.[key]){
      line(ctx,card[key],w/2,h*baseline,h*size,w*.001,w*.9,400);
      return;
    }
    paintText(ctx,w,{...style,title:card[key]},w/2,h*baseline,h*(style.size||size),1,t);
  }
  const transitions={none:'None',fade:'Fade',rise:'Rise',pullback:'Pullback'};
  function withMotion(ctx,motion,t,duration,x,y,h,legacyAlpha,legacyZoom,paint){
    ctx.save();
    let zoom=legacyZoom;
    ctx.globalAlpha*=legacyAlpha;
    if(motion){
      const start=Math.min(duration,Math.max(0,motion.start));
      const end=Math.max(start,Math.min(duration,motion.end??duration));
      if(t<start||t>=end){ctx.restore();return;}
      const ease=value=>1-(1-Math.min(1,Math.max(0,value)))**3;
      const span=end-start;
      const entering=1-ease((t-start)/Math.max(.001,Math.min(span,motion.inTime)));
      const leaving=1-ease((end-t)/Math.max(.001,Math.min(span,motion.outTime)));
      ctx.globalAlpha=1;
      zoom=1;
      for(const [effect,amount,direction] of [[motion.enter,entering,1],[motion.exit,leaving,-1]]){
        if(effect==='none')continue;
        ctx.globalAlpha*=1-amount;
        if(effect==='rise')ctx.translate(0,h*.12*amount*direction);
        if(effect==='pullback')zoom*=1+amount*1.6;
      }
    }
    ctx.translate(x,y);
    ctx.scale(zoom,zoom);
    ctx.translate(-x,-y);
    paint();
    ctx.restore();
  }
  function draw(ctx,w,h,data,time,span=duration(data)){
    const {card,index,t}=frame(data,time,span);
    ctx.save();
    background(ctx,w,h,card,t);
    const cropEntrance=card.zoom>2;
    const fadeOut=isEmber?.16:.65;
    const fadeIn=isEmber?12:cropEntrance?25:4;
    const alpha=Math.min(1,(card.duration-t)/fadeOut,Math.max(0,(t-(cropEntrance?.24:0))*fadeIn));
    ctx.fillStyle=card.ink;
    const layout=titleLayout(card,index,t);
    const {zoom}=layout, size=h*layout.size, baseline=h*layout.baseline;
    const animate=(motion,x,y,opacity,scale,paint)=>
      withMotion(ctx,motion,t,card.duration,x,y,h,opacity,scale,paint);
    if(card.kicker){
      const opacity=alpha*Math.min(1,Math.max(0,(t-.72)*2.8));
      animate(card.textStyles?.kicker?.motion,w/2,h*layout.kicker,opacity,1,
        ()=>paintCaption(ctx,w,h,card,'kicker',layout.kicker,.037,t));
    }
    animate(card.motion,w/2,baseline-size*.35,alpha,zoom,()=>{
      const strain=isEmber&&!card.motion?card.revealWarp*(1-revealProgress(card,t))**2:0;
      ctx.save();
      ctx.translate(w/2,baseline);
      ctx.transform(1+strain*1.6,0,strain*.55,1+strain*.28,0,0);
      ctx.translate(-w/2,-baseline);
      paintText(ctx,w,card,w/2,baseline,size,1,t);
      ctx.restore();
    });
    if(isEmber&&card.backgroundStyle==='ember-flare'){
      // The light runs over the lower bevels in the foreground.
      const x=w*(card.flareX+.035*Math.sin(t*card.flareSpeed*1.2));
      const y=h*card.flareY;
      const bend=h*.20*(1-revealProgress(card,t))**2*card.revealWarp;
      ctx.save();
      ctx.globalCompositeOperation='screen';
      ctx.globalAlpha=card.beamPower*.8;
      ctx.strokeStyle=card.beamColor;
      ctx.shadowColor=card.beamColor;
      ctx.shadowBlur=h*.011;
      ctx.lineWidth=h*.0034;
      ctx.beginPath();
      ctx.moveTo(-.02*w,y+bend);
      ctx.quadraticCurveTo(x,y-bend,w*1.02,y+bend);
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.globalAlpha=card.flarePower*.86;
      flareGlow(ctx,x,y,w*.14,h*.051,card.flareColor,true);
      ctx.restore();
    }
    if(card.footer){
      animate(card.textStyles?.footer?.motion,w/2,h*layout.footer,alpha,1,
        ()=>paintCaption(ctx,w,h,card,'footer',layout.footer,layout.footerSize,t));
    }
    if(!card.media&&card.backgroundStyle==='cinematic-haze'){
      ctx.fillStyle='#030303';
      ctx.fillRect(0,0,w,h*.10);
      ctx.fillRect(0,h*.90,w,h*.10);
    }
    for(const layer of card.layers||[]){
      animate(layer.motion,w*layer.x,h*layer.y,1,1,()=>{
        if(layer.src){
          if(!media.has(layer.src)){
            const image=new Image();
            image.src=layer.src;
            media.set(layer.src,image);
          }
          const image=media.get(layer.src);
          if(image.naturalWidth){
            const width=w*layer.size;
            const height=width*image.naturalHeight/image.naturalWidth;
            ctx.drawImage(image,w*layer.x-width/2,h*layer.y-height/2,width,height);
          }
        }else{
          paintText(ctx,w,{...card,...layer,title:layer.text},w*layer.x,h*layer.y,h*layer.size,1,t);
        }
      });
    }
    ctx.restore();
  }
  function step(stage,time,data,span){
    if(!stage)return;
    let canvas=stage.querySelector('[data-trailer-titles]');
    if(canvas?.dataset.trailerTemplate!==id){
      openEditors.get(stage)?.dismiss();
      stage.replaceChildren();
      canvas=document.createElement('canvas');
      canvas.dataset.trailerTitles='';
      canvas.dataset.trailerTemplate=id;
      canvas.width=1280;canvas.height=720;
      canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain';
      stage.append(canvas);
    }
    canvas.onclick=event=>{
      if(document.getElementById('btn-toggle-3d-interactive-mode')?.getAttribute('aria-pressed')!=='true' &&
         !window.topCustomizerState?.is3DMode)return;
      if(openEditors.get(stage)?.hasAttribute('data-placing'))return;
      const {index,card,t}=frame(data,time,span??duration(data));
      const bounds=canvas.getBoundingClientRect();
      const x=(event.clientX-bounds.left)/bounds.width;
      const y=(event.clientY-bounds.top)/bounds.height;
      const layout=titleLayout(card,index,t);
      const extras=card.layers||[];
      const extra=extras.findLastIndex(layer=>Math.abs(x-layer.x)<Math.max(.07,layer.size/2)
        && Math.abs(y-layer.y)<Math.max(.04,layer.size/2));
      if(extra>=0){editLayer(stage,index,extra);return;}
      if(Math.abs(x-.5)>.44)return;
      const target=[
        ['footer',layout.footer-layout.footerSize*.35,.035],
        ['kicker',layout.kicker-.014,.028],
        ['title',layout.baseline-layout.size*.35,Math.max(.035,layout.size*.4*layout.zoom)]
      ].find(([,position,radius])=>Math.abs(y-position)<radius);
      if(target)editLayer(stage,index,target[0]);
    };
    canvas.trailerRedraw=()=>draw(canvas.getContext('2d'),canvas.width,canvas.height,data,time,span);
    canvas.trailerRedraw();
    if(!canvas.dataset.fontRedraw){
      canvas.dataset.fontRedraw='true';
      loadScriptFonts().then(()=>{if(canvas.isConnected)canvas.trailerRedraw();});
    }
  }
  const editorHistory=new WeakMap();
  const openEditors=new WeakMap();
  function historyFor(stage){
    if(!editorHistory.has(stage))editorHistory.set(stage,{undo:[],redo:[]});
    return editorHistory.get(stage);
  }
  function changeCards(stage,next,index,record=true){
    const history=historyFor(stage);
    if(record){
      history.undo.push(cards(window.tplGetContextualData(id)));
      if(history.undo.length>60)history.undo.shift();
    }
    history.redo.length=0;
    window.tplSetContextualData(id,{cards:next,solo:index});
  }
  function historyButtons(stage,parent,refresh){
    const history=historyFor(stage);
    const buttons={};
    const sync=()=>{
      for(const action of ['undo','redo'])buttons[action].disabled=!history[action].length;
    };
    for(const [action,opposite,label] of [['undo','redo','↶ Undo'],['redo','undo','↷ Redo']]){
      const button=document.createElement('button');
      button.type='button';button.textContent=label;
      button.onclick=()=>{
        const snapshot=history[action].pop();
        if(!snapshot)return;
        const data=window.tplGetContextualData(id);
        history[opposite].push(cards(data));
        window.tplSetContextualData(id,{cards:snapshot});
        refresh();
        sync();
      };
      buttons[action]=button;
      parent.append(button);
    }
    sync();
    return sync;
  }
  function pointerDrag(handle,callback,signal){
    handle.addEventListener('pointerdown',event=>{
      if(event.button!==0||(event.target.closest('button')&&event.target.closest('button')!==handle))return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      const {clientX:x,clientY:y,pointerId}=event;
      const update=callback();
      const move=e=>{if(e.pointerId===pointerId)update(e.clientX-x,e.clientY-y);};
      const end=e=>{
        if(e.pointerId!==pointerId)return;
        handle.removeEventListener('pointermove',move);
        handle.removeEventListener('lostpointercapture',end);
      };
      handle.addEventListener('pointermove',move,{signal});
      handle.addEventListener('lostpointercapture',end,{signal});
    },{signal});
  }
  function editLayer(stage,index,key){
    if(!stage)return;
    const prior=openEditors.get(stage);
    const tab=prior?.dataset.tab||'Text';
    const floatingBounds=prior?.dataset.floating?prior.getBoundingClientRect():null;
    const dockWidth=prior?.closest('#tpl-modal-layers-panel')?.style.getPropertyValue('--trailer-dock-width');
    prior?.dismiss();
    const current=()=>window.tplGetContextualData(id);
    const card=cards(current())[index];
    const extra=Number.isInteger(key);
    const layer=extra?card.layers?.[key]:textStyle(card,key);
    if(!layer)return;
    const section=document.querySelector('[data-trailer-inspector]');
    const dock=section?.closest('#tpl-modal-layers-panel');
    if(!section)return;
    section.closest('.rg-inspector-shell')?.querySelector('[data-tab=content]')?.click();
    if(window.topCustomizerState)window.topCustomizerState.isPlaying=false;
    const panel=document.createElement('div');
    panel.dataset.trailerInline='';
    panel.dataset.trailerTemplate=id;
    const placement=new AbortController();
    const selection=document.createElement('div');
    selection.className='trailer-layer-selection';
    stage.append(selection);
    panel.dismiss=()=>{
      placement.abort();
      panel.remove();
      selection.remove();
      dock?.style.removeProperty('--trailer-dock-width');
      openEditors.delete(stage);
    };
    panel.dataset.tab=tab;
    openEditors.set(stage,panel);
    const heading=document.createElement('header');
    heading.className='trailer-layer-heading';
    const title=document.createElement('strong');
    title.textContent=extra?(layer.src?'Logo':'Text layer'):{kicker:'Small title',title:'Main title',footer:'Bottom line'}[key];
    heading.append(title);
    function action(parent,label,caption,handler){
      const button=document.createElement('button');
      button.type='button';button.title=label;button.setAttribute('aria-label',label);
      button.textContent=caption;button.onclick=handler;parent.append(button);
      return button;
    }
    function toggleFloating(bounds=panel.getBoundingClientRect()){
      if(panel.dataset.floating){
        delete panel.dataset.floating;
        for(const name of ['top','left','width','height'])panel.style.removeProperty(name);
        section.prepend(panel);
        pop.textContent='↗';pop.title='Pop out editor';pop.setAttribute('aria-label',pop.title);
      }else{
        panel.dataset.floating='true';
        panel.style.left=Math.max(0,Math.min(bounds.left,innerWidth-300))+'px';
        panel.style.top=Math.max(0,Math.min(bounds.top,innerHeight-180))+'px';
        panel.style.width=Math.min(bounds.width||420,innerWidth)+'px';
        if(floatingBounds)panel.style.height=floatingBounds.height+'px';
        section.closest('.vector-export-modal')?.append(panel);
        if(panel.parentElement===section)(stage.parentElement||stage).append(panel);
        pop.textContent='↙';pop.title='Dock editor';pop.setAttribute('aria-label',pop.title);
      }
    }
    const pop=action(heading,'Pop out editor','↗',()=>toggleFloating());
    const minimize=action(heading,'Minimize editor','−',()=>{
      const minimized=panel.toggleAttribute('data-minimized');
      minimize.textContent=minimized?'+':'−';
      minimize.title=minimized?'Restore editor':'Minimize editor';
      minimize.setAttribute('aria-label',minimize.title);
    });
    action(heading,'Close editor','×',close);
    panel.append(heading);
    pointerDrag(heading,()=>{
      const {left,top,width}=panel.getBoundingClientRect();
      return (dx,dy)=>{
        if(!panel.dataset.floating)return;
        panel.style.left=Math.max(0,Math.min(innerWidth-width,left+dx))+'px';
        panel.style.top=Math.max(0,Math.min(innerHeight-52,top+dy))+'px';
      };
    },placement.signal);
    const grip=document.createElement('button');
    grip.type='button';grip.className='trailer-dock-grip';grip.textContent='⋮';
    grip.title='Resize inspector';grip.setAttribute('aria-label',grip.title);
    panel.append(grip);
    function resize(width){
      dock?.style.setProperty('--trailer-dock-width',Math.min(Math.max(270,width),Math.max(270,innerWidth*.48))+'px');
    }
    grip.onkeydown=event=>{
      if(!dock||!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      resize(dock.getBoundingClientRect().width+(event.key==='ArrowLeft'?20:-20));
    };
    pointerDrag(grip,()=>{
      const width=dock?.getBoundingClientRect().width||320;
      return dx=>resize(width-dx);
    },placement.signal);
    const commands=document.createElement('div');
    commands.className='trailer-layer-commands';
    const syncHistory=historyButtons(stage,commands,()=>{
      if(extra&&!cards(current())[index].layers?.[key]){close();return;}
      editLayer(stage,index,key);
    });
    action(commands,'Save as reusable template','Save as template',()=>{
      document.getElementById('btn-customizer-turn-template')?.click();
    });
    panel.append(commands);
    const tabs=document.createElement('nav');
    tabs.className='trailer-layer-tabs';
    const panes={};
    for(const name of layer.src?['Position','Motion']:['Text','Style','Motion']){
      const body=document.createElement('div');
      body.className='trailer-layer-fields';panes[name]=body;
      const button=action(tabs,name,name,()=>showTab(name));
      button.dataset.layerTab=name;
    }
    function showTab(name){
      panel.dataset.tab=panes[name]?name:Object.keys(panes)[0];
      for(const [key,body] of Object.entries(panes))body.hidden=key!==panel.dataset.tab;
      for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.layerTab===panel.dataset.tab));
    }
    panel.append(tabs,...Object.values(panes));
    showTab(tab);
    const textPane=panes.Text||panes.Position;
    let fieldPane=textPane;
    let groupedInput=null;
    let dispatchInput=null;
    function drawSelection(){
      const selected=cards(current())[index];
      const canvas=stage.querySelector('[data-trailer-titles]');
      if(!canvas)return;
      const layout=titleLayout(selected,index,previewTime);
      const item=extra?selected.layers?.[key]:textStyle(selected,key);
      if(!item)return;
      const x=extra?item.x:.5;
      const baseline=extra?item.y:{title:layout.baseline,kicker:layout.kicker,footer:layout.footer}[key];
      const height=extra?item.size:key==='title'?layout.size:(item.size??(key==='kicker'?.037:layout.footerSize));
      const value=extra?item.text:selected[key];
      const width=item.src?item.size:Math.max(.08,Math.min(.9,(value?.length||1)*height*.45));
      selection.style.left=(x-width/2)*100+'%';
      selection.style.top=(baseline-height*.82)*100+'%';
      selection.style.width=width*100+'%';
      selection.style.height=height*100+'%';
    }
    let previewTime=Math.min(1.3,card.duration*.6);
    function apply(patch){
      const next=cards(current());
      const target=next[index];
      if(extra){
        target.layers=target.layers.map((item,i)=>i===key?{...item,...patch}:item);
      }else if(key==='title'){
        const {text,...style}=patch;
        Object.assign(target,style);
        if(text!==undefined)target.title=text;
      }else{
        const {text,...style}=patch;
        target.textStyles={...target.textStyles,[key]:{...target.textStyles?.[key],...style}};
        if(text!==undefined)target[key]=text;
      }
      changeCards(stage,next,index,!dispatchInput||dispatchInput!==groupedInput);
      groupedInput=dispatchInput;
      syncHistory();
      step(stage,previewTime,current());
      drawSelection();
    }
    function field(label,type,value,change,options){
      const wrapper=document.createElement('label');
      wrapper.style.cssText='display:grid;gap:3px;font-size:12px;color:#fff';
      const input=document.createElement(options?'select':'input');
      input.className=options?'rg-select':'rg-input';
      if(options){
        for(const [name,caption] of Object.entries(options))input.add(new Option(caption,name));
      }else input.type=type;
      input.value=value;
      input.oninput=()=>{
        dispatchInput=input;
        try{change(input.value);}finally{dispatchInput=null;}
      };
      input.onchange=input.onblur=()=>{groupedInput=null;};
      wrapper.append(label,input);
      fieldPane.append(wrapper);
      return input;
    }
    function number(label,key,value,min,max,increment){
      const input=field(label,'number',Math.round(value*100)/100,v=>{
        if(v!=='')apply({[key]:Math.max(min,Math.min(max,Number(v)))/100});
      });
      input.min=min;input.max=max;input.step=increment;
      return input;
    }
    let text;
    if(!layer.src){
      text=field('Text','text',extra?layer.text:card[key],value=>apply({text:value}));
      field('Font','',layer.font||(key==='title'?'Trailer condensed':'Modern sans'),value=>{
        apply({font:value,...(value==='Handwritten'||value==='Signature'?{weight:400,spacing:0}:{})});
      },Object.fromEntries(Object.keys(fonts).map(name=>[name,name])));
      field('Color','color',layer.ink||card.ink,value=>apply({ink:value}));
      fieldPane=panes.Style;
      field('Finish','',layer.material||'plain',value=>apply({material:value}),finishes);
      const looks={
        clean:{font:'Modern sans',material:'plain',ink:'#f5f5f5',weight:400,spacing:.02},
        editorial:{font:'Editorial serif',material:'plain',ink:'#fff1d6',weight:400,spacing:.02},
        titanium:{font:'Signature',material:'blue-titanium',ink:'#8bd9ff',weight:400,spacing:0},
        frost:{font:'Heavy display',material:'frosted-glass',ink:'#c6edff',weight:700,spacing:.08},
        handwritten:{font:'Handwritten',material:'plain',ink:'#fff5cd',weight:400,spacing:0}
      };
      field('Style preset','','',value=>{
        if(!looks[value])return;
        apply(looks[value]);
        editLayer(stage,index,key);
      },{'':'Choose a style',clean:'Clean title',editorial:'Editorial serif',titanium:'Titanium signature',frost:'Frosted display',handwritten:'Handwritten note'});
      field('Weight','',layer.weight||700,value=>apply({weight:Number(value)}),{400:'Regular',700:'Bold'});
      field('Slant','',layer.italic?'italic':'normal',value=>apply({italic:value==='italic'}),{normal:'Upright',italic:'Italic'});
      number('Tracking','spacing',(layer.spacing??card.spacing)*100,-5,60,1);
    }
    fieldPane=textPane;
    number('Size (%)','size',(layer.size??(key==='kicker'?.037:index>=7?.027:.014))*100,1,layer.src?90:20,.1);
    if(extra){
      const xPosition=number('X (%)','x',layer.x*100,0,100,1);
      const yPosition=number('Y (%)','y',layer.y*100,0,100,1);
      const move=document.createElement('button');
      move.type='button';move.textContent='Place on preview';
      move.onclick=()=>{
        panel.dataset.placing='';
        move.textContent='Tap a position';
      };
      stage.querySelector('[data-trailer-titles]')?.addEventListener('click',event=>{
        if(!panel.isConnected||!('placing' in panel.dataset))return;
        const bounds=event.currentTarget.getBoundingClientRect();
        const x=Math.max(0,Math.min(1,(event.clientX-bounds.left)/bounds.width));
        const y=Math.max(0,Math.min(1,(event.clientY-bounds.top)/bounds.height));
        delete panel.dataset.placing;
        move.textContent='Place on preview';
        xPosition.value=Math.round(x*100);
        yPosition.value=Math.round(y*100);
        apply({x,y});
        event.stopImmediatePropagation();
      },{capture:true,signal:placement.signal});
      textPane.append(move);
      for(const [offset,label] of [[-1,'Send backward'],[1,'Bring forward']]){
        const reorder=document.createElement('button');
        reorder.type='button';reorder.textContent=label;
        reorder.disabled=key+offset<0||key+offset>=card.layers.length;
        reorder.onclick=()=>{
          const next=cards(current());
          const layers=[...next[index].layers];
          const destination=key+offset;
          [layers[key],layers[destination]]=[layers[destination],layers[key]];
          next[index].layers=layers;
          changeCards(stage,next,index);
          step(stage,previewTime,current());
          editLayer(stage,index,destination);
        };
        textPane.append(reorder);
      }
      const remove=document.createElement('button');
      remove.type='button';remove.textContent='Remove layer';
      remove.onclick=()=>{
        const next=cards(current());
        next[index].layers=next[index].layers.filter((_,i)=>i!==key);
        changeCards(stage,next,index);
        close();
        step(stage,1.3,current());
      };
      textPane.append(remove);
    }
    let motion=layer.motion??{enter:'fade',exit:'fade',start:0,end:null,inTime:.4,outTime:.4};
    const timing=document.createElement('fieldset');
    timing.style.cssText='display:flex;flex-wrap:wrap;gap:8px;width:100%;border:1px solid #51446d';
    const legend=document.createElement('legend');
    legend.textContent='Layer motion';
    timing.append(legend);
    fieldPane=panes.Motion;
    fieldPane.append(timing);
    const timingField=(label,type,value,change,options)=>{
      const input=field(label,type,value,change,options);
      timing.append(input.parentElement);
      return input;
    };
    const mode=timingField('Motion preset','',(layer.motion?'custom':'trailer'),value=>{
      for(const input of custom)input.disabled=value!=='custom';
      apply({motion:value==='custom'?motion:null});
    },{trailer:extra?'Original layer motion':'Original trailer motion',custom:'Custom motion'});
    const updateMotion=(key,value)=>{
      motion={...motion,[key]:value};
      apply({motion});
    };
    const custom=[
      timingField('Entrance','',motion.enter,value=>updateMotion('enter',value),transitions),
      timingField('Exit','',motion.exit,value=>updateMotion('exit',value),transitions)
    ];
    for(const [key,label] of [['start','Start (s)'],['inTime','Entrance duration (s)'],['end','End (s)'],['outTime','Exit duration (s)']]){
      const input=timingField(label,'number',motion[key]??'',value=>{
        if(value===''&&key!=='end')return;
        updateMotion(key,value===''?null:Math.max(0,Math.min(card.duration,Number(value))));
      });
      input.min=0;input.max=card.duration;input.step=.1;
      if(key==='end')input.placeholder='End of card';
      custom.push(input);
    }
    for(const input of custom)input.disabled=mode.value!=='custom';
    const scrub=timingField('Preview card time','range',previewTime,value=>{
      previewTime=Math.min(card.duration-.001,Number(value));
      window.tplSetContextualData(id,{solo:index});
      step(stage,previewTime,current());
      drawSelection();
    });
    scrub.min=0;scrub.max=card.duration;scrub.step=.01;scrub.value=previewTime;
    function close(){
      panel.dismiss();
      const host=document.getElementById('tpl-modal-dynamic-controls');
      if(host){active=index;inspector(host,current());}
    }
    panel.onkeydown=event=>{
      event.stopPropagation();
      if(event.key==='Escape'){
        event.preventDefault();
        close();
      }
    };
    section.prepend(panel);
    if(dockWidth)dock?.style.setProperty('--trailer-dock-width',dockWidth);
    if(floatingBounds)toggleFloating(floatingBounds);
    window.tplSetContextualData(id,{solo:index});
    step(stage,previewTime,current());
    drawSelection();
    selection.ondblclick=()=>{
      if(!text||selection.firstChild)return;
      const inline=document.createElement('input');
      inline.type='text';inline.value=text.value;
      inline.setAttribute('aria-label','Edit selected title on preview');
      inline.oninput=()=>{
        text.value=inline.value;
        text.dispatchEvent(new Event('input'));
      };
      inline.onblur=()=>{
        groupedInput=null;
        inline.remove();
      };
      inline.onkeydown=event=>{
        event.stopPropagation();
        if(event.key==='Enter'||event.key==='Escape'){
          event.preventDefault();
          inline.blur();
        }
      };
      selection.append(inline);
      inline.focus();
      inline.select();
    };
    if(text&&!text.closest('[hidden]')){text.focus();text.select();}
  }
  let active=0;
  function inspector(host,data){
    const sequence=cards(data);
    const commit=patch=>{
      window.tplSetContextualData(id,patch);
      step(document.getElementById('tpl-modal-preview-stage'),.7,window.tplGetContextualData(id));
    };
    const mounted=host.closest('.vector-export-modal')?.querySelector('[data-trailer-inspector]');
    const section=mounted||document.createElement('section');
    if(section.dataset.trailerTemplate!==id){
      section.querySelector('[data-trailer-inline]')?.dismiss?.();
      document.querySelector('#modal-top-template-customizer > [data-trailer-inline]')?.dismiss?.();
      section.dataset.trailerTemplate=id;
    }
    section.className='rg-inspector-section motion-effect-controls';
    section.dataset.trailerInspector='';
    section.dataset.rmPreserve='true';
    const stage=document.getElementById('tpl-modal-preview-stage');
    openEditors.get(stage)?.dismiss();
    section.replaceChildren();
    if(stage){
      const history=document.createElement('div');
      history.className='trailer-layer-commands';
      historyButtons(stage,history,()=>{
        const updated=window.tplGetContextualData(id);
        step(stage,1.3,updated);
        inspector(host,updated);
      });
      section.append(history);
    }
    if(!mounted)host.replaceChildren(section);
    function field(name,input,parent=section){
      const label=document.createElement('label');label.className='rg-field-group';
      const caption=document.createElement('span');caption.className='rg-field-label';caption.textContent=name;
      label.append(caption,input);parent.append(label);
    }
    const colors=document.createElement('div');
    colors.style.cssText='position:sticky;top:0;z-index:3;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:8px;background:#151520;border-radius:8px';
    section.style.overflow='visible';
    section.append(colors);
    for(const [key,label] of [['ink','Title color'],['tint','Background tint']]){
      const input=document.createElement('input');
      input.type='color';
      input.value=sequence[active][key];
      input.style.cssText='width:100%;height:32px;cursor:pointer';
      input.oninput=()=>update(key,input.value);
      field(label,input,colors);
    }
    const select=document.createElement('select');
    select.className='rg-select';
    sequence.forEach((card,i)=>select.add(new Option((i+1)+'. '+card.title,i)));
    select.setAttribute('aria-label','Title card');
    select.value=active;
    select.onchange=()=>{active=Number(select.value);commit({solo:active});inspector(host,window.tplGetContextualData(id));};
    field('Title card',select);
    for(const [key,label] of [['kicker','Edit small title'],['title','Edit main title'],['footer','Edit bottom line']]){
      const button=document.createElement('button');
      button.type='button';button.className='rg-select';button.textContent=label;
      button.onclick=()=>editLayer(document.getElementById('tpl-modal-preview-stage'),active,key);
      section.append(button);
    }
    function addLayer(layer,index){
      const next=cards(window.tplGetContextualData(id));
      const layers=[...(next[index].layers||[]),layer];
      next[index].layers=layers;
      const stage=document.getElementById('tpl-modal-preview-stage');
      if(stage)changeCards(stage,next,index);
      else commit({cards:next,solo:index});
      editLayer(document.getElementById('tpl-modal-preview-stage'),index,layers.length-1);
    }
    const addText=document.createElement('button');
    addText.type='button';addText.className='rg-select';addText.textContent='Add text';
    addText.onclick=()=>addLayer({text:'New text',font:'Modern sans',material:'plain',spacing:0,x:.5,y:.73,size:.05},active);
    section.append(addText);
    const logo=document.createElement('input');
    logo.type='file';logo.accept='image/*';
    logo.onchange=()=>{
      if(!logo.files[0]?.type.startsWith('image/'))return;
      const index=active;
      const reader=new FileReader();
      reader.onload=async ()=>{
        const image=new Image();
        image.src=reader.result;
        try { await image.decode(); } catch { return; }
        media.set(reader.result,image);
        addLayer({src:reader.result,x:.8,y:.23,size:.15},index);
      };
      reader.readAsDataURL(logo.files[0]);
    };
    field('Add logo',logo);
    for(const [index,layer] of (sequence[active].layers||[]).entries()){
      const button=document.createElement('button');
      button.type='button';button.className='rg-select';
      button.textContent=layer.src?'Edit logo':'Edit '+(layer.text||'text');
      button.onclick=()=>editLayer(document.getElementById('tpl-modal-preview-stage'),active,index);
      section.append(button);
    }

    const hint=document.createElement('p');
    hint.textContent='Enable editing, then click a title in the preview to type.';
    section.append(hint);
    const play=document.createElement('button');
    play.type='button';play.className='rg-select';play.textContent='Preview full sequence';
    play.onclick=()=>{
      commit({solo:null});
      if(window.topCustomizerState){
        window.topCustomizerState.currentTime=0;
        window.topCustomizerState.isPlaying=true;
      }
    };section.append(play);
    function update(key,value){
      const next=cards(window.tplGetContextualData(id));
      next[active][key]=value;
      commit({cards:next,solo:active});
      if(key==='title')select.options[active].textContent=(active+1)+'. '+value;
    }
    for(const [key,label,type,min,max,increment] of [
      ['kicker','Small title','text'],['title','Main title','text'],['footer','Bottom line','text'],
      ...(isEmber?[
        ['flareColor','Flare color','color'],['flarePower','Flare brightness','range',0,1,.01],
        ['beamColor','Light streak color','color'],['beamPower','Light streak brightness','range',0,1,.01],
        ['flareX','Flare horizontal position','range',0,1,.01],['flareY','Flare vertical position','range',0,1,.01],
        ['flareSpeed','Flare movement speed','range',0,3,.01],
        ['sparkColor','Spark color','color'],['sparks','Spark count','range',0,120,1],
        ['sparkSpeed','Spark drift speed','range',0,3,.01],['sparkTrail','Spark trail length','range',0,1,.01],
        ['revealTime','Reveal duration (seconds)','range',0,2,.01],
        ['revealWarp','Reveal distortion','range',0,1,.01],['revealFlash','Opening flash','range',0,1,.01],
        ['emberBurst','Opening ember burst','range',0,1,.01],
        ['bevelDepth','Metal bevel depth','range',0,1,.01],['smoke','Haze density','range',0,1,.01]
      ]:[]),
      ['animateTint','Animate background tint','checkbox'],['tintEnd','Second tint','color'],['tintSpeed','Tint animation speed','range',0,2,.01],['material','Letter material','select',Object.entries(finishes)],['backgroundStyle','Background texture','select',[
        ...(isEmber?[['ember-flare','Ember flare']]:[]),['cinematic-haze','Cinematic haze'],['smoke','Soft smoke'],['studio-light','Studio beams'],['deep-space','Deep space'],['solid','Flat color']
      ]],['size','Title size','range',.02,.16,.002],
      ['spacing','Letter spacing','range',0,.45,.01],['texture','Letter material texture','range',0,1,.01],
      ['shimmer','Reflection intensity','range',0,1,.01],['shimmerSpeed','Reflection speed','range',0,3,.05],
      ['shimmerDirection','Reflection angle','range',-75,75,1],['grain','Film grain amount','range',0,1,.01],
      ['backgroundMotion','Background motion','range',0,2,.01],['light','Atmosphere lighting','range',0,1,.01],['vignette','Vignette','range',0,1,.01],
      ['zoom','Entrance zoom','range',0,7,.05],['duration','Card duration (seconds)','number',1,20,.1]
    ]){
      if(type==='select'){
        const group=document.createElement('fieldset');
        const heading=document.createElement('legend');heading.textContent=label;group.append(heading);
        group.setAttribute('aria-label',label);
        group.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:8px;border:1px solid #363344;border-radius:8px';
        for(const [value,optionLabel] of min){
          const button=document.createElement('button');button.type='button';button.className='rg-select';
          button.setAttribute('aria-pressed',String(sequence[active][key]===value));
          button.style.borderColor=sequence[active][key]===value?'#a877ff':'';
          const preview=document.createElement('canvas');preview.width=128;preview.height=72;
          preview.style.cssText='display:block;width:100%;height:auto;border-radius:4px';
          const sample={...sequence[active],[key]:value,media:'',zoom:0,kicker:'',footer:'',title:key==='material'?'Aa':''};
          draw(preview.getContext('2d'),128,72,{cards:[sample],solo:0},1.25);
          button.append(preview,optionLabel);
          button.onclick=()=>{
            if(key==='backgroundStyle')update('media','');
            update(key,value);
            for(const sibling of group.querySelectorAll('button')){
              sibling.setAttribute('aria-pressed',String(sibling===button));
              sibling.style.borderColor=sibling===button?'#a877ff':'';
            }
          };
          group.append(button);
        }
        section.append(group);
        continue;
      }
      const input=document.createElement('input');
      input.className='rg-input';input.type=type;
      input.setAttribute('aria-label',label);
      if(type==='checkbox')input.checked=sequence[active][key];
      input.value=sequence[active][key];
      if(min!=null){input.min=min;input.max=max;input.step=increment;}
      input.addEventListener(type==='number'||type==='checkbox'?'change':'input',()=>{
        const value=type==='checkbox'?input.checked:min==null?input.value:Math.max(min,Math.min(max,Number(input.value)||min));
        update(key,value);
      });
      field(label,input);
    }
    const file=document.createElement('input');file.type='file';file.accept='image/*';
    file.onchange=()=>{
      const image=file.files[0];if(!image)return;
      const reader=new FileReader();const index=active;
      reader.onload=()=>{
        if(index!==active)return;
        update('media',reader.result);
      };
      reader.readAsDataURL(image);
    };
    field('Replace background image',file);
    const reset=document.createElement('button');
    reset.type='button';reset.className='rg-select';reset.textContent='Use atmospheric background';reset.onclick=()=>update('media','');
    section.append(reset);
  }
  return {step,draw,inspector,duration};
  }
  const editors=new Map([
    ['cinematic-trailer-titles',createEditor('cinematic-trailer-titles',false)],
    ['ember-flare-titles',createEditor('ember-flare-titles',true)]
  ]);
  if(window.PhotoCycle)editors.set('photo-cycle',window.PhotoCycle);
  window.TrailerTitles={
    has:id=>editors.has(id),
    get:id=>editors.get(id)||editors.get('cinematic-trailer-titles'),
    draw:(ctx,w,h,data,time,span)=>(editors.get(data?.trailerPreset)||editors.get('cinematic-trailer-titles'))
      .draw(ctx,w,h,data,time,span)
  };
})();
