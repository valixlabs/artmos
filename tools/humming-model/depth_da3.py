"""Humming Letter — Depth Anything 3(DA3MONO-LARGE, Apache 2.0)로 작품 사진의 깊이 지도를 뽑습니다.
GitHub Actions('Humming 깊이 AI')에서 돌립니다(이 컴퓨터엔 torch가 없어도 됨).
  python3 tools/humming-model/depth_da3.py assets/humming/m tools/humming-model/da3
입력: <폴더>/hl-*-c.webp (색 지도)  출력: <출력>/hl-*.npy (float32, 값이 클수록 멀리)
"""
import sys, os, glob
import numpy as np
import torch
from depth_anything_3.api import DepthAnything3

SRC, DST = sys.argv[1], sys.argv[2]
MODEL = os.environ.get('DA3_MODEL', 'depth-anything/DA3MONO-LARGE')
RES = int(os.environ.get('DA3_RES', '756'))
os.makedirs(DST, exist_ok=True)
dev = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model = DepthAnything3.from_pretrained(MODEL).to(device=dev).eval()
for f in sorted(glob.glob(os.path.join(SRC, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  with torch.no_grad():
    p = model.inference([f], process_res=RES)
  d = np.asarray(p.depth[0], dtype=np.float32)
  np.save(os.path.join(DST, k + '.npy'), d)
  print(k, d.shape, 'min %.4f max %.4f mean %.4f' % (d.min(), d.max(), d.mean()), flush=True)
