"""고른 장면 이미지(tools/nature/pick.txt, 한 줄에 파일 이름)를 Real-ESRGAN 2배(BSD-3) + Depth Anything 3 깊이(DA3MONO-LARGE, Apache 2.0)로 → tools/nature/out/"""
import os, sys, urllib.request
import numpy as np, torch
from PIL import Image
torch.set_num_threads(4); O='tools/nature/out'; os.makedirs(O, exist_ok=True)
F=[l.strip() for l in open('tools/nature/pick.txt') if l.strip()]; i,n=int(sys.argv[1]),int(sys.argv[2]); F=F[i::n]
from spandrel import ModelLoader
W='/tmp/x2.pth'; urllib.request.urlretrieve('https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.1/RealESRGAN_x2plus.pth', W); sr=ModelLoader().load_from_file(W).eval()
def up(im,t=256,p=12):
  x=torch.from_numpy(np.asarray(im.convert('RGB'),dtype=np.float32)/255.).permute(2,0,1)[None];_,_,H,Wd=x.shape;out=torch.zeros(1,3,H*2,Wd*2)
  for y in range(0,H,t):
    for z in range(0,Wd,t):
      a,b=max(0,y-p),max(0,z-p);c,d=min(H,y+t+p),min(Wd,z+t+p)
      with torch.no_grad(): o=sr(x[:,:,a:c,b:d])
      e,f=(y-a)*2,(z-b)*2;h,w=min(t,H-y)*2,min(t,Wd-z)*2;out[:,:,y*2:y*2+h,z*2:z*2+w]=o[:,:,e:e+h,f:f+w]
  return Image.fromarray((out[0].permute(1,2,0).clamp(0,1).numpy()*255+.5).astype(np.uint8))
from depth_anything_3.api import DepthAnything3
dm=DepthAnything3.from_pretrained('depth-anything/DA3MONO-LARGE').eval()
for f in F:
  k=f[:-4]; im=Image.open('tools/nature/raw/'+f); u=up(im); u.save(f'{O}/{k}.jpg',quality=95); print(k,u.size,flush=True)
  with torch.no_grad(): d=np.asarray(dm.inference([f'{O}/{k}.jpg'],process_res=1008).depth[0],dtype=np.float32)
  np.savez_compressed(f'{O}/{k}.npz',d=d.astype(np.float16)); print('depth',d.shape,d.min(),d.max(),flush=True)
