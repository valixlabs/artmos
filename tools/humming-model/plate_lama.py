"""Humming Letter — 꽃 뒤 바탕 채우기(LaMa, Apache 2.0).
떼어 낼 수 있는 꽃(-p.png 번호가 있는 자리)을 지우고 그 자리를 둘레 물감으로 그림처럼 채운 바탕판 -b.webp를 만듭니다.
꽃을 집어 들거나 꽃 겹이 떠오르면, 그 밑에 검은 구멍 대신 이 바탕판이 보임.
쓰는 법: python tools/humming-model/plate_lama.py assets/humming/m
"""
import sys, glob, os
import numpy as np, cv2
from PIL import Image
from simple_lama_inpainting import SimpleLama

D = sys.argv[1]
lama = SimpleLama()
for f in sorted(glob.glob(os.path.join(D, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  p = cv2.imread(os.path.join(D, k + '-p.png'), cv2.IMREAD_COLOR)
  if p is None: continue
  img = cv2.imread(f, cv2.IMREAD_COLOR); H, W = img.shape[:2]
  m = (p[..., 2] > 0).astype(np.uint8)
  if m.shape != (H, W): m = cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST)
  m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) * 255
  out = lama(Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)), Image.fromarray(m))
  out = cv2.cvtColor(np.array(out), cv2.COLOR_RGB2BGR)[:H, :W]
  if out.shape[:2] != (H, W): out = cv2.resize(out, (W, H), interpolation=cv2.INTER_CUBIC)
  a = (cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2.0))[..., None]   # 꽃 아닌 곳은 원본 그대로
  res = (out * a + img * (1 - a)).astype(np.uint8)
  cv2.imwrite(os.path.join(D, k + '-b.webp'), res, [cv2.IMWRITE_WEBP_QUALITY, 80])
  print(k, (W, H), f'{m.mean() / 255:.0%} filled')
