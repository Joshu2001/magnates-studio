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
    [-.35,-.06,0,-6,3,5,5.25],[-4.62,-.72,-3.30,22,-16,17,2.10]
  ];
  const formats = { broadsheet: 1.48, newspaper: 1.19, tabloid: 1.34, compact: 1.68 };
  function image(url) {
    if (!url) return null;
    if (!refs.has(url)) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.src = url;
      refs.set(url, im);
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
      paper:v('bgColor','#eee8d9'), ink:v('textColor','#1a1816'), accent:v('accentColor','#b91c1c'), highlightColor:v('hlColor','#facc15'),
      source:v('source'), date:v('date'), kicker:v('kicker'), headline:v('headline'), highlight:v('highlight'), subhead:v('subhead'),
      byline:v('byline'), exhibit:v('exhibit'), font:v('font','Georgia, serif'), fontSize:num(v('fontSize'),i===5?13:11.5),
      photo:v('photo',i===5?'/assets/broadsheet-wall/photos/cinematic-city.webp':'/assets/broadsheet-wall/photos/press-photo-'+(i===6?1:i)+'.webp'), theme:v('theme','newsprint'),
      body1:i===5?d.bodyCol1||'':'', body2:i===5?d.bodyCol2||'':'', mode:d.layoutStyle||'broadsheet',
      cloth:d.paperSimulation==='cloth', grain:clamp(num(d.paperGrain,35),0,100), irregular:clamp(num(d.paperEdge,18),0,100) };
  }
  function paint(c, data, im, mark) {
    const ctx=c.getContext('2d'), w=c.width,h=c.height, m=w*.052, right=w-m, cw=w-2*m;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=data.paper;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='rgba(112,70,29,.24)';ctx.fillRect(0,0,w,h);
    // Natural matte mottling, deterministic and shared across all sheets.
    ctx.save(); ctx.globalAlpha=.44+data.grain/100*.55; ctx.globalCompositeOperation='soft-light';
    const fibers=image('/assets/broadsheet-wall/paper-fiber-cinematic.png');ctx.fillStyle=ctx.createPattern(ready(fibers)?fibers:grain,'repeat');ctx.fillRect(0,0,w,h);ctx.restore();
    const archive=data.mode==='archive';
    if (archive) { ctx.fillStyle='rgba(90,57,14,.13)';ctx.fillRect(0,0,w,h); }
    const edge=ctx.createRadialGradient(w*.48,h*.44,h*.22,w*.48,h*.44,w*.66);
    edge.addColorStop(0,'rgba(65,42,12,0)');edge.addColorStop(1,'rgba(65,42,12,'+(archive?.28:.12)+')');
    ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=data.ink;ctx.strokeStyle=data.ink;ctx.textBaseline='top';
    const family=data.font;
    const isCard=data.mode==='saas'; const isHero=data.i===5;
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
          const r=rng(43+j);ctx.fillStyle=data.highlightColor;ctx.globalAlpha=.75;ctx.beginPath();ctx.moveTo(x-5,y+fs*.48);for(let k=0;k<=16;k++)ctx.lineTo(x+ww*k/16,y+fs*(.47+(r()-.5)*.11));for(let k=16;k>=0;k--)ctx.lineTo(x+ww*k/16,y+fs*(.91+(r()-.5)*.09));ctx.closePath();ctx.fill();ctx.globalAlpha=1;
        }}
        ctx.fillStyle=data.ink;ctx.fillText(line,m,y,cw);offset+=line.length+1;
      });
      ctx.strokeStyle=data.ink;ctx.beginPath();ctx.moveTo(m,photoTop-.015*h);ctx.lineTo(right,photoTop-.015*h);ctx.stroke();
      const pw=cw*.51,px=right-pw,ph=base-photoTop,gap=w*.018,col=(px-m-gap*2)/2;
      if(ready(im)){ctx.save();ctx.filter='saturate(.64) contrast(.94)';cover(ctx,im,px,photoTop,pw,ph);ctx.restore();}
      const heads=[data.subhead||'',data.byline||''];const bodies=[data.body1,data.body2];
      for(let n=0;n<2;n++){const x=m+n*(col+gap);ctx.font='bold '+Math.round(w*.026)+'px '+family;let yy=photoTop+paragraph(ctx,heads[n],x,photoTop,col,w*.028,3)+h*.016;ctx.font=Math.round(w*.0165)+'px '+family;paragraph(ctx,bodies[n],x,yy,col,w*.020,Math.max(0,Math.floor((base-yy)/(w*.020))));}
      ctx.beginPath();ctx.moveTo(m+col+gap/2,photoTop);ctx.lineTo(m+col+gap/2,base);ctx.stroke();ctx.beginPath();ctx.moveTo(m,base+h*.012);ctx.lineTo(right,base+h*.012);ctx.stroke();return;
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
    ctx.globalAlpha=1;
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
      p.setXYZ(i,x*opts.w*.5+Math.sin(y*29+phase)*edgeX*opts.edge+(opts.seed===5?y*opts.w*.04:0),
        y*opts.h*.5+Math.sin(x*37+phase)*edgeY*opts.edge+opts.curve*.22*Math.sin(x*3.5+y*.65)+edgeWave,bow+corner+flap+opts.curl*.35*Math.sin(y*3.1+x)*Math.pow(Math.abs(x),6));
    }
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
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
      rest[k]=u*o.w*.5+Math.sin(v*29+seed)*ex*o.edge+(o.seed===5?v*o.w*.04:0);
      rest[k+1]=v*o.h*.5+Math.sin(u*37+seed)*ey*o.edge+o.curve*.28*Math.sin(u*3.6+v*.9)+o.curve*.31*Math.sin(u*4.1+v*.9)*Math.pow(Math.abs(v),4);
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
    p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();
  }
  function build(w,h,dpr=1) {
    const T=window.THREE;if(!T)return null;
    let renderer;
    try {renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});} catch(_){return null;}
    renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);
    renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.setClearColor(0x000000,0);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,w/h,.1,100);
    const ambient=new T.HemisphereLight(0xfff5df,0x596b88,.85);scene.add(ambient);
    const key=new T.DirectionalLight(0xffedd1,1.10);key.position.set(-4,6,7);key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:30});
    key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.018;key.shadow.bias=-.0001;scene.add(key,key.target);
    const rim=new T.DirectionalLight(0xbcd6eb,.48);rim.position.set(5,1,-5);scene.add(rim);
    const bump=new T.CanvasTexture(grain), fiber=new T.Texture();fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(1.5,1.5);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(5,5);
    const cards=layouts.map((layout,idx)=>{
      const geom=new T.PlaneGeometry(1,1,72,52),c=canvas(1536,1040),texture=new T.CanvasTexture(c);
      texture.encoding=T.sRGBEncoding;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
      const blur={value:0},trans={value:.35};
      const mat=new T.MeshStandardMaterial({map:texture,bumpMap:bump,bumpScale:.018,metalness:0,roughness:.91,side:T.DoubleSide});
      mat.onBeforeCompile=shader=>{
        shader.uniforms.paperBlur=blur;shader.uniforms.paperTransmission=trans;
        shader.fragmentShader='uniform float paperBlur; uniform float paperTransmission;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',[
          '#ifdef USE_MAP','vec4 texelColor = texture2D(map, vUv, paperBlur);','texelColor = mapTexelToLinear(texelColor);',
          'if (!gl_FrontFacing) texelColor.rgb = mix(vec3(.77,.69,.54), texelColor.rgb, paperTransmission);',
          'diffuseColor *= texelColor;','#endif'].join('\n'));
      };
      const mesh=new T.Mesh(geom,mat);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.card=idx+1;scene.add(mesh);
      return {mesh,geom,mat,c,texture,blur,trans,layout,signature:'',lastShape:'',photo:null};
    });
    const output=renderer.isWebGLRenderer?canvas(Math.round(w*dpr),Math.round(h*dpr)):renderer.domElement;
    return {renderer,output,scene,camera,ambient,key,rim,bump,fiber,cards,width:w,height:h,dpr,lastData:{},lastTime:0,lastFx:{},lastDuration:3};
  }
  function resize(s,w,h){if(w!==s.width||h!==s.height){s.width=w;s.height=h;s.camera.aspect=w/h;s.camera.updateProjectionMatrix();s.renderer.setSize(w,h,false);if(s.output!==s.renderer.domElement){s.output.width=Math.round(w*s.dpr);s.output.height=Math.round(h*s.dpr);}}}
  function step(s,t,d={},duration=3,fx={}){
    if(!s)return null;
    s.lastData=d;s.lastTime=t;s.lastFx=fx;s.lastDuration=duration;if(s.host)refreshAtmosphere(s,d);
    const T=window.THREE, speed=clamp(num(d.flySpeed,1),.1,4), time=Math.max(0,num(t,0))*speed, dur=Math.max(.1,duration),
      p=ease(time/dur), spread=clamp(num(d.paperDepthSpread,100)/100,.25,2), drift=d.organicDrift!==false;
    const cloth=d.paperSimulation!=='procedural', settings=cloth?clothSettings(d):null;
    if(!s.fiber.image){const asset=image('/assets/broadsheet-wall/paper-fiber-cinematic.png');if(ready(asset)){s.fiber.image=asset;s.fiber.needsUpdate=true;}}
    const zoom=clamp(num(fx.zoom,1),.3,4), mode=d.wallMotion||'slow-push';
    let camX=-.33+.42*p,camY=.14-.20*p,camZ=8.9-1.0*p;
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
    const lightAngle=rad(num(d.paperLightAngle,-48)), elevation=rad(num(d.paperLightElevation,27));
    s.key.position.set(Math.sin(lightAngle)*8,Math.tan(elevation)*8,Math.cos(lightAngle)*8);s.key.color.set(d.paperLightColor||'#ffcd96');
    s.key.intensity=clamp(num(d.paperKeyLight,78)/100*2.15,0,3.5);s.ambient.intensity=clamp(num(d.paperFillLight,24)/100,0,1.5);
    s.key.shadow.radius=clamp(num(d.shadowRadius,48)/14,1,5);s.rim.intensity=d.specularGlare===false?0:.35;
    const heroDepth=num(d.z5,0)*.025-.6*(1-p);
    s.cards.forEach((c,j)=>{
      const i=j+1,hero=i===5, data=getCard(d,i), lay=c.layout, im=image(data.photo);
      c.mesh.visible=d['visible'+i]!==false;
      const mark=hero?Math.round(ease((time-dur*.43)/Math.max(.12,dur*.28))*28)/28:1;
      const sig=JSON.stringify(data)+'|'+mark+'|'+ready(im)+'|'+fontRevision+'|'+ready(image('/assets/broadsheet-wall/paper-fiber-cinematic.png'));
      if(c.signature!==sig||c.photo!==im){c.signature=sig;c.photo=im;paint(c.c,data,ready(im)?im:null,mark);c.texture.needsUpdate=true;}
      const sc=clamp(num(d['scale'+i],hero?1.06:1),.3,3),ww=lay[6]*sc,hh=ww/(formats[data.format]||1.48)*(hero?1.06:1);
      const m=d['cardMotion'+i]||['float','sway','push','float','sway','float'][j];
      const a=drift&&m!=='none'?1:0,ph=i*1.73;
      const arrive=ease((time-j*num(d.staggerDelay,.28))/.8);
      const orbit=m==='orbit'?Math.sin(time*.8+ph)*.24*a:0;
      const float=m==='float'?Math.sin(time*1.3+ph)*.13*a:0;
      const push=m==='push'?(p-.5)*.6*a:0;
      const sway=m==='sway'?Math.sin(time*1.45+ph)*.11*a:0;
      c.mesh.position.set(lay[0]+num(d['x'+i],0)*.017+(hero?-.28*(1-p):.38*(1-arrive)*Math.sign(lay[0]))+orbit,
        lay[1]-num(d['y'+i],0)*.017+float+(hero?.13*(1-p):0),
        lay[2]*spread+num(d['z'+i],0)*.025+(hero?-.6*(1-p):.24*(1-arrive))+push);
      c.mesh.rotation.set(rad(lay[4]+num(d['pitch'+i],0)+(hero?(1-p)*num(d.tiltAngle,9.5):0))+sway,
        rad(lay[3]+num(d['yaw'+i],0)+(hero?-15*(1-p):0))+orbit,
        rad(lay[5]+num(d['rot'+i],0))+sway*.6);
      const opts={w:ww,h:hh,seed:i,curve:clamp(num(d.paperCurvature,32)/100,0,1)*ww*.24*(hero?1:1.50),
        curl:clamp(num(d.paperCurl,28)/100,0,1)*ww*.45,
        flutter:clamp(num(d.paperFlutter,15)/100,0,1)*ww*.16*a,
        edge:clamp(num(d.paperEdge,18)/100,0,1)*ww*.009};
      opts.curve*=clamp(num(d['wave'+i],100)/100,0,2);opts.curl*=clamp(num(d['curl'+i],100)/100,0,2);opts.flutter*=clamp(num(d['flutter'+i],100)/100,0,2);
      if(cloth){opts.curve*=1.03;opts.curl*=1.08;}
      const shape=JSON.stringify(opts)+'|'+(opts.flutter?time:0);
      if(cloth){
        const key=JSON.stringify([opts,settings]);
        if(!c.cloth||c.clothKey!==key){c.cloth=createCloth(opts,settings);c.clothKey=key;}
        const clothShape='cloth|'+key+'|'+Math.round(time*60);
        if(c.lastShape!==clothShape){clothMesh(c.geom,c.cloth,time);c.lastShape=clothShape;}
      }else if(c.lastShape!==shape){deform(c.geom,time,opts);c.lastShape=shape;c.cloth=null;}
      const bumpMap=s.fiber.image?s.fiber:s.bump;
      if(c.mat.bumpMap!==bumpMap){c.mat.bumpMap=bumpMap;c.mat.needsUpdate=true;}
      c.mat.roughness=clamp(num(d.paperRoughness,85)/100,.35,1);
      c.mat.bumpScale=clamp(num(d.paperGrain,35)/100,0,1)*.13;c.trans.value=clamp(num(d.paperTranslucency,24)/100,0,1);
      const focusDelta=Math.abs(c.mesh.position.z-heroDepth);
      // Mipmap-based lens softness for unfocused sheets; hero stays crisp.
      const defocus=d.dofBokeh===false?0:Math.min(6,focusDelta*1.4)*clamp(num(d.dofBlur,7)/8,0,2);
      const motion=d.motionBlur===false?0:(1-arrive)*clamp(num(d.blurIntensity,32)/32,0,2)*.8;
      c.blur.value=hero?motion*.25:Math.min(5,defocus+motion);
    });
    if(s.output!==s.renderer.domElement){
      const ctx=s.output.getContext('2d'),w=s.output.width,h=s.output.height,visible=s.cards.map(c=>c.mesh.visible),blur=d.dofBokeh===false?0:clamp(num(d.dofBlur,7)/7,0,3)*w/640;
      ctx.clearRect(0,0,w,h);
      // Only three depth groups; visibility is restored for picking and subsequent frames.
      const groups=[[[0,1,3,5],blur*.70],[[4],0],[[2],blur*3.2]];
      for(const [ids,radius] of groups){
        s.cards.forEach((c,i)=>c.mesh.visible=visible[i]&&ids.includes(i));
        s.renderer.render(s.scene,s.camera);
        ctx.save();ctx.filter=radius>0?'blur('+radius.toFixed(2)+'px)':'none';ctx.drawImage(s.renderer.domElement,0,0,w,h);ctx.restore();
      }
      s.cards.forEach((c,i)=>c.mesh.visible=visible[i]);return s.output;
    }
    s.renderer.render(s.scene,s.camera);return s.renderer.domElement;
  }
  function dispose(s){if(!s)return;for(const c of s.cards){c.geom.dispose();c.mat.dispose();c.texture.dispose();}s.bump.dispose();s.fiber.dispose();s.key.shadow.map?.dispose();s.renderer.dispose();s.renderer.forceContextLoss?.();}
  function defaultBackground(d){return !d.bgMediaUrl && (!d.bgPreset||d.bgPreset==='default') && (!d.backdropStyle||d.backdropStyle==='default'||d.backdropStyle==='evidence_wall');}
  // Shared procedural atmosphere for the editor and exported frames. No baked newspapers.
  let atmosphereKey='',atmosphereCanvas=null;
  function atmosphere(d){
    const key=JSON.stringify([d.paperLightAngle,d.paperLightElevation,d.paperLightColor,d.paperBeam,d.paperKeyLight]);
    if(atmosphereCanvas&&key===atmosphereKey)return atmosphereCanvas;
    atmosphereKey=key;const w=640,h=360,c=canvas(w,h),ctx=c.getContext('2d'),im=ctx.createImageData(w,h),r=rng(190);
    const beam=clamp(num(d.paperBeam,82)/100,0,1.5)*clamp(num(d.paperKeyLight,78)/78,0,2),angle=clamp(num(d.paperLightAngle,-48)/90,-1,1), sx=angle<=0?-.015:1.015, sy=clamp(.24-num(d.paperLightElevation,27)/190,-.15,.65),sign=angle<=0?1:-1;
    const tint=/^#[0-9a-f]{6}$/i.test(d.paperLightColor||'')?d.paperLightColor:'#ffcd96',rgb=[1,3,5].map(i=>parseInt(tint.slice(i,i+2),16));
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h, dx=(u-sx)*sign,dy=v-sy,dist=Math.hypot(dx,dy*.85),cross=dy-dx*(.32+Math.abs(angle)*.32);
      const core=Math.exp(-dist*5.6),cone=Math.exp(-Math.pow(cross/(.075+Math.max(0,dx)*.49),2)*1.4)*Math.exp(-Math.max(0,dx)*2.7);
      const streak=Math.exp(-Math.pow((cross+.045)/(.026+Math.max(0,dx)*.11),2)*1.3)*Math.exp(-Math.max(0,dx)*5);
      const smoke=(Math.sin(u*19+v*11)+Math.sin(u*37-v*23+Math.sin(v*13))+Math.sin(u*67+v*32))*.85;
      const light=beam*(core*1.45+cone*.51+streak*.55),i=(y*w+x)*4,noise=(r()-.5)*2;
      const edge=1-Math.min(.8,Math.hypot(u-.48,v-.48)*.85);
      [12,21,26].forEach((b,k)=>im.data[i+k]=clamp(b*edge+smoke+noise+rgb[k]*light,0,255));im.data[i+3]=255;
    }
    ctx.putImageData(im,0,0);atmosphereCanvas=c;return c;
  }
  function refreshAtmosphere(s,d){if(!s.host)return;if(defaultBackground(d)){const c=atmosphere(d);if(s.atmosphere!==c){s.atmosphere=c;s.host.style.backgroundImage='url('+c.toDataURL()+')';}s.host.style.backgroundSize='100% 100%';}else {s.host.style.backgroundImage='none';s.atmosphere=null;}}

  function mount(root,d,duration=3) {
    if(!root||!root.isConnected)return null;
    for(const node of mounts)if(!node.isConnected){unmount(node);}
    if(states.has(root))return states.get(root);
    const rect=root.getBoundingClientRect(),s=build(Math.max(1,Math.round(rect.width)||960),Math.max(1,Math.round(rect.height)||540),Math.min(window.devicePixelRatio||1,2));
    if(!s)return null;
    const host=document.createElement('div');host.className='fly-mesh-stage';
    host.style.cssText='position:absolute;inset:0;z-index:4;overflow:hidden;';
    s.output.style.cssText='width:100%;height:100%;display:block;touch-action:none;';
    host.appendChild(s.output);root.appendChild(host);s.host=host;
    const old=root.querySelector('.fly-stage-3d');if(old)old.style.visibility='hidden';
    const hud=root.querySelector('.fly-hud-telemetry');if(hud){s.hud=hud.cloneNode(true);s.hud.style.cssText+=';position:absolute;z-index:6;pointer-events:none;';host.appendChild(s.hud);}
    states.set(root,s);mounts.add(root);
    if(typeof MutationObserver !== 'undefined'){s.observer=new MutationObserver(()=>{if(!root.isConnected)unmount(root);});s.observer.observe(document.body,{childList:true,subtree:true});}
    refreshAtmosphere(s,d);
    if(root.closest('#tpl-modal-preview-stage')||root.closest('#tpl-modal-preview')||root.closest('#tpl-modal')) {
      const dom=s.output,ray=new window.THREE.Raycaster(),pointer=new window.THREE.Vector2();
      let drag=null;
      function pick(ev){const r=dom.getBoundingClientRect();pointer.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
        ray.setFromCamera(pointer,s.camera);return ray.intersectObjects(s.cards.filter(c=>c.mesh.visible).map(c=>c.mesh),false)[0]?.object?.userData.card;}
      dom.addEventListener('pointerdown',ev=>{const i=pick(ev);if(!i)return;ev.preventDefault();ev.stopPropagation();const d=s.lastData;const rect=dom.getBoundingClientRect();const gain=2*Math.tan(rad(s.camera.fov/2))*s.camera.position.distanceTo(s.cards[i-1].mesh.position)/Math.max(1,rect.height)/.017;drag={i,gain,x:ev.clientX,y:ev.clientY,ox:num(d['x'+i],0),oy:num(d['y'+i],0)};dom.setPointerCapture?.(ev.pointerId);});
      dom.addEventListener('pointermove',ev=>{if(!drag)return;ev.stopPropagation();const {i,x,y,ox,oy,gain}=drag;window.tplSetContextualData?.('headline-fly',{['x'+i]:Math.round(ox+(ev.clientX-x)*gain),['y'+i]:Math.round(oy+(ev.clientY-y)*gain),activeCardTab:i});});
      function finish(){if(!drag)return;window.tplSetContextualData?.('headline-fly',{activeCardTab:drag.i});window.tplRenderContextualInspector?.('headline-fly');drag=null;}
      dom.addEventListener('pointerup',finish);dom.addEventListener('pointercancel',finish);
      dom.addEventListener('wheel',ev=>{const i=pick(ev);if(!i)return;ev.preventDefault();ev.stopPropagation();window.tplSetContextualData?.('headline-fly',{['scale'+i]:clamp(num(s.lastData['scale'+i],1)+(ev.deltaY<0?.04:-.04),.65,1.45),activeCardTab:i});window.tplRenderContextualInspector?.('headline-fly');},{passive:false});
    }
    step(s,0,d,duration);
    return s;
  }
  function update(root,d){const s=states.get(root);if(!s)return; refreshAtmosphere(s,d);if(s.hud){s.hud.style.display=d.showTelemetry?'flex':'none';const spans=s.hud.querySelectorAll('span');if(spans[0])spans[0].textContent=d.hudLeft||'';if(spans[1])spans[1].textContent=d.hudRight||'';}step(s,s.lastTime,d,s.lastDuration,s.lastFx);}
  function frame(root,t,d,duration,fx){const s=states.get(root);if(!s)return false;const r=root.getBoundingClientRect();if(r.width&&r.height)resize(s,Math.round(r.width),Math.round(r.height));step(s,t,d,duration,fx);return true;}
  function unmount(root){const s=states.get(root);if(!s)return;s.observer?.disconnect();dispose(s);s.host?.remove();const old=root.querySelector('.fly-stage-3d');if(old)old.style.visibility='';states.delete(root);mounts.delete(root);}
  let offline=null;
  function drawBackground(ctx,d,w,h,t=0){
    if(d.bgPreset==='transparent'&&!d.bgMediaUrl)return;
    if(d.bgMediaUrl && (d.bgMediaType==='video'||/\.(mp4|webm|mov)(\?|$)/i.test(d.bgMediaUrl))){
      if(!videos.has(d.bgMediaUrl)){const v=document.createElement('video');v.crossOrigin='anonymous';v.muted=true;v.preload='auto';v.src=d.bgMediaUrl;videos.set(d.bgMediaUrl,v);}
      const v=videos.get(d.bgMediaUrl);if(Number.isFinite(v.duration)&&v.duration>0&&Math.abs(v.currentTime-t%v.duration)>.15)v.currentTime=t%v.duration;
      if(v.readyState>=2){const r=Math.max(w/v.videoWidth,h/v.videoHeight),sw=w/r,sh=h/r;ctx.drawImage(v,(v.videoWidth-sw)/2,(v.videoHeight-sh)/2,sw,sh,0,0,w,h);return;}
    }else{const im=image(d.bgMediaUrl);if(ready(im)){cover(ctx,im,0,0,w,h);return;}}
    ctx.drawImage(atmosphere(d),0,0,w,h);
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
    prepare(d){return Promise.all([...layouts.map((_,j)=>getCard(d,j+1).photo),'/assets/broadsheet-wall/paper-fiber-cinematic.png'].map(url=>{const im=image(url);if(!im||im.complete)return Promise.resolve();return new Promise(resolve=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});});}));},
    renderFrame(d,t,w,h,duration=3,fx={}){if(!offline)offline=build(w,h,1);if(!offline)return null;resize(offline,w,h);const c=canvas(w,h),g=c.getContext('2d');drawBackground(g,d,w,h,t);g.drawImage(step(offline,t,d,duration,fx),0,0,w,h);return c;},
    build,deform,step,dispose,atmosphere};
})();
