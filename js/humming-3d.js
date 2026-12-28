// Humming Letter — 3D 무대 v3 (2026-12-04 소유자: 두께감이 과하고 분리가 이상함 → 다시)
// 그림은 사진 그대로 평평하게(얇은 캔버스 옆면만), AI(SAM 2)가 하나씩 오려 낸 소스(꽃·잎·물결 덩어리)만 입체로 떠오름.
// 소스가 떠난 자리에는 AI(LaMa)가 채운 바탕(-b.webp)이 보임. 오려 낸 소스는 얇은 두께(겹친 판)와 그림자를 가짐.
// 지도: -c 색 · -b 뒤 바탕 · -p 소스 번호(빨강) · pieces.json 소스 목록 — tools/humming-model/segment_sam2.py · plate_lama.py
// v4(2026-12-28 소유자: 업그레이드): 떠오르는 소스를 한 번에 그림(인스턴스, 예전엔 소스마다 6번) · 전시장 빛이 물감 결을 스침 ·
//   그림 색이 방 전체에 번짐(wash) · 손끝 빛 · 느린 기기는 해상도를 스스로 낮춤(perf.js)
import * as THREE from './vendor/three.module.js';
import { autoQuality } from './perf.js?v=2';

const M = 'assets/humming/m/';
const V = '?v=4';
export const G = { ok: false };
let renderer, scene, camera, light, amb, vw = 1, vh = 1, K = 1, ANI = 8;
const E = {};
let used = new Set(), T = 0;
let shadowTex, Q = null, LAYERS = 3;
const L = { uL: { value: new THREE.Vector2(-0.6, 0.6) }, uSpot: { value: new THREE.Vector2(0.4, 0.62) }, uTouch: { value: new THREE.Vector3(0.5, 0.5, 0) } };

export function init3D(canvas, dpr) {
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
  Q = autoQuality(renderer, { max: dpr, min: 1, onLow: () => { LAYERS = 1; } });
  ANI = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.useLegacyLights = true;
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 10);
  amb = new THREE.AmbientLight(0xffffff, 0.75); scene.add(amb);
  light = new THREE.DirectionalLight(0xfff4e6, 0.55); light.position.set(-0.6, 0.9, 1); scene.add(light);
  shadowTex = softRect(); makeWash();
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
// ── 방에 번지는 그림 빛: 지금 작품을 아주 흐리게 한 색이 화면 뒤에 옅게 깔리고, 장이 바뀌면 다음 작품 색으로 서서히 섞임
let wash = null, WA = '', washK = 1, washI = 0, washT = 0; const WT = {};
function washTex(id) {
  if (WT[id]) return WT[id]; const e = E[id]; if (!e || !e.ready) return null;
  try {
    const a = document.createElement('canvas'); a.width = a.height = 7; const x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(e.map.image, 0, 0, 7, 7);
    const b = document.createElement('canvas'); b.width = b.height = 64; const y = b.getContext('2d'); y.imageSmoothingQuality = 'high'; y.filter = 'blur(5px)'; y.drawImage(a, -4, -4, 72, 72);
    const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    const d = x.getImageData(0, 0, 7, 7).data; let l = 0; for (let k = 0; k < d.length; k += 4) l += Math.pow((d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255, 2.2); t.userData = { gain: Math.min(2.2, 0.16 / (l / 49 + 0.01)) }; // 밝은 작품도 어두운 작품도 방은 비슷한 어둠으로
    return (WT[id] = t);
  } catch (er) { return null; }
}
function makeWash() {
  const U = { a: { value: null }, b: { value: null }, k: { value: 1 }, i: { value: 0 }, t: { value: 0 }, asp: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, transparent: true, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }',
    fragmentShader: `varying vec2 v; uniform sampler2D a, b; uniform float k, i, t, asp;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() { vec2 q = (v - 0.5) * 0.82 + 0.5 + vec2(sin(t * 0.11 + v.y * 2.4), cos(t * 0.09 + v.x * 2.0)) * 0.08;
        vec3 c = mix(texture2D(a, q).rgb, texture2D(b, q).rgb, k); float d = distance(v, vec2(0.5, 0.54));
        gl_FragColor = vec4(c * i * (1.0 - smoothstep(0.2, 0.85, d) * 0.8), 1.0);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (h(gl_FragCoord.xy) - 0.5) / 160.0; }` });
  wash = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); wash.frustumCulled = false; wash.renderOrder = -10; scene.add(wash);
}
export function setWash(id, amt, dt) { // 매 프레임: 이 작품 색으로, 이만큼 밝게
  if (!G.ok) return; const U = wash.material.uniforms; washT += dt; U.t.value = washT;
  const t = id && washTex(id);
  if (t && WA !== id && washK >= 1) { U.a.value = U.b.value || t; U.b.value = t; if (!WA) U.a.value = t; WA = id; washK = 0; }
  washK = Math.min(1, washK + dt / 1.4); U.k.value = washK * washK * (3 - 2 * washK);
  washI += ((WA ? amt * WT[WA].userData.gain : 0) - washI) * Math.min(1, dt * 3.5); U.i.value = washI; wash.visible = washI > 0.002;
}
export function setTouch(u, v, on, dt) { const t = L.uTouch.value; if (on) { const f = t.z < 0.05 ? 1 : Math.min(1, dt * 14); t.x += (u - t.x) * f; t.y += (1 - v - t.y) * f; } t.z += ((on ? 1 : 0) - t.z) * Math.min(1, dt * (on ? 7 : 2.2)); }
function softRect() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 18, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const loader = new THREE.TextureLoader();
function tex(url, srgb, ok, bad) { const t = loader.load(url, ok, undefined, bad); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; return t; }

// 그림이 화면에 나오는 순간 멈칫하지 않게, 쉬는 틈에 미리 그래픽 메모리로
const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 700 }) : (f) => setTimeout(f, 60);
const warm = (t) => idle(() => { try { if (t.image) renderer.initTexture(t); } catch (e) {} });

let PIECES = null;
const loadPieces = () => PIECES || (PIECES = fetch(M + 'pieces.json' + V).then((r) => r.json()).catch(() => ({})));

export function prefetch(id, small) {
  const key = id + (small ? '-s' : '');
  if (E[key] || !G.ok) return E[key];
  const e = E[key] = { id, small, ready: false, last: performance.now() };
  if (small) { e.map = tex('assets/humming/' + id + '-s.webp', true, (t) => { e.aspect = t.image.width / t.image.height; e.ready = true; }); return e; }
  e.map = tex(M + id + '-c.webp', true, (t) => { e.aspect = t.image.width / t.image.height; e.ready = true; warm(t); });
  e.plate = tex(M + id + '-b.webp' + V, true, (t) => { e.hasPlate = 1; warm(t); }, () => { e.plate = null; });
  e.pid = loader.load(M + id + '-p.png' + V, (t) => {
    try { const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; const a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; e.ids = { a, w: c.width, h: c.height }; } catch (er) {}
  });
  e.pid.magFilter = e.pid.minFilter = THREE.NearestFilter; e.pid.generateMipmaps = false;
  e.state = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1); e.state.magFilter = e.state.minFilter = THREE.NearestFilter; e.state.needsUpdate = true;
  loadPieces().then((P) => { e.pieces = P[id] || []; e.byI = {}; e.pieces.forEach((q) => (e.byI[q.i] = q)); });
  return e;
}
export function pieceAt(id, u, v, reach = 0.012) {
  const e = E[id]; if (!e || !e.ids || u < 0 || u > 1 || v < 0 || v > 1) return 0;
  const { a, w, h } = e.ids, x = Math.min(w - 1, Math.floor(u * w)), y = Math.min(h - 1, Math.floor(v * h));
  let best = a[y * w + x]; if (best) return best;
  const R = Math.max(2, Math.round(w * reach)); // 손끝이 조금 빗나가도
  for (let r = 2; r <= R && !best; r += R > 20 ? 4 : 2) for (let k = 0; k < 12 && !best; k++) { const xx = Math.round(x + Math.cos(k * 0.5236) * r), yy = Math.round(y + Math.sin(k * 0.5236) * r); if (xx >= 0 && yy >= 0 && xx < w && yy < h) best = a[yy * w + xx]; }
  return best;
}
export const pieceList = (id) => (E[id] && E[id].pieces) || [];
export const pieceInfo = (id, i) => (E[id] && E[id].byI ? E[id].byI[i] : null);
export const ready = (id) => !!(E[id] && E[id].ready && E[id].pieces && E[id].ids);
export const quality = () => (Q ? Q.pr : 0);

// 전시장 빛: 조명 웅덩이가 기울기를 따라 옮겨 다니고, 붓결(밝고 어두운 물감의 경계)이 빛 쪽만 살짝 밝아짐. 판과 소스가 같은 계산을 씀(붙어 있을 때 티가 안 나게)
const LIT = `uniform vec2 uL; uniform vec2 uSpot; uniform vec3 uTouch; uniform float uAsp; uniform vec2 uTx;
  float lum(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
  vec3 lit(sampler2D m, vec2 uv, vec3 c) {
    float l = sqrt(lum(c)), a = sqrt(lum(texture2D(m, uv + uL * uTx * 2.2).rgb));
    vec2 d = (uv - uSpot) * vec2(uAsp, 1.0); float pool = exp(-dot(d, d) * 2.6);
    vec2 e = (uv - uTouch.xy) * vec2(uAsp, 1.0); float th = exp(-dot(e, e) * 26.0) * uTouch.z;
    return c * (0.84 + 0.3 * pool + 0.42 * th) + c * (l - a) * (0.55 * pool + 0.9 * th) + vec3(1.0, 0.94, 0.84) * th * 0.02; }\n`;
const litU = (e) => ({ uL: L.uL, uSpot: L.uSpot, uTouch: L.uTouch, uAsp: { value: e.aspect || 1 }, uTx: { value: new THREE.Vector2(1 / e.map.image.width, 1 / e.map.image.height) } });
// ── 그림 판: 사진 그대로. 소스가 떠난 자리(state R)·잠든 정도(uDesat, 깨어난 소스 state B는 빼고)
function baseMat(e, U) {
  const m = new THREE.MeshBasicMaterial({ map: e.map, transparent: true, depthTest: false, depthWrite: false });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, litU(e));
    sh.fragmentShader = 'uniform sampler2D uPid; uniform sampler2D uState; uniform sampler2D uPlate; uniform float uHasPlate; uniform float uDesat; uniform float uDim;\n' + LIT + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { diffuseColor.rgb = lit(map, vMapUv, diffuseColor.rgb);
        float pid = floor(texture2D(uPid, vMapUv).r * 255.0 + 0.5);
        vec4 st = pid > 0.5 ? texture2D(uState, vec2((pid + 0.5) / 256.0, 0.5)) : vec4(0.0);
        if (st.r > 0.5) { vec3 pl = uHasPlate > 0.5 ? texture2D(uPlate, vMapUv).rgb : diffuseColor.rgb * 0.3; diffuseColor.rgb = mix(diffuseColor.rgb, pl * (1.0 - 0.18 * st.g), clamp(st.g * 3.0, 0.0, 1.0)); }
        float ds = uDesat * (1.0 - st.b); float l = lum(diffuseColor.rgb);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l) * vec3(0.78, 0.86, 1.05), ds) * (1.0 - ds * 0.45) * uDim; }`);
  };
  m.customProgramCacheKey = () => 'hl-base4';
  return m;
}
// ── 오려 낸 소스 전부를 그리기 한 번으로(InstancedMesh). 한 소스 = 그림자 + 두께 판 몇 장 + 앞면.
// 가장자리는 번호 지도를 이웃 네 점으로 섞어 부드럽게, 빛 쪽 테두리는 밝게·반대쪽은 어둡게(도톰한 물감 조각처럼)
const CAP = 254 * 5;
const dummy = new THREE.Object3D();
function makePieces(e) {
  const g = new THREE.PlaneGeometry(1, 1);
  const aR = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4), aP = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4);
  aR.setUsage(THREE.DynamicDrawUsage); aP.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aR', aR); g.setAttribute('aP', aP);
  const im = e.pid.image, U = Object.assign({ map: { value: e.map }, uPid: { value: e.pid }, uSz: { value: new THREE.Vector2(im.width, im.height) }, uA: { value: 1 }, uDim: { value: 1 }, uWH: { value: new THREE.Vector2(1, 1) } }, litU(e));
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'attribute vec4 aR; attribute vec4 aP; varying vec2 vU; varying vec4 vP; varying vec2 vW; uniform vec2 uWH; void main(){ vU = aR.xy + uv * aR.zw; vP = aP; vec4 q = instanceMatrix * vec4(position, 1.0); vW = 0.5 - abs(q.xy / uWH); gl_Position = projectionMatrix * modelViewMatrix * q; }',
    fragmentShader: `uniform sampler2D map; uniform sampler2D uPid; uniform vec2 uSz; uniform float uA; uniform float uDim; varying vec2 vU; varying vec4 vP; varying vec2 vW;\n` + LIT + `
      float is(vec2 t) { return abs(texture2D(uPid, (t + 0.5) / uSz).r * 255.0 - vP.x) < 0.5 ? 1.0 : 0.0; }
      float cv(vec2 uv) { vec2 p = uv * uSz - 0.5, f = fract(p); p = floor(p); return mix(mix(is(p), is(p + vec2(1.0, 0.0)), f.x), mix(is(p + vec2(0.0, 1.0)), is(p + vec2(1.0)), f.x), f.y); }
      float wide(vec2 uv, float r) { vec2 p = floor(uv * uSz); return (is(p + vec2(-r, 0.0)) + is(p + vec2(r, 0.0)) + is(p + vec2(0.0, -r)) + is(p + vec2(0.0, r))) * 0.25; }
      void main() {
        if (vP.y < 0.5) { float s = wide(vU, 2.0) * 0.4 + wide(vU, 5.0) * 0.35 + wide(vU, 8.0) * 0.25; gl_FragColor = vec4(0.0, 0.0, 0.0, s * vP.z * uA * smoothstep(0.0, 0.012, min(vW.x, vW.y))); return; } // 그림자는 그림 위에만

        float c = smoothstep(0.2, 0.75, cv(vU)); if (c < 0.01) discard;
        vec3 k = texture2D(map, vU).rgb;
        if (vP.y < 1.5) k *= vP.z;
        else { k = lit(map, vU, k); vec2 o = uL / uSz * 3.0; float rim = cv(vU - o) - cv(vU + o); k *= 1.0 + rim * 0.38 * min(1.0, vP.z); k += max(0.0, rim) * vP.z * 0.05; k += vP.w * k * (1.0 - 0.75 * smoothstep(0.15, 0.7, lum(k))) * 0.9; }
        gl_FragColor = vec4(k * uDim, c * uA);
        #include <colorspace_fragment>
      }` });
  const im3 = new THREE.InstancedMesh(g, m, CAP); im3.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im3.frustumCulled = false; im3.renderOrder = 6; im3.count = 0;
  return { im: im3, g, m, U, aR, aP };
}
function build(e) {
  const g = new THREE.Group();
  const U = { uPid: { value: e.pid }, uState: { value: e.state }, uPlate: { value: e.plate }, uHasPlate: { value: 0 }, uDesat: { value: 0 }, uDim: { value: 1 } };
  const front = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), baseMat(e, U)); g.add(front);
  // 얇은 캔버스 옆면 — 두께는 폭의 1.2%만
  const side = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.9 })); g.add(side);
  return { g, front, side, U };
}
function ensure(e) {
  if (e.part) return;
  e.root = new THREE.Group(); scene.add(e.root);
  e.sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.8 })); e.sh.renderOrder = -1; scene.add(e.sh);
  e.part = build(e); e.root.add(e.part.g);
}

export function begin(t) { T = t; used = new Set(); }
// 작품 놓기. r = 화면 사각형. o: a(투명도) dim(어둡게) tx·ty(기울기 -1~1) desat(잠든 정도) z
//   pieces: [{i, dx, dy(그림 비율, 아래 +), z(앞으로, 그림 폭 비율), s, rot, rx, ry, glow, hole(0~1 떠난 자리), awake, sat}]
//   awake: 떠나지 않아도 깨어 있는(색이 돌아온) 소스 번호 목록
export function show(id, r, o = {}) {
  if (!G.ok) return false;
  const e = prefetch(id, o.small); e.last = performance.now();
  if (!e.ready) return false;
  if (o.small) return showSmall(e, r, o);
  ensure(e); used.add(e);
  const a = o.a ?? 1, dim = o.dim ?? 1;
  const cx = (r.x + r.w / 2 - vw / 2) * K, cy = -(r.y + r.h / 2 - vh / 2) * K, W = r.w * K, H = r.h * K;
  e.root.visible = e.sh.visible = true;
  e.root.position.set(cx, cy, o.z || 0);
  e.root.rotation.set(-(o.ty || 0) * 0.1, (o.tx || 0) * 0.14, 0);
  const depth = Math.max(W, H) * 0.012, p = e.part;
  p.front.scale.set(W, H, 1); p.side.scale.set(W * 1.002, H * 1.002, depth); p.side.position.z = -depth / 2 - 0.001;
  p.U.uHasPlate.value = e.hasPlate ? 1 : 0; p.U.uDesat.value = o.desat || 0; p.U.uDim.value = dim;
  p.front.material.opacity = a; p.side.material.opacity = a; p.side.material.transparent = a < 0.999; p.side.visible = a > 0.6;
  // 겹쳐 바뀌는 두 그림: 옅은 쪽이 위로
  p.front.renderOrder = o.order || 0; p.side.renderOrder = (o.order || 0) - 0.5; if (e.pc) e.pc.im.renderOrder = (o.order || 0) + 0.2; if (e.inkM) e.inkM.renderOrder = (o.order || 0) + 0.1;
  placePieces(e, o, a, dim, W, H);
  // 그림 위에 얹는 투명 그림 판(허밍 편지의 흰 물감 선). 그림과 함께 기울어지도록 앞면 바로 위에 붙임
  if (o.ink) {
    if (!e.inkM) { const t = new THREE.CanvasTexture(o.ink); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; e.inkT = t; e.inkM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); e.inkM.renderOrder = 3; }
    if (o.inkDirty) e.inkT.needsUpdate = true;
    if (e.inkM.parent !== p.g) p.g.add(e.inkM);
    e.inkM.scale.set(W, H, 1); e.inkM.position.z = 0.006; e.inkM.visible = true; e.inkM.material.opacity = a; e.inkM.material.color.setScalar(Math.max(0.35, dim));
  } else if (e.inkM) e.inkM.visible = false;
  e.sh.position.set(cx + W * 0.03, cy - H * 0.04, -0.6 + (o.z || 0)); e.sh.scale.set(W * 1.3, H * 1.3, 1); e.sh.material.opacity = a * 0.75;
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
function placePieces(e, o, a, dim, W, H) {
  const st = e.state.image.data; st.fill(0);
  (o.awake || []).forEach((i) => { if (i > 0 && i < 256) st[i * 4 + 2] = 255; });
  const P = o.pieces || [], list = [];
  if (e.byI && e.ids && P.length) {
    if (!e.pc) { e.pc = makePieces(e); e.root.add(e.pc.im); }
    for (const d of P) { const q = e.byI[d.i]; if (q && d.i < 255) list.push([d, q]); }
    list.sort((x, y) => x[0].z - y[0].z);
  }
  const pc = e.pc; if (pc) {
    let n = 0; const R = pc.aR.array, A = pc.aP.array;
    const put = (d, q, x, y, z, sx, sy, kind, v, glow) => {
      if (n >= CAP) return; const pad = 1.24;
      dummy.position.set(x, y, z); dummy.rotation.set(d.rx || 0, d.ry || 0, d.rot || 0); dummy.scale.set(sx * pad, sy * pad, 1); dummy.updateMatrix(); pc.im.setMatrixAt(n, dummy.matrix);
      const w = q.w * pad, h = q.h * pad, x0 = q.x + q.w / 2 - w / 2, y0 = q.y + q.h / 2 - h / 2, k = n * 4;
      R[k] = x0; R[k + 1] = 1 - y0 - h; R[k + 2] = w; R[k + 3] = h; A[k] = d.i; A[k + 1] = kind; A[k + 2] = v; A[k + 3] = glow; n++;
    };
    const at = (d, q) => { // 그림 가장자리에 걸린 소스는 네모나게 잘려 있어, 제자리에선 거의 들지 않음
      const ed = (q.x < 0.012 || q.y < 0.012 || q.x + q.w > 0.988 || q.y + q.h > 0.988) && Math.hypot(d.dx || 0, d.dy || 0) < 0.03 ? 0.12 : 1, s = 1 + ((d.s ?? 1) - 1) * ed; return [(q.x + q.w / 2 + (d.dx || 0) - 0.5) * W, (0.5 - (q.y + q.h / 2) - (d.dy || 0)) * H, Math.max(0, d.z || 0) * W * ed, q.w * W * s, q.h * H * s]; };
    for (const [d, q] of list) { const [x, y, z, sx, sy] = at(d, q); if (z > 0.001) { const f = z * 0.8 + 0.002; put(d, q, x + f * 0.5, y - f * 0.7, 0.003, sx * (1 + z * 0.8), sy * (1 + z * 0.8), 0, Math.max(0.22, 0.66 - z), 0); } }
    for (const [d, q] of list) {
      const [x, y, z, sx, sy] = at(d, q), up = Math.min(1, z / 0.05), th = Math.min(sx, sy) * 0.07 * up;
      if (up > 0.15) for (let k = 0; k < LAYERS; k++) put(d, q, x, y, 0.004 + z - th * (1 - k / LAYERS), sx, sy, 1, 0.4 + 0.12 * k, 0);
      put(d, q, x, y, 0.004 + z, sx, sy, 2, up, d.glow || 0);
      st[d.i * 4] = 255; st[d.i * 4 + 1] = Math.round(Math.min(1, d.hole ?? 1) * 255); st[d.i * 4 + 2] = 255;
    }
    pc.im.count = n; pc.im.visible = n > 0; pc.U.uA.value = a; pc.U.uWH.value.set(W, H); pc.U.uDim.value = dim;
    if (n) { pc.im.instanceMatrix.needsUpdate = pc.aR.needsUpdate = pc.aP.needsUpdate = true; [[pc.im.instanceMatrix, 16], [pc.aR, 4], [pc.aP, 4]].forEach(([b, m]) => { b.clearUpdateRanges(); b.addUpdateRange(0, n * m); }); }
  }
  e.state.needsUpdate = true;
}
// 소스 하나를 2D 그림으로 오려 냄(마지막 편지에 눌러 두는 꽃잎)
export function cutout(id, i, px = 160) {
  const e = E[id]; if (!e || !e.ids || !e.byI || !e.byI[i] || !e.ready) return null;
  try {
    const q = e.byI[i], s = px / Math.max(q.w * e.aspect, q.h), w = Math.max(2, Math.round(q.w * e.aspect * s)), h = Math.max(2, Math.round(q.h * s));
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = e.map.image;
    x.drawImage(im, q.x * im.width, q.y * im.height, q.w * im.width, q.h * im.height, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h), { a, w: aw, h: ah } = e.ids, is = (u, v) => (u >= 0 && v >= 0 && u < aw && v < ah && a[v * aw + u] === i ? 1 : 0);
    for (let y = 0; y < h; y++) for (let z = 0; z < w; z++) { const fx = (q.x + (z + 0.5) / w * q.w) * aw - 0.5, fy = (q.y + (y + 0.5) / h * q.h) * ah - 0.5, u = Math.floor(fx), v = Math.floor(fy), p = fx - u, r = fy - v;
      const k = (is(u, v) * (1 - p) + is(u + 1, v) * p) * (1 - r) + (is(u, v + 1) * (1 - p) + is(u + 1, v + 1) * p) * r; d.data[(y * w + z) * 4 + 3] = 255 * Math.min(1, Math.max(0, (k - 0.2) / 0.55)); }
    x.putImageData(d, 0, 0); return c;
  } catch (er) { return null; }
}
export function setLight(tx, ty) { if (!G.ok) return; light.position.set(-0.55 + tx * 1.1, 0.85 - ty * 0.7, 1); const x = -0.55 + tx * 0.9, y = 0.75 - ty * 0.6, n = Math.hypot(x, y) || 1; L.uL.value.set(x / n, y / n); L.uSpot.value.set(0.42 + tx * 0.42, 0.62 - ty * 0.34); }
let blank = false;
export function end() {
  if (!G.ok) return;
  const now = performance.now();
  for (const k in E) { const e = E[k]; if (!e.root) continue; if (!used.has(e)) { e.root.visible = false; if (e.sh) e.sh.visible = false; if (now - e.last > 12000) dispose(k); } }
  if (!used.size && !wash.visible) { if (!blank) { blank = true; renderer.render(scene, camera); } return; } // 그릴 게 없으면 쉼
  blank = false; renderer.render(scene, camera); Q.tick(now);
}
function dispose(k) {
  const e = E[k]; if (!e) return;
  if (e.small) { e.root.geometry.dispose(); e.root.material.dispose(); scene.remove(e.root); }
  else {
    if (e.part) [e.part.front, e.part.side].forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
    if (e.pc) { e.pc.im.dispose(); e.pc.g.dispose(); e.pc.m.dispose(); }
    if (e.inkM) { e.inkM.geometry.dispose(); e.inkM.material.dispose(); e.inkT.dispose(); }
    if (e.sh) { e.sh.geometry.dispose(); e.sh.material.dispose(); }
    if (e.root) scene.remove(e.root, e.sh);
    [e.plate, e.pid, e.state].forEach((t) => t && t.dispose());
  }
  e.map && e.map.dispose();
  delete E[k];
}
export const _dbg = (id) => E[id];
