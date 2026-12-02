"""Humming Letter — 앞 층(꽃) 안의 꽃 덩어리 하나하나에 번호를 매깁니다(2026-12-02 소유자: 꽃 한 송이씩 집기·허밍으로 꽃 피우기).
  python3 tools/humming-model/pieces.py assets/humming/m
입력 <폴더>/hl-*-k.webp(B = 꽃) + -c.webp(색)
출력 <폴더>/hl-*-p.png  — 빨강 채널 = 꽃 번호(1~250, 0은 꽃 아님), 색 지도와 같은 크기, 손실 없는 PNG
     <폴더>/pieces.json — 작품마다 꽃 목록: i(번호) x·y·w·h(그림 안 비율, 위가 0) cx·cy(가운데) a(넓이 비율) hue(0~360) sat rgb
꽃 덩어리 = 앞 층에서 서로 붙어 있는 곳. 너무 작은 부스러기는 빼고, 큰 것부터 250개까지.
"""
import sys, os, glob, json, colorsys
import numpy as np, cv2

DIR = sys.argv[1]
out = {}
for f in sorted(glob.glob(os.path.join(DIR, 'hl-*-k.webp'))):
  k = os.path.basename(f)[:-7]
  kk = cv2.imread(f); c = cv2.imread(os.path.join(DIR, k + '-c.webp'))
  H, W = kk.shape[:2]; area = H * W
  m = (kk[..., 0] > 127).astype(np.uint8)  # B = 꽃
  # 붙어 있는 큰 꽃밭 덩어리는 꽃 한 송이 크기로 쪼갬(거리 지도의 봉우리마다 씨앗 → 유역 분할)
  dist = cv2.distanceTransform(m, cv2.DIST_L2, 5)
  r = max(3, int(max(H, W) * 0.012))
  peak = (dist >= cv2.dilate(dist, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))) & (dist > 1.5)
  nm, seeds = cv2.connectedComponents(peak.astype(np.uint8), 8)
  mk = seeds.astype(np.int32) + 1; mk[m == 0] = 0  # 1 = 꽃 안(씨앗 아님), 0 = 모름
  bgm = cv2.dilate(m, np.ones((3, 3), np.uint8)) == 0; mk[bgm] = 1  # 바깥은 하나의 바탕
  mk[(m == 1) & (seeds == 0)] = 0
  ws = cv2.watershed(cv2.GaussianBlur(c, (0, 0), 1), mk)
  split = np.where((m == 1) & (ws > 1), ws, 0).astype(np.int32)
  # 유역 번호를 연결 요소로(경계 -1은 빈칸 → 아래에서 1px 넓힐 때 채워짐)
  n, lab, st, cen = cv2.connectedComponentsWithStats((split > 0).astype(np.uint8), 4)
  lab2 = np.zeros_like(split); cnt = 0; boxes = []
  for v in np.unique(split):
    if v <= 0: continue
    mm = (split == v).astype(np.uint8)
    nn, ll, ss, cc = cv2.connectedComponentsWithStats(mm, 8)
    for q in range(1, nn):
      cnt += 1; lab2[ll == q] = cnt; boxes.append((ss[q], cc[q]))
  lab = lab2; n = cnt + 1
  st = [None] + [b[0] for b in boxes]; cen = [None] + [b[1] for b in boxes]
  idx = [i for i in range(1, n) if st[i][4] >= area * 0.00025]
  idx.sort(key=lambda i: -st[i][4]); idx = idx[:250]
  idm = np.zeros((H, W), np.uint8); lst = []
  for j, i in enumerate(idx, 1):
    mk = lab == i
    idm[mk] = j
    x, y, w, h, a = st[i]
    col = c[mk].mean(axis=0)[::-1] / 255  # RGB
    hh, ss, vv = colorsys.rgb_to_hsv(*col)
    lst.append({'i': j, 'x': round(x / W, 4), 'y': round(y / H, 4), 'w': round(w / W, 4), 'h': round(h / H, 4),
                'cx': round(cen[i][0] / W, 4), 'cy': round(cen[i][1] / H, 4), 'a': round(a / area, 5),
                'hue': round(hh * 360), 'sat': round(ss, 2), 'rgb': [round(v, 3) for v in col]})
  # 부드러운 가장자리(꽃 층 경계 1~2px)까지 번호가 닿게 살짝 넓힘 — 넓힐 땐 빈칸만 채움
  grown = cv2.dilate(idm, np.ones((3, 3), np.uint8))
  idm = np.where(idm == 0, grown, idm).astype(np.uint8)
  cv2.imwrite(os.path.join(DIR, k + '-p.png'), np.dstack([np.zeros_like(idm), np.zeros_like(idm), idm]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
  out[k] = lst
  print(k, len(lst), 'pieces')
json.dump(out, open(os.path.join(DIR, 'pieces.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
