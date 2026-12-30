// 운영자가 ARTMOS STUDIO 앱에서 고친 내용을 받아 파일(data/*.json) 위에 덮어씀 (2026-12-21)
// 서버: Supabase public.site_content(누구나 읽기, 쓰기는 운영자 + 2단계 인증) — docs/content/schema.sql, 설명 docs/content/README.md
//   settings/remote → remote.json의 closed·appOpen 대신 · cell/<id> → 전시 정보 덮어쓰기(i18n.en 등은 그 언어에서)
//   offline/<id> → 오프라인 전시 추가·바꾸기({deleted:true}면 숨김) · club/<id> → 클럽 추가·바꾸기
// 못 받으면(표가 아직 없음·오프라인) 지난번에 받은 값, 그것도 없으면 빈 값 → 예전처럼 파일만 씀.
import { tl } from './i18n-more.js?v=2';
import { CONFIG } from './config.js?v=39';

const EMPTY = { settings: {}, cell: {}, offline: {}, club: {}, at: 0 };
const KEY = 'artmos-live';
const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.cell ? v : null; } catch (e) { return null; } };
let LIVE = read() || EMPTY, pending = null;

export function loadLive(ms = 3500) {
  if (pending) return pending;
  const A = CONFIG.auth || {};
  if (!A.supabaseUrl || !A.supabaseAnonKey) return (pending = Promise.resolve(LIVE));
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  pending = fetch(`${A.supabaseUrl}/rest/v1/site_content?select=kind,id,data,updated_at`, {
    headers: { apikey: A.supabaseAnonKey, Authorization: `Bearer ${A.supabaseAnonKey}` }, signal: c.signal, cache: 'no-store',
  }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('live ' + r.status)))).then((rows) => {
    const L = { settings: {}, cell: {}, offline: {}, club: {}, at: Date.now() };
    (Array.isArray(rows) ? rows : []).forEach((r) => { if (r && L[r.kind] && r.data && typeof r.data === 'object' && /^[a-z0-9][a-z0-9-]{0,59}$/.test(r.id)) L[r.kind][r.id] = r.data; });
    LIVE = L; try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {}
    return L;
  }).catch(() => LIVE).finally(() => clearTimeout(t));
  return pending;
}
export const liveNow = () => LIVE;

// remote.json + 서버 설정 (서버에 적힌 칸만 바꿈, null이면 그 칸을 지움)
export function mergeRemote(R, L = LIVE) {
  const out = { ...(R || {}) }, s = (L.settings && L.settings.remote) || {};
  ['closed', 'appOpen'].forEach((k) => { if (!(k in s)) return; if (Array.isArray(s[k])) out[k] = s[k].map(String); else delete out[k]; });
  return out;
}

const TEXT = ['title', 'subtitle', 'artist', 'period', 'summary'];
const okImg = (u) => /^(assets\/[\w./-]+|https:\/\/[^\s"'<>]+)$/.test(String(u || ''));
// 전시 행(cells.json·시트)에 서버의 전시 정보를 덮어씀. lang이 ko가 아니면 i18n[lang]의 글을 그 언어로
export function mergeCells(rows, lang = 'ko', L = LIVE) {
  return (rows || []).map((c) => {
    const o = L.cell && L.cell[c.id]; if (!o) return c;
    const out = { ...c };
    TEXT.forEach((k) => { if (typeof o[k] === 'string' && o[k].trim()) out[k] = o[k].slice(0, 400); });
    if (['open', 'soon', 'hidden'].includes(o.status)) out.status = o.status;
    if (o.order != null && Number.isFinite(Number(o.order))) out.order = Number(o.order);
    ['poster', 'logo'].forEach((k) => { if (okImg(o[k])) out[k] = o[k]; });
    const t = lang !== 'ko' && tl(o.i18n, lang);
    if (t) TEXT.forEach((k) => { if (typeof t[k] === 'string' && t[k].trim()) { out[k] = t[k].slice(0, 400); out[k + '_' + lang] = out[k]; } });
    return out;
  });
}
// 오프라인 전시·클럽: 서버 것이 같은 id의 파일 것을 바꿈. deleted면 그 id를 뺌
function mergeList(list, kind, idKey, L) {
  const m = new Map((list || []).map((r) => [String(r[idKey] || r.id || ''), r]));
  Object.entries((L[kind]) || {}).forEach(([id, d]) => { if (d.deleted) m.delete(id); else m.set(id, { ...d, id }); });
  return [...m.values()];
}
export const mergeOffline = (list, L = LIVE) => mergeList(list, 'offline', 'offline_id', L);
export const mergeClubs = (list, L = LIVE) => mergeList(list, 'club', 'id', L);
