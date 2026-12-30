// c010 Humming Letter — 권지안 (ARTMOS 온라인 전시)
// v3(2026-12-04 소유자: 두께감·분리·체험이 이상함 → 다시): 다섯 장, 장마다 작품 한 점과 깊은 체험 하나.
// v4(2026-12-28 소유자: 화면·체험·이야기·속도 업그레이드): 장마다 관람객이 남긴 손길·숨이 흰 선 한 줄로 모여, 마지막에 여섯 줄의 '당신의 허밍 편지'가 됨.
// 이야기를 읽는 동안은 그림 가까이(화면 가득) → 스크롤하면 물러나며 작품 전체. 장과 장은 검정 없이 겹쳐 바뀜.
// 그림은 사진 그대로 평평하게, AI(SAM 2)가 하나씩 오려 낸 소스(꽃·잎·물결 덩어리)만 입체로 떠오름(humming-3d.js).
import { IS_MOBILE, sensor, keepAwake } from './sensors.js?v=15';
import { voice, startVoice, stopVoice } from './humming-voice.js?v=10';
import { snd } from './humming-sound.js?v=5';
import * as G3 from './humming-3d.js?v=13';

const PC = !IS_MOBILE;
const A = 'assets/humming/';
const IN_APP = (() => { try { return window.parent !== window && /[?&]app=1(?:&|$)/.test(location.search); } catch (e) { return false; } })();
if (IN_APP) try { sessionStorage.setItem('artmos-in-app', '1'); } catch (e) {}
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── 상태 표시줄 높이(앱 안 아이폰) — 빛쌀과 같은 방법
(function sat() {
  let top = 0;
  if (IN_APP && /iPhone/.test(navigator.userAgent)) top = screen.height >= 852 ? 59 : screen.height >= 812 ? 47 : 20;
  if (top) document.documentElement.style.setProperty('--sat', top + 'px');
  addEventListener('message', (e) => { if (e.data && e.data.type === 'artmos:safe' && e.data.top != null) { document.documentElement.style.setProperty('--sat', e.data.top + 'px'); try { readSat(); } catch (er) {} } });
})();

// ── 작품 14점
const W = (id, title, size, year) => ({ id, title, size, year, material: 'Mixed media on Canvas', img: A + 'm/' + id + '-c.webp', thumb: A + id + '-s.webp' });
const WORKS = [
  W('hl-01', 'Humming Letter #01', '146×112cm', 2022),
  W('hl-monet', 'Humming Letter with the Monet', '351×91cm (3폭)', 2023),
  W('hl-path', 'Humming Letter', '131×163cm', 2023),
  W('hl-lake', 'Humming Letter', '131×163cm', 2023),
  W('hl-red', 'Humming Letter', '91×63cm', 2023),
  W('hl-garden', 'Humming Letter', '91×63cm', 2023),
  W('hl-sun', 'Humming Letter', '117×91cm', 2023),
  W('hl-amber', 'Humming Letter', '131×163cm', 2023),
  W('hl-pink', 'Humming Letter', '131×163cm', 2023),
  W('hl-blue', 'Humming Letter', '91×63cm', 2023),
  W('hl-vase', 'Humming Letter', '91×63cm', 2023),
  W('hl-pale', 'Humming Letter', '91×73cm', 2023),
  W('hl-03', 'Humming Letter #03', '146×112cm', 2022),
  W('hl-tide', 'Humming Letter', '91×63cm', 2023),
];
const WK = Object.fromEntries(WORKS.map((w) => [w.id, w]));

// 그림 불러오기 + 색 뽑기(꽃잎 색)
const IMG = {}, PAL = {};
function img(id, small) {
  const key = id + (small ? '-s' : '');
  if (IMG[key]) return IMG[key];
  const im = new Image(); im.decoding = 'async'; im.src = small ? WK[id].thumb : WK[id].img;
  im.onload = () => { im._ok = true; if (!PAL[id]) PAL[id] = palette(im); };
  return (IMG[key] = im);
}
function palette(im) {
  try {
    const c = document.createElement('canvas'); c.width = 24; c.height = 24;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24);
    const d = x.getImageData(0, 0, 24, 24).data, out = [];
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2], s = Math.max(r, g, b) - Math.min(r, g, b); if (s > 40 || r + g + b > 600) out.push(`rgb(${r},${g},${b})`); }
    return out.length ? out : ['#fff'];
  } catch (e) { return ['#f4d', '#fe8', '#fff']; }
}
const pal = (id) => (PAL[id] && PAL[id].length ? PAL[id][Math.floor(Math.random() * PAL[id].length)] : '#fff');

// ── 장 구성 (작가 노트의 흐름: 지침 → 바람 → 손가락 → 리듬 → 꽃밭 위에 허밍)
const CH = [];
const def = (o) => CH.push(Object.assign({ len: 300, grab: true }, o));

// 공용 그리기
function fit(im, box, cover) {
  const iw = im.naturalWidth || 1, ih = im.naturalHeight || 1, s = cover ? Math.max(box.w / iw, box.h / ih) : Math.min(box.w / iw, box.h / ih);
  const w = iw * s, h = ih * s; return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
}
function artBox(c) { // 작품을 둘 자리(아래 글·버튼 자리를 남김)
  const { W: w, H: h } = c;
  if (w > h * 1.1) return { x: w * 0.08, y: h * 0.13, w: w * 0.84, h: h * 0.62 };
  const y0 = h * 0.11 + topPad(); return { x: w * 0.04, y: y0, w: w * 0.92, h: h - y0 - Math.max(150, h * 0.2) };
}
let SAT = 0; const topPad = () => SAT; const readSat = () => { SAT = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0; };
function drawImg(x, im, r, a = 1) { if (!im._ok) return; x.globalAlpha = a; x.drawImage(im, r.x, r.y, r.w, r.h); x.globalAlpha = 1; }
function shadowFrame(x, r) { x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 30; x.fillStyle = '#000'; x.fillRect(r.x, r.y, r.w, r.h); x.restore(); }
function particles(x, list, dt, draw, life = 1) { for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.t += dt; if (p.t > (p.life || life)) { list.splice(i, 1); continue; } draw(p); } }
// 작품 놓기: 그림은 평평한 사진 그대로, 오려 낸 소스만 입체로(humming-3d.js). WebGL이 없으면 2D 사진으로.
let TX = 0, TY = 0; // 지금 기울기(휴대폰)·마우스(PC)
function art(c, id, r, a = 1, o = {}) {
  if (a <= 0.003) return;
  const k = c.zoom || 0; let q = r;
  if (k > 0.001) { // 읽는 동안은 그림 가까이(화면 가득, 아주 천천히 흐름) → 물러나며 전체
    const g = fit({ naturalWidth: r.w, naturalHeight: r.h }, { x: 0, y: 0, w: c.W, h: c.H }, true), s = 1.16, w = g.w * s, h = g.h * s;
    const zx = (c.W - w) * (0.5 + 0.32 * Math.sin(c.t * 0.07 + 1)), zy = (c.H - h) * (0.5 + 0.4 * Math.cos(c.t * 0.05));
    q = { x: r.x + (zx - r.x) * k, y: r.y + (zy - r.y) * k, w: r.w * Math.pow(w / r.w, k), h: r.h * Math.pow(h / r.h, k) };
  }
  if (c.out > 0) { const m = 1 - c.out * 0.1; q = { x: q.x + q.w * (1 - m) / 2, y: q.y + q.h * (1 - m) / 2, w: q.w * m, h: q.h * m }; }
  a *= c.fade ?? 1; if (a <= 0.003) return;
  if (G3.G.ok && G3.show(id, q, Object.assign({ a, dim: c.artA, tx: TX * (1 - k * 0.7), ty: TY * (1 - k * 0.7), order: c.idx, pieces: piecesOut(id) }, o))) return;
  const x = c.x; if (!k) shadowFrame(x, q); drawImg(x, img(id), q, a * c.artA);
}
const inR = (r, px, py, pad = 0) => px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
const uvOf = (r, px, py) => [(px - r.x) / r.w, (py - r.y) / r.h];

// ── 작품 속 소스(AI가 하나씩 오려 낸 꽃·잎·물결 덩어리)
// 소스마다 지금 값(dx·dy·z·s·rot·ry·glow)과 목표(t*)가 있고, 매 프레임 용수철처럼 목표를 따라감.
// mode: home(제자리로 돌아와 그림에 다시 붙음) · held(손에 들림) · fly(날아감) · free(놓인 자리에 머묾) · lift(목표만큼 떠 있음)
const PK = {};
const pk = (wid) => PK[wid] || (PK[wid] = {});
function piece(wid, i) { const m = pk(wid); return m[i] || (m[i] = { i, dx: 0, dy: 0, z: 0, s: 1, rot: 0, ry: 0, glow: 0, vx: 0, vy: 0, vr: 0, mode: 'home', t: 0, tz: 0, ts: 1, tg: 0, hop: 0, hq: 0, ha: 0, na: 0, nr: 0, kr: 0 }); }
function hopLater(wid, i, delay, amt = 1, kick = 0) { const q = piece(wid, i); if (q.hq > 0 && q.ha > amt) return; q.hq = Math.max(0.001, delay); q.ha = amt; q.kr = kick; } // 잠시 뒤 튀어 오름(타이머 없이 그리기 안에서)
function wave(wid, u, v, amt = 1, speed = 1.3) { G3.pieceList(wid).forEach((p) => { const d = Math.hypot(p.cx - u, p.cy - v); hopLater(wid, p.i, d * speed, amt); }); } // 한 자리에서 번지는 물결
function piecesOut(wid) {
  const m = PK[wid]; if (!m) return [];
  const out = [];
  for (const k in m) { const q = m[k]; const off = Math.hypot(q.dx, q.dy); out.push({ i: q.i, dx: q.dx, dy: q.dy, z: q.z + q.hop * 0.1 + q.na * 0.03, s: q.s * (1 + q.hop * 0.16 + q.na * 0.06), rot: q.rot, ry: q.ry, glow: q.glow + q.hop * 0.4 + q.na * 0.12, hole: q.mode === 'lift' ? Math.min(1, off * 14) : Math.min(1, off * 14 + q.z * 9 + (q.mode === 'held' ? 1 : 0)) }); /* 피어오르기(lift)는 제자리에 그대로 있어 빈자리를 드러내지 않음 */ }
  return out;
}
function stepPieces(wid, dt, o = {}) {
  const m = PK[wid]; if (!m) return;
  for (const k in m) {
    const q = m[k]; q.t += dt; q.hop = Math.max(0, q.hop - dt * 1.9);
    if (q.hq > 0 && (q.hq -= dt) <= 0) { q.hq = 0; q.hop = Math.max(q.hop, q.ha); if (q.kr && q.mode === 'home') q.rot += q.kr; q.ha = q.kr = 0; }
    const f = Math.min(1, dt * 6); q.na += (q.nr - q.na) * f; q.nr = 0;
    if (q.mode === 'held') { q.z += (0.13 - q.z) * f; q.s += (1.28 - q.s) * f; q.rot += (clamp(q.vx * 0.5, -0.4, 0.4) - q.rot) * f; q.glow += (0.12 - q.glow) * f; continue; }
    if (q.mode === 'fly') {
      q.vx += (o.wind || 0) * 0.7 * dt; q.vy += (o.grav ?? 0.02) * dt; q.vx *= Math.pow(0.6, dt); q.vy *= Math.pow(0.6, dt);
      q.dx += q.vx * dt; q.dy += q.vy * dt; q.rot += q.vr * dt; q.ry += q.vr * 0.6 * dt; q.vr *= Math.pow(0.7, dt);
      q.z += ((q.tz || 0.12) - q.z) * f; q.s += ((q.fs || 1.3) - q.s) * f * 0.6;
      if (q.t > (q.life || 2.4)) { q.mode = 'home'; q.t = 0; }
      continue;
    }
    if (q.mode === 'free' || q.mode === 'lift') { q.z += (q.tz - q.z) * f; q.s += (q.ts - q.s) * f; q.glow += (q.tg - q.glow) * f; q.rot += ((q.trot || 0) - q.rot) * f; q.ry -= q.ry * f; if (q.mode === 'lift') { q.dx += ((q.tdx || 0) - q.dx) * f * 0.6; q.dy += ((q.tdy || 0) - q.dy) * f * 0.6; } continue; }
    // home
    const h = Math.min(1, dt * 3.5);
    q.dx -= q.dx * h; q.dy -= q.dy * h; q.z -= q.z * h; q.s += (1 - q.s) * h; q.rot -= q.rot * h; q.ry -= q.ry * h; q.glow -= q.glow * h;
    if (q.hop < 0.01 && q.hq <= 0 && q.na < 0.01 && Math.abs(q.dx) + Math.abs(q.dy) + q.z + Math.abs(q.s - 1) + Math.abs(q.rot) + Math.abs(q.ry) + q.glow < 0.003) delete m[k];
  }
}
function pickDown(c, wid, px, py, reach) {
  if (!G3.G.ok || !c.r) return null;
  const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt(wid, u, v, reach); if (!i) return null;
  const q = piece(wid, i); q.mode = 'held'; q.t = 0; q.g = [u - q.dx, v - q.dy]; q.vx = q.vy = 0; q.hist = [];
  c.held = { wid, q }; c.last = [wid, i]; snd.pluck(); sensor.vibrate(10);
  return q;
}
function pickMove(c, px, py) {
  const h = c.held; if (!h || !c.r) return;
  const [u, v] = uvOf(c.r, px, py), q = h.q, now = performance.now();
  q.dx = u - q.g[0]; q.dy = v - q.g[1];
  q.hist.push([now, q.dx, q.dy]); while (q.hist.length > 2 && now - q.hist[0][0] > 160) q.hist.shift();
  const h0 = q.hist[0], dts = Math.max(0.016, (now - h0[0]) / 1000); q.vx = (q.dx - h0[1]) / dts; q.vy = (q.dy - h0[2]) / dts;
}
function pickUp(c) {
  const h = c.held; if (!h) return null; c.held = null;
  const q = h.q, now = performance.now(); if (q.hist.length && now - q.hist[q.hist.length - 1][0] > 300) q.vx = q.vy = 0;
  return q;
}
const sortBy = (L, f) => L.slice().sort((a, b) => f(a) - f(b));

// ── 흰 선 한 줄: 장마다 관람객이 한 일이 선이 됨. mark = 값(0 아래~1 위)·세기를 모음, got = 그 장의 한 줄이 다 써짐
const mark = (c, v, e = 0.5) => { const L = c.tr; if (L.length > 260) L.splice(0, L.length, ...L.filter((_, i) => i % 2)); L.push([clamp(v), clamp(e)]); };
const lines = () => CH.filter((d) => d._c && d._c.got).length, LINES = 6;
function got(c, wid) {
  if (c.got) return; c.got = c.t || 0.001; const n = lines(); c.el.classList.add('did');
  if (wid) wave(wid, 0.5, 0.5, 1, 1.3);
  snd.bloom(true); sensor.vibrate([20, 40, 20]); PULSE = 1;
  toast(n >= LINES ? '여섯 줄이 모두 모였어요 · 끝에서 당신의 편지를 읽어 보세요' : `당신의 편지에 한 줄이 써졌어요 · ${n} / ${LINES}`);
}
let PULSE = 0; // 방에 번진 빛이 한 번 밝아짐(박자·완성)
// 장마다 선의 몸짓: 지친 날은 거의 평평, 바람은 기울고, 손가락은 굵고 크게, 리듬은 맥박, 편지는 고리, 꽃밭은 꽃잎 고리
const GEST = {
  tired: (a) => [0, Math.sin(a) * 0.35 + Math.sin(a * 0.37) * 0.35], wind: (a) => [Math.sin(a) * 0.7, Math.sin(a + 0.6) * 0.8 + Math.sin(a * 0.31) * 0.4],
  finger: (a) => [Math.cos(a * 0.8) * 0.8, Math.sin(a * 0.8) * 0.9], rhythm: (a) => { const k = ((a / 6.283) % 1 + 1) % 1; return [0, k < 0.12 ? -k / 0.12 * 1.5 : k < 0.24 ? -1.5 + (k - 0.12) / 0.12 * 2.3 : k < 0.34 ? 0.8 - (k - 0.24) / 0.1 * 0.8 : 0]; },
  letter: (a) => [Math.cos(a) * 1.15, Math.sin(a) * 1.05], finale: (a) => [Math.cos(a) * 1.2 + Math.cos(a * 3) * 0.35, Math.sin(a) * 1.1 + Math.sin(a * 3) * 0.35],
};
function threadPts(k, x0, x1, y, amp, n, ph = 0) { // 화면을 가로지르는 선
  const g = GEST[k] || GEST.tired, P = [], N = Math.round((x1 - x0) / 2.2);
  for (let i = 0; i <= N; i++) { const u = i / N, a = u * n * 6.283 + ph, w = 0.55 + 0.45 * Math.sin(u * 9 + 1.7) * Math.sin(u * 4.1 + ph * 0.2), [dx, dy] = g(a); P.push([x0 + u * (x1 - x0) + dx * amp * w, y + dy * amp * w]); }
  return P;
}
function strokePts(x, P, upto, w, col, blur = 0) {
  const n = Math.max(0, Math.min(P.length, Math.round(P.length * upto))); if (n < 2) return;
  x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = col; x.lineWidth = w; if (blur) { x.shadowColor = 'rgba(255,250,235,.7)'; x.shadowBlur = blur; }
  x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n; i++) x.lineTo(P[i][0], P[i][1]); x.stroke(); x.restore();
}

// ── 1. 블루, 지친 날 — #01: 잠든 듯 바랜 그림. 손끝이 닿은 소스부터 하나씩 깨어나 색이 돌아옴
def({
  k: 'tired', works: ['hl-01'], title: '블루, 지친 날',
  story: ['다섯 번째 셀프 콜라보레이션 ‘블루’를 끝낸 뒤, 작가는 지쳐 있었습니다.', '무언가를 비우려 애쓸수록, 진짜 쉼이 그리웠습니다.'],
  hint: '바랜 그림을 손끝으로 쓸어 보세요 · 닿은 곳부터 하나씩 깨어나요', hintPc: '마우스로 그림 위를 쓸어 보세요 · 닿은 곳부터 하나씩 깨어나요',
  setup(c) { c.awake = new Set(); c.done = 0; c.desat = 0.92; },
  frame(c, dt) {
    const id = 'hl-01', r = fit(img(id), artBox(c)); c.r = r;
    const L = G3.pieceList(id), need = Math.max(8, Math.round(L.length * 0.4)); c.g = L.length ? c.awake.size / need : 0;
    if (c.done) { c.desat = Math.max(0, c.desat - dt * 0.6); }
    stepPieces(id, dt);
    art(c, id, r, 1, { desat: c.desat, awake: [...c.awake] });
    if (!c.done && L.length && c.awake.size >= need) { // 다 깨어나면: 그림 전체에 색이 돌고 소스들이 가운데부터 물결처럼 한 번씩 솟음
      c.done = c.t; snd.mood('tired2'); got(c, id);
    }
    meter(c, c.done ? '깨어났어요. 쉼이 들어올 자리' : L.length ? `깨어난 꽃 ${c.awake.size} / ${need}` : '');
  },
  touch(c, px, py) {
    const id = 'hl-01'; if (!c.r) return;
    const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt(id, u, v); if (!i) return;
    if (c.done) { const q = piece(id, i); if (q.hop < 0.2) { q.hop = 0.8; snd.note(1 - v, 0.6); } return; }
    if (c.awake.has(i)) return;
    c.awake.add(i); c.last = [id, i]; mark(c, 1 - v, 0.35); const q = piece(id, i); q.hop = 1; snd.note((G3.pieceInfo(id, i) || { cy: 0.5 }).cy * -1 + 1, 0.8); sensor.vibrate(6);
  },
  down(c, px, py) { this.touch(c, px, py); },
  move(c, px, py) { this.touch(c, px, py); },
  hover(c, px, py) { if (PC) this.touch(c, px, py); },
});

// ── 2. 바람의 춤 — 붉은 꽃밭: 기울이면 꽃이 흔들리고, 후~·흔들기·쓸기면 꽃이 실제로 떨어져 날아감. 한 송이를 집어 던져도 됨
def({
  k: 'wind', works: ['hl-red'], title: '바람의 춤',
  story: ['평온함을 흩뜨리는 바람이 불면', '작가의 손은 그 바람을 따라 춤을 춥니다.'],
  hint: '휴대폰을 기울이면 바람 · 흔들거나 후~ 불면 꽃이 날아가요 · 꽃 한 송이를 집어 던져도 돼요', hintPc: '그림 위를 옆으로 빠르게 쓸면 바람 · 꽃 한 송이를 잡아 던져 보세요 · 마이크가 있으면 후~',
  setup(c) { c.wind = 0; c.flown = 0; c.sweep = 0; sensor.onShake(() => { if (c.play && cur === c) this.gust(c, 1); }); },
  sway(c) { // 흔들릴 꽃: 꽃으로 분류된 소스 중 큰 것부터 36개
    if (c.sw) return c.sw; const L = G3.pieceList('hl-red'); if (!L.length) return null;
    const F = L.filter((p) => p.cls === 'flower'); c.sw = sortBy(F.length > 8 ? F : L, (p) => -p.a).slice(0, 36); return c.sw;
  },
  gust(c, k) {
    const S = this.sway(c); if (!S) return; const dir = Math.sign(c.wind || 1);
    const n = Math.round(4 + k * 7);
    for (let j = 0; j < n; j++) {
      const p = S[Math.floor(Math.random() * S.length)], q = piece('hl-red', p.i); if (q.mode === 'held' || q.mode === 'fly') continue;
      q.mode = 'fly'; q.t = 0; q.life = rnd(1.8, 3); q.vx = dir * rnd(0.3, 0.65) * (0.6 + k); q.vy = rnd(-0.3, -0.04); q.vr = rnd(-6, 6); q.tz = rnd(0.1, 0.32); q.fs = 1 + q.tz * 2; c.last = ['hl-red', p.i]; c.flown++;
    }
    mark(c, 0.5 + dir * 0.45, 0.6 + k * 0.4); PULSE = Math.max(PULSE, 0.5 * k);
    S.forEach((p) => hopLater('hl-red', p.i, (dir > 0 ? p.cx : 1 - p.cx) * 0.7, 0.35)); // 바람이 지나가는 길을 따라 남은 꽃들도 물결
    snd.wind(0.6); snd.rustle(0.5); snd.flap(); setTimeout(() => snd.rustle(0), 400); sensor.vibrate(20);
  },
  frame(c, dt) {
    const id = 'hl-red', r = fit(img(id), artBox(c)); c.r = r;
    const tw = PC ? 0 : clamp(sensor.tiltX * 1.6, -1, 1);
    c.sweep *= Math.pow(0.2, dt);
    const blow = voice.on ? voice.blow : 0;
    c.wind += ((PC ? c.sweep : tw) + blow * Math.sign(c.wind || 1) * 0.8 - c.wind) * Math.min(1, dt * 3);
    if (c.play && Math.abs(c.wind) > 0.12 && (c._mk = (c._mk || 0) + dt) > 0.12) { c._mk = 0; mark(c, 0.5 + c.wind * 0.4, Math.abs(c.wind)); }
    c.g = c.flown / 14; if (c.flown >= 14) got(c, id);
    if (c.play && blow > 0.5 && (c._gb = (c._gb || 0) + dt) > 0.5) { c._gb = 0; this.gust(c, blow); }
    // 꽃이 줄기에 달린 듯 아래를 축으로 흔들림(제자리에서 살짝 들려 있음)
    const S = this.sway(c);
    if (S && c.play) S.forEach((p, j) => {
      const q = piece(id, p.i); if (q.mode !== 'home' && q.mode !== 'lift') return;
      const w = c.wind * (0.6 + 0.4 * Math.sin(c.t * 1.7 + j * 1.3)) + Math.sin(c.t * 2.3 + j) * 0.06;
      q.mode = 'lift'; q.tz = 0.014 + Math.abs(c.wind) * 0.03; q.ts = 1; q.tg = 0; q.trot = -w * 0.3; q.tdx = w * 0.018; q.tdy = 0;
    });
    else if (S) S.forEach((p) => { const q = PK[id] && PK[id][p.i]; if (q && q.mode === 'lift') q.mode = 'home'; });
    stepPieces(id, dt, { wind: c.wind });
    art(c, id, r);
    snd.wind(c.play ? Math.min(0.5, Math.abs(c.wind) * 0.4 + blow * 0.4) : 0);
    meter(c, c.flown ? (c.got ? `바람에 날린 꽃 ${c.flown}` : `바람에 날린 꽃 ${c.flown} / 14`) : '');
  },
  down(c, px, py) { pickDown(c, 'hl-red', px, py); c._lx = px; c._lt = performance.now(); },
  move(c, px, py, d, dx) {
    if (c.held) { pickMove(c, px, py); return; }
    const now = performance.now(), sp = dx / Math.max(8, now - (c._lt || now)); c._lt = now; // 빈 곳을 옆으로 쓸면 바람
    c.sweep = clamp(c.sweep + sp * 0.25, -1.2, 1.2); if (Math.abs(sp) > 1.4 && (c._sg || 0) < now - 600) { c._sg = now; this.gust(c, 0.6); }
  },
  up(c) {
    const q = pickUp(c); if (!q) return;
    if (Math.hypot(q.vx, q.vy) > 0.2) { q.mode = 'fly'; q.t = 0; q.life = 2.6; q.vr = rnd(-8, 8); q.tz = 0.24; q.fs = 1.45; c.flown += 2; mark(c, clamp(0.5 - q.vy), 0.8); snd.wind(0.4); snd.flap(0.8); }
    else q.mode = 'home';
  },
  key(c, e) { if (e.code === 'Space') { e.preventDefault(); this.gust(c, 1); } },
});

// ── 3. 손가락으로 — 해바라기: 그림 속 소스를 손으로 떼어 내 원하는 자리에 다시 놓아 나만의 그림을 만듦
def({
  k: 'finger', works: ['hl-sun'], title: '손가락으로',
  story: ['캔버스를 바닥에 깔고, 손이 가는 대로 물감을 뿌리고, 나만의 리듬에 몸을 맡깁니다.', '붓 대신 손가락. 재료가 마르기 전에, 흔들리는 순간을 한 번에 그려 내야 합니다.'],
  hint: '그림 속 꽃·잎을 손으로 떼어 원하는 자리에 다시 놓아 보세요', hintPc: '그림 속 꽃·잎을 잡아 끌어 원하는 자리에 다시 놓아 보세요',
  ui: () => '<button class="hl-btn line" data-act="scatter">흩어 놓기</button><button class="hl-btn line" data-act="home">제자리로</button>',
  setup(c) { c.moved = new Set(); c.drops = 0; },
  frame(c, dt) {
    const id = 'hl-sun', r = fit(img(id), artBox(c)); c.r = r;
    // 놓인 소스는 그 자리에서 아주 조금 숨 쉼
    this.late(c, dt);
    if (PK[id]) for (const k in PK[id]) { const q = PK[id][k]; if (q.mode === 'free') q.tz = 0.03 + 0.012 * Math.sin(c.t * 1.4 + q.i); }
    stepPieces(id, dt);
    art(c, id, r);
    c.g = c.drops / 5; if (c.drops >= 5) got(c, id);
    meter(c, c.drops ? (c.got ? `다시 놓은 꽃 ${c.moved.size}` : `다시 놓은 꽃 ${c.drops} / 5`) : '');
  },
  down(c, px, py) { const q = pickDown(c, 'hl-sun', px, py, 0.06); if (q && q._tap && performance.now() - q._tap < 320) { q.mode = 'home'; c.held = null; c.moved.delete(q.i); snd.drop(); } if (q) q._tap = performance.now(); },
  move(c, px, py, d) { pickMove(c, px, py); if (c.held && c.r && d > 1) mark(c, 1 - uvOf(c.r, px, py)[1], d / 30); },
  up(c) {
    const q = pickUp(c); if (!q) return;
    if (Math.hypot(q.dx, q.dy) < 0.01) { q.mode = 'home'; return; }
    q.mode = 'free'; q.tz = 0.03; q.ts = 1.08; q.tg = 0; q.trot = q.rot * 0.5; c.moved.add(q.i); c.drops++; snd.drop(0.8); sensor.vibrate(8);
    const p = G3.pieceInfo('hl-sun', q.i); if (p) { const u = p.cx + q.dx, v = p.cy + q.dy; G3.pieceList('hl-sun').forEach((b) => { const e = Math.hypot(b.cx - u, b.cy - v); if (b.i !== q.i && e < 0.3) hopLater('hl-sun', b.i, e * 0.9, 0.7 * (1 - e / 0.3)); }); } // 놓인 자리 둘레가 물감처럼 출렁
  },
  act(c, a) {
    const id = 'hl-sun', L = G3.pieceList(id); if (!L.length) return;
    if (a === 'home') { if (PK[id]) for (const k in PK[id]) PK[id][k].mode = 'home'; c.moved.clear(); snd.chime(72, 0.7); return; }
    mark(c, 0.8, 1); mark(c, 0.2, 1);
    sortBy(L, (p) => -p.a).slice(0, 60).forEach((p) => { // 흩어 놓기: 큰 소스 60개가 그림 안 여기저기로
      const q = piece(id, p.i); q.mode = 'free'; q.dx = q.dx || 0; q.dy = q.dy || 0;
      const nx = rnd(0.08, 0.92), ny = rnd(0.08, 0.92); q._to = [nx - p.cx, ny - p.cy]; q.tz = rnd(0.03, 0.1); q.ts = 1.1; q.tg = 0; q.trot = rnd(-0.5, 0.5); c.moved.add(p.i);
    });
    c.scat = c.t; snd.bloom(true);
  },
  late(c, dt) { const id = 'hl-sun'; if (c.scat != null && PK[id]) { for (const k in PK[id]) { const q = PK[id][k]; if (q._to) { q.dx += (q._to[0] - q.dx) * Math.min(1, dt * 3); q.dy += (q._to[1] - q.dy) * Math.min(1, dt * 3); if (c.t - c.scat > 2) delete q._to; } } } },
});

// ── 4. 나만의 리듬 — 분홍 꽃밭: 두드린 자리에서 박자가 퍼져 소스들이 차례로 튀어 오름. 박자가 고르면 그림이 스스로 춤춤
def({
  k: 'rhythm', works: ['hl-pink'], title: '나만의 리듬',
  story: ['음악에서 시작한 작가.', '바람과 꽃의 풍경을 리듬과 허밍에 빗대어, 손으로 자유롭게 그립니다.'],
  hint: '그림을 톡톡 두드려 보세요 · 박자가 고르면 그림이 스스로 춤춰요 · 흔들어도 돼요', hintPc: '그림을 클릭하거나 스페이스바로 박자를 두드려 보세요 · 고르면 그림이 스스로 춤춰요',
  setup(c) { c.taps = []; c.rings = []; c.bpm = 0; c.auto = 0; c.nextBeat = 0; c.bk = 0; sensor.onShake(() => { if (c.play && cur === c) this.hit(c, rnd(0.2, 0.8), rnd(0.2, 0.8), true); }); },
  hit(c, u, v, user) {
    const id = 'hl-pink', L = G3.pieceList(id);
    L.forEach((p) => { const d = Math.hypot(p.cx - u, (p.cy - v) * 0.8); hopLater(id, p.i, d * 0.52, Math.max(0.15, 1 - d * 0.6), ((p.i % 2 ? 1 : -1) * (c.auto > 0 ? 0.3 : 0.12))); });
    c.rings.push({ u, v, t: 0 }); PULSE = user ? 0.7 : 0.9; mark(c, 0.95, 1); mark(c, 0.25, 0.4);
    if (user) { const i = G3.pieceAt(id, u, v); if (i) c.last = [id, i]; } snd.beat(user ? 0.9 : 0.6); sensor.vibrate(user ? 12 : 0);
    if (user) {
      const now = performance.now(); c.taps.push(now); while (c.taps.length > 5) c.taps.shift();
      if (c.taps.length >= 4) { const iv = c.taps.slice(1).map((t, i) => t - c.taps[i]), m = iv.reduce((a, b) => a + b) / iv.length; if (m > 250 && m < 1200 && iv.every((x) => Math.abs(x - m) < m * 0.24)) { c.bpm = Math.round(60000 / m); c.auto = 16; got(c); c.nextBeat = now + m; c.beatMs = m; } }
    }
  },
  frame(c, dt) {
    const id = 'hl-pink', r = fit(img(id), artBox(c)); c.r = r;
    if (c.auto > 0 && c.play && performance.now() >= c.nextBeat) { c.bk++; c.auto--; c.nextBeat += c.beatMs; this.hit(c, c.bk % 2 ? 0.15 : 0.85, 0.5 + Math.sin(c.bk) * 0.3, false); }
    c.g = c.got ? 1 : Math.min(0.9, c.taps.length / 5);
    stepPieces(id, dt);
    art(c, id, r);
    const x = c.x; // 박자 고리
    particles(x, c.rings, dt, (g) => { const k = g.t / 1.1; x.strokeStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; x.lineWidth = 2; x.beginPath(); x.arc(r.x + g.u * r.w, r.y + g.v * r.h, k * Math.max(r.w, r.h) * 0.8, 0, 6.283); x.stroke(); }, 1.1);
    meter(c, c.auto > 0 ? `♩ ${c.bpm} BPM · 그림이 춤춰요` : c.bpm ? `♩ ${c.bpm} BPM` : c.taps.length ? `고르게 두드려 보세요 ${Math.min(4, c.taps.length)} / 4` : '');
  },
  down(c, px, py) { if (!c.r || !inR(c.r, px, py)) return; const [u, v] = uvOf(c.r, px, py); this.hit(c, u, v, true); },
  key(c, e) { if (e.code === 'Space') { e.preventDefault(); this.hit(c, 0.5, 0.5, true); } },
});

// ── 5. 허밍 편지 — #03: 그림 위를 지나는 가는 흰 선은 작가가 흥얼거리며 그은 편지. 내 허밍이 같은 결의 흰 물감 선으로 그어짐
// 높낮이 = 선이 위아래로, 크기 = 굵기·고리(크게 흥얼거릴수록 글씨처럼 동그랗게 말림), 멈추면 펜이 떨어짐, 줄 끝에서 다음 줄로.
// 선은 그림 비율(u·v)로 모아 두고, 투명 캔버스(잉크 판)에 그림자 → 크림색 물감 → 밝은 결 → 하이라이트 순으로 쌓아 칠함.
const LT = { U0: 0.07, U1: 0.93, V0: 0.15, ROWH: 0.1, ROWS: 8, INK: PC ? 1600 : 1200 };
function saveLetter(ink, name0) { // 작품 없이, 내 선과 날짜만 이미지로
  const W = ink.width, H = ink.height, pad = 120, cv = document.createElement('canvas'); cv.width = W + pad * 2; cv.height = H + pad * 2 + 120;
  const g = cv.getContext('2d'); g.fillStyle = '#0d0b12'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(ink, pad, pad);
  const d = new Date(), ds = `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '500 34px Pretendard, sans-serif'; g.textAlign = 'center';
  g.fillText(`${name0} · ${ds}`, cv.width / 2, cv.height - 110); g.font = '400 24px Michroma, sans-serif'; g.fillStyle = 'rgba(255,255,255,.45)'; g.fillText('ARTMOS', cv.width / 2, cv.height - 62);
  cv.toBlob(async (b) => {
    if (!b) return; const name = `humming-letter-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.png`;
    try { const f = new File([b], name, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Humming Letter' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('편지를 저장했어요');
  }, 'image/png');
}
function inkSeg(g, a, b, W, H) {
  const x0 = a[0] * W, y0 = a[1] * H, x1 = b[0] * W, y1 = b[1] * H, w = ((a[2] + b[2]) / 2) * W;
  const ln = (dx, dy, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.lineTo(x1 + dx, y1 + dy); g.stroke(); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.globalCompositeOperation = 'destination-over'; ln(w * 0.34, w * 0.46, w * 1.3, 'rgba(22,10,34,.45)'); // 그림자는 늘 선 뒤로
  g.globalCompositeOperation = 'source-over';
  ln(0, 0, w, '#e9e2d3'); ln(0, -w * 0.06, w * 0.66, '#f8f4ea'); ln(-w * 0.2, -w * 0.27, w * 0.26, 'rgba(255,255,255,.95)');
}
def({
  k: 'letter', works: ['hl-03'], title: '허밍 편지', len: 360,
  story: ['그림 위를 지나는 가는 흰 선은, 작가가 흥얼거리며 물감으로 그은 편지입니다.', '이번엔 당신의 허밍으로 한 줄을 써 보세요.'],
  hint: '흥얼거려 보세요 · 목소리 높낮이대로 흰 물감 선이 그어져요 · 손가락으로 써도 돼요',
  hintPc: '흥얼거려 보세요 · 높낮이대로 흰 물감 선이 그어져요 · 마우스로 끌어 써도 돼요',
  ui: () => '<button class="hl-btn line" data-act="new">새 편지</button><button class="hl-btn line" data-act="keep">편지 간직하기</button>',
  setup(c) { c.wrote = 0; this.clear(c); },
  clear(c) { c.S = []; c.cur = null; c.fin = null; c.row = 0; c.px = LT.U0; c.ph = 0; c.sil = 1; c.lv = 0; c.nt = 0.5; c.sp = 0; c.full = false; c.inkDirty = true; if (c.ink) c.ink.getContext('2d').clearRect(0, 0, c.ink.width, c.ink.height); },
  ensureInk(c, r) {
    if (c.ink || !img('hl-03')._ok) return; c.ink = document.createElement('canvas'); c.ink.width = LT.INK; c.ink.height = Math.round(LT.INK * r.h / r.w);
    c.S.forEach((s) => (s.n = 1)); c.inkDirty = true;
  },
  flush(c) { // 새로 생긴 마디만 잉크 판에 칠함
    const g = c.ink.getContext('2d'), W = c.ink.width, H = c.ink.height;
    c.S.forEach((s) => { for (let i = Math.max(1, s.n || 1); i < s.p.length; i++) { inkSeg(g, s.p[i - 1], s.p[i], W, H); c.inkDirty = true; } s.n = s.p.length; });
  },
  wMin(c) { return Math.max(0.0019, 1.5 / Math.max(1, c.r.w)); }, // 휴대폰에서도 보이는 최소 굵기
  frame(c, dt) {
    const id = 'hl-03', r = fit(img(id), artBox(c)); c.r = r; this.ensureInk(c, r);
    const heard = voice.on && voice.ready && voice.voiced && voice.level > 0.05;
    if (c.play && !c.full && heard) {
      c.sil = 0; const f = Math.min(1, dt * 9);
      if (Math.abs(voice.note - c.nt) > 0.1 || (voice.level - c.lv > 0.18)) c.sp = 1; // 높이가 훅 바뀌면 뾰족하게 솟음
      c.lv += (voice.level - c.lv) * f; c.nt += (voice.note - c.nt) * f; c.sp = Math.max(0, c.sp - dt * 7);
      if (!c.cur) { if (c.px > LT.U0 + 0.001) c.px += 0.016; c.cur = { p: [] }; c.S.push(c.cur); }
      // 글씨처럼 들쭉날쭉: 빠르기·고리 크기를 천천히 바뀌는 잡음으로 흔들어, 납작하게 가다가·작은 고리·높은 고리가 섞임
      c.nz = (c.nz || 0) + dt; const n1 = Math.sin(c.nz * 1.7) * Math.sin(c.nz * 0.63 + 1.3), n2 = Math.sin(c.nz * 2.9 + 0.4) * Math.sin(c.nz * 1.1);
      c.px += dt * (0.065 + c.lv * 0.045) * (1 + n2 * 0.35); c.ph += dt * (8 + c.nt * 8 + c.lv * 6) * (1 + n1 * 0.5);
      const amp = (0.003 + c.lv * 0.018) * Math.max(0.15, 0.75 + n1 * 0.65), base = LT.V0 + c.row * LT.ROWH;
      const u = c.px + Math.cos(c.ph) * amp * 0.5, v = base - (c.nt - 0.5) * 0.06 + Math.sin(c.ph) * amp * 1.25 - c.sp * 0.04 + n2 * 0.004;
      if ((c._mk = (c._mk || 0) + dt) > 0.1) { c._mk = 0; mark(c, c.nt, 0.3 + c.lv); } c.wrote += dt;
      c.cur.p.push([u, v, this.wMin(c) * (0.8 + c.lv * 0.45) * (0.85 + Math.random() * 0.3)]);
      if (c.px > LT.U1) { c.cur = null; c.row++; c.px = LT.U0; snd.page(); if (c.row >= LT.ROWS) { c.full = true; snd.bloom(true); sensor.vibrate([20, 40, 20]); } }
      snd.pen(Math.min(1, 0.3 + c.lv));
    } else if (!c.fin) { c.sil += dt; if (c.sil > 0.22) { c.cur = null; snd.pen(0); } }
    if (c.ink) this.flush(c);
    c.g = c.wrote / 6; if (c.wrote >= 6) got(c, id);
    // 쓰는 동안: 펜이 지나는 자리 둘레의 꽃들이 노래를 듣듯 살짝 일어남
    const tip = c.fin ? c.fin.p[c.fin.p.length - 1] : heard && c.cur && c.cur.p.length ? c.cur.p[c.cur.p.length - 1] : null;
    if (tip && c.play) G3.pieceList(id).forEach((p) => { const e = Math.hypot(p.cx - tip[0], p.cy - tip[1]); if (e < 0.16) { const q = piece(id, p.i); q.nr = Math.max(q.nr, (1 - e / 0.16) * (0.6 + c.lv)); if (e < 0.03) c.last = [id, p.i]; } });
    stepPieces(id, dt);
    c.up_ = (c.up_ || 0) + 1; const up = c.inkDirty && (PC || c.up_ % 2 === 0); // 휴대폰은 선 그림을 두 번에 한 번만 올림
    art(c, id, r, 1, { ink: c.ink, inkDirty: up }); if (up) c.inkDirty = false;
    if (!G3.G.ok && c.ink) c.x.drawImage(c.ink, r.x, r.y, r.w, r.h);
    if (c.play && heard && c.cur && c.cur.p.length) { // 펜 끝 빛
      const q = c.cur.p[c.cur.p.length - 1], x = c.x, px = r.x + q[0] * r.w, py = r.y + q[1] * r.h, g = x.createRadialGradient(px, py, 0, px, py, 16);
      g.addColorStop(0, 'rgba(255,250,235,.9)'); g.addColorStop(1, 'rgba(255,250,235,0)'); x.fillStyle = g; x.fillRect(px - 16, py - 16, 32, 32);
    }
    const lines = c.full ? LT.ROWS : c.row + (c.px > LT.U0 + 0.02 ? 1 : 0);
    meter(c, c.full ? '편지가 가득 찼어요 · 간직하거나 새 편지를 써 보세요' : !(voice.on && voice.ready) ? '마이크를 켜면 허밍으로 써져요 · 손가락으로도 써 보세요' : lines ? `허밍 편지 ${lines}줄` : '흥얼거리면 펜이 움직여요');
  },
  down(c, px, py) { if (!c.r || !inR(c.r, px, py)) return; const [u, v] = uvOf(c.r, px, py); c.fin = { p: [[u, v, this.wMin(c) * 0.9]] }; c.S.push(c.fin); c.cur = null; snd.pen(0.5); },
  move(c, px, py, d) {
    if (!c.fin || !c.r) return; const [u, v] = uvOf(c.r, px, py), L = c.fin.p[c.fin.p.length - 1];
    if (Math.hypot((u - L[0]) * c.r.w, (v - L[1]) * c.r.h) < 2) return;
    c.fin.p.push([u, v, this.wMin(c) * (0.75 + Math.min(1, d / 30) * 0.5) * (0.85 + Math.random() * 0.3)]); snd.pen(Math.min(1, d / 20));
    c.wrote += Math.min(0.2, d / 160); if ((c._mf = (c._mf || 0) + d) > 14) { c._mf = 0; mark(c, 1 - v, 0.4 + d / 40); }
  },
  up(c) { c.fin = null; snd.pen(0); },
  act(c, a) {
    if (a === 'new') { this.clear(c); snd.page(); toast('새 편지를 펼쳤어요'); }
    if (a === 'keep') this.keep(c);
  },
  keep(c) { // 작품 없이, 내 선과 날짜만 이미지로
    if (!c.ink || !c.S.some((s) => s.p.length > 1)) { toast('먼저 흥얼거리거나 손가락으로 써 보세요'); return; }
    saveLetter(c.ink, 'Humming Letter');
    snd.chime(81, 0.8);
  },
});

// ── 6. 꽃밭 위에 허밍 — 흥얼거리면 그 높이의 색을 가진 소스들이 피어오름. 다 피면 만개, 둘레로 작품들이 모여듦
def({
  k: 'finale', works: ['hl-tide'], title: '꽃밭 위에 허밍', len: 380,
  story: ['그림 위를 지나는 가는 흰 선은 허밍으로 쓴 편지입니다.', '‘꽃밭 위에 허밍’을 경쾌하게. 움츠러들었던 모두의 마음이 힘차게 피어오르는, 충만한 춤.'],
  hint: '흥얼거려 보세요 · 낮은 음은 파랑·보라, 높은 음은 노랑·초록 꽃이 피어나요 · 그림을 눌러도 돼요', hintPc: '흥얼거려 보세요 · 음 높이에 맞는 색의 꽃이 피어나요 · 그림을 눌러도 돼요',
  setup(c) { c.E = 0; c.full = 0; c.note = -1; c.b = {}; sensor.onShake(() => { if (c.play && cur === c) this.bloomRandom(c, 8); }); },
  order(c) { // 소스를 색으로 줄 세움: 낮은 음 = 파랑·보라 → 분홍·빨강 → 노랑 → 초록 = 높은 음
    if (c.ord) return c.ord; const L = G3.pieceList('hl-tide'); if (!L.length) return null;
    const S = sortBy(L, (p) => (p.hue - 200 + 360) % 360); c.ord = { list: S, rank: {} }; S.forEach((p, k) => (c.ord.rank[p.i] = S.length > 1 ? k / (S.length - 1) : 0.5)); return c.ord;
  },
  bloomAt(c, rk, amt, w) { const O = this.order(c); if (!O) return 0; let n = 0; O.list.forEach((p) => { if (Math.abs(O.rank[p.i] - rk) < w) { c.b[p.i] = Math.min(1, (c.b[p.i] || 0) + amt); n++; } }); return n; },
  bloomRandom(c, n) { const O = this.order(c); if (!O) return; for (let k = 0; k < n; k++) { const p = O.list[Math.floor(Math.random() * O.list.length)]; c.b[p.i] = Math.min(1, (c.b[p.i] || 0) + 0.6); } snd.bloom(); },
  frame(c, dt) {
    const id = 'hl-tide', box = artBox(c), r = fit(img(id), box); c.r = r;
    const O = this.order(c);
    if (c.play && O) {
      if (voice.on && voice.voiced) { c.note = voice.note; if ((c._mk = (c._mk || 0) + dt) > 0.1) { c._mk = 0; mark(c, voice.note, 0.3 + voice.level); } if (this.bloomAt(c, voice.note, dt * (0.9 + voice.level * 1.6), 0.08) && (c._nt = (c._nt || 0) + dt) > 0.35) { c._nt = 0; snd.note(voice.note, 0.7); } }
      for (const k in c.b) c.b[k] = c.full ? Math.min(1, c.b[k] + dt) : Math.max(0, c.b[k] - dt * 0.03);
      if (c.full) O.list.forEach((p) => (c.b[p.i] = Math.min(1, (c.b[p.i] || 0) + dt)));
      let sum = 0; for (const k in c.b) sum += c.b[k] > 0.55 ? 1 : c.b[k]; if (!c.full) c.E = clamp(sum / (O.list.length * 0.7));
    }
    // 피어난 만큼 떠오르고 빛남(만개 때는 모두가 천천히 숨 쉬며 떠 있음)
    if (O) O.list.forEach((p, j) => {
      const b = c.b[p.i] || 0, q = PK[id] && PK[id][p.i];
      if (b < 0.01) { if (q && q.mode === 'lift') q.mode = 'home'; return; }
      const qq = piece(id, p.i); qq.mode = 'lift'; qq.tz = b * 0.045 + c.full * (0.025 + 0.02 * Math.sin(c.t * 1.2 + j)); qq.ts = 1 + b * 0.07; qq.tg = b * 0.3; qq.trot = Math.sin(c.t * 1.6 + j) * 0.05 * b; qq.tdx = 0; qq.tdy = -b * 0.004;
    });
    stepPieces(id, dt);
    // 만개: 둘레로 다른 작품들이 천천히 모여듦
    if (c.full) {
      const th = WORKS.filter((w) => w.id !== id), R = Math.min(c.W, c.H) * 0.42, cx = c.W / 2, cy = r.y + r.h / 2;
      th.forEach((w, i) => { const a = (i / th.length) * 6.283 + c.t * 0.06, s = Math.min(c.W, c.H) * 0.12 * Math.min(1, c.full * 1.5), t = img(w.id, true); if (!t._ok) return; const fr = fit(t, { x: cx + Math.cos(a) * (c.W > c.H ? R * 1.5 : c.W * 0.44) - s / 2, y: cy + Math.sin(a) * (c.W > c.H ? R * 0.95 : r.h / 2 + s * 0.62) - s / 2, w: s, h: s }); if (!G3.G.ok || !G3.show(w.id, { x: fr.x, y: fr.y + (c.top || 0), w: fr.w, h: fr.h }, { small: true, a: 0.85 * Math.min(1, c.full * 2) * c.fade, dim: c.artA, z: -0.5, ry: Math.cos(a) * 0.4 })) { c.x.globalAlpha = 0.8; c.x.drawImage(t, fr.x, fr.y, fr.w, fr.h); c.x.globalAlpha = 1; } });
    }
    art(c, id, r);
    const x = c.x;
    if (O && c.play) { // 음 높이 띠(그림 속 소스 색을 낮은 음→높은 음으로)
      const bw = 5, bx = Math.max(5, r.x - 14), bh = r.h * 0.8, by = r.y + r.h * 0.1;
      O.list.forEach((p, k) => { const y0 = by + bh - ((k + 1) / O.list.length) * bh; x.fillStyle = `rgb(${p.rgb.map((v) => Math.round(v * 255)).join(',')})`; x.fillRect(bx, y0, bw, bh / O.list.length + 0.5); });
      if (c.note >= 0) { const yy = by + bh - c.note * bh; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx - 6, yy); x.lineTo(bx + bw + 6, yy); x.stroke(); }
    }
    c.g = c.E; if (!c.full && c.E >= 1) { c.full = 0.001; snd.mood('finale2'); got(c, id); }
    if (c.full) c.full = Math.min(1, c.full + dt / 2);
    snd.wind(c.play ? Math.min(0.4, (voice.on ? voice.level : 0) * 0.6) : 0);
    meter(c, c.full ? '만개했어요. 꽃밭 위에 허밍' : `피어난 꽃 ${Math.round(c.E * 100)}%`);
  },
  down(c, px, py) { // 소스를 누르면 같은 색 소스들이 함께 피어남
    const O = this.order(c); if (!O || !c.r) return; const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt('hl-tide', u, v);
    if (i && O.rank[i] != null) { c.note = O.rank[i]; c.last = ['hl-tide', i]; mark(c, O.rank[i], 0.7); this.bloomAt(c, O.rank[i], 0.7, 0.05); snd.note(O.rank[i]); G3.pieceList('hl-tide').forEach((p) => { const e = Math.hypot(p.cx - u, p.cy - v); if (e < 0.35) hopLater('hl-tide', p.i, e * 0.8, 0.8 * (1 - e / 0.35)); }); } else this.bloomRandom(c, 3);
    sensor.vibrate(8);
  },
  move(c, px, py, d) { if (d < 3 || !c.r) return; const O = this.order(c); const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt('hl-tide', u, v); if (O && i && O.rank[i] != null) { c.note = O.rank[i]; mark(c, O.rank[i], 0.5); this.bloomAt(c, O.rank[i], d / 180, 0.02); } },
  key(c, e) { if (e.code === 'Space') { e.preventDefault(); this.bloomRandom(c, 6); } },
});

// ── 맺음. 당신의 허밍 편지 — 여섯 장에서 남긴 손길과 숨이 여섯 줄로 써지고, 줄마다 그 움직임이 음이 되어 들림. 줄 끝에는 마지막으로 만진 꽃 한 송이
def({
  k: 'yours', works: [], title: '당신의 허밍 편지', len: 300, grab: false,
  story: ['여섯 그림을 지나는 동안, 당신의 손길과 숨은 흰 선이 되었습니다.', '이제 그 편지를 천천히 읽어 드릴게요.'],
  hint: '줄을 누르면 그 줄의 소리가 다시 들려요', hintPc: '줄을 클릭하면 그 줄의 소리가 다시 들려요',
  ui: () => '<button class="hl-btn line" data-act="again">처음부터 다시</button><button class="hl-btn" data-act="keep">편지 간직하기</button>',
  setup(c) { c.w = 0; c.sing = []; },
  build(c) { // 그 사이 남긴 자국으로 줄 여섯 개를 만듦(자국이 없는 장은 옅은 숨 한 줄)
    const y0 = topPad() + c.H * 0.15, y1 = c.H - Math.max(200, c.H * 0.25), gap = (y1 - y0) / (LINES - 1), wide = Math.min(c.W * 0.76, 620), x0 = (c.W - wide) / 2 - Math.min(14, c.W * 0.02), amp = Math.min(gap * 0.2, 15);
    c.L = CH.slice(0, LINES).map((d, j) => {
      const s = d._c, T = s.tr, has = T.length > 1, N = Math.round(wide / 1.5), P = [], g = GEST[d.k]; let a = j * 1.3, hv = 0.5, he = 0.3;
      for (let i = 0; i <= N; i++) {
        const u = i / N, k = has ? T[Math.min(T.length - 1, Math.floor(u * T.length))] : [0.5, 0.05]; hv += (k[0] - hv) * 0.14; he += (k[1] - he) * 0.1;
        const e = has ? 0.35 + he * 0.75 : 0.1, taper = Math.min(1, u * 12, (1 - u) * 12 + 0.15); a += (0.24 + he * 0.1) * (d.k === 'rhythm' ? 0.75 : 1); const [dx, dy] = g(a);
        P.push([x0 + u * wide + dx * amp * e * taper, y0 + j * gap + dy * amp * e * taper - (hv - 0.5) * gap * (has ? 0.42 : 0), (has ? 1.7 + he * 1.5 : 1) * (0.86 + 0.28 * Math.abs(Math.sin(i * 0.31 + j)))]);
      }
      const last = s.last || [d.works[0], (sortBy(G3.pieceList(d.works[0]).filter((p) => p.cls === 'flower'), (p) => -p.a)[2] || {}).i];
      return { P, has, y: y0 + j * gap, title: d.title, T: has ? T : [[0.4, 0.1], [0.5, 0.1]], fl: s.cut || (last[1] ? G3.cutout(last[0], last[1]) : null), x1: x0 + wide };
    });
    c.gap = gap; c.bw = c.W; c.ink = null;
  },
  inkTo(c, g, sc, upto, flowers) { // upto: 0~6 줄까지
    c.L.forEach((l, j) => {
      const k = clamp(upto - j), n = Math.round(l.P.length * k); if (n < 2) return; g.globalAlpha = l.has ? 1 : 0.4;
      for (let i = Math.max(1, l.n || 1); i < n; i++) { const a = l.P[i - 1], b = l.P[i]; inkSeg(g, [a[0] * sc, a[1] * sc, a[2] * sc], [b[0] * sc, b[1] * sc, b[2] * sc], 1, 1); }
      if (flowers) l.n = Math.max(l.n || 1, n);
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  },
  frame(c, dt) {
    if (c.p < 0.1) { c.L = null; c.w = 0; c.sing = []; return; } // 다시 들어오면 새로 읽음
    if (!c.L || c.bw !== c.W) { c.w = c.L ? c.w : 0; this.build(c); }
    if (!c.ink) { c.ink = document.createElement('canvas'); c.ink.width = c.cv.width; c.ink.height = c.cv.height; c.L.forEach((l) => (l.n = 1)); }
    if (c.play || c.w > 0) c.w = Math.min(LINES + 0.6, c.w + dt / 1.9);
    this.inkTo(c, c.ink.getContext('2d'), DPR, c.w, true);
    const x = c.x, a = 1 - c.out; x.globalAlpha = a; x.drawImage(c.ink, 0, 0, c.W, c.H);
    c.L.forEach((l, j) => {
      const k = clamp(c.w - j), hot = l.hot = Math.max(0, (l.hot || 0) - dt * 0.8);
      if (k <= 0) return;
      x.globalAlpha = a * 0.5 * smooth(0, 0.3, k); x.fillStyle = '#fff'; x.font = '500 10.5px Pretendard, sans-serif'; x.fillText(l.title, l.P[0][0], l.y + c.gap * 0.4);
      if (hot > 0) { x.globalAlpha = a * hot; strokePts(x, l.P, 1, 3, 'rgba(255,250,235,.55)', 14); }
      if (k < 1) { const q = l.P[Math.min(l.P.length - 1, Math.round(k * l.P.length))], g = x.createRadialGradient(q[0], q[1], 0, q[0], q[1], 18); g.addColorStop(0, 'rgba(255,250,235,.95)'); g.addColorStop(1, 'rgba(255,250,235,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(q[0] - 18, q[1] - 18, 36, 36); }
      const fk = smooth(0.9, 1, k) * smooth(0, 0.35, c.w - j - 0.9 > 0 ? c.w - j - 0.9 : 0); // 줄 끝에 꽃 한 송이가 눌러짐
      if (l.fl && l.has && fk > 0) { const m = Math.min(34, c.gap * 0.62) / Math.max(l.fl.width, l.fl.height) * (1.5 - 0.5 * fk) * (1 + hot * 0.25), w = l.fl.width * m, h = l.fl.height * m; x.save(); x.globalAlpha = a * fk; x.translate(l.x1 + Math.min(24, c.W * 0.05), l.y); x.rotate(Math.sin(c.t * 0.9 + j) * 0.12); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 8; x.shadowOffsetY = 3; x.drawImage(l.fl, -w / 2, -h / 2, w, h); x.restore(); }
      // 써지는 만큼 그 줄의 음이 들림
      const st = Math.floor(k * 7); if (k < 1 && st !== l.st) { l.st = st; const v = l.T[Math.min(l.T.length - 1, Math.floor(k * l.T.length))]; snd.note(v[0], l.has ? 0.6 + v[1] * 0.5 : 0.25); if (!st) snd.page(); }
    });
    x.globalAlpha = 1;
    c.sing = c.sing.filter((s) => { s.t -= dt; if (s.t > 0) return true; snd.note(s.v, s.e); return false; });
    if (c.w >= LINES && !c.rd) { c.rd = 1; snd.bloom(true); PULSE = 1; }
    const n = lines(); meter(c, c.w < LINES ? '편지를 읽고 있어요' : n ? `당신이 쓴 줄 ${n} / ${LINES} · 받는 사람, 오늘의 나` : '옅은 줄은 당신이 쉬어 간 숨이에요');
  },
  down(c, px, py) {
    if (!c.L || c.w < LINES) return; const j = c.L.findIndex((l) => Math.abs(py - l.y) < c.gap / 2); if (j < 0) return;
    const l = c.L[j]; l.hot = 1; sensor.vibrate(8); c.sing = Array.from({ length: 8 }, (_, i) => { const v = l.T[Math.floor(i / 8 * l.T.length)]; return { t: i * 0.17, v: v[0], e: l.has ? 0.7 + v[1] * 0.4 : 0.3 }; });
  },
  act(c, a) {
    if (a === 'again') { c.L = null; c.w = 0; c.rd = 0; c.sing = []; }
    if (a === 'keep' && c.L) {
      const top = c.L[0].y - c.gap * 0.7, bot = c.L[LINES - 1].y + c.gap * 0.7, sc = 1600 / c.W, cv = document.createElement('canvas'); cv.width = 1600; cv.height = Math.round((bot - top) * sc);
      const g = cv.getContext('2d'); g.translate(0, -top * sc); const k = c.L.map((l) => l.n); c.L.forEach((l) => (l.n = 1)); this.inkTo(c, g, sc, LINES, false); c.L.forEach((l, i) => (l.n = k[i]));
      saveLetter(cv, '나의 허밍 편지'); snd.chime(81, 0.8);
    }
  },
});

// ── 체험 방법 안내(다른 전시와 같은 반투명 아이콘): 체험이 열릴 때 화면 가운데에, 처음 7초·다시 올 때 3.5초. 누르면 바로 사라지고 그 누름은 그대로 체험이 됨
const HAND = '<svg viewBox="0 0 24 24" class="hd"><path d="M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z"/></svg>';
const ICON = {
  tap: '<i class="rp"></i>' + HAND, dbl: '<i class="rp"></i><i class="rp r2"></i>' + HAND, rub: '<i class="tr"></i>' + HAND, drag: '<i class="ar">‹ ›</i>' + HAND,
  tilt: '<i class="ph"></i>', shake: '<i class="ph sk"></i>', blow: '<i class="bl"><b></b><b></b><b></b></i>',
  hum: '<i class="eq"><b></b><b></b><b></b><b></b><b></b></i>', beat: '<i class="bt"><b></b><b></b><b></b><b></b></i>', key: '<i class="ky">SPACE</i>',
};
const COACH = {
  tired: ['rub:바랜 그림 쓸기', 'tap:한 송이씩 깨우기'],
  wind: PC ? ['rub:빠르게 쓸면 바람', 'drag:꽃 집어 던지기', 'key:스페이스 돌풍', 'blow:후~ 불기(마이크)'] : ['tilt:기울이면 바람', 'blow:후~ 불기', 'shake:흔들면 돌풍', 'drag:꽃 집어 던지기'],
  finger: ['drag:끌어서 옮기기', 'dbl:두 번 누르면 제자리'],
  rhythm: PC ? ['tap:클릭으로 박자', 'key:스페이스로 박자', 'beat:네 번 고르게'] : ['tap:톡톡 두드리기', 'beat:네 번 고르게', 'shake:흔들어도 박자'],
  letter: ['hum:흥얼거리기', 'drag:손가락으로 쓰기'],
  finale: PC ? ['hum:흥얼거리기', 'tap:꽃 누르기', 'key:스페이스'] : ['hum:흥얼거리기', 'tap:꽃 누르기', 'shake:흔들기'],
};
if (PC) { COACH.letter[1] = 'drag:끌어서 쓰기'; }
const coachEl = document.createElement('div'); coachEl.id = 'hl-coach'; coachEl.setAttribute('aria-live', 'polite'); document.body.appendChild(coachEl);
const coachItem = (x, lab = true) => { const [k, l] = x.split(':'); return `<div class="ci ci-${k}"><div class="cv">${ICON[k]}</div>${lab ? `<span>${esc(l)}</span>` : ''}</div>`; };
const coachSeen = new Set(); let coachT = 0, coachK = null;
function showCoach(k) {
  if (!COACH[k]) return;
  coachEl.innerHTML = `<div class="ttl">이렇게 체험해요</div><div class="cr">${COACH[k].map((x) => coachItem(x)).join('')}</div><div class="go">${PC ? '클릭하면 시작해요' : '화면을 누르면 시작해요'}</div>`;
  coachEl.classList.add('on'); clearTimeout(coachT); coachT = setTimeout(hideCoach, coachSeen.has(k) ? 3500 : 7000); coachSeen.add(k);
}
function hideCoach() { coachEl.classList.remove('on'); clearTimeout(coachT); }
addEventListener('pointerdown', (e) => { if (coachEl.classList.contains('on') && !e.target.closest('.hl-help')) hideCoach(); }, true);
addEventListener('wheel', () => { if (coachEl.classList.contains('on')) hideCoach(); }, { passive: true });
addEventListener('keydown', () => { if (coachEl.classList.contains('on')) hideCoach(); });

// ── 화면 만들기
const main = $('#hl');
document.body.appendChild(Object.assign(document.createElement('div'), { className: 'hl-dots', innerHTML: CH.map(() => '<i></i>').join('') })).setAttribute('aria-hidden', 'true');
function meter(c, s) { if (c._m !== s) { c._m = s; c.meterEl.textContent = s; } }
let toastT = 0; function toast(s) { const t = $('#hl-toast'); t.textContent = s; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600); }

CH.forEach((d, i) => {
  const sec = document.createElement('section'); sec.className = 'hl-ch'; sec.dataset.k = d.k; sec.style.setProperty('--len', d.len + 'svh');
  sec.innerHTML = `<div class="hl-stk">
    <canvas class="hl-cv" aria-hidden="true"></canvas>
    <p class="hl-cap"><b>${String(i + 1).padStart(2, '0')}</b> ${esc(d.title)}</p>
    <div class="hl-story">${d.story.map((s, j) => `<p style="--o:var(--s${j},0)">${s}</p>`).join('')}</div>
    ${d.story2 ? `<div class="hl-story hl-story2">${d.story2.map((s) => `<p>${s}</p>`).join('')}</div>` : ''}
    <div class="hl-low">${COACH[d.k] ? `<div class="cicons" aria-hidden="true">${COACH[d.k].map((x) => coachItem(x, false)).join('')}</div>` : ''}<p class="hl-hint">${esc(PC ? d.hintPc : d.hint)}</p><p class="hl-meter"></p><div class="hl-ui">${d.ui ? d.ui() : ''}${COACH[d.k] ? '<button class="hl-btn line hl-help" data-help aria-label="체험 방법">?</button>' : ''}</div></div>
  </div>`;
  main.appendChild(sec);
  const c = Object.assign(Object.create(d), { el: sec, stk: sec.querySelector('.hl-stk'), cv: sec.querySelector('canvas'), meterEl: sec.querySelector('.hl-meter'), ui: sec.querySelector('.hl-ui'), t: 0, p: 0, play: false, artA: 0.35, idx: i, tr: [], g: 0, got: 0 });
  c.x = c.cv.getContext('2d');
  d.setup && d.setup.call(d, c);
  d._c = c;
  c.ui.addEventListener('click', (e) => { if (e.target.closest('[data-help]')) { c.el.classList.remove('did'); if (coachEl.classList.contains('on')) hideCoach(); else showCoach(d.k); return; } const b = e.target.closest('[data-act]'); if (b && d.act) d.act.call(d, c, b.dataset.act); });
  bindPointer(c, d);
});
main.insertAdjacentHTML('beforeend', worksHTML());

function bindPointer(c, d) {
  const cv = c.cv; let last = null;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  // 작품 위에서 시작한 터치만 스크롤 대신 체험 (그 밖은 그대로 스크롤)
  cv.addEventListener('touchstart', (e) => { if (!c.play || !d.grab || !c.r) return; const t = e.touches[0], b = cv.getBoundingClientRect(); if (inR(c.r, t.clientX - b.left, t.clientY - b.top) && e.cancelable) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', (e) => { if (!c.play) return; first(); const [x, y] = pos(e); last = [x, y]; c.ptr = { x, y, down: true }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} c.el.classList.add('did'); d.down && d.down.call(d, c, x, y); });
  cv.addEventListener('pointermove', (e) => {
    const [x, y] = pos(e);
    c.ptr = { x, y, down: !!last };
    if (!last) { d.hover && c.play && d.hover.call(d, c, x, y); return; }
    const dx = x - last[0], dy = y - last[1]; last = [x, y];
    d.move && d.move.call(d, c, x, y, Math.hypot(dx, dy), dx, dy);
  });
  const end = (e) => { if (c.ptr) c.ptr.down = false; if (!last) return; const [x, y] = pos(e); last = null; d.up && d.up.call(d, c, x, y); snd.rustle(0); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', () => { if (!last) c.ptr = null; });
}
addEventListener('keydown', (e) => { if (cur && cur.key && cur.play && !/input|textarea/i.test(document.activeElement && document.activeElement.tagName)) cur.key.call(Object.getPrototypeOf(cur), cur, e); });

function worksHTML() {
  return `<section class="hl-end" id="hl-works">
    <p class="hl-kick">Humming Letter · 권지안</p>
    <h2>무탈한, 아주 평범한 오늘이<br>모두에게 파라다이스이길.</h2>
    <div class="hl-note"><p>권지안은 음악에서 시작해, 바람과 꽃의 풍경을 리듬과 허밍에 빗대어 손가락으로 그립니다. 캔버스를 바닥에 깔고, 마르기를 기다리지 않고 색을 섞어 흔들리는 순간을 한 번에 그려 내는 지두화(指頭畫). 그림 위를 지나는 흰 선은 허밍으로 쓴 편지입니다.</p></div>
    <h3>작품 ${WORKS.length}점</h3>
    <ul class="hl-grid">${WORKS.map((w) => `<li><img src="${w.thumb}" alt="${esc(w.title)}" loading="lazy"><b>${esc(w.title)}</b><span>${esc(w.size)} · ${esc(w.material)} · ${w.year}</span></li>`).join('')}</ul>
    <div class="hl-collect"><p>전시와 함께, 작품을 소장해 보세요.</p><a class="hl-btn" href="collect.html?cell=c010" id="hl-col">소장 상담</a></div>
    <p class="hl-credit">© 권지안. 작품 이미지는 작가의 허락을 받아 사용했습니다.<br>마이크·센서는 이 기기 안에서만 쓰고 녹음·저장·전송하지 않습니다.<br>기획 ARTMOS · VALIX LAB</p>
    <button class="hl-btn line hl-exit">전시 행성 나가기</button>
  </section>`;
}

// ── 입장
const gate = $('#hl-gate'), gcv = $('#hl-gate-cv'), gx = gcv.getContext('2d');
let entered = false, firstDone = false;
function first() { if (firstDone) return; firstDone = true; snd.start(); updSnd(); }
async function enter(withMic) {
  if (entered) return; entered = true; first();
  // 마이크·동작 권한을 '누른 순간' 같이 요청(먼저 기다리면 마이크 소리 장치가 멈춘 채로 남았음)
  if (withMic) micOn(true);
  try { await sensor.enable(); } catch (e) {}
  keepAwake().catch(() => {});
  gate.classList.add('out'); setTimeout(() => (gate.hidden = true), 900);
  document.body.classList.add('in'); cur = null; sizeAll();
  CH.slice(0, 2).forEach((d) => d.works.forEach((id) => img(id)));
}
$('#hl-enter').addEventListener('click', () => enter(true));
$('#hl-enter2').addEventListener('click', () => enter(false));
// ── 마이크: 위 머리의 '마이크' 버튼·9장 버튼·입장 버튼이 모두 이걸 부름(누른 순간 바로)
function micOn(quiet) {
  first();
  micWant = true;
  return startVoice().then(() => { updMic(); micForChapter(); if (!quiet) toast('마이크가 켜졌어요. 흥얼거려 보세요'); }).catch(() => {
    const e = voice.error;
    toast(e === 'NotAllowedError' || e === 'SecurityError' ? (IN_APP ? '마이크가 막혀 있어요. 휴대폰 설정 → ARTMOS → 마이크를 켜 주세요' : '마이크가 막혀 있어요. 주소창의 ⓘ(또는 aA) → 마이크 허용을 눌러 주세요')
      : e === 'NotFoundError' ? '이 기기에서 마이크를 찾지 못했어요' : e === 'unsupported' ? '이 화면에서는 마이크를 쓸 수 없어요. 손가락으로도 다 할 수 있어요' : '마이크를 켜지 못했어요. 한 번 더 눌러 주세요');
    updMic();
  });
}
// 마이크는 쓰는 장(바람의 춤·허밍 편지·꽃밭 위에 허밍)에서만 켜 둠. 다른 장으로 4초 넘게 가면 끄고(아이폰이 통화 소리로 남지 않게),
// 다시 그 장에 오면 저절로 다시 켬(한 번 켠 사람만, micWant).
const MIC_CH = new Set(['wind', 'letter', 'finale']);
let micWant = false, micOffT = 0;
function micForChapter() {
  clearTimeout(micOffT);
  const need = cur && MIC_CH.has(cur.k);
  if (need && micWant && !voice.on) startVoice().then(updMic).catch(updMic);
  else if (!need && voice.on) micOffT = setTimeout(() => { if (!(cur && MIC_CH.has(cur.k))) { stopVoice(); updMic(); } }, 4000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && voice.on) { stopVoice(); updMic(); } else if (!document.hidden) micForChapter(); });
function updMic() {
  const b = $('#hl-mic'); if (!b) return;
  const on = voice.on && voice.ready;
  b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  b.querySelector('span').textContent = on ? '마이크' : voice.on ? '마이크 깨우기' : '마이크 켜기';
}
$('#hl-mic').addEventListener('click', () => micOn());
setInterval(updMic, 500);
function updSnd() { const b = $('#hl-snd'); b.textContent = snd.on ? '소리 켜짐' : '소리 꺼짐'; b.setAttribute('aria-pressed', snd.on); }
$('#hl-snd').addEventListener('click', () => { first(); snd.setOn(!snd.on); updSnd(); });
document.addEventListener('click', (e) => {
  const ex = e.target.closest('.hl-exit');
  if (ex) { e.preventDefault(); if (IN_APP) { try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (er) {} } else location.href = './'; }
  const col = e.target.closest('#hl-col');
  if (col && IN_APP) { e.preventDefault(); try { parent.postMessage({ type: 'artmos:go-tab', tab: 'shop' }, '*'); } catch (er) {} }
});

// ── 스크롤 · 그리기
let nGot = -1;
let cur = null, vh = innerHeight, vw = innerWidth, lastT = performance.now();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DPR = Math.min(devicePixelRatio || 1, 2); // 휴대폰도 2배(2026-12-02 소유자: 화질)
function sizeAll() {
  readSat(); vw = innerWidth; vh = innerHeight;
  CH.forEach((d) => { const c = d._c, w = c.cv.clientWidth || vw, h = c.cv.clientHeight || vh; c.W = w; c.H = h; if (c.cv.width > 1) { c.cv.width = Math.round(w * DPR); c.cv.height = Math.round(h * DPR); } });
  CH.forEach((d) => { d._c.o = d._c.el.offsetTop; d._c.l = d._c.el.offsetHeight; });
}
let lastW = 0, lastH = 0;
addEventListener('resize', () => { G3.resize3D(); if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return; lastW = innerWidth; lastH = innerHeight; sizeAll(); });
sizeAll(); lastW = innerWidth; lastH = innerHeight;
let MX = null, MY = null; addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { MX = e.clientX; MY = e.clientY; } }, { passive: true });
G3.init3D($('#hl-gl'), DPR);

function tick(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  const sy = scrollY; let best = null;
  const ttx = PC ? (MX != null ? (MX / vw - 0.5) * 1.6 : 0) : clamp(sensor.tiltX * 1.4, -1, 1), tty = PC ? (MY != null ? (MY / vh - 0.5) * 1.2 : 0) : clamp((sensor.tiltY + 0.35) * 1.2, -1, 1);
  const idle = Math.sin(now / 2600) * 0.12;
  TX += (ttx + idle - TX) * Math.min(1, dt * 4); TY += (tty + Math.cos(now / 3100) * 0.06 - TY) * Math.min(1, dt * 4);
  if (G3.G.ok) { G3.begin(now / 1000); G3.setLight(TX, TY); }
  let washId = null, washA = 0; PULSE = Math.max(0, PULSE - dt * 1.8);
  CH.forEach((d, i) => {
    const c = d._c, top = c.o, len = c.l - vh;
    c.p = clamp((sy - top) / Math.max(1, len));
    const vis = sy + vh > top && sy < top + c.l;
    if (sy + vh * 0.5 >= top && sy + vh * 0.5 < top + c.l) best = c;
    if (!vis) { if (c.play) { c.play = false; c.up && c.up(c); } if (c.cv.width > 1) c.cv.width = c.cv.height = 1; return; } // 안 보이는 장의 캔버스는 메모리에서 비움
    if (c.cv.width === 1) { c.cv.width = Math.round(c.W * DPR); c.cv.height = Math.round(c.H * DPR); }
    // 다음 장 그림 미리 받기
    if (!c._pre) { c._pre = 1; d.works.forEach((id) => { img(id); G3.prefetch(id); }); (CH[i + 1] || { works: [] }).works.forEach((id) => { img(id); G3.prefetch(id); }); if (d.k === 'finale') WORKS.forEach((w) => { G3.prefetch(w.id, true); img(w.id, true); }); }
    c.t += dt; c.top = Math.max(0, top - sy); // 다음 장이 올라오는 동안(top > 0)에도 그림은 제자리에서 겹쳐 바뀜
    const inn = 1 - c.top / vh, end = d.k === 'yours';
    const op = clamp((sy - top - len) / vh); c.fade = (i ? smooth(0.2, 0.75, inn) : 1) * (1 - smooth(0.25, 0.7, op)); c.out = smooth(0, 0.8, op);
    const read = 1 - smooth(0.17, 0.25, c.p); c.zoom = reduce ? 0 : 1 - smooth(0.13, 0.27, c.p);
    c.artA = 1 - 0.83 * read;
    c.play = entered && c.p > 0.25 && c.p < 0.985;
    c.el.style.setProperty('--story', read.toFixed(3));
    d.story.forEach((_, j) => c.el.style.setProperty('--s' + j, (entered ? j ? smooth(0.02 + j * 0.03, 0.07 + j * 0.03, c.p) : i ? smooth(0.86, 1, inn) : 1 : 0).toFixed(3)));
    c.el.style.setProperty('--low', (c.play ? 1 : 0).toString());
    const x = c.x; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, c.W, c.H);
    // 손끝 둘레의 꽃들이 살짝 일어나 반기고, 손끝에 빛이 모임
    const on = c.play && c.ptr && c.r && (PC || c.ptr.down) && inR(c.r, c.ptr.x, c.ptr.y);
    if (c.play && d.works[0]) { const [u, v] = on ? uvOf(c.r, c.ptr.x, c.ptr.y) : [0, 0]; G3.G.ok && G3.setTouch(u, v, on, dt); if (on && !c.held && d.k !== 'tired') G3.pieceList(d.works[0]).forEach((p) => { const e = Math.hypot((p.cx - u) * c.r.w, (p.cy - v) * c.r.h) / 80; if (e < 1) { const q = piece(d.works[0], p.i); q.nr = Math.max(q.nr, 1 - e); } }); }
    try { d.frame.call(d, c, dt); } catch (e) { if (!c._err) { c._err = 1; console.error(e); } }
    if (!end) {
      const st = GEST[d.k] ? d.k : 'tired';
      // 이야기를 읽는 동안 화면을 가로지르는 흰 선(왼쪽에서 들어와 오른쪽으로 나가 다음 장으로 이어짐)
      if (read > 0.01) { const P = threadPts(st, -10, c.W + 10, c.H * 0.76, Math.min(20, c.W * 0.045), 9, c.t * 0.25); x.globalAlpha = read * 0.9; strokePts(x, P, smooth(0.35, 1, inn) * 0.55 + smooth(0, 0.14, c.p) * 0.45, 1.8, '#f6f1e6', 6); x.globalAlpha = 1; }
      // 체험하는 동안: 그림 아래 짧은 선이 내가 한 만큼 써짐
      if (c.r && c.play && !c.full) { const w = Math.min(c.r.w * 0.62, 300), P = threadPts(st, c.W / 2 - w / 2, c.W / 2 + w / 2, Math.min(c.r.y + c.r.h + 30, c.H - 176), 7, 9, 0); c.gs = (c.gs || 0) + ((c.got ? 1 : clamp(c.g)) - (c.gs || 0)) * Math.min(1, dt * 5); strokePts(x, P, 1, 1.2, 'rgba(255,255,255,.2)'); strokePts(x, P, c.gs, 2.2, '#f6f1e6', c.got ? 8 + 4 * Math.sin(c.t * 2) : 0); }
    }
    if (c.last && c.t > (c._ct || 0) && c.last[1] !== c.cl) { // 너무 가늘거나 작은 조각보다 꽃다운 것을 고름
      c._ct = c.t + 0.4; const q = G3.pieceInfo(...c.last); if (q) { const sc = Math.min(q.w, q.h) * (q.cls === 'flower' ? 1.5 : 1) * Math.min(1, 2.2 * Math.min(q.w, q.h) / Math.max(q.w, q.h)); if (sc >= (c.cs || 0) * 0.8) { const k = G3.cutout(...c.last); if (k) { c.cut = k; c.cl = c.last[1]; c.cs = sc; } } }
    } // 마지막으로 만진 꽃을 편지에 남김
    if (inn > 0.45 && op < 0.6) { washId = d.works[0] || 'hl-tide'; washA = (end ? 0.3 : 0.26 + 0.1 * read) * (d.k === 'tired' ? 1 - 0.75 * (c.desat ?? 0) : 1); }
  });
  if (G3.G.ok) { if (washId === 'hl-tide') G3.prefetch('hl-tide'); G3.setWash(washId, (entered ? washA : 0) * (1 + PULSE * 0.7 + (voice.on && voice.ready ? voice.level * 0.8 : 0)), dt); }
  snd.duck(voice.on && voice.ready);
  if (best !== cur) { cur = best; if (cur) snd.chapter(cur.k === 'tired' && cur.done ? 'tired2' : cur.k === 'finale' && cur.full ? 'finale2' : cur.k); else snd.chapter('works'); if (!cur) snd.wind(0); if (!cur || cur.k !== 'letter') snd.pen(0); micForChapter(); document.querySelectorAll('.hl-dots i').forEach((e, i) => e.classList.toggle('now', !!cur && cur.idx === i)); document.querySelector('.hl-dots').classList.toggle('on', !!cur && entered); }
  { const n = lines(); if (n !== nGot) { nGot = n; document.querySelectorAll('.hl-dots i').forEach((e, i) => e.classList.toggle('got', !!CH[i]._c.got)); } }
  { const ck = cur && cur.play ? cur.k : null; if (ck !== coachK) { coachK = ck; if (ck) showCoach(ck); else hideCoach(); } }
  // 진행 막대·장 점
  const tot = document.documentElement.scrollHeight - vh; $('#hl-bar').style.transform = `scaleX(${clamp(sy / Math.max(1, tot))})`;
  if (G3.G.ok) G3.end();
  { const lv = $('#hl-mic i'); if (lv) lv.style.transform = `scaleY(${voice.on && voice.ready ? 0.15 + voice.level * 0.85 : 0.15})`; }
  drawGate(now / 1000);
  requestAnimationFrame(tick);
}
// 입장 화면: 흰 선 한 줄이 허밍처럼 출렁임
function drawGate(t) {
  if (gate.hidden) return;
  const w = gcv.clientWidth, h = gcv.clientHeight; if (gcv.width !== Math.round(w * DPR)) { gcv.width = Math.round(w * DPR); gcv.height = Math.round(h * DPR); }
  gx.setTransform(DPR, 0, 0, DPR, 0, 0); gx.clearRect(0, 0, w, h);
  const y0 = h * 0.5, lv = voice.on ? voice.level : 0;
  gx.strokeStyle = '#fff'; gx.lineWidth = 1.6; gx.lineCap = 'round'; gx.shadowColor = 'rgba(255,255,255,.6)'; gx.shadowBlur = 8;
  gx.beginPath();
  for (let x = w * 0.08; x <= w * 0.92; x += 3) {
    const u = x / w, y = y0 + Math.sin(u * 19 + t * 2.2) * (6 + lv * 30) * Math.sin(u * 3.14) + Math.sin(u * 53 - t * 3.1) * 2.5 + Math.sin(u * 7 + t) * 4;
    x === w * 0.08 ? gx.moveTo(x, y) : gx.lineTo(x, y);
  }
  gx.stroke(); gx.shadowBlur = 0;
}
requestAnimationFrame(tick);
img('hl-01'); img('hl-red');

if (location.hash === '#debug') window.__hl = { CH, voice, sensor, snd, enter, cur: () => cur, G3, PK };
