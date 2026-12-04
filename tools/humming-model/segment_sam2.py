"""Humming Letter — 작품 속 소스(꽃·잎·물결·하늘 덩어리)를 SAM 2(Apache 2.0)로 하나씩 오려 냅니다.
(2026-12-04 소유자: 분리가 이상함 → AI로 잘 분리. 예전 색 묶음·유역 분할(pieces.py)을 대신함)
  python tools/humming-model/segment_sam2.py assets/humming/m
입력 <폴더>/hl-*-c.webp
출력 <폴더>/hl-*-p.png  — 빨강 채널 = 소스 번호(1~250, 0은 소스 아님), 색 지도와 같은 크기
     <폴더>/pieces.json — 작품마다 소스 목록: i x y w h cx cy a hue sat val rgb cls(flower·leaf·other) sal(눈에 띄는 정도)
"""
import sys, os, glob, json, colorsys
import numpy as np, cv2, torch
from sam2.sam2_image_predictor import SAM2ImagePredictor  # noqa: F401 (설치 확인)
from sam2.automatic_mask_generator import SAM2AutomaticMaskGenerator

DIR = sys.argv[1]
torch.set_num_threads(os.cpu_count() or 4)
gen = SAM2AutomaticMaskGenerator.from_pretrained(
  'facebook/sam2.1-hiera-small', device='cpu',
  points_per_side=int(os.environ.get('SEG_PPS', '48')), points_per_batch=64, pred_iou_thresh=0.62, stability_score_thresh=0.8,
  box_nms_thresh=0.6, crop_n_layers=int(os.environ.get('SEG_CROP', '1')), crop_n_points_downscale_factor=2,
  min_mask_region_area=30, output_mode='binary_mask')
ONLY = [x for x in os.environ.get('SEG_ONLY', '').split(',') if x]  # 이 작품들만 다시(비우면 모두)

def cls_of(h, s, v):
  hd = h * 360
  if 70 <= hd <= 175 and s > 0.22: return 'leaf'
  if (s > 0.38 and not (175 < hd < 250)) or (v > 0.86 and s > 0.18): return 'flower'
  return 'other'

PJ = os.path.join(DIR, 'pieces.json')
out = json.load(open(PJ)) if os.path.exists(PJ) else {}
for f in sorted(glob.glob(os.path.join(DIR, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  if ONLY and k not in ONLY: continue
  bgr = cv2.imread(f, cv2.IMREAD_COLOR); H, W = bgr.shape[:2]; area = H * W
  rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
  with torch.inference_mode():
    masks = gen.generate(rgb)
  # 너무 작거나(부스러기) 너무 큰(바탕 전체) 것은 빼고, 작은 것부터 자리를 차지(한 송이씩 또렷하게)
  cand = [m for m in masks if area * 0.0005 <= m['area'] <= area * 0.06]
  cand.sort(key=lambda m: m['area'])
  lab = np.zeros((H, W), np.int32); segs = []
  bg = cv2.GaussianBlur(cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), max(H, W) * 0.04)
  labc = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
  for m in cand:
    seg = m['segmentation'].astype(bool)
    free = seg & (lab == 0)
    if free.sum() < max(area * 0.0004, 0.4 * seg.sum()): continue
    # 구멍 메우고 가장 큰 덩어리만
    fm = cv2.morphologyEx(free.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, ll, st, _ = cv2.connectedComponentsWithStats(fm, 8)
    if n < 2: continue
    j = 1 + int(np.argmax(st[1:, 4])); fm = (ll == j) & (lab == 0)
    if fm.sum() < area * 0.0004: continue
    sid = len(segs) + 1; lab[fm] = sid
    col = rgb[fm].mean(axis=0) / 255
    hh, ss, vv = colorsys.rgb_to_hsv(*col)
    sal = float(np.linalg.norm(labc[fm].mean(axis=0) - bg[fm].mean(axis=0)))  # 둘레 바탕과 얼마나 다른지
    segs.append({'sid': sid, 'mask': fm, 'col': col, 'h': hh, 's': ss, 'v': vv, 'sal': sal, 'score': float(m['predicted_iou'])})
  # 눈에 띄는 순서로 250개까지
  segs.sort(key=lambda s: -(s['sal'] * np.sqrt(s['mask'].sum()) * (0.5 + s['score'])))
  segs = segs[:250]
  idm = np.zeros((H, W), np.uint8); lst = []
  for j, s in enumerate(segs, 1):
    mk = s['mask']; idm[mk] = j
    ys, xs = np.nonzero(mk)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    lst.append({'i': j, 'x': round(x0 / W, 4), 'y': round(y0 / H, 4), 'w': round((x1 - x0) / W, 4), 'h': round((y1 - y0) / H, 4),
                'cx': round(xs.mean() / W, 4), 'cy': round(ys.mean() / H, 4), 'a': round(mk.sum() / area, 5),
                'hue': round(s['h'] * 360), 'sat': round(s['s'], 2), 'val': round(s['v'], 2),
                'rgb': [round(float(v), 3) for v in s['col']], 'cls': cls_of(s['h'], s['s'], s['v']), 'sal': round(s['sal'], 1)})
  cv2.imwrite(os.path.join(DIR, k + '-p.png'), np.dstack([np.zeros_like(idm), np.zeros_like(idm), idm]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
  out[k] = lst
  # 확인용 미리보기(소스마다 색을 입혀 겹침) → docs/exhibitions/c010-humming/seg/
  pv = os.environ.get('SEG_PREVIEW')
  if pv:
    os.makedirs(pv, exist_ok=True); rng = np.random.default_rng(7)
    pal = (rng.random((256, 3)) * 200 + 55).astype(np.uint8); pal[0] = 0
    ov = pal[idm]; edge = cv2.morphologyEx(idm, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0
    show = np.where(idm[..., None] > 0, (bgr * 0.45 + ov * 0.55).astype(np.uint8), (bgr * 0.35).astype(np.uint8)); show[edge] = 255
    s2 = 640 / max(H, W); cv2.imwrite(os.path.join(pv, k + '.webp'), cv2.resize(np.hstack([bgr, show]), None, fx=s2, fy=s2, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
  cov = (idm > 0).mean()
  print(k, (W, H), len(masks), 'masks →', len(lst), 'sources', f'{cov:.0%} covered',
        {c: sum(1 for q in lst if q['cls'] == c) for c in ('flower', 'leaf', 'other')}, flush=True)
json.dump(out, open(PJ, 'w'), ensure_ascii=False, separators=(',', ':'))
