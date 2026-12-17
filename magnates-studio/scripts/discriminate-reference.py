"""Small reference-conditioned real/fake patch discriminator.
Train on reference and prior render only, then rank unseen candidate renders.
This is a discriminator-only adversarial feedback loop (not a full GAN).
Scores are comparative, not calibrated fidelity percentages.
"""
import argparse
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
p=argparse.ArgumentParser()
p.add_argument('reference');p.add_argument('baseline');p.add_argument('candidates',nargs='+')
a=p.parse_args()
def features(path):
    im=Image.open(path).convert('RGB').resize((640,360))
    rgb=np.asarray(im,dtype=float)/255
    out=[]
    for y in range(0,313,24):
      for x in range(0,593,24):
        v=rgb[y:y+48,x:x+48]; l=v@np.array([.2126,.7152,.0722])
        f=[*v.mean((0,1)),*v.std((0,1)),*np.quantile(l,[.1,.25,.5,.75,.9]),
           (v[:,:,0]-v[:,:,2]).mean(),np.mean(np.abs(np.diff(l,axis=0))),np.mean(np.abs(np.diff(l,axis=1))),
           np.mean(l<.18),np.mean(l>.8)]
        # position-aware: reference's amber upper-left, clear foreground and central warm paper
        out.append([x/640,y/360,*f])
    return np.array(out)
real,fake=features(a.reference),features(a.baseline)
rng=np.random.default_rng(42);idx=rng.permutation(len(real));train=idx[:int(len(idx)*.8)];test=idx[int(len(idx)*.8):]
model=make_pipeline(StandardScaler(),MLPClassifier(hidden_layer_sizes=(32,16),random_state=42,max_iter=350,alpha=.05,early_stopping=True))
model.fit(np.r_[real[train],fake[train]],np.r_[np.ones(len(train)),np.zeros(len(train))])
print('Held-out patch classification accuracy:',round(model.score(np.r_[real[test],fake[test]],np.r_[np.ones(len(test)),np.zeros(len(test))]),3))
for path in [a.baseline,*a.candidates]:
    score=model.predict_proba(features(path))[:,1].mean()
    print(Path(path),round(float(score),4))
