// ARTMOS 더하는 언어: 프랑스어·스페인어·인도네시아어 (2026-12-29 소유자)
// 화면 문구는 파일마다 한·영·중·일로 적혀 있고, 이 셋은 거기에 적지 않음 — 영어 문장을 열쇠로 js/lang/<언어>.js에서 찾아 씀.
// 번역이 없으면 영어가 보임(한국어 아님). 이 언어로 보는 사람만 번역 파일을 내려받음.
// 새 문구를 넣으면: node tools/i18n-more/check.mjs 로 빠진 영어 문장을 찾아 세 파일에 더할 것.
export const LANG_IDS = ['ko', 'en', 'zh', 'ja', 'fr', 'es', 'id'];
export const MORE = ['fr', 'es', 'id'];
// 언어 결정 순서: 주소의 ?lang= → 지난번 선택(localStorage) → 브라우저 언어 → 한국어
export const LANG = (() => {
  const ok = (l) => LANG_IDS.includes(l);
  try { const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q; const s = localStorage.getItem('xpace-lang'); if (ok(s)) return s; } catch (e) {}
  let n = (navigator.language || 'ko').slice(0, 2).toLowerCase(); if (n === 'in') n = 'id'; // 옛 안드로이드는 인도네시아어를 in으로 알려 줌
  return ok(n) ? n : 'ko';
})();
export const LATIN = LANG === 'en' || MORE.includes(LANG);

let D = null;
try {
  if (LANG === 'fr') D = await import('./lang/fr.js?v=2');
  else if (LANG === 'es') D = await import('./lang/es.js?v=2');
  else if (LANG === 'id') D = await import('./lang/id.js?v=2');
} catch (e) { console.warn('번역 파일을 받지 못해 영어로 보여 줌', e); }

// 영어 값(글·배열·묶음·함수) → 지금 언어. 한·영·중·일이면 그대로
export function xl(v) {
  if (!D || v == null) return v;
  if (typeof v === 'string') return Object.hasOwn(D.M, v) ? D.M[v] : v;
  if (typeof v === 'function') return D.F.get(v.toString()) || v;
  if (Array.isArray(v)) return v.map(xl);
  if (typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, xl(x)]));
  return v;
}
// { ko, en, zh, ja } 묶음(안쪽에 있어도 됨)에 지금 언어 칸을 더함
export function moreLangs(o) {
  if (!MORE.includes(LANG) || !o || typeof o !== 'object') return o;
  if (!Array.isArray(o) && o.en != null && (o.zh != null || o.ja != null)) { if (o[LANG] == null) o[LANG] = xl(o.en); return o; }
  Object.values(o).forEach(moreLangs);
  return o;
}
// { 열쇠: [영, 중, 일] } 또는 { 열쇠: [한, 영, 중, 일] } 표의 at 자리에 지금 언어 글을 넣음(en = 영어 자리)
export function moreRows(o, en, at) { if (MORE.includes(LANG)) Object.values(o).forEach((r) => { if (Array.isArray(r) && r[en] != null) r[at] = xl(r[en]); }); return o; }
// 데이터의 i18n 묶음({ en, zh, ja })에서 그 언어 칸: 없으면 영어에서 옮김
export const tl = (t, lang) => (t && (t[lang] || (MORE.includes(lang) && t.en ? xl(t.en) : null))) || null;
