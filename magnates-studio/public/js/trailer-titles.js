(() => {
  const scriptUrl=document.currentScript?.src;
  const bundledFonts=[['Caveat','caveat.ttf'],['Great Vibes','great-vibes.ttf']];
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
  const id = 'cinematic-trailer-titles';
  const defaults = [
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
  function background(ctx,w,h,card,t) {
    ctx.fillStyle='#040509'; ctx.fillRect(0,0,w,h);
    if(card.media && !media.has(card.media)){
      const image = new Image(); image.src=card.media; media.set(card.media,image);
    }
    const image=media.get(card.media);
    if(image?.naturalWidth){
      const scale=Math.max(w/image.width,h/image.height);
      ctx.drawImage(image,(w-image.width*scale)/2,(h-image.height*scale)/2,image.width*scale,image.height*scale);
      return;
    }
    ctx.save();
    const style=card.backgroundStyle||'cinematic-haze';
    const tint=card.animateTint ? mixColor(card.tint,card.tintEnd,(1-Math.cos(t*card.tintSpeed*Math.PI))/2) : card.tint;
    if(style==='solid'){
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
    if(style!=='solid'&&style!=='deep-space'){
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
    plain:'Plain text', outline:'Outline', 'polished-steel':'Silver chrome',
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
    const zoom=1+(card.motion?0:card.zoom)*(.78*Math.exp(-23*entrance)+.22*Math.exp(-1.7*entrance));
    const size=card.size*1.75;
    const baseline=index>=7?.53:.57;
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
    const titleWidth=w*.87/compression;
    if(card.material==='plain'||card.material==='outline'){
      ctx.fillStyle=ctx.strokeStyle=card.ink;
      ctx.lineWidth=Math.max(1,size*.025);
      if(card.material==='plain')ctx.fillText(card.title,0,0,titleWidth);
      else ctx.strokeText(card.title,0,0,titleWidth);
      ctx.restore();
      return;
    }
    const bevel=Math.max(.8,size*.028);
    ctx.shadowColor='#000b';ctx.shadowBlur=size*.17;ctx.shadowOffsetY=size*.07;
    ctx.strokeStyle='#172338';ctx.lineWidth=bevel*2.7;
    ctx.strokeText(card.title,0,bevel,titleWidth);
    ctx.shadowColor='transparent';
    const material=card.material||'polished-steel';
    const palettes={
      'polished-steel':['#ffffff','#68788e','#f2f6ff'], 'brushed-steel':['#dce3ec','#718198','#c5d1df'],
      'blue-titanium':['#e4f5ff','#527fa4','#c5e6ff'], 'warm-gold':['#fff1c2','#9d7131','#ffe2a0'],
      'ice-chrome':['#efffff','#4795ac','#abecff'], 'cobalt-chrome':['#ebf7ff','#2958b3','#75bfff'],
      'indigo-chrome':['#eae9ff','#333178','#a29aff'],
      'frosted-glass':['#f4fbff','#91b8c9','#d7f5ff'], 'black-chrome':['#cbd1df','#303747','#9ba8bc']
    };
    const palette=palettes[material]||palettes['polished-steel'];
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
    ctx.fillStyle=face;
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
    const alpha=Math.min(1,(card.duration-t)/.65,Math.max(0,(t-(cropEntrance?.24:0))*(cropEntrance?25:4)));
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
    animate(card.motion,w/2,baseline-size*.35,alpha,zoom,
      ()=>paintText(ctx,w,card,w/2,baseline,size,1,t));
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
    if(!canvas){
      stage.replaceChildren();
      canvas=document.createElement('canvas');
      canvas.dataset.trailerTitles='';
      canvas.width=1280;canvas.height=720;
      canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain';
      stage.append(canvas);
    }
    canvas.onclick=event=>{
      if(document.getElementById('btn-toggle-3d-interactive-mode')?.getAttribute('aria-pressed')!=='true' &&
         !window.topCustomizerState?.is3DMode)return;
      if(stage.querySelector('[data-trailer-inline][data-placing]'))return;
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
  function editLayer(stage,index,key){
    if(!stage)return;
    stage.querySelector('[data-trailer-inline]')?.dismiss?.();
    const current=()=>window.tplGetContextualData(id);
    const card=cards(current())[index];
    const extra=Number.isInteger(key);
    const layer=extra?card.layers[key]:textStyle(card,key);
    if(window.topCustomizerState)window.topCustomizerState.isPlaying=false;
    const panel=document.createElement('div');
    panel.dataset.trailerInline='';
    const placement=new AbortController();
    panel.dismiss=()=>{placement.abort();panel.remove();};
    panel.style.cssText='position:absolute;z-index:20;left:5%;right:5%;bottom:6%;padding:10px;background:#151520;border:1px solid #51446d;border-radius:8px;display:flex;flex-wrap:wrap;gap:8px;max-height:55%;overflow:auto';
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
      window.tplSetContextualData(id,{cards:next,solo:index});
      step(stage,previewTime,current());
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
      input.oninput=()=>change(input.value);
      wrapper.append(label,input);
      panel.append(wrapper);
      return input;
    }
    function number(label,key,value,min,max,increment){
      const input=field(label,'number',value,v=>{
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
      field('Color','color',layer.ink||card.ink,value=>apply({ink:value}));
      field('Weight','',layer.weight||700,value=>apply({weight:Number(value)}),{400:'Regular',700:'Bold'});
      field('Slant','',layer.italic?'italic':'normal',value=>apply({italic:value==='italic'}),{normal:'Upright',italic:'Italic'});
      number('Tracking','spacing',(layer.spacing??card.spacing)*100,-5,60,1);
    }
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
      panel.append(move);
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
          window.tplSetContextualData(id,{cards:next,solo:index});
          step(stage,previewTime,current());
          editLayer(stage,index,destination);
        };
        panel.append(reorder);
      }
      const remove=document.createElement('button');
      remove.type='button';remove.textContent='Remove layer';
      remove.onclick=()=>{
        const next=cards(current());
        next[index].layers=next[index].layers.filter((_,i)=>i!==key);
        window.tplSetContextualData(id,{cards:next,solo:index});
        close();
        step(stage,1.3,current());
      };
      panel.append(remove);
    }
    let motion=layer.motion??{enter:'fade',exit:'fade',start:0,end:null,inTime:.4,outTime:.4};
    const timing=document.createElement('fieldset');
    timing.style.cssText='display:flex;flex-wrap:wrap;gap:8px;width:100%;border:1px solid #51446d';
    const legend=document.createElement('legend');
    legend.textContent='Layer motion';
    timing.append(legend);
    panel.append(timing);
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
    });
    scrub.min=0;scrub.max=card.duration;scrub.step=.01;scrub.value=previewTime;
    function close(){
      panel.dismiss();
      const host=document.getElementById('tpl-modal-dynamic-controls');
      if(host){active=index;inspector(host,current());}
    }
    const done=document.createElement('button');
    done.type='button';done.textContent='Done';done.onclick=close;
    panel.append(done);
    panel.onkeydown=event=>{
      event.stopPropagation();
      if(event.key==='Escape'||(event.key==='Enter'&&event.target===text)){
        event.preventDefault();
        close();
      }
    };
    stage.append(panel);
    if(text){text.focus();text.select();}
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
    section.className='rg-inspector-section motion-effect-controls';
    section.dataset.trailerInspector='';
    section.dataset.rmPreserve='true';
    section.replaceChildren();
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
      commit({cards:next,solo:index});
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
      ['animateTint','Animate background tint','checkbox'],['tintEnd','Second tint','color'],['tintSpeed','Tint animation speed','range',0,2,.01],['material','Letter material','select',Object.entries(finishes)],['backgroundStyle','Background texture','select',[
        ['cinematic-haze','Cinematic haze'],['smoke','Soft smoke'],['studio-light','Studio beams'],['deep-space','Deep space'],['solid','Flat color']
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
  window.TrailerTitles={step,draw,inspector,duration};
})();
