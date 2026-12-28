#!/usr/bin/env python3
"""If You Choose To(c007): 원작 사진에서 연필로 그은 머리카락 결을 읽어 한 올씩 벡터로 다시 긋는다.
python3 tools/silnat-hair.py assets/silnat assets/silnat/hair.json
머리카락 자리(HAIR 다각형 안의 어두운 곳)에서 결 방향(구조 텐서)을 따라 가는 선을 흘려보냄. 좌표 0~1000, 선마다 [진하기 1~9, x,y, …]."""
import sys, json
import numpy as np, cv2
D, OUT = sys.argv[1], sys.argv[2]
# 머리카락 자리(0~1000). 얼굴·팔·옷은 빼고 어림으로 두르면 나머지는 어두운 정도로 가려냄
HAIR = {
 1: [[(330,395),(420,405),(478,480),(485,560),(455,545),(330,535),(270,510),(215,560),(195,640),(185,760),(200,810),(150,840),(130,700),(170,560),(230,470)],[(462,575),(498,580),(496,690),(478,700),(466,690)]],
 2: [[(300,430),(420,440),(440,520),(415,590),(360,600),(320,560),(250,565),(205,620),(180,720),(160,830),(125,850),(118,760),(150,600),(230,490)],[(400,600),(445,610),(448,735),(415,738),(385,660)]],
 3: [[(385,340),(450,335),(498,400),(500,470),(455,500),(470,620),(420,650),(270,640),(280,480),(330,410)]],
 4: [[(440,225),(500,220),(530,290),(510,330),(490,360),(500,440),(480,530),(360,470),(340,440),(400,290)],[(515,340),(565,440),(545,450),(505,390)]],
 5: [[(450,385),(520,385),(550,440),(545,480),(528,420),(480,425),(450,450),(465,490),(430,540),(430,620),(380,660),(330,640),(380,500),(420,420)],[(530,440),(560,520),(610,660),(590,680),(545,560)]],
}
ST = json.load(open(f'{D}/stitch.json'))
rng = np.random.default_rng(7); out = {}
for t in range(1, 6):
    g = cv2.imread(f'{D}/take{t}.webp', 0); h, w = g.shape; K = 3
    g = cv2.resize(g, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); H, W = g.shape
    bg = cv2.resize(cv2.medianBlur(cv2.resize(cv2.dilate(g, np.ones((25, 25))), (W//6, H//6)), 31), (W, H))
    d = np.clip(1 - g.astype(np.float32) / np.maximum(bg, 1), 0, 1)
    m = np.zeros((H, W), np.uint8)
    for p in HAIR[t]: cv2.fillPoly(m, [np.array([(x*W/1000, y*H/1000) for x, y in p], np.int32)], 255)
    soft = cv2.GaussianBlur(d, (0, 0), 7)
    ok = (m > 0) & (soft > .115)
    s = cv2.GaussianBlur(d, (0, 0), 1.6)
    gx, gy = cv2.Sobel(s, cv2.CV_32F, 1, 0), cv2.Sobel(s, cv2.CV_32F, 0, 1)
    J = [cv2.GaussianBlur(a, (0, 0), 9) for a in (gx*gx, gx*gy, gy*gy)]
    th = .5 * np.arctan2(2*J[1], J[0]-J[2]) + np.pi/2   # 결 방향
    occ = np.zeros((H, W), np.uint8); lines = []
    ys, xs = np.nonzero(ok); order = rng.permutation(len(ys))
    for q in order:
        y0, x0 = int(ys[q]), int(xs[q])
        if occ[y0, x0] or rng.random() > .25 + soft[y0, x0]: continue
        half = []
        n = int(rng.uniform(16, 46))
        for sg in (1, -1):
            x, y, a = float(x0), float(y0), th[y0, x0] + (0 if sg > 0 else np.pi); L = [(x, y)]
            for _ in range(n):
                b = th[int(y), int(x)]
                while np.cos(b - a) < 0: b += np.pi
                da = np.arctan2(np.sin(b-a), np.cos(b-a)); a += np.clip(da, -.12, .12)
                x += np.cos(a)*3; y += np.sin(a)*3
                if not (1 <= x < W-1 and 1 <= y < H-1) or not ok[int(y), int(x)]: break
                L.append((x, y))
            half.append(L)
        L = half[1][::-1] + half[0][1:]
        if len(L) < 9: continue
        for a, b in zip(L, L[1:]): cv2.line(occ, tuple(map(int, a)), tuple(map(int, b)), 255, 3)
        if L[0][1] > L[-1][1]: L = L[::-1]           # 위 → 아래
        dk = float(np.mean([soft[int(y), int(x)] for x, y in L]))
        P = L[::5] + ([L[-1]] if (len(L)-1) % 5 else [])
        lines.append([int(np.clip(round(dk*14), 1, 9))] + [round(v) for x, y in P for v in (x*1000/W, y*1000/H)])
    lines.sort(key=lambda a: a[2])
    # 수놓은 선 가운데: 실은 붉은 실인데 검게 잡힌 조각은 빼고(skip), 머리카락 안의 짧은 선은 연필로(thin)
    c = cv2.resize(cv2.imread(f'{D}/take{t}.webp'), (W, H)).astype(np.float32)
    red = cv2.GaussianBlur(c[..., 2] - np.maximum(c[..., 0], c[..., 1]), (0, 0), 3)
    skip, thin = [], []
    for i, it in enumerate(ST[f't{t}']['ink']):
        P = np.array(it['p']).reshape(-1, 2); ix = np.clip((P[:, 0]*W/1000).astype(int), 0, W-1); iy = np.clip((P[:, 1]*H/1000).astype(int), 0, H-1)
        cx, cy = P.mean(0)
        if (np.mean(red[iy, ix]) > 14 and it['l'] < 60) or (t == 2 and 800 < cx < 850 and 770 < cy < 845 and it['l'] < 40): skip.append(i)
        elif np.mean(m[iy, ix] > 0) > .6 and it['l'] < 75: thin.append(i)
    out[f't{t}'] = {'hair': lines, 'skip': skip, 'thin': thin}
    print(t, len(lines), sum(len(l)//2 for l in lines), 'skip', skip, 'thin', len(thin))
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
