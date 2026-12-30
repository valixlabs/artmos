// ARTMOS SCREEN · 김규진 MUCH LOVED 아나모픽(착시 입체) 전광판 콘텐츠 (2026-12-30 소유자: 명동 초대형 전광판처럼 틀 밖으로 튀어나오게)
// 원리: 관람 지점(eye)에서 본 장면을 그린 뒤 LED 곡면에 되비춤 → 그 자리에서 보면 화면 안쪽이 방처럼 깊고 인형은 틀 앞으로 나와 보임.
//   LED 안에 '그려진 틀'(content frame)이 있고, 인형이 그 틀을 덮는 순간 밖으로 나온 것처럼 느껴짐.
// 조작(2026-12-30 소유자: 조작할 수 있게): 휴대폰이 들어오면 반복 장면 대신 js/screen-ml3d-live.js가 인형 자리를 정함(render의 L)
// 보기: ?view=flat(보통 가로·세로 화면, 기본) · city(모서리 곡면 전광판에 걸린 모습) · led(곡면을 편 송출용 원본)
// 녹화: window.__m3.render(초) — 시간만 넣으면 같은 그림(무작위 없음). 도는 길이 LOOP초
import * as THREE from './vendor/three.module.js';
import { TRACKS, LOOP, sample, level, beat } from './screen-ml3d-tracks.js?v=2';
import { makeLive } from './screen-ml3d-live.js?v=1';

const q = new URLSearchParams(location.search), VIEW = q.get('view') || 'flat', REC = q.has('rec');
const A = 'assets/muchloved/m/', PI = Math.PI, lerp = (a, b, k) => a + (b - a) * k, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };

const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, preserveDrawingBuffer: REC, powerPreference: 'high-performance' });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
const S = new THREE.Scene(); S.background = new THREE.Color(0x020204);
const eye = new THREE.PerspectiveCamera(40, 16 / 9, 0.5, 220);

// ── LED 모양: 바닥에서 본 길(path)과 높이. 가운데 앞면 아래가 원점 ──
const FLAT = VIEW === 'flat', B = FLAT ? { top: 0.62, side: 0.42, bot: 0.62 } : { top: 0.85, side: 0.85, bot: 1.25 }; // 그려진 틀 두께(m)
let LED, path;
function layout() {
  const w = innerWidth, h = innerHeight, asp = w / h;
  if (VIEW === 'flat') {
    const H = asp >= 1 ? 13.5 : 24, W = H * asp;
    LED = { W, H, hw: W / 2 - B.side, cx: 0, D: 13, len: W };
    path = [[-W / 2, 0], [W / 2, 0]].map((p) => new THREE.Vector2(...p));
    const dist = Math.max(W, H) * 0.98; // 가까이서 봐야 앞뒤 차이가 크게 느껴짐
    eye.aspect = asp; eye.fov = 2 * Math.atan(H / 2 / dist) * 180 / PI;
    eye.position.set(0, H / 2, dist); eye.lookAt(0, H / 2, 0);
  } else {
    const H = 13, xl = -16, xa = 6.5, r = 6.5, back = 4; path = [new THREE.Vector2(xl, 0)];
    for (let i = 1; i < 24; i++) path.push(new THREE.Vector2(lerp(xl, xa, i / 24), 0));
    for (let i = 0; i <= 28; i++) { const a = i / 28 * PI / 2; path.push(new THREE.Vector2(xa + Math.sin(a) * r, -r + Math.cos(a) * r)); }
    for (let i = 1; i <= 8; i++) path.push(new THREE.Vector2(xa + r, -r - back * i / 8));
    LED = { W: 29, H, hw: 11.2, cx: -2.2, D: 15, len: (xa - xl) + r * PI / 2 + back };
    eye.aspect = VIEW === 'city' ? asp : 16 / 9; const tall = eye.aspect < 1;
    eye.fov = tall ? 74 : 39; eye.position.set(15, -7.2, 27); eye.lookAt(tall ? 0.5 : 0.2, tall ? 3.4 : 4.3, 0);
  }
  eye.updateProjectionMatrix(); eye.updateMatrixWorld();
}
layout();
const FH = () => LED.H - B.top - B.bot; // 열린 곳 높이
const inset = (d) => path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], t = b.clone().sub(a).normalize(); return new THREE.Vector2(p.x + t.y * d, p.y - t.x * d); });
// 두 길 사이를 잇는 띠
function strip(pa, ya, pb, yb) {
  const n = pa.length, pos = [], uv = [], idx = []; let L = 0;
  for (let i = 0; i < n; i++) { if (i) L += pa[i].distanceTo(pa[i - 1]); pos.push(pa[i].x, ya, pa[i].y, pb[i].x, yb, pb[i].y); uv.push(L, 0, L, 1); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; };
const srgb = (t) => { t.colorSpace = THREE.SRGBColorSpace; return t; };

// ── 반사용 어두운 전시장 ──
{ const e = new THREE.Scene(); e.background = new THREE.Color(0x0b0c12); const p = (w, h, x, y, z, c, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  p(7, 3, 0, 8, 5, 0xffe2b8, 7); p(3, 6, -9, 2, 3, 0xffc27a, 3); p(3, 6, 9, 2, 1, 0x7fa4ff, 3); p(10, 2, 0, -5, 7, 0xff9a4a, 1.2);
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(e, 0.03).texture; pm.dispose(); }

// 위 틀에 새기는 글(진행·알림) — 화면 위에 덧씌운 글이 아니라 틀에 있어서 인형이 그 앞을 지나감
const HUD = { c: document.createElement('canvas'), last: '' }; HUD.c.width = 2560; HUD.c.height = 128; HUD.t = new THREE.CanvasTexture(HUD.c); HUD.t.anisotropy = 8;
function hud(text, dots = -1) {
  const key = text + '|' + dots; if (key === HUD.last) return; HUD.last = key;
  const draw = () => { if (HUD.last !== key) return; const x = HUD.c.getContext('2d'), w = 2560, h = 128; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '700 92px Pretendard, "Noto Sans CJK KR", "Noto Sans KR", sans-serif'; const tw = x.measureText(text).width, dw = dots >= 0 ? 8 * 78 + 50 : 0; let px = (w - tw - dw) / 2; x.fillText(text, px, h / 2 + 4); px += tw + 50; if (dots >= 0) for (let i = 0; i < 8; i++) { x.beginPath(); x.roundRect(px + i * 78, h / 2 - 11, 60, 22, 11); x.globalAlpha = i < dots ? 1 : 0.22; x.fill(); } x.globalAlpha = 1; HUD.t.needsUpdate = true; };
  draw(); document.fonts.load('700 74px Pretendard', text).then(draw).catch(() => {});
}
hud('');

// ── 방 ──
const stage = new THREE.Group(); S.add(stage); const wood = srgb(canvas(1024, 512, (x, w, h) => {
  for (let r = 0; r < 8; r++) { const y = r * h / 8, l = 26 + rnd() * 9; x.fillStyle = `hsl(${21 + rnd() * 6} 45% ${l}%)`; x.fillRect(0, y, w, h / 8); for (let k = 0; k < 60; k++) { x.strokeStyle = `rgba(${rnd() < 0.5 ? '20,8,2' : '230,160,90'},${0.04 + rnd() * 0.09})`; x.lineWidth = 0.6 + rnd() * 1.6; const yy = y + rnd() * h / 8; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + rnd() * 10 - 5, w * 0.7, yy + rnd() * 10 - 5, w, yy); x.stroke(); } x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, y, w, 2.5); x.fillRect(rnd() * w, y, 3, h / 8); }
})); wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
const M = {
  frame: new THREE.MeshPhysicalMaterial({ color: FLAT ? 0x17100c : 0xd9b27c, metalness: FLAT ? 0.7 : 0.35, roughness: FLAT ? 0.38 : 0.5, side: 2, envMapIntensity: 0.7 }), black: new THREE.MeshLambertMaterial({ color: 0x0b0605 }),
  frameIn: FLAT ? new THREE.MeshLambertMaterial({ color: 0x0d0705, side: 2 }) : new THREE.MeshPhysicalMaterial({ color: 0x8a5a2c, metalness: 0.5, roughness: 0.42, side: 2, envMapIntensity: 0.6 }),
  glow: new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.62, 0.25).multiplyScalar(3.2), side: 2 }),
  floor: new THREE.MeshStandardMaterial({ map: wood, roughness: 0.38, side: 2, envMapIntensity: 0.5 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x22130c, roughness: 0.7, side: 2 }),
  slat: new THREE.MeshStandardMaterial({ map: wood, color: 0xc89a74, roughness: 0.5 }),
  velvet: new THREE.MeshPhysicalMaterial({ color: 0x5a0d14, roughness: 0.85, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(0xc4424a), side: 2 }),
  gold: new THREE.MeshPhysicalMaterial({ color: 0xe8b04a, metalness: 1, roughness: 0.25 }), steel: new THREE.MeshPhysicalMaterial({ color: 0xe9edf5, metalness: 1, roughness: 0.14, envMapIntensity: 2 }),
};
const skyM = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uL: { value: 1 }, uA: { value: 2 }, uM: { value: new THREE.Vector3(0, 0.17, 0.205) } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 v; uniform float uT,uL,uA; uniform vec3 uM; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
  void main(){ vec2 p=(v-.5)*vec2(uA,1.); vec3 c=mix(vec3(.10,.07,.16),vec3(.010,.022,.075),smoothstep(-.4,.4,p.y));
    float ph=uT*6.28318; float cl=fb(p*3.+vec2(cos(ph),sin(ph))*.12); c+=vec3(.12,.10,.20)*smoothstep(.45,.85,cl)*.8;
    vec2 g=floor(p*120.); float s=step(.9945,h(g)); vec2 f=fract(p*120.)-.5; c+=s*exp(-dot(f,f)*26.)*(1.+.7*sin(ph*4.+h(g+3.)*40.))*vec3(1.6,1.7,2.);
    vec2 m=(p-uM.xy)*.205/uM.z; float d=length(m); float r=.205; vec3 mo=vec3(.92,.80,.60)*(.35+1.0*fb(m*9.+3.)); c=mix(c,mo*1.15,smoothstep(r+.003,r-.003,d)); c+=vec3(1.,.72,.40)*.26*exp(-max(d-r,0.)*8.);
    gl_FragColor=vec4(c*mix(.45,1.,uL),1.); }` });
const hazeM = new THREE.ShaderMaterial({ uniforms: { uL: { value: 1 }, uB: { value: 0 }, uA: { value: 1.8 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float uL,uB,uA; void main(){ vec2 p=(v-.5)*vec2(uA,1.)*max(1.,1./uA); float d=length(p); vec3 c=vec3(1.,.24,.06)*exp(-d*9.)*(.15+.45*uB)+vec3(.9,.10,.04)*exp(-d*4.5)*.022; gl_FragColor=vec4(c*mix(.35,1.,uL),1.); }' });
const rings = [];
const props = [];
function buildRoom() {
  stage.clear(); props.length = 0; const y0 = B.bot, y1 = LED.H - B.top, add = (g, m, sh = 1) => { const o = new THREE.Mesh(g, m); o.receiveShadow = !!sh; stage.add(o); return o; };
  const L = path[0].x, Rr = path[path.length - 1].x, zR = path[path.length - 1].y, D = LED.D;
  // 그려진 틀: 앞면 띠 + 안쪽으로 들어가는 면 + 빛 줄
  const p0 = path, i1 = inset(0.9), i2 = inset(1.0), i3 = inset(1.9);
  add(strip(p0, LED.H, p0, y1), M.frame); add(strip(p0, y0, p0, 0), M.frame);
  add(strip(p0, y1, i1, y1 + 0.02), M.frame); add(strip(i1, y1 + 0.02, i2, y1 + 0.02), M.glow, 0); add(strip(i2, y1, i3, y1 - 0.25), M.frameIn);
  add(strip(i1, y0 - 0.02, p0, y0), M.frame); add(strip(i2, y0 - 0.02, i1, y0 - 0.02), M.glow, 0); add(strip(i3, y0, i2, y0), M.frameIn);
  const jamb = (x, z, dx, dz, tx, tz) => { // 양옆 세로 틀
    const v = (a, b, c, d) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.computeVertexNormals(); add(g, c, d); };
    const s = B.side, e = [x + tx * s, z + tz * s]; v([x, z], e, M.frame, 1); v(e, [e[0] + dx * 0.9, e[1] + dz * 0.9], M.frame, 1); v([e[0] + dx * 0.9, e[1] + dz * 0.9], [e[0] + dx, e[1] + dz], M.glow, 0); v([e[0] + dx, e[1] + dz], [e[0] + dx * 1.9 - tx * 0.02, e[1] + dz * 1.9 - tz * 0.02], M.frameIn, 1);
  };
  const flat = VIEW === 'flat'; jamb(L, 0, 0, -1, 1, 0); if (flat) jamb(Rr, 0, 0, -1, -1, 0); else jamb(Rr, zR, -1, 0, 0, 1);
  // 평면 화면(2026-12-30 소유자: 꽉 차게 평면으로, 입체감은 주고 테두리는 살려서) — 검은 공간, 뒤로 물러나는 빛 틀, 뒤에서 번지는 빛
  if (flat) {
    const RD = 34, w = Rr - L - 2 * B.side, h = y1 - y0, cx = (L + Rr) / 2, bar = (sx, sy, x, y, z, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.42, 0.13) })); m.position.set(x, y, z); m.userData.k = k; stage.add(m); rings.push(m); }; rings.length = 0;
    for (let i = 1; i <= 7; i++) { const z = -1.9 - (RD - 4) * Math.pow(i / 7, 1.25), k = 1.5 * Math.pow(0.74, i), t = 0.07; bar(w, t, cx, y1, z, k); bar(w, t, cx, y0 + 0.02, z, k); bar(t, h, cx - w / 2, (y0 + y1) / 2, z, k); bar(t, h, cx + w / 2, (y0 + y1) / 2, z, k); }
    const f = add(new THREE.PlaneGeometry(w + 40, RD), M.black); f.rotation.x = -PI / 2; f.position.set(cx, y0, -RD / 2); const hz = add(new THREE.PlaneGeometry(RD * 3.2, RD * 3.2 * h / w), hazeM, 0); hazeM.uniforms.uA.value = w / h; hz.position.set(cx, y0 + h * 0.5, -RD);
  }
  // 바닥·천장·벽
  if (!flat) {
  const xl = L + B.side, xr = Rr - (flat ? B.side : 1.9), sh = new THREE.Shape(); i3.forEach((p, i) => (i ? sh.lineTo(p.x, -p.y) : sh.moveTo(p.x, -p.y))); sh.lineTo(Rr, D); sh.lineTo(L, D);
  const fg = new THREE.ShapeGeometry(sh); { const u = fg.attributes.uv, p = fg.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 9, p.getY(i) / 6); }
  const fl = add(fg, M.floor); fl.rotation.x = -PI / 2; fl.position.y = y0; const ce = add(fg.clone(), M.dark); ce.rotation.x = -PI / 2; ce.position.y = y1;
  const sk = add(new THREE.PlaneGeometry(Rr - L + 14, y1 - y0 + 10), skyM, 0); sk.position.set((L + Rr) / 2, (y0 + y1) / 2, -D); if (LED.W < LED.H) skyM.uniforms.uM.value.set(0, 0.2, 0.15); skyM.uniforms.uA.value = (Rr - L + 14) / (y1 - y0 + 10);
  // 옆벽: 나무 살 + 사이 빛
  const n = 7; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z = -3.2 - i * (D - 4) / n; if (s > 0 && !flat && z > zR - 0.4 && z > -7) continue; const x = s < 0 ? xl : xr, b = add(new THREE.BoxGeometry(0.75, y1 - y0, 0.8), M.slat); b.position.set(x, (y0 + y1) / 2, z); b.castShadow = true; const g = add(new THREE.BoxGeometry(0.08, y1 - y0, 0.14), M.glow, 0); g.position.set(x, (y0 + y1) / 2, z - 0.72); }
  for (let i = 0; i < 4; i++) { const z = -4 - i * (D - 4) / 4, b = add(new THREE.BoxGeometry(xr - xl, 0.5, 0.55), M.slat); b.position.set((xl + xr) / 2, y1 - 0.2, z); b.castShadow = true; const g = add(new THREE.BoxGeometry(xr - xl, 0.07, 0.1), M.glow, 0); g.position.set((xl + xr) / 2, y1 - 0.42, z - 0.4); }
  // 벨벳 커튼
  const cw = Math.min(5, LED.hw * 0.42); for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(cw, y1 - y0, 90, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) / (y1 - y0) + 0.5), k = (p.getX(i) / cw + 0.5), pull = 1 - 0.42 * Math.exp(-Math.pow((v - 0.34) / 0.2, 2)); const xx = s < 0 ? k * cw * pull : cw - (1 - k) * cw * pull; p.setX(i, xx - cw / 2); p.setZ(i, Math.sin(k * 44) * 0.24 + Math.sin(k * 17 + 1) * 0.16); } g.computeVertexNormals(); const c = add(g, M.velvet); c.castShadow = true; c.position.set(s < 0 ? xl + cw / 2 + 0.3 : (flat ? xr - cw / 2 - 0.3 : xr - cw / 2 - 0.2), (y0 + y1) / 2, flat ? -4.2 : -8.4); }
  }
  // 실패(실 감는 나무)와 단추
  const spool = (x, z, s, col) => { const g = new THREE.Group(), pr = [[0, 0], [1.3, 0], [1.3, 0.3], [0.85, 0.5], [0.8, 0.5], [0.8, 2.7], [0.85, 2.7], [1.3, 2.9], [1.3, 3.2], [0, 3.2]].map((p) => new THREE.Vector2(...p)); const a = new THREE.Mesh(new THREE.LatheGeometry(pr, 40), M.slat); const wrap = []; for (let i = 0; i <= 88; i++) wrap.push(new THREE.Vector2(1.08 + Math.abs(Math.sin(i * PI / 4)) * 0.05, 0.52 + i * 2.16 / 88)); const b = new THREE.Mesh(new THREE.LatheGeometry(wrap, 40), new THREE.MeshStandardMaterial({ color: col, roughness: 0.6 })); g.add(a, b); g.scale.setScalar(s); g.position.set(x, y0, z); g.traverse((o) => { o.castShadow = o.receiveShadow = true; }); stage.add(g); };
  if (!flat) spool(LED.cx - LED.hw * 0.62, -9.5, 1.25, 0xc9922f); if (!flat) spool(LED.cx + LED.hw * 0.55, -10, 1.0, 0x8f1d24), spool(LED.cx + LED.hw * 0.33, -11, 0.7, 0x2d4a63);
  const bs = new THREE.Shape(); bs.absarc(0, 0, 1, 0, PI * 2); for (const [a, b] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) { const h = new THREE.Path(); h.absarc(a, b, 0.12, 0, PI * 2, true); bs.holes.push(h); }
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.14, bevelEnabled: true, bevelSize: 0.09, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 40 }); bg.center();
  const cols = [0xf0e4cd, 0x8f1d24, 0x26394f, 0xd29a3a, 0x3f6b52, 0xf0e4cd, 0xa8623a, 0x26394f];
  for (let i = 0; i < 8; i++) { const o = new THREE.Mesh(bg, new THREE.MeshPhysicalMaterial({ color: cols[i], roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 })); o.castShadow = true; stage.add(o); props.push({ o, a: i / 8 * PI * 2 + 0.4, s: 0.32 + (i * 37 % 5) * 0.07, k: i }); }
  // 틀 아래 이름(오른쪽 아래는 QR 자리라 왼쪽으로)
  const lab = canvas(2048, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = '400 66px "ARTMOS Michroma", Michroma, sans-serif'; x.letterSpacing = '12px'; x.fillText('MUCH LOVED', 0, h / 2); x.letterSpacing = '3px'; x.font = '600 58px Pretendard, "Noto Sans CJK KR", "Noto Sans KR", sans-serif'; x.fillText('김규진  Kim Gyuzin', 800, h / 2); });
  const lw = Math.min(LED.hw * 1.85, FLAT ? 9.4 : 18), ink = (t) => FLAT ? new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.7, 0.36), alphaMap: t, transparent: true }) : new THREE.MeshStandardMaterial({ color: 0x2a1608, alphaMap: t, transparent: true, roughness: 0.6 }), lm = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw / 16), ink(lab)); lm.position.set(LED.cx - LED.hw * 0.95 + lw / 2, B.bot / 2, 0.02); lm.receiveShadow = true; stage.add(lm);
  const hw2 = Math.min(LED.hw * 1.9, FLAT ? 11 : 13), hm = new THREE.Mesh(new THREE.PlaneGeometry(hw2, hw2 / 20), ink(HUD.t)); hm.position.set(LED.cx, LED.H - B.top / 2, 0.02); hm.receiveShadow = true; stage.add(hm);
}

// ── 빛 ──
const spot = new THREE.SpotLight(0xffe3bd, 1, 0, 0.62, 0.6, 0); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.05; spot.shadow.radius = 5; S.add(spot, spot.target);
const moon = new THREE.DirectionalLight(0x86a6ff, 1), hemi = new THREE.HemisphereLight(0x8a7a92, 0x5a2d12, 1), under = new THREE.PointLight(0xff8a3c, 1, 0, 1.4); S.add(moon, moon.target, hemi, under); const fill = new THREE.DirectionalLight(0xffdcb4, 0), rim = new THREE.DirectionalLight(0xff5a24, 0); S.add(fill, fill.target, rim, rim.target); // 보는 사람 쪽에서 얼굴을 살짝 밝힘
function placeLights() { const h = LED.H; spot.position.set(LED.cx - 7, h * 1.35, 24); spot.target.position.set(LED.cx + 0.5, h * 0.42, -1); spot.shadow.camera.near = 6; spot.shadow.camera.far = 60; moon.position.set(LED.cx + 8, h * 1.1, -14); moon.target.position.set(LED.cx, h * 0.4, 0); fill.position.copy(eye.position); fill.target.position.set(LED.cx, h * 0.5, 0); rim.position.set(LED.cx - 13, h * 0.75, -11); rim.target.position.set(LED.cx, h * 0.45, 1); under.position.set(LED.cx, B.bot + 0.6, 2.5); }

// ── 인형: 전시와 같은 한 몸 그물 + 관절처럼 부드럽게 굽히기(셰이더) ──
const BEND = `uniform vec4 uJ; uniform vec3 uHead; uniform vec4 uLimb; uniform float uSq;
  mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);} mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);} mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
  void bend(inout vec3 p, inout vec3 n){ float y=p.y, x=p.x-uJ.z;
    float hd=smoothstep(uJ.x-.055,uJ.x+.06,y); vec3 pv=vec3(uJ.z,uJ.x,0.); mat3 H=rY(uHead.y*hd)*rX(uHead.x*hd)*rZ(uHead.z*hd);
    float arm=smoothstep(uJ.w,uJ.w+.07,abs(x))*(1.-hd)*smoothstep(uJ.y-.05,uJ.y+.06,y); vec3 av=vec3(uJ.z+sign(x)*uJ.w,uJ.x-.08,0.); mat3 Am=rX((x<0.?uLimb.z:uLimb.w)*arm);
    float lg=1.-smoothstep(uJ.y-.07,uJ.y+.03,y); float side=smoothstep(-.03,.03,x); mat3 Lm=rX(mix(uLimb.x,uLimb.y,side)*lg); vec3 lv=vec3(uJ.z,uJ.y,0.);
    p=Lm*(p-lv)+lv; n=Lm*n; p=Am*(p-av)+av; n=Am*n; p=H*(p-pv)+pv; n=H*n; float f=1./sqrt(uSq); p=vec3(p.x*f,(p.y+.5)*uSq-.5,p.z*f); }`;
const JOINT = { snow: [0.145, -0.17, 0.0, 0.19], fufu: [0.2, -0.19, 0.04, 0.2], hobby: [0.085, -0.3, -0.02, 0.2], moon: [0.14, -0.45, 0, 0.28], floopy: [0.115, -0.16, 0, 0.13], dino: [0.2, -0.05, 0, 0.09], mas: [0.2, -0.12, 0, 0.13], 'peanut-frame': [0.1, -0.2, 0, 0.2], jake: [2, -2, 0, 9] };
const dolls = {}, TL = new THREE.TextureLoader(), tex = (u, s) => new Promise((ok) => TL.load(u, (t) => { if (s) srgb(t); t.anisotropy = 8; ok(t); }, 0, () => ok(null)));
// 그물 형식은 전시(muchloved.js skin·skinGeo)와 같음: 점마다 uv + 앞 깊이·뒤 깊이·몸 가운데 깊이
const FUR_LEN = { snow: 0.008, dino: 0.006, floopy: 0.013, fufu: 0.011, mas: 0.012, jake: 0.008, 'peanut-frame': 0.009 }, FURS = [], BACKN = { snow: 1, dino: 1, fufu: 1 };
const BASEZ = { jake: 3.66 }; // JAKE 그림은 거꾸로 누워 있어 세워 줌
async function doll(id) {
  const [c, n, b, buf, f, bn] = await Promise.all([tex(A + id + '_c.webp?v=2', 1), tex(A + id + '_n.webp?v=2'), tex(A + id + '_b.webp?v=2', 1), fetch(A + id + '.bin?v=2').then((r) => r.arrayBuffer()), FUR_LEN[id] ? tex(A + id + '_f.webp?v=2') : null, BACKN[id] ? tex(A + id + '_bn.webp?v=2') : null]);
  const [nv, nt, , , W, H] = new Uint32Array(buf, 0, 6); let o = 24; const P = new Uint16Array(buf, o, nv * 2); o += nv * 4; const Z = new Int16Array(buf, o, nv * 3); o += nv * 6; const T = new Uint16Array(buf, o, nt * 3); o += nt * 6; const N = [new Int8Array(buf, o, nv * 3), new Int8Array(buf, o + nv * 3, nv * 3)];
  const U = { uJ: { value: new THREE.Vector4(...JOINT[id]) }, uHead: { value: new THREE.Vector3() }, uLimb: { value: new THREE.Vector4() }, uSq: { value: 1 }, uGlow: { value: 0 }, uBk: { value: b }, uFur: { value: f }, uLen: { value: (FUR_LEN[id] || 0) * 0.6 } }, g = new THREE.Group(); g.rotation.order = 'YXZ';
  const VB = (x) => x.replace('#include <common>', '#include <common>\nvarying vec3 vFN; varying vec3 vFP;\n' + BEND).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ vec3 _p=position; bend(_p,objectNormal); }');
  const hook = (m, back) => { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = VB(s.vertexShader).replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vFN=normal; vFP=position; vec3 _n=vec3(0.,0.,1.); bend(transformed,_n); }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow; uniform sampler2D uBk; varying vec3 vFN; varying vec3 vFP;').replace('#include <map_fragment>', '#include <map_fragment>' + (back ? '' : '\ndiffuseColor.rgb=mix(diffuseColor.rgb,texture2D(uBk,vMapUv).rgb,1.-smoothstep(.06,.42,abs(vFN.z)));')).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float fr=1.-abs(dot(normalize(vViewPosition),normal)); fr*=fr; totalEmissiveRadiance+=vec3(1.,.56,.16)*uGlow*(fr*1.5+.05); }'); }; m.customProgramCacheKey = () => 'm3b' + back; return m; };
  const lo = [9, 9], hi = [-9, -9], cz = Math.cos(BASEZ[id] || 0), sz = Math.sin(BASEZ[id] || 0);
  for (const k of [0, 1]) { const pos = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), nor = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) { const u = P[i * 2] / 65535, v = P[i * 2 + 1] / 65535; uv[i * 2] = u; uv[i * 2 + 1] = v; const x = pos[i * 3] = (u - 0.5) * W / H, y = pos[i * 3 + 1] = v - 0.5; pos[i * 3 + 2] = Z[i * 3 + k] / 65535; for (let a = 0; a < 3; a++) nor[i * 3 + a] = N[k][i * 3 + a] / 127; const q = [x * cz - y * sz, x * sz + y * cz]; for (const a of [0, 1]) { lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); } }
    let ix = T; if (k) { ix = new Uint16Array(T.length); for (let i = 0; i < T.length; i += 3) { ix[i] = T[i]; ix[i + 1] = T[i + 2]; ix[i + 2] = T[i + 1]; } }
    const at = { position: new THREE.BufferAttribute(pos, 3), uv: new THREE.BufferAttribute(uv, 2), normal: new THREE.BufferAttribute(nor, 3) }, idx = new THREE.BufferAttribute(ix, 1), geo = new THREE.BufferGeometry(); for (const a in at) geo.setAttribute(a, at[a]); geo.setIndex(idx);
    const mat = hook(new THREE.MeshPhysicalMaterial({ map: k ? b : c, normalMap: k ? bn : n, normalScale: new THREE.Vector2(0.9, 0.9), roughness: f ? 0.8 : 0.6, clearcoat: f ? 0.12 : 0.5, clearcoatRoughness: 0.3, specularIntensity: 0.5, envMapIntensity: 0.55 }), k);
    const me = new THREE.Mesh(geo, mat); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: 2 }); dm.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BEND).replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec3 _n=vec3(0.,0.,1.); bend(transformed,_n); }'); }; dm.customProgramCacheKey = () => 'm3d'; me.customDepthMaterial = dm; g.add(me);
    if (f) { // 털: 겉면을 조금씩 띄운 얇은 겹(전시 furShell을 줄인 것 — 눈·코·옷은 털 지도에서 0)
      const NM = 12, fg = new THREE.InstancedBufferGeometry(), L = new Float32Array(NM); for (let i = 0; i < NM; i++) L[i] = (i + 1) / NM; for (const a in at) fg.setAttribute(a, at[a]); fg.setIndex(idx); fg.setAttribute('aLay', new THREE.InstancedBufferAttribute(L, 1)); fg.instanceCount = NM;
      const fm = new THREE.MeshLambertMaterial({ map: k ? b : c }); fm.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = VB(s.vertexShader).replace('#include <common>', '#include <common>\nattribute float aLay; uniform float uLen; varying float vLay;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vFN=normal; vFP=position; vLay=aLay; float fl=uLen*aLay; transformed+=normal*fl; transformed.y-=fl*aLay*.75; vec3 _n=vec3(0.,0.,1.); bend(transformed,_n); }');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
          uniform sampler2D uFur,uBk; uniform float uGlow; varying vec3 vFN,vFP; varying float vLay;
          float h21(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
          float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }`).replace('#include <map_fragment>', `
          vec3 an=abs(vFN); vec2 q=an.z>.55?vFP.xy:(an.x>an.y?vFP.zy:vFP.xz); q+=3.; float cl=vn(q*26.), len=texture2D(uFur,vMapUv).r*(.55+.45*cl);
          vec2 c=q*vec2(270.,125.); c.x+=(vn(q*17.)-.5)*9.+vLay*(cl-.5)*1.6; vec2 id=floor(c),f=fract(c)-.5; float h=.35+.65*h21(id+7.), l=vLay/max(len*h,1e-3); f.x+=(h21(id)-.5)*.4;
          if(l>1.||abs(f.x)>.5*(1.05-l*.85)||abs(f.y)>.62-l*.2) discard;
          vec3 col=${k ? 'texture2D(uBk,vMapUv).rgb' : 'mix(texture2D(map,vMapUv).rgb,texture2D(uBk,vMapUv).rgb,1.-smoothstep(.06,.42,abs(vFN.z)))'}; diffuseColor.rgb*=col*mix(.8,1.2,vLay)*(.9+.2*h21(id+3.));`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.56,.16)*uGlow*.06;'); }; fm.customProgramCacheKey = () => 'm3f' + k;
      const fo = new THREE.Mesh(fg, fm); fo.frustumCulled = false; fo.receiveShadow = true; FURS.push(fo); g.add(fo); }
  }
  S.add(g); dolls[id] = { id, g, U, base: BASEZ[id] || 0, box: { foot: lo[1], top: hi[1], h: hi[1] - lo[1], w: hi[0] - lo[0], x: (lo[0] + hi[0]) / 2 } };
}

// ── 바늘과 금빛 실 ──
let thread, needle, curve; const thU = { a: { value: 0 }, b: { value: 0 } };
function buildThread() {
  if (thread) { S.remove(thread, needle); thread.geometry.dispose(); } const h = FH(), y = (k) => B.bot + k * h, X = (k) => LED.cx + k * LED.hw;
  curve = new THREE.CatmullRomCurve3([[-0.55, 0.3, -11], [-0.2, 0.62, -9], [0.35, 0.5, -8], [0.3, 0.2, -5.5], [-0.35, 0.22, -5], [-0.5, 0.6, -2], [-0.64, 0.74, 3], [-0.2, 0.84, 7], [0.35, 0.74, 8.5], [0.62, 0.4, 7], [0.5, 0.12, 3], [0.1, 0.1, -3], [-0.4, 0.28, -8.5], [-0.2, 0.55, -11], [0.25, 0.5, -10.5], [0.3, 0.28, -7.2], [-0.25, 0.3, -7.2], [-0.3, 0.48, -10], [0.3, 0.62, -10.3], [0.34, 0.45, -6.8], [0, 0.42, -6.4]].map(([a, b, c]) => new THREE.Vector3(X(a), y(b), c)), false, 'centripetal');
  const m = new THREE.MeshStandardMaterial({ color: 0xf0a63a, emissive: 0xff7a14, emissiveIntensity: 0.75, roughness: 0.4, metalness: 0.4 }); m.onBeforeCompile = (s) => { s.uniforms.uA = thU.a; s.uniforms.uB = thU.b; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; uniform float uA,uB;').replace('#include <map_fragment>', 'if(vQ.x>uB||vQ.x<uA) discard; diffuseColor.rgb*=.5+.5*sin((vQ.x*420.+vQ.y*2.)*6.28318);'); };
  thread = new THREE.Mesh(new THREE.TubeGeometry(curve, 1100, 0.085, 10), m); thread.castShadow = true; S.add(thread);
  needle = new THREE.Group(); const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 2.6], [0.05, 2.2], [0.1, 1], [0.11, 0], [0.13, -0.7]].map((p) => new THREE.Vector2(...p)), 20), M.steel), ey = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.065, 12, 28), M.steel); ey.scale.set(0.8, 2, 1); ey.position.y = -1.05; needle.add(body, ey); needle.scale.setScalar(0.95); needle.traverse((o) => { o.castShadow = true; }); S.add(needle);
}
// ── 금빛 보풀(솜 먼지) ──
const NP = 260, pg = new THREE.BufferGeometry(); { const a = new Float32Array(NP * 3), b = new Float32Array(NP * 3); for (let i = 0; i < NP * 3; i++) { a[i] = rnd(); b[i] = rnd(); } pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); pg.setAttribute('r', new THREE.BufferAttribute(b, 3)); }
const pu = { uT: { value: 0 }, uL: { value: 1 }, uB: { value: 0 }, uC: { value: new THREE.Vector4() }, uS: { value: 1000 } };
const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: pu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 r; uniform float uT,uB,uS; uniform vec4 uC; varying float k; void main(){ float n=1.+floor(r.x*2.99); float l=fract(position.y+uT*n); vec3 p=vec3(uC.x+(position.x*2.-1.)*uC.y*.96, ${'uC.z+l*uC.w'}, -9.+position.z*17.); p.x+=sin(uT*6.28318*(1.+floor(r.y*3.))+r.z*6.28)*.9; k=sin(l*3.14159)*(.35+.65*r.y); float o=uB*(.4+r.z); p+=normalize(vec3(p.x-uC.x,p.y-uC.z-uC.w*.45,3.))*o*4.; k*=1.+uB*1.6; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uS*(.05+.13*r.z*r.z)/-m.z; }`, fragmentShader: `varying float k; uniform float uL; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.)-.007; if(a<0.) discard; gl_FragColor=vec4(vec3(2.6,1.35,.42)*a*k*uL,a); }` })); pts.frustumCulled = false; S.add(pts);

// ── 거리 모습(city): 가상의 건물 ──
const C = new THREE.Scene(); C.background = new THREE.Color(0x070a16); let ledMat, cityBuilt = 0;
const ledM = () => new THREE.ShaderMaterial({ side: 2, uniforms: { m: { value: null }, vp: { value: new THREE.Matrix4() }, px: { value: 0 } }, vertexShader: `uniform mat4 vp; varying vec4 q; varying vec2 u; attribute vec3 w; void main(){ u=uv; q=vp*vec4(w,1.); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform sampler2D m; uniform float px; varying vec4 q; varying vec2 u; void main(){ vec2 s=q.xy/q.w*.5+.5; vec3 c=texture2D(m,s).rgb; gl_FragColor=vec4(c,1.); }` });
function buildCity() {
  if (cityBuilt) return; cityBuilt = 1; const g = strip(path, 0, path, LED.H); g.setAttribute('w', g.attributes.position.clone()); ledMat = ledM(); C.add(new THREE.Mesh(g, ledMat));
  const bx = (w, h, d, x, y, z, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); C.add(o); return o; }, st = new THREE.MeshStandardMaterial({ color: 0x23252b, roughness: 0.75, side: 2 }), gl = new THREE.MeshStandardMaterial({ color: 0x0c1016, roughness: 0.18, metalness: 0.6, side: 2 }), rim = new THREE.MeshStandardMaterial({ color: 0x3a3c42, roughness: 0.4, metalness: 0.7, side: 2 });
  const GY = -8.9, out = inset(-0.25), full = [...path]; C.add(new THREE.Mesh(strip(out, 0.02, out, -0.5), rim), new THREE.Mesh(strip(out, LED.H + 0.6, out, LED.H), rim), new THREE.Mesh(strip(path, LED.H + 0.6, path, LED.H + 4.4), st), new THREE.Mesh(strip(path, -0.5, path, -2.2), st), new THREE.Mesh(strip(inset(0.7), -2.2, inset(0.7), GY), gl));
  const inn = inset(0.55); for (let i = 0; i < inn.length; i += 2) bx(0.12, 6.7, 0.12, inn[i].x, -5.5, inn[i].y, rim);
  const shop = canvas(1024, 128, (x, w, h) => { const l = x.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#5a452e'); l.addColorStop(1, '#171310'); x.fillStyle = l; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,${190 + rnd() * 50},${130 + rnd() * 60},${0.08 + rnd() * 0.25})`; x.fillRect(rnd() * w, 20 + rnd() * 40, 20 + rnd() * 60, 60); } }); srgb(shop); const sg = strip(inset(1), GY, inset(1), -2.6); { const u = sg.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) / LED.len); } C.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: shop, side: 2, color: 0xffffff })));
  const roof = LED.H + 4.4; bx(23, 34, 16, -6.5, roof + 17, -13, st); // 위 탑
  const win = srgb(canvas(512, 768, (x, w, h) => { x.fillStyle = '#07090d'; x.fillRect(0, 0, w, h); for (let r = 0; r < 24; r++) for (let c = 0; c < 16; c++) { const k = rnd(); x.fillStyle = k > 0.86 ? `rgba(255,214,150,${0.3 + rnd() * 0.5})` : k > 0.8 ? 'rgba(150,180,255,.35)' : 'rgba(40,48,60,.55)'; x.fillRect(c * 32 + 5, r * 32 + 7, 22, 17); } })); const wm = new THREE.MeshBasicMaterial({ map: win, color: 0xd0d0d0 });
  const tw = new THREE.Mesh(new THREE.PlaneGeometry(22, 33), wm); tw.position.set(-6.5, roof + 17, -4.95); C.add(tw); for (const [w, h, x, z] of [[20, 46, -38, -14], [16, 34, 30, -30], [22, 60, 48, -46], [18, 30, -56, -4]]) { bx(w, h, 14, x, GY + h / 2, z - 7.2, st); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); p.position.set(x, GY + h / 2, z); C.add(p); }
  for (let i = 0; i < 6; i++) { const f = bx(0.12, 33, 0.3, -17.4 + i * 4.36, roof + 17, -4.8, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.2, 0.7) })); f.scale.y = 1; }
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(260, 120), new THREE.MeshStandardMaterial({ color: 0x16171b, roughness: 0.32, metalness: 0.2 })); gr.rotation.x = -PI / 2; gr.position.set(0, GY, 20); C.add(gr);
  // 젖은 길에 비친 전광판
  const rg = strip(path, 2 * GY, path, 2 * GY - LED.H); { const p = g.attributes.position.clone(); rg.setAttribute('w', p); } const rm = ledM(); rm.transparent = true; rm.depthTest = false; rm.fragmentShader = `uniform sampler2D m; varying vec4 q; varying vec2 u; void main(){ vec2 s=q.xy/q.w*.5+.5; vec3 c=vec3(0.); for(int i=-4;i<=4;i++) for(int j=-1;j<=1;j++) c+=texture2D(m,s+vec2(float(j)*.007,float(i)*.012)).rgb; gl_FragColor=vec4(c/27.*.42,1.); }`; rm.blending = THREE.AdditiveBlending; const rf = new THREE.Mesh(rg, rm); rf.renderOrder = 2; C.add(rf); C.userData.rm = rm;
  // 사람 그림자
  const man = canvas(64, 160, (x) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(32, 16, 11, 0, 7); x.fill(); x.beginPath(); x.roundRect(17, 28, 30, 62, 11); x.fill(); x.fillRect(19, 80, 11, 78); x.fillRect(34, 80, 11, 78); }); for (let i = 0; i < 20; i++) { const h = 1.55 + rnd() * 0.3, p = new THREE.Mesh(new THREE.PlaneGeometry(h * 0.4, h), new THREE.MeshBasicMaterial({ color: 0x050507, alphaMap: man, transparent: true, side: 2 })); p.position.set(-16 + rnd() * 36, GY + h / 2, 5 + rnd() * 14); p.renderOrder = 3; C.add(p); }
  const warm = new THREE.PointLight(0xffb070, 260, 70, 1.6); warm.position.set(6, -3, 19); C.add(warm, new THREE.HemisphereLight(0x6a7cb8, 0x4a3320, 2.6)); C.userData.warm = warm;
}
// ── led: 곡면을 편 송출용 ──
const LS = new THREE.Scene(), LC = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1); let ledFlat;
function buildLed() { const g = strip(path, 0, path, LED.H), w = g.attributes.position.clone(), p = g.attributes.position, u = g.attributes.uv; g.setAttribute('w', w); for (let i = 0; i < p.count; i++) p.setXYZ(i, u.getX(i) / LED.len, w.getY(i) / LED.H, 0); ledFlat = ledM(); LS.add(new THREE.Mesh(g, ledFlat)); }

// ── 그리기: HDR → 번짐 → 색 맞춤 ──
const RT = (w, h, s = 0) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: s }); let rt, rtC, b1, b2, b3, b4;
const FS = new THREE.Scene(), FC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), FQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); FS.add(FQ); const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const mB = new THREE.ShaderMaterial({ uniforms: { m: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } }, vertexShader: vs, fragmentShader: `uniform sampler2D m; uniform vec2 d; uniform float th; varying vec2 v; vec3 g(vec2 p){ vec3 c=min(texture2D(m,p).rgb,vec3(8.)); float l=max(c.r,max(c.g,c.b)); return th>0.?c*smoothstep(th,th*2.2,l):c; } void main(){ gl_FragColor=vec4(g(v)*.227+(g(v+d*1.385)+g(v-d*1.385))*.316+(g(v+d*3.23)+g(v-d*3.23))*.0703,1.); }` });
const mO = new THREE.ShaderMaterial({ uniforms: { m: { value: null }, a: { value: null }, b: { value: null }, vg: { value: 0 }, ex: { value: 1 } }, vertexShader: vs, fragmentShader: `uniform sampler2D m,a,b; uniform float vg,ex; varying vec2 v; vec3 ac(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } void main(){ vec3 c=texture2D(m,v).rgb+texture2D(a,v).rgb*.28+texture2D(b,v).rgb*.26; float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.06)*ex; vec2 p=v-.5; c*=1.-vg*dot(p,p)*1.5; c=ac(c*.82); gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.); }` });
const pass = (m, t) => { FQ.material = m; R.setRenderTarget(t); R.render(FS, FC); };
function post(src, ex, vg) { const w = b1.width, h = b1.height; mB.uniforms.m.value = src.texture; mB.uniforms.th.value = 1.1; mB.uniforms.d.value.set(1 / w, 0); pass(mB, b1); mB.uniforms.th.value = 0; mB.uniforms.m.value = b1.texture; mB.uniforms.d.value.set(0, 1 / h); pass(mB, b2); for (const k of [2.2, 4]) { mB.uniforms.m.value = (k < 3 ? b2 : b4).texture; mB.uniforms.d.value.set(k / w, 0); pass(mB, b3); mB.uniforms.m.value = b3.texture; mB.uniforms.d.value.set(0, k / h); pass(mB, b4); } mO.uniforms.m.value = src.texture; mO.uniforms.a.value = b2.texture; mO.uniforms.b.value = b4.texture; mO.uniforms.ex.value = ex; mO.uniforms.vg.value = vg; pass(mO, null); }
function size() {
  layout(); const dpr = REC ? 1 : Math.min(devicePixelRatio || 1, 1.75) * qK; R.setPixelRatio(dpr); R.setSize(innerWidth, innerHeight, false); const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr), cw = VIEW === 'led' ? 2560 : w, ch = VIEW === 'led' ? 1440 : h;
  for (const t of [rt, rtC, b1, b2, b3, b4]) t && t.dispose(); rt = RT(cw, ch, 4); rtC = VIEW === 'flat' ? null : RT(w, h, 4); const m = (k) => RT(Math.max(2, w >> k), Math.max(2, h >> k)); b1 = m(2); b2 = m(2); b3 = m(3); b4 = m(3); pu.uS.value = ch * 1.4 / Math.tan(eye.fov * PI / 360) * 0.5;
  buildRoom(); placeLights(); buildThread(); pu.uC.value.set(LED.cx, LED.hw, B.bot, FH()); if (VIEW === 'city') buildCity(); if (VIEW === 'led' && !ledFlat) buildLed();
}

const string = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), new THREE.MeshStandardMaterial({ color: 0xf0a63a, emissive: 0xff7a14, emissiveIntensity: 0.6 })); string.castShadow = true; S.add(string);
const up = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3();
// 움직임표(반복 장면·마지막 장면)의 값을 무대 자리로
function trackPose(id, t) {
  const k = sample(TRACKS[id], t); if (!k) return null; const h = FH(), tall = VIEW === 'flat' && LED.W < LED.H; let s = k.s * h, X = k.x, Y = k.y; if (tall) { s = k.s * LED.hw * 1.55; X = k.x * 0.98; Y = k.y * 0.62; } if (VIEW !== 'flat' && k.x > 0.6) X = lerp(0.6, k.x, 0.75);
  if (FLAT && !tall) { X *= 0.9; if (k.z < -4) s *= 1.25; }
  const leap = id === 'snow' ? ss(0.5, 4.5, k.z) : 0; if (leap) { if (tall) { Y += 0.13 * leap; s *= 1 + 0.12 * leap; } else if (FLAT) { Y -= 0.045 * leap; s *= 1 - 0.09 * leap; } else { Y -= 0.13 * leap; X += 0.2 * leap; s *= 1 + 0.12 * leap; } }
  return { ...k, x: LED.cx + X * LED.hw, y: B.bot + Y * h, s };
}
function put(d, k, bt) { // 무대 자리 → 그물. 곡면 전광판은 보는 자리 쪽으로 똑바로 나오게
  const o = ss(-3, 2, k.z), far = VIEW !== 'flat'; let s = k.s; d.g.position.set(k.x, k.y, k.z); if (far && k.z > 0) { d.g.position.z = 0; d.g.position.lerp(eye.position, k.z * 0.8 / eye.position.z); s *= 0.94; }
  d.g.rotation.set(k.rx + (far ? 0.26 * o : 0), k.ry + (far ? 0.42 * o : 0), k.rz); d.g.scale.setScalar(s * (1 + bt * 0.022)); d.U.uHead.value.set(k.hx, k.hy, k.hz); d.U.uLimb.value.set(k.l, k.r, k.al, k.ar); d.U.uSq.value = k.q; d.U.uLen.value = (FUR_LEN[d.id] || 0) * 0.6 * Math.min(1, 6 / s); // 가까이 커져도 털 길이는 그대로
  d.U.uGlow.value = k.g + bt * 0.42;
}
// 인형 사이 금빛 실(한 땀씩)
const NS = 22, stitch = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.075, 0.26, 4, 8), new THREE.MeshStandardMaterial({ color: 0xf0a63a, emissive: 0xff7a14, emissiveIntensity: 1.1, roughness: 0.35, metalness: 0.4 }), 8 * NS); stitch.castShadow = true; stitch.frustumCulled = false; S.add(stitch);
const mt = new THREE.Matrix4(), qt = new THREE.Quaternion(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
function drawLinks(links, now) {
  let n = 0; for (const l of links) { const a = dolls[l.a].g, b = dolls[l.b].g; v1.copy(a.position); v3.copy(b.position); v1.z += a.scale.y * 0.17; v3.z += b.scale.y * 0.17; v2.copy(v1).add(v3).multiplyScalar(0.5); v2.y -= 0.8 + v1.distanceTo(v3) * 0.12; v2.z += 0.8; const grow = cl((now - l.at) / 0.7);
    for (let i = 0; i < NS; i++) { const t = (i + 0.5) / NS; if (t > grow) break; const u = 1 - t; v4.set(u * u * v1.x + 2 * u * t * v2.x + t * t * v3.x, u * u * v1.y + 2 * u * t * v2.y + t * t * v3.y + Math.sin(now * 2 + t * 6 + l.at) * 0.06, u * u * v1.z + 2 * u * t * v2.z + t * t * v3.z); const g = new THREE.Vector3().copy(v2).sub(v1).multiplyScalar(u).addScaledVector(v3.clone().sub(v2), t).normalize(); mt.compose(v4, qt.setFromUnitVectors(up, g), one); stitch.setMatrixAt(n++, mt); } }
  stitch.count = n; stitch.instanceMatrix.needsUpdate = true;
}
// 가슴에서 화면 밖 양쪽으로 쏟아지는 글자 빛줄기(뛰어오를 때) — 진짜 원근이라 앞으로 올수록 커지며 테두리를 덮음
const wordT = canvas(2048, 256, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 214px "Arial Black", "Noto Sans KR", "Noto Sans CJK KR", Pretendard, sans-serif'; x.textBaseline = 'middle'; const m = x.measureText('MUCH LOVED').width; x.save(); x.scale((w - 170) / m, 1); x.fillText('MUCH LOVED', 0, h / 2 + 12); x.restore(); x.fillStyle = '#000'; }); wordT.wrapS = THREE.RepeatWrapping;
const beams = []; function beam(i) {
  if (beams[i]) return beams[i]; const o = [-1, 1].map((sd) => { const n = 60, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const uv = new Float32Array(n * 4), ix = []; for (let k = 0; k < n; k++) { uv.set([k / (n - 1), 0, k / (n - 1), 1], k * 4); if (k) { const a = k * 2; ix.push(a - 2, a, a - 1, a - 1, a, a + 1); } } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: 2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: wordT }, uK: { value: 0 }, uT: { value: 0 }, uS: { value: sd }, uR: { value: 3 } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float uK,uT,uS,uR; void main(){ float x=(v.x*uR-uT)*uS; vec2 p=vec2(x,v.y); vec2 gx=dFdx(vec2(v.x*uR*uS,v.y)),gy=dFdy(vec2(v.x*uR*uS,v.y)); float a=textureGrad(t,p,gx,gy).r; float g=0.; for(int i=-2;i<=2;i++) for(int j=-1;j<=1;j++) g+=textureGrad(t,p+vec2(float(i)*.012,float(j)*.09),gx*6.,gy*6.).r; g/=15.; float e=smoothstep(0.,.10,v.x)*step(v.x,uK)*smoothstep(0.,.12,uK-v.x+.02); float core=exp(-pow((v.y-.5)*9.,2.))*exp(-v.x*9.); gl_FragColor=vec4((vec3(2.5,1.35,.8)*a+vec3(2.6,.26,.05)*g*1.25)*e+vec3(5.,2.2,.8)*core*step(.001,uK),1.); }` })); m.frustumCulled = false; m.renderOrder = 5; S.add(m); return m; }); return (beams[i] = o);
}
const p0b = new THREE.Vector3(), p1b = new THREE.Vector3(), dirb = new THREE.Vector3(), sideb = new THREE.Vector3(), midb = new THREE.Vector3();
function drawBeams(list) { // list: [{ d: 인형, k: 0~1 나온 정도, t: 초 }]
  list.forEach((q, i) => { const tall = LED.W < LED.H; beam(i).forEach((m, si) => { const sd = si ? 1 : -1; m.visible = q.k > 0.01; if (!m.visible) return; const sc = q.d.g.scale.y; p0b.copy(q.d.g.position); p0b.y -= sc * 0.05; p0b.z += sc * 0.27; p1b.set(LED.cx + sd * LED.hw * (tall ? 0.6 : 0.5), LED.H * 0.5 - LED.H * (tall ? 0.2 : 0.27), eye.position.z * 0.97);
      const pos = m.geometry.attributes.position, n = 60; dirb.copy(p1b).sub(p0b); for (let k = 0; k < n; k++) { const t = k / (n - 1); midb.copy(p0b).addScaledVector(dirb, t); sideb.copy(eye.position).sub(midb).cross(dirb).normalize().multiplyScalar((si ? 1 : -1) * lerp(0.12, tall ? 1.7 : 2.1, t)); if (sideb.y < 0) sideb.negate(); pos.setXYZ(k * 2, midb.x - sideb.x, midb.y - sideb.y, midb.z - sideb.z); pos.setXYZ(k * 2 + 1, midb.x + sideb.x, midb.y + sideb.y, midb.z + sideb.z); } pos.needsUpdate = true;
      const u = m.material.uniforms; u.uK.value = q.k; u.uT.value = q.t * 0.55; u.uR.value = tall ? 2.6 : 3.2; }); });
  for (let i = list.length; i < beams.length; i++) beams[i].forEach((m) => { m.visible = false; });
}
// 머리 위 이름
const tags = {}; function tag(id, text) {
  if (tags[id] && tags[id].text === text) return; if (tags[id]) { S.remove(tags[id].o); tags[id].o.material.map.dispose(); tags[id].o.material.dispose(); delete tags[id]; } if (!text) return;
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const t = srgb(new THREE.CanvasTexture(c)), draw = () => { const x = c.getContext('2d'); x.clearRect(0, 0, 512, 96); let f = 52; do { x.font = `700 ${f}px Pretendard, "Noto Sans CJK KR", "Noto Sans KR", sans-serif`; f -= 4; } while (x.measureText(text).width > 440 && f > 20); const w = x.measureText(text).width + 52; x.fillStyle = 'rgba(20,10,4,.72)'; x.beginPath(); x.roundRect(256 - w / 2, 8, w, 80, 40); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 51); t.needsUpdate = true; };
  draw(); document.fonts.load('700 52px Pretendard', text).then(draw).catch(() => {}); const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false })); o.renderOrder = 9; S.add(o); tags[id] = { text, o };
}
// L이 없으면 반복 장면(t초), 있으면 휴대폰으로 움직이는 장면
function render(t, L) {
  t = ((t % LOOP) + LOOP) % LOOP; const u = t / LOOP, lv = L ? L.lv : level(t), bt = L ? L.beat : beat(t), h = FH(), tall = VIEW === 'flat' && LED.W < LED.H;
  spot.intensity = lerp(0.12, 3.3, lv) * (1 + bt * 0.12); moon.intensity = lerp(1.1, 1.7, lv); hemi.intensity = lerp(0.12, 0.55, lv); under.intensity = lerp(2, 7, lv) * (1 + bt * 0.5); M.glow.color.setRGB(1, 0.62, 0.25).multiplyScalar(lerp(0.7, 2.3, lv) * (1 + bt * 0.35)); fill.intensity = (FLAT ? 1.0 : 1.25) * lv; M.frame.envMapIntensity = lerp(0.25, 0.75, lv);
  skyM.uniforms.uT.value = u; skyM.uniforms.uL.value = lv; pu.uT.value = u; pu.uL.value = lerp(0.55, 1, lv); pu.uB.value = bt;
  for (const id in dolls) { const d = dolls[id], k = L ? L.pose[id] : trackPose(id, t); d.g.visible = !!k; if (k) put(d, k, bt); const T = tags[id]; if (T) { T.o.visible = !!(L && k && L.names && k.z < 2); if (T.o.visible) { const sc = VIEW === 'city' ? 4.6 : tall ? 3.4 : 3; T.o.position.copy(d.g.position); T.o.position.y += (d.box.top + 0.05) * d.g.scale.y * Math.cos(k.rx) + 0.55; T.o.position.y = Math.min(T.o.position.y, LED.H - 0.5); T.o.position.y = Math.min(T.o.position.y + (Object.keys(dolls).indexOf(id) % 2) * 0.6, LED.H - 0.5); T.o.position.z += 0.5; T.o.scale.set(sc, sc * 96 / 512, 1); } } }
  stitch.visible = !!(L && L.links.length); if (stitch.visible) drawLinks(L.links, L.now);
  if (FLAT) { // 평면: 뒤에서 윤곽을 살리는 빛, 앞은 조금 어둡게 → 검은 공간에서 도드라짐
    spot.intensity *= 0.95; hemi.intensity *= 0.45; moon.intensity = lerp(1.6, 5, lv); rim.intensity = lerp(1.4, 6.5, lv) * (1 + bt * 0.5); hazeM.uniforms.uL.value = lv; hazeM.uniforms.uB.value = bt; const run = L ? L.now : t; rings.forEach((m, i) => { const r = i >> 2; m.material.color.setRGB(1, 0.42, 0.13).multiplyScalar(m.userData.k * lerp(0.35, 1.25, lv) * (0.75 + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(run * Math.PI * 2 / 5 + r * 0.8), 3)) * (1 + bt)); });
    const bs = L ? L.beams : t > 7.15 && t < 10.3 ? [{ id: 'snow', k: ss(7.15, 7.75, t) * (1 - ss(9.75, 10.25, t)), t }] : []; drawBeams(bs.map((b) => ({ ...b, d: dolls[b.id] })));
  }
  // 바늘: 1~8초에 한 바퀴 돌고 실은 뒤따라 사라짐
  const nb = ss(0.6, 1.4, t) * 0.02 + cl((t - 0.8) / 6.0) * 0.98, na = cl((t - 3.1) / 5.4); thU.b.value = nb; thU.a.value = na; needle.visible = !L && t > 0.8 && nb < 0.995; thread.visible = !L && na < 1 && t > 0.7; if (needle.visible) { const p = curve.getPointAt(cl(nb)), g = curve.getTangentAt(cl(nb)); needle.quaternion.setFromUnitVectors(up, g); needle.position.copy(p).addScaledVector(g, 1.35); }
  { const d = dolls.dino, on = d.g.visible && (L ? L.hang > 0.02 : t < 19); string.visible = on; if (on) { d.g.updateMatrixWorld(); v1.set(0, 0.36, 0).applyMatrix4(d.g.matrixWorld); const top = LED.H + 1; string.position.set(v1.x, (v1.y + top) / 2, v1.z); string.scale.set(1, top - v1.y, 1); } }
  for (const p of props) { const a = p.a + u * PI * 2 * (p.k % 2 ? 1 : -1), near = p.k % 3 === 0, sd2 = p.k % 2 ? 1 : -1; // 앞 단추 셋은 틀 모서리 위에만(얼굴을 가리지 않게), 나머지는 방 안쪽
    if (near) p.o.position.set(LED.cx + [-0.93, 0.9, -0.5][p.k / 3] * LED.hw + Math.sin(a) * 0.5, B.bot + h * ([0.86, 0.1, 0.97][p.k / 3] + Math.cos(a) * 0.035), 2.4 + Math.sin(a) * 0.8);
    else p.o.position.set(LED.cx + sd2 * LED.hw * (0.4 + 0.05 * p.k) + Math.sin(a) * 1.2, B.bot + h * (0.5 + 0.05 * p.k + 0.12 * Math.cos(a)), -9 - (p.k % 3));
    p.o.scale.setScalar(p.s * (near ? 1.25 : 1.5)); p.o.rotation.set(Math.sin(a) * 0.7, Math.cos(a) * 0.8 + a, p.k); }
  R.setRenderTarget(rt); R.render(S, eye);
  if (VIEW === 'flat') return post(rt, 1, 0.25);
  const vp = v1 && new THREE.Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
  if (VIEW === 'city') { for (const m of [ledMat, C.userData.rm]) { m.uniforms.m.value = rt.texture; m.uniforms.vp.value.copy(vp); } C.userData.warm.intensity = lerp(260, 1300, lv); R.setRenderTarget(rtC); R.render(C, eye); return post(rtC, 1.3, 0.4); }
  ledFlat.uniforms.m.value = rt.texture; ledFlat.uniforms.vp.value.copy(vp); R.setRenderTarget(rtC); R.render(LS, LC); post(rtC, 1, 0);
}

// 느린 컴퓨터: 해상도 → 털 → 그림자 순서로 낮춤
let qAcc = 0, qN = 0, qStep = 0, qK = 1; function pace(dt) { if (dt > 0.25) return; qAcc += dt; if (++qN < 60) return; const ms = qAcc / qN * 1000; qAcc = qN = 0; if (ms < 26 || qStep > 3) return; qStep++; if (qStep < 3) { qK *= 0.78; size(); } else if (qStep === 3) FURS.forEach((o) => { o.visible = false; }); else { spot.castShadow = false; } }

(async () => {
  try { await Promise.all([document.fonts.load('60px "ARTMOS Michroma"'), document.fonts.load('600 58px Pretendard', '김규진')]); } catch { /* 글꼴이 늦으면 기본 글꼴로 */ }
  size(); await Promise.all(Object.keys(TRACKS).map(doll)); let tm; addEventListener('resize', () => { clearTimeout(tm); tm = setTimeout(size, 150); });
  const live = REC && !q.has('live') ? null : makeLive({ dolls, hud, tag, trackPose, stage: () => ({ hw: LED.hw, cx: LED.cx, y0: B.bot, h: FH(), D: LED.D, tall: VIEW === 'flat' && LED.W < LED.H, flat: VIEW === 'flat' }) });
  const both = (t, dt) => { const L = live && live.step(dt); render(t, L); }; // L이 null이면 반복 장면
  window.__m3 = { render, both, live, LOOP, R, S, dolls }; document.body.classList.add('ready'); if (REC) return;
  const t0 = performance.now(), off = Number(q.get('t')) || 0; let last = t0; const loop = (n) => { requestAnimationFrame(loop); if (document.hidden) { last = n; return; } const dt = (n - last) / 1000; last = n; pace(dt); both((n - t0) / 1000 + off, Math.min(0.05, dt)); }; requestAnimationFrame(loop);
})();
