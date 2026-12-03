import { openRelayMic, inAppFrame, showMicHelp } from './mic-relay.js?v=2';
// Humming Letter — 허밍 듣기: 소리 크기와 높낮이만 이 기기 안에서 계산합니다. 녹음·저장·전송하지 않습니다.
export const voice = {
  on: false,
  level: 0,    // 0~1 평소보다 얼마나 큰지
  pitch: 0,    // Hz (모르면 0)
  clarity: 0,  // 0~1 음 높이가 또렷한 정도(허밍·노래는 높고, 바람 소리는 낮음)
  note: 0.5,   // 0~1 높낮이(110Hz=0 … 880Hz=1)
  voiced: false, // 지금 흥얼거리는 중
  blow: 0,     // 0~1 '후~' 세기(크고, 음 높이가 흐릿한 소리)
  ready: false, // 마이크 소리가 실제로 들어오는 중(소리 장치가 깨어 있음)
  error: '',   // 못 켰을 때 이유
};
let ac = null, an = null, stream = null, buf = null, ds = null, floor = 0, timer = 0;

// 꼭 '누른 순간' 바로 부를 것(권한 창이 그 누름에 붙어서 뜸)
// 2026-12-02 고침(소유자: 마이크가 계속 안 됨): 예전엔 소리 장치(AudioContext)를 마이크보다 먼저 만들었는데,
// 아이폰·앱 안에서는 마이크가 켜질 때 소리 설정이 '녹음+재생'으로 바뀌며 먼저 만든 장치가 멈추거나(interrupted)
// 조용한 소리(0)만 받는 일이 있었음 → 마이크를 먼저 받고, 그 뒤에 장치를 새로 만듦(마이크가 켜져 있으면 눌림 없이도 깨울 수 있음).
// 그래도 0만 들어오거나 멈추면 스스로 장치를 다시 만듦(아래 read의 감시).
let pending = null;
export function startVoice() {
  if (voice.on) { wake(); return Promise.resolve(true); }
  if (pending) return pending;
  voice.error = '';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { voice.error = 'unsupported'; return Promise.reject(new Error('unsupported')); }
  const direct = () => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } })
    .catch((e) => { if (e && /NotAllowed|Security/.test(e.name)) throw e; return navigator.mediaDevices.getUserMedia({ audio: true }); }); // 옵션을 못 받는 기기는 기본값으로 한 번 더
  // 앱 안이면 앱 화면이 받은 마이크를 중계로(js/mic-relay.js), 예전 앱 빌드면 직접
  const got = inAppFrame()
    ? openRelayMic({ fftSize: 2048, smoothing: 0, echo: true }).catch((e) => { if (e && e.name === 'no-relay') return direct(); throw e; })
    : direct();
  pending = got
    .then((s) => {
      if (s && s.relay) { stream = s.stream; ac = s.ac; an = s.an; buf = new Float32Array(2048); ds = new Float32Array(1024); zeroSince = 0; builtAt = performance.now(); floor = 0; }
      else { stream = s; build(); }
      voice.on = true; clearInterval(timer); timer = setInterval(read, 33);
      (stream.getAudioTracks ? stream.getAudioTracks() : []).forEach((t) => t.addEventListener('ended', () => { stopVoice(); voice.error = 'ended'; }));
      return true;
    })
    .catch((e) => { voice.error = (e && e.name) || 'error'; if (e && /NotAllowed|Security/.test(e.name)) showMicHelp(); throw e; })
    .finally(() => { pending = null; });
  return pending;
}
function build() { // 소리 장치를 (다시) 만들어 마이크에 이음
  if (stream && stream.relay) return; // 중계는 앱 쪽이 스스로 다시 만듦
  try { ac && ac.close(); } catch (e) {}
  const C = window.AudioContext || window.webkitAudioContext;
  ac = new C();
  const src = ac.createMediaStreamSource(stream);
  an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0;
  src.connect(an);
  // 어떤 기기는 소리를 끝까지 이어야(출력) 분석기에 소리가 흐름 → 소리 0으로 이어 둠
  const mute = ac.createGain(); mute.gain.value = 0; an.connect(mute); mute.connect(ac.destination);
  buf = new Float32Array(an.fftSize); ds = new Float32Array(an.fftSize / 2);
  zeroSince = 0; builtAt = performance.now(); floor = 0;
  wake();
}
function wake() { if (ac && ac.state !== 'running') { try { ac.resume(); } catch (e) {} } }
let zeroSince = 0, builtAt = 0, rebuilds = 0;
export function stopVoice() {
  if (!voice.on) return; clearInterval(timer);
  try { stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
  try { ac.close(); } catch (e) {}
  ac = null; an = null; stream = null;
  voice.on = false; voice.ready = false; voice.level = 0; voice.voiced = false; voice.blow = 0;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && ac) { wake(); rebuilds = 0; } });
['touchend', 'pointerup', 'click'].forEach((t) => addEventListener(t, () => { if (ac && ac.state !== 'running') { try { ac.resume(); } catch (e) {} } }, { capture: true, passive: true }));

const D = new Float32Array(400);
function read() {
  if (!an) return;
  if (ac.state !== 'running') { // 멈춤·끊김(interrupted): 깨우고, 2초 넘게 안 깨면 새로 만듦
    voice.ready = false; voice.level *= 0.8; wake();
    if (performance.now() - builtAt > 2000 && rebuilds < 4 && stream && stream.active) { rebuilds++; build(); }
    return;
  }
  an.getFloatTimeDomainData(buf);
  { // 소리가 정확히 0만 들어오면(장치가 마이크를 못 받는 상태) 1.5초 뒤 새로 만듦
    let z = true; for (let i = 0; i < buf.length; i += 16) if (buf[i] !== 0) { z = false; break; }
    const now = performance.now();
    if (z) { if (!zeroSince) zeroSince = now; if (now - zeroSince > 1500 && rebuilds < 4 && stream && stream.active) { rebuilds++; build(); return; } voice.ready = false; voice.level *= 0.8; return; }
    zeroSince = 0;
  }
  voice.ready = true;
  // 반으로 줄여(샘플 2개 평균) 계산을 가볍게
  let sq = 0;
  for (let i = 0; i < ds.length; i++) { const v = (buf[2 * i] + buf[2 * i + 1]) * 0.5; ds[i] = v; sq += v * v; }
  const rms = Math.sqrt(sq / ds.length) || 1e-6;
  if (!floor) floor = rms;
  const snr = 20 * Math.log10(rms / Math.max(floor, 2e-4));
  floor += (rms - floor) * (rms < floor ? 0.25 : snr < 6 ? 0.02 : 0.0006);
  const lvl = Math.max(0, Math.min(1, (snr - 6) / 26));
  voice.level += (lvl - voice.level) * (lvl > voice.level ? 0.5 : 0.18);

  // 높낮이: YIN 방식(차이 함수 → 누적 평균으로 나눔 → 처음으로 0.2보다 작은 곳)
  const sr = ac.sampleRate / 2, minLag = Math.floor(sr / 900), maxLag = Math.min(D.length - 1, Math.floor(sr / 85));
  const N = ds.length - maxLag;
  let f = 0, clar = 0;
  if (lvl > 0.04) {
    let run = 0; D[0] = 1;
    for (let tau = 1; tau <= maxLag; tau++) {
      let s = 0; for (let i = 0; i < N; i += 2) { const d = ds[i] - ds[i + tau]; s += d * d; }
      run += s; D[tau] = run ? (s * tau) / run : 1;
    }
    let best = -1;
    for (let tau = minLag; tau < maxLag; tau++) {
      if (D[tau] < 0.2) { while (tau + 1 < maxLag && D[tau + 1] < D[tau]) tau++; best = tau; break; }
    }
    if (best < 0) { let m = 9; for (let tau = minLag; tau < maxLag; tau++) if (D[tau] < m) { m = D[tau]; best = tau; } }
    if (best > 0) {
      const a = D[best - 1], b = D[best], c = D[best + 1] ?? b;
      const sh = (a - c) / (2 * (a - 2 * b + c) || 1);
      f = sr / (best + (isFinite(sh) ? Math.max(-1, Math.min(1, sh)) : 0));
      clar = Math.max(0, Math.min(1, 1 - D[best]));
    }
  }
  voice.clarity += (clar - voice.clarity) * 0.4;
  const voiced = voice.level > 0.07 && clar > 0.72 && f > 85 && f < 900;
  voice.voiced = voiced;
  if (voiced) {
    voice.pitch = voice.pitch ? voice.pitch + (f - voice.pitch) * 0.45 : f;
    const n = Math.max(0, Math.min(1, Math.log2(voice.pitch / 110) / 3));
    voice.note += (n - voice.note) * 0.35;
  }
  const b = voice.level > 0.12 && clar < 0.55 ? Math.min(1, voice.level * 1.3) : 0;
  voice.blow += (b - voice.blow) * (b > voice.blow ? 0.6 : 0.15);
}
