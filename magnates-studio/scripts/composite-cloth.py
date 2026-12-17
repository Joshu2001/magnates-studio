"""Compose the offline transparent depth layers using the browser-equivalent blur."""
import sys
from PIL import Image,ImageFilter
from pathlib import Path
p=Path(sys.argv[1])
bg=Image.open(p/'atmosphere.png').convert('RGBA')
for name,radius in [('far',.70),('hero',0),('near',3.2)]:
 im=Image.open(p/(name+'.png')).convert('RGBA')
 # Blur premultiplied RGB + alpha to avoid dark halos at paper silhouettes.
 if radius:
  im=im.convert('RGBa').filter(ImageFilter.GaussianBlur(radius)).convert('RGBA')
 bg.alpha_composite(im)
bg.save(p/'render.png')
