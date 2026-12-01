"""Humming Letter — 작품 안의 '소스'를 세 겹으로 나눕니다(2026-12-02 소유자: 바람의 춤처럼 작품 속 소스가 분리되며 체험).
  python3 tools/humming-model/layers.py assets/humming/m
입력 <폴더>/hl-*-c.webp → 출력 <폴더>/hl-*-k.webp (색 채널 = 층)
  R = 먼 층(물·하늘·옅은 바탕: 차갑거나 흐린 넓은 면)
  G = 가운데 층(잎·줄기·풀: 초록·짙은 색 덩어리)
  B = 앞 층(꽃: 채도 높은 따뜻한 색 덩어리 — 원래 꽃 층 -f와 합침)
남는 곳은 바탕(캔버스)으로 그대로 둡니다. 작품 사진 색은 바꾸지 않고, 층은 화면 연출에만 씁니다.
"""
import sys, os, glob
import numpy as np, cv2

DIR = sys.argv[1]
def clean(m, min_area):
  m = (m > 0.5).astype(np.uint8)
  m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
  m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
  n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
  keep = np.zeros_like(m)
  for i in range(1, n):
    if st[i][4] >= min_area: keep[lab == i] = 1
  return cv2.GaussianBlur(keep.astype(np.float32), (0, 0), 1.3)

for f in sorted(glob.glob(os.path.join(DIR, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  bgr = cv2.imread(f)
  h0, w0 = bgr.shape[:2]; s = 512 / max(h0, w0)
  im = cv2.resize(bgr, (round(w0 * s), round(h0 * s)), interpolation=cv2.INTER_AREA)
  sm = cv2.bilateralFilter(im, 7, 40, 7)
  hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV).astype(np.float32)
  H, S, V = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
  area = im.shape[0] * im.shape[1]
  # 색 무리 6개로 나눔(Lab, 흐리게 한 그림) → 가장 넓은 무리는 바탕(캔버스에 남김)
  lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
  X = lab.reshape(-1, 3) * np.array([0.6, 1.0, 1.0], np.float32)
  crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
  cv2.setRNGSeed(7)
  _, lbl, cen = cv2.kmeans(X, 6, None, crit, 4, cv2.KMEANS_PP_CENTERS)
  lbl = lbl.reshape(im.shape[:2]); cen = cen / np.array([0.6, 1.0, 1.0])
  size = np.array([(lbl == i).mean() for i in range(6)])
  chroma = np.hypot(cen[:, 1] - 128, cen[:, 2] - 128)
  hue = (np.degrees(np.arctan2(cen[:, 2] - 128, cen[:, 1] - 128)) + 360) % 360  # Lab 색상각
  warmc = ((hue < 100) | (hue > 300)).astype(float)
  pop = chroma * (1 + 0.6 * warmc) + np.abs(cen[:, 0] - np.average(cen[:, 0], weights=size)) * 0.35
  order = [i for i in np.argsort(-pop) if i != int(np.argmax(size)) and size[i] > 0.015]
  layer = []
  for i in order[:3]: layer.append(clean(cv2.dilate((lbl == i).astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), area * 0.0002))
  while len(layer) < 3: layer.append(np.zeros(im.shape[:2], np.float32))
  front, mid, back = layer
  mid = mid * (1 - front); back = back * (1 - front) * (1 - mid)  # 겹치지 않게(앞 층이 먼저)
  # 원래 꽃 층(-f)이 있으면 앞 층에 합침(바람의 춤과 같은 꽃)
  fp = os.path.join(DIR, k + '-f.webp')
  if os.path.exists(fp):
    ff = cv2.resize(cv2.imread(fp, 0), (im.shape[1], im.shape[0])).astype(np.float32) / 255
    front = np.maximum(front, ff); mid *= (1 - front); back *= (1 - front)
  out = np.dstack([front, mid, back])  # cv2는 BGR이라 B=앞, G=가운데, R=먼
  out = cv2.resize(out, (w0, h0), interpolation=cv2.INTER_LINEAR) if max(h0, w0) <= 768 else cv2.resize(out, (round(w0 * 768 / max(h0, w0)), round(h0 * 768 / max(h0, w0))), interpolation=cv2.INTER_LINEAR)
  cv2.imwrite(os.path.join(DIR, k + '-k.webp'), (np.clip(out, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 85])
  print(k, 'front %.2f mid %.2f back %.2f' % (front.mean(), mid.mean(), back.mean()))
