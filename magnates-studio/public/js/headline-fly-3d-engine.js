/* Regaarder: editable, deterministic flying paper stage (Three r128).
 * One texture per clipping; actual curved surfaces, a perspective camera and spatial lighting.
 * No independent playback clock: preview, seeking and timeline all sample step(t).
 */
(function () {
  'use strict';
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const num = (v, d) => Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : d;
  const ease = t => { t = clamp(t, 0, 1); return t*t*(3-2*t); };
  const rad = n => n * Math.PI / 180;
  const refs = new Map();
  const videos = new Map();
  let fontRevision=0;
  if(document.fonts?.ready)document.fonts.ready.then(()=>{fontRevision++;});
  const states = new WeakMap();
  const mounts = new Set();
  const layouts = [
    [-4.15,2.80,-1.75,18,-30,-26,2.85],[4.35,2.55,-3.60,-18,8,15,2.70],
    [-2.95,-2.22,2.30,-13,-10,-24,4.95],[4.65,-1.30,-.55,-28,-22,22,3.45],
    [-.35,-.06,0,-6,3,9,5.25],[-4.62,-.72,-3.30,22,-16,17,2.10]
  ];
  const formats = { broadsheet: 1.48, newspaper: 1.19, tabloid: 1.34, compact: 1.68 };
  function image(url) {
    if (!url) return null;
    if (!refs.has(url)) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      // Update paused previews after local/remote image decode, not just on the next seek.
      im.addEventListener?.('load',()=>{for(const root of mounts){const stage=states.get(root);if(root.isConnected&&stage)step(stage,stage.lastTime,stage.lastData,stage.lastDuration,stage.lastFx);}});
      refs.set(url, im);im.src = url;
    }
    return refs.get(url);
  }
  function ready(im) { return im && im.complete && im.naturalWidth > 0; }
  function cover(ctx, im, x, y, w, h) {
    const r = Math.max(w/im.naturalWidth, h/im.naturalHeight);
    const sw = w/r, sh=h/r;
    ctx.drawImage(im, (im.naturalWidth-sw)/2, (im.naturalHeight-sh)/2, sw, sh, x,y,w,h);
  }
  function canvas(w,h) {
    const c = document.createElement('canvas'); c.width=w; c.height=h; return c;
  }
  function rng(seed) { return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296); }
  function makeGrain() {
    const c=canvas(256,256), g=c.getContext('2d'), data=g.createImageData(256,256), r=rng(712);
    for (let i=0;i<data.data.length;i+=4) {
      const p=110+Math.round(r()*35); data.data[i]=data.data[i+1]=data.data[i+2]=p; data.data[i+3]=255;
    }
    g.putImageData(data,0,0);
    return c;
  }
  const grain = makeGrain();
  // Optical properties and fine-scale fiber maps. These are generated separately from
  // the ink layer so typography/photos remain editable and textures do not stretch with text.
  const paperPresets={
    newsprint:{label:'Modern newsprint',color:'#e9e5d8',warm:0.035,grain:52,roughness:96,thickness:28,reflectivity:10,translucency:38,bump:.028,fiber:1},
    broadsheet:{label:'Traditional broadsheet',color:'#e9e2d0',warm:.075,grain:62,roughness:94,thickness:34,reflectivity:12,translucency:30,bump:.034,fiber:1.3},
    tabloid:{label:'Tabloid newsprint',color:'#edebe3',warm:.015,grain:42,roughness:91,thickness:22,reflectivity:17,translucency:45,bump:.020,fiber:.8},
    archive:{label:'Archival paper',color:'#dfcfaa',warm:.14,grain:72,roughness:98,thickness:39,reflectivity:8,translucency:22,bump:.041,fiber:1.5},
    magazine:{label:'Coated magazine',color:'#f3f1eb',warm:0,grain:16,roughness:52,thickness:58,reflectivity:35,translucency:12,bump:.008,fiber:.45},
    editorial:{label:'Clean editorial',color:'#f1eee5',warm:.018,grain:30,roughness:89,thickness:43,reflectivity:14,translucency:20,bump:.014,fiber:.7}
  };
  const materialMaps=new Map();
  function paperMap(name){
    if(materialMaps.has(name))return materialMaps.get(name);
    const p=paperPresets[name]||paperPresets.newsprint,n=512,c=canvas(n,n),g=c.getContext('2d'),im=g.createImageData(n,n),r=rng(12345);
    const noise=Float32Array.from({length:n*n},()=>r()-.5);
    const at=(x,y)=>noise[((y+n)%n)*n+(x+n)%n];
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      // Fine anisotropic cellulose fibers; no laminated plaster-like low-frequency ridges.
      const fine=at(x,y),f=(at(x-2,y)+at(x-1,y)+fine+at(x+1,y)+at(x+2,y))/5;
      const cross=(at(x,y-1)+fine+at(x,y+1))/3;
      const macro=Math.sin(x*.072+Math.sin(y*.034))*Math.sin(y*.057+x*.01);
      const smoothGrid=(k)=>{const xx=Math.floor(x/k)*k,yy=Math.floor(y/k)*k,u=ease((x-xx)/k),v=ease((y-yy)/k);return (at(xx,yy)*(1-u)+at(xx+k,yy)*u)*(1-v)+(at(xx,yy+k)*(1-u)+at(xx+k,yy+k)*u)*v;};
      const mottle=smoothGrid(9)*1.5+smoothGrid(31)*1.2+smoothGrid(67)*.7;
      const value=clamp(128+(fine*23+f*96+cross*22+mottle*30+macro*(name==='archive'?9:2))*p.fiber,0,255),k=(y*n+x)*4;
      im.data[k]=im.data[k+1]=im.data[k+2]=value;im.data[k+3]=255;
    }
    g.putImageData(im,0,0);materialMaps.set(name,c);return c;
  }
  // Texture source is independent of cloth/geometry. Generated neutral-light scan-style
  // assets are bundled locally; imported scans carry the user's own image data.
  const scanPresets={newsprint:'Newsprint (generated scan-style)',archive:'Aged newsprint (generated scan-style)',recycled:'Recycled (generated scan-style)',creased:'Creased tabloid (generated scan-style)'};
  const scanForMaterial={newsprint:'newsprint',broadsheet:'newsprint',tabloid:'creased',archive:'archive',magazine:'recycled',editorial:'recycled'};
  function surfaceSource(d,i,name) {
    const mode=['procedural','natural','hybrid'].includes(d['paperSurfaceMode'+i])?d['paperSurfaceMode'+i]:'hybrid';
    const preset=Object.hasOwn(scanPresets,d['paperScan'+i])?d['paperScan'+i]:(scanForMaterial[name]||'newsprint');
    const custom=typeof d['paperScanUrl'+i]==='string'&&/^data:image\/(jpeg|png|webp);base64,/i.test(d['paperScanUrl'+i])?d['paperScanUrl'+i]:'';
    const url=mode==='procedural'?'':custom||'/assets/broadsheet-wall/scans/'+preset+'.jpg';
    return {mode,preset,url,blend:mode==='natural'?1:mode==='procedural'?0:clamp(num(d['paperScanBlend'+i],78)/100,0,1),strength:clamp(num(d['paperTextureStrength'+i],100)/100,0,1)};
  }
  const surfaces=new Map();
  function surfaceMap(material) {
    const source=material.surface,im=source.blend?image(source.url):null,loaded=ready(im);
    const key=JSON.stringify([material.name,source,loaded]);
    if(surfaces.has(key)){const c=surfaces.get(key);surfaces.delete(key);surfaces.set(key,c);return {key,c,loaded};}
    const c=canvas(1024,768),ctx=c.getContext('2d');
    ctx.fillStyle='#808080';ctx.fillRect(0,0,c.width,c.height);
    const alpha=clamp(source.strength,0,1);
    // Natural only = sampled map, hybrid = blend, procedural = generated fibers. If a
    // scan is still loading or broken, render a deterministic procedural fallback.
    if(!loaded||source.blend<1){ctx.fillStyle=ctx.createPattern(paperMap(material.name),'repeat');ctx.fillRect(0,0,c.width,c.height);}
    if(loaded){ctx.globalAlpha=source.blend;ctx.drawImage(im,0,0,c.width,c.height);}
    ctx.globalAlpha=1-alpha;ctx.fillStyle='#808080';ctx.fillRect(0,0,c.width,c.height);ctx.globalAlpha=1;
    if(surfaces.size>=24)surfaces.delete(surfaces.keys().next().value);
    surfaces.set(key,c);return {key,c,loaded};
  }
  function materialFor(d,i) {
    const name=Object.prototype.hasOwnProperty.call(paperPresets,d['paperMaterial'+i])?d['paperMaterial'+i]:(i===5?'broadsheet':'newsprint'),p=paperPresets[name];
    const read=(key,globalKey)=>clamp(num(d[key+i],num(d[globalKey],p[key])),0,100);
    // Per-sheet overrides win. Global sliders remain relative master adjustments,
    // preserving their existing use without erasing material differences.
    return {name, p, surface:surfaceSource(d,i,name), grain:clamp(num(d['grain'+i],p.grain)*num(d.paperGrain,60)/60,0,100),
      roughness:clamp(num(d['roughness'+i],p.roughness)+num(d.paperRoughness,85)-85,5,100),
      thickness:clamp(num(d['thickness'+i],p.thickness),0,100),
      reflectivity:clamp(num(d['reflectivity'+i],p.reflectivity),0,100),
      translucency:clamp(num(d['translucency'+i],p.translucency)+num(d.paperTranslucency,24)-24,0,100)};
  }
  // Final stage positions in authored world coordinates (positive Z is nearer in the default camera).
  function layoutFor(d,i){const main=subject(d);return layouts[i===main?4:i===5?main-1:i-1];}
  function depthLayers(d,phase=1){
    const spread=clamp(num(d.paperDepthSpread,100)/100,.25,2);
    return layouts.map((_,j)=>{const i=j+1,base=layoutFor(d,i)[2]*spread,offset=(phase===null?num(d['z'+i],0):poseAt(d,i,phase).z)*.025;
      return {i,base,offset,z:base+offset,visible:d['visible'+i]!==false};}).sort((a,b)=>b.z-a.z||a.i-b.i);
  }
  function depthOffset(d,i,worldZ){return (worldZ-layoutFor(d,i)[2]*clamp(num(d.paperDepthSpread,100)/100,.25,2))/.025;}
  const transformKeys=['x','y','z','pitch','yaw','rot','scale'];
  function timing(d,duration){
    const settle=clamp(num(d.paperSettle,66)/100,.15,.94),start=clamp(Math.max(settle,num(d.paperHighlightStart,74)/100),settle,.97),end=clamp(Math.max(start+.015,num(d.paperHighlightEnd,87)/100),start+.015,1);
    return {settle,start,end,duration};
  }
  function subject(d){
    const id=clamp(Math.round(num(d.mainPaper,5)),1,layouts.length);
    return d['visible'+id]!==false?id:layouts.findIndex((_,i)=>d['visible'+(i+1)]!==false)+1||5;
  }
  const easeKind=(x,kind)=>kind==='linear'?clamp(x,0,1):kind==='out'?1-Math.pow(1-clamp(x,0,1),3):kind==='in'?Math.pow(clamp(x,0,1),3):ease(x);
  function poseAt(d,i,f){
    const base=Object.fromEntries(transformKeys.map(k=>[k,num(d[k+i],k==='scale'?(i===5?1.06:1):0)]));
    const frames=Array.isArray(d['motionKeys'+i])?d['motionKeys'+i].filter(k=>Number.isFinite(k?.t)).slice().sort((a,b)=>a.t-b.t):[];
    if(!frames.length)return base;
    // Keyframes are normalized to the movement phase (0–100%), not clip duration.
    const x=clamp(f*100,0,100),a=frames[0].t===0?frames:[{...base,t:0},...frames], hi=a.findIndex(k=>k.t>=x);
    if(hi===0)return {...base,...a[0]};if(hi<0)return {...base,...a[a.length-1]};
    const lo=a[hi-1],up=a[hi],v=easeKind((x-lo.t)/Math.max(.001,up.t-lo.t),up.ease||d['motionEase'+i]);
    return Object.fromEntries(transformKeys.map(k=>[k,num(lo[k],base[k])+(num(up[k],base[k])-num(lo[k],base[k]))*v]));
  }
  function wrap(ctx,text,width) {
    const result=[]; let line='';
    for (const word of String(text||'').split(/\s+/).filter(Boolean)) {
      const attempt=line?line+' '+word:word;
      if (line && ctx.measureText(attempt).width>width) { result.push(line); line=word; }
      else line=attempt;
    }
    if (line) result.push(line);
    return result;
  }
  function paragraph(ctx,text,x,y,w,lineH,maxLines) {
    const lines=wrap(ctx,text,w).slice(0,maxLines);
    lines.forEach((l,j)=>ctx.fillText(l,x,y+j*lineH,w));
    return lines.length*lineH;
  }
  function getCard(d,i) {
    const v=(k,f='')=>d[k+i] ?? f;
    return {i, format:v('format',i===5?'broadsheet':(i===2||i===4?'tabloid':i===3?'broadsheet':'newspaper')),
      paper:v('bgColor',materialFor(d,i).p.color), ink:v('textColor','#1a1816'), accent:v('accentColor','#b91c1c'), highlightColor:v('hlColor','#facc15'),
      source:v('source'), date:v('date'), kicker:v('kicker'), headline:v('headline'), highlight:v('highlight',i===subject(d)?v('headline'):'') , subhead:v('subhead'),
      byline:v('byline'), exhibit:v('exhibit'), font:v('font','Georgia, serif'), fontSize:num(v('fontSize'),i===5?13:11.5),
      photo:v('photo',i===5?'/assets/broadsheet-wall/photos/cinematic-city.webp':'/assets/broadsheet-wall/photos/press-photo-'+(i===6?1:i)+'.webp'), theme:v('theme','newsprint'),
      body1:v('bodyCol1',i===5?d.bodyCol1||'':''), body2:v('bodyCol2',i===5?d.bodyCol2||'':''), hero:i===subject(d), material:materialFor(d,i), mode:d.layoutStyle||'broadsheet',
      patina:clamp(num(d['paperPatina'+i],i===subject(d)?42:23),0,100), cloth:d.paperSimulation==='cloth', grain:clamp(num(d.paperGrain,35),0,100), irregular:clamp(num(d.paperEdge,18),0,100) };
  }
  function paint(c, data, im, mark, surface) {
    const ctx=c.getContext('2d'), w=c.width,h=c.height, m=w*.052, right=w-m, cw=w-2*m;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=data.paper;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgba(112,70,29,'+(data.material.p.warm+data.patina/100*.45)+')';ctx.fillRect(0,0,w,h);
    // Natural matte mottling, deterministic and shared across all sheets.
    ctx.save(); ctx.globalAlpha=.20+data.material.grain/100*.64+data.patina/100*.18; ctx.globalCompositeOperation='soft-light';
    ctx.drawImage(surface,0,0,w,h);ctx.restore();
    const archive=data.mode==='archive'||data.material.name==='archive';
    if (archive) { ctx.fillStyle='rgba(90,57,14,.13)';ctx.fillRect(0,0,w,h); }
    const edge=ctx.createRadialGradient(w*.48,h*.44,h*.22,w*.48,h*.44,w*.66);
    edge.addColorStop(0,'rgba(65,42,12,0)');edge.addColorStop(1,'rgba(65,42,12,'+(archive?.20:.036)+')');
    ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
    const finishInk=()=>{ctx.save();ctx.globalAlpha=data.material.grain/100*.22+data.patina/100*.10;ctx.globalCompositeOperation='soft-light';ctx.drawImage(surface,0,0,w,h);ctx.restore();};
    ctx.fillStyle=data.ink;ctx.strokeStyle=data.ink;ctx.textBaseline='top';
    const family=data.font;
    const isCard=data.mode==='saas'; const isHero=data.hero;
    // Reference-style front page: large masthead, two-line headline, two editorial columns.
    if(isHero && !isCard){
      const hh=h*.145, headlineTop=h*.235, photoTop=h*.552, base=h*.934;
      ctx.font='bold '+Math.round(w*.072)+'px '+family;ctx.fillText(data.source,m,h*.063,cw);
      ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(m,h*.047);ctx.lineTo(right,h*.047);ctx.moveTo(m,hh);ctx.lineTo(right,hh);ctx.stroke();
      ctx.font='500 '+Math.round(w*.013)+'px '+family;
      ctx.fillText(data.kicker||'INVESTIGATIONS · MARKETS · CORPORATE ACCOUNTABILITY',m,h*.164,cw*.72);
      ctx.textAlign='right';ctx.fillText(data.date,right,h*.164,cw*.28);ctx.textAlign='left';
      ctx.beginPath();ctx.moveTo(m,h*.204);ctx.lineTo(right,h*.204);ctx.stroke();
      let fs=Math.round(w*.113*clamp(data.fontSize/13,.60,1.6));let words=String(data.headline||'').trim().split(/\s+/),lines;
      ctx.font='bold '+fs+'px '+family;
      if(words.length>=4&&words.length<=13){
        let best=Infinity;
        for(let n=1;n<words.length;n++){const a=words.slice(0,n).join(' '),b=words.slice(n).join(' '),aw=ctx.measureText(a).width,bw=ctx.measureText(b).width,cost=Math.max(aw,bw)+Math.abs(aw-bw)*.45;if(cost<best){best=cost;lines=[a,b];}}
      } else lines=wrap(ctx,data.headline,cw);
      if(!lines?.length)lines=[''];
      const maxWidth=Math.max(...lines.map(l=>ctx.measureText(l).width),1);fs=Math.floor(Math.min(fs*cw/maxWidth,fs,h*.276/(lines.length*.94)));ctx.font='bold '+fs+'px '+family;
      const lineH=fs*.94, raw=String(data.headline||'').toLowerCase(), term=String(data.highlight||'').toLowerCase(), first=term?raw.indexOf(term):-1;let offset=0;
      lines.forEach((line,j)=>{const y=headlineTop+j*lineH;const start=Math.max(0,first-offset),end=Math.min(line.length,first+term.length-offset);
        if(first>=0&&end>start){const x=m+ctx.measureText(line.slice(0,start)).width,ww=ctx.measureText(line.slice(start,end)).width*clamp((mark*term.length-(offset+start-first))/(end-start),0,1);if(ww>0){
          const r=rng(43+j);ctx.fillStyle=data.highlightColor;ctx.globalAlpha=.96;ctx.beginPath();ctx.moveTo(x-5,y+fs*.38);for(let k=0;k<=16;k++)ctx.lineTo(x+ww*k/16,y+fs*(.38+(r()-.5)*.10));for(let k=16;k>=0;k--)ctx.lineTo(x+ww*k/16,y+fs*(.93+(r()-.5)*.09));ctx.closePath();ctx.fill();ctx.globalAlpha=1;
        }}
        ctx.fillStyle=data.ink;ctx.fillText(line,m,y,cw);offset+=line.length+1;
      });
      ctx.strokeStyle=data.ink;ctx.beginPath();ctx.moveTo(m,photoTop-.015*h);ctx.lineTo(right,photoTop-.015*h);ctx.stroke();
      const pw=cw*.51,px=right-pw,ph=base-photoTop,gap=w*.018,col=(px-m-gap*2)/2;
      if(ready(im)){ctx.save();ctx.filter='saturate(.64) contrast(.94)';cover(ctx,im,px,photoTop,pw,ph);ctx.restore();}
      const heads=[data.subhead||'',data.byline||''];const bodies=[data.body1,data.body2];
      for(let n=0;n<2;n++){const x=m+n*(col+gap);ctx.font='bold '+Math.round(w*.026)+'px '+family;let yy=photoTop+paragraph(ctx,heads[n],x,photoTop,col,w*.028,3)+h*.016;ctx.font=Math.round(w*.0165)+'px '+family;paragraph(ctx,bodies[n],x,yy,col,w*.020,Math.max(0,Math.floor((base-yy)/(w*.020))));}
      ctx.beginPath();ctx.moveTo(m+col+gap/2,photoTop);ctx.lineTo(m+col+gap/2,base);ctx.stroke();ctx.beginPath();ctx.moveTo(m,base+h*.012);ctx.lineTo(right,base+h*.012);ctx.stroke();finishInk();return;
    }
    ctx.font='bold '+Math.round(w*(data.cloth&&isHero?.054:.033))+'px '+family;
    const dateW=w*(data.cloth&&isHero?.12:.19);
    ctx.fillText(data.source,m,h*.042,cw-dateW);
    ctx.font='500 '+Math.round(w*.017)+'px Arial';
    ctx.textAlign='right';ctx.fillText(data.date,right,h*.055,dateW);ctx.textAlign='left';
    ctx.lineWidth=2;ctx.globalAlpha=.65;ctx.beginPath();ctx.moveTo(m,h*.107);ctx.lineTo(right,h*.107);ctx.stroke();ctx.globalAlpha=1;
    let y=h*.126;
    if (data.kicker) {ctx.font='bold '+Math.round(w*.021)+'px Arial';ctx.fillStyle=data.accent;ctx.fillText(data.kicker,m,y,cw);y+=h*.045;}
    let fs=Math.round(w*(isHero?.086:.079)*clamp(data.fontSize/(isHero?13:11.5),.65,1.45));
    let lines;
    for (let k=0;k<20;k++) {
      ctx.font='bold '+fs+'px '+family;
      lines=wrap(ctx,data.headline,cw);
      if (lines.length*fs*1.02 < h*.43 || fs<w*.035) break;
      fs=Math.floor(fs*.94);
    }
    const term=String(data.highlight||'').toLowerCase(), raw=String(data.headline||'').toLowerCase();
    const first=term?raw.indexOf(term):-1;let offset=0;
    lines.forEach((line,j)=>{
      const top=y+j*fs*1.04;
      if(first>=0){
        const start=Math.max(0,first-offset), end=Math.min(line.length,first+term.length-offset);
        if(end>start){
          const dx=ctx.measureText(line.slice(0,start)).width, max=ctx.measureText(line.slice(start,end)).width;
          const progress=clamp((mark*term.length-(offset+start-first))/(end-start),0,1);
          if(progress>0){ctx.fillStyle=data.highlightColor;ctx.globalAlpha=.85;ctx.fillRect(m+dx-4,top+fs*.18,max*progress+5,fs*.84);ctx.globalAlpha=1;}
        }
      }
      ctx.fillStyle=data.ink;ctx.fillText(line,m,top,cw);offset+=line.length+1;
    });
    y+=lines.length*fs*1.04+h*.025;
    const bottom=h-m*.7, contentH=Math.max(0,bottom-y), photoW=cw*(isHero?(data.cloth?.55:.42):.43), photoH=Math.min(contentH*.91,photoW*(data.cloth?.86:.65));
    const txW=ready(im)&&photoH>h*.09?cw-photoW-w*.026:cw;
    if(txW<cw){cover(ctx,im,right-photoW,y,photoW,photoH);}
    ctx.font='bold '+Math.round(w*.023)+'px '+(isCard?'Arial':family);ctx.fillStyle=data.ink;
    const subH=paragraph(ctx,data.subhead,m,y,txW,w*.029,Math.max(1,Math.floor(contentH*.4/(w*.029))));
    let yy=y+subH+h*.027;ctx.font='bold '+Math.round(w*.018)+'px '+family;
    yy+=paragraph(ctx,data.byline,m,yy,txW,w*.023,2)+h*.023;
    if(data.exhibit){ctx.fillStyle=data.accent;ctx.fillText(data.exhibit,m,yy,txW);yy+=h*.034;}
    ctx.fillStyle=data.ink;ctx.font=Math.round(w*(data.cloth?.019:.016))+'px '+family;ctx.globalAlpha=.87;
    if (isHero && !isCard && yy<bottom-w*.025) {
      const colW=(txW-w*.018)/2, count=Math.max(0,Math.floor((bottom-yy)/(w*.021)));
      paragraph(ctx,data.cloth?(data.body1+' '+data.subhead):data.body1,m,yy,colW,w*.021,count);paragraph(ctx,data.cloth?(data.body2+' '+data.byline):data.body2,m+colW+w*.018,yy,colW,w*.021,count);
    }
    ctx.globalAlpha=1;finishInk();
  }
  // Fine wrinkles follow the sheet's UV coordinates so they move with the paper, not the screen.
  // Apply after cloth interpolation: coarse PBD cells cannot resolve a millimetre-scale edge.
  function surfaceDetail(g,o){
    const p=g.attributes.position,uv=g.attributes.uv,phase=o.seed*1.37;
    const a=rad(num(o.waveAngle,18)),cs=Math.cos(a),sn=Math.sin(a),freq=num(o.waveFrequency,3),micro=num(o.micro,0),crease=num(o.crease,0),edge=num(o.edge,0),edgeFrequency=num(o.edgeFrequency,7);
    const jag=(v,ph)=>.55*Math.sin(v*edgeFrequency*2+ph)+.24*Math.sin(v*edgeFrequency*4.7+ph*2)+.14*Math.sin(v*edgeFrequency*8.1-ph);
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i)*2-1,v=uv.getY(i)*2-1,x=u*cs+v*sn,y=-u*sn+v*cs;
      const ex=Math.pow(Math.abs(u),18),ey=Math.pow(Math.abs(v),18);
      const wave=micro*(Math.sin(x*freq*2.4+Math.sin(y*3+phase)*.8+phase)*.66+Math.sin(y*freq*1.9+x*2.7+phase)*.34)*(.38+.62*Math.max(ex,ey));
      const ridge1=x+.21*Math.sin(y*3.1+phase)-.35*Math.cos(phase),ridge2=y-.28*x+.13*Math.sin(x*4.8+phase)+.37;
      const profile=(r,k)=>Math.exp(-r*r*k)-.48*Math.exp(-(r-.045)*(r-.045)*k*.68);
      const folds=crease*(profile(ridge1,205)*Math.sin(y*2.5+phase)*(.58+.42*Math.cos(y*1.6+phase))+.59*profile(ridge2,150)*Math.cos(x*3.3+phase));
      p.setXYZ(i,p.getX(i)+Math.sign(u)*edge*ex*jag(v,phase),p.getY(i)+Math.sign(v)*edge*ey*jag(u,phase+1.8),p.getZ(i)+wave+folds+crease*1.2*(Math.pow(Math.abs(v),7)*Math.sin(x*10.6+phase+Math.sin(y*4.7))*Math.sin(x*2.2+phase)+.63*Math.pow(Math.abs(u),9)*Math.sin(y*11.8-phase)*Math.cos(y*2.8+phase)));
    }
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  }
  // Repeatable shape with curvature, asymmetric corner curl and fine edge irregularity.
  function deform(g, t, opts) {
    const p=g.attributes.position,u=g.attributes.uv, phase=opts.seed*1.37;
    for(let i=0;i<p.count;i++){
      const x=u.getX(i)*2-1,y=u.getY(i)*2-1;
      const edgeX=Math.pow(Math.abs(x),14),edgeY=Math.pow(Math.abs(y),14);
      const bow=opts.curve*(.85*Math.sin(x*2.9+y*.45)+.45*Math.cos(y*3.1-x*.65)+.32*x*y);
      const corner=opts.curl*(Math.pow(Math.max(0,x*.73+y*.72),2)-.78*Math.pow(Math.max(0,-x*.76-y*.50),2)+.45*Math.sin(x*2.4+phase)*Math.pow(Math.abs(y),5));
      const flap=opts.flutter*Math.sin(t*2.1+phase+x*2.9+y*1.7)*(.07+.55*edgeX+.35*edgeY);
      const edgeWave=opts.curve*.31*Math.sin(x*4.1+y*.9)*Math.pow(Math.abs(y),4);
      p.setXYZ(i,x*opts.w*.5+0+(opts.seed===5?y*opts.w*.04:0),
        y*opts.h*.5+0+opts.curve*.22*Math.sin(x*3.5+y*.65)+edgeWave,bow+corner+flap+opts.curl*.35*Math.sin(y*3.1+x)*Math.pow(Math.abs(x),6));
    }
    surfaceDetail(g,opts);
  }
  // Fixed-step PBD cloth: stretch, shear, flexural constraints, wind and gravity.
  // Soft positional goals choreograph the sheets without freezing their vertices.
  const clothDefaults={clothStiffness:92,clothBend:46,clothWind:44,clothGravity:22,clothDamping:32,clothTether:38};
  const clothSettings=d=>Object.fromEntries(Object.entries(clothDefaults).map(([k,v])=>[k,clamp(num(d[k],v),0,100)/100]));
  function createCloth(o, settings) {
    const nx=19,ny=15,n=nx*ny,q=new Float64Array(n*3),rest=new Float64Array(n*3),prev=new Float64Array(n*3),inv=new Float64Array(n),edges=[];
    const seed=o.seed*1.37, idx=(x,y)=>y*nx+x;
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const u=x/(nx-1)*2-1,v=y/(ny-1)*2-1,i=idx(x,y),k=i*3;
      const ex=Math.pow(Math.abs(u),14),ey=Math.pow(Math.abs(v),14);
      rest[k]=u*o.w*.5+0+(o.seed===5?v*o.w*.04:0);
      rest[k+1]=v*o.h*.5+0+o.curve*.28*Math.sin(u*3.6+v*.9)+o.curve*.31*Math.sin(u*4.1+v*.9)*Math.pow(Math.abs(v),4);
      rest[k+2]=o.curve*(.84*Math.sin(u*2.9+v*.63)+.42*Math.cos(v*3.2-u*.7)+.33*u*v)
        +o.curl*(Math.pow(Math.max(0,u*.65+v*.65),2)-.55*Math.pow(Math.max(0,-u*.75-v*.45),2)+.48*Math.sin(u*2.5+seed)*Math.pow(Math.abs(v),5)+.35*Math.sin(v*3.1+u)*Math.pow(Math.abs(u),6));
      inv[i]=1;
    }
    q.set(rest);prev.set(rest);
    const add=(a,b,k)=>{const i=a*3,j=b*3;edges.push([a,b,Math.hypot(rest[i]-rest[j],rest[i+1]-rest[j+1],rest[i+2]-rest[j+2]),k]);};
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const a=idx(x,y);
      if(x+1<nx)add(a,idx(x+1,y),0);
      if(y+1<ny)add(a,idx(x,y+1),0);
      if(x+1<nx&&y+1<ny){add(a,idx(x+1,y+1),1);add(idx(x+1,y),idx(x,y+1),1);}
      if(x+2<nx)add(a,idx(x+2,y),2);
      if(y+2<ny)add(a,idx(x,y+2),2);
    }
    return {nx,ny,n,q,rest,prev,inv,edges,o,settings,frame:0,checkpoints:new Map([[0,[q.slice(),prev.slice()]]])};
  }
  function advanceCloth(c) {
    const {q,prev,rest,edges,n,nx,ny,o,settings:s}=c,dt=1/60,dt2=dt*dt,t=(c.frame+1)*dt,
      drag=1-(.012+s.clothDamping*.095),wind=s.clothWind*(o.flutter/o.w*12),phase=o.seed*2.17,
      stiff=[.55+.44*s.clothStiffness,.42+.53*s.clothStiffness,.04+.78*s.clothBend];
    for(let i=0;i<n;i++){
      const k=i*3,u=(i%nx)/(nx-1)*2-1,v=Math.floor(i/nx)/(ny-1)*2-1;
      const edge=Math.max(Math.abs(u),Math.abs(v)),tether=(.7+s.clothTether*14)*(1-.74*edge*edge);
      const gust=wind*(Math.sin(t*3.7+u*3.4-v*2+phase)+.55*Math.sin(t*6.4-v*4.2+phase))* (1+1.8*edge*edge);
      const ax=(rest[k]-q[k])*tether+.13*wind*Math.cos(t*2+v*4+phase),ay=(rest[k+1]-q[k+1])*tether-s.clothGravity*2.5,
        az=(rest[k+2]-q[k+2])*tether+gust*5;
      for(let j=0;j<3;j++){const at=k+j,old=q[at];q[at]+= (old-prev[at])*drag+[ax,ay,az][j]*dt2;prev[at]=old;}
    }
    for(let iteration=0;iteration<7;iteration++){
      for(const [a,b,length,type] of edges){
        const i=a*3,j=b*3,dx=q[j]-q[i],dy=q[j+1]-q[i+1],dz=q[j+2]-q[i+2],dist=Math.hypot(dx,dy,dz);
        if(dist<1e-9)continue;
        const f=(dist-length)/dist*.5*stiff[type];
        q[i]+=dx*f;q[i+1]+=dy*f;q[i+2]+=dz*f;q[j]-=dx*f;q[j+1]-=dy*f;q[j+2]-=dz*f;
      }
      // A broad soft anchor near the sheet centre keeps it in the art-directed shot.
      const pin=(.002+s.clothTether*.015);
      for(let i=0;i<n;i++){const u=(i%nx)/(nx-1)*2-1,v=Math.floor(i/nx)/(ny-1)*2-1,k=i*3;
        const w=pin*Math.pow(Math.max(0,1-u*u-v*v),2);
        for(let j=0;j<3;j++)q[k+j]+=(rest[k+j]-q[k+j])*w;
      }
    }
    // Particle self-separation for non-neighbouring fabric patches; cell bins avoid O(n²).
    const gap=Math.min(o.w/(nx-1),o.h/(ny-1))*.48,bins=new Map(),cell=(x,y,z)=>x+','+y+','+z;
    for(let i=0;i<n;i++){
      const k=i*3,x=Math.floor(q[k]/gap),y=Math.floor(q[k+1]/gap),z=Math.floor(q[k+2]/gap);
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){
        const list=bins.get(cell(x+dx,y+dy,z+dz));if(!list)continue;
        for(const j of list){if(Math.abs(i%nx-j%nx)<=2&&Math.abs(Math.floor(i/nx)-Math.floor(j/nx))<=2)continue;
          const a=j*3,xx=q[k]-q[a],yy=q[k+1]-q[a+1],zz=q[k+2]-q[a+2],dist=Math.hypot(xx,yy,zz);
          if(dist>1e-8&&dist<gap){const f=(gap-dist)/dist*.5;q[k]+=xx*f;q[k+1]+=yy*f;q[k+2]+=zz*f;q[a]-=xx*f;q[a+1]-=yy*f;q[a+2]-=zz*f;}
        }
      }
      const key=cell(x,y,z);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(i);
    }
    c.frame++;
    if(c.frame%30===0){c.checkpoints.set(c.frame,[q.slice(),prev.slice()]);if(c.checkpoints.size>40)c.checkpoints.delete([...c.checkpoints.keys()][1]);}
  }
  function clothMesh(g,c,t) {
    const frame=Math.max(0,Math.round(t*60));
    if(frame<c.frame){let best=0;for(const f of c.checkpoints.keys())if(f<=frame&&f>best)best=f;
      const snapshot=c.checkpoints.get(best);c.q.set(snapshot[0]);c.prev.set(snapshot[1]);c.frame=best;}
    while(c.frame<frame)advanceCloth(c);
    const p=g.attributes.position,uv=g.attributes.uv,{nx,ny,q}=c;
    for(let i=0;i<p.count;i++){
      const x=uv.getX(i)*(nx-1),y=uv.getY(i)*(ny-1),ix=Math.min(nx-2,Math.floor(x)),iy=Math.min(ny-2,Math.floor(y)),a=x-ix,b=y-iy;
      const k=(iy*nx+ix)*3,l=k+nx*3;
      const sample=j=>(q[k+j]*(1-a)+q[k+3+j]*a)*(1-b)+(q[l+j]*(1-a)+q[l+3+j]*a)*b;
      p.setXYZ(i,sample(0),sample(1),sample(2));
    }
    surfaceDetail(g,c.o);
  }
  // A closed thin paper shell: the printable front stays at its original coordinates,
  // the rear surface and perimeter follow its vertex normals. UVs remain independent of thickness.
  function makeShell(T,geom,mesh,mat){
    const nx=geom.parameters.widthSegments,ny=geom.parameters.heightSegments,stride=nx+1,ring=[];
    for(let x=0;x<=nx;x++)ring.push(x);
    for(let y=1;y<=ny;y++)ring.push(y*stride+nx);
    for(let x=nx-1;x>=0;x--)ring.push(ny*stride+x);
    for(let y=ny-1;y>0;y--)ring.push(y*stride);
    const rearGeom=geom.clone(),rimGeom=new T.BufferGeometry(),index=[];
    rimGeom.setAttribute('position',new T.BufferAttribute(new Float32Array(ring.length*6),3));
    for(let i=0;i<ring.length;i++){const a=i*2,b=((i+1)%ring.length)*2;index.push(a,b,a+1,b,b+1,a+1);}
    rimGeom.setIndex(index);
    const rear=new T.Mesh(rearGeom,mat),rimMat=new T.MeshStandardMaterial({color:0xb8a98b,roughness:.98,side:T.DoubleSide}),rim=new T.Mesh(rimGeom,rimMat);
    mesh.add(rear,rim);return {rear,rim,rearGeom,rimGeom,rimMat,ring,last:''};
  }
  function updateShell(c,thickness,tint){
    const sh=c.shell,signature=c.lastShape+'|'+thickness;
    sh.rear.visible=sh.rim.visible=thickness>0;
    sh.rear.receiveShadow=c.mesh.receiveShadow;sh.rim.receiveShadow=c.mesh.receiveShadow;
    // The front surface already casts essentially the same shadow; avoid duplicate self-shadow artifacts.
    sh.rear.castShadow=sh.rim.castShadow=false;
    sh.rimMat.color.set(tint).multiplyScalar(.76);
    if(sh.last===signature||thickness<=0)return;sh.last=signature;
    const p=c.geom.attributes.position,n=c.geom.attributes.normal,r=sh.rearGeom.attributes.position,e=sh.rimGeom.attributes.position;
    for(let i=0;i<p.count;i++)r.setXYZ(i,p.getX(i)-n.getX(i)*thickness,p.getY(i)-n.getY(i)*thickness,p.getZ(i)-n.getZ(i)*thickness);
    sh.ring.forEach((j,i)=>{e.setXYZ(i*2,p.getX(j),p.getY(j),p.getZ(j));e.setXYZ(i*2+1,r.getX(j),r.getY(j),r.getZ(j));});
    r.needsUpdate=e.needsUpdate=true;sh.rearGeom.computeVertexNormals();sh.rearGeom.computeBoundingSphere();sh.rimGeom.computeVertexNormals();sh.rimGeom.computeBoundingSphere();
  }
  function build(w,h,dpr=1) {
    const T=window.THREE;if(!T)return null;
    let renderer;
    try {renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});} catch(_){return null;}
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.setClearColor(0x000000,0);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,w/h,.1,100);
    const ambient=new T.HemisphereLight(0xfff5df,0x596b88,.85);scene.add(ambient);
    const key=new T.DirectionalLight(0xffedd1,1.10);key.position.set(-4,6,7);key.castShadow=true;
    key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:30});
    key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.0028;key.shadow.bias=-.00011;scene.add(key,key.target);
    const rim=new T.DirectionalLight(0xbcd6eb,.48);rim.position.set(5,1,-5);scene.add(rim);
    const bump=new T.CanvasTexture(grain), fiber=new T.Texture();fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(1.5,1.5);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(5,5);
    const cards=layouts.map((layout,idx)=>{
      const geom=new T.PlaneGeometry(1,1,72,52),c=canvas(1536,1040),texture=new T.CanvasTexture(c);
      texture.encoding=T.sRGBEncoding;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
      const blur={value:0},trans={value:.35},shadowStrength={value:.8},shadowSoft={value:1},lightGain={value:1},selfShadow={value:.58},lightLocal={value:new T.Vector3(0,0,1)};
      const mat=new T.MeshPhysicalMaterial({map:texture,bumpMap:bump,bumpScale:.018,metalness:0,roughness:.91,side:T.DoubleSide});
      mat.onBeforeCompile=shader=>{
        shader.uniforms.paperBlur=blur;shader.uniforms.paperTransmission=trans;
        shader.uniforms.paperShadowStrength=shadowStrength;shader.uniforms.paperShadowSoft=shadowSoft;shader.uniforms.paperLightGain=lightGain;shader.uniforms.paperSelfShadow=selfShadow;shader.uniforms.paperLightLocal=lightLocal;
        shader.fragmentShader='uniform float paperBlur; uniform float paperTransmission; uniform float paperShadowStrength; uniform float paperShadowSoft; uniform float paperLightGain; uniform float paperSelfShadow; uniform vec3 paperLightLocal;\n'+shader.fragmentShader;
        // Three r128's directional shadow sample is per material, so each clipping can soften or attenuate its received shadow.
        const lights=T.ShaderChunk.lights_fragment_begin.replace(/getShadow\( directionalShadowMap\[ i \], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord\[ i \] \)/g,'mix(1.0, getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius * paperShadowSoft, vDirectionalShadowCoord[ i ] ), paperShadowStrength)');
        shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lights).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        // Approximate micro-horizon occlusion in the paper's UV space. Only the
        // directional contribution is attenuated; ambient and paper color stay intact.
        float paperOcclusion = 1.0;
        #ifdef USE_BUMPMAP
          vec2 paperDir = paperLightLocal.xy;
          float paperGrazing = length(paperDir);
          paperDir /= max(paperGrazing, .0001);
          float paperH = texture2D(bumpMap, vUv).r;
          float paperSlope = max(.012, abs(paperLightLocal.z)*.05);
          float paperRelief = clamp(bumpScale*72.0,0.0,1.5);
          float paperHorizon = 0.0;
          for(int j=1;j<=4;j++){
            float dist = float(j);
            float neighbor = texture2D(bumpMap, clamp(vUv+paperDir*dist*.0016,0.0,1.0)).r;
            paperHorizon=max(paperHorizon,(neighbor-paperH)*paperRelief-dist*paperSlope);
          }
          paperOcclusion-=clamp(paperHorizon*3.0,0.0,.65)*paperSelfShadow*paperGrazing;
        #endif
        reflectedLight.directDiffuse *= paperLightGain*paperOcclusion;
        reflectedLight.directSpecular *= paperLightGain*paperOcclusion;`);
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',[
          '#ifdef USE_MAP','vec4 texelColor = texture2D(map, vUv, paperBlur);','texelColor = mapTexelToLinear(texelColor);',
          'if (!gl_FrontFacing) texelColor.rgb = mix(vec3(.77,.69,.54), texelColor.rgb, paperTransmission);',
          'diffuseColor *= texelColor;','#endif'].join('\n'));
      };
      const mesh=new T.Mesh(geom,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.card=idx+1;scene.add(mesh);
      const shell=makeShell(T,geom,mesh,mat);
      return {mesh,geom,mat,c,texture,blur,trans,shadowStrength,shadowSoft,lightGain,selfShadow,lightLocal,shell,layout,surfaceKey:null,surfaceTexture:null,signature:'',lastShape:'',photo:null};
    });
    const output=renderer.isWebGLRenderer?canvas(Math.round(w*dpr),Math.round(h*dpr)):renderer.domElement;
    return {renderer,output,scene,camera,ambient,key,rim,bump,fiber,paperMaps:new Map(),cards,width:w,height:h,dpr,lastData:{},lastTime:0,lastFx:{},lastDuration:3};
  }
  function resize(s,w,h){if(w!==s.width||h!==s.height){s.width=w;s.height=h;s.camera.aspect=w/h;s.camera.updateProjectionMatrix();s.renderer.setSize(w,h,false);if(s.output!==s.renderer.domElement){s.output.width=Math.round(w*s.dpr);s.output.height=Math.round(h*s.dpr);}}}
  function step(s,t,d={},duration=3,fx={}){
    if(!s)return null;
    s.lastData=d;s.lastTime=t;s.lastFx=fx;s.lastDuration=duration;if(s.host)refreshAtmosphere(s,d,t);
    const T=window.THREE, speed=clamp(num(d.flySpeed,1),.1,4), dur=Math.max(.1,duration),tm=timing(d,dur),clock=clamp(num(t,0)/dur,0,1),
      movePhase=ease(clamp(clock/tm.settle,0,1)),time=movePhase*2.7*speed,
      p=movePhase,spread=clamp(num(d.paperDepthSpread,100)/100,.25,2),drift=d.organicDrift!==false,main=subject(d),
      layoutRatio=clamp((s.width/s.height)/(16/9),.36,1.25),fit=Math.min(1,layoutRatio),motionGain=1-ease(clamp((clock-tm.settle*.72)/(tm.settle*.28),0,1));
    s.timing=tm;s.mainPaper=main;s.clock=clock;
    const cloth=d.paperSimulation!=='procedural', settings=cloth?clothSettings(d):null;
    const zoom=clamp(num(fx.zoom,1),.3,4), mode=d.wallMotion||'slow-push';
    let camX=-.33+.42*p,camY=.14-.20*p,camZ=8.9-.80*p;
    if(mode==='pull-out'){camZ=7.95+1.7*p;}
    if(mode==='pan-left'||mode==='pan-right'){camX=(mode==='pan-left'?1:-1)*(p*2.2-1.1);camZ=8.8;}
    if(mode==='drift'){camX=Math.sin(time*.6)*.7;camY=Math.sin(time*.4)*.36;camZ=8.7;}
    if(mode==='still'){camX=0;camY=0;camZ=8.75;}
    // Orbit the physical stage instead of transforming a flattened canvas.
    const yaw=rad(num(fx.yaw,0)),pitch=rad(num(fx.pitch,0));
    const dist=camZ/zoom;
    s.camera.position.set(camX+Math.sin(yaw)*dist,camY+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);
    s.camera.fov=clamp(num(d.paperFov,37),25,65);s.camera.updateProjectionMatrix();
    s.camera.lookAt(0,0,0);s.camera.rotateZ(rad(num(fx.roll,0)));
    const lightAngle=rad(num(d.paperLightAngle,-70)), elevation=rad(num(d.paperLightElevation,33));
    s.key.position.set(Math.sin(lightAngle)*8,Math.tan(elevation)*8,Math.cos(lightAngle)*8);s.key.color.set(d.paperLightColor||'#ffcd96');
    s.key.intensity=clamp(num(d.paperKeyLight,95)/100*2.15,0,3.5);s.ambient.intensity=clamp(num(d.paperFillLight,10)/100,0,1.5);
    s.key.shadow.radius=clamp(num(d.shadowRadius,28)/18,.2,6);s.rim.intensity=d.specularGlare===false?0:clamp(num(d.paperRimLight,32)/100,0,2);
    const marks=[];s.markProgress=marks;
    s.cards.forEach((c,j)=>{
      const i=j+1,hero=i===main, data=getCard(d,i), lay=layoutFor(d,i),im=image(data.photo),pose=poseAt(d,i,clamp(clock/tm.settle,0,1));
      c.mesh.visible=(d.paperDisplay==='overlay'?i===main:true)&&d['visible'+i]!==false;
      const mark=Math.round(ease((clock-tm.start)/Math.max(.015,tm.end-tm.start))*32)/32;marks.push(mark);
      const surface=surfaceMap(data.material);const sig=JSON.stringify(data)+'|'+(data.highlight?mark:0)+'|'+ready(im)+'|'+surface.key+'|'+fontRevision;
      if(c.signature!==sig||c.photo!==im){c.signature=sig;c.photo=im;paint(c.c,data,ready(im)?im:null,mark,surface.c);c.texture.needsUpdate=true;}
      const sc=clamp(pose.scale,.15,5),ww=lay[6]*fit,hh=ww/(formats[data.format]||1.48)*(hero?1.06:1);c.mesh.scale.setScalar(sc);
      const m=d['cardMotion'+i]||['float','sway','push','float','sway','float'][j];
      const a=drift&&m!=='none'?1:0,ph=i*1.73,amp=a*motionGain*clamp(num(d['motionAmount'+i],100)/100,0,3);
      const speed=clamp(num(d['motionSpeed'+i],100)/100,.15,4),localTime=time*speed,delay=clamp(num(d['motionDelay'+i],j*num(d.staggerDelay,.28)/Math.max(.1,dur)*100)/100,0,.85), arrive=easeKind((clock/tm.settle-delay)/Math.max(.08,Math.min(1-delay,num(d['motionEntry'+i],48)/100/speed)),d['motionEase'+i]);
      const orbit=m==='orbit'?Math.sin(localTime*.8+ph)*.24*amp:0;
      const float=m==='float'?Math.sin(localTime*1.3+ph)*.13*amp:0;
      const push=m==='push'?(p-.5)*.6*amp:0;
      const sway=m==='sway'?Math.sin(localTime*1.45+ph)*.11*amp:0;
      const entry=d['motionDirection'+i]||'auto',ex=entry==='left'?-2:entry==='right'?2:entry==='auto'?(hero?-.28:.38*Math.sign(lay[0])):0,ey=entry==='up'?1.5:entry==='down'?-1.5:0,ez=entry==='depth'?-3:hero?-.6:.24;
      const exit=d['motionExit'+i]||'none', exitProgress=exit==='none'?0:ease((clock-tm.end)/Math.max(.015,1-tm.end));
      c.mesh.position.set(lay[0]*fit+pose.x*.017+ex*(1-arrive)+orbit+(exit==='left'?-2:exit==='right'?2:0)*exitProgress,
        lay[1]*(fit<1?.78:1)-pose.y*.017+float+ey*(1-arrive)+(hero?.13*(1-p):0)+(exit==='up'?2:exit==='down'?-2:0)*exitProgress,
        lay[2]*spread+pose.z*.025+ez*(1-arrive)+push+(exit==='depth'?-3:0)*exitProgress);
      c.mesh.rotation.set(rad(lay[4]+pose.pitch+(hero?(1-p)*num(d.tiltAngle,9.5):0))+sway,
        rad(lay[3]+pose.yaw+(hero?-15*(1-p):0))+orbit,
        rad(lay[5]+pose.rot)+sway*.6);
      const opts={w:ww,h:hh,seed:i,curve:clamp(num(d.paperCurvature,29)/100,0,1)*ww*.19*(hero?1:1.50),
        curl:clamp(num(d.paperCurl,24)/100,0,1)*ww*.36,
        flutter:clamp(num(d.paperFlutter,15)/100,0,1)*ww*.16*a,
        edge:clamp(num(d.paperEdge,18)/100,0,1)*ww*.016*clamp(num(d['edgeDetail'+i],100)/100,0,3),
        edgeFrequency:clamp(num(d['edgeFrequency'+i],7),2,14),waveFrequency:clamp(num(d['waveFrequency'+i],3),1,8),waveAngle:num(d['waveAngle'+i],18)};
      const surfaceScale=clamp(num(d.paperCurvature,29)/32,0,2)*clamp(num(d['wave'+i],100)/100,0,2);
      opts.micro=ww*.0049*clamp(num(d['microWave'+i],52*surfaceScale)/45,0,2.5);
      opts.crease=ww*.0084*clamp(num(d['crease'+i],43*surfaceScale)/35,0,3);
      opts.curve*=clamp(num(d['wave'+i],100)/100,0,2);opts.curl*=clamp(num(d['curl'+i],100)/100,0,2);opts.flutter*=clamp(num(d['flutter'+i],100)/100,0,2);
      if(cloth){opts.curve*=1.03;opts.curl*=1.08;}
      const shape=JSON.stringify(opts)+'|'+(opts.flutter?localTime:0);
      if(cloth){
        const localSettings={...settings,clothStiffness:clamp(num(d['stiffness'+i],settings.clothStiffness*100)/100,0,1),clothWind:clamp(num(d['wind'+i],settings.clothWind*100)/100,0,1)};const key=JSON.stringify([opts,localSettings]);
        if(!c.cloth||c.clothKey!==key){c.cloth=createCloth(opts,localSettings);c.clothKey=key;}
        const clothShape='cloth|'+key+'|'+Math.round(localTime*60);
        if(c.lastShape!==clothShape){clothMesh(c.geom,c.cloth,localTime);c.lastShape=clothShape;}
      }else if(c.lastShape!==shape){deform(c.geom,localTime,opts);c.lastShape=shape;c.cloth=null;}
      const material=data.material;
      if(c.surfaceKey!==surface.key){
        c.surfaceTexture?.dispose();c.surfaceTexture=new T.CanvasTexture(surface.c);
        c.surfaceTexture.anisotropy=Math.min(8,s.renderer.capabilities.getMaxAnisotropy());
        c.mat.bumpMap=c.surfaceTexture;c.mat.needsUpdate=true;c.surfaceKey=surface.key;
      }
      c.mat.roughness=clamp(material.roughness/100,.05,1);
      c.mat.bumpScale=material.grain/100*material.p.bump*clamp(num(d['surfaceRelief'+i],125)/100,0,3)*clamp(material.surface.strength,0,1.5);
      c.mesh.castShadow=d['castShadow'+i]!==false;c.mesh.receiveShadow=d['receiveShadow'+i]!==false;
      c.shadowStrength.value=clamp(num(d['shadowStrength'+i],80)/100,0,1);
      c.shadowSoft.value=clamp(num(d['shadowSoftness'+i],100)/100,.05,3);
      c.lightGain.value=clamp(num(d['sheetLight'+i],100)/100,0,2);
      c.selfShadow.value=d['receiveShadow'+i]===false?0:clamp(num(d['selfShadow'+i],58)/100,0,1);
      c.lightLocal.value.copy(s.key.position).normalize().applyQuaternion(c.mesh.quaternion.clone().invert());
      c.edgeThickness=ww*.0014*clamp(num(d['edgeThickness'+i],material.thickness)/100,0,1);updateShell(c,c.edgeThickness,data.paper);
      c.mat.reflectivity=material.reflectivity/100;c.mat.clearcoat=material.name==='magazine'?.12:0;c.mat.clearcoatRoughness=.65;
      c.trans.value=clamp(material.translucency/100*(1-material.thickness/135),0,1);
      c.materialProps=material;c.motionBlur=d.motionBlur===false?0:(1-arrive)*num(d.blurIntensity,32)/32*.8;
    });
    const focus=s.cards[main-1].mesh.position;
    if(d.paperFollowSubject!==false){s.camera.lookAt(focus.x*.35,focus.y*.35,focus.z);s.camera.rotateZ(rad(num(fx.roll,0)));}
    s.camera.updateMatrixWorld(true);
    const viewDepth=c=>-c.mesh.position.clone().applyMatrix4(s.camera.matrixWorldInverse).z,focusDepth=viewDepth(s.cards[main-1]);
    const depthInfo=s.cards.map((c,i)=>({i,depth:viewDepth(c),blur:d.dofBokeh===false?0:Math.min(3.4,Math.abs(viewDepth(c)-focusDepth)*.68)*clamp(num(d.dofBlur,7)/7,0,3)*clamp(num(d['focusBlur'+(i+1)],[45,90,100,56,100,85][i])/100,0,3)}));
    depthInfo.forEach(o=>{const c=s.cards[o.i];c.blur.value=o.i===main-1?0:Math.min(5,o.blur*.5+c.motionBlur);});s.depthInfo=depthInfo;
    s.renderer.shadowMap.needsUpdate=true;
    if(s.output!==s.renderer.domElement){
      const ctx=s.output.getContext('2d'),w=s.output.width,h=s.output.height,visible=s.cards.map(c=>c.mesh.visible),blur=d.dofBokeh===false?0:clamp(num(d.dofBlur,7)/7,0,3)*w/640;
      ctx.clearRect(0,0,w,h);
      // Keep the full scene present when rendering isolated color layers: otherwise sheets
      // cannot cast shadows on each other. Depth-only occluders render before the color target.
      const groups=depthInfo.slice().sort((a,b)=>b.depth-a.depth);
      if(groups.every(o=>!o.blur)){
        s.renderer.render(s.scene,s.camera);ctx.drawImage(s.renderer.domElement,0,0,w,h);
      }else try{
        for(const o of groups){
          if(!visible[o.i])continue;
          s.cards.forEach((c,i)=>{c.mat.colorWrite=c.shell.rimMat.colorWrite=i===o.i;c.mesh.renderOrder=c.shell.rear.renderOrder=c.shell.rim.renderOrder=i===o.i?1:0;});
          s.renderer.render(s.scene,s.camera);
          const radius=o.i===main-1?0:o.blur*w/640;
          ctx.save();ctx.filter=radius>0?'blur('+radius.toFixed(2)+'px)':'none';ctx.drawImage(s.renderer.domElement,0,0,w,h);ctx.restore();
        }
      }finally{s.cards.forEach(c=>{c.mat.colorWrite=c.shell.rimMat.colorWrite=true;c.mesh.renderOrder=c.shell.rear.renderOrder=c.shell.rim.renderOrder=0;});}
      updateGizmo(s);return s.output;
    }
    s.renderer.render(s.scene,s.camera);updateGizmo(s);return s.renderer.domElement;
  }
  function dispose(s){if(!s)return;for(const c of s.cards){c.geom.dispose();c.surfaceTexture?.dispose();c.mat.dispose();c.texture.dispose();c.shell.rearGeom.dispose();c.shell.rimGeom.dispose();c.shell.rimMat.dispose();}s.bump.dispose();s.fiber.dispose();for(const tex of s.paperMaps.values())tex.dispose();s.key.shadow.map?.dispose();s.renderer.dispose();s.renderer.forceContextLoss?.();}
  function defaultBackground(d){return !d.bgMediaUrl && (!d.bgPreset||d.bgPreset==='default') && (!d.backdropStyle||d.backdropStyle==='default'||d.backdropStyle==='evidence_wall');}
  // Shared procedural atmosphere for the editor and exported frames. No baked newspapers.
  let atmosphereKey='',atmosphereCanvas=null;
  function atmosphere(d){
    const key=JSON.stringify([d.paperLightAngle,d.paperLightElevation,d.paperLightColor,d.paperBeam,d.paperKeyLight]);
    if(atmosphereCanvas&&key===atmosphereKey)return atmosphereCanvas;
    atmosphereKey=key;const w=640,h=360,c=canvas(w,h),ctx=c.getContext('2d'),im=ctx.createImageData(w,h),r=rng(190);
    const beam=clamp(num(d.paperBeam,68)/100,0,1.5)*clamp(num(d.paperKeyLight,95)/78,0,2),angle=clamp(num(d.paperLightAngle,-70)/90,-1,1), sx=angle<=0?-.015:1.015, sy=clamp(.24-num(d.paperLightElevation,33)/190,-.15,.65),sign=angle<=0?1:-1;
    const tint=/^#[0-9a-f]{6}$/i.test(d.paperLightColor||'')?d.paperLightColor:'#ffcd96',rgb=[1,3,5].map(i=>parseInt(tint.slice(i,i+2),16));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h, dx=(u-sx)*sign,dy=v-sy,dist=Math.hypot(dx,dy*.85),cross=dy-dx*(.32+Math.abs(angle)*.32);
      const core=Math.exp(-dist*5.6),cone=Math.exp(-Math.pow(cross/(.075+Math.max(0,dx)*.49),2)*1.4)*Math.exp(-Math.max(0,dx)*2.7);
      const streak=Math.exp(-Math.pow((cross+.045)/(.026+Math.max(0,dx)*.11),2)*1.3)*Math.exp(-Math.max(0,dx)*5);
      const smoke=(Math.sin(u*19+v*11)+Math.sin(u*37-v*23+Math.sin(v*13))+Math.sin(u*67+v*32))*.85;
      const light=beam*(core*1.02+cone*.57+streak*.48),i=(y*w+x)*4,noise=(r()-.5)*2;
      const edge=1-Math.min(.8,Math.hypot(u-.48,v-.48)*.85);
      [12,21,26].forEach((b,k)=>im.data[i+k]=clamp(b*edge+smoke+noise+rgb[k]*light,0,255));im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);atmosphereCanvas=c;return c;
  }
  function refreshAtmosphere(s,d,t=0){
    if(!s.host)return;
    if(s.background){const canvas=s.background,w=Math.max(1,s.width),h=Math.max(1,s.height);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      const ctx=canvas.getContext('2d');ctx.clearRect(0,0,w,h);drawBackground(ctx,d,w,h,t);}
  }

  function gizmoPoints(s,i){
    const T=window.THREE,c=s.cards[i-1];if(!c?.mesh.visible)return [];
    const center=c.mesh.position.clone(),toScreen=p=>{const v=p.clone().project(s.camera);return {x:(v.x+1)*s.width*.5,y:(1-v.y)*s.height*.5};};
    const origin=toScreen(center),size=Math.max(.3,s.camera.position.distanceTo(center)*.16);
    return [['x',1,0,0,'#ed7775'],['y',0,1,0,'#81d2a2'],['z',0,0,1,'#80aeef']].map(([axis,x,y,z,color])=>{
      const end=toScreen(center.clone().add(new T.Vector3(x,y,z).multiplyScalar(size)));
      // Looking directly down an axis collapses its projection. Offset the depth handle so it stays usable.
      if(Math.hypot(end.x-origin.x,end.y-origin.y)<12){end.x=origin.x+36;end.y=origin.y+32;}
      return {axis,origin,end,color,world:size};
    });
  }
  function updateGizmo(s){
    if(!s.gizmo)return;
    const selected=clamp(Math.round(num(s.lastData.activeCardTab,s.mainPaper||5)),1,6),points=gizmoPoints(s,selected).filter(p=>s.lastData.paperTransformMode!=='depth'||p.axis==='z');
    s.gizmo.setAttribute('viewBox','0 0 '+s.width+' '+s.height);
    s.gizmo.innerHTML=s.lastData.paperGizmo===false?'':points.map(p=>'<line x1="'+p.origin.x+'" y1="'+p.origin.y+'" x2="'+p.end.x+'" y2="'+p.end.y+'" stroke="'+p.color+'" stroke-width="2"/><circle cx="'+p.end.x+'" cy="'+p.end.y+'" r="5" fill="'+p.color+'" stroke="#161822"/><text x="'+(p.end.x+7)+'" y="'+(p.end.y-5)+'" fill="'+p.color+'" font-size="11">'+p.axis.toUpperCase()+'</text>').join('');
  }
  function dragPatch(d,i,patch,phase){
    const result={activeCardTab:i},frames=d['motionKeys'+i];
    if(Array.isArray(frames)&&frames.length){
      const time=Math.round(phase*100),old=poseAt(d,i,phase);
      result['motionKeys'+i]=[...frames.filter(k=>Math.abs(k.t-time)>.01),{...old,...patch,t:time,ease:d['motionEase'+i]||'smooth'}].sort((a,b)=>a.t-b.t);
    }else for(const [k,v] of Object.entries(patch))result[k+i]=v;
    return result;
  }
  function mount(root,d,duration=3) {
    if(!root||!root.isConnected)return null;
    for(const node of mounts)if(!node.isConnected){unmount(node);}
    if(states.has(root))return states.get(root);
    const rect=root.getBoundingClientRect(),s=build(Math.max(1,Math.round(rect.width)||960),Math.max(1,Math.round(rect.height)||540),Math.min(window.devicePixelRatio||1,2));
    if(!s)return null;
    const host=document.createElement('div');host.className='fly-mesh-stage';
    host.style.cssText='position:absolute;inset:0;z-index:4;overflow:hidden;';
    s.output.style.cssText='width:100%;height:100%;display:block;touch-action:none;';
    const bg=canvas(Math.max(1,s.width),Math.max(1,s.height));bg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;';s.background=bg;host.appendChild(bg);s.output.style.position='relative';host.appendChild(s.output);root.appendChild(host);s.host=host;
    const old=root.querySelector('.fly-stage-3d');if(old)old.style.visibility='hidden';
    const hud=root.querySelector('.fly-hud-telemetry');if(hud){s.hud=hud.cloneNode(true);s.hud.style.cssText+=';position:absolute;z-index:6;pointer-events:none;';host.appendChild(s.hud);}
    states.set(root,s);mounts.add(root);
    if(typeof MutationObserver !== 'undefined'){s.observer=new MutationObserver(()=>{if(!root.isConnected)unmount(root);});s.observer.observe(document.body,{childList:true,subtree:true});}
    refreshAtmosphere(s,d);
    if(root.closest('#tpl-modal-preview-stage')||root.closest('#tpl-modal-preview')||root.closest('#tpl-modal')) {
      const dom=s.output,ray=new window.THREE.Raycaster(),pointer=new window.THREE.Vector2();
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:7;';svg.setAttribute('aria-hidden','true');host.appendChild(svg);s.gizmo=svg;
      let drag=null;
      function pick(ev){const r=dom.getBoundingClientRect();pointer.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
        ray.setFromCamera(pointer,s.camera);return ray.intersectObjects(s.cards.filter(c=>c.mesh.visible).map(c=>c.mesh),false)[0]?.object?.userData.card;}
      dom.addEventListener('pointerdown',ev=>{
        const d=s.lastData,rect=dom.getBoundingClientRect(),px=(ev.clientX-rect.left)*s.width/rect.width,py=(ev.clientY-rect.top)*s.height/rect.height,
          selected=clamp(Math.round(num(d.activeCardTab,s.mainPaper||5)),1,6),handle=d.paperGizmo===false?null:gizmoPoints(s,selected).find(p=>(d.paperTransformMode!=='depth'||p.axis==='z')&&Math.hypot(p.end.x-px,p.end.y-py)<17),
          i=handle?selected:pick(ev);if(!i)return;ev.preventDefault();ev.stopPropagation();
        const phase=clamp(s.clock/s.timing.settle,0,1),base=poseAt(d,i,phase),gain=2*Math.tan(rad(s.camera.fov/2))*s.camera.position.distanceTo(s.cards[i-1].mesh.position)/Math.max(1,rect.height)/.017;
        drag={i,handle,gain,sx:s.width/rect.width,sy:s.height/rect.height,x:ev.clientX,y:ev.clientY,base,phase,mode:d.paperTransformMode||'move'};
        dom.setPointerCapture?.(ev.pointerId);
        window.tplSetContextualData?.('headline-fly',{activeCardTab:i});
      });
      dom.addEventListener('pointermove',ev=>{
        if(!drag)return;ev.stopPropagation();const {i,x,y,base,gain,phase,handle,mode,sx,sy}=drag,dx=ev.clientX-x,dy=ev.clientY-y;
        let patch;
        if(mode==='rotate'){const axis=handle?.axis||'z',key=axis==='x'?'pitch':axis==='y'?'yaw':'rot';patch={[key]:base[key]+(dx-dy)*.45};}
        else if(mode==='scale')patch={scale:clamp(base.scale+(dx-dy)*.006,.15,5)};
        else if(mode==='depth')patch={z:Math.round((base.z-dy*gain*.68)*10)/10};
        else if(handle){const vx=handle.end.x-handle.origin.x,vy=handle.end.y-handle.origin.y,k=handle.axis,world=(dx*sx*vx+dy*sy*vy)/Math.max(1,vx*vx+vy*vy)*handle.world;patch={[k]:Math.round(base[k]+world/(k==='z'?.025:k==='y'?-.017:.017))};}
        else if(ev.shiftKey)patch={z:Math.round(base.z-dy*gain*.68)};
        else patch={x:Math.round(base.x+dx*gain),y:Math.round(base.y+dy*gain)};
        window.tplSetContextualData?.('headline-fly',dragPatch(s.lastData,i,patch,phase));
      });
      function finish(){if(!drag)return;window.tplRenderContextualInspector?.('headline-fly');drag=null;}
      dom.addEventListener('pointerup',finish);dom.addEventListener('pointercancel',finish);
      dom.addEventListener('wheel',ev=>{const i=pick(ev)||num(s.lastData.activeCardTab,5);if(!i)return;ev.preventDefault();ev.stopPropagation();const f=clamp(s.clock/s.timing.settle,0,1),p=poseAt(s.lastData,i,f);window.tplSetContextualData?.('headline-fly',dragPatch(s.lastData,i,(ev.shiftKey||s.lastData.paperTransformMode==='depth')?{z:p.z+(ev.deltaY<0?4:-4)}:{scale:clamp(p.scale+(ev.deltaY<0?.04:-.04),.15,5)},f));window.tplRenderContextualInspector?.('headline-fly');},{passive:false});
    }
    step(s,0,d,duration);
    return s;
  }
  function update(root,d){const s=states.get(root);if(!s)return; refreshAtmosphere(s,d);if(s.hud){s.hud.style.display=d.showTelemetry?'flex':'none';const spans=s.hud.querySelectorAll('span');if(spans[0])spans[0].textContent=d.hudLeft||'';if(spans[1])spans[1].textContent=d.hudRight||'';}step(s,s.lastTime,d,s.lastDuration,s.lastFx);}
  function frame(root,t,d,duration,fx){const s=states.get(root);if(!s)return false;const r=root.getBoundingClientRect();if(r.width&&r.height)resize(s,Math.round(r.width),Math.round(r.height));step(s,t,d,duration,fx);return true;}
  function unmount(root){const s=states.get(root);if(!s)return;s.observer?.disconnect();dispose(s);s.host?.remove();const old=root.querySelector('.fly-stage-3d');if(old)old.style.visibility='';states.delete(root);mounts.delete(root);}
  let offline=null;
  function drawBackground(ctx,d,w,h,t=0){
    if(d.paperDisplay==='black'||d.paperDisplay==='overlay'){ctx.fillStyle='#000000';ctx.fillRect(0,0,w,h);return;}
    if(d.bgPreset==='transparent'&&!d.bgMediaUrl)return;
    if(d.paperBackgroundMode==='solid'){ctx.fillStyle=d.paperBackgroundColor||'#111c23';ctx.fillRect(0,0,w,h);}
    else ctx.drawImage(atmosphere(d),0,0,w,h);
    let im;
    if(d.bgMediaUrl && (d.bgMediaType==='video'||/\.(mp4|webm|mov)(\?|$)/i.test(d.bgMediaUrl))){
      if(!videos.has(d.bgMediaUrl)){const v=document.createElement('video');v.crossOrigin='anonymous';v.muted=true;v.preload='auto';v.src=d.bgMediaUrl;videos.set(d.bgMediaUrl,v);}
      const v=videos.get(d.bgMediaUrl);if(Number.isFinite(v.duration)&&v.duration>0&&Math.abs(v.currentTime-t%v.duration)>.15)v.currentTime=t%v.duration;
      if(v.readyState>=2)im=v;
    }else if(d.bgMediaUrl){const v=image(d.bgMediaUrl);if(ready(v))im=v;}
    if(!im)return;
    const iw=im.naturalWidth||im.videoWidth,ih=im.naturalHeight||im.videoHeight,z=clamp(num(d.paperBackgroundScale,100)/100,.2,4),r=Math.max(w/iw,h/ih)*z;
    const bw=iw*r,bh=ih*r,dx=w*num(d.paperBackgroundX,0)/100,dy=h*num(d.paperBackgroundY,0)/100;
    ctx.save();ctx.globalAlpha=clamp(num(d.paperBackgroundOpacity,100)/100,0,1);ctx.drawImage(im,(w-bw)/2+dx,(h-bh)/2+dy,bw,bh);ctx.restore();
  }
  function drawClip(ctx,clip,t,w,h){
    const sc=clip.fxScene||{},entry=sc.entry||{},d=entry.contextualData||{},fx=entry.fx||{};
    if(!offline)offline=build(w,h,1);if(!offline)return false;
    resize(offline,w,h);const speed=num(fx.speed,1),clock=t*(speed<0?1/(1+Math.abs(speed)):speed||1);
    drawBackground(ctx,d,w,h,clock);const result=step(offline,clock,d,clip.duration||3,fx);if(!result)return false;
    ctx.drawImage(result,0,0,w,h);return true;
  }
  // Reusable API for real paper geometry and deterministic offscreen frames.
  window.FlyingPaper3D={mount,update,frame,unmount,has:root=>states.has(root),drawClip,
    prepare(d){return Promise.all([...layouts.flatMap((_,j)=>{const card=getCard(d,j+1);return [card.photo,card.material.surface.url].filter(Boolean);}),'/assets/broadsheet-wall/paper-fiber-cinematic.png'].map(url=>{const im=image(url);if(!im||im.complete)return Promise.resolve();return new Promise(resolve=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});});}));},
    renderFrame(d,t,w,h,duration=3,fx={}){if(!offline)offline=build(w,h,1);if(!offline)return null;resize(offline,w,h);const c=canvas(w,h),g=c.getContext('2d');drawBackground(g,d,w,h,t);g.drawImage(step(offline,t,d,duration,fx),0,0,w,h);return c;},
    build,deform,step,dispose,atmosphere,drawBackground,paperPresets,scanPresets,surfaceSource,materialFor,poseAt,timing,subject,depthLayers,depthOffset, gizmoPoints, dragPatch, getEditTime(){const node=[...mounts].find(n=>n.closest('#tpl-modal-preview-stage')||n.closest('#tpl-modal'));const st=node&&states.get(node);return st?Math.round(clamp(st.clock/st.timing.settle,0,1)*100):0;}};
})();
