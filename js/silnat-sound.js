// If You Choose To — 소리 설계. earshot(MIT)으로 만든 녹음 소리 assets/silnat/snd/ (docs/exhibitions/c007-silnat/sounds-spec.json,
// Actions 'If You Choose To 소리'). 배경음은 장면마다 섞어 바뀌고, 그 위에 펠트 피아노·하프·첼레스타·오르골이 장면의 마음에 맞는
// 음계에서 드문드문 한 음씩 울림(악기 음은 모두 C 기준 → playbackRate로 조옮김). 실이 나아가면 바늘이 종이를 지나는 소리.
const SND = 'assets/silnat/snd/';
const V = '?v=1';
const NAMES = ['bed_room', 'bed_rain', 'bed_wind', 'bed_birds', 'bed_sparkle', 'bed_heart', 'stitch_loop',
  'piano', 'celesta', 'harp', 'musicbox', 'bowl', 'tick', 'page', 'whoosh', 'bloom', 'chime', 'glow', 'riser',
  'pad_strings', 'pad_warm', 'step', 'sparkle', 'triangle', 'drone'];
const BEDS = ['bed_room', 'bed_rain', 'bed_wind', 'bed_birds', 'bed_sparkle', 'bed_heart'];
// 악기 기준음(C5=0). 오르골은 한 옥타브 위 C6이라 -12.
const BASE = { piano: 0, harp: 0, celesta: 0, musicbox: 12 };

// 장면 → 배경음 섞기와 음악의 마음
// mood: 음계(C5 기준 반음), 간격(초), 악기 비율
const MOODS = {
  hush: { notes: [-15, -12, -8, -5, -3], gap: 4.2, inst: { piano: 1 }, vel: .5 },
  dark: { notes: [-15, -12, -10, -8, -5, -3, -13], gap: 3.2, inst: { piano: 1 }, vel: .55 },
  glint: { notes: [-15, -12, -8, -5, -3, 4, 9, 7], gap: 2.8, inst: { piano: .7, celesta: .3 }, vel: .55 },
  warm: { notes: [-12, -8, -5, -3, 0, 2, 4, 7], gap: 2.4, inst: { piano: .65, harp: .35 }, vel: .6 },
  tense: { notes: [-15, -12, -8, -10, -13], gap: 3.6, inst: { piano: 1 }, vel: .45 },
  bright: { notes: [-7, -3, 0, 4, 7, 9, 12], gap: 1.5, inst: { harp: .6, piano: .25, celesta: .15 }, vel: .6 },
  home: { notes: [-7, -3, 0, 4, 5, 7, 9, 12, 16], gap: 1.9, inst: { harp: .45, piano: .3, celesta: .15, musicbox: .1 }, vel: .65 },
  out: { notes: [0, 4, 7, 9, 12, 16, 19], gap: 2.6, inst: { musicbox: .55, celesta: .3, harp: .15 }, vel: .55 },
  ask: { notes: [-7, -3, 0, 4, 7, 12], gap: 3.4, inst: { piano: .6, harp: .4 }, vel: .45 },
};
// 장면 18개(BEATS와 같은 순서) + 'after'(질문 아래)
const SCENE = [
  { mood: 'hush', bed: { bed_room: .55 } },
  { mood: 'hush', bed: { bed_room: .55 } },
  { mood: 'dark', bed: { bed_room: .55, bed_rain: .38 } },
  { mood: 'dark', bed: { bed_room: .5, bed_rain: .42 } },
  { mood: 'glint', bed: { bed_room: .5, bed_rain: .3 } },
  { mood: 'glint', bed: { bed_room: .5, bed_rain: .18 } },
  { mood: 'glint', bed: { bed_room: .5, bed_rain: .12 } },
  { mood: 'glint', bed: { bed_room: .5 } },
  { mood: 'warm', bed: { bed_room: .3, bed_wind: .22 } },
  { mood: 'warm', bed: { bed_room: .3, bed_wind: .18 } },
  { mood: 'warm', bed: { bed_room: .25, bed_wind: .3 } },
  { mood: 'tense', bed: { bed_wind: .45, bed_heart: .5 } },
  { mood: 'bright', bed: { bed_wind: .18, bed_sparkle: .14 } },
  { mood: 'bright', bed: { bed_wind: .12, bed_sparkle: .2 } },
  { mood: 'bright', bed: { bed_sparkle: .3, bed_birds: .12 } },
  { mood: 'home', bed: { bed_birds: .5, bed_sparkle: .18 } },
  { mood: 'home', bed: { bed_birds: .45, bed_sparkle: .22 } },
  { mood: 'out', bed: { bed_birds: .28, bed_sparkle: .32 } },
];
const AFTER = { mood: 'ask', bed: { bed_room: .25, bed_sparkle: .16 } };

let ac = null, master = null, sfxBus = null, musBus = null, bedBus = null, on = false;
const BUF = {}, LEN = {}, BED = {};
let scene = null, heartOff = false, nextNote = 0, timer = 0, stitchG = null, stitchSrc = null, lastTick = 0, stepAt = 0, last = {};

function load() {
  fetch(SND + 'loops.json' + V).then((r) => r.json()).then((j) => Object.assign(LEN, j)).catch(() => {});
  for (const n of NAMES) {
    if (n in BUF) continue;
    BUF[n] = null;
    fetch(SND + n + '.mp3' + V).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
      .then((a) => new Promise((ok, no) => ac.decodeAudioData(a, ok, no)))
      .then((b) => { BUF[n] = b; if (BEDS.includes(n) || n === 'stitch_loop') applyScene(true); })
      .catch(() => { BUF[n] = false; });
  }
}
function ensure() {
  if (ac) return;
  try { if (navigator.audioSession && navigator.audioSession.type !== 'play-and-record') navigator.audioSession.type = 'playback'; } catch (e) {}
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.5; comp.attack.value = .01; comp.release.value = .25;
  master = ac.createGain(); master.gain.value = 0;
  master.connect(comp).connect(ac.destination);
  // 공간감: 짧게 만든 잔향을 음악·효과에만 조금
  const rev = ac.createConvolver(); rev.buffer = impulse(2.6); const wet = ac.createGain(); wet.gain.value = .28; rev.connect(wet).connect(master);
  musBus = ac.createGain(); musBus.gain.value = .55; musBus.connect(master); musBus.connect(rev);
  sfxBus = ac.createGain(); sfxBus.gain.value = .7; sfxBus.connect(master); sfxBus.connect(rev);
  bedBus = ac.createGain(); bedBus.gain.value = .6; bedBus.connect(master);
  load();
}
function impulse(sec) {
  const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); }
  return b;
}
const T0 = () => ac.currentTime;

// 배경음
function bedNode(n) {
  if (BED[n]) return BED[n];
  const b = BUF[n]; if (!b) return null;
  const s = ac.createBufferSource(); s.buffer = b; s.loop = true;
  const L = LEN[n] || (b.duration - .7); s.loopStart = .1; s.loopEnd = .1 + L;
  const g = ac.createGain(); g.gain.value = 0;
  s.connect(g).connect(bedBus); s.start(0, .1 + Math.random() * L * .5);
  return (BED[n] = { s, g });
}
function applyScene(soft) {
  if (!ac || !scene) return;
  for (const n of BEDS) {
    let v = scene.bed[n] || 0;
    if (n === 'bed_heart' && heartOff) v = 0;
    if (!v && !BED[n]) continue;
    const node = bedNode(n); if (!node) continue;
    node.g.gain.setTargetAtTime(v, T0(), soft ? 1.6 : 1.1);
  }
}

// 한 번 울리는 소리
function play(n, { rate = 1, vol = 1, bus = sfxBus, at = 0, pan = 0, lp = 0 } = {}) {
  if (!on || !ac || ac.state !== 'running') return null;
  const b = BUF[n]; if (!b) return null;
  const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate;
  const g = ac.createGain(); g.gain.value = vol;
  let node = s;
  if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; node.connect(p); node = p; }
  node.connect(g).connect(bus);
  s.start(T0() + at);
  return { s, g };
}
function note(inst, semi, vol = .6, at = 0) {
  const r = Math.pow(2, (semi - (BASE[inst] || 0)) / 12);
  return play(inst, { rate: r, vol, bus: musBus, at, pan: (Math.random() - .5) * .5 });
}
function pick(w) { let r = Math.random(), k; for (k in w) { r -= w[k]; if (r <= 0) return k; } return k; }

// 음악: 장면의 음계에서 드문드문
function musicTick() {
  if (!on || !ac || ac.state !== 'running' || !scene || document.hidden) return;
  const now = T0(); if (now < nextNote) return;
  const m = MOODS[scene.mood] || MOODS.hush;
  const inst = pick(m.inst), semi = m.notes[(Math.random() * m.notes.length) | 0];
  note(inst, semi, m.vel * (.75 + Math.random() * .3));
  if (Math.random() < .28) note(inst === 'piano' ? 'piano' : inst, semi - 12, m.vel * .45, .02); // 아래 옥타브를 살짝
  if (scene.mood === 'home' && Math.random() < .3) note('musicbox', semi + 12, .35, .5);
  nextNote = now + m.gap * (.75 + Math.random() * .6);
}

// 바늘 소리: 실이 나아간 만큼
function stitch(dL) {
  if (!on || !ac) return;
  if (!stitchG && BUF.stitch_loop) {
    const s = ac.createBufferSource(); s.buffer = BUF.stitch_loop; s.loop = true;
    const L = LEN.stitch_loop || 2; s.loopStart = .1; s.loopEnd = .1 + L;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900;
    stitchG = ac.createGain(); stitchG.gain.value = 0; s.connect(f).connect(stitchG).connect(sfxBus); s.start(); stitchSrc = s;
  }
  const v = Math.min(1, dL / 40);
  if (stitchG) stitchG.gain.setTargetAtTime(v * .32, T0(), v ? .05 : .25);
  const now = T0();
  if (dL > 2 && now - lastTick > Math.max(.13, .5 - dL / 120)) { lastTick = now; play('tick', { rate: .9 + Math.random() * .35, vol: .16 + v * .12, lp: 5000 }); }
}

export const snd = {
  get on() { return on; },
  get running() { return !!ac && ac.state === 'running'; },
  wake() { if (ac && on && ac.state !== 'running') { try { ac.resume(); } catch (e) {} } },
  start() {
    ensure(); on = true;
    ac.resume();
    master.gain.cancelScheduledValues(T0()); master.gain.setTargetAtTime(.9, T0(), .4);
    applyScene(true);
    nextNote = T0() + .6;
    if (!timer) timer = setInterval(musicTick, 200);
    setTimeout(() => note('piano', -15, .55), 350);
  },
  stop() {
    on = false; if (!ac) return;
    master.gain.setTargetAtTime(0, T0(), .25);
    setTimeout(() => { if (!on && ac) ac.suspend(); }, 900);
  },
  pause(h) { if (!ac || !on) return; h ? ac.suspend() : ac.resume(); },
  // 장면 b(0~17), 진행 p, 'after'면 질문 아래
  scene(b, p) {
    const next = b === 'after' ? AFTER : SCENE[Math.max(0, Math.min(SCENE.length - 1, b))];
    if (next !== scene) {
      const prev = scene; scene = next; applyScene();
      if (on && prev && prev.mood !== next.mood) nextNote = Math.min(nextNote, T0() + .8);
    }
    if (!on || b === 'after') return;
    const once = (k, f) => { if (!last[k]) { last[k] = 1; f(); } };
    if (b === 12 && p > .25) once('tri', () => play('triangle', { vol: .55 }));
    if (b === 14 && p > .15) once('rise', () => play('riser', { vol: .45 }));
    if (b === 15 && p > .05) once('bloom', () => { play('bloom', { vol: .75 }); note('harp', 0, .5, .2); note('harp', 4, .45, .45); note('harp', 7, .45, .7); note('harp', 12, .4, .95); });
    if (b === 17 && p > .35) once('out', () => { play('whoosh', { vol: .5, pan: -.3 }); play('glow', { vol: .5, at: .25 }); });
  },
  beat(b) {
    if (!on) return;
    if ([8, 11, 14].includes(b)) play('whoosh', { vol: .32, rate: .9, lp: 3000 });
  },
  take() { play('page', { vol: .32, rate: .95 + Math.random() * .1 }); },
  stitch,
  // 달리기: 스크롤하는 동안 맨발 걸음
  run(moving) {
    if (!on || !moving) return;
    const now = T0(); if (now < stepAt) return;
    stepAt = now + .24 + Math.random() * .06;
    play('step', { vol: .22, rate: 1.15 + Math.random() * .15, lp: 1400, pan: (Math.random() - .5) * .4 });
  },
  choose(c) {
    if (c === 'yes') { [0, 4, 7, 12].forEach((s, i) => note('harp', s - 5, .5, i * .14)); play('glow', { vol: .3, at: .3 }); }
    else play('bowl', { vol: .45 });
  },
  // 가늘어지는 실을 붙잡는 동안: 현이 차오르고, 다 하면 종과 함께 심장 소리가 잦아듦
  hold(f) {
    if (!on || !ac) return;
    if (!this._pad || this._padT < T0() - 1.9) { this._pad = play('pad_strings', { vol: 0, bus: musBus, rate: .89 }); this._padT = T0(); }
    if (this._pad) this._pad.g.gain.setTargetAtTime(.15 + f * .45, T0(), .2);
  },
  release() { if (this._pad) { this._pad.g.gain.setTargetAtTime(0, T0(), .3); this._pad = null; } },
  thinDone() { heartOff = true; applyScene(); this.release(); play('chime', { vol: .6 }); note('celesta', 12, .4, .5); },
  // 마지막 질문
  graspHold(f) {
    if (!on || !ac) return;
    if (!this._g || this._gT < T0() - 1.9) { this._g = play('pad_warm', { vol: 0, bus: musBus }); this._gT = T0(); }
    if (this._g) this._g.g.gain.setTargetAtTime(.12 + f * .4, T0(), .15);
  },
  graspStop() { if (this._g) { this._g.g.gain.setTargetAtTime(0, T0(), .3); this._g = null; } },
  grab() {
    this.graspStop();
    play('chime', { vol: .65 }); [0, 4, 7, 11, 14].forEach((s, i) => note('harp', s, .45, .25 + i * .16)); note('musicbox', 24, .3, 1.2);
  },
  // 실을 튕기면: 지금 장면의 음계에서, 실의 자리마다 다른 음
  pluck(i, v) {
    if (!on || !ac || ac.state !== 'running') return;
    const m = MOODS[(scene && scene.mood) || 'hush'], n = [...m.notes].sort((a, b) => a - b);
    note('harp', n[(i >> 2) % n.length], .3 + v * .4); if (v > .5) note('piano', n[0] - 12, .16, .01);
  },
  look() { play('bowl', { vol: .4, rate: 1.06 }); },
  // 희망을 붙잡았던 사람들: 한 사람씩 음이 올라가고, 마지막엔 모두 함께
  holder(k) {
    const N = [-12, -8, -5, -3, 0, 4, 7];
    if (k < 7) { play('page', { vol: .2, rate: .92 + k * .02 }); note('harp', N[k], .42, .25); note('piano', N[k] - 12, .28, .3); }
    else { play('glow', { vol: .4 }); N.forEach((n, i) => note(i % 2 ? 'celesta' : 'harp', n, .34, .2 + i * .17)); }
  },
  pass() { play('sparkle', { vol: .45 }); },
};
if (location.hash === '#debug') window.__slSnd = { snd, BUF, BED, get ac() { return ac; } };
