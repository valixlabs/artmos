// c011 SHO — Super Hyper Connected Organism (장승효 SHO JANG). 2026-12-02 소유자: 3D로.
// 작가 영상(맥 외장 원본)을 8초 반복 영상·대표 사진으로 줄여(assets/sho) 3D 공간에 붙임.
// 세로 스크롤 한 줄, 장이 바뀌면 카메라가 날아감(CH_POS 간격 60).
//   0 세포 하나(꾹 누르면 박동 → 세포가 갈라져 조각들이 둘레를 돎)
//   1 TV의 몸 · 남준쇼(TV 7대로 쌓은 로봇, 누르면 채널, 모두 같은 채널이면 '하나의 몸')
//   2 빛의 신전 · 쇼니가우디(터널 안: 꾹 누르기·앞으로 기울이기·스크롤로 날아감, 끝에 신전 화면)
//   3 꽃의 신경망(만다라 원판 10개, 둘을 차례로 누르거나 끌어서 이음, 모두 한 덩어리면 만개)
//   4 명화의 숨(액자 4점, 문지르면 흑백→색·영상, 꽃가루)
//   5 오행·음과 양(고리 3면: 금·토·음양 — '오행 화' 파일은 내용이 지베르니 정원이라 뺌, 나침반·끌기로 돌림)
//   6 해와 달(엎었다 들면 해, 누르면 바뀜)
//   7 하나의 유기체(사진 30장이 세포 구가 되어 이웃과 이어짐, 앞에서 깨운 세포는 밝음) + 크레딧·소장
// 영상은 지금 장에 필요한 것만 재생(그 밖엔 멈춤·사진). #debug면 window.__sho.
import * as THREE from './vendor/three.module.js';
import { sensor, IS_MOBILE, keepAwake } from './sensors.js?v=13';
import { snd } from './sho-sound.js?v=2';
import { autoQuality } from './perf.js?v=2';
import { t, applyHTML, langSwitcher } from './sho-i18n.js?v=6';
import { makeCoach } from './coach.js?v=5';
applyHTML();langSwitcher(document.getElementById('top'),{before:document.getElementById('mute')});
if(document.getElementById('intro'))langSwitcher(document.getElementById('intro'),{cls:'sho-lang'});
const IN_FRAME = window !== window.top;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const $=id=>document.getElementById(id);
const PORTRAIT=innerWidth<innerHeight;
const SRGB=THREE.SRGBColorSpace;

/* ---------- 작품 ---------- */
const IDS='robot robot2 robot3 dog cello cellotv gaudi spire tunnel arch column nouveau1 nouveau2 nouveau3 nouveau4 bloom gold time eye butterfly blossom mona pearl danae kiss metal earth yinyang moon sun'.split(' ');
const ASP={robot2:9/16,robot3:9/16,spire:9/16,cello:16/9,cellotv:16/9,gaudi:16/9,earth:16/9,metal:16/9,yinyang:16/9};
const aspOf=id=>ASP[id]||1;
const TITLE={robot:'남준쇼 · TV 로봇',robot2:'남준쇼 · 빨간 TV 로봇',robot3:'남준쇼 · 신전을 품은 로봇',dog:'남준쇼 · TV 개',cello:'남준쇼 · TV 첼로',cellotv:'남준쇼 · 세 대의 첼로',
  gaudi:'쇼니가우디 · Becoming one',spire:'쇼니가우디 · 첨탑',tunnel:'쇼니가우디 · 빛의 기둥',arch:'쇼니가우디 · 아치',column:'쇼니가우디 · 기둥',
  nouveau1:'Art Nouveau concept 1 (2017)',nouveau2:'Art Nouveau concept 2 (2017)',nouveau3:'Art Nouveau concept 3 (2017)',nouveau4:'Art Nouveau concept 4 (2017)',
  bloom:'Blooming memories (2018)',gold:'Goldflower (2019)',time:'Time Upon Art (2021)',eye:'Eye (2019)',butterfly:'Dreaming butterfly (2017)',blossom:'ART BLOSSOMS (2019)',
  mona:'모나리자와 조충도 (2017)',pearl:'진주귀걸이를 한 소녀 (2017)',danae:'클림트 다나에 (2017)',kiss:'클림트 연인 (2017)',
  metal:'오행 금 (2018)',earth:'오행 토 (2018)',yinyang:'음과 양 (2018)',moon:'The Moon Rise (2019)',sun:'The Sun Rise (2019)'};

for(const k in TITLE)TITLE[k]=t(TITLE[k]);
/* ---------- renderer / scene ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,canvas:$('sho-gl')});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,IS_MOBILE?1.6:2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=SRGB;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x000000);
scene.fog=new THREE.FogExp2(0x000000,0.03);
const camera=new THREE.PerspectiveCamera(PORTRAIT?62:50,innerWidth/innerHeight,0.05,200);
(function makeEnv(){
  const s=new THREE.Scene();const g=new THREE.SphereGeometry(10,32,16);const pos=g.attributes.position;const col=[];
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/10;const c=y>0?0.04+0.25*y*y:0.02;col.push(c,c*.95,c*.9);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const panel=(w,h,x,y,z,k,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c||0xffffff).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  panel(6,3,0,8,2,3);panel(3,4,-7,3,-3,1.6,0xff66cc);panel(2,5,7,2,4,1.4,0x66ccff);panel(8,1,0,-2,-8,.5,0xffcc66);
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(s,0.04).texture;pm.dispose();
})();
scene.add(new THREE.HemisphereLight(0xb0b4c0,0x100808,0.5));
const key=new THREE.SpotLight(0xfff1dd,40,40,0.7,0.6,1.6);key.position.set(3,9,6);scene.add(key,key.target);

const floor=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshStandardMaterial({color:0x0b0b0d,roughness:.32,metalness:.6,envMapIntensity:.5,transparent:true,opacity:.42,depthWrite:false}));
floor.rotation.x=-Math.PI/2;floor.position.x=200;scene.add(floor);

// 별가루(배경)
function dotTex(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
const DOT=dotTex();

/* ---------- 영상·사진 ---------- */
const TL=new THREE.TextureLoader();const media={};const woke=new Set();
// 2026-12-04 소유자(앱에서 늦게 뜨고 끊김): 사진 30장을 처음에 한꺼번에 받던 것 → 지금 장에 필요한 것부터 3장씩 차례로(LQ), 나머지는 첫 화면 뒤에
// AI 향상(2026-12-04): assets/sho/ai.json이 있으면 PC는 Real-ESRGAN 2배 사진(hd/), 모두 Depth Anything 깊이(d/)로 입체
const AI={hd:new Set(),depth:new Set(),v:0};let aiDone=false;
const AIP=Promise.race([fetch('assets/sho/ai.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(j=>{if(j){(j.hd||[]).forEach(x=>AI.hd.add(x));(j.depth||[]).forEach(x=>AI.depth.add(x));AI.v=j.v||1;}}).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
AIP.then(()=>{aiDone=true;pump();});
const HD_OK=!IS_MOBILE;
const LQ=[];let LQn=0;
function pump(){while(aiDone&&LQn<3&&LQ.length){const m=LQ.shift();if(m.req)continue;m.req=true;LQn++;const im=new Image();im.decoding='async';const done=()=>{LQn--;pump();};im.onload=()=>{(im.decode?im.decode().catch(()=>{}):Promise.resolve()).then(()=>{m.still.image=im;m.still.needsUpdate=true;done();});};im.onerror=done;im.src=HD_OK&&AI.hd.has(m.id)?`assets/sho/hd/${m.id}.webp?v=${AI.v}`:`assets/sho/${m.id}.webp`;}}
function need(id,front){const m=M(id);if(m.req)return;const i=LQ.indexOf(m);if(i>=0)LQ.splice(i,1);if(front)LQ.unshift(m);else LQ.push(m);pump();}
function M(id){if(!media[id]){const m={id,ready:false};m.still=new THREE.Texture();m.still.colorSpace=SRGB;media[id]=m;}return media[id];}
function texOf(id){const m=M(id);return m.ready&&m.vtex?m.vtex:m.still;}
function want(id,on){const m=M(id);
  if(on){if(!m.video){const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;
      v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=`assets/sho/${id}.mp4`;
      m.video=v;m.vtex=new THREE.VideoTexture(v);m.vtex.colorSpace=SRGB;if(m.wrap){m.vtex.wrapS=m.vtex.wrapT=THREE.RepeatWrapping;}
      v.addEventListener('playing',()=>{m.ready=true;woke.add(id);});}
    if(m.video.paused){const p=m.video.play();p&&p.catch(()=>{});}}
  else if(m.video&&!m.video.paused)m.video.pause();}
// 화면(재질)마다 지금 보여 줄 작품 → 사진/영상 바꿔 끼움
const SCREENS=[];
function screenMat(id,opt){const mat=new THREE.MeshBasicMaterial(Object.assign({map:M(id).still,toneMapped:false},opt||{}));mat.userData.id=id;SCREENS.push(mat);return mat;}
function syncScreens(){for(const mat of SCREENS){const t=texOf(mat.userData.id);if(mat.isShaderMaterial){if(mat.uniforms.map.value!==t)mat.uniforms.map.value=t;continue;}if(mat.userData.noise)continue;if(mat.map!==t){mat.map=t;mat.needsUpdate=true;}}}
// 화면 비율에 맞게 자르기(cover)
function coverUV(geo,planeAsp,texAsp){const uv=geo.attributes.uv;const base=geo.userData.uv0||(geo.userData.uv0=Float32Array.from(uv.array));
  let sx=1,sy=1;if(texAsp>planeAsp)sx=planeAsp/texAsp;else sy=texAsp/planeAsp;
  for(let i=0;i<uv.count;i++){uv.setXY(i,.5+(base[i*2]-.5)*sx,.5+(base[i*2+1]-.5)*sy);}uv.needsUpdate=true;}


/* ---------- 작품 조각(2026-12-03 소유자: 별 터지는 건 유치 → 작품 안의 소스로) ----------
   작품 사진에서 동그랗게 떼어 낸 조각 16개를 한 장(atlas)에 모아, 점마다 그 조각 하나를 그림.
   쓰임: 배경에 떠다니는 조각(예전 색 별가루) · 해냈을 때 그 작품 조각이 천천히 퍼짐(예전 별 꽃잎) · 명화를 문지르면 그 그림 조각이 떨어짐 */
const ATL=4,ATS=192;
function atlasFrom(ids){const c=document.createElement('canvas');c.width=c.height=ATL*ATS;const g=c.getContext('2d');let ok=0;
  for(let k=0;k<ATL*ATL;k++){const id=ids[k%ids.length];const im=M(id).still.image;if(!im||!im.naturalWidth)continue;ok++;
    const W=im.naturalWidth,H=im.naturalHeight,sz=Math.min(W,H)*rnd(.2,.38);
    const sx=clamp(W/2-sz/2+rnd(-.32,.32)*W,0,W-sz),sy=clamp(H/2-sz/2+rnd(-.32,.32)*H,0,H-sz);
    const x=(k%ATL)*ATS,y=Math.floor(k/ATL)*ATS;g.save();g.beginPath();g.arc(x+ATS/2,y+ATS/2,ATS/2-3,0,7);g.clip();g.drawImage(im,sx,sy,sz,sz,x,y,ATS,ATS);g.restore();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=SRGB;t.ok=ok;return t;}
const ptScale=()=>innerHeight*renderer.getPixelRatio()/(2*Math.tan(camera.fov*Math.PI/360));
function makeFrags(N,parent,o={}){const g=new THREE.BufferGeometry();const P=new Float32Array(N*3),T=new Float32Array(N),S=new Float32Array(N),A=new Float32Array(N),R=new Float32Array(N);
  for(let i=0;i<N;i++)P[i*3+1]=-999;
  g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('tile',new THREE.BufferAttribute(T,1));g.setAttribute('size',new THREE.BufferAttribute(S,1));
  g.setAttribute('alpha',new THREE.BufferAttribute(A,1));g.setAttribute('rot',new THREE.BufferAttribute(R,1));
  const mat=new THREE.ShaderMaterial({uniforms:{atlas:{value:null},uScale:{value:ptScale()},uOp:{value:1}},transparent:true,depthWrite:false,depthTest:o.depthTest!==false,
    vertexShader:`uniform float uScale;attribute float tile;attribute float size;attribute float alpha;attribute float rot;varying float vT;varying float vA;varying float vR;
      void main(){vT=tile;vA=alpha;vR=rot;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/max(.05,-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D atlas;uniform float uOp;varying float vT;varying float vA;varying float vR;
      void main(){vec2 p=gl_PointCoord-.5;float r=length(p);if(r>.5||vA<=.003)discard;float c=cos(vR),s=sin(vR);vec2 q=mat2(c,-s,s,c)*p*.96+.5;
        vec2 uv=vec2((mod(vT,4.)+q.x)/4.,1.-(floor(vT/4.)+q.y)/4.);vec3 col=texture2D(atlas,uv).rgb;
        float ring=smoothstep(.43,.465,r)*smoothstep(.5,.47,r);gl_FragColor=vec4(mix(col,vec3(1.),ring*.55),smoothstep(.5,.47,r)*vA*uOp);
        #include <colorspace_fragment>
      }`});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.visible=false;if(o.order)pts.renderOrder=o.order;parent.add(pts);
  return {N,g,P,T,S,A,R,mat,pts,v:Array.from({length:N},()=>({x:0,y:0,z:0,l:0,L:1,w:0,a:1,grav:0})),i:0};}
function spawn(F,x,y,z,vx,vy,vz,life,size,tile,a=1,grav=0){const i=F.i++%F.N;F.P[i*3]=x;F.P[i*3+1]=y;F.P[i*3+2]=z;F.S[i]=size;F.T[i]=tile;F.R[i]=rnd(0,6.28);
  Object.assign(F.v[i],{x:vx,y:vy,z:vz,l:life,L:life,w:rnd(-.5,.5),a,grav});}
function stepFrags(F,dt){if(!F.pts.visible)return;let any=false;for(let i=0;i<F.N;i++){const v=F.v[i];if(v.l<=0){if(F.A[i]){F.A[i]=0;any=true;}continue;}any=true;v.l-=dt;
    const k=Math.pow(.55,dt);v.x*=k;v.z*=k;v.y=v.y*k-v.grav*dt;F.P[i*3]+=v.x*dt;F.P[i*3+1]+=v.y*dt;F.P[i*3+2]+=v.z*dt;F.R[i]+=v.w*dt;
    const age=v.L-v.l;F.A[i]=v.a*Math.min(1,age/.35)*Math.min(1,v.l/1.1);}
  if(any){F.g.attributes.position.needsUpdate=F.g.attributes.alpha.needsUpdate=F.g.attributes.rot.needsUpdate=true;F.g.attributes.size.needsUpdate=F.g.attributes.tile.needsUpdate=true;}}
// 배경에 떠다니는 조각(예전 색 별가루 자리)
const DUST_N=IS_MOBILE?160:280;const dust=makeFrags(DUST_N,scene,{order:-5});let dustOp=.42;
const DUST_IDS=['nouveau1','nouveau2','nouveau3','nouveau4','bloom','gold','time','eye','butterfly','blossom','kiss','mona','robot','gaudi','metal','yinyang'];
function initDust(){const at=atlasFrom(DUST_IDS);if(at.ok<12){at.dispose();setTimeout(initDust,600);return;}dust.mat.uniforms.atlas.value=at;
  for(let i=0;i<DUST_N;i++){const k=i;dust.P[k*3]=rnd(-30,450);dust.P[k*3+1]=rnd(-2,30);dust.P[k*3+2]=rnd(-50,-6);dust.S[k]=rnd(.5,1.4);dust.T[k]=i%16;dust.R[k]=rnd(0,6.28);
    dust.A[k]=rnd(.25,.6);dust.v[k].w=rnd(-.08,.08);dust.v[k].y=rnd(.02,.08);}
  ['position','size','tile','alpha','rot'].forEach(n=>dust.g.attributes[n].needsUpdate=true);dust.pts.visible=true;}
setTimeout(initDust,400);
function stepDust(dt){if(!dust.pts.visible)return;for(let i=0;i<DUST_N;i++){dust.R[i]+=dust.v[i].w*dt;dust.P[i*3+1]+=dust.v[i].y*dt;if(dust.P[i*3+1]>32)dust.P[i*3+1]=-2;}
  dust.g.attributes.position.needsUpdate=dust.g.attributes.rot.needsUpdate=true;dust.mat.uniforms.uOp.value+=(dustOp-dust.mat.uniforms.uOp.value)*Math.min(1,dt*2);}

/* ---------- 소리(합성) ---------- */
let muted=false;  // 소리는 js/sho-sound.js(snd)
const SCALE=[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880];

/* ---------- 장 위치 ---------- */
const GAP=60;const CH_N=8;const C=k=>V(k*GAP,0,0);

/* ===== 0 세포 하나 ===== */
const C0=C(0);
const cellMat=new THREE.MeshStandardMaterial({map:M('bloom').still,emissiveMap:M('bloom').still,color:0x777777,emissive:0xffffff,emissiveIntensity:.9,roughness:.25,metalness:.1});
const cell=new THREE.Mesh(new THREE.IcosahedronGeometry(1,5),cellMat);cell.position.copy(C0).add(V(0,2.6,0));scene.add(cell);
const membrane=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35,2),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.18}));
cell.add(membrane);
const cellLight=new THREE.PointLight(0xff88cc,6,12,1.6);cell.add(cellLight);
const kids=[];const KID_IDS=['robot','gaudi','bloom','kiss','metal','moon'];
KID_IDS.forEach((id,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.42,32,16),new THREE.MeshStandardMaterial({map:M(id).still,emissiveMap:M(id).still,emissive:0xffffff,emissiveIntensity:.55,roughness:.4}));
  m.userData={a:i/6*Math.PI*2,id};m.visible=false;scene.add(m);kids.push(m);});
const kidLines=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending}));
kidLines.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6*4*3),3));kidLines.frustumCulled=false;scene.add(kidLines);
let holdCell=false,beats=0,beatT=0,born=0,bornDone=false;
// 휴대폰: 손가락이 세포를 가리지 않게 '폰을 들고 가만히'로도 깨움(2026-12-06 소유자)
const cellHeld=()=>holdCell||(IS_MOBILE&&sensor.on&&started&&ch===0&&!dive&&sensor.still>.6);

/* ===== 1 TV의 몸 ===== */
// 2026-12-03 소유자: 남준쇼 TV를 코드로 더 정교하게(전체 업그레이드).
// TV 하나 = 둥근 모서리 나무/베이클라이트 몸통(그림으로 그린 나뭇결) + 크롬 테두리 + 볼록한 브라운관(주사선·RGB 격자·
// 가장자리 어둡게·둥근 모서리·지지직·켜고 끌 때 가로줄→점) + 유리 반사 + 오른쪽(또는 아래) 조작판(채널 숫자 창·돌아가는 다이얼 2개·
// 스피커 망·전원 불) + 뒤로 튀어나온 브라운관 뒷몸(통풍 홈). 몸들은 크롬 관절로 잇고, 뒤로는 빛이 흐르는 전선으로 이음.
// 머리 위엔 흔들리는 토끼 귀 안테나, 발밑엔 천천히 도는 받침대.
const C1=C(1);const robot=new THREE.Group();robot.position.copy(C1);robot.position.y=.2;scene.add(robot);
const CH1=['robot','dog','robot2','robot3','cello','cellotv'];
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
// 휴대폰: 끊기는 기기에서만 해상도를 단계적으로 낮추고, 그래도 느리면 그림자를 끔(js/perf.js)
const QQ=IS_MOBILE?autoQuality(renderer,{max:1.6,min:1,onLow:() => { renderer.shadowMap.enabled = false; scene.traverse((o) => { const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { x.needsUpdate = true; }); }); }}):null;
// 그림으로 그린 나뭇결
function woodTex(base,dark,light){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);
  for(let i=0;i<260;i++){const y=Math.random()*560-24;const a=rnd(3,12),f=rnd(.004,.011),ph=rnd(0,6);
    g.strokeStyle=Math.random()<.18?`rgba(${light},${rnd(.05,.16)})`:`rgba(${dark},${rnd(.06,.26)})`;g.lineWidth=rnd(.5,3.2);g.beginPath();
    for(let x=0;x<=512;x+=8){const yy=y+Math.sin(x*f+ph)*a+Math.sin(x*f*3.3+ph*2)*a*.25;x?g.lineTo(x,yy):g.moveTo(x,yy);}g.stroke();}
  for(let i=0;i<1600;i++){g.fillStyle=`rgba(${dark},${rnd(.05,.2)})`;g.fillRect(Math.random()*512,Math.random()*512,rnd(1,4),1);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=SRGB;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(.55,.55);t.anisotropy=4;return t;}
function slotTex(holes){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'#8d8f93');gr.addColorStop(.5,'#c9cbcf');gr.addColorStop(1,'#7d7f83');g.fillStyle=gr;g.fillRect(0,0,128,128);
  g.fillStyle='#101012';if(holes){for(let y=6;y<128;y+=10)for(let x=(y/10|0)%2?6:11;x<128;x+=10){g.beginPath();g.arc(x,y,2.6,0,7);g.fill();}}
  else for(let y=8;y<128;y+=12)g.fillRect(10,y,108,5);
  const t=new THREE.CanvasTexture(c);t.colorSpace=SRGB;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const GRILLE=slotTex(true),VENT=slotTex(false);
const WOOD=[woodTex('#5b3920','34,16,6','255,210,160'),woodTex('#8a5630','52,26,10','255,220,170'),woodTex('#3a2417','18,8,4','230,180,140')];
const CASE={
  walnut:new THREE.MeshPhysicalMaterial({map:WOOD[0],bumpMap:WOOD[0],bumpScale:.6,roughness:.42,clearcoat:.9,clearcoatRoughness:.16}),
  teak:new THREE.MeshPhysicalMaterial({map:WOOD[1],bumpMap:WOOD[1],bumpScale:.6,roughness:.45,clearcoat:.8,clearcoatRoughness:.2}),
  ebony:new THREE.MeshPhysicalMaterial({map:WOOD[2],bumpMap:WOOD[2],bumpScale:.5,roughness:.38,clearcoat:1,clearcoatRoughness:.1}),
  cream:new THREE.MeshPhysicalMaterial({color:0xe9dcc2,roughness:.36,clearcoat:.7,clearcoatRoughness:.2}),
  red:new THREE.MeshPhysicalMaterial({color:0xa3201c,roughness:.3,clearcoat:1,clearcoatRoughness:.08}),
  silver:new THREE.MeshStandardMaterial({color:0xbfc3c8,metalness:.85,roughness:.32}),
  black:new THREE.MeshPhysicalMaterial({color:0x1b1b1e,roughness:.4,clearcoat:.6,clearcoatRoughness:.25})};
const caseMat=CASE.walnut;
const chromeMat=new THREE.MeshStandardMaterial({color:0xf2f2f2,metalness:1,roughness:.12});
const trimMat=new THREE.MeshStandardMaterial({color:0xc9b48a,roughness:.3,metalness:.9});
const bakeMat=new THREE.MeshStandardMaterial({color:0x141416,roughness:.35,metalness:.1});
const backMat=new THREE.MeshStandardMaterial({color:0x2a2a2d,map:VENT,roughness:.6,metalness:.2});
const grilleMat=new THREE.MeshStandardMaterial({map:GRILLE,bumpMap:GRILLE,bumpScale:1.5,metalness:.7,roughness:.4});
const glassMat=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.06,transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending});
// 둥근 모서리 판
function rr(P,w,h,r){const x=-w/2,y=-h/2;r=Math.min(r,w/2-1e-4,h/2-1e-4);P.moveTo(x+r,y);P.lineTo(x+w-r,y);P.quadraticCurveTo(x+w,y,x+w,y+r);P.lineTo(x+w,y+h-r);
  P.quadraticCurveTo(x+w,y+h,x+w-r,y+h);P.lineTo(x+r,y+h);P.quadraticCurveTo(x,y+h,x,y+h-r);P.lineTo(x,y+r);P.quadraticCurveTo(x,y,x+r,y);return P;}
function slab(w,h,d,r,bev,hole){const b=Math.min(bev,d/2.2,r*.9);const s=rr(new THREE.Shape(),w-2*b,h-2*b,Math.max(.002,r-b));
  if(hole)s.holes.push(rr(new THREE.Path(),hole[0]+2*b,hole[1]+2*b,Math.max(.002,hole[2]+b)));
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:IS_MOBILE?2:3,curveSegments:IS_MOBILE?5:8});
  g.translate(0,0,-(d-2*b)/2);return g;}
// 브라운관 화면(셰이더)
const CRT_V=`#include <fog_pars_vertex>
uniform vec2 uSize;varying vec2 vUv;varying vec2 vQ;
void main(){vUv=uv;vQ=position.xy/uSize+.5;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const CRT_F=`#include <fog_pars_fragment>
uniform sampler2D map;uniform float uT,uNoise,uPower,uScan,uGain,uSeed;uniform vec2 uSize,uCov;varying vec2 vUv;varying vec2 vQ;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 q=vQ,d=q-.5;float m0=min(uSize.x,uSize.y);
  float sd=rbox(d*uSize,uSize*.5,m0*.13);float inside=1.-smoothstep(-.003,.002,sd);
  float r2=dot(d,d);vec2 uv=vUv+d*uCov*r2*.2;
  vec3 c=texture2D(map,uv).rgb;
  float n=h21(floor(q*uSize*95.)+floor(uT*30.)*vec2(17.1,3.7)+uSeed);
  float roll=.6+.4*smoothstep(0.,.12,abs(fract(q.y*.7-uT*1.3)-.5));
  c=mix(c,vec3(n)*roll,clamp(uNoise,0.,1.));
  float s=.5+.5*cos(q.y*uSize.y*120.*6.2832);c*=mix(1.,.72+.28*s,uScan);
  float m=mod(gl_FragCoord.x,3.);vec3 mk=vec3(m<1.?1.:.84,(m>=1.&&m<2.)?1.:.84,m>=2.?1.:.84);c*=mix(vec3(1.),mk,uScan*.55);
  c*=mix(.5,1.,smoothstep(0.,-.16*m0,sd))*uGain;
  float p=uPower,sx=smoothstep(0.,.3,p),sy=smoothstep(.28,1.,p);
  float band=step(abs(d.x),.5*max(sx,.006))*step(abs(d.y),.5*max(sy,.006));
  float flash=(1.-sy)*step(.002,p)*2.6;
  c=c*band*smoothstep(.2,.6,p)+vec3(.86,.93,1.)*band*flash+vec3(.018,.024,.03);
  gl_FragColor=vec4(c*inside,1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
function crtMat(id,sw,sh){const u=Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{map:{value:M(id).still},uT:{value:0},uNoise:{value:0},uPower:{value:0},uScan:{value:1},uGain:{value:1.12},
  uSeed:{value:rnd(0,50)},uSize:{value:new THREE.Vector2(sw,sh)},uCov:{value:new THREE.Vector2(1,1)}});
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:CRT_V,fragmentShader:CRT_F,fog:true});mat.userData.id=id;SCREENS.push(mat);return mat;}
// 채널 숫자 창
function chWin(){const c=document.createElement('canvas');c.width=96;c.height=48;const t=new THREE.CanvasTexture(c);t.colorSpace=SRGB;
  return {t,draw(n,on){const g=c.getContext('2d');g.fillStyle='#120804';g.fillRect(0,0,96,48);if(on){g.font='bold 30px ui-monospace,Menlo,monospace';g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='#ff9a2a';g.shadowBlur=12;g.fillStyle='#ffb347';g.fillText(String(n+1).padStart(2,'0'),48,26);}t.needsUpdate=true;}};}
// 다이얼(돌려 깎은 모양 + 홈 + 흰 눈금)
const KNOB_PTS=[[0,0],[.95,0],[1,.08],[.9,.18],[.88,.55],[.74,.62],[.7,.9],[.5,1],[0,1]].map(([x,y])=>new THREE.Vector2(x,y));
function knob(r,dep){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.LatheGeometry(KNOB_PTS,IS_MOBILE?18:28),bakeMat);body.scale.set(r,dep,r);body.rotation.x=Math.PI/2;g.add(body);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*.5,r*.62,dep*.08,24),chromeMat);cap.rotation.x=Math.PI/2;cap.position.z=dep*.98;g.add(cap);
  const mk=new THREE.Mesh(new THREE.BoxGeometry(r*.12,r*.55,dep*.06),new THREE.MeshBasicMaterial({color:0xf4efe2}));mk.position.set(0,r*.42,dep*.66);g.add(mk);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(r*1.08,r*.07,8,28),chromeMat);g.add(ring);return g;}
const tvs=[];
function tv(w,h,d,x,y,z,ch,ry,look){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;g.userData.y0=y;
  const cm=CASE[look]||caseMat;const R=Math.min(w,h)*.12;
  const box=new THREE.Mesh(slab(w,h,d,R,Math.min(w,h)*.05),cm);g.add(box);
  // 뒷몸(브라운관이 들어 있는 사다리꼴) + 통풍 홈
  const bd=d*.42,bg=new THREE.BoxGeometry(w*.78,h*.72,bd,1,1,1);{const p=bg.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<0){p.setX(i,p.getX(i)*.6);p.setY(i,p.getY(i)*.62);}bg.computeVertexNormals();}
  const back=new THREE.Mesh(bg,backMat);back.position.z=-d/2-bd/2+.01;g.add(back);
  const tall=w/h<1.05;
  const sw=tall?w*.8:w*.7,sh=tall?h*.58:h*.74,sx=tall?0:-w*.12,sy=tall?h*.12:0,f=d/2;
  // 화면 둘레 검은 테 + 크롬 테
  const sr=Math.min(sw,sh)*.13,tw=Math.min(sw,sh)*.07;
  const mask=new THREE.Mesh(slab(sw+tw*2.2,sh+tw*2.2,.03,sr+tw,.008),bakeMat);mask.position.set(sx,sy,f+.008);g.add(mask);
  const bez=new THREE.Mesh(slab(sw+tw*2,sh+tw*2,.045,sr+tw,.018,[sw,sh,sr]),chromeMat);bez.position.set(sx,sy,f+.03);g.add(bez);
  // 볼록한 화면
  const geo=new THREE.PlaneGeometry(sw,sh,IS_MOBILE?14:22,IS_MOBILE?10:16);{const p=geo.attributes.position,bz=Math.min(sw,sh)*.05;for(let i=0;i<p.count;i++){const u=2*p.getX(i)/sw,v=2*p.getY(i)/sh;p.setZ(i,bz*(1-u*u*.85)*(1-v*v*.85));}}
  const mat=crtMat(CH1[ch],sw,sh);const scr=new THREE.Mesh(geo,mat);scr.position.set(sx,sy,f+.02);g.add(scr);
  const glass=new THREE.Mesh(geo,glassMat);glass.position.set(sx,sy,f+.03);glass.scale.set(1.002,1.002,1.25);glass.raycast=()=>{};g.add(glass);
  // 조작판
  const win=chWin();win.draw(ch,false);const knobs=[];
  const winM=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:win.t,toneMapped:false}));
  const led=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshStandardMaterial({color:0x220000,emissive:0xff2a1a,emissiveIntensity:0}));
  if(tall){const py=-h*.3,ph=h*.22,cw=w*.84;
    const pan=new THREE.Mesh(slab(cw,ph,.02,ph*.2,.006),bakeMat);pan.position.set(0,py,f+.005);g.add(pan);
    winM.scale.setScalar(ph*.7);winM.position.set(-cw*.32,py,f+.02);g.add(winM);
    const gr=new THREE.Mesh(new THREE.PlaneGeometry(cw*.32,ph*.66),grilleMat);gr.position.set(cw*.04,py,f+.018);gr.material.map.repeat.set(1,1);g.add(gr);
    const kr=ph*.28;[cw*.3].forEach(kx=>{const k=knob(kr,kr*.9);k.position.set(kx,py,f+.01);g.add(k);knobs.push(k);});
    led.scale.setScalar(kr*.22);led.position.set(-cw*.08-cw*.08,py,f+.02);g.add(led);}
  else{const px=sx+sw/2+tw*2.2,pw=w/2-px-w*.04,cx=px+pw/2;
    const pan=new THREE.Mesh(slab(pw,h*.8,.02,pw*.18,.006),bakeMat);pan.position.set(cx,0,f+.005);g.add(pan);
    winM.scale.setScalar(pw*.78);winM.position.set(cx,h*.27,f+.02);g.add(winM);
    const kr=Math.min(pw*.32,h*.08);[h*.08,-h*.1].forEach(ky=>{const k=knob(kr,kr*.9);k.position.set(cx,ky,f+.01);g.add(k);knobs.push(k);});
    const gr=new THREE.Mesh(new THREE.PlaneGeometry(pw*.74,h*.16),grilleMat);gr.position.set(cx,-h*.29,f+.018);g.add(gr);
    led.scale.setScalar(kr*.2);led.position.set(cx+pw*.3,h*.38,f+.02);g.add(led);}
  // 발
  [-1,1].forEach(s=>{const ft=new THREE.Mesh(new THREE.CylinderGeometry(w*.035,w*.05,h*.05,12),chromeMat);ft.position.set(s*w*.36,-h/2-h*.02,d*.18);g.add(ft);});
  g.traverse(m=>{if(m.isMesh&&m!==glass){m.castShadow=true;m.receiveShadow=true;}});
  const glow=new THREE.PointLight(0xffffff,0,3.2,2);glow.position.set(sx,sy,f+.7);g.add(glow);
  const o={g,scr,mat,geo,ch,asp:sw/sh,glow,noiseT:0,win,winOn:false,knobs,knobA:0,knobT:0,led,pw:0,pwT:0,delay:0,w,h,d};
  setCov(o);scr.userData.tv=o;tvs.push(o);robot.add(g);return o;}
function setCov(o){const ta=aspOf(CH1[o.ch]);coverUV(o.geo,o.asp,ta);o.mat.uniforms.uCov.value.set(ta>o.asp?o.asp/ta:1,ta>o.asp?1:ta/o.asp);}
tv(2.3,1.7,1.3, 0,2.75,0, 0,0,'walnut');           // 가슴
tv(1.25,.95,1, 0,4.12,0, 1,0,'cream');             // 머리
tv(.95,.72,.8,-1.75,3,0, 2, .35,'red');            // 왼팔
tv(.95,.72,.8, 1.75,3,0, 3,-.35,'teak');           // 오른팔
tv(1.7,.95,1.1, 0,1.4,0, 5,0,'ebony');             // 허리
tv(.7,.9,.7,-.5,.45,0, 4,0,'silver');              // 왼다리
tv(.7,.9,.7, .5,.45,0, 2,0,'black');               // 오른다리
// 크롬 관절(목·어깨·허리·골반)
function pipe(a,b,r){const A=V(...a),B=V(...b);const L=A.distanceTo(B);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,16),chromeMat);
  m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),B.clone().sub(A).normalize());m.castShadow=true;robot.add(m);
  [A,B].forEach(P=>{const c=new THREE.Mesh(new THREE.SphereGeometry(r*1.5,16,10),chromeMat);c.position.copy(P);c.castShadow=true;robot.add(c);});}
pipe([0,3.6,0],[0,3.65,0],.09);pipe([-1.15,3.05,0],[-1.32,3.02,.04],.07);pipe([1.15,3.05,0],[1.32,3.02,.04],.07);
pipe([-.45,1.9,0],[-.45,1.87,0],.08);pipe([.45,1.9,0],[.45,1.87,0],.08);pipe([-.5,.9,0],[-.5,.93,0],.07);pipe([.5,.9,0],[.5,.93,0],.07);
// 토끼 귀 안테나(흔들림)
const ears=[];{const base=new THREE.Mesh(new THREE.SphereGeometry(.13,20,12,0,Math.PI*2,0,Math.PI/2),chromeMat);base.position.set(0,4.6,-.12);robot.add(base);
  [-1,1].forEach(s=>{const e=new THREE.Group();e.position.set(s*.05,4.66,-.12);let y=0;[[.024,.42],[.017,.4],[.011,.36]].forEach(([r,l])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.15,l,8),chromeMat);m.position.y=y+l/2;e.add(m);y+=l-.02;});
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),new THREE.MeshStandardMaterial({color:0xff3355,emissive:0xff3355,emissiveIntensity:1.5}));tip.position.y=y;e.add(tip);
    e.userData={s,a:0,v:0};robot.add(e);ears.push(e);});}
// 빛이 흐르는 전선
const CABLE_V=`#include <fog_pars_vertex>
varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const CABLE_F=`#include <fog_pars_fragment>
uniform float uT,uFlow,uRep,uOff;uniform vec3 uCol;varying vec2 vUv;varying vec3 vN;
void main(){float l=max(dot(vN,normalize(vec3(.3,.9,.6))),0.);float rim=pow(1.-abs(vN.z),2.);vec3 c=vec3(.035,.035,.04)*(.4+1.2*l)+vec3(.12)*rim*.4;
  float s=fract(vUv.x*uRep-uT*.9+uOff);float p=smoothstep(0.,.06,s)*smoothstep(.2,.06,s);
  c+=uCol*(p*1.8+.05)*uFlow;gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
const cableMat=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uT:{value:0},uFlow:{value:.3},uRep:{value:2},uOff:{value:0},uCol:{value:new THREE.Color(0xffb46a)}}),vertexShader:CABLE_V,fragmentShader:CABLE_F,fog:true});
const cables=[];
function cable(a,b,sag,back,r){const A=V(...a),B=V(...b);const mid=A.clone().add(B).multiplyScalar(.5).add(V(0,-sag,-back));
  const curve=new THREE.CatmullRomCurve3([A,A.clone().lerp(mid,.5).add(V(0,-sag*.3,-back*.4)),mid,B.clone().lerp(mid,.5).add(V(0,-sag*.3,-back*.4)),B]);
  const mat=cableMat.clone();mat.uniforms.uRep.value=Math.max(1,curve.getLength()*1.2);mat.uniforms.uOff.value=Math.random();
  const m=new THREE.Mesh(new THREE.TubeGeometry(curve,IS_MOBILE?36:60,r||.03,IS_MOBILE?5:8,false),mat);m.castShadow=true;robot.add(m);cables.push(mat);
  [A,B].forEach(P=>{const pl=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.09,10),chromeMat);pl.position.copy(P);pl.lookAt(P.clone().add(curve.getTangent(P===A?0:1)));pl.rotateX(Math.PI/2);robot.add(pl);});}
cable([0,4.05,-.5],[0,3.25,-.66],.05,.35);
cable([-1.88,3,-.38],[-.9,3.15,-.66],.28,.25);cable([1.88,3,-.38],[.9,3.15,-.66],.28,.25);
cable([-.5,1.45,-.56],[-.4,2.2,-.66],.1,.3);cable([.5,1.45,-.56],[.4,2.2,-.66],.1,.3);
cable([-.5,.6,-.36],[-.55,1.2,-.56],.1,.25,.025);cable([.5,.6,-.36],[.55,1.2,-.56],.1,.25,.025);
cable([.75,1.2,-.56],[1.9,-.15,-1.6],.05,.4,.035);cable([-.75,1.2,-.56],[-2.1,-.15,-1.2],.05,.5,.035);
// 받침대(천천히 돎) + 이 장만 비추는 조명(그림자)
const plinth=new THREE.Group();plinth.position.set(C1.x,0,C1.z);scene.add(plinth);
{const top=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.8,.2,64),new THREE.MeshPhysicalMaterial({color:0x0d0d0f,roughness:.4,clearcoat:.8,clearcoatRoughness:.3}));top.position.y=.1;top.receiveShadow=true;plinth.add(top);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(2.74,.03,8,96),trimMat);rim.rotation.x=Math.PI/2;rim.position.y=.2;plinth.add(rim);
  const strip=new THREE.Mesh(new THREE.TorusGeometry(2.81,.012,6,96),new THREE.MeshBasicMaterial({color:0xffb46a,toneMapped:false}));strip.rotation.x=Math.PI/2;strip.position.y=.05;plinth.add(strip);plinth.userData.strip=strip;}
const tvSpot=new THREE.SpotLight(0xfff0dc,60,30,.55,.55,1.5);tvSpot.position.set(C1.x+3.5,10,C1.z+5);tvSpot.target.position.set(C1.x,2.4,C1.z);
tvSpot.castShadow=true;tvSpot.shadow.mapSize.set(IS_MOBILE?1024:2048,IS_MOBILE?1024:2048);tvSpot.shadow.bias=-.0004;tvSpot.shadow.normalBias=.02;tvSpot.shadow.camera.near=4;tvSpot.shadow.camera.far=22;
scene.add(tvSpot,tvSpot.target);
const tvRim=new THREE.PointLight(0x7fb4ff,14,12,1.6);tvRim.position.set(C1.x-3.5,4.5,C1.z-3.5);scene.add(tvRim);
let robotRot=0,robotVel=0,synced=false,channelsSeen=new Set(),tvOn=false;
function setChannel(o,ch){o.ch=ch;o.mat.userData.id=CH1[ch];setCov(o);o.noiseT=.32;channelsSeen.add(ch);o.knobT+=Math.PI/3;if(o.pw>.5)o.win.draw(ch,true);
  ears.forEach(e=>{e.userData.v+=rnd(-1.5,1.5);});snd.channel(ch);}
function stepTVs(dt,t){
  const near=Math.abs(camera.position.x-C1.x)<GAP*.6;renderer.shadowMap.autoUpdate=near;
  const on=ch===1;if(on!==tvOn){tvOn=on;tvs.forEach((o,i)=>{o.delay=on?.25+i*.12:i*.04;});if(on)snd.power(true,0);else if(near)snd.power(false,0);}
  const sync=synced?1:0;
  tvs.forEach((o,i)=>{o.delay-=dt;if(o.delay<=0){const tg=tvOn?1:0;const sp=tvOn?1.5:3.2;o.pw+=clamp(tg-o.pw,-sp*dt,sp*dt);}
    const u=o.mat.uniforms;u.uPower.value=o.pw;u.uT.value=t;
    if(o.noiseT>0)o.noiseT-=dt;u.uNoise.value=Math.max(0,o.noiseT/.32);
    u.uScan.value=dive&&dive.mesh===o.scr?.35:1;u.uGain.value=1.12+sync*(.18+Math.sin(t*1.2+i)*.06);
    const lit=o.pw>.5;if(lit!==o.winOn){o.winOn=lit;o.win.draw(o.ch,lit);}
    o.led.material.emissiveIntensity=lit?2.2:0;o.led.material.emissive.setHex(synced?0x3dff6a:0xff2a1a);
    o.knobA+=(o.knobT-o.knobA)*Math.min(1,dt*8);o.knobs.forEach((k,j)=>{k.rotation.z=-(o.knobA*(j?.5:1));});
    o.glow.intensity=o.pw*(synced?2.2+Math.sin(t*1.2+i)*.35:0.7);o.g.position.y=o.g.userData.y0+Math.sin(t*2+i)*.012;});
  ears.forEach(e=>{const u=e.userData;u.v+=(-38*u.a-2.6*u.v-robotVel*.9)*dt;u.a+=u.v*dt;e.rotation.z=u.s*.42+u.a*.5;e.rotation.x=-.12+u.a*.2*u.s;});
  const flow=.25+sync*1.1+Math.max(...tvs.map(o=>o.noiseT))*2;cables.forEach(m=>{m.uniforms.uT.value=t*(1+sync);m.uniforms.uFlow.value+=(flow-m.uniforms.uFlow.value)*Math.min(1,dt*4);
    m.uniforms.uCol.value.setHex(synced?0x9fe0ff:0xffb46a);});
  plinth.rotation.y=robot.rotation.y;plinth.userData.strip.material.color.setHex(synced?0x9fe0ff:0xffb46a);}

/* ===== 2 빛의 신전 ===== */
const C2=C(2);const TUN_Y=3.2,TUN_L=60;
M('tunnel').wrap=true;M('tunnel').still.wrapS=M('tunnel').still.wrapT=THREE.RepeatWrapping;
const tunGeo=new THREE.CylinderGeometry(3.4,3.4,TUN_L,48,1,true);
{const uv=tunGeo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*4,uv.getY(i)*7);}
const tunnel=new THREE.Mesh(tunGeo,screenMat('tunnel',{side:THREE.BackSide,color:0xbbbbbb}));
tunnel.rotation.x=Math.PI/2;tunnel.position.set(C2.x,TUN_Y,C2.z-TUN_L/2+10);scene.add(tunnel);
const arches=[];for(let i=0;i<10;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(3.25,.09,10,64,Math.PI),new THREE.MeshStandardMaterial({color:0xffd58a,emissive:0xffb347,emissiveIntensity:1.4,metalness:.8,roughness:.3}));
  r.position.set(C2.x,TUN_Y,C2.z+8-i*5.6);scene.add(r);arches.push(r);}
const gate=new THREE.Mesh(new THREE.PlaneGeometry(6.4,3.6),screenMat('gaudi'));gate.position.set(C2.x,TUN_Y,C2.z+10-TUN_L+0.6);scene.add(gate);
const spires=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,3.4),screenMat('spire',{transparent:true,opacity:.95}));
  m.position.set(C2.x+s*2.6,TUN_Y,C2.z+10-TUN_L+3.2);m.rotation.y=-s*.55;scene.add(m);return m;});
let flyZ=0,flyV=0,holdFly=false,arrived=false,lastArch=0;

/* ===== 3 꽃의 신경망 ===== */
const C3=C(3);const NET_IDS=['nouveau1','nouveau2','nouveau3','nouveau4','bloom','gold','time','eye','butterfly','blossom'];
const ringMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35});
const nodes=NET_IDS.map((id,i)=>{const g=new THREE.Group();const r=PORTRAIT?.55:.85;
  const disc=new THREE.Mesh(new THREE.CircleGeometry(r,48),screenMat(id,{color:0x777777}));g.add(disc);
  const ring=new THREE.Mesh(new THREE.RingGeometry(r*1.02,r*1.1,64),ringMat.clone());g.add(ring);
  const a=i/NET_IDS.length*Math.PI*2+rnd(-.2,.2),rr=PORTRAIT?rnd(1.9,2.9):rnd(2.4,4.6);
  g.userData={id,i,base:V(C3.x+Math.cos(a)*rr*(PORTRAIT?.85:1.25),3.1+Math.sin(a)*rr*(PORTRAIT?1.35:.75),C3.z+rnd(-1.5,1.5)),ph:rnd(0,6),disc,ring,lit:0};
  g.position.copy(g.userData.base);disc.userData.node=g;scene.add(g);return g;});
const links=[];const linkGeo=new THREE.BufferGeometry();linkGeo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(60*6),3));
const linkLines=new THREE.LineSegments(linkGeo,new THREE.LineBasicMaterial({color:0xffe0f0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthTest:false}));linkLines.renderOrder=5;linkLines.frustumCulled=false;scene.add(linkLines);
const PULSE_N=120;const pG=new THREE.BufferGeometry();pG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(PULSE_N*3),3));
const pulses=new THREE.Points(pG,new THREE.PointsMaterial({size:.32,map:DOT,color:0xffd0ee,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending}));pulses.renderOrder=6;pulses.frustumCulled=false;scene.add(pulses);
const tempLine=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),V(0,0,0)]),new THREE.LineDashedMaterial({color:0xffffff,dashSize:.15,gapSize:.1,transparent:true,opacity:.8}));
tempLine.visible=false;tempLine.frustumCulled=false;scene.add(tempLine);
let selNode=null,netDone=false,netBiggest=1;
const par=NET_IDS.map((_,i)=>i);const find=i=>par[i]===i?i:(par[i]=find(par[i]));
function link(a,b){if(a===b)return;const i=a.userData.i,j=b.userData.i;if(links.some(l=>(l.a===i&&l.b===j)||(l.a===j&&l.b===i)))return;
  if(links.length>=60)return;links.push({a:i,b:j,t:0});par[find(i)]=find(j);
  const cnt={};NET_IDS.forEach((_,k)=>{const r=find(k);cnt[r]=(cnt[r]||0)+1;});netBiggest=Math.max(...Object.values(cnt));
  a.userData.lit=b.userData.lit=1;lastNet=NET_IDS[j];snd.link(i,j,links.length-1);if(netBiggest===NET_IDS.length&&!netDone){netDone=true;setTimeout(()=>{snd.win();burst('nouveau2',1);showCaption('꽃의 신경망','열 송이의 꽃이 모두 이어졌어요.<br>하나가 피면, 모두가 함께 피어요.');},400);}}

/* ===== 4 명화의 숨 ===== */
const C4=C(4);const ART_IDS=['mona','pearl','kiss','danae'];
const goldMat=new THREE.MeshStandardMaterial({color:0xd8b25a,metalness:1,roughness:.28});
const goldDark=new THREE.MeshStandardMaterial({color:0x9c7a35,metalness:1,roughness:.38}),goldLite=new THREE.MeshStandardMaterial({color:0xf0d48a,metalness:1,roughness:.18});
// 계단처럼 쌓은 액자 틀(바깥 넓은 판 → 둥근 몰딩 → 안쪽 밝은 테) + 네 귀퉁이 장식 (2026-12-03 업그레이드)
function ornateFrame(w,h,k=1,both=false){const g=new THREE.Group();
  [[.30,.19,.08,goldDark,0],[.21,.07,.15,goldMat,.03],[.09,0,.09,goldLite,.08]].forEach(([o,i,dd,mt,z])=>{o*=k;i*=k;dd*=k;
    const m=new THREE.Mesh(slab(w+2*o,h+2*o,dd,dd*.6,dd*.45,[w+2*i,h+2*i,.004]),mt);m.position.z=both?0:z*k+dd/2-.04*k;g.add(m);});
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const c=new THREE.Mesh(new THREE.SphereGeometry(.075*k,16,10),goldLite);c.scale.z=.5;
    c.position.set(sx*(w/2+.25*k),sy*(h/2+.25*k),both?.06*k:.13*k);g.add(c);});
  return g;}
const paints=ART_IDS.map((id,i)=>{const g=new THREE.Group();const s=PORTRAIT?2.1:2.4;
  const x=PORTRAIT?(i%2?1.2:-1.2):(i-1.5)*2.95,y=PORTRAIT?(i<2?4.15:1.65):2.7,z=PORTRAIT?0:-Math.abs(i-1.5)*.55;
  g.position.set(C4.x+x,y,C4.z+z);if(!PORTRAIT)g.rotation.y=-(i-1.5)*.18;
  const mat=screenMat(id,{color:0x333333});const cv=new THREE.Mesh(new THREE.PlaneGeometry(s,s),mat);g.add(cv);
  g.add(ornateFrame(s,s,1));
  const back=new THREE.Mesh(new THREE.BoxGeometry(s+.1,s+.1,.06),caseMat);back.position.z=-.04;g.add(back);
  cv.userData.paint=g;g.userData={id,mat,alive:0,cv};scene.add(g);return g;});
// 명화를 문지르면 그 그림에서 떼어 낸 조각이 떨어짐(타일 = 그림 번호 + 4×무작위)
const rubFx=makeFrags(320,scene);let rubAtlasOk=false;
function petals(p,n,pi=0){if(!rubAtlasOk){const at=atlasFrom(ART_IDS);if(at.ok<16){at.dispose();return;}rubFx.mat.uniforms.atlas.value=at;rubAtlasOk=true;rubFx.pts.visible=true;}
  for(let k=0;k<n;k++)spawn(rubFx,p.x+rnd(-.12,.12),p.y+rnd(-.12,.12),p.z+.06,rnd(-.6,.6),rnd(-.1,.5),rnd(.2,.8),rnd(1.8,3),rnd(.14,.26),pi+4*((Math.random()*4)|0),1,.25);}
let paintsDone=false;

/* ===== 5 오행 ===== */
const C5=C(5);const OH_IDS=['metal','earth','yinyang'];const OH_NAME=['金 · 쇠','土 · 흙','陰陽 · 음과 양'].map(x=>t(x));const OH_N=OH_IDS.length;
const ohRing=new THREE.Group();ohRing.position.copy(C5).add(V(0,2.4,0));scene.add(ohRing);
const OH_R=PORTRAIT?2.2:2.9;
const ohPanels=OH_IDS.map((id,i)=>{const w=PORTRAIT?3.0:3.6,h=w*9/16;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),screenMat(id,{side:THREE.DoubleSide,color:0x888888}));
  const a=i/OH_N*Math.PI*2;m.position.set(Math.sin(a)*OH_R,0,Math.cos(a)*OH_R);m.rotation.y=a;ohRing.add(m);
  const fr=ornateFrame(w,h,.45,true);fr.position.copy(m.position);fr.rotation.y=a;ohRing.add(fr);return m;});
const ohCore=new THREE.Mesh(new THREE.TorusKnotGeometry(.5,.14,128,16),new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:.15}));ohRing.add(ohCore);
let ohRot=0,ohVel=0,ohFront=0,ohSeen=new Set([0]),ohDone=false,headRef=null;

/* ===== 6 해와 달 ===== */
const C6=C(6);
const RAD=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,'#fff');gr.addColorStop(.62,'#fff');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const moonM=new THREE.Mesh(new THREE.PlaneGeometry(7,7),screenMat('moon',{alphaMap:RAD,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
const sunM=new THREE.Mesh(new THREE.PlaneGeometry(7,7),screenMat('sun',{alphaMap:RAD,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));
moonM.position.set(C6.x,4.2,C6.z-2);sunM.position.copy(moonM.position);scene.add(moonM,sunM);
const dawn=new THREE.Mesh(new THREE.SphereGeometry(16,32,16),new THREE.MeshBasicMaterial({color:0xff9a4a,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false}));
dawn.position.set(C6.x,3,C6.z);
let night=1,nightT=1,wasDown=false,sunrises=0;

/* ===== 7 하나의 유기체 ===== */
const C7=C(7);const org=new THREE.Group();org.position.copy(C7).add(V(0,3,0));scene.add(org);
const ORG_R=PORTRAIT?2.6:3.2;
const orgNodes=IDS.map((id,i)=>{const n=IDS.length;const y=1-(i+.5)/n*2,r=Math.sqrt(1-y*y),a=i*2.39996;
  const p=V(Math.cos(a)*r,y,Math.sin(a)*r).multiplyScalar(ORG_R*rnd(.9,1.1));
  const mat=new THREE.MeshStandardMaterial({map:M(id).still,emissiveMap:M(id).still,emissive:0xffffff,emissiveIntensity:.1,color:0x444444,roughness:.45});
  const m=new THREE.Mesh(new THREE.SphereGeometry(.36,28,14),mat);m.position.copy(p);m.userData={id,base:p.clone(),lit:0};org.add(m);return m;});
const orgPairs=[];orgNodes.forEach((a,i)=>{const d=orgNodes.map((b,j)=>[a.position.distanceTo(b.position),j]).filter(x=>x[1]!==i).sort((x,y)=>x[0]-y[0]);
  d.slice(0,3).forEach(([_,j])=>{if(!orgPairs.some(p=>(p[0]===j&&p[1]===i)))orgPairs.push([i,j]);});});
const orgLineG=new THREE.BufferGeometry();orgLineG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(orgPairs.length*6),3));
orgLineG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(orgPairs.length*6),3));
const orgLines=new THREE.LineSegments(orgLineG,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.9,blending:THREE.AdditiveBlending}));orgLines.frustumCulled=false;org.add(orgLines);
const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,4),cellMat.clone());org.add(core);
const coreLight=new THREE.PointLight(0xff88cc,8,14,1.4);org.add(coreLight);
let orgRot=0,orgVel=.08,orgDone=false;


/* ===== 화면 가득: 만화경 배경 · 축하 꽃가루 · 길게 눌러 화면 가득 보기 ===== */
// 2026-12-02 소유자: 전체화면으로 화려하게. 모든 장의 뒤를 그 장 작품으로 만든 만화경이 화면 가득 채우고(박자에 맞춰 숨 쉼),
// 무언가를 해내면(burst) 만화경이 환하게 터지며 화면 전체에 꽃잎이 쏟아짐. 작품을 길게 누르면 카메라가 그 작품 속으로 들어가 화면을 가득 채움.
const kalMat=new THREE.ShaderMaterial({uniforms:{map:{value:M('bloom').still},map2:{value:M('bloom').still},uMix:{value:1},uT:{value:0},uAmt:{value:.3},uAsp:{value:innerWidth/innerHeight},uSeg:{value:8},uZoom:{value:1.1}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.9999,1.);}',
  fragmentShader:`uniform sampler2D map,map2;uniform float uT,uAmt,uAsp,uSeg,uZoom,uMix;varying vec2 vUv;
  void main(){vec2 p=(vUv-.5)*vec2(uAsp,1.);float r=length(p);float a=atan(p.y,p.x)+uT*.012;float s=6.2831853/uSeg;a=mod(a,s);a=abs(a-s*.5);
    vec2 q=vec2(cos(a),sin(a))*r*uZoom+vec2(.5,.47);q=abs(mod(q,2.)-1.);
    vec3 c=mix(texture2D(map2,q).rgb,texture2D(map,q).rgb,uMix);float v=smoothstep(1.25,.05,r);gl_FragColor=vec4(c*uAmt*(.35+.65*v),1.);
    #include <colorspace_fragment>
  }`,depthTest:false,depthWrite:false});
const kal=new THREE.Mesh(new THREE.PlaneGeometry(2,2),kalMat);kal.frustumCulled=false;kal.renderOrder=-10;scene.add(kal);
const KAL_BASE=[.34,.22,.12,.26,.24,.2,.22,.34],KAL_SEG=[6,8,10,12,6,8,6,12];
let kalBoost=0,kalShow=0,kalAmt=.3,kalCur=M('bloom').still,kalSpin=0,kalT=0,kalOver=null,kalOverT=0,lastNet='nouveau2',lastRub='kiss',rubSpeed=0;
function kalId(){if(dive)return dive.id;if(kalOver&&kalOverT>0)return kalOver;
  return ['bloom',CH1[tvs[0].ch],'arch',lastNet,lastRub,OH_IDS[ohFront],night>.5?'moon':'sun','gold'][ch]||'bloom';}
// 화면 가득 꽃잎(카메라에 붙어 있음)
scene.add(camera);
const bFx=makeFrags(110,camera,{depthTest:false,order:20});let bAtlas=null;
function burst(id,k=1){kalBoost=Math.max(kalBoost,.55*k);kalSpin=.6*k;kalOver=id;kalOverT=5;
  const at=atlasFrom([id]);if(at.ok<8){at.dispose();return;}if(bAtlas)bAtlas.dispose();bAtlas=at;bFx.mat.uniforms.atlas.value=at;bFx.pts.visible=true;
  const n=Math.round(42*k),ar=camera.aspect;for(let j=0;j<n;j++){const a=rnd(0,Math.PI*2),r0=rnd(.15,.7),sp=rnd(.9,2.2);
    spawn(bFx,Math.cos(a)*r0*ar,Math.sin(a)*r0,-3-rnd(0,1.2),Math.cos(a)*sp*ar,Math.sin(a)*sp,rnd(-.2,.2),rnd(2.8,4.2),rnd(.16,.42),(Math.random()*16)|0,.92,0);}}
function stepConfetti(dt){stepFrags(bFx,dt);}
// 길게 누르면 화면 가득
const DIVE=[];function divable(mesh,id,w,h,chk,face){DIVE.push({mesh,id,w,h,ch:chk,face});}
tvs.forEach(o=>DIVE.push({mesh:o.scr,get id(){return CH1[o.ch];},w:o.geo.parameters.width,h:o.geo.parameters.height,ch:1}));
divable(gate,'gaudi',6.4,3.6,2);spires.forEach(m=>divable(m,'spire',1.9,3.4,2));
nodes.forEach(n=>{const r=n.userData.disc.geometry.parameters.radius;divable(n.userData.disc,n.userData.id,r*2,r*2,3,true);});
paints.forEach(p=>{const s=p.userData.cv.geometry.parameters.width;divable(p.userData.cv,p.userData.id,s,s,4);});
ohPanels.forEach((m,i)=>divable(m,OH_IDS[i],m.geometry.parameters.width,m.geometry.parameters.height,5));
divable(moonM,'moon',4.6,4.6,6);divable(sunM,'sun',4.6,4.6,6);
let dive=null,diveY=0;
function startDive(e){dive=e;diveY=scrollY;document.body.classList.add('diving');snd.dive(true);kalBoost=Math.max(kalBoost,.5);kalSpin=.8;updateWant();
  sayNow(TITLE[e.id]||'');if(e.id){woke.add(e.id);}}
function endDive(){if(!dive)return;dive=null;document.body.classList.remove('diving');snd.dive(false);updateWant();}
function diveGoal(){const m=dive.mesh;const P=m.getWorldPosition(V(0,0,0));let N;
  if(dive.face)N=camera.position.clone().sub(P).normalize();else{N=V(0,0,1).applyQuaternion(m.getWorldQuaternion(new THREE.Quaternion()));if(m.material.side===THREE.DoubleSide&&N.dot(camera.position.clone().sub(P))<0)N.negate();}
  const sc=m.getWorldScale(V(0,0,0));const w=dive.w*sc.x,h=dive.h*sc.y;const tf=Math.tan(camera.fov*Math.PI/360);
  const d=Math.min(h/2/tf,w/2/(tf*camera.aspect))*1.02;return [P.clone().add(N.multiplyScalar(Math.max(.4,d))),P];}
function pickDive(x,y){setRay(x,y);const list=DIVE.filter(e=>e.ch===ch&&e.mesh.visible&&!(ch===6&&((e.id==='moon')!==(night>.5))));
  const h=ray.intersectObjects(list.map(e=>e.mesh),false)[0];return h?list.find(e=>e.mesh===h.object):null;}
$('dive-x').addEventListener('click',e=>{e.stopPropagation();endDive();});

/* ---------- 상태 ---------- */
let ch=0,chP=0;
const secs=[...document.querySelectorAll('.ch')];let secTop=[];
function measure(){secTop=secs.map(s=>{const r=s.getBoundingClientRect();return [r.top+scrollY,r.height];});}
measure();addEventListener('load',measure);
addEventListener('resize',()=>{measure();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);[dust,rubFx,bFx].forEach(F=>F.mat.uniforms.uScale.value=ptScale());});
function readScroll(){const mid=scrollY+innerHeight*.5;let k=0;for(let i=0;i<secTop.length;i++)if(mid>=secTop[i][0])k=i;
  const [top,h]=secTop[k]||[0,1];chP=clamp((mid-top)/h,0,1);
  if(k!==ch){ch=k;document.body.dataset.ch=ch;holdCell=holdFly=false;selNode=null;tempLine.visible=false;if(dive)endDive();updateWant();snd.chapter(ch);kalBoost=Math.max(kalBoost,.35);kalSpin=.8;}}
// 지금 장에 필요한 영상만 재생
function chapterIds(k){switch(k){case 0:return born>.3?KID_IDS.slice(0,0):[];case 1:return [...new Set(tvs.map(o=>CH1[o.ch]))];case 2:return ['tunnel','gaudi','spire','arch'];
  case 3:{const on=nodes.filter(n=>n.userData.lit>0||links.some(l=>l.a===n.userData.i||l.b===n.userData.i)).map(n=>n.userData.id);return on.slice(-6);}
  case 4:return paints.filter(p=>p.userData.alive>.15).map(p=>p.userData.id);case 5:return [OH_IDS[ohFront]];case 6:return night>.5?['moon']:['sun'];default:return [];}}
function updateWant(){const w=new Set(chapterIds(ch));if(dive)w.add(dive.id);w.forEach(id=>need(id,true));IDS.forEach(id=>want(id,w.has(id)));}
setInterval(()=>{if(started)updateWant();},500);

/* ---------- 카메라 ---------- */
const camPos=V(0,3,9),camLook=V(0,2.6,0);let theta=0,dragTheta=0,lastTouch=0,tX=0,tY=0;
function camGoal(k){if(dive)return diveGoal();const c=C(k);const sw=Math.sin(theta+dragTheta+tX*.45),cw=Math.cos(theta+dragTheta+tX*.45);
  switch(k){
    case 0:{const r=PORTRAIT?8.5:7;return [V(c.x+sw*r,2.9+tY*.8,c.z+cw*r),V(c.x,2.6,c.z)];}
    case 1:{const r=PORTRAIT?10.5:9;return [V(c.x+Math.sin(tX*.3)*1.5,3.1+tY,c.z+r),V(c.x,2.6,c.z)];}
    case 2:{const z=c.z+8-flyZ;return [V(c.x+tX*.9,TUN_Y-tY*.5,z),V(c.x+tX*2.4,TUN_Y+tY*.8,z-10)];}
    case 3:{const r=PORTRAIT?9.6:9.5;return [V(c.x+tX*1.2,3.1+tY,c.z+r),V(c.x,3.1,c.z)];}
    case 4:{const r=PORTRAIT?9.4:8.4;return [V(c.x+tX*1.4,2.9+tY*.8,c.z+r),V(c.x,2.9,c.z)];}
    case 5:{const r=PORTRAIT?8.6:10;return [V(c.x,3.3+tY*.6,c.z+OH_R+r-2.6),V(c.x,2.4,c.z)];}
    case 6:{return [V(c.x+tX*.8,3.2+tY*.6,c.z+9.5),V(c.x,4,c.z-2)];}
    default:{const r=PORTRAIT?12:10;return [V(c.x+sw*.0,3.2+tY,c.z+r),V(c.x,3,c.z)];}}}

/* ---------- 손 ---------- */
const ray=new THREE.Raycaster();const ndc=new THREE.Vector2();const cv=renderer.domElement;
function setRay(x,y){ndc.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(ndc,camera);}
function pick(x,y){setRay(x,y);
  if(ch===0){const h=ray.intersectObject(cell,false)[0];return h?{what:'cell',p:h.point}:null;}
  if(ch===1){const h=ray.intersectObject(robot,true)[0];if(!h)return null;let o=h.object;while(o&&o.parent!==robot)o=o.parent;const t=tvs.find(t=>t.g===o);return {what:t?'tv':'robot',tv:t,p:h.point};}
  if(ch===2){return {what:'fly'};}
  if(ch===3){const h=ray.intersectObjects(nodes.map(n=>n.userData.disc),false)[0];return h?{what:'node',node:h.object.userData.node,p:h.point}:null;}
  if(ch===4){const h=ray.intersectObjects(paints.map(p=>p.userData.cv),false)[0];return h?{what:'paint',paint:h.object.userData.paint,p:h.point}:null;}
  if(ch===5){const h=ray.intersectObject(ohRing,true)[0];return h?{what:'oh',p:h.point}:null;}
  if(ch===6){const h=ray.intersectObjects([moonM,sunM],false)[0];return h?{what:'sky',p:h.point}:null;}
  if(ch===7){const h=ray.intersectObjects(orgNodes,false)[0];if(h)return {what:'orgnode',n:h.object,p:h.point};const h2=ray.intersectObject(core,false)[0];return h2?{what:'org',p:h2.point}:null;}
  return null;}
cv.addEventListener('touchstart',e=>{const t=e.touches[0];if(t&&ch!==2&&pick(t.clientX,t.clientY))e.preventDefault();},{passive:false});
let mode=null,down=null,px=0,py=0,rubAcc=0;
let pressT=0;
cv.addEventListener('pointerdown',e=>{lastTouch=performance.now();if(dive){endDive();mode=null;down=null;return;}
  clearTimeout(pressT);if(ch!==2||arrived){const x0=e.clientX,y0=e.clientY;pressT=setTimeout(()=>{if(!down||down.moved)return;const d=pickDive(x0,y0);if(d){down.dived=true;holdCell=holdFly=false;mode=null;startDive(d);}},560);}
  const h=pick(e.clientX,e.clientY);down={x:e.clientX,y:e.clientY,h,t:performance.now()};px=e.clientX;py=e.clientY;
  if(!h){mode=e.pointerType==='mouse'?'orbit':null;if(mode)cv.setPointerCapture(e.pointerId);return;}
  if(h.what==='fly'){mode='fly';holdFly=true;return;}
  cv.setPointerCapture(e.pointerId);
  if(h.what==='cell'){mode='cell';holdCell=true;}
  else if(h.what==='tv'||h.what==='robot'){mode='robot';}
  else if(h.what==='node'){mode='node';}
  else if(h.what==='paint'){mode='rub';rub(h);}
  else if(h.what==='oh'){mode='oh';}
  else if(h.what==='sky'){mode='sky';}
  else if(h.what==='orgnode'||h.what==='org'){mode='org';}});
cv.addEventListener('pointermove',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)down.moved=true;if(!mode)return;const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;lastTouch=performance.now();
  if(mode==='orbit'){dragTheta-=dx*.005;return;}
  if(mode==='robot'){robotVel=dx*.012/.016;robotRot+=dx*.012;return;}
  if(mode==='oh'){ohVel=dx*.01/.016;ohRot+=dx*.01;headRef=null;return;}
  if(mode==='org'){orgRot+=dx*.01;orgVel=dx*.01/.016;return;}
  if(mode==='rub'){rubAcc+=Math.hypot(dx,dy);if(rubAcc>14){rubAcc=0;const h=pick(e.clientX,e.clientY);if(h&&h.what==='paint')rub(h);}return;}
  if(mode==='node'&&down&&down.h){setRay(e.clientX,e.clientY);const a=down.h.node.position;const d=a.distanceTo(camera.position);
    const p=ray.ray.at(d*.98,V(0,0,0));tempLine.geometry.setFromPoints([a,p]);tempLine.computeLineDistances();tempLine.visible=true;}});
function up(e){clearTimeout(pressT);if(down&&down.dived){mode=null;down=null;return;}const moved=down?Math.hypot(e.clientX-down.x,e.clientY-down.y):99;const h=down&&down.h;
  if(mode==='cell')holdCell=false;
  if(mode==='fly')holdFly=false;
  if(mode==='robot'&&moved<10&&h&&h.tv){setChannel(h.tv,(h.tv.ch+1)%CH1.length);}
  if(mode==='node'&&h){tempLine.visible=false;
    if(moved>=12){const h2=pick(e.clientX,e.clientY);if(h2&&h2.what==='node'&&h2.node!==h.node){link(h.node,h2.node);selNode=null;}}
    else{if(selNode&&selNode!==h.node){link(selNode,h.node);selNode=null;}else{selNode=h.node;selNode.userData.lit=Math.max(selNode.userData.lit,.6);snd.select(h.node.userData.i);sayNow(TITLE[h.node.userData.id]);}}}
  if(mode==='sky'&&moved<10){nightT=night>.5?0:1;if(nightT===1&&sunrises>0)sunDone=true;if(nightT===0){sunrises++;burst('sun',.7);}snd.sun(nightT===0);}
  if(mode==='org'&&moved<10&&h&&h.what==='orgnode'){const id=h.n.userData.id;wakeChain(orgNodes.indexOf(h.n));snd.tap(IDS.indexOf(id));kalBoost=Math.max(kalBoost,.5);kalOver=id;kalOverT=3;sayNow(TITLE[id]);}
  mode=null;down=null;}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function rub(h){const g=h.paint;const u=g.userData;const before=u.alive;u.alive=Math.min(1,u.alive+.022);petals(h.p,2,ART_IDS.indexOf(u.id));rubSpeed=1;lastRub=u.id;
  if(before<.15&&u.alive>=.15)updateWant();if(before<1&&u.alive>=1){snd.wake(ART_IDS.indexOf(u.id));burst(u.id,.7);sayNow(TITLE[u.id]+t(' — 깨어났어요'));}
}

/* ---------- 글 ---------- */
let lastMsg='',sayHold=0;function say(m){if(performance.now()<sayHold||m===lastMsg)return;lastMsg=m;const s=$('status');s.style.opacity=0;setTimeout(()=>{s.textContent=m;s.style.opacity=.92;},300);}
function sayNow(m){lastMsg='';sayHold=0;say(m);sayHold=performance.now()+2600;}
function showCaption(h,p){h=t(h);p=t(p);const c=$('caption');c.querySelector('h2').textContent=h;c.querySelector('p').innerHTML=p;c.style.opacity=1;setTimeout(()=>c.style.opacity=0,5500);}
function statusText(){const s0=statusText0();if(!IS_MOBILE||dive)return s0;const H={1:synced?'':' · '+t('흔들면 채널이 뒤섞여요'),2:arrived?'':' · '+t('흔들면 훅 날아가요'),3:netDone?'':' · '+t('흔들면 꽃이 이어져요'),4:paintsDone?'':' · '+t('폰을 천천히 좌우로 기울여 그림을 비춰 보세요'),7:' · '+t('흔들거나 폰 뒷면을 두드리면 세포가 깨어나요')};return s0+(H[ch]||'');}
function statusText0(){
  if(dive)return (TITLE[dive.id]||'')+' · '+t('아무 데나 누르면 돌아가요');
  if(ch===0)return bornDone?t('세포가 갈라져 여섯 개의 조각이 태어났어요. 아래로 내려가 보세요.'):cellHeld()?t('두근… {n} / 4',{n:beats}):IS_MOBILE?t('폰을 두 손으로 들고 가만히 있어 보세요'):t('빛나는 세포를 꾹 누르고 있어 보세요.');
  if(ch===1){if(synced)return t('모든 화면이 하나의 채널로 — 하나의 몸이 됐어요.');const first=tvs[0].ch;const same=tvs.filter(o=>o.ch===first).length;
    return IS_MOBILE?t('같은 채널 {n} / {m} · 폰 뒷면을 톡톡 두드리면 채널이 맞춰져요',{n:same,m:tvs.length}):same>1?t('같은 채널 {n} / {m} · TV를 눌러 채널을 맞춰 보세요',{n:same,m:tvs.length}):t('TV를 누르면 채널이 바뀌어요 · 끌면 로봇이 돌아요');}
  if(ch===2)return arrived?t('신전에 닿았어요 · 쇼니가우디 《Becoming one》'):flyV>.5?t('빛의 터널을 날아가는 중…'):t('꾹 누르거나 폰을 앞으로 기울이면 날아가요');
  if(ch===3)return netDone?t('모든 꽃이 하나의 신경망으로 이어졌어요.'):links.length?t('이어진 꽃 {n} / {m} · 더 이어 보세요',{n:netBiggest,m:NET_IDS.length}):selNode?t('이어 줄 다른 꽃을 눌러요'):t('꽃 하나를 누르고, 이어 줄 다른 꽃을 눌러요');
  if(ch===4){const n=paints.filter(p=>p.userData.alive>=1).length;return paintsDone?t('네 점의 명화가 모두 숨을 쉬어요.'):n?t('깨어난 그림 {n} / 4 · 다른 그림도 문질러 보세요',{n}):t('잠든 그림을 문지르면 깨어나요');}
  if(ch===5)return `${OH_NAME[ohFront]} — ${TITLE[OH_IDS[ohFront]]}${ohDone?' · '+t('모든 기운을 만났어요'):''}`;
  if(ch===6)return night>.5?t('달이 떠 있어요 · 폰을 엎었다 들거나 눌러서 해를 띄워 보세요'):t('해가 떴어요 · 다시 누르면 달이 떠요');
  if(ch===7){const n=orgNodes.filter(m=>woke.has(m.userData.id)).length;return t('깨어난 세포 {n} / {m}',{n,m:IDS.length});}
  return '';}

/* ---------- 들어가기 ---------- */
let started=false;
$('enter').addEventListener('click',()=>{started=true;snd.start();
  if(IS_MOBILE){try{sensor.enable();}catch(e){}try{keepAwake();}catch(e){}}
  // 첫 장에서 쓸 영상은 누른 순간에 미리 깨움(아이폰 자동 재생)
  ['robot','dog','robot2','robot3','cello','cellotv'].forEach(id=>{want(id,true);setTimeout(()=>{if(ch!==1)want(id,false);},400);});
  const i=$('intro');i.style.opacity=0;setTimeout(()=>i.remove(),1000);measure();updateWant();});
$('mute').addEventListener('click',()=>{muted=!muted;snd.setMuted(muted);$('mute').textContent=muted?t('소리 켜기'):t('소리 끄기');});
sensor.onFaceDown&&sensor.onFaceDown(d=>{if(ch!==6)return;if(d){wasDown=true;if(sunrises>0&&nightT===0)sunDone=true;nightT=1;snd.sun(false);}else if(wasDown){wasDown=false;nightT=0;sunrises++;snd.sun(true);burst('sun',.8);}});
// 2026-12-04 소유자(센서 체험을 더 다채롭게): 휴대폰에서 장마다 몸으로 하는 동작을 하나씩 더함
if(IS_MOBILE){
  sensor.onShake&&sensor.onShake(()=>{if(!started||dive)return;
    if(ch===1&&!synced){tvs.forEach((o,i)=>setTimeout(()=>setChannel(o,Math.floor(Math.random()*CH1.length)),i*70));sayNow(t('흔들었더니 채널이 한꺼번에 뒤섞였어요'));}
    else if(ch===2&&!arrived){holdFly=true;setTimeout(()=>{holdFly=false;},900);sayNow(t('훅 — 터널 속으로 날아가요'));}
    else if(ch===3&&!netDone){const deg=nodes.map((n,i)=>[links.filter(l=>l.a===i||l.b===i).length,i]).sort((a,b)=>a[0]-b[0]);const a=deg[0][1];const b=deg.find(d=>d[1]!==a&&!links.some(l=>(l.a===a&&l.b===d[1])||(l.a===d[1]&&l.b===a)));if(b){link(nodes[a],nodes[b[1]]);sayNow(t('흔들었더니 두 꽃이 이어졌어요'));}}
    else if(ch===7){const sleep=orgNodes.filter(n=>!woke.has(n.userData.id));if(sleep.length){const n=sleep[Math.floor(Math.random()*sleep.length)];const id=n.userData.id;wakeChain(orgNodes.indexOf(n));snd.tap(IDS.indexOf(id));kalBoost=Math.max(kalBoost,.5);kalOver=id;kalOverT=3;sayNow(TITLE[id]);}}
  });
  // 폰 뒷면 두드리기(2026-12-06 소유자: 손가락이 가려 변화가 안 보이는 체험 대신)
  sensor.onKnock&&sensor.onKnock(()=>{if(!started||dive)return;
    if(ch===1&&!synced){const cnt={};tvs.forEach(o=>{cnt[o.ch]=(cnt[o.ch]||0)+1;});const maj=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];const off=tvs.filter(o=>o.ch!==maj);if(off.length){off.forEach((o,i)=>setTimeout(()=>setChannel(o,(o.ch+1)%CH1.length),i*60));sensor.vibrate(8);}}
    else if(ch===6){if(night>.5){nightT=0;sunrises++;snd.sun(true);burst('sun',.8);}else{if(sunrises>0)sunDone=true;nightT=1;snd.sun(false);}}
    else if(ch===7){const sleep=orgNodes.filter(n=>!woke.has(n.userData.id));if(sleep.length){const n=sleep[Math.floor(Math.random()*sleep.length)];const id=n.userData.id;wakeChain(orgNodes.indexOf(n));snd.tap(IDS.indexOf(id));kalBoost=Math.max(kalBoost,.5);kalOver=id;kalOverT=3;sayNow(TITLE[id]);}}
  });
  // 4 명화: 폰을 천천히 좌우로 기울이면 손전등처럼 비춘 그림이 조금씩 깨어남
  let lastTX=null;setInterval(()=>{if(!started||ch!==4||!sensor.on||dive||paintsDone){lastTX=null;return;}
    const tx=sensor.tiltX;if(lastTX==null){lastTX=tx;return;}const mv=Math.abs(tx-lastTX);lastTX=tx;if(mv<.004)return;
    const sorted=paints.slice().sort((a,b)=>a.getWorldPosition(V(0,0,0)).x-b.getWorldPosition(V(0,0,0)).x);
    const k=clamp(Math.round((clamp(tx,-.7,.7)+.7)/1.4*(sorted.length-1)),0,sorted.length-1);const g=sorted[k];if(g.userData.alive>=1)return;
    rub({paint:g,p:g.getWorldPosition(V(0,0,0)).add(V(rnd(-.5,.5),rnd(-.5,.5),.2))});},180);
}

/* ===== 초연결 (2026-12-04 소유자: 체험이 불명확 · 더 화려하고 꽉 차게 · 모든 것이 초연결 테마) =====
   장마다 '할 일' 하나(GOAL)와 진행(prog 0~1)이 있고, 다 하면 그 장이 '연결'됨(linked) → 위 연결 지도(#net) 점이 켜지고,
   하늘을 가로지르는 빛의 등뼈(backbone)에서 그 장 구간이 밝아지며, 장에서 등뼈로 오른 빛이 유기체(7장)까지 흘러감.
   화면 아래 미션 칸(#mission) = 손짓 아이콘 + 할 일 + 지금 상황 + 진행 막대. 3초 넘게 손대지 않으면 해야 할 곳에 손짓(#hand)이 뜸.
   배경엔 그 장을 둘러싼 연결망(plexus, 점과 선 위로 불꽃이 오감) — 진행할수록 밝아짐. */
const CHN=['세포 하나','TV의 몸','빛의 신전','꽃의 신경망','명화의 숨','오행','해와 달','하나의 유기체'].map(x=>t(x));
const GOAL=[IS_MOBILE?'폰을 가만히 들어 세포 깨우기':'세포를 꾹 눌러 깨우기','TV 일곱 대를 한 채널로 잇기','빛의 터널을 날아 신전에 닿기','꽃 열 송이를 하나로 잇기','잠든 명화 네 점 깨우기','고리를 돌려 세 기운 만나기','해와 달을 한 바퀴 잇기','잠든 세포를 깨워 모두 잇기'].map(x=>t(x));
const GEST=['hold','tap','hold','link','rub','drag',IS_MOBILE?'flip':'tap','tap'];
// 체험 방법 안내(2026-12-05 소유자: 자연선택처럼 — 장에 들어올 때 반투명 아이콘으로)
const coach=makeCoach();
const COACH=(IS_MOBILE?[
  ['still:폰을 들고 가만히'],['knock:폰 뒷면 톡톡','shake:흔들어 뒤섞기','drag:끌어서 돌리기'],['tilt:앞으로 기울이기','scroll:스크롤','hold:꾹 누르면 날아가요'],
  ['tap:두 꽃을 차례로 누르기','drag:끌어서 잇기','shake:흔들어 잇기'],['tilt:천천히 기울여 비추기','rub:문질러도 돼요'],['turn:몸을 돌려 고리 돌리기','drag:끌어서 돌리기'],
  ['flip:엎었다 들기','knock:폰 뒷면 톡톡'],['shake:흔들어 깨우기','knock:폰 뒷면 톡톡']]:[
  ['hold:세포를 꾹 누르기'],['tap:TV 클릭해 채널 바꾸기','drag:끌어서 돌리기'],['hold:꾹 누르면 날아가요','scroll:스크롤'],
  ['tap:두 꽃을 차례로 클릭','drag:끌어서 잇기'],['drag:명화 위를 끌며 문지르기'],['drag:끌어서 고리 돌리기'],['tap:해·달 클릭'],['tap:세포 클릭해 깨우기']]
).map(a=>a.map(x=>{const i=x.indexOf(':');return x.slice(0,i+1)+t(x.slice(i+1));}));
const linked=new Array(CH_N).fill(false);let linkN=0,sunDone=false,lastAct=performance.now(),actCh=-1;
function prog(k){switch(k){
  case 0:return bornDone?1:clamp((beats+(cellHeld()?beatT/.85:0))/4,0,1);
  case 1:{if(synced)return 1;const c={};tvs.forEach(o=>c[o.ch]=(c[o.ch]||0)+1);return (Math.max(...Object.values(c))-1)/(tvs.length-1);}
  case 2:return arrived?1:clamp(flyZ/(TUN_L-16),0,1);
  case 3:return netDone?1:(netBiggest-1)/(NET_IDS.length-1);
  case 4:return paintsDone?1:paints.reduce((a,p)=>a+Math.min(1,p.userData.alive),0)/paints.length;
  case 5:return ohDone?1:(ohSeen.size-1)/(OH_N-1);
  case 6:return sunDone?1:sunrises>0?.5:0;
  case 7:return orgDone?1:orgNodes.filter(m=>woke.has(m.userData.id)).length/IDS.length;}return 0;}
// 손짓 아이콘
const GSVG={
  tap:'<circle class="r" cx="24" cy="24" r="14"/><circle class="f" cx="24" cy="24" r="7"/>',
  hold:'<circle class="r" cx="24" cy="24" r="17"/><circle class="f" cx="24" cy="24" r="8"/>',
  drag:'<path class="s" d="M8 24H40"/><path class="r" d="M12 19l-5 5 5 5M36 19l5 5-5 5"/><circle class="f" cx="24" cy="24" r="7"/>',
  rub:'<path class="s" d="M10 16L38 20 10 26 38 32"/><circle class="f" cx="24" cy="24" r="7"/>',
  link:'<circle class="r" cx="11" cy="32" r="5"/><circle class="r" cx="37" cy="16" r="5"/><path class="s" d="M14 30L34 18"/><circle class="f" cx="24" cy="24" r="6"/>',
  flip:'<g class="ph"><rect class="r" x="15" y="7" width="18" height="34" rx="4"/><circle class="f" cx="24" cy="35" r="2.5"/></g><path class="s" d="M6 24a18 7 0 0 0 36 0"/>',
  tilt:'<g class="ph"><rect class="r" x="15" y="7" width="18" height="34" rx="4"/><circle class="f" cx="24" cy="35" r="2.5"/></g>',
  spin:'<g class="ph"><circle class="s" cx="24" cy="24" r="16"/><circle class="f" cx="24" cy="8" r="5"/></g>'};
const gIcon=g=>`<svg class="g g-${g}" viewBox="0 0 48 48">${GSVG[g]}</svg>`;
// 연결 지도
const netSvg=$('net-svg');{let h='';for(let i=0;i<CH_N-1;i++)h+=`<line class="ln" data-i="${i}" x1="${12+i*29.7}" y1="11" x2="${12+(i+1)*29.7}" y2="11"/>`;
  for(let i=0;i<CH_N;i++)h+=`<circle class="dt" data-k="${i}" cx="${12+i*29.7}" cy="11" r="5"/>`;h+='<circle class="cur" cx="12" cy="11" r="7"/>';netSvg.innerHTML=h;}
netSvg.addEventListener('click',e=>{const k=e.target.dataset&&e.target.dataset.k;if(k==null)return;const s=secs[+k];if(s)scrollTo({top:s.offsetTop+(+k===7?0:innerHeight*.25),behavior:'smooth'});});
function drawNet(){netSvg.querySelectorAll('.dt').forEach((c,i)=>c.classList.toggle('on',linked[i]));
  netSvg.querySelectorAll('.ln').forEach((l,i)=>l.classList.toggle('on',linked[i]&&linked[i+1]));
  const cu=netSvg.querySelector('.cur');cu.setAttribute('cx',12+ch*29.7);$('net-n').textContent=t('초연결')+` ${linkN} / ${CH_N}`;}
let misCh=-1,misG='';
function drawMission(){const k=ch;if(k!==misCh){misCh=k;$('m-goal').textContent=GOAL[k];}if(started&&!dive&&!linked[k])coach.once('ch'+k,COACH[k],{title:GOAL[k],sub:k>0&&k<7?t('작품을 길게 누르면 그 속으로 들어가요'):''});
  const g=GEST[k];if(g!==misG){misG=g;$('m-ico').innerHTML=gIcon(g);$('hand').innerHTML=gIcon(g);}
  $('m-bar').firstChild.style.transform=`scaleX(${prog(k).toFixed(3)})`;$('mission').classList.toggle('done',linked[k]);}
// 빛의 등뼈: 장 가운데들을 하늘 높이 꿰는 굵은 빛 줄기 + 장마다 내려오는 줄
const BB_V=`#include <fog_pars_vertex>
varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`;
const BB_F=`#include <fog_pars_fragment>
uniform float uT,uLit[8],uSeg,uBoltS,uBoltT,uBase,uRep;uniform vec3 uCol;varying vec2 vUv;varying vec3 vN;
void main(){float x=vUv.x*uSeg;int i=int(clamp(floor(x),0.,7.));float lit=uLit[i];
  float rim=pow(1.-abs(vN.z),1.5);float s=fract(vUv.x*uRep-uT*(.25+lit*.35));float p=smoothstep(0.,.05,s)*smoothstep(.16,.05,s);
  float b=uBoltT>0.?exp(-pow((vUv.x-(uBoltS+uBoltT*.22))*60.,2.))*2.6:0.;
  vec3 c=uCol*((uBase+lit*.55)*(.35+.65*rim)+p*(.25+lit*1.4))+vec3(1.,.95,.85)*b;
  gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
function bbMat(seg,rep,col){return new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uT:{value:0},uLit:{value:new Array(8).fill(0)},uSeg:{value:seg},uBoltS:{value:0},uBoltT:{value:-1},uBase:{value:.18},uRep:{value:rep},uCol:{value:new THREE.Color(col)}}),
  vertexShader:BB_V,fragmentShader:BB_F,fog:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});}
const BB_Y=8.6,BB_Z=-7.5;const bbPts=[V(-30,BB_Y,BB_Z)];for(let k=0;k<CH_N;k++)bbPts.push(V(k*GAP,BB_Y+Math.sin(k*1.7)*.9,BB_Z+Math.cos(k*1.3)*1.2),V(k*GAP+GAP/2,BB_Y+1.6+Math.sin(k)*.8,BB_Z-2));
bbPts.push(V(CH_N*GAP+10,BB_Y,BB_Z));
const bbCurve=new THREE.CatmullRomCurve3(bbPts);
// uv.x → 장 번호: 장 k 가운데 = 점 1+2k. 길이 비율로 대략 맞도록 uSeg는 장 구간 수로(앞뒤 여분 포함 보정)
const bbMatM=bbMat(1,1,0xffc98a);
const bbMesh=new THREE.Mesh(new THREE.TubeGeometry(bbCurve,IS_MOBILE?420:700,.13,8,false),bbMatM);bbMesh.frustumCulled=false;scene.add(bbMesh);
// 장 구간을 uv.x로 바꾸는 표(TubeGeometry uv.x는 곡선 매개변수 u = 길이 비율)
const bbU=[];{const L=bbCurve.getLengths(2000),tot=L[L.length-1];for(let k=0;k<=CH_N;k++){const x=k*GAP-GAP/2;let lo=0;for(let i=0;i<L.length;i++){const p=bbCurve.getPointAt(i/(L.length-1));if(p.x>=x){lo=i/(L.length-1);break;}lo=1;}bbU.push(lo);}}
// 셰이더는 같은 간격으로 나누므로, uv를 구간에 맞게 다시 매김
{const uv=bbMesh.geometry.attributes.uv;for(let i=0;i<uv.count;i++){const u=uv.getX(i);let k=0;while(k<CH_N-1&&u>bbU[k+1])k++;const a=bbU[k],b=bbU[k+1];uv.setX(i,(k+clamp((u-a)/(b-a),0,1))/CH_N);}uv.needsUpdate=true;}
bbMatM.uniforms.uSeg.value=CH_N;bbMatM.uniforms.uRep.value=CH_N*7;
const ANCH=[V(0,3.7,0),V(GAP,5.6,-.3),V(2*GAP,6.7,8),V(3*GAP,3.1,-1.8),V(4*GAP,4.6,-.6),V(5*GAP,2.4,0),V(6*GAP,4.2,-2.3),V(7*GAP,3,0)];
const drops=ANCH.map((A,k)=>{const top=bbCurve.getPointAt(clamp((bbU[k]+bbU[k+1])/2,0,1));const mid=A.clone().lerp(top,.5).add(V(0,0,-2.5));
  const m=bbMat(1,6,0xffc98a);m.uniforms.uBase.value=.1;const mesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([A,mid,top]),64,.05,6,false),m);mesh.frustumCulled=false;scene.add(mesh);return m;});
let bolt=null;
// 연결망(plexus): 지금 장을 둘러싼 점과 선, 선 위로 불꽃
const PX_N=IS_MOBILE?150:240;const pxPos=[];
while(pxPos.length<PX_N){const v=V(rnd(-1,1),rnd(-.55,1),rnd(-1,1));if(v.length()>1)continue;v.normalize().multiplyScalar(rnd(7.5,15));v.y+=3.2;if(v.z>2.5&&Math.abs(v.x)<7)continue;pxPos.push(v);}
const pxPairs=[];pxPos.forEach((a,i)=>{const d=pxPos.map((b,j)=>[a.distanceToSquared(b),j]).filter(x=>x[1]>i).sort((x,y)=>x[0]-y[0]);d.slice(0,2).forEach(([dd,j])=>{if(dd<30)pxPairs.push([i,j]);});});
const pxGroup=new THREE.Group();scene.add(pxGroup);
{const g=new THREE.BufferGeometry().setFromPoints(pxPos);const pm=new THREE.PointsMaterial({size:.16,map:DOT,color:0xfff0dd,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.7});
  const pts=new THREE.Points(g,pm);pts.frustumCulled=false;pxGroup.add(pts);pxGroup.userData.pm=pm;}
const pxLM=new THREE.ShaderMaterial({uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uT:{value:0},uAmt:{value:.3},uCol:{value:new THREE.Color(0xffd7a8)}}),
  vertexShader:`#include <fog_pars_vertex>
attribute float f;attribute float ph;varying float vF;varying float vPh;void main(){vF=f;vPh=ph;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`#include <fog_pars_fragment>
uniform float uT,uAmt;uniform vec3 uCol;varying float vF;varying float vPh;
void main(){float s=fract(vPh+uT*(.18+fract(vPh*7.)*.25));float sp=exp(-pow((vF-s)*14.,2.));gl_FragColor=vec4(uCol*(uAmt*.16+sp*uAmt*1.3),1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`,fog:true,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
{const P=[],F=[],PH=[];pxPairs.forEach(([a,b])=>{const A=pxPos[a],B=pxPos[b];P.push(A.x,A.y,A.z,B.x,B.y,B.z);F.push(0,1);const r=Math.random();PH.push(r,r);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('f',new THREE.Float32BufferAttribute(F,1));g.setAttribute('ph',new THREE.Float32BufferAttribute(PH,1));
  const ls=new THREE.LineSegments(g,pxLM);ls.frustumCulled=false;pxGroup.add(ls);}
const PX_COL=[0xff9ad5,0xffc98a,0xffd98a,0xffa8e0,0xffd7a8,0xd9e4ff,0xffe2a8,0xfff0dd];
// 연결되면
function connect(k){linked[k]=true;linkN=linked.filter(Boolean).length;drawNet();bolt={k,t:0};
  const toast=$('link-toast');toast.querySelector('b').textContent=`${linkN} / ${CH_N}`;toast.querySelector('span').textContent=CHN[k]+' · '+t('연결됐어요');
  toast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>toast.classList.remove('on'),3600);
  try{snd.wake(k);}catch(e){}
  if(linkN===CH_N)setTimeout(()=>{snd.win();burst('gold',1.3);showCaption('Super Hyper Connected','여덟 번의 연결이 하나의 유기체가 됐어요.<br>당신이 이은 모든 것이 함께 숨 쉬어요.');},1800);}
// 해야 할 곳
const _hv=V(0,0,0);
function hintTarget(k){
  if(k===0)return cell.position;
  if(k===1){const c={};tvs.forEach(o=>c[o.ch]=(c[o.ch]||0)+1);const maj=+Object.keys(c).sort((a,b)=>c[b]-c[a])[0];const o=tvs.find(o=>o.ch!==maj);return o?o.scr.getWorldPosition(_hv):null;}
  if(k===2)return camLook;
  if(k===3){const big=find(0);const comp=i=>find(i);if(selNode){const si=selNode.userData.i;const o=nodes.filter(n=>comp(n.userData.i)!==comp(si)).sort((a,b)=>a.position.distanceTo(selNode.position)-b.position.distanceTo(selNode.position))[0];return o?o.position:null;}
    const cnt={};NET_IDS.forEach((_,i)=>{const r=comp(i);cnt[r]=(cnt[r]||0)+1;});const n=nodes.slice().sort((a,b)=>cnt[comp(a.userData.i)]-cnt[comp(b.userData.i)])[0];return n.position;}
  if(k===4){const p=paints.filter(p=>p.userData.alive<1).sort((a,b)=>a.userData.alive-b.userData.alive)[0];return p?p.getWorldPosition(_hv):null;}
  if(k===5)return _hv.copy(ohRing.position).add(V(OH_R*.55,0,OH_R*.6));
  if(k===6)return (night>.5?moonM:sunM).position;
  if(k===7){let best=null,bz=-1e9;orgNodes.forEach(m=>{if(woke.has(m.userData.id))return;const p=m.getWorldPosition(V(0,0,0));const z=p.clone().sub(org.position).dot(camera.position.clone().sub(org.position).normalize());if(z>bz){bz=z;best=p;}});return best;}
  return null;}
function stepLinks(dt,t){
  for(let k=0;k<CH_N;k++)if(!linked[k]&&prog(k)>=.999)connect(k);
  if(ch!==actCh){actCh=ch;lastAct=performance.now();drawNet();}
  drawMission();
  // 손짓
  const hd=$('hand');let show=false;
  if(started&&!dive&&!linked[ch]&&performance.now()-lastAct>3200&&!mode){const p=hintTarget(ch);if(p){_hv.copy(p).project(camera);
    if(_hv.z<1&&Math.abs(_hv.x)<.95&&Math.abs(_hv.y)<.9){show=true;hd.style.transform=`translate(${(_hv.x*.5+.5)*innerWidth}px,${(-_hv.y*.5+.5)*innerHeight}px)`;}}}
  hd.classList.toggle('on',show);
  // 등뼈·내려오는 줄
  const L=bbMatM.uniforms.uLit.value;for(let k=0;k<CH_N;k++){L[k]+=((linked[k]?1:0)+(k===ch?.18:0)-L[k])*Math.min(1,dt*2);}
  bbMatM.uniforms.uT.value=t;
  drops.forEach((m,k)=>{m.uniforms.uT.value=t;m.uniforms.uLit.value[0]=L[k];});
  if(bolt){bolt.t+=dt;const dm=drops[bolt.k];
    if(bolt.t<1.2){dm.uniforms.uBoltS.value=0;dm.uniforms.uBoltT.value=bolt.t*3.8;bbMatM.uniforms.uBoltT.value=-1;}
    else{dm.uniforms.uBoltT.value=-1;const s=(bolt.k+.5)/CH_N;bbMatM.uniforms.uBoltS.value=s;bbMatM.uniforms.uBoltT.value=(bolt.t-1.2)*1.1;if(s+(bolt.t-1.2)*1.1*.22>1.02){bbMatM.uniforms.uBoltT.value=-1;bolt=null;}}}
  // 연결망
  const c=C(ch);pxGroup.position.lerp(V(c.x,0,c.z),Math.min(1,dt*1.6));pxGroup.rotation.y+=dt*.02;
  const amt=.35+.55*prog(ch)+(linked[ch]?.35:0)+kalShow*.6;pxLM.uniforms.uAmt.value+=(amt-pxLM.uniforms.uAmt.value)*Math.min(1,dt*2);pxLM.uniforms.uT.value=t;
  pxLM.uniforms.uCol.value.lerp(new THREE.Color(PX_COL[ch]),Math.min(1,dt));pxGroup.userData.pm.opacity=.45+.4*Math.min(1,pxLM.uniforms.uAmt.value);
}
cv.addEventListener('pointerdown',()=>{lastAct=performance.now();},true);
addEventListener('scroll',()=>{if(Math.abs(scrollY-(window._ly||0))>40){window._ly=scrollY;lastAct=Math.max(lastAct,performance.now()-1500);}},{passive:true});
// 유기체: 세포 하나를 깨우면 이웃 세포가 연쇄로 깨어남(초연결)
function wakeChain(i){const id=orgNodes[i].userData.id;woke.add(id);
  orgPairs.forEach(([a,b])=>{const j=a===i?b:b===i?a:-1;if(j<0)return;const jd=orgNodes[j].userData.id;if(woke.has(jd))return;setTimeout(()=>{if(!woke.has(jd)){woke.add(jd);snd.tap(IDS.indexOf(jd));}},180+Math.random()*260);});}

// AI 깊이로 입체(작품 사진 깊이 지도 → 앞으로 튀어나옴 + 결 그늘). ai.json이 있을 때만
function addRelief(mesh,id,k,vert=true){const mat=mesh.material;const R={dMap:{value:null},dK:{value:0},dS:{value:0},dTex:{value:new THREE.Vector2(1/384,1/384)}};mat.userData.relief=R;mesh.userData.reliefK=k;mesh.userData.reliefV=vert;
  if(vert&&mesh.geometry.type==='PlaneGeometry'){const p=mesh.geometry.parameters;mesh.geometry.dispose();mesh.geometry=new THREE.PlaneGeometry(p.width,p.height,IS_MOBILE?64:110,IS_MOBILE?64:110);}
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,R);
    s.vertexShader='uniform sampler2D dMap;uniform float dK;varying vec2 vDUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDUv=uv;transformed.z+=texture2D(dMap,uv).r*dK;');
    s.fragmentShader='uniform sampler2D dMap;uniform float dS;uniform vec2 dTex;varying vec2 vDUv;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
if(dS>0.){float hl=texture2D(dMap,vDUv-vec2(dTex.x,0.)).r,hr=texture2D(dMap,vDUv+vec2(dTex.x,0.)).r,hb=texture2D(dMap,vDUv-vec2(0.,dTex.y)).r,ht=texture2D(dMap,vDUv+vec2(0.,dTex.y)).r;
vec3 nn=normalize(vec3((hl-hr)*7.,(hb-ht)*7.,1.));float sh=.8+.3*dot(nn,normalize(vec3(-.45,.55,.7)));diffuseColor.rgb*=mix(1.,sh,dS);}`);};
  mat.customProgramCacheKey=()=>'relief';mat.needsUpdate=true;RELIEF.push({mesh,id,R});}
const RELIEF=[];
paints.forEach(p=>addRelief(p.userData.cv,p.userData.id,.2));
ohPanels.forEach((m,i)=>addRelief(m,OH_IDS[i],.16));
addRelief(gate,"gaudi",.1);spires.forEach(m=>addRelief(m,'spire',.22));
nodes.forEach(n=>addRelief(n.userData.disc,n.userData.id,0,false));
AIP.then(()=>{RELIEF.forEach(r=>{if(!AI.depth.has(r.id))return;TL.load(`assets/sho/d/${r.id}.webp?v=${AI.v}`,tx=>{tx.colorSpace=THREE.NoColorSpace;r.R.dMap.value=tx;r.R.dTex.value.set(1/tx.image.width,1/tx.image.height);r.on=1;});});});
function stepRelief(dt){RELIEF.forEach(r=>{if(!r.on)return;const w=r.mesh.geometry.parameters.width||1;const tk=(r.mesh.userData.reliefV?r.mesh.userData.reliefK*w:0);r.R.dK.value+=(tk-r.R.dK.value)*Math.min(1,dt*1.5);r.R.dS.value+=(1-r.R.dS.value)*Math.min(1,dt*1.5);});}

/* ---------- 매 프레임 ---------- */
const clock=new THREE.Clock();const tmp=V(0,0,0);
function frame(){
  const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  readScroll();
  {const dz=v=>Math.abs(v)<.06?0:v-Math.sign(v)*.06;const k=1-Math.exp(-dt*2);tX+=((IS_MOBILE?dz(sensor.tiltX):0)*.6-tX)*k;tY+=((IS_MOBILE?dz(sensor.tiltY):0)*.6-tY)*k;}
  if(performance.now()-lastTouch>3500&&!mode)theta+=dt*.06;
  // 0 세포
  if(ch===0||born>0){
    if(cellHeld()&&!bornDone){beatT+=dt;if(beatT>.85){beatT=0;beats++;snd.beat(beats);kalBoost=Math.max(kalBoost,.25*beats);if(beats>=4){bornDone=true;snd.win();burst('bloom',1);showCaption('세포 하나','갈라지고, 이어지고, 다시 하나가 돼요.');}}}
    const pulse=Math.exp(-beatT*7)*(cellHeld()?.18:0);cell.scale.setScalar(1+pulse+Math.sin(t*1.6)*.03);
    cellMat.emissiveIntensity=.8+pulse*3+(bornDone?.4:0);cell.rotation.y+=dt*.15;membrane.rotation.y+=dt*.2;membrane.rotation.x+=dt*.07;
    cellLight.intensity=4+pulse*30;
    born+=((bornDone?1:0)-born)*dt*1.2;const lp=kidLines.geometry.attributes.position;
    kids.forEach((k,i)=>{k.visible=born>.02;const a=k.userData.a+t*.35;const r=.5+born*2.4;
      k.position.set(cell.position.x+Math.cos(a)*r,cell.position.y+Math.sin(a*1.3+i)*.6*born,cell.position.z+Math.sin(a)*r);k.scale.setScalar(Math.max(.01,born));k.rotation.y+=dt*.6;
      const j=(i+1)%6;lp.setXYZ(i*4,cell.position.x,cell.position.y,cell.position.z);lp.setXYZ(i*4+1,k.position.x,k.position.y,k.position.z);
      lp.setXYZ(i*4+2,k.position.x,k.position.y,k.position.z);const kj=kids[j].position;lp.setXYZ(i*4+3,kj.x,kj.y,kj.z);});
    lp.needsUpdate=true;kidLines.material.opacity=.5*born;}
  // 1 TV
  if(mode!=='robot'){robotRot+=robotVel*dt;robotVel*=Math.pow(.25,dt);}
  robot.rotation.y=robotRot+Math.sin(t*.4)*.12+(IS_MOBILE?tX*.5:0);
  stepTVs(dt,t);
  if(!synced&&tvs.every(o=>o.ch===tvs[0].ch)){synced=true;snd.win();burst(CH1[tvs[0].ch],1);showCaption('하나의 몸','일곱 대의 TV가 같은 꿈을 꿔요.<br>머리도 가슴도 팔다리도 하나의 채널로 이어졌어요.');}
  else if(synced&&!tvs.every(o=>o.ch===tvs[0].ch))synced=false;
  // 2 터널
  if(ch===2){const push=(holdFly?1:0)+(IS_MOBILE?clamp((tY-.06)*3,0,1):0);flyV+=(push*7-flyV)*dt*1.5;
    flyZ=Math.max(flyZ+flyV*dt,chP*32);if(flyZ>TUN_L-16){flyZ=TUN_L-16;if(!arrived){arrived=true;snd.win();burst('gaudi',1);showCaption('빛의 신전','조각 하나하나가 모여 다시 지어진 사그라다 파밀리아.<br>가우디와 SHO가 하나가 되는 곳이에요.');}}}
  tunnel.rotation.y=t*.05;arches.forEach((a,i)=>{a.material.emissiveIntensity=1.1+Math.sin(t*1.1-i*.5+flyZ*.15)*.25;});
  // 3 신경망
  if(ch===3||links.length){const lp=linkGeo.attributes.position;
    nodes.forEach((n,i)=>{const u=n.userData;n.position.copy(u.base).add(V(Math.sin(t*.6+u.ph)*.18,Math.cos(t*.5+u.ph)*.22,0));n.quaternion.copy(camera.quaternion);
      const deg=links.filter(l=>l.a===i||l.b===i).length;const target=deg?1:(selNode===n?.7:0);u.lit+=(target-u.lit)*dt*3;
      const beat=netDone?Math.max(0,Math.sin(t*3.2))*.12:0;n.scale.setScalar(1+u.lit*.12+beat+(selNode===n?Math.sin(t*8)*.04:0));
      u.disc.material.color.setScalar(.45+.55*u.lit);u.ring.material.opacity=.25+.6*u.lit+(selNode===n?.3:0);});
    links.forEach((l,k)=>{const a=nodes[l.a].position,b=nodes[l.b].position;lp.setXYZ(k*2,a.x,a.y,a.z);lp.setXYZ(k*2+1,b.x,b.y,b.z);l.t+=dt*(.4+k%3*.15);});
    linkGeo.setDrawRange(0,links.length*2);lp.needsUpdate=true;
    const pp=pG.attributes.position;for(let i=0;i<PULSE_N;i++){if(!links.length){pp.setXYZ(i,0,-99,0);continue;}const l=links[i%links.length];const f=(l.t+Math.floor(i/links.length)*.37)%1;
      const a=nodes[l.a].position,b=nodes[l.b].position;tmp.copy(a).lerp(b,f);pp.setXYZ(i,tmp.x,tmp.y,tmp.z);}pp.needsUpdate=true;}
  // 4 명화
  paints.forEach((p,i)=>{const u=p.userData;if(ch===4&&u.alive<1)u.alive=Math.max(0,u.alive-dt*.008);const a=u.alive;
    u.mat.color.setRGB(.25+.75*a,.25+.75*a,.25+.75*a);p.position.y+=Math.sin(t*1.2+i)*.0006;p.scale.setScalar(1+(a>=1?Math.sin(t*1.6+i)*.015:0));});
  if(!paintsDone&&paints.every(p=>p.userData.alive>=1)){paintsDone=true;snd.win();burst('kiss',1);showCaption('명화의 숨','네 점의 옛 그림이 SHO의 꽃 속에서 다시 숨을 쉬어요.');}
  stepFrags(rubFx,dt);
  // 5 오행
  if(ch===5){if(IS_MOBILE&&sensor.heading!=null&&mode!=='oh'){if(headRef===null)headRef=sensor.heading-ohRot*180/Math.PI;
      let target=(sensor.heading-headRef)*Math.PI/180;ohRot+=(((target-ohRot+Math.PI*3)%(Math.PI*2))-Math.PI)*dt*3;}
    else if(mode!=='oh'){ohRot+=ohVel*dt;ohVel*=Math.pow(.3,dt);}}
  ohRing.rotation.y=-ohRot;ohCore.rotation.x+=dt*.4;ohCore.rotation.y+=dt*.6;
  {const f=((Math.round(ohRot/(Math.PI*2/OH_N))%OH_N)+OH_N)%OH_N;if(f!==ohFront){ohFront=f;ohSeen.add(f);if(ch===5){snd.element(f);kalBoost=Math.max(kalBoost,.4);kalSpin=.6;updateWant();}
    if(!ohDone&&ohSeen.size===OH_N){ohDone=true;snd.win();burst('yinyang',1);showCaption('오행 · 음과 양','쇠와 흙, 음과 양.<br>서로 다른 기운이 돌고 돌며 하나로 이어져요.');}}
    ohPanels.forEach((p,i)=>{const on=i===ohFront;p.material.color.setScalar(on?1:.35);p.scale.setScalar(1+(on?.06:0));});}
  // 6 해와 달
  night+=(nightT-night)*dt*.9;moonM.material.opacity=night;sunM.material.opacity=1-night;
  sunM.position.y=4.4-night*2.2;moonM.position.y=4.2-(1-night)*2;
  if(ch===6)scene.background.setRGB((1-night)*.1,(1-night)*.045,(1-night)*.02);else scene.background.setRGB(0,0,0);dustOp=ch===6?.15+.45*night:.42;
  if(ch===6)scene.fog.color.setRGB((1-night)*.1,(1-night)*.05,(1-night)*.02);else scene.fog.color.setRGB(0,0,0);
  // 7 유기체
  {if(mode!=='org'){orgRot+=orgVel*dt;orgVel+=(.08-orgVel)*dt*.5;}org.rotation.y=orgRot;org.rotation.x=Math.sin(t*.2)*.15+(IS_MOBILE?tY*.3:0);
    const br=1+Math.sin(t*1.3)*.035;const cl=orgLineG.attributes.color,pl=orgLineG.attributes.position;
    orgNodes.forEach((m,i)=>{const u=m.userData;const on=woke.has(u.id)?1:0;u.lit+=(on-u.lit)*dt*2;
      m.position.copy(u.base).multiplyScalar(br+Math.sin(t*2+i)*.02);m.material.color.setScalar(.3+.7*u.lit);m.material.emissiveIntensity=.08+.55*u.lit;m.rotation.y+=dt*.3;});
    orgPairs.forEach(([a,b],k)=>{const A=orgNodes[a],B=orgNodes[b];pl.setXYZ(k*2,A.position.x,A.position.y,A.position.z);pl.setXYZ(k*2+1,B.position.x,B.position.y,B.position.z);
      const la=.15+.85*A.userData.lit,lb=.15+.85*B.userData.lit;const ph=.6+.4*Math.sin(t*3-k*.3);cl.setXYZ(k*2,la*ph,la*.6*ph,la*.85*ph);cl.setXYZ(k*2+1,lb*ph,lb*.6*ph,lb*.85*ph);});
    pl.needsUpdate=cl.needsUpdate=true;core.scale.setScalar(1+Math.sin(t*1.3)*.06);core.rotation.y+=.004;
    const n=orgNodes.filter(m=>woke.has(m.userData.id)).length;coreLight.intensity=3+n*.35;
    if(!orgDone&&n===IDS.length){orgDone=true;snd.win();burst('gold',1);showCaption('Super Hyper Connected Organism','서른 개의 조각이 모두 깨어나 하나로 숨 쉬어요.');}}
  // 아치를 지날 때 종
  if(ch===2){const ai=Math.floor((flyZ+2)/5.6);if(ai!==lastArch){lastArch=ai;if(ai>0)snd.arch(ai);}}
  // 만화경 배경(박자에 맞춰 숨 쉼)
  {kalBoost=Math.max(0,kalBoost-dt*.3);kalSpin=Math.max(0,kalSpin-dt*.8);kalOverT-=dt;kalT+=dt*(1+kalSpin);
    kalShow+=(kalBoost-kalShow)*Math.min(1,dt*1.5);const base=dive?.5:(KAL_BASE[ch]||.3)+.06*linkN+(linked[ch]?.06:0);kalAmt+=(base-kalAmt)*Math.min(1,dt*1.2);
    kalMat.uniforms.uAmt.value=Math.min(.9,kalAmt+kalShow);kalMat.uniforms.uT.value=kalT;kalMat.uniforms.uSeg.value=KAL_SEG[ch]||8;kalMat.uniforms.uZoom.value=1.1;
    need(kalId(),true);const want=M(kalId()).still;if(want!==kalCur&&want.image&&want.image.naturalWidth&&kalMat.uniforms.uMix.value>=1){kalMat.uniforms.map2.value=kalCur;kalCur=want;kalMat.uniforms.map.value=want;kalMat.uniforms.uMix.value=0;}
    kalMat.uniforms.uMix.value=Math.min(1,kalMat.uniforms.uMix.value+dt/1.6);kalMat.uniforms.uAsp.value=camera.aspect;}
  stepDust(dt);
  stepLinks(dt,t);stepRelief(dt);
  stepConfetti(dt);rubSpeed=Math.max(0,rubSpeed-dt*3);
  if(dive){dive.mesh.material.color&&dive.mesh.material.color.setScalar(1);if(Math.abs(scrollY-diveY)>80)endDive();}
  snd.update({hold:cellHeld(),born:bornDone,same:tvs.filter(o=>o.ch===tvs[0].ch).length/tvs.length,synced,fly:flyV,arrived,netDone,
    alive:paints.reduce((a,p)=>a+p.userData.alive,0)/4,rub:rubSpeed,el:ohFront,night,lit:orgNodes.filter(m=>woke.has(m.userData.id)).length/IDS.length});
  // 화면·카메라
  syncScreens();
  const [gp,gl]=camGoal(ch);const k=1-Math.exp(-dt*(dive?3.2:2.4));camPos.lerp(gp,k);camLook.lerp(gl,k);camera.position.copy(camPos);camera.lookAt(camLook);
  key.position.copy(camLook).add(V(3,8,6));key.target.position.copy(camLook);
  say(statusText());
  if(IS_MOBILE)QQ.tick(performance.now());renderer.render(scene,camera);requestAnimationFrame(frame);
}
document.body.dataset.ch=0;frame();

/* ---------- ARTMOS: 나가기 · 소장 · 상단 안전 영역 ---------- */
document.querySelectorAll('.sho-exit').forEach(a=>a.addEventListener('click',e=>{
  if(IN_FRAME){e.preventDefault();try{parent.postMessage({type:'artmos:close-exhibit'},'*');}catch(err){}setTimeout(()=>{location.href='./';},600);}}));
$('collect').addEventListener('click',e=>{if(IN_FRAME){e.preventDefault();try{parent.postMessage({type:'artmos:go-tab',tab:'shop'},'*');}catch(err){}}});
addEventListener('message',e=>{const d=e.data||{};if(d.type==='artmos:safe'&&typeof d.top==='number')document.documentElement.style.setProperty('--sat',d.top+'px');});
if(IN_FRAME&&/iPhone/.test(navigator.userAgent)){const Hh=screen.height;document.documentElement.style.setProperty('--sat',(Hh>=852?59:Hh>=812?47:20)+'px');}
if(location.hash==='#debug')window.__sho={get ch(){return ch;},get woke(){return [...woke];},tvs,nodes,links,paints,link,setChannel,
  wakeAll:()=>IDS.forEach(id=>woke.add(id)),burst,startDive,endDive,DIVE,snd,setNight:v=>{nightT=v;},setFly:v=>{flyZ=v;},setRot:v=>{robotRot=v;},get synced(){return synced;},get linked(){return linked.slice();},prog,connect,get RELIEF(){return RELIEF;},AI};
// 첫 화면에 보이는 것부터, 나머지는 페이지가 다 뜬 뒤 차례로
need('bloom',true);KID_IDS.forEach(id=>need(id));
const _restLoad=()=>setTimeout(()=>IDS.forEach(id=>need(id)),1200);if(document.readyState==='complete')_restLoad();else addEventListener('load',_restLoad,{once:true});
