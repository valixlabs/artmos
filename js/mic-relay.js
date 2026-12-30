// 앱 안 마이크 중계(2026-12-03 소유자: 음성 센서가 계속 막힘)
// 앱(capacitor://localhost) 안의 전시는 다른 출처 iframe이라 아이폰 웹뷰가 마이크를 막거나 매번 따로 묻는 일이 있음.
// → 앱 화면이 마이크를 직접 받고 소리 조각(시간 파형)만 넘겨 줌(js/app.js startMicRelay). 여기서는 그 조각을
//   AudioContext·AnalyserNode처럼 보이게 감싸, 지금까지의 분석 코드가 그대로 쓰게 함.
// 앱이 예전 빌드라 대답이 없으면(1.5초) reject('no-relay') → 부르는 쪽이 예전처럼 직접 getUserMedia.
// 소리는 기기 밖으로 나가지 않음.
import { moreLangs } from './i18n-more.js?v=1';
export const inAppFrame = () => { try { return window.parent !== window && (sessionStorage.getItem('artmos-in-app') === '1' || /[?&]app=1(?:&|$)/.test(location.search)); } catch (e) { return false; } };

// ── 마이크가 켜질 때 전시 소리가 끊기는 문제(2026-12-05 소유자: 마이크가 켜지면서 소리가 안 남)
// 아이폰은 마이크를 여는 순간 소리 설정을 '재생' → '녹음+재생'으로 바꾸며, 그 전에 만든 소리 장치(AudioContext)를
// 멈춤(interrupted·suspended)으로 바꾸고 저절로 다시 켜지 않음. 앱 화면(네이티브 마이크)이 마이크를 열 때도 같음.
// → 이 페이지에서 만든 소리 장치를 모두 기억해 두고, 마이크가 열리고 닫힐 때·멈췄을 때 다시 켬.
//   저절로 안 켜지면(아이폰은 '누름'이 필요할 때가 있음) 다음 터치에서 켬.
//   마이크가 켜져 있는 동안 전시 소리 코드가 소리 설정을 '재생'으로 되돌려 마이크를 끊지 않게 막음.
const CTXS = new Set(); let MIC_ACTIVE = false, wantSound = false;
const O_RESUME = (window.AudioContext || window.webkitAudioContext || function () {}).prototype.resume || function () {};
(function keepSound() {
  const wrap = (name) => {
    const O = window[name]; if (!O || O.__artmos) return;
    const W = class extends O { constructor(...a) { super(...a); track(this); } suspend() { this.__held = true; return super.suspend(); } resume() { this.__held = false; return super.resume(); } }; // 일부러 멈춘 장치(suspend)는 건드리지 않음
    W.__artmos = true; try { window[name] = W; } catch (e) {}
  };
  function track(ac) {
    CTXS.add(ac); if (ac.state === 'running') ac.__ran = true; setTimeout(() => { if (ac.state === 'running') ac.__ran = true; }, 0);
    ac.addEventListener('statechange', () => {
      if (ac.state === 'running') ac.__ran = true;
      else if (ac.state !== 'closed' && ac.__ran && !ac.__held && !document.hidden) setTimeout(() => revive(), 60); // 소리를 내던 장치가 멈추면 다시
      if (ac.state === 'closed') CTXS.delete(ac);
    });
  }
  wrap('AudioContext'); wrap('webkitAudioContext');
  const kick = () => { if (wantSound) revive(); };
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => addEventListener(t, kick, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) revive(); });
  try { // 마이크가 켜진 동안 '재생'으로 되돌리는 것 막기
    const as = navigator.audioSession, P = as && Object.getPrototypeOf(as), d = P && Object.getOwnPropertyDescriptor(P, 'type');
    if (d && d.set) Object.defineProperty(as, 'type', { configurable: true, get() { return d.get.call(this); }, set(v) { if (MIC_ACTIVE && v === 'playback') return; d.set.call(this, v); } });
  } catch (e) {}
})();
// 멈춘 소리 장치를 모두 다시 켬(누름 안에서 부르면 아이폰도 켜짐)
export function revive() {
  const stuck = [...CTXS].filter((ac) => ac.__ran && !ac.__held && ac.state !== 'running' && ac.state !== 'closed');
  stuck.forEach((ac) => { try { const p = O_RESUME.call(ac); p && p.catch && p.catch(() => {}); } catch (e) {} });
  wantSound = stuck.length > 0;
}
function micOpened() {
  MIC_ACTIVE = true;
  [80, 400, 1200, 2500].forEach((t) => setTimeout(revive, t)); // 설정이 바뀌는 동안 몇 번 더
}

const R = { frame: null, at: 0, sr: 48000, state: '', users: 0, waiters: [] };
addEventListener('message', (e) => {
  const d = e.data; if (!d || typeof d !== 'object') return;
  if (d.type === 'artmos:mic' && d.d) { R.frame = d.d; R.sr = d.sr || R.sr; R.at = performance.now(); if (R.state !== 'on') setState('on'); }
  else if (d.type === 'artmos:mic-state') { setState(d.state, d.name); [100, 700, 2000].forEach((t) => setTimeout(revive, t)); }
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
const HELP = moreLangs({
  ko: ['마이크가 막혀 있어요', '브라우저에서 이 사이트의 마이크를 허용해 주세요.', '아이폰 Safari: 주소창의 aA(또는 ⓘ) → 웹사이트 설정 → 마이크 → 허용', '안드로이드 Chrome: 주소창 왼쪽 자물쇠 → 권한 → 마이크 → 허용', 'PC: 주소창 왼쪽 아이콘 → 마이크 → 허용', '허용한 뒤 다시 시도', '마이크 없이 보기'],
  en: ['Mic is blocked', 'Please allow the microphone for this site in your browser.', 'iPhone Safari: aA (or ⓘ) in the address bar → Website Settings → Microphone → Allow', 'Android Chrome: lock icon left of the address → Permissions → Microphone → Allow', 'PC: icon left of the address bar → Microphone → Allow', 'Try again after allowing', 'Continue without mic'],
  zh: ['麦克风被阻止了', '请在浏览器中允许本网站使用麦克风。', 'iPhone Safari：地址栏 aA（或 ⓘ）→ 网站设置 → 麦克风 → 允许', '安卓 Chrome：地址栏左侧锁形图标 → 权限 → 麦克风 → 允许', '电脑：地址栏左侧图标 → 麦克风 → 允许', '允许后再试一次', '不用麦克风继续'],
  ja: ['マイクがブロックされています', 'ブラウザでこのサイトのマイクを許可してください。', 'iPhone Safari：アドレスバーの aA（またはⓘ）→ Webサイトの設定 → マイク → 許可', 'Android Chrome：アドレス左の鍵アイコン → 権限 → マイク → 許可', 'PC：アドレスバー左のアイコン → マイク → 許可', '許可してからもう一度', 'マイクなしで見る'],
});
export function showMicHelp(any) {
  if (document.getElementById('artmos-mic-help')) return;
  const app = inAppFrame();
  const lang = (document.documentElement.lang || 'ko').slice(0, 2), T = HELP[lang] || HELP.ko;
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), and = /Android/.test(ua);
  const step = app ? (moreLangs({ ko: '아이폰 설정 → ARTMOS → 마이크를 켜 주세요(초록색).', en: 'iPhone Settings → ARTMOS → turn on Microphone.', zh: 'iPhone 设置 → ARTMOS → 打开麦克风。', ja: 'iPhoneの設定 → ARTMOS → マイクをオン。' })[lang] || '') : ios ? T[2] : and ? T[3] : T[4];
  const o = document.createElement('div'); o.id = 'artmos-mic-help';
  o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.82);font-family:inherit';
  o.innerHTML = `<div style="width:min(340px,100%);background:#111;border:1px solid #333;border-radius:20px;padding:26px 22px 18px;color:#fff;text-align:center">
    <div style="font-size:19px;font-weight:700;margin-bottom:8px">${T[0]}</div>
    <div style="font-size:14px;line-height:1.55;color:#bbb;margin-bottom:12px">${T[1]}</div>
    <div style="font-size:14px;line-height:1.6;color:#eee;text-align:left;background:#1c1c1c;border-radius:12px;padding:12px 14px;margin-bottom:16px">${step}</div>
    ${app ? `<button data-h="set" style="display:block;width:100%;border:0;border-radius:12px;background:#fff;color:#000;font-size:15px;font-weight:700;padding:13px;margin-bottom:8px">${moreLangs({ ko: '설정 열기', en: 'Open Settings', zh: '打开设置', ja: '設定を開く' })[lang] || '설정 열기'}</button>` : ''}
    <button data-h="retry" style="display:block;width:100%;border:0;border-radius:12px;background:#fff;color:#000;font-size:15px;font-weight:700;padding:13px">${T[5]}</button>
    <button data-h="skip" style="display:block;width:100%;border:0;background:none;color:#aaa;font-size:14px;padding:11px;margin-top:4px">${T[6]}</button>
    <div style="font-size:11px;color:#666;margin-top:8px;word-break:break-all">${MIC_DIAG.text || ''}</div></div>`;
  o.addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (!b) return; if (b.dataset.h === 'set') openSettings(); else if (b.dataset.h === 'retry') location.reload(); else o.remove(); });
  document.body.appendChild(o);
}

// ── 하나로 여는 마이크(2026-12-04 소유자: 아이폰 앱에서 마이크가 계속 안 됨) ──
// 예전엔 앱 안이면 무조건 앱 화면 중계만 썼는데, 중계 쪽 소리 장치가 멈춰 있으면 전시는 켜진 줄 알고 0만 받았음.
// 이제: ① 전시가 직접 받아 보고 실제 소리가 들어오는지 확인 → ② 안 되면 앱 중계로 받아 확인 → ③ 둘 다 안 되면 점검 코드와 함께 안내.
// 장치가 멈춰 있으면(누름이 필요) 전시 안에 '눌러서 마이크 켜기'를 띄움(전시 안 누름이라 바로 풀림).
export const MIC_DIAG = { steps: [] };
const diag = (s) => { MIC_DIAG.steps.push(s); MIC_DIAG.text = MIC_DIAG.steps.join(' · '); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, name) => Promise.race([p, sleep(ms).then(() => { throw Object.assign(new Error(name), { name }); })]);
function hasSignal(an, n = 1024) { const b = new Float32Array(n); an.getFloatTimeDomainData(b); for (let i = 0; i < n; i += 8) if (b[i] !== 0) return true; return false; }
async function waitSignal(ac, an, ms) { // 실제 소리(0이 아닌 값)가 들어오면 true, 멈춰 있으면 'suspended'
  const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    if (ac.state === 'running' && hasSignal(an, an.fftSize)) return true;
    if (ac.state !== 'running') { try { ac.resume(); } catch (e) {} }
    await sleep(100);
  }
  return ac.state === 'running' ? false : 'suspended';
}
function buildDirect(stream, fftSize, smoothing) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const an = ac.createAnalyser(); an.fftSize = fftSize; an.smoothingTimeConstant = smoothing;
  ac.createMediaStreamSource(stream).connect(an);
  const mute = ac.createGain(); mute.gain.value = 0; an.connect(mute); mute.connect(ac.destination);
  try { ac.resume(); } catch (e) {}
  return { ac, an };
}
async function directMic({ fftSize, smoothing, echo, wait = 20000 }) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('unsupported'), { name: 'unsupported' });
  let stream;
  try { stream = await withTimeout(navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: echo, noiseSuppression: false, autoGainControl: false } }), wait, 'Timeout'); }
  catch (e) { if (e && /NotAllowed|Security|Timeout/.test(e.name)) throw e; stream = await withTimeout(navigator.mediaDevices.getUserMedia({ audio: true }), wait, 'Timeout'); }
  return stream;
}
export async function openMic(o = {}) { const r = await openMic0(o); micOpened(); return r; }
async function openMic0({ fftSize = 2048, smoothing = 0, echo = false } = {}) {
  MIC_DIAG.steps = []; MIC_DIAG.text = '';
  try { if (navigator.audioSession && !inAppFrame()) navigator.audioSession.type = 'play-and-record'; } catch (e) {} // 한 번에 바꿔 두면 소리 장치가 덜 멈춤
  const inApp = inAppFrame(); diag(inApp ? 'app' : 'web');
  let relay = null, err = null;
  // ① 앱 안: 앱 화면 중계를 먼저 — 실제 소리 조각이 오는지 2초 동안 확인
  if (inApp) {
    try {
      relay = await openRelayMic({ fftSize, smoothing, echo });
      const t0 = performance.now(); while (performance.now() - t0 < 2000 && !(R.frame && performance.now() - R.at < 400)) await sleep(100);
      const got = R.frame && performance.now() - R.at < 400;
      diag('relay:' + (got ? 'ok' : R.state || 'quiet'));
      if (got) return relay;
    } catch (e) { diag('relay:' + ((e && e.name) || 'err')); err = e; relay = null; }
  }
  // ② 직접(웹은 처음부터, 앱 안은 중계가 소리를 못 줄 때)
  try {
    const stream = await directMic({ fftSize, smoothing, echo, wait: inApp ? 6000 : 20000 });
    const { ac, an } = buildDirect(stream, fftSize, smoothing);
    const ok = await waitSignal(ac, an, 1500);
    diag('direct:' + (ok === true ? 'ok' : ok === 'suspended' ? 'suspended' : 'silent'));
    if (ok !== true && relay && R.state === 'need-tap') { stream.getTracks().forEach((t) => t.stop()); try { ac.close(); } catch (e) {} return relay; } // 앱 화면 버튼으로 풀 수 있음
    if (relay) relay.stream.getTracks()[0].stop();
    if (ok === 'suspended') tapChip(ac);
    return { direct: true, stream, ac, an };
  } catch (e) {
    diag('direct:' + ((e && e.name) || 'err'));
    if (relay && R.state === 'need-tap') return relay;
    if (relay) relay.stream.getTracks()[0].stop();
    if ((e && /NotAllowed|Security/.test(e.name)) || (err && /NotAllowed/.test(err.name)) || inApp) showMicHelp(true);
    throw (err && /NotAllowed/.test(err.name)) ? err : e;
  }
}
// 멈춘 소리 장치는 '누름'이 있어야 깨어나므로 전시 안에 작은 버튼을 띄움
function tapChip(ac) {
  if (document.getElementById('artmos-mic-tap')) return;
  const L = moreLangs({ ko: '눌러서 마이크 켜기', en: 'Tap to turn on the mic', zh: '点按开启麦克风', ja: 'タップしてマイクをオン' })[(document.documentElement.lang || 'ko').slice(0, 2)] || '눌러서 마이크 켜기';
  const b = document.createElement('button'); b.id = 'artmos-mic-tap'; b.type = 'button'; b.textContent = '🎤 ' + L;
  b.style.cssText = 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 84px);transform:translateX(-50%);z-index:2147482000;border:0;border-radius:999px;background:#fff;color:#000;font:600 15px/1 inherit;padding:14px 20px;box-shadow:0 6px 24px rgba(0,0,0,.5)';
  const go = () => { try { ac.resume(); } catch (e) {} setTimeout(() => { if (ac.state === 'running') b.remove(); }, 250); };
  b.addEventListener('click', go); document.body.appendChild(b);
  const iv = setInterval(() => { if (ac.state === 'running' || ac.state === 'closed') { b.remove(); clearInterval(iv); } }, 400);
}

// 마이크를 끈 뒤 아이폰 소리 설정을 '재생'으로 되돌림(마이크가 켜지면 아이폰이 '녹음+재생(통화)'으로 바꿔
// 소리가 수화기 쪽으로 작아지고 음질이 바뀜 — 2026-12-04 소유자). 앱 껍데기도 같은 일을 함(AppDelegate).
export function releaseAudio() { MIC_ACTIVE = false; setTimeout(() => { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} [100, 600, 1500].forEach((t) => setTimeout(revive, t)); }, 120); }
