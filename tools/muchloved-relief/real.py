# 실물 사진(2026-12-30 소유자: 이게 실제 형태인데 반영) → 인형의 진짜 두께·휨·뒷모습
# 준비: 실물 앞·뒤·좌·우 사진을 배경만 지운 PNG(RGBA) 로 MASKS 폴더에 <id>_back·_L·_R.png (사진 자체는 공개 저장소에 올리지 않음)
# 내는 것: mesh.py가 읽는 real/<id>.npz — 줄(앞 그림 y)마다 몸 가운데 깊이 c·반 두께 h, 팔·귀 영역, 튀어나온 곳, 뒷모습 결
# 쓰는 법: python3 tools/muchloved-relief/real.py <MASKS> assets/muchloved/r tools/muchloved-relief/real
import cv2, numpy as np, sys, os
from scipy.ndimage import gaussian_filter1d as g1, distance_transform_edt
# 좌표는 사진을 폭 1512(큰 사진은 1659)로 본 값, 앞 그림은 원본 픽셀
D = {
 'dino': dict(hole=(825, 626, 38),
  R=dict(w=1512, y=[(273, 535), (550, 800), (1090, 1240), (1220, 1392), (1730, 1752)], ax=820, leg=(850, 1000), tail=(590, 845)),
  L=dict(w=1512, y=[(273, 498), (550, 745), (1090, 1185), (1220, 1322), (1730, 1655)], ax=768, leg=(560, 745), tail=(745, 1000)),
  below=1100, tailx=(496, 600), limbs=[(150 / .2457, 215 / .2457, 322, 695, 45)],
  bump=[(374, 545, 529, 95)], back_bump=[(560, 815, 517, 60, 135)], eyes=[],
  back=[(273, 358, 623, 600, 723, 935), (387, 358, 623, 690, 723, 935), (550, 366, 651, 800, 725, 925), (875, 309, 720, 1100, 650, 957), (1090, 400, 625, 1235, 700, 875), (1110, 440, 590, 1250, 725, 838), (1730, 470, 560, 1627, 775, 838)],
  pouch=[[(655, 790), (690, 775), (760, 790), (750, 1015), (650, 1005)], [(855, 780), (915, 762), (940, 800), (935, 1045), (860, 1040)]]),
 'snow': dict(
  R=dict(w=1512, y=[(88, 580), (511, 1020), (570, 1080), (873, 1385), (1280, 1832)], ax=735),
  L=dict(w=1659, y=[(88, 630), (511, 1055), (570, 1110), (873, 1440), (1280, 1908)], ax=865),
  limbs=[(98, 330, 262, 700, -25), (537, 672, 285, 690, 0)], bump=[(345, 480, 511, 105)], back_bump=[], eyes=[(368, 300, 30, .012), (593, 329, 30, .012)],
  back=[(88, 228, 723, 335, 450, 1070), (330, 228, 723, 640, 450, 1070), (511, 332, 645, 870, 575, 935), (570, 293, 684, 935, 530, 970), (873, 238, 710, 1340, 495, 1025), (1280, 208, 697, 1722, 500, 1060)]),
 'fufu': dict(
  R=dict(w=1512, y=[(48, 275), (86, 365), (445, 648), (1028, 1110), (1439, 1435)], ax=790),
  L=dict(w=1512, y=[(48, 298), (86, 435), (445, 755), (1028, 1385), (1439, 1790)], ax=835),
  limbs=[(30, 215, 352, 715, 0), (497, 980, 222, 790, -15)], bump=[(225, 425, 538, 150)], back_bump=[], eyes=[(428, 202, 20, .012), (658, 216, 20, .012)],
  back=[(48, 353, 696, 410, 615, 915), (86, 353, 696, 450, 615, 915), (300, 353, 696, 610, 612, 915), (445, 384, 685, 715, 640, 880), (1028, 233, 727, 1215, 560, 985), (1439, 188, 720, 1500, 590, 1010)]),
}
def load(p, w):
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED); return cv2.resize(im, None, fx=w / im.shape[1], fy=w / im.shape[1], interpolation=cv2.INTER_AREA)
def edges(m, ys, ax, lo, hi):
    f, b = np.full(len(ys), np.nan), np.full(len(ys), np.nan)
    for i, y in enumerate(ys):
        r = np.flatnonzero(m[int(np.clip(round(y), 0, m.shape[0] - 1)), lo:hi])
        if len(r) > 3: b[i], f[i] = r[0] + lo - ax, r[-1] + lo - ax
    return b, f
def fill(a):
    i = np.arange(len(a)); k = ~np.isnan(a); return np.interp(i, i[k], a[k])
def run(src, col, dst, id_):
    d = D[id_]; H, W = cv2.imread(f'{col}/{id_}_color.webp', -1).shape[:2]; Y = np.arange(H); out = {}
    def side(s, lo, hi):
        q = d[s]; m = load(f'{src}/{id_}_{s}.png', q['w'])[:, :, 3] > 127; fy, sy = map(np.array, zip(*q['y'])); sc = (sy[-1] - sy[0]) / (fy[-1] - fy[0])
        b, f = edges(m, np.interp(Y, fy, sy), q['ax'], lo or 0, hi or m.shape[1]); b[(Y < fy[0]) | (Y > fy[-1])] = f[(Y < fy[0]) | (Y > fy[-1])] = np.nan
        if s == 'L': b, f = -f, -b # 왼쪽을 보는 사진은 뒤집어 앞이 +가 되게
        return b / sc / H, f / sc / H
    def both(part):
        r = []
        for s in 'RL':
            q = d[s]; lo, hi = q.get(part, (None, None)); r.append(side(s, lo, hi))
        with np.errstate(all='ignore'):
            import warnings; warnings.simplefilter('ignore'); return np.nanmean([r[0][0], r[1][0]], 0), np.nanmean([r[0][1], r[1][1]], 0)
    b, f = both('all')
    parts = {'body': (b, f)}
    if 'below' in d: parts['body'] = tuple(np.where(Y > d['below'], e, a) for a, e in zip((b, f), both('leg'))); parts['tail'] = tuple(np.where(Y > d['below'], e, np.nan) for e in both('tail'))
    s = H * .004
    for k, (b, f) in parts.items(): out[k + '_b'], out[k + '_f'] = g1(fill(b), s), g1(fill(f), s)
    zero = (out['body_f'] + out['body_b']); k0 = np.median(zero[(Y > d['R']['y'][0][0]) & (Y < d['R']['y'][-1][0])]) / 2 # 전체 깊이의 가운데를 0으로
    for k in list(out): out[k] = out[k] - k0
    out['k0'] = k0
    # 뒷모습 결: 뒤 사진을 앞 그림 자리(좌우 뒤집어)로 옮김
    bk = load(f'{src}/{id_}_back.png', 1512); g = cv2.cvtColor(bk[:, :, :3], cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; m = cv2.erode((bk[:, :, 3] > 127).astype(np.uint8), np.ones((9, 9), np.uint8))
    iy, ix = distance_transform_edt(m == 0, return_distances=False, return_indices=True); g = g[iy, ix]
    if 'hole' in d: hm = np.zeros(g.shape, np.uint8); cv2.circle(hm, d['hole'][:2], d['hole'][2], 1, -1); g = cv2.inpaint((g * 255).astype(np.uint8), hm, 5, cv2.INPAINT_TELEA).astype(np.float32) / 255 # 매다는 구멍은 메움
    B = np.array(d['back'], float); ip = [np.interp(Y, B[:, 0], B[:, i]) for i in range(1, 6)]; X = np.arange(W)[None]
    t = (X - ip[0][:, None]) / (ip[1] - ip[0])[:, None]; mx = (ip[4][:, None] - t * (ip[4] - ip[3])[:, None]).astype(np.float32); my = np.repeat(ip[2][:, None], W, 1).astype(np.float32)
    w = cv2.remap(g, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); wm = cv2.remap(m.astype(np.float32), mx, my, cv2.INTER_LINEAR)
    out['back'] = (np.clip(w, 0, 1) * 255).astype(np.uint8); out['back_m'] = (wm * 255).astype(np.uint8)
    if 'pouch' in d:
        pm = np.zeros(g.shape, np.float32)
        for p in d['pouch']: cv2.fillPoly(pm, [np.array(p, np.int32)], 1.0)
        out['pouch'] = (cv2.remap(cv2.GaussianBlur(pm, (0, 0), 3), mx, my, cv2.INTER_LINEAR) * 255).astype(np.uint8)
    os.makedirs(dst, exist_ok=True); np.savez_compressed(f'{dst}/{id_}.npz', **out); print(id_, 'front', out['body_f'].max().round(3), 'back', out['body_b'].min().round(3))
if __name__ == '__main__':
    for i in D: run(sys.argv[1], sys.argv[2], sys.argv[3], i)
