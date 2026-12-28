# 인형 한 몸 모양(2026-12-28 소유자: 봉제가 찢어져 보임): 앞면·뒷면이 테두리 점을 함께 쓰는 닫힌 그물
# 예전엔 네모 격자를 투명도로 오려 앞뒤를 따로 그려서 옆선이 톱니처럼 갈라졌음 → 매끈하게 다듬은 윤곽선에 꼭 맞는 삼각형으로.
# 쓰는 법: python3 tools/muchloved-relief/mesh.py assets/muchloved/r assets/muchloved/m   (r의 color·depth.json을 읽음)
# 내는 것(인형마다): <id>.bin(그물·모양 지도), <id>_c.webp·_c-m.webp(테두리 밖까지 천 색을 넓힌 불투명 그림),
#   <id>_b.webp(뒷면·옆면 천 색: 눈·코는 지우고 줄무늬는 이어짐), <id>_n.webp·_n-m.webp(잔결만 있는 노멀)
import cv2, numpy as np, sys, os, json, struct
from scipy.spatial import Delaunay
from scipy.ndimage import distance_transform_edt, map_coordinates
from relief2 import inflate
FRONT, BACK = 1.25, 1.1            # js FRONT_K·BACK_K와 같게
IDS = 'snow dino floopy hobby fufu peanut-frame moon jake peanut mas'.split()

def resample(c, step):
    c = np.vstack([c, c[:1]]); L = np.r_[0, np.cumsum(np.hypot(*np.diff(c, axis=0).T))]
    n = max(8, int(round(L[-1] / step))); t = np.linspace(0, L[-1], n, endpoint=False)
    return np.c_[np.interp(t, L, c[:, 0]), np.interp(t, L, c[:, 1])]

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
    out = np.empty_like(sm); R = 38
    for x in range(bw): out[:, x] = np.median(sm[:, max(0, x - R):x + R + 1], axis=1)
    iy, ix = distance_transform_edt(ms == 0, return_distances=False, return_indices=True); out = cv2.GaussianBlur(out[iy, ix], (0, 0), 4.5, sigmaY=1.1)
    cv2.imwrite(f'{dst}/{id_}_b.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 88])
    # 잔결 노멀
    gf = cv2.cvtColor(ext, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    hd = ((gf - cv2.GaussianBlur(gf, (0, 0), 1.2)) * 0.6 + (gf - cv2.GaussianBlur(gf, (0, 0), 5))) * 14.0
    gx, gy = cv2.Sobel(hd, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(hd, cv2.CV_32F, 0, 1, ksize=3); nn = np.dstack([-gx, gy, np.full_like(gx, 8)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True)
    nm = cv2.cvtColor(((nn * 0.5 + 0.5) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR); save(f'{dst}/{id_}_n.webp', nm, H, 82); save(f'{dst}/{id_}_n-m.webp', nm, 768, 78)
    # 두께: 안에 들어가는 공들을 합친 높이 + 테두리까지 둥글게 0으로
    s = 600 / H; ww, hh = round(W * s), 600; mm = cv2.resize(m, (ww, hh), interpolation=cv2.INTER_AREA); mm = (mm > 0).astype(np.uint8)
    z = inflate(mm); z = cv2.GaussianBlur(z, (0, 0), 3.5); zm = z.max(); z = (z / zm) ** 0.85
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
    A = np.c_[X, zz * th * FRONT]; B = np.c_[X, -zz * th * BACK]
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
        fo.write(struct.pack('<6I', nv, nt, MW, MH, W, H)); fo.write(np.round(np.c_[uv, zz] * 65535).clip(0, 65535).astype('<u2').tobytes()); fo.write(T.astype('<u2').tobytes()); fo.write(q(nA).tobytes()); fo.write(q(nB).tobytes()); fo.write(mk.tobytes())
    print(id_, 'verts', nv, 'tris', nt, 'rim', int(bd.sum()), 'loops', len(rim), os.path.getsize(f'{dst}/{id_}.bin') // 1024, 'KB')

if __name__ == '__main__':
    src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True); TH = json.load(open(f'{src}/depth.json'))
    for i in IDS: run(src, dst, i, TH[i])
