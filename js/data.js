import { MORE, tl, xl } from './i18n-more.js?v=1';
import { CONFIG } from './config.js?v=39';
import { lang, tr } from './i18n.js?v=10';
import { web, IN_SHELL } from './web-base.js?v=1';
import { loadLive, liveNow, mergeRemote, mergeCells } from './live-content.js?v=2';

// 응답 본문을 읽는 동안에도 제한 시간을 유지 (느린 연결에서 시작이 멈추지 않게)
async function fetchBody(url, type, timeout, label = 'data') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(label + ' ' + res.status);
    return await res[type]();
  } finally {
    clearTimeout(timer);
  }
}

// 공개 구글 시트를 gviz JSON 엔드포인트로 읽어 [{col: value}] 배열로 변환
export async function fetchSheet(id, tab) {
  const url = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:json&headers=1${tab ? `&sheet=${encodeURIComponent(tab)}` : ''}&t=${Date.now()}`;
  const txt = await fetchBody(url, 'text', 8000, 'sheet');
  const json = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
  if (json.status === 'error') throw new Error('sheet error');
  const cols = json.table.cols.map((c) => (c.label || c.id || '').trim());
  return json.table.rows.map((r) =>
    Object.fromEntries(cols.map((c, i) => {
      const cell = r.c[i];
      const v = cell ? (cell.v ?? cell.f ?? '') : '';
      return [c, String(v).trim()];
    }))
  );
}

let fallbackPromise, translationsPromise;
function fetchFallback() {
  if (!fallbackPromise) {
    fallbackPromise = fetchBody(web(CONFIG.fallbackUrl), 'json', 5000).then((fb) => {
      if (!Array.isArray(fb.cells) || !Array.isArray(fb.blocks)) throw new Error('invalid fallback');
      return fb;
    }).catch((e) => { fallbackPromise = undefined; throw e; });
  }
  return fallbackPromise;
}
function fetchTranslations() {
  if (lang === 'ko') return Promise.resolve({});
  if (!translationsPromise) {
    translationsPromise = fetchBody(web('data/i18n.json?v=2'), 'json', 5000).catch((e) => {
      translationsPromise = undefined;
      throw e;
    });
  }
  // 번역 실패는 원문으로 표시하되 다음 요청 때 다시 시도
  return translationsPromise.catch(() => ({}));
}

// 로컬 시작은 라이브 캐시를 채우지 않음: 뒤에서 CMS를 반드시 새로 읽음
export async function loadLocalData() {
  const translations = fetchTranslations();
  const fb = await fetchFallback();
  return prepareData(fb.cells, fb.blocks, 'fallback', translations);
}

let cache, pending;
export async function loadData() {
  if (cache) return cache;
  if (!pending) pending = loadLiveData().then((data) => {
    cache = data;
    return data;
  }).finally(() => { pending = undefined; });
  return pending;
}

async function loadLiveData() {
  const translations = fetchTranslations();
  let cells, blocks, source = 'drive';
  try {
    [cells, blocks] = await Promise.all([fetchSheet(CONFIG.cellsSheetId), fetchSheet(CONFIG.blocksSheetId)]);
    if (!cells.length || !('id' in cells[0])) throw new Error('empty');
    // 시트에 아직 블록이 입력되지 않은 전시는 저장소의 백업 데이터로 채움 (새 전시 미리 공개용)
    try {
      const fb = await fetchFallback();
      const has = new Set(blocks.map((b) => b.cell_id));
      fb.cells.forEach((fc) => {
        if (has.has(fc.id)) return;
        const fbBlocks = fb.blocks.filter((b) => b.cell_id === fc.id);
        if (!fbBlocks.length) return;
        const i = cells.findIndex((c) => c.id === fc.id);
        if (i >= 0) cells[i] = { ...cells[i], ...fc }; else cells.push(fc);
        blocks = blocks.concat(fbBlocks);
      });
      // 저장소에서 추가한 체험 블록(extra)은 시트에 같은 종류가 없으면 함께 보여줌 (order에 소수를 써서 사이에 끼움)
      fb.blocks.filter((b) => b.extra && !blocks.some((x) => x.cell_id === b.cell_id && x.type === b.type)).forEach((b) => blocks.push(b));
    } catch (e2) {}
  } catch (e) {
    console.warn('[ARTMOS] 드라이브 시트를 읽지 못해 백업 데이터를 사용합니다:', e.message);
    const fb = await fetchFallback();
    cells = fb.cells; blocks = fb.blocks; source = 'fallback';
  }
  return prepareData(cells, blocks, source, translations);
}

// 웹에서 바로 읽는 설정(data/remote.json): 앱 틀이 앱 안에 들어 있어도 여기만 고치면 앱에도 바로 반영
// 받기 전·실패하면 지난번에 받은 값, 그것도 없으면 config.js 값
const readRemote = () => { try { return JSON.parse(localStorage.getItem('artmos-remote') || 'null'); } catch (e) { return null; } };
export let REMOTE = readRemote() || {};
let remotePromise;
export function loadRemote() {
  // 2026-12-21: ARTMOS STUDIO에서 고친 열기·닫기(서버 site_content settings/remote)가 파일보다 우선
  if (!remotePromise) remotePromise = Promise.all([
    fetchBody(web('data/remote.json?t=' + Date.now()), 'json', 4000, 'remote').catch(() => null),
    // 서버가 느려도 시작을 오래 막지 않음: 지난번 값이 있으면 1.2초, 없으면 2.5초까지만 기다림(늦게 온 값은 다음 실행부터)
    Promise.race([loadLive(), new Promise((ok) => setTimeout(() => ok(liveNow()), liveNow().at ? 1200 : 2500))]),
  ]).then(([r, L]) => {
    const base = r || (readRemote() || {});
    REMOTE = mergeRemote(base, L); try { localStorage.setItem('artmos-remote', JSON.stringify(REMOTE)); } catch (e) {} return REMOTE;
  }).catch(() => REMOTE);
  return remotePromise;
}
// 닫힌 전시(data/remote.json의 closed, 없으면 config.closed)는 목록·번호·월간 호 어디에도 넣지 않음
const webClosed = (id) => (Array.isArray(REMOTE.closed) ? REMOTE.closed : CONFIG.closed || []).includes(id);
// 앱에서만 여는 전시(data/remote.json의 appOpen, 2026-12-06 소유자: 권리 확인 전에는 앱 출시 때 최초의 방만).
// 앱 틀(IN_SHELL)과 앱 안 전시 틀(iframe, ?app=1)에서만 적용 — 웹 사이트는 그대로. appOpen이 없으면 앱도 웹과 같음.
const IN_APP = (() => { if (IN_SHELL) return true; try { return window.parent !== window && (sessionStorage.getItem('artmos-in-app') === '1' || /[?&]app=1(?:&|$)/.test(location.search)); } catch (e) { return false; } })();
export const appOff = (id) => IN_APP && Array.isArray(REMOTE.appOpen) && !REMOTE.appOpen.includes(id) && !webClosed(id);
export const isClosed = (id) => webClosed(id) || appOff(id);

// 메모된 원본에 제목·그룹 역참조가 섞이지 않도록 행을 복사한 뒤 공통 처리
async function prepareData(cellRows, blockRows, source, translations) {
  await loadRemote();
  let cells = mergeCells(cellRows, lang).map((c) => ({ ...c })) // 서버에서 고친 전시 정보(제목·소개·포스터·상태)
    .filter((c) => c.id && c.status !== 'hidden' && !webClosed(c.id))
    .sort((a, b) => Number(a.order) - Number(b.order));
  let blocks = blockRows.map((b) => ({ ...b }))
    .filter((b) => b.cell_id).sort((a, b) => Number(a.order) - Number(b.order));
  // 다국어: 시트의 title_en 같은 칸 → data/i18n.json → 한국어 원문 순서로 사용
  if (lang !== 'ko') {
    const tx = (await translations) || {};
    const loc = (row, fields, t) => { const o = { ...row }; fields.forEach((f) => { const own = row[`${f}_${lang}`]; o[f] = own != null && String(own).trim() !== '' ? own : (t && t[f]) || (MORE.includes(lang) && xl(row[`${f}_en`])) || row[f]; }); return o; };
    cells = cells.map((c) => loc(c, ['title', 'subtitle', 'artist', 'period', 'summary'], tl(tx.cells?.[c.id], lang)));
    blocks = blocks.map((b) => loc(b, ['title', 'body', 'caption'], tl(tx.blocks?.[`${b.cell_id}:${b.order}`], lang)));
  }
  // 앱에서만 닫은 전시는 목록에서 빼고 따로 둠(아티스트 탭이 작가를 계속 보여 줄 수 있게, 입장은 안 됨)
  const appHidden = cells.filter((c) => appOff(c.id));
  cells = cells.filter((c) => !appOff(c.id));
  // 기획전 묶기: 멤버 전시는 행성 목록에서 빠지고, 첫 멤버 자리에 기획전 행성이 들어감
  const all = cells.slice(), top = [];
  const groups = (CONFIG.groups || []).map((g) => ({ ...g, members: [...g.members], title: tr(g.title), subtitle: tr(g.subtitle), artist: tr(g.artist), status: 'open', isGroup: true, rooms: [] }));
  cells.forEach((c) => {
    const g = groups.find((x) => x.members.includes(c.id));
    if (!g) { top.push(c); return; }
    if (!g.rooms.length) top.push(g);
    g.rooms.push(c);
  });
  groups.forEach((g) => g.rooms.sort((a, b) => g.members.indexOf(a.id) - g.members.indexOf(b.id)));
  // 번호 다시 매기기 (A-001, A-002 …), 중복된 구/신 번호도 한 번에 제거
  const shortTitle = (title) => String(title || '').replace(/^\s*(?:(?:CELL|X|N|A)[-\s]?\d+(?:-\d+)?\s*[·:|-]\s*)+/i, '');
  top.forEach((c, i) => {
    const code = 'A-' + String(i + 1).padStart(3, '0');
    c.code = code;
    c.title = `${code} · ${shortTitle(c.title)}`;
    if (c.isGroup) g_rooms(c, code);
  });
  function g_rooms(g, code) {
    g.rooms.forEach((r, k) => {
      r.group = g; r.room = k + 1; r.code = `${code}-${k + 1}`;
      r.short = shortTitle(r.title);
      r.title = `${g.title} · ROOM ${String(k + 1).padStart(2, '0')} — ${r.short}`;
    });
  }
  return { cells: top, all, groups, blocks, source, appHidden };
}

// 드라이브 파일 ID / 공유 링크 / 일반 URL → 이미지 URL
export function driveId(v) {
  if (!v) return '';
  const m = String(v).match(/\/d\/([\w-]{20,})/) || String(v).match(/[?&]id=([\w-]{20,})/);
  if (m) return m[1];
  if (/^[\w-]{20,}$/.test(v)) return v;
  return '';
}
export function imageUrl(v, w = 2000) {
  if (!v) return '';
  const id = driveId(v);
  if (id) return `https://lh3.googleusercontent.com/d/${id}=w${w}`;
  return web(v);
}
export function videoEmbed(v) {
  if (!v) return '';
  const yt = String(v).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?rel=0`;
  const vm = String(v).match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  const id = driveId(v);
  if (id) return `https://drive.google.com/file/d/${id}/preview`;
  return v;
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
export function paras(s) {
  return String(s ?? '').split(/\n+/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
}
