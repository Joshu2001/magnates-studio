/* Selection geometry shared by image-backed template layers. Canvas and 3D
   engines must provide their own object bounds; a canvas element is not an object. */
(function (global) {
  'use strict';
  const cache = new WeakMap();
  function alphaBounds(img) {
    if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return null;
    const source = img.currentSrc || img.src || '';
    const prior = cache.get(img);
    if (prior && prior.source === source && prior.w === img.naturalWidth && prior.h === img.naturalHeight) return prior.bounds;
    let bounds = null;
    try {
      const factor = Math.min(1, 256 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * factor));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * factor));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let minX=canvas.width,minY=canvas.height,maxX=-1,maxY=-1;
      for (let y=0;y<canvas.height;y++) for (let x=0;x<canvas.width;x++) {
        if (pixels[(y*canvas.width+x)*4+3] >= 24) {
          minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
        }
      }
      if (maxX>=minX && maxY>=minY) bounds={left:minX/canvas.width,top:minY/canvas.height,right:(maxX+1)/canvas.width,bottom:(maxY+1)/canvas.height};
    } catch (_) { /* Cross-origin and unsupported canvases retain element bounds. */ }
    cache.set(img,{source,w:img.naturalWidth,h:img.naturalHeight,bounds});
    return bounds;
  }
  function imageRect(img, fallback) {
    const alpha=alphaBounds(img);
    if (!alpha || !fallback || !fallback.width || !fallback.height) return fallback;
    if(alpha.left<=.01 && alpha.top<=.01 && alpha.right>=.99 && alpha.bottom>=.99) return fallback;
    const style=global.getComputedStyle(img);
    const fit=style.objectFit || 'fill';
    // Selection geometry handles centered contain, cover, and fill. Custom
    // positions or rotations retain the DOM box rather than guessing.
    if (style.transform && style.transform !== 'none' && !/^matrix\([^,]+,\s*0,\s*0,/.test(style.transform)) return fallback;
    if (style.objectPosition && !['50% 50%','center center','center'].includes(style.objectPosition)) return fallback;
    let width=fallback.width,height=fallback.height;
    if(fit==='contain'||fit==='cover') {
      const scale=(fit==='contain'?Math.min:Math.max)(fallback.width/img.naturalWidth,fallback.height/img.naturalHeight);
      width=img.naturalWidth*scale;height=img.naturalHeight*scale;
    } else if (fit !== 'fill') return fallback;
    const ox=fallback.left+(fallback.width-width)/2, oy=fallback.top+(fallback.height-height)/2;
    const left=Math.max(fallback.left,ox+alpha.left*width),top=Math.max(fallback.top,oy+alpha.top*height);
    const right=Math.min(fallback.right,ox+alpha.right*width),bottom=Math.min(fallback.bottom,oy+alpha.bottom*height);
    return right>left && bottom>top ? {left,top,right,bottom,width:right-left,height:bottom-top} : fallback;
  }
  function boundsFor(element, fallback) {
    if (!element || !fallback) return fallback;
    // Do not turn a canvas or an arbitrary wrapper into a guessed object box.
    return element.tagName === 'IMG' ? imageRect(element,fallback) : fallback;
  }
  global.RgSelectionGeometry={alphaBounds,imageRect,boundsFor};
})(window);
