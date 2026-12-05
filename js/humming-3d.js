// Humming Letter — 3D 무대 v3 (2026-12-04 소유자: 두께감이 과하고 분리가 이상함 → 다시)
// 그림은 사진 그대로 평평하게(얇은 캔버스 옆면만), AI(SAM 2)가 하나씩 오려 낸 소스(꽃·잎·물결 덩어리)만 입체로 떠오름.
// 소스가 떠난 자리에는 AI(LaMa)가 채운 바탕(-b.webp)이 보임. 오려 낸 소스는 얇은 두께(겹친 판)와 그림자를 가짐.
// 지도: -c 색 · -b 뒤 바탕 · -p 소스 번호(빨강) · pieces.json 소스 목록 — tools/humming-model/segment_sam2.py · plate_lama.py
import * as THREE from './vendor/three.module.js';

const M = 'assets/humming/m/';
const V = '?v=4';
export const G = { ok: false };
let renderer, scene, camera, light, amb, vw = 1, vh = 1, K = 1, ANI = 8;
const E = {};
let used = new Set(), T = 0;
let shadowTex;

export function init3D(canvas, dpr) {
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
  renderer.setPixelRatio(dpr);
  ANI = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.useLegacyLights = true;
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 10);
  amb = new THREE.AmbientLight(0xffffff, 0.75); scene.add(amb);
  light = new THREE.DirectionalLight(0xfff4e6, 0.55); light.position.set(-0.6, 0.9, 1); scene.add(light);
  shadowTex = softRect();
  resize3D();
  G.ok = true; return true;
}
export function resize3D() {
  if (!renderer) return;
  vw = innerWidth; vh = innerHeight;
  renderer.setSize(vw, vh, false);
  camera.aspect = vw / vh; camera.updateProjectionMatrix();
  K = (2 * camera.position.z * Math.tan((camera.fov / 2) * Math.PI / 180)) / vh;
}
function softRect() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 18, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const loader = new THREE.TextureLoader();
function tex(url, srgb, ok, bad) { const t = loader.load(url, ok, undefined, bad); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; return t; }

let PIECES = null;
const loadPieces = () => PIECES || (PIECES = fetch(M + 'pieces.json' + V).then((r) => r.json()).catch(() => ({})));

export function prefetch(id, small) {
  const key = id + (small ? '-s' : '');
  if (E[key] || !G.ok) return E[key];
  const e = E[key] = { id, small, ready: false, last: performance.now() };
  if (small) { e.map = tex('assets/humming/' + id + '-s.webp', true, (t) => { e.aspect = t.image.width / t.image.height; e.ready = true; }); return e; }
  e.map = tex(M + id + '-c.webp', true, (t) => { e.aspect = t.image.width / t.image.height; e.ready = true; });
  e.plate = tex(M + id + '-b.webp' + V, true, () => { e.hasPlate = 1; }, () => { e.plate = null; });
  e.pid = loader.load(M + id + '-p.png' + V, (t) => {
    try { const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; const a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; e.ids = { a, w: c.width, h: c.height }; } catch (er) {}
  });
  e.pid.magFilter = e.pid.minFilter = THREE.NearestFilter; e.pid.generateMipmaps = false;
  e.state = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1); e.state.magFilter = e.state.minFilter = THREE.NearestFilter; e.state.needsUpdate = true;
  loadPieces().then((P) => { e.pieces = P[id] || []; e.byI = {}; e.pieces.forEach((q) => (e.byI[q.i] = q)); });
  return e;
}
export function pieceAt(id, u, v) {
  const e = E[id]; if (!e || !e.ids || u < 0 || u > 1 || v < 0 || v > 1) return 0;
  const { a, w, h } = e.ids, x = Math.min(w - 1, Math.floor(u * w)), y = Math.min(h - 1, Math.floor(v * h));
  let best = a[y * w + x]; if (best) return best;
  const R = Math.max(2, Math.round(w * 0.012)); // 손끝이 조금 빗나가도
  for (let r = 2; r <= R && !best; r += 2) for (let k = 0; k < 12 && !best; k++) { const xx = Math.round(x + Math.cos(k * 0.5236) * r), yy = Math.round(y + Math.sin(k * 0.5236) * r); if (xx >= 0 && yy >= 0 && xx < w && yy < h) best = a[yy * w + xx]; }
  return best;
}
export const pieceList = (id) => (E[id] && E[id].pieces) || [];
export const pieceInfo = (id, i) => (E[id] && E[id].byI ? E[id].byI[i] : null);
export const ready = (id) => !!(E[id] && E[id].ready && E[id].pieces && E[id].ids);

// ── 그림 판: 사진 그대로. 소스가 떠난 자리(state R)·잠든 정도(uDesat, 깨어난 소스 state B는 빼고)
function baseMat(e, U) {
  const m = new THREE.MeshBasicMaterial({ map: e.map, transparent: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = 'uniform sampler2D uPid; uniform sampler2D uState; uniform sampler2D uPlate; uniform float uHasPlate; uniform float uDesat; uniform float uDim;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float pid = floor(texture2D(uPid, vMapUv).r * 255.0 + 0.5);
        vec4 st = pid > 0.5 ? texture2D(uState, vec2((pid + 0.5) / 256.0, 0.5)) : vec4(0.0);
        if (st.r > 0.5) { vec3 pl = uHasPlate > 0.5 ? texture2D(uPlate, vMapUv).rgb : diffuseColor.rgb * 0.3; diffuseColor.rgb = mix(diffuseColor.rgb, pl * (1.0 - 0.18 * st.g), clamp(st.g * 3.0, 0.0, 1.0)); }
        float ds = uDesat * (1.0 - st.b); float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.78, 0.86, 1.05), ds) * (1.0 - ds * 0.45) * uDim; }`);
  };
  m.customProgramCacheKey = () => 'hl-base';
  return m;
}
// ── 오려 낸 소스 하나: 앞면(색) + 두께(겹친 판 4장, 어둡게) + 그림자. 가장자리는 번호 지도를 네 번 읽어 부드럽게.
const PIECE_FS = `uniform sampler2D uPid; uniform float uMy; uniform vec2 uTx; uniform float uShade; uniform float uGlow; uniform float uSat;
  float cov(vec2 uv, float r) { float c = 0.0;
    c += abs(floor(texture2D(uPid, uv + vec2(-r, -r) * uTx).r * 255.0 + 0.5) - uMy) < 0.5 ? 0.25 : 0.0;
    c += abs(floor(texture2D(uPid, uv + vec2(r, -r) * uTx).r * 255.0 + 0.5) - uMy) < 0.5 ? 0.25 : 0.0;
    c += abs(floor(texture2D(uPid, uv + vec2(-r, r) * uTx).r * 255.0 + 0.5) - uMy) < 0.5 ? 0.25 : 0.0;
    c += abs(floor(texture2D(uPid, uv + vec2(r, r) * uTx).r * 255.0 + 0.5) - uMy) < 0.5 ? 0.25 : 0.0; return c; }\n`;
function pieceMat(e, U, kind) {
  const m = kind === 'shadow' ? new THREE.MeshBasicMaterial({ map: e.map, color: 0x000000, transparent: true, depthWrite: false })
    : new THREE.MeshBasicMaterial({ map: e.map, transparent: true, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.fragmentShader = PIECE_FS + sh.fragmentShader.replace('#include <map_fragment>', kind === 'shadow'
      ? `#include <map_fragment>
      diffuseColor.a *= cov(vMapUv, 2.5) * 0.5 + cov(vMapUv, 6.0) * 0.5;`
      : `#include <map_fragment>
      { float c1 = cov(vMapUv, 0.5); float c2 = cov(vMapUv, 2.5); diffuseColor.a *= c1; diffuseColor.rgb += clamp(c1 - c2, 0.0, 1.0) * 0.22; } // 오린 가장자리를 살짝 밝게(종이를 오린 듯)
      { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, uSat); }
      diffuseColor.rgb = diffuseColor.rgb * uShade + uGlow * (diffuseColor.rgb * 0.6 + 0.25);`);
  };
  m.customProgramCacheKey = () => 'hl-piece-' + kind;
  return m;
}
const LAYERS = 4;
function makePiece(e, q, n) {
  const pad = 1.12, x0 = q.x - q.w * (pad - 1) / 2, y0 = q.y - q.h * (pad - 1) / 2, w = q.w * pad, h = q.h * pad;
  const geo = new THREE.PlaneGeometry(1, 1), uv = geo.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, x0 + uv.getX(k) * w, 1 - y0 - h + uv.getY(k) * h);
  const tx = new THREE.Vector2(1 / ((e.ids && e.ids.w) || 1024), 1 / ((e.ids && e.ids.h) || 1024));
  const mk = (kind, shade) => { const U = { uPid: { value: e.pid }, uMy: { value: q.i }, uTx: { value: tx }, uShade: { value: shade }, uGlow: { value: 0 }, uSat: { value: 1 } }; const mat = pieceMat(e, U, kind); return { mesh: new THREE.Mesh(geo, mat), U }; };
  const g = new THREE.Group();
  const shadow = mk('shadow', 1); shadow.mesh.renderOrder = 6;
  const sides = []; for (let k = 0; k < LAYERS; k++) { const s = mk('side', 0.42 + 0.1 * k); s.mesh.renderOrder = 7 + k; g.add(s.mesh); sides.push(s); }
  const front = mk('front', 1); front.mesh.renderOrder = 7 + LAYERS; g.add(front.mesh);
  const part = Math.min(n - 1, Math.floor(q.cx * n));
  return { g, geo, shadow, sides, front, q, part, w, h, cx: x0 + w / 2, cy: y0 + h / 2 };
}

function build(e, u0, u1) {
  const span = u1 - u0;
  const sub = (t) => { if (span === 1 || !t) return t; const c = t.clone(); c.needsUpdate = true; c.repeat.set(span, 1); c.offset.set(u0, 0); return c; };
  const g = new THREE.Group();
  const U = { uPid: { value: sub(e.pid) }, uState: { value: e.state }, uPlate: { value: sub(e.plate) }, uHasPlate: { value: 0 }, uDesat: { value: 0 }, uDim: { value: 1 } };
  if (span !== 1) U.uPid.value.magFilter = U.uPid.value.minFilter = THREE.NearestFilter;
  const ee = Object.assign({}, e, { map: sub(e.map) });
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), baseMat(ee, U)); g.add(front);
  // 얇은 캔버스 옆면(작품 평균색을 어둡게) — 두께는 폭의 1.2%만
  const side = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.9 })); g.add(side);
  return { g, front, side, U, pg: new THREE.Group() };
}
function ensure(e, panels) {
  if (e.parts) return;
  e.root = new THREE.Group(); scene.add(e.root);
  e.sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.8 })); e.sh.renderOrder = -1; scene.add(e.sh);
  const n = panels || 1; e.parts = [];
  for (let i = 0; i < n; i++) { const p = build(e, i / n, (i + 1) / n); e.root.add(p.g, p.pg); e.parts.push(p); }
  e.pm = {};
}

export function begin(t) { T = t; used = new Set(); }
// 작품 놓기. r = 화면 사각형. o: a(투명도) dim(어둡게) tx·ty(기울기 -1~1) desat(잠든 정도) dive·focus(그림 속으로) z
//   pieces: [{i, dx, dy(그림 비율, 아래 +), z(앞으로, 그림 폭 비율), s, rot, rx, ry, glow, hole(0~1 떠난 자리), awake, sat}]
//   awake: 떠나지 않아도 깨어 있는(색이 돌아온) 소스 번호 목록
export function show(id, r, o = {}) {
  if (!G.ok) return false;
  const e = prefetch(id, o.small); e.last = performance.now();
  if (!e.ready) return false;
  if (o.small) return showSmall(e, r, o);
  ensure(e, o.panels); used.add(e);
  const a = o.a ?? 1, dim = o.dim ?? 1;
  const cx = (r.x + r.w / 2 - vw / 2) * K, cy = -(r.y + r.h / 2 - vh / 2) * K, W = r.w * K, H = r.h * K;
  e.root.visible = e.sh.visible = true;
  const dv = o.dive || 0, sd = 1 + dv * 1.6;
  e.root.position.set(cx, cy, o.z || 0); e.root.scale.setScalar(sd);
  if (dv) { const fx = o.focus ? (o.focus[0] - 0.5) * W : 0, fy = o.focus ? -(o.focus[1] - 0.5) * H : 0; e.root.position.x -= fx * (sd - 1); e.root.position.y -= fy * (sd - 1); }
  e.root.rotation.set(-(o.ty || 0) * 0.1, (o.tx || 0) * 0.14, 0);
  const n = e.parts.length, gap = n > 1 ? W * 0.008 : 0, pw = (W - gap * (n - 1)) / n, depth = Math.max(W, H) * 0.012;
  e.parts.forEach((p, i) => {
    p.g.position.set(n > 1 ? -W / 2 + pw / 2 + i * (pw + gap) : 0, 0, n > 1 ? -Math.abs(i - (n - 1) / 2) * pw * 0.05 : 0);
    p.g.rotation.y = n > 1 ? (i - (n - 1) / 2) * -0.14 : 0;
    p.front.scale.set(pw, H, 1); p.side.scale.set(pw * 1.002, H * 1.002, depth); p.side.position.z = -depth / 2 - 0.001;
    p.U.uHasPlate.value = e.hasPlate ? 1 : 0; p.U.uDesat.value = o.desat || 0; p.U.uDim.value = dim;
    p.front.material.opacity = a; p.side.material.opacity = a; p.side.material.transparent = a < 0.999;
    p.pg.position.copy(p.g.position); p.pg.rotation.copy(p.g.rotation); p.pg.userData = { pw, H };
  });
  placePieces(e, o, a, dim, n);
  // 그림 위에 얹는 투명 그림 판(허밍 편지의 흰 물감 선). 그림과 함께 기울어지도록 앞면 바로 위에 붙임
  if (o.ink) {
    if (!e.inkM) { const t = new THREE.CanvasTexture(o.ink); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; e.inkT = t; e.inkM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); e.inkM.renderOrder = 3; }
    if (o.inkDirty) e.inkT.needsUpdate = true;
    const P = e.parts[0]; if (e.inkM.parent !== P.g) P.g.add(e.inkM);
    e.inkM.scale.set(P.pg.userData.pw, P.pg.userData.H, 1); e.inkM.position.z = 0.006; e.inkM.visible = true; e.inkM.material.opacity = a; e.inkM.material.color.setScalar(Math.max(0.35, dim));
  } else if (e.inkM) e.inkM.visible = false;
  e.sh.position.set(cx + W * 0.03, cy - H * 0.04, -0.6 + (o.z || 0)); e.sh.scale.set(W * 1.3 * sd, H * 1.3 * sd, 1); e.sh.material.opacity = a * 0.75;
  return true;
}
function showSmall(e, r, o) {
  used.add(e);
  if (!e.root) { e.root = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: e.map, transparent: true })); scene.add(e.root); }
  const cx = (r.x + r.w / 2 - vw / 2) * K, cy = -(r.y + r.h / 2 - vh / 2) * K;
  e.root.visible = true; e.root.position.set(cx, cy, o.z || 0); e.root.scale.set(r.w * K, r.h * K, 1);
  e.root.rotation.set(0, o.ry || 0, 0); e.root.material.opacity = o.a ?? 1; e.root.material.color.setScalar(o.dim ?? 1);
  return true;
}
function placePieces(e, o, a, dim, n) {
  const st = e.state.image.data; st.fill(0);
  (o.awake || []).forEach((i) => { if (i > 0 && i < 256) st[i * 4 + 2] = 255; });
  const on = new Set();
  if (e.byI) (o.pieces || []).forEach((d) => {
    const q = e.byI[d.i]; if (!q || d.i >= 256) return;
    let pm = e.pm[d.i]; if (!pm) pm = e.pm[d.i] = makePiece(e, q, n);
    const P = e.parts[pm.part]; if (pm.g.parent !== P.pg) P.pg.add(pm.g, pm.shadow.mesh);
    const { pw, H } = P.pg.userData, u0 = pm.part / n;
    const lu = (pm.cx - u0) * n + (d.dx || 0) * n, lv = pm.cy + (d.dy || 0), z = Math.max(0, d.z || 0) * pw;
    const sc = d.s ?? 1, sx = pm.w * n * pw * sc, sy = pm.h * H * sc;
    pm.g.position.set((lu - 0.5) * pw, (0.5 - lv) * H, 0.004 + z);
    pm.g.rotation.set(d.rx || 0, d.ry || 0, d.rot || 0);
    const th = Math.min(sx, sy) * 0.07 * (o.thick ?? 1); // 소스의 두께(작은 소스는 얇게)
    pm.sides.forEach((s, k) => { s.mesh.scale.set(sx, sy, 1); s.mesh.position.z = -th * (1 - k / LAYERS); s.U.uSat.value = d.sat ?? 1; });
    pm.front.mesh.scale.set(sx, sy, 1); pm.front.U.uGlow.value = d.glow || 0; pm.front.U.uSat.value = d.sat ?? 1; pm.front.U.uShade.value = dim;
    [pm.front, ...pm.sides].forEach((s) => (s.mesh.material.opacity = a));
    pm.g.visible = true;
    const sh = pm.shadow.mesh; sh.visible = z > 0.001;
    if (sh.visible) { const off = z * 0.8 + 0.002; sh.position.set(pm.g.position.x + off * 0.5, pm.g.position.y - off * 0.7, 0.003); sh.scale.set(sx * (1 + z * 0.8), sy * (1 + z * 0.8), 1); sh.rotation.z = d.rot || 0; sh.material.opacity = a * Math.max(0.2, 0.62 - z * 1.0); }
    st[d.i * 4] = 255; st[d.i * 4 + 1] = Math.round(Math.min(1, d.hole ?? 1) * 255); st[d.i * 4 + 2] = 255;
    on.add(d.i);
  });
  for (const k in e.pm) if (!on.has(+k)) e.pm[k].g.visible = e.pm[k].shadow.mesh.visible = false;
  e.state.needsUpdate = true;
}
export function setLight(tx, ty) { if (!G.ok) return; light.position.set(-0.55 + tx * 1.1, 0.85 - ty * 0.7, 1); }
export function end() {
  if (!G.ok) return;
  const now = performance.now();
  for (const k in E) { const e = E[k]; if (!e.root) continue; if (!used.has(e)) { e.root.visible = false; if (e.sh) e.sh.visible = false; if (now - e.last > 12000) dispose(k); } }
  renderer.render(scene, camera);
}
function dispose(k) {
  const e = E[k]; if (!e) return;
  if (e.small) { e.root.geometry.dispose(); e.root.material.dispose(); scene.remove(e.root); }
  else {
    e.parts && e.parts.forEach((p) => { p.front.geometry.dispose(); p.front.material.dispose(); p.side.geometry.dispose(); p.side.material.dispose(); });
    e.pm && Object.values(e.pm).forEach((pm) => { pm.geo.dispose(); [pm.front, pm.shadow, ...pm.sides].forEach((s) => s.mesh.material.dispose()); });
    if (e.root) scene.remove(e.root, e.sh);
    [e.plate, e.pid, e.state].forEach((t) => t && t.dispose());
  }
  e.map && e.map.dispose();
  delete E[k];
}
export const _dbg = (id) => E[id];
