// 체험 방법 안내(2026-12-05 소유자: 자연선택처럼 다른 전시에도 — 어떻게 체험하면 되는지 반투명 아이콘으로)
// 쓰는 법:
//   import { makeCoach } from './coach.js?v=6';
//   const coach = makeCoach();
//   coach.show(['tap:눌러 보세요', 'shake:흔들어 보세요'], { key: 'snow' });   // 라벨은 이미 번역된 글
//   coach.icons(['tap', 'shake'])  → 카드에 넣을 작은 아이콘 HTML(라벨 없음)
//   coach.help(() => [...items], { key })  → 화면 구석 '?' 버튼(누르면 그때 안내를 다시)
// 화면을 누르거나 휠·키를 누르면 바로 사라지고, 그 누름은 그대로 체험이 됨(막지 않음).
import { MORE, moreLangs } from './i18n-more.js?v=1';
const LANG = () => { const l = (document.documentElement.lang || '').slice(0, 2); return ['en', 'zh', 'ja', ...MORE].includes(l) ? l : 'ko'; };
const W = moreLangs({
  ko: { ttl: '이렇게 체험해요', go: '화면을 누르면 시작해요', goPC: '클릭하면 시작해요', help: '체험 방법' },
  en: { ttl: 'How to play', go: 'Tap the screen to begin', goPC: 'Click to begin', help: 'How to play' },
  zh: { ttl: '这样体验', go: '点击屏幕开始', goPC: '点击开始', help: '体验方法' },
  ja: { ttl: 'こう体験します', go: '画面をタップして始めます', goPC: 'クリックして始めます', help: '体験方法' },
});
const w = (k) => (W[LANG()] || W.ko)[k];
const TOUCH = matchMedia('(hover: none) and (pointer: coarse)').matches;

const HAND = '<svg viewBox="0 0 24 24" class="hd"><path d="M9 11.24V7.5C9 6.12 10.12 5 11.5 5S14 6.12 14 7.5v3.74c1.21-.81 2-2.18 2-3.74C16 5.01 13.99 3 11.5 3S7 5.01 7 7.5c0 1.56.79 2.93 2 3.74zm9.84 4.63l-4.54-2.26c-.17-.07-.35-.11-.54-.11H13v-6c0-.83-.67-1.5-1.5-1.5S10 6.67 10 7.5v10.74l-3.43-.72c-.08-.01-.15-.03-.24-.03-.31 0-.59.13-.79.33l-.79.8 4.94 4.94c.27.27.65.44 1.06.44h6.79c.75 0 1.33-.55 1.44-1.28l.75-5.27c.01-.07.02-.14.02-.2 0-.62-.38-1.16-.91-1.38z"/></svg>';
const PHONE = '<i class="ph"></i>';
const ICON = {
  tap: '<i class="rp"></i>' + HAND,
  tap2: '<i class="rp"></i><i class="rp r2"></i>' + HAND, // 톡톡
  rub: '<i class="tr"></i>' + HAND,
  hold: '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg>' + HAND,
  swipe: '<i class="ar">‹ ›</i>' + HAND,
  up: '<i class="ar up">︿</i>' + HAND, // 위로 끌기
  drag: '<i class="ar">✥</i>' + HAND,
  look: '<i class="ar rot">⟲</i>' + HAND,
  circle: '<i class="cc"></i>' + HAND, // 둘레로 한 바퀴
  two: '<i class="d d1"></i><i class="d d2"></i>', // 두 손가락
  pinch: '<i class="d d1 pn"></i><i class="d d2 pn"></i>',
  shake: PHONE + '<i class="sk l"></i><i class="sk r"></i>',
  tilt: PHONE,
  flip: '<i class="ph fl"></i>', // 엎어 두기
  lift: '<i class="ph lf"></i><i class="ar up2">︿</i>', // 들어 올리기
  scoop: '<i class="ph sc"></i>', // 숙였다 들기
  turn: '<i class="ar rot big">⟲</i>' + PHONE, // 제자리에서 돌기(나침반)
  blow: '<i class="mo"></i><i class="wd w1"></i><i class="wd w2"></i><i class="wd w3"></i>',
  hum: '<i class="mo"></i><i class="nt">♪</i><i class="wv"></i>',
  scroll: '<i class="ms sc2"><b></b></i>',
  wheel: '<i class="ms"><b></b></i>',
  hover: '<i class="cur">➚</i><i class="tr"></i>',
  key: '<i class="kb">A</i>',
  space: '<i class="kb sp">space</i>',
  arrows: '<i class="kb ar2">← →</i>',
  mic: '<i class="mo"></i><i class="wv"></i>',
  still: '<i class="ph st"></i><i class="zz">…</i>', // 가만히
  lay: '<i class="ph ly"></i>', // 평평하게 눕히기
  knock: '<i class="ph kn"></i><i class="rp kr"></i><i class="kt">tok</i>', // 폰 뒷면 두드리기
};

const CSS = `
#ac-coach{position:fixed;inset:0;z-index:9000;will-change:transform,opacity;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:0 16px 90px;opacity:0;transition:opacity .45s;background:radial-gradient(closest-side,rgba(0,0,0,.55),rgba(0,0,0,0));font-family:inherit}
#ac-coach.on{opacity:1}
#ac-coach .ttl{font-size:11px;letter-spacing:.3em;opacity:.7;color:#fff;text-shadow:0 1px 4px #000}
#ac-coach .cr{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;max-width:440px}
#ac-coach .ci{display:flex;flex-direction:column;align-items:center;gap:8px;width:100px;text-align:center;font-size:12.5px;line-height:1.35;color:#fff;text-shadow:0 1px 4px #000;word-break:keep-all;overflow-wrap:anywhere}
#ac-coach .cv{width:80px;height:80px}
#ac-coach .sub{font-size:12px;opacity:.72;color:#fff;max-width:300px;text-align:center;line-height:1.5;text-shadow:0 1px 4px #000;word-break:keep-all}
#ac-coach .go{margin-top:8px;font-size:12px;opacity:.6;color:#fff;animation:acBlink 1.8s ease-in-out infinite}
html:lang(ja) #ac-coach .ci,html:lang(zh) #ac-coach .ci,html:lang(ja) #ac-coach .sub,html:lang(zh) #ac-coach .sub{word-break:normal;line-break:strict}
.ac-icons{display:flex;gap:10px;justify-content:center;margin:10px 0 4px;pointer-events:none}
.ac-icons .cv{width:42px;height:42px;opacity:.85}
.ac-help{position:fixed;z-index:8999;width:34px;height:34px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(0,0,0,.45);color:#fff;font:600 15px/1 system-ui,sans-serif;display:grid;place-items:center;padding:0;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:opacity .3s}
.ac-help[hidden]{display:none}
.ac-cv,.ac-icons .cv,#ac-coach .cv{position:relative;border-radius:50%;border:1.5px solid rgba(255,255,255,.42);background:rgba(255,255,255,.07);display:grid;place-items:center;box-sizing:border-box;overflow:hidden}
.ac .cv>*{grid-area:1/1}
.ac .hd{width:56%;height:56%;fill:rgba(255,255,255,.9);filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}
.ac .rp{width:18%;height:18%;border-radius:50%;border:2px solid rgba(255,255,255,.9);margin-top:-22%;animation:acRip 1.4s ease-out infinite}
.ac .rp.r2{animation-delay:.35s}
.ac .ci-tap .hd{animation:acTap 1.4s ease-in-out infinite}
.ac .ci-tap2 .hd{animation:acTap .7s ease-in-out infinite}
.ac .ci-rub .hd{animation:acRub .9s ease-in-out infinite alternate}
.ac .tr{width:52%;height:3px;border-radius:2px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);margin-top:-30%}
.ac .ci-swipe .hd{animation:acSwipe 1.7s ease-in-out infinite}
.ac .ci-up .hd{animation:acUp 1.6s ease-in-out infinite}
.ac .ci-drag .hd{animation:acDiag 1.6s ease-in-out infinite alternate}
.ac .ci-look .hd{animation:acLook 2.4s ease-in-out infinite}
.ac .ci-circle .hd{animation:acCirc 2s linear infinite}
.ac .cc{width:70%;height:70%;border-radius:50%;border:1.5px dashed rgba(255,255,255,.5)}
.ac .ar{font-style:normal;color:rgba(255,255,255,.65);font-size:13px;letter-spacing:.4em;margin-top:-58%}
.ac .ar.up{letter-spacing:0;font-size:16px;margin-top:-62%;animation:acBlink 1.6s ease-in-out infinite}
.ac .ar.rot{letter-spacing:0;font-size:15px;animation:acSpin 2.4s linear infinite}
.ac .ar.rot.big{font-size:30px;margin-top:0;opacity:.45}
.ac .ar.up2{letter-spacing:0;font-size:14px;margin-top:-66%}
.ac .ring{width:92%;height:92%;transform:rotate(-90deg)}
.ac .ring circle{fill:none;stroke:rgba(255,255,255,.85);stroke-width:5;stroke-dasharray:290;stroke-dashoffset:290;animation:acHold 2s linear infinite}
.ac .ci-hold .hd{transform:scale(.9)}
.ac .d{width:12px;height:12px;border-radius:50%;background:rgba(255,255,255,.9);box-shadow:0 0 0 4px rgba(255,255,255,.18)}
.ac .d1{animation:acH1 1.4s ease-in-out infinite alternate}.ac .d2{animation:acH2 1.4s ease-in-out infinite alternate}
.ac .d1.pn{animation-name:acP1}.ac .d2.pn{animation-name:acP2}
.ac .ph{width:32%;height:56%;border:2px solid rgba(255,255,255,.88);border-radius:5px;box-sizing:border-box}
.ac .ci-tilt .ph{animation:acTilt 2.2s ease-in-out infinite alternate}
.ac .ci-shake .ph{animation:acShake .32s ease-in-out infinite alternate}
.ac .sk{width:2px;height:24%;background:rgba(255,255,255,.6);border-radius:1px;animation:acBlink .6s ease-in-out infinite}
.ac .sk.l{margin-left:-62%}.ac .sk.r{margin-left:62%}
.ac .ph.fl{animation:acFlip 2.6s ease-in-out infinite}
.ac .ph.lf{animation:acLift 2s ease-in-out infinite}
.ac .ph.sc{animation:acScoop 1.6s ease-in-out infinite;transform-origin:50% 90%}
.ac .ph.st{opacity:.8}
.ac .ph.ly{animation:acLay 2.4s ease-in-out infinite}
.ac .ph.kn{animation:acKnock 1.1s ease-in-out infinite}
.ac .rp.kr{margin:0 0 0 44%;width:16%;height:16%}
.ac .kt{font-style:normal;font-size:9px;color:#fff;opacity:.7;margin:-58% 0 0 52%;animation:acBlink 1.1s ease-in-out infinite}
.ac .zz{font-style:normal;color:#fff;opacity:.6;margin-top:-70%;margin-left:44%;animation:acBlink 2s ease-in-out infinite}
.ac .mo{width:22%;height:22%;border-radius:50%;border:2px solid rgba(255,255,255,.9);margin-left:-40%}
.ac .wd{height:2px;border-radius:1px;background:rgba(255,255,255,.8);margin-left:24%;animation:acWind 1.2s ease-out infinite}
.ac .w1{width:30%;margin-top:-22%}.ac .w2{width:38%;animation-delay:.2s}.ac .w3{width:26%;margin-top:22%;animation-delay:.4s}
.ac .nt{font-style:normal;color:#fff;font-size:16px;margin-left:20%;margin-top:-30%;animation:acNote 1.6s ease-in-out infinite}
.ac .wv{width:40%;height:30%;margin-left:30%;border-radius:50%;border:2px solid transparent;border-right-color:rgba(255,255,255,.75);animation:acRip 1.4s ease-out infinite}
.ac .ms{width:28%;height:48%;border:2px solid rgba(255,255,255,.88);border-radius:9px;display:flex;justify-content:center;box-sizing:border-box}
.ac .ms b{width:3px;height:7px;margin-top:4px;border-radius:2px;background:#fff;animation:acWheel 1.2s ease-in-out infinite}
.ac .cur{font-style:normal;color:#fff;font-size:20px;animation:acLook 2.4s ease-in-out infinite;margin-top:-6%}
.ac .kb{font-style:normal;font-size:12px;color:#fff;border:1.5px solid rgba(255,255,255,.85);border-radius:5px;padding:5px 8px;animation:acKey .7s ease-in-out infinite}
.ac .kb.sp{font-size:9px;padding:5px 10px;letter-spacing:.06em;animation-duration:2s}
.ac .kb.ar2{font-size:11px;padding:4px 6px;animation:acRub .9s ease-in-out infinite alternate}
@keyframes acTap{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(3px) scale(.88)}}
@keyframes acRip{0%,35%{transform:scale(.3);opacity:0}45%{opacity:.9}100%{transform:scale(2.3);opacity:0}}
@keyframes acRub{from{transform:translateX(-11px)}to{transform:translateX(11px)}}
@keyframes acSwipe{0%{transform:translateX(-16px);opacity:0}15%{opacity:1}70%{transform:translateX(16px);opacity:1}100%{transform:translateX(16px);opacity:0}}
@keyframes acUp{0%{transform:translateY(14px);opacity:0}15%{opacity:1}70%{transform:translateY(-12px);opacity:1}100%{transform:translateY(-12px);opacity:0}}
@keyframes acHold{0%,15%{stroke-dashoffset:290}85%,100%{stroke-dashoffset:0}}
@keyframes acLook{0%,100%{transform:translate(-12px,4px)}50%{transform:translate(12px,-3px)}}
@keyframes acDiag{from{transform:translate(-8px,-6px)}to{transform:translate(8px,6px)}}
@keyframes acCirc{from{transform:rotate(0) translateX(14px) rotate(0)}to{transform:rotate(360deg) translateX(14px) rotate(-360deg)}}
@keyframes acSpin{to{transform:rotate(-360deg)}}
@keyframes acH1{from{transform:translate(-16px,0)}to{transform:translate(-5px,0)}}
@keyframes acH2{from{transform:translate(16px,0)}to{transform:translate(5px,0)}}
@keyframes acP1{from{transform:translate(-3px,3px)}to{transform:translate(-15px,15px)}}
@keyframes acP2{from{transform:translate(3px,-3px)}to{transform:translate(15px,-15px)}}
@keyframes acTilt{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
@keyframes acShake{from{transform:translateX(-4px) rotate(-6deg)}to{transform:translateX(4px) rotate(6deg)}}
@keyframes acFlip{0%,15%{transform:perspective(120px) rotateX(0)}45%,70%{transform:perspective(120px) rotateX(180deg);opacity:.5}100%{transform:perspective(120px) rotateX(360deg)}}
@keyframes acLift{0%,100%{transform:translateY(10px)}50%{transform:translateY(-8px)}}
@keyframes acScoop{0%,100%{transform:rotate(0)}40%{transform:rotate(-38deg)}70%{transform:rotate(6deg)}}
@keyframes acLay{0%,15%{transform:perspective(120px) rotateX(0)}50%,80%{transform:perspective(120px) rotateX(62deg) translateY(6px)}100%{transform:perspective(120px) rotateX(0)}}
@keyframes acKnock{0%,30%,100%{transform:translateX(0)}35%{transform:translateX(-3px)}42%{transform:translateX(1px)}}
@keyframes acWind{0%{transform:translateX(-6px);opacity:0}30%{opacity:.9}100%{transform:translateX(12px);opacity:0}}
@keyframes acNote{0%,100%{transform:translateY(2px)}50%{transform:translateY(-6px)}}
@keyframes acWheel{0%{transform:translateY(0);opacity:1}100%{transform:translateY(9px);opacity:0}}
@keyframes acKey{0%,100%{transform:translateY(0)}45%{transform:translateY(2px);opacity:.7}}
@keyframes acBlink{0%,100%{opacity:.35}50%{opacity:.8}}
@media (prefers-reduced-motion: reduce){.ac *{animation:none!important}}
`;

let el = null, timer = 0, styled = false;
const seen = new Set();
function style() { if (styled) return; styled = true; const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
function ensure() {
  if (el) return el;
  style();
  el = document.createElement('div'); el.id = 'ac-coach'; el.className = 'ac'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
  document.body.appendChild(el);
  const off = () => { if (el.classList.contains('on')) hide(); };
  addEventListener('pointerdown', (e) => { if (!e.target.closest || !e.target.closest('.ac-help')) off(); }, true);
  addEventListener('wheel', off, { passive: true });
  addEventListener('keydown', off, true);
  return el;
}
const item = (x, lab = true) => { const i = x.indexOf(':'); const k = i < 0 ? x : x.slice(0, i), l = i < 0 ? '' : x.slice(i + 1); return `<div class="ci ci-${k}"><div class="cv">${ICON[k] || ICON.tap}</div>${lab && l ? `<span>${l}</span>` : ''}</div>`; };
function hide() { if (!el) return; el.classList.remove('on'); clearTimeout(timer); }
function show(items, o = {}) {
  if (!items || !items.length) return;
  ensure();
  el.innerHTML = `<div class="ttl">${o.title || w('ttl')}</div><div class="cr">${items.map((x) => item(x)).join('')}</div>` +
    (o.sub ? `<div class="sub">${o.sub}</div>` : '') + (o.noGo ? '' : `<div class="go">${TOUCH ? w('go') : w('goPC')}</div>`);
  void el.offsetWidth; el.classList.add('on');
  const again = o.key != null && seen.has(o.key); if (o.key != null) seen.add(o.key);
  clearTimeout(timer); timer = setTimeout(hide, o.ms || (again ? 3200 : 6500));
}
// 처음 한 번만 (같은 key는 다시 띄우지 않음)
function once(key, items, o = {}) { if (seen.has(key)) return false; show(items, { ...o, key }); return true; }
function icons(items) { style(); return `<div class="ac-icons ac" aria-hidden="true">${items.map((x) => item(x, false)).join('')}</div>`; }
function help(get, pos = {}) {
  ensure();
  const b = document.createElement('button'); b.className = 'ac-help'; b.type = 'button'; b.textContent = '?';
  b.setAttribute('aria-label', w('help')); b.title = w('help');
  Object.assign(b.style, { left: '14px', bottom: 'calc(14px + env(safe-area-inset-bottom))' }, pos);
  b.addEventListener('click', (e) => { e.stopPropagation(); if (el.classList.contains('on')) { hide(); return; } const r = get(); if (r && r.items) show(r.items, { ...r, noGo: true, ms: 6500 }); });
  document.body.appendChild(b);
  return b;
}
export function makeCoach() { return { show, hide, once, icons, help, get on() { return !!el && el.classList.contains('on'); } }; }
export const coachKinds = Object.keys(ICON);
