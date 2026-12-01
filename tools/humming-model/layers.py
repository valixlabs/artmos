"""Humming Letter — 작품 안의 '소스'를 나눕니다(2026-12-02 소유자: 꽃과 배경이 더 잘 구분되게).
  python3 tools/humming-model/layers.py assets/humming/m
입력 <폴더>/hl-*-c.webp → 출력 <폴더>/hl-*-k.webp (색 지도와 같은 크기, 색 채널 = 층)
  B = 앞 층(꽃): 둘레 바탕색과 확 다르고 채도가 높은 색 덩어리
  G = 가운데 층(잎·줄기·짙은 결): 둘레보다 어둡거나 초록 쪽으로 다른 곳
  R = 나머지(바탕) — 화면에서는 캔버스 판 자체가 바탕 층
'둘레 바탕색'은 그림을 크게 흐린 색이라, 붉은 꽃밭 속 붉은 꽃처럼 같은 색끼리도 더 진하고 밝은 쪽이 꽃이 됩니다.
작품 사진 색은 바꾸지 않고, 층은 화면 연출에만 씁니다.
"""
import sys, os, glob
import numpy as np, cv2

DIR = sys.argv[1]
def comp(m, min_area):  # 작은 부스러기 없애기
  n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8)
  ok = np.where(st[:, 4] >= min_area)[0]; ok = ok[ok > 0]
  return np.isin(lab, ok).astype(np.uint8)

for f in sorted(glob.glob(os.path.join(DIR, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  bgr = cv2.imread(f)
  H0, W0 = bgr.shape[:2]; L = max(H0, W0); area = H0 * W0
  sm = cv2.bilateralFilter(bgr, 7, 30, 5)
  lab = cv2.cvtColor(sm, cv2.COLOR_BGR2LAB).astype(np.float32)
  Lc, a, b = lab[..., 0] / 255 * 100, lab[..., 1] - 128, lab[..., 2] - 128
  chroma = np.hypot(a, b)
  bg = cv2.GaussianBlur(lab, (0, 0), L / 14)  # 둘레 바탕색
  ba, bb, bL = bg[..., 1] - 128, bg[..., 2] - 128, bg[..., 0] / 255 * 100
  dab = np.hypot(a - ba, b - bb)
  pop = dab + np.maximum(0, chroma - np.hypot(ba, bb)) * 0.8 + np.maximum(0, Lc - bL) * 0.25
  pop = cv2.GaussianBlur(pop, (0, 0), 1.2)
  t = max(np.percentile(pop, 72), 14)
  front = ((pop > t) & (chroma > 18)).astype(np.uint8)
  front = cv2.morphologyEx(front, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
  front = comp(front, area * 0.00012)
  fp = os.path.join(DIR, k + '-f.webp')  # 원래 꽃 층과 합침(바람의 춤 꽃)
  if os.path.exists(fp):
    ff = cv2.resize(cv2.imread(fp, 0), (W0, H0), interpolation=cv2.INTER_LINEAR) > 110
    front = np.maximum(front, ff.astype(np.uint8))
  hue = (np.degrees(np.arctan2(b, a)) + 360) % 360
  greenish = (hue > 100) & (hue < 200) & (chroma > 10)
  dark = (bL - Lc) > 9
  mid = ((dark | (greenish & (dab > 8))) & (front == 0)).astype(np.uint8)
  mid = cv2.morphologyEx(mid, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
  mid = comp(mid, area * 0.00012)
  fr = cv2.GaussianBlur(front.astype(np.float32), (0, 0), 0.7)
  md = cv2.GaussianBlur(mid.astype(np.float32), (0, 0), 0.7) * (1 - fr)
  out = np.dstack([fr, md, np.clip(1 - fr - md, 0, 1)])  # cv2는 BGR → 파일에선 B=앞, G=가운데, R=바탕
  cv2.imwrite(os.path.join(DIR, k + '-k.webp'), (np.clip(out, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
  print(k, 'front %.2f mid %.2f' % (fr.mean(), md.mean()))
