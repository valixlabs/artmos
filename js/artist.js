// 작가 섹션: artist.html?id=작가ID(&from=셀ID) → 작가 한 명, id 없으면 작가 목록.
// 데이터 data/artists.json, 전시 정보 data/cells.json, 닫힌 전시 data/remote.json(closed).
// 앱 안(전시 틀 iframe)에서도 같은 페이지가 열림: 다른 전시는 postMessage('artmos:open-exhibit'), 나가기는 'artmos:close-exhibit'.
const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);
const ID = q.get('id') || '', FROM = q.get('from') || '';
const IN_FRAME = window !== window.top;
let lang = q.get('lang');
try { lang = lang || localStorage.getItem('xpace-lang'); } catch (e) {}
lang = ['en', 'zh', 'ja'].includes(lang) ? lang : 'ko';
document.documentElement.lang = lang;

const T = {
  artist: { ko: '작가', en: 'Artist', zh: '艺术家', ja: 'アーティスト' },
  artists: { ko: 'ARTMOS의 작가들', en: 'Artists of ARTMOS', zh: 'ARTMOS 的艺术家', ja: 'ARTMOS のアーティスト' },
  listLead: { ko: '전시를 다 보셨다면, 그 전시를 만든 사람의 이야기를 들어 보세요.', en: 'After the exhibition, meet the people who made it.', zh: '看完展览后，来听听创作者的故事。', ja: '展示のあとは、それをつくった人の物語を。' },
  story: { ko: '작가 이야기', en: 'Story', zh: '艺术家的故事', ja: '物語' },
  bio: { ko: '약력', en: 'Biography', zh: '简历', ja: '略歴' },
  works: { ko: 'ARTMOS에서 만나는 전시', en: 'Exhibitions on ARTMOS', zh: 'ARTMOS 上的展览', ja: 'ARTMOS の展示' },
  links: { ko: '더 알아보기', en: 'More', zh: '了解更多', ja: 'もっと知る' },
  src: { ko: '출처', en: 'Source', zh: '出处', ja: '出典' },
  back: { ko: '전시로 돌아가기', en: 'Back to the exhibition', zh: '返回展览', ja: '展示に戻る' },
  all: { ko: '다른 작가 보기', en: 'See other artists', zh: '查看其他艺术家', ja: '他のアーティスト' },
  leave: { ko: '전시 행성 나가기', en: 'Leave this exhibition planet', zh: '离开展览行星', ja: '展示の惑星を出る' },
  here: { ko: '방금 본 전시', en: 'You just saw this', zh: '刚刚看过', ja: 'いま見た展示' },
  none: { ko: '이 작가를 찾지 못했어요.', en: 'Artist not found.', zh: '未找到该艺术家。', ja: 'アーティストが見つかりません。' },
  count: { ko: '전시 {n}개', en: '{n} exhibition(s)', zh: '{n} 个展览', ja: '展示 {n}' },
};
const tx = (k, n) => (T[k][lang] || T[k].ko).replace('{n}', n);
const loc = (o, k) => (lang !== 'ko' && o[lang] && o[lang][k] != null ? o[lang][k] : o[k]);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const L = (p) => p + (lang !== 'ko' ? (p.includes('?') ? '&' : '?') + 'lang=' + lang : '');
const plainTitle = (c) => String(c.title || '').replace(/^[A-Z]-\d+\s*·\s*/, '');
const thumb = (c) => (c.poster ? c.poster.replace(/-poster\.webp$/, '-poster-s.webp') : '');

// 앱 안 아이폰: 상태 표시줄 높이(빛쌀·SHO와 같은 방식)
addEventListener('message', (e) => { const d = e.data || {}; if (d.type === 'artmos:safe' && typeof d.top === 'number') document.documentElement.style.setProperty('--sat', d.top + 'px'); });
if (IN_FRAME && /iPhone/.test(navigator.userAgent)) { const H = screen.height; document.documentElement.style.setProperty('--sat', (H >= 852 ? 59 : H >= 812 ? 47 : 20) + 'px'); }

let CELLS = null;
const getJSON = (u, opt) => fetch(u, opt).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
Promise.all([
  getJSON('data/artists.json?v=1'),
  getJSON('data/cells.json'),
  getJSON('data/remote.json', { cache: 'no-cache' }).catch(() => ({ closed: [] })),
]).then(([A, C, R]) => {
  CELLS = C.cells || [];
  const closed = new Set(R.closed || []);
  const cells = (C.cells || []).filter((c) => !closed.has(c.id) && c.status !== 'closed');
  const byId = Object.fromEntries(cells.map((c) => [c.id, c]));
  const artists = (A.artists || []).map((a) => ({ ...a, open: (a.cells || []).map((id) => byId[id]).filter(Boolean) }))
    .filter((a) => a.open.length && ((a.story && a.story.length) || (a.bio && a.bio.length)));
  if (ID) { const a = artists.find((x) => x.id === ID); a ? renderOne(a) : renderNone(); }
  else renderList(artists);
}).catch(() => renderNone());

function renderList(list) {
  document.title = 'ARTMOS — ' + tx('artists');
  $('#ar-main').innerHTML = `<p class="ar-kick">ARTISTS</p><h1 class="ar-name" style="font-size:32px">${tx('artists')}</h1>
    <p class="ar-line" style="font-size:16px;font-weight:500">${tx('listLead')}</p>
    <div class="ar-list">${list.map((a) => `<a class="ar-card" href="${L('artist.html?id=' + encodeURIComponent(a.id))}"><b>${esc(loc(a, 'name'))}</b>${a.en ? `<i>${esc(a.en)}</i>` : ''}<p>${esc(loc(a, 'line') || '')}</p><small>${a.open.map((c) => '《' + esc(plainTitle(c)) + '》').join(' ')}</small></a>`).join('')}</div>
    ${IN_FRAME ? `<div class="ar-btns"><button class="ar-btn line" data-leave>${tx('leave')}</button></div>` : ''}`;
  backTo(null);
}

function renderOne(a) {
  document.title = `ARTMOS — ${loc(a, 'name')}`;
  const story = loc(a, 'story') || [], bio = loc(a, 'bio') || [];
  const from = FROM && a.open.find((c) => c.id === FROM);
  $('#ar-main').innerHTML = `
    <p class="ar-kick">${tx('artist')}${a.role ? ' · ' + esc(loc(a, 'role')) : ''}${a.born ? ' · ' + esc(a.born) : ''}</p>
    <h1 class="ar-name">${esc(loc(a, 'name'))}</h1>${a.en ? `<p class="ar-en">${esc(a.en)}</p>` : ''}
    ${a.line ? `<p class="ar-line">${esc(loc(a, 'line'))}</p>` : ''}
    ${story.length ? `<section class="ar-sec ar-story"><h2>${tx('story')}</h2>${story.map((p) => `<p>${esc(p)}</p>`).join('')}</section>` : ''}
    ${bio.length ? `<section class="ar-sec"><h2>${tx('bio')}</h2><ul class="ar-bio">${bio.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></section>` : ''}
    <section class="ar-sec"><h2>${tx('works')}</h2><div class="ar-works">${a.open.map((c) => `
      <button class="ar-work${c.id === FROM ? ' here' : ''}" data-cell="${esc(c.id)}">${thumb(c) ? `<img src="${esc(thumb(c))}" alt="" loading="lazy">` : ''}
        <span style="margin:0;color:inherit;font-size:inherit"><b>${esc(plainTitle(c))}</b><span>${c.id === FROM ? tx('here') : esc(c.subtitle || '')}</span></span><em>→</em></button>`).join('')}</div></section>
    ${a.links && a.links.length ? `<section class="ar-sec ar-links"><h2>${tx('links')}</h2>${a.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</section>` : ''}
    ${a.source ? `<p class="ar-src">${tx('src')}: ${esc(a.source)}</p>` : ''}
    <div class="ar-btns">
      ${from ? `<button class="ar-btn" data-cell="${esc(from.id)}">${tx('back')}</button>` : ''}
      <a class="ar-btn line" href="${L('artist.html')}">${tx('all')}</a>
      ${IN_FRAME ? `<button class="ar-btn line" data-leave>${tx('leave')}</button>` : ''}
    </div>`;
  backTo(from);
}

function renderNone() {
  $('#ar-main').innerHTML = `<p class="ar-empty">${tx('none')}</p><div class="ar-btns"><a class="ar-btn line" href="${L('artist.html')}">${tx('all')}</a></div>`;
  backTo(null);
}

// 위 화살표: 전시에서 왔으면 전시로, 아니면 홈(앱 안이면 전시 틀 닫기)
function backTo(from) {
  const b = $('#ar-back');
  b.onclick = (e) => {
    e.preventDefault();
    if (from) openCell(from.id);
    else if (ID && history.length > 1 && document.referrer.includes('artist.html')) history.back();
    else leave();
  };
}

function leave() {
  if (IN_FRAME) { try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (e) {} setTimeout(() => { location.href = './'; }, 600); }
  else location.href = './';
}

function openCell(id) {
  // 방금 보고 온 전시면 뒤로 가기(처음부터 다시 그리지 않게), 아니면 그 전시를 엶
  if (id === FROM && history.length > 1 && document.referrer) { history.back(); return; }
  if (IN_FRAME && id !== FROM) { try { parent.postMessage({ type: 'artmos:open-exhibit', id }, '*'); return; } catch (e) {} }
  const c = (CELLS || []).find((x) => x.id === id);
  location.href = L((c && c.url) || 'cell.html?id=' + id);
}

document.addEventListener('click', (e) => {
  const w = e.target.closest('[data-cell]'); if (w) { e.preventDefault(); openCell(w.dataset.cell); return; }
  if (e.target.closest('[data-leave]')) { e.preventDefault(); leave(); }
});
