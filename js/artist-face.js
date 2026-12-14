// 작가 얼굴 데이터 — data/portraits.json(tools/portraits/cutout.py가 만듦)을 어디서든 불러 씀.
//   const P = await loadPortraits();           // 한 번만 받음(같은 페이지 안에선 다시 안 받음)
//   portraitOf(P, 'kwon-jian')                 // { src, face_src, w, h, face:{x,y,r}, credit } 또는 null
//   faceHTML(P, 'kwon-jian', '권지안', 'cls')   // 동그란 얼굴(누끼 얼굴 사진, 없으면 이름 첫 글자)
// 앱 틀(capacitor://)에서 부를 땐 base에 웹 주소를 넘김: loadPortraits(web(''))
let CACHE = null, BASE = '';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function loadPortraits(base = '') {
  BASE = base;
  if (!CACHE) CACHE = fetch(base + 'data/portraits.json?t=' + Math.floor(Date.now() / 3.6e6))
    .then((r) => (r.ok ? r.json() : {})).then((d) => (d && d.artists) || {}).catch(() => ({}));
  return CACHE;
}

export function portraitOf(map, id) {
  const p = map && map[id];
  if (!p || !p.src) return null;
  const v = p.v ? '?v=' + p.v : '';
  // 얼굴을 같은 크기·같은 높이에 두기 위한 값: rh = 얼굴 반지름 ÷ 그림 높이(adj = 눈으로 맞춘 보정), fy = 얼굴 가운데 높이(0~1)
  const rh = p.face && p.w && p.h ? p.face.r * Math.max(p.w, p.h) / p.h * (p.adj || 1) : 0;
  const k = rh ? Math.min(1.1, Math.max(0.6, 0.165 / rh)) : 1;
  const fh = rh ? 0.12 / rh : 0, fy = p.face ? p.face.y : 0.25, fx = p.face ? p.face.x : 0.5;
  return { ...p, k: Math.round(k * 1000) / 1000, fh: Math.round(fh * 1000) / 1000, fy, fx, src: BASE + p.src + v, face_src: p.face_src ? BASE + p.face_src + v : null };
}

export function faceHTML(map, id, name, cls = '') {
  const p = portraitOf(map, id);
  if (p && p.face_src) return `<i class="af-face ${cls}"><img src="${esc(p.face_src)}" alt="${esc(name || '')}" loading="lazy" decoding="async"></i>`;
  return `<i class="af-face none ${cls}">${esc(String(name || '?').trim().slice(0, 1))}</i>`;
}
