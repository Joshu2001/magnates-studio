(() => {
  const id = 'cinematic-trailer-titles';
  const defaults = [
    ['CINEMATIC','TRAILER','Design by Nextmotion | © All rights reserved',6,4.6,.75], ['CREATED BY','NEXTMOTION','',4,.22,.65],
    ['FILM BY','NM GROUP','',4,.12,.48], ['NO PLUGINS','REQUIRED','',4,.28,.72],
    ['EASY','TO EDIT','',3,.10,.38], ['MUSIC BY','SILVERSUN','',5,.21,.84],
    ['GREAT','HISTORY','',4,.15,.50], ['','NEXT','MOTION',4,.35,.30],
    ['','19 SEPTEMBER','IN THE CINEMA',4,0,.08]
  ].map(([kicker,title,footer,duration,zoom,texture],i)=>({
    kicker,title,footer,duration,zoom,texture,spacing:i===7?.03:i===8?.12:.32,
    size:i===8?.043:i===7?.075:.074,tint:i===8?'#08080a':'#17607e',ink:'#e3e8f2',media:'',
    material:'polished-steel',backgroundStyle:'cinematic-haze',backgroundMotion:.35,shimmer:i===8?.12:.8,shimmerSpeed:1,shimmerDirection:22,grain:.72,light:.75,vignette:.78
  }));
  const cards = data => defaults.map((card,i)=>({...card,...data?.cards?.[i]}));
  const duration = data => cards(data).reduce((sum,card)=>sum+card.duration,0);
  const media = new Map();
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
  function background(ctx,w,h,card,t) {
    ctx.fillStyle='#040509'; ctx.fillRect(0,0,w,h);
    if(card.media && !media.has(card.media)){
      const image = new Image(); image.src=card.media; media.set(card.media,image);
    }
    const image=media.get(card.media);
    if(image?.naturalWidth){
      const scale=Math.max(w/image.width,h/image.height);
      ctx.drawImage(image,(w-image.width*scale)/2,(h-image.height*scale)/2,image.width*scale,image.height*scale);
    }
    ctx.save();
    const style=card.backgroundStyle||'cinematic-haze';
    if(style==='solid'){
      ctx.fillStyle=card.tint;ctx.fillRect(0,0,w,h);
    } else if(style==='deep-space') {
      ctx.fillStyle='#03050a';ctx.fillRect(0,0,w,h);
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
        glow.addColorStop(0,card.tint+strength);glow.addColorStop(.48,card.tint+'30');glow.addColorStop(1,card.tint+'00');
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
  function draw(ctx,w,h,data,time,span=duration(data)){
    const sequence=cards(data);
    let t=Math.max(0,Math.min(duration(data)-.001,time*duration(data)/Math.max(.01,span)));
    let index=0;
    if(Number.isInteger(data?.solo)){index=data.solo;t%=sequence[index]?.duration||1;}
    else while(index<sequence.length-1 && t>=sequence[index].duration){t-=sequence[index++].duration;}
    const card=sequence[index];
    ctx.save();
    background(ctx,w,h,card,t);
    ctx.globalAlpha=Math.min(1,(card.duration-t)/.65,Math.max(0,(t-.28)*3.2));
    ctx.fillStyle=card.ink;
    // The reference opens on oversized cropped letterforms, then eases them
    // back into the centered title over roughly 1.4 seconds.
    const zoom=1+card.zoom*Math.exp(-1.8*Math.max(0,t-.08)), size=h*card.size*zoom*1.75;
    if(card.kicker){
      ctx.save();ctx.globalAlpha*=Math.min(1,Math.max(0,(t-.72)*2.8));
      line(ctx,card.kicker,w/2,h*.447,h*.037,w*.002,w*.9,400);ctx.restore();
    }
    const baseline=h*.57;
    ctx.save();
    ctx.translate(w/2,baseline);
    ctx.scale(.57,1);
    ctx.font='700 '+size+'px "Barlow Condensed","Liberation Sans Narrow","Arial Narrow",sans-serif';
    ctx.letterSpacing=size*card.spacing+'px';
    ctx.textAlign='center';
    ctx.lineJoin='round';
    const titleWidth=w*.93/.57;
    const bevel=Math.max(.8,size*.028);
    ctx.shadowColor='#000b';ctx.shadowBlur=size*.17;ctx.shadowOffsetY=size*.07;
    ctx.strokeStyle='#172338';ctx.lineWidth=bevel*2.7;
    ctx.strokeText(card.title,0,bevel,titleWidth);
    ctx.shadowColor='transparent';
    const material=card.material||'polished-steel';
    const palettes={
      'polished-steel':['#ffffff','#68788e','#f2f6ff'], 'brushed-steel':['#dce3ec','#718198','#c5d1df'],
      'blue-titanium':['#e4f5ff','#527fa4','#c5e6ff'], 'warm-gold':['#fff1c2','#9d7131','#ffe2a0'],
      'frosted-glass':['#f4fbff','#91b8c9','#d7f5ff'], 'black-chrome':['#cbd1df','#303747','#9ba8bc']
    };
    const palette=palettes[material]||palettes['polished-steel'];
    const rim=ctx.createLinearGradient(0,-size*.72,0,0);
    rim.addColorStop(0,palette[0]);rim.addColorStop(.48,palette[1]);rim.addColorStop(1,palette[2]);
    ctx.strokeStyle=rim;ctx.lineWidth=bevel*1.45;
    ctx.strokeText(card.title,0,0,titleWidth);
    const face=ctx.createLinearGradient(0,-size*.76,0,0);
    const dark=material==='warm-gold'?'#55421d':material==='blue-titanium'?'#203e58':material==='frosted-glass'?'#7996a5':material==='black-chrome'?'#11151d':'#24344e';
    const light=material==='warm-gold'?'#fff2c7':material==='blue-titanium'?'#e2f5ff':material==='frosted-glass'?'#ffffff':material==='black-chrome'?'#9da8bb':'#e8edf7';
    face.addColorStop(0,'color-mix(in srgb, '+card.ink+', '+light+' '+Math.round(card.texture*72)+'%)');
    face.addColorStop(.18,'color-mix(in srgb, '+card.ink+', '+dark+' '+Math.round(card.texture*62)+'%)');
    face.addColorStop(.37,'color-mix(in srgb, '+card.ink+', '+light+' '+Math.round(card.texture*22)+'%)');
    face.addColorStop(.49,'color-mix(in srgb, '+card.ink+', '+dark+' '+Math.round(card.texture*72)+'%)');
    face.addColorStop(.61,'color-mix(in srgb, '+card.ink+', '+light+' '+Math.round(card.texture*48)+'%)');
    face.addColorStop(1,'color-mix(in srgb, '+card.ink+', '+dark+' '+Math.round(card.texture*56)+'%)');
    ctx.fillStyle=face;
    ctx.fillText(card.title,0,0,titleWidth);
    if(material==='brushed-steel'||material==='frosted-glass'){
      ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=card.texture*.25;
      ctx.beginPath();ctx.rect(-titleWidth/2,-size*.8,titleWidth,size);ctx.clip();
      for(let i=0;i<38;i++){
        const y=-size*.76+(i/38)*size*.74;
        ctx.strokeStyle=i%3===0?'#ffffff':'#13233a';ctx.lineWidth=i%4===0?1.1:.45;
        ctx.beginPath();ctx.moveTo(-titleWidth/2,y);ctx.lineTo(titleWidth/2,y);ctx.stroke();
      }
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
    ctx.fillStyle=card.ink;
    if(card.footer)line(ctx,card.footer,w/2,h*.94,h*.014,w*.001,w*.9,400);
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
    draw(canvas.getContext('2d'),canvas.width,canvas.height,data,time,span);
  }
  let active=0;
  function inspector(host,data){
    const sequence=cards(data);
    const commit=patch=>{
      window.tplSetContextualData(id,patch);
      step(document.getElementById('tpl-modal-preview-stage'),.7,window.tplGetContextualData(id));
    };
    const section=document.createElement('section');
    section.className='rg-inspector-section';
    host.replaceChildren(section);
    function field(name,input){
      const label=document.createElement('label');label.className='rg-field-group';
      label.append(name,input);section.append(label);
    }
    const select=document.createElement('select');
    select.className='rg-select';
    sequence.forEach((card,i)=>select.add(new Option((i+1)+'. '+card.title,i)));
    select.value=active;
    select.onchange=()=>{active=Number(select.value);commit({solo:active});inspector(host,window.tplGetContextualData(id));};
    field('Title card',select);
    const play=document.createElement('button');
    play.type='button';play.className='rg-select';play.textContent='Preview full sequence';
    play.onclick=()=>commit({solo:null});section.append(play);
    function update(key,value){
      const next=cards(window.tplGetContextualData(id));
      next[active][key]=value;
      commit({cards:next,solo:active});
      if(key==='title')select.options[active].textContent=(active+1)+'. '+value;
    }
    for(const [key,label,type,min,max,increment] of [
      ['kicker','Small title','text'],['title','Main title','text'],['footer','Bottom line','text'],
      ['ink','Text color','color'],['tint','Atmosphere color','color'],['material','Letter material','select',[
        ['polished-steel','Polished steel'],['brushed-steel','Brushed steel'],['blue-titanium','Blue titanium'],['warm-gold','Warm gold'],['frosted-glass','Frosted glass'],['black-chrome','Black chrome']
      ]],['backgroundStyle','Background texture','select',[
        ['cinematic-haze','Cinematic haze'],['smoke','Soft smoke'],['studio-light','Studio beams'],['deep-space','Deep space'],['solid','Flat color']
      ]],['size','Title size','range',.02,.16,.002],
      ['spacing','Letter spacing','range',0,.45,.01],['texture','Letter material texture','range',0,1,.01],
      ['shimmer','Reflection intensity','range',0,1,.01],['shimmerSpeed','Reflection speed','range',0,3,.05],
      ['shimmerDirection','Reflection angle','range',-75,75,1],['grain','Film grain amount','range',0,1,.01],
      ['backgroundMotion','Background motion','range',0,2,.01],['light','Atmosphere lighting','range',0,1,.01],['vignette','Vignette','range',0,1,.01],
      ['zoom','Entrance zoom','range',0,7,.05],['duration','Card duration (seconds)','number',1,20,.1]
    ]){
      const input=document.createElement(type==='select'?'select':'input');
      input.className='rg-input';if(type==='select')min.forEach(([value,optionLabel])=>input.add(new Option(optionLabel,value)));
      else input.type=type;
      input.value=sequence[active][key];
      if(type!=='select'&&min!=null){input.min=min;input.max=max;input.step=increment;}
      input.addEventListener(type==='number'||type==='select'?'change':'input',()=>{
        const value=type==='select'?input.value:min==null?input.value:Math.max(min,Math.min(max,Number(input.value)||min));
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
