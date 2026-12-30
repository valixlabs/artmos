// ARTMOS 피드 — 모든 작가의 글을 한곳에서 보고 댓글·하트로 이야기하는 화면(2026-12-15 소유자: SNS처럼 소통하는 탭, 작가 탭의 피드와 연결).
// 글·댓글 화면과 서버는 talk.js.
// 열리는 곳: ① 앱 '피드' 탭(app.js #feedpane, ?tab=1) ② 웹 주소 feed.html(공유된 글 #post-번호 포함). 작가 페이지의 피드 탭은 2026-12-17 '클럽'으로 바뀜
import { MORE, LANG, moreLangs, tl } from './i18n-more.js?v=1';
import { talkHTML, mountTalk } from './talk.js?v=11';
import { loadLive, mergeRemote, mergeCells } from './live-content.js?v=2';
import { loadPortraits, portraitOf } from './artist-face.js?v=3';

const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);
const IN_FRAME = window !== window.top, IN_TAB = IN_FRAME && q.get('tab') === '1';
let lang = q.get('lang');
lang = LANG; // 주소 → 지난번 선택 → 브라우저 언어(i18n-more.js, 다른 화면과 같은 순서)
lang = ['en', 'zh', 'ja', ...MORE].includes(lang) ? lang : 'ko';
document.documentElement.lang = lang;

const T = moreLangs({
  feed: { ko: '피드', en: 'Feed', zh: '动态', ja: 'フィード' },
  lead: { ko: '작가가 남긴 글에 댓글로 말을 걸어 보세요.', en: 'Read what artists share, and talk with them in the comments.', zh: '看看艺术家的帖子，在评论里和他们聊聊吧。', ja: 'アーティストの投稿に、コメントで話しかけてみましょう。' },
  all: { ko: '모두', en: 'All', zh: '全部', ja: 'すべて' },
  mine: { ko: '함께하는', en: 'Joined', zh: '已加入', ja: '参加中' },
  page: { ko: '작가 페이지', en: 'Artist page', zh: '艺术家主页', ja: 'アーティストページ' },
  err: { ko: '피드를 불러오지 못했어요.', en: 'Couldn’t load the feed.', zh: '动态加载失败。', ja: 'フィードを読み込めませんでした。' },
  retry: { ko: '다시 시도', en: 'Try again', zh: '重试', ja: 'もう一度' },
});
const tx = (k) => T[k][lang];
const loc = (o, k) => { const t = lang !== 'ko' && o && tl(o.i18n, lang); return t && t[k] != null ? t[k] : (o ? o[k] : ''); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tell = (m) => { try { parent.postMessage(m, '*'); } catch (e) {} };
const setSat = (v) => document.documentElement.style.setProperty('--sat', v + 'px');
if (IN_FRAME && /iPhone/.test(navigator.userAgent)) { const H = screen.height; setSat(H >= 852 ? 59 : H >= 812 ? 47 : 20); }
document.title = 'ARTMOS — ' + tx('feed');
document.body.classList.toggle('fd-tab', IN_TAB);
if (IN_TAB) $('.ar-top').remove();
else $('#ar-back').onclick = (e) => { e.preventDefault(); if (history.length > 1 && document.referrer.includes('artist.html')) history.back(); else if (IN_FRAME) tell({ type: 'artmos:close-exhibit' }); else location.href = './'; };

function toast(m) {
  let t = $('#ar-toast'); if (!t) { t = document.createElement('div'); t.id = 'ar-toast'; t.className = 'ar-toast'; document.body.appendChild(t); }
  t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400);
}
// 작가 페이지로: 앱 탭이면 앱이 전시 틀에 띄움, 아니면 그대로 이동
function openArtist(id) {
  if (IN_TAB) { tell({ type: 'artmos:open-artist', id }); return; }
  const u = new URL('artist.html', location.href); u.searchParams.set('id', id); if (lang !== 'ko') u.searchParams.set('lang', lang);
  if (q.get('app')) u.searchParams.set('app', '1');
  location.href = u.href;
}

let LIST = [], talk = null, sel = '*';
const follows = () => { try { const f = JSON.parse(localStorage.getItem('valix-artist-follow')) || []; return LIST.filter((a) => f.includes(a.id)).map((a) => a.id); } catch (e) { return []; } };
const idsOf = (k) => (k === '*' ? null : k === '+' ? follows() : [k]);

function drawWho() {
  const chip = (k, inner, label) => `<button data-who="${esc(k)}" class="${sel === k ? 'on' : ''}" aria-pressed="${sel === k}"><i>${inner}</i><span>${esc(label)}</span></button>`;
  const box = $('#fd-who'), x = box.scrollLeft;
  box.innerHTML = chip('*', '✦', tx('all')) + (follows().length ? chip('+', '✓', tx('mine')) : '')
    + LIST.map((a) => chip(a.id, a.face ? `<img src="${esc(a.face)}" alt="">` : esc(String(a.name).trim().slice(0, 1)), a.name)).join('');
  box.scrollLeft = x;
  const a = LIST.find((y) => y.id === sel), L = $('#fd-links'); L.hidden = !a;
  L.innerHTML = a ? `<button data-page="${esc(a.id)}">${tx('page')} →</button>${a.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(loc(l, 'label'))} ↗</a>`).join('')}` : '';
}
function choose(k) {
  if (k === sel) return; sel = k; drawWho();
  const y = $('#fd-top').offsetHeight; if (scrollY > y) scrollTo({ top: y });
  if (talk) talk.filter(idsOf(sel));
}

const getJSON = (u, o) => fetch(u, o).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
function boot() {
  Promise.all([getJSON('data/artists.json?v=3', { cache: 'no-cache' }), getJSON('data/cells.json'), Promise.all([getJSON('data/remote.json', { cache: 'no-cache' }).catch(() => ({})), loadLive()]).then(([r, L]) => mergeRemote(r, L)), loadPortraits()]).then(([A, C, R, P]) => {
    // 작가 목록(artist.js)과 같은 규칙: 열린 전시가 있고 이야기나 약력이 있는 작가만
    const closed = new Set(R.closed || []), open = new Set(mergeCells(C.cells || []).filter((c) => !closed.has(c.id) && c.status !== 'hidden' && c.status !== 'closed').map((c) => c.id));
    LIST = (A.artists || []).filter((a) => (a.cells || []).some((id) => open.has(id)) && ((a.story && a.story.length) || (a.bio && a.bio.length)))
      .map((a) => { const p = portraitOf(P, a.id); return { id: a.id, name: loc(a, 'name'), face: p && p.face_src, links: a.links || [] }; });
    $('#ar-main').innerHTML = `<header class="fd-h" id="fd-top"><h1>${tx('feed')}</h1><p>${tx('lead')}</p></header>
      <nav class="fd-who" id="fd-who"></nav><div class="fd-links" id="fd-links" hidden></div>${talkHTML(lang)}`;
    drawWho();
    talk = mountTalk({ all: true, list: LIST }, { toast, lang, onArtist: openArtist });
  }).catch(() => { $('#ar-main').innerHTML = `<div class="tk-soon" style="margin-top:calc(var(--sat) + 40px)"><b>${tx('err')}</b><p><button class="tk-go" data-again>${tx('retry')}</button></p></div>`; })
    .finally(() => { if (IN_TAB) tell({ type: 'artmos:feed-ready' }); });
}
document.addEventListener('click', (e) => {
  let b;
  if ((b = e.target.closest('[data-who]'))) choose(b.dataset.who);
  else if ((b = e.target.closest('[data-page]'))) openArtist(b.dataset.page);
  else if (e.target.closest('[data-again]')) boot();
});
addEventListener('message', (e) => {
  if (!IN_FRAME || e.source !== parent || !e.data) return; const d = e.data;
  if ((d.type === 'artmos:feed-safe' || d.type === 'artmos:safe') && typeof d.top === 'number') { if (d.top > 0) setSat(d.top); }
  else if (d.type === 'artmos:feed-top') scrollTo({ top: 0, behavior: 'smooth' });
  else if (d.type === 'artmos:feed-show' && talk) { // 작가 페이지에서 '함께하기'를 바꾸고 돌아왔을 수도 있음
    if (sel === '+' && !follows().length) choose('*'); else { drawWho(); talk.refresh(); }
  }
});
boot();
