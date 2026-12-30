# 인형 한 몸 모양(2026-12-28 소유자: 봉제가 찢어져 보임): 앞면·뒷면이 테두리 점을 함께 쓰는 닫힌 그물
# 예전엔 네모 격자를 투명도로 오려 앞뒤를 따로 그려서 옆선이 톱니처럼 갈라졌음 → 매끈하게 다듬은 윤곽선에 꼭 맞는 삼각형으로.
# 쓰는 법: python3 tools/muchloved-relief/mesh.py assets/muchloved/r assets/muchloved/m   (r의 color·depth.json을 읽음)
# 내는 것(인형마다): <id>.bin(그물·모양 지도), <id>_c.webp·_c-m.webp(테두리 밖까지 천 색을 넓힌 불투명 그림),
#   <id>_b.webp(뒷면·옆면 천 색: 눈·코는 지우고 줄무늬는 이어짐), <id>_n.webp·_n-m.webp(잔결만 있는 노멀)
import cv2, numpy as np, sys, os, json, struct
from scipy.spatial import Delaunay
from scipy.ndimage import distance_transform_edt, map_coordinates
from relief2 import inflate
from real import D as REAL   # 실물 사진에서 잰 두께·휨(2026-12-30, real.py)
FRONT, BACK = 1.25, 1.1            # js FRONT_K·BACK_K와 같게
IDS = 'snow dino floopy hobby fufu peanut-frame moon jake peanut mas'.split()

DTAIL = [(506, 1106), (505, 1190), (494, 1214), (466, 1227), (440, 1230), (380, 1230), (380, 1770), (605, 1770), (605, 1096)]   # DINO 꼬리(다리 뒤) 영역
HERE = os.path.dirname(os.path.abspath(__file__))
def hsv_of(im): h = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(int); return h[:, :, 0], h[:, :, 1], h[:, :, 2]
# 털 길이(2026-12-30 소유자: 실제 인형의 질감, 털): 눈·코·옷·리본은 0, 천·털 부분만. 키 1에 대한 비율
FUR = {'snow': .0105, 'dino': .008, 'floopy': .019, 'fufu': .015, 'mas': .018, 'jake': .010, 'peanut-frame': .012, 'peanut': .013, 'moon': 0, 'hobby': 0}
def furmap(id_, ext, m):
    H, W = m.shape; L = np.ones((H, W), np.float32); sm = cv2.bilateralFilter(ext, 9, 40, 9); h, s, v = hsv_of(sm); yy, xx = np.mgrid[0:H, 0:W]; off = np.zeros((H, W), bool)
    off |= v < 62                                                     # 눈·코·입
    g0 = cv2.GaussianBlur(cv2.cvtColor(ext, cv2.COLOR_BGR2GRAY), (0, 0), 2); face = {'floopy': (330, 260, 520, 460), 'mas': (330, 90, 560, 330), 'jake': (120, 680, 400, 930), 'dino': (430, 360, 630, 520)}.get(id_)
    if face: # 작은 눈·코·입이 털에 묻히지 않게
        k = cv2.morphologyEx(g0, cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (71, 71))) > 42; x0, y0, x1, y1 = face; fm = np.zeros_like(off); fm[y0:y1, x0:x1] = k[y0:y1, x0:x1]; fm = cv2.dilate(fm.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    else: fm = np.zeros_like(off)
    if id_ == 'snow': off |= (yy > 478) & (yy < 690) & (xx > 283) & (xx < 692); off |= (yy >= 672) & (yy < 890); off |= (np.hypot(xx - 511, yy - 384) < 40)
    if id_ == 'dino': off |= (h > 32) & (h < 95) & (s > 55); off |= (yy > 640) & (yy < 880) & (xx > 400) & (xx < 640); L[(yy > 480) & (yy < 640)] *= .5
    if id_ == 'fufu':
        off |= (np.abs(xx - 538) < 60) & (np.abs(yy - 288) < 34)
        off |= (yy > 1020); off |= ((h < 9) | (h > 170)) & (s > 95); off |= (yy > 440) & (yy < 1010) & (xx < 335)
    if id_ == 'jake': off |= ((h > 165) | (h < 3)) & (s > 130)
    if id_ == 'mas': off |= ((h > 160) | (h < 6)) & (s > 55) & (yy > 330) & (yy < 640)
    if id_.startswith('peanut'): off |= ~((h > 12) & (h < 27) & (s > 130))
    if id_ == 'peanut-frame': off |= yy > 590
    off = cv2.morphologyEx(off.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); off = cv2.morphologyEx(off, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)); off = cv2.dilate(off, np.ones((9, 9), np.uint8))
    # 솔기·바느질 골은 털이 눌려 실물처럼 드러나게
    gy = cv2.cvtColor(ext, cv2.COLOR_BGR2GRAY); bh = cv2.morphologyEx(cv2.GaussianBlur(gy, (0, 0), 1.5), cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (17, 17))).astype(np.float32)
    L *= 1 - .8 * np.clip(cv2.GaussianBlur(cv2.dilate(np.clip((bh - 9) / 14, 0, 1), np.ones((5, 5), np.uint8)), (0, 0), 3), 0, 1)
    L[(off > 0) | fm] = 0; return cv2.GaussianBlur(L, (0, 0), 4)

def resample(c, step):
    c = np.vstack([c, c[:1]]); L = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    n = max(8, int(round(L[-1] / step))); t = np.linspace(0, L[-1], n, endpoint=False)
    return np.c_[np.interp(t, L, c[:, 0]), np.interp(t, L, c[:, 1])]

def realz(id_, R, z, zr, m, H, W, s, P, at, ed):
    # 실물 옆모습에 맞춤: 줄마다 몸 가운데 깊이(휨)와 반 두께를 실물 값으로, 팔·귀는 둥근 관으로, 입·눈은 따로 볼록
    d = REAL[id_]; Y = np.arange(H); X = np.arange(W); xx = X[None].astype(np.float32); yy = Y[:, None].astype(np.float32)
    mm = m > 0; zf = cv2.resize(z.astype(np.float32), (W, H)); rr = cv2.resize(zr.astype(np.float32), (W, H))
    limb = np.zeros((H, W), np.float32); lc = np.zeros((H, W), np.float32); sc = (d['R']['y'][-1][1] - d['R']['y'][0][1]) / (d['R']['y'][-1][0] - d['R']['y'][0][0])
    for y0, y1, xl, xr, c in d['limbs']: q = (yy >= y0) & (yy <= y1) & ((xx < xl) | (xx > xr)); limb[q] = 1; lc[q] = c / sc / H - R['k0']
    tail = np.zeros((H, W), np.float32)
    if 'below' in d: cv2.fillPoly(tail, [np.array(DTAIL, np.int32)], 1.0)
    f, b = R['body_f'].copy(), R['body_b'].copy(); bumps = np.zeros((H, W), np.float32); bb = np.zeros((H, W), np.float32)
    for y0, y1, cx, rx in d['bump']: # 입·코: 옆모습에서 튀어나온 만큼만 가운데에
        k = np.linspace(0, 1, y1 - y0); base = f[y0] * (1 - k) + f[y1] * k; h = np.maximum(f[y0:y1] - base, 0); f[y0:y1] = np.minimum(f[y0:y1], base); bumps[y0:y1] += h[:, None] * np.exp(-(np.abs(xx - cx) / rx) ** 3.2)
    for y0, y1, cx, rx, dx in d['back_bump']:
        k = np.linspace(0, 1, y1 - y0); base = b[y0] * (1 - k) + b[y1] * k; h = np.maximum(base - b[y0:y1], 0) + .012 * np.sin(np.pi * k); b[y0:y1] = np.maximum(b[y0:y1], base); bb[y0:y1] += h[:, None] * np.exp(-(np.abs(np.abs(xx - cx) - dx) / rx) ** 4)
    for cx, cy, r, h in d['eyes']: q = 1 - ((xx - cx) ** 2 + (yy - cy) ** 2) / r ** 2; bumps += h * np.sqrt(np.clip(q, 0, 1))
    c, h = (f + b) / 2, np.maximum((f - b) / 2, .004)
    def norm(mask): # 줄마다 가장 두꺼운 곳이 1이 되게
        q = np.where(mask, zf, 0).max(1); k = q > 0; q = np.interp(Y, Y[k], q[k]); return cv2.GaussianBlur(q.astype(np.float32)[:, None], (1, 0), 5, sigmaY=5) if 0 else np.convolve(np.pad(q, 12, 'edge'), np.ones(25) / 25, 'valid')
    body = mm & (limb < .5) & (tail < .5); n1 = norm(body); sh = np.clip(zf / np.maximum(n1[:, None], .05), 0, 1.0)
    CC = np.repeat(c[:, None], W, 1).astype(np.float32); HF = (h[:, None] * sh).astype(np.float32)
    if 'tail_f' in R: ct, ht = (R['tail_f'] + R['tail_b']) / 2, (R['tail_f'] - R['tail_b']) / 2; nt = norm(mm & (tail > .5)); k = tail > .5; CC[k] = np.repeat(ct[:, None], W, 1)[k]; HF[k] = (ht[:, None] * np.clip(zf / np.maximum(nt[:, None], .02), 0, 1))[k]
    k = limb > .5; CC[k] = lc[k]; HF[k] = rr[k] * 1.05
    # 이어지는 곳은 매끈하게(실루엣 밖 값이 섞이지 않게 안쪽끼리만)
    wm = mm.astype(np.float32); den = cv2.GaussianBlur(wm, (0, 0), 9) + 1e-4; CS = cv2.GaussianBlur(CC * wm, (0, 0), 9) / den; seam = cv2.GaussianBlur(cv2.dilate(cv2.morphologyEx(np.maximum(limb, tail), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)), np.ones((15, 15), np.uint8)), (0, 0), 8)
    HS = cv2.GaussianBlur(HF * wm, (0, 0), 9) / den; CC = CS; HF = HF * (1 - seam) + HS * seam; HF = cv2.GaussianBlur(HF, (0, 0), 2)
    ce = at(CC, P); hh = at(HF, P) * ed; return ce, ce + hh + at(bumps, P) * ed, ce - hh - at(bb, P) * ed

def run(src, dst, id_, th):
    col = cv2.imread(f'{src}/{id_}_color.webp', cv2.IMREAD_UNCHANGED); H, W = col.shape[:2]
    a = col[:, :, 3].copy()
    if id_ == 'jake':  # 두 다리 사이에 남은 회색 배경 지우기
        hsv = cv2.cvtColor(col[:, :, :3], cv2.COLOR_BGR2HSV); g = ((hsv[:, :, 1] < 75) & (a > 127)).astype(np.uint8)
        g = cv2.morphologyEx(g, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(g)
        for i in range(1, n):
            if st[i, 4] > 1200: a[cv2.dilate((lab == i).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0] = 0
    # 윤곽 다듬기: 잔 톱니는 고르게, 작은 조각·구멍은 정리, 가장자리 배경색 띠는 안으로 2px
    m = (a > 127).astype(np.uint8); k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, k), cv2.MORPH_OPEN, k)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    f = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 4.5); m = (f > 0.5).astype(np.uint8)
    if id_ == 'dino': cv2.polylines(m, [np.array(DTAIL[:5] + [(430, 1230)], np.int32)], False, 0, 11)   # 다리와 꼬리는 실물처럼 떨어져 있음(다리는 앞, 꼬리는 뒤)
    # 불투명한 색(JAKE 다리 사이 남은 회색 바닥도 천 색으로): 밖은 가장 가까운 안쪽 천 색
    core = cv2.erode(m, np.ones((5, 5), np.uint8))
    if id_ == 'jake':
        hsv = cv2.cvtColor(col[:, :, :3], cv2.COLOR_BGR2HSV); g = (hsv[:, :, 1] < 105).astype(np.uint8); r = np.zeros_like(g); r[int(H * .2):int(H * .47), int(W * .48):int(W * .78)] = 1
        core[cv2.dilate(g & r, np.ones((13, 13), np.uint8)) > 0] = 0
    iy, ix = distance_transform_edt(core == 0, return_distances=False, return_indices=True)
    ext = col[:, :, :3][iy, ix]; bl = cv2.GaussianBlur(ext, (0, 0), 3); w = cv2.GaussianBlur((core == 0).astype(np.float32), (0, 0), 1.5)[..., None]
    ext = (ext * (1 - w) + bl * w).astype(np.uint8)
    def save(p, im, h, q): cv2.imwrite(p, cv2.resize(im, (round(W * h / H), h), interpolation=cv2.INTER_AREA) if h < H else im, [cv2.IMWRITE_WEBP_QUALITY, q])
    save(f'{dst}/{id_}_c.webp', ext, H, 86); save(f'{dst}/{id_}_c-m.webp', ext, 1024, 82)
    # 뒷면·옆면 천: 가로 가운데값(작은 눈·코는 사라지고 줄무늬는 남음)
    bw = 320; bh = round(bw * H / W); sm = cv2.resize(ext, (bw, bh), interpolation=cv2.INTER_AREA); ms = cv2.resize(m, (bw, bh), interpolation=cv2.INTER_AREA)
    if 1: # 줄무늬가 옆선까지 이어지게: 밖은 같은 줄의 가장 가까운 안쪽 색으로
        c0 = cv2.erode(ms, np.ones((3, 3), np.uint8)) > 0; xs = np.arange(bw)
        for y in range(bh):
            k = np.flatnonzero(c0[y])
            if len(k): j = np.clip(np.searchsorted(k, xs), 0, len(k) - 1); j0 = np.maximum(j - 1, 0); sm[y] = sm[y, np.where(np.abs(k[j0] - xs) < np.abs(k[j] - xs), k[j0], k[j])]
    out = np.empty_like(sm); R = 38
    for x in range(bw): out[:, x] = np.median(sm[:, max(0, x - R):x + R + 1], axis=1)
    iy, ix = distance_transform_edt(ms == 0, return_distances=False, return_indices=True); out[ms.max(1) == 0] = out[iy, ix][ms.max(1) == 0]; out = cv2.GaussianBlur(out, (0, 0), 4.5, sigmaY=1.1)
    RL = np.load(f'{HERE}/real/{id_}.npz') if id_ in REAL else None
    if RL is not None: # 실물 뒷모습: 솔기·주름·배낭의 결을 천 색에 얹음
        tw = 700; th_ = round(tw * H / W); bb = cv2.resize(out, (tw, th_), interpolation=cv2.INTER_CUBIC).astype(np.float32)
        if id_ == 'dino': # 실물 뒤: 멜빵바지가 등까지 이어짐(앞주머니 색이 비치지 않게)
            gr = np.median(ext[900:1040, 330:380].reshape(-1, 3), 0); poly = np.zeros((H, W), np.float32); cv2.fillPoly(poly, [np.array([(395, 590), (640, 590), (760, 900), (680, 1100), (360, 1100), (270, 900)], np.int32)], 1.0); k = (cv2.resize(cv2.GaussianBlur(poly, (0, 0), 7), (tw, th_)))[..., None]; bb = bb * (1 - k) + gr * k
        if 'pouch' in RL: k = (cv2.resize(RL['pouch'], (tw, th_)) / 255.)[..., None]; bb = bb * (1 - k) + np.median(ext[300:480, 420:600].reshape(-1, 3), 0) * .86 * k
        g = cv2.resize(RL['back'], (tw, th_), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; gm = cv2.GaussianBlur(cv2.resize(RL['back_m'], (tw, th_)).astype(np.float32) / 255, (0, 0), 2)
        hp = (g - cv2.GaussianBlur(g, (0, 0), 14)) * gm; hp2 = (g - cv2.GaussianBlur(g, (0, 0), 3)) * gm; q_ = 1 + np.clip(hp * 1.25 + hp2 * .8, -.5, .28)
        out = np.clip(bb * q_[..., None], 0, 255).astype(np.uint8); hb = cv2.GaussianBlur(hp, (0, 0), .8) * 9
        gx, gy = cv2.Sobel(hb, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(hb, cv2.CV_32F, 0, 1, ksize=3); nn = np.dstack([gx, gy, np.full_like(gx, 8)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
        cv2.imwrite(f'{dst}/{id_}_bn.webp', cv2.cvtColor(((nn * 0.5 + 0.5) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 82])
    cv2.imwrite(f'{dst}/{id_}_b.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 86])
    if FUR[id_]: cv2.imwrite(f'{dst}/{id_}_f.webp', cv2.resize((furmap(id_, ext, m) * 255).astype(np.uint8), (384, round(384 * H / W)), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 80])
    # 잔결 노멀
    gf = cv2.cvtColor(ext, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    hd = ((gf - cv2.GaussianBlur(gf, (0, 0), 1.2)) * 0.6 + (gf - cv2.GaussianBlur(gf, (0, 0), 5))) * 14.0
    gx, gy = cv2.Sobel(hd, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(hd, cv2.CV_32F, 0, 1, ksize=3); nn = np.dstack([-gx, gy, np.full_like(gx, 8)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
    nm = cv2.cvtColor(((nn * 0.5 + 0.5) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR); save(f'{dst}/{id_}_n.webp', nm, H, 82); save(f'{dst}/{id_}_n-m.webp', nm, 768, 78)
    # 두께: 안에 들어가는 공들을 합친 높이 + 테두리까지 둥글게 0으로
    s = 600 / H; ww, hh = round(W * s), 600; mm = cv2.resize(m, (ww, hh), interpolation=cv2.INTER_AREA); mm = (mm > 0).astype(np.uint8)
    z = inflate(mm); z = cv2.GaussianBlur(z, (0, 0), 3.5); zm = z.max(); z = (z / zm) ** 0.85; zr = z * zm / 600   # zr = 키에 대한 실제 반지름
    d = distance_transform_edt(m).astype(np.float32)
    # 점: 윤곽 → 안쪽 고리들 → 안쪽 격자
    fs = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 2.5); step = H * 0.0065; P = []; rim = []
    cs, _ = cv2.findContours((cv2.resize(fs, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC) > 0.5).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        c = c[:, 0].astype(np.float64) / 2
        if len(c) < 60: continue
        n = len(c); g = np.exp(-0.5 * (np.arange(-24, 25) / 8.0) ** 2); g /= g.sum()
        c = np.c_[np.convolve(np.r_[c[-24:, 0], c[:, 0], c[:24, 0]], g, 'valid'), np.convolve(np.r_[c[-24:, 1], c[:, 1], c[:24, 1]], g, 'valid')]
        rim.append(resample(c, step))
    R0 = np.vstack(rim); poly = np.zeros((H * 2, W * 2), np.uint8)
    cv2.fillPoly(poly, [np.round(c * 2).astype(np.int32) for c in rim], 1); D = distance_transform_edt(poly) / 2
    at = lambda M, p, sc=1.0: map_coordinates(M, [p[:, 1] * sc, p[:, 0] * sc], order=1, mode='nearest')
    P.append(R0); taken = 0
    for off in (0.35, 0.9, 1.7, 2.8):  # 옆선이 둥글게 말리도록 테두리 가까이는 촘촘히
        lv = off * step; cc, _ = cv2.findContours((D > lv).astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        for c in cc:
            c = c[:, 0].astype(np.float64) / 2
            if len(c) > 40: P.append(resample(c, step * (1 + off * 0.12)))
        taken = lv
    gs = H * 0.0098; yy, xx = np.mgrid[0:H:gs * 0.87, 0:W:gs]; xx = xx + (np.arange(xx.shape[0]) % 2)[:, None] * gs / 2; G = np.c_[xx.ravel(), yy.ravel()]; G = G[(G[:, 0] < W - 1)]
    P.append(G[at(D, G, 2) > taken + step * 0.6]); P = np.vstack(P); nr = len(R0)
    T = Delaunay(P).simplices
    cen = P[T].mean(1); keep = at(poly.astype(np.float32), cen, 2) > 0.5
    e = [np.linalg.norm(P[T[:, i]] - P[T[:, (i + 1) % 3]], axis=1) for i in range(3)]; u_, v_ = P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]; ar = np.abs(u_[:, 0] * v_[:, 1] - u_[:, 1] * v_[:, 0])
    T = T[keep & (ar > 1e-3)]
    # 쓰지 않는 점 빼기 → 가장자리 점(한 삼각형에만 속한 변)은 모두 두께 0
    used = np.unique(T); mp = -np.ones(len(P), int); mp[used] = np.arange(len(used)); P = P[used]; T = mp[T]
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), axis=1); u, cnt = np.unique(E, axis=0, return_counts=True); bd = np.zeros(len(P), bool); bd[u[cnt == 1].ravel()] = True
    assert cnt.max() == 2
    dd = at(D, P, 2); e = np.clip(dd / (H * 0.022), 0, 1); zz = at(z.astype(np.float32), P, s) * np.sqrt(1 - (1 - e) ** 2); zz[bd] = 0
    # 방향·노멀(앞뒤 합친 몸 기준)
    X = np.c_[(P[:, 0] / W - 0.5) * W / H, 0.5 - P[:, 1] / H]
    if RL is None: C = np.zeros(len(P)); zA, zB = zz * th * FRONT, -zz * th * BACK
    else: C, zA, zB = realz(id_, RL, z, zr, m, H, W, s, P, at, np.sqrt(1 - (1 - e) ** 2) * ~bd)
    A = np.c_[X, zA]; B = np.c_[X, zB]
    fn = np.cross(A[T[:, 1]] - A[T[:, 0]], A[T[:, 2]] - A[T[:, 0]]); flip = fn[:, 2] < 0; T[flip] = T[flip][:, [0, 2, 1]]
    def acc(V, F):
        n_ = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); o = np.zeros_like(V)
        for i in range(3): np.add.at(o, F[:, i], n_)
        return o
    nA, nB = acc(A, T), acc(B, T[:, [0, 2, 1]]); s_ = nA[bd] + nB[bd]; nA[bd] = s_; nB[bd] = s_
    q = lambda n_: np.round(n_ / np.maximum(np.linalg.norm(n_, axis=1, keepdims=True), 1e-12) * 127).astype(np.int8)
    MW = 64; MH = round(64 * H / W); mk = (cv2.resize(m, (MW, MH), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8)
    uv = np.c_[P[:, 0] / W, 1 - P[:, 1] / H]; nv, nt = len(P), len(T); assert nv < 65536
    with open(f'{dst}/{id_}.bin', 'wb') as fo:  # 머리 6칸(u32): 점·삼각형·모양 지도 폭·높이·그림 폭·높이
        fo.write(struct.pack('<6I', nv, nt, MW, MH, W, H)); fo.write(np.round(uv * 65535).clip(0, 65535).astype('<u2').tobytes()); fo.write(np.round(np.c_[zA, zB, C] * 65535).clip(-32767, 32767).astype('<i2').tobytes()); fo.write(T.astype('<u2').tobytes()); fo.write(q(nA).tobytes()); fo.write(q(nB).tobytes()); fo.write(mk.tobytes())
    print(id_, 'verts', nv, 'tris', nt, 'rim', int(bd.sum()), 'loops', len(rim), os.path.getsize(f'{dst}/{id_}.bin') // 1024, 'KB')

if __name__ == '__main__':
    src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); TH = json.load(open(f'{src}/depth.json'))
    for i in (sys.argv[3:] or IDS): run(src, dst, i, TH[i])
