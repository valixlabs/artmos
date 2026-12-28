// c009 자연선택 v4 '자연의 자극' (2026-12-28 소유자: 실사 같은 리얼리티로 자연의 경이로움, 나머지는 다 빼고 작가가 어릴 적 경험한 자연의 자극만)
// 다섯 장면이 한 화면씩 가득: 풀숲(너무 컸다) → 날개(강렬한 색) → 개구리(더 보고 싶어 숨겼다) → 연못 속(쉬지 않는 움직임) → 반딧불(아직도 빛난다) → 맺음
// 스크롤이 없음: 손은 늘 자연을 만지고, 넘기는 건 아래 버튼·좌우 화살표 키. 그림은 nature-gl.js, 소리는 nature-sound.js. #debug면 window.__na.
import { sensor, IS_MOBILE, keepAwake } from './sensors.js?v=14';
import { t as tr, applyHTML, langSwitcher } from './coexist-i18n.js?v=4';
import { makeGL } from './nature-gl.js?v=1';
import { makeSound } from './nature-sound.js?v=1';
const $ = (i) => document.getElementById(i), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), rnd = (a, b) => a + Math.random() * (b - a), mixv = (a, b, k) => a + (b - a) * k;
applyHTML(); try { langSwitcher($('top'), { before: $('mute') }); langSwitcher($('intro'), { cls: 'na-lang' }); } catch (e) {}
const IN_FRAME = window !== window.top, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// 이미지마다 자리(0~1, 아래가 0): m0·m1은 nature-gl.js의 장면 설명 참고
const META = /*META*/{"grass-p": {"m0": [0.503, 0.635, 0, 0]}, "grass-l": {"m0": [0.612, 0.75, 0, 0]}, "wing-p": {}, "wing-l": {}, "frog-p": {"m0": [0.87, 0.603, 0.1, 0], "m1": [0.5, 0.33, 0.17, 0]}, "frog-l": {"m0": [0.7, 0.72, 0.1, 0], "m1": [0.5, 0.33, 0.13, 0]}, "pond-p": {"m0": [0.503, 0.765, 0, 0]}, "pond-l": {"m0": [0.633, 0.99, 0, 0]}, "fireflies-p": {"m0": [0.5, 0.395, 0, 0]}, "fireflies-l": {"m0": [0.5, 0.315, 0, 0]}}/*META*/;
const SC = [
  { k: 'grass', line: '자연은, 너무 컸다.', hint: '어둠을 문질러 보세요', done: '무서움보다, 궁금함이 더 컸다.', decay: 1, spread: .012, par: .055 },
  { k: 'wing', line: '색이,<br>눈앞으로 쏟아졌다.', hint: '날개를 천천히 쓸어 보세요', done: '숨을 참고, 더 가까이 다가갔다.', decay: .982, spread: 0, par: .05 },
  { k: 'frog', line: '개구리다.', hint: '꾹 눌러, 얼른 주머니에 숨겨요', hint2: '손끝의 빛으로 들여다보세요', done: '더 오래, 더 가까이 보고 싶었다.', decay: .9, spread: 0, par: .045 },
  { k: 'pond', line: '모든 것이<br>쉬지 않고 움직였다.', hint: '가만히 손을 대고 기다려 보세요', done: '기다리면, 그쪽에서 다가왔다.', decay: .95, spread: 0, par: .045 },
  { k: 'fireflies', line: '그 자극은,<br>아직도 빛난다.', hint: '빛을 불러 모아 보세요', done: '오래 들여다본 아이의 눈 속에서.', decay: .96, spread: 0, par: .04 },
];
const cv = $('na-gl'), G = makeGL(cv, { mobile: IS_MOBILE }), snd = makeSound();
if (!G) { document.body.classList.add('no-gl'); }
let cur = 0, next = -1, fade = 0, entered = false, ended = false, muted = false, T = 0;
let prog = 0, done = false, doneAt = 0, K = 0, hid = false, holdT = 0, eyeT = 0, expo = 1, sceneT = 0, lastAct = 0;
const doneSet = new Set();
// 아이폰이 앱 전환 뒤 그림 장치를 비우면 새로 엶
cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!document.hidden) location.reload(); else document.addEventListener('visibilitychange', () => location.reload(), { once: true }); });
/* ---------- 이미지 ---------- */
const orient = () => (innerWidth / innerHeight > .95 ? 'l' : 'p'); let O = orient(); const texs = {};
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
function need(k) { const id = k + '-' + O; if (texs[id] || !G) return texs[id] ? texs[id].p : Promise.resolve(); const e = texs[id] = { ready: false }; const b = 'assets/nature/' + id;
  e.p = Promise.all([load(b + '.webp?v=1'), load(b + '-d.webp?v=1'), load(b + '-n.webp?v=1')]).then(([c, d, n]) => { if (texs[id] !== e) return; e.a = c.width / c.height; e.c = G.tex(c, true, true); e.d = G.tex(d, false, false); e.n = G.tex(n, false, true); e.ready = true; }).catch(() => { delete texs[id]; }); return e.p; }
function tidy() { const keep = new Set([cur, cur + 1, cur - 1, next].filter((i) => SC[i]).map((i) => SC[i].k + '-' + O)); for (const id in texs) if (!keep.has(id) && texs[id].ready) { G.free(texs[id].c); G.free(texs[id].d); G.free(texs[id].n); delete texs[id]; } }
/* ---------- 손 ---------- */
const PT = new Map(); let hover = null;
const pos = (e) => ({ x: e.clientX / innerWidth, y: 1 - e.clientY / innerHeight });
cv.addEventListener('pointerdown', (e) => { if (!entered || ended) return; const p = pos(e); PT.set(e.pointerId, { ...p, px: p.x, py: p.y, sx: p.x, sy: p.y, t: 0, new: 1 }); try { cv.setPointerCapture(e.pointerId); } catch (_) {} hover = null; lastAct = T; hideLine(); if (IS_MOBILE) try { sensor.enable(); } catch (_) {} press(p); });
cv.addEventListener('pointermove', (e) => { const p = pos(e), q = PT.get(e.pointerId); if (q) { q.x = p.x; q.y = p.y; lastAct = T; } else if (e.pointerType === 'mouse' && entered) { hover = { ...p, px: hover ? hover.px : p.x, py: hover ? hover.py : p.y }; } });
const up = (e) => { PT.delete(e.pointerId); }; ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => cv.addEventListener(n, up)); addEventListener('blur', () => PT.clear());
cv.addEventListener('pointerleave', () => { hover = null; });
document.addEventListener('touchmove', (e) => { if (!e.target.closest || !e.target.closest('#end')) e.preventDefault(); }, { passive: false });
/* ---------- 날개에서 묻어나는 가루 ---------- */
const DU = [], dud = new Float32Array(360 * 4); const dust = (x, y, vx, vy) => { if (DU.length < 360) DU.push({ x, y, vx: vx * .12 + rnd(-.03, .03), vy: vy * .12 + rnd(-.01, .05), t: 0, l: rnd(1.2, 3), z: rnd(.3, 1) }); };
/* ---------- 올챙이 ---------- */
const NT = IS_MOBILE ? 120 : 190, SEG = 9, WID = [.05, .62, 1, 1, .66, .27, .22, .17, .10, 0], LEN = [0, .16, .62, 1.2, 1.85, 2.3, 3.2, 4.4, 5.7, 7.2], TD = []; for (let i = 0; i < NT; i++) { const z = Math.pow(Math.random(), 1.6); TD.push({ x: rnd(-.05, 1.05), y: rnd(.05, .72), a: rnd(0, 6.28), v: .03, z: .35 + .65 * z, ph: rnd(0, 6), tw: 0, w: rnd(.6, 1.4) }); } TD.sort((a, b) => a.z - b.z); const tdat = new Float32Array(NT * SEG * 6 * 4);
function tadpoles(dt, asp, list) { let o = 0, near = 0; const still = list.filter((p) => !p.hov && p.v < .35), fast = list.filter((p) => p.v >= .35);
  for (const b of TD) { let tx = Math.sin(T * .23 * b.w + b.ph) * .5, ty = Math.cos(T * .31 * b.w + b.ph * 2) * .32, sp = .035;
    for (const p of fast) { const dx = (b.x - p.x) * asp, dy = b.y - p.y, d = Math.hypot(dx, dy); if (d < .26) { tx += dx / d * 9 * (1 - d / .26); ty += dy / d * 9 * (1 - d / .26); sp = .30; b.fear = .8; } }
    b.fear = Math.max(0, (b.fear || 0) - dt); if (!b.fear) for (const p of still) { const dx = (p.x - b.x) * asp, dy = p.y - b.y, d = Math.hypot(dx, dy) + .001, on = clamp(p.t * .5 - b.w * .3, 0, 1), R = .05 + .11 * ((b.ph * 3) % 1); tx += (dx / d * clamp((d - R) * 14, -1, 1) - dy / d * .75) * 2.2 * on; ty += (dy / d * clamp((d - R) * 14, -1, 1) + dx / d * .75) * 2.2 * on; sp = Math.max(sp, .035 + .085 * on * Math.min(1, d * 6)); if (d < .2) near++; }
    if (done && !list.length) { const dx = (.5 - b.x) * asp, dy = .46 - b.y, d = Math.hypot(dx, dy) + .001, R = .10 + .14 * ((b.ph * 3) % 1); tx += dx / d * (d - R) * 9 - dy / d * 1.4; ty += dy / d * (d - R) * 9 + dx / d * 1.4; sp = .085; }
    if (b.x < .02) tx += 2; if (b.x > .98) tx -= 2; if (b.y < .16) ty += 2; if (b.y > .84) ty -= 2;
    let da = Math.atan2(ty, tx) - b.a; da = Math.atan2(Math.sin(da), Math.cos(da)); const turn = clamp(da, -1, 1) * dt * (3.2 + sp * 22); b.a += turn; b.tw = mixv(b.tw, turn / dt, .15); b.v = mixv(b.v, sp * (.7 + .6 * b.z), 1 - Math.exp(-dt * 4)); b.ph2 = (b.ph2 || 0) + dt * (7 + b.v * 170); b.x += Math.cos(b.a) * b.v * dt / asp; b.y += Math.sin(b.a) * b.v * dt;
    const S = (.0040 + .0088 * b.z), al = .45 + .6 * b.z; let px = 0, py = 0, pn = null; const ca = Math.cos(b.a), sa = Math.sin(b.a);
    for (let i = 0; i <= SEG; i++) { const u = i / SEG, back = -LEN[i] * S, off = (Math.sin(b.ph2 - i * .95) * .9 * u * u + -b.tw * .35 * u * u) * S * 2.1; const cx = ca * back - sa * off, cy = sa * back + ca * off; const nx = -sa, ny = ca, wd = S * WID[i]; const L = [b.x + (cx + nx * wd) / asp, b.y + cy + ny * wd, 1, al], Rr = [b.x + (cx - nx * wd) / asp, b.y + cy - ny * wd, -1, al]; if (pn) { for (const v of [pn[0], pn[1], L, pn[1], Rr, L]) { tdat[o] = v[0]; tdat[o + 1] = v[1]; tdat[o + 2] = v[2]; tdat[o + 3] = v[3]; o += 4; } } pn = [L, Rr]; } }
  return { near, dark: { data: tdat.subarray(0, o), n: o / 4, col: [.16, .34, .12] } }; }
/* ---------- 반딧불 ---------- */
const NF = IS_MOBILE ? 340 : 520, FF = []; for (let i = 0; i < NF; i++) FF.push({ x: Math.random(), y: rnd(.12, .8), vx: 0, vy: 0, z: rnd(.35, 1), ph: rnd(0, 6.28), f: rnd(.5, 1.5), s: 0 }); const fdat = new Float32Array(NF * 8); let gather = 0;
/* ---------- 장면마다 손길 ---------- */
const cells = new Set(); let brushT = 0, noteI = 0, heartT = 0;
function press(p) { const k = SC[cur].k; if (k === 'frog' && !hid) snd.croak(.5); else if (k === 'fireflies') { snd.glow(noteI++, p.x); } }
function meet() { if (done) return; done = true; doneAt = T; doneSet.add(cur); prog = 1; snd.bloom(cur); showLine(SC[cur].done, 5200); document.body.classList.add('is-done'); }
function step(dt) {
  const s = SC[cur], pts = [], lights = [], strips = []; let points = null, dark = null; const list = [...PT.values()]; if (hover && !list.length && !IS_MOBILE) list.push({ ...hover, hov: 1, t: 0 }); sceneT += dt; const asp = G.aspect;
  const m = (META[s.k + '-' + O]) || {}, M0 = [...(m.m0 || [.5, .5, .1, 0])], M1 = m.m1 || [.5, .4, .1, 0];
  for (const p of list) { p.t += dt; const v = Math.hypot((p.x - p.px) * asp, p.y - p.py) / Math.max(dt, .004); p.v = p.v === undefined ? v : mixv(p.v, v, .3); }
  if (s.k === 'grass') {
    for (const p of list) { pts.push({ x: p.x, y: p.y, px: p.px, py: p.py, w: p.hov ? .35 : .9, r: .09, b: p.hov ? .03 : .16 }); lights.push({ x: p.x, y: p.y, z: .24, i: p.hov ? .05 : .11, c: [.75, 1, .45] });
      if (p.v > .12 || !p.hov) { const n = Math.floor(p.x * 7) + 7 * Math.floor(p.y * 11); if (!cells.has(n) && (!p.hov || p.v > .3)) { cells.add(n); prog = Math.max(prog, Math.min(1, cells.size / 18)); } } if (T > brushT && p.v > .25) { brushT = T + .12; snd.brush(p.x, clamp(p.v * .5, .3, 1.2)); } }
    if (cells.size > 3 && !done) prog = Math.min(1, Math.max(prog, .2) + dt * .05); // 색은 스스로도 번져 감
    if (entered && !done && T > heartT) { heartT = T + 1.25 - prog * .4; snd.heart(.8 * (1 - prog * .7)); } snd.bed('bed_birds', prog * .9);
  } else if (s.k === 'wing') {
    for (const p of list) { const k = p.hov ? .4 : 1, sp = clamp(p.v, 0, 1.5); pts.push({ x: p.x, y: p.y, px: p.px, py: p.py, w: (.15 + .3 * sp) * k, r: .05, b: (.02 + .16 * sp) * k }); lights.push({ x: p.x, y: p.y, z: .13, i: .20 * k, c: [1, .95, .85] });
      if (!p.hov && sp > .15) { const n = Math.floor(p.x * 7) + 7 * Math.floor(p.y * 11); if (!cells.has(n)) { cells.add(n); prog = Math.min(1, cells.size / 22); } for (let i = 0; i < 2; i++) dust(p.x + rnd(-.03, .03), p.y + rnd(-.02, .02), (p.x - p.px) / dt, (p.y - p.py) / dt); } if (T > brushT && sp > .2) { brushT = T + .20; snd.glow((p.x * 5 + p.y * 5) | 0, p.x, .28); snd.brush(p.x, .22); } }
    const a = T * .33; lights.push({ x: .5 + Math.cos(a) * .55, y: .5 + Math.sin(a * 1.3) * .42, z: .16, i: done ? .15 : .09, c: [.8, .9, 1.1] });
  } else if (s.k === 'pond') {
    for (const p of list) { const sp = clamp(p.v, 0, 1.4); pts.push({ x: p.x, y: p.y, px: p.px, py: p.py, w: (.08 + .5 * sp) * (p.hov ? .5 : 1), r: .04, b: 0 }); lights.push({ x: p.x, y: p.y, z: .2, i: p.hov ? .05 : .16, c: [.75, 1, .5] }); if (sp > .4 && T > brushT) { brushT = T + .25; snd.splash(p.x, .5); } }
    const r = tadpoles(dt, asp, list); dark = r.dark; if (r.near > 6 && !done) { prog = Math.min(1, prog + dt / 6 * clamp(r.near / 30, .35, 1.3)); if (T > heartT) { heartT = T + rnd(.35, .8); snd.glow((Math.random() * 8) | 0, .5, .3); } }
  } else if (s.k === 'frog') {
    const p = list.find((q) => !q.hov) || list[0]; if (!hid) { if (p && !p.hov) { holdT += dt; if (holdT > .15) prog = Math.min(.45, holdT / 1.1 * .45); if (holdT > 1.1) { hid = true; snd.cloth(); snd.croak(.35); hideLine(); setHint(s.hint2); if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) {} } } else { holdT = 0; if (prog < .45) prog = Math.max(0, prog - dt); } }
    K = mixv(K, hid ? (done ? .86 : 1) : clamp((holdT - .15) / 1.6, 0, .5), 1 - Math.exp(-dt * (hid ? 3 : 7)));
    const L = p || { x: .5 + Math.sin(T * .5) * .22, y: .5 + Math.cos(T * .37) * .14 }; F.lx = mixv(F.lx, L.x, 1 - Math.exp(-dt * 7)); F.ly = mixv(F.ly, L.y, 1 - Math.exp(-dt * 7)); lights.push({ x: F.lx, y: F.ly, z: .34, i: (p ? .32 : .20) * (hid ? 1 : .15) * (.94 + .06 * Math.sin(T * 9)), c: [1.15, .98, .74] }); M0[2] = F.lx; M0[3] = F.ly;
    if (hid && !done) { const ey = toScreen(M0[0], M0[1]), d = Math.hypot((F.lx - ey[0]) * asp, F.ly - ey[1]); if (p && d < .2) { eyeT += dt; prog = .45 + .55 * Math.min(1, eyeT / 2.8); if (eyeT > 2.8) snd.croak(.8); } if (T > heartT) { heartT = T + .74; snd.heart(.8); } }
    if (p && !p.hov) pts.push({ x: p.x, y: p.y, px: p.px, py: p.py, w: .12, r: .05, b: 0 });
  } else if (s.k === 'fireflies') {
    const ps = list.filter((p) => !p.hov); gather = mixv(gather, ps.length ? 1 : 0, 1 - Math.exp(-dt * 2)); const hzS = toScreen(.5, M0[1])[1]; let cx = 0, cy = 0, cn = 0;
    for (const f of FF) { const a = ps.length ? ps[(f.ph * 7 | 0) % ps.length] : hover && !IS_MOBILE ? { ...hover, w: .25 } : null; f.vx += Math.sin(T * f.f + f.ph) * .05 * dt + Math.sin(f.y * 9 + T * .6) * .03 * dt; f.vy += Math.cos(T * f.f * .8 + f.ph * 2) * .05 * dt;
      if (a) { const dx = (a.x - f.x) * asp, dy = a.y - f.y, d = Math.hypot(dx, dy) + .03, g = (a.w || 1) * .55 * dt / (.18 + d); const R = .05 + .10 * f.z; f.vx += (dx / d * (d - R) * g * 2.4 - dy / d * g * .42) / asp; f.vy += dy / d * (d - R) * g * 2.4 + dx / d * g * .42; if (d < .22) { cx += f.x; cy += f.y; cn++; } }
      const dm = Math.exp(-dt * 1.5); f.vx *= dm; f.vy *= dm; f.x += f.vx * dt * 3; f.y += f.vy * dt * 3; if (f.y < hzS + .015) f.vy += dt * .3; if (f.y > .95) f.vy -= dt * .2; if (f.x < -.04) f.x = 1.03; if (f.x > 1.04) f.x = -.03; f.s = Math.pow(Math.max(0, Math.sin(T * f.f * 1.3 + f.ph * 3)), 1.6); }
    let n = 0; const vis = NF * (.35 + .65 * Math.max(prog, gather)); for (let i = 0; i < NF; i++) { const f = FF[i], b = i < vis ? (.08 + f.s) * f.z : 0; if (b <= 0) continue; fdat.set([f.x, f.y, .020 * f.z + .006, b * .85], n * 4); n++; const ry = 2 * hzS - f.y; if (ry > -.02 && ry < hzS) { fdat.set([f.x + Math.sin(T * 2.1 + f.y * 60 + f.ph) * .004, ry, .024 * f.z + .006, b * .30], n * 4); n++; } } points = { data: fdat.subarray(0, n * 4), n, col: [.62, 1, .22] };
    const c = cn > 12; for (let i = 0; i < 3; i++) { const p = ps[i]; if (p) lights.push({ x: p.x, y: p.y, z: .22, i: .06 + .20 * Math.min(1, cn / (NF * .5)), c: [.8, 1, .34] }); } if (c && ps.length) { prog = Math.min(1, prog + dt / 7 * clamp(cn / 60, .4, 1.6)); if (T > brushT) { brushT = T + rnd(.18, .42); snd.glow((Math.random() * 10) | 0, ps[0].x, .55); } } lights.push({ x: .5 + .3 * Math.sin(T * .2), y: hzS + .16, z: .3, i: .06, c: [.7, 1, .4] });
    for (const p of ps) pts.push({ x: p.x, y: p.y, px: p.px, py: p.py, w: .4, r: .04, b: .06 });
    snd.bed('bed_sparkle', .12 + prog * .5);
  }
  if (DU.length) { let n = 0; for (let i = DU.length - 1; i >= 0; i--) { const u = DU[i]; u.t += dt; if (u.t > u.l) { DU.splice(i, 1); continue; } u.vx += Math.sin(T * 1.3 + u.z * 30) * .04 * dt; u.vy -= .012 * dt; u.vx *= .985; u.vy *= .985; u.x += u.vx * dt; u.y += u.vy * dt; const f = Math.sin(Math.PI * u.t / u.l); dud.set([u.x, u.y, .007 * u.z + .003, f * (.3 + .7 * Math.abs(Math.sin(T * 6 + u.z * 50))) * .8], n++ * 4); } if (!points) points = { data: dud.subarray(0, n * 4), n, col: [.35, .55, 1.2] }; }
  if (s.k !== 'frog') K = 0;
  for (const p of PT.values()) { p.px = p.x; p.py = p.y; } if (hover) { hover.px = hover.x; hover.py = hover.y; }
  if (prog >= 1 && !done) meet();
  return { pts, lights, strips, points, dark, M0, M1 };
}
const F = { lx: .5, ly: .5 }; let cover = [1, 1];
const toScreen = (x, y) => [(x - .5) / cover[0] + .5, (y - .5) / cover[1] + .5];
/* ---------- 매 프레임 ---------- */
let last = 0, gl0 = 0, px = 0, py = 0, slowN = 0, slowA = 0, shown = 0; const OVER = 1.07;
function frame(now) { requestAnimationFrame(frame); if (document.hidden || !G) { last = 0; return; } const raw = last ? (now - last) / 1000 : .016; last = now; const dt = clamp(raw, .001, .05); T += dt; try { tick(dt, raw); } catch (e) { if (!frame.err) { frame.err = 1; console.error(e); window.__naErr = String(e); } } }
function tick(dt, raw) {
  if (ended && fade <= 0) return; const s = SC[cur], tx = texs[s.k + '-' + O]; if (!tx || !tx.ready) { need(s.k); return; }
  // 화질: 느린 기기만 한 단계씩 낮춤
  if (raw < .25) { slowA += raw; if (++slowN >= 50) { const a = slowA / slowN; if (a > .030 && G.scale > .55) G.scale = Math.max(.55, G.scale - .15); slowN = slowA = 0; } }
  const sa = innerWidth / innerHeight; cover = tx.a > sa ? [sa / tx.a / OVER, 1 / OVER] : [1 / OVER, tx.a / sa / OVER];
  const mx = IS_MOBILE ? clamp(sensor.tiltX || 0, -1, 1) * .8 : (hover ? hover.x - .5 : PT.size ? [...PT.values()][0].x - .5 : 0), my = IS_MOBILE ? clamp(sensor.tiltY || 0, -1, 1) * .5 : (hover ? hover.y - .5 : PT.size ? [...PT.values()][0].y - .5 : 0); const idle = CALM ? 0 : 1;
  px += ((mx + Math.sin(T * .21) * .16 * idle) - px) * (1 - Math.exp(-dt * 2.2)); py += ((my + Math.cos(T * .17) * .10 * idle) - py) * (1 - Math.exp(-dt * 2.2)); const pk = s.par * .5;
  const e = step(dt); gl0 += ((entered ? prog : .12) - gl0) * (1 - Math.exp(-dt * 1.3)); expo += (1 - expo) * (1 - Math.exp(-dt * 5));
  if (next >= 0) { fade -= dt / .55; if (fade <= 0) { swap(); return; } } else fade = Math.min(1, fade + dt / 1.1);
  const f = Math.max(0, fade); G.draw({ key: s.k, tex: tx, cover, par: [clamp(px, -1, 1) * pk, clamp(py, -1, 1) * pk], t: T, dt, K, G: gl0, A: 1, M0: e.M0, M1: e.M1, lights: e.lights, pts: e.pts, decay: Math.pow(s.decay, dt * 60), spread: s.k === 'grass' ? s.spread * dt * 60 * (done ? 3 : 1) : 0, strips: e.strips, points: e.points, dark: e.dark, exp: expo * (entered ? 1 : .55), vig: 1.15, fade: f * f * (3 - 2 * f) });
  $('pg').style.transform = `scaleX(${prog.toFixed(3)})`; if (!shown) { shown = 1; document.body.classList.add('ready'); }
}
/* ---------- 넘기기 ---------- */
function go(i) { if (!entered || next >= 0 || i === cur || i < 0) return; if (i >= SC.length) { if (!ended) openEnd(); return; } next = i; fade = 1; hideLine(); need(SC[i].k); }
function swap() { const tx = texs[SC[next].k + '-' + O]; if (!tx || !tx.ready) { fade = 0; need(SC[next].k); $('wait').classList.add('on'); return; } $('wait').classList.remove('on'); cur = next; next = -1; fade = 0; start(); }
function start() { prog = 0; done = false; hid = false; holdT = eyeT = 0; K = 0; cells.clear(); DU.length = 0; sceneT = 0; gl0 = 0; expo = 1; PT.clear(); G.clearSim(); document.body.dataset.s = SC[cur].k; document.body.classList.remove('is-done'); snd.scene(SC[cur].k); if (SC[cur].k === 'frog') setTimeout(() => snd.croak(.7), 1400);
  document.querySelectorAll('#dots i').forEach((d, i) => d.classList.toggle('on', i === cur)); $('prev').disabled = cur === 0; showLine(SC[cur].line, 4600); setHint(SC[cur].hint); tidy(); if (SC[cur + 1]) need(SC[cur + 1].k); }
let lineT = 0; function showLine(h, ms) { const e = $('line'); e.innerHTML = tr(h); e.classList.add('on'); clearTimeout(lineT); lineT = setTimeout(hideLine, ms); } function hideLine() { $('line').classList.remove('on'); }
function setHint(h) { const e = $('hint'); e.classList.remove('on'); setTimeout(() => { e.innerHTML = tr(h); e.classList.add('on'); }, 500); }
function openEnd() { ended = true; hideLine(); snd.scene('end'); $('end').classList.add('on'); $('end').scrollTop = 0; document.body.classList.add('ending'); }
$('next').addEventListener('click', () => go(cur + 1)); $('prev').addEventListener('click', () => go(cur - 1));
$('again').addEventListener('click', () => { ended = false; $('end').classList.remove('on'); document.body.classList.remove('ending'); if (cur === 0) { start(); } else go(0); });
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); else if (e.key === 'ArrowLeft') go(cur - 1); });
$('mute').addEventListener('click', () => { muted = !muted; snd.mute(muted); $('mute').textContent = tr(muted ? '소리 켜기' : '소리 끄기'); });
$('enter').addEventListener('click', () => { if (entered) return; snd.start(); if (IS_MOBILE) { try { sensor.enable(); } catch (e) {} try { keepAwake(); } catch (e) {} } entered = true; document.body.classList.add('in'); setTimeout(() => $('intro').remove(), 1400); if (G) start(); });
if (IS_MOBILE && sensor.onShake) sensor.onShake(() => { if (!entered || ended) return; const k = SC[cur].k; if (k === 'wing') { for (let i = 0; i < 90; i++) dust(rnd(.1, .9), rnd(.2, .8), rnd(-1, 1), rnd(-.5, 1)); for (let i = 0; i < 4; i++) cells.add((Math.random() * 77) | 0); prog = Math.min(1, cells.size / 22); } else if (k === 'pond') { TD.forEach((b) => { b.fear = 1; b.a += rnd(-1.5, 1.5); b.v = .3; }); } else if (k === 'fireflies') { FF.forEach((f) => { f.vx += rnd(-.2, .2); f.vy += rnd(-.05, .25); }); prog = Math.min(1, prog + .12); } else if (k === 'grass') { for (let i = 0; i < 4; i++) cells.add((Math.random() * 77) | 0); prog = Math.min(1, cells.size / 18); } });
document.addEventListener('visibilitychange', () => { snd.pause(document.hidden); PT.clear(); });
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { const o = orient(); if (o !== O) { for (const id in texs) { const x = texs[id]; if (x.ready) { G.free(x.c); G.free(x.d); G.free(x.n); } delete texs[id]; } O = o; need(SC[cur].k); } }, 150); });
document.querySelectorAll('.co-exit').forEach((a) => a.addEventListener('click', (e) => { if (IN_FRAME) { e.preventDefault(); try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (err) {} setTimeout(() => { location.href = './'; }, 600); } }));
addEventListener('message', (e) => { const d = e.data || {}; if (d.type === 'artmos:safe' && typeof d.top === 'number') document.documentElement.style.setProperty('--sat', d.top + 'px'); });
if (IN_FRAME && /iPhone/.test(navigator.userAgent)) { const h = screen.height; document.documentElement.style.setProperty('--sat', (h >= 852 ? 59 : h >= 812 ? 47 : 20) + 'px'); }
if (G) { need(SC[0].k).then(() => need(SC[1].k)); requestAnimationFrame(frame); } else openEnd();
if (location.hash === '#debug') window.__na = { G, SC, go, get cur() { return cur; }, get prog() { return prog; }, set prog(v) { prog = v; }, get done() { return done; }, get T() { return T; }, texs, get hid() { return hid; }, set hid(v) { hid = v; } };
