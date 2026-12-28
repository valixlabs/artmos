// If You Choose To(c007) — 종이·실·연필의 결. 원작 확대 사진(process-stitch)을 보고 만든 그리기:
// 우둘투둘한 아르쉬지, 바늘구멍 사이로 도드라진 한 땀 한 땀(그림자·꼬임·잔털), 연필로 그은 머리카락.
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const clamp = (t, a = 0, b = 1) => t < a ? a : t > b ? b : t;

// 이어 붙여도 티 나지 않는 종이 결 한 장
function paperTile(S = 384) {
  const h = new Float32Array(S * S);
  for (const [cells, amp, seed] of [[24, 1, 3], [48, .75, 11], [120, .32, 29]]) {
    const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = hash(i * 1.37 + seed * 91);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = x / S * cells, v = y / S * cells, x0 = u | 0, y0 = v | 0; let fx = u - x0, fy = v - y0; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
      const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells;
      h[y * S + x] += amp * ((g[y0 * cells + x0] * (1 - fx) + g[y0 * cells + x1] * fx) * (1 - fy) + (g[y1 * cells + x0] * (1 - fx) + g[y1 * cells + x1] * fx) * fy);
    }
  }
  const c = document.createElement('canvas'); c.width = c.height = S; const k = c.getContext('2d'), im = k.createImageData(S, S), d = im.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const a = h[y * S + x], l = clamp((h[y * S + (x + 2) % S] - a) * 20 + (h[((y + 2) % S) * S + x] - a) * 26, -12, 9), i = (y * S + x) * 4;
    d[i] = 247 + l * .7; d[i + 1] = 244 + l * .76; d[i + 2] = 236 + l * .86; d[i + 3] = 255;
  }
  k.putImageData(im, 0, 0); return c;
}
function shadowTile() {
  const c = document.createElement('canvas'); c.width = c.height = 300; const k = c.getContext('2d');
  k.shadowColor = 'rgba(60,45,25,.3)'; k.shadowBlur = 14; k.shadowOffsetX = 600; k.shadowOffsetY = 4; k.fillRect(-600 + 30, 30, 240, 240); return c;
}
// 원작마다: 몸(숨)과 머리카락(흔들림)의 자리
const FIG = {
  1: { x0: 110, x1: 560, y0: 390, y1: 830, root: 420 }, 2: { x0: 90, x1: 490, y0: 430, y1: 880, root: 460 },
  3: { x0: 240, x1: 530, y0: 330, y1: 900, root: 370 }, 4: { x0: 300, x1: 575, y0: 220, y1: 780, root: 260 }, 5: { x0: 310, x1: 660, y0: 380, y1: 760, root: 410 },
};
const U5 = [0, .18, .5, .82, 1], HW = [.6, .94, 1.04, .94, .6];

export function makeInk(ST, HAIR) {
  const tile = paperTile(), shade = shadowTile(), TK = {};
  for (const t of [1, 2, 3, 4, 5]) {
    const src = ST['t' + t], hr = HAIR['t' + t] || { hair: [], skip: [], thin: [] }, F = FIG[t], skip = new Set(hr.skip), thin = new Set(hr.thin);
    const st = [], pencil = hr.hair.map((a) => ({ k: a[0], p: a.slice(1) }));
    let acc = 0, sd = t * 1000;
    src.ink.forEach((it, idx) => {
      if (skip.has(idx)) return;
      const p = it.p, n = p.length / 2;
      if (thin.has(idx)) { pencil.push({ k: 9, p: p.slice() }); return; }
      const cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]));
      const L = cum[n - 1]; if (L < 3) return;
      const at = (s) => { let i = 1; while (i < n - 1 && cum[i] < s) i++; const f = clamp((s - cum[i - 1]) / Math.max(.001, cum[i] - cum[i - 1])); return [p[i * 2 - 2] + (p[i * 2] - p[i * 2 - 2]) * f, p[i * 2 - 1] + (p[i * 2 + 1] - p[i * 2 - 1]) * f]; };
      // 길고 곧은 벽 선은 땀이 길고, 몸의 선은 짧음
      const base = L > 380 ? 25 : 15; let s = 0;
      while (s < L - 1) {
        const r = hash(sd++); let e = s + base * (.72 + r * .6); if (L - e < base * .45) e = L;
        const a = Math.max(0, s - .35), z = Math.min(L, e + .35), q = U5.map((u) => at(a + (z - a) * u));
        const pts = new Float32Array(20);
        for (let i = 0; i < 5; i++) { const b = q[Math.max(0, i - 1)], c = q[Math.min(4, i + 1)], dx = c[0] - b[0], dy = c[1] - b[1], l = Math.hypot(dx, dy) || 1; pts.set([q[i][0], q[i][1], -dy / l, dx / l], i * 4); }
        st.push({ pts, w: it.w * .5 * (.86 + hash(sd * 3) * .3), at: acc + s, h: hash(sd * 7) });
        s = e;
      }
      acc += L;
    });
    pencil.sort((a, b) => a.p[1] - b.p[1]);
    const inF = (x, y) => x > F.x0 && x < F.x1 && y > F.y0 - 20 && y < F.y1;
    st.forEach((s) => { s.f = inF(s.pts[8], s.pts[9]) && inF(s.pts[0], s.pts[1]) ? 1 : 0; });
    TK[t] = { st, pencil, tot: acc, F, red: t === 3 || t === 2 ? [] : t === 4 ? [src.red[0]] : src.red };
  }
  let pat = null;

  function take(ctx, t, ox, oy, rv, al, sc, o) {
    const K = TK[t], F = K.F, H = F.y1 - F.y0;
    ctx.save(); ctx.globalAlpha = al; ctx.translate(ox, oy);
    ctx.drawImage(shade, -40 - 135, -40 - 135, 1350, 1350);
    if (!pat) pat = ctx.createPattern(tile, 'repeat');
    ctx.save(); ctx.scale(.8, .8); ctx.fillStyle = pat; ctx.fillRect(-50, -50, 1350, 1350); ctx.restore();
    ctx.strokeStyle = 'rgba(120,110,95,.16)'; ctx.lineWidth = 1 / sc; ctx.strokeRect(-40, -40, 1080, 1080);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const br = o.still ? 0 : Math.sin(o.t * 1.25) * (t === 1 ? 2.6 : 2);           // 숨
    const amp = o.still ? 0 : 1.6 + o.wind * 9, T = o.t * (1.1 + o.wind * .6);
    const by = (y) => -br * clamp((F.y1 - y) / H);
    const hx = (x, y) => { const q = clamp((y - F.root) / 240); return q * q * amp * (Math.sin(T + y * .013 + x * .006) + .45 * Math.sin(T * 1.9 + y * .03)) - (t > 2 ? q * q * o.wind * 16 : 0); };
    // 연필 머리카락(진하기 세 묶음)
    const nh = Math.ceil(K.pencil.length * clamp(rv * 1.5));
    const paths = [new Path2D(), new Path2D(), new Path2D()];
    for (let i = 0; i < nh; i++) {
      const { k, p } = K.pencil[i], P = paths[k < 4 ? 0 : k < 7 ? 1 : 2]; let px = p[0] + hx(p[0], p[1]), py = p[1] + by(p[1]); P.moveTo(px, py);
      for (let j = 2; j < p.length; j += 2) { const x = p[j] + hx(p[j], p[j + 1]), y = p[j + 1] + by(p[j + 1]); P.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); px = x; py = y; }
      P.lineTo(px, py);
    }
    const lw = Math.max(1.05, .5 / sc);
    [['rgba(52,50,54,.36)', 1], ['rgba(46,44,48,.5)', 1.05], ['rgba(34,32,35,.7)', 1.2]].forEach(([c, m], i) => { ctx.strokeStyle = c; ctx.lineWidth = lw * m; ctx.stroke(paths[i]); });
    // 수놓은 땀
    const lim = rv * K.tot, body = new Path2D(), shine = new Path2D(), hole = new Path2D(), fuzz = new Path2D(), near = sc > .48, wm = Math.max(1, .62 / (sc * 2));
    for (const s of K.st) {
      if (s.at > lim) break; const p = s.pts, w = s.w * wm, dy = s.f ? 1 : 0; const X = (i) => p[i * 4], Y = (i) => p[i * 4 + 1] + (dy ? by(p[i * 4 + 1]) : 0);
      for (let i = 0; i < 5; i++) { const x = X(i) + p[i * 4 + 2] * w * HW[i], y = Y(i) + p[i * 4 + 3] * w * HW[i]; i ? body.lineTo(x, y) : body.moveTo(x, y); }
      for (let i = 4; i >= 0; i--) body.lineTo(X(i) - p[i * 4 + 2] * w * HW[i], Y(i) - p[i * 4 + 3] * w * HW[i]);
      body.closePath();
      if (!near) continue;
      hole.moveTo(X(4) + w * .78, Y(4)); hole.arc(X(4), Y(4), w * .78, 0, 7);
      for (let i = 1; i < 4; i++) { const nx = p[i * 4 + 2], ny = p[i * 4 + 3], tx = ny, ty = -nx; shine.moveTo(X(i) - (nx * .62 + tx * .9) * w, Y(i) - (ny * .62 + ty * .9) * w); shine.lineTo(X(i) + (nx * .5 + tx * .9) * w, Y(i) + (ny * .5 + ty * .9) * w); }
      if (s.h > .45) { const i = s.h > .72 ? 1 : 3, g = s.h > .6 ? 1 : -1, l = w * (1.6 + s.h * 1.6); fuzz.moveTo(X(i), Y(i)); fuzz.quadraticCurveTo(X(i) + p[i * 4 + 2] * g * l * .7, Y(i) + p[i * 4 + 3] * g * l * .7, X(i) + p[i * 4 + 2] * g * l + (s.h - .7) * 9, Y(i) + p[i * 4 + 3] * g * l + (s.h - .5) * 5); }
    }
    const sx = 1.5 + o.light.x * 1.5, sy = 2 + o.light.y * 1.5;
    if (near) { ctx.fillStyle = 'rgba(96,82,62,.32)'; ctx.fill(hole); }
    ctx.translate(sx * 1.35, sy * 1.35); ctx.fillStyle = 'rgba(66,52,34,.17)'; ctx.fill(body);
    ctx.translate(-sx * .7, -sy * .7); ctx.fillStyle = 'rgba(56,44,28,.26)'; ctx.fill(body); ctx.translate(-sx * .65, -sy * .65);
    if (near) { ctx.strokeStyle = 'rgba(30,28,30,.42)'; ctx.lineWidth = Math.max(.35, .5 / sc); ctx.stroke(fuzz); }
    ctx.fillStyle = '#1B1A1B'; ctx.fill(body);
    if (near) { ctx.strokeStyle = 'rgba(190,188,200,.24)'; ctx.lineWidth = .7; ctx.stroke(shine); }
    // 원작의 붉은 실(세모): 수놓기가 거의 끝날 때
    if (rv > .6) { ctx.globalAlpha = al * clamp((rv - .6) / .4); for (const it of K.red) if (it) yarn(ctx, resample(it), Math.max(it.w * 1.05, 2.6 / sc), sc, o.light); }
    ctx.restore();
  }
  function resample(it) {
    if (it.r) return it.r; const p = it.p, out = []; let ox = p[0], oy = p[1], i = 0; out.push([ox, oy, 1, 0]);
    for (let j = 2; j < p.length; j += 2) { let dx = p[j] - ox, dy = p[j + 1] - oy, l = Math.hypot(dx, dy); while (l >= 16) { ox += dx / l * 16; oy += dy / l * 16; out.push([ox, oy, 1, ++i]); dx = p[j] - ox; dy = p[j + 1] - oy; l = Math.hypot(dx, dy); } }
    out.push([p[p.length - 2], p[p.length - 1], 1, i + 1]); return (it.r = out);
  }
  // 붉은 실 한 구간: [x, y, 굵기 0~1, 번호] 16칸 간격. 두 가닥이 꼬인 털실 — 그림자, 몸, 꼬임, 빛, 잔털
  function yarn(ctx, r, W, sc, light) {
    if (r.length < 2) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const pass = (col, wf, dx = 0, dy = 0) => {
      ctx.strokeStyle = col; let i = 0;
      while (i < r.length - 1) {
        const q = Math.round(r[i][2] * 10); ctx.beginPath(); ctx.moveTo(r[i][0] + dx, r[i][1] + dy); let j = i + 1;
        for (; j < r.length; j++) { const n = r[Math.min(j + 1, r.length - 1)]; ctx.quadraticCurveTo(r[j][0] + dx, r[j][1] + dy, (r[j][0] + n[0]) / 2 + dx, (r[j][1] + n[1]) / 2 + dy); if (Math.round(r[j][2] * 10) !== q) break; }
        ctx.lineWidth = W * wf * q / 10; ctx.stroke(); i = Math.min(j, r.length - 1);
      }
    };
    const s = W * .34, lx = 1 + light.x * .9, ly = 1.3 + light.y * .9;
    pass('rgba(70,34,24,.11)', 1.75, s * lx * 1.5, s * ly * 1.5); pass('rgba(62,26,18,.24)', 1.1, s * lx * .8, s * ly * .8);
    pass('#76110F', 1.1); pass('#AE2019', .9);
    const px = W * sc; // 화면에서의 굵기
    if (px > 2.6) {
      const step = W * .74, dark = new Path2D(), lit = new Path2D(), fz = new Path2D(); let carry = 0;
      for (let i = 0; i < r.length - 1; i++) {
        const [x0, y0, q, id] = r[i], [x1, y1] = r[i + 1], dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < .01) continue;
        const tx = dx / l, ty = dy / l, nx = -ty, ny = tx, w = W * q * .5; let u = carry;
        for (; u < l; u += step) {
          const cx = x0 + tx * u, cy = y0 + ty * u;
          dark.moveTo(cx - tx * w * .75 - nx * w * .86, cy - ty * w * .75 - ny * w * .86); dark.quadraticCurveTo(cx - tx * w * .1, cy - ty * w * .1, cx + tx * w * .75 + nx * w * .86, cy + ty * w * .75 + ny * w * .86);
          const ox = tx * step * .5, oy = ty * step * .5; lit.moveTo(cx + ox - tx * w * .35 - nx * w * .55, cy + oy - ty * w * .35 - ny * w * .55); lit.lineTo(cx + ox + tx * w * .2 + nx * w * .1, cy + oy + ty * w * .2 + ny * w * .1);
        }
        carry = u - l;
        const h = hash(id * 1.7); if (px > 4 && h > .35) { const g = h > .67 ? 1 : -1, L = w * (1.5 + h * 1.5), a = l * h, bx = x0 + tx * a, b_ = y0 + ty * a; fz.moveTo(bx + nx * g * w * .6, b_ + ny * g * w * .6); fz.quadraticCurveTo(bx + nx * g * L * .9 + tx * w, b_ + ny * g * L * .9 + ty * w, bx + nx * g * L + tx * w * (3 * h), b_ + ny * g * L + ty * w * (3 * h)); }
      }
      ctx.strokeStyle = 'rgba(92,10,9,.72)'; ctx.lineWidth = W * .15; ctx.stroke(dark);
      ctx.strokeStyle = 'rgba(244,132,114,.55)'; ctx.lineWidth = W * .15; ctx.stroke(lit);
      ctx.strokeStyle = 'rgba(160,34,26,.5)'; ctx.lineWidth = Math.max(.4, .55 / sc); ctx.stroke(fz);
    }
    ctx.restore();
  }
  return { take, yarn };
}
