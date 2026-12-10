(() => {
  const id = 'photo-cycle';
  const length = 5.6;
  const root = new URL('../assets/photo-cycle/', document.currentScript.src);
  const presets = {
    messi: ['Lionel Messi', 'messi.webp'],
    ronaldo: ['Cristiano Ronaldo', 'ronaldo.webp'],
    actor: ['Actor in a waistcoat', 'actor.webp']
  };
  const defaults = {
    subject:'messi', lead:'this is one of the most', title:'iconic photos', punch:'OF ALL TIME',
    monochrome:true, focusX:.5, focusY:.38, zoom:1, glitch:.65, flash:.45,
    tileOffset:1, cardWidth:.34, cardAspect:1.4, leadSize:.036, titleSize:.078, punchSize:.07
  };
  const media = new Map();
  const clamp = (x,min=0,max=1) => Math.max(min,Math.min(max,x));
  const ease = x => 1-(1-clamp(x))**3;
  const mix = (a,b,t) => a+(b-a)*t;
  function getMedia(config) {
    const custom = config.subject==='custom' && config.custom;
    const url = custom?.url || new URL((presets[config.subject]||presets.messi)[1],root).href;
    if(!media.has(url)){
      const node = custom?.kind==='video'?document.createElement('video'):new Image();
      if(node.tagName==='VIDEO'){
        node.muted=true;
        node.playsInline=true;
        node.preload='auto';
      }
      node.src=url;
      media.set(url,node);
    }
    return media.get(url);
  }
  function cover(ctx,source,x,y,w,h,config) {
    const sw=source.videoWidth||source.naturalWidth, sh=source.videoHeight||source.naturalHeight;
    if(!sw||!sh||(source.tagName==='VIDEO'&&source.readyState<2))return;
    const scale=Math.max(w/sw,h/sh)*config.zoom;
    const iw=w/scale, ih=h/scale;
    ctx.drawImage(source,(sw-iw)*config.focusX,(sh-ih)*config.focusY,iw,ih,x,y,w,h);
  }
  function draw(ctx,w,h,data,seconds,span=length){
    const config={...defaults,...data};
    const t=clamp(seconds/Math.max(.01,span))*length;
    const source=getMedia(config);
    if(source.tagName==='VIDEO'&&Number.isFinite(source.duration)&&source.duration>0&&!source.seeking){
      const target=Math.min(Math.max(0,source.duration-.035),t%source.duration);
      if(Math.abs(source.currentTime-target)>.035)source.currentTime=target;
    }
    const portrait=w/h<1;
    ctx.save();
    ctx.fillStyle='#101014';
    ctx.fillRect(0,0,w,h);
    const mono=config.monochrome?'grayscale(1) ':'';
    ctx.filter=mono+'blur('+Math.max(7,h*.025)+'px) brightness(.40)';
    cover(ctx,source,-.06*w,-.06*h,1.12*w,1.12*h,config);
    ctx.filter='none';
    const wash=ctx.createLinearGradient(0,0,w,h);
    wash.addColorStop(0,'#0b0c1010');wash.addColorStop(1,'#07070bd9');
    ctx.fillStyle=wash;
    ctx.fillRect(0,0,w,h);

    const contract=ease((t-1.82)/.46);
    const split=ease((t-3.15)/.54);
    const reset=ease((t-5.22)/.38);
    const fullW=portrait?w:w*.56;
    const fullH=h;
    const cardW=Math.min(w*(portrait?.73:config.cardWidth),h*.67*config.cardAspect);
    const cardH=cardW/config.cardAspect;
    const imgW=mix(fullW,cardW,contract), imgH=mix(fullH,cardH,contract);
    const centerX=mix(portrait?w*.5:fullW*.50,portrait?w*.5:w*.30,contract);
    const centerY=mix(h*.5,h*(portrait?.61:.58),contract);
    const left=centerX-imgW/2, top=centerY-imgH/2;
    const gw=imgW/3, gh=imgH/3;
    ctx.filter=mono.trim()||'none';
    for(let index=0;index<9;index++){
      const column=index%3, row=Math.floor(index/3);
      const enter=ease((t-.18-((index*5)%9)*.135)/.48);
      const shift=(1-enter)*config.tileOffset*(column===1?-.65:column-1);
      const dx=(column-1)*w*.34*split;
      const dy=(row-1)*h*.37*split;
      const x=left+column*gw, y=top+row*gh;
      ctx.save();
      ctx.globalAlpha=enter*(1-reset);
      ctx.translate(x+gw/2+dx+shift*gw,y+gh/2+dy+(1-enter)*(row-1)*gh*.7);
      ctx.rotate(split*((index%5)-2)*.21);
      ctx.beginPath();
      if(split>.001){
        ctx.moveTo(-gw/2,-gh/2);
        ctx.lineTo(gw/2,-gh/2+split*gh*((index%3)*.13));
        ctx.lineTo(gw/2-split*gw*.12,gh/2);
        ctx.lineTo(-gw/2,gh/2-split*gh*.25);
        ctx.closePath();
      }else{
        ctx.rect(-gw/2,-gh/2,gw-.7,gh-.7);
      }
      ctx.clip();
      cover(ctx,source,left-x-gw/2,top-y-gh/2,imgW,imgH,config);
      ctx.restore();
    }
    ctx.filter='none';

    const glitch=Math.max(0,1-Math.abs(t-1.97)/.13,1-Math.abs(t-3.34)/.16)*config.glitch;
    const textX=w*(portrait?.5:.59);
    const textY=h*(portrait?.48:.5);
    const words=config.lead.trim().split(/\s+/);
    const lead=words.slice(0,Math.max(1,Math.floor((t+.18)*words.length/1.45))).join(' ');
    const [text,size,weight,opacity]=t<1.76
      ? [lead,config.leadSize,600,ease(t/.24)]
      : t<3.45
        ? [config.title,config.titleSize,800,ease((t-1.76)/.23)]
        : [config.punch,config.punchSize,900,ease((t-3.45)/.26)*(1-reset)];
    ctx.font=weight+' '+Math.max(10,h*size)+'px system-ui,sans-serif';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.shadowColor='#000a';
    ctx.shadowBlur=h*.012;
    const textWidth=w*(portrait?.94:.74);
    if(glitch>0){
      ctx.globalAlpha=glitch*.62;
      ctx.fillStyle='#23dfff';
      ctx.fillText(text,textX-h*.012*glitch,textY,textWidth);
      ctx.fillStyle='#ff4935';
      ctx.fillText(text,textX+h*.012*glitch,textY+h*.003,textWidth);
    }
    ctx.globalAlpha=opacity;
    ctx.fillStyle='#fff';
    ctx.fillText(text,textX,textY,textWidth);
    ctx.shadowBlur=0;
    const flash=Math.max(0,1-Math.abs(t-3.35)/.15,1-Math.abs(t-5.37)/.18)*config.flash;
    if(flash>0){
      ctx.globalAlpha=flash*.58;
      ctx.fillStyle='#f5f4ff';
      ctx.fillRect(0,0,w,h);
    }
    ctx.restore();
  }
  function step(stage,time,data,span){
    if(!stage)return;
    let canvas=stage.querySelector('[data-photo-cycle]');
    if(!canvas){
      canvas=document.createElement('canvas');
      canvas.dataset.photoCycle='';
      canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain';
      stage.replaceChildren(canvas);
    }
    const aspect=stage.getBoundingClientRect();
    const ratio=aspect.height&&aspect.width?clamp(aspect.width/aspect.height,.5625,1.7778):16/9;
    const width=ratio>=1?1280:Math.round(720*ratio);
    const height=Math.round(width/ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const redraw=()=>draw(canvas.getContext('2d'),canvas.width,canvas.height,data,time,span);
    canvas.photoCycleRedraw=redraw;
    const source=getMedia({...defaults,...data});
    if(canvas.photoCycleSource!==source){
      canvas.photoCycleListeners?.abort();
      canvas.photoCycleSource=source;
      canvas.photoCycleListeners=new AbortController();
      for(const name of ['load','loadeddata','seeked']){
        source.addEventListener(name,()=>{
          if(canvas.isConnected&&canvas.photoCycleSource===source)canvas.photoCycleRedraw();
        },{signal:canvas.photoCycleListeners.signal});
      }
    }
    redraw();
  }

  function inspector(host,data){
    const config={...defaults,...data};
    const section=document.createElement('section');
    section.className='rg-inspector-section motion-effect-controls';
    section.dataset.rmPreserve='true';
    section.dataset.photoCycleInspector='';
    const old=host.closest('.vector-export-modal')?.querySelector('[data-photo-cycle-inspector]');
    if(old)old.replaceWith(section);
    else host.replaceChildren(section);
    const patch=changes=>{
      Object.assign(config,changes);
      window.tplSetContextualData(id,changes);
      const time=window.topCustomizerState?.currentTime||1.35;
      step(document.getElementById('tpl-modal-preview-stage'),time,config,length);
    };
    function field(label,input){
      const wrapper=document.createElement('label');
      wrapper.className='rg-field-group';
      const caption=document.createElement('span');
      caption.className='rg-field-label';
      caption.textContent=label;
      wrapper.append(caption,input);
      section.append(wrapper);
    }
    const subject=document.createElement('select');
    subject.className='rg-select';
    for(const [key,[name]] of Object.entries(presets))subject.add(new Option(name,key));
    const custom=new Option(config.custom?.name||'Your media','custom');
    custom.disabled=!config.custom;
    subject.add(custom);
    subject.value=config.subject;
    subject.onchange=()=>patch({subject:subject.value});
    field('Subject',subject);
    const credits=document.createElement('a');
    credits.href=new URL('ATTRIBUTION.md',root).href;
    credits.target='_blank';
    credits.rel='noopener';
    credits.textContent='Portrait credits';
    section.append(credits);

    const upload=document.createElement('input');
    upload.type='file';
    upload.accept='image/*,video/*';
    field('Upload image or video',upload);
    const status=document.createElement('p');
    status.setAttribute('role','status');
    section.append(status);
    let uploadId=0;
    upload.onchange=()=>{
      const file=upload.files[0];
      const request=++uploadId;
      if(!file)return;
      const kind=file.type.split('/')[0];
      if(!['video','image'].includes(kind)||file.size>2*1024*1024){
        status.textContent='Choose a supported image or video up to 2 MB.';
        upload.value='';
        return;
      }
      const reader=new FileReader();
      reader.onload=()=>{
        if(request!==uploadId||!section.isConnected)return;
        const node=kind==='video'?document.createElement('video'):new Image();
        node.onabort=node.onerror=()=>{
          if(request===uploadId)status.textContent='This file could not be decoded.';
        };
        function accept(){
          if(request!==uploadId||!section.isConnected)return;
          patch({custom:{url:reader.result,kind,name:file.name},subject:'custom'});
          custom.disabled=false;
          custom.textContent=file.name;
          subject.value='custom';
          status.textContent='';
        }
        if(kind==='video'){node.muted=true;node.preload='metadata';node.onloadedmetadata=accept;}
        else node.onload=accept;
        node.src=reader.result;
      };
      reader.onerror=()=>{if(request===uploadId)status.textContent='This file could not be read.';};
      status.textContent='Loading media…';
      reader.readAsDataURL(file);
      upload.value='';
    };
    for(const [key,label] of [['lead','Lead'],['title','Title'],['punch','Punch line']]){
      const input=document.createElement('input');
      input.className='rg-input';
      input.type='text';
      input.value=config[key];
      input.oninput=()=>patch({[key]:input.value});
      field(label,input);
    }
    const monochrome=document.createElement('input');
    monochrome.type='checkbox';
    monochrome.checked=config.monochrome;
    monochrome.onchange=()=>patch({monochrome:monochrome.checked});
    field('Monochrome',monochrome);
    for(const [key,label,min,max] of [
      ['focusX','Horizontal focus',0,1],['focusY','Vertical focus',0,1],['zoom','Media zoom',1,2],
      ['cardWidth','Card width',.18,.75],['cardAspect','Card aspect',.75,2.5],
      ['tileOffset','Tile travel',0,2],['glitch','RGB split',0,1],['flash','Flash strength',0,1],
      ['leadSize','Lead size',.02,.12],['titleSize','Title size',.03,.18],['punchSize','Punch size',.03,.18]
    ]){
      const input=document.createElement('input');
      input.type='range';input.min=min;input.max=max;input.step=.002;
      input.value=config[key];
      input.oninput=()=>patch({[key]:Number(input.value)});
      field(label,input);
    }
  }
  window.PhotoCycle={draw,step,inspector,duration:()=>length};
})();
