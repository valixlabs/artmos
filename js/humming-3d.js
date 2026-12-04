// Humming Letter — 작품을 3D로 '모델링'해서 보여 줌
// 작품 한 점 = 캔버스 상자(옆면 두께) + 물감 높낮이(변위·노멀 지도) 앞면 + 작품 속 '소스' 세 겹(-k: 앞=꽃, 가운데=잎·줄기, 먼=물·하늘)
// + 떠오르는 흰 선(허밍 편지) 층. 세 겹은 따로 떠오르고·흔들리고·손끝에 들리고·박자에 튀고·흩어졌다 다시 모임(2026-12-02 소유자: 작품 안 소스가 분리되며 체험)
// + 벽에 비친 조명 웅덩이와 그림자. 색은 사진 그대로, 지도는 tools/humming-model/model.py 로 만듦.
import * as THREE from './vendor/three.module.js';

const M = 'assets/humming/m/';
// ?depth=da3 이면 물감 높낮이(높이·노멀)만 AI 깊이(Depth Anything 3)를 섞은 지도로 — 비교용, 기본은 그대로
const MH = /[?&]depth=da3\b/.test(location.search) ? 'assets/humming/m-da3/' : M;
export const G = { ok: false };
let renderer, scene, camera, light, amb, vw = 1, vh = 1, K = 1;
const E = {}; // id → 작품 모델
let used = new Set(), T = 0;
let shadowTex, poolTex;

export function init3D(canvas, dpr) {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return false; }
  renderer.setPixelRatio(dpr);
  ANI = Math.min(16, renderer.capabilities.getMaxAnisotropy() || 4); // 비스듬히 봐도 물감 결이 뭉개지지 않게
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.useLegacyLights = true;
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(0, 0, 10);
  amb = new THREE.AmbientLight(0xffffff, 0.6); scene.add(amb);
  light = new THREE.DirectionalLight(0xfff3e2, 0.9); light.position.set(-0.6, 0.9, 1); scene.add(light);
  shadowTex = softRect(); poolTex = radial();
  resize3D();
  G.ok = true; return true;
}
export function resize3D() {
  if (!renderer) return;
  vw = innerWidth; vh = innerHeight;
  renderer.setSize(vw, vh, false);
  camera.aspect = vw / vh; camera.updateProjectionMatrix();
  K = (2 * camera.position.z * Math.tan((camera.fov / 2) * Math.PI / 180)) / vh; // 화면 1px = 세계 몇 칸
}

function softRect() { // 그림 뒤 그림자(흐린 사각형)
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.filter = 'blur(10px)'; x.fillStyle = '#000'; x.fillRect(22, 22, 84, 84);
  if (x.filter === 'none' || !x.filter) { const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  const t = new THREE.CanvasTexture(c); return t;
}
function radial() { // 벽에 비친 조명 웅덩이
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 118, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,244,226,.55)'); g.addColorStop(0.45, 'rgba(255,244,226,.16)'); g.addColorStop(1, 'rgba(255,244,226,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}

const loader = new THREE.TextureLoader();
let ANI = 8;
function tex(url, srgb) { const t = loader.load(url); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANI; return t; }

// 미리 받기(장이 가까워지면)
export function prefetch(id, small) {
  const key = id + (small ? '-s' : '');
  if (E[key] || !G.ok) return E[key];
  const e = E[key] = { id, small, ready: false, last: performance.now() };
  if (small) {
    e.map = loader.load('assets/humming/' + id + '-s.webp', (t) => { e.ready = true; e.aspect = t.image.width / t.image.height; e.avg = avgColor(t.image); });
    e.map.colorSpace = THREE.SRGBColorSpace;
  } else {
    e.map = loader.load(M + id + '-c.webp', (t) => { e.ready = true; e.aspect = t.image.width / t.image.height; e.avg = avgColor(t.image); });
    e.map.colorSpace = THREE.SRGBColorSpace; e.map.anisotropy = ANI;
    e.nrm = tex(MH + id + '-n.webp' + (MH === M ? '?v=2' : '')); e.hgt = tex(MH + id + '-h.webp'); e.lay = tex(M + id + '-k.webp'); e.lin = tex(M + id + '-l.webp');
    // 꽃 한 송이마다 번호(빨강 채널) — 화면에선 그대로 읽어야 하니 섞지 않음
    e.pid = loader.load(M + id + '-p.png?v=1', (t) => { try { const im = t.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; const a = new Uint8Array(c.width * c.height); for (let i = 0; i < a.length; i++) a[i] = d[i * 4]; e.ids = { a, w: c.width, h: c.height }; } catch (x) {} });
    // 꽃 뒤 바탕판(LaMa로 꽃 자리를 그림처럼 채운 것) — 있으면 꽃이 떠난 자리에 검은 구멍 대신 이게 보임
    e.plate = loader.load(M + id + '-b.webp?v=1', (t) => { e.hasPlate = 1; e.parts && e.parts.forEach((p) => p.UB.uHasPlate && (p.UB.uHasPlate.value = 1)); }, undefined, () => { e.plate = null; });
    e.plate.colorSpace = THREE.SRGBColorSpace; e.plate.anisotropy = ANI;
    e.pid.magFilter = e.pid.minFilter = THREE.NearestFilter; e.pid.generateMipmaps = false;
    e.state = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1); e.state.magFilter = e.state.minFilter = THREE.NearestFilter; e.state.needsUpdate = true;
    loadPieces().then((P) => { e.pieces = P[id] || []; e.byI = {}; e.pieces.forEach((q) => (e.byI[q.i] = q)); });
  }
  return e;
}
let PIECES = null;
function loadPieces() { return PIECES || (PIECES = fetch(M + 'pieces.json?v=1').then((r) => r.json()).catch(() => ({}))); }
// 그림 안 자리(u·v, 위가 0)의 꽃 번호 — 없으면 0
export function pieceAt(id, u, v) {
  const e = E[id]; if (!e || !e.ids || u < 0 || u > 1 || v < 0 || v > 1) return 0;
  const { a, w, h } = e.ids, x = Math.min(w - 1, Math.floor(u * w)), y = Math.min(h - 1, Math.floor(v * h));
  let best = a[y * w + x]; if (best) return best;
  for (let r = 1; r <= 6 && !best; r++) for (let dy = -r; dy <= r && !best; dy += r) for (let dx = -r; dx <= r && !best; dx++) { const xx = x + dx * 2, yy = y + dy * 2; if (xx >= 0 && yy >= 0 && xx < w && yy < h) best = a[yy * w + xx]; } // 손끝이 조금 빗나가도
  return best;
}
export function pieceList(id) { const e = E[id]; return (e && e.pieces) || []; }
export function pieceInfo(id, i) { const e = E[id]; return e && e.byI ? e.byI[i] : null; }
function avgColor(im) {
  try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 8, 8); const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return new THREE.Color(r / n / 255, g / n / 255, b / n / 255).convertSRGBToLinear(); } catch (e) { return new THREE.Color(0.2, 0.2, 0.2); }
}

// 흔들림·물결·떠오름·분리를 셰이더에 넣음
// 겹(kind 'layer')마다: uK(얼마나 앞인지) · uSep(떠오름) · uWind(바람) · uWave(물결) · uBeat(박자) · uPush(손끝 자리 u,v,세기) · uScat(흩어짐)
const VHEAD = 'uniform float uTime; uniform float uWind; uniform float uWave; uniform float uLift; uniform float uK; uniform float uSep; uniform float uBeat; uniform float uScat; uniform vec3 uPush;\n';
function patch(mat, kind, U) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = VHEAD + sh.vertexShader.replace('#include <displacementmap_vertex>', `#include <displacementmap_vertex>
      ${kind === 'base' ? `
        transformed.z += uWave * 0.05 * sin(uv.x * 17.0 + uTime * 3.4 + uv.y * 9.0);
        transformed.x += uWave * 0.012 * sin(uv.y * 26.0 + uTime * 2.6);
        { vec2 pd = uv - uPush.xy; float pf = uPush.z * exp(-dot(pd, pd) / 0.02); transformed.z -= pf * 0.025; }` : ''}
      ${kind === 'layer' ? `
        float ph = uv.x * 13.0 + uv.y * 7.0;
        transformed.z += uSep * uK * 0.42 + 0.006 * uK;
        transformed.xy += (uv - 0.5) * uSep * uK * 0.01;
        float fw = smoothstep(0.02, 0.85, uv.y) * (0.65 + 0.35 * sin(uTime * 2.3 + uv.x * 9.0));
        transformed.x += uWind * 0.05 * fw;
        transformed.z += (abs(uWind) * 0.05) * sin(uTime * 3.0 + uv.x * 14.0 + uv.y * 6.0) * fw;
        transformed.z += uWave * 0.06 * sin(uv.x * 17.0 + uTime * 3.4 + uv.y * 9.0);
        transformed.x += uWave * 0.015 * sin(uv.y * 26.0 + uTime * 2.6);
        transformed.z += uBeat * (0.1 + 0.04 * sin(ph + uTime * 9.0));
        vec2 pd = uv - uPush.xy; float pf = uPush.z * exp(-dot(pd, pd) / 0.014);
        transformed.z += pf * 0.3 * uK; transformed.xy += normalize(pd + 1e-4) * pf * 0.03 * uK;
        transformed.xy += (uv - 0.5) * uScat * 0.2 * uK + vec2(sin(ph + uTime * 1.3), cos(ph * 1.3 + uTime)) * uScat * 0.04;
        transformed.z += uScat * uK * (0.35 + 0.25 * sin(ph * 2.1 + uTime * 1.7));` : ''}
      ${kind === 'line' ? `
        transformed.z += uLift * (0.28 + 0.12 * sin(uv.x * 11.0 + uTime * 2.0 + uv.y * 5.0));
        transformed.y += uLift * 0.035 * sin(uv.x * 7.0 + uTime * 1.6);` : ''}`);
    if (kind === 'layer') { // 겹 하나만: -k 지도에서 내 채널(앞=B·가운데=G·먼=R)을 투명도로
      sh.fragmentShader = 'uniform vec3 uCh; uniform sampler2D uPid; uniform sampler2D uState;\n' + sh.fragmentShader.replace('#include <alphamap_fragment>', `diffuseColor.a *= dot(texture2D(alphaMap, vAlphaMapUv).rgb, uCh);
        if (uCh.b > 0.5) { float pid = floor(texture2D(uPid, vMapUv).r * 255.0 + 0.5); if (pid > 0.5 && texture2D(uState, vec2((pid + 0.5) / 256.0, 0.5)).r > 0.5) diffuseColor.a = 0.0; }`); // 집어 든 꽃은 제자리에서 빠짐
    }
    if (kind === 'base') { // 겹이 떠나간 자리는 밑칠처럼 어둡게(떠오를수록)
      // + 꽃·잎이 바탕에 드리우는 그림자(왼쪽 위 빛) — 떠오를수록 멀고 짙게 → 꽃과 바탕이 또렷이 나뉨
      sh.fragmentShader = 'uniform sampler2D uLay; uniform vec3 uHole; uniform vec3 uShade; uniform sampler2D uPid; uniform sampler2D uState; uniform sampler2D uPlate; uniform float uHasPlate;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec3 plate = uHasPlate > 0.5 ? texture2D(uPlate, vMapUv).rgb : diffuseColor.rgb * 0.28;
        { float pid = floor(texture2D(uPid, vMapUv).r * 255.0 + 0.5); // 꽃이 떠난 자리는 밑칠처럼 비어 보임
          if (pid > 0.5) { float hl = texture2D(uState, vec2((pid + 0.5) / 256.0, 0.5)).g; diffuseColor.rgb = mix(diffuseColor.rgb, plate * (uHasPlate > 0.5 ? 0.82 : 1.0), clamp(hl * 1.4, 0.0, 1.0)); } }
        { vec3 kk = texture2D(uLay, vMapUv).rgb; vec3 ks = texture2D(uLay, vMapUv + uShade.xy).rgb;
          float hole = clamp(kk.b * uHole.x + kk.g * uHole.y, 0.0, 0.85);
          float sd = clamp(ks.b + ks.g * 0.7 - (kk.b + kk.g) * 0.6, 0.0, 1.0) * uShade.z;
          diffuseColor.rgb = mix(diffuseColor.rgb, uHasPlate > 0.5 ? plate * 0.85 : diffuseColor.rgb * 0.25, uHasPlate > 0.5 ? clamp(kk.b * uHole.x * 1.6, 0.0, 1.0) + kk.g * uHole.y * 0.6 : hole) * (1.0 - sd * 0.55); }`);
    }
  };
  mat.customProgramCacheKey = () => kind;
}
// 겹은 둘(앞=꽃, 가운데=잎·줄기·짙은 결), 바탕은 캔버스 판 자체(2026-12-02: 같은 그림이 두 번 그려져 흐려 보이던 것 없앰)
const LK = [1, 0.55]; // 얼마나 앞에 있는지
const LCH = [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)];
const mkU = () => ({ uTime: { value: 0 }, uWind: { value: 0 }, uWave: { value: 0 }, uLift: { value: 0 }, uK: { value: 0 }, uSep: { value: 0 }, uBeat: { value: 0 }, uScat: { value: 0 }, uPush: { value: new THREE.Vector3() } });

function build(e, u0 = 0, u1 = 1) { // 작품(또는 3폭 중 한 폭) 하나 만들기
  const g = new THREE.Group();
  const span = u1 - u0;
  const sub = (t) => { if (span === 1 || !t) return t; const c = t.clone(); c.needsUpdate = true; c.repeat.set(span, 1); c.offset.set(u0, 0); c.wrapS = THREE.ClampToEdgeWrapping; return c; };
  const asp = e.aspect * span; // 폭/높이
  const sx = Math.min(200, Math.round(200 * Math.min(1, asp))), sy = Math.min(200, Math.round(200 / Math.max(1, asp)));
  const geo = new THREE.PlaneGeometry(1, 1, e.small ? 1 : sx, e.small ? 1 : sy);
  const U = mkU();
  const base = new THREE.MeshStandardMaterial({ map: sub(e.map), roughness: 0.62, metalness: 0 });
  if (!e.small) Object.assign(base, { normalMap: sub(e.nrm), normalScale: new THREE.Vector2(1.15, 1.15), displacementMap: sub(e.hgt), displacementScale: 0.045 });
  const UB = Object.assign({}, U, { uLay: { value: e.small ? null : sub(e.lay) }, uHole: { value: new THREE.Vector3() }, uShade: { value: new THREE.Vector3() }, uWave: { value: 0 }, uPid: { value: e.pid || null }, uState: { value: e.state || null }, uPlate: { value: e.small ? null : sub(e.plate) }, uHasPlate: { value: e.hasPlate ? 1 : 0 } });
  patch(base, e.small ? 'plain' : 'base', UB);
  const front = new THREE.Mesh(geo, base); g.add(front);
  // 캔버스 상자(옆면): 작품 평균색을 어둡게
  const side = new THREE.MeshStandardMaterial({ color: (e.avg || new THREE.Color(0.2, 0.2, 0.2)).clone().multiplyScalar(0.55), roughness: 0.9 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), side); g.add(box);
  // 소스 세 겹 · 흰 선 층
  const L = []; let ln = null;
  if (!e.small) {
    for (let i = 0; i < 2; i++) {
      const LU = mkU(); LU.uK.value = LK[i]; LU.uCh = { value: LCH[i] }; LU.uPid = { value: e.pid }; LU.uState = { value: e.state };
      const m = new THREE.MeshStandardMaterial({ map: sub(e.map), alphaMap: sub(e.lay), transparent: true, depthWrite: false, normalMap: sub(e.nrm), normalScale: new THREE.Vector2(1.15, 1.15), displacementMap: sub(e.hgt), displacementScale: 0.045, roughness: 0.6 });
      patch(m, 'layer', LU);
      const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 4 - i; mesh.position.z = 0.0015; g.add(mesh); // 바탕과 같은 그물·같은 높낮이 → 가만히 있을 땐 딱 겹침
      L.push({ mesh, U: LU });
    }
    const lm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.55, alphaMap: sub(e.lin), transparent: true, depthWrite: false, displacementMap: sub(e.hgt), displacementScale: 0.05, roughness: 0.4 });
    patch(lm, 'line', U); ln = new THREE.Mesh(geo, lm); ln.position.z = 0.03; ln.renderOrder = 6; g.add(ln);
  }
  return { g, front, box, L, ln, U, UB, mats: [base, side, ...L.map((l) => l.mesh.material), ln && ln.material].filter(Boolean), asp, geo };
}

function ensure(e, panels) {
  if (e.parts) return;
  e.root = new THREE.Group(); scene.add(e.root);
  // 벽의 조명 웅덩이·그림자(작품마다)
  e.pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  e.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.85 }));
  e.pool.renderOrder = -2; e.shadow.renderOrder = -1;
  scene.add(e.pool, e.shadow);
  e.parts = [];
  const n = panels || 1;
  for (let i = 0; i < n; i++) { const p = build(e, i / n, (i + 1) / n); e.root.add(p.g); e.parts.push(p); p.pg = new THREE.Group(); e.root.add(p.pg); }
  e.pm = {}; // 꽃 번호 → 따로 떼어 낸 꽃 그물
}
// ── 꽃 한 송이를 떼어 낸 그물(그 꽃 자리만 보이는 작은 판)
const PGEO = new THREE.PlaneGeometry(1, 1);
function pieceMesh(e, q, n) {
  const pad = 1.35, x0 = q.x - q.w * (pad - 1) / 2, y0 = q.y - q.h * (pad - 1) / 2, w = q.w * pad, h = q.h * pad;
  // 그 꽃 자리만 쓰도록 판의 uv를 직접 그 사각형으로(그림 지도들을 복제하지 않고 그대로 같이 씀)
  const geo = new THREE.PlaneGeometry(1, 1), uv = geo.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, x0 + uv.getX(k) * w, 1 - y0 - h + uv.getY(k) * h);
  const m = new THREE.MeshStandardMaterial({ map: e.map, normalMap: e.nrm, normalScale: new THREE.Vector2(1.3, 1.3), transparent: true, depthWrite: false, roughness: 0.5, emissive: new THREE.Color(q.rgb[0], q.rgb[1], q.rgb[2]).convertSRGBToLinear(), emissiveIntensity: 0 });
  const U = { uPid: { value: e.pid }, uLay: { value: e.lay }, uMy: { value: q.i } };
  m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.fragmentShader = 'uniform sampler2D uPid; uniform sampler2D uLay; uniform float uMy;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { float pid = floor(texture2D(uPid, vMapUv).r * 255.0 + 0.5); float fm = texture2D(uLay, vMapUv).b;
      diffuseColor.a *= (abs(pid - uMy) < 0.5 ? 1.0 : 0.0) * smoothstep(0.1, 0.55, fm); }`); };
  m.customProgramCacheKey = () => 'piece';
  const mesh = new THREE.Mesh(geo, m); mesh.renderOrder = 8;
  // 들린 꽃이 그림 위에 드리우는 그림자(같은 꽃 모양, 검게) — 떠오를수록 멀고 옅게
  const sm = new THREE.MeshBasicMaterial({ map: e.map, color: 0x000000, transparent: true, depthWrite: false, opacity: 0.5 });
  sm.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.fragmentShader = 'uniform sampler2D uPid; uniform sampler2D uLay; uniform float uMy;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    { float pid = floor(texture2D(uPid, vMapUv).r * 255.0 + 0.5); diffuseColor.a *= (abs(pid - uMy) < 0.5 ? 1.0 : 0.0) * smoothstep(0.1, 0.55, texture2D(uLay, vMapUv).b); }`); };
  sm.customProgramCacheKey = () => 'piece-shadow';
  const shadow = new THREE.Mesh(geo, sm); shadow.renderOrder = 7;
  const part = Math.min(n - 1, Math.floor(q.cx * n));
  return { mesh, shadow, q, part, w, h, cx: x0 + w / 2, cy: y0 + h / 2 };
}

const arr = (v, d) => (Array.isArray(v) ? v : [v ?? d, v ?? d, v ?? d]);
const hole = (sp, sc) => Math.min(0.6, (sp > 0.02 ? 0.3 : 0) + Math.max(0, sp - 0.05) * 1.6 + (sc || 0) * 0.9); // 많이 떠도 0.6까지만(그림 속으로 들어갔을 때 검은 얼룩이 되지 않게) // 떠오른 겹 밑은 밑칠처럼 어둡게 — 기울이면 꽃 둘레에 그늘이 생겨 또렷해짐
export function begin(t) { T = t; used = new Set(); }

// 작품 한 점을 화면 사각형(뷰포트 px)에 맞춰 놓음. 준비 안 됐으면 false(그럼 2D로 그림)
export function show(id, r, o = {}) {
  if (!G.ok) return false;
  const e = prefetch(id, o.small); e.last = performance.now();
  if (!e.ready) return false;
  ensure(e, o.panels);
  used.add(e);
  const a = o.a ?? 1, dim = o.dim ?? 1;
  const cx = (r.x + r.w / 2 - vw / 2) * K, cy = -(r.y + r.h / 2 - vh / 2) * K, W = r.w * K, H = r.h * K;
  const s = o.scale || 1, depth = Math.max(W, H) * (o.small ? 0.05 : 0.035);
  e.root.visible = true;
  e.root.position.set(cx, cy, o.z || 0);
  // 그림 속으로 들어가기(dive 0~1): 화면 가운데를 중심으로 커지고(겹 사이가 함께 벌어짐), 손끝이 가리킨 곳 쪽으로
  const dv = o.dive || 0, sd = 1 + dv * 1.9;
  e.root.scale.setScalar(sd);
  if (dv) { const fx = o.focus ? (o.focus[0] - 0.5) * W : 0, fy = o.focus ? -(o.focus[1] - 0.5) * H : 0; e.root.position.x -= fx * (sd - 1); e.root.position.y -= fy * (sd - 1); }
  e.root.rotation.set(-(o.ty || 0) * 0.2, (o.tx || 0) * 0.28 + (o.ry || 0), 0);
  const n = e.parts.length, gap = n > 1 ? W * 0.008 : 0, pw = (W - gap * (n - 1)) / n;
  e.parts.forEach((p, i) => {
    const fold = n > 1 ? (i - (n - 1) / 2) * -0.17 : 0; // 3폭은 병풍처럼 살짝 접힘
    p.g.position.set(n > 1 ? -W / 2 + pw / 2 + i * (pw + gap) : 0, 0, n > 1 ? -Math.abs(i - 1) * pw * 0.06 : 0);
    p.g.rotation.y = fold;
    p.g.scale.set(pw * s, H * s, 1);
    p.box.scale.set(1.002, 1.002, depth); p.box.position.z = -depth / 2 - 0.002;
    p.U.uTime.value = T; p.U.uWind.value = o.wind || 0; p.U.uWave.value = o.wave || 0; p.U.uLift.value = o.lift || 0;
    // 손끝 자리(작품 전체 u → 이 폭의 u)
    const pu = o.push ? o.push[0] * n - i : 0, ps = o.push && pu > -0.15 && pu < 1.15 ? o.push[2] : 0;
    p.U.uPush.value.set(pu, o.push ? o.push[1] : 0, ps);
    const sep = arr(o.sep, 0), beat = arr(o.beat, 0), lw = o.lwind || [1, 0.55, 0.2], lv = o.lwave || [0.25, 0.6, 1];
    p.L.forEach((l, j) => {
      const U = l.U; U.uTime.value = T; U.uSep.value = sep[j]; U.uBeat.value = beat[j]; U.uScat.value = o.scat || 0;
      U.uWind.value = (o.wind || 0) * lw[j]; U.uWave.value = (o.wave || 0) * lv[j]; U.uPush.value.copy(p.U.uPush.value);
      l.mesh.material.opacity = a; l.mesh.material.color.setScalar(dim);
    });
    if (p.UB.uHole) {
      p.UB.uWave.value = (o.wave || 0) * lv[2];
      p.UB.uHole.value.set(hole(sep[0], o.scat), hole(sep[1], o.scat), 0);
      const sh = 0.004 + sep[0] * 0.02 + (o.scat || 0) * 0.02; // 그림자 거리(그림 폭 비율)
      p.UB.uShade.value.set(-sh * 0.7 / Math.max(0.3, p.asp), sh, Math.min(1, 0.55 + sep[0] * 0.8)); // 빛 쪽(왼쪽 위)에 꽃이 있으면 이 자리는 그늘
    }
    p.mats.forEach((m) => { m.opacity = a; m.transparent = a < 0.999 || m !== p.front.material && m !== p.box.material; });
    p.front.material.color.setScalar(dim);
    if (p.ln) { p.ln.visible = !o.noLines; p.ln.material.opacity = a * (o.lineA ?? 0.9); p.ln.material.emissiveIntensity = 0.45 + (o.lift || 0) * 0.8; }
    p.pg.position.copy(p.g.position); p.pg.rotation.copy(p.g.rotation); p.pg.userData.pw = pw * s; p.pg.userData.H = H * s;
  });
  if (!o.small && e.state) placePieces(e, o.pieces || [], a, dim, n);
  if (!o.small) paintShow(e, o, a, dim);
  // 벽: 그림 뒤 조명 웅덩이 + 빛 반대쪽으로 진 그림자
  const lx = light.position.x, ly = light.position.y;
  e.pool.visible = e.shadow.visible = true;
  e.pool.position.set(cx, cy + H * 0.08, -0.9 + (o.z || 0)); e.pool.scale.set(W * 2.4, H * 2.4, 1); e.pool.material.opacity = a * dim * (o.small ? 0.25 : 0.7);
  e.shadow.position.set(cx - lx * 0.12, cy - ly * 0.1 - H * 0.02, -0.5 + (o.z || 0)); e.shadow.scale.set(W * 1.25, H * 1.25, 1); e.shadow.material.opacity = a * 0.8;
  return true;
}

// 떼어 낸 꽃들: [{i, dx, dy(그림 비율, 아래가 +), z(앞으로), s(크기), rot, glow, hole(빈자리 어둡기 0~1)}]
function placePieces(e, list, a, dim, n) {
  const st = e.state.image.data; st.fill(0);
  const on = new Set();
  list.forEach((d) => {
    const q = e.byI && e.byI[d.i]; if (!q) return;
    let pm = e.pm[d.i]; if (!pm) { pm = e.pm[d.i] = pieceMesh(e, q, n); }
    const pg = e.parts[pm.part].pg; if (pm.mesh.parent !== pg) pg.add(pm.mesh, pm.shadow);
    const pw = pg.userData.pw, H = pg.userData.H, u0 = pm.part / n;
    const lu = (pm.cx - u0) * n + (d.dx || 0) * n, lv = pm.cy + (d.dy || 0);
    pm.mesh.position.set((lu - 0.5) * pw, (0.5 - lv) * H, 0.012 + (d.z || 0));
    const sc = d.s ?? 1; pm.mesh.scale.set(pm.w * n * pw * sc, pm.h * H * sc, 1);
    pm.mesh.rotation.set(d.rx || 0, d.ry || 0, d.rot || 0);
    pm.mesh.material.opacity = a; pm.mesh.material.color.setScalar(dim);
    pm.mesh.material.emissiveIntensity = (d.glow || 0) * 0.9;
    pm.mesh.visible = true; on.add(d.i);
    const z = d.z || 0; pm.shadow.visible = z > 0.02;
    if (pm.shadow.visible) { pm.shadow.position.set(pm.mesh.position.x + z * 0.35, pm.mesh.position.y - z * 0.5, 0.006); pm.shadow.scale.copy(pm.mesh.scale).multiplyScalar(1 + z * 0.15); pm.shadow.rotation.z = pm.mesh.rotation.z; pm.shadow.material.opacity = a * Math.max(0.15, 0.55 - z * 0.5); }
    st[d.i * 4] = 255; st[d.i * 4 + 1] = Math.round(Math.min(1, d.hole ?? 0) * 255);
  });
  for (const k in e.pm) if (!on.has(+k)) e.pm[k].mesh.visible = e.pm[k].shadow.visible = false;
  e.state.needsUpdate = true;
}
// ── 손가락으로 그리기: 작품 위에 물감 판(색 + 두께) — 그리는 일은 humming.js가 캔버스에 직접
export function paintCanvas(id) {
  const e = E[id]; if (!e || !e.ready) return null;
  if (!e.paint) {
    const L = 1024, w = e.aspect >= 1 ? L : Math.round(L * e.aspect), h = e.aspect >= 1 ? Math.round(L / e.aspect) : L;
    const col = document.createElement('canvas'); col.width = w; col.height = h;
    const hgt = document.createElement('canvas'); hgt.width = w >> 1; hgt.height = h >> 1;
    const hx = hgt.getContext('2d'); hx.fillStyle = '#000'; hx.fillRect(0, 0, hgt.width, hgt.height);
    const ct = new THREE.CanvasTexture(col); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = ANI;
    const bt = new THREE.CanvasTexture(hgt);
    const m = new THREE.MeshStandardMaterial({ map: ct, transparent: true, depthWrite: false, bumpMap: bt, bumpScale: 9, roughness: 0.32, metalness: 0 });
    const mesh = new THREE.Mesh(PGEO, m); mesh.renderOrder = 7; mesh.position.z = 0.02;
    e.paint = { col, hgt, ct, bt, mesh, m, dirty: false };
  }
  return e.paint;
}
export function paintDirty(id) { const e = E[id]; if (e && e.paint) e.paint.dirty = true; }
function paintShow(e, o, a, dim) {
  const P = e.paint; if (!P) return;
  const p = e.parts[0];
  if (!o.paint) { P.mesh.visible = false; return; }
  if (P.mesh.parent !== p.g) p.g.add(P.mesh);
  P.mesh.visible = true; P.m.opacity = a; P.m.color.setScalar(dim);
  P.m.roughness = o.paintDry ? 0.78 : 0.3; P.m.bumpScale = o.paintDry ? 6 : 9; // 젖은 물감은 번들, 마르면 무광
  if (P.dirty) { P.ct.needsUpdate = true; P.bt.needsUpdate = true; P.dirty = false; }
}

// 빛의 방향(기울기·마우스로)
export function setLight(tx, ty, warm = 0) {
  if (!G.ok) return;
  light.position.set(-0.55 + tx * 1.1, 0.85 - ty * 0.7, 1.0);
  light.intensity = 0.9 + warm * 0.5; amb.intensity = 0.6 - warm * 0.05;
}

export function end() {
  if (!G.ok) return;
  const now = performance.now();
  for (const k in E) {
    const e = E[k]; if (!e.root) continue;
    if (!used.has(e)) { e.root.visible = e.pool.visible = e.shadow.visible = false; if (now - e.last > 12000) dispose(k); }
  }
  renderer.render(scene, camera);
}
function dispose(k) { // 오래 안 쓴 작품은 메모리에서 내림
  const e = E[k]; if (!e) return;
  e.parts && e.parts.forEach((p) => { p.geo.dispose(); p.box.geometry.dispose(); p.mats.forEach((m) => { ['map', 'normalMap', 'displacementMap', 'alphaMap'].forEach((s) => m[s] && m[s] !== e.map && m[s].dispose()); m.dispose(); }); });
  e.pm && Object.values(e.pm).forEach((pm) => { pm.mesh.geometry.dispose(); pm.mesh.material.dispose(); pm.shadow.material.dispose(); });
  if (e.paint) { e.paint.ct.dispose(); e.paint.bt.dispose(); e.paint.m.dispose(); }
  [e.map, e.nrm, e.hgt, e.lay, e.lin, e.pid, e.state].forEach((t) => t && t.dispose());
  if (e.root) scene.remove(e.root, e.pool, e.shadow);
  delete E[k];
}
export const _dbg = (id) => E[id]; // 시험용
