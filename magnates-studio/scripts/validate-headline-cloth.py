"""Offline reference review: run from any directory; requires Node + @napi-rs/canvas,
Blender, Pillow, numpy. Uses the real browser engine's vertex positions and print textures.
The reference bounds are an art-directed annotation, not an image similarity claim.
"""
import argparse, json, subprocess, pathlib
import numpy as np
from PIL import Image
p=argparse.ArgumentParser()
p.add_argument('reference',type=pathlib.Path)
p.add_argument('output',type=pathlib.Path)
p.add_argument('--hero-bounds',nargs=4,type=float,default=[.20,.02,.79,.89])
p.add_argument('--passes',type=int,default=2)
a=p.parse_args();a.output.mkdir(parents=True,exist_ok=True)
root=pathlib.Path(__file__).resolve().parent
ref=Image.open(a.reference).convert('RGB').resize((640,360))
ref.save(a.output/'reference.png')
target=np.array(a.hero_bounds)
variants=[{}, {'clothWind':35,'clothBend':55}, {'clothWind':50,'clothTether':45}]
results=[]
for i in range(max(2,a.passes)):
    cfg=variants[i%len(variants)]
    folder=(a.output/f'pass-{i+1}').resolve()
    subprocess.run(['node',str(root/'export-cloth.cjs'),str(folder),json.dumps(cfg)],check=True)
    subprocess.run(['blender','-b','-t','8','-P',str(root/'render-cloth.py'),'--',str(folder)],check=True)
    subprocess.run(['python',str(root/'composite-cloth.py'),str(folder)],check=True)
    mesh=json.loads((folder/'mesh.json').read_text()); bounds=np.array(mesh['cards'][4]['bounds'])
    render=Image.open(folder/'render.png').convert('RGB')
    combined=Image.new('RGB',(1280,360));combined.paste(ref,(0,0));combined.paste(render,(640,0));combined.save(folder/'comparison.jpg',quality=94)
    results.append(dict(pass_number=i+1,settings=cfg,hero_bounds=bounds.tolist(),mean_absolute_bounds_error=float(np.abs(bounds-target).mean())))
results.sort(key=lambda x:x['mean_absolute_bounds_error'])
(a.output/'report.json').write_text(json.dumps({'reference_hero_bounds':target.tolist(),'results':results,'note':'Geometry bounds only; inspect comparison images for curvature, texture, composition and lighting.'},indent=2))
print(json.dumps(results,indent=2))
