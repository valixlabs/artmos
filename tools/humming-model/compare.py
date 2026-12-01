"""지금 지도(m)와 AI 깊이를 섞은 지도(m-da3)를 비스듬한 빛으로 비춰 나란히 놓은 비교 그림을 만듭니다.
  python3 tools/humming-model/compare.py assets/humming/m assets/humming/m-da3 out.webp
한 줄에 작품 하나: 색 | 지금 높낮이 | AI 깊이 섞은 높낮이 (빛은 왼쪽 위에서)
"""
import sys, glob, os
import numpy as np, cv2

A, B, OUT = sys.argv[1:4]
L = np.array([-0.55, 0.55, 0.63]); L /= np.linalg.norm(L)
def shade(path, size):
  n = cv2.imread(path, cv2.IMREAD_COLOR)
  n = cv2.resize(n, size, interpolation=cv2.INTER_AREA).astype(np.float32) / 255 * 2 - 1  # BGR = z, y, x
  s = n[..., 2] * L[0] + n[..., 1] * L[1] + n[..., 0] * L[2]
  s = np.clip(0.15 + 0.85 * s, 0, 1)
  return cv2.cvtColor((s * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)
rows = []
for f in sorted(glob.glob(os.path.join(A, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  nb = os.path.join(B, k + '-n.webp')
  if not os.path.exists(nb): continue
  c = cv2.imread(f); h = 360; w = round(c.shape[1] * h / c.shape[0]); size = (w, h)
  c = cv2.resize(c, size, interpolation=cv2.INTER_AREA)
  row = np.hstack([c, shade(os.path.join(A, k + '-n.webp'), size), shade(nb, size)])
  cv2.putText(row, k, (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
  rows.append(row)
W = max(r.shape[1] for r in rows)
rows = [np.pad(r, ((0, 6), (0, W - r.shape[1]), (0, 0))) for r in rows]
cv2.imwrite(OUT, np.vstack(rows), [cv2.IMWRITE_WEBP_QUALITY, 80])
print('saved', OUT, len(rows))
