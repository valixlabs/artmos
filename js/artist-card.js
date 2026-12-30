// 전시 끝 '작가 이야기' 카드. 전시 페이지에 <script type="module" src="js/artist-card.js?v=11" data-cell="c008"></script> 한 줄만 넣으면
// 마지막 '전시 행성 나가기' 버튼 바로 위에 이 전시를 만든 작가 카드가 붙음(작가는 data/artists.json의 cells로 찾음).
// 카드를 누르면 artist.html?id=…&from=셀ID (같은 틀 안에서 열리니 앱·웹 모두 그대로 동작).
import { MORE, LANG, moreLangs, tl } from './i18n-more.js?v=1';
const me = document.currentScript || document.querySelector('script[data-cell][src*="artist-card"]');
const CELL = (me && me.dataset.cell) || new URLSearchParams(location.search).get('id') || '';
const EXIT = '.ml-exit, .hl-exit, .btn.sho-exit, .btn.co-exit, .bs-back, [data-artist-slot]';
let lang = new URLSearchParams(location.search).get('lang');
lang = LANG; // 주소 → 지난번 선택 → 브라우저 언어(i18n-more.js, 다른 화면과 같은 순서)
lang = ['en', 'zh', 'ja', ...MORE].includes(lang) ? lang : 'ko';
const T = moreLangs({
  kick: { ko: '이 전시를 만든 작가', en: 'The artist behind this exhibition', zh: '本次展览的艺术家', ja: 'この展示のアーティスト' },
  // data-inspired: 작가 작품 없이 작업 방식에서 출발한 ARTMOS 기획 전시(c012)
  from: { ko: '이 전시의 바탕이 된 작가', en: 'The artist whose practice inspired this exhibition', zh: '启发本次展览的艺术家', ja: 'この展示の着想のもとになった作家' },
  more: { ko: '작가 이야기 보기', en: 'Read the artist’s story', zh: '阅读艺术家的故事', ja: 'アーティストの物語を読む' },
});
const tx = (k) => T[k][lang] || T[k].ko;
const loc = (a, k) => { const t = lang !== 'ko' && tl(a.i18n, lang); return (t && t[k]) || a[k]; };
const sub = (a) => (lang === 'ko' ? a.en : a.name);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// 오프라인 전시가 있으면 카드 안에 한 줄(감동이 남아 있을 때 실제 전시로, 2026-12-15 소유자)
let EARTH = null;
const CSS = `.am-artist .am-earth{display:block;margin:0 0 14px;padding:13px 15px;border:1px solid rgba(255,255,255,.45);border-radius:12px;background:transparent;color:#fff;font-weight:400;font-size:14px;line-height:1.5}
.am-artist .am-earth small{margin-bottom:3px;letter-spacing:0;color:rgba(255,255,255,.75)}
.am-artist .am-earth b{font-size:16px}
.am-artist.has-face .am-earth{margin-right:-92px}
.am-artist{box-sizing:border-box;width:100%;max-width:560px;margin:28px auto 18px;padding:22px 20px 20px;border:1px solid rgba(255,255,255,.28);border-radius:16px;background:rgba(0,0,0,.72);color:#fff;text-align:left;font:15px/1.65 Pretendard,-apple-system,'Apple SD Gothic Neo',sans-serif;word-break:keep-all;pointer-events:auto;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.am-artist+.am-artist{margin-top:0}
.am-artist.has-face{position:relative;padding-right:112px}
.am-face{position:absolute;right:16px;top:18px;width:80px;height:80px;border-radius:50%;object-fit:cover;background:#111;border:1px solid rgba(255,255,255,.25)}
.am-artist small{display:block;font-size:12px;letter-spacing:.08em;color:rgba(255,255,255,.6);margin-bottom:8px}
.am-artist b{display:block;font-size:22px;font-weight:700;line-height:1.3}
.am-artist i{display:block;font-style:normal;font-size:11px;letter-spacing:.16em;color:rgba(255,255,255,.55);margin:2px 0 10px}
.am-artist p{margin:0 0 16px;color:rgba(255,255,255,.86)}
.am-artist a{display:inline-flex;align-items:center;gap:8px;padding:11px 18px;border-radius:999px;background:#fff;color:#000;font-weight:700;font-size:14px;text-decoration:none}
html:lang(ja) .am-artist,html:lang(zh) .am-artist{word-break:normal;line-break:strict}`;

function cardHTML(a) {
  const href = `artist.html?id=${encodeURIComponent(a.id)}&from=${encodeURIComponent(CELL)}${lang !== 'ko' ? '&lang=' + lang : ''}`;
  const pt = PT && PT[a.id] && PT[a.id].face_src ? PT[a.id] : null;
  return `<aside class="am-artist${pt ? ' has-face' : ''}">${pt ? `<img class="am-face" src="${esc(pt.face_src)}${pt.v ? '?v=' + pt.v : ''}" alt="" loading="lazy">` : ''}<small>${tx(me && me.dataset.inspired != null ? 'from' : 'kick')}</small><b>${esc(loc(a, 'name'))}</b>${sub(a) ? `<i>${esc(sub(a))}</i>` : ''}<p>${esc(loc(a, 'line') || '')}</p>${EARTH ? EARTH.earthReal(a.id).slice(0, 2).map((e) => `<a class="am-earth" href="${href}&earth=${encodeURIComponent(e.id)}"><small>${esc(EARTH.ew('real'))}</small><b>${esc(EARTH.eloc(e, 'title'))}</b>${esc(EARTH.eloc(e, 'venue'))} · ${esc(EARTH.earthDates(e))}\u00a0→</a>`).join('') : ''}<a href="${href}">${tx('more')} →</a></aside>`;
}

function mount(list) {
  const put = () => {
    // 자리 표시가 있으면 거기, 없으면 문서 맨 끝 쪽 '나가기' 버튼 — 맨 위 머리의 로고(.hl-exit 등)에 붙지 않게(2026-12-02: Humming Letter에서 카드가 화면 위에 떠 있었음)
    const all = document.querySelectorAll(EXIT), exit = document.querySelector('[data-artist-slot]') || [...all].reverse().find((el) => !el.closest('header, .hl-top, .hl-head, nav')) || all[all.length - 1];
    if (!exit || document.querySelector('.am-artist')) return !!exit;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    exit.insertAdjacentHTML('beforebegin', list.map(cardHTML).join(''));
    return true;
  };
  if (put()) return;
  // 몇몇 전시는 끝 화면을 나중에 그림 → 나타날 때까지 지켜봄(최대 60초)
  const mo = new MutationObserver(() => { if (put()) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => mo.disconnect(), 60000);
}

// 작가 얼굴(누끼) — data/portraits.json, 없으면 글자 카드 그대로
let PT = null;
if (CELL) Promise.all([fetch('data/artists.json?v=3').then((r) => r.json()), fetch('data/portraits.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})), import('./earth.js?v=6').then((m) => m.loadEarth().then(() => { m.earthLang(lang); EARTH = m; })).catch(() => {})]).then(([d, p]) => {
  PT = (p && p.artists) || {};
  const list = (d.artists || []).filter((a) => (a.cells || []).includes(CELL) && ((a.story && a.story.length) || (a.bio && a.bio.length)));
  if (list.length) mount(list);
}).catch(() => {});
