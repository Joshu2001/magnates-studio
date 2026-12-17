"""Compose the offline transparent depth layers using the browser-equivalent blur."""
import sys,json
from PIL import Image,ImageFilter
from pathlib import Path
p=Path(sys.argv[1])
bg=Image.open(p/'atmosphere.png').convert('RGBA')
d=json.loads((p/'mesh.json').read_text())
for item in sorted(d['depthInfo'],key=lambda v:v['depth'],reverse=True):
 idx=item['i'];radius=0 if idx==d['main']-1 else item['blur']*bg.width/640
 im=Image.open(p/('layer'+str(idx)+'.png')).convert('RGBA')
 if radius:im=im.convert('RGBa').filter(ImageFilter.GaussianBlur(radius)).convert('RGBA')
 bg.alpha_composite(im)
bg.save(p/'render.png')
