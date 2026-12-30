// 오프라인 전시(2026-12-15 소유자: '지구' 대신 온라인/오프라인으로 구분) — 앱 홈·아티스트 플래닛·작가 페이지·전시 끝 카드가 같이 씀.
// 데이터: 웹 data/offline.json + cells 시트의 'offline' 탭(있으면 우선). 적는 법 docs/earth/README.md
import { MORE, moreLangs, tl } from './i18n-more.js?v=2';
import { web } from './web-base.js?v=1';
import { CONFIG } from './config.js?v=39';
import { loadLive } from './live-content.js?v=2';

const W = moreLangs({
  offline: { ko: '오프라인', en: 'Offline', zh: '线下', ja: 'オフライン' },
  onShows: { ko: '온라인', en: 'Online', zh: '线上', ja: 'オンライン' },
  row: { ko: '오프라인', en: 'Offline', zh: '线下', ja: 'オフライン' },
  lead: { ko: 'ARTMOS 작가들의 작품을 실제로 만날 수 있는 곳이에요.', en: 'Places where you can see ARTMOS artists’ works in person.', zh: '在这里可以亲眼见到 ARTMOS 艺术家的作品。', ja: 'ARTMOSのアーティストの作品に実際に会える場所です。' },
  now: { ko: '진행 중', en: 'On now', zh: '进行中', ja: '開催中' },
  soon: { ko: '곧 열려요', en: 'Soon', zh: '即将开幕', ja: 'まもなく' },
  prep: { ko: '행성 개척 중', en: 'Settling a new planet', zh: '行星开拓中', ja: '惑星を開拓中' },
  tba: { ko: '장소와 날짜는 곧 알려 드릴게요', en: 'Venue and dates coming soon', zh: '地点和日期即将公布', ja: '会場と日程は近日お知らせします' },
  ended: { ko: '종료', en: 'Ended', zh: '已结束', ja: '終了' },
  always: { ko: '상설', en: 'Permanent', zh: '常设', ja: '常設' },
  nowShows: { ko: '지금 진행 중인 전시', en: 'On view now', zh: '正在展出', ja: '開催中の展示' },
  online: { ko: '온라인', en: 'Online', zh: '线上', ja: 'オンライン' },
  want: { ko: '가고 싶어요', en: 'Want to go', zh: '想去', ja: '行きたい' },
  wanted: { ko: '담았어요', en: 'Saved', zh: '已收藏', ja: '保存しました' },
  mine: { ko: '가고 싶은 전시', en: 'Want to go', zh: '想去的展览', ja: '行きたい展示' },
  way: { ko: '길찾기', en: 'Directions', zh: '路线', ja: '行き方' },
  ticket: { ko: '예매처', en: 'Tickets', zh: '购票', ja: 'チケット' },
  site: { ko: '공식 안내', en: 'Official page', zh: '官方页面', ja: '公式ページ' },
  when: { ko: '기간', en: 'Dates', zh: '日期', ja: '会期' },
  where: { ko: '장소', en: 'Venue', zh: '地点', ja: '会場' },
  hours: { ko: '운영 시간', en: 'Hours', zh: '开放时间', ja: '開館時間' },
  fee: { ko: '관람료', en: 'Admission', zh: '门票', ja: '観覧料' },
  before: { ko: '가기 전에 미리 만나기', en: 'Meet it before you go', zh: '出发前先睹为快', ja: '行く前に出会う' },
  enter: { ko: '온라인 전시 보기', en: 'Enter online', zh: '进入线上展览', ja: 'オンライン展示を見る' },
  real: { ko: '이 작가의 작품을 실제로 볼 수 있어요', en: 'See this artist’s work in person', zh: '可以亲眼见到这位艺术家的作品', ja: 'この作家の作品を実際に見られます' },
  check: { ko: '방문 전에 운영 시간을 공식 안내에서 한 번 더 확인해 주세요.', en: 'Please check the official page for hours before you visit.', zh: '前往之前，请在官方页面再次确认开放时间。', ja: 'お出かけ前に公式ページで開館時間をご確認ください。' },
  close: { ko: '닫기', en: 'Close', zh: '关闭', ja: '閉じる' },
});
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let forced = ''; export const earthLang = (l) => { forced = l; }; // 전시 끝 카드는 자기 언어를 알려 줌
const L = () => { const l = forced || document.documentElement.lang.slice(0, 2); return ['en', 'zh', 'ja', ...MORE].includes(l) ? l : 'ko'; };
export const ew = (k) => W[k][L()] || W[k].ko;
export const eloc = (e, k) => { const l = L(); if (l === 'ko') return e[k] || ''; return (tl(e.i18n, l) || {})[k] || e[`${k}_${l}`] || e[k] || ''; };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const link = (u) => (/^https:\/\/[^\s]+$/i.test(String(u || '').trim()) ? String(u).trim() : ''); // https 주소만(스크립트 주소 막기)
const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,\s]+/)).map(String).filter(Boolean);
const today = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); // 한국 날짜
const state = (e) => { if (e.status === 'prep') return 'prep'; const d = today(); return d < e.start ? 'soon' : e.end && d > e.end ? 'ended' : 'now'; };
function clean(r) {
  const e = { ...r, id: String(r.id || r.offline_id || '').trim(), start: String(r.start || '').trim(), end: String(r.end || '').trim() };
  // status 'prep'(행성 개척 중): 장소·날짜가 정해지기 전 — 적혀 있어도 화면에 쓰지 않음
  if (e.status === 'prep') Object.assign(e, { start: '', end: '', venue: '', address: '', map: '', ticket: '' });
  if (!/^[\w-]+$/.test(e.id) || !e.title) return null;
  if (e.status !== 'prep' && (!e.venue || !DATE.test(e.start) || (e.end && (!DATE.test(e.end) || e.end < e.start)))) return null;
  if (e.hidden && !/^(0|false|no)$/i.test(String(e.hidden))) return null;
  e.artists = list(r.artists); e.cells = list(r.cells);
  e.map = link(e.map); e.ticket = link(e.ticket); e.url = link(r.url);
  const p = String(r.poster || '').trim(); e.poster = /^assets\/[\w./-]+$/.test(p) ? web(p) : link(p);
  return e;
}

const getText = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, { cache: 'no-cache', signal: c.signal }).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).finally(() => clearTimeout(t)); };
// 시트에 'offline' 탭이 없으면 구글은 첫 탭을 대신 줌 → offline_id 칸이 있을 때만 씀
async function fromSheet() {
  const s = await getText(`https://docs.google.com/spreadsheets/d/${CONFIG.cellsSheetId}/gviz/tq?tqx=out:json&headers=1&sheet=offline`, 4000);
  const j = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)), cols = j.table.cols.map((c) => String(c.label || '').trim());
  if (!cols.includes('offline_id')) return [];
  const day = (c) => { const m = String(c.v).match(/^Date\((\d+),(\d+),(\d+)/); return m ? `${m[1]}-${String(+m[2] + 1).padStart(2, '0')}-${m[3].padStart(2, '0')}` : String(c.v ?? ''); };
  return j.table.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r.c[i] ? day(r.c[i]) : ''])));
}
const TEST = /[?&]earthtest=1(?:&|$)/.test(location.search);
function samples() {
  const d = (n) => new Date(Date.now() + 9 * 36e5 + n * 864e5).toISOString().slice(0, 10);
  return [
    { id: 'sample-now', title: '[견본] 나비의 정원', artists: ['jang-seunghyo'], venue: '견본 갤러리', address: '서울시 견본구 견본로 1', start: d(-5), end: d(20), hours: '11:00 – 19:00 (월요일 쉼)', fee: '무료', url: 'https://example.com', ticket: 'https://example.com', poster: 'assets/posters/c011-poster.webp', note: '화면을 시험하려고 넣은 가짜 전시예요.', i18n: { en: { title: '[Sample] Garden of Butterflies', venue: 'Sample Gallery', note: 'A placeholder for testing this screen.', fee: 'Free', hours: '11:00 – 19:00 (closed Mon)', address: '1 Sample-ro, Seoul' } } },
    { id: 'sample-soon', title: '[견본] 포스터 없는 전시', artists: ['jin-kim'], venue: '견본 아트센터', address: '광주시 견본동 2', start: d(9), end: d(40) },
  ];
}
let ALL = [], pending;
export function loadEarth() {
  if (!pending) pending = Promise.all([
    getText(web('data/offline.json'), 4000).then((t) => JSON.parse(t).exhibitions || []).catch(() => []),
    fromSheet().catch(() => []),
    // 2026-12-21: ARTMOS STUDIO에서 올린 오프라인 전시(서버 site_content offline/<id>)가 가장 우선. deleted면 그 id를 숨김
    loadLive().then((L) => Object.entries(L.offline || {}).map(([id, d]) => (d.deleted ? { id } : { ...d, id }))).catch(() => []),
  ]).then(([j, s, l]) => {
    const m = new Map(); [...(TEST ? samples() : []), ...j, ...s, ...l].forEach((r) => { const e = r && clean(r); if (e) m.set(e.id, e); else if (r && (r.offline_id || r.id)) m.delete(String(r.offline_id || r.id)); });
    ALL = [...m.values()]; return ALL;
  });
  return pending;
}
const ORDER = { now: 0, soon: 1, prep: 2 };
export const earthById = (id) => ALL.find((e) => e.id === id);
// 보여 줄 전시: 진행 중(빨리 끝나는 순) → 곧 열리는(빨리 열리는 순). 끝난 것은 뺌
export function earthList(artistId) {
  return ALL.filter((e) => state(e) !== 'ended' && (!artistId || e.artists.includes(artistId)))
    .sort((a, b) => ORDER[state(a)] - ORDER[state(b)] || (state(a) === 'now' ? (a.end || '9999').localeCompare(b.end || '9999') : a.start.localeCompare(b.start)));
}
export const earthReal = (artistId) => earthList(artistId).filter((e) => state(e) !== 'prep'); // 장소·날짜가 정해진 것만
export const earthNow = (artistId) => earthList(artistId).filter((e) => state(e) === 'now'); // 지금 열려 있는 것만
const dot = (d) => d.replace(/-/g, '.');
export const earthDates = (e) => (state(e) === 'prep' ? ew('tba') : e.end ? `${dot(e.start)} – ${e.end.slice(0, 4) === e.start.slice(0, 4) ? dot(e.end).slice(5) : dot(e.end)}` : `${dot(e.start)} – ${ew('always')}`);

/* 가고 싶어요 — 기기 안에만 */
const KEY = 'artmos-earth-want';
export const wants = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
export function toggleWant(id) { const w = wants(), on = !w.includes(id); try { localStorage.setItem(KEY, JSON.stringify(on ? [id, ...w] : w.filter((x) => x !== id))); } catch (e) {} return on; }
export const wantList = () => wants().map(earthById).filter(Boolean);

/* 그림 조각: 그림 위 표시는 온라인/오프라인만, 진행 상태는 날짜 앞 글로 */
const when = (e) => `<strong>${ew(state(e))}</strong> · ${esc(earthDates(e))}`;
const art = (e) => `<span class="eth-art">${e.poster ? `<img src="${esc(e.poster)}" alt="" loading="lazy" decoding="async">` : `<i aria-hidden="true"></i><b>${esc(eloc(e, 'title'))}</b>`}<em>${ew('offline')}</em></span>`;
export const earthCard = (e) => `<button class="eth-card" data-earth="${esc(e.id)}">${art(e)}<b>${esc(eloc(e, 'title'))}</b>${e.venue ? `<small>${esc(eloc(e, 'venue'))}</small>` : ''}<small><strong>${ew(state(e))}</strong></small><small>${esc(earthDates(e))}</small></button>`;
export const earthRow = (e) => `<button class="eth-row" data-earth="${esc(e.id)}">${art(e)}<span class="eth-rt"><b>${esc(eloc(e, 'title'))}</b>${e.venue ? `<small>${esc(eloc(e, 'venue'))}</small>` : ''}<small><strong>${ew(state(e))}</strong></small><small>${esc(earthDates(e))}</small></span><i aria-hidden="true">›</i></button>`;
// opt: artists '작가 이름', cells [{id,title}] 들어갈 수 있는 온라인 전시, open 버튼 속성 이름, want 담기 버튼 보이기
export function earthDetail(e, { artists = '', cells = [], open = 'data-cell', want = false } = {}) {
  const addr = eloc(e, 'address'), place = e.address || e.venue, ko = L() === 'ko' && /[가-힣]/.test(place);
  const map = e.map || (ko ? 'https://map.kakao.com/link/search/' : 'https://www.google.com/maps/search/?api=1&query=') + encodeURIComponent(e.address ? `${e.address}` : e.venue);
  const row = (k, v) => (v ? `<div><dt>${ew(k)}</dt><dd>${v}</dd></div>` : '');
  const on = wants().includes(e.id), ext = 'target="_blank" rel="noopener"';
  return `<div class="eth-dt">
    <div class="eth-dh">${art(e)}<div><h3>${esc(eloc(e, 'title'))}</h3>${artists ? `<p>${esc(artists)}</p>` : ''}</div></div>
    <dl>${row('when', when(e))}${row('where', e.venue && esc(eloc(e, 'venue')) + (addr ? `<small>${esc(addr)}</small>` : ''))}${row('hours', esc(eloc(e, 'hours')))}${row('fee', esc(eloc(e, 'fee')))}</dl>
    ${e.note ? `<p class="eth-note">${esc(eloc(e, 'note'))}</p>` : ''}
    <div class="eth-acts">${want ? `<button class="eth-b${on ? ' on' : ''}" data-earth-want="${esc(e.id)}" aria-pressed="${on}">${ew(on ? 'wanted' : 'want')}</button>` : ''}${e.venue ? `<a class="eth-b" href="${esc(map)}" ${ext}>${ew('way')}</a>` : ''}${e.ticket ? `<a class="eth-b" href="${esc(e.ticket)}" ${ext}>${ew('ticket')}</a>` : ''}${e.url ? `<a class="eth-b" href="${esc(e.url)}" ${ext}>${ew('site')}</a>` : ''}</div>
    ${cells.length ? `<div class="eth-pre"><h4>${ew('before')}</h4>${cells.map((c) => `<button ${open}="${esc(c.id)}"><b>${esc(c.title)}</b><span>${ew('enter')} →</span></button>`).join('')}</div>` : ''}
    ${e.url ? `<p class="eth-check">${ew('check')}</p>` : ''}</div>`;
}
