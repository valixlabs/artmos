// c011 SHO 소리 — 음원 파일 없이 Web Audio로 합성. 2026-12-02 소유자: 장면에 맞게 잘 설계.
// 하나의 박자(84bpm, D 장조 오음계)를 모든 장이 같이 씀 → 장이 바뀌어도 음악이 끊기지 않고 악기만 바뀜.
//   0 세포: 몸속 같은 낮은 울림 + 물결 소리, 누르는 동안 심장 박동
//   1 TV의 몸: TV 웅웅거림·지지직, 첼로 저음, 같은 채널이 늘수록 신시사이저 아르페지오가 더해짐
//   2 빛의 신전: 성당 오르간(긴 잔향) + 날아가는 빠르기만큼 바람, 아치를 지날 때 종
//   3 꽃의 신경망: 이은 선마다 마림바 한 음이 박자에 들어감(이을수록 음악이 채워짐), 다 이으면 전부
//   4 명화의 숨: 현악 화음 — 깨어난 그림이 많을수록 밝아짐, 문지르는 붓 소리, 깨어나면 하프
//   5 오행: 金 맑은 종 · 土 낮은 북과 울림 · 陰陽 두 음이 맥놀이
//   6 해와 달: 밤(단조 화음·풀벌레) ↔ 낮(장조 화음·새소리)
//   7 유기체: 심장 박동 + 합창 같은 화음, 깨어난 세포 수만큼 음이 많아짐
// 2026-12-28 새 전시(js/sho.js)에서 걸음→바탕: 조각 0 · 꽃 3 · 그림 4 · 몸 1 · 공간 2 · 하루 8 · 우리 7 · 세계 9 · 하나 7 · 다시 조각 0
// snd.pulse() = 마지막 박에서 얼마나 지났는지(1→0) — 화면 반짝임을 박자에 맞춤.
const BPM = 84, STEP = 60 / BPM / 2; // 8분음표
const D3 = 146.83;
const PENTA = [0, 2, 4, 7, 9]; // D E F# A B
const note = (deg, oct = 0) => { const o = Math.floor(deg / 5), k = ((deg % 5) + 5) % 5; return D3 * Math.pow(2, (PENTA[k] + 12 * (o + oct)) / 12); };
const semi = (s) => D3 * Math.pow(2, s / 12);

let ctx = null, out = null, rev = null, dry = null, muted = false, noiseBuf = null;
let ch = 0, P = {}, step = 0, nextT = 0, timer = null, lastBeat = 0;
const beds = [];

function noise() { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(); return s; }
function g(v = 0) { const n = ctx.createGain(); n.gain.value = v; return n; }
function osc(type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); return o; }
function filt(type, f, q = 0.7) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function to(param, v, tc = 0.4) { param.setTargetAtTime(v, ctx.currentTime, tc); }
function lfo(f, depth, target) { const o = osc('sine', f), d = g(depth); o.connect(d); d.connect(target); return o; }
function irBuffer(sec) { const n = ctx.sampleRate * sec, b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const a = b.getChannelData(c); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } return b; }
// 한 번 울리는 소리: 덮개(envelope)
function hit(node, t, a, peak, d) { node.gain.setValueAtTime(0.0001, t); node.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); node.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function voice(type, f, t, a, peak, d, wet = 0.3, dest) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; const e = g(0); o.connect(e); route(e, wet, dest); hit(e, t, a, peak, d); o.start(t); o.stop(t + a + d + 0.05); return o; }
function route(node, wet, dest) { node.connect(dest || dry); if (wet > 0) { const s = g(wet); node.connect(s); s.connect(rev); } }

/* ---------- 악기 ---------- */
function marimba(f, t, v = 0.22, wet = 0.35) { voice('sine', f, t, 0.004, v, 0.9, wet); voice('sine', f * 4, t, 0.002, v * 0.25, 0.12, wet); voice('triangle', f * 2, t, 0.003, v * 0.15, 0.3, wet); }
function bell(f, t, v = 0.18, wet = 0.6) { // FM 종
  const c = ctx.createOscillator(), m = ctx.createOscillator(), mg = g(f * 2.2), e = g(0);
  c.frequency.value = f; m.frequency.value = f * 3.5; m.connect(mg); mg.connect(c.frequency); c.connect(e); route(e, wet);
  hit(e, t, 0.003, v, 2.4); mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.1, t + 1.5);
  c.start(t); m.start(t); c.stop(t + 2.6); m.stop(t + 2.6); }
function drum(t, v = 0.7, f0 = 120) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.22); const e = g(0); o.connect(e); route(e, 0.15); hit(e, t, 0.004, v, 0.42); o.start(t); o.stop(t + 0.5); }
function heart(t, v = 0.8) { drum(t, v, 95); drum(t + 0.2, v * 0.6, 80); }
function nburst(t, d, f, q, v, wet = 0.2, type = 'bandpass') { const s = ctx.createBufferSource(); s.buffer = noiseBuf; const b = filt(type, f, q), e = g(0); s.connect(b); b.connect(e); route(e, wet); hit(e, t, 0.005, v, d); s.start(t, Math.random()); s.stop(t + d + 0.05); }
function chirp(t, f1, f2, d, v) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); const e = g(0); o.connect(e); route(e, 0.4); hit(e, t, 0.005, v, d); o.start(t); o.stop(t + d + 0.05); }

/* ---------- 장마다 바탕 소리 ---------- */
function makeBeds() {
  // 0 세포: 몸속 울림 + 물결
  { const b = g(0); route(b, 0.4); const lo = osc('sine', 55), lo2 = osc('sine', 82.4); const lg = g(0.35), lg2 = g(0.12); lo.connect(lg); lo2.connect(lg2); lg.connect(b); lg2.connect(b);
    const n = noise(), f = filt('lowpass', 320, 2), ng = g(0.16); n.connect(f); f.connect(ng); ng.connect(b); lfo(0.22, 180, f.frequency); lfo(0.13, 0.06, ng.gain);
    beds[0] = { b, set: () => {} }; }
  // 1 TV: 웅웅 + 지지직 + 첼로
  { const b = g(0); route(b, 0.25); const hum = osc('sawtooth', 60), hb = filt('bandpass', 180, 6), hg = g(0.05); hum.connect(hb); hb.connect(hg); hg.connect(b);
    const n = noise(), nf = filt('highpass', 4200), ng = g(0.012); n.connect(nf); nf.connect(ng); ng.connect(b);
    const cello = g(0); [semi(-12), semi(-5)].forEach((f) => { const o = osc('sawtooth', f), lp = filt('lowpass', 650, 1.2); lfo(5.2, 2.5, o.detune); o.connect(lp); lp.connect(cello); });
    const cg = g(0.22); cello.connect(cg); cg.connect(b);
    beds[1] = { b, set: (p) => { to(cello.gain, 0.25 + 0.6 * (p.same || 0)); to(ng.gain, 0.008 + 0.02 * (1 - (p.same || 0))); } }; }
  // 2 신전: 오르간 + 바람
  { const b = g(0); route(b, 0.9); const org = g(0.0);
    [0, 7, 12, 16, 19].forEach((s, i) => { [1, 2, 3, 4].forEach((h, k) => { const o = osc('sine', semi(s - 12) * h); const og = g([0.06, 0.03, 0.018, 0.012][k] / (1 + i * 0.25)); o.connect(og); og.connect(org); }); });
    lfo(0.08, 0.05, org.gain); org.connect(b); const wind = noise(), wf = filt('bandpass', 400, 0.8), wg = g(0); wind.connect(wf); wf.connect(wg); wg.connect(b);
    beds[2] = { b, set: (p) => { to(org.gain, 0.55 + 0.45 * (p.arrived ? 1 : 0)); to(wg.gain, Math.min(0.5, (p.fly || 0) * 0.07)); to(wf.frequency, 300 + (p.fly || 0) * 160, 0.2); } }; }
  // 3 신경망: 맑은 바람 화음(음악은 박자 안에서)
  { const b = g(0); route(b, 0.6); [note(5), note(7), note(9)].forEach((f) => { const o = osc('triangle', f), lp = filt('lowpass', 1400), og = g(0.025); o.connect(lp); lp.connect(og); og.connect(b); lfo(0.1 + Math.random() * 0.1, 0.015, og.gain); });
    beds[3] = { b, set: () => {} }; }
  // 4 명화: 현악 화음 + 붓
  { const b = g(0); route(b, 0.7); const lp = filt('lowpass', 400, 0.8); lp.connect(b);
    [0, 4, 7, 11, 14].forEach((s) => { for (let d = -1; d <= 1; d++) { const o = osc('sawtooth', semi(s - 12)); o.detune.value = d * 9; const og = g(0.018); o.connect(og); og.connect(lp); } });
    const br = noise(), bf = filt('bandpass', 2200, 0.9), bg = g(0); br.connect(bf); bf.connect(bg); bg.connect(b);
    beds[4] = { b, set: (p) => { to(lp.frequency, 380 + (p.alive || 0) * 2200, 0.8); to(bg.gain, Math.min(0.35, (p.rub || 0) * 0.35), 0.06); } }; }
  // 5 오행: 土 낮은 울림, 陰陽 맥놀이 (金은 박자 안의 종)
  { const b = g(0); route(b, 0.5); const earth = g(0), yy = g(0);
    const e1 = osc('sine', 49), e2 = osc('triangle', 73.4); const eg = g(0.3), eg2 = g(0.08); e1.connect(eg); e2.connect(eg2); eg.connect(earth); eg2.connect(earth); earth.connect(b);
    [[196, 198.4], [293.7, 296.2]].forEach(([a, c]) => { [a, c].forEach((f) => { const o = osc('sine', f), og = g(0.05); o.connect(og); og.connect(yy); }); }); yy.connect(b);
    beds[5] = { b, set: (p) => { to(earth.gain, p.el === 1 ? 1 : 0, 0.6); to(yy.gain, p.el === 2 ? 1 : 0, 0.6); } }; }
  // 6 해와 달
  { const b = g(0); route(b, 0.6); const nightG = g(0), dayG = g(0);
    [0, 3, 7, 12].forEach((s) => { const o = osc('sine', semi(s - 12)), og = g(0.04); o.connect(og); og.connect(nightG); });
    [0, 4, 7, 12, 16].forEach((s) => { const o = osc('triangle', semi(s)), lp = filt('lowpass', 2400), og = g(0.025); o.connect(lp); lp.connect(og); og.connect(dayG); });
    nightG.connect(b); dayG.connect(b);
    beds[6] = { b, set: (p) => { const n = p.night == null ? 1 : p.night; to(nightG.gain, n, 0.8); to(dayG.gain, 1 - n, 0.8); } }; }
  // 7 유기체: 합창
  { const b = g(0); route(b, 0.8); const ch7 = g(0.0); [0, 7, 12, 16, 19, 24].forEach((s, i) => { const o = osc('sawtooth', semi(s - 12)); o.detune.value = (i % 2 ? 6 : -6); const bp = filt('bandpass', 700 + i * 180, 3), og = g(0.05); o.connect(bp); bp.connect(og); og.connect(ch7); });
    lfo(0.12, 0.25, ch7.gain); ch7.connect(b); beds[7] = { b, set: (p) => { to(ch7.gain, 0.3 + 0.7 * (p.lit || 0), 1.2); } }; }
  // 8 일상: 조용한 방 → 입힐수록 따뜻한 화음
  { const b = g(0); route(b, 0.4); const n = noise(), nf = filt('lowpass', 240), ng = g(0.05); n.connect(nf); nf.connect(ng); ng.connect(b); const w = g(0);
    [0, 4, 7, 14].forEach((s) => { const o = osc('triangle', semi(s)), lp = filt('lowpass', 1100), og = g(0.03); o.connect(lp); lp.connect(og); og.connect(w); lfo(0.09 + Math.random() * 0.08, 0.012, og.gain); }); w.connect(b);
    beds[8] = { b, set: (p) => { to(w.gain, p.dressed || 0, 1); } }; }
  // 9 SHO WORLD: 물결 + 심을수록 커지는 합창
  { const b = g(0); route(b, 0.8); const n = noise(), nf = filt('bandpass', 520, 0.6), ng = g(0.07); n.connect(nf); nf.connect(ng); ng.connect(b); lfo(0.17, 240, nf.frequency); const w = g(0);
    [0, 7, 12, 16, 19, 23].forEach((s, i) => { const o = osc('sawtooth', semi(s - 12)); o.detune.value = i % 2 ? 7 : -7; const bp = filt('bandpass', 620 + i * 190, 2.5), og = g(0.05); o.connect(bp); bp.connect(og); og.connect(w); }); w.connect(b);
    beds[9] = { b, set: (p) => { to(w.gain, 0.12 + 0.88 * (p.built || 0), 1.2); } }; }
}
function mixBeds() { if (!ctx) return; beds.forEach((bd, k) => { if (!bd) return; const on = k === ch ? 1 : 0; to(bd.b.gain, on * (k === 0 ? 0.9 : 0.8), on ? 1.4 : 0.9); }); }

/* ---------- 박자: 장마다 다른 연주 ---------- */
const NET_SLOTS = new Map(); // 이은 선 → 박자 칸
function onStep(s, t) {
  const beat = s % 2 === 0, bar = s % 16;
  if (beat) lastBeat = t;
  switch (ch) {
    case 0: if (P.hold && s % 4 === 0) heart(t, 0.75); if (P.born && bar % 4 === 2) marimba(note(5 + (bar >> 2) % 3), t, 0.08, 0.7); break;
    case 1: { const n = P.same || 0; // 같은 채널이 늘수록 아르페지오가 채워짐
      if (n > 0.2 && s % 2 === 0) voice('square', note([0, 2, 4, 3, 1, 4, 2, 5][(s >> 1) % 8], 1), t, 0.005, 0.035 * n, 0.22, 0.25);
      if (P.synced && s % 2 === 1) voice('square', note([7, 9, 8, 6][(s >> 1) % 4], 1), t, 0.005, 0.03, 0.18, 0.3);
      if (bar === 0 && P.synced) drum(t, 0.5, 140); break; }
    case 2: if (bar === 0) bell(note(10), t, 0.05, 0.9); break;
    case 3: { // 이은 선마다 한 칸
      NET_SLOTS.forEach((v, k) => { if (v.slot === bar) marimba(v.f, t, 0.16); });
      if (P.netDone && s % 2 === 1) marimba(note(5 + ((s * 3) % 7)), t, 0.07, 0.6);
      break; }
    case 4: if (bar === 0 || bar === 8) voice('sine', note(0, -1), t, 0.3, 0.12, 3, 0.8); break;
    case 5: if (P.el === 0 && (bar % 4 === 0)) bell(note([10, 12, 11, 14][(bar >> 2)], 0), t, 0.1);
      if (P.el === 1 && (bar === 0 || bar === 6 || bar === 8 || bar === 11)) drum(t, bar === 0 ? 0.8 : 0.5, 100);
      if (P.el === 2 && bar % 8 === 0) voice('sine', note(bar ? 7 : 5), t, 0.8, 0.06, 2.5, 0.9); break;
    case 6: if ((P.night ?? 1) > 0.5) { if (Math.random() < 0.35) { voice('sine', 4600 + Math.random() * 600, t, 0.002, 0.012, 0.04, 0.1); voice('sine', 4700, t + 0.06, 0.002, 0.01, 0.04, 0.1); } }
      else if (Math.random() < 0.18) { chirp(t, 2400 + Math.random() * 900, 3800 + Math.random() * 900, 0.09, 0.03); chirp(t + 0.12, 2800, 4200, 0.07, 0.025); }
      if (bar === 0) marimba(note((P.night ?? 1) > 0.5 ? 3 : 7), t, 0.08, 0.8); break;
    case 7: { if (s % 4 === 0) heart(t, 0.45); const n = Math.round((P.lit || 0) * 8);
      if (s % 2 === 0 && ((s >> 1) % 8) < n) marimba(note([0, 2, 4, 7, 5, 9, 8, 10][(s >> 1) % 8]), t, 0.09, 0.6); break; }
    case 8: { const n = Math.round((P.dressed || 0) * 7); if (s % 2 === 0 && ((s >> 1) % 8) < n) marimba(note([5, 7, 9, 8, 6, 10, 7][(s >> 1) % 8] ?? 5), t, 0.08, 0.5); break; }
    case 9: { const n = Math.round((P.built || 0) * 8); if (s % 2 === 0 && ((s >> 1) % 8) < n) marimba(note([0, 4, 2, 7, 5, 9, 7, 12][(s >> 1) % 8]), t, 0.09, 0.7); if (bar === 0 && n > 3) bell(note(10), t, 0.05, 0.9); if (s % 4 === 0 && n > 6) heart(t, 0.35); break; }
  }
}
function schedule() { if (!ctx) return; while (nextT < ctx.currentTime + 0.12) { onStep(step, nextT); step++; nextT += STEP; } }

/* ---------- 밖에서 쓰는 것 ---------- */
export const snd = {
  get ready() { return !!ctx; },
  start() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC || ctx) { ctx && ctx.resume && ctx.resume(); return; }
    try { navigator.audioSession && (navigator.audioSession.type = 'playback'); } catch (e) {}
    ctx = new AC(); ctx.resume && ctx.resume();
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    out = g(muted ? 0 : 0.9); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; out.connect(comp); comp.connect(ctx.destination);
    dry = g(1); dry.connect(out); rev = ctx.createConvolver(); rev.buffer = irBuffer(3.2); const rg = g(0.55); rev.connect(rg); rg.connect(out);
    makeBeds(); mixBeds(); nextT = ctx.currentTime + 0.1; timer = setInterval(schedule, 25);
    addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend && ctx.suspend(); else { ctx.resume && ctx.resume(); nextT = Math.max(nextT, ctx.currentTime + 0.05); } });
  },
  setMuted(m) { muted = m; if (out) to(out.gain, m ? 0 : 0.9, 0.1); },
  chapter(k) { if (k === ch) return; ch = k; mixBeds(); if (ctx) { const t = ctx.currentTime; nburst(t, 1.1, 900, 0.5, 0.12, 0.6, 'bandpass'); chirp(t, 300, 1200, 0.6, 0.04); } },
  update(p) { P = p; if (!ctx) return; beds.forEach((b, k) => b && k === ch && b.set(p)); },
  pulse() { if (!ctx) return 0; return Math.exp(-(ctx.currentTime - lastBeat) * 6); },
  /* 사건 */
  beat(k) { if (ctx) heart(ctx.currentTime, 0.6 + 0.1 * k); },
  channel(i) { if (!ctx) return; const t = ctx.currentTime; nburst(t, 0.22, 3200, 0.5, 0.22, 0.05); voice('sine', note(i + 3, 1), t + 0.2, 0.01, 0.12, 0.4, 0.3); },
  arch(k) { if (ctx) bell(note(5 + (k % 5)), ctx.currentTime, 0.07, 0.8); },
  select(i) { if (ctx) marimba(note(i), ctx.currentTime, 0.14); },
  link(i, j, k) { if (!ctx) return; NET_SLOTS.set(k, { slot: (k * 5 + 2) % 16, f: note((i + j) % 10) }); const t = ctx.currentTime; marimba(note(i), t, 0.18); marimba(note(j), t + 0.1, 0.18); },
  wake(i) { if (!ctx) return; const t = ctx.currentTime; for (let k = 0; k < 7; k++) voice('triangle', note(i + k, 1), t + k * 0.06, 0.004, 0.08, 1.4, 0.7); },
  element(f) { if (!ctx) return; const t = ctx.currentTime; nburst(t, 0.5, 600, 0.6, 0.1, 0.4); [() => bell(note(12), t + 0.05, 0.12), () => drum(t + 0.05, 0.8, 90), () => { voice('sine', 196, t, 0.3, 0.1, 2, 0.8); voice('sine', 293.7, t + 0.2, 0.3, 0.08, 2, 0.8); }][f]?.(); },
  sun(day) { if (!ctx) return; const t = ctx.currentTime; if (day) { chirp(t, 200, 900, 1.6, 0.05); [0, 4, 7, 12].forEach((s, k) => voice('triangle', semi(s), t + 0.3 + k * 0.12, 0.05, 0.08, 2.4, 0.8)); }
    else { chirp(t, 700, 180, 1.6, 0.05); [12, 7, 3, 0].forEach((s, k) => voice('sine', semi(s - 12), t + 0.3 + k * 0.14, 0.05, 0.1, 2.4, 0.8)); } },
  // 브라운관 켜짐(퍽 + 높은 지잉) / 꺼짐(빛이 점으로 줄며 내려가는 소리)
  power(on, k = 0) { if (!ctx) return; const t = ctx.currentTime + k * 0.07; if (on) { drum(t, 0.18, 70); nburst(t, 0.35, 5200, 0.8, 0.05, 0.1); chirp(t + 0.02, 9000, 12500, 0.5, 0.006); } else { chirp(t, 900, 60, 0.35, 0.03); nburst(t, 0.18, 2000, 0.6, 0.04, 0.1); } },
  // 물건에 작품이 번지는 소리 · 심기 · 물방울 · 하늘 바뀜
  dress(i, n) { if (!ctx) return; const t = ctx.currentTime; nburst(t, 0.9, 1400, 0.6, 0.07, 0.5); for (let k = 0; k < 4; k++) marimba(note(i + k * 2, k > 1 ? 1 : 0), t + k * 0.09, 0.13, 0.6); },
  plant(i, n) { if (!ctx) return; const t = ctx.currentTime; drum(t, 0.4, 100); chirp(t, 180, 720, 0.7, 0.05); for (let k = 0; k < 3; k++) voice('triangle', note(i + k * 2, 1), t + 0.25 + k * 0.1, 0.01, 0.08, 1.6, 0.8); },
  drop() { if (!ctx) return; const t = ctx.currentTime; chirp(t, 700, 1500, 0.09, 0.09); chirp(t + 0.1, 520, 1100, 0.08, 0.05); },
  sky() { if (!ctx) return; const t = ctx.currentTime; nburst(t, 1.6, 2600, 0.5, 0.07, 0.8); [0, 7, 12, 19].forEach((s, k) => voice('sine', semi(s), t + k * 0.12, 0.2, 0.06, 2, 0.9)); },
  tap(i) { if (ctx) marimba(note(i % 10, 1), ctx.currentTime, 0.15); },
  win() { if (!ctx) return; const t = ctx.currentTime; nburst(t, 3.5, 6000, 0.3, 0.12, 0.8, 'highpass'); [0, 4, 7, 12, 16, 19, 24].forEach((s, k) => voice('triangle', semi(s), t + k * 0.07, 0.02, 0.07, 3, 0.9)); drum(t, 0.7, 130); },
  dive(on) { if (!ctx) return; const t = ctx.currentTime; chirp(t, on ? 220 : 900, on ? 1100 : 200, 0.5, 0.05); nburst(t, 0.6, on ? 1500 : 500, 0.5, 0.08, 0.5); },
};
