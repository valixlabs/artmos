# 김바늘 《If You Choose To》 Take 1~5 사진에서 수놓은 실의 '가운데 선'을 뽑아 벡터(폴리라인)로 저장.
# 선마다 굵기(실 가닥 수에 따라 다름)를 함께 적어, 화면에서 한 땀씩 다시 수놓을 수 있게 한다.
# 사용: python3 tools/silnat-stitch.py assets/silnat assets/silnat/stitch.json
# 고해상도 원본을 받으면 assets/silnat/take1~5.webp를 바꾸고 다시 돌리면 됨.
import sys, json, cv2, numpy as np
from skimage.morphology import skeletonize

src, out = sys.argv[1], sys.argv[2]
SC = 3          # 확대 배율(가운데 선을 매끄럽게)
N = 1000        # 출력 좌표 범위 0~1000

def masks(img):
    big = cv2.resize(img, None, fx=SC, fy=SC, interpolation=cv2.INTER_CUBIC)
    b, g, r = [c.astype(int) for c in cv2.split(big)]
    hsv = cv2.cvtColor(big, cv2.COLOR_BGR2HSV)
    hh, ss, vv = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    red = (((hh <= 10) | (hh >= 165)) & (ss > 55) & (vv > 60) & (r - g > 16)).astype(np.uint8)
    gray = cv2.GaussianBlur(cv2.cvtColor(big, cv2.COLOR_BGR2GRAY), (3, 3), 0)
    ink = cv2.adaptiveThreshold(gray, 1, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 41, 12)
    red = cv2.morphologyEx(red, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    ink[cv2.dilate(red, np.ones((5, 5), np.uint8)) > 0] = 0
    m = 6 * SC
    for k in (ink, red):
        k[:m, :] = 0; k[-m:, :] = 0; k[:, :m] = 0; k[:, -m:] = 0
    return clean(ink, 30 * SC), clean(red, 12 * SC), big.shape[:2]

def clean(mask, amin):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask, 8)
    keep = np.zeros_like(mask)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= amin: keep[lab == i] = 1
    return keep

NB = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]

def trace(mask):
    sk = skeletonize(mask > 0).astype(np.uint8)
    dist = cv2.distanceTransform(mask, cv2.DIST_L2, 3)
    H, W = sk.shape
    ys, xs = np.nonzero(sk)
    on = set(zip(ys.tolist(), xs.tolist()))
    def nbrs(p):
        y, x = p
        return [(y + dy, x + dx) for dy, dx in NB if (y + dy, x + dx) in on]
    deg = {p: len(nbrs(p)) for p in on}
    nodes = {p for p, d in deg.items() if d != 2}
    seen = set()  # 지난 간선 (a,b)
    lines = []
    def walk(a, b):
        path = [a, b]; seen.add((a, b)); seen.add((b, a))
        prev, cur = a, b
        while cur not in nodes:
            nx = [q for q in nbrs(cur) if q != prev and (cur, q) not in seen]
            if not nx: break
            q = nx[0]; seen.add((cur, q)); seen.add((q, cur))
            path.append(q); prev, cur = cur, q
        return path
    for a in nodes:
        for b in nbrs(a):
            if (a, b) not in seen: lines.append(walk(a, b))
    # 고리(끝이 없는 선)
    for p in on:
        if p in nodes: continue
        for q in nbrs(p):
            if (p, q) not in seen: lines.append(walk(p, q))
    out = []
    for L in lines:
        if len(L) < 4 * SC: continue
        arr = np.array([[x, y] for y, x in L], np.float32).reshape(-1, 1, 2)
        ap = cv2.approxPolyDP(arr, 0.9 * SC / 2, False).reshape(-1, 2)
        wid = float(np.median([dist[y, x] for y, x in L])) * 2 / SC  # 원본 픽셀 기준 굵기
        out.append((ap, wid))
    return out

def join(lines, tol):
    # 끝이 가까운 선끼리 이어 붙여 긴 땀으로
    lines = [[list(map(tuple, l[0])), l[1]] for l in lines]
    changed = True
    while changed:
        changed = False
        for i in range(len(lines)):
            if lines[i] is None: continue
            a = lines[i][0]
            for j in range(len(lines)):
                if i == j or lines[j] is None: continue
                b = lines[j][0]
                for ra, rb in ((False, False), (False, True), (True, False), (True, True)):
                    A = a[::-1] if ra else a; B = b[::-1] if rb else b
                    if np.hypot(A[-1][0] - B[0][0], A[-1][1] - B[0][1]) < tol:
                        la, lb = len(A), len(B)
                        lines[i] = [A + B[1:], (lines[i][1] * la + lines[j][1] * lb) / (la + lb)]
                        lines[j] = None; changed = True; break
                if lines[j] is None: a = lines[i][0]; break
    return [l for l in lines if l is not None]

def rnd(v): return round(float(v), 1)

res = {}
for n in range(1, 6):
    img = cv2.imread(f'{src}/take{n}.webp')
    h, w = img.shape[:2]
    ink, red, (H, W) = masks(img)
    k = N / max(H, W)
    take = {'w': rnd(W * k), 'h': rnd(H * k)}
    for name, m in (('ink', ink), ('red', red)):
        ls = trace(m)
        ls = join([(p, wd) for p, wd in ls], 2.5 * SC)
        items = []
        for pts, wd in ls:
            p = np.array(pts) * k
            ln = float(np.sum(np.hypot(*np.diff(p, axis=0).T))) if len(p) > 1 else 0
            if ln < 6: continue
            items.append({'w': rnd(max(.6, min(6, wd)) * N / w), 'l': rnd(ln), 'p': [rnd(v) for v in p.reshape(-1)]})
        # 수놓는 차례: 위에서 아래로, 같은 높이면 왼쪽부터 (방 선이 먼저 나오도록 긴 선 우선)
        items.sort(key=lambda it: (-(it['l'] > 260), min(it['p'][1::2]) // 40, min(it['p'][0::2])))
        take[name] = items
        print(f'take{n} {name}: {len(items)} lines, {sum(len(i["p"]) // 2 for i in items)} pts, len {sum(i["l"] for i in items):.0f}')
    res[f't{n}'] = take
json.dump(res, open(out, 'w'), separators=(',', ':'))
print('size', round(len(open(out).read()) / 1024), 'KB')
