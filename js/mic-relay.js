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

// 웹(Safari·Chrome)에서 마이크가 막혔을 때 화면 가득 안내(앱 안은 앱 화면이 대신 보여 줌)
const HELP = {
  ko: ['마이크가 막혀 있어요', '브라우저에서 이 사이트의 마이크를 허용해 주세요.', '아이폰 Safari: 주소창의 aA(또는 ⓘ) → 웹사이트 설정 → 마이크 → 허용', '안드로이드 Chrome: 주소창 왼쪽 자물쇠 → 권한 → 마이크 → 허용', 'PC: 주소창 왼쪽 아이콘 → 마이크 → 허용', '허용한 뒤 다시 시도', '마이크 없이 보기'],
  en: ['Mic is blocked', 'Please allow the microphone for this site in your browser.', 'iPhone Safari: aA (or ⓘ) in the address bar → Website Settings → Microphone → Allow', 'Android Chrome: lock icon left of the address → Permissions → Microphone → Allow', 'PC: icon left of the address bar → Microphone → Allow', 'Try again after allowing', 'Continue without mic'],
  zh: ['麦克风被阻止了', '请在浏览器中允许本网站使用麦克风。', 'iPhone Safari：地址栏 aA（或 ⓘ）→ 网站设置 → 麦克风 → 允许', '安卓 Chrome：地址栏左侧锁形图标 → 权限 → 麦克风 → 允许', '电脑：地址栏左侧图标 → 麦克风 → 允许', '允许后再试一次', '不用麦克风继续'],
  ja: ['マイクがブロックされています', 'ブラウザでこのサイトのマイクを許可してください。', 'iPhone Safari：アドレスバーの aA（またはⓘ）→ Webサイトの設定 → マイク → 許可', 'Android Chrome：アドレス左の鍵アイコン → 権限 → マイク → 許可', 'PC：アドレスバー左のアイコン → マイク → 許可', '許可してからもう一度', 'マイクなしで見る'],
};
export function showMicHelp() {
  if (inAppFrame() || document.getElementById('artmos-mic-help')) return;
  const lang = (document.documentElement.lang || 'ko').slice(0, 2), T = HELP[lang] || HELP.ko;
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), and = /Android/.test(ua);
  const step = ios ? T[2] : and ? T[3] : T[4];
  const o = document.createElement('div'); o.id = 'artmos-mic-help';
  o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.82);font-family:inherit';
  o.innerHTML = `<div style="width:min(340px,100%);background:#111;border:1px solid #333;border-radius:20px;padding:26px 22px 18px;color:#fff;text-align:center">
    <div style="font-size:19px;font-weight:700;margin-bottom:8px">${T[0]}</div>
    <div style="font-size:14px;line-height:1.55;color:#bbb;margin-bottom:12px">${T[1]}</div>
    <div style="font-size:14px;line-height:1.6;color:#eee;text-align:left;background:#1c1c1c;border-radius:12px;padding:12px 14px;margin-bottom:16px">${step}</div>
    <button data-h="retry" style="display:block;width:100%;border:0;border-radius:12px;background:#fff;color:#000;font-size:15px;font-weight:700;padding:13px">${T[5]}</button>
    <button data-h="skip" style="display:block;width:100%;border:0;background:none;color:#aaa;font-size:14px;padding:11px;margin-top:4px">${T[6]}</button></div>`;
  o.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; if (b.dataset.h === 'retry') location.reload(); else o.remove(); });
  document.body.appendChild(o);
}
