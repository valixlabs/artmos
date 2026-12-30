// ARTMOS 클럽 모아 보기 (club.html) — 앱 하단 '클럽' 탭(app.js #clubpane, ?tab=1)과 웹 주소. 2026-12-17 소유자: 하단 피드 탭을 클럽으로.
// 카드·상세·신청은 작가 페이지 클럽과 같은 club.js. 아래 작가 줄은 작가 페이지 클럽 탭으로.
import { MORE, LANG, moreLangs, tl } from './i18n-more.js?v=1';
import { clubHTML, clubLead, mountClub } from './club.js?v=7';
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
  club: { ko: '클럽', en: 'Club', zh: '俱乐部', ja: 'クラブ' },
  artists: { ko: '작가 만나기', en: 'Meet the artists', zh: '认识艺术家', ja: 'アーティストに会う' },
  err: { ko: '클럽을 불러오지 못했어요.', en: 'Couldn’t load clubs.', zh: '俱乐部加载失败。', ja: 'クラブを読み込めませんでした。' },
  retry: { ko: '다시 시도', en: 'Try again', zh: '重试', ja: 'もう一度' },
});
const tx = (k) => T[k][lang];
const loc = (o, k) => { const t = lang !== 'ko' && o && tl(o.i18n, lang); return t && t[k] != null ? t[k] : (o ? o[k] : ''); };
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tell = (m) => { try { parent.postMessage(m, '*'); } catch (e) {} };
const setSat = (v) => document.documentElement.style.setProperty('--sat', v + 'px');
if (IN_FRAME && /iPhone/.test(navigator.userAgent)) { const H = screen.height; setSat(H >= 852 ? 59 : H >= 812 ? 47 : 20); }
document.title = 'ARTMOS — ' + tx('club');
document.body.classList.toggle('fd-tab', IN_TAB);
if (IN_TAB) $('.ar-top').remove();
else $('#ar-back').onclick = (e) => { e.preventDefault(); if (IN_FRAME) tell({ type: 'artmos:close-exhibit' }); else location.href = './'; };

function toast(m) {
  let t = $('#ar-toast'); if (!t) { t = document.createElement('div'); t.id = 'ar-toast'; t.className = 'ar-toast'; document.body.appendChild(t); }
  t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2400);
}
const withLang = (p) => { const u = new URL(p, location.href); if (lang !== 'ko') u.searchParams.set('lang', lang); return u; };
function openArtist(id) {
  if (IN_TAB) { tell({ type: 'artmos:open-artist', id }); return; }
  const u = withLang('artist.html'); u.searchParams.set('id', id); u.hash = 'club'; location.href = u.href;
}

let club = null;
const getJSON = (u, o) => fetch(u, o).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
function boot() {
  Promise.all([getJSON('data/artists.json?v=3', { cache: 'no-cache' }), getJSON('data/cells.json'), Promise.all([getJSON('data/remote.json', { cache: 'no-cache' }).catch(() => ({})), loadLive()]).then(([r, L]) => mergeRemote(r, L)), loadPortraits(), lang === 'ko' ? {} : getJSON('data/i18n.json').catch(() => ({}))]).then(([A, C, R, P, I]) => {
    // 작가 목록(artist.js)과 같은 규칙: 열린 전시가 있고 이야기나 약력이 있는 작가만. 앱이면 앱에서 여는 전시만 '함께 볼 전시'로
    const closed = new Set(R.closed || []), cells = mergeCells(C.cells || [], lang).filter((c) => !closed.has(c.id) && c.status !== 'hidden' && c.status !== 'closed'), ids = new Set(cells.map((c) => c.id));
    const appOpen = IN_FRAME && q.get('app') && Array.isArray(R.appOpen) ? new Set(R.appOpen) : null;
    const list = (A.artists || []).filter((a) => (a.cells || []).some((id) => ids.has(id)) && ((a.story && a.story.length) || (a.bio && a.bio.length)))
      .map((a) => { const p = portraitOf(P, a.id); return { id: a.id, name: loc(a, 'name'), line: loc(a, 'line'), face: p && p.face_src, cells: a.cells || [] }; });
    const cellOf = (id) => {
      const c = cells.find((x) => x.id === id); if (!c || (appOpen && !appOpen.has(id))) return null;
      const t = I.cells && tl(I.cells[id], lang);
      return { id, title: (t && t.title) || String(c.title || '').replace(/^[A-Z]-\d+\s*·\s*/, ''), poster: c.poster ? c.poster.replace(/-poster\.webp$/, '-poster-s.webp') : '' };
    };
    const openCell = (id) => { const c = cells.find((x) => x.id === id); if (IN_TAB) tell({ type: 'artmos:open-exhibit', id }); else location.href = withLang((c && c.url) || 'cell.html?id=' + id).href; };
    const body = clubHTML(lang); // 언어를 먼저 정함
    $('#ar-main').innerHTML = `<header class="fd-h" id="cb-top"><h1>${tx('club')}</h1><p>${clubLead()}</p></header>${body}
      <section class="cb-sec"><h2>${tx('artists')}</h2><div class="fd-who">${list.map((a) => `<button data-who="${esc(a.id)}"><i>${a.face ? `<img src="${esc(a.face)}" alt="">` : esc(String(a.name).trim().slice(0, 1))}</i><span>${esc(a.name)}</span></button>`).join('')}</div></section>`;
    club = mountClub({ all: true, list }, { toast, lang, cellOf, openCell });
  }).catch(() => { $('#ar-main').innerHTML = `<div class="tk-soon" style="margin-top:calc(var(--sat) + 40px)"><b>${tx('err')}</b><p><button class="tk-go" data-again>${tx('retry')}</button></p></div>`; })
    .finally(() => { if (IN_TAB) tell({ type: 'artmos:club-ready' }); });
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-who]');
  if (b) openArtist(b.dataset.who); else if (e.target.closest('[data-again]')) boot();
});
addEventListener('message', (e) => {
  if (!IN_FRAME || e.source !== parent || !e.data) return; const d = e.data;
  if ((d.type === 'artmos:club-safe' || d.type === 'artmos:safe') && typeof d.top === 'number') { if (d.top > 0) setSat(d.top); }
  else if (d.type === 'artmos:club-top') scrollTo({ top: 0, behavior: 'smooth' });
  else if (d.type === 'artmos:club-show' && club) club.refresh();
  else if (d.type === 'artmos:club-open' && club && typeof d.id === 'string') { let n = 0; const go = () => { if (!club.open(d.id) && ++n < 8) setTimeout(go, 400); }; go(); } // 홈의 클럽 카드에서 옴(클럽 목록이 늦게 와도 열리게) // 작가 페이지에서 신청·찜하고 돌아왔을 수도 있음
});
boot();
