// c010 Humming Letter — 권지안 (ARTMOS 온라인 전시)
// 세로 스크롤 한 줄, 장마다 작품 한두 점과 체험 하나. 작품 사진 자체는 고치지 않고 위에 덮인 층(빛·꽃잎·선·안개)만 움직입니다.
import { IS_MOBILE, sensor, keepAwake } from './sensors.js?v=11';
import { voice, startVoice, stopVoice } from './humming-voice.js?v=7';
import { snd } from './humming-sound.js?v=2';
import * as G3 from './humming-3d.js?v=8';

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

// ── 장 구성 (작가 노트의 흐름: 지침 → 정원 → 천국 → 바람 → 손가락 → 리듬 → 아버지의 꽃 → 보통의 포착 → 허밍 편지 → 꽃밭 위에 허밍)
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
  return { x: w * 0.06, y: h * 0.15 + topPad(), w: w * 0.88, h: h * 0.53 - topPad() };
}
let SAT = 0; const topPad = () => SAT; const readSat = () => { SAT = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0; };
function drawImg(x, im, r, a = 1) { if (!im._ok) return; x.globalAlpha = a; x.drawImage(im, r.x, r.y, r.w, r.h); x.globalAlpha = 1; }
function shadowFrame(x, r) { x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 30; x.fillStyle = '#000'; x.fillRect(r.x, r.y, r.w, r.h); x.restore(); }
// 작품을 가로 띠로 나눠 그리며 띠마다 조금씩 옆으로 — 바람·물결(몇 px만)
function drawStrips(x, im, r, off, n = 28) {
  if (!im._ok) return; const iw = im.naturalWidth, ih = im.naturalHeight;
  for (let i = 0; i < n; i++) {
    const y0 = (i / n) * ih, y1 = ((i + 1) / n) * ih, f = (i + 0.5) / n;
    x.drawImage(im, 0, y0, iw, y1 - y0 + 1, r.x + off(f), r.y + (i / n) * r.h, r.w, r.h / n + 1);
  }
}
// 작품 놓기: 3D 모델(캔버스 상자·물감 높낮이·꽃 층·흰 선 층)로, 안 되면 2D 사진으로
let TX = 0, TY = 0; // 지금 기울기(휴대폰)·마우스(PC) — 작품이 따라 돎
function art(c, id, r, a = 1, o = {}) {
  if (a <= 0.003) return;
  // 손끝(PC는 마우스) 자리의 소스가 들림 — 모든 장 공통
  const pr = c.ptr, push = pr && c.ps > 0.01 ? [(pr.x - r.x) / r.w, 1 - (pr.y - r.y) / r.h, c.ps] : null;
  if (G3.G.ok && G3.show(id, { x: r.x, y: r.y + (c.top || 0), w: r.w, h: r.h }, Object.assign({ a, dim: c.artA * (o.dim2 ?? 1), tx: TX * (o.tk ?? 1), ty: TY * (o.tk ?? 1), push, sep: c.sep0 || 0, pieces: piecesOut(id) }, o))) return;
  const x = c.x; shadowFrame(x, r); drawImg(x, img(id), r, a * c.artA * (o.dim2 ?? 1));
}
function particles(x, list, dt, draw) {
  for (let i = list.length - 1; i >= 0; i--) { const p = list[i]; p.t += dt; if (p.t > p.life) { list.splice(i, 1); continue; } draw(p); }
}
const inR = (r, px, py, pad = 0) => px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;

// ── 작품 속 꽃 한 송이씩(2026-12-02 소유자: 파티클 대신 작품 안에 있는 것을 쓰기)
// 꽃 번호는 tools/humming-model/pieces.py가 매김(앞 층에서 붙어 있는 꽃 덩어리). 한 송이를 집거나 날리거나 피우면 그 꽃만 그림에서 빠져나와 움직이고,
// 떠난 자리는 밑칠처럼 비어 보였다가 꽃이 돌아오면 다시 채워짐.
const PK = {}; // 작품 id → { 꽃 번호 → 상태 }
const pk = (wid) => PK[wid] || (PK[wid] = {});
const uvOf = (r, px, py) => [(px - r.x) / r.w, (py - r.y) / r.h];
function piece(wid, i) { const m = pk(wid); return m[i] || (m[i] = { i, dx: 0, dy: 0, z: 0, s: 1, rot: 0, glow: 0, vx: 0, vy: 0, vr: 0, mode: 'home', t: 0, b: 0 }); }
function piecesOut(wid) {
  const m = PK[wid]; if (!m) return [];
  const out = [];
  for (const k in m) { const q = m[k]; out.push({ i: q.i, dx: q.dx, dy: q.dy, z: q.z, s: q.s, rot: q.rot, ry: q.ry || 0, glow: q.glow, hole: q.mode === 'bloom' ? q.b * 0.2 : Math.min(1, Math.hypot(q.dx, q.dy) * 7 + q.z * 1.4 + (q.mode === 'held' ? 0.4 : 0)) }); }
  return out;
}
// 매 프레임 꽃 움직임: held(손에 들림) · fly(날아감) · rise(피어오름) · bloom(피어남, b로) · home(제자리로)
function stepPieces(wid, dt, o = {}) {
  const m = PK[wid]; if (!m) return;
  for (const k in m) {
    const q = m[k]; q.t += dt;
    if (q.mode === 'held') { q.z += (0.32 - q.z) * Math.min(1, dt * 10); q.s += (1.35 - q.s) * Math.min(1, dt * 10); q.rot += (q.vx * 0.6 - q.rot) * Math.min(1, dt * 6); q.glow += (0.15 - q.glow) * dt * 4; continue; }
    if (q.mode === 'fly') {
      q.vx += (o.wind || 0) * 0.9 * dt; q.vy += (o.lift ?? -0.05) * dt; q.vx *= Math.pow(0.55, dt); q.vy *= Math.pow(0.55, dt);
      q.dx += q.vx * dt; q.dy += q.vy * dt; q.rot += q.vr * dt; q.vr *= Math.pow(0.6, dt); q.ry = Math.sin(q.t * 5 + q.i) * 0.6;
      q.z += ((q.zt ?? 0.4) - q.z) * Math.min(1, dt * 3); q.s += (1.15 - q.s) * dt * 3;
      if (q.t > (q.life || 2)) { q.mode = 'home'; q.t = 0; }
      continue;
    }
    if (q.mode === 'rise') {
      q.dy -= dt * 0.025; q.dx += Math.sin(q.t * 1.7 + q.i) * dt * 0.012; q.z += (0.5 - q.z) * dt * 1.2; q.s += (1.25 - q.s) * dt * 2; q.rot = Math.sin(q.t * 1.3 + q.i) * 0.25; q.glow += (0.35 - q.glow) * dt * 2;
      if (q.t > (q.life || 2.8)) { q.mode = 'home'; q.t = 0; }
      continue;
    }
    if (q.mode === 'bloom') { // 피어남: b(0~1)만큼 커지고 떠오르고 빛남
      const b = q.b; q.s = 1 + b * 0.8; q.z = b * 0.32; q.glow = b * 0.55; q.rot = Math.sin(q.t * 2 + q.i) * 0.07 * b; q.dx = 0; q.dy = -b * 0.006;
      if (b < 0.005) delete m[k];
      continue;
    }
    // home: 제자리로 부드럽게 돌아와 다시 그림에 붙음
    const f = Math.min(1, dt * 4.5);
    q.dx -= q.dx * f; q.dy -= q.dy * f; q.z -= q.z * f; q.s += (1 - q.s) * f; q.rot -= q.rot * f; q.glow -= q.glow * f; q.ry = (q.ry || 0) * (1 - f);
    if (Math.abs(q.dx) + Math.abs(q.dy) + q.z + Math.abs(q.s - 1) + Math.abs(q.rot) < 0.004) delete m[k];
  }
}
// 손끝으로 꽃 집기 — 집었으면 true
function pickDown(c, wid, px, py) {
  if (!G3.G.ok || !c.r) return false;
  const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt(wid, u, v); if (!i) return false;
  const q = piece(wid, i); q.mode = 'held'; q.t = 0; q.g = [u - q.dx, v - q.dy]; q.vx = q.vy = 0; q.hist = [];
  c.held = { wid, q }; snd.pluck ? snd.pluck() : snd.drop(); sensor.vibrate(12);
  return true;
}
function pickMove(c, px, py) {
  const h = c.held; if (!h || !c.r) return;
  const [u, v] = uvOf(c.r, px, py), q = h.q, now = performance.now();
  q.dx = u - q.g[0]; q.dy = v - q.g[1];
  (q.hist = q.hist || []).push([now, q.dx, q.dy]); while (q.hist.length > 2 && now - q.hist[0][0] > 160) q.hist.shift(); // 놓기 직전 0.12초의 빠르기로 던짐
  const h0 = q.hist[0], dts = Math.max(0.016, (now - h0[0]) / 1000); q.vx = (q.dx - h0[1]) / dts; q.vy = (q.dy - h0[2]) / dts;
}
function pickUp(c, life = 2.2) {
  const h = c.held; if (!h) return null; c.held = null;
  const q = h.q, now = performance.now(); if (q.hist && q.hist.length && now - q.hist[q.hist.length - 1][0] > 320) q.vx = q.vy = 0; // 멈췄다 놓으면 그냥 내려놓음
  const sp = Math.hypot(q.vx, q.vy);
  if (sp > 0.18) { q.mode = 'fly'; q.t = 0; q.life = life; q.vr = (Math.random() - 0.5) * 8; q.zt = 0.45; } else { q.mode = 'home'; q.t = 0; }
  return q;
}
// 그림의 꽃 몇 송이를 바람에 날림
function blowPieces(wid, n, dir, r) {
  const L = G3.pieceList(wid); if (!L.length) return;
  for (let k = 0; k < n; k++) {
    const p = L[Math.floor(Math.random() * L.length)], q = piece(wid, p.i); if (q.mode === 'held') continue;
    q.mode = 'fly'; q.t = 0; q.life = rnd(1.4, 2.6); q.vx = dir * rnd(0.25, 0.6); q.vy = rnd(-0.25, 0.05); q.vr = rnd(-6, 6); q.zt = rnd(0.25, 0.6);
  }
}

// ── 1. 블루, 지친 날 — #01: 어두운 파랑 막에 금이 가 있고, 문지르면 틈이 열려 그림이 드러남
def({
  k: 'tired', works: ['hl-01'], title: '블루, 지친 날',
  story: ['다섯 번째 셀프 콜라보레이션 ‘블루’를 끝낸 뒤, 작가는 지쳐 있었습니다.', '무언가를 비우려 애쓸수록, 진짜 쉼이 그리웠습니다.'],
  hint: '어두운 막을 손끝으로 문질러 틈을 열어 보세요', hintPc: '마우스로 문질러 틈을 열어 보세요',
  setup(c) {
    c.open = 0; c.cracks = []; let seed = 3;
    const R = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    for (let k = 0; k < 16; k++) { let px = R(), py = R(), a = R() * 6.28; const pts = [[px, py]]; for (let s = 0; s < 9; s++) { a += (R() - 0.5) * 1.3; px = clamp(px + Math.cos(a) * 0.07, 0.02, 0.98); py = clamp(py + Math.sin(a) * 0.07, 0.02, 0.98); pts.push([px, py]); } c.cracks.push(pts); }
    c.mask = document.createElement('canvas'); c.rubs = []; c.done = false;
  },
  frame(c, dt) {
    const x = c.x, im = img('hl-01'), r = fit(im, artBox(c)); c.r = r;
    if (!c.mask.width || c.mask._w !== Math.round(r.w)) { c.mask.width = Math.round(r.w / 2); c.mask.height = Math.round(r.h / 2); c.mask._w = Math.round(r.w); c.dirty = true; }
    art(c, 'hl-01', r, 1, { sep: 0.05 + c.open * 0.22 + (c.done ? 0.55 * Math.exp(-(c.t - c.doneAt) * 0.9) : 0) }); // 틈이 열릴수록 소스가 숨 쉴 자리를 얻고, 다 열리면 한 번 떠올랐다 내려앉음
    if (c.play && !c.done) { const add = dt * 0.015; c.open = clamp(c.open + add); c.dirty = true; }
    if (c.dirty) { // 막 다시 그리기
      const m = c.mask.getContext('2d'), mw = c.mask.width, mh = c.mask.height;
      m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, mw, mh);
      const g = m.createLinearGradient(0, 0, mw, mh); g.addColorStop(0, '#0a1a3d'); g.addColorStop(1, '#06102a'); m.fillStyle = g; m.fillRect(0, 0, mw, mh);
      m.globalCompositeOperation = 'destination-out'; m.lineCap = 'round'; m.lineJoin = 'round';
      m.lineWidth = 1 + c.open * mw * 0.09; m.strokeStyle = '#000';
      c.cracks.forEach((pts) => { m.beginPath(); pts.forEach(([u, v], i) => (i ? m.lineTo(u * mw, v * mh) : m.moveTo(u * mw, v * mh))); m.stroke(); });
      c.rubs.forEach(([u, v, s]) => { const gr = m.createRadialGradient(u * mw, v * mh, 0, u * mw, v * mh, s * mw); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); m.fillStyle = gr; m.fillRect(u * mw - s * mw, v * mh - s * mw, s * mw * 2, s * mw * 2); });
      c.dirty = false;
    }
    const cov = c.done ? Math.max(0, 1 - (c.t - c.doneAt) / 1.6) : 1;
    if (cov > 0) {
      x.globalAlpha = cov; x.drawImage(c.mask, r.x, r.y, r.w, r.h);
      // 틈으로 새는 빛
      x.globalCompositeOperation = 'lighter'; x.strokeStyle = `rgba(255,214,150,${0.25 + c.open * 0.35})`; x.lineWidth = 1.2 + c.open * 3; x.shadowColor = '#ffd79a'; x.shadowBlur = 12;
      c.cracks.forEach((pts) => { x.beginPath(); pts.forEach(([u, v], i) => (i ? x.lineTo(r.x + u * r.w, r.y + v * r.h) : x.moveTo(r.x + u * r.w, r.y + v * r.h))); x.stroke(); });
      x.shadowBlur = 0; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    }
    if (!c.done && c.open >= 1) { c.done = true; c.doneAt = c.t; snd.chime(77); meter(c, '틈이 열렸어요. 쉼이 들어올 자리'); }
    else if (!c.done) meter(c, `열린 틈 ${Math.round(c.open * 100)}%`);
  },
  move(c, px, py, d) {
    if (!c.r || c.done || !inR(c.r, px, py)) return;
    c.rubs.push([(px - c.r.x) / c.r.w, (py - c.r.y) / c.r.h, 0.05]); if (c.rubs.length > 400) c.rubs.shift();
    c.open = clamp(c.open + d / 2600); c.dirty = true; snd.rustle(Math.min(1, d / 30));
    if (Math.random() < 0.04) snd.crack();
  },
});

// ── 2. 정원을 걷다 — 3폭 모네: 몸을 돌리거나 기울여 연못을 따라 걷고, 수면을 톡
def({
  k: 'garden', works: ['hl-monet'], title: '정원을 걷다',
  story: ['2018년, 환경을 바꾸려 떠난 유럽 여행.', '우연히 프랑스 지베르니, 모네의 정원에 닿았습니다. 그림으로만 보던 곳이었습니다.'],
  hint: '꾹 누르고 있으면 그림 속으로 걸어 들어가요 · 몸을 돌리거나 기울여 연못을 따라 걸어요 · 수면을 톡', hintPc: '꾹 누르고 있으면 그림 속으로 들어가요 · 끌어서 연못을 따라 걸어요 · 수면을 톡',
  setup(c) { c.pan = 0; c.v = 0; c.rip = []; c.seen = new Array(24).fill(0); c.h0 = null; c.done = false; c.dive = 0; c.inside = 0; },
  frame(c, dt) {
    const x = c.x, im = img('hl-monet'); if (!im._ok) return;
    const box = artBox(c), ratio = im.naturalWidth / im.naturalHeight;
    let h = Math.min(box.h * 0.95, c.H * 0.46), w = h * ratio;
    if (w < box.w) { w = box.w; h = w / ratio; }
    const range = Math.max(0, w - c.W);
    // 움직임: 기울기·나침반·끌기
    if (c.play && sensor.on) {
      c.v += sensor.tiltX * 900 * dt;
      if (sensor.heading != null) { if (c.h0 == null) c.h0 = sensor.heading; let dh = sensor.heading - c.h0; dh = ((dh + 540) % 360) - 180; c.v += dh * 18; c.h0 = sensor.heading; }
    }
    c.pan = clamp(c.pan + c.v * dt, 0, range); c.v *= Math.pow(0.04, dt);
    const r = { x: range ? -c.pan : (c.W - w) / 2, y: box.y + (box.h - h) / 2, w, h }; c.r = r;
    // 그림 속으로: 꾹 누르면 들어가고(0.9초), 떼면 천천히 나옴. 들어가면 수련 한 송이 한 송이가 물 위로 떠올라 출렁이고, 기울이면 사이로 보임
    const want = c.play && c.hold && performance.now() - c.hold.t0 > 260 && c.hold.moved < 14 ? 1 : c.hold && c.dive > 0.2 ? 1 : 0;
    c.dive += (want - c.dive) * Math.min(1, dt * (want ? 1.4 : 1.1));
    if (c.dive > 0.5) c.inside += dt;
    const dv = c.dive, fu = clamp((c.W / 2 - r.x) / r.w), fv = c.hold ? clamp((c.hold.y - r.y) / r.h, 0.25, 0.8) : 0.55;
    if (dv > 0.03) { // 수련들이 물 위로
      G3.pieceList('hl-monet').forEach((p) => { const q = piece('hl-monet', p.i); if (q.mode === 'held' || q.mode === 'fly') return; q.mode = 'bloom'; q.b = dv * (0.35 + 0.25 * Math.sin(c.t * 1.6 + p.i * 1.7)); });
    } else if (PK['hl-monet']) for (const k in PK['hl-monet']) { const q = PK['hl-monet'][k]; if (q.mode === 'bloom') q.b *= 0.8; }
    stepPieces('hl-monet', dt);
    art(c, 'hl-monet', r, 1, { panels: 3, tk: 0.35 + dv * 0.9, wave: Math.min(0.8, 0.12 + c.rip.length * 0.3 + dv * 0.2), sep: [0.32 + dv * 0.9, 0.18 + dv * 0.45, 0.04], lwave: [0.15, 0.45, 1.3], dive: dv, focus: [fu, fv] }); // 수련·꽃은 물 위에 떠 있고 물만 출렁
    // 걸어 본 곳
    for (let i = 0; i < 24; i++) { const sx = r.x + (i + 0.5) / 24 * w; if (sx > 0 && sx < c.W) c.seen[i] = 1; }
    // 물결
    particles(x, c.rip, dt, (p) => {
      const k = p.t / p.life, rad = 8 + k * 90;
      x.strokeStyle = `rgba(255,255,255,${0.55 * (1 - k)})`; x.lineWidth = 1.6;
      for (let j = 0; j < 3; j++) { const rr = rad - j * 16; if (rr <= 2) continue; x.beginPath(); x.ellipse(p.x + r.x, p.y, rr, rr * 0.32, 0, 0, 6.283); x.stroke(); }
    });
    // 아래 작은 지도(지금 보는 자리)
    if (range) { const mw = Math.min(160, c.W * 0.4), mx = (c.W - mw) / 2, my = r.y + h + 14; x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(mx, my, mw, 3); x.fillStyle = '#fff'; x.fillRect(mx + (c.pan / w) * mw, my, (c.W / w) * mw, 3); }
    const pct = Math.round((c.seen.reduce((a, b) => a + b, 0) / 24) * 100);
    if (!c.done && pct >= 100 && c.inside > 3 && c.play) { c.done = true; snd.chime(79); meter(c, '연못 속을 끝까지 걸었어요. 351cm의 정원'); }
    else if (!c.done) meter(c, dv > 0.5 ? `그림 속 · 걸어 본 연못 ${pct}%` : `걸어 본 연못 ${pct}% · 꾹 눌러 들어가 보세요`);
    snd.wind(c.play ? dv * 0.15 : 0);
  },
  down(c, px, py) { c.dx = px; c.moved = 0; c.hold = { t0: performance.now(), moved: 0, y: py }; },
  move(c, px, py, d, dx) { c.moved += d; if (c.hold) { c.hold.moved += d; c.hold.y = py; } c.pan = clamp(c.pan - dx * (1 - c.dive * 0.6), 0, 1e9); },
  up(c, px, py) { const tap = c.moved < 10 && c.hold && performance.now() - c.hold.t0 < 260; c.hold = null; if (tap && c.r && inR(c.r, px, py)) { c.rip.push({ x: px - c.r.x, y: py, t: 0, life: 2.2 }); snd.drop(); sensor.vibrate(8); } },
});

// ── 3. 천국 그 자체 — 꽃나무 물길 → 호수: 꾹 누르면 향기가 피어오르고, 기울이면 빛이 움직임
def({
  k: 'heaven', works: ['hl-path', 'hl-lake'], title: '천국 그 자체',
  story: ['실제로 본 그 광경은 천국 그 자체였습니다.', '돌아와서 남은 것은 자연의 향기, 그리고 그 평온함을 가끔 흩뜨리며 춤추는 바람.'],
  hint: '꽃 위를 꾹 누르고 있으면 그 꽃들이 향기처럼 피어올라요 · 기울이면 빛이 움직여요', hintPc: '꽃 위를 꾹 누르고 있으면 그 꽃들이 향기처럼 피어올라요 · 마우스로 빛을 움직여요',
  setup(c) { c.par = []; c.scent = 0; c.hold = null; c.lx = 0; c.done = false; },
  frame(c, dt) {
    const x = c.x, a = img('hl-path'), b = img('hl-lake'), mix = smooth(0.55, 0.68, c.p);
    const lt = PC ? (c.mx != null ? (c.mx / c.W - 0.5) * 2 : 0) : sensor.tiltX;
    c.lx += (lt - c.lx) * Math.min(1, dt * 4);
    const box = artBox(c), r = fit(a._ok ? a : b, box), r2 = fit(b._ok ? b : a, box);
    const sh = c.lx * 10; c.r = mix < 0.5 ? r : r2;
    c.rise = (c.rise || 0) + ((c.hold && c.play ? 1 : 0) - (c.rise || 0)) * Math.min(1, dt * (c.hold ? 0.8 : 1.6)); // 누르고 있으면 꽃 겹이 천천히 떠오름(향기)
    const hs = [0.08 + c.rise * 0.75, 0.06 + c.rise * 0.28, 0.03];
    art(c, 'hl-path', r, 1 - mix, { wind: Math.sin(c.t * 0.7) * 0.25, sep: hs }); art(c, 'hl-lake', r2, mix, { sep: hs, wave: 0.15 + c.rise * 0.3, lwave: [0.1, 0.4, 1] });
    // 빛줄기(그림 안에서만)
    x.save(); x.beginPath(); x.rect(c.r.x, c.r.y, c.r.w, c.r.h); x.clip(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const cx = c.W * (0.2 + i * 0.22) + c.lx * c.W * 0.25, top = c.r.y - 40, w0 = 30 + i * 14;
      const g = x.createLinearGradient(0, top, 0, c.r.y + c.r.h); g.addColorStop(0, 'rgba(255,246,220,.16)'); g.addColorStop(1, 'rgba(255,246,220,0)');
      x.fillStyle = g; x.beginPath(); x.moveTo(cx - w0 / 2, top); x.lineTo(cx + w0 / 2, top); x.lineTo(cx + w0 * 2 + c.lx * 120, c.r.y + c.r.h); x.lineTo(cx - w0 + c.lx * 120, c.r.y + c.r.h); x.fill();
    }
    x.restore();
    // 향기: 손끝 둘레의 그림 속 꽃들이 한 송이씩 떠올라 위로 흘러갔다가 제자리로
    const wid = mix < 0.5 ? 'hl-path' : 'hl-lake';
    if (c.hold && c.play) {
      c.hold.t += dt;
      if ((c._rk = (c._rk || 0) + dt) > 0.12) { c._rk = 0;
        const [u, v] = uvOf(c.r, c.hold.x, c.hold.y), rad = 0.08 + Math.min(0.14, c.hold.t * 0.03);
        G3.pieceList(wid).forEach((p) => { if (Math.hypot((p.cx - u) * c.r.w / c.r.h, p.cy - v) < rad) { const q = piece(wid, p.i); if (q.mode === 'home') { q.mode = 'rise'; q.t = 0; q.life = rnd(2.2, 3.4); snd.drop && Math.random() < 0.15 && snd.drop(); } } });
      }
      if (!c.done) c.scent = clamp(c.scent + dt / 7);
      snd.wind(0.12);
    } else snd.wind(0);
    stepPieces('hl-path', dt); stepPieces('hl-lake', dt);
    if (!c.done && c.scent >= 1) { c.done = true; snd.bloom(true); meter(c, '향기가 오래 남았어요'); } else if (!c.done) meter(c, `향기 ${Math.round(c.scent * 100)}%`);
  },
  down(c, px, py) { c.hold = { x: px, y: py, t: 0 }; },
  move(c, px, py) { if (c.hold) { c.hold.x = px; c.hold.y = py; } },
  up(c) { c.hold = null; },
  hover(c, px) { c.mx = px; },
});

// ── 4. 바람의 춤 — 붉은 꽃밭 → 초록 들: 기울이면 바람, 흔들면 돌풍, 후~ 불어도, 쓸어도
def({
  k: 'wind', works: ['hl-red', 'hl-garden'], title: '바람의 춤',
  story: ['평온함을 흩뜨리는 바람이 불면', '작가의 손은 그 바람을 따라 춤을 춥니다.'],
  hint: '꽃 한 송이를 집어 바람에 던져 보세요 · 기울이면 바람, 흔들면 돌풍 · 후~', hintPc: '꽃 한 송이를 잡아 던져 보세요 · 빈 곳을 옆으로 쓸면 바람 · 마이크가 있으면 후~',
  setup(c) { c.wind = 0; c.gust = 0; c.count = 0; c.thrown = 0; c.done = false; sensor.onShake(() => { if (c.play && cur === c) { c.gust = (Math.random() < 0.5 ? -1 : 1) * 1.4; c.count++; this.blow(c, c.gust, 12); } }); },
  wid(c) { return smooth(0.58, 0.7, c.p) < 0.5 ? 'hl-red' : 'hl-garden'; },
  blow(c, dir, n) { blowPieces(this.wid(c), n, Math.sign(dir) || 1); snd.wind(1); },
  frame(c, dt) {
    const x = c.x, a = img('hl-red'), b = img('hl-garden'), mix = smooth(0.58, 0.7, c.p), id = mix < 0.5 ? 'hl-red' : 'hl-garden';
    const box = artBox(c), ra = fit(a, box), rb = fit(b, box); c.r = mix < 0.5 ? ra : rb;
    let tgt = (c.play ? (PC ? 0 : sensor.tiltX * 0.9) : 0) + c.gust;
    if (c.play && voice.blow > 0.3) { tgt += voice.blow * 1.2; if (!c._bl) { c._bl = 1; c.count++; this.blow(c, 1, 8); } } else c._bl = 0;
    stepPieces('hl-red', dt, { wind: c.wind }); stepPieces('hl-garden', dt, { wind: c.wind });
    c.wind += (tgt - c.wind) * Math.min(1, dt * 3); c.gust *= Math.pow(0.25, dt);
    const amp = Math.min(7, c.W * 0.018), t = c.t, wv = c.wind;
    const off = (f) => wv * amp * Math.sin(f * Math.PI) * (0.6 + 0.4 * Math.sin(t * 2.3 + f * 6));
    const ws = [0.14 + Math.min(0.45, Math.abs(wv) * 0.28), 0.08 + Math.min(0.2, Math.abs(wv) * 0.1), 0.03], wl = [1.25, 0.7, 0.12]; // 꽃 겹이 가장 크게, 잎은 늦게, 하늘은 거의 그대로
    if (G3.G.ok) { art(c, 'hl-red', ra, 1 - mix, { wind: wv * 1.6, sep: ws, lwind: wl }); art(c, 'hl-garden', rb, mix, { wind: wv * 1.6, sep: ws, lwind: wl }); }
    else { shadowFrame(x, c.r); x.globalAlpha = c.artA * (1 - mix); if (mix < 1) drawStrips(x, a, ra, off); x.globalAlpha = c.artA * mix; if (mix > 0) drawStrips(x, b, rb, off); x.globalAlpha = 1; }
    // 바람이 세면 그림 속 꽃이 저절로 한두 송이씩 떨어져 날아감
    if (c.play && Math.abs(c.wind) > 0.6 && Math.random() < Math.abs(c.wind) * dt * 3) blowPieces(id, 1, Math.sign(c.wind));
    snd.wind(c.play ? Math.min(1, Math.abs(c.wind)) : 0);
    if (!c.done && c.count + c.thrown >= 6) { c.done = true; snd.chime(76); meter(c, '바람과 함께 춤췄어요'); } else if (!c.done) meter(c, `바람에 날린 꽃 ${c.count + c.thrown} / 6`);
  },
  down(c, px, py) { c.sx = px; c.st = performance.now(); c.pick = pickDown(c, this.wid(c), px, py); },
  move(c, px, py, d, dx) { if (c.pick) { pickMove(c, px, py); return; } c.wind = clamp(c.wind + dx / 120, -2, 2); },
  up(c, px) {
    if (c.pick) { c.pick = false; const q = pickUp(c, 2.4); if (q && q.mode === 'fly') { c.thrown++; c.wind = clamp(c.wind + q.vx * 1.5, -2, 2); snd.wind(0.8); } return; }
    const dx = px - (c.sx ?? px), ms = performance.now() - (c.st || 0); if (Math.abs(dx) > 60 && ms < 600) { c.gust = Math.sign(dx) * 1.3; c.count++; this.blow(c, dx, 8); }
  },
});

// ── 5. 손가락으로 — 해바라기: 작가처럼 손가락으로 그림(2026-12-02 소유자). 손끝이 닿는 자리의 그림 물감 색이 묻어나고,
// 지나간 자리에 물감이 두툼하게 쌓임(가운데는 눌려 얕고 가장자리는 솟음 — 지두화의 손가락 자국). 40초 지나면 물감이 말라 무광으로 굳음.
const DRY = 40;
def({
  k: 'finger', works: ['hl-sun'], title: '손가락으로',
  story: ['캔버스를 바닥에 깔고, 손이 가는 대로 물감을 뿌리고, 나만의 리듬에 몸을 맡깁니다.', '붓 대신 손가락. 재료가 마르기 전에, 흔들리는 순간을 한 번에 그려 내야 합니다.'],
  hint: '손가락으로 그려 보세요 · 닿는 자리의 그림 물감이 손끝에 묻어나요 · 마르기 전 40초', hintPc: '마우스로 끌어 그려 보세요 · 지나간 자리의 물감 색이 묻어나요 · 마르기 전 40초',
  ui: (c) => `<button class="hl-btn" data-act="start">${PC ? '시작' : '바닥에 깔았어요'}</button><button class="hl-btn line" data-act="again" hidden>새 캔버스</button>`,
  setup(c) { c.state = 'wait'; c.left = DRY; c.flat = 0; c.pct = 0; c.cells = new Uint8Array(1600); c.brush = null; c.last = null; },
  reset(c) {
    c.state = 'wait'; c.left = DRY; c.pct = 0; c.cells.fill(0); c.brush = null;
    const P = G3.paintCanvas('hl-sun'); if (P) { P.col.getContext('2d').clearRect(0, 0, P.col.width, P.col.height); const h = P.hgt.getContext('2d'); h.globalCompositeOperation = 'source-over'; h.fillStyle = '#000'; h.fillRect(0, 0, P.hgt.width, P.hgt.height); G3.paintDirty('hl-sun'); }
    c.ui.querySelector('[data-act=again]').hidden = true; c.ui.querySelector('[data-act=start]').hidden = false;
  },
  act(c, a) { if (a === 'start') this.begin(c); if (a === 'again') this.reset(c); },
  begin(c) { if (c.state !== 'wait') return; c.state = 'paint'; c.left = DRY; snd.chime(72, 0.7); sensor.vibrate(20); c.ui.querySelector('[data-act=start]').hidden = true; },
  sample(u, v) { // 그림의 그 자리 물감 색
    const im = img('hl-sun'); if (!im._ok) return [200, 160, 60];
    if (!this._sm) { const w = 240, h = Math.round(w * im.naturalHeight / im.naturalWidth), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, h); this._sm = { d: x.getImageData(0, 0, w, h).data, w, h }; }
    const S = this._sm, x = Math.min(S.w - 1, Math.max(0, Math.floor(u * S.w))), y = Math.min(S.h - 1, Math.max(0, Math.floor(v * S.h))), i = (y * S.w + x) * 4;
    return [S.d[i], S.d[i + 1], S.d[i + 2]];
  },
  frame(c, dt) {
    const x = c.x, im = img('hl-sun'), r = fit(im, artBox(c)); c.r = r;
    const ghost = c.state === 'wait' ? 0.85 : 0.3; // 그리기 시작하면 원화는 밑그림처럼 흐려지고, 내 손가락 그림이 위에
    c.gh = (c.gh ?? 0.85) + (ghost - (c.gh ?? 0.85)) * Math.min(1, dt * 2);
    G3.G.ok && G3.paintCanvas('hl-sun');
    art(c, 'hl-sun', r, 1, { tk: c.state === 'paint' ? 0.15 : 1, dim2: c.gh, sep: 0.02, paint: true, paintDry: c.state === 'dry' });
    if (c.state === 'wait' && c.play && sensor.on) { // 평평하게 놓였나
      const flat = sensor.tiltY < -0.72 && Math.abs(sensor.tiltX) < 0.2 && !sensor.faceDown;
      c.flat = flat ? c.flat + dt : 0; if (c.flat > 1.2) this.begin(c);
    }
    if (c.state === 'paint') {
      c.left -= dt;
      if (c.left <= 0) { c.state = 'dry'; snd.chime(69); c.ui.querySelector('[data-act=again]').hidden = false; }
    }
    meter(c, c.state === 'wait' ? (PC ? '시작을 누르거나 바로 그려 보세요' : sensor.on ? `탁자에 평평하게 내려놓으면 시작해요${c.flat ? ' …' : ''}` : '‘바닥에 깔았어요’를 누르거나 바로 그려 보세요')
      : c.state === 'paint' ? `마르기까지 ${Math.ceil(c.left)}초 · 손가락으로 채운 캔버스 ${c.pct}%` : `물감이 말랐어요. 당신의 손가락이 그린 해바라기 ${c.pct}%`);
  },
  down(c) { c.brush = null; c.last = null; },
  move(c, px, py, d) {
    if (!c.r || !inR(c.r, px, py) || c.state === 'dry') return;
    if (c.state === 'wait') this.begin(c);
    const P = G3.paintCanvas('hl-sun'); if (!P) return;
    const [u, v] = uvOf(c.r, px, py), smp = this.sample(u, v);
    c.brush = c.brush ? c.brush.map((q, k) => q + (smp[k] - q) * 0.16) : smp.slice(); // 물감이 묻어나고 조금씩 섞임
    const W = P.col.width, H = P.col.height, X = u * W, Y = v * H, L = c.last || [X, Y], ang = Math.atan2(Y - L[1], X - L[0]);
    const R = W * 0.026 * (1 + Math.min(0.6, d / 40)), steps = Math.max(1, Math.ceil(Math.hypot(X - L[0], Y - L[1]) / (R * 0.3)));
    const cx = P.col.getContext('2d'), hx = P.hgt.getContext('2d'), k = P.hgt.width / W;
    const [br, bg, bb] = c.brush.map(Math.round);
    for (let s = 1; s <= steps; s++) {
      const px2 = L[0] + (X - L[0]) * s / steps, py2 = L[1] + (Y - L[1]) * s / steps;
      cx.save(); cx.translate(px2, py2); cx.rotate(ang);
      cx.fillStyle = `rgba(${br},${bg},${bb},.88)`; cx.beginPath(); cx.ellipse(0, 0, R * 0.7, R, 0, 0, 6.283); cx.fill();
      for (let j = -3; j <= 3; j++) { const f = j % 2 ? 0.78 : 1.18; cx.fillStyle = `rgba(${Math.min(255, br * f) | 0},${Math.min(255, bg * f) | 0},${Math.min(255, bb * f) | 0},.35)`; cx.fillRect(-R * 0.5, j * R * 0.26, R, R * 0.07); } // 손가락 결
      cx.restore();
      // 두께: 가장자리가 솟고 가운데가 눌린 고리 + 결
      const hx0 = px2 * k, hy0 = py2 * k, hr = R * k;
      hx.globalCompositeOperation = 'lighter';
      const g = hx.createRadialGradient(hx0, hy0, 0, hx0, hy0, hr); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.72, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      hx.fillStyle = g; hx.fillRect(hx0 - hr, hy0 - hr, hr * 2, hr * 2);
      hx.save(); hx.translate(hx0, hy0); hx.rotate(ang); hx.fillStyle = 'rgba(255,255,255,.07)'; for (let j = -3; j <= 3; j++) hx.fillRect(-hr * 0.5, j * hr * 0.26, hr, hr * 0.08); hx.restore();
      const ci = Math.min(39, Math.floor(u * 40)) + Math.min(39, Math.floor(v * 40)) * 40; if (!c.cells[ci]) { c.cells[ci] = 1; c.pct = Math.round(c.cells.reduce((a, b) => a + b, 0) / 16); }
    }
    c.last = [X, Y]; G3.paintDirty('hl-sun');
    snd.rustle(Math.min(1, d / 25));
  },
});
function coverPct(cv) { // 드러난 비율
  try { const m = cv.getContext('2d'), w = cv.width, h = cv.height, d = m.getImageData(0, 0, w, h).data; let o = 0, n = 0; const st = Math.max(1, Math.floor(w / 40)); for (let y = 0; y < h; y += st) for (let x = 0; x < w; x += st) { n++; if (d[(y * w + x) * 4 + 3] < 128) o++; } return Math.round((o / n) * 100); } catch (e) { return 0; }
}

// ── 6. 나만의 리듬 — 주황 결 → 분홍 꽃줄기: 박자에 맞춰 두드리면 결이 울리고, 일정하면 그림이 춤춤
def({
  k: 'rhythm', works: ['hl-amber', 'hl-pink'], title: '나만의 리듬',
  story: ['음악에서 시작한 작가.', '바람과 꽃의 풍경을 리듬과 허밍에 빗대어, 손으로 자유롭게 그립니다.'],
  hint: '박자에 맞춰 톡톡 두드려 보세요 · 일정하면 그림이 춤춰요', hintPc: '클릭이나 스페이스바로 박자를 두드려 보세요',
  setup(c) { c.taps = []; c.bands = []; c.pulse = 0; c.bpm = 0; c.auto = 0; c.next = 0; c.bur = []; c.done = false; sensor.onShake(() => { if (c.play && cur === c) this.tap(c); }); },
  tap(c, px, py, auto) {
    const now = c.t; c.pulse = 1; snd.beat(auto ? 0.7 : 1); sensor.vibrate(10);
    c.lb = c.lb || [0, 0, 0]; c.lb[(c.ti = (c.ti || 0) + 1) % 3] = 1; // 박자마다 꽃 → 잎 → 바탕 겹이 차례로 튐
    const r = c.r || { x: 0, y: 0, w: c.W, h: c.H };
    c.bands.push({ y: py != null ? py : r.y + rnd(r.h), t: 0, life: 1.1 });
    const id = c.p > 0.64 ? 'hl-pink' : 'hl-amber';
    for (let i = 0; i < 18; i++) c.bur.push({ x: px != null ? px : r.x + rnd(r.w), y: py != null ? py : r.y + rnd(r.h * 0.6), vx: rnd(-120, 120), vy: rnd(-160, -20), s: rnd(2, 5), col: pal(id), t: 0, life: rnd(0.8, 1.6) });
    if (auto) return;
    c.taps.push(now); if (c.taps.length > 6) c.taps.shift();
    if (c.taps.length >= 5) {
      const iv = []; for (let i = 1; i < c.taps.length; i++) iv.push(c.taps[i] - c.taps[i - 1]);
      const mean = iv.reduce((a, b) => a + b, 0) / iv.length, sd = Math.sqrt(iv.reduce((a, b) => a + (b - mean) ** 2, 0) / iv.length);
      if (sd / mean < 0.14 && mean > 0.28 && mean < 1.3) { c.bpm = Math.round(60 / mean); c.auto = 8; c.next = now + mean; c.iv = mean; if (!c.done) { c.done = true; snd.chime(74); } }
    }
  },
  frame(c, dt) {
    const x = c.x, a = img('hl-amber'), b = img('hl-pink'), mix = smooth(0.58, 0.7, c.p);
    const box = artBox(c), ra = fit(a, box), rb = fit(b, box); c.r = mix < 0.5 ? ra : rb;
    if (c.auto > 0 && c.t >= c.next) { c.auto--; c.next += c.iv; this.tap(c, null, null, true); }
    c.pulse *= Math.pow(0.02, dt);
    const s = 1 + c.pulse * 0.014, sc = (r) => ({ x: r.x - (r.w * (s - 1)) / 2, y: r.y - (r.h * (s - 1)) / 2, w: r.w * s, h: r.h * s });
    const lb = (c.lb = (c.lb || [0, 0, 0]).map((v) => v * Math.pow(0.015, dt)));
    art(c, 'hl-amber', ra, 1 - mix, { scale: s, wave: c.pulse * 0.6, beat: lb, sep: 0.1 }); art(c, 'hl-pink', rb, mix, { scale: s, wind: Math.sin(c.t * 6) * c.pulse * 1.2, beat: lb, sep: 0.1 });
    x.save(); x.globalCompositeOperation = 'lighter';
    particles(x, c.bands, dt, (p) => { const k = p.t / p.life, w = c.r.w * Math.min(1, k * 2.2); const g = x.createLinearGradient(0, p.y - 10, 0, p.y + 10); g.addColorStop(0, 'rgba(255,240,210,0)'); g.addColorStop(0.5, `rgba(255,240,210,${0.5 * (1 - k)})`); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(c.r.x + (c.r.w - w) / 2, p.y - 10, w, 20); });
    particles(x, c.bur, dt, (p) => { p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = 1 - p.t / p.life; x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.283); x.fill(); });
    x.restore(); x.globalAlpha = 1;
    meter(c, c.bpm ? `리듬을 찾았어요 · ${c.bpm} BPM${c.auto > 0 ? ' · 그림이 춤추는 중' : ''}` : `두드린 박자 ${c.taps.length} · 고르게 다섯 번`);
  },
  up(c, px, py) { if (c.r && inR(c.r, px, py, 20) && !c._dragged) this.tap(c, px, py); c._dragged = false; },
  move(c, px, py, d) { if (d > 12) c._dragged = true; },
  key(c, e) { if (e.code === 'Space') { e.preventDefault(); this.tap(c); } },
});

// ── 7. 꽃은 항상 그 자리에 — 파란 물결 → 화분의 꽃: 흔들어도 꽃은 그 자리에 / 한 줄 적으면 꽃 한 송이
const PLANTED = [];
def({
  k: 'always', works: ['hl-blue', 'hl-vase'], title: '꽃은 항상 그 자리에', len: 380,
  story: ['작가의 아버지는 친구들보다 꽃을 더 좋아하셨습니다.', '“아빠, 꽃이 왜 좋아?”<br>“꽃은 항상 그 자리에 있잖아.”', '변하는 것투성이인 세상에 변하지 않는 것도 있다는, 든든하고 친절한 대답이었습니다.'],
  story2: ['풍경에 빠져 화사한 천국을 그려, 꽃을 사랑한 아버지에게 보여 주고 싶었습니다.', '아버지는 그 그림을 보지 못하고 떠나셨고, 작가는 한동안 풍경을 그리지 않았습니다. 지금에서야, 다시 풍경이 그리고 싶어졌습니다.'],
  hint: '흔들어 보세요. 물결은 출렁여도 꽃은 그 자리에 있어요', hintPc: '그림 위를 이리저리 끌어 보세요. 물결은 출렁여도 꽃은 그 자리에',
  hint2: '당신에게 항상 그 자리에 있는 것은 무엇인가요?',
  ui: () => `<form class="hl-plant" hidden><input maxlength="20" placeholder="예: 엄마의 목소리" aria-label="항상 그 자리에 있는 것"><button class="hl-btn">꽃 심기</button></form>`,
  setup(c) {
    c.wave = 0; c.flw = [];
    sensor.onShake((v) => { if (c.play && cur === c) c.wave = Math.min(1.6, c.wave + 0.6 + v); });
    const f = c.ui.querySelector('form');
    f.addEventListener('submit', (e) => { e.preventDefault(); const i = f.querySelector('input'), v = i.value.trim(); if (!v) return; i.value = ''; i.blur(); this.plant(c, v); });
  },
  plant(c, text) {
    PLANTED.push(text); if (PLANTED.length > 6) PLANTED.shift();
    c.flw.push({ text, u: 0.12 + ((c.flw.length * 0.37) % 0.76), t: 0, col: ['#e8304a', '#f05a78', '#ff8aa0', '#d81e3c'][c.flw.length % 4] });
    if (c.flw.length > 6) c.flw.shift();
    snd.bloom(); sensor.vibrate(15); c.pop = 1;
  },
  frame(c, dt) {
    const x = c.x, a = img('hl-blue'), b = img('hl-vase'), mix = smooth(0.5, 0.6, c.p);
    const box = artBox(c), ra = fit(a, box), rb = fit(b, box); c.r = mix < 0.5 ? ra : rb;
    // 2부 글·입력칸
    const two = c.p > 0.55; if (two !== c._two) { c._two = two; c.ui.querySelector('form').hidden = !two; c.el.querySelector('.hl-hint').textContent = two ? this.hint2 : PC ? this.hintPc : this.hint; c.el.classList.toggle('two', two); }
    if (c.play && !PC) c.wave = Math.min(1.6, c.wave + Math.abs(sensor.tiltX - (c._tx ?? sensor.tiltX)) * 3); c._tx = sensor.tiltX;
    c.wave *= Math.pow(0.35, dt);
    const t = c.t, wv = c.wave;
    if (G3.G.ok) art(c, 'hl-blue', ra, 1 - mix, { wave: wv * 1.4, lwave: [0, 0.9, 1.7], sep: [0.16 + Math.min(0.3, wv * 0.2), 0.07, 0.03], push: null }); // 물 겹만 출렁, 꽃 겹은 그 자리에(손끝에도 들리지 않음)
    else if (mix < 1) { shadowFrame(x, c.r); x.globalAlpha = c.artA * (1 - mix); drawStrips(x, a, ra, (f) => (f < 0.42 ? 0 : wv * 9 * Math.sin(f * 22 - t * 5) * smooth(0.42, 0.6, f)), 36); x.globalAlpha = 1; }
    c.pop = (c.pop || 0) * Math.pow(0.3, dt);
    art(c, 'hl-vase', rb, mix, { sep: [0.1 + c.pop * 0.6, 0.07, 0.03], beat: [c.pop * 0.5, 0, 0] }); // 꽃을 심으면 화분의 꽃 겹이 한 번 피어오름
    if (mix < 0.5 && c.play && wv > 0.3) { x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 13px Pretendard, sans-serif'; x.textAlign = 'center'; x.globalAlpha = Math.min(1, wv); x.fillText('꽃은 그대로예요', ra.x + ra.w / 2, ra.y + ra.h * 0.2); x.globalAlpha = 1; }
    // 심은 꽃
    if (mix > 0.5) c.flw.forEach((f) => {
      f.t += dt; const g = smooth(0, 1.2, f.t), bx = rb.x + rb.w * f.u, by = rb.y + rb.h * 0.97, top = by - rb.h * (0.16 + 0.05 * Math.sin(f.u * 9)) * g;
      x.strokeStyle = '#3e8f6a'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + 6, (by + top) / 2, bx + Math.sin(t * 1.4 + f.u * 5) * 3, top); x.stroke();
      const hx = bx + Math.sin(t * 1.4 + f.u * 5) * 3; x.fillStyle = f.col; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(hx + Math.cos(i) * 5 * g, top + Math.sin(i) * 5 * g, 5 * g, 0, 6.283); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.92)'; x.font = '500 11px Pretendard, sans-serif'; x.textAlign = 'center'; x.globalAlpha = smooth(0.8, 1.6, f.t); x.fillText(f.text, hx, top - 12); x.globalAlpha = 1;
    });
    meter(c, mix < 0.5 ? (wv > 0.2 ? '물결이 출렁여요. 꽃은 그 자리에' : '흔들어 보세요') : c.flw.length ? `심은 꽃 ${c.flw.length}송이 · 이 화면에만 남아요` : '적은 한 줄은 이 기기 밖으로 나가지 않아요');
  },
  move(c, px, py, d) { if (c.p <= 0.5) c.wave = Math.min(1.6, c.wave + d / 200); },
});

// ── 8. 보통의 포착 — 옅은 꽃밭: 3초 가만히 있으면 안개가 걷히고 '오늘'이 찍힘
def({
  k: 'ordinary', works: ['hl-pale'], title: '보통의 포착',
  story: ['바쁘고 화려해 보이는 쇼윈도 라이프 시대, 보통의 하루에 감사했던 적은 언제였을까요.', '작가의 풍경은 가장 아름다운 순간이 아니라, 가장 평범한 순간의 포착입니다.'],
  hint: '휴대폰을 3초 동안 가만히 들고 있으면 오늘이 찍혀요', hintPc: '3초 동안 마우스를 멈추면 오늘이 찍혀요',
  ui: () => `<button class="hl-btn line" data-act="shot">바로 찍기</button>`,
  setup(c) { c.still = 0; c.shots = []; c.flash = 0; c.lastMove = 0; c.cool = 0; },
  act(c, a) { if (a === 'shot') this.shot(c); },
  shot(c) {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    c.shots.push(`${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${d.getHours() < 12 ? '오전' : '오후'} ${((d.getHours() + 11) % 12) + 1}:${p(d.getMinutes())}:${p(d.getSeconds())}`);
    c.flash = 1; c.still = 0; c.cool = 2.5; snd.shutter(); sensor.vibrate([10, 40, 10]);
  },
  frame(c, dt) {
    const x = c.x, im = img('hl-pale'), r = fit(im, artBox(c)); c.r = r;
    const mot = PC ? (c.t - c.lastMove < 0.15 ? 1 : 0) : sensor.shake * 4 + Math.abs(sensor.tiltX - (c._tx ?? 0)) * 30 + Math.abs(sensor.tiltY - (c._ty ?? 0)) * 30;
    c._tx = sensor.tiltX; c._ty = sensor.tiltY;
    c.cool = Math.max(0, c.cool - dt);
    if (c.play && !c.cool) { c.still = mot > 0.35 ? Math.max(0, c.still - dt * 2) : c.still + dt / 3; if (c.still >= 1) this.shot(c); }
    const blur = c.play && !c.cool ? 1 - c.still : 0; // 움직이면 소스가 흩어지고, 가만히 있으면 하나로 모여 찍힘
    art(c, 'hl-pale', r, 1, { tk: c.play ? 0.4 : 1, sep: 0.04 + blur * 0.5, scat: blur * 0.3 });
    // 안개
    const mist = c.play ? (1 - c.still) * 0.55 * (c.cool ? 0 : 1) : 0.3;
    if (mist > 0.01) { x.fillStyle = `rgba(230,232,236,${mist})`; x.fillRect(r.x, r.y, r.w, r.h); }
    // 찍힌 테두리
    if (c.shots.length) {
      const k = Math.min(1, (2.5 - c.cool) / 0.6); x.strokeStyle = `rgba(255,255,255,${c.cool ? k : 0.9})`; x.lineWidth = Math.max(8, r.w * 0.03); x.strokeRect(r.x - x.lineWidth / 2, r.y - x.lineWidth / 2, r.w + x.lineWidth, r.h + x.lineWidth);
      x.fillStyle = '#fff'; x.fillRect(r.x - x.lineWidth, r.y + r.h, r.w + x.lineWidth * 2, 30);
      x.fillStyle = '#222'; x.font = '500 12px Pretendard, sans-serif'; x.textAlign = 'center'; x.fillText(`${c.shots[c.shots.length - 1]} · 보통의 오늘`, r.x + r.w / 2, r.y + r.h + 20);
    }
    // 가만히 고리
    if (c.play && !c.cool && c.still > 0.02) { x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3; x.beginPath(); x.arc(r.x + r.w / 2, r.y + r.h / 2, 28, -1.57, -1.57 + c.still * 6.283); x.stroke(); }
    if (c.flash > 0) { x.fillStyle = `rgba(255,255,255,${c.flash})`; x.fillRect(0, 0, c.W, c.H); c.flash = Math.max(0, c.flash - dt * 3); }
    meter(c, c.shots.length ? `찍은 오늘 ${c.shots.length}장 · 무탈한 오늘` : '가만히… 안개가 걷히면 찍혀요');
  },
  hover(c) { c.lastMove = c.t; },
  move(c) { c.lastMove = c.t; },
});

// ── 9. 허밍 편지 — #03: 흥얼거리면 높낮이대로 흰 선이 다섯 줄 써짐(손가락으로도)
const LETTER = { rows: [], done: false };
def({
  k: 'letter', works: ['hl-03'], title: '허밍 편지', len: 360,
  story: ['그림 위를 지나는 가는 흰 선은 허밍으로 쓴 편지입니다.', '말이 되기 전의 흥얼거림, 바람에 흔들리는 기억을 손끝으로 받아 적습니다.'],
  hint: '흥얼거리면 높낮이대로 편지가 써져요 · 손가락으로 줄을 따라 그어도 돼요', hintPc: '흥얼거리면 높낮이대로 편지가 써져요 · 마우스로 줄을 따라 그어도 돼요',
  ui: () => `<button class="hl-btn" data-act="mic" hidden>허밍 켜기 (마이크)</button><button class="hl-btn" data-act="save" hidden>편지 간직하기</button><button class="hl-btn line" data-act="again" hidden>다시 쓰기</button>`,
  setup(c) { this.reset(c); },
  reset(c) { LETTER.rows = [[]]; LETTER.done = false; c.pen = 0; c.lift = true; if (c.ui) { c.ui.querySelector('[data-act=save]').hidden = true; c.ui.querySelector('[data-act=again]').hidden = true; } },
  act(c, a) {
    if (a === 'mic') micOn();
    if (a === 'save') saveLetter(); if (a === 'again') this.reset(c);
  },
  rowY(c, i) { const r = c.r; return r.y + r.h * (0.16 + i * 0.17); },
  frame(c, dt) {
    const x = c.x, im = img('hl-03'), r = fit(im, artBox(c)); c.r = r;
    c.ui.querySelector('[data-act=mic]').hidden = (voice.on && voice.ready) || !c.play;
    c.liftT = LETTER.done ? 1 : voice.on ? Math.min(0.6, voice.level * 1.2) : 0; c.liftV = (c.liftV || 0) + (c.liftT - (c.liftV || 0)) * Math.min(1, dt * 3);
    const lv = voice.on ? voice.level : 0;
    art(c, 'hl-03', r, 1, { dim2: LETTER.done ? 1 : 0.55, lift: c.liftV, lineA: 1, sep: [0.08 + lv * 0.5 + (LETTER.done ? 0.2 : 0), 0.05 + lv * 0.18, 0.03], beat: [voice.voiced ? voice.note * 0.25 : 0, 0, 0] }); // 허밍 크기만큼 꽃 겹이 떠오르고, 높낮이에 따라 떨림
    const rh = r.h * 0.12;
    if (!LETTER.done) { // 줄 안내
      x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 1; x.setLineDash([3, 6]);
      for (let i = LETTER.rows.length - 1; i < 5; i++) { const y = this.rowY(c, i); x.beginPath(); x.moveTo(r.x + 8, y); x.lineTo(r.x + r.w - 8, y); x.stroke(); }
      x.setLineDash([]);
    }
    // 허밍으로 쓰기
    if (c.play && !LETTER.done && voice.on) {
      if (voice.voiced || voice.level > 0.14) {
        const i = LETTER.rows.length - 1, y = this.rowY(c, i) - (voice.note - 0.5) * rh * 1.6 + Math.sin(c.t * 23) * 2 * voice.level;
        c.pen += dt / 6; if (c.lift) LETTER.rows[i].push(null); LETTER.rows[i].push([c.pen, (y - r.y) / r.h, 1 + voice.level * 3]); c.lift = false;
        snd.pen(voice.level);
        if (c.pen >= 1) this.nextRow(c);
      } else { c.lift = true; snd.pen(0); }
    }
    // 선 그리기
    x.save(); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.shadowColor = 'rgba(255,255,255,.6)'; x.shadowBlur = 6;
    LETTER.rows.forEach((row) => { let prev = null; row.forEach((p) => { if (!p) { prev = null; return; } if (prev) { x.lineWidth = p[2]; x.beginPath(); x.moveTo(r.x + 8 + prev[0] * (r.w - 16), r.y + prev[1] * r.h); x.lineTo(r.x + 8 + p[0] * (r.w - 16), r.y + p[1] * r.h); x.stroke(); } prev = p; }); });
    if (!LETTER.done && c.play) { const i = LETTER.rows.length - 1, px = r.x + 8 + c.pen * (r.w - 16), py = this.rowY(c, i); x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 3 + (voice.on ? voice.level * 4 : 0), 0, 6.283); x.fill(); }
    x.restore();
    meter(c, LETTER.done ? '나의 허밍 편지가 완성됐어요' : `${LETTER.rows.length}번째 줄 · ${Math.round(c.pen * 100)}%${voice.on && voice.ready ? (voice.voiced ? ' · 흥얼거리는 중' : ' · 듣는 중') : ' · 마이크 꺼짐'} · 소리는 녹음하지 않아요`);
  },
  nextRow(c) {
    c.pen = 0; c.lift = true; snd.chime(72 + LETTER.rows.length * 2, 0.6);
    if (LETTER.rows.length >= 5) { LETTER.done = true; snd.bloom(true); c.ui.querySelector('[data-act=save]').hidden = false; c.ui.querySelector('[data-act=again]').hidden = false; return; }
    LETTER.rows.push([]);
  },
  down(c, px, py) { c.finger = c.r && inR(c.r, px, py); c.lift = true; },
  move(c, px, py) {
    if (!c.finger || LETTER.done || !c.play) return;
    const r = c.r, i = LETTER.rows.length - 1, ry = this.rowY(c, i), rh = r.h * 0.12;
    const u = clamp((px - r.x - 8) / (r.w - 16)); if (u < c.pen - 0.02) return;
    c.pen = Math.max(c.pen, u);
    if (c.lift) LETTER.rows[i].push(null); LETTER.rows[i].push([c.pen, (clamp(py, ry - rh, ry + rh) - r.y) / r.h, 1.6]); c.lift = false;
    snd.pen(0.5); if (c.pen >= 0.995) this.nextRow(c);
  },
  up(c) { c.finger = false; c.lift = true; snd.pen(0); },
});
function saveLetter() { // 작품 그림은 넣지 않고, 내가 쓴 선과 날짜만
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const x = cv.getContext('2d');
  x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '300 64px "Noto Serif KR", serif'; x.fillText('Humming Letter', 540, 170);
  x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = 'rgba(255,255,255,.5)'; x.shadowBlur = 8;
  const L = 120, Wd = 840, T = 300, Hh = 900;
  LETTER.rows.forEach((row) => { let prev = null; row.forEach((p) => { if (!p) { prev = null; return; } if (prev) { x.lineWidth = p[2] * 2.2; x.beginPath(); x.moveTo(L + prev[0] * Wd, T + (prev[1] - 0.08) * Hh); x.lineTo(L + p[0] * Wd, T + (p[1] - 0.08) * Hh); x.stroke(); } prev = p; }); });
  x.shadowBlur = 0; const d = new Date();
  x.font = '400 30px Pretendard, sans-serif'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillText(d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }), 540, 1180);
  x.font = '400 24px Pretendard, sans-serif'; x.fillStyle = 'rgba(255,255,255,.5)'; x.fillText('ARTMOS · 권지안 《Humming Letter》 전시에서 쓴 나의 허밍 편지', 540, 1240);
  cv.toBlob(async (b) => {
    const f = new File([b], 'humming-letter.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: '나의 허밍 편지' }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'humming-letter.png'; document.body.appendChild(a); a.click(); a.remove();
    toast('편지를 저장했어요');
  }, 'image/png');
}

// ── 10. 꽃밭 위에 허밍 — 모든 감각: 허밍·기울이기·흔들기·두드리기·문지르기가 꽃이 되고, 다 차면 만개
def({
  k: 'finale', works: ['hl-tide'], title: '꽃밭 위에 허밍', len: 380,
  story: ['‘꽃밭 위에 허밍’을 경쾌하게.', '움츠러들었던 모두의 마음이 힘차게 피어오르는, 충만한 춤.'],
  hint: '허밍해 보세요 · 낮은 음은 파랑·보라 꽃, 높은 음은 노랑 꽃이 그림 속에서 피어나요 · 꽃을 눌러도 돼요', hintPc: '허밍해 보세요 · 음 높이에 맞는 색의 꽃이 그림 속에서 피어나요 · 꽃을 눌러도 돼요',
  setup(c) { c.E = 0; c.full = 0; c.note = -1; sensor.onShake(() => { if (c.play && cur === c) this.bloomRandom(c, 10); }); },
  order(c) { // 꽃을 색으로 줄 세움: 낮은 음 = 파랑·보라 → 분홍·빨강 → 노랑 → 초록 = 높은 음
    if (c.ord) return c.ord; const L = G3.pieceList('hl-tide'); if (!L.length) return null;
    const key = (p) => (p.hue - 200 + 360) % 360, S = L.slice().sort((a, b) => key(a) - key(b));
    c.ord = { list: S, rank: {} }; S.forEach((p, k) => (c.ord.rank[p.i] = S.length > 1 ? k / (S.length - 1) : 0.5)); return c.ord;
  },
  bloomAt(c, rk, amt, w) { const O = this.order(c); if (!O) return 0; let n = 0; O.list.forEach((p) => { if (Math.abs(O.rank[p.i] - rk) < w) { const q = piece('hl-tide', p.i); q.mode = 'bloom'; q.b = Math.min(1, q.b + amt); n++; } }); return n; },
  bloomRandom(c, n) { const O = this.order(c); if (!O) return; for (let k = 0; k < n; k++) { const p = O.list[Math.floor(Math.random() * O.list.length)], q = piece('hl-tide', p.i); q.mode = 'bloom'; q.b = Math.min(1, q.b + 0.5); } snd.bloom(); },
  frame(c, dt) {
    const x = c.x, im = img('hl-tide'), box = artBox(c), r = fit(im, box); c.r = r;
    // 둘레를 도는 작품들
    const thumbs = WORKS.filter((w) => w.id !== 'hl-tide');
    const R = Math.min(c.W, c.H) * (0.36 + c.full * 0.12), cx = c.W / 2, cy = r.y + r.h / 2;
    thumbs.forEach((w, i) => {
      const t = img(w.id, true); if (!t._ok) return;
      const a = (i / thumbs.length) * 6.283 + c.t * 0.08, s = Math.min(c.W, c.H) * (0.1 + c.full * 0.05);
      const fr = fit(t, { x: cx + Math.cos(a) * R * 1.15 - s / 2, y: cy + Math.sin(a) * R * 0.9 - s / 2, w: s, h: s });
      const al = 0.25 + c.E * 0.4 + c.full * 0.35;
      if (G3.G.ok) { if (!G3.show(w.id, { x: fr.x, y: fr.y + (c.top || 0), w: fr.w, h: fr.h }, { small: true, a: al, dim: c.artA, z: -0.6 + Math.sin(a) * 0.5 + c.full * 0.6, ry: Math.cos(a) * 0.5 + c.t * 0.2, tx: TX, ty: TY })) {} }
      else { x.globalAlpha = al * c.artA; x.drawImage(t, fr.x, fr.y, fr.w, fr.h); }
    });
    x.globalAlpha = 1;
    const E = c.E, scat = c.full ? 0.95 * Math.sin(Math.min(1, c.full) * Math.PI) + 0.18 * c.full * (0.5 + 0.5 * Math.sin(c.t * 1.2)) : 0; // 만개 때 소스가 모두 흩어졌다가 다시 모여 숨 쉼
    art(c, 'hl-tide', r, 1, { wave: Math.min(0.8, E * 0.4 + (voice.on ? voice.level : 0)), scale: 1 + c.full * 0.04, sep: [0.1 + E * 0.6, 0.08 + E * 0.38, 0.04 + E * 0.18], scat, beat: [E * 0.2 * (0.5 + 0.5 * Math.sin(c.t * 5)), 0, 0] });
    // 허밍 → 그 높이의 색을 가진 그림 속 꽃들이 피어남(낮은 음 = 파랑·보라 꽃, 높은 음 = 노랑·초록 쪽)
    const O = this.order(c);
    if (c.play && O) {
      if (voice.on && voice.voiced) { c.note = voice.note; if (this.bloomAt(c, voice.note, dt * (0.9 + voice.level * 1.6), 0.1) && (c._nt = (c._nt || 0) + dt) > 0.35) { c._nt = 0; snd.note(voice.note, 0.7); } }
      if (!PC) { const tv = Math.abs(sensor.tiltX - (c._tx ?? sensor.tiltX)) + Math.abs(sensor.tiltY - (c._ty ?? sensor.tiltY)); c._tx = sensor.tiltX; c._ty = sensor.tiltY; if (tv > 0.04 && Math.random() < tv * 4) this.bloomRandom(c, 1); }
      if (!c.full) for (const k in PK['hl-tide'] || {}) { const q = PK['hl-tide'][k]; if (q.mode === 'bloom') q.b = Math.max(0, q.b - dt * 0.035); } // 오래 두면 조금씩 오므라듦
      else for (const k in PK['hl-tide'] || {}) { const q = PK['hl-tide'][k]; q.b = Math.min(1, q.b + dt); }
      const m = PK['hl-tide'] || {}; let sum = 0; for (const k in m) sum += m[k].b > 0.55 ? 1 : m[k].b; if (!c.full) c.E = clamp(sum / (O.list.length * 0.7));
    }
    stepPieces('hl-tide', dt);
    // 음 높이 띠: 그림 속 꽃 색을 낮은 음(아래)→높은 음(위)으로 늘어놓고, 지금 허밍 자리를 표시
    if (O && c.play) {
      const bw = 6, bx = Math.min(c.W - 14, r.x + r.w + 12), bh = r.h * 0.8, by = r.y + r.h * 0.1;
      O.list.forEach((p, k) => { const y0 = by + bh - ((k + 1) / O.list.length) * bh; x.fillStyle = `rgb(${p.rgb.map((v) => Math.round(v * 255)).join(',')})`; x.fillRect(bx, y0, bw, bh / O.list.length + 0.5); });
      if (c.note >= 0) { const yy = by + bh - c.note * bh; x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(bx - 6, yy); x.lineTo(bx + bw + 6, yy); x.stroke(); }
      x.font = '500 10px Pretendard, sans-serif'; x.fillStyle = 'rgba(255,255,255,.55)'; x.textAlign = 'center'; x.fillText('높게', bx + bw / 2, by - 6); x.fillText('낮게', bx + bw / 2, by + bh + 12);
    }
    // 앞에서 남긴 것들: 심은 꽃 이름·허밍 편지 선
    if (c.E > 0.3 || c.full) {
      x.font = '500 12px Pretendard, sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.8)';
      PLANTED.forEach((s, i) => { const yy = r.y + r.h + 18 - ((c.t * 14 + i * 40) % (r.h + 40)); x.globalAlpha = 0.7 * Math.min(1, c.E * 2); x.fillText(s, r.x + r.w * (0.15 + (i * 0.23) % 0.7), yy); });
      x.globalAlpha = 1;
      if (LETTER.rows.length && LETTER.rows[0].length) { x.save(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; LETTER.rows.forEach((row) => { let pr = null; row.forEach((p) => { if (!p) { pr = null; return; } if (pr) { x.beginPath(); x.moveTo(r.x + pr[0] * r.w, r.y + pr[1] * r.h); x.lineTo(r.x + p[0] * r.w, r.y + p[1] * r.h); x.stroke(); } pr = p; }); }); x.restore(); }
    }
    if (!c.full && c.E >= 1) { c.full = 0.001; snd.bloom(true); sensor.vibrate([30, 60, 30, 60, 80]); }
    if (c.full) c.full = Math.min(1, c.full + dt / 2);
    // 진행 고리
    const rad = 22, gx = c.W / 2, gy = r.y + r.h + 30;
    x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 3; x.beginPath(); x.arc(gx, gy, rad, 0, 6.283); x.stroke();
    x.strokeStyle = '#fff'; x.beginPath(); x.arc(gx, gy, rad, -1.57, -1.57 + c.E * 6.283); x.stroke();
    snd.wind(c.play ? Math.min(0.5, (voice.on ? voice.level : 0) + c.E * 0.1) : 0);
    meter(c, c.full ? '만개했어요. 꽃밭 위에 허밍' : `피어난 꽃 ${Math.round(c.E * 100)}%`);
  },
  down(c, px, py) { // 꽃을 누르면 그 꽃과 같은 색 꽃들이 함께 피어남
    const O = this.order(c); if (!O || !c.r) return; const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt('hl-tide', u, v);
    if (i && O.rank[i] != null) { c.note = O.rank[i]; this.bloomAt(c, O.rank[i], 0.7, 0.05); snd.note(O.rank[i]); } else this.bloomRandom(c, 3);
    sensor.vibrate(8);
  },
  move(c, px, py, d) { if (d < 3 || !c.r) return; const O = this.order(c); const [u, v] = uvOf(c.r, px, py), i = G3.pieceAt('hl-tide', u, v); if (O && i && O.rank[i] != null) { c.note = O.rank[i]; this.bloomAt(c, O.rank[i], d / 160, 0.02); } },
  key(c, e) { if (e.code === 'Space') { e.preventDefault(); this.bloomRandom(c, 6); snd.beat(0.6); } },
});

// ── 화면 만들기
const main = $('#hl');
function meter(c, s) { if (c._m !== s) { c._m = s; c.meterEl.textContent = s; } }
let toastT = 0; function toast(s) { const t = $('#hl-toast'); t.textContent = s; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600); }

CH.forEach((d, i) => {
  const sec = document.createElement('section'); sec.className = 'hl-ch'; sec.dataset.k = d.k; sec.style.setProperty('--len', d.len + 'svh');
  sec.innerHTML = `<div class="hl-stk">
    <canvas class="hl-cv" aria-hidden="true"></canvas>
    <p class="hl-cap"><b>${String(i + 1).padStart(2, '0')}</b> ${esc(d.title)}</p>
    <div class="hl-story">${d.story.map((s) => `<p>${s}</p>`).join('')}</div>
    ${d.story2 ? `<div class="hl-story hl-story2">${d.story2.map((s) => `<p>${s}</p>`).join('')}</div>` : ''}
    <div class="hl-low"><p class="hl-hint">${esc(PC ? d.hintPc : d.hint)}</p><p class="hl-meter"></p><div class="hl-ui">${d.ui ? d.ui() : ''}</div></div>
  </div>`;
  main.appendChild(sec);
  const c = Object.assign(Object.create(d), { el: sec, stk: sec.querySelector('.hl-stk'), cv: sec.querySelector('canvas'), meterEl: sec.querySelector('.hl-meter'), ui: sec.querySelector('.hl-ui'), t: 0, p: 0, play: false, artA: 0.35 });
  c.x = c.cv.getContext('2d');
  d.setup && d.setup.call(d, c);
  d._c = c;
  c.ui.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b && d.act) d.act.call(d, c, b.dataset.act); });
  bindPointer(c, d);
});
main.insertAdjacentHTML('beforeend', worksHTML());

function bindPointer(c, d) {
  const cv = c.cv; let last = null;
  const pos = (e) => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  // 작품 위에서 시작한 터치만 스크롤 대신 체험 (그 밖은 그대로 스크롤)
  cv.addEventListener('touchstart', (e) => { if (!c.play || !d.grab || !c.r) return; const t = e.touches[0], b = cv.getBoundingClientRect(); if (inR(c.r, t.clientX - b.left, t.clientY - b.top)) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', (e) => { if (!c.play) return; first(); const [x, y] = pos(e); last = [x, y]; c.ptr = { x, y, down: true }; try { cv.setPointerCapture(e.pointerId); } catch (er) {} d.down && d.down.call(d, c, x, y); });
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
    <p class="hl-credit">© 권지안. 작품 이미지는 작가의 허락을 받아 사용했습니다.<br>화면 속 빛·물결·선·안개, 작품 속 꽃·잎·물을 나눠 띄운 층, 한 송이씩 떼어 낸 꽃, 손가락으로 그린 물감은 이 화면에만 그려지는 효과이며 작품의 실제 모습이 아닙니다.<br>마이크·센서는 이 기기 안에서만 쓰고 녹음·저장·전송하지 않습니다.<br>기획 ARTMOS · VALIX LAB</p>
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
  document.body.classList.add('in');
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
let cur = null, vh = innerHeight, vw = innerWidth, lastT = performance.now();
const DPR = Math.min(devicePixelRatio || 1, 2); // 휴대폰도 2배(2026-12-02 소유자: 화질)
function sizeAll() {
  readSat(); vw = innerWidth; vh = innerHeight;
  CH.forEach((d) => { const c = d._c, w = c.cv.clientWidth || vw, h = c.cv.clientHeight || vh; c.W = w; c.H = h; c.cv.width = Math.round(w * DPR); c.cv.height = Math.round(h * DPR); });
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
  if (G3.G.ok) { G3.begin(now / 1000); G3.setLight(TX, TY, cur && cur.k === 'finale' ? cur.E || 0 : 0); }
  CH.forEach((d, i) => {
    const c = d._c, top = c.el.offsetTop, len = c.el.offsetHeight - vh;
    c.p = clamp((sy - top) / Math.max(1, len));
    const vis = sy + vh > top && sy < top + c.el.offsetHeight;
    if (sy + vh * 0.5 >= top && sy + vh * 0.5 < top + c.el.offsetHeight) best = c;
    if (!vis) { if (c.play) { c.play = false; c.up && c.up(c); } return; }
    // 다음 장 그림 미리 받기
    if (!c._pre) { c._pre = 1; d.works.forEach((id) => { img(id); G3.prefetch(id); }); (CH[i + 1] || { works: [] }).works.forEach((id) => { img(id); G3.prefetch(id); }); if (d.k === 'finale') WORKS.forEach((w) => G3.prefetch(w.id, true)); }
    c.t += dt; c.top = c.stk.getBoundingClientRect().top;
    { const pt = c.play && c.ptr && c.r && inR(c.r, c.ptr.x, c.ptr.y, 30) ? (c.ptr.down ? 1 : PC ? 0.45 : 0) : 0; c.ps = (c.ps || 0) + (pt - (c.ps || 0)) * Math.min(1, dt * (pt > (c.ps || 0) ? 6 : 2.5)); }
    c.sep0 = (c.sep0 || 0) + ((c.play ? 0.1 : 0) - (c.sep0 || 0)) * Math.min(1, dt * 2);
    const story = 1 - smooth(0.16, 0.3, c.p), story2 = d.story2 ? smooth(0.52, 0.58, c.p) * (1 - smooth(0.64, 0.7, c.p)) : 0;
    c.artA = 0.28 + 0.72 * (1 - Math.max(story, story2));
    c.play = entered && c.p > 0.24 && c.p < 0.985 && story2 < 0.5;
    c.el.style.setProperty('--story', story.toFixed(3)); c.el.style.setProperty('--story2', story2.toFixed(3));
    c.el.style.setProperty('--low', (c.play ? 1 : 0).toString());
    const x = c.x; x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, c.W, c.H);
    try { d.frame.call(d, c, dt); } catch (e) { if (!c._err) { c._err = 1; console.error(e); } }
    const veil = Math.max(1 - smooth(0.16, 0.3, c.p), story2) * 0.55; if (veil > 0.01) { x.fillStyle = `rgba(0,0,0,${veil})`; x.fillRect(0, 0, c.W, c.H); }
    const fade = smooth(0.93, 1, c.p) + (1 - smooth(0, 0.06, c.p)) * (i ? 1 : 0);
    if (fade > 0.01) { x.fillStyle = `rgba(0,0,0,${Math.min(1, fade)})`; x.fillRect(0, 0, c.W, c.H); }
  });
  if (best !== cur) { cur = best; if (cur) snd.chapter(cur.k); else snd.chapter('works'); if (!cur) snd.wind(0); micForChapter(); }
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
img('hl-01'); img('hl-monet');

if (location.hash === '#debug') window.__hl = { CH, voice, sensor, snd, LETTER, PLANTED, enter, cur: () => cur, G3, PK };
