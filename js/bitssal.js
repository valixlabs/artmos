// A-002 · 빛쌀 — 한 톨의 쌀을 따라가는 연속 스크롤 이야기
// 사실 서술 출처: 진실·화해를위한과거사정리위원회 「대구10월사건 관련 민간인 희생 사건」(jinsil.go.kr/KoreanWar/30.do),
//                「경산 코발트광산 사건」(jinsil.go.kr/KoreanWar/36.do)
import { LATIN, moreLangs, tl } from './i18n-more.js?v=1';
import { sound } from './bitssal-sound.js?v=7';
import { lang, tr, langSwitcher } from './i18n.js?v=10';
import { videoHTML, mountVideos, playVideo, onVideo, stopVideos } from './video.js?v=5';
import { IS_MOBILE, sensor, startCamera, startMic, onMicStop, getPosition, distanceKm, keepAwake } from './sensors.js?v=15';
import { buildScenes, YEARS_AT } from './bitssal-scenes.js?v=16';
import { facePoints, drawPortrait } from './bitssal-faces.js?v=3';
import { shapePoints, inkPoints } from './bitssal-shapes.js?v=1';
import * as MB from './membership.js?v=21';
import { makeCoach } from './coach.js?v=6';
// 전시 번호 — 닫힌 전시를 빼고 다시 매긴 번호(최초의 방 A-001 · 빛쌀 A-002 · 실낱 같은 희망 A-003). 번호가 바뀌면 여기와 bitssal-scenes.js·bitssal.html을 함께
const NUM = 'A-002';
// 앱 안(전시 틀 iframe)에서는 아이폰이 상태 표시줄 높이(safe-area)를 0으로 줌 → 상단 바가 시계 줄과 겹침. 기기 화면 높이로 어림해 채움
{ const inApp = (() => { try { return window.parent !== window && (sessionStorage.getItem('artmos-in-app') === '1' || /[?&]app=1(?:&|$)/.test(location.search)); } catch (e) { return false; } })();
  const setSat = (px) => document.documentElement.style.setProperty('--sat', `${Math.round(px)}px`);
  if (inApp && /iPhone|iPod/.test(navigator.userAgent)) {
    const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top);visibility:hidden'; document.body.appendChild(pr);
    const env = parseFloat(getComputedStyle(pr).paddingTop) || 0; pr.remove();
    if (env < 1) { const h = Math.max(screen.height, screen.width); setSat(h >= 852 ? 59 : h >= 812 ? 47 : 20); } // 다이내믹 아일랜드 59 · 노치 47 · 홈 버튼 20
  }
  addEventListener('message', (e) => { const d = e.data; if (d && d.type === 'artmos:safe' && typeof d.top === 'number' && d.top > 0) setSat(d.top); }); } // 앱이 정확한 값을 보내 주면 그걸 씀
// 화면 문구 (읽기 → 체험 · 내레이션)
const LX = (moreLangs({
  ko: { play: '체험', wait: '위의 이야기를 다 읽으면 체험이 열려요', next: '이야기를 다 읽으면, 아래에서 직접 해 볼 수 있어요.', narr: '내레이션', listen: '듣기', stop: '멈춤', chapter: '장' },
  en: { play: 'Experience', wait: 'This opens once you finish the story above', next: 'When you finish reading, try it yourself just below.', narr: 'Narration', listen: 'Listen', stop: 'Stop', chapter: 'Chapter' },
  zh: { play: '体验', wait: '读完上面的故事后即可体验', next: '读完故事后，可以在下方亲自体验。', narr: '旁白', listen: '收听', stop: '停止', chapter: '第' },
  ja: { play: '体験', wait: '上の物語を読み終えると体験できます', next: '読み終えたら、すぐ下で体験できます。', narr: 'ナレーション', listen: '聴く', stop: '停止', chapter: '章' },
}))[lang] || {};
const SRC1 = tr('진실·화해를위한과거사정리위원회, 「대구10월사건 관련 민간인 희생 사건」');
const SRC2 = tr('진실·화해를위한과거사정리위원회, 「경산 코발트광산 사건」');
const RICE = [255, 248, 230], DIM = [92, 86, 76], RED = [200, 56, 47], WARM = [255, 214, 150];

// ---------------- 미디어 (드라이브 공개 폴더) ----------------
const PH = ['15d1sLu91hipfxO8ddm25u4n7qco7alsc','1MY-CUpUsRSLZhghj0w4i4Hs9bEIZyedL','1ngIx4QLpCHLUA4gwIs5opQ3-g_Uvly5F','1TmD4uyMaMPUqZ5cmIoXWmJeug_JH4n-r','1b4IlSDkHVz2AL_8yG5RsFD62BuCJUcxB','1BHTfhpn-EvynJodo8UQmRpupzAh210pR','1eCURrQmRTLJ-FGiTsDyi0gMN497RFX6P','1YffnDcS7W363-XxsYjjfisna8hSVAn-u','1W0tIK-Gyjw_SCmZQllLGlt2v1ApChOTQ','12FADaTqwJsGPUoeIyqiBeXA-f6rMaZZ7'];
const VD = { main: '1IskIt7_532XzkI-EFmp4HIVoULe07rLm', acc: '1IhotvWTDYgaouAzXPX6IeqXgYHuP4oK-', dark: '1LVBEhxrpaSxzqn0ySEGwjK_WLLLcJ6uZ', light: '1sOsHOO04lWBDgpbmUepU-k42aVMKaksF', doc: '1Ri0vh-D6Hi3DG4noeNJVElIxuYVJLzZi',
  p1: '1eUCOhBt45uu0yZlK_c6Vz0jqUCBbeiBr', p2: '1dMtHJBziALi63Wsqe0ZXONfMbJuNlzjD', p3: '1seN9QKF6RN7IsgijglWuXJYn1K-QFpRh', p4: '1lt1-A70xBVklii3ASgWHdZsjNP_c1xo8', p5: '1mHd8BkmPC2keoUjIaxlUcn2Jc024PxXg', p6: '1GI-K6Pog-J2UPQ9Ns4r07qOTaStNG8Kw' };
const WORK = tr('진시영, 《빛쌀》, 2026');
const img = (id, w = 1400) => `https://lh3.googleusercontent.com/d/${id}=w${w}`;
const thumb = (id) => `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
const photo = (k, cap) => ({ kind: 'photo', id: PH[k], cap: cap || tr('작품 사진 — {w}', { w: WORK }) });
const vid = (id, cap, title) => ({ kind: 'vid', id, cap, title });

// ---------------- 장면 정의 (bitssal-scenes.js) ----------------
// 이야기 중심: 장면마다 순이의 이야기 → 이야기에 맞춘 조작 → 짧은 기록
const TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
// 유료 전시(c005): 입장권·멤버십이 없으면 앞 장면 몇 개만 보여 주고 안내 (결제가 꺼져 있으면 모두 열림)
const CELL = { id: 'c005', title: '빛쌀' };
const LOCKED = !MB.canView(CELL);
const { SCENES: ALL_SCENES, UI, NOTE, LABEL, PARTS } = buildScenes({ lang, IS_MOBILE, TOUCH, PH, VD, photo, vid, SRC1, SRC2 });
const SCENES = LOCKED ? ALL_SCENES.slice(0, MB.previewCount(CELL)) : ALL_SCENES;
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k]);
const CREDITS = `<footer class="bs-credits"><div>
  <h3>${tr('출처와 안내')}</h3>
  <p>${NOTE}</p>
  <p>${tr('역사 서술: ')}${SRC1}(jinsil.go.kr/KoreanWar/30.do), ${SRC2}(jinsil.go.kr/KoreanWar/36.do)</p>
  <p>${tr('밥상·약도·광산 통로 장면은 이해를 돕기 위한 일러스트이며 실제 장소나 인물을 재현하지 않습니다. ‘전시 문안’으로 표시된 문장은 창작 문안으로, 희생자나 유족의 실제 발언이 아닙니다.')}</p>
  <p>${tr('작품: 진시영, 《빛쌀》, 2026 · 기획: ARTMOS (VALIX LAB)')}</p>
  <a class="bs-back" href="./">${(moreLangs({ en: '← Leave this exhibition planet', zh: '← 离开展览行星', ja: '← 展示の惑星を出る' }))[lang] || '← 전시 행성 나가기'}</a></div></footer>`;

// ---------------- DOM 구성 ----------------
const story = document.getElementById('story');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 장 제목이 지나간 뒤 쌀알이 이루는 그 장의 모양 → 이 모양이 그대로 얼굴로 바뀜 · 얼굴 없는 이야기는 이 물건이 얼굴 자리에 올라감
const SHAPE_OF = { life: 'table', hunger: 'jar', demand: 'grain', street: 'lamp', spread: 'map', erased: 'police', boundary: 'shoes', mine: 'bowl', truth: 'seven', share: 'riceball', light: 'flame' };
story.innerHTML = SCENES.map((s, si) => `<section class="scene" id="s-${s.id}" data-i="${si}" data-h="${s.h}" style="height:${s.h}vh">${s.cards.map((c, ci) => cardHTML(s, c, si, ci)).join('')}</section>`).join('') + (LOCKED ? MB.paywallHTML(CELL) : '') + CREDITS;
if (LOCKED) story.addEventListener('click', (e) => { MB.handleMembershipClick(e, { notify: (m) => { const el = document.querySelector('#paywall .mb-state'); if (el) el.textContent = m; }, refresh: () => location.reload() }); });
else MB.enter(CELL).then(MB.passChip); // 입장권이면 이때 24시간 시작
if (window === window.top) import('./app-shop.js?v=27').then((SHOP) => SHOP.loadShop().then(() => { const box = document.querySelector('.bs-credits > div'), html = SHOP.collectBannerHTML(CELL.id); if (box && html) box.insertAdjacentHTML('afterbegin', html); })).catch(() => {}); // 웹에서만
// 카드가 길어져도(작은 화면·번역·이야기 카드) 서로 겹치지 않게: 원래 자리보다 위로는 안 올리고, 앞 카드 밑으로만 밀어냄. 모자라면 장면을 늘림
// 휴대폰 간격(화면 높이 배수) — 2026-11-17 소유자: 빈칸을 줄여 스크롤 속도를 맞춤(79화면 → 약 50화면). 이야기 카드 위에는 이미 얼굴 자리(82svh)가 있어서 그 앞 빈칸은 짧아도 됨
const GAP_M = { chapToFace: 0.5, chapToStory: 0.55, storyToNext: 0.4, playToNext: 0.4, toStory: 0.45, otherToStory: 0.5, toPlay: 0.45, tailPlay: 0.6, tail: 0.45, base: 0.75 }; // chapToFace: 얼굴 있는 이야기는 얼굴 자리가 있어 짧게, 얼굴 없는 이야기는 장 모양이 보일 자리를 남김 · base: 장면 기본 길이(작품·기록 장의 카드 간격)
function relayout() {
  const M = innerWidth < 820, Hh = innerHeight, gap = Math.max(M ? 32 : 40, Hh * (M ? 0.07 : 0.1));
  document.querySelectorAll('.scene').forEach((sc) => {
    const base = (+sc.dataset.h / 100) * innerHeight * (M && sc.id !== 's-prologue' ? GAP_M.base : 1); // 첫 화면(조형물 + 아래 글) 자리는 그대로 — 줄이면 글이 올라가 조형물이 상단 머리와 겹침
    const cards = [...sc.querySelectorAll(':scope > .card')].sort((a, b) => a.dataset.at - b.dataset.at);
    let y = 0;
    let prev = null;
    cards.forEach((c) => {
      // 장 표지 → 이야기, 이야기 → 체험 사이는 띄워서 서로 겹쳐 보이지 않게 → 한 화면에 한 가지만
      const P = (k) => prev && prev.classList.contains(k), C = (k) => c.classList.contains(k);
      let extra;
      if (M) extra = !prev ? 0 : P('chap-open') ? Hh * (c.dataset.face ? GAP_M.chapToFace : GAP_M.chapToStory) : P('story') && !C('story') ? Hh * GAP_M.storyToNext : P('play') ? Hh * GAP_M.playToNext : C('story') ? Hh * (P('story') ? GAP_M.toStory : GAP_M.otherToStory) : C('play') ? Hh * GAP_M.toPlay : 0;
      else extra = !prev ? 0 : P('chap-open') ? Hh * 0.55 : P('story') && !C('story') ? Hh * 0.9 : P('play') ? Hh * 0.6 : C('story') ? Hh * 0.6 : 0; // PC는 예전 그대로
      // 화면 아래에 붙은(고정된) 체험 카드는 높이가 달라지므로, 붙기 전 높이로 계산 → 붙고 떨어질 때 아래 카드가 들썩이지 않게
      const h = c.classList.contains('docked') ? (c._natH || c.offsetHeight) : (c._natH = c.offsetHeight);
      const top = Math.max(+c.dataset.at * base, y + extra); c.style.top = `${Math.round(top)}px`; y = top + h + gap; prev = c;
    });
    const tail = sc.querySelector(':scope > .card.play') ? (M ? GAP_M.tailPlay : 1.1) : (M ? GAP_M.tail : 0.7);
    sc.style.height = `${Math.round(Math.max(base, y + Hh * tail))}px`; // 체험 뒤에도 머물 자리
  });
  cacheGeo();
}
// ---------- 위치 기억 (스크롤 때 매 프레임 레이아웃을 다시 재지 않게) ----------
// 장면·카드의 문서 속 위치를 배치할 때 한 번만 재 두고, 프레임마다는 scrollY만 빼서 씀
const GEO = new Map();
function cacheGeo() {
  const sy = scrollY;
  document.querySelectorAll('.scene').forEach((sc) => {
    const st = sc.getBoundingClientRect().top + sy; GEO.set(sc, { t: st, h: sc.offsetHeight });
    sc.querySelectorAll(':scope > .card').forEach((c) => {
      const ct = st + (parseFloat(c.style.top) || 0), ch = c.classList.contains('docked') ? (c._natH || c.offsetHeight) : c.offsetHeight; GEO.set(c, { t: ct, h: ch });
      const box = c.querySelector(':scope > .st-box'), stage = c.querySelector(':scope > .st-stage'), b = c.classList.contains('chap-open') ? c.querySelector(':scope > b') : null;
      [box, stage, b].forEach((el) => { if (el) GEO.set(el, { t: ct + el.offsetTop, h: el.offsetHeight }); });
    });
  });
  const pg = document.querySelector('.bs-progress'); GEO.set('progBottom', pg ? pg.getBoundingClientRect().bottom : 70);
}
// getBoundingClientRect 대신 쓰는 위치 (top·bottom·height, 화면 기준). 기억에 없으면 그때 잼
function rect(el) {
  const g0 = GEO.get(el); if (!g0) return el.getBoundingClientRect();
  const top = g0.t - scrollY; return { top, bottom: top + g0.h, height: g0.h };
}
let relT = 0, relW = innerWidth, relH = innerHeight; const relSoon = () => { cancelAnimationFrame(relT); relT = requestAnimationFrame(relayout); };
const portraits = () => document.querySelectorAll('canvas.st-face').forEach((c) => drawPortrait(c, c.dataset.face));
relayout(); portraits(); addEventListener('resize', () => { if (innerWidth === relW && Math.abs(innerHeight - relH) < 160) return; relW = innerWidth; relH = innerHeight; relSoon(); portraits(); }); addEventListener('load', relSoon);
if (document.fonts) document.fonts.ready.then(relSoon);
if (window.ResizeObserver) { const ro = new ResizeObserver(relSoon); document.querySelectorAll('.card').forEach((c) => ro.observe(c)); }

function cardHTML(s, c, si, ci) {
  const pos = `style="top:${c.at * 100}%" data-at="${c.at}"`;
  const src = c.src ? `<p class="src">${tr('출처: ')}${esc(c.src)}</p>` : '';
  const obj = c.kind === 'story' && !c.face && SHAPE_OF[s.id] ? SHAPE_OF[s.id] : ''; // 얼굴 없는 이야기 → 그 장의 물건을 얼굴 자리에 (휴대폰)
  if (c.kind === 'story') return `<article class="card story" ${pos}${c.face ? ` data-face="${c.face}"` : ''}${obj ? ` data-obj="${obj}"` : ''}${c.nk ? ` data-nk="${c.nk}"` : ''}>${c.face || obj ? '<div class="st-stage" aria-hidden="true"></div>' : ''}<div class="st-box">${c.chap ? `<p class="chap">${esc(c.chap)}</p>` : ''}<div class="st-top">${c.face ? `<canvas class="st-face" data-face="${c.face}" aria-hidden="true"></canvas>` : ''}<div><p class="st-who"><b>${esc(LABEL)}</b>${esc(c.who)}</p><h2>${esc(c.head)}</h2></div></div>${c.html}${c.first ? `<p class="note st-note">${esc(NOTE)}</p>` : ''}${s.cards.some((d) => d.play && d.at > c.at) ? `<p class="st-next">↓ ${esc(LX.next)}</p>` : ''}</div></article>`;
  if (c.kind === 'record') return `<article class="card rec brief ${c.tone || ''}" ${pos}><p class="rec-label">${tr('기록')}</p><h3>${esc(c.title)}</h3>${c.html}${src}</article>`;
  if (c.kind === 'reveal') return `<article class="card rec reveal-rec" ${pos}><p class="rec-label">${tr('기록')}</p><h3>${esc(c.title)}</h3><div class="blur">${c.html}</div><button class="rv-btn">${tr('기록 읽기')}</button>${src}</article>`;
  if (c.kind === 'correct') return `<article class="card rec reveal-rec correct" ${pos}><p class="rec-label">${tr('기록')}</p><h3>${esc(c.title)}</h3><div class="blur">${c.html}</div><button class="rv-btn">${tr('기록 읽기')}</button><button class="fix-btn" hidden>${tr('기록 바로잡기')}</button><p class="fix-note" hidden>${esc(c.fix)}</p>${src}</article>`;
  if (c.kind === 'choice') return `<article class="card choice" ${pos}>${c.html}<div class="ch-btns"><button data-go="mine">${tr('계속 보기')}</button><button data-sum>${tr('요약만 보기')}</button><button data-go="truth">${tr('다음 장으로')}</button></div><div class="ch-sum" hidden><p>${esc(c.summary)}</p></div></article>`;
  if (c.kind === 'input') return `<article class="card mem" ${pos}><h3>${tr('기억을 위한 한 문장')}</h3><p>${tr('한 문장을 남기면 작은 빛이 되어 떠오릅니다. 쓰지 않아도 끝까지 볼 수 있어요.')}</p><form class="mem-f"><textarea maxlength="120" rows="2" placeholder="${tr('오늘 기억하고 싶은 것 (120자 이내, 이름은 적지 않아도 됩니다)')}" aria-label="${tr('기억을 위한 한 문장')}"></textarea><div class="mem-r"><span class="mem-n">0 / 120</span><button type="submit">${tr('빛으로 남기기')}</button></div></form><p class="note">${tr('남긴 문장은 이 브라우저에만 저장되며 공개되지 않습니다.')}</p></article>`;
  if (c.kind === 'photo') return `<figure class="card ph" ${pos}><button class="ph-btn" data-lb-img="${c.id}" aria-label="${tr('사진 크게 보기')}"><img src="${img(c.id, 1000)}" alt="${esc(c.cap)}" loading="lazy"></button><figcaption>${esc(c.cap)}</figcaption></figure>`;
  if (c.kind === 'vid') return `<figure class="card vd" ${pos}>${vidHTML(c.id, c.title)}<figcaption>${esc(c.cap)}</figcaption></figure>`;
  if (c.kind === 'carousel') return `<div class="card car" ${pos}><div class="car-view">${c.items.map((it, k) => `<button class="car-slide${k ? '' : ' on'}" data-lb-img="${it.id}" aria-label="${esc(it.t)}"><img src="${img(it.id, 1200)}" alt="${esc(it.t)}" loading="lazy"></button>`).join('')}</div>
    <div class="car-txt">${c.items.map((it, k) => `<div class="car-cap${k ? '' : ' on'}"><b>${esc(it.t)}</b><span>${esc(it.d)}</span></div>`).join('')}</div>
    <div class="car-nav"><button class="car-prev" aria-label="${tr('이전 사진')}">←</button>${c.items.map((_, k) => `<i class="${k ? '' : 'on'}"></i>`).join('')}<button class="car-next" aria-label="${tr('다음 사진')}">→</button></div><p class="note">${tr('작품 사진 — {w}', { w: WORK })} · ${tr('사진을 누르면 크게 볼 수 있습니다.')}</p></div>`;
  if (c.kind === 'archive') return `<div class="card arch" ${pos}><p class="kicker">ARCHIVE</p><h2>${tr('작품의 기록')}</h2><p>${tr('《빛쌀》이 만들어진 과정과 다큐멘터리, 작업 영상과 사진을 모았습니다. 눌러서 재생하세요.')}</p>
    <div class="arch-doc">${vidHTML(VD.doc, tr('《빛쌀》 다큐멘터리'))}<p class="note">${tr('《빛쌀》 다큐멘터리 · 용량이 커서 재생까지 시간이 걸릴 수 있습니다.')}</p></div>
    <h3>${tr('작업 영상')}</h3><div class="arch-grid">${['p1', 'p2', 'p3', 'p4', 'p5', 'p6'].map((k, i) => `<button class="arch-v" data-lb-vid="${VD[k]}"><img src="${thumb(VD[k])}" alt="" loading="lazy" onerror="this.remove()"><span>▶ ${tr('작업 영상 {n}', { n: String(i + 1).padStart(2, '0') })}</span></button>`).join('')}</div>
    <h3>${tr('사진')}</h3><div class="arch-grid ph6">${PH.map((id, i) => `<button class="arch-p" data-lb-img="${id}" aria-label="${tr('사진 크게 보기')} ${i + 1}"><img src="${img(id, 500)}" alt="" loading="lazy"></button>`).join('')}</div>
    <p class="note">${tr('영상·사진: ')}${WORK}</p></div>`;
  if (c.kind === 'open') return `<header class="card chap-open" ${pos} aria-label="${esc(c.num)} ${esc(c.title)}"><small>${esc(c.num)}</small><b>${esc(c.title)}</b><i aria-hidden="true"></i></header>`;
  if (c.play) return `<article class="card play" ${pos}><p class="play-tag">${esc(LX.play)}</p>${c.html}</article>`;
  return `<article class="card ${c.kind || ''}" ${pos}>${c.html}</article>`;
}
function vidHTML(id, title) { // 썸네일만 먼저, 누르면 그때 재생 (video.js)
  return videoHTML(id, { title: title || tr('영상 재생'), cls: 'bs-video', btn: 'vplay' });
}


// ---------- 자동 재생 / 입장 화면 ----------
function sndGate(kicker, title, onStart) {
  const g = document.createElement('div'); g.className = 'snd-gate'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', tr('소리와 함께 입장'));
  g.innerHTML = `<div class="g-in"><p class="g-k">${kicker}</p><p class="g-t">${title}</p><button class="g-b"><i><b></b><b></b><b></b></i>${tr('입장하기')}</button><button class="g-s">${tr('소리 없이 보기')}</button><p class="g-n">${tr('헤드폰을 권장합니다')}</p></div>`;
  document.body.appendChild(g);
  const close = () => { g.classList.add('out'); setTimeout(() => g.remove(), 1000); };
  g.querySelector('.g-s').addEventListener('click', (e) => { e.stopPropagation(); onStart(false); close(); });
  g.addEventListener('click', () => { onStart(true); close(); });
  return close;
}

// 사운드: 첫 터치/클릭/키 입력에서 시작 (브라우저 자동재생 정책), 상단 버튼으로 켜고 끄기
const sndBtn = document.querySelector('.bs-snd');
let sndUserOff = (() => { try { return localStorage.getItem('xpace-sound') === 'off'; } catch (e) { return false; } })();
function sndUI() { sndBtn.classList.toggle('on', sound.on); sndBtn.setAttribute('aria-pressed', String(sound.on)); sndBtn.querySelector('span').textContent = sound.on ? tr('소리 켜짐') : tr('소리 켜기'); }
sndBtn.addEventListener('click', (e) => { e.stopPropagation(); const v = sound.toggle(); sndUserOff = !v; narr.set(v); try { localStorage.setItem('xpace-sound', v ? 'on' : 'off'); } catch (e2) {} setTimeout(sndUI, 30); });
// 내레이션: 순이의 이야기를 읽어 줌 (기기 음성). 말하는 동안 배경 소리는 낮춤
// 내레이션(기기 음성)은 껐음 — ElevenLabs 녹음이 준비되면 녹음 파일로 다시 붙임 (bitssal-narrator.js는 남겨 둠)
// 내레이션 녹음 (2026-11-18): assets/narration/<언어>/<언어>_<장>.mp3 — 지금은 한국어만. 소리를 켠 사람에게만 재생.
// 이야기 글이 나타나면 그 카드의 녹음을 틀고(배경 소리는 낮춤), 카드가 화면을 벗어나면 멈춤. 녹음이 끝나야 체험이 열림.
const NARR_LANGS = ['ko'];
const narr = (() => {
  const ok = NARR_LANGS.includes(lang) && typeof Audio !== 'undefined';
  const au = ok ? new Audio() : null; if (au) { au.preload = 'auto'; au.playsInline = true; au.setAttribute('playsinline', ''); }
  const url = (k) => `assets/narration/${lang}/${lang}_${k}.mp3?v=1`;
  const fetched = new Set(), missing = new Set();
  let cur = null, unlocked = false, blocked = false, enabled = true, safety = 0;
  const silent = () => { const n = 2205, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0))); // 0.1초 무음 (아이폰 재생 풀기용)
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    return URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); };
  const release = (c) => { if (c) c._narrWait = false; clearTimeout(safety); };
  const api = {
    card: null,
    unlock() { // 손가락으로 누를 때 무음을 한 번 틀어 둠. 이미 읽어 주는 중이면 건드리지 않음
      blocked = false; if (!au || unlocked || cur) return; unlocked = true;
      try { au.src = silent(); const pr = au.play(); if (pr) pr.then(() => { if (!cur) au.pause(); }).catch(() => {}); } catch (e) {} },
    set(v) { enabled = v; if (!v) api.stop(); },
    prefetch(c) { const k = c && c.dataset.nk; if (!au || !k || fetched.has(k)) return; fetched.add(k); fetch(url(k)).then((r) => { if (!r.ok) missing.add(k); }).catch(() => {}); },
    stop() { if (!cur) return; try { au.pause(); } catch (e) {} release(cur); cur.classList.remove('narrating'); cur = null; api.card = null; sound.duck(1); },
    follow(c) {
      if (!au) return;
      if (cur) { // 지금 읽어 주는 카드: 글 상자가 화면에서 벗어나거나, 소리를 끄면 멈춤
        const b = rect(cur.querySelector(':scope > .st-box') || cur);
        if (!enabled || !sound.on || state.videoOn || b.bottom < innerHeight * 0.05 || b.top > innerHeight * 0.95 || (c && c !== cur)) api.stop(); else return;
      }
      if (!c || blocked || !enabled || !sound.on || state.videoOn || !c._shown || c._narrDone) return;
      const k = c.dataset.nk; if (!k || missing.has(k)) return;
      cur = c; api.card = c; c._narrWait = true; c.classList.add('narrating');
      au.src = url(k); au.currentTime = 0; sound.duck(0.35);
      const onEnd = () => { if (cur !== c) return; c._narrDone = true; api.stop(); };
      au.onended = onEnd; au.onerror = () => { missing.add(k); onEnd(); };
      au.onloadedmetadata = () => { clearTimeout(safety); safety = setTimeout(() => release(c), (au.duration || 30) * 1000 + 4000); }; // 멈춰도 체험이 영영 잠기지 않게
      au.muted = false; const pr = au.play(); if (pr) pr.catch(() => { release(c); if (cur === c) { cur.classList.remove('narrating'); cur = null; api.card = null; sound.duck(1); } unlocked = false; blocked = true; }); // 막히면 다음 터치 때 다시
    },
  };
  if (location.hash === '#debug') window.__narr = { au, api, get cur() { return cur; } }; // 시험용
  return api;
})();
// 아이폰은 소리 파일을 처음 한 번 손가락으로 눌렀을 때 틀어야 이후에도 재생됨 → 첫 터치에서 풀어 둠
['pointerdown', 'touchend', 'keydown'].forEach((ev) => addEventListener(ev, () => narr.unlock(), { passive: true }));
const GEST = ['pointerdown', 'keydown', 'touchstart'];
const firstGesture = (e) => {
  if (e.target && e.target.closest && e.target.closest('.bs-snd, .snd-gate')) return; // 버튼은 자체 처리
  GEST.forEach((ev) => removeEventListener(ev, firstGesture));
  if (!sndUserOff && !sound.on) sound.start().then(sndUI).catch(() => {});
  narr.unlock();
  if (closeGate) { closeGate(); closeGate = null; }
};
GEST.forEach((ev) => addEventListener(ev, firstGesture, { passive: true }));
let closeGate = null;
function autoSound() {
  if (sndUserOff) return;
  sound.tryAuto().then((ok) => {
    if (ok) { GEST.forEach((ev) => removeEventListener(ev, firstGesture)); sndUI(); return; }
    closeGate = sndGate(tr('A-003 · 진시영').replace('A-003', NUM), tr('빛쌀 — 80년의 기억'), (withSound) => {
      GEST.forEach((ev) => removeEventListener(ev, firstGesture));
      sensor.enable();
      if (withSound) { sound.start().then(sndUI); narr.unlock(); }
      else { sndUserOff = true; sndUI(); narr.set(false); }
    });
  });
}

// 언어 선택 · 상단 문구
langSwitcher(document.querySelector('.bs-top'), { before: document.querySelector('.bs-menu-btn'), cls: 'bs-lang' });
if (lang !== 'ko') {
  document.querySelector('.bs-menu-btn').textContent = tr('이야기 목차');
  document.querySelector('.bs-title').textContent = NUM + ' · ' + tr('빛쌀 — 80년의 기억').split(' — ')[0];
  document.title = `${NUM} · ${tr('빛쌀 — 80년의 기억')} | ARTMOS`;
  sndUI();
}

// 목차 / 진행 막대
const menu = document.getElementById('bs-menu'), menuBtn = document.querySelector('.bs-menu-btn');
menu.innerHTML = `<ol>${SCENES.map((s, i) => `${i === 0 || s.part !== SCENES[i - 1].part ? `<li class="m-part">${esc(PARTS[(s.part || 1) - 1])}</li>` : ''}<li><a href="#s-${s.id}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s.title)}</a></li>`).join('')}</ol>`;
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus(); } });
addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.bs-menu, .bs-menu-btn')) { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); } });
menuBtn.addEventListener('click', () => { menu.querySelectorAll('a').forEach((a, k) => (k === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); menu.hidden = !menu.hidden; menuBtn.setAttribute('aria-expanded', String(!menu.hidden)); });
menu.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); jump(a.getAttribute('href').slice(3)); menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); });
const prog = document.querySelector('.bs-progress');
prog.style.gridTemplateColumns = `repeat(${SCENES.length}, 1fr)`;
prog.innerHTML = SCENES.map((s, i) => `<button title="${esc(s.title)}" data-id="${s.id}" class="part${s.part || 1}"><i></i></button>`).join('');
prog.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) jump(b.dataset.id); });
// 휴대폰: 상단 바(머리·진행 막대)는 아래로 스크롤하면 숨고, 위로 올리면 다시 나옴 (2026-11-17 소유자). 맨 위·목차를 연 동안은 늘 보임. PC는 그대로
{ let lastY = scrollY, acc = 0, hidden = false, tick = 0;
  const setTop = (h) => { if (h !== hidden) { hidden = h; document.body.classList.toggle('top-hide', h); } };
  addEventListener('scroll', () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0;
    const y = scrollY, d = y - lastY; lastY = y;
    if (innerWidth >= 820 || y < 120 || !menu.hidden) { acc = 0; setTop(false); return; }
    acc = (acc > 0) === (d > 0) ? acc + d : d; // 같은 방향으로 움직인 거리만 모음 (손 떨림에 깜빡이지 않게)
    if (acc > 24) setTop(true); else if (acc < -14) setTop(false);
  }); }, { passive: true });
  menuBtn.addEventListener('click', () => setTop(false)); }
function jump(id) { const el = document.getElementById('s-' + id); if (!el) return; const top = el.offsetTop + 2; window.scrollTo({ top, behavior: reduced || Math.abs(top - scrollY) > innerHeight * 3 ? 'auto' : 'smooth' }); } // 먼 장은 바로 (수십 화면을 훑으며 지나가지 않게)
// 이어서 보기(2026-12-28): 보던 장을 이 기기에만 기억해 두었다가, 다시 들어오면 첫 화면에서 이어 볼 수 있게
const RES_KEY = 'artmos-bitssal-at';
const resume = (() => {
  const at = (() => { try { return localStorage.getItem(RES_KEY); } catch (e) { return null; } })(), i = SCENES.findIndex((s) => s.id === at);
  let b = null;
  if (i >= 2) { const s = SCENES[i];
    b = document.createElement('button'); b.type = 'button'; b.className = 'bs-resume'; b.innerHTML = `<small>${moreLangs({ ko: '이어서 보기', en: 'Continue', zh: '继续观看', ja: '続きから見る' })[lang] || '이어서 보기'}</small><b>${esc(s.title)}</b><i aria-hidden="true">→</i>`;
    b.addEventListener('click', () => { jump(s.id); }); document.body.appendChild(b); }
  let saved = at;
  return { step(k) { if (b) b.classList.toggle('on', k === 0 && scrollY < innerHeight * 0.35 && !document.querySelector('.snd-gate:not(.out)'));
    const id = k >= SCENES.length - 1 ? '' : k >= 2 ? SCENES[k].id : saved; if (id === saved) return; saved = id; try { if (id) localStorage.setItem(RES_KEY, id); else localStorage.removeItem(RES_KEY); } catch (e) {} } };
})();

// 카드 등장
const reading = new Set(); // 이야기 카드를 읽는 동안 화면 위 큰 숫자·라벨을 흐리게 (작은 화면)
const io = new IntersectionObserver((es) => { es.forEach((e) => { e.target.classList.toggle('in', e.isIntersecting); if (e.target.classList.contains('story')) { if (e.isIntersecting) reading.add(e.target); else reading.delete(e.target); } }); document.body.classList.toggle('reading', reading.size > 0); }, { rootMargin: '-12% 0px -12% 0px' });
document.querySelectorAll('.card').forEach((c) => io.observe(c));

// 이야기 문단은 하나씩: 카드가 보이면 얼굴이 먼저 그려지고, 그다음 문단을 읽을 만큼 시간을 두고 차례로 띄움.
// 화면에서 카드가 벗어나면 기다렸다가 돌아오면 이어서. 다 읽으면 그 장의 체험이 열림.
const APPMODE = () => innerWidth < 820; // 휴대폰(앱): 얼굴 → 글 → 체험을 따로따로. PC는 예전대로
const SEQ_RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seqParas = (c) => [...c.querySelectorAll('p')].filter((p) => !p.matches('.st-who, .chap'));
document.querySelectorAll('.card.story').forEach((c) => { c.classList.add('seq'); seqParas(c).forEach((p) => p.classList.add('seq-p')); });
// 체험 카드는 바로 앞 이야기 카드를 다 읽을 때까지 잠김
document.querySelectorAll('.scene').forEach((sc) => {
  const cards = [...sc.querySelectorAll(':scope > .card')].sort((a, b) => a.dataset.at - b.dataset.at); let lastStory = null;
  cards.forEach((c) => { if (c.classList.contains('story')) lastStory = c; else if (c.classList.contains('play') && lastStory) { c._story = lastStory; (lastStory._plays = lastStory._plays || []).push(c); c.classList.add('locked'); c.insertAdjacentHTML('afterbegin', `<p class="lock-note">${esc(LX.wait)}</p>`); } });
});
// 체험 방법 안내(2026-12-05 소유자: 자연선택처럼 — 체험 카드가 열려 화면에 들어오면 반투명 아이콘으로, 장마다 한 번)
const coach = makeCoach();
const CL = moreLangs({
  ko: { knockLamp: '폰 뒷면 톡톡', scoop: '숙였다 들어 밥 뜨기', pot: '솥 누르기', bowl: '그릇 누르고 있기', shakeJar: '흔들어 쌀독 털기', tapJar: '쌀독 눌러 털기', grab: '길게 눌러 붙잡기', turn: '제자리에서 한 바퀴', tiltGo: '기울이면 그쪽으로', gather: '누르면 모여요', still: '가만히 들고 있기', flip: '엎어 두기', wait: '마우스를 멈추고 기다리기', geo: '버튼 눌러 거리 보기', blow: '후~ 불기', rub: '문지르기', torch: '누른 곳이 손전등', torchPC: '커서가 손전등', bowl1: '누르면 한 그릇', years: '길게 누르면 해마다', lamp: '눌러서 빛 켜기', lift: '하늘로 들어 올리기', flow: '기울이면 쌀이 흘러요' },
  en: { knockLamp: 'Tap the back of the phone', scoop: 'Tip down, lift to scoop', pot: 'Tap the pot', bowl: 'Hold a bowl', shakeJar: 'Shake the rice jar', tapJar: 'Tap the jar', grab: 'Hold to keep', turn: 'Turn around once', tiltGo: 'Tilt to walk', gather: 'Tap to gather', still: 'Hold still', flip: 'Lay it face down', wait: 'Keep the mouse still', geo: 'Tap to see the distance', blow: 'Blow gently', rub: 'Rub', torch: 'Your touch is a torch', torchPC: 'Your cursor is a torch', bowl1: 'Tap for a bowl', years: 'Hold for year after year', lamp: 'Tap to light', lift: 'Lift to the sky', flow: 'Tilt and the rice flows' },
  zh: { knockLamp: '轻敲手机背面', scoop: '前倾再抬起盛饭', pot: '点锅', bowl: '按住饭碗', shakeJar: '摇米缸', tapJar: '点米缸', grab: '长按留住', turn: '原地转一圈', tiltGo: '倾斜就走过去', gather: '点击聚集', still: '静静拿着', flip: '扣放手机', wait: '鼠标别动，等待', geo: '点按钮看距离', blow: '轻轻吹气', rub: '擦拭', torch: '按下处如手电', torchPC: '光标如手电', bowl1: '点一下一碗饭', years: '长按一年又一年', lamp: '点亮灯光', lift: '举向天空', flow: '倾斜米就流动' },
  ja: { knockLamp: 'スマホの背面をトントン', scoop: '前に傾けて持ち上げ、ご飯をすくう', pot: '釜をタップ', bowl: '茶碗を長押し', shakeJar: '振って米びつを払う', tapJar: '米びつをタップ', grab: '長押しで留める', turn: 'その場で一回り', tiltGo: '傾けた方へ歩く', gather: 'タップで集まる', still: 'じっと持つ', flip: '伏せて置く', wait: 'マウスを止めて待つ', geo: 'ボタンで距離を見る', blow: 'ふーっと吹く', rub: 'こする', torch: '触れた所が懐中電灯', torchPC: 'カーソルが懐中電灯', bowl1: 'タップで一杯', years: '長押しで毎年', lamp: 'タップで灯す', lift: '空へ持ち上げる', flow: '傾けると米が流れる' },
});
const cl = (k) => (CL[lang] || CL.ko)[k] || CL.ko[k];
const PLAY_COACH = IS_MOBILE ? {
  life: ['scoop:scoop', 'tap:pot'], hunger: ['shake:shakeJar', 'hold:grab'], demand: ['turn:turn', 'tilt:tiltGo', 'tap:gather'], street: ['still:still', 'flip:flip'],
  spread: ['tap:geo'], erased: ['blow:blow', 'rub:rub'], mine: ['tap:torch'], truth: ['tap:bowl1', 'hold:years'], light: ['knock:knockLamp', 'lift:lift'], work: ['tilt:flow'],
} : {
  life: ['hold:bowl'], hunger: ['tap:tapJar', 'hold:grab'], demand: ['tap:gather'], street: ['still:wait'], erased: ['rub:rub'], mine: ['hover:torchPC'], truth: ['tap:bowl1', 'hold:years'], light: ['tap:lamp'],
};
const coachItems = (id) => (PLAY_COACH[id] || []).map((x) => { const [k, l] = x.split(':'); return k + ':' + cl(l); });
document.querySelectorAll('.card.play').forEach((c) => { const id = (c.closest('.scene') || {}).id; const a = PLAY_COACH[id && id.slice(2)]; if (a) { const tag = c.querySelector('.play-tag'); (tag || c.firstChild) && (tag ? tag.insertAdjacentHTML('afterend', coach.icons(a.map((x) => x.split(':')[0]))) : c.insertAdjacentHTML('afterbegin', coach.icons(a.map((x) => x.split(':')[0])))); } });
// 스크롤이 멈췄을 때만 띄우고(지나가는 중에 떴다 사라지지 않게), 그 체험을 벗어나면 바로 거둠 — 다음 장의 글을 가리던 것 고침(2026-12-28)
let coachAt = null, coachY = 0;
setInterval(() => {
  if (document.hidden) return;
  let here = null;
  for (const c of document.querySelectorAll('.card.play:not(.locked)')) {
    const id = ((c.closest('.scene') || {}).id || '').slice(2); if (!PLAY_COACH[id]) continue;
    const r = c.getBoundingClientRect(); if (c.classList.contains('docked') || (r.top > innerHeight * 0.05 && r.bottom < innerHeight * 0.98 && r.height > 0)) { here = id; break; }
  }
  if (coachAt && coach.on && (here !== coachAt || Math.abs(scrollY - coachY) > innerHeight * 0.2)) coach.hide();
  if (here && scrollV < 60 && lb.hidden && menu.hidden && coach.once('play:' + here, coachItems(here))) { coachAt = here; coachY = scrollY; }
}, 300);
function unlockAfter(c) { c.classList.add('done'); (c._plays || []).forEach((pl) => { pl.classList.remove('locked'); pl.classList.add('opened'); }); }
function runSeq(c) {
  if (c._seq) return; c._seq = true;
  const ps = seqParas(c);
  if (SEQ_RM) { c._shown = true; ps.forEach((p) => p.classList.add('shown')); unlockAfter(c); return; }
  // 쌀알 얼굴이 먼저 그려지고(1.4초) → 문단이 함께 나타남 → 읽을 시간이 지나면 체험이 열림
  const chars = ps.reduce((n, p) => n + p.textContent.trim().length, 0);
  let wait = APPMODE() ? 400 : 1400, read = Math.max(4000, Math.min(14000, chars * (LATIN ? 18 : 45))), shown = false;
  const tick = () => {
    const bx = (APPMODE() && c.querySelector('.st-box') || c).getBoundingClientRect(), seen = APPMODE() ? bx.top < innerHeight * 0.85 && bx.bottom > innerHeight * 0.1 : c.classList.contains('in'); // 글 상자가 올라와야 시작 (얼굴 자리만 보일 땐 기다림)
    if (!seen) { if (bx.bottom < 0) { ps.forEach((p) => p.classList.add('shown')); unlockAfter(c); return; } setTimeout(tick, 400); return; } // 화면 밖이면 멈춤, 이미 지나 내려갔으면 열어 둠
    if (!shown) { if ((wait -= 200) > 0) { setTimeout(tick, 200); return; } shown = true; c._shown = true; ps.forEach((p, k) => setTimeout(() => p.classList.add('shown'), k * 350)); }
    if ((read -= 200) > 0 || c._narrWait) { setTimeout(tick, 200); return; } // 녹음을 듣는 중이면 끝날 때까지 기다림
    unlockAfter(c);
  };
  tick();
}
{ const so = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) runSeq(e.target); }), { threshold: 0.35 }); document.querySelectorAll('.card.story').forEach((c) => so.observe(c)); }

// 기록 읽기 / 바로잡기
document.querySelectorAll('.reveal-rec').forEach((c) => {
  const rv = c.querySelector('.rv-btn'), fix = c.querySelector('.fix-btn');
  rv.addEventListener('click', () => { sound.ping('reveal'); c.classList.add('open'); rv.hidden = true; if (fix) fix.hidden = false; });
  fix && fix.addEventListener('click', () => { sound.ping('fix'); c.classList.add('fixed'); fix.hidden = true; c.querySelector('.fix-note').hidden = false; });
});
// 선택 카드
document.querySelectorAll('.choice').forEach((c) => {
  c.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => jump(b.dataset.go)));
  c.querySelector('[data-sum]').addEventListener('click', (e) => { const s = c.querySelector('.ch-sum'); s.hidden = !s.hidden; e.target.textContent = s.hidden ? tr('요약만 보기') : tr('요약 닫기'); });
});

// 영상: 눌렀을 때만 불러오기
mountVideos(story);
// 영상을 보는 동안: 배경 소리 낮추고 쌀알 캔버스는 쉬게 함 (휴대폰에서 영상이 끊기지 않도록)
onVideo('play', () => { state.videoOn = true; narr.stop(); sound.duck(0.15); });
onVideo('stop', () => { state.videoOn = false; sound.duck(1); });
// 라이트박스
const lb = document.createElement('div'); lb.className = 'lb'; lb.hidden = true; lb.innerHTML = '<button class="lb-x" aria-label="' + tr('닫기') + '">×</button><div class="lb-in"></div>'; document.body.appendChild(lb);
function openLB(html) { narr.stop(); lb.querySelector('.lb-in').classList.remove('img-miss'); lb.querySelector('.lb-in').innerHTML = html; lb.hidden = false; document.body.classList.add('lb-open'); }
function closeLB() { stopVideos(); sound.duck(1); lb.hidden = true; lb.querySelector('.lb-in').innerHTML = ''; document.body.classList.remove('lb-open'); }
lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('.lb-x')) closeLB(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) closeLB(); });
document.addEventListener('click', (e) => {
  const i = e.target.closest('[data-lb-img]'), v = e.target.closest('[data-lb-vid]');
  if (i) openLB(`<img src="${img(i.dataset.lbImg, 2200)}" alt=""><p>${tr('작품 사진 — {w}', { w: WORK })}</p>`);
  if (v) { openLB(`<div class="lb-vid">${videoHTML(v.dataset.lbVid, { title: tr('작업 영상'), w: 1600 })}</div><p>${tr('작업 영상')} — ${WORK}</p>`); const el = lb.querySelector('.vx-v'); mountVideos(lb); playVideo(el); }
});
// 사진이 안 오면: 다른 주소로 한 번 더 → 그래도 안 되면 깨진 그림 대신 안내 글 (2026-12-28)
const MISS = moreLangs({ ko: '사진을 불러오지 못했어요', en: 'This photo could not be loaded', zh: '照片未能加载', ja: '写真を読み込めませんでした' })[lang] || '사진을 불러오지 못했어요';
document.addEventListener('error', (e) => {
  const im = e.target; if (!im || im.tagName !== 'IMG' || !im.closest('#story, .lb')) return;
  const m = /googleusercontent\.com\/d\/([\w-]+)/.exec(im.src); if (m && !im._alt) { im._alt = im.src; im.src = `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`; return; }
  const box = im.closest('.ph-btn, .car-slide, .arch-p, .lb-in'); if (box) { box.classList.add('img-miss'); box.dataset.miss = MISS; }
}, true);
document.addEventListener('load', (e) => { const im = e.target; if (im && im.tagName === 'IMG') { const b = im.closest('.img-miss'); if (b) b.classList.remove('img-miss'); } }, true);
addEventListener('online', () => document.querySelectorAll('.img-miss img').forEach((im) => { const u = im._alt || im.src; im._alt = null; im.src = u; })); // 인터넷이 돌아오면 다시
// 캐러셀
document.querySelectorAll('.car').forEach((c) => {
  const sl = [...c.querySelectorAll('.car-slide')], cp = [...c.querySelectorAll('.car-cap')], dots = [...c.querySelectorAll('.car-nav i')]; let k = 0;
  const go = (n) => { k = (n + sl.length) % sl.length; [sl, cp, dots].forEach((arr) => arr.forEach((el, j) => el.classList.toggle('on', j === k))); state.carK = k; sound.ping('slide'); };
  c.querySelector('.car-prev').addEventListener('click', () => go(k - 1)); c.querySelector('.car-next').addEventListener('click', () => go(k + 1));
  dots.forEach((d, j) => d.addEventListener('click', () => go(j)));
  let sx = null; const v = c.querySelector('.car-view');
  v.addEventListener('pointerdown', (e) => (sx = e.clientX)); v.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 40) { go(k + (e.clientX < sx ? 1 : -1)); c._sw = true; } sx = null; });
  v.addEventListener('click', (e) => { if (c._sw) { c._sw = false; e.stopPropagation(); e.preventDefault(); } }, true);
});
// 한 톨 보태기
document.querySelectorAll('.add-voice').forEach((b) => b.addEventListener('click', () => { state.voice = Math.min(200, state.voice + 1); sound.ping('voice'); sensor.vibrate(12); document.querySelectorAll('.voice-n').forEach((n) => (n.textContent = state.voice)); }));

// ---------------- 캔버스 / 입자 ----------------
const cv = document.getElementById('stage'), g = cv.getContext('2d');
const glass = document.getElementById('glass');
const hud = { clock: document.querySelector('.hud-clock'), count: document.querySelector('.hud-count'), year: document.querySelector('.hud-year'), depth: document.querySelector('.hud-depth'), tip: document.querySelector('.hud-tip') };
const labelsEl = document.getElementById('labels');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SPR = new Map(); // 쌀알 그림 미리 그려 두기 (색·크기별)
let DPR_M = 1.5; // 휴대폰 캔버스 배율 — 계속 느리면 1로 내림(2026-12-18 소유자: 끊김)
let W = 0, H = 0, DPR = Math.min(devicePixelRatio, 2), CX = 0, CY = 0, R = 0, mobile = false;
function resize() {
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio, W < 820 ? DPR_M : 2); SPR.clear(); // 휴대폰은 1.5배로 (쌀알은 작아서 차이가 거의 없고 훨씬 가벼움)
  cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  mobile = W < 820; CX = mobile ? W / 2 : W * 0.64; CY = mobile ? H * 0.38 : H * 0.5; /* 휴대폰: 아래쪽은 체험 안내 자리 */ R = Math.min(mobile ? W * 0.42 : W * 0.3, H * 0.36);
}
// 휴대폰에서 스크롤할 때 주소창이 접히며 높이만 조금 바뀌는 건 무시 (캔버스를 다시 만들면 끊김)
const smallResize = () => innerWidth === W && Math.abs(innerHeight - H) < 160;
resize(); addEventListener('resize', () => { if (!smallResize()) resize(); });

const N = 1900;
const X = new Float32Array(N), Y = new Float32Array(N), A = new Float32Array(N), ROT = new Float32Array(N);
const TX = new Float32Array(N), TY = new Float32Array(N), TA = new Float32Array(N);
const C = new Uint8Array(N), R1 = new Float32Array(N), R2 = new Float32Array(N), R3 = new Float32Array(N);
for (let i = 0; i < N; i++) { R1[i] = Math.random(); R2[i] = Math.random(); R3[i] = Math.random(); X[i] = Math.random() * innerWidth; Y[i] = Math.random() * innerHeight; ROT[i] = Math.random() * 6.28; }
const COLORS = [RICE, DIM, RED, WARM];

const ptr = { x: -1, y: -1, in: false, t: 0 };
addEventListener('pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; ptr.t = performance.now(); });
// 터치: 누른 곳을 잠시(2.5초) 커서처럼 사용
addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' || e.target.closest('.card, .bs-top, .bs-menu, .bs-progress, .lab, .lb')) return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.in = true; ptr.t = performance.now(); });
cv.addEventListener && document.addEventListener('contextmenu', (e) => { if (TOUCH && !e.target.closest('.card, a, textarea')) e.preventDefault(); });
document.addEventListener('pointerleave', () => { ptr.in = false; });

const sm = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => sm((p - a) / (b - a));

// 상태 (인터랙션)
let stopARref = null;
const state = { entered: false, share: 0, balls: [], memories: [], bowls: new Array(10).fill(0), voice: 0, hold: 0, lamps: [], rub: new Float32Array(900), carK: 0, flowT: 0, jar: 0, jarOut: 0, wait: 0, dawn: false, july: 0, brotherLight: false };
if (location.hash === '#debug') window.__bs = state; // 시험용
const TROT = new Float32Array(N);
let ptrDown = false;
addEventListener('pointerdown', (e) => { if (!e.target.closest('.card, .bs-top, .bs-menu, .bs-progress, .lab, .lb')) { ptrDown = true; state.ptrDownAt = performance.now(); ptr.x = e.clientX; ptr.y = e.clientY; } });
addEventListener('pointerup', () => (ptrDown = false)); addEventListener('pointercancel', () => (ptrDown = false));
try { state.memories = JSON.parse(localStorage.getItem('xpace-bitssal-v2') || '[]'); } catch (e) {}

// 지도 노드 (약도, 상대 좌표)
const DAEGU = [
  { k: 'station', name: tr('대구역'), x: -0.15, y: -0.55, text: tr('10월 1일 저녁, 경찰과 철도노조원이 충돌하고 경찰이 발포한 곳.') },
  { k: 'hall', name: tr('공회당 · 시투 사무실'), x: 0.35, y: -0.25, text: tr('노동자 시위대가 모여든 곳. 10월 2일 오후에도 이 일대에서 발포가 있었다.') },
  { k: 'city', name: tr('대구부청'), x: -0.6, y: 0.1, text: tr('10월 1일 오전, 시민 1,000여 명이 쌀을 요구한 곳.') },
  { k: 'police', name: tr('대구경찰서'), x: 0.15, y: 0.42, text: tr('10월 2일, 학생과 시민이 행진해 점거한 곳.') },
];
const REGIONS = [
  { name: tr('경북'), x: 0.38, y: 0.02, day: 1 }, { name: tr('경남'), x: 0.2, y: 0.55, day: 7 },
  { name: tr('충북'), x: -0.02, y: -0.3, day: 17 }, { name: tr('충남'), x: -0.45, y: -0.25, day: 17 },
  { name: tr('경기 · 황해'), x: -0.35, y: -0.75, day: 20 }, { name: tr('강원'), x: 0.3, y: -0.7, day: 29 },
  { name: tr('전남'), x: -0.5, y: 0.6, day: 29 }, { name: tr('전북'), x: -0.5, y: 0.18, day: 79 },
];
// 위도·경도 → 번짐 지도 좌표(R 단위). 지역 덩어리 자리에 맞춘 대략의 약도 투영 (대구 ≈ 0.45, 0.1)
const geoXY = (lat, lon) => { let x = (lon - 127.7) * 0.5, y = -0.52 * (lat - 36.06); const gx = 0.45, gy = 0.1, dx = x - gx, dy = y - gy, d = Math.hypot(dx, dy);
  const far = Math.hypot(x, y) > 1.15; if (far) { const k = 1.05 / Math.max(d, 1e-6); x = gx + dx * k; y = gy + dy * k; } return { x, y, far }; }; // 지도 밖(해외 등)이면 대구에서 그 방향으로 지도 끝에 둠
const DAEGU_XY = { x: 0.45, y: 0.1 };
const GEO_T = moreLangs({ ko: ['지금 나', '대구', '약도 · 실제 위치와 조금 다를 수 있어요.'], en: ['You are here', 'Daegu', 'Sketch map · may differ slightly from actual positions.'], zh: ['我在这里', '大邱', '示意图 · 可能与实际位置略有不同。'], ja: ['今の私', '大邱', '略図 · 実際の位置と少し異なる場合があります。'] })[lang] || ['지금 나', '대구', '약도 · 실제 위치와 조금 다를 수 있어요.'];
function geoTrail(now) { // 내 자리에서 대구까지 쌀알이 한 줄로 이어짐 (2.5초에 걸쳐 그려지고, 그 뒤엔 대구 쪽으로 천천히 흐름)
  const G = state.geo; if (!G) return;
  const mx = CX + G.x * R, my = CY + G.y * R, dx = CX + DAEGU_XY.x * R, dy = CY + DAEGU_XY.y * R, pr = Math.min(1, (now - G.t0) / 2500), L = Math.hypot(dx - mx, dy - my) || 1, nx = -(dy - my) / L, ny = (dx - mx) / L;
  const M = 360, base = 420;
  for (let j = 0; j < M; j++) { const i = base + j, f = ((j / M) + (pr >= 1 ? (now / 9000) % (1 / M * 6) : 0)) % 1, on = f <= pr, w = Math.sin(f * 40 + R1[i] * 6) * 2 + (R2[i] - 0.5) * 5;
    setT(i, lerp(mx, dx, f) + nx * w, lerp(my, dy, f) + ny * w, on ? 0.95 : 0, 3); TROT[i] = Math.atan2(dy - my, dx - mx) + (R3[i] - 0.5) * 0.8; }
  for (let j = 0; j < 40; j++) { const i = base + M + j, a = R1[i] * 6.28, r = Math.sqrt(R2[i]) * 13; setT(i, mx + Math.cos(a) * r, my + Math.sin(a) * r, 1, 3); } // 나
  const pulse = 0.6 + 0.4 * Math.sin(now / 400);
  for (let j = 0; j < 40; j++) { const i = base + M + 40 + j, a = R1[i] * 6.28, r = 16 + R2[i] * 4; setT(i, dx + Math.cos(a) * r, dy + Math.sin(a) * r * 0.9, pr >= 1 ? pulse : 0.3, 0); } // 대구 고리
}
const YEARS = [1993, 2000, 2001, 2007, 2009].map((y) => ({ y, at: YEARS_AT[y] }));
const labelEls = {};
function label(key, text, cls = '') {
  if (!labelEls[key]) { const d = document.createElement('button'); d.className = 'lab ' + cls; d.textContent = text; labelsEl.appendChild(d); labelEls[key] = d; }
  return labelEls[key];
}
DAEGU.forEach((n) => { const l = label('d-' + n.k, n.name, 'node'); l.addEventListener('click', () => showTip(n.name, n.text, l)); });
REGIONS.forEach((r) => { const l = label('r-' + r.name, r.name, 'region'); l.addEventListener('click', () => { const s = document.getElementById('s-spread'); const at = 0.1 + ((r.day - 1) / 79) * 0.82 + 0.01; window.scrollTo({ top: s.offsetTop + s.offsetHeight * at - innerHeight * 0.5, behavior: 'smooth' }); }); });
YEARS.forEach((yy) => { const l = label('y-' + yy.y, String(yy.y), 'year'); l.addEventListener('click', () => { const s = document.getElementById('s-truth'); window.scrollTo({ top: s.offsetTop + (s.offsetHeight - innerHeight) * yy.at + innerHeight * 0.5 - innerHeight / 2, behavior: 'smooth' }); }); });
let tipTimer;
function showTip(title, text, el) {
  hud.tip.innerHTML = `<b>${esc(title)}</b><span>${esc(text)}</span>`;
  const r = el ? el.getBoundingClientRect() : { left: ptr.x, top: ptr.y, width: 0 };
  hud.tip.style.left = Math.min(W - 280, Math.max(12, r.left)) + 'px'; hud.tip.style.top = (r.top + 34) + 'px';
  hud.tip.classList.add('on'); clearTimeout(tipTimer); tipTimer = setTimeout(() => hud.tip.classList.remove('on'), 4200);
}

// 밥상 그릇 (일러스트)
const BOWLS = UI.family.map((t, k) => ({ t: fmt(UI.bowlOf, { n: t }), a: (k / 10) * Math.PI * 2 - Math.PI / 2 })); // 열 식구의 그릇
const bowlPos = (k) => ({ x: CX + Math.cos(BOWLS[k].a) * R * 0.85, y: CY + Math.sin(BOWLS[k].a) * R * 0.62 });
// 쌀독 (굶주림 장면, 왼쪽) — 털 때마다 나오는 쌀이 줄어듦
const jarPos = () => ({ x: CX, y: mobile ? CY - R * 0.1 : CY + R * 0.05 }); const JAR_S = () => (mobile ? Math.min(2.6, R / 60) : 2); // 상 한가운데 큰 쌀독
const JAR_YIELD = [6, 5, 4, 3, 3, 2, 2, 1, 1, 1, 0];
function jarShake() {
  const n = JAR_YIELD[Math.min(state.jar, JAR_YIELD.length - 1)]; state.jar++;
  state.jarOut = Math.min(40, state.jarOut + n); state.jarShakeT = performance.now();
  document.querySelectorAll('.jar-n').forEach((el) => (el.textContent = state.jarOut));
  const jp = jarPos(), s0 = JAR_S(); for (let k = 0; k < n * 4; k++) fly.push({ x: jp.x + (Math.random() - 0.5) * 30 * s0, y: jp.y - 34 * s0, vx: (Math.random() - 0.5) * 7, vy: -6 - Math.random() * 7, r: Math.random() * 6, t: 0 });
  if (n) { sound.rattle(0.15 + n * 0.07); sensor.vibrate(n * 6); } else { sound.ping('reveal'); sensor.vibrate([10, 60, 10]); if (!state.jarTip) { state.jarTip = true; const q = jarPos(); showTip(UI.jarEmpty, UI.jarEmptyT, { getBoundingClientRect: () => ({ left: q.x - 40, top: q.y - 90 }) }); } }
}
// 쌀: 모여든 사람들 (쌀알 하나 = 10명)
function addCrowd(n) { const before = Math.floor((state.crowd || 0) / 100); state.crowd = Math.min(1300, (state.crowd || 0) + n); if (Math.floor(state.crowd / 100) > before) { sound.rattle(0.35); sensor.vibrate(12); } }
// 날아가는 쌀알 (쌀독을 털 때)
const fly = [];
// 7월의 밥 한 그릇 (진실규명 장면): 한 번 누를 때마다 한 해
const julyPos = (k) => { const cols = mobile ? 12 : 19, gw = R * 2 / (cols - 1); return { x: CX - R + (k % cols) * gw, y: CY - R * 0.78 + Math.floor(k / cols) * R * (mobile ? 0.1 : 0.12) }; };
function addJuly() {
  if (state.july >= 76) return; state.july++; sound.ping('bowl'); sensor.vibrate(10);
  document.querySelectorAll('.july-n').forEach((el) => (el.textContent = state.july)); document.querySelectorAll('.july-y').forEach((el) => (el.textContent = 1950 + state.july));
  if (state.july === 76) showTip(UI.julyDone, UI.julyDoneT, { getBoundingClientRect: () => ({ left: CX - 120, top: CY - R * 0.4 }) });
}
// 쌀로 그린 얼굴: 지금 읽는 이야기 카드의 인물을 무대의 쌀알이 그림
const face = { kind: null, k: 0, col: 0, pts: null };
const FN = 1000;
function wantFace(id) {
  if (id === 'light' && state.brotherLight) return { kind: 'brother', col: 3 };
  if (id === 'street' && state.dawn && !mobile) return { kind: 'brother', col: 0, max: 0.92 };
  return faceCard ? { kind: faceCard.dataset.face || (mobile && faceCard.dataset.obj ? 'obj:' + faceCard.dataset.obj : null), col: 0, max: faceMax } : null; // 얼굴은 얼굴 자리에만, 글이 올라오면 사라짐
}
// 얼굴 자리에 올릴 물건(등잔·지도·경찰·밥그릇): 얼굴처럼 위아래 -1~1에 맞춰 둠
const OBJ = new Map();
function objPoints(name) {
  if (OBJ.has(name)) return OBJ.get(name);
  let raw;
  if (name === 'map') { raw = []; let gi = 0; REGIONS.forEach((rg) => { for (let j = 0; j < 40; j++, gi++) { const a = R1[gi] * 6.28, r = Math.sqrt(R2[gi]) * 0.16; raw.push({ x: rg.x + Math.cos(a) * r, y: rg.y + Math.sin(a) * r * 0.8, r: R3[gi] * 6.28 }); } }); }
  else raw = name === 'seven' ? inkPoints('seven', 220, 220, [{ text: '7', size: 210, weight: 800, x: 110, y: 116, align: 'center' }], 900) : shapePoints(name, 900);
  if (!raw || !raw.length) { OBJ.set(name, null); return null; }
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; raw.forEach((q) => { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = 2 / Math.max(y1 - y0, (x1 - x0) / 1.05, 1e-6); // 높이 2, 폭은 2.1까지(화면 양옆에 닿지 않게)
  const pts = raw.map((q, j) => ({ x: (q.x - cx) * k, y: (q.y - cy) * k + 0.1, a: 0.6 + 0.4 * R3[j + 1], c: 0, r: q.r || 0 }));
  OBJ.set(name, pts); return pts;
}
function applyFace(id) {
  const want = wantFace(id);
  const fs = FR * (1 + SCR); // 화면 주사율과 상관없이 같은 속도 + 빨리 스크롤하면 더 빨리 모임
  if (want && want.kind !== face.kind) { if (face.k > 0.04) face.k = Math.max(0, face.k - 0.06 * fs); else { face.kind = want.kind; face.pts = want.kind.startsWith('obj:') ? objPoints(want.kind.slice(4)) : facePoints(want.kind, FN); } }
  else if (want) face.k = face.k > (want.max ?? 1) ? Math.max(want.max ?? 1, face.k - 0.06 * fs) : Math.min(want.max ?? 1, face.k + (state.faceFromShape ? 0.012 : 0.025) * fs); // 장 모양에서 얼굴로는 천천히 (약 1.4초)
  else face.k = Math.max(0, face.k - 0.04 * fs);
  if (want) face.col = want.col;
  if (face.k <= 0 || !face.pts) { face.lastFy = null; face.fy = null; return; }
  TA[0] *= 1 - face.k; // 첫 쌀알(빛)이 얼굴을 가리지 않게
  let sc = R * (mobile ? 0.55 : 0.62), fx = CX, fy = mobile ? CY - R * 0.32 : CY - R * 0.05; const k = face.k;
  // 이야기 카드 위쪽의 얼굴 자리(.st-stage, 한 화면)에 얼굴을 그림 → 스크롤하면 카드와 함께 올라가고, 글 상자는 그 아래라 겹치지 않음
  const stage = mobile && faceCard ? faceCard.querySelector('.st-stage') : null;
  if (stage) { const r = rect(stage); sc = Math.min(r.height / 2.2, W * 0.42); /* 얼굴(위아래 약 2배 크기)이 얼굴 자리 안에 꼭 맞게 → 아래 글 상자와 한 화면에 같이 보임 */ fy = Math.min(r.top + r.height / 2, H * 0.42) - sc * 0.1; face.fy = fy; face.sc = sc; } // 화면 42% 높이에서 모이고, 얼굴 자리가 올라가면 함께 올라감
  else if (mobile && face.fy != null) { fy = face.fy; sc = face.sc; }
  if (mobile && face.lastFy != null && Math.abs(fy - face.lastFy) < 600) { const dy = fy - face.lastFy; for (let i = 1; i <= FN; i++) Y[i] += dy; } // 카드와 함께 그대로 따라 움직임
  face.lastFy = mobile ? fy : null;
  const n = face.pts.length;
  for (let j = 0; j < n; j++) { const q = face.pts[j], i = j + 1, kj = Math.max(0, Math.min(1, k * 1.7 - (j / n) * 0.7)); TX[i] = lerp(TX[i], fx + q.x * sc, kj); TY[i] = lerp(TY[i], fy + q.y * sc, kj); TA[i] = lerp(TA[i], q.a, kj); if (kj > 0.5) C[i] = face.col === 3 ? 3 : q.c; TROT[i] = q.r; }
  for (let i = face.pts.length + 1; i < N; i++) TA[i] *= 1 - 0.97 * k; // 얼굴을 그리는 동안 다른 쌀알은 거의 끔
}
// 주먹밥
function initBalls() { state.balls = Array.from({ length: 10 }, (_, k) => ({ a: (k / 10) * Math.PI * 2, r: 0.75, tr: 0.75, ta: (k / 10) * Math.PI * 2, size: 1 })); }
initBalls();

// ---------------- 휴대폰: 쌀알이 흘러가는 모양들 ----------------
// 유리 조형물 테두리의 반폭 (조형물 좌표, y -250~260) — 쌀알이 테두리 밖으로 나가지 않게
const GLASS = (() => { const q = (p0, p1, p2, t) => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }; const pts = [[140, -250]];
  for (let k = 0; k <= 20; k++) pts.push(q([140, -226], [20, -150], [12, -100], k / 20)); pts.push([14, 120]);
  for (let k = 1; k <= 20; k++) pts.push(q([14, 120], [100, 150], [100, 175], k / 20));
  for (let k = 1; k <= 20; k++) pts.push(q([100, 175], [50, 217], [0, 217], k / 20)); return pts; })();
function glassW(y) { for (let k = 1; k < GLASS.length; k++) { const [x0, y0] = GLASS[k - 1], [x1, y1] = GLASS[k]; if (y <= y1) return y1 === y0 ? Math.min(x0, x1) : x0 + (x1 - x0) * Math.max(0, (y - y0) / (y1 - y0)); } return 0; }
// 《빛쌀》 조형물(윗 접시 → 좁은 목 → 아래 그릇)을 쌀알로. 첫 화면에서 상단 머리와 아래 글 사이에 맞춰 섬
function sculpt(a = 1) {
  const top = (GEO.get('progBottom') || 70) + 28;
  const p0 = sections[0].querySelector(':scope > .card:not(.story)'), bottom = (p0 ? rect(p0).top - (state.offY || 0) : H * 0.6) - 24;
  const sc = Math.max(0.2, Math.min(R / 260, (bottom - top) / 470)), cy = top + 250 * sc;
  for (let i = 0; i < 1300; i++) {
    const u = (R1[i] + state.flowT * (0.5 + R3[i])) % 1; let x, y;
    if (u < 0.25) { const an = R2[i] * 6.28, r = Math.sqrt(u / 0.25); x = Math.cos(an) * 130 * r; y = -230 + Math.sin(an) * 18 * r; }
    else if (u < 0.75) { const v = (u - 0.25) / 0.5; x = lerp(120, 10, Math.min(1, v * 3)) * (R2[i] - 0.5) * 2; y = -220 + v * 380; }
    else { const v = (u - 0.75) / 0.25, an = R2[i] * Math.PI; x = Math.cos(an + Math.PI) * 90 * Math.sqrt(R3[i]); y = 170 + Math.sin(an) * 30 * v; }
    const hw = glassW(y) * 0.86; x = Math.max(-hw, Math.min(hw, x));
    setT(i, CX + x * sc, cy + y * sc, a * (0.45 + 0.55 * R3[i]), 0);
  }
  for (let i = 1300; i < N; i++) setT(i, R1[i] * W, R2[i] * H, 0.05, 0);
}
// 흩어진 쌀알: 화면 가득 옅게 떠다님 (모양과 모양 사이)
function dust(t, a = 1) { for (let i = 0; i < N; i++) setT(i, R1[i] * W + Math.sin(t * 0.17 + R3[i] * 6.28) * 18, R2[i] * H + Math.cos(t * 0.13 + R1[i] * 6.28) * 18, (i % 3 ? (0.05 + 0.13 * R3[i]) * a : 0), 0); } // 흩어진 쌀알은 2/3만 (가볍게)
// 장 제목이 지나간 뒤 쌀알이 이루는 그 장의 모양 → 이 모양이 그대로 얼굴로 바뀜
function formShape(name, t) {
  if (name === 'map') { TARGETS.spread(0.6); return; }
  const pts = name === 'seven' ? inkPoints('seven', 220, 220, [{ text: '7', size: 210, weight: 800, x: 110, y: 116, align: 'center' }], 900) : shapePoints(name, 900);
  if (!pts) { dust(t); return; }
  const S = Math.min(W * 0.4, H * 0.24), cy = H * 0.42;
  setT(0, R1[0] * W, R2[0] * H, 0, 0);
  for (let j = 0; j < pts.length; j++) { const q = pts[j], i = j + 1; setT(i, CX + q.x * S, cy + q.y * S, 0.6 + 0.4 * R3[i], 0); TROT[i] = q.r; }
  for (let i = pts.length + 1; i < N; i++) setT(i, R1[i] * W, R2[i] * H, 0.04, 0);
}

// ---------------- 휴대폰 체험 (밥 푸기 · 쌀독 털기 · 문서 후 불기) ----------------
const potPos = () => ({ x: CX, y: CY + R * 0.02 });
function scoop() {
  const k = state.bowls.findIndex((v) => v < 1); if (k < 0) return;
  const was = Math.round(state.bowls[k] * 40); state.bowls[k] = Math.min(1, state.bowls[k] + 1 / 3 + 0.001); const now = Math.round(state.bowls[k] * 40);
  state.scoops = (state.scoops || 0) + 1; state.scoopT = performance.now();
  const pp = potPos(); for (let j = was; j < now; j++) { const i = 260 + k * 40 + j; X[i] = pp.x + (Math.random() - 0.5) * R * 0.3; Y[i] = pp.y - R * 0.12; A[i] = 1; } // 솥에서 떠서 그릇으로 날아감
  sound.rattle(0.3); sensor.vibrate(14);
  if (state.bowls[k] >= 1) { const done = state.bowls.filter((v) => v >= 1).length; document.querySelectorAll('.bowl-n').forEach((n) => (n.textContent = done)); sound.ping(done === 10 ? 'bowlsDone' : 'bowl'); sensor.vibrate(done === 10 ? [30, 50, 30, 50, 80] : 18); if (done === 10) showTip(UI.bowlsDone, UI.bowlsDoneT, { getBoundingClientRect: () => ({ left: CX - 120, top: CY - R * 0.2 }) }); }
}
// 주걱질: 폰을 앞으로 숙였다가 다시 들어 올리면(또는 반대로) 한 번 뜸
function watchScoop(now) {
  const v = sensor.tiltY, sc = state.scp || (state.scp = { h: [] }); sc.h.push([now, v]); while (sc.h.length && now - sc.h[0][0] > 900) sc.h.shift();
  if (now - (sc.last || 0) < 650 || sc.h.length < 6) return;
  let mn = Infinity, mx = -Infinity, mnI = 0, mxI = 0; sc.h.forEach(([, vv], k) => { if (vv < mn) { mn = vv; mnI = k; } if (vv > mx) { mx = vv; mxI = k; } });
  const first = sc.h[0][1], ext = Math.abs(mn - first) > Math.abs(mx - first) ? mnI : mxI, extV = sc.h[ext][1];
  if (mx - mn > 0.42 && ext > 1 && ext < sc.h.length - 2 && Math.abs(v - extV) > 0.3) { sc.last = now; sc.h = []; scoop(); }
}
const MOB = {
  life() {
    const pp = potPos(), left = Math.max(0, 1 - (state.scoops || 0) / 32);
    for (let i = 0; i < 260; i++) { const a = R2[i] * 6.28, rr = Math.sqrt(R3[i]); const on = R1[i] < 0.2 + 0.8 * left; setT(i, pp.x + Math.cos(a) * R * 0.27 * rr, pp.y - R * 0.04 + Math.sin(a) * R * 0.07 * rr - (1 - rr) * R * 0.08 * left, on ? 0.9 : 0, 0); }
    for (let b = 0; b < 10; b++) { const q = bowlPos(b), n = Math.round(state.bowls[b] * 40); for (let j = 0; j < 40; j++) { const i = 260 + b * 40 + j, ang = R2[i] * 6.28, rr = Math.sqrt(R3[i]) * 18; setT(i, q.x + Math.cos(ang) * rr, q.y - 5 + Math.sin(ang) * rr * 0.45 - (1 - Math.sqrt(R3[i])) * 7, j < n ? 1 : 0, j < n ? 3 : 0); } }
    for (let i = 660; i < N; i++) setT(i, R1[i] * W, R2[i] * H, 0.03, 0);
  },
  hunger() {
    const jp = jarPos(), s0 = JAR_S(), left = 1 - state.jarOut / 40, fill = Math.max(0.06, left), keep = Math.round(320 * left); // 털어낸 만큼 쌀독 안 쌀알이 줄어듦 → 다 털면 빈 독
    for (let i = 0; i < 320; i++) { const y = 34 - R2[i] * 58 * fill, w = 34 * Math.sqrt(Math.max(0, 1 - ((y - 6) / 32) ** 2)); setT(i, jp.x + (R1[i] * 2 - 1) * w * s0, jp.y + y * s0, i < keep ? 0.85 : 0, 0); }
    const out = Math.min(280, state.jarOut * 7);
    for (let j = 0; j < 280; j++) { const i = 320 + j; setT(i, jp.x + (R1[i] - 0.5) * R * 1.7 * Math.sqrt(R3[i]), jp.y + 46 * s0 + R2[i] * 12, j < out ? 0.9 : 0, j < out ? 3 : 0); }
    for (let i = 600; i < N; i++) setT(i, R1[i] * W, R2[i] * H, 0.03, 0);
  },
  erased() {
    const pts = docPts(), S = docS();
    for (let i = 0; i < 900; i++) {
      const q = pts[i], x = CX + q.x * S, y = CY + q.y * S;
      if (ptr.in && ptrDown && Math.hypot(ptr.x - x, ptr.y - y) < 60) state.rub[i] = Math.min(1, state.rub[i] + 0.1);
      const rb = state.rub[i]; setT(i, x + (R1[i] - 0.5) * S * 0.28 * (1 - rb), y + (R2[i] - 0.5) * S * 0.22 * (1 - rb), 0.2 + 0.8 * rb, rb > 0.5 ? 0 : 1); TROT[i] = q.r;
    }
    for (let i = 900; i < N; i++) setT(i, R1[i] * W, R2[i] * H, 0.03, 0);
  },
};
// 체포영장 같은 옛 문서 (일러스트, 실제 문서를 재현하지 않음)
const docS = () => Math.min(W * 0.5, H * 0.27);
const docPts = () => inkPoints('warrant', 240, 320, [
  { text: '체 포 영 장', size: 34, weight: 800, x: 120, y: 44, align: 'center' },
  { text: '성  명 :  ○ ○ ○', size: 17, x: 22, y: 108 }, { text: '주  소 :  대구부 ○○동', size: 17, x: 22, y: 146 },
  { text: '사  유 :  ………………', size: 17, x: 22, y: 184 }, { text: '1947년  ○월  ○일', size: 16, x: 218, y: 240, align: 'right' },
], 900, (g) => { g.lineWidth = 3; g.beginPath(); g.arc(186, 284, 22, 0, 6.283); g.stroke(); g.font = "800 22px 'Nanum Myeongjo',serif"; g.textAlign = 'center'; g.fillText('印', 186, 285); g.lineWidth = 1.5; [126, 164, 202].forEach((y) => { g.beginPath(); g.moveTo(22, y); g.lineTo(218, y); g.stroke(); }); });
function drawMobBackdrop(id, t) {
  g.lineWidth = 1.2;
  if (id === 'life') {
    g.strokeStyle = 'rgba(255,248,230,.12)'; g.beginPath(); g.ellipse(CX, CY, R * 1.12, R * 0.82, 0, 0, 6.283); g.stroke();
    BOWLS.forEach((b, k) => { const q = bowlPos(k); g.strokeStyle = state.bowls[k] >= 1 ? 'rgba(255,214,150,.7)' : 'rgba(255,248,230,.35)'; g.beginPath(); g.ellipse(q.x, q.y, 26, 14, 0, 0, 6.283); g.stroke(); g.beginPath(); g.ellipse(q.x, q.y + 4, 18, 9, 0, 0, Math.PI); g.stroke(); });
    const pp = potPos(); g.strokeStyle = 'rgba(255,248,230,.45)'; // 솥
    g.beginPath(); g.ellipse(pp.x, pp.y, R * 0.3, R * 0.09, 0, 0, 6.283); g.stroke(); g.beginPath(); g.ellipse(pp.x, pp.y + R * 0.02, R * 0.3, R * 0.24, 0, 0, Math.PI); g.stroke();
    [-1, 1].forEach((sg) => { g.beginPath(); g.moveTo(pp.x + sg * R * 0.3, pp.y + R * 0.02); g.lineTo(pp.x + sg * R * 0.38, pp.y); g.stroke(); });
    // 주걱: 폰 기울기를 따라 움직이고, 뜰 때 솥 위로 들림
    const lift = Math.max(0, 1 - (performance.now() - (state.scoopT || 0)) / 500), ang = (sensor.on ? sensor.tiltY : Math.sin(t)) * 0.7 - 0.5;
    g.save(); g.translate(pp.x + R * 0.12, pp.y - R * 0.18 - lift * R * 0.2); g.rotate(ang); g.strokeStyle = 'rgba(255,248,230,.75)';
    g.beginPath(); g.ellipse(0, 0, R * 0.07, R * 0.1, 0, 0, 6.283); g.stroke(); g.beginPath(); g.moveTo(0, -R * 0.1); g.lineTo(0, -R * 0.42); g.stroke(); g.restore();
  }
  if (id === 'hunger') {
    const jp = jarPos(), s0 = JAR_S(), wob = Math.max(0, 1 - (performance.now() - (state.jarShakeT || 0)) / 400) * Math.sin(t * 40) * 0.08;
    g.save(); g.translate(jp.x, jp.y); g.scale(s0, s0); g.rotate(wob * 2.5); g.lineWidth = 1.4 / s0; g.strokeStyle = 'rgba(255,248,230,.55)';
    g.beginPath(); g.moveTo(-18, -34); g.quadraticCurveTo(-44, -18, -38, 10); g.quadraticCurveTo(-30, 36, 0, 38); g.quadraticCurveTo(30, 36, 38, 10); g.quadraticCurveTo(44, -18, 18, -34); g.closePath(); g.stroke();
    g.beginPath(); g.ellipse(0, -34, 18, 5, 0, 0, 6.283); g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,248,230,.12)'; g.beginPath(); g.moveTo(CX - R * 1.05, jp.y + 52 * s0); g.lineTo(CX + R * 1.05, jp.y + 52 * s0); g.stroke();
  }
  if (id === 'erased') { const S = docS(); g.strokeStyle = 'rgba(255,248,230,.18)'; g.strokeRect(CX - 0.82 * S, CY - 1.08 * S, 1.64 * S, 2.16 * S); }
  g.lineWidth = 1;
}

// ---------------- 장면별 목표 위치 ----------------
function setT(i, x, y, a, c) { TX[i] = x; TY[i] = y; TA[i] = a; C[i] = c; }
function hideAll(from = 0, x = CX, y = CY) { for (let i = from; i < N; i++) setT(i, x + (R1[i] - 0.5) * W * 1.4, y + (R2[i] - 0.5) * H * 1.4, 0, 0); }

const TARGETS = {
  prologue(p) {
    if (!state.entered) {
      const fx = ptr.in ? ptr.x : CX, fy = ptr.in ? ptr.y : CY - R * 0.2;
      setT(0, fx, fy, 1, 0);
    } else setT(0, CX, CY - R * 0.95, 1, 0);
    hideAll(1, CX, CY - R * 0.95);
    for (let i = 1; i < 140; i++) setT(i, CX + (R1[i] - 0.5) * R * 1.6, CY - R * 0.95 + (R2[i] - 0.5) * 18, seg(p, 0.75, 1) * 0.9, 0);
  },
  work(p) {
    // 유리 조형물 실루엣을 따라 흐르는 쌀알 (윗 접시 → 좁은 목 → 아래 그릇)
    const sc = R / 260;
    for (let i = 0; i < 900; i++) {
      const u = (R1[i] + state.flowT * (0.5 + R3[i])) % 1; let x, y;
      if (u < 0.25) { const a = R2[i] * 6.28, r = Math.sqrt(u / 0.25); x = Math.cos(a) * 130 * r; y = -230 + Math.sin(a) * 18 * r; }
      else if (u < 0.75) { const v = (u - 0.25) / 0.5; const w = lerp(120, 10, Math.min(1, v * 3)) * (R2[i] - 0.5) * 2; x = w; y = -220 + v * 380; }
      else { const v = (u - 0.75) / 0.25, a = R2[i] * Math.PI; x = Math.cos(a + Math.PI) * 90 * Math.sqrt(R3[i]); y = 170 + Math.sin(a) * 30 * v; }
      { const hw = glassW(y) * 0.86; x = Math.max(-hw, Math.min(hw, x)); } // 유리 테두리 밖으로 나가지 않게
      setT(i, CX + x * sc, CY + y * sc, 0.35 + 0.65 * (state.carK === (u < 0.2 ? 0 : u < 0.5 ? 1 : u < 0.75 ? 2 : 3) ? 1 : 0.4), state.carK === 3 && u >= 0.75 ? 3 : 0);
    }
    hideAll(900);
  },
  life(p) {
    const k = seg(p, 0, 0.12);
    let gi = 0;
    for (let i = 0; i < 140; i++, gi++) {
      const b = bowlPos(i % 10), ang = R2[i] * 6.28, rr = Math.sqrt(R3[i]) * 16;
      setT(i, lerp(CX + (R1[i] - 0.5) * R * 1.6, b.x + Math.cos(ang) * rr, k), lerp(CY - R * 0.95, b.y + Math.sin(ang) * rr * 0.6, k), 1, 0);
    }
    // 눌러서 담은 밥 (그릇마다 최대 40알)
    for (let b = 0; b < 10; b++) {
      const q = bowlPos(b), n = Math.round(state.bowls[b] * 40);
      for (let j = 0; j < 40; j++, gi++) { const ang = R2[gi] * 6.28, rr = Math.sqrt(R3[gi]) * 20; setT(gi, j < n ? q.x + Math.cos(ang) * rr : q.x, j < n ? q.y - 6 + Math.sin(ang) * rr * 0.5 - (1 - Math.sqrt(R3[gi])) * 8 : q.y - 260, j < n ? 1 : 0, j < n ? 3 : 0); }
    }
    hideAll(gi);
  },
  hunger(p) {
    state.hold = ptrDown && !hold ? Math.min(1, state.hold + 0.02) : Math.max(0, state.hold - 0.03);
    const gone = Math.max(0, seg(p, 0.1, 0.9) - 0.25 * state.hold * (1 - seg(p, 0.6, 0.9))), sx = CX + R * (mobile ? 0.82 : 1.05), sy = CY + R * (mobile ? 1.02 : 0.75);
    for (let i = 0; i < 140; i++) {
      const b = bowlPos(i % 10), ang = R2[i] * 6.28, rr = Math.sqrt(R3[i]) * 16;
      if (R1[i] < gone) setT(i, sx + (R2[i] - 0.5) * 50, sy + (R3[i] - 0.5) * 30, 0.35, 1);
      else setT(i, b.x + Math.cos(ang) * rr, b.y + Math.sin(ang) * rr * 0.6, 1, 0);
    }
    const sb = bowlPos(3), jp = jarPos();
    for (let j = 0; j < 40; j++) { const i = 140 + j; if (j < state.jarOut) { const ang = R2[i] * 6.28, rr = Math.sqrt(R3[i]) * 14; setT(i, sb.x + Math.cos(ang) * rr, sb.y - 4 + Math.sin(ang) * rr * 0.5, 1, 3); } else setT(i, jp.x + (R1[i] - 0.5) * 20 * JAR_S(), jp.y + 4, 0, 0); }
    hideAll(180);
  },
  demand(p) {
    const n = Math.min(1500, Math.round(100 + (state.crowd || 0) + 500 * seg(p, 0.15, 0.85)));
    if ((state.crowdShown || 0) !== n) { state.crowdShown = n; document.querySelectorAll('.crowd-n').forEach((el) => (el.textContent = (n * 10).toLocaleString())); }
    const att = ptr.in && (TOUCH || (!mobile && ptr.x > W * 0.38)), tlt = IS_MOBILE && sensor.on; const ax = (att ? lerp(CX, ptr.x, TOUCH ? 0.75 : 0.55) : CX) + (tlt ? sensor.tiltX * R * 0.55 : 0), ay = (att ? lerp(CY, ptr.y, TOUCH ? 0.75 : 0.55) : CY) + (tlt ? sensor.tiltY * R * 0.4 : 0);
    const rc = R * 0.92 * Math.sqrt(n / 1500) + 14;
    for (let i = 0; i < N; i++) {
      if (i < n) { const r = Math.sqrt((i + 0.5) / n) * rc, a = i * 2.39996; setT(i, ax + Math.cos(a) * r, ay + Math.sin(a) * r, 1, 0); }
      else { const a = R1[i] * 6.28; setT(i, CX + Math.cos(a) * Math.max(W, H), CY + Math.sin(a) * Math.max(W, H), 0, 0); }
    }
    for (let j = 0; j < state.voice; j++) { const i = 1500 + j, a = j * 2.39996 + 0.7, r = Math.sqrt((j + 0.5) / 200) * rc * 0.6; setT(i, ax + Math.cos(a) * r, ay + Math.sin(a) * r, 1, 3); }
    hud.count.innerHTML = `${tr('{n}명', { n: `<b>${(n * 10).toLocaleString()}</b>` })} <small>${n < 400 ? tr('10월 1일 오전 · 대구부청 앞') : tr('10월 1일 · 대구역 앞')}</small>`;
  },
  street(p) {
    // 불 꺼진 동네의 밤(2026-12-28): 초가집 다섯 채와 별. 가운데가 순이네 — 새벽이 오면 오빠가 걸어와 문이 밝아짐
    const by = CY + R * 0.98, dk = state.dawnK || 0, HK = [[-0.98, 0.72], [-0.5, 0.86], [0, 1.1], [0.52, 0.84], [0.98, 0.74]];
    for (let i = 0; i < 1000; i++) {
      const k = i % 5, j = (i / 5) | 0, [hx, hs] = HK[k], w = R * 0.21 * hs, h = R * 0.17 * hs, x0 = CX + hx * R * 0.95, home = k === 2;
      let x, y, al = home ? 0.85 : 0.5, col = 0, rot = 0;
      if (j < 110) { const u = R1[i] * 2 - 1, v = j < 60 ? 1 : R2[i]; x = x0 + u * w * 1.12; y = by - h - Math.cos(u * 1.45) * h * 0.95 * v; rot = u * 0.75; if (j >= 60) al *= 0.45; } // 둥근 초가지붕
      else if (j < 135) { x = x0 + (R1[i] * 2 - 1) * w * 1.18; y = by - h; } // 처마
      else if (j < 165) { x = x0 + (j % 2 ? 1 : -1) * w * 0.86; y = by - R2[i] * h; rot = 1.57; } // 벽
      else { x = x0 + (R1[i] - 0.5) * w * 0.5; y = by - R2[i] * h * 0.72; rot = 1.57; al = home ? 0.12 + 0.88 * dk : 0.08 + 0.25 * dk; col = 3; } // 문 — 등잔을 켜지 않아 어둡다가
      setT(i, x, y, al, col); TROT[i] = rot;
    }
    for (let i = 1000; i < 1240; i++) setT(i, CX + (R1[i] - 0.5) * R * 2.5, by + (R2[i] - 0.5) * 5, 0.3, 1); // 골목 바닥
    const bx = lerp(CX - R * 1.35, CX - R * 0.3, dk), bob = dk > 0 && dk < 1 ? Math.abs(Math.sin(dk * 28)) * 3 : 0; // 돌아오는 오빠
    for (let i = 1240; i < 1290; i++) { const hd = i < 1258, an = R1[i] * 6.28, r = Math.sqrt(R2[i]); setT(i, bx + Math.cos(an) * r * R * (hd ? 0.022 : 0.026), by - bob - R * (hd ? 0.15 : 0.065) + Math.sin(an) * r * R * (hd ? 0.022 : 0.06), Math.min(1, dk * 5), 3); TROT[i] = 1.57; }
    for (let i = 1290; i < 1420; i++) setT(i, R1[i] * W, R2[i] * Math.max(60, by - R * 0.6), i / 1420 < 0.9 + 0.1 * (state.wait || 0) ? (0.12 + 0.4 * R3[i]) * (1 - 0.7 * dk) : 0, 0); // 별
    hideAll(1420);
    // 시계
    // 기다린 만큼 밤 → 새벽 (예전엔 스크롤 위치로 정해져 별이 떠 있는데 '낮'으로 나왔음)
    const k = state.dawn || state.wait > 0.5 ? 4 : 3; const cur = UI.clock[k];
    hud.clock.innerHTML = `<small>${UI.year}</small><b>${esc(cur[0])}</b><span>${esc(cur[1])}</span>`;
    hud.clock.classList.remove('red');
  },
  spread(p) {
    const day = Math.round(lerp(1, 80, seg(p, 0.1, 0.92)));
    let gi = 0;
    REGIONS.forEach((rg, k) => {
      const on = day >= rg.day, cx = CX + rg.x * R, cy = CY + rg.y * R;
      for (let j = 0; j < 40; j++, gi++) { const a = R1[gi] * 6.28, r = Math.sqrt(R2[gi]) * R * 0.16; setT(gi, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, on ? 0.95 : 0.18, on ? 0 : 1); }
    });
    hideAll(gi);
    const d = new Date(1946, 9, day);
    hud.clock.innerHTML = `<small>${tr('1946년')}</small><b>${tr('{m}월 {d}일', { m: d.getMonth() + 1, d: d.getDate() })}</b><span></span>`;
    hud.clock.classList.remove('red');
  },
  erased(p) {
    // 쌀알이 기록 문서의 글줄이 됨
    const bx = CX - R * 0.75, bw = R * 1.5, by = CY - R * 0.85;
    for (let i = 0; i < 900; i++) {
      const line = Math.floor(i / 36), col = i % 36;
      const x = bx + (col / 36) * bw * (line % 4 === 3 ? 0.6 : 1), y = by + line * (R * 1.7 / 25);
      if (ptr.in && Math.hypot(ptr.x - x, ptr.y - y) < (TOUCH ? 70 : 46)) state.rub[i] = Math.min(1, state.rub[i] + 0.12);
      const rb = state.rub[i];
      setT(i, x, y, Math.min(1, 0.25 + seg(p, 0.2, 0.9) * 0.35 * (R1[i] > 0.3 ? 1 : 0) + rb * 0.75), rb > 0.5 ? 0 : 1);
    }
    hideAll(900);
  },
  boundary(p) {
    for (let i = 0; i < N; i++) setT(i, CX + (R1[i] - 0.5) * W * 0.9, H + 40 + R2[i] * 60, 0, 1);
    const y = Math.round(lerp(1946, 1950, seg(p, 0.05, 0.45)));
    hud.year.innerHTML = `<b>${y}</b>`;
  },
  mine(p) {
    const shown = Math.round(lerp(0, 1800, seg(p, 0.08, 0.8)));
    const hy = CY + R * 0.8, hw = R * 0.85;
    for (let i = 0; i < 1800; i++) {
      // 127개는 밝게(신원 확인), 나머지는 희미하게(추정)
      const lit = i % 14 === 0 && i / 14 < 127;
      if (i < shown) { const a = R1[i] * Math.PI, r = Math.sqrt(R2[i]); setT(i, CX + Math.cos(a + Math.PI) * hw * r, hy - Math.sin(a) * R * 0.28 * r, lit ? 1 : 0.32, lit ? 3 : 1); }
      else setT(i, CX + (R1[i] - 0.5) * 16, -20, 0, 1);
    }
    hideAll(1800);
    hud.depth.innerHTML = `<small>${tr('깊이')}</small><b>${Math.round(seg(p, 0, 0.9) * 100)}</b>`;
    state.torch = seg(p, 0.02, 0.12);
  },
  truth(p) {
    const hy = CY + R * 0.8, hw = R * 0.85;
    const rise = p > 0.44 ? seg(p, 0.44, 0.56) : 0, line = seg(p, 0.66, 0.74);
    let lifted = 0;
    for (let i = 0; i < 1800; i++) {
      const lit = i % 14 === 0 && i / 14 < 127;
      const a = R1[i] * Math.PI, r = Math.sqrt(R2[i]);
      let x = CX + Math.cos(a + Math.PI) * hw * r, y = hy - Math.sin(a) * R * 0.28 * r, al = lit ? 1 : 0.3, c = lit ? 3 : 1;
      if (!lit && lifted < 40 && R3[i] < 0.05) { lifted++; y = lerp(y, CY - R * 0.85 + R3[i] * 200, rise); x = lerp(x, CX + (R1[i] - 0.5) * R * 1.4, rise); al = lerp(al, 1, rise); c = rise > 0.5 ? 3 : 1; }
      setT(i, x, y, al, c);
    }
    hideAll(1800);
    state.truthLine = line;
  },
  share(p) {
    const k = seg(p, 0, 0.12);
    for (let i = 0; i < 600; i++) {
      const b = state.balls[i % 10], ang = R2[i] * 6.28, rr = Math.sqrt(R3[i]) * 22 * b.size;
      const bx = CX + Math.cos(b.a) * R * b.r, by = CY + Math.sin(b.a) * R * b.r * 0.75;
      setT(i, lerp(CX + (R1[i] - 0.5) * R * 2, bx + Math.cos(ang) * rr, k), lerp(CY + (R2[i] - 0.5) * R * 2, by + Math.sin(ang) * rr, k), 1, 0);
    }
    hideAll(600);
  },
  light(p) {
    const n = 700 + state.memories.length * 30;
    for (let i = 0; i < Math.min(N, n); i++) {
      const f = i % 7, fc = { x: CX + Math.cos(f / 7 * 6.28) * R * 0.75, y: CY + Math.sin(f / 7 * 6.28) * R * 0.6 - seg(p, 0, 1) * 40 };
      const th = R1[i] * 6.28, rr = Math.abs(Math.cos(2.5 * th)) * 46 * (0.4 + 0.6 * seg(p, 0, 0.4));
      setT(i, fc.x + Math.cos(th) * rr, fc.y + Math.sin(th) * rr, 0.85, i % 9 === 0 ? 3 : 0);
    }
    hideAll(Math.min(N, n));
  },
  records(p) { // 조용한 문서의 글줄
    const bx = CX - R * 0.8, bw = R * 1.6, by = CY - R * 0.9;
    for (let i = 0; i < 720; i++) { const line = Math.floor(i / 30), col = i % 30; setT(i, bx + (col / 30) * bw * (line % 5 === 4 ? 0.55 : 1), by + line * (R * 1.8 / 24), 0.16 + (line / 24 < p ? 0.22 : 0), 0); }
    hideAll(720);
  },
  archive(p) {
    for (let i = 0; i < 400; i++) { const a = R1[i] * 6.28, r = R * (0.9 + R2[i] * 0.6); setT(i, CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.7, 0.25, 0); }
    hideAll(400);
  },
};

// ---------------- 진행 계산 ----------------
let cur = 0, curP = 0;
const sections = [...document.querySelectorAll('.scene')];
function measure() {
  const mid = innerHeight * 0.5;
  for (let i = 0; i < sections.length; i++) {
    const r = rect(sections[i]);
    if (r.top <= mid && r.bottom > mid) { cur = i; curP = (mid - r.top) / r.height; return; }
  }
  if (rect(sections[sections.length - 1]).bottom <= mid) { cur = sections.length - 1; curP = 1; }
}

// 쌀알 그리기
function grainSprite(col, s) {
  let m = SPR.get(col); if (!m) SPR.set(col, (m = new Map()));
  let c = m.get(s);
  if (!c) { const w = Math.ceil(7 * s * DPR) + 2, h = Math.ceil(3.2 * s * DPR) + 2; c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; x.beginPath(); x.ellipse(w / 2, h / 2, 3.4 * s * DPR, 1.5 * s * DPR, 0, 0, 6.283); x.fill(); c._w = w / DPR; c._h = h / DPR; m.set(s, c); }
  return c;
}
// 쌀알 그리기: 미리 그린 쌀알을 회전해서 찍기만 함 (매번 도형을 새로 그리지 않음)
function grain(x, y, rot, a, col, s = 1) {
  if (a < 0.015 || y < -12 || y > H + 12 || x < -12 || x > W + 12) return; // 화면 밖·안 보이는 쌀알은 건너뜀
  const c = grainSprite(col, s), cs = Math.cos(rot) * DPR, sn = Math.sin(rot) * DPR;
  g.globalAlpha = a; g.setTransform(cs, sn, -sn, cs, x * DPR, y * DPR); g.drawImage(c, -c._w / 2, -c._h / 2, c._w, c._h);
}
const gReset = () => { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = 1; }; // 쌀알을 다 찍은 뒤 한 번만 되돌림

// ---------------- 장면별 배경 일러스트 ----------------
function drawBackdrop(id, p, t) {
  g.lineWidth = 1;
  if (id === 'life' || id === 'hunger') {
    // 밥상(원형 상) + 그릇
    g.strokeStyle = 'rgba(255,248,230,.12)'; g.beginPath(); g.ellipse(CX, CY, R * 1.12, R * 0.82, 0, 0, 6.283); g.stroke();
    BOWLS.forEach((b, k) => {
      const q = bowlPos(k);
      g.strokeStyle = 'rgba(255,248,230,.35)'; g.beginPath(); g.ellipse(q.x, q.y, 26, 14, 0, 0, 6.283); g.stroke();
      g.beginPath(); g.ellipse(q.x, q.y + 4, 18, 9, 0, 0, Math.PI); g.stroke();
    });
    if (id === 'hunger') {
      const sx = CX + R * (mobile ? 0.82 : 1.05), sy = CY + R * (mobile ? 1.02 : 0.75), k = seg(p, 0.05, 0.3);
      g.strokeStyle = `rgba(255,248,230,${0.45 * k})`;
      g.beginPath(); g.moveTo(sx - 36, sy - 30); g.quadraticCurveTo(sx - 46, sy + 30, sx, sy + 34); g.quadraticCurveTo(sx + 46, sy + 30, sx + 36, sy - 30); g.closePath(); g.stroke();
      g.fillStyle = `rgba(255,248,230,${0.55 * k})`; g.font = '12px Pretendard, sans-serif'; g.textAlign = 'center'; g.fillText(tr('수집'), sx, sy - 40);
      // 쌀독 (항아리) — 털면 잠깐 흔들림
      const jp = jarPos(), jk = hold ? seg(p, 0.02, 0.2) : 1, wob = Math.max(0, 1 - (performance.now() - (state.jarShakeT || 0)) / 400) * Math.sin(t * 40) * 0.08;
      g.save(); g.translate(jp.x, jp.y); g.scale(JAR_S(), JAR_S()); g.rotate(wob * 2.5); g.lineWidth = 1.4 / JAR_S(); g.strokeStyle = `rgba(255,248,230,${0.5 * jk})`;
      g.beginPath(); g.moveTo(-18, -34); g.quadraticCurveTo(-44, -18, -38, 10); g.quadraticCurveTo(-30, 36, 0, 38); g.quadraticCurveTo(30, 36, 38, 10); g.quadraticCurveTo(44, -18, 18, -34); g.closePath(); g.stroke();
      g.beginPath(); g.ellipse(0, -34, 18, 5, 0, 0, 6.283); g.stroke(); g.restore();
      g.fillStyle = `rgba(255,248,230,${0.6 * jk})`; g.font = '12px Pretendard, sans-serif'; g.textAlign = 'center'; g.fillText(UI.jar, jp.x, jp.y - 48 * JAR_S());
      // 콜레라·수해: 물결 (p 0.6~)
      const wv = seg(p, 0.6, 0.8);
      if (wv > 0) { g.strokeStyle = `rgba(150,180,200,${0.25 * wv})`; for (let k2 = 0; k2 < 4; k2++) { g.beginPath(); for (let x = 0; x <= W; x += 12) g.lineTo(x, H - 30 - k2 * 14 + Math.sin(x / 40 + t * 1.5 + k2) * 5); g.stroke(); } }
    }
  }
  if (id === 'work') {
    // 유리 조형물 윤곽 (일러스트)
    const sc = R / 260, P = (x, y) => [CX + x * sc, CY + y * sc];
    g.strokeStyle = 'rgba(255,248,230,.22)'; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(CX, CY - 230 * sc, 140 * sc, 20 * sc, 0, 0, 6.283); g.stroke();
    [-1, 1].forEach((sg) => { g.beginPath(); g.moveTo(...P(sg * 140, -226)); g.quadraticCurveTo(...P(sg * 20, -150), ...P(sg * 12, -100)); g.lineTo(...P(sg * 14, 120)); g.quadraticCurveTo(...P(sg * 100, 150), ...P(sg * 100, 175)); g.stroke(); });
    g.beginPath(); g.moveTo(...P(-100, 175)); g.quadraticCurveTo(...P(0, 260), ...P(100, 175)); g.stroke();
    const parts = [[-230, '밥상'], [-60, '통로'], [90, '어둠'], [205, '그릇']];
    g.font = '12px Pretendard, sans-serif'; g.textAlign = 'left';
    parts.forEach(([yy, nm0], k) => { const nm = tr(nm0); const on = state.carK === k; g.fillStyle = `rgba(255,248,230,${on ? 0.95 : 0.35})`; g.fillText(`0${k + 1} ${nm}`, CX + 160 * sc, CY + yy * sc + 4); g.strokeStyle = `rgba(255,248,230,${on ? 0.6 : 0.15})`; g.beginPath(); g.moveTo(CX + 150 * sc, CY + yy * sc); g.lineTo(CX + 110 * sc, CY + yy * sc); g.stroke(); });
    g.lineWidth = 1;
  }
  if (id === 'street') {
    const cf = seg(p, 0.86, 0.98) * (1 - (state.dawnK || 0) * 0.8); if (cf > 0) { g.fillStyle = `rgba(0,0,0,${cf * 0.6})`; g.fillRect(0, 0, W, H); }
    if (state.dawnK > 0) { const dg = g.createLinearGradient(0, H, 0, H * 0.3); dg.addColorStop(0, `rgba(255,190,120,${0.22 * state.dawnK})`); dg.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = dg; g.fillRect(0, 0, W, H); }
    // 기다리는 동안: 별이 하나둘 돋고, 큰 고리가 차오름
    if (!hold && !state.dawn && state.wait > 0.01) {
      for (let k = 0; k < 90; k++) { const sy = (k * 61) % Math.round(H * 0.7); const tw = 0.5 + 0.5 * Math.sin(t * 2 + k); if (k / 90 < state.wait) { g.fillStyle = `rgba(255,248,230,${0.25 + 0.45 * tw})`; g.fillRect((k * 131) % W, sy, 1.6, 1.6); } }
      g.strokeStyle = 'rgba(255,248,230,.1)'; g.lineWidth = 6; g.beginPath(); g.arc(CX, CY, R * 0.62, 0, 6.283); g.stroke();
      g.strokeStyle = 'rgba(255,214,150,.8)'; g.beginPath(); g.arc(CX, CY, R * 0.62, -Math.PI / 2, -Math.PI / 2 + state.wait * 6.283); g.stroke(); g.lineWidth = 1;
      g.fillStyle = 'rgba(255,248,230,.85)'; g.font = `600 ${Math.round(R * 0.22)}px Pretendard, sans-serif`; g.textAlign = 'center'; g.fillText(`${Math.round(state.wait * 100)}%`, CX, CY + R * 0.08);
    }
  }
  if (id === 'spread') {
    REGIONS.forEach((rg) => {
      const day = Math.round(lerp(1, 80, seg(p, 0.1, 0.92))), on = day >= rg.day, x = CX + rg.x * R, y = CY + rg.y * R;
      const gr = g.createRadialGradient(x, y, 0, x, y, R * 0.3); gr.addColorStop(0, on ? 'rgba(255,214,150,.22)' : 'rgba(255,255,255,.03)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, R * 0.3, 0, 6.283); g.fill();
    });
    // 대구 표시
    const dx = CX + 0.3 * R, dy = CY + 0.08 * R; g.strokeStyle = 'rgba(200,56,47,.8)'; g.beginPath(); g.arc(dx, dy, 6 + Math.sin(t * 3) * 2, 0, 6.283); g.stroke();
  }
  if (id === 'erased') {
    g.strokeStyle = 'rgba(255,248,230,.1)'; g.strokeRect(CX - R * 0.85, CY - R * 0.95, R * 1.7, R * 1.9);
  }
  if (id === 'mine' || id === 'truth') {
    // 수직 통로와 바닥 그릇
    const top = id === 'mine' ? -40 : -40, hy = CY + R * 0.8;
    g.strokeStyle = 'rgba(255,248,230,.2)';
    g.beginPath(); g.moveTo(CX - 14, top); g.bezierCurveTo(CX - 20, CY * 0.6, CX - 8, CY, CX - 16, hy - R * 0.35); g.stroke();
    g.beginPath(); g.moveTo(CX + 14, top); g.bezierCurveTo(CX + 20, CY * 0.6, CX + 8, CY, CX + 16, hy - R * 0.35); g.stroke();
    g.beginPath(); g.moveTo(CX - R * 0.95, hy - R * 0.32); g.quadraticCurveTo(CX, hy + R * 0.3, CX + R * 0.95, hy - R * 0.32); g.stroke();
    g.beginPath(); g.ellipse(CX, hy - R * 0.32, R * 0.95, 10, 0, 0, 6.283); g.stroke();
    if (id === 'mine') {
      const d = seg(p, 0, 0.9); g.fillStyle = `rgba(0,0,0,${0.15 + d * 0.35})`; g.fillRect(0, 0, W, H);
      // 동굴 벽: 가장자리를 어둡게 감싸 좁은 굴 속에 있는 느낌
      const vg = g.createRadialGradient(CX, CY, R * 0.4, CX, CY, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.55 + d * 0.3})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
      const drips = state.drips || (state.drips = []);
      if (performance.now() > (state.nextDrip || 0)) { state.nextDrip = performance.now() + 900 + Math.random() * 2600; drips.push({ x: CX + (Math.random() - 0.5) * R * 1.4, y: CY - R * 1.1, vy: 0, fy: hy - R * 0.3 + Math.random() * R * 0.25, r: 0 }); }
      for (let k = drips.length - 1; k >= 0; k--) { const q = drips[k];
        if (q.r === 0) { q.vy += 0.35; q.y += q.vy; g.fillStyle = 'rgba(200,220,235,.55)'; g.beginPath(); g.ellipse(q.x, q.y, 1.4, 3.2, 0, 0, 6.283); g.fill(); if (q.y >= q.fy) { q.r = 1; sound.drip((q.x - CX) / R, 0.6 + Math.random() * 0.5); } }
        else { q.r += 1.1; const a = Math.max(0, 0.4 - q.r / 90); g.strokeStyle = `rgba(200,220,235,${a})`; g.beginPath(); g.ellipse(q.x, q.fy, q.r, q.r * 0.28, 0, 0, 6.283); g.stroke(); if (a <= 0) drips.splice(k, 1); } }
    }
    if (id === 'truth') for (let k = 0; k < state.july; k++) { const q = julyPos(k); g.strokeStyle = 'rgba(255,214,150,.55)'; g.beginPath(); g.ellipse(q.x, q.y, 9, 4, 0, 0, 6.283); g.stroke(); g.beginPath(); g.ellipse(q.x, q.y + 2, 6, 3, 0, 0, Math.PI); g.stroke(); g.fillStyle = 'rgba(255,248,230,.9)'; for (let m = 0; m < 4; m++) { g.beginPath(); g.ellipse(q.x - 4 + m * 2.6, q.y - 1.5 - (m % 2), 1.6, 0.8, m, 0, 6.283); g.fill(); } }
    if (id === 'truth' && state.truthLine > 0) { const y = CY - R * 0.95; g.strokeStyle = `rgba(255,214,150,${0.6 * state.truthLine})`; g.beginPath(); g.moveTo(CX - R * state.truthLine, y); g.lineTo(CX + R * state.truthLine, y); g.stroke(); }
  }
  if (id === 'share') {
    state.balls.forEach((b) => { b.a += (b.ta - b.a) * 0.05; b.r += (b.tr - b.r) * 0.05; });
  }
  if (id === 'light') {
    const gr = g.createRadialGradient(CX, CY, 0, CX, CY, R * 1.4); gr.addColorStop(0, 'rgba(255,240,215,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (false) state.memories.forEach((m, k) => { const x = CX + Math.cos(k * 2.4) * R * 0.9, y = CY - R * 0.9 - ((t * 8 + k * 40) % (H * 0.3)); const gg = g.createRadialGradient(x, y, 0, x, y, 18); gg.addColorStop(0, 'rgba(255,250,235,.95)'); gg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = gg; g.beginPath(); g.arc(x, y, 18, 0, 6.283); g.fill(); m._x = x; m._y = y; });
  }
}

// ---------------- 라벨 위치 ----------------
function placeLabels(id, p) {
  Object.values(labelEls).forEach((l) => (l.style.opacity = 0, l.style.pointerEvents = 'none'));
  const put = (key, x, y, op = 1) => { const l = labelEls[key]; l.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`; l.style.opacity = op; l.style.pointerEvents = op > 0.3 ? 'auto' : 'none'; };
  if (id === 'spread') { const day = Math.round(lerp(1, 80, seg(p, 0.1, 0.92))); const G = state.geo; REGIONS.forEach((r) => put('r-' + r.name, CX + r.x * R, CY + r.y * R - R * 0.2, (day >= r.day ? 1 : 0.35) * (G ? 0.35 : 1)));
    if (G && mobile) { label('geo-me', GEO_T[0], 'region geo'); label('geo-dg', GEO_T[1], 'region geo'); label('geo-km', '', 'region geo km');
      { const kt = `${G.km.toLocaleString()}km`; if (labelEls['geo-km'].textContent !== kt) labelEls['geo-km'].textContent = kt; }
      const mx = CX + G.x * R, my = CY + G.y * R, dx = CX + DAEGU_XY.x * R, dy = CY + DAEGU_XY.y * R, on = Math.min(1, (performance.now() - G.t0) / 2500);
      put('geo-me', mx, my + 24, 1); put('geo-dg', dx, dy - 30, on); put('geo-km', (mx + dx) / 2, (my + dy) / 2 - 16, on >= 1 ? 1 : 0); } }
}

// ---------------- 루프 ----------------
let last = performance.now();
const SHAPE_MIN = 2400; // 장 모양을 보여 주는 최소 시간(ms)
let FR = 1, SCR = 0, scrollV = 0, lastSY = scrollY; // 프레임 길이 보정 · 스크롤 빠르기
// 지금 읽고 있는 이야기 카드 (화면 가운데 띠에 걸친 것) → 읽기 단계
// 체험 진행도: 체험 카드가 화면 아래에 닿은 때(0)부터 장이 끝날 때(1)까지. 장면 움직임은 이 값으로 → 읽는 동안이 아니라 체험할 때 펼쳐짐
function playProgress(i, p) {
  const sc = sections[i], pc = sc.querySelector(':scope > .card.play'); if (!pc) return p;
  const sr = rect(sc), top = rect(pc).top;
  return Math.max(0, Math.min(1, (innerHeight * 0.72 - top) / Math.max(1, sr.bottom - top - innerHeight * 0.18)));
}
let readCard = null, faceCard = null, faceMax = 1, hold = false; // hold: 지금은 체험을 받지 않음 (얼굴·글을 보는 중이거나 아직 이야기를 다 읽지 않음)
// 이야기 카드는 두 단계: ① 얼굴 자리만 보임(faceCard) → ② 글 상자가 올라옴(readCard). 그다음 체험
function findStory() {
  if (!mobile) { // PC: 예전대로 — 화면 가운데 띠에 걸친 이야기 카드를 읽는 동안 그 인물 얼굴
    const b0 = innerHeight * 0.22, b1 = innerHeight * 0.78; let bst = null, bdd = 1e9;
    sections[cur].querySelectorAll(':scope > .card.story').forEach((el) => { const r = rect(el); if (r.bottom < b0 || r.top > b1) return; const d = Math.abs(r.top + r.height / 2 - innerHeight / 2); if (d < bdd) { bdd = d; bst = el; } });
    readCard = bst; faceCard = bst && bst.dataset.face ? bst : null; faceMax = 1; return;
  }
  const H0 = innerHeight, band0 = H0 * 0.22, band1 = H0 * 0.78; let best = null, bd = 1e9, fc = null;
  sections[cur].querySelectorAll(':scope > .card.story').forEach((el) => {
    const r = rect(el), br = rect(el.querySelector(':scope > .st-box') || el);
    if ((el.dataset.face || el.dataset.obj) && r.top < H0 * 0.92 && br.bottom > H0 * 0.3) fc = el; // 얼굴 자리가 들어오면 모이고, 글까지 다 지나가면 흩어짐
    if (br.bottom < band0 || br.top > band1) return; const d = Math.abs(br.top + br.height / 2 - H0 / 2); if (d < bd) { bd = d; best = el; }
  });
  const fm = 1;
  faceCard = fc; faceMax = fm; readCard = best;
}
let frameErr = 0;
function frame(now) {
  requestAnimationFrame(frame); // 먼저 다음 프레임을 예약 → 한 프레임에서 오류가 나도 화면이 멈추지 않음
  try { draw(now); } catch (e) { if (frameErr++ < 3) console.warn('[빛쌀] frame', e); }
}
// 2026-12-18 소유자(끊김): 휴대폰에서 아무것도 안 할 때는 30fps로(움직임은 시간 기준이라 빠르기는 같음), 계속 느리면 캔버스 배율을 낮춤
let lastInput = 0, skipN = 0, slowAcc = 0, slowN = 0, slowAt = 0;
['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'keydown'].forEach((ev) => addEventListener(ev, () => { lastInput = performance.now(); }, { passive: true, capture: true }));
function draw(now) {
  if (state.videoOn || !lb.hidden) { last = now; return; } // 영상·라이트박스 보는 동안 쉼
  if (mobile) {
    const fd = now - last;
    if (fd < 200) { slowAcc += fd; slowN++; }
    if (slowN >= 45) { const avg = slowAcc / slowN; slowAcc = 0; slowN = 0; if (avg > 26 && DPR_M > 1 && now - slowAt > 3000) { slowAt = now; DPR_M = 1; resize(); } }
    const busy = SCR > 0.02 || now - lastInput < 2500 || (sensor.on && sensor.shake > 0.05);
    if (!busy && (skipN++ & 1)) return; // 한 프레임 건너뜀(last는 그대로 → 다음 프레임 dt에 합쳐짐)
  }
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  FR = dt * 60; // 60fps 한 프레임 = 1 (120Hz 화면·느린 프레임에서도 같은 빠르기)
  { const sy = scrollY, v = Math.abs(sy - lastSY) / Math.max(dt, 0.008); lastSY = sy; scrollV += (v - scrollV) * Math.min(1, dt * 8); SCR = Math.min(1, scrollV / (innerHeight * 1.5)); } // 스크롤 빠르기(0~1): 1.5화면/초면 최대
  if (TOUCH && ptr.in && now - ptr.t > 2500) ptr.in = false;
  measure();
  const sc = SCENES[cur], id = sc.id, p = curP;
  { const tl = IS_MOBILE && sensor.on ? Math.min(1, Math.abs(sensor.tiltX) + Math.abs(sensor.tiltY)) : 0; state.flowT += dt * 0.03 * (1 + tl * 3.5); }
  findStory();
  // 휴대폰: 체험 카드에 닿으면 화면 아래에 고정 → 위쪽 그림을 가리지 않고 보면서 해 볼 수 있게
  if (mobile) document.querySelectorAll('.card.play').forEach((pc) => {
    const sr = rect(pc.parentElement), top = rect(pc).top;
    let nx = pc.nextElementSibling; while (nx && !nx.classList.contains('card')) nx = nx.nextElementSibling;
    const nextTop = nx ? rect(nx).top : Infinity;
    pc.classList.toggle('docked', top < innerHeight * 0.72 && sr.bottom > innerHeight * 0.9 && nextTop > innerHeight * 0.9); // 다음 카드·다음 장이 보이기 전에 내려감
  });
  sections[cur].querySelectorAll(':scope > .card.story, :scope > .card.chap-open').forEach((el) => { const r = rect(el); el.classList.toggle('past', el.classList.contains('chap-open') ? (() => { const b = rect(el.querySelector(':scope > b') || el); return (b.top + b.bottom) / 2 < innerHeight * 0.32; })() : r.bottom < innerHeight * 0.3); });
  const reading = !!readCard || !!faceCard;
  const secEl = sections[cur];
  // 휴대폰(앱): 쌀알이 꺼지지 않고 모양을 바꿔 가며 흐름 — 조형물 → 흩어짐 → 얼굴 → (글) → 흩어짐 → 장 모양 → 흩어짐 → 얼굴 … 체험 카드가 붙으면 체험
  let mm = null;
  if (mobile) {
    const playing = !!secEl.querySelector(':scope > .card.play.docked');
    // 장 제목 → (제목이 지나가면) 그 장의 모양 → 그 모양이 얼굴로 → 글 → 흩어짐 → 체험
    let titleOn = false, passed = false;
    secEl.querySelectorAll(':scope > .card.chap-open').forEach((el) => { const b = rect(el.querySelector(':scope > b') || el), c = (b.top + b.bottom) / 2; if (c > innerHeight * 0.32 && c < innerHeight * 1.02) titleOn = true; else if (c <= innerHeight * 0.32) passed = true; });
    const st0 = secEl.querySelector(':scope > .card.story'), st1 = st0 && (st0.dataset.face || st0.dataset.obj) ? st0 : null, storyAhead = !!st0 && rect(st0).top > innerHeight * (st1 ? 0.92 : 0.86); // 얼굴 없는 이야기는 글이 올라올 때까지 모양 유지
    const p0 = id === 'prologue' ? secEl.querySelector(':scope > .card:not(.story)') : null, p0r = p0 && rect(p0);
    const textOn = [...secEl.querySelectorAll(':scope > .card:not(.story):not(.chap-open):not(.play)')].some((el) => { const r = rect(el); return r.bottom > innerHeight * 0.12 && r.top < innerHeight * 0.88; }); // 그 밖의 글(예: '4년 뒤')이 보이면 모양을 띄우지 않음
    mm = titleOn ? 'title' : faceCard ? 'face' : playing ? 'play' : passed && storyAhead && !textOn && SHAPE_OF[id] ? 'shape' : p0r && p0r.bottom > innerHeight * 0.12 ? 'intro' : 'dust';
    // 장 모양은 나타나면 적어도 SHAPE_MIN 동안 그대로 두고 그다음 얼굴·글로 바뀜 (2026-11-18 소유자: 너무 빨리 사라짐). 빨리 내려와도 한 번은 보여 줌
    if (SHAPE_OF[id] && passed && !titleOn && !playing && (mm === 'shape' || mm === 'face' || mm === 'dust') && state.shapeId !== id) { state.shapeId = id; state.shapeAt = now; }
    if (state.shapeId === id && now - state.shapeAt < SHAPE_MIN && (!st0 || rect(st0.querySelector(':scope > .st-box') || st0).top > innerHeight * 0.68) && (mm === 'face' || mm === 'dust') && passed && !titleOn && !playing && !textOn) { mm = 'shape'; faceCard = null; }
    state.faceFromShape = mm === 'face' && faceCard === st1 && passed && !!SHAPE_OF[id];
    state.offY = mm === 'intro' ? Math.min(0, p0r.top - innerHeight * 0.6) : 0;
  }
  const quiet = mobile ? mm !== 'play' : reading;
  hold = quiet || !!secEl.querySelector(':scope > .card.play.locked'); state.readK = Math.max(0, Math.min(1, (state.readK || 0) + (quiet ? dt * 2.5 : -dt * 1.6)));
  document.body.classList.toggle('phase-read', quiet);
  // 장 표지가 화면 가운데 있으면 (PC) 쌀알·장면 그림을 거의 꺼서 제목만 보이게 · 휴대폰은 장 모양을 쌀알로 보여 줌
  const opening = !mobile && !reading && [...secEl.querySelectorAll(':scope > .card.chap-open')].some((el) => { const r = rect(el); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.45; });
  state.openK = Math.max(0, Math.min(1, (state.openK || 0) + (opening ? dt * 2.5 : -dt * 1.5)));
  document.body.classList.toggle('phase-open', opening);
  // 휴대폰: 장면 선 그림(밥상 테두리 등)은 체험 때 또렷이, 장 표지 때 은은히, 나머지는 끔
  state.bdK = mobile ? state.bdK == null ? 0 : state.bdK + ((mm === 'play' ? 1 : 0) - state.bdK) * Math.min(1, dt * 3) : null;
  if (faceCard || readCard) narr.prefetch(faceCard || readCard); // 얼굴이 보일 때 미리 받아 둠
  narr.follow(readCard);
  const pp = playProgress(cur, p);
  state.freeze = false; // 밤 장면에서만 켜짐 (다른 장으로 넘어가면 풀림)
  if (!mobile) TARGETS[id](pp);
  else if (mm === 'play') { if (MOB[id]) MOB[id](); else TARGETS[id](pp); if (id === 'life' && !hold && sensor.on) watchScoop(now); if (id === 'spread') geoTrail(now); }
  else if (mm === 'shape' || state.faceFromShape) formShape(SHAPE_OF[id], t); // 얼굴은 이 모양에서 바로 모임
  else if (mm === 'intro') sculpt(1);
  else dust(t, readCard ? 0.6 : 1);
  if (mobile) { // 모양을 글과 함께 바로 옮김 (따라오느라 늦지 않게)
    const oy = state.offY || 0, d = state.lastOff == null || mm !== 'intro' ? 0 : oy - state.lastOff;
    if (oy) for (let i = 0; i < N; i++) TY[i] += oy;
    if (d) for (let i = 0; i < N; i++) Y[i] += d;
    state.lastOff = mm === 'intro' ? oy : null;
  }
  applyFace(id);
  if (document.body.dataset.scene !== id) document.body.dataset.scene = id;
  resume.step(cur);
  // HUD 가시성
  hud.clock.classList.toggle('on', id === 'street' || id === 'spread');
  hud.count.classList.remove('on'); // 이야기 장면에선 숫자를 띄우지 않음
  hud.year.classList.toggle('on', id === 'boundary');
  hud.depth.classList.toggle('on', id === 'mine');
  glass.classList.toggle('on', !mobile && id === 'prologue' && state.entered); // 휴대폰은 유리 선 대신 쌀알 조형물
  { const go = !mobile && id === 'prologue' ? Math.round(seg(p, 0.2, 0.55) * (state.entered ? 0.9 : 0.5) * (1 - face.k) * 100) / 100 : 0; if (go !== state.glassO) { state.glassO = go; glass.style.opacity = go; } } // 바뀔 때만
  document.body.classList.toggle('facing', face.k > 0.3);
  [...prog.children].forEach((b, i) => b.classList.toggle('on', i <= cur));
  { const pi = prog.children[cur].querySelector('i'), pv = Math.round(p * 100); // 진행 막대: 폭 대신 transform (매 프레임 레이아웃을 다시 하지 않게), 바뀔 때만 씀
    if (state.progI !== pi) { if (state.progI) state.progI.style.transform = ''; state.progI = pi; state.progV = -1; }
    if (pv !== state.progV) { state.progV = pv; pi.style.transform = `scaleX(${pv / 100})`; } }

  gReset();
  if (!state.ar) { g.fillStyle = id === 'mine' ? '#020202' : '#050505'; g.fillRect(0, 0, W, H); }
  g.globalAlpha = mobile ? state.bdK : 1 - Math.max(0.97 * state.readK, 0.95 * state.openK); if (g.globalAlpha > 0.01) { g.save(); if (mobile && state.offY) g.translate(0, state.offY); if (mobile && (id === 'life' || id === 'hunger' || id === 'erased')) drawMobBackdrop(id, t); else drawBackdrop(id, pp, t); g.restore(); } g.globalAlpha = 1; // 읽는 동안 장면 그림은 뒤로 물러남
  const wander = TOUCH && !ptr.in; // 터치: 누르지 않을 땐 손전등이 천천히 바닥을 훑음
  const torch = id === 'mine' && !hold && (ptr.in || TOUCH) ? state.torch || 0 : 0, tx = wander ? CX + Math.sin(t * 0.5) * R * 0.7 : ptr.x, ty = wander ? CY + R * 0.62 + Math.sin(t * 0.9) * R * 0.08 : ptr.y;
  // 모바일: 기울이면 쌀알이 낮은 쪽으로 쏠리고(밥상·굶주림 장면에선 그릇에서 쏟아짐), 흔들면 떨림. 광산·진실규명 장에서는 쓰지 않음
  const calm = hold || id === 'boundary' || id === 'mine' || id === 'truth' || (mobile && (id === 'work' || id === 'life' || id === 'erased'));
  const gx = IS_MOBILE && sensor.on && !calm ? sensor.tiltX : 0, gy = IS_MOBILE && sensor.on && !calm ? sensor.tiltY : 0, sh = IS_MOBILE && !calm ? sensor.shake : 0;
  // 밥상: 폰을 기울인 쪽(어느 방향이든) 그릇으로 위에서 쌀이 쏟아짐 · PC·터치는 그릇을 누르고 있으면 담김
  state.pour = -1;
  if (id === 'life' && !hold && !mobile) {
    let k = -1, rate = 0;
    if (IS_MOBILE && sensor.on) { const tx = sensor.tiltX, ty = sensor.tiltY, mag = Math.hypot(tx, ty); if (mag > 0.22) { let bd = -2; BOWLS.forEach((b, j) => { const q = bowlPos(j), dx = q.x - CX, dy = q.y - CY, d = (dx * tx + dy * ty) / (Math.hypot(dx, dy) * mag); if (d > bd) { bd = d; k = j; } }); rate = Math.min(1, mag * 1.6); } }
    if (k < 0 && ptrDown) BOWLS.forEach((b, j) => { const q = bowlPos(j); if (Math.hypot(ptr.x - q.x, ptr.y - q.y) < 52) { k = j; rate = 1; } });
    if (k >= 0 && state.bowls[k] < 1) {
      state.pour = k; const was = state.bowls[k]; state.bowls[k] = Math.min(1, was + dt * 0.55 * rate);
      if (now - (state.rt || 0) > 140) { state.rt = now; sound.rattle(0.15 + rate * 0.25); sensor.vibrate(5); }
      if (state.bowls[k] >= 1) { const done = state.bowls.filter((v) => v >= 1).length; document.querySelectorAll('.bowl-n').forEach((n) => (n.textContent = done)); sound.ping(done === 10 ? 'bowlsDone' : 'bowl'); sensor.vibrate(done === 10 ? [30, 50, 30, 50, 80] : 18); if (done === 10) showTip(UI.bowlsDone, UI.bowlsDoneT, { getBoundingClientRect: () => ({ left: CX - 120, top: CY - R * 0.2 }) }); }
    }
  }
  // 쌀: 제자리에서 몸을 돌면(나침반) 사방에서 사람들이 모여듦
  if (id === 'demand' && !hold && IS_MOBILE && sensor.heading != null) {
    if (state.lastHd != null) { let d = sensor.heading - state.lastHd; d = ((d + 540) % 360) - 180; if (Math.abs(d) < 45 && Math.abs(d) > 0.4) { state.turned = (state.turned || 0) + Math.abs(d); addCrowd(Math.abs(d) * 3.2); } }
    state.lastHd = sensor.heading;
  } else state.lastHd = null;
  // 7월: 길게 누르고 있으면 해마다 이어서 한 그릇씩
  if (id === 'truth' && !hold && ptrDown && now - (state.ptrDownAt || now) > 450 && now - (state.julyT || 0) > 130) { state.julyT = now; addJuly(); }
  // 주먹밥: 폰을 핸들처럼 돌리면(화면 축 회전) 고리 전체가 함께 돎 · PC는 끌어서 돌림
  if (id === 'share' && !hold) {
    let da = 0;
    if (IS_MOBILE && sensor.on && Math.abs(sensor.spin) > 12) da = -sensor.spin * dt * Math.PI / 180;
    if (ptrDown && state.dragX != null) { da += (ptr.x - state.dragX) * 0.008; } state.dragX = ptrDown ? ptr.x : null;
    if (da) { state.balls.forEach((b) => { b.ta += da; b.a += da; }); state.ringAcc = (state.ringAcc || 0) + Math.abs(da); if (state.ringAcc > Math.PI * 2 / 10) { state.ringAcc = 0; state.share++; sound.ping('share'); sensor.vibrate(14); document.querySelectorAll('.share-n').forEach((n) => (n.textContent = state.share)); } }
  }
  // 낮은 목소리: 후~ 불면 흐려진 기록의 먼지가 걷힘
  if (id === 'erased' && !hold && sensor.blow > 0.15) for (let i = 0; i < 900; i++) if (Math.random() < sensor.blow * 0.08) state.rub[i] = Math.min(1, state.rub[i] + 0.2);
  // 통행금지의 밤: 움직이지 않고 기다리면 새벽이 옴 (폰은 기울기·흔들림, PC는 마우스)
  if (id === 'street' && !hold && sections[cur].querySelector('.card.play.in') && !state.dawn) {
    const still = IS_MOBILE && sensor.on ? sensor.faceDown || (Math.abs(sensor.tiltX - (state.ptx ?? 0)) + Math.abs(sensor.tiltY - (state.pty ?? 0)) < 0.006 && sensor.shake < 0.08) : now - ptr.t > 700;
    state.wait = Math.max(0, Math.min(1, state.wait + (still ? dt / 7 : -dt / 3)));
    if (now - (state.wt || 0) > 200) { state.wt = now; document.querySelectorAll('.wait-n').forEach((el) => (el.textContent = Math.round(state.wait * 100))); }
    if (state.wait >= 1) { state.dawn = true; document.querySelectorAll('.wait-n').forEach((el) => (el.textContent = 100)); sound.ping('enter'); sensor.vibrate([40, 80, 40]); showTip(UI.dawn, UI.dawnT, { getBoundingClientRect: () => ({ left: CX - 120, top: CY + R * 0.5 }) }); }
  }
  if (IS_MOBILE) { state.ptx = sensor.tiltX; state.pty = sensor.tiltY; }
  state.dawnK = Math.min(1, (state.dawnK || 0) + (state.dawn && id === 'street' ? dt / 3 : -dt));
  if (state.dawnK < 0) state.dawnK = 0;
  // 빛이 열 개 모이면 오빠의 얼굴이 빛으로 떠오름
  if (id === 'light' && !state.brotherLight && state.lamps.length >= 10) { state.brotherLight = true; sound.ping('memory'); sensor.vibrate([30, 60, 30, 60, 90]); showTip(UI.brotherLight, UI.brotherLightT, { getBoundingClientRect: () => ({ left: CX - 120, top: CY + R * 0.6 }) }); }
  const ox = gx * W * 0.07, oy = gy * H * 0.05;
  const e0 = reduced ? 1 : state.freeze ? 0 : id === 'mine' ? 0.035 : 0.075, e1 = e0 && e0 < 1 ? e0 + (0.22 - e0) * SCR : e0; // 빨리 스크롤하면 쌀알이 글을 바로 따라옴
  const ease = e1 >= 1 || !e1 ? e1 : 1 - Math.pow(1 - e1, FR), aEase = 1 - Math.pow(1 - (0.08 + 0.12 * SCR), FR);
  if (state.ar) { g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, W, H); }
  for (let i = 0; i < N; i++) {
    const fg = face.k > 0.02 && i > 0 && i <= FN;
    X[i] += (TX[i] - X[i]) * ease; Y[i] += (TY[i] - Y[i]) * ease; A[i] += (TA[i] - A[i]) * aEase;
    if (A[i] < 0.01) continue;
    if ((face.k > 0.3 || (mobile && mm === 'shape')) && i > 0 && i <= FN) { const d = ((TROT[i] - ROT[i]) % Math.PI + Math.PI * 1.5) % Math.PI - Math.PI / 2; ROT[i] += d * Math.min(1, 0.12 * FR); }
    else if (!state.freeze) ROT[i] += (R3[i] - 0.5) * 0.01 * FR;
    let al = A[i] * (1 - 0.98 * state.openK);
    if (torch > 0) { const d = Math.hypot(X[i] - tx, Y[i] - ty); al *= lerp(1, d < 150 ? 1.25 - d / 300 : 0.12, torch); }
    if (al < 0.01) continue;
    const k = 0.4 + R1[i], jx = sh ? (Math.random() - 0.5) * sh * 16 : 0, jy = sh ? (Math.random() - 0.5) * sh * 16 : 0;
    grain(X[i] + ox * k + jx, Y[i] + oy * k + jy, ROT[i] + jx * 0.1, Math.min(1, al), COLORS[C[i]], i === 0 && id === 'prologue' ? 3 : 1);
  }  gReset();

  if (id === 'prologue' && !mobile) { // 첫 쌀알의 빛
    const hg = g.createRadialGradient(X[0], Y[0], 0, X[0], Y[0], 120); hg.addColorStop(0, 'rgba(255,240,210,.22)'); hg.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = hg; g.fillRect(X[0] - 120, Y[0] - 120, 240, 240);
  }
  if (torch > 0) { const tg = g.createRadialGradient(tx, ty, 0, tx, ty, 170); tg.addColorStop(0, `rgba(255,236,200,${0.1 * torch})`); tg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = tg; g.fillRect(tx - 170, ty - 170, 340, 340); }
  const ax = state.ar ? -sensor.tiltX * W * 0.6 : 0, ay = state.ar ? -sensor.tiltY * H * 0.5 : 0;
  if (id === 'light') state.lamps.forEach((l0) => { l0.y -= l0.v * (1 + sensor.blow * 7 + (IS_MOBILE && sensor.on ? Math.max(0, sensor.tiltY - 0.35) * 6 : 0)); l0.x += Math.sin(t + l0.ph) * 0.3; const l = { x: l0.x + (l0.ar ? ax : 0), y: l0.y + (l0.ar ? ay : 0) }; const r = 10 + Math.sin(t * 3 + l0.ph) * 2; const lg = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, r * 2.4); lg.addColorStop(0, 'rgba(255,240,205,.95)'); lg.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = lg; g.beginPath(); g.arc(l.x, l.y, r * 2.4, 0, 6.283); g.fill(); if (l0.y < -40) l0.y = H + 40; });
  if (state.ar && id !== 'light') stopAR();
  // 밥상: 위에서 쏟아지는 쌀 줄기
  if (id === 'life' && state.pour >= 0) { const q = bowlPos(state.pour), sx = CX, sy = CY - R * 1.35; for (let k = 0; k < 26; k++) { const u = ((t * 1.6 + k / 26) % 1), x = lerp(sx, q.x, u) + Math.sin(k * 7.1) * 5, y = lerp(sy, q.y - 6, u * u); grain(x, y, k, 0.9, WARM, 1); } gReset(); const gl = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 46); gl.addColorStop(0, 'rgba(255,214,150,.35)'); gl.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gl; g.fillRect(q.x - 46, q.y - 46, 92, 92); }
  if (id === 'life' && state.bowls.every((v) => v >= 1)) BOWLS.forEach((b, k) => { const q = bowlPos(k); g.strokeStyle = `rgba(255,214,150,${0.45 + 0.25 * Math.sin(t * 2 + k)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(q.x, q.y, 30, 16, 0, 0, 6.283); g.stroke(); g.lineWidth = 1; g.fillStyle = 'rgba(255,248,230,.8)'; g.font = '12px Pretendard, sans-serif'; g.textAlign = 'center'; g.fillText(UI.family[k], q.x, q.y + 32); });
  // 쌀독에서 튀어 오르는 쌀알
  for (let k = fly.length - 1; k >= 0; k--) { const f = fly[k]; f.vy += 0.42; f.x += f.vx; f.y += f.vy; f.r += 0.2; f.t += dt; grain(f.x, f.y, f.r, Math.max(0, 1 - f.t / 1.4), RICE, 1.3); if (f.t > 1.4 || id !== 'hunger') fly.splice(k, 1); }
  gReset();
  // 쌀: 몸을 돈 만큼 둘레에 고리가 차오름
  if (id === 'demand' && (state.turned || 0) > 2) { const a = Math.min(1, state.turned / 360); g.strokeStyle = 'rgba(255,214,150,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, R * 1.08, -Math.PI / 2, -Math.PI / 2 + a * 6.283); g.stroke(); g.lineWidth = 1; }
  if (id === 'hunger' && !hold && state.hold > 0.05) { g.strokeStyle = `rgba(255,248,230,${0.5 * state.hold})`; g.beginPath(); g.arc(ptr.x, ptr.y, 26 + state.hold * 10, -Math.PI / 2, -Math.PI / 2 + state.hold * 6.283); g.stroke(); }
  sound.update(id, pp, { freeze: state.freeze, lamps: state.lamps.length });
  placeLabels(id, pp);
}

// ---------------- 캔버스 인터랙션 ----------------
addEventListener('click', (e) => {
  if (e.target.closest('.card, .bs-top, .bs-menu, .bs-progress, .lab, .bs-credits, .lb')) return;
  if (hold) return; // 이야기를 읽는 동안·다 읽기 전에는 체험을 받지 않음
  const id = SCENES[cur].id;
  if (id === 'prologue' && Math.hypot(e.clientX - X[0], e.clientY - Y[0]) < 60) { state.entered = true; sound.ping('enter'); sensor.vibrate(25); setTimeout(() => window.scrollTo({ top: sections[0].offsetTop + sections[0].offsetHeight * 0.55, behavior: 'smooth' }), 300); }
  if (id === 'life') {
    BOWLS.forEach((b, k) => { const q = bowlPos(k); if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 44 && state.bowls[k] < 1) { state.bowls[k] = Math.min(1, state.bowls[k] + 0.34); const done = state.bowls.filter((v) => v >= 1).length; sound.ping(done === 10 && state.bowls[k] >= 1 ? 'bowlsDone' : 'bowl'); sensor.vibrate(done === 10 && state.bowls[k] >= 1 ? [30, 50, 30, 50, 60] : 15); sound.rattle(0.3); document.querySelectorAll('.bowl-n').forEach((n) => (n.textContent = done)); if (done === 10) { state.bowlTip = true; showTip(UI.bowlsDone, UI.bowlsDoneT, { getBoundingClientRect: () => ({ left: CX - 120, top: CY + R * 0.7 }) }); } else showTip(b.t, state.bowls[k] >= 1 ? UI.bowlFull : UI.bowlMore, { getBoundingClientRect: () => ({ left: q.x - 40, top: q.y - 10 }) }); } });
  }
  if (id === 'hunger') { const q = jarPos(); if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 60 * JAR_S()) jarShake(); }
  if (id === 'truth' && performance.now() - (state.ptrDownAt || 0) < 450) addJuly();
  if (id === 'demand') { addCrowd(70); sound.ping('voice'); }
  if (TOUCH && (id === 'mine' || id === 'truth')) { // 터치: 밝은 점 근처를 누르면 설명
    for (let i = 0; i < 1800; i += 14) { if (C[i] === 3 && A[i] > 0.5 && Math.hypot(e.clientX - X[i], e.clientY - Y[i]) < 24) { showTip(tr('신원이 확인된 사람'), tr('127명 가운데 한 사람입니다. 이 전시는 이름을 표시하지 않습니다.'), { getBoundingClientRect: () => ({ left: X[i] - 20, top: Y[i] }) }); break; } }
  }
  if (id === 'light' && state.lamps.length < 60) { sound.ping('lamp'); state.lamps.push({ x: e.clientX - (state.ar ? -sensor.tiltX * W * 0.6 : 0), y: e.clientY - (state.ar ? -sensor.tiltY * H * 0.5 : 0), v: state.ar ? 0.12 + Math.random() * 0.15 : 0.25 + Math.random() * 0.35, ph: Math.random() * 6, ar: !!state.ar }); sensor.vibrate(15); document.querySelectorAll('.lamp-n').forEach((n) => (n.textContent = state.lamps.length)); }
  if (id === 'share') {
    // 가장 가까운 주먹밥을 옆 자리로 건넴
    let best = null, bd = 1e9;
    state.balls.forEach((b) => { const x = CX + Math.cos(b.a) * R * b.r, y = CY + Math.sin(b.a) * R * b.r * 0.75, d = Math.hypot(e.clientX - x, e.clientY - y); if (d < bd) { bd = d; best = b; } });
    if (best && bd < 70) { best.ta += Math.PI * 2 / 10 * (1 + Math.floor(Math.random() * 3)); best.tr = 0.55 + Math.random() * 0.35; state.share++; sound.ping('share'); sensor.vibrate(20); document.querySelectorAll('.share-n').forEach((n) => (n.textContent = state.share)); }
  }
});
addEventListener('pointermove', (e) => {
  const id = SCENES[cur].id;
  if (id === 'life') {
    BOWLS.forEach((b, k) => { const q = bowlPos(k); if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 30 && hud._last !== k) { hud._last = k; showTip(b.t, UI.bowlHover, { getBoundingClientRect: () => ({ left: q.x - 40, top: q.y - 10 }) }); } });
  }
  if (id === 'mine' || id === 'truth') {
    for (let i = 0; i < 1800; i += 14) { if (C[i] === 3 && A[i] > 0.5 && Math.hypot(e.clientX - X[i], e.clientY - Y[i]) < 8) { if (hud._last !== i) { hud._last = i; showTip(tr('신원이 확인된 사람'), tr('127명 가운데 한 사람입니다. 이 전시는 이름을 표시하지 않습니다.'), { getBoundingClientRect: () => ({ left: X[i] - 20, top: Y[i] }) }); } break; } }
  }
  if (id === 'light') state.memories.forEach((m) => { if (m._x && Math.hypot(e.clientX - m._x, e.clientY - m._y) < 20) showTip(tr('남긴 문장'), m.text, { getBoundingClientRect: () => ({ left: m._x - 60, top: m._y }) }); });
});
// 첫 쌀알 호버 시 안내
addEventListener('keydown', (e) => { if (SCENES[cur].id === 'prologue' && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('textarea, button, a')) { state.entered = true; } });

// 기억 입력
document.querySelectorAll('.mem-f').forEach((f) => {
  const ta = f.querySelector('textarea'), n = f.querySelector('.mem-n');
  ta.addEventListener('input', () => (n.textContent = `${ta.value.length} / 120`));
  f.addEventListener('submit', (e) => {
    e.preventDefault(); const text = ta.value.trim().slice(0, 120); if (!text) return ta.focus();
    state.memories.push({ text }); sound.ping('memory'); try { localStorage.setItem('xpace-bitssal-v2', JSON.stringify(state.memories.slice(-20).map((m) => ({ text: m.text })))); } catch (e2) {}
    ta.value = ''; n.textContent = '0 / 120';
    memRise(text, ta.getBoundingClientRect());
    f.parentElement.querySelector('.note').textContent = ((moreLangs({ en: 'Your sentence rose like small lights. (Saved only in this browser)', zh: '你的句子像灯火一样升了起来。（只保存在此浏览器中）', ja: 'あなたの言葉が灯りのように浮かびました。（このブラウザにだけ保存）' }))[lang] || '당신의 문장이 불빛처럼 떠올랐습니다. (이 브라우저에만 저장)');
  });
});

// 기억을 위한 한 문장: 남기면 글자 하나하나가 불빛처럼 떠올라 빛 장면 하늘에 머묾
const memSky = document.createElement('div'); memSky.className = 'mem-sky'; memSky.setAttribute('aria-hidden', 'true'); document.body.appendChild(memSky);
function memLine(text, k) {
  const el = document.createElement('div'); el.className = 'mem-line'; el.style.top = `${14 + (k % 5) * 9}%`;
  el.innerHTML = [...text].map((ch) => `<span><i>${esc(ch)}</i></span>`).join(''); memSky.appendChild(el);
  while (memSky.children.length > 5) memSky.firstChild.remove();
  return el;
}
function memRise(text, from) {
  const el = memLine(text, state.memories.length - 1), spans = [...el.children];
  memSky.classList.add('rising'); setTimeout(() => memSky.classList.remove('rising'), 6000);
  const fx = from.left + from.width / 2, fy = from.top + from.height / 2;
  spans.forEach((sp, k) => { const r = sp.getBoundingClientRect(); sp.style.setProperty('--dx', `${fx - (r.left + r.width / 2) + (Math.random() - 0.5) * 60}px`); sp.style.setProperty('--dy', `${fy - (r.top + r.height / 2)}px`); sp.style.transitionDelay = `${k * 70}ms`; sp.querySelector('i').style.animationDelay = `${-Math.random() * 4}s`; });
  el.getBoundingClientRect(); requestAnimationFrame(() => el.classList.add('go'));
}
state.memories.slice(-5).forEach((m, k) => { const el = memLine(m.text, k); el.querySelectorAll('i').forEach((i) => (i.style.animationDelay = `${-Math.random() * 4}s`)); el.classList.add('go'); });
// 마지막 '전시 행성 나가기': 앱 안이면 앱에 닫아 달라고 알림, 웹이면 홈으로
document.querySelectorAll('.bs-back').forEach((a) => a.addEventListener('click', (e) => { if (window !== window.top) { e.preventDefault(); try { window.parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (err) {} setTimeout(() => (location.href = './'), 600); } }));
// 밥 푸기(휴대폰): 솥을 누르면 한 번 뜸 (센서가 없거나 꺼졌을 때)
addEventListener('pointerdown', (e) => { if (!mobile || SCENES[cur].id !== 'life' || hold || e.target.closest('.card, .bs-top, .bs-menu')) return; const pp = potPos(); if (Math.hypot(e.clientX - pp.x, e.clientY - pp.y) < R * 0.42) scoop(); });

// 시작
document.fonts.ready.catch(() => {}).then(() => { document.querySelector('.bs-loader').classList.add('done'); autoSound(); requestAnimationFrame(frame); });

// ---------------- 모바일 전용: 센서 · 흔들기 · AR ----------------
if (IS_MOBILE) {
  document.body.classList.add('is-mobile');
  addEventListener('click', function once() { if (sensor.on) { removeEventListener('click', once, true); return; } sensor.enable(); }, true); // iPhone: 탭할 때 기울기 권한 (켜질 때까지 다시 시도)
  // 폰 뒷면 두드리기(2026-12-06 소유자: 누른 자리에 빛이 켜지면 손가락에 가려 안 보여서) → 빛 장면에서 화면 아래쪽 아무 데서나 빛이 하나 켜져 떠오름
  sensor.onKnock(() => {
    const id = SCENES[cur].id; if (hold || id !== 'light' || state.lamps.length >= 60) return;
    const c = document.querySelector('#s-light .card.play'); if (c && c.classList.contains('locked')) return;
    sound.ping('lamp'); state.lamps.push({ x: W * (0.2 + Math.random() * 0.6), y: H * (0.62 + Math.random() * 0.2), v: 0.25 + Math.random() * 0.35, ph: Math.random() * 6, ar: false });
    document.querySelectorAll('.lamp-n').forEach((n) => (n.textContent = state.lamps.length));
  });
  sensor.onShake((v) => {
    const id = SCENES[cur].id;
    if (hold || id === 'boundary' || id === 'mine' || id === 'truth') return;
    if (id === 'hunger') { jarShake(); return; }
    sound.rattle(0.4 + v * 0.6); sensor.vibrate([25, 30, 25]);
  });
  addEventListener('click', function aw() { removeEventListener('click', aw, true); keepAwake(); }, true);
  // 후 불기: 빛 장면에서 빛이 떠오름 (빛이 없으면 아래에서 새로 생김)
  document.querySelectorAll('.mic-btn').forEach((btn) => btn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (!btn.dataset.off) btn.dataset.off = btn.textContent;
    try { await startMic(btn.closest('.card') || btn); btn.textContent = btn.dataset.on || tr('후~ 불면 빛이 떠올라요'); btn.disabled = true; } catch (err) { btn.textContent = tr('마이크를 쓸 수 없어요'); }
  }));
  onMicStop(() => document.querySelectorAll('.mic-btn').forEach((b) => { b.disabled = false; if (b.dataset.off) b.textContent = b.dataset.off; })); // 장면을 벗어나 꺼지면 다시 켤 수 있게
  sensor.onBlow((v) => {
    if (SCENES[cur].id !== 'light' || hold) return;
    const n = 1 + Math.round(v * 3);
    for (let k = 0; k < n && state.lamps.length < 60; k++) state.lamps.push({ x: W * (0.15 + Math.random() * 0.7), y: H + 20, v: 0.5 + Math.random() * 0.6, ph: Math.random() * 6 });
    document.querySelectorAll('.lamp-n').forEach((el) => (el.textContent = state.lamps.length)); sound.ping('lamp'); sensor.vibrate(12);
  });
  // 여러 손가락: 빛 장면에서 손가락마다 빛 하나
  addEventListener('touchstart', (e) => {
    if (SCENES[cur].id !== 'light' || hold || e.touches.length < 2 || e.target.closest('.card, .bs-top, .lb')) return;
    [...e.touches].forEach((tt) => { if (state.lamps.length < 60) state.lamps.push({ x: tt.clientX, y: tt.clientY, v: 0.25 + Math.random() * 0.35, ph: Math.random() * 6 }); });
    document.querySelectorAll('.lamp-n').forEach((el) => (el.textContent = state.lamps.length)); sound.ping('lamp'); sensor.vibrate(20);
  }, { passive: true });
  // 돌리기: 나눔 장면에서 주먹밥이 한 자리씩 옆으로
  sensor.onSpin((dir) => {
    if (SCENES[cur].id !== 'share' || hold) return;
    state.balls.forEach((bl) => { bl.ta += dir * Math.PI * 2 / 10; });
    state.share++; document.querySelectorAll('.share-n').forEach((el) => (el.textContent = state.share)); sound.ping('share'); sensor.vibrate([15, 30, 15]);
  });
  // 엎어 두기: 소리가 잦아듦. 1950·광산·진실규명 장에서는 묵념으로 받아들이고, 다시 들면 머문 시간을 알려줌
  const quiet = document.createElement('div'); quiet.className = 'quiet-msg'; quiet.hidden = true; document.body.appendChild(quiet);
  let downAt = 0, downScene = '';
  sensor.onFaceDown((down) => {
    sound.rest(down);
    if (down) { downAt = performance.now(); downScene = SCENES[cur].id; return; }
    const sec = Math.round((performance.now() - downAt) / 1000);
    if (['boundary', 'mine', 'truth'].includes(downScene) && sec >= 3) {
      quiet.innerHTML = `<b>${tr('함께 기억해 주셔서 고맙습니다')}</b><span>${tr('{n}초 동안 함께 머물렀습니다', { n: sec })}</span>`;
      quiet.hidden = false; quiet.classList.remove('on'); void quiet.offsetWidth; quiet.classList.add('on'); sensor.vibrate(30);
      setTimeout(() => { quiet.hidden = true; }, 4200);
    }
  });
  // 위치: 지금 있는 곳에서 대구까지
  const DAEGU = { lat: 35.8714, lon: 128.6014 };
  document.querySelectorAll('.geo-btn').forEach((btn) => btn.addEventListener('click', async (e) => {
    e.stopPropagation(); const out = btn.parentElement.querySelector('.geo-out');
    try {
      const c = await getPosition(); const km = Math.round(distanceKm({ lat: c.latitude, lon: c.longitude }, DAEGU));
      state.geo = { ...geoXY(c.latitude, c.longitude), km, t0: performance.now() }; sound.ping && sound.ping('bowl'); // 지도 위 내 자리 → 대구까지 쌀알 길 (기기 안에서만, 저장·전송 없음)
      out.textContent = km < 30 ? tr('지금 당신은 이 이야기가 시작된 대구 가까이(약 {n}km)에 있습니다.', { n: km }) : tr('지금 당신은 1946년 10월의 대구에서 약 {n}km 떨어진 곳에서 이 이야기를 보고 있습니다.', { n: km.toLocaleString() });
      out.textContent += ' ' + GEO_T[2]; btn.remove(); sensor.vibrate(15);
    } catch (err) { out.textContent = tr('위치를 알 수 없어요 (권한을 확인해 주세요)'); }
  }));
  const vid = document.createElement('video'); vid.className = 'ar-video'; vid.setAttribute('playsinline', ''); vid.muted = true; vid.hidden = true; document.body.prepend(vid);
  const exit = document.createElement('button'); exit.className = 'ar-exit'; exit.hidden = true; exit.textContent = tr('AR 끝내기'); document.body.appendChild(exit);
  let stopCam = null;
  window.stopAR = stopAR;
  document.querySelectorAll('.ar-btn').forEach((btn) => btn.addEventListener('click', async (e) => {
    e.stopPropagation(); sensor.enable();
    try { stopCam = await startCamera(vid); vid.hidden = false; exit.hidden = false; state.ar = true; document.body.classList.add('ar-on'); sensor.vibrate(20); }
    catch (err) { btn.textContent = tr('카메라를 쓸 수 없어요 (권한을 확인해 주세요)'); }
  }));
  exit.addEventListener('click', (e) => { e.stopPropagation(); stopAR(); });
  function stopAR() { if (stopCam) stopCam(); stopCam = null; state.ar = false; vid.hidden = true; exit.hidden = true; document.body.classList.remove('ar-on'); }
  stopARref = stopAR;
}
function stopAR() { stopARref && stopARref(); }
