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
    // x, y, z, yaw, pitch, roll, width. Negative Z = behind the hero.
    [-3.70, 1.83, -1.35,  28, -13, -12, 3.75],
    [ 3.46, 1.92, -3.25, -24,  12,  13, 3.35],
    [-4.00,-2.09,  1.10, -29,  19, -19, 3.65],
    [ 3.68,-1.47, -0.85, -35, -17,  16, 3.50],
    [ 0.00, 0.04,  0.00,  -5,   3,  -2, 4.95]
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
    return {i, format:v('format',i===5?'broadsheet':(i===2||i===4?'tabloid':'newspaper')),
      paper:v('bgColor','#eee8d9'), ink:v('textColor','#1a1816'), accent:v('accentColor','#b91c1c'), highlightColor:v('hlColor','#facc15'),
      source:v('source'), date:v('date'), kicker:v('kicker'), headline:v('headline'), highlight:v('highlight'), subhead:v('subhead'),
      byline:v('byline'), exhibit:v('exhibit'), font:v('font','Georgia, serif'), fontSize:num(v('fontSize'),i===5?13:11.5),
      photo:v('photo','/assets/broadsheet-wall/photos/press-photo-'+i+'.webp'), theme:v('theme','newsprint'),
      body1:i===5?d.bodyCol1||'':'', body2:i===5?d.bodyCol2||'':'', mode:d.layoutStyle||'broadsheet',
      cloth:d.paperSimulation==='cloth', grain:clamp(num(d.paperGrain,35),0,100), irregular:clamp(num(d.paperEdge,18),0,100) };
  }
  function paint(c, data, im, mark) {
    const ctx=c.getContext('2d'), w=c.width,h=c.height, m=w*.052, right=w-m, cw=w-2*m;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=data.paper;ctx.fillRect(0,0,w,h);
    if(data.cloth){ctx.fillStyle='rgba(146,100,53,.10)';ctx.fillRect(0,0,w,h);}
    // Natural matte mottling, deterministic and shared across all sheets.
    ctx.save(); ctx.globalAlpha=data.grain/100*.17; ctx.globalCompositeOperation='soft-light';
    const fibers=data.cloth?image('/assets/broadsheet-wall/paper-fiber.png'):null;ctx.fillStyle=ctx.createPattern(ready(fibers)?fibers:grain,'repeat');ctx.fillRect(0,0,w,h);ctx.restore();
    const archive=data.mode==='archive';
    if (archive) { ctx.fillStyle='rgba(90,57,14,.13)';ctx.fillRect(0,0,w,h); }
    const edge=ctx.createRadialGradient(w*.48,h*.44,h*.22,w*.48,h*.44,w*.66);
    edge.addColorStop(0,'rgba(65,42,12,0)');edge.addColorStop(1,'rgba(65,42,12,'+(archive?.28:.12)+')');
    ctx.fillStyle=edge;ctx.fillRect(0,0,w,h);
    ctx.fillStyle=data.ink;ctx.strokeStyle=data.ink;ctx.textBaseline='top';
    const family=data.font;
    const isCard=data.mode==='saas'; const isHero=data.i===5;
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
      const bow=opts.curve*(.74*x*x-.38*y*y+.28*x*y+.14*Math.sin(x*3+y*2+phase));
      const corner=opts.curl*Math.pow(Math.max(0,x*.65+y*.65),2)*Math.sign(opts.seed%2-.5);
      const flap=opts.flutter*Math.sin(t*2.1+phase+x*2.9+y*1.7)*(.07+.55*edgeX+.35*edgeY);
      p.setXYZ(i,x*opts.w*.5+Math.sin(y*29+phase)*edgeX*opts.edge,
        y*opts.h*.5+Math.sin(x*37+phase)*edgeY*opts.edge,bow+corner+flap);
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
      rest[k]=u*o.w*.5+Math.sin(v*29+seed)*ex*o.edge;
      rest[k+1]=v*o.h*.5+Math.sin(u*37+seed)*ey*o.edge+o.curve*.28*Math.sin(u*3.6+v*.9);
      rest[k+2]=o.curve*(.84*Math.sin(u*2.9+v*.63)+.42*Math.cos(v*3.2-u*.7)+.33*u*v)
        +o.curl*(Math.pow(Math.max(0,u*.65+v*.65),2)-.55*Math.pow(Math.max(0,-u*.75-v*.45),2));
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
      drag=1-(.012+s.clothDamping*.095),wind=s.clothWind*(.5+o.flutter/o.w*12),phase=o.seed*2.17,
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
    renderer.outputEncoding=T.sRGBEncoding;renderer.setClearColor(0x000000,0);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,w/h,.1,100);
    const ambient=new T.HemisphereLight(0xfff5df,0x596b88,.85);scene.add(ambient);
    const key=new T.DirectionalLight(0xffedd1,1.10);key.position.set(-4,6,7);key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:30});
    key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.018;key.shadow.bias=-.0001;scene.add(key,key.target);
    const rim=new T.DirectionalLight(0xbcd6eb,.48);rim.position.set(5,1,-5);scene.add(rim);
    const bump=new T.CanvasTexture(grain), fiber=new T.Texture();fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.repeat.set(2,2);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(5,5);
    const cards=layouts.map((layout,idx)=>{
      const geom=new T.PlaneGeometry(1,1,44,32),c=canvas(1536,1040),texture=new T.CanvasTexture(c);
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
    return {renderer,scene,camera,ambient,key,rim,bump,fiber,cards,width:w,height:h,dpr,lastData:{},lastTime:0,lastFx:{},lastDuration:3};
  }
  function resize(s,w,h){if(w!==s.width||h!==s.height){s.width=w;s.height=h;s.camera.aspect=w/h;s.camera.updateProjectionMatrix();s.renderer.setSize(w,h,false);}}
  function step(s,t,d={},duration=3,fx={}){
    if(!s)return null;
    s.lastData=d;s.lastTime=t;s.lastFx=fx;s.lastDuration=duration;
    const T=window.THREE, speed=clamp(num(d.flySpeed,1),.1,4), time=Math.max(0,num(t,0))*speed, dur=Math.max(.1,duration),
      p=ease(time/dur), spread=clamp(num(d.paperDepthSpread,100)/100,.25,2), drift=d.organicDrift!==false;
    const cloth=d.paperSimulation==='cloth', settings=cloth?clothSettings(d):null;
    if(cloth&&!s.fiber.image){const asset=image('/assets/broadsheet-wall/paper-fiber.png');if(ready(asset)){s.fiber.image=asset;s.fiber.needsUpdate=true;}}
    const zoom=clamp(num(fx.zoom,1),.3,4), mode=d.wallMotion||'slow-push';
    let camX=-.5+.84*p,camY=.21-.30*p,camZ=9.65-1.7*p;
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
    s.key.intensity=clamp(num(d.paperKeyLight,78)/100*1.5,.12,2.4);s.ambient.intensity=.65+(1-clamp(num(d.shadowAlpha,.55),0,1))*.42;
    if(cloth){s.ambient.intensity*=.68;s.key.intensity*=1.1;}
    s.key.shadow.radius=clamp(num(d.shadowRadius,48)/14,1,5);s.rim.intensity=d.specularGlare===false?.08:.48;
    const heroDepth=num(d.z5,0)*.025-.6*(1-p);
    s.cards.forEach((c,j)=>{
      const i=j+1,hero=i===5, data=getCard(d,i), lay=cloth?[[ -4.05,2.68,-1.65,29,-13,-24,3.35],[4.18,2.3,-3.3,-24,12,13,2.8],[-2.92,-2.53,.85,-12,-14,-15,4.55],[4.06,-1.63,-.9,-35,-17,19,3.5],[-.36,.09,0,-5,3,3,4.95]][j]:c.layout, im=image(data.photo);
      c.mesh.visible=d['visible'+i]!==false;
      const mark=hero?Math.round(ease((time-dur*.43)/Math.max(.12,dur*.28))*28)/28:1;
      const sig=JSON.stringify(data)+'|'+mark+'|'+ready(im)+'|'+fontRevision+'|'+(cloth&&ready(image('/assets/broadsheet-wall/paper-fiber.png')));
      if(c.signature!==sig||c.photo!==im){c.signature=sig;c.photo=im;paint(c.c,data,ready(im)?im:null,mark);c.texture.needsUpdate=true;}
      const sc=clamp(num(d['scale'+i],hero?1.06:1),.3,3),ww=lay[6]*sc*(cloth&&hero?1.02:1),hh=ww/(formats[data.format]||1.48)*(cloth&&hero?1.10:1);
      const m=d['cardMotion'+i]||['float','sway','push','float','sway'][j];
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
      const opts={w:ww,h:hh,seed:i,curve:clamp(num(d.paperCurvature,32)/100,0,1)*ww*.19*(hero?1:1.35),
        curl:clamp(num(d.paperCurl,28)/100,0,1)*ww*.36,
        flutter:clamp(num(d.paperFlutter,15)/100,0,1)*ww*.16*a,
        edge:clamp(num(d.paperEdge,18)/100,0,1)*ww*.009};
      if(cloth){opts.curve*=1.83;opts.curl*=1.58;}
      const shape=JSON.stringify(opts)+'|'+(opts.flutter?time:0);
      if(cloth){
        const key=JSON.stringify([opts,settings]);
        if(!c.cloth||c.clothKey!==key){c.cloth=createCloth(opts,settings);c.clothKey=key;}
        const clothShape='cloth|'+key+'|'+Math.round(time*60);
        if(c.lastShape!==clothShape){clothMesh(c.geom,c.cloth,time);c.lastShape=clothShape;}
      }else if(c.lastShape!==shape){deform(c.geom,time,opts);c.lastShape=shape;c.cloth=null;}
      const bumpMap=cloth&&s.fiber.image?s.fiber:s.bump;
      if(c.mat.bumpMap!==bumpMap){c.mat.bumpMap=bumpMap;c.mat.needsUpdate=true;}
      c.mat.roughness=clamp(num(d.paperRoughness,85)/100,.35,1);
      c.mat.bumpScale=clamp(num(d.paperGrain,35)/100,0,1)*.038;c.trans.value=clamp(num(d.paperTranslucency,24)/100,0,1);
      const focusDelta=Math.abs(c.mesh.position.z-heroDepth);
      // Mipmap-based lens softness for unfocused sheets; hero stays crisp.
      const defocus=d.dofBokeh===false?0:Math.min(4,focusDelta*.75)*clamp(num(d.dofBlur,7)/8,0,2);
      const motion=d.motionBlur===false?0:(1-arrive)*clamp(num(d.blurIntensity,32)/32,0,2)*.8;
      c.blur.value=hero?motion*.25:Math.min(5,defocus+motion);
    });
    s.renderer.render(s.scene,s.camera);return s.renderer.domElement;
  }
  function dispose(s){if(!s)return;for(const c of s.cards){c.geom.dispose();c.mat.dispose();c.texture.dispose();}s.bump.dispose();s.fiber.dispose();s.key.shadow.map?.dispose();s.renderer.dispose();s.renderer.forceContextLoss?.();}
  function defaultBackground(d){return !d.bgMediaUrl && (!d.bgPreset||d.bgPreset==='default') && (!d.backdropStyle||d.backdropStyle==='default'||d.backdropStyle==='evidence_wall');}
  const BACKGROUND='radial-gradient(ellipse at 30% 24%, #35404a 0%, #171c24 39%, #08090e 82%)';
  function mount(root,d,duration=3) {
    if(!root||!root.isConnected)return null;
    for(const node of mounts)if(!node.isConnected){unmount(node);}
    if(states.has(root))return states.get(root);
    const rect=root.getBoundingClientRect(),s=build(Math.max(1,Math.round(rect.width)||960),Math.max(1,Math.round(rect.height)||540),Math.min(window.devicePixelRatio||1,2));
    if(!s)return null;
    const host=document.createElement('div');host.className='fly-mesh-stage';
    host.style.cssText='position:absolute;inset:0;z-index:4;overflow:hidden;';
    s.renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none;';
    host.appendChild(s.renderer.domElement);root.appendChild(host);s.host=host;
    const old=root.querySelector('.fly-stage-3d');if(old)old.style.visibility='hidden';
    const hud=root.querySelector('.fly-hud-telemetry');if(hud){s.hud=hud.cloneNode(true);s.hud.style.cssText+=';position:absolute;z-index:6;pointer-events:none;';host.appendChild(s.hud);}
    states.set(root,s);mounts.add(root);
    if(typeof MutationObserver !== 'undefined'){s.observer=new MutationObserver(()=>{if(!root.isConnected)unmount(root);});s.observer.observe(document.body,{childList:true,subtree:true});}
    s.host.style.background=defaultBackground(d)?BACKGROUND:'transparent';
    if(root.closest('#tpl-modal-preview-stage')) {
      const dom=s.renderer.domElement,ray=new window.THREE.Raycaster(),pointer=new window.THREE.Vector2();
      let drag=null;
      function pick(ev){const r=dom.getBoundingClientRect();pointer.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);
        ray.setFromCamera(pointer,s.camera);return ray.intersectObjects(s.cards.filter(c=>c.mesh.visible).map(c=>c.mesh),false)[0]?.object?.userData.card;}
      dom.addEventListener('pointerdown',ev=>{const i=pick(ev);if(!i)return;ev.stopPropagation();const d=s.lastData;drag={i,x:ev.clientX,y:ev.clientY,ox:num(d['x'+i],0),oy:num(d['y'+i],0)};dom.setPointerCapture?.(ev.pointerId);});
      dom.addEventListener('pointermove',ev=>{if(!drag)return;ev.stopPropagation();const {i,x,y,ox,oy}=drag;window.tplSetContextualData?.('headline-fly',{['x'+i]:Math.round(ox+ev.clientX-x),['y'+i]:Math.round(oy+ev.clientY-y),activeCardTab:i});});
      function finish(){if(!drag)return;window.tplSetContextualData?.('headline-fly',{activeCardTab:drag.i});window.tplRenderContextualInspector?.('headline-fly');drag=null;}
      dom.addEventListener('pointerup',finish);dom.addEventListener('pointercancel',finish);
      dom.addEventListener('wheel',ev=>{const i=pick(ev);if(!i)return;ev.preventDefault();ev.stopPropagation();window.tplSetContextualData?.('headline-fly',{['scale'+i]:clamp(num(s.lastData['scale'+i],1)+(ev.deltaY<0?.04:-.04),.65,1.45),activeCardTab:i});window.tplRenderContextualInspector?.('headline-fly');},{passive:false});
    }
    step(s,0,d,duration);
    return s;
  }
  function update(root,d){const s=states.get(root);if(!s)return; s.host.style.background=defaultBackground(d)?BACKGROUND:'transparent';if(s.hud){s.hud.style.display=d.showTelemetry?'flex':'none';const spans=s.hud.querySelectorAll('span');if(spans[0])spans[0].textContent=d.hudLeft||'';if(spans[1])spans[1].textContent=d.hudRight||'';}step(s,s.lastTime,d,s.lastDuration,s.lastFx);}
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
    const gr=ctx.createRadialGradient(w*.3,h*.24,0,w*.3,h*.24,w*.8);
    gr.addColorStop(0,'#35404a');gr.addColorStop(.45,'#171c24');gr.addColorStop(1,'#08090e');ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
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
    prepare(d){return Promise.all([...layouts.map((_,j)=>getCard(d,j+1).photo),...(d.paperSimulation==='cloth'?['/assets/broadsheet-wall/paper-fiber.png']:[])].map(url=>{const im=image(url);if(!im||im.complete)return Promise.resolve();return new Promise(resolve=>{im.addEventListener('load',resolve,{once:true});im.addEventListener('error',resolve,{once:true});});}));},
    renderFrame(d,t,w,h,duration=3,fx={}){if(!offline)offline=build(w,h,1);if(!offline)return null;resize(offline,w,h);const c=canvas(w,h),g=c.getContext('2d');drawBackground(g,d,w,h,t);g.drawImage(step(offline,t,d,duration,fx),0,0,w,h);return c;},
    build,deform,step,dispose};
})();
