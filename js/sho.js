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
import { sensor, IS_MOBILE, keepAwake } from './sensors.js?v=7';
import { snd } from './sho-sound.js?v=1';
import { t, applyHTML, langSwitcher } from './sho-i18n.js?v=1';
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
function M(id){if(!media[id]){const m={id,ready:false};m.still=TL.load(`assets/sho/${id}.webp`);m.still.colorSpace=SRGB;media[id]=m;}return media[id];}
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
function syncScreens(){for(const mat of SCREENS){if(mat.userData.noise)continue;const t=texOf(mat.userData.id);if(mat.map!==t){mat.map=t;mat.needsUpdate=true;}}}
// 화면 비율에 맞게 자르기(cover)
function coverUV(geo,planeAsp,texAsp){const uv=geo.attributes.uv;const base=geo.userData.uv0||(geo.userData.uv0=Float32Array.from(uv.array));
  let sx=1,sy=1;if(texAsp>planeAsp)sx=planeAsp/texAsp;else sy=texAsp/planeAsp;
  for(let i=0;i<uv.count;i++){uv.setXY(i,.5+(base[i*2]-.5)*sx,.5+(base[i*2+1]-.5)*sy);}uv.needsUpdate=true;}
// 지지직(채널 바꿀 때)
const NOISE=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const d=g.createImageData(128,128);
  for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255;}g.putImageData(d,0,0);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})();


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

/* ===== 1 TV의 몸 ===== */
const C1=C(1);const robot=new THREE.Group();robot.position.copy(C1);scene.add(robot);
const CH1=['robot','dog','robot2','robot3','cello','cellotv'];
const caseMat=new THREE.MeshStandardMaterial({color:0x3a3029,roughness:.45,metalness:.25});
const trimMat=new THREE.MeshStandardMaterial({color:0xc9b48a,roughness:.3,metalness:.9});
const tvs=[];
function tv(w,h,d,x,y,z,ch,ry){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;
  const box=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),caseMat);g.add(box);
  const sw=w*.8,sh=h*.76;const bez=new THREE.Mesh(new THREE.BoxGeometry(sw+.08,sh+.08,.04),trimMat);bez.position.set(-w*.04,0,d/2+.005);g.add(bez);
  const geo=new THREE.PlaneGeometry(sw,sh);const mat=screenMat(CH1[ch]);const scr=new THREE.Mesh(geo,mat);scr.position.set(-w*.04,0,d/2+.03);g.add(scr);
  for(let i=0;i<2;i++){const k=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.06,16),trimMat);k.rotation.x=Math.PI/2;k.position.set(w/2-w*.045,h*.2-i*h*.3,d/2+.02);g.add(k);}
  const glow=new THREE.PointLight(0xffffff,0,3,2);glow.position.set(0,0,d/2+.6);g.add(glow);
  const o={g,scr,mat,geo,ch,asp:sw/sh,glow,noiseT:0};coverUV(geo,o.asp,aspOf(CH1[ch]));scr.userData.tv=o;tvs.push(o);robot.add(g);return o;}
tv(2.3,1.7,1.3, 0,2.75,0, 0);            // 가슴
tv(1.25,.95,1, 0,4.1,0, 1);              // 머리
tv(.95,.72,.8,-1.75,3,0, 2, .35);        // 왼팔
tv(.95,.72,.8, 1.75,3,0, 3,-.35);        // 오른팔
tv(1.7,.95,1.1, 0,1.4,0, 5);             // 허리
tv(.7,.9,.7,-.5,.45,0, 4);               // 왼다리
tv(.7,.9,.7, .5,.45,0, 2);               // 오른다리
[-.32,.32].forEach((x,i)=>{const a=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.1,8),trimMat);a.position.set(x,4.95,0);a.rotation.z=i?-.45:.45;robot.add(a);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.06,12,8),new THREE.MeshStandardMaterial({color:0xff3355,emissive:0xff3355,emissiveIntensity:1.5}));b.position.set(x*2.6,5.45,0);robot.add(b);});
let robotRot=0,robotVel=0,synced=false,channelsSeen=new Set();
function setChannel(o,ch){o.ch=ch;o.mat.userData.id=CH1[ch];coverUV(o.geo,o.asp,aspOf(CH1[ch]));o.noiseT=.28;o.mat.userData.noise=true;o.mat.map=NOISE;o.mat.needsUpdate=true;channelsSeen.add(ch);
  snd.channel(ch);}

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
const paints=ART_IDS.map((id,i)=>{const g=new THREE.Group();const s=PORTRAIT?2.1:2.4;
  const x=PORTRAIT?(i%2?1.2:-1.2):(i-1.5)*2.95,y=PORTRAIT?(i<2?4.15:1.65):2.7,z=PORTRAIT?0:-Math.abs(i-1.5)*.55;
  g.position.set(C4.x+x,y,C4.z+z);if(!PORTRAIT)g.rotation.y=-(i-1.5)*.18;
  const mat=screenMat(id,{color:0x333333});const cv=new THREE.Mesh(new THREE.PlaneGeometry(s,s),mat);g.add(cv);
  const t=.13,dd=.16;[[0,s/2+t/2,s+2*t,t],[0,-s/2-t/2,s+2*t,t],[-s/2-t/2,0,t,s],[s/2+t/2,0,t,s]].forEach(([fx,fy,w,h])=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),goldMat);b.position.set(fx,fy,dd/2-.04);g.add(b);});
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
  const fr=new THREE.Mesh(new THREE.BoxGeometry(w+.1,h+.1,.05),goldMat);fr.position.copy(m.position).multiplyScalar(.985);fr.rotation.y=a;ohRing.add(fr);return m;});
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
function updateWant(){const w=new Set(chapterIds(ch));if(dive)w.add(dive.id);IDS.forEach(id=>want(id,w.has(id)));}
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
  if(mode==='sky'&&moved<10){nightT=night>.5?0:1;if(nightT===0){sunrises++;burst('sun',.7);}snd.sun(nightT===0);}
  if(mode==='org'&&moved<10&&h&&h.what==='orgnode'){const id=h.n.userData.id;if(!woke.has(id)){woke.add(id);}snd.tap(IDS.indexOf(id));kalBoost=Math.max(kalBoost,.5);kalOver=id;kalOverT=3;sayNow(TITLE[id]);}
  mode=null;down=null;}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function rub(h){const g=h.paint;const u=g.userData;const before=u.alive;u.alive=Math.min(1,u.alive+.022);petals(h.p,2,ART_IDS.indexOf(u.id));rubSpeed=1;lastRub=u.id;
  if(before<.15&&u.alive>=.15)updateWant();if(before<1&&u.alive>=1){snd.wake(ART_IDS.indexOf(u.id));burst(u.id,.7);sayNow(TITLE[u.id]+t(' — 깨어났어요'));}
}

/* ---------- 글 ---------- */
let lastMsg='',sayHold=0;function say(m){if(performance.now()<sayHold||m===lastMsg)return;lastMsg=m;const s=$('status');s.style.opacity=0;setTimeout(()=>{s.textContent=m;s.style.opacity=.92;},300);}
function sayNow(m){lastMsg='';sayHold=0;say(m);sayHold=performance.now()+2600;}
function showCaption(h,p){h=t(h);p=t(p);const c=$('caption');c.querySelector('h2').textContent=h;c.querySelector('p').innerHTML=p;c.style.opacity=1;setTimeout(()=>c.style.opacity=0,5500);}
function statusText(){
  if(dive)return (TITLE[dive.id]||'')+t(' · 아무 데나 누르면 돌아가요');
  if(ch===0)return bornDone?t('세포가 갈라져 여섯 개의 조각이 태어났어요. 아래로 내려가 보세요.'):holdCell?t('두근… {n} / 4',{n:beats}):t('빛나는 세포를 꾹 누르고 있어 보세요.');
  if(ch===1){if(synced)return t('모든 화면이 하나의 채널로 — 하나의 몸이 됐어요.');const first=tvs[0].ch;const same=tvs.filter(o=>o.ch===first).length;
    return same>1?t('같은 채널 {n} / {m} · TV를 눌러 채널을 맞춰 보세요',{n:same,m:tvs.length}):t('TV를 누르면 채널이 바뀌어요 · 끌면 로봇이 돌아요');}
  if(ch===2)return arrived?t('신전에 닿았어요 · 쇼니가우디 《Becoming one》'):flyV>.5?t('빛의 터널을 날아가는 중…'):t('꾹 누르거나 폰을 앞으로 기울이면 날아가요');
  if(ch===3)return netDone?t('모든 꽃이 하나의 신경망으로 이어졌어요.'):links.length?t('이어진 꽃 {n} / {m} · 더 이어 보세요',{n:netBiggest,m:NET_IDS.length}):selNode?t('이어 줄 다른 꽃을 눌러요'):t('꽃 하나를 누르고, 이어 줄 다른 꽃을 눌러요');
  if(ch===4){const n=paints.filter(p=>p.userData.alive>=1).length;return paintsDone?t('네 점의 명화가 모두 숨을 쉬어요.'):n?t('깨어난 그림 {n} / 4 · 다른 그림도 문질러 보세요',{n}):t('잠든 그림을 문지르면 깨어나요');}
  if(ch===5)return `${OH_NAME[ohFront]} — ${TITLE[OH_IDS[ohFront]]}${ohDone?t(' · 모든 기운을 만났어요'):''}`;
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
sensor.onFaceDown&&sensor.onFaceDown(d=>{if(ch!==6)return;if(d){wasDown=true;nightT=1;snd.sun(false);}else if(wasDown){wasDown=false;nightT=0;sunrises++;snd.sun(true);burst('sun',.8);}});

/* ---------- 매 프레임 ---------- */
const clock=new THREE.Clock();const tmp=V(0,0,0);
function frame(){
  const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;
  readScroll();
  {const dz=v=>Math.abs(v)<.06?0:v-Math.sign(v)*.06;const k=1-Math.exp(-dt*2);tX+=((IS_MOBILE?dz(sensor.tiltX):0)*.6-tX)*k;tY+=((IS_MOBILE?dz(sensor.tiltY):0)*.6-tY)*k;}
  if(performance.now()-lastTouch>3500&&!mode)theta+=dt*.06;
  // 0 세포
  if(ch===0||born>0){
    if(holdCell&&!bornDone){beatT+=dt;if(beatT>.85){beatT=0;beats++;snd.beat(beats);kalBoost=Math.max(kalBoost,.25*beats);if(beats>=4){bornDone=true;snd.win();burst('bloom',1);showCaption('세포 하나','갈라지고, 이어지고, 다시 하나가 돼요.');}}}
    const pulse=Math.exp(-beatT*7)*(holdCell?.18:0);cell.scale.setScalar(1+pulse+Math.sin(t*1.6)*.03);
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
  tvs.forEach((o,i)=>{if(o.noiseT>0){o.noiseT-=dt;NOISE.offset.set(Math.random(),Math.random());if(o.noiseT<=0){o.mat.userData.noise=false;o.mat.map=texOf(CH1[o.ch]);o.mat.needsUpdate=true;}}
    o.glow.intensity=(synced?2.2+Math.sin(t*1.2+i)*.35:0.6);o.g.position.y+=Math.sin(t*2+i)*.0008;});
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
    kalShow+=(kalBoost-kalShow)*Math.min(1,dt*1.5);const base=dive?.5:KAL_BASE[ch]||.3;kalAmt+=(base-kalAmt)*Math.min(1,dt*1.2);
    kalMat.uniforms.uAmt.value=Math.min(.9,kalAmt+kalShow);kalMat.uniforms.uT.value=kalT;kalMat.uniforms.uSeg.value=KAL_SEG[ch]||8;kalMat.uniforms.uZoom.value=1.1;
    const want=M(kalId()).still;if(want!==kalCur&&want.image&&want.image.naturalWidth&&kalMat.uniforms.uMix.value>=1){kalMat.uniforms.map2.value=kalCur;kalCur=want;kalMat.uniforms.map.value=want;kalMat.uniforms.uMix.value=0;}
    kalMat.uniforms.uMix.value=Math.min(1,kalMat.uniforms.uMix.value+dt/1.6);kalMat.uniforms.uAsp.value=camera.aspect;}
  stepDust(dt);
  stepConfetti(dt);rubSpeed=Math.max(0,rubSpeed-dt*3);
  if(dive){dive.mesh.material.color&&dive.mesh.material.color.setScalar(1);if(Math.abs(scrollY-diveY)>80)endDive();}
  snd.update({hold:holdCell,born:bornDone,same:tvs.filter(o=>o.ch===tvs[0].ch).length/tvs.length,synced,fly:flyV,arrived,netDone,
    alive:paints.reduce((a,p)=>a+p.userData.alive,0)/4,rub:rubSpeed,el:ohFront,night,lit:orgNodes.filter(m=>woke.has(m.userData.id)).length/IDS.length});
  // 화면·카메라
  syncScreens();
  const [gp,gl]=camGoal(ch);const k=1-Math.exp(-dt*(dive?3.2:2.4));camPos.lerp(gp,k);camLook.lerp(gl,k);camera.position.copy(camPos);camera.lookAt(camLook);
  key.position.copy(camLook).add(V(3,8,6));key.target.position.copy(camLook);
  say(statusText());
  renderer.render(scene,camera);requestAnimationFrame(frame);
}
document.body.dataset.ch=0;frame();

/* ---------- ARTMOS: 나가기 · 소장 · 상단 안전 영역 ---------- */
document.querySelectorAll('.sho-exit').forEach(a=>a.addEventListener('click',e=>{
  if(IN_FRAME){e.preventDefault();try{parent.postMessage({type:'artmos:close-exhibit'},'*');}catch(err){}setTimeout(()=>{location.href='./';},600);}}));
$('collect').addEventListener('click',e=>{if(IN_FRAME){e.preventDefault();try{parent.postMessage({type:'artmos:go-tab',tab:'shop'},'*');}catch(err){}}});
addEventListener('message',e=>{const d=e.data||{};if(d.type==='artmos:safe'&&typeof d.top==='number')document.documentElement.style.setProperty('--sat',d.top+'px');});
if(IN_FRAME&&/iPhone/.test(navigator.userAgent)){const Hh=screen.height;document.documentElement.style.setProperty('--sat',(Hh>=852?59:Hh>=812?47:20)+'px');}
if(location.hash==='#debug')window.__sho={get ch(){return ch;},get woke(){return [...woke];},tvs,nodes,links,paints,link,setChannel,
  wakeAll:()=>IDS.forEach(id=>woke.add(id)),burst,startDive,endDive,DIVE,snd,setNight:v=>{nightT=v;},setFly:v=>{flyZ=v;},get synced(){return synced;}};
