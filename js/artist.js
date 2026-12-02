// 아티스트 플래닛 — 작가 페이지. artist.html?id=작가ID(&from=셀ID) → 작가 한 명, id 없으면 작가 목록(정렬).
// 작가 한 명: 첫 화면(포스터 바탕) → 바로가기 칩(이야기·영상·작품·약력·기사·전시) → 작가의 말 → 이야기 → 영상(다큐·작품 영상, video.js)
//            → 작품(가로로 넘기기, 누르면 크게) → 약력 → 기사·글 → ARTMOS 전시 → 더 알아보기.
// 데이터 data/artists.json, 전시 정보 data/cells.json, 닫힌 전시 data/remote.json(closed).
// 앱 안(전시 틀 iframe)에서도 같은 페이지: 다른 전시는 postMessage('artmos:open-exhibit'), 나가기는 'artmos:close-exhibit'.
// 앱 아티스트 플래닛 탭에서 열면 &src=tab — 이때 '다른 작가 보기'·뒤로는 틀을 닫고 탭으로 돌아감.
import { videoHTML, mountVideos, stopVideos } from './video.js?v=3';
import { talkHTML, mountTalk } from './talk.js?v=1';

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
function renderOne(a) {
  document.title = `ARTMOS — ${loc(a, 'name')}`;
  const story = loc(a, 'story') || [], bio = loc(a, 'bio') || [], vids = a.videos || [], works = a.works || [], press = a.articles || [];
  const from = FROM && a.open.find((c) => c.id === FROM);
  const hero = a.open[a.open.length - 1];
  const docs = vids.filter((v) => v.kind !== 'work'), wv = vids.filter((v) => v.kind === 'work');
  const secs = [['talk', 'TALK'], story.length && ['story', tx('story')], vids.length && ['videos', tx('videos')], works.length && ['pieces', tx('pieces')], bio.length && ['bio', tx('bio')], press.length && ['press', tx('press')], ['shows', tx('works')]].filter(Boolean);
  const vidList = (list) => `<div class="ar-vids">${list.map((v) => `<figure class="ar-vid">${videoHTML(v.src, { cls: 'ar-vx', w: 900 })}<figcaption><b>${esc(loc(v, 'title'))}</b>${v.by ? `<span>${esc(v.by)}</span>` : ''}</figcaption></figure>`).join('')}</div>`;
  $('#ar-main').innerHTML = `
    <header class="ar-hero">${hero && hero.poster ? `<img class="ar-hero-bg" src="${esc(hero.poster)}" alt="">` : ''}
      <div class="ar-hero-in">
        <p class="ar-kick">${tx('artist')}${a.role ? ' · ' + esc(loc(a, 'role')) : ''}${a.born ? ' · ' + esc(a.born) : ''}</p>
        <h1 class="ar-name">${esc(loc(a, 'name'))}</h1>${a.en ? `<p class="ar-en">${esc(a.en)}</p>` : ''}
        ${a.line ? `<p class="ar-line">${esc(loc(a, 'line'))}</p>` : ''}
      </div></header>
    <nav class="ar-nav">${secs.map(([k, lab]) => `<button data-go="${k}">${lab}</button>`).join('')}</nav>
    ${a.quote ? `<blockquote class="ar-quote"><p>“${esc(loc(a.quote, 'text'))}”</p><cite>— ${esc(loc(a, 'name'))}, ${esc(a.quote.src || '')}</cite></blockquote>` : ''}
    ${talkHTML()}
    ${story.length ? `<section class="ar-sec ar-story" id="s-story"><h2>${tx('story')}</h2>${story.map((p) => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
    ${vids.length ? `<section class="ar-sec" id="s-videos"><h2>${tx('videos')} <span>${vids.length}</span></h2>
      ${docs.length ? `<h3 class="ar-h3">${tx('doc')}</h3>${vidList(docs)}` : ''}${wv.length ? `<h3 class="ar-h3">${tx('workVid')}</h3>${vidList(wv)}` : ''}</section>` : ''}
    ${works.length ? `<section class="ar-sec" id="s-pieces"><h2>${tx('pieces')} <span>${works.length}</span></h2>
      <div class="ar-gal">${works.map((w, i) => `<button class="ar-pc" data-pc="${i}"><span><img src="${esc(w.img)}" alt="${esc(w.title)}" loading="lazy"></span><b>${esc(w.title)}</b>${w.meta ? `<small>${esc(w.meta)}</small>` : ''}</button>`).join('')}</div></section>` : ''}
    ${bio.length ? `<section class="ar-sec" id="s-bio"><h2>${tx('bio')}</h2><ul class="ar-bio">${bio.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>` : ''}
    ${press.length ? `<section class="ar-sec" id="s-press"><h2>${tx('press')}</h2><div class="ar-press">${press.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span>${esc(p.src || '')} ↗</span></a>`).join('')}</div></section>` : ''}
    <section class="ar-sec" id="s-shows"><h2>${tx('works')}</h2><div class="ar-works">${a.open.map((c) => `
      <button class="ar-work${c.id === FROM ? ' here' : ''}" data-cell="${esc(c.id)}">${thumb(c) ? `<img src="${esc(thumb(c))}" alt="" loading="lazy">` : ''}
        <span class="ar-wt"><b>${esc(plainTitle(c))}</b><small>${c.id === FROM ? tx('here') : esc(c.subtitle || '')}</small></span><em>${c.id === FROM ? '↺' : tx('enter') + ' →'}</em></button>`).join('')}</div></section>
    ${a.links && a.links.length ? `<section class="ar-sec ar-links"><h2>${tx('links')}</h2>${a.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</section>` : ''}
    ${a.source ? `<p class="ar-src">${tx('src')}: ${esc(a.source)}</p>` : ''}
    ${vids.length || press.length ? `<p class="ar-src">${tx('note')}</p>` : ''}
    <div class="ar-btns">
      ${from ? `<button class="ar-btn" data-cell="${esc(from.id)}">${tx('back')}</button>` : ''}
      <button class="ar-btn line" data-all>${tx('all')}</button>
      ${IN_FRAME && !FROM_TAB ? `<button class="ar-btn line" data-leave>${tx('leave')}</button>` : ''}
    </div>
    <div class="ar-lb" id="ar-lb" hidden><button class="ar-lb-x" data-lb-x aria-label="닫기">✕</button><img alt=""><p></p></div>`;
  mountVideos($('#ar-main'));
  mountTalk(a, { toast });
  backTo(from);
  window.__works = works;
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
  if ((b = e.target.closest('[data-go]'))) { const el = document.getElementById('s-' + b.dataset.go); if (el) { const y = el.getBoundingClientRect().top + scrollY - 110; scrollTo({ top: y, behavior: 'smooth' }); } return; }
  if ((b = e.target.closest('[data-pc]'))) { lightbox(Number(b.dataset.pc)); return; }
  const lb = $('#ar-lb');
  if (lb && !lb.hidden) {
    if (e.target.closest('[data-lb-x]') || e.target === lb) { lb.hidden = true; return; }
    const n = (window.__works || []).length; if (n > 1) lightbox((Number(lb.dataset.i) + 1) % n); // 그림을 누르면 다음 작품
  }
});
addEventListener('keydown', (e) => { const lb = $('#ar-lb'); if (e.key === 'Escape' && lb) lb.hidden = true; });
