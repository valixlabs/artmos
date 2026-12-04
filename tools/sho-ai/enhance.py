"""SHO(c011) AI 향상 — GitHub Actions('SHO AI 향상')에서 돌림.
1) Real-ESRGAN x2plus(BSD-3, spandrel로 불러옴)로 작품 사진 30장을 2배로 또렷하게 → assets/sho/hd/<id>.webp (긴 변 1280)
2) Depth Anything 3 (DA3MONO-LARGE, Apache 2.0)로 깊이 지도 → assets/sho/d/<id>.webp (회색, 가까울수록 흰색, 긴 변 384)
3) assets/sho/ai.json (만든 목록) — 전시는 이 파일이 있을 때만 hd·깊이를 씀(없으면 예전대로).
"""
import os, glob, json, urllib.request
import numpy as np
import torch
from PIL import Image, ImageFilter

SRC = 'assets/sho'; HD = os.path.join(SRC, 'hd'); DD = os.path.join(SRC, 'd')
os.makedirs(HD, exist_ok=True); os.makedirs(DD, exist_ok=True)
torch.set_num_threads(os.cpu_count() or 4)
ids = sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(SRC, '*.webp')))
ONLY = os.environ.get('SHO_ONLY')
if ONLY: ids = [i for i in ids if i in ONLY.split(',')]

# 1) 업스케일
from spandrel import ModelLoader
W = '/tmp/RealESRGAN_x2plus.pth'
if not os.path.exists(W):
  urllib.request.urlretrieve('https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.1/RealESRGAN_x2plus.pth', W)
sr = ModelLoader().load_from_file(W).eval()
def upscale(im, tile=256, pad=12):
  x = torch.from_numpy(np.asarray(im.convert('RGB'), dtype=np.float32) / 255.).permute(2, 0, 1)[None]
  _, _, H, Wd = x.shape; out = torch.zeros(1, 3, H * 2, Wd * 2)
  for y in range(0, H, tile):
    for xx in range(0, Wd, tile):
      y0, x0 = max(0, y - pad), max(0, xx - pad); y1, x1 = min(H, y + tile + pad), min(Wd, xx + tile + pad)
      with torch.no_grad(): o = sr(x[:, :, y0:y1, x0:x1])
      oy, ox = (y - y0) * 2, (xx - x0) * 2; th, tw = min(tile, H - y) * 2, min(tile, Wd - xx) * 2
      out[:, :, y * 2:y * 2 + th, xx * 2:xx * 2 + tw] = o[:, :, oy:oy + th, ox:ox + tw]
  a = (out[0].permute(1, 2, 0).clamp(0, 1).numpy() * 255 + .5).astype(np.uint8)
  return Image.fromarray(a)
for k in ids:
  im = Image.open(os.path.join(SRC, k + '.webp'))
  up = upscale(im); s = 1280 / max(up.size)
  if s < 1: up = up.resize((round(up.size[0] * s), round(up.size[1] * s)), Image.LANCZOS)
  up.save(os.path.join(HD, k + '.webp'), quality=84, method=6)
  print('hd', k, up.size, flush=True)

# 2) 깊이
from depth_anything_3.api import DepthAnything3
dm = DepthAnything3.from_pretrained('depth-anything/DA3MONO-LARGE').eval()
for k in ids:
  f = os.path.join(HD, k + '.webp')
  with torch.no_grad(): p = dm.inference([f], process_res=756)
  d = np.asarray(p.depth[0], dtype=np.float32)          # 클수록 멀리
  lo, hi = np.percentile(d, 2), np.percentile(d, 98)
  n = 1 - np.clip((d - lo) / max(1e-6, hi - lo), 0, 1)   # 가까울수록 1
  g = Image.fromarray((n * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
  im = Image.open(f); s = 384 / max(im.size); g = g.resize((round(im.size[0] * s), round(im.size[1] * s)), Image.BICUBIC)
  g.save(os.path.join(DD, k + '.webp'), quality=90, method=6)
  print('depth', k, g.size, flush=True)

json.dump({'hd': ids, 'depth': ids, 'v': 1}, open(os.path.join(SRC, 'ai.json'), 'w'))
