// c011 SHO — 한 조각에서 세계까지 (장승효 SHO JANG). 2026-12-28 소유자: 이전 체험은 없애고 처음부터, 직관적으로.
// 규칙은 하나: 아래로 내리면 한 걸음씩 멀어진다. 끊기는 곳 없이 이어진 한 번의 줌아웃.
//   0 조각 → 1 꽃 → 2 그림 → 3 몸(남준쇼) → 4 공간(쇼니가우디) → 5 하루(식탁) → 6 우리(창문들) → 7 세계(SHO WORLD) → 8 하나(유기체) → 9 다시 한 조각
// 손짓은 둘: 내리기(스크롤), 만지기(어디든 만지면 바로 반응). 미션·지도·점수·잠금 없음. 스크롤을 막는 터치도 없음.
// 어떻게 이어지나: 단계마다 장면(LV[n])이 하나. 앞 장면을 그림판(RT)에 그려 다음 장면 속 '문'(portal: 꽃잎 하나·TV 화면·성당 문·접시·창문·건물·구슬)에 붙임.
//   카메라가 문에 딱 붙은 자리(f=0)에서 보면 앞 장면과 똑같고, 물러나면(f→1) 다음 장면 전체가 보임. 그래서 두 장면의 시야를 정확히 맞춤(hh·H).
//   z = 지금 몇 걸음 물러났는지(0~9). (n, n+1] 사이에는 LV[n+1]을 그림. 0·1은 같은 장면(꽃 A)의 두 자리.
// #debug면 window.__sho (go(z) = 그 자리로).
import * as THREE from './vendor/three.module.js';
import { sensor, IS_MOBILE, keepAwake } from './sensors.js?v=15';
import { snd } from './sho-sound.js?v=4';
import { autoQuality } from './perf.js?v=2';
import { t, applyHTML, langSwitcher } from './sho-i18n.js?v=8';
applyHTML();langSwitcher(document.getElementById('top'),{before:document.getElementById('mute')});
if(document.getElementById('intro'))langSwitcher(document.getElementById('intro'),{cls:'sho-lang'});
const IN_FRAME=window!==window.top;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const $=id=>document.getElementById(id);
const PORTRAIT=innerWidth<innerHeight;
const SRGB=THREE.SRGBColorSpace;const PI=Math.PI;
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 그리기 ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,canvas:$('sho-gl')});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,IS_MOBILE?1.6:2));renderer.setSize(innerWidth,innerHeight,false);
renderer.outputColorSpace=SRGB;renderer.toneMapping=THREE.NoToneMapping; // 그림판과 화면의 색이 똑같아야 이어짐이 안 보임
const FOV=PORTRAIT?60:48;const TF=Math.tan(FOV*PI/360);
const camera=new THREE.PerspectiveCamera(FOV,innerWidth/innerHeight,.02,300);
const rtCam=new THREE.PerspectiveCamera(FOV,1,.02,300);
let ENV;{const s=new THREE.Scene();const g=new THREE.SphereGeometry(10,32,16);const pos=g.attributes.position;const col=[];
  for(let i=0;i<pos.count;i++){const y=pos.getY(i)/10;const c=y>0?.05+.3*y*y:.03;col.push(c,c*.95,c*.9);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const panel=(w,h,x,y,z,k,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c||0xffffff).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};
  panel(6,3,0,8,2,3);panel(3,4,-7,3,-3,1.4,0xffb0d8);panel(2,5,7,2,4,1.3,0x9fd4ff);panel(8,1,0,-2,-8,.5,0xffcc66);
  const pm=new THREE.PMREMGenerator(renderer);ENV=pm.fromScene(s,.04).texture;pm.dispose();}
const mkScene=(bg=0x000000,hemi=.6)=>{const s=new THREE.Scene();s.background=new THREE.Color(bg);s.environment=ENV;if(hemi)s.add(new THREE.HemisphereLight(0xdfe2ee,0x2a1c1c,hemi));return s;};
const mesh=(geo,mat,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);return m;};
const lathe=(pts,n=40)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),n);

/* ---------- 작품 사진·영상 ---------- */
const ASP={robot2:9/16,robot3:9/16,spire:9/16,cello:16/9,cellotv:16/9,gaudi:16/9,earth:16/9,metal:16/9,yinyang:16/9};
const aspOf=id=>ASP[id]||1;
const media={};const Q=[];let qn=0;
function pump(){while(qn<4&&Q.length){const m=Q.shift();qn++;const im=new Image();im.decoding='async';
  im.onload=()=>{qn--;m.still.image=im;m.still.needsUpdate=true;m.ok=true;m.wait.splice(0).forEach(f=>f());pump();};
  im.onerror=()=>{qn--;if(m.hd){m.hd=false;Q.unshift(m);}pump();};im.src=`assets/sho/${m.hd?'hd/':''}${m.id}.webp`;}}
function M(id){if(!media[id]){const x=new THREE.Texture();x.colorSpace=SRGB;x.anisotropy=4;x.wrapS=x.wrapT=THREE.MirroredRepeatWrapping;const m=media[id]={id,still:x,wait:[],hd:!IS_MOBILE};Q.push(m);pump();}return media[id];}
const S=id=>M(id).still;const ready=id=>new Promise(r=>{const m=M(id);m.ok?r():m.wait.push(r);});
function vid(id,on){const m=M(id);if(on){if(!m.v){const v=m.v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=`assets/sho/${id}.mp4`;
      v.addEventListener('playing',()=>{if(!m.vt){m.vt=new THREE.VideoTexture(v);m.vt.colorSpace=SRGB;m.vt.wrapS=m.vt.wrapT=THREE.MirroredRepeatWrapping;}});}
    if(m.v.paused){const p=m.v.play();p&&p.catch(()=>{});}}else if(m.v&&!m.v.paused)m.v.pause();}
const L_=id=>{const m=M(id);return m.vt&&m.v&&!m.v.paused&&m.v.readyState>=2?m.vt:m.still;}; // 재생 중이면 영상, 아니면 사진
function coverUV(geo,pa,ta){const uv=geo.attributes.uv,b=geo.userData.uv0||(geo.userData.uv0=Float32Array.from(uv.array));const sx=ta>pa?pa/ta:1,sy=ta>pa?1:ta/pa;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(b[i*2]-.5)*sx,.5+(b[i*2+1]-.5)*sy);uv.needsUpdate=true;}
const artMat=(id,o={})=>new THREE.MeshBasicMaterial(Object.assign({map:S(id)},o));
function artPlane(id,w,h,o){const g=new THREE.PlaneGeometry(w,h);coverUV(g,w/h,aspOf(id));return new THREE.Mesh(g,artMat(id,o));}
// 주의: 영상 텍스처는 셰이더에서 직접 색을 풀어야 함(dec·uVid) — 안 그러면 그림이 바래 보임
// 여러 작품에서 떼어 낸 조각 16개를 한 장에
function atlas(ids,draw){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.fillStyle='#222';g.fillRect(0,0,1024,1024);const x=new THREE.CanvasTexture(c);x.colorSpace=SRGB;x.anisotropy=4;
  for(let i=0;i<16;i++){const id=ids[i%ids.length];ready(id).then(()=>{const im=M(id).still.image;const X=(i%4)*256,Y=(i/4|0)*256;g.save();g.beginPath();g.rect(X,Y,256,256);g.clip();
    if(draw)draw(g,im,X,Y,i);else{const s=Math.min(im.width,im.height)*(i%3===0?.92:rnd(.3,.5));const sx=i%3===0?(im.width-s)/2:rnd(0,im.width-s),sy=i%3===0?(im.height-s)/2:rnd(0,im.height-s);g.drawImage(im,sx,sy,s,s,X,Y,256,256);}g.restore();x.needsUpdate=true;});}
  return x;}
const PIECES=atlas(['gold','bloom','time','blossom','nouveau1','nouveau3','eye','butterfly','metal','nouveau2','kiss','nouveau4','earth','yinyang','spire','gaudi']);
const goldMat=new THREE.MeshStandardMaterial({color:0xd8b25a,metalness:1,roughness:.28}),goldDark=new THREE.MeshStandardMaterial({color:0x9c7a35,metalness:1,roughness:.38}),goldLite=new THREE.MeshStandardMaterial({color:0xf0d48a,metalness:1,roughness:.18});

/* ---------- 조각들: 멀리서 보면 하나의 작품 ----------
   동그란 조각 수백 개. 가까이선 저마다 다른 사진(PIECES), 물러날수록(uWhole) 작품의 한 부분이 됨. uG 0=흩어짐 1=제자리.
   손끝이 지나가면 조각이 물러났다가 제자리로 돌아옴. */
class Mosaic{constructor(id,w,h,r,o={}){const pts=[];const dx=r*2,dy=r*Math.sqrt(3);const ny=Math.ceil(h/dy/2),nx=Math.ceil(w/dx/2);
  for(let j=-ny;j<=ny;j++)for(let i=-nx;i<=nx;i++){const x=i*dx+(j&1?r:0),y=j*dy;if(Math.abs(x)>w/2-r*.4||Math.abs(y)>h/2-r*.4)continue;if(o.skip&&o.skip(x,y))continue;pts.push([x,y]);}
  const n=this.n=pts.length;const g=new THREE.InstancedBufferGeometry();const c=new THREE.CircleGeometry(1.03,IS_MOBILE?16:20);g.index=c.index;g.attributes.position=c.attributes.position;g.instanceCount=n;
  const H=new Float32Array(n*2),R=new Float32Array(n*4);this.off=new Float32Array(n*3);this.vel=new Float32Array(n*3);
  pts.forEach(([x,y],i)=>{H[i*2]=x;H[i*2+1]=y;R[i*4]=Math.random();R[i*4+1]=Math.random();R[i*4+2]=Math.random();R[i*4+3]=(Math.random()*16)|0;});this.H=H;
  if(o.centre!=null){let b=0,bd=1e9;pts.forEach(([x,y],i)=>{const d=x*x+y*y;if(d<bd){bd=d;b=i;}});R[b*4+3]=o.centre;R[b*4]=-1;}
  g.setAttribute('h',new THREE.InstancedBufferAttribute(H,2));g.setAttribute('q',new THREE.InstancedBufferAttribute(R,4));this.oa=new THREE.InstancedBufferAttribute(this.off,3);this.oa.setUsage(THREE.DynamicDrawUsage);g.setAttribute('o',this.oa);
  this.u={map:{value:S(id)},atl:{value:PIECES},uG:{value:1},uWhole:{value:0},uT:{value:0},uR:{value:r*.985},uS:{value:new THREE.Vector2(w,h)},uSc:{value:o.scatter||10},uDim:{value:1},uVid:{value:0}};
  this.mat=new THREE.ShaderMaterial({uniforms:this.u,vertexShader:`attribute vec2 h;attribute vec4 q;attribute vec3 o;uniform float uG,uT,uR,uSc;uniform vec2 uS;varying vec2 vL,vH,vU;varying float vQ,vNear,vTint;
    void main(){float me=step(q.x,-.5);float g=mix(smoothstep(q.x*.45,.55+q.x*.45,uG),1.,me);float a=q.y*6.2832+uT*.05*(.4+q.z),r=uSc*(.45+q.z*1.1);
      vec3 sc=vec3(cos(a)*r,sin(a)*r*1.25,(q.x-.35)*uSc*.9)+vec3(0.,sin(uT*.5+q.y*20.)*.3,0.);
      vec3 p=mix(sc,vec3(h,0.),g)+o;float k=uR*(1.+length(o)*.05);vL=position.xy;vH=h/uS+.5;vU=(h+position.xy*uR)/uS+.5;vQ=q.w;vTint=.42*(1.-me);
      float an=(1.-g)*(q.y-.5)*4.+o.x*.25;vec2 l=mat2(cos(an),-sin(an),sin(an),cos(an))*position.xy;vec4 mv=modelViewMatrix*vec4(p+vec3(l*k,dot(l,o.xy)*-.12),1.);vNear=smoothstep(.25,.9,-mv.z/uR);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D map,atl;uniform float uWhole,uDim,uVid;vec3 dec(vec3 c){return uVid>.5?mix(pow(c*.9478672986+vec3(.0521327014),vec3(2.4)),c*.0773993808,vec3(lessThanEqual(c,vec3(.04045)))):c;}varying vec2 vL,vH,vU;varying float vQ,vNear,vTint;
    void main(){float d=length(vL);if(d>1.)discard;vec2 c=vec2(mod(vQ,4.),3.-floor(vQ/4.+.01));vec3 a=texture2D(atl,(c+.5+vL*.485)/4.).rgb;vec3 tn=dec(texture2D(map,vH).rgb);vec3 w=dec(texture2D(map,vU).rgb);
      float aw=fwidth(d);vec3 pc=mix(a,a*.45+tn*.75,vTint);float rim=smoothstep(.925,.95,d);pc=mix(pc,vec3(1.,.97,.9),rim*.75);vec2 hp=vL-vec2(-.35,.42);pc+=vec3(.16)*exp(-dot(hp,hp)*7.);
      vec3 col=mix(pc,w,uWhole)*uDim;gl_FragColor=vec4(col,(1.-smoothstep(1.-aw*1.5,1.,d))*vNear);
      #include <colorspace_fragment>
    }`,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  this.mesh=new THREE.Mesh(g,this.mat);this.mesh.frustumCulled=false;this.mesh.onBeforeRender=()=>{this.u.uVid.value=this.u.map.value.isVideoTexture?1:0;};this.awake=0;this.r=r;}
  poke(x,y,rad,f){const H=this.H,v=this.vel;for(let i=0;i<this.n;i++){const dx=H[i*2]+this.off[i*3]-x,dy=H[i*2+1]+this.off[i*3+1]-y,d=Math.hypot(dx,dy);if(d<rad){const k=(1-d/rad)*f,n=d||1;v[i*3]+=dx/n*k;v[i*3+1]+=dy/n*k;v[i*3+2]+=k*rnd(.6,1.2);}}this.awake=2.5;}
  step(dt){if(this.awake<=0)return;this.awake-=dt;const o=this.off,v=this.vel,dk=Math.pow(.03,dt);for(let i=0;i<this.n*3;i++){v[i]=(v[i]-o[i]*26*dt)*dk;o[i]+=v[i]*dt;if(this.awake<=0){o[i]=0;v[i]=0;}}this.oa.needsUpdate=true;}}

/* ---------- 문(portal): 앞 장면이 그려진 그림판 ---------- */
const RT=[0,1].map(()=>{const r=new THREE.WebGLRenderTarget(8,8,{type:THREE.HalfFloatType,samples:IS_MOBILE?2:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});r.own=-1;return r;});
const RS=IS_MOBILE?1024:1400;
// 문 재질: 동그란 문은 물러날수록 가장자리가 부드러워짐. fade로 원래 작품 속에 스며들 수 있음
function doorMat(round){return new THREE.ShaderMaterial({uniforms:{map:{value:null},uE:{value:0},uA:{value:1},uDim:{value:1}},transparent:true,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D map;uniform float uE,uA,uDim;varying vec2 vU;void main(){vec3 c=texture2D(map,vU).rgb*uDim;float a=1.;${round?'float d=length(vU-.5)*2.;a=1.-smoothstep(1.-.12*uE-fwidth(d),1.,d);':''}gl_FragColor=vec4(c,a*uA);
  #include <colorspace_fragment>
}`});}
function door(w,h,round){const g=round?new THREE.CircleGeometry(w/2,72):new THREE.PlaneGeometry(w,h);const m=new THREE.Mesh(g,doorMat(round));m.userData.door={w,h:round?w:h,round:!!round};return m;}

/* ---------- 남준쇼 TV·금빛 액자 만들기(2026-12-03 코드 그대로) ---------- */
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
uniform sampler2D map;uniform float uT,uNoise,uPower,uScan,uGain,uSeed,uFlat,uVid;vec3 dec(vec3 c){return uVid>.5?mix(pow(c*.9478672986+vec3(.0521327014),vec3(2.4)),c*.0773993808,vec3(lessThanEqual(c,vec3(.04045)))):c;}uniform vec2 uSize,uCov;varying vec2 vUv;varying vec2 vQ;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec2 q=vQ,d=q-.5;float m0=min(uSize.x,uSize.y);
  float sd=rbox(d*uSize,uSize*.5,m0*.13);float inside=1.-smoothstep(-.003,.002,sd);
  float r2=dot(d,d);vec2 uv=vUv+d*uCov*r2*.2;
  vec3 c=dec(texture2D(map,uv).rgb);
  float n=h21(floor(q*uSize*95.)+floor(uT*30.)*vec2(17.1,3.7)+uSeed);
  float roll=.6+.4*smoothstep(0.,.12,abs(fract(q.y*.7-uT*1.3)-.5));
  c=mix(c,vec3(n)*roll,clamp(uNoise,0.,1.));
  float s=.5+.5*cos(q.y*uSize.y*120.*6.2832);c*=mix(1.,.72+.28*s,uScan);
  float m=mod(gl_FragCoord.x,3.);vec3 mk=vec3(m<1.?1.:.84,(m>=1.&&m<2.)?1.:.84,m>=2.?1.:.84);c*=mix(vec3(1.),mk,uScan*.55);
  c*=mix(mix(.5,1.,smoothstep(0.,-.16*m0,sd)),1.,uFlat)*uGain;
  float p=uPower,sx=smoothstep(0.,.3,p),sy=smoothstep(.28,1.,p);
  float band=step(abs(d.x),.5*max(sx,.006))*step(abs(d.y),.5*max(sy,.006));
  float flash=(1.-sy)*step(.002,p)*2.6;
  c=c*band*smoothstep(.2,.6,p)+vec3(.86,.93,1.)*band*flash+vec3(.018,.024,.03)*(1.-uFlat);
  gl_FragColor=vec4(c*mix(inside,1.,uFlat),1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
function crtMat(id,sw,sh){const u=Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{map:{value:S(id)},uT:{value:0},uNoise:{value:0},uPower:{value:0},uScan:{value:1},uGain:{value:1.12},uFlat:{value:0},uVid:{value:0},
  uSeed:{value:rnd(0,50)},uSize:{value:new THREE.Vector2(sw,sh)},uCov:{value:new THREE.Vector2(1,1)}});
  const mat=new THREE.ShaderMaterial({uniforms:u,vertexShader:CRT_V,fragmentShader:CRT_F,fog:true});mat.userData.id=id;return mat;}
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
function ornateFrame(w,h,k=1,both=false){const g=new THREE.Group();
  [[.30,.19,.08,goldDark,0],[.21,.07,.15,goldMat,.03],[.09,0,.09,goldLite,.08]].forEach(([o,i,dd,mt,z])=>{o*=k;i*=k;dd*=k;
    const m=new THREE.Mesh(slab(w+2*o,h+2*o,dd,dd*.6,dd*.45,[w+2*i,h+2*i,.004]),mt);m.position.z=both?0:z*k+dd/2-.04*k;g.add(m);});
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{const c=new THREE.Mesh(new THREE.SphereGeometry(.075*k,16,10),goldLite);c.scale.z=.5;
    c.position.set(sx*(w/2+.25*k),sy*(h/2+.25*k),both?.06*k:.13*k);g.add(c);});
  return g;}

/* ===== 장면 A: 조각 → 꽃 (0·1걸음) ===== */
const LV=[];
{const sc=mkScene(0x000000,0);const R=.5,W=20;const mo=new Mosaic('bloom',W,W,R,{centre:0,scatter:9});sc.add(mo.mesh);
  const bg=mesh(new THREE.PlaneGeometry(W*5,W*5),new THREE.MeshBasicMaterial({map:S('bloom'),color:0x000000}),0,0,-.06);{const uv=bg.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*5+.5,(uv.getY(i)-.5)*5+.5);}sc.add(bg);
  const LA={sc,mo,ids:['bloom'],bed:0,
    full:()=>{const hw=PORTRAIT?8.9:0,hh=PORTRAIT?hw/camera.aspect:10.4;return [V(0,0,hh/TF),V(0,0,0)];},
    near:()=>{const hw=PORTRAIT?R*1.32:0,hh=PORTRAIT?hw/camera.aspect:R*1.75;return hh/TF;},
    // 이 장면만 두 자리: 조각 하나(z=0) → 꽃 전체(z=1). 입장할 때는 조각 속(-1)에서 시작
    cam(f,z){const d1=this.near(),d2=this.full()[0].z;const d=z<0?d1*Math.pow(.16,-z):d1*Math.pow(d2/d1,z);return [V(0,0,d),null];},
    step(dt,tm,f){const z=clamp(zz,0,1);const u=mo.u;u.uT.value=tm;u.uG.value=sm(.02,.86,z);u.uWhole.value=sm(.72,.97,z);u.map.value=L_('bloom');bg.material.color.setScalar(.5*sm(.78,1,z));bg.material.map=u.map.value;mo.step(dt);},
    touch(ray,kind){const p=hitZ(ray,0);if(!p)return;const k=cameraDist()/20;mo.poke(p.x,p.y,kind==='tap'?4.2*clamp(k,.2,1):2.1*clamp(k,.25,1),kind==='tap'?17:5);if(kind==='tap')snd.wake(3);else softTick();}};
  LV[0]=LV[1]=LA;}

/* ===== 장면 B: 그림 (2) — 꽃 한 송이가 클림트의 연인 속으로 ===== */
{const sc=mkScene(0x120d0b,.9);const W=10,PX=-2.95,PY=2.75,PR=.62;const r=IS_MOBILE?.2:.155;
  const back=artPlane('kiss',W,W);back.position.z=-.03;sc.add(back);
  const mo=new Mosaic('kiss',W,W,r,{skip:(x,y)=>Math.hypot(x-PX,y-PY)<PR*.86});sc.add(mo.mesh);
  const pd=door(PR*2,PR*2,true);pd.position.set(PX,PY,.02);pd.renderOrder=3;sc.add(pd);
  sc.add(ornateFrame(W,W,2.2));
  // 살롱처럼 둘레를 채운 그의 그림들
  const wall=mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshStandardMaterial({color:0x3a1518,roughness:.95}),0,0,-.5);sc.add(wall);
  const NB=['mona','pearl','danae','eye','butterfly','time','gold','nouveau3'];let q=0;const nb=[];for(let y=1;y>=-1;y--)for(let x=-2;x<=2;x++){if(!x&&!y)continue;const id=NB[q++%8];const g=new THREE.Group();const k=PORTRAIT?.9:.82;g.position.set(x*13.4,y*13.4,-.2);const p=artPlane(id,W*k,W*k,{color:0x999999});g.add(p,ornateFrame(W*k,W*k,1.7));p.userData.nb={g,id,a:0};nb.push(p);sc.add(g);}
  const sp=new THREE.PointLight(0xffe0b0,260,60,1.7);sp.position.set(0,7,12);sc.add(sp);
  LV[2]={sc,mo,door:pd,ids:['kiss'],bed:4,full:()=>{const hw=6.15,hh=PORTRAIT?hw/camera.aspect:7;return [V(0,0,hh/TF),V(0,0,0)];},
    step(dt,tm,f){const u=mo.u;u.uT.value=tm;u.uWhole.value=sm(.5,.9,f);u.map.value=back.material.map=L_('kiss');back.material.color.setScalar(sm(.45,.9,f));pd.material.uniforms.uA.value=1-sm(.86,.99,f);mo.step(dt);nb.forEach(p=>{const o=p.userData.nb;o.a+=(0-o.a)*Math.min(1,dt*.7);p.material.color.setScalar(.6+o.a*.6);o.g.scale.setScalar(1+o.a*.05);});},
    touch(ray,kind){const h=ray.intersectObjects(nb,false)[0];if(h&&kind==='tap'){h.object.userData.nb.a=1;snd.wake(NB.indexOf(h.object.userData.nb.id));return;}const p=hitZ(ray,0);if(!p||Math.abs(p.x)>5.2||Math.abs(p.y)>5.2)return;mo.poke(p.x,p.y,kind==='tap'?2.1:1.15,kind==='tap'?11:3.4);if(kind==='tap')snd.wake(5);else softTick();}};}

/* ===== 장면 C: 몸 (3) — 그림은 화면이 되고, 화면은 몸이 됨(남준쇼) ===== */
const scC=mkScene(0x07060d,.55);const robot=new THREE.Group();robot.position.y=.2;scC.add(robot);const CH1=['robot','dog','robot2','robot3','cello','cellotv'];
const tvs=[];
function tv(w,h,d,x,y,z,ch,ry,look,portal){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry||0;g.userData.y0=y;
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
  const mat=crtMat(CH1[ch],sw,sh);const scr=new THREE.Mesh(portal?new THREE.PlaneGeometry(sw,sh):geo,mat);scr.position.set(sx,sy,f+(portal?.034:.02));g.add(scr);
  const glass=new THREE.Mesh(geo,portal?glassMat.clone():glassMat);glass.position.set(sx,sy,f+(portal?.04:.03));glass.scale.set(1.002,1.002,1.25);glass.raycast=()=>{};g.add(glass);
  // 조작판
  const win=chWin();win.draw(ch,false);const knobs=[];
  const winM=new THREE.Mesh(new THREE.PlaneGeometry(1,.5),new THREE.MeshBasicMaterial({map:win.t}));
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
  const o={g,glass,sw,sh,portal,scr,mat,geo,ch,asp:sw/sh,glow,noiseT:0,win,winOn:false,knobs,knobA:0,knobT:0,led,pw:0,pwT:0,delay:0,w,h,d};
  setCov(o);scr.userData.tv=o;tvs.push(o);robot.add(g);return o;}
function setCov(o){const ta=aspOf(CH1[o.ch]);coverUV(o.geo,o.asp,ta);o.mat.uniforms.uCov.value.set(ta>o.asp?o.asp/ta:1,ta>o.asp?1:ta/o.asp);}
const chest=tv(2.3,1.7,1.3, 0,2.75,0, 0,0,'walnut',true);           // 가슴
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

{const sc=scC;const pt=mesh(new THREE.CylinderGeometry(2.7,2.8,.2,64),new THREE.MeshPhysicalMaterial({color:0x0d0d0f,roughness:.35,clearcoat:.8,clearcoatRoughness:.3}),0,.1,0);sc.add(pt);const rim=mesh(new THREE.TorusGeometry(2.74,.03,8,96),trimMat,0,.2,0);rim.rotation.x=PI/2;sc.add(rim);
  const fl=mesh(new THREE.CircleGeometry(40,48).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:0x17141c,roughness:.3,metalness:.5}));sc.add(fl);
  // 뒤를 가득 채운 TV 벽
  const cols=IS_MOBILE?13:19,rows=9,n=cols*rows;const cg=slab(1.7,1.3,.7,.14,.05);const cc=[0x5b3920,0x8a5630,0x3a2417,0xb9a988,0x7a1c1a,0x2a2a2e];const im=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45}),n);const M4=new THREE.Matrix4(),E=new THREE.Euler(),q=new THREE.Quaternion();
  const ig=new THREE.InstancedBufferGeometry();const pg=new THREE.PlaneGeometry(1.36,1);ig.index=pg.index;ig.attributes.position=pg.attributes.position;ig.attributes.uv=pg.attributes.uv;ig.instanceCount=n;const P=new Float32Array(n*4),T=new Float32Array(n);let k=0;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=(c-(cols-1)/2)*1.92+(r&1?.5:0),y=.7+r*1.42,z=-4.6-Math.random()*.5+Math.abs(x)*Math.abs(x)*.012,a=rnd(-.1,.1)-x*.02;q.setFromEuler(E.set(0,a,0));im.setMatrixAt(k,M4.compose(V(x,y,z),q,V(1,1,1)));im.setColorAt(k,new THREE.Color(cc[(Math.random()*6)|0]));P.set([x,y,z,a],k*4);T[k]=(Math.random()*16)|0;k++;}
  ig.setAttribute('p',new THREE.InstancedBufferAttribute(P,4));ig.setAttribute('tl',new THREE.InstancedBufferAttribute(T,1));const wu={map:{value:PIECES},uT:{value:0},uN:{value:0}};
  const scr=new THREE.Mesh(ig,new THREE.ShaderMaterial({uniforms:wu,vertexShader:'attribute vec4 p;attribute float tl;varying vec2 vU;varying float vT;void main(){vU=uv;vT=tl;vec3 v=position+vec3(0.,0.,.37);float c=cos(p.w),s=sin(p.w);v=vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);gl_Position=projectionMatrix*modelViewMatrix*vec4(v+p.xyz,1.);}',
    fragmentShader:`uniform sampler2D map;uniform float uT,uN;varying vec2 vU;varying float vT;void main(){float t=mod(vT+floor(uT*.22+vT*.37),16.);vec2 c=vec2(mod(t,4.),3.-floor(t/4.+.01));vec3 a=texture2D(map,(c+.02+vU*.96)/4.).rgb;float sw=fract(uT*.22+vT*.37);float nz=fract(sin(dot(floor(vU*70.)+floor(uT*24.),vec2(12.9,78.2)))*43758.5);a=mix(a,vec3(nz),max(step(sw,.035),uN)*.8);
      vec2 d=abs(vU-.5)*2.;float v=1.-smoothstep(.86,1.,max(d.x,d.y));a*=v*(.8+.2*sin(vU.y*260.))*.62;gl_FragColor=vec4(a,1.);
      #include <colorspace_fragment>
    }`}));scr.frustumCulled=false;sc.add(im,scr);
  const s1=new THREE.SpotLight(0xfff0dc,140,30,.6,.6,1.6);s1.position.set(3.5,9,7);s1.target.position.set(0,2.4,0);sc.add(s1,s1.target);const l2=new THREE.PointLight(0x7fb4ff,26,14,1.6);l2.position.set(-3.5,4.5,-1.8);sc.add(l2);const l3=new THREE.PointLight(0xff7ac0,20,14,1.6);l3.position.set(3.8,1.5,-1.5);sc.add(l3);
  chest.scr.userData.door={w:chest.sw,h:chest.sh};chest.mat.uniforms.uCov.value.set(0,0);tvs.forEach(o=>{o.pw=1;o.glow.intensity=.5;o.win.draw(o.ch,true);o.led.material.emissiveIntensity=2;});
  let kick=0;
  function turn(o){o.ch=(o.ch+1)%CH1.length;o.mat.userData.id=CH1[o.ch];setCov(o);o.noiseT=.32;o.knobT+=PI/3;o.win.draw(o.ch,true);ears.forEach(e=>{e.userData.v+=rnd(-2,2);});}
  LV[3]={sc,door:chest.scr,ids:['robot','dog','cello'],bed:1,full:()=>{const hh=PORTRAIT?5.3:3.75;return [V(0,PORTRAIT?3.3:3.05,hh/TF),V(0,PORTRAIT?3.1:3,0)];},
    step(dt,tm,f){wu.uT.value=tm;kick=Math.max(0,kick-dt*2);wu.uN.value=kick>.6?1:0;const e=sm(.12,.55,f);tvs.forEach((o,i)=>{const u=o.mat.uniforms;u.uT.value=tm;u.uPower.value=1;if(o.noiseT>0)o.noiseT-=dt;u.uNoise.value=Math.max(0,o.noiseT/.32);
        if(o.portal){u.uScan.value=e*.7;u.uGain.value=1;u.uFlat.value=1-e;o.glass.material.opacity=.16*e;}else{u.map.value=L_(CH1[o.ch]);u.uVid.value=u.map.value.isVideoTexture?1:0;u.uGain.value=1.05;}
        o.knobA+=(o.knobT-o.knobA)*Math.min(1,dt*8);o.knobs.forEach((k,j)=>{k.rotation.z=-(o.knobA*(j?.5:1));});if(!o.portal)o.g.position.y=o.g.userData.y0+Math.sin(tm*2+i)*.012*e;});
      robot.rotation.y=Math.sin(tm*.5)*.1*sm(.4,1,f);ears.forEach(e=>{const u=e.userData;u.v+=(-38*u.a-2.6*u.v)*dt;u.a+=u.v*dt;e.rotation.z=u.s*.42+u.a*.5;e.rotation.x=-.12+u.a*.2*u.s;});cables.forEach(m=>{m.uniforms.uT.value=tm;m.uniforms.uFlow.value=.7;});},
    touch(ray,kind){if(kind!=='tap')return;const h=ray.intersectObject(robot,true).find(h=>h.object!==chest.glass);let o=null;if(h){let g=h.object;while(g&&g.parent!==robot)g=g.parent;o=tvs.find(q=>q.g===g);}
      if(o&&!o.portal){turn(o);snd.channel(o.ch);}else{kick=1;tvs.forEach((q,i)=>{if(!q.portal)setTimeout(()=>turn(q),i*60);});snd.channel(2);}}};}

/* ===== 장면 D: 공간 (4) — 쇼니가우디, 빛의 신전 ===== */
{const sc=mkScene(0x05060c,.5);const GW=4,GH=5,GY=3;const pd=door(GW,GH);pd.position.set(0,GY,0);sc.add(pd);
  const nave=new THREE.Group();sc.add(nave);const LEN=48;
  const vg=new THREE.CylinderGeometry(6.2,6.2,LEN,56,1,true);{const uv=vg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*6,uv.getY(i)*7);}
  const vault=mesh(vg,artMat('tunnel',{side:THREE.BackSide,color:0xb8b8b8}),0,GY,LEN/2-3);vault.rotation.x=PI/2;vault.scale.set(1,1,1.28);nave.add(vault);
  // 끝 벽: 첨탑 그림이 문을 감쌈
  {const s=rr(new THREE.Shape(),14,18,.1);s.holes.push(rr(new THREE.Path(),GW,GH,.01));const g=new THREE.ShapeGeometry(s);const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/9+.5,p.getY(i)/16+.52);nave.add(mesh(g,artMat('spire',{color:0xcccccc}),0,GY,-.02));}
  const fr=new THREE.Mesh(slab(GW+.7,GH+.7,.35,.12,.08,[GW,GH,.02]),goldMat);fr.position.set(0,GY,.12);nave.add(fr);
  const ribs=[];const rg=new THREE.TorusGeometry(5.5,.17,12,72,PI);
  const colP=[];for(let i=0;i<=16;i++){const a=i/16;colP.push([.34+.2*Math.pow(Math.abs(a-.5)*2,3)+(i%2?.035:0),a*5.2]);}const cg=lathe(colP,20);{const uv=cg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*3);}const cm=[artMat('column',{color:0xd0d0d0}),artMat('nouveau2',{color:0xd0d0d0}),artMat('gold',{color:0xd0d0d0})];
  const WIN=['arch','blossom','time','nouveau1','butterfly','bloom','nouveau4','eye'];
  for(let i=0;i<11;i++){const z=2.6+i*4;const m=new THREE.MeshStandardMaterial({color:0xffd58a,emissive:0xff9d3a,emissiveIntensity:.5,metalness:.9,roughness:.3});const r=new THREE.Mesh(rg,m);r.position.set(0,GY+.4,z);r.scale.y=1.3;nave.add(r);ribs.push(r);
    [-1,1].forEach((s,j)=>{const c=mesh(cg,cm[(i+j)%3],s*5,-1.6,z);nave.add(c);nave.add(mesh(new THREE.SphereGeometry(.5,20,12),goldLite,s*5,3.6,z));
      const w=artPlane(WIN[(i*2+j)%8],3,4.6);w.position.set(s*5.85,2.5,z+2);w.rotation.y=-s*PI/2;nave.add(w);});}
  // 바닥에 비친 신전
  const ref=nave.clone();ref.scale.y=-1;ref.position.y=-3.2;sc.add(ref);
  sc.add(mesh(new THREE.PlaneGeometry(13,LEN+8).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:0x07060c,transparent:true,opacity:.62,depthWrite:false}),0,-1.6,LEN/2));
  const pl=new THREE.PointLight(0xffc27a,60,24,1.5);sc.add(pl);let wave=-99;
  LV[4]={sc,door:pd,ids:['tunnel'],bed:2,full:()=>[V(0,PORTRAIT?2.9:2.6,PORTRAIT?35:31),V(0,PORTRAIT?3.1:3,0)],
    step(dt,tm,f){vault.material.map=L_('tunnel');wave+=dt*22;ribs.forEach((r,i)=>{const z=r.position.z;r.material.emissiveIntensity=.45+.2*Math.sin(tm*.9-i*.5)+2.2*Math.exp(-Math.pow((z-(44-wave))/3,2));});pl.position.set(0,5,clamp(44-wave,2,44));pl.intensity=20+90*Math.exp(-Math.pow((wave-22)/16,2));},
    touch(ray,kind){if(kind!=='tap')return;wave=0;for(let i=0;i<8;i++)setTimeout(()=>snd.arch(i+1),i*210);}};}

/* ===== 장면 E: 하루 (5) — 접시에서 식탁으로. 물러날수록 하얀 물건들이 차례로 작품이 됨 ===== */
const roomU={R:{value:0}};
function dressMat(id,o={},scale=.55){const U={dA:{value:S(id)},dB:{value:S(id)},dHas:{value:0},dHit:{value:V(0,1.25,.55)},dR:{value:0},dS:{value:scale},dGl:{value:o.glow==null?.34:o.glow},dK:{value:1}};delete o.glow;
  const m=new THREE.MeshPhysicalMaterial(Object.assign({color:0xe9e7e2,roughness:.5,clearcoat:.5,clearcoatRoughness:.3,side:THREE.DoubleSide},o));m.userData.U=U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='varying vec3 vDP;varying vec3 vDN;varying vec3 vDW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDP=position;vDN=normal;vDW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=`uniform sampler2D dA,dB;uniform float dHas,dR,dS,dGl,dK;uniform vec3 dHit;varying vec3 vDP;varying vec3 vDN;varying vec3 vDW;vec3 dArt=vec3(0.);float dM=0.,dE=0.;
vec2 dUv(){vec3 n=abs(vDN);vec2 q=n.y>n.x&&n.y>n.z?vDP.xz:(n.x>n.z?vDP.zy:vDP.xy);q=q*dS+.5;return abs(mod(q,2.)-1.);}
`+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
vec2 dq=dUv();float dd=distance(vDW,dHit)+.12*sin(vDW.x*9.+vDW.y*7.)*sin(vDW.z*8.-vDW.y*5.);float k1=dR>0.?1.-smoothstep(dR-.1,dR,dd):0.;dE=dR>0.?exp(-pow((dd-dR)*7.,2.)):0.;
vec3 a1=texture2D(dA,dq).rgb,a0=texture2D(dB,dq).rgb;dM=max(k1,dHas);dArt=mix(a0,a1,k1)*dK;diffuseColor.rgb=mix(diffuseColor.rgb,dArt,dM);`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=dArt*dM*dGl+vec3(1.,.8,.5)*dE*.8;');};
  m.customProgramCacheKey=()=>'dress';return m;}
{const sc=mkScene(0x1a171a,.8);const TT=1.25,PZ=.55,PR=.5;const things=[];
  const thing=(id,x,y,z,build,scale=.8,max=4)=>{const g=new THREE.Group();g.position.set(x,y,z);const mat=dressMat(id,{},scale);build(g,mat);sc.add(g);const o={g,mat,U:mat.userData.U,id,r:0,tap:false,max,pop:0};g.traverse(m=>{if(m.isMesh)m.userData.th=o;});things.push(o);return o;};
  thing('nouveau4',0,0,0,(g,m)=>{g.add(mesh(new THREE.CylinderGeometry(2.3,2.24,.12,80),m,0,TT-.06,0));g.add(mesh(lathe([[0,0],[.95,0],[.9,.07],[.3,.16],[.13,.4],[.12,.9],[.3,TT-.12]]),m));},.45,5);
  thing('gold',0,TT,PZ,(g,m)=>g.add(mesh(lathe([[PR-.01,.045],[PR+.03,.05],[PR+.2,.1],[PR+.21,.085],[PR,.0],[0,0]],72),m)),1.1);
  const pd=door(PR*2,PR*2,true);pd.rotation.x=-PI/2;pd.position.set(0,TT+.047,PZ);sc.add(pd);
  thing('bloom',-1.02,TT,-.12,(g,m)=>g.add(mesh(lathe([[0,.03],[.2,.03],[.2,0],[.25,0],[.27,.06],[.42,.2],[.5,.4],[.47,.4],[.38,.2],[.22,.1],[0,.08]]),m)),1.3);
  thing('butterfly',.98,TT,.62,(g,m)=>{g.rotation.y=PI/2;[-.06,.07].forEach((z,i)=>{const c=mesh(new THREE.CylinderGeometry(.036,.018,1.35,10),m,0,.075,z);c.rotation.z=PI/2+.02;c.rotation.y=i*.05;g.add(c);});g.add(mesh(new THREE.BoxGeometry(.12,.05,.34),m,-.5,.025,0));},1.6);
  thing('nouveau3',1.02,TT,-.38,(g,m)=>{g.add(mesh(lathe([[0,.03],[.2,.03],[.23,.0],[.27,.12],[.3,.5],[.28,.5],[.24,.12],[0,.08]]),m));g.add(mesh(new THREE.TorusGeometry(.15,.035,10,28),m,.36,.27,0));},1.4);
  thing('metal',.05,TT,-1.15,(g,m)=>{g.add(mesh(lathe([[0,0],[.34,0],[.34,.05],[.06,.1],[.05,1.15],[0,1.15]]),m));g.add(mesh(new THREE.CylinderGeometry(.34,.62,.66,48,1,true),m,0,1.35,0));},.9);
  const chair=(id,x,z,ry)=>thing(id,x,0,z,(g,m)=>{g.rotation.y=ry;g.add(mesh(slab(1,1,.1,.18,.03).rotateX(PI/2),m,0,.78,0));const b=mesh(slab(1,1.1,.08,.24,.03),m,0,1.45,-.46);b.rotation.x=-.12;g.add(b);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>g.add(mesh(new THREE.CylinderGeometry(.045,.03,.78,10),m,a*.4,.38,c*.4)));},.8,7);
  chair('blossom',-2.75,-.3,1.35);chair('nouveau1',2.75,-.3,-1.35);chair('eye',-1.2,-2.7,.25);chair('time',1.3,-2.7,-.25);
  thing('kiss',0,3.35,-4.4,(g,m)=>{const s=new THREE.Shape();[[-.28,1.5],[-.62,1.42],[-1.5,.75],[-1.18,.3],[-.72,.62],[-.78,-1],[.78,-1],[.72,.62],[1.18,.3],[1.5,.75],[.62,1.42],[.28,1.5]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.quadraticCurveTo(0,1.12,-.28,1.5);
    g.add(mesh(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelThickness:.09,bevelSize:.06,bevelSegments:4,curveSegments:14,steps:1}),m,0,0,-.05));},.5,9);
  const fl=thing('nouveau2',0,0,0,(g,m)=>g.add(mesh(new THREE.CircleGeometry(9,72).rotateX(-PI/2),m)),.17,14);
  const wl=thing('nouveau2',0,0,0,(g,m)=>g.add(mesh(new THREE.CylinderGeometry(7.4,7.4,12,72,1,true,PI*.5-.5,PI+1),m,0,6,0)),.16,18);wl.mat.color.set(0x6d6a72);fl.mat.color.set(0x7d7a82);wl.mat.userData.U.dGl.value=.0;fl.mat.userData.U.dGl.value=.0;[wl,fl].forEach(o=>{o.mat.clearcoat=.2;o.mat.userData.U.dK.value=.34;});
  const l1=new THREE.PointLight(0xffe2b8,14,12,1.5);l1.position.set(0,3.6,.6);const l2=new THREE.DirectionalLight(0xfff2e0,1.1);l2.position.set(3,7,5);sc.add(l1,l2);
  const ART=['nouveau1','bloom','gold','butterfly','kiss','nouveau3','blossom','eye','time','metal','earth'];let an=3;
  LV[5]={sc,door:pd,up:V(0,0,-1),ids:[],bed:8,full:()=>PORTRAIT?[V(0,7.4,9.6),V(0,1.2,-.3)]:[V(0,5.6,7.2),V(0,1.25,-.5)],
    step(dt,tm,f){const R=.55+15*Math.pow(sm(.12,1,f),1.7);things.forEach(o=>{if(o.tap){if(o.r<o.max+6)o.r+=dt*(1.4+o.r*1.6);o.U.dR.value=o.r;}else{o.U.dR.value=f>.1?R:0;}o.pop=Math.max(0,o.pop-dt*1.6);o.g.scale.setScalar(1+Math.sin(o.pop*PI)*(o===fl||o===wl?0:.08));});},
    touch(ray,kind){if(kind!=='tap')return;const h=ray.intersectObjects(things.map(o=>o.g),true)[0];if(!h)return;const o=h.object.userData.th,U=o.U;const id=ART[an++%ART.length];U.dB.value=U.dA.value;U.dHas.value=1;U.dA.value=S(id);U.dHit.value.copy(h.point);o.r=.02;o.tap=true;o.pop=1;snd.dress(an%7,3);}};}

/* ===== 장면 F: 우리 (6) — 창문마다 다른 하루 ===== */
const DREAMS=['사랑','평화','자유','가족','배움','건강','우정','창작','놀이','모험'].map(x=>t(x));const wishes=[];
function textTex(s,color='#fff'){const c=document.createElement('canvas');c.width=512;c.height=160;const g=c.getContext('2d');let z=84;const F=()=>{g.font=`700 ${z}px Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif`;};F();while(g.measureText(s).width>470&&z>20){z-=4;F();}
  g.textAlign='center';g.textBaseline='middle';g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=18;g.fillStyle=color;g.fillText(s,256,80);g.fillText(s,256,80);const x=new THREE.CanvasTexture(c);x.colorSpace=SRGB;return x;}
const word=s=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:textTex(s,'#fff3da'),transparent:true,depthTest:false,depthWrite:false,opacity:0}));m.renderOrder=20;return m;};
// 창 안 풍경: 작품 벽지 + 따뜻한 불빛 + 사람 그림자(이목구비 없음)
function person(g,x,y,h,o={}){const w=h*.17;g.beginPath();g.arc(x,y-h*.88,h*.095,0,7);g.fill();g.beginPath();g.moveTo(x-w*.75,y-h*.7);g.quadraticCurveTo(x,y-h*.82,x+w*.75,y-h*.7);g.lineTo(x+w*(o.skirt?1.15:.6),y);g.lineTo(x-w*(o.skirt?1.15:.6),y);g.closePath();g.fill();
  if(o.arm){g.lineWidth=h*.055;g.lineCap='round';g.beginPath();g.moveTo(x+w*.6*o.arm[0],y-h*.68);g.lineTo(x+h*o.arm[1],y-h*o.arm[2]);g.stroke();}}
const LIFE=[(g)=>{person(g,95,250,180);person(g,140,250,165,{skirt:1});},(g)=>{person(g,128,250,190,{arm:[1,.32,1.02]});},(g)=>{g.fillRect(40,190,176,10);g.fillRect(56,200,8,60);g.fillRect(192,200,8,60);person(g,80,196,110);person(g,176,196,105,{skirt:1});},(g)=>{person(g,90,250,185);person(g,165,250,100);},
  (g)=>{person(g,120,250,180,{skirt:1,arm:[1,.34,.9]});person(g,205,250,110,{arm:[-1,-.3,.95]});},(g)=>{g.fillRect(150,170,14,90);g.beginPath();g.arc(157,150,42,0,7);g.fill();person(g,80,250,170);},(g)=>{g.beginPath();g.ellipse(128,232,46,24,0,0,7);g.fill();g.beginPath();g.arc(170,205,20,0,7);g.fill();g.beginPath();g.moveTo(156,194);g.lineTo(158,174);g.lineTo(170,188);g.lineTo(182,174);g.lineTo(184,194);g.fill();},(g)=>{person(g,128,250,175,{arm:[-1,-.3,1]});}];
{const sc=mkScene(0x0a0710,.7);const WW=1.25,WH=1.56,SX=2.25,SY=2.5,NX=IS_MOBILE?6:8,NY=6;
  const PA=atlas(['nouveau1','bloom','gold','blossom','nouveau3','butterfly','time','kiss','metal','nouveau2','eye','pearl','nouveau4','earth','danae','spire'],(g,im,X,Y,i)=>{const s=Math.min(im.width,im.height)*.8;g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,X,Y,256,256);const l=g.createRadialGradient(X+128,Y+70,10,X+128,Y+120,190);l.addColorStop(0,'rgba(255,214,140,.34)');l.addColorStop(1,'rgba(60,20,10,.3)');g.fillStyle=l;g.fillRect(X,Y,256,256);
    g.save();g.translate(X,Y+6);g.fillStyle=g.strokeStyle='rgba(18,8,14,.93)';LIFE[i%8](g);g.restore();});
  const wall=mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:S('nouveau4'),color:0x9a9098,roughness:.9}),0,0,-.02);{const uv=wall.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)-.5)*5+.5,(uv.getY(i)-.5)*5+.5);}sc.add(wall);
  const pd=door(WW,WH);pd.position.z=.02;sc.add(pd);
  const W=[];for(let y=-NY;y<=NY;y++)for(let x=-NX;x<=NX;x++){W.push({x:x*SX+(y&1?SX*.0:0),y:y*SY,i:x,j:y,d:Math.hypot(x*.9,y),lit:0,c:!x&&!y,hot:0,tile:(Math.random()*16)|0});}
  const n=W.length;const ig=new THREE.InstancedBufferGeometry();const pg=new THREE.PlaneGeometry(WW,WH);ig.index=pg.index;ig.attributes.position=pg.attributes.position;ig.attributes.uv=pg.attributes.uv;ig.instanceCount=n;
  const P=new Float32Array(n*2),T=new Float32Array(n),Lt=new Float32Array(n);W.forEach((w,i)=>{P[i*2]=w.x;P[i*2+1]=w.y;T[i]=w.tile;});ig.setAttribute('p',new THREE.InstancedBufferAttribute(P,2));ig.setAttribute('tl',new THREE.InstancedBufferAttribute(T,1));const la=new THREE.InstancedBufferAttribute(Lt,1);la.setUsage(THREE.DynamicDrawUsage);ig.setAttribute('l',la);
  const panes=new THREE.Mesh(ig,new THREE.ShaderMaterial({uniforms:{map:{value:PA}},vertexShader:'attribute vec2 p;attribute float tl,l;varying vec2 vU;varying float vT,vL;void main(){vU=uv;vT=tl;vL=l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+vec3(p,.01),1.);}',
    fragmentShader:`uniform sampler2D map;varying vec2 vU;varying float vT,vL;void main(){vec2 c=vec2(mod(vT,4.),3.-floor(vT/4.+.01));vec3 a=texture2D(map,(c+.012+vU*.976)/4.).rgb;vec3 o=mix(vec3(.018,.02,.05)+a*.02,a*1.12,vL);gl_FragColor=vec4(o,1.);
    #include <colorspace_fragment>
    }`}));panes.frustumCulled=false;sc.add(panes);
  // 창틀·발코니
  const fg=slab(WW+.26,WH+.26,.2,.16,.05,[WW,WH,.03]);const bar=new THREE.BoxGeometry(WW+.5,.13,.42);const fm=new THREE.InstancedMesh(fg,new THREE.MeshStandardMaterial({color:0xf0dcb6,roughness:.5,metalness:.15}),n),bm=new THREE.InstancedMesh(bar,goldMat,n);const M4=new THREE.Matrix4();W.forEach((w,i)=>{fm.setMatrixAt(i,M4.makeTranslation(w.x,w.y,.08));bm.setMatrixAt(i,M4.makeTranslation(w.x,w.y-WH/2-.16,.2));});sc.add(fm,bm);
  // 가운데 창에서 이웃 창으로 번지는 빛의 선
  const E=[];W.forEach((w,i)=>{if(w.c)return;let b=-1,bd=1e9;W.forEach((q,j)=>{if(q.d<w.d-.2){const d=Math.hypot(q.x-w.x,q.y-w.y)+Math.random()*.5;if(d<bd){bd=d;b=j;}}});E.push([b,i]);});
  const SG=8,ep=[],ef=[],ei=[];E.forEach(([a,b],k)=>{const A=W[a],B=W[b];const ph=Math.random();for(let s=0;s<SG;s++)[s,s+1].forEach(q=>{const f=q/SG;ep.push(A.x+(B.x-A.x)*f,A.y+(B.y-A.y)*f-Math.sin(f*PI)*.16,.36+Math.sin(f*PI)*.25);ef.push(f);ei.push(Math.max(A.d,B.d),ph);});});
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));lg.setAttribute('f',new THREE.Float32BufferAttribute(ef,1));lg.setAttribute('e',new THREE.Float32BufferAttribute(ei,2));
  const lm=new THREE.ShaderMaterial({uniforms:{uD:{value:0},uT:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float f;attribute vec2 e;varying float vF,vD,vP;void main(){vF=f;vD=e.x;vP=e.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uD,uT;varying float vF,vD,vP;void main(){float on=smoothstep(vD-1.+vF,vD-.8+vF,uD);float s=fract(vP+uT*.35);float p=exp(-pow((vF-s)*9.,2.));gl_FragColor=vec4(vec3(1.,.82,.5)*on*(.5+1.6*p),1.);
    #include <colorspace_fragment>
    }`});const ln=new THREE.LineSegments(lg,lm);ln.frustumCulled=false;sc.add(ln);
  const kl=new THREE.DirectionalLight(0xffe2c8,.9);kl.position.set(-3,5,8);sc.add(kl);
  const words=[];let wi=Math.floor(Math.random()*10);
  LV[6]={sc,door:pd,ids:[],bed:7,full:()=>{const hh=PORTRAIT?9:7.2;return [V(0,0,hh/TF),V(0,0,0)];},
    step(dt,tm,f){const D=sm(.18,1,f)*11;lm.uniforms.uD.value=D;lm.uniforms.uT.value=tm;W.forEach((w,i)=>{const tg=w.d<D?1:0;w.lit+=(tg-w.lit)*Math.min(1,dt*4);w.hot=Math.max(0,w.hot-dt*.5);Lt[i]=clamp(w.lit*(.86+.14*Math.sin(tm*.7+i*2.1))+w.hot*.5,0,1.5);});la.needsUpdate=true;
      for(let i=words.length-1;i>=0;i--){const o=words[i];o.t+=dt;o.s.position.y+=dt*.35;o.s.material.opacity=sm(0,.35,o.t)*(1-sm(2.2,3.4,o.t));if(o.t>3.4){sc.remove(o.s);words.splice(i,1);}}},
    touch(ray,kind){if(kind!=='tap')return;const p=hitZ(ray,.02);if(!p)return;let b=null,bd=1.6;W.forEach(w=>{const d=Math.hypot(w.x-p.x,w.y-p.y);if(d<bd){bd=d;b=w;}});if(!b)return;W.forEach(w=>{const d=Math.hypot(w.x-b.x,w.y-b.y);setTimeout(()=>{w.hot=Math.max(w.hot,1-d*.09);},d*70);});
      const s=DREAMS[wi++%10];const sp=word(s);sp.scale.set(3,.94,1);sp.position.set(clamp(b.x,-3.2,3.2),b.y+.3,1);sc.add(sp);words.push({s:sp,t:0});if(!wishes.includes(s)){wishes.push(s);if(wishes.length>5)wishes.shift();}snd.link(wi%10,(wi+3)%10,wi%16);}};}

/* ===== 장면 G: 세계 (7) — SHO WORLD ===== */
{const sc=mkScene(0x000000,.7);const SKY=['butterfly','bloom','time','eye','gold','nouveau1','blossom'];
  const U={sA:{value:S('butterfly')},sB:{value:S('butterfly')},sMix:{value:1},uT:{value:0},uA:{value:.7},uRp:{value:[0,1,2,3].map(()=>V(0,0,-9))}};
  const FN=`uniform sampler2D sA,sB;uniform float sMix,uT,uA;
vec3 sky(vec3 d){float y=max(d.y,0.);vec2 p=d.xz/(y+.2);float a=atan(p.x,-p.y)+uT*.01,r=length(p);float s=6.2831853/8.;a=abs(mod(a,s)-s*.5);vec2 q=vec2(cos(a),sin(a))*r*.42+vec2(.5+uT*.006,.45);q=abs(mod(q,2.)-1.);
  vec3 c=mix(texture2D(sB,q).rgb,texture2D(sA,q).rgb,sMix);float hz=exp(-y*16.);return c*uA*(1.-hz*.8)+vec3(1.,.55,.3)*hz*uA*.42+vec3(.006,.008,.02);}`;
  const VW='varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const sky=new THREE.Mesh(new THREE.SphereGeometry(60,48,24),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,vertexShader:VW,fragmentShader:FN+`varying vec3 vW;void main(){gl_FragColor=vec4(sky(normalize(vW-vec3(0.,0.,0.))),1.);
#include <colorspace_fragment>
}`}));sky.renderOrder=-9;sc.add(sky);
  const land=mesh(new THREE.CircleGeometry(58,72).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VW,fragmentShader:FN+`varying vec3 vW;void main(){vec2 p=vW.xz;vec3 v=normalize(vW-cameraPosition);vec2 g=vec2(sin(p.x*5.+sin(p.y*3.)),sin(p.y*6.+sin(p.x*4.)))*.05;vec3 r=reflect(v,normalize(vec3(g.x,1.,g.y)));r.y=max(r.y,.02);
  float m=smoothstep(12.,46.,length(p));vec3 c=mix(sky(r)*.34+vec3(.016,.014,.022),sky(normalize(vec3(v.x,.015,v.z))),m);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));sc.add(land);
  const LR=PORTRAIT?4.6:6.2,LZ=PORTRAIT?2.6:2.4;
  const lake=mesh(new THREE.CircleGeometry(LR,96).rotateX(-PI/2),new THREE.ShaderMaterial({uniforms:U,vertexShader:VW,fragmentShader:FN+`uniform vec3 uRp[4];varying vec3 vW;void main(){vec2 p=vW.xz;vec2 g=vec2(sin(p.x*2.1+uT*.9)+sin(p.y*3.3-uT*.7),cos(p.y*2.3+uT*.8)+cos(p.x*2.9+uT*.6))*.015;float gl=0.;
  for(int i=0;i<4;i++){vec2 d=p-uRp[i].xy;float l=length(d),a=uT-uRp[i].z;if(a>0.&&a<4.){float w=exp(-pow((l-a*1.7)*2.6,2.))*exp(-a*.9);g+=normalize(d+1e-4)*sin((l-a*1.7)*9.)*w*.22;gl+=w*.35;}}
  vec3 v=normalize(vW-cameraPosition);vec3 r=reflect(v,normalize(vec3(g.x,1.,g.y)));float f=.6+.45*pow(1.-max(-v.y,0.),2.);gl_FragColor=vec4(sky(r)*f*1.05+vec3(1.,.85,.6)*gl,1.);
#include <colorspace_fragment>
}`}),0,.03,LZ);sc.add(lake);sc.add(mesh(new THREE.TorusGeometry(LR,.05,8,120).rotateX(PI/2),new THREE.MeshBasicMaterial({color:0xffc98a}),0,.03,LZ));
  // 가운데 집 = 앞 장면의 창문들
  const BW=2.9,BH=3.62,BZ=-4.6;const pd=door(BW,BH);pd.position.set(0,BH/2+.02,BZ);sc.add(pd);
  const hb=mesh(new THREE.BoxGeometry(BW+.02,BH,2.2),artMat('nouveau4',{color:0xffffff}),0,BH/2,BZ-1.12);sc.add(hb);
  const edge=new THREE.Mesh(slab(BW+.22,BH+.22,.16,.08,.04,[BW,BH,.02]),goldMat);edge.position.set(0,BH/2+.02,BZ);sc.add(edge);
  const glow=(id,e=.7)=>new THREE.MeshStandardMaterial({map:S(id),emissiveMap:S(id),emissive:0xffffff,emissiveIntensity:e,roughness:.4,metalness:.1});
  sc.add(mesh(new THREE.SphereGeometry(1.25,40,20,0,PI*2,0,PI/2),glow('bloom'),0,BH+.05,BZ-1.05));sc.add(mesh(lathe([[.16,0],[.12,.5],[.03,1.3],[0,1.35]],16),goldLite,0,BH+1.25,BZ-1.05));[-1,1].forEach(s=>sc.add(mesh(lathe([[.3,0],[.28,.7],[.13,1.5],[0,1.9]],20),glow('spire'),s*1.25,BH,BZ-.6)));
  const ART={tree:['bloom','blossom','gold','nouveau2'],spire:['spire','gaudi','column','gold'],tv:['robot','dog','robot3','cello'],gate:['kiss','pearl','mona','danae'],house:['butterfly','eye','time','yinyang']};const cnt={};
  function build(kind){const g=new THREE.Group();const n=cnt[kind]=(cnt[kind]||0)+1;const A=ART[kind],id=A[(n-1)%4];
    if(kind==='tree'){g.add(mesh(lathe([[.24,0],[.12,.25],[.08,1.2],[.05,1.9]],14),goldDark));for(let i=0;i<8;i++){const a=i*2.4,r=i?.34+.34*((i*7)%5)/5:0;const m=mesh(new THREE.SphereGeometry(rnd(.32,.52),20,12),glow(A[i%4],.6),Math.cos(a)*r,2.15+Math.sin(i*1.9)*.42,Math.sin(a)*r);m.rotation.y=rnd(0,6);g.add(m);}}
    else if(kind==='spire'){const h=n%2?3.7:4.7;g.add(mesh(lathe([[.62,0],[.6,h*.25],[.5,h*.55],[.26,h*.85],[.08,h],[0,h]],26),glow(id)));[[-.72,.62],[.72,.55]].forEach(([x,k])=>g.add(mesh(lathe([[.34,0],[.32,h*k*.4],[.16,h*k*.85],[0,h*k]],18),glow(A[(n+1)%4],.6),x,0,.1)));g.add(mesh(new THREE.SphereGeometry(.13,16,10),goldLite,0,h+.08,0));}
    else if(kind==='tv'){[[1.5,1.1,0,.6,0],[1.1,.85,.12,1.6,.14],[.75,.6,-.05,2.35,-.1]].forEach(([w,h,x,y,r],i)=>{const b=new THREE.Group();b.position.set(x,y,0);b.rotation.y=r;b.add(new THREE.Mesh(slab(w,h,.8,.12,.05),[CASE.walnut,CASE.cream,CASE.red][i]));const p=artPlane(A[(n+i)%4],w*.8,h*.76);p.position.z=.42;b.add(p);g.add(b);});}
    else if(kind==='gate'){const f=ornateFrame(1.7,1.7,.7);f.position.y=1.35;const p=artPlane(id,1.7,1.7);p.position.set(0,1.35,.02);g.add(f,p,mesh(new THREE.TorusGeometry(1.35,.09,10,48,PI),goldMat,0,1.5,0));[-1,1].forEach(s=>g.add(mesh(new THREE.CylinderGeometry(.09,.12,1.5,12),goldMat,s*1.35,.75,0)));}
    else{g.add(mesh(new THREE.SphereGeometry(1.05,36,18,0,PI*2,0,PI/2),glow(id)));g.add(mesh(new THREE.CircleGeometry(.36,28),new THREE.MeshBasicMaterial({color:0xffe6b8}),0,.36,1.02));g.add(mesh(new THREE.TorusGeometry(.38,.04,8,28),goldLite,0,.36,1));}
    return g;}
  const grown=[];const KIND=['tree','spire','tv','gate','house'];
  function put(kind,x,z,k,at){const g=build(kind);g.position.set(x,.02,z);g.rotation.y=-Math.atan2(x,14)*.6;g.scale.setScalar(.001);sc.add(g);grown.push({g,k,at,s:0});}
  (PORTRAIT?[['tree',-2.6,-3.4,.85,.3],['tv',2.75,-3.5,.8,.36],['spire',-3.1,-7.6,1.1,.44],['spire',3.2,-7.8,1,.5],['gate',-4.6,-5.4,.8,.56],['tree',4.6,-5.6,1,.6],['house',-5.8,-9,1.2,.66],['tree',0,-10,1.2,.7],['spire',6.6,-11,1.4,.74],['tree',-7.6,-12,1.4,.78]]
    :[['tree',-3.2,-3.6,1,.3],['tv',3.4,-3.7,1,.36],['spire',-4.6,-7.4,1.2,.42],['spire',4.8,-7.6,1.1,.46],['gate',-6.9,-3.4,1.1,.5],['house',7,-3.4,1.1,.54],['tree',-8.6,-6.6,1.3,.58],['tree',8.8,-6.8,1.3,.62],['spire',-11,-10,1.5,.66],['tv',11.4,-9.6,1.4,.7],['house',-13,-5,1.3,.74],['tree',13.4,-5.6,1.4,.78]]).forEach(a=>put(...a));
  const PPL=IS_MOBILE?60:110;const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(PPL*3),3));const pv=Array.from({length:PPL},()=>({a:rnd(0,6.28),r:LR+rnd(.25,PORTRAIT?2:3.6),w:rnd(-.06,.06),h:rnd(.15,.3)}));
  const dc=document.createElement('canvas');dc.width=dc.height=64;{const g=dc.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);}const DOT=new THREE.CanvasTexture(dc);
  const ppl=new THREE.Points(pg,new THREE.PointsMaterial({size:.24,map:DOT,color:0xffe9c8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));ppl.frustumCulled=false;sc.add(ppl);
  const kl=new THREE.DirectionalLight(0xffe6c8,1.3);kl.position.set(3,8,8);sc.add(kl);
  let si=0,ri=0,kn=0,extra=0;const wsp=[];const rip=(x,z)=>U.uRp.value[ri++%4].set(x,z,U.uT.value);
  LV[7]={sc,door:pd,ids:[],bed:9,full:()=>PORTRAIT?[V(0,4.6,14),V(0,3.1,-4)]:[V(0,4.1,12.6),V(0,3.1,-4)],
    step(dt,tm,f){U.uT.value=tm;U.sMix.value=Math.min(1,U.sMix.value+dt/1.8);U.uA.value=.35+.6*sm(.1,.9,f);grown.forEach(o=>{const tg=f>o.at?1:0;o.s+=clamp(tg-o.s,-dt*2,dt*.9);const x=o.s,b=x<=0?0:1-Math.pow(1-x,3)*Math.cos(x*7);o.g.scale.setScalar(Math.max(.001,b*o.k));o.g.visible=o.s>.001;});
      const p=pg.attributes.position;pv.forEach((v,i)=>{v.a+=v.w*dt;p.setXYZ(i,Math.cos(v.a)*v.r,v.h,LZ+Math.sin(v.a)*v.r);});p.needsUpdate=true;ppl.material.opacity=sm(.5,1,f);
      while(wsp.length<wishes.length){const s=word(wishes[wsp.length]);s.scale.set(3,.94,1);sc.add(s);wsp.push(s);}
      wsp.forEach((s,i)=>{const a=(i-(wsp.length-1)/2);s.position.set(a*(PORTRAIT?1.7:3.4),7.1+Math.sin(tm*.7+i*2)*.15+(PORTRAIT?(i%2)*1.05:0),-4);s.material.opacity=.9*sm(.6,1,f);});},
    touch(ray,kind){if(kind!=='tap')return;const l=ray.intersectObject(lake,false)[0];if(l){rip(l.point.x,l.point.z);snd.drop();return;}const g=ray.intersectObject(land,false)[0];
      if(g&&g.point.z>-22&&Math.abs(g.point.x)<18&&Math.hypot(g.point.x,g.point.z-BZ)>1.8){if(extra<(IS_MOBILE?10:18)){extra++;put(KIND[kn++%5],g.point.x,g.point.z,clamp(1.15+(-g.point.z)*.03,.8,1.8),-1);snd.plant(kn,extra);}else{grown[(Math.random()*grown.length)|0].s=.6;snd.tap(kn++%10);}return;}
      si=(si+1)%SKY.length;U.sB.value=U.sA.value;U.sA.value=S(SKY[si]);U.sMix.value=0;snd.sky();}};}

/* ===== 장면 H: 하나 (8) — 이어진 모든 작품 ===== */
{const sc=mkScene(0x05030a,.5);const PR=1.55;const pd=door(PR*2,PR*2,true);sc.add(pd);pd.renderOrder=2;
  const bg=mesh(new THREE.SphereGeometry(90,40,20),artMat('yinyang',{side:THREE.BackSide,color:0x4a4458}));{const uv=bg.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*8,uv.getY(i)*6);}sc.add(bg);
  const halo=mesh(new THREE.TorusGeometry(PR+.03,.05,12,96),goldLite);sc.add(halo);
  const ALL='robot robot2 robot3 dog cello cellotv gaudi spire tunnel arch column nouveau1 nouveau2 nouveau3 nouveau4 bloom gold time eye butterfly blossom mona pearl danae kiss metal earth moon sun'.split(' ');
  const grp=new THREE.Group();sc.add(grp);const N=ALL.length;const B=ALL.map((id,i)=>{const y=1-(i+.5)/N*2,r=Math.sqrt(1-y*y),a=i*2.39996,R=rnd(3.7,5.4);const m=mesh(new THREE.SphereGeometry(rnd(.5,.78),28,16),new THREE.MeshStandardMaterial({map:S(id),emissiveMap:S(id),emissive:0xffffff,emissiveIntensity:.5,roughness:.25,metalness:.05}));
    m.position.set(Math.cos(a)*r*R,y*R*(PORTRAIT?1.35:1),Math.sin(a)*r*R);m.userData={i,base:m.position.clone(),hot:0};grp.add(m);return m;});
  const pr=[];B.forEach((a,i)=>{pr.push([-1,i]);B.map((b,j)=>[a.position.distanceTo(b.position),j]).filter(x=>x[1]!==i).sort((x,y)=>x[0]-y[0]).slice(0,3).forEach(([_,j])=>{if(!pr.some(p=>p[0]===j&&p[1]===i))pr.push([i,j]);});});
  const SG=6,pp=[],pf=[],ph=[];pr.forEach(([a,b])=>{const A=a<0?V(0,0,0):B[a].position,C=B[b].position,q=Math.random();for(let s=0;s<SG;s++)[s,s+1].forEach(k=>{const f=k/SG;const v=A.clone().lerp(C,f);v.multiplyScalar(1+Math.sin(f*PI)*.06);pp.push(v.x,v.y,v.z);pf.push(f);ph.push(q);});});
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));lg.setAttribute('f',new THREE.Float32BufferAttribute(pf,1));lg.setAttribute('e',new THREE.Float32BufferAttribute(ph,1));
  const lm=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float f,e;varying float vF,vP;void main(){vF=f;vP=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uT,uA;varying float vF,vP;void main(){float s=fract(vP+uT*(.2+vP*.2));float p=exp(-pow((vF-s)*8.,2.));gl_FragColor=vec4(vec3(1.,.78,.62)*uA*(.3+1.5*p),1.);
    #include <colorspace_fragment>
    }`});const ln=new THREE.LineSegments(lg,lm);ln.frustumCulled=false;grp.add(ln);
  const kl=new THREE.DirectionalLight(0xffffff,1.4);kl.position.set(3,5,9);sc.add(kl);let rot=0,vr=.1,boost=0;
  LV[8]={sc,door:pd,ids:[],bed:7,full:()=>{const hh=PORTRAIT?9.4:6.7;return [V(0,0,hh/TF),V(0,0,0)];},drag(dx){vr=dx*.6;},
    step(dt,tm,f){vr+=(.1-vr)*Math.min(1,dt*.8);rot+=vr*dt;grp.rotation.y=rot;grp.rotation.x=Math.sin(tm*.2)*.12;boost=Math.max(0,boost-dt*.7);lm.uniforms.uT.value=tm;lm.uniforms.uA.value=sm(.15,.8,f)*(1+boost*2);const br=1+Math.sin(tm*1.4)*.03;
      B.forEach(m=>{const u=m.userData;u.hot=Math.max(0,u.hot-dt*.6);m.position.copy(u.base).multiplyScalar(br);m.scale.setScalar(1+Math.sin(u.hot*PI)*.4);m.material.emissiveIntensity=.5+u.hot*.8;m.rotation.y+=dt*.25;});halo.scale.setScalar(br);},
    touch(ray,kind){if(kind!=='tap')return;const h=ray.intersectObjects(B,false)[0];boost=1;const c=h?h.object.userData.i:(Math.random()*N)|0;B.forEach(m=>{const d=m.userData.base.distanceTo(B[c].userData.base);setTimeout(()=>{m.userData.hot=1;},d*150);});snd.wake(c%7);snd.beat(2);}};}

/* ===== 장면 I: 다시, 한 조각 (9) ===== */
{const sc=mkScene(0x000000,0);const R=.5;const mo=new Mosaic('bloom',20,20,R,{skip:(x,y)=>Math.hypot(x,y)<.4||Math.hypot(x,y)>7,scatter:2.6});mo.u.uG.value=0;sc.add(mo.mesh);
  const pd=door(R*1.94,R*1.94,true);pd.renderOrder=3;sc.add(pd);const rim=mesh(new THREE.RingGeometry(R*.93,R*1.0,72),new THREE.MeshBasicMaterial({color:0xfff6e6,transparent:true,opacity:.8}),0,0,.002);rim.renderOrder=4;sc.add(rim);
  LV[9]={sc,mo,door:pd,ids:[],bed:0,full:()=>[V(0,0,LV[0].near()),V(0,0,0)],step(dt,tm,f){mo.u.uT.value=tm;mo.u.uDim.value=sm(.1,.7,f);rim.material.opacity=.8*sm(.2,.8,f);mo.step(dt);},touch(ray,kind){if(kind==='tap')snd.beat(2);}};}

/* ---------- 카메라: 문에 딱 붙은 자리 → 장면 전체 ---------- */
const LAST=9;let zz=-1,zT=-1,started=false,pxX=0,pxY=0,mx=0,my=0;const X4=new THREE.Matrix4(),QA=new THREE.Quaternion(),QB=new THREE.Quaternion();
const lookQ=(q,from,to,up)=>q.setFromRotationMatrix(X4.lookAt(from,to,up||V(0,1,0)));
// 문 하나의 치수: hh = 화면 세로 반이 문에서 차지하는 길이, H = 문(그림판) 세로 반
function doorFit(d){const a=camera.aspect,H=d.h/2;const hh=d.round?H*.97/Math.sqrt(1+a*a):Math.min(H,d.w/2/a)*.96;return {hh,H,d0:hh/TF};}
function pose(cam,L,f,z){const w=sm(0,.35,L===LV[0]?1:f);let p,q=cam.quaternion,dist;
  if(L===LV[0]){p=L.cam(f,z)[0];q.identity();dist=p.z;}
  else{const dr=L.door.userData.door,{d0}=doorFit(dr);const C=L.door.getWorldPosition(V(0,0,0)),N=V(0,0,1).applyQuaternion(L.door.getWorldQuaternion(QA));const p0=C.clone().addScaledVector(N,d0);const [p1,l1]=L.full();
    lookQ(QA,p0,C,L.up);lookQ(QB,p1,l1);const r=Math.max(1.02,p1.distanceTo(C)/d0);const u=(Math.pow(r,f)-1)/(r-1);p=p0.lerp(p1,u);q.copy(QA).slerp(QB,sm(0,1,L.up?Math.pow(f,1.25):u));dist=p.distanceTo(C);}
  // 살짝 흔들리는 시선(기울기·마우스) — 문에 붙은 자리에서는 0이라 이음매가 어긋나지 않음
  const k=dist*.055*w;p.add(V(pxX*k,pxY*k,0).applyQuaternion(q));cam.position.copy(p);cam.near=Math.max(.004,dist*.02);cam.far=Math.max(140,dist*14);}
const cameraDist=()=>camera.position.length();
/* 앞 장면을 그림판에 */
function shoot(n){const slot=RT[n&1],nx=LV[n+1];const d=nx.door.userData.door,{hh,H}=doorFit(d);const asp=d.w/d.h;const h=asp>1?Math.round(RS/asp):RS,w=Math.round(h*asp);if(slot.width!==w||slot.height!==h)slot.setSize(w,h);
  const L=LV[n];if(n>=2&&RT[(n-1)&1].own!==n-1)shoot(n-1);if(L.door)L.door.material.uniforms&&(L.door.material.uniforms.map.value=RT[(n-1)&1].texture);
  L.step(0,TM,1);pose(rtCam,L,1,Math.min(n,1));rtCam.fov=2*Math.atan(TF*H/hh)*180/PI;rtCam.aspect=asp;rtCam.updateProjectionMatrix();renderer.setRenderTarget(slot);renderer.render(L.sc,rtCam);renderer.setRenderTarget(null);slot.own=n;}
const ray=new THREE.Raycaster();const hitZ=(r,z)=>{const o=r.ray.origin,d=r.ray.direction;if(Math.abs(d.z)<1e-5)return null;const k=(z-o.z)/d.z;return k>0?V(o.x+d.x*k,o.y+d.y*k,z):null;};
let tickT=0;function softTick(){const n=performance.now();if(n-tickT>150){tickT=n;snd.tap((Math.random()*10)|0);}}

/* ---------- 내리기 ---------- */
const secs=[...document.querySelectorAll('.st')],lines=[...document.querySelectorAll('.ln')];let tops=[];
function measure(){tops=secs.map(s=>[s.offsetTop,s.offsetHeight]);}
// 한 걸음 = 한 구간. 앞 38%는 머무르며 보고 만지는 자리, 나머지는 물러나는 자리
function readScroll(){const y=scrollY;let i=0;for(let k=0;k<tops.length;k++)if(y>=tops[k][0]-1)i=k;const [a,h]=tops[i];const p=clamp((y-a)/h,0,1);const e=sm(.38,1,p);zT=Math.min(LAST,i+(i<LAST?e:0));const B=document.body.classList;if(y>40)B.add('moved');B.toggle('at-end',i===LAST&&y-a>innerHeight*.75);return i;}
addEventListener('resize',()=>{measure();camera.aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight,false);RT.forEach(r=>{r.own=-1;});});

/* ---------- 만지기: 스크롤을 막지 않음 ---------- */
let dn=null,used=0;const cv=document.body;
const rayAt=(x,y)=>{ray.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);return ray;};
const cur=()=>LV[clamp(Math.ceil(zz-1e-3),0,LAST)];
const onUI=e=>e.target.closest&&e.target.closest('a,button,select,.endcard,.lang-sw,#intro');
addEventListener('pointerdown',e=>{if(!started||onUI(e))return;dn={x:e.clientX,y:e.clientY,t:performance.now(),lx:e.clientX,ly:e.clientY};},{passive:true});
function sweep(x,y){const L=cur();if(L.touch)L.touch(rayAt(x,y),'move');}
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(!started||onUI(e))return;const L=cur();if(e.pointerType==='mouse'){if(L.mo&&Math.hypot(e.movementX,e.movementY)>2)sweep(e.clientX,e.clientY);if(dn&&L.drag)L.drag((e.clientX-dn.lx)*.5);if(dn){dn.lx=e.clientX;}}
  else if(dn&&L.drag){L.drag((e.clientX-dn.lx)*.6);dn.lx=e.clientX;}},{passive:true});
addEventListener('touchmove',e=>{if(!started||!dn)return;const q=e.touches[0];if(Math.hypot(q.clientX-dn.lx,q.clientY-dn.ly)>7){dn.ly=q.clientY;if(cur().mo)sweep(q.clientX,q.clientY);}},{passive:true});
addEventListener('pointerup',e=>{if(!started||!dn)return;const m=Math.hypot(e.clientX-dn.x,e.clientY-dn.y),q=performance.now()-dn.t;dn=null;if(m<12&&q<600){const L=cur();if(L.touch){L.touch(rayAt(e.clientX,e.clientY),'tap');ringAt(e.clientX,e.clientY);used++;document.body.classList.add('touched');}}},{passive:true});
addEventListener('pointercancel',()=>{dn=null;});
function ringAt(x,y){const r=document.createElement('i');r.className='ring';r.style.left=x+'px';r.style.top=y+'px';document.body.append(r);setTimeout(()=>r.remove(),700);}
if(IS_MOBILE){sensor.onShake&&sensor.onShake(()=>{if(!started)return;const L=cur();L.touch&&L.touch(rayAt(innerWidth*rnd(.3,.7),innerHeight*rnd(.3,.6)),'tap');});}

/* ---------- 매 프레임 ---------- */
const QL=IS_MOBILE?autoQuality(renderer,{max:1.6,min:1}):null;
let TM=0,last=performance.now(),bed=-1,shown=-1,odd=0,vz=0;
const STILL=location.hash==='#still';
function frame(){const now=performance.now(),dt=STILL?.05:Math.min(.05,(now-last)/1000);last=now;TM+=dt;
  if(started){readScroll();const o=zz;const g=1-Math.exp(-dt*(CALM?9:5.5));zz+=(zT-zz)*g;if(Math.abs(zT-zz)<.0008)zz=zT;vz=(zz-o)/Math.max(dt,.001);}
  const tx=IS_MOBILE?clamp(sensor.tiltX||0,-1,1)*.9:mx,ty=IS_MOBILE?-clamp(sensor.tiltY||0,-1,1)*.6:-my*.7;const s=CALM?0:1;pxX+=((tx+Math.sin(TM*.35)*.35)*s-pxX)*Math.min(1,dt*2.2);pxY+=((ty+Math.cos(TM*.29)*.25)*s-pxY)*Math.min(1,dt*2.2);
  const n=clamp(Math.ceil(zz-1e-4),0,LAST),L=LV[n],f=n<=1?1:clamp(zz-(n-1),0,1);
  // 앞 장면 그림판: 가까울 땐 매번, 멀어지면 가끔
  if(n>=2&&L.door){const need=RT[(n-1)&1].own!==n-1;odd++;if(need||f<.45||(f<.8&&odd%2===0)||(f<.985&&odd%4===0))shoot(n-1);const u=L.door.material.uniforms;if(u.map)u.map.value=RT[(n-1)&1].texture;if(u.uE)u.uE.value=sm(.1,.6,f);}
  L.step(dt,TM,f);pose(camera,L,f,n<=1?zz:1);camera.fov=FOV;camera.updateProjectionMatrix();renderer.render(L.sc,camera);
  // 영상은 지금 보이는 장면 것만
  if(((now/400)|0)!==((now-dt*1000)/400|0)&&started){const on=new Set([...(L.ids||[]),...(n>=2&&f<.6?LV[n-1].ids||[]:[]),...(f>.7&&n<LAST?LV[n+1].ids||[]:[])]);for(const id in media)vid(id,on.has(id));}
  // 글: 머무는 자리에서만
  const k=Math.round(zz),near=started&&Math.abs(zz-k)<.16&&k>=0?k:-1;if(near!==shown){shown=near;lines.forEach((e,i)=>e.classList.toggle('on',i===near));document.body.dataset.z=near;}
  const b=LV[clamp(k,0,LAST)].bed;const bb=k===1?3:b;if(started&&bb!==bed){bed=bb;snd.chapter(bb);}
  snd.update({born:true,same:.8,fly:Math.abs(vz)*3,arrived:true,netDone:true,alive:.7,rub:0,el:2,night:0,lit:.7,dressed:f,built:f});
  $('prog').style.transform=`scaleX(${clamp(zz/LAST,0,1)})`;
  QL&&QL.tick(now);if(!STILL)requestAnimationFrame(frame);}

/* ---------- 들어가기·나가기 ---------- */
measure();addEventListener('load',measure);
{const el=$('enter');const w=setTimeout(()=>el.classList.add('ok'),4000);Promise.all([ready('gold'),ready('bloom')]).then(()=>{clearTimeout(w);el.classList.add('ok');});}
$('enter').addEventListener('click',()=>{if(started)return;snd.start();if(IS_MOBILE){try{sensor.enable();}catch(e){}try{keepAwake();}catch(e){}}['bloom','kiss','robot','tunnel'].forEach(id=>vid(id,true));
  measure();started=true;zz=-1;$('intro').classList.add('off');setTimeout(()=>$('intro').remove(),1200);document.body.classList.add('in');});
let muted=false;$('mute').addEventListener('click',()=>{muted=!muted;snd.setMuted(muted);$('mute').textContent=muted?t('소리 켜기'):t('소리 끄기');});
$('again').addEventListener('click',()=>{scrollTo({top:0,behavior:'instant'});});
document.querySelectorAll('.sho-exit').forEach(a=>a.addEventListener('click',e=>{if(IN_FRAME){e.preventDefault();try{parent.postMessage({type:'artmos:close-exhibit'},'*');}catch(err){}setTimeout(()=>{location.href='./';},600);}}));
$('collect').addEventListener('click',e=>{if(IN_FRAME){e.preventDefault();try{parent.postMessage({type:'artmos:go-tab',tab:'shop'},'*');}catch(err){}}});
addEventListener('message',e=>{const d=e.data||{};if(d.type==='artmos:safe'&&typeof d.top==='number')document.documentElement.style.setProperty('--sat',d.top+'px');});
if(IN_FRAME&&/iPhone/.test(navigator.userAgent)){const Hh=screen.height;document.documentElement.style.setProperty('--sat',(Hh>=852?59:Hh>=812?47:20)+'px');}
if(location.hash==='#debug'||STILL)window.__sho={frame,LV,RT,snd,get z(){return zz;},go(z){const i=Math.min(LAST,Math.floor(z)),fr=z-i;let p=.2;if(fr>0){let a=0,b=1;for(let k=0;k<30;k++){const m=(a+b)/2;sm(.38,1,m)<fr?a=m:b=m;}p=a;}scrollTo(0,tops[i][0]+tops[i][1]*p);zz=zT=z;RT.forEach(r=>{r.own=-1;});},tap(x,y){cur().touch(rayAt(x,y),'tap');}};
zz=-1;frame();
