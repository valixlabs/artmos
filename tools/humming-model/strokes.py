"""Humming Letter — 붓결 방향(벡터장)으로 물감 결 노멀 지도를 크게 다시 만듭니다(2026-12-04 소유자: 파일 자체를 3D·벡터 데이터로).
그림에서 손가락이 지나간 방향을 벡터값(구조 텐서)으로 뽑고, 그 방향을 따라 흐르는 물감 결을
색 지도의 2배 해상도로 다시 그려(해상도와 상관없는 데이터라 몇 배로든 그릴 수 있음) 원래 노멀과 합칩니다.
색(-c)은 건드리지 않음 — 빛이 닿는 결만 또렷해짐.
쓰는 법: python3 tools/humming-model/strokes.py assets/humming/m [배율=2] [세기=0.22]
  결과: <폴더>/<id>-n.webp 를 덮어씀(원래 768px 노멀 → 색 지도 ×배율), 방향장은 <id>-v.webp(R·G=cos·sin 2θ, B=또렷함)
"""
import sys, glob, os
import numpy as np, cv2

D = sys.argv[1]
S = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
AMP = float(sys.argv[3]) if len(sys.argv) > 3 else 0.22
N = 16  # 방향 칸 수

def field(img):
  g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
  g = cv2.GaussianBlur(g, (0, 0), 0.8)
  gx = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3); gy = cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)
  J = [cv2.GaussianBlur(a, (0, 0), 2.5) for a in (gx * gx, gx * gy, gy * gy)]
  c2, s2 = J[0] - J[2], 2 * J[1]
  coh = np.sqrt(c2 * c2 + s2 * s2) / (J[0] + J[2] + 1e-6)
  n = np.sqrt(c2 * c2 + s2 * s2) + 1e-9
  return -c2 / n, -s2 / n, coh   # 결 방향 = 경사에 수직 → 2θ에 π 더함(부호 반전)

def kern(t, L):
  k = np.zeros((2 * L + 1, 2 * L + 1), np.float32)
  for s in np.linspace(-L, L, 4 * L + 1):
    x, y = int(round(L + s * np.cos(t))), int(round(L + s * np.sin(t)))
    k[y, x] += np.exp(-(s / L * 1.6) ** 2)
  return k / k.sum()

for f in sorted(glob.glob(os.path.join(D, 'hl-*-c.webp'))):
  k = os.path.basename(f)[:-7]
  img = cv2.imread(f, cv2.IMREAD_COLOR); H, W = img.shape[:2]
  c2, s2, coh = field(img)
  h2, w2 = round(H * S), round(W * S)
  C2 = cv2.resize(c2, (w2, h2), interpolation=cv2.INTER_LINEAR); S2 = cv2.resize(s2, (w2, h2), interpolation=cv2.INTER_LINEAR)
  ang = 0.5 * np.arctan2(S2, C2); coh2 = cv2.resize(coh, (w2, h2), interpolation=cv2.INTER_LINEAR)
  rng = np.random.default_rng(abs(hash(k)) % 2**32)
  noise = cv2.GaussianBlur(rng.standard_normal((h2, w2)).astype(np.float32), (0, 0), 0.45 * S)
  L = int(9 * S)
  idx = np.round((ang % np.pi) / np.pi * N).astype(int) % N
  acc = np.zeros((h2, w2), np.float32)
  for i in range(N):
    m = idx == i
    if not m.any(): continue
    acc[m] = cv2.filter2D(noise, -1, kern(i / N * np.pi, L), borderType=cv2.BORDER_REFLECT)[m]
  acc = (acc - acc.mean()) / (acc.std() + 1e-6)
  hgt = cv2.GaussianBlur(acc * (0.35 + 0.65 * np.clip(coh2 * 1.4, 0, 1)), (0, 0), 0.6 * S)
  dx = cv2.Sobel(hgt, cv2.CV_32F, 1, 0, ksize=3); dy = cv2.Sobel(hgt, cv2.CV_32F, 0, 1, ksize=3)
  # 원래 노멀(굵은 물감 덩어리)을 크게 펴서 결 기울기를 더함
  n0 = cv2.imread(os.path.join(D, k + '-n.webp'), cv2.IMREAD_COLOR)
  if n0 is None: continue
  n0 = cv2.resize(n0, (w2, h2), interpolation=cv2.INTER_CUBIC).astype(np.float32) / 255 * 2 - 1  # BGR = z,y,x
  nx, ny, nz = n0[..., 2] - dx * AMP, n0[..., 1] + dy * AMP, np.maximum(n0[..., 0], 0.2)
  ln = np.sqrt(nx * nx + ny * ny + nz * nz)
  out = np.dstack([nz / ln, ny / ln, nx / ln]) * 0.5 + 0.5
  cv2.imwrite(os.path.join(D, k + '-n.webp'), (out * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
  v = np.dstack([coh, s2 * 0.5 + 0.5, c2 * 0.5 + 0.5])
  cv2.imwrite(os.path.join(D, k + '-v.webp'), (np.clip(v, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
  print(k, (w2, h2), os.path.getsize(os.path.join(D, k + '-n.webp')) // 1024, 'KB')
