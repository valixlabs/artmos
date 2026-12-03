// 앱 안 마이크 중계(2026-12-03 소유자: 음성 센서가 계속 막힘)
// 앱(capacitor://localhost) 안의 전시는 다른 출처 iframe이라 아이폰 웹뷰가 마이크를 막거나 매번 따로 묻는 일이 있음.
// → 앱 화면이 마이크를 직접 받고 소리 조각(시간 파형)만 넘겨 줌(js/app.js startMicRelay). 여기서는 그 조각을
//   AudioContext·AnalyserNode처럼 보이게 감싸, 지금까지의 분석 코드가 그대로 쓰게 함.
// 앱이 예전 빌드라 대답이 없으면(1.5초) reject('no-relay') → 부르는 쪽이 예전처럼 직접 getUserMedia.
// 소리는 기기 밖으로 나가지 않음.
export const inAppFrame = () => { try { return window.parent !== window && (sessionStorage.getItem('artmos-in-app') === '1' || /[?&]app=1(?:&|$)/.test(location.search)); } catch (e) { return false; } };

const R = { frame: null, at: 0, sr: 48000, state: '', users: 0, waiters: [] };
addEventListener('message', (e) => {
  const d = e.data; if (!d || typeof d !== 'object') return;
  if (d.type === 'artmos:mic' && d.d) { R.frame = d.d; R.sr = d.sr || R.sr; R.at = performance.now(); if (R.state !== 'on') setState('on'); }
  else if (d.type === 'artmos:mic-state') setState(d.state, d.name);
});
function setState(s, name) {
  R.state = s; R.name = name || '';
  const w = R.waiters; R.waiters = [];
  w.forEach((f) => f(s));
}
const post = (m) => { try { parent.postMessage(m, '*'); } catch (e) {} };

// 앱 설정 화면 열기(마이크를 한 번 '허용 안 함'으로 누르면 아이폰은 다시 묻지 않음)
export function openSettings() { post({ type: 'artmos:open-settings' }); }
export const relayState = () => R.state;

// AnalyserNode 흉내
function makeAnalyser(fftSize, smoothing) {
  const N = fftSize, win = new Float32Array(N), re = new Float32Array(N), im = new Float32Array(N), prev = new Float32Array(N / 2);
  for (let i = 0; i < N; i++) win[i] = 0.42 - 0.5 * Math.cos((2 * Math.PI * i) / N) + 0.08 * Math.cos((4 * Math.PI * i) / N);
  const fresh = () => R.frame && performance.now() - R.at < 400;
  return {
    fftSize: N, frequencyBinCount: N / 2, smoothingTimeConstant: smoothing,
    getFloatTimeDomainData(out) {
      if (!fresh()) { out.fill(0); return; }
      const f = R.frame, off = Math.max(0, f.length - out.length);
      for (let i = 0; i < out.length; i++) out[i] = f[off + i] || 0;
    },
    getFloatFrequencyData(out) {
      if (!fresh()) { out.fill(-Infinity); return; }
      const f = R.frame, off = Math.max(0, f.length - N);
      for (let i = 0; i < N; i++) { re[i] = (f[off + i] || 0) * win[i]; im[i] = 0; }
      fft(re, im);
      const k = this.smoothingTimeConstant;
      for (let i = 0; i < out.length; i++) {
        const m = Math.hypot(re[i], im[i]) / N;
        prev[i] = k * prev[i] + (1 - k) * m;
        out[i] = 20 * Math.log10(prev[i] || 1e-12);
      }
    },
  };
}
function fft(re, im) { // 제자리 radix-2
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let j = 0; j < len / 2; j++) {
        const ur = re[i + j], ui = im[i + j], k = i + j + len / 2;
        const vr = re[k] * cr - im[k] * ci, vi = re[k] * ci + im[k] * cr;
        re[i + j] = ur + vr; im[i + j] = ui + vi; re[k] = ur - vr; im[k] = ui - vi;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
}

// 중계 마이크 열기 → { relay:true, ac, an, stream }. 거절이면 NotAllowedError, 앱이 대답 없으면 'no-relay'
export function openRelayMic({ fftSize = 2048, smoothing = 0, echo = false } = {}) {
  if (!inAppFrame()) return Promise.reject(Object.assign(new Error('no-relay'), { name: 'no-relay' }));
  return new Promise((resolve, reject) => {
    let done = false;
    const ok = () => {
      if (done) return; done = true; R.users++;
      let closed = false;
      const ac = { relay: true, get state() { return R.state === 'on' ? 'running' : 'suspended'; }, get sampleRate() { return R.sr; }, resume() {}, close() { stop(); } };
      const stream = { relay: true, get active() { return !closed; }, getTracks: () => [{ stop }], getAudioTracks: () => [] };
      function stop() { if (closed) return; closed = true; R.users = Math.max(0, R.users - 1); if (!R.users) { post({ type: 'artmos:mic-stop' }); R.state = ''; R.frame = null; } }
      resolve({ relay: true, ac, an: makeAnalyser(fftSize, smoothing), stream });
    };
    const fail = (name) => { if (done) return; done = true; reject(Object.assign(new Error(name), { name })); };
    if (R.state === 'on' || R.state === 'need-tap') { ok(); return; }
    const wait = (s) => {
      if (s === 'on' || s === 'need-tap') ok();
      else if (s === 'denied') fail('NotAllowedError');
      else if (s === 'error') fail(R.name === 'unsupported' ? 'unsupported' : 'NotReadableError');
      else R.waiters.push(wait);
    };
    R.waiters.push(wait);
    post({ type: 'artmos:mic-want', echo });
    // 예전 앱 빌드(중계 없음)는 아무 대답이 없음 → 직접 받기로. 권한 창이 떠 있는 동안은 기다려야 하므로
    // 앱이 'asking'을 보내면 시간 제한을 풂(아래 앱 쪽에서 보냄)
    setTimeout(() => { if (!done && R.state !== 'asking') { R.waiters = R.waiters.filter((f) => f !== wait); fail('no-relay'); } }, 1500);
  });
}
