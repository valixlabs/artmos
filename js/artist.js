// 아티스트 플래닛 — 작가 페이지. artist.html?id=작가ID(&from=셀ID) → 작가 한 명, id 없으면 작가 목록(정렬).
// 작가 한 명: 첫 화면(포스터 바탕) → 바로가기 칩(이야기·영상·작품·약력·기사·전시) → 작가의 말 → 이야기 → 영상(다큐·작품 영상, video.js)
//            → 작품(가로로 넘기기, 누르면 크게) → 약력 → 기사·글 → ARTMOS 전시 → 더 알아보기.
// 데이터 data/artists.json, 전시 정보 data/cells.json, 닫힌 전시 data/remote.json(closed).
// 앱 안(전시 틀 iframe)에서도 같은 페이지: 다른 전시는 postMessage('artmos:open-exhibit'), 나가기는 'artmos:close-exhibit'.
// 앱 아티스트 플래닛 탭에서 열면 &src=tab — 이때 '다른 작가 보기'·뒤로는 틀을 닫고 탭으로 돌아감.
import { videoHTML, mountVideos, stopVideos } from './video.js?v=3';
import { talkHTML, mountTalk } from './talk.js?v=9';
import { loadPortraits, portraitOf } from './artist-face.js?v=3';
import { loadEarth, earthList, earthNow, earthCard, earthById, earthRow, earthDetail, ew } from './earth.js?v=3';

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
  inKo: { ko: '', en: 'in Korean', zh: '韩语', ja: '韓国語' },
  tHome: { ko: '홈', en: 'Home', zh: '首页', ja: 'ホーム' },
  tFeed: { ko: '피드', en: 'Feed', zh: '动态', ja: 'フィード' },
  tMedia: { ko: '미디어', en: 'Media', zh: '媒体', ja: 'メディア' },
  tWorks: { ko: '작품', en: 'Works', zh: '作品', ja: '作品' },
  join: { ko: '+ 함께하기', en: '+ Join', zh: '+ 加入', ja: '+ 参加する' },
  joined: { ko: '✓ 함께하는 중', en: '✓ Joined', zh: '✓ 已加入', ja: '✓ 参加中' },
  joinedT: { ko: '{n} 작가와 함께해요', en: 'You joined {n}', zh: '已加入 {n}', ja: '{n} に参加しました' },
  leftT: { ko: '함께하기를 그만뒀어요', en: 'You left', zh: '已退出', ja: '参加をやめました' },
  letter: { ko: '작가 레터', en: 'Artist letter', zh: '艺术家来信', ja: 'アーティストレター' },
  lounge: { ko: '라운지', en: 'Lounge', zh: '休息室', ja: 'ラウンジ' },
  loading: { ko: '불러오는 중…', en: 'Loading…', zh: '加载中…', ja: '読み込み中…' },
  seeFeed: { ko: '피드에서 보기 →', en: 'Open in Feed →', zh: '在动态中查看 →', ja: 'フィードで見る →' },
  talkWith: { ko: '함께 이야기하기 →', en: 'Join the talk →', zh: '一起聊聊 →', ja: '一緒に話す →' },
  fansTalk: { ko: '팬들의 이야기', en: 'Stories from fans', zh: '粉丝们的故事', ja: 'ファンの話' },
  nVid: { ko: '영상 {n}개 →', en: '{n} films →', zh: '{n} 个影像 →', ja: '映像 {n}本 →' },
  nPc: { ko: '{n}점 보기 →', en: 'See {n} works →', zh: '查看 {n} 件 →', ja: '{n}点を見る →' },
  noVid: { ko: '아직 올라온 영상이 없어요.', en: 'No films yet.', zh: '还没有影像。', ja: 'まだ映像はありません。' },
  noPc: { ko: '작품 사진은 전시에서 만나 보세요.', en: 'Meet the works in the exhibition.', zh: '请在展览中欣赏作品。', ja: '作品は展示でご覧ください。' },
  shop: { ko: '소장할 수 있는 작품', en: 'Available to collect', zh: '可收藏的作品', ja: 'コレクションできる作品' },
  ask: { ko: '가격 문의', en: 'Price on request', zh: '价格咨询', ja: '価格はお問い合わせ' },
  sold: { ko: '소장됨', en: 'Collected', zh: '已被收藏', ja: 'コレクション済み' },
  collect: { ko: '{n} 작품 소장하기', en: 'Collect works by {n}', zh: '收藏 {n} 的作品', ja: '{n} の作品をコレクション' },
  talkSoon: { ko: '작가 톡은 곧 열려요', en: 'Artist Talk opens soon', zh: '艺术家对话即将开放', ja: 'アーティストトークはまもなく' },
  loungeSoon: { ko: '라운지도 함께 열려요', en: 'The lounge opens with it', zh: '休息室也将一起开放', ja: 'ラウンジも一緒にオープン' },
  firstLetter: { ko: '첫 레터를 기다리고 있어요', en: 'Waiting for the first letter', zh: '正在等待第一封来信', ja: '最初のレターを待っています' },
  firstPost: { ko: '첫 글을 기다리고 있어요', en: 'Waiting for the first post', zh: '正在等待第一条帖子', ja: '最初の投稿を待っています' },
  you: { ko: '당신', en: 'you', zh: '你', ja: 'あなた' },
  feedNow: { ko: '작가 피드', en: 'Artist feed', zh: '艺术家动态', ja: 'アーティストフィード' },
  feedSoon: { ko: '작가가 직접 글을 올리는 곳이에요', en: 'Where the artist posts directly', zh: '艺术家亲自发帖的地方', ja: 'アーティスト本人が投稿する場所です' },
  allFeed: { ko: '모든 작가 피드 보기', en: 'See all artists’ posts', zh: '查看所有艺术家动态', ja: 'すべてのフィードを見る' },
  photoPost: { ko: '사진을 올렸어요', en: 'Shared photos', zh: '分享了图片', ja: '写真を投稿しました' },
};
const tx = (k, n) => (T[k][lang] || T[k].ko).replace('{n}', n);
const loc = (o, k) => { const t = lang !== 'ko' && o && o.i18n && o.i18n[lang]; return t && t[k] != null ? t[k] : (o ? o[k] : ''); };
const subName = (a) => (lang === 'ko' ? a.en : a.name); // 외국어 화면에선 이름 아래에 한글 이름
let CI = {}; // data/i18n.json cells — 전시 제목·부제 번역
const cT = (c, k) => { const t = CI[c.id] && CI[c.id][lang]; return (t && t[k]) || (k === 'title' ? plainTitle(c) : c[k]) || ''; };
const kr = () => (lang === 'ko' ? '' : ` · ${tx('inKo')}`);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (p) => p + (lang !== 'ko' ? (p.includes('?') ? '&' : '?') + 'lang=' + lang : '');
const plainTitle = (c) => String(c.title || '').replace(/^[A-Z]-\d+\s*·\s*/, '');
const thumb = (c) => (c.poster ? c.poster.replace(/-poster\.webp$/, '-poster-s.webp') : '');
const nameKey = (a) => String(a.name || '').replace(/\s/g, '');

// 앱 안 아이폰: 상태 표시줄 높이(빛쌀·SHO와 같은 방식)
addEventListener('message', (e) => { const d = e.data || {}; if (d.type === 'artmos:safe' && typeof d.top === 'number') document.documentElement.style.setProperty('--sat', d.top + 'px'); });
if (IN_FRAME && /iPhone/.test(navigator.userAgent)) { const H = screen.height; document.documentElement.style.setProperty('--sat', (H >= 852 ? 59 : H >= 812 ? 47 : 20) + 'px'); }

let CELLS = [], ARTISTS = [], SORT = 'new', PT = {};
try { SORT = localStorage.getItem('valix-artist-sort') || 'new'; } catch (e) {}
const getJSON = (u, opt) => fetch(u, opt).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
Promise.all([
  getJSON('data/artists.json?v=3'),
  getJSON('data/cells.json'),
  getJSON('data/remote.json', { cache: 'no-cache' }).catch(() => ({ closed: [] })),
  lang === 'ko' ? Promise.resolve({}) : getJSON('data/i18n.json').catch(() => ({})),
  loadPortraits(),
]).then(([A, C, R, I, P]) => {
  PT = P || {};
  CI = (I && I.cells) || {};
  CELLS = C.cells || [];
  const closed = new Set(R.closed || []);
  const cells = CELLS.filter((c) => !closed.has(c.id) && c.status !== 'closed');
  const byId = Object.fromEntries(cells.map((c) => [c.id, c]));
  // 앱 안이면 remote.json appOpen 밖의 전시는 '들어가기' 목록에서 뺌(작가 페이지·피드는 그대로, 2026-12-06 소유자)
  const inApp = IN_FRAME && (() => { try { return sessionStorage.getItem('artmos-in-app') === '1' || /[?&]app=1(?:&|$)/.test(location.search); } catch (e) { return false; } })();
  const appOpen = inApp && Array.isArray(R.appOpen) ? new Set(R.appOpen) : null;
  ARTISTS = (A.artists || []).map((a) => { const open = (a.cells || []).map((id) => byId[id]).filter(Boolean); return { ...a, open, enter: appOpen ? open.filter((c) => appOpen.has(c.id)) : open }; })
    .filter((a) => a.open.length && ((a.story && a.story.length) || (a.bio && a.bio.length)));
  if (ID) { const a = ARTISTS.find((x) => x.id === ID); a ? renderOne(a) : renderNone(); }
  else renderList();
  // 오프라인 전시는 늦게 와도 화면을 막지 않음. 전시 끝 카드에서 &earth= 로 오면 상세를 바로 엶
  loadEarth().then(() => { fillEarth(); const e = earthById(q.get('earth') || ''); if (e && earthList().includes(e)) openEarth(e); }).catch(() => {});
}).catch(() => renderNone());

function toast(m) {
  let t = document.getElementById('ar-toast'); if (!t) { t = document.createElement('div'); t.id = 'ar-toast'; t.className = 'ar-toast'; document.body.appendChild(t); }
  t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400);
}

/* ---------- 지금 진행 중인 전시(오프라인 + 온라인, 2026-12-15 소유자) ---------- */
const showBtn = (c) => `<button class="ar-work${c.id === FROM ? ' here' : ''}" data-cell="${esc(c.id)}">${thumb(c) ? `<img src="${esc(thumb(c))}" alt="" loading="lazy">` : ''}
        <span class="ar-wt"><b>${esc(cT(c, 'title'))}</b><small>${c.id === FROM ? tx('here') : `${ew('online')} · ${esc(cT(c, 'subtitle'))}`}</small></span><em>${c.id === FROM ? '↺' : tx('enter') + ' →'}</em></button>`;
const nowSec = (cells) => `<section class="ar-sec" id="ar-on"${cells.length ? '' : ' hidden'}><div class="ar-sh"><h2>${ew('nowShows')}</h2></div><div class="eth-rows" id="ar-earth"></div>${cells.length ? `<div class="ar-works">${cells.map(showBtn).join('')}</div>` : ''}</section>`;
// 작가 목록에서는 옆으로 넘기는 카드 한 줄(작가들이 아래로 밀리지 않게)
const onCard = (c) => `<button class="eth-card" data-cell="${esc(c.id)}"><span class="eth-art">${thumb(c) ? `<img src="${esc(thumb(c))}" alt="" loading="lazy" decoding="async">` : `<i aria-hidden="true"></i>`}<em class="soon">${ew('online')}</em></span><b>${esc(cT(c, 'title'))}</b></button>`;
const nowStrip = (cells) => `<section class="ar-sec" id="ar-on"${cells.length ? '' : ' hidden'}><div class="ar-sh"><h2>${ew('nowShows')}</h2></div><div class="eth-strip"><div id="ar-earth" hidden></div>${cells.map(onCard).join('')}</div></section>`;
function fillEarth() {
  const box = document.getElementById('ar-earth'); if (!box) return;
  const ids = new Set(ARTISTS.map((a) => a.id)), L2 = ART ? earthList(ART.id) : earthNow().filter((e) => e.artists.some((id) => ids.has(id)));
  box.innerHTML = L2.map(ART ? earthRow : earthCard).join(''); box.hidden = !L2.length;
  if (L2.length) document.getElementById('ar-on').hidden = false;
}
let earthBack = null;
function openEarth(e) {
  const as = ARTISTS.filter((a) => e.artists.includes(a.id)), cs = [...new Set(as.flatMap((a) => a.enter))].filter((c) => !e.cells.length || e.cells.includes(c.id));
  let o = document.getElementById('eth-ov');
  if (!o) { o = document.createElement('div'); o.id = 'eth-ov'; o.className = 'eth-ov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); document.body.appendChild(o); }
  o.setAttribute('aria-label', ew('row'));
  o.innerHTML = `<div><button class="eth-x" data-earth-x aria-label="${ew('close')}">✕</button>${earthDetail(e, { artists: as.map((a) => loc(a, 'name')).join(' · '), cells: cs.map((c) => ({ id: c.id, title: cT(c, 'title') })) })}</div>`;
  earthBack = document.activeElement; o.hidden = false; document.documentElement.style.overflow = 'hidden'; o.querySelector('.eth-x').focus();
}
function closeEarth() { const o = document.getElementById('eth-ov'); if (!o || o.hidden) return; o.hidden = true; document.documentElement.style.overflow = ''; if (earthBack && earthBack.isConnected) earthBack.focus({ preventScroll: true }); }

/* ---------- 작가 목록 ---------- */
const latest = (a) => Math.max(...a.open.map((c) => Number(c.order) || 0));
function sorted() {
  const L2 = [...ARTISTS];
  if (SORT === 'name') L2.sort((x, y) => String(loc(x, 'name')).localeCompare(String(loc(y, 'name')), lang));
  else if (SORT === 'film') L2.sort((x, y) => (y.videos || []).length - (x.videos || []).length || latest(y) - latest(x));
  else L2.sort((x, y) => latest(y) - latest(x));
  return L2;
}
function renderList() {
  document.title = 'ARTMOS — ' + tx('artists');
  const sortBtn = (k, lab) => `<button class="${SORT === k ? 'on' : ''}" data-sort="${k}">${tx(lab)}</button>`;
  $('#ar-main').innerHTML = `<p class="ar-kick">ARTIST PLANET</p><h1 class="ar-name" style="font-size:32px">${tx('artists')}</h1>
    <p class="ar-line" style="font-size:16px;font-weight:500">${tx('listLead')}</p>
    ${nowStrip([...new Set(ARTISTS.flatMap((a) => a.enter))].sort((x, y) => (Number(y.order) || 0) - (Number(x.order) || 0)))}
    <div class="ar-sort">${sortBtn('new', 'byNew')}${sortBtn('name', 'byName')}${sortBtn('film', 'byFilm')}</div>
    <div class="ar-list">${sorted().map((a) => {
      const c = a.open[a.open.length - 1], pt = portraitOf(PT, a.id);
      return `<a class="ar-card${pt ? ' has-pt' : ''}" href="${L('artist.html?id=' + encodeURIComponent(a.id))}">${thumb(c) ? `<img class="ar-card-bg" src="${esc(thumb(c))}" alt="" loading="lazy">` : ''}${pt ? `<img class="ar-card-pt" style="--fh:${(pt.fh * 1.25).toFixed(3)};--fy:${pt.fy};--fx:${pt.fx}" src="${esc(pt.src)}" alt="" loading="lazy" decoding="async">` : ''}
        <span class="ar-card-in"><b>${esc(loc(a, 'name'))}</b>${subName(a) ? `<i>${esc(subName(a))}</i>` : ''}<p>${esc(loc(a, 'line') || '')}</p>
        <small>${a.open.map((x) => '《' + esc(cT(x, 'title')) + '》').join(' ')}${(a.videos || []).length ? ' · ' + tx('nV', a.videos.length) : ''}${(a.works || []).length ? ' · ' + tx('nW', a.works.length) : ''}</small></span></a>`;
    }).join('')}</div>
    ${IN_FRAME ? `<div class="ar-btns"><button class="ar-btn line" data-leave>${tx('leave')}</button></div>` : ''}`;
  fillEarth();
  backTo(null);
}

/* ---------- 작가 한 명 ---------- */
// 작가 한 명 — 위버스 아티스트 홈처럼: 첫 화면(포스터·이름·함께하기) → 탭(홈·피드·미디어·작품), 탭은 주소 #feed 처럼 남음
const FOLLOW_KEY = 'valix-artist-follow';
const follows = () => { try { return JSON.parse(localStorage.getItem(FOLLOW_KEY)) || []; } catch (e) { return []; } };
const TABS = [['home', 'tHome'], ['feed', 'tFeed'], ['media', 'tMedia'], ['works', 'tWorks']];
let ART = null, SHOP = [];

function renderOne(a) {
  ART = a;
  document.title = `ARTMOS — ${loc(a, 'name')}`;
  const story = loc(a, 'story') || [], bio = loc(a, 'bio') || [], vids = a.videos || [], works = a.works || [], press = a.articles || [];
  const from = FROM && a.open.find((c) => c.id === FROM);
  const hero = a.open[a.open.length - 1];
  const docs = vids.filter((v) => v.kind !== 'work'), wv = vids.filter((v) => v.kind === 'work');
  const joined = follows().includes(a.id);
  const vidList = (list) => `<div class="ar-vids">${list.map((v) => `<figure class="ar-vid">${videoHTML(v.src, { cls: 'ar-vx', w: 900 })}<figcaption><b>${esc(loc(v, 'title'))}</b>${v.by ? `<span>${esc(loc(v, 'by'))}${v.kind !== 'work' ? kr() : ''}</span>` : ''}</figcaption></figure>`).join('')}</div>`;
  const shows = a.enter.length ? `<div class="ar-works">${a.enter.map(showBtn).join('')}</div>` : '';
  const nV = vids.length, nW = works.length, pt = portraitOf(PT, a.id);
  $('#ar-main').innerHTML = `
    <header class="ar-hero wv${pt ? ' has-pt' : ''}">${hero && hero.poster ? `<img class="ar-hero-bg" src="${esc(hero.poster)}" alt="">` : ''}
      ${pt ? `<i class="ar-hero-sh" aria-hidden="true"></i><img class="ar-hero-pt" id="ar-hero-pt" style="--pk:${pt.k};--fh:${pt.fh};--fy:${pt.fy};--fx:${pt.fx}" src="${esc(pt.src)}" alt="${esc(loc(a, 'name'))}" decoding="async" fetchpriority="high">` : ''}
      <div class="ar-hero-in">
        ${joined ? `<p class="ar-joined">${tx('joined')}</p>` : ''}
        <h1 class="ar-name">${esc(loc(a, 'name'))}</h1>${subName(a) ? `<p class="ar-en">${esc(subName(a))}</p>` : ''}
        <button class="ar-join${joined ? ' on' : ''}" data-join aria-pressed="${joined}">${joined ? tx('joined') : tx('join')}</button>
      </div></header>
    <nav class="ar-tabs" role="tablist">${TABS.map(([k, lab]) => `<button role="tab" data-tab="${k}">${tx(lab)}${k === 'media' && nV ? ` <i>${nV}</i>` : ''}</button>`).join('')}</nav>

    <div class="ar-panel" data-panel="home">
      ${a.line ? `<p class="ar-line first">${esc(loc(a, 'line'))}</p>` : ''}
      ${a.quote ? `<blockquote class="ar-quote"><p>“${esc(loc(a.quote, 'text'))}”</p><cite>— ${esc(loc(a, 'name'))}, ${esc(loc(a.quote, 'src') || '')}</cite></blockquote>` : ''}
      ${nowSec(a.enter)}
      <section class="ar-sec"><div class="ar-sh"><h2>NOW</h2></div>
        <div class="ar-now" id="ar-now">
          <button class="ar-now-c" id="ar-now-post" data-go-tab="feed"><small>${tx('feedNow')}</small><b id="ar-now-letter">${tx('loading')}</b><span id="ar-now-lounge">${tx('seeFeed')}</span></button>
          ${nV ? `<button class="ar-now-c" data-go-tab="media"><small>${tx('tMedia')}</small><b>${esc(loc(vids[0], 'title'))}</b><span>${tx('nVid', nV)}</span></button>` : ''}
          ${nW ? `<button class="ar-now-c img" data-go-tab="works"><img src="${esc(works[0].img)}" alt="" loading="lazy"><small>${tx('tWorks')}</small><b>${esc(loc(works[0], 'title'))}</b><span>${tx('nPc', nW)}</span></button>` : ''}
        </div></section>
      ${story.length ? `<section class="ar-sec ar-story"><div class="ar-sh"><h2>${tx('story')}</h2></div>${story.map((p) => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
      ${bio.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('bio')}</h2></div><ul class="ar-bio">${bio.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>` : ''}
      ${press.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('press')}</h2></div><div class="ar-press">${press.map((p) => `<a href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(loc(p, 'title'))}</b><span>${esc(loc(p, 'src') || '')}${kr()} ↗</span></a>`).join('')}</div></section>` : ''}
      ${a.links && a.links.length ? `<section class="ar-sec ar-links"><div class="ar-sh"><h2>${tx('links')}</h2></div>${a.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(loc(l, 'label'))} ↗</a>`).join('')}</section>` : ''}
      ${a.source ? `<p class="ar-src">${tx('src')}: ${esc(loc(a, 'source'))}</p>` : ''}
      ${nV || press.length ? `<p class="ar-src">${tx('note')}</p>` : ''}
    </div>

    <div class="ar-panel" data-panel="feed" hidden><a class="ar-allfeed" href="${L('feed.html' + (IN_FRAME ? '?app=1' : ''))}">${tx('allFeed')} →</a>${talkHTML(lang)}</div>

    <div class="ar-panel" data-panel="media" hidden>
      ${nV ? `${docs.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('doc')}</h2><span>${docs.length}</span></div>${vidList(docs)}</section>` : ''}
        ${wv.length ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('workVid')}</h2><span>${wv.length}</span></div>${vidList(wv)}</section>` : ''}
        <p class="ar-src">${tx('note')}</p>`
        : `<p class="ar-empty">${tx('noVid')}</p>`}
    </div>

    <div class="ar-panel" data-panel="works" hidden>
      ${nW ? `<section class="ar-sec"><div class="ar-sh"><h2>${tx('pieces')}</h2><span>${nW}</span></div>
        <div class="ar-grid">${works.map((w, i) => `<button class="ar-pc" data-pc="${i}"><span><img src="${esc(w.img)}" alt="${esc(loc(w, 'title'))}" loading="lazy"></span><b>${esc(loc(w, 'title'))}</b>${w.meta ? `<small>${esc(loc(w, 'meta'))}</small>` : ''}</button>`).join('')}</div></section>` : ''}
      <section class="ar-sec" id="ar-shop" hidden></section>
      ${!nW ? `<p class="ar-empty">${tx('noPc')}</p>${shows}` : ''}
    </div>

    <div class="ar-btns">
      ${from ? `<button class="ar-btn" data-cell="${esc(from.id)}">${tx('back')}</button>` : ''}
      <button class="ar-btn line" data-all>${tx('all')}</button>
      ${IN_FRAME && !FROM_TAB ? `<button class="ar-btn line" data-leave>${tx('leave')}</button>` : ''}
    </div>
    <div class="ar-lb" id="ar-lb" hidden><button class="ar-lb-x" data-lb-x aria-label="Close">✕</button><img alt=""><p></p><small class="ar-lb-d"></small></div>`;
  mountVideos($('#ar-main'));
  mountTalk(a, { toast, onData: nowFill, lang, name: loc(a, 'name'), face: pt && pt.face_src });
  // 인물 누끼: 들어올 때 살짝 떠오르고, 스크롤하면 그림보다 조금 늦게 움직여 깊이감
  const ptEl = document.getElementById('ar-hero-pt');
  if (ptEl) {
    const on = () => ptEl.classList.add('in');
    ptEl.complete ? requestAnimationFrame(on) : ptEl.addEventListener('load', on, { once: true });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let raf = 0;
      addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const y = Math.min(scrollY, innerHeight); ptEl.parentElement.style.setProperty('--py', (y * 0.18).toFixed(1) + 'px'); }); }, { passive: true });
    }
  }
  backTo(from);
  window.__works = works.map((w) => ({ img: w.img, title: loc(w, 'title'), meta: loc(w, 'meta'), desc: loc(w, 'desc') }));
  showTab((location.hash || '').slice(1) || 'home', false);
  loadShop(a);
}

// 홈 NOW 카드에 작가의 최신 글 한 줄(+ 사진 한 장)
function nowFill(d) {
  const L = $('#ar-now-letter'), G = $('#ar-now-lounge'), C = $('#ar-now-post'); if (!L) return;
  if (d.off) { L.textContent = tx('talkSoon'); G.textContent = tx('feedSoon'); return; }
  const p = d.posts && d.posts[0];
  if (!p) { L.textContent = tx('firstPost'); G.textContent = tx('seeFeed'); return; }
  const body = p.body && p.body !== '·' ? String(p.body) : '';
  L.textContent = body.length > 70 ? body.slice(0, 70) + '…' : (body || tx('photoPost'));
  G.textContent = `💬 ${p.comments || 0} · ♥ ${p.hearts || 0} · ${tx('seeFeed')}`;
  C.dataset.post = p.id;
  const img = p.images && p.images[0];
  let im = C.querySelector('img');
  if (img) { if (!im) { im = document.createElement('img'); im.alt = ''; C.prepend(im); C.classList.add('img'); } im.src = img; }
  else if (im) { im.remove(); C.classList.remove('img'); }
}

function showTab(k, push = true) {
  if (/^post-\d+$/.test(k)) { k = 'feed'; push = false; } // 공유된 글 주소(#post-번호)는 피드로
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
    const price = (w) => w.price_krw ? (lang === 'ko' ? Number(w.price_krw).toLocaleString('ko-KR') + '원' : '₩' + Number(w.price_krw).toLocaleString('en-US')) : tx('ask');
    const wt = (w) => (lang !== 'ko' && w.title_en) || w.title;
    box.innerHTML = `<div class="ar-sh"><h2>${tx('shop')}</h2><span>${SHOP.length}</span></div>
      <div class="ar-gal">${SHOP.slice(0, 12).map((w) => `<button class="ar-pc shop" data-collect="${esc(w.cell)}"><span><img src="${esc(w.image)}" alt="${esc(wt(w))}" loading="lazy"></span><b>${esc(wt(w))}</b><small>${esc(w.status === 'sold' ? tx('sold') : price(w))}</small></button>`).join('')}</div>
      <button class="ar-btn" data-collect="${esc(SHOP[0].cell)}">${esc(tx('collect').replace('{n}', loc(a, 'name')))}</button>`;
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
  const dd = lb.querySelector('.ar-lb-d'); if (dd) { dd.textContent = w.desc || ''; dd.hidden = !w.desc; }
  lb.dataset.i = i; lb.hidden = false;
}

document.addEventListener('click', (e) => {
  let b;
  if (e.target.closest('[data-earth-x]') || e.target.id === 'eth-ov') { closeEarth(); return; }
  if ((b = e.target.closest('[data-earth]'))) { const x = earthById(b.dataset.earth); if (x) openEarth(x); return; }
  if ((b = e.target.closest('[data-cell]'))) { e.preventDefault(); openCell(b.dataset.cell); return; }
  if (e.target.closest('[data-leave]')) { e.preventDefault(); leave(); return; }
  if (e.target.closest('[data-all]')) { e.preventDefault(); stopVideos(); if (FROM_TAB && IN_FRAME) leave(); else location.href = L('artist.html'); return; }
  if ((b = e.target.closest('[data-sort]'))) { SORT = b.dataset.sort; try { localStorage.setItem('valix-artist-sort', SORT); } catch (er) {} renderList(); return; }
  if ((b = e.target.closest('[data-tab]'))) { showTab(b.dataset.tab); return; }
  if ((b = e.target.closest('[data-go-tab]'))) { showTab(b.dataset.goTab); if (b.dataset.post) { const el = document.getElementById('post-' + b.dataset.post); if (el) el.scrollIntoView({ block: 'start' }); } return; }
  if ((b = e.target.closest('[data-collect]'))) { goCollect(b.dataset.collect); return; }
  if (e.target.closest('[data-join]') && ART) {
    const f = follows(), on = f.includes(ART.id), nf = on ? f.filter((x) => x !== ART.id) : f.concat(ART.id);
    try { localStorage.setItem(FOLLOW_KEY, JSON.stringify(nf)); } catch (er) {}
    const jb = document.querySelector('[data-join]'); jb.classList.toggle('on', !on); jb.setAttribute('aria-pressed', !on); jb.textContent = !on ? tx('joined') : tx('join');
    toast(!on ? tx('joinedT').replace('{n}', loc(ART, 'name')) : tx('leftT')); return;
  }
  if ((b = e.target.closest('[data-go]'))) { const el = document.getElementById('s-' + b.dataset.go); if (el) { const y = el.getBoundingClientRect().top + scrollY - 110; scrollTo({ top: y, behavior: 'smooth' }); } return; }
  if ((b = e.target.closest('[data-pc]'))) { lightbox(Number(b.dataset.pc)); return; }
  const lb = $('#ar-lb');
  if (lb && !lb.hidden) {
    if (e.target.closest('[data-lb-x]') || e.target === lb) { lb.hidden = true; return; }
    const n = (window.__works || []).length; if (n > 1) lightbox((Number(lb.dataset.i) + 1) % n); // 그림을 누르면 다음 작품
  }
});
addEventListener('keydown', (e) => { const lb = $('#ar-lb'); if (e.key === 'Escape') { if (lb) lb.hidden = true; closeEarth(); } });
