// c009 자연선택 — '주머니 속 개구리' (2026-12-28 소유자: 작가의 어린 시절 이야기를 중심으로 전시 재구성).
// 아이 눈높이의 커다란 풀숲(바람·손길에 휘는 풀, 열리는 꽃, 연못), 개구리, 합성 소리. 음원·사진 없이 모두 코드.
// coexist.js가 makePond·makeFrog·bladeField·frogSound를 불러 씀.
import * as THREE from './vendor/three.module.js';
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- 풀: 한 재질로 모든 장이 같이 씀 ---------- */
const BLADE_V = `
attribute vec3 aC;attribute vec4 aD;   // aD = 위상, 휘는 정도, 앞 커튼(0~1), 자라는 순서
uniform float uT,uOpen,uTilt,uGrow,uCx;uniform vec4 uTouch;
varying vec3 vC;varying float vY,vX,vF;
void main(){
  vY=position.y;vX=position.x;vC=aC;
  float g=smoothstep(aD.w*.8,aD.w*.8+.2,uGrow);
  vec3 p=position;p.y*=g;p.x*=(.3+.7*g);
  vec4 b=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);
  float H=length(instanceMatrix[1].xyz)*g,y=position.y,k=y*y*H;
  float gust=sin(uT*.55+b.x*.35-b.z*.2)*.5+.5;
  w.x+=(sin(uT*1.25+b.x*.8+aD.x)*(.05+.13*gust)+uTilt*.22+aD.y*.35)*k;
  w.z+=(cos(uT*1.05+b.z*.7+aD.x*1.7)*(.04+.08*gust)+abs(aD.y)*.12)*k;
  float s=b.x<uCx?-1.:1.;                                   // 헤친 만큼 양옆으로 눕는 앞 풀
  w.x+=s*uOpen*aD.z*(1.5*y+.9*y*y)*(.55+.25*H);w.y-=uOpen*aD.z*y*y*H*.28;
  vec2 d=w.xz-uTouch.xz;float q=exp(-dot(d,d)*1.4)*uTouch.w*y; // 손끝에 밀리는 풀
  w.xz+=(length(d)>.001?normalize(d):vec2(0.))*q*.55;w.y-=q*.25;
  vec4 mv=viewMatrix*w;vF=-mv.z;gl_Position=projectionMatrix*mv;}`;
const BLADE_F = `
precision highp float;varying vec3 vC;varying float vY,vX,vF;
uniform float uWonder,uFd;uniform vec3 uFog;
void main(){
  float rib=1.-smoothstep(.0,.16,abs(vX)*2.);
  vec3 c=vC*(.22+1.05*pow(vY,.8));c+=vC*rib*.22;c+=vec3(1.,.95,.5)*pow(vY,5.)*.1; // 끝으로 갈수록 빛이 비쳐 보임
  float l=dot(c,vec3(.3,.6,.1));
  vec3 n=l*vec3(.30,.44,.50)*.55;                          // 아직 무서운 풀숲: 어둡고 푸르스름
  c=mix(n,c*.86,uWonder);
  float f=1.-exp(-uFd*uFd*vF*vF);
  gl_FragColor=vec4(mix(c,uFog,f),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function bladeMat() {
  return new THREE.ShaderMaterial({ vertexShader: BLADE_V, fragmentShader: BLADE_F, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uOpen: { value: 0 }, uTilt: { value: 0 }, uGrow: { value: 1 }, uCx: { value: 0 }, uTouch: { value: new THREE.Vector4(0, 0, 0, 0) },
      uWonder: { value: 0 }, uFd: { value: 0.05 }, uFog: { value: new THREE.Color() } } });
}
function bladeGeo(seg = 7) {
  const P = [], I = [];
  for (let i = 0; i <= seg; i++) { const y = i / seg, w = 0.5 * Math.pow(1 - y, 0.62) * (0.38 + 0.94 * Math.sin(Math.min(1, y * 1.5) * Math.PI * 0.75)); P.push(-w, y, 0, 0, y, w * 0.35, w, y, 0); }
  for (let i = 0; i < seg; i++) { const a = i * 3, b = a + 3; I.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
const GREENS = [0x3f9e2a, 0x63bf2e, 0x9bd13a, 0x1f8f4e, 0xc7d93c, 0x17a07a, 0x2f7d2a];
// list: [{x,z,h,w,front}] — 한 번에 그리는 풀밭
export function bladeField(list, mat) {
  const g = bladeGeo(), n = list.length, m = new THREE.InstancedMesh(g, mat, n), o = new THREE.Object3D();
  const C = new Float32Array(n * 3), D = new Float32Array(n * 4), c = new THREE.Color();
  list.forEach((b, i) => {
    o.position.set(b.x, b.y || 0, b.z); o.rotation.set(0, b.ry !== undefined ? b.ry : rnd(-0.9, 0.9), 0); o.scale.set(b.w, b.h, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    c.set(b.c || GREENS[(Math.random() * GREENS.length) | 0]).offsetHSL(rnd(-0.015, 0.015), 0, rnd(-0.05, 0.05));
    C.set([c.r, c.g, c.b], i * 3); D.set([rnd(0, 6.28), rnd(-1, 1) * (b.bend === undefined ? 1 : b.bend), b.front || 0, Math.random()], i * 4);
  });
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(C, 3)); g.setAttribute('aD', new THREE.InstancedBufferAttribute(D, 4));
  m.frustumCulled = false; return m;
}

/* ---------- 개구리 ---------- */
export function makeFrog() {
  const G = new THREE.Group(), body = new THREE.Group(); G.add(body);
  const green = new THREE.Color(0x4fbf22), deep = new THREE.Color(0x1f6b1c), gold = new THREE.Color(0xe6cf4a), belly = new THREE.Color(0xf1ecc4);
  const skin = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.16, envMapIntensity: 1.1, emissive: 0x16300a, emissiveIntensity: 0.55 });
  const spots = []; for (let i = 0; i < 16; i++) spots.push([rnd(-0.34, 0.34), rnd(-0.5, 0.3), rnd(0.035, 0.085)]);
  const paint = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(c, p.getX(i), p.getY(i), p.getZ(i)); a.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  // 몸통 + 머리: 공을 눌러 등은 봉긋, 앞은 넓적하게
  const bg = new THREE.SphereGeometry(1, 72, 48), bp = bg.attributes.position;
  for (let i = 0; i < bp.count; i++) {
    let x = bp.getX(i), y = bp.getY(i), z = bp.getZ(i); const f = z; // 앞(+z) 머리
    const wide = 0.46 * (1 - 0.12 * f * f + 0.05 * f), up = y > 0 ? 0.33 + 0.09 * (1 - Math.abs(f + 0.25)) : 0.26;
    x *= wide; y = y * up * (f > 0.35 ? 1 - 0.32 * (f - 0.35) : 1) + 0.05 * Math.max(0, f) - 0.07 * Math.max(0, -f) * (1 - Math.abs(y)); z *= 0.62; bp.setXYZ(i, x, y, z);
  }
  bg.computeVertexNormals();
  paint(bg, (c, x, y, z) => {
    c.copy(green).lerp(deep, clamp(0.35 - y * 1.6 + 0.25 * Math.sin(z * 9 + x * 5), 0, 0.55));
    for (const s of spots) { const d = Math.hypot(x - s[0], z - s[1]); if (y > 0.04 && d < s[2]) c.lerp(deep, 0.85); else if (y > 0.04 && d < s[2] * 1.35) c.lerp(gold, 0.35); }
    const st = Math.abs(Math.abs(x) - (0.25 - 0.06 * z)); if (y > 0.02 && z < 0.2 && st < 0.022) c.lerp(gold, 0.9); // 등 옆 금빛 줄
    if (y < -0.02) c.lerp(belly, clamp((-y - 0.02) * 14, 0, 1));
  });
  const bm = new THREE.Mesh(bg, skin); body.add(bm);
  const cream = new THREE.MeshPhysicalMaterial({ color: 0xf0eabf, roughness: 0.4, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const throat = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 18), cream); throat.position.set(0, -0.14, 0.36); throat.scale.set(1.25, 0.6, 0.85); body.add(throat);
  const mouthPts = []; for (let i = 0; i <= 28; i++) { const a = -1.12 + 2.24 * i / 28; mouthPts.push(V(Math.sin(a) * 0.415, -0.012 + 0.035 * Math.pow(Math.abs(a) / 1.12, 2), 0.02 + Math.cos(a) * 0.595)); }
  body.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mouthPts), 60, 0.0085, 6), new THREE.MeshStandardMaterial({ color: 0x17330f, roughness: 0.6 })));
  const dotM = new THREE.MeshStandardMaterial({ color: 0x10240b }); [-1, 1].forEach(s => { const n = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), dotM); n.position.set(s * 0.07, 0.115, 0.572); body.add(n); });
  // 눈
  const irisTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d9a21d'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) { const a = rnd(0, 6.28), r0 = rnd(20, 60), r1 = r0 + rnd(20, 70); g.strokeStyle = `rgba(${rnd(80, 255) | 0},${rnd(50, 200) | 0},20,.5)`; g.lineWidth = rnd(0.6, 2); g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); g.stroke(); }
    g.fillStyle = '#050403'; g.beginPath(); g.ellipse(128, 128, 78, 60, 0, 0, 7); g.fill(); g.strokeStyle = '#ffe58a'; g.lineWidth = 4; g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const eyes = [], lids = [];
  [-1, 1].forEach(s => {
    const e = new THREE.Group(); e.position.set(s * 0.225, 0.25, 0.31); e.rotation.set(-0.3, s * 0.4, 0); e.scale.setScalar(1.12); body.add(e);
    const sock = new THREE.Mesh(paint(new THREE.SphereGeometry(0.142, 28, 20), (c, x, y) => c.copy(green).lerp(deep, 0.15 + (y < 0 ? 0.2 : 0))), skin); sock.position.z = -0.035; e.add(sock);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.122, 32, 24), new THREE.MeshPhysicalMaterial({ color: 0x3a2a08, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 })); e.add(ball);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.1235, 32, 16, 0, Math.PI * 2, 0, 1.0), new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.4, emissive: 0x6a4500, emissiveIntensity: 0.35 }));
    const uv = ir.geometry.attributes.uv, ip = ir.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + ip.getX(i) / 0.1235 * 0.58, 0.5 - ip.getZ(i) / 0.1235 * 0.58); ir.rotation.x = Math.PI / 2; e.add(ir);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.023, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(0.035, 0.05, 0.108); e.add(hl);
    const lid = new THREE.Mesh(paint(new THREE.SphereGeometry(0.133, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), c => c.copy(green).lerp(deep, 0.12)), skin); lid.rotation.x = -1.2; e.add(lid);
    eyes.push(e); lids.push(lid);
  });
  // 다리
  const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), g = new THREE.CapsuleGeometry(1, 1, 6, 14); const p = g.attributes.position, L = d.length();
    for (let i = 0; i < p.count; i++) { const t = clamp((p.getY(i) + 0.5), 0, 1), r = r0 + (r1 - r0) * t; const cap = p.getY(i) > 0.5 ? (p.getY(i) - 0.5) * r1 : p.getY(i) < -0.5 ? (p.getY(i) + 0.5) * r0 : 0; p.setXYZ(i, p.getX(i) * r, t * L + cap, p.getZ(i) * r); }
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); g.computeVertexNormals();
    return new THREE.Mesh(paint(g, (c, x, y, z) => { c.copy(green).lerp(deep, 0.25 + 0.35 * (Math.sin((x + z) * 26) > 0.55 ? 1 : 0)); }), skin); };
  const toeM = new THREE.MeshPhysicalMaterial({ color: 0x9fcf4a, roughness: 0.4, clearcoat: 0.8 });
  const foot = (at, yaw, n, L, par) => { for (let k = 0; k < n; k++) { const a = yaw + (k - (n - 1) / 2) * 0.42, e = at.clone().add(V(Math.sin(a) * L, -0.012, Math.cos(a) * L)); par.add(limb(at, e, 0.02, 0.011)); const t = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), toeM); t.position.copy(e); t.scale.y = 0.6; par.add(t); } };
  const hind = [];
  [-1, 1].forEach(s => {
    const h = new THREE.Group(); h.position.set(s * 0.3, -0.02, -0.34); body.add(h);
    const knee = V(s * 0.3, 0.1, 0.34), ank = V(s * 0.2, -0.2, -0.12), toe = V(s * 0.3, -0.24, 0.16);
    h.add(limb(V(0, 0, 0), knee, 0.135, 0.08), limb(knee, ank, 0.075, 0.042), limb(ank, toe, 0.036, 0.024)); foot(toe, s * 0.45, 5, 0.17, h); hind.push(h);
    const f = new THREE.Group(); f.position.set(s * 0.32, -0.07, 0.26); body.add(f);
    const el = V(s * 0.13, -0.06, -0.03), wr = V(s * 0.1, -0.19, 0.12); f.add(limb(V(0, 0, 0), el, 0.07, 0.048), limb(el, wr, 0.045, 0.03)); foot(wr, s * 0.35, 4, 0.1, f);
  });
  G.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  let blink = 0, nextB = 2, puff = 0;
  return { group: G, body,
    croak() { puff = 1; },
    // air: 0 앉음 ~ 1 뛰는 중, scare: 눈을 크게
    update(t, dt, { air = 0, held = 0 } = {}) {
      if (t > nextB) { blink = 1; nextB = t + rnd(2, 5); } blink = Math.max(0, blink - dt * 5); puff = Math.max(0, puff - dt * 1.7);
      const br = Math.sin(t * 7) * 0.5 + 0.5, pf = Math.sin(Math.min(1, puff) * Math.PI);
      throat.scale.set(1.25 + pf * 0.5, 0.6 + br * 0.06 + pf * 0.75, 0.85 + br * 0.05 + pf * 0.5); bm.scale.set(1 + br * 0.008, 1 + br * 0.012, 1);
      lids.forEach(l => { l.rotation.x = -1.2 + Math.sin(blink * Math.PI) * 1.95; });
      hind.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.x = -air * 1.25 + held * Math.sin(t * 9 + i * 3) * 0.28; h.rotation.y = s * air * -0.35; h.scale.z = 1 + air * 0.55; });
      body.rotation.x = -air * 0.35; body.rotation.z = held * Math.sin(t * 7.3) * 0.09;
    } };
}

/* ---------- 연못과 풀숲 ---------- */
export function makePond(C, { soft, mobile }) {
  const G = new THREE.Group(); G.position.copy(C);
  // 흙: 가장자리로 갈수록 어둠에 섞임
  const gc = document.createElement('canvas'); gc.width = gc.height = 512; const g = gc.getContext('2d'); g.fillStyle = '#2a2413'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { const c = [`rgba(70,58,28,.5)`, `rgba(34,60,22,.5)`, `rgba(18,16,8,.6)`, `rgba(110,120,40,.35)`][i % 4]; g.fillStyle = c; g.beginPath(); g.ellipse(rnd(0, 512), rnd(0, 512), rnd(1, 7), rnd(1, 3), rnd(0, 3), 0, 7); g.fill(); }
  const gt = new THREE.CanvasTexture(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(7, 7); gt.colorSpace = THREE.SRGBColorSpace;
  const am = document.createElement('canvas'); am.width = am.height = 256; const ag = am.getContext('2d'), gr = ag.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); ag.fillStyle = gr; ag.fillRect(0, 0, 256, 256);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(16, 48), new THREE.MeshStandardMaterial({ map: gt, alphaMap: new THREE.CanvasTexture(am), transparent: true, roughness: 1, color: 0x8c8c80 })); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.012; soil.receiveShadow = true; G.add(soil);
  // 물: 하늘빛이 비치고 고리가 퍼짐
  const wm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uWonder: { value: 0 }, uR: { value: [new THREE.Vector3(0, 0, -99), new THREE.Vector3(0, 0, -99), new THREE.Vector3(0, 0, -99)] } },
    vertexShader: 'varying vec2 vP;varying vec3 vW;void main(){vP=position.xy;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `precision highp float;varying vec2 vP;varying vec3 vW;uniform float uT,uWonder;uniform vec3 uR[3];
    void main(){vec2 p=vP;float r=length(p*vec2(.62,1.));float e=1.-smoothstep(2.35,2.75,r+.12*sin(atan(p.y,p.x)*5.)+.07*sin(atan(p.y,p.x)*11.));
      float h=sin(p.x*5.+uT*1.3+sin(p.y*3.+uT))*.5+sin(p.y*7.-uT*1.1+p.x*2.)*.35;
      for(int i=0;i<3;i++){float d=length(p-uR[i].xy),a=uT-uR[i].z;if(a<4.)h+=sin(d*16.-a*9.)*exp(-abs(d-a*.75)*3.5)*exp(-a*.9)*3.2;}
      vec3 v=normalize(cameraPosition-vW);float fr=pow(1.-max(0.,v.y),3.);
      vec3 deep=mix(vec3(.012,.03,.036),vec3(.01,.16,.15),uWonder),skyc=mix(vec3(.05,.09,.1),vec3(.42,.86,.72),uWonder);
      vec3 c=mix(deep,skyc,clamp(fr*.75+h*.13,0.,1.));c+=vec3(1.,.95,.7)*smoothstep(1.05,1.5,h)*(.12+.7*uWonder);
      gl_FragColor=vec4(c,e*.94);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), wm); water.rotation.x = -Math.PI / 2; water.position.set(0, 0.03, -0.7); water.renderOrder = 1; G.add(water);
  let ri = 0; const ripple = (x, z) => { wm.uniforms.uR.value[ri].set(x, -(z + 0.7), wm.uniforms.uT.value); ri = (ri + 1) % 3; };
  // 연잎
  const pads = []; const padMat = new THREE.MeshPhysicalMaterial({ color: 0x3f8f2f, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, side: THREE.DoubleSide });
  const padGeo = r => { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, r, 0.22, Math.PI * 2 - 0.22, false); s.lineTo(0, 0); const q = new THREE.ShapeGeometry(s, 48); const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)) / r; p.setZ(i, d * d * 0.05); } q.computeVertexNormals(); q.rotateX(-Math.PI / 2); return q; };
  [[0, 0.55, 0.52], [-0.76, -0.45, 0.42], [0.78, -0.6, 0.44], [2.4, -1.5, 0.42], [-2.5, -1.4, 0.5], [0.1, -2.2, 0.4], [-1.9, 0.5, 0.3]].forEach(([x, z, r], i) => {
    const m = new THREE.Mesh(padGeo(r), padMat.clone()); m.material.color.offsetHSL(rnd(-0.02, 0.03), 0, rnd(-0.03, 0.05)); m.position.set(x, 0.06, z); m.rotation.y = rnd(0, 6.28); m.receiveShadow = true; m.userData.ph = rnd(0, 6); G.add(m); pads.push(m); });
  // 풀: 뒤와 옆을 두르는 큰 풀 + 카메라 앞을 가리는 커튼
  const mat = bladeMat(), list = []; const N = mobile ? 620 : 900;
  while (list.length < N) { const a = rnd(0, 6.28), R = rnd(2.7, 9), x = Math.cos(a) * R * 1.15, z = Math.sin(a) * R - 0.6; if (z > 1.2 && Math.abs(x) < 1.5 + z * 0.32) continue; const far = clamp((R - 2.7) / 6, 0, 1); list.push({ x, z, h: rnd(1.3, 3) + far * rnd(1.4, 4.2), w: rnd(0.1, 0.24) + far * 0.12 }); }
  for (let i = 0; i < 120; i++) list.push({ x: rnd(-1.75, 1.75), z: rnd(1.25, 2.7), h: rnd(1.5, 3), w: rnd(0.12, 0.26), front: 1, ry: rnd(-0.4, 0.4), bend: 0.5 });
  const grass = bladeField(list, mat); G.add(grass); mat.uniforms.uCx.value = C.x;
  // 커다란 꽃: 색이 돌아올수록 열림
  const flowers = [], petal = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.2, 0.12, 0.26, 0.5, 0.0, 0.62); s.bezierCurveTo(-0.26, 0.5, -0.2, 0.12, 0, 0); const q = new THREE.ShapeGeometry(s, 12), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -Math.pow(p.getY(i), 2) * 0.35 + Math.abs(p.getX(i)) * 0.25); q.computeVertexNormals(); return q; })();
  const HUE = [0xff3d6e, 0xffb01f, 0xff6a1f, 0xb04dff, 0xff4fc0, 0xffe04a, 0x4d7bff];
  [[-2.3, -2.6, 2.9], [2.2, -2.9, 3.5], [-3.4, -1.1, 2.2], [3.3, -0.9, 2.5], [0.7, -4, 4.2], [-1.1, -4.4, 4.9], [4.3, -3.4, 4.4], [-4.6, -3.2, 4], [-2.0, 0.9, 0.95], [2.05, 0.7, 1.15], [1.5, -1.9, 1.5]].forEach(([x, z, h], i) => {
    const f = new THREE.Group(); f.position.set(x, 0, z); const col = new THREE.Color(HUE[i % HUE.length]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(rnd(-0.1, 0.1), h * 0.5, 0), V(rnd(-0.2, 0.2), h, 0.12)]), 14, 0.02 + h * 0.006, 7), new THREE.MeshStandardMaterial({ color: 0x3f7a26, roughness: 0.8 })); f.add(stem);
    const hd = new THREE.Group(); hd.position.set(stem.geometry.parameters.path.points[2].x, h, 0.12); hd.rotation.x = 0.75; const sz = 0.55 + h * 0.13; hd.scale.setScalar(sz); f.add(hd);
    const pm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, side: THREE.DoubleSide, emissive: col.clone().multiplyScalar(0.35), emissiveIntensity: 0.4 }); const pv = []; const n = 7 + (i % 3);
    for (let k = 0; k < n; k++) { const a = new THREE.Group(); a.rotation.y = k / n * 6.283; const b = new THREE.Group(); const m = new THREE.Mesh(petal, pm); b.add(m); a.add(b); hd.add(a); pv.push(b); }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 12), new THREE.MeshStandardMaterial({ color: 0x5a3208, roughness: 0.9, emissive: 0x402000, emissiveIntensity: 0.5 })); core.scale.y = 0.6; hd.add(core);
    f.userData = { pv, pm, col, ph: rnd(0, 6), d: rnd(0, 0.35) }; G.add(f); flowers.push(f); });
  // 맺음에서 풀숲에 돋는 작은 톱니 꽃 자리(coexist.js가 채움)
  const cogs = new THREE.Group(); G.add(cogs);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ map: soft, color: 0xfff0b0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); glow.rotation.x = -Math.PI / 2; glow.position.set(0, 0.13, 0.55); G.add(glow);
  const sun = new THREE.PointLight(0xfff2c0, 0, 16, 1.4); sun.position.set(-1.5, 5.5, 2.5); G.add(sun);
  return { group: G, mat, pads, ripple, cogs, glow, flowers, spot: i => pads[i].position.clone().add(C).add(V(0, 0.02, 0)),
    update(t, { wonder, open, tilt, touch, fog, fd }) {
      const U = mat.uniforms; U.uT.value = t; U.uWonder.value = wonder; U.uOpen.value = open; U.uTilt.value = tilt; if (touch) U.uTouch.value.copy(touch); U.uFog.value.copy(fog); U.uFd.value = fd;
      wm.uniforms.uT.value = t; wm.uniforms.uWonder.value = wonder; sun.intensity = 0.25 + wonder * 1.9;
      pads.forEach(p => { p.position.y = 0.06 + Math.sin(t * 1.2 + p.userData.ph) * 0.008; });
      flowers.forEach(f => { const u = f.userData, o = clamp((wonder - u.d) / 0.6, 0, 1), e = o * o * (3 - 2 * o); u.pv.forEach(b => { b.rotation.x = 0.18 + e * 1.12 + Math.sin(t * 1.4 + u.ph) * 0.03; }); f.rotation.z = Math.sin(t * 0.9 + u.ph) * 0.05 + tilt * 0.12; u.pm.color.copy(u.col).multiplyScalar(0.22 + 0.78 * wonder); u.pm.emissiveIntensity = 0.1 + 0.5 * wonder; });
    } };
}

/* ---------- 소리: 그때그때 합성 ---------- */
export function frogSound(getCtx, getOut) {
  let nb = null; const noise = c => { if (!nb) { nb = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = c.createBufferSource(); s.buffer = nb; s.loop = true; s.loopStart = Math.random(); return s; };
  const run = f => { const c = getCtx(), o = getOut(); if (!c || !o) return; try { f(c, o, c.currentTime); } catch (e) {} };
  const env = (c, o, t, a, pk, d) => { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(o); return g; };
  return {
    croak(k = 1) { run((c, o, t0) => { for (let n = 0; n < (k > 0.7 ? 2 : 1); n++) { const t = t0 + n * 0.26, g = env(c, o, t, 0.03, 0.34 * k, 0.17); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.setValueAtTime(700, t); bp.frequency.linearRampToValueAtTime(1500, t + 0.12); bp.Q.value = 3.2; const am = c.createGain(); am.gain.value = 0.5; const lfo = c.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 46; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg).connect(am.gain); const os = c.createOscillator(); os.type = 'sawtooth'; os.frequency.setValueAtTime(190, t); os.frequency.linearRampToValueAtTime(270, t + 0.16); os.connect(bp).connect(am).connect(g); os.start(t); lfo.start(t); os.stop(t + 0.3); lfo.stop(t + 0.3); } }); },
    rustle(k = 1) { run((c, o, t) => { const g = env(c, o, t, 0.04, 0.16 * k, 0.24), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = rnd(2200, 5200); f.Q.value = 0.7; const s = noise(c); s.connect(f).connect(g); s.start(t); s.stop(t + 0.32); }); },
    hop() { run((c, o, t) => { const g = env(c, o, t, 0.01, 0.16, 0.16), os = c.createOscillator(); os.type = 'sine'; os.frequency.setValueAtTime(210, t); os.frequency.exponentialRampToValueAtTime(520, t + 0.13); os.connect(g); os.start(t); os.stop(t + 0.2); }); },
    plop() { run((c, o, t) => { const g = env(c, o, t, 0.008, 0.3, 0.22), os = c.createOscillator(); os.type = 'sine'; os.frequency.setValueAtTime(330, t); os.frequency.exponentialRampToValueAtTime(980, t + 0.11); os.connect(g); os.start(t); os.stop(t + 0.26); const g2 = env(c, o, t + 0.02, 0.01, 0.12, 0.3), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800; const s = noise(c); s.connect(f).connect(g2); s.start(t); s.stop(t + 0.4); }); },
    pocket() { run((c, o, t) => { [0, 0.09, 0.2].forEach((d, i) => { const g = env(c, o, t + d, 0.03, 0.2 - i * 0.04, 0.12), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900 - i * 180; const s = noise(c); s.connect(f).connect(g); s.start(t + d); s.stop(t + d + 0.2); }); }); },
    heart(k = 1) { run((c, o, t) => { [0, 0.2].forEach((d, i) => { const g = env(c, o, t + d, 0.012, (i ? 0.3 : 0.45) * k, 0.17), os = c.createOscillator(); os.frequency.setValueAtTime(82, t + d); os.frequency.exponentialRampToValueAtTime(44, t + d + 0.14); os.connect(g); os.start(t + d); os.stop(t + d + 0.22); }); }); },
    chime(n = 0) { run((c, o, t) => { [0, 4, 7, 12].forEach((s, i) => { const d = i * 0.09, g = env(c, o, t + d, 0.01, 0.11, 1.5), os = c.createOscillator(); os.type = 'triangle'; os.frequency.value = 392 * Math.pow(2, (s + n) / 12); os.connect(g); os.start(t + d); os.stop(t + d + 1.7); }); }); },
  };
}
