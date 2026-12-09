(() => {
  const id = 'cinematic-trailer-titles';
  const defaults = [
    ['CINEMATIC','TRAILER','',6,1.5,.75], ['CREATED BY','NEXTMOTION','',4,.22,.65],
    ['FILM BY','NM GROUP','',4,.12,.48], ['NO PLUGINS','REQUIRED','',4,.28,.72],
    ['EASY','TO EDIT','',3,.10,.38], ['MUSIC BY','SILVERSUN','',5,.21,.84],
    ['GREAT','HISTORY','',4,.15,.50], ['','NEXT','MOTION',4,.35,.30],
    ['','19 SEPTEMBER','IN THE CINEMA',4,0,.08]
  ].map(([kicker,title,footer,duration,zoom,texture],i)=>({
    kicker,title,footer,duration,zoom,texture,spacing:i===7?.03:.16,
    size:i===8?.043:i===7?.075:.074,tint:i===8?'#08080a':'#17607e',ink:'#e3e8f2',media:''
  }));
  const cards = data => defaults.map((card,i)=>({...card,...data?.cards?.[i]}));
  const duration = data => cards(data).reduce((sum,card)=>sum+card.duration,0);
  const media = new Map();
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
    for(let i=0;i<5;i++){
      const x=w*(.19+i*.15+Math.sin(t*.7+i)*.025);
      const glow=ctx.createRadialGradient(x,-h*.10,0,x,-h*.10,h*.81);
      glow.addColorStop(0,card.tint+'86');glow.addColorStop(1,card.tint+'00');
      ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    }
    ctx.fillStyle='#bfd4e82c';
    for(let i=0;i<110;i++)ctx.fillRect((i*179+t*9)%w,(i*73-t*6+h)%h,1,1);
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
    ctx.globalAlpha=Math.min(1,(card.duration-t)/.65,t*9+.16);
    ctx.fillStyle=card.ink;
    const zoom=1+card.zoom*Math.exp(-4*t), size=h*card.size*zoom;
    line(ctx,card.kicker,w/2,h*.466,h*.028,w*.002,w*.9,400);
    const steel=ctx.createLinearGradient(0,h*.55-size,0,h*.55);
    for(let i=0;i<=32;i++){
      const strength=(.12+.5*Math.pow(Math.sin(i*7.79+index),6))*card.texture;
      steel.addColorStop(i/32,'color-mix(in srgb, '+card.ink+' '+(100-strength*100)+'%, #0a111a)');
    }
    ctx.fillStyle=steel;
    line(ctx,card.title,w/2,h*.55,size,size*card.spacing,w*.96,700);
    ctx.fillStyle=card.ink;
    line(ctx,card.footer,w/2,h*.60,h*(index===7?.044:.028),w*.004,w*.9,500);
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
      ['ink','Text color','color'],['tint','Atmosphere color','color'],['size','Title size','range',.02,.16,.002],
      ['spacing','Letter spacing','range',0,.45,.01],['texture','Metal texture','range',0,1,.01],
      ['zoom','Entrance zoom','range',0,3,.05],['duration','Card duration (seconds)','number',1,20,.1]
    ]){
      const input=document.createElement('input');
      input.className='rg-input';input.type=type;input.value=sequence[active][key];
      if(min!=null){input.min=min;input.max=max;input.step=increment;}
      input.addEventListener(type==='number'?'change':'input',()=>{
        const value=min==null?input.value:Math.max(min,Math.min(max,Number(input.value)||min));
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
