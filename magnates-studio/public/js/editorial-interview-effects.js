/* Editable cinematic interview and tension flash renderers. */
(() => {
  'use strict';
  const base = '/assets/editorial-motion/';
  const fields = {
    'interview-cutin': [
      ['interviewBg', 'Wide interview image', 'image', null, null, base + 'interview-wide.webp'],
      ['closeImage', 'Guest close-up / cutout', 'image', null, null, base + 'interview-close.webp'],
      ['subjectName', 'Speaker name', 'string', null, null, 'JOHN DOE'],
      ['subjectTitle', 'Role / subtitle', 'string', null, null, 'FORMER CEO, COMPANY INC.'],
      ['metaTag', 'Section label', 'string', null, null, 'INTERVIEW / EXPERT ANALYSIS'],
      ['nameColor', 'Name color', '#ffffff'],
      ['subtitleColor', 'Subtitle color', '#aeb8c8'],
      ['accentColor', 'Accent color', '#ef4444'],
      ['showLowerThird', 'Show lower third', ['On', 'Off']],
      ['cutAt', 'Punch-in timing', 0.1, 0.9, 0.01, 0.56],
      ['zoom', 'Punch-in scale', 1, 2.4, 0.02, 1.38],
      ['motion', 'Camera drift', 0, 1, 0.01, 0.48],
      ['dust', 'Ambient dust', 0, 1, 0.01, 0.16]
    ],
    'tension-text': [
      ['beforeImage', 'Before scene', 'image', null, null, base + 'celebration.webp'],
      ['interviewImage', 'Interview scene', 'image', null, null, base + 'interview-wide.webp'],
      ['cue', 'Top cue', 'string', null, null, 'KEY TESTIMONY'],
      ['text', 'Center text', 'string', null, null, 'LOST...'],
      ['textColor', 'Text color', '#f8fafc'],
      ['accentColor', 'Cue color', '#fbbf24'],
      ['fontFamily', 'Typeface', ['Space Grotesk', 'Inter', 'Georgia', 'JetBrains Mono']],
      ['motion', 'Text motion', ['Soft focus', 'Quick punch', 'Tracking reveal', 'Flicker cut']],
      ['intensity', 'Flash intensity', 0, 1, 0.01, 0.68],
      ['pace', 'Scene pace (seconds)', 0.45, 2.5, 0.05, 0.82],
      ['zoom', 'Camera push', 1, 1.2, 0.01, 1.055],
      ['cuePosition', 'Cue height', 4, 24, 1, 8]
    ]
  };
  const cache = new Map();
  const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));
  const smooth = n => { n=clamp(n); return n*n*(3-2*n); };
  function img(src) {
    if (!src) return null;
    if (!cache.has(src)) { const i = new Image(); i.src = src; cache.set(src, i); }
    const i=cache.get(src); return i.complete && i.naturalWidth ? i : null;
  }
  function paint(ctx, src, w, h, {scale=1, x=0,y=0,alpha=1,filter='none'}={}) {
    const i=img(src); if(!i)return false;
    const s=Math.max(w/i.naturalWidth,h/i.naturalHeight)*scale;
    ctx.save();ctx.globalAlpha=alpha;ctx.filter=filter;ctx.drawImage(i,(w-i.naturalWidth*s)/2+x,(h-i.naturalHeight*s)/2+y,i.naturalWidth*s,i.naturalHeight*s);ctx.restore();return true;
  }
  function shade(ctx,w,h,amount=.6){const g=ctx.createLinearGradient(0,h*.42,0,h);g.addColorStop(0,'rgba(3,6,12,0)');g.addColorStop(1,`rgba(3,6,12,${amount})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
  function lowerThird(ctx,w,h,c){
    if(c.showLowerThird==='Off')return;
    const x=w*.065,y=h*.748,bw=w*.87,bh=h*.14,accent=c.accentColor||'#ef4444';ctx.save();
    ctx.fillStyle='rgba(8,12,20,.8)';ctx.strokeStyle='rgba(255,255,255,.24)';ctx.lineWidth=Math.max(1,w/960);ctx.beginPath();ctx.roundRect(x,y,bw,bh,8);ctx.fill();ctx.stroke();
    const g=ctx.createLinearGradient(x,y,x,y+bh);g.addColorStop(0,accent);g.addColorStop(1,'#f59e0b');ctx.fillStyle=g;ctx.fillRect(x+bw*.025,y+bh*.16,Math.max(3,w*.006),bh*.68);
    ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillStyle=c.nameColor||'#fff';ctx.font=`800 ${h*.041}px Arial,sans-serif`;ctx.fillText(String(c.subjectName||'JOHN DOE').slice(0,36),x+bw*.055,y+bh*.48);
    ctx.fillStyle=c.subtitleColor||'#aeb8c8';ctx.font=`600 ${h*.023}px Arial,sans-serif`;ctx.fillText(String(c.subjectTitle||'FORMER CEO, COMPANY INC.').slice(0,56),x+bw*.055,y+bh*.78);
    ctx.fillStyle='#e5eaf2';ctx.font=`700 ${h*.018}px Arial,sans-serif`;ctx.fillText(String(c.metaTag||'INTERVIEW / EXPERT ANALYSIS').toUpperCase().slice(0,64),x,y-h*.018);ctx.restore();
  }
  function draw(ctx,w,h,tpl,c={},time=0,duration=2){
    const id=tpl?.id;if(!fields[id])return false;const t=clamp(time/Math.max(.01,duration));
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.fillStyle='#080b10';ctx.fillRect(0,0,w,h);
    if(id==='interview-cutin'){
      const cut=Number(c.cutAt??.56),hit=smooth((t-cut)/.12),motion=Number(c.motion??.48),push=Number(c.zoom??1.38);
      const dx=Math.sin(time*.4)*w*.006*motion,dy=Math.cos(time*.31)*h*.004*motion;
      paint(ctx,c.interviewBg||base+'interview-wide.webp',w,h,{scale:1.035+hit*(push-1),x:dx,y:dy,filter:'brightness(.84) contrast(1.08) saturate(.94)'});
      // Cut to the dedicated close-up plate and punch the camera in on impact.
      if(hit>0) paint(ctx,c.closeImage||base+'interview-close.webp',w,h,{scale:1.025+hit*(push-1),x:-dx*.5,y:dy*.25,alpha:hit,filter:'brightness(.88) contrast(1.08) saturate(.94)'});
      shade(ctx,w,h,.68);lowerThird(ctx,w,h,c);
      const dust=Number(c.dust??.16);if(dust>0){ctx.save();for(let j=0;j<42;j++){const x=((j*137.51+Math.sin(time*.15+j)*13)%w+w)%w,y=((j*79.3-time*(7+j%9)*dust)%h+h)%h;ctx.globalAlpha=dust*(.08+(j%5)*.018);ctx.fillStyle='#f8dfb0';ctx.beginPath();ctx.arc(x,y,Math.max(.7,w*.001*(j%3+1)),0,Math.PI*2);ctx.fill();}ctx.restore();}
    }else{
      const pace=Math.max(.25,Number(c.pace??.82)),phase=(time/pace)%2,blend=smooth((phase-.78)/.2),first=c.beforeImage||base+'celebration.webp',second=c.interviewImage||base+'interview-wide.webp';
      paint(ctx,first,w,h,{scale:1.025+blend*(Number(c.zoom??1.055)-1),alpha:1-blend,filter:'brightness(.63) contrast(1.1) saturate(.78)'});
      paint(ctx,second,w,h,{scale:1.025+blend*.025,alpha:blend,filter:'brightness(.55) contrast(1.12) saturate(.74)'});shade(ctx,w,h,.4);
      const impact=phase>.8&&phase<1.18?Math.sin((phase-.8)/.38*Math.PI)*Number(c.intensity??.68):0;if(impact){ctx.fillStyle=`rgba(255,240,218,${impact*.15})`;ctx.fillRect(0,0,w,h)}
      const reveal=smooth((phase-.14)/.22),motion=c.motion||'Soft focus',text=String(c.text||'LOST...').toUpperCase(),font=String(c.fontFamily||'Space Grotesk');
      ctx.save();ctx.globalAlpha=motion==='Flicker cut'&&impact>.4?.52:reveal;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`900 ${h*.084*(1+impact*.1)}px "${font}",Arial,sans-serif`;ctx.fillStyle=c.textColor||'#f8fafc';ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=h*.025;ctx.shadowOffsetY=h*.008;
      if(motion==='Tracking reveal')ctx.letterSpacing=`${(1-reveal)*w*.045}px`;ctx.fillText(text,w*.5,h*.51+(motion==='Quick punch'?(1-reveal)*h*.03:0),w*.84);ctx.restore();
      ctx.save();ctx.globalAlpha=.75;ctx.textAlign='center';ctx.textBaseline='top';ctx.font=`700 ${h*.018}px "JetBrains Mono",monospace`;ctx.fillStyle=c.accentColor||'#fbbf24';ctx.letterSpacing=`${w*.002}px`;ctx.fillText(String(c.cue||'KEY TESTIMONY').toUpperCase(),w*.5,h*Number(c.cuePosition??8)/100,w*.7);ctx.restore();
    }
    ctx.restore();return true;
  }
  window.EditorialInterview={fields,draw,supports:id=>Object.hasOwn(fields,id)};
})();
