// 아티스트 플래닛 — 작가 페이지. artist.html?id=작가ID(&from=셀ID) → 작가 한 명, id 없으면 작가 목록(정렬).
// 작가 한 명: 첫 화면(포스터 바탕) → 바로가기 칩(이야기·영상·작품·약력·기사·전시) → 작가의 말 → 이야기 → 영상(다큐·작품 영상, video.js)
//            → 작품(가로로 넘기기, 누르면 크게) → 약력 → 기사·글 → ARTMOS 전시 → 더 알아보기.
// 데이터 data/artists.json, 전시 정보 data/cells.json, 닫힌 전시 data/remote.json(closed).
// 앱 안(전시 틀 iframe)에서도 같은 페이지: 다른 전시는 postMessage('artmos:open-exhibit'), 나가기는 'artmos:close-exhibit'.
// 앱 아티스트 플래닛 탭에서 열면 &src=tab — 이때 '다른 작가 보기'·뒤로는 틀을 닫고 탭으로 돌아감.
import { videoHTML, mountVideos, stopVideos } from './video.js?v=3';
import { talkHTML, mountTalk } from './talk.js?v=2';

const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);
const ID = q.get('id') || '', FROM = q.get('from') || '', FROM_TAB = q.get('src') === 'tab';
const IN_FRAME = window !== window.top;
let lang = q.get('lang');
try { lang = lang || localStorage.getItem('xpace-lang'); } catch (e) {}
lang = ['en', 'zh', 'ja'].includes(lang) ? lang : 'ko';
document.documentElement.lang = lang;

const T = {
  artist: { ko: '작가', en: 'Artist', zh: '艺术家', ja: 'アーティスト' },
  artists: { ko: '아티스트 플래닛', en: 'Artist Planet', zh: '艺术家星球', ja: 'アーティスト・プラネット' },
  listLead: { ko: '전시를 만든 사람들의 행성. 작가의 이야기와 영상, 작품을 만나 보세요.', en: 'Planets of the people behind the exhibitions — stories, films and works.', zh: '创作展览的人们的星球。来看看他们的故事、影像和作品。', ja: '展示をつくった人たちの惑星。物語、映像、作品に出会ってください。' },
  story: { ko: '이야기', en: 'Story', zh: '故事', ja: '物語' },
  videos: { ko: '영상', en: 'Films', zh: '影像', ja: '映像' },
  pieces: { ko: '작품', en: 'Works', zh: '作品', ja: '作品' },
  bio: { ko: '약력', en: 'Biography', zh: '简历', ja: '略歴' },
  press: { ko: '기사·글', en: 'Press', zh: '报道', ja: '記事' },
  works: { ko: 'ARTMOS 전시', en: 'On ARTMOS', zh: 'ARTMOS 展览', ja: 'ARTMOS の展示' },
  links: { ko: '더 알아보기', en: 'More', zh: '了解更多', ja: 'もっと知る' },
  doc: { ko: '다큐·인터뷰', en: 'Documentary · Interview', zh: '纪录 · 访谈', ja: 'ドキュメンタリー・インタビュー' },
  workVid: { ko: '작품 영상', en: 'Artwork film', zh: '作品影像', ja: '作品映像' },
  src: { ko: '출처', en: 'Source', zh: '出处', ja: '出典' },
  back: { ko: '전시로 돌아가기', en: 'Back to the exhibition', zh: '返回展览', ja: '展示に戻る' },
  all: { ko: '다른 작가 보기', en: 'See other artists', zh: '查看其他艺术家', ja: '他のアーティスト' },
  leave: { ko: '전시 행성 나가기', en: 'Leave this exhibition planet', zh: '离开展览行星', ja: '展示の惑星を出る' },
  here: { ko: '방금 본 전시', en: 'You just saw this', zh: '刚刚看过', ja: 'いま見た展示' },
  enter: { ko: '전시 보기', en: 'Enter', zh: '进入展览', ja: '展示を見る' },
  none: { ko: '이 작가를 찾지 못했어요.', en: 'Artist not found.', zh: '未找到该艺术家。', ja: 'アーティストが見つかりません。' },
  byName: { ko: '이름순', en: 'A–Z', zh: '按姓名', ja: '名前順' },
  byNew: { ko: '최근 전시순', en: 'Newest', zh: '最新展览', ja: '新着順' },
  byFilm: { ko: '영상 많은순', en: 'Most films', zh: '影像最多', ja: '映像が多い順' },
  nV: { ko: '영상 {n}', en: '{n} films', zh: '影像 {n}', ja: '映像 {n}' },
  nW: { ko: '작품 {n}', en: '{n} works', zh: '作品 {n}', ja: '作品 {n}' },
  note: { ko: '영상·기사는 각 매체의 것으로, 그곳으로 연결돼요.', en: 'Films and articles belong to their publishers.', zh: '影像与报道版权归各媒体所有。', ja: '映像・記事は各媒体のものです。' },
};
const tx = (k, n) => (T[k][lang] || T[k].ko).replace('{n}', n);
const loc = (o, k) => (lang !== 'ko' && o[lang] && o[lang][k] != null ? o[lang][k] : o[k]);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (p) => p + (lang !== 'ko' ? (p.includes('?') ? '&' : '?') + 'lang=' + lang : '');
const plainTitle = (c) => String(c.title || '').replace(/^[A-Z]-\d+\s*·\s*/, '');
const thumb = (c) => (c.poster ? c.poster.replace(/-poster\.webp$/, '-poster-s.webp') : '');
const nameKey = (a) => String(a.name || '').replace(/\s/g, '');

// 앱 안 아이폰: 상태 표시줄 높이(빛쌀·SHO와 같은 방식)
addEventListener('message', (e) => { const d = e.data || {}; if (d.type === 'artmos:safe' && typeof d.top === 'number') document.documentElement.style.setProperty('--sat', d.top + 'px'); });
if (IN_FRAME && /iPhone/.test(navigator.userAgent)) { const H = screen.height; document.documentElement.style.setProperty('--sat', (H >= 852 ? 59 : H >= 812 ? 47 : 20) + 'px'); }

let CELLS = [], ARTISTS = [], SORT = 'new';
try { SORT = localStorage.getItem('valix-artist-sort') || 'new'; } catch (e) {}
const getJSON = (u, opt) => fetch(u, opt).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
Promise.all([
  getJSON('data/artists.json?v=2'),
  getJSON('data/cells.json'),
  getJSON('data/remote.json', { cache: 'no-cache' }).catch(() => ({ closed: [] })),
]).then(([A, C, R]) => {
  CELLS = C.cells || [];
  const closed = new Set(R.closed || []);
  const cells = CELLS.filter((c) => !closed.has(c.id) && c.status !== 'closed');
  const byId = Object.fromEntries(cells.map((c) => [c.id, c]));
  ARTISTS = (A.artists || []).map((a) => ({ ...a, open: (a.cells || []).map((id) => byId[id]).filter(Boolean) }))
    .filter((a) => a.open.length && ((a.story && a.story.length) || (a.bio && a.bio.length)));
  if (ID) { const a = ARTISTS.find((x) => x.id === ID); a ? renderOne(a) : renderNone(); }
  else renderList();
}).catch(() => renderNone());

function toast(m) {
  let t = document.getElementById('ar-toast'); if (!t) { t = document.createElement('div'); t.id = 'ar-toast'; t.className = 'ar-toast'; document.body.appendChild(t); }
  t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ---------- 작가 목록 ---------- */
const latest = (a) => Math.max(...a.open.map((c) => Number(c.order) || 0));
function sorted() {
  const L2 = [...ARTISTS];
  if (SORT === 'name') L2.sort((x, y) => nameKey(x).localeCompare(nameKey(y), 'ko'));
  else if (SORT === 'film') L2.sort((x, y) => (y.videos || []).length - (x.videos || []).length || latest(y) - latest(x));
  else L2.sort((x, y) => latest(y) - latest(x));
  return L2;
}
function renderList() {
  document.title = 'ARTMOS — ' + tx('artists');
  const sortBtn = (k, lab) => `<button class="${SORT === k ? 'on' : ''}" data-sort="${k}">${tx(lab)}</button>`;
  $('#ar-main').innerHTML = `<p class="ar-kick">ARTIST PLANET</p><h1 class="ar-name" style="font-size:32px">${tx('artists')}</h1>
    <p class="ar-line" style="font-size:16px;font-weight:500">${tx('listLead')}</p>
    <div class="ar-sort">${sortBtn('new', 'byNew')}${sortBtn('name', 'byName')}${sortBtn('film', 'byFilm')}</div>
    <div class="ar-list">${sorted().map((a) => {
      const c = a.open[a.open.length - 1];
      return `<a class="ar-card" href="${L('artist.html?id=' + encodeURIComponent(a.id))}">${thumb(c) ? `<img class="ar-card-bg" src="${esc(thumb(c))}" alt="" loading="lazy">` : ''}
        <span class="ar-card-in"><b>${esc(loc(a, 'name'))}</b>${a.en ? `<i>${esc(a.en)}</i>` : ''}<p>${esc(loc(a, 'line') || '')}</p>
        <small>${a.open.map((x) => '《' + esc(plainTitle(x)) + '》').join(' ')}${(a.videos || []).length ? ' · ' + tx('nV', a.videos.length) : ''}${(a.works || []).length ? ' · ' + tx('nW', a.works.length) : ''}</small></span></a>`;
    }).join('')}</div>
    ${IN_FRAME ? `<div class="ar-btns"><button class="ar-btn line" data-leave>${tx('leave')}</button></div>` : ''}`;
  backTo(null);
}

/* ---------- 작가 한 명 ---------- */
// 작가 한 명 — 위버스 아티스트 홈처럼: 첫 화면(포스터·이름·함께하기) → 탭(홈·피드·미디어·작품), 탭은 주소 #feed 처럼 남음
const FOLLOW_KEY = 'valix-artist-follow';
const follows = () => { try { return JSON.parse(localStorage.getItem(FOLLOW_KEY)) || []; } catch (e) { return []; } };
const TABS = [['home', '홈'], ['feed', '피드'], ['media', '미디어'], ['works', '작품']];
let ART = null, SHOP = [];

function renderOne(a) {
  ART = a;
  document.title = `ARTMOS — ${loc(a, 'name')}`;
  const story = loc(a, 'story') || [], bio = loc(a, 'bio') || [], vids = a.videos || [], works = a.works || [], press = a.articles || [];
  const from = FROM && a.open.find((c) => c.id === FROM);
  const hero = a.open[a.open.length - 1];
  const docs = vids.filter((v) => v.kind !== 'work'), wv = vids.filter((v) => v.kind === 'work');
  const joined = follows().includes(a.id);
  const vidList = (list) => `<div class="ar-vids">${list.map((v) => `<figure class="ar-vid">${videoHTML(v.src, { cls: 'ar-vx', w: 900 })}<figcaption><b>${esc(loc(v, 'title'))}</b>${v.by ? `<span>${esc(v.by)}</span>` : ''}</figcaption></figure>`).join('')}</div>`;
  const shows = `<div class="ar-works">${a.open.map((c) => `
      <button class="ar-work${c.id === FROM ? ' here' : ''}" data-cell="${esc(c.id)}">${thumb(c) ? `<img src="${esc(thumb(c))}" alt="" loading="lazy">` : ''}
        <span class="ar-wt"><b>${esc(plainTitle(c))}</b><small>${c.id === FROM ? tx('here') : esc(c.subtitle || '')}</small></span><em>${c.id === FROM ? '↺' : tx('enter') + ' →'}</em></button>`).join('')}</div>`;
  const nV = vids.length, nW = works.length;
  $('#ar-main').innerHTML = `
    <header class="ar-hero wv">${hero && hero.poster ? `<img class="ar-hero-bg" src="${esc(hero.poster)}" alt="">` : ''}
      <div class="ar-hero-in">
        ${joined ? '<p class="ar-joined">✓ 함께하는 중</p>' : ''}
        <h1 class="ar-name">${esc(loc(a, 'name'))}</h1>${a.en ? `<p class="ar-en">${esc(a.en)}</p>` : ''}
        <button class="ar-join${joined ? ' on' : ''}" data-join aria-pressed="${joined}">${joined ? '✓ 함께하는 중' : '+ 함께하기'}</button>
      </div></header>
    <nav class="ar-tabs" role="tablist">${TABS.map(([k, lab]) => `<button role="tab" data-tab="${k}">${lab}${k === 'media' && nV ? ` <i>${nV}</i>` : ''}</button>`).join('')}</nav>

    <div class="ar-panel" data-panel="home">
      ${a.line ? `<p class="ar-line first">${esc(loc(a, 'line'))}</p>` : ''}
      ${a.quote ? `<blockquote class="ar-quote"><p>“${esc(loc(a.quote, 'text'))}”</p><cite>— ${esc(loc(a, 'name'))}, ${esc(a.quote.src || '')}</cite></blockquote>` : ''}
      <section class="ar-sec"><div class="ar-sh"><h2>NOW</h2></div>
        <div class="ar-now" id="ar-now">
          <button class="ar-now-c" data-go-tab="feed" data-sub="letter"><small>작가 레터</small><b id="ar-now-letter">불러오는 중…</b><span>피드에서 보기 →</span></button>
          <button class="ar-now-c" data-go-tab="feed" data-sub="lounge"><small>라운지</small><b id="ar-now-lounge">팬들의 이야기</b><span>함께 이야기하기 →</span></button>
          ${nV ? `<button class="ar-now-c" data-go-tab="media"><small>미디어</small><b>${esc(loc(vids[0], 'title'))}</b><span>영상 ${nV}개 →</span></button>` : ''}
          ${nW ? `<button class="ar-now-c img" data-go-tab="works"><img src="${esc(works[0].img)}" alt="" loading="lazy"><small>작품</small><b>${esc(works[0].title)}</b><span>${nW}점 보기 →</span></button>` : ''}
        </div></section>
      <section class="ar-sec"><div class="ar-sh"><h2>${tx('works')}</h2></div>${shows}</section>
      ${story.length ? `<section class="ar-sec ar-story"><div class="ar-sh"><h2>${tx('story')}</h2></div>${story.map((p) => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
      ${bio.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('bio')}</h2></div><ul class="ar-bio">${bio.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>` : ''}
      ${press.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('press')}</h2></div><div class="ar-press">${press.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span>${esc(p.src || '')} ↗</span></a>`).join('')}</div></section>` : ''}
      ${a.links && a.links.length ? `<section class="ar-sec ar-links"><div class="ar-sh"><h2>${tx('links')}</h2></div>${a.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</section>` : ''}
      ${a.source ? `<p class="ar-src">${tx('src')}: ${esc(a.source)}</p>` : ''}
      ${nV || press.length ? `<p class="ar-src">${tx('note')}</p>` : ''}
    </div>

    <div class="ar-panel" data-panel="feed" hidden>${talkHTML()}</div>

    <div class="ar-panel" data-panel="media" hidden>
      ${nV ? `${docs.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('doc')}</h2><span>${docs.length}</span></div>${vidList(docs)}</section>` : ''}
        ${wv.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('workVid')}</h2><span>${wv.length}</span></div>${vidList(wv)}</section>` : ''}
        <p class="ar-src">${tx('note')}</p>`
        : `<p class="ar-empty">아직 올라온 영상이 없어요.</p>`}
    </div>

    <div class="ar-panel" data-panel="works" hidden>
      ${nW ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('pieces')}</h2><span>${nW}</span></div>
        <div class="ar-grid">${works.map((w, i) => `<button class="ar-pc" data-pc="${i}"><span><img src="${esc(w.img)}" alt="${esc(w.title)}" loading="lazy"></span><b>${esc(w.title)}</b>${w.meta ? `<small>${esc(w.meta)}</small>` : ''}</button>`).join('')}</div></section>` : ''}
      <section class="ar-sec" id="ar-shop" hidden></section>
      ${!nW ? `<p class="ar-empty">작품 사진은 전시에서 만나 보세요.</p>${shows}` : ''}
    </div>

    <div class="ar-btns">
      ${from ? `<button class="ar-btn" data-cell="${esc(from.id)}">${tx('back')}</button>` : ''}
      <button class="ar-btn line" data-all>${tx('all')}</button>
      ${IN_FRAME && !FROM_TAB ? `<button class="ar-btn line" data-leave>${tx('leave')}</button>` : ''}
    </div>
    <div class="ar-lb" id="ar-lb" hidden><button class="ar-lb-x" data-lb-x aria-label="닫기">✕</button><img alt=""><p></p></div>`;
  mountVideos($('#ar-main'));
  mountTalk(a, { toast, onData: nowFill });
  backTo(from);
  window.__works = works;
  showTab((location.hash || '').slice(1) || 'home', false);
  loadShop(a);
}

// 홈 NOW 카드에 최신 레터·라운지 글 한 줄
function nowFill(d) {
  const L = $('#ar-now-letter'), G = $('#ar-now-lounge'); if (!L) return;
  if (d.off) { L.textContent = '작가 톡은 곧 열려요'; G.textContent = '라운지도 함께 열려요'; return; }
  const l = d.letters && d.letters[0], p = d.posts && d.posts[0];
  L.textContent = l ? String(l.body).replace(/\{(이름|nick|name)\}/g, d.nick || '당신').slice(0, 60) : '첫 레터를 기다리고 있어요';
  G.textContent = p ? `${p.nick || ''} · ${String(p.body).slice(0, 50)}` : '첫 이야기를 남겨 주세요';
}

function showTab(k, push = true) {
  if (!TABS.some(([x]) => x === k)) k = 'home';
  document.querySelectorAll('.ar-tabs [data-tab]').forEach((b) => { const on = b.dataset.tab === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  document.querySelectorAll('.ar-panel').forEach((p) => { p.hidden = p.dataset.panel !== k; });
  if (k !== 'media') stopVideos();
  if (push) { try { history.replaceState(null, '', '#' + k); } catch (e) {} }
  const nav = $('.ar-tabs'); if (nav && push) { const y = nav.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(nav).top) || 0); if (scrollY > y) scrollTo({ top: y }); }
}

// 소장할 수 있는 작품(컬렉트 data/artworks.json에서 이 작가 전시와 이어진 것)
function loadShop(a) {
  fetch('data/artworks.json').then((r) => r.json()).then((d) => {
    SHOP = (d.works || []).filter((w) => w.cell && (a.cells || []).includes(w.cell) && !w.sample && w.status !== 'hidden');
    const box = $('#ar-shop'); if (!box || !SHOP.length) return;
    const price = (w) => w.price_krw ? Number(w.price_krw).toLocaleString('ko-KR') + '원' : '가격 문의';
    box.innerHTML = `<div class="ar-sh"><h2>소장할 수 있는 작품</h2><span>${SHOP.length}</span></div>
      <div class="ar-gal">${SHOP.slice(0, 12).map((w) => `<button class="ar-pc shop" data-collect="${esc(w.cell)}"><span><img src="${esc(w.image)}" alt="${esc(w.title)}" loading="lazy"></span><b>${esc(w.title)}</b><small>${esc(w.status === 'sold' ? '소장됨' : price(w))}</small></button>`).join('')}</div>
      <button class="ar-btn" data-collect="${esc(SHOP[0].cell)}">${esc(loc(a, 'name'))} 작품 소장하기</button>`;
    box.hidden = false;
  }).catch(() => {});
}
function goCollect(cell) {
  stopVideos();
  if (IN_FRAME && q.get('app')) { try { parent.postMessage({ type: 'artmos:go-tab', tab: 'shop' }, '*'); return; } catch (e) {} }
  location.href = L('collect.html?cell=' + encodeURIComponent(cell));
}

function renderNone() {
  $('#ar-main').innerHTML = `<p class="ar-empty">${tx('none')}</p><div class="ar-btns"><button class="ar-btn line" data-all>${tx('all')}</button></div>`;
  backTo(null);
}

// 위 화살표: 전시에서 왔으면 전시로, 탭에서 왔으면 탭으로, 아니면 홈(앱 안이면 틀 닫기)
function backTo(from) {
  $('#ar-back').onclick = (e) => {
    e.preventDefault(); stopVideos();
    if (from) openCell(from.id);
    else if (ID && !FROM_TAB && history.length > 1 && document.referrer.includes('artist.html')) history.back();
    else leave();
  };
}
function leave() {
  stopVideos();
  if (IN_FRAME) { try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (e) {} setTimeout(() => { location.href = './'; }, 600); }
  else location.href = './';
}
function openCell(id) {
  stopVideos();
  // 방금 보고 온 전시면 뒤로 가기(처음부터 다시 그리지 않게), 아니면 그 전시를 엶
  if (id === FROM && history.length > 1 && document.referrer) { history.back(); return; }
  if (IN_FRAME) { try { parent.postMessage({ type: 'artmos:open-exhibit', id }, '*'); return; } catch (e) {} }
  const c = CELLS.find((x) => x.id === id);
  location.href = L((c && c.url) || 'cell.html?id=' + id);
}

// 작품 크게 보기
function lightbox(i) {
  const w = (window.__works || [])[i], lb = $('#ar-lb'); if (!w || !lb) return;
  lb.querySelector('img').src = w.img; lb.querySelector('p').textContent = w.title + (w.meta ? ' · ' + w.meta : '');
  lb.dataset.i = i; lb.hidden = false;
}

document.addEventListener('click', (e) => {
  let b;
  if ((b = e.target.closest('[data-cell]'))) { e.preventDefault(); openCell(b.dataset.cell); return; }
  if (e.target.closest('[data-leave]')) { e.preventDefault(); leave(); return; }
  if (e.target.closest('[data-all]')) { e.preventDefault(); stopVideos(); if (FROM_TAB && IN_FRAME) leave(); else location.href = L('artist.html'); return; }
  if ((b = e.target.closest('[data-sort]'))) { SORT = b.dataset.sort; try { localStorage.setItem('valix-artist-sort', SORT); } catch (er) {} renderList(); return; }
  if ((b = e.target.closest('[data-tab]'))) { showTab(b.dataset.tab); return; }
  if ((b = e.target.closest('[data-go-tab]'))) { showTab(b.dataset.goTab); if (b.dataset.sub) { const t = document.querySelector(`[data-tk-tab="${b.dataset.sub}"]`); if (t) t.click(); } return; }
  if ((b = e.target.closest('[data-collect]'))) { goCollect(b.dataset.collect); return; }
  if (e.target.closest('[data-join]') && ART) {
    const f = follows(), on = f.includes(ART.id), nf = on ? f.filter((x) => x !== ART.id) : f.concat(ART.id);
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(nf)); } catch (er) {}
    const jb = document.querySelector('[data-join]'); jb.classList.toggle('on', !on); jb.setAttribute('aria-pressed', !on); jb.textContent = !on ? '✓ 함께하는 중' : '+ 함께하기';
    toast(!on ? `${loc(ART, 'name')} 작가와 함께해요` : '함께하기를 그만뒀어요'); return;
  }
  if ((b = e.target.closest('[data-go]'))) { const el = document.getElementById('s-' + b.dataset.go); if (el) { const y = el.getBoundingClientRect().top + scrollY - 110; scrollTo({ top: y, behavior: 'smooth' }); } return; }
  if ((b = e.target.closest('[data-pc]'))) { lightbox(Number(b.dataset.pc)); return; }
  const lb = $('#ar-lb');
  if (lb && !lb.hidden) {
    if (e.target.closest('[data-lb-x]') || e.target === lb) { lb.hidden = true; return; }
    const n = (window.__works || []).length; if (n > 1) lightbox((Number(lb.dataset.i) + 1) % n); // 그림을 누르면 다음 작품
  }
});
addEventListener('keydown', (e) => { const lb = $('#ar-lb'); if (e.key === 'Escape' && lb) lb.hidden = true; });
