/* Deterministic, offline-capable cinematic sound presets.
 * Rendered samples are shared by preview and WAV export; no global audio hooks.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CinematicProceduralSound = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const presets = Object.freeze([
    Object.freeze({id:'air-whoosh', label:'Air whoosh', category:'Transitions', duration:0.8}),
    Object.freeze({id:'soft-sweep', label:'Soft sweep', category:'Transitions', duration:1.5}),
    Object.freeze({id:'cinematic-impact', label:'Cinematic impact', category:'Transitions', duration:1.2}),
    Object.freeze({id:'paper-rustle', label:'Paper rustle', category:'Paper', duration:1.4}),
    Object.freeze({id:'paper-tear', label:'Paper tear', category:'Paper', duration:1.1}),
    Object.freeze({id:'rain-ambience', label:'Rain ambience', category:'Ambience', duration:8}),
    Object.freeze({id:'room-tone', label:'Room tone', category:'Ambience', duration:8})
  ]);
  const lookup = new Map(presets.map(p => [p.id, p]));
  const clamp = (x,lo,hi) => Math.min(hi, Math.max(lo,x));
  const finite = (n,fallback) => Number.isFinite(Number(n)) ? Number(n) : fallback;
  function hashSeed(value) {
    let h=2166136261; const str=String(value ?? 1);
    for(let i=0;i<str.length;i++) h=Math.imul(h^str.charCodeAt(i),16777619);
    return h>>>0;
  }
  function random(seed) {
    let state=hashSeed(seed);
    return function(){ state=(state+0x6D2B79F5)|0; let x=state; x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296; };
  }
  function parameters(options) {
    const o=options || {}, preset=lookup.get(o.preset || 'air-whoosh');
    if(!preset) throw new RangeError('Unknown sound preset: '+String(o.preset));
    return {preset:preset.id, duration:clamp(finite(o.duration,preset.duration),.05,30), sampleRate:Math.round(clamp(finite(o.sampleRate,44100),8000,96000)), volume:clamp(finite(o.volume,.7),0,1), intensity:clamp(finite(o.intensity,.6),0,1), tone:clamp(finite(o.tone,.5),0,1), seed:o.seed??1};
  }
  function render(options) {
    const p=parameters(options), count=Math.max(1,Math.round(p.duration*p.sampleRate));
    const left=new Float32Array(count),right=new Float32Array(count),rand=random(p.seed);
    const intensity=p.intensity, brightness=.35+p.tone*1.3;
    let low=0, airLow=0, deep=0, phase=0, events=[];
    if(p.preset==='paper-rustle'||p.preset==='paper-tear') {
      const n=p.preset==='paper-tear'?9:6;
      for(let j=0;j<n;j++) events.push({center:(.12+.75*(j+.2*rand())/n), width:(p.preset==='paper-tear'?.022:.055)+rand()*.04, amp:.45+.55*rand()});
    }
    const delay=Math.max(1,Math.round(p.sampleRate*.0017));
    for(let i=0;i<count;i++) {
      const t=i/p.sampleRate, u=i/Math.max(1,count-1), white=rand()*2-1;
      // Stable one-pole filters avoid frequencies above Nyquist at low rates.
      const cutoff=clamp(300+brightness*2300,80,p.sampleRate*.35);
      const a=1-Math.exp(-2*Math.PI*cutoff/p.sampleRate);
      low += a*(white-low);airLow += .055*(white-airLow);deep += .003*(white-deep);
      const high=white-low;
      const edge=Math.min(1,t/.012,(p.duration-t)/.025);
      let value=0;
      switch(p.preset) {
        case 'air-whoosh': {
          const envelope=Math.pow(Math.sin(Math.PI*u),1.3);
          const sweep=.22+.78*Math.sin(Math.PI*u*.8);
          value=(high*.44+low*sweep*.7)*envelope;break;
        }
        case 'soft-sweep': {
          const envelope=Math.pow(Math.sin(Math.PI*u),1.6);
          value=(low*.52+(white-airLow)*.06)*envelope;break;
        }
        case 'cinematic-impact': {
          const f=42+88*Math.exp(-u*9);phase+=2*Math.PI*f/p.sampleRate;
          value=(Math.sin(phase)*.56*Math.exp(-u*5)+low*.38*Math.exp(-u*15));break;
        }
        case 'paper-rustle':
        case 'paper-tear': {
          let burst=0;
          for(const ev of events){const d=Math.abs(u-ev.center)/ev.width;if(d<1)burst+=ev.amp*(1-d);}
          burst=Math.min(1.5,burst);
          const crack=p.preset==='paper-tear' ? Math.sign(high)*Math.pow(Math.abs(high),.7)*.43 : high*.18;
          value=(low*.31+crack)*burst;break;
        }
        case 'rain-ambience': {
          const drop=rand()>.998 ? (rand()-.5)*.32 : 0;
          value=(low*.14+high*.055+drop)*(.75+.15*Math.sin(t*.7));break;
        }
        case 'room-tone': value=deep*.09+low*.035+Math.sin(2*Math.PI*55*t)*.006;break;
      }
      // Keep dry, finite output and a short de-click at both ends.
      value=clamp(value*clamp(edge,0,1)*p.volume*(.45+.55*intensity),-.98,.98);
      left[i]=value;right[i]=i>=delay ? .85*value+.15*left[i-delay] : value*.85;
    }
    return {sampleRate:p.sampleRate, channels:[left,right], length:count, duration:count/p.sampleRate, preset:p.preset, seed:p.seed};
  }
  function toWav(rendered) {
    if(!rendered || !Array.isArray(rendered.channels) || !rendered.channels.length) throw new TypeError('Expected rendered PCM channels');
    const channels=rendered.channels, n=rendered.length, rate=rendered.sampleRate;
    if(!Number.isInteger(n)||n<1||!Number.isFinite(rate)||rate<=0||channels.some(c=>!c || c.length!==n)) throw new TypeError('Invalid PCM data');
    const size=44+n*channels.length*2, out=new ArrayBuffer(size), v=new DataView(out);
    function ascii(pos,str){for(let i=0;i<str.length;i++)v.setUint8(pos+i,str.charCodeAt(i));}
    ascii(0,'RIFF');v.setUint32(4,size-8,true);ascii(8,'WAVE');ascii(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels.length,true);v.setUint32(24,rate,true);v.setUint32(28,rate*channels.length*2,true);v.setUint16(32,channels.length*2,true);v.setUint16(34,16,true);ascii(36,'data');v.setUint32(40,size-44,true);
    let pos=44;for(let i=0;i<n;i++)for(let c=0;c<channels.length;c++){const n=clamp(finite(channels[c][i],0),-1,1);v.setInt16(pos,Math.round(n<0?n*32768:n*32767),true);pos+=2;}
    return new Uint8Array(out);
  }
  function preview(options) {
    const Audio=root.AudioContext||root.webkitAudioContext;
    if(!Audio)throw new Error('Web Audio is unavailable');
    const pcm=render(options),context=new Audio(),buffer=context.createBuffer(pcm.channels.length,pcm.length,pcm.sampleRate);
    pcm.channels.forEach((data,index)=>buffer.getChannelData(index).set(data));
    const source=context.createBufferSource();source.buffer=buffer;
    const output=root.RgPreviewAudio?.destination(context) || context.destination;
    source.connect(output);let stopped=false;
    source.onended=()=>{if(!stopped){stopped=true;context.close?.();}};
    if(context.state==='suspended')context.resume?.();
    source.start();
    return {pcm, stop(){if(stopped)return;stopped=true;try{source.stop();}catch(_){}context.close?.();}};
  }
  return Object.freeze({presets,render,toWav,preview});
});
