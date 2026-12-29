// c009 자연선택 v4 소리: 녹음 배경(assets/humming/snd, earshot) + 그때그때 합성(풀 스침·개구리·심장·반딧불 음)
const A = 'assets/humming/snd/', DUR = { bed_wind: 18.5, bed_rain: 10.5, bed_night: 18.5, bed_brook: 18.5, bed_sparkle: 10.5, bed_birds: 18.5 };
const MIX = { grass: { bed_wind: .9, bed_birds: 0 }, moss: { bed_brook: .3, bed_birds: .35, bed_sparkle: .12 }, rain: { bed_rain: 1.15, bed_wind: .25 }, dawn: { bed_wind: .75, bed_birds: .3 }, wing: { bed_wind: .35, bed_birds: .3 }, frog: { bed_night: .5, bed_brook: .35 }, pond: { bed_brook: 1.1, bed_sparkle: .08 }, fireflies: { bed_night: .8, bed_sparkle: .15 }, end: { bed_night: .4 } };
const rnd = (a, b) => a + Math.random() * (b - a);
export function makeSound() {
  let c = null, out, wet, nb, muted = false, key = ''; const beds = {}, S = {};
  const noise = (loop) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = !!loop; return s; };
  const env = (g, t, a, pk, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, pk), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const run = (f) => { if (c && c.state === 'running' && !muted) try { f(c.currentTime); } catch (e) {} };
  const filt = (ty, f, q = .7) => { const x = c.createBiquadFilter(); x.type = ty; x.frequency.value = f; x.Q.value = q; return x; };
  const pan = (x) => { if (!c.createStereoPanner) return c.createGain(); const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, x * 2 - 1)) * .8; return p; };
  S.start = () => { // 누른 순간 불러야 아이폰에서 소리가 남
    if (c) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    c = new AC(); c.resume && c.resume(); out = c.createGain(); out.gain.value = muted ? 0 : 1; const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; out.connect(cp).connect(c.destination);
    nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 3.4, c.sampleRate); for (let h = 0; h < 2; h++) { const x = ir.getChannelData(h); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 3.2); } wet = c.createConvolver(); wet.buffer = ir; const wg = c.createGain(); wg.gain.value = .5; wet.connect(wg).connect(out);
    Object.keys(DUR).forEach((n) => fetch(A + n + '.mp3').then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).then((b) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = Math.min(b.duration, .1 + DUR[n]); g.gain.value = 0; s.connect(g).connect(out); s.start(0, .1); beds[n] = g; S.scene(key, 1); }).catch(() => {}));
  };
  S.scene = (k, now) => { key = k; if (!c) return; const m = MIX[k] || {}; for (const n in beds) beds[n].gain.setTargetAtTime(m[n] || 0, c.currentTime, now ? .4 : 1.2); };
  S.bed = (n, v) => { if (c && beds[n]) beds[n].gain.setTargetAtTime(v, c.currentTime, .6); };
  S.mute = (v) => { muted = v; if (c) out.gain.setTargetAtTime(v ? 0 : 1, c.currentTime, .08); };
  S.pause = (v) => { if (c) v ? c.suspend() : c.resume(); };
  S.brush = (x, k = 1) => run((t) => { const s = noise(), g = c.createGain(), f = filt('bandpass', rnd(1800, 4800), .6); env(g, t, .05, .09 * k, .25); const p = pan(x); s.connect(f).connect(g).connect(p); p.connect(out); s.start(t, Math.random()); s.stop(t + .4); });
  S.splash = (x, k = 1) => run((t) => { const s = noise(), g = c.createGain(), f = filt('bandpass', rnd(700, 1900), .5); env(g, t, .06, .16 * k, .5); const p = pan(x); s.connect(f).connect(g).connect(p); p.connect(out); p.connect(wet); s.start(t, Math.random()); s.stop(t + .8); });
  S.drop = (x, k = 1) => run((t) => { const f = rnd(420, 900), o = c.createOscillator(), g = c.createGain(), p = pan(x); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.1, t + .07); env(g, t, .004, .22 * k, .12); o.connect(g).connect(p); p.connect(out); p.connect(wet); o.start(t); o.stop(t + .2); const s = noise(), h = c.createGain(), l = filt('lowpass', 900); env(h, t, .003, .3 * k, .07); s.connect(l).connect(h).connect(p); s.start(t, Math.random()); s.stop(t + .12); });
  S.heart = (k = 1) => run((t) => { [0, .21].forEach((d, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(86, t + d); o.frequency.exponentialRampToValueAtTime(42, t + d + .15); env(g, t + d, .012, (i ? .4 : .62) * k, .2); o.connect(g).connect(out); o.start(t + d); o.stop(t + d + .3); }); });
  S.croak = (k = 1) => run((t0) => { for (let n = 0; n < 3; n++) { const t = t0 + n * .21, g = c.createGain(), b = filt('bandpass', 1500, 2.4), b2 = filt('peaking', 2700, 2); b2.gain.value = 9; b.frequency.setValueAtTime(1100, t); b.frequency.linearRampToValueAtTime(1900, t + .1); env(g, t, .02, .30 * k, .13); const am = c.createGain(); am.gain.value = .5; const l = c.createOscillator(), lg = c.createGain(); l.type = 'square'; l.frequency.value = 58; lg.gain.value = .5; l.connect(lg).connect(am.gain); const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(430, t + .12); o.connect(b).connect(b2).connect(am).connect(g); g.connect(out); g.connect(wet); o.start(t); l.start(t); o.stop(t + .25); l.stop(t + .25); } });
  S.cloth = () => run((t) => { [0, .1, .23].forEach((d) => { const s = noise(), g = c.createGain(), f = filt('lowpass', rnd(500, 1100)); env(g, t + d, .04, .3, .16); s.connect(f).connect(g).connect(out); s.start(t + d, Math.random()); s.stop(t + d + .3); }); });
  const SC = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];
  S.glow = (i, x = .5, k = 1) => run((t) => { const f = 293.66 * Math.pow(2, SC[i % SC.length] / 12), p = pan(x); p.connect(out); p.connect(wet); [1, 2.003, 3.01].forEach((m, j) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; env(g, t, .008, [.13, .045, .02][j] * k, 1.6 / (j + 1)); o.connect(g).connect(p); o.start(t); o.stop(t + 1.8); }); });
  S.bloom = (n = 0) => { [0, 3, 5, 7, 9].forEach((i, j) => setTimeout(() => S.glow(i + n, .2 + j * .15, 1.1), j * 110)); };
  return S;
}
