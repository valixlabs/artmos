// c012 머릿속 구경 — 이후신 작가의 작업 방식에서 출발한 3D 전시 (2026-12-28 소유자: 작품을 벡터로 만들어 3D로).
// 그림 한 장 → 색 묶기(k-평균, Lab) → 칸 나누기 → 벡터 도형 → 두께 있는 3D 조각(vectorize·sculpt). 방 7개 STOPS.
// 지금 걸린 그림은 paint()가 코드로 그린 것(작가 작품 아님). 작품 사진을 받으면 hang([...캔버스 5장])에 넣을 것.
// 운영자 시험: husin.html#try — 작품 사진 넣기·SVG 복사(기기 안에만 저장). 그은 선은 저장하지 않음.
import { MORE, moreRows, tl } from './i18n-more.js?v=2';
import * as THREE from './vendor/three.module.js';
import { lang, langSwitcher } from './i18n.js?v=10';
import { sensor, IS_MOBILE } from './sensors.js?v=15';
import { autoQuality } from './perf.js?v=2';
const TX = {"title":["머릿속 구경","A Look Inside My Head","逛逛脑海","頭のなか見物"],
 "intro":["그림이 조각으로 나뉘어 공중에 서요. 일곱 개의 방을 걸어 보세요.","Paintings come apart and stand in the air. Walk through seven rooms.","画分成一块块，立在空中。走过七个房间吧。","絵がかけらに分かれ、空中に立ちます。七つの部屋を歩いてみてください。"],
 "enter":["들어가기","Enter","进入","入る"],
 "next":["다음 방","Next room","下一间","次の部屋"],
 "prev":["이전","Back","上一间","前へ"],
 "about":["작가 이야기","About the artist","艺术家故事","作家の話"],
 "again":["처음부터 다시","Start again","从头再来","最初から"],
 "back":["전시로 돌아가기","Back to the exhibition","回到展览","展示に戻る"],
 "exit":["전시 행성 나가기","Leave the exhibition","离开展览","展示を出る"],
 "vector":["색면으로 보기","Flat colours","看色面","色面で見る"],
 "brush":["붓 자국 보기","Brushstrokes","看笔触","筆跡で見る"],
 "open":["전시장을 여는 중이에요.","Opening the gallery.","正在打开展厅。","展示室を開いています。"],
 "cut":["그림을 조각으로 나누는 중이에요.","Cutting the paintings into pieces.","正在把画分成小块。","絵をかけらに分けています。"],
 "raise":["조각을 세우는 중이에요.","Raising the pieces.","正在立起碎片。","かけらを立てています。"],
 "no3d":["이 기기에서는 3D 전시장을 열 수 없어요. 다른 브라우저에서 열어 주세요.","This device can’t open the 3D gallery. Please try another browser.","此设备无法打开3D展厅，请换一个浏览器。","この端末では3D展示室を開けません。別のブラウザでお試しください。"],
 "lineT":["한 줄","One Line","一条线","一本の線"],
 "line":["손을 떼지 말고 한 번에 그어 보세요. 고칠 수 없어요. 그 선이 공중에 걸려요.","Draw one line without lifting your finger. There is no undo. It will hang in the air.","手指不要离开，一笔画完。不能修改。这条线会挂在空中。","指を離さず一気に描いてください。直せません。その線が空中に掛かります。"],
 "longer":["조금 더 길게, 한 번에 그어 보세요.","A little longer, in one go.","再长一点，一笔画完。","もう少し長く、一気に描いてください。"],
 "first":["이게 당신의 처음이에요. 끌어서 돌려 보고, 다음 방으로 가세요.","This is your first line. Drag to turn it, then go to the next room.","这就是你最初的一笔。拖动转一转，再去下一间。","これがあなたの最初の線です。ドラッグして回し、次の部屋へ。"],
 "spitT":["뱉어내기","Spitting It Out","倾吐","吐き出す"],
 "spit":["화면을 꾹 누르고 있으면 흩어진 조각이 모여 그림이 돼요. 다시 톡 치면 흩어져요.","Press and hold to gather the scattered pieces into a painting. Tap to scatter them again.","按住屏幕，散落的碎片会聚成一幅画。再点一下就会散开。","画面を長押しすると、散らばったかけらが集まり絵になります。もう一度タップすると散ります。"],
 "flowT":["흐름","Flow","流动","流れ"],
 "flow":["손가락으로 쓸어 보세요. 그림이 물결처럼 밀려가요.","Sweep with your finger. The painting moves like a wave.","用手指扫过，画会像波浪一样涌动。","指でなでてみてください。絵が波のように動きます。"],
 "lightT":["비추기","Lighting","照亮","照らす"],
 "light":["불이 꺼진 방이에요. 손가락으로 빛을 옮겨 그림자를 움직여 보세요.","The room is dark. Move the light with your finger and watch the shadows.","房间熄了灯。用手指移动光，让影子动起来。","明かりの消えた部屋です。指で光を動かし、影を動かしてみてください。"],
 "standT":["세우기","Standing Up","立起来","立てる"],
 "stand":["끌어서 돌려 보세요. 뒷모습까지 볼 수 있는 조각이 돼요.","Drag to turn it. It becomes a sculpture you can see from behind.","拖动旋转，它会变成连背面也能看到的雕塑。","ドラッグして回してみてください。後ろ姿まで見える彫刻になります。"],
 "mindT":["머릿속으로","Into the Head","走进脑海","頭のなかへ"],
 "mind":["꾹 누르고 있으면 그림 안으로 걸어 들어가요. 떼면 다시 나와요.","Press and hold to walk into the painting. Let go to come back out.","按住就会走进画里，松开就会出来。","長押しすると絵のなかへ歩いていきます。離すと戻ります。"],
 "endT":["오늘의 무의식","Today’s Unconscious","今天的无意识","今日の無意識"],
 "end":["당신의 한 줄이 그림들 사이에 남았어요.","Your line stays among the paintings.","你的那条线留在了画之间。","あなたの線が、絵のあいだに残りました。"],
 "endNo":["첫 방에서 선을 그으면 이 자리에 당신의 한 줄이 걸려요.","Draw a line in the first room and it will hang here.","在第一间画一条线，它就会挂在这里。","最初の部屋で線を描くと、ここに掛かります。"],
 "note":["지금 걸린 그림은 ARTMOS가 만든 그림이에요. 이후신 작가의 작품은 준비되는 대로 걸려요.","The paintings here now were made by ARTMOS. Works by Husin Lee will be hung as soon as they are ready.","目前展出的画由 ARTMOS 制作。Husin Lee 的作品准备好后会挂上。","いま掛かっている絵は ARTMOS が作ったものです。Husin Lee の作品は準備ができ次第掛けます。"],
 "by":["이후신 작가의 작업에서 출발한 3D 전시","A 3D exhibition inspired by the practice of Husin Lee","源自 Husin Lee 创作的3D展览","Husin Lee の制作から生まれた3D展示"],
 "c1":["이후신 작가는 첫 스케치를 되도록 고치지 않아요. 그려지는 것을 그대로 두고, 그림을 선과 면이 아닌 흐름으로 봐 주기를 바라요. 일곱 개의 방은 그 태도를 몸으로 따라가 보도록 ARTMOS가 만들었어요.","Husin Lee tries not to correct his first sketch. He leaves what comes out as it is, and hopes people see his paintings as flow rather than line and plane. ARTMOS made these seven rooms so you can follow that attitude with your body.","Husin Lee 尽量不修改最初的草图。他保留自然画出的东西，也希望人们把画看作流动，而不是线与面。ARTMOS 制作了这七个房间，让你用身体去体会这种态度。","Husin Lee は最初のスケッチをなるべく直しません。描かれたものをそのままにし、絵を線や面ではなく流れとして見てほしいと言います。その姿勢を体でたどれるように、ARTMOS が七つの部屋を作りました。"],
 "c2":["전시장에 걸린 그림과 조각은 ARTMOS가 코드로 만든 것이며 작가의 작품이 아니에요. 방의 이름과 체험은 작가의 인터뷰를 참고한 ARTMOS의 해석이에요.","The paintings and sculptures in the gallery were made in code by ARTMOS and are not works by the artist. The rooms and their interactions are ARTMOS’s interpretation, based on his interviews.","展厅里的画和雕塑由 ARTMOS 用代码制作，并非艺术家的作品。房间名称与体验是 ARTMOS 参考其访谈所作的诠释。","展示室の絵と彫刻は ARTMOS がコードで作ったもので、作家の作品ではありません。部屋の名前と体験は、インタビューを参考にした ARTMOS の解釈です。"],
 "c3":["기획·제작 ARTMOS (VALIX LAB) · 참고 프린트베이커리 〈FOCUS 2026〉 인터뷰, 송지오 갤러리 느와","Curated and made by ARTMOS (VALIX LAB) · References: Print Bakery “FOCUS 2026” interview, Songzio Galerie Noir","策划与制作 ARTMOS (VALIX LAB) · 参考 Print Bakery “FOCUS 2026” 访谈、Songzio Galerie Noir","企画・制作 ARTMOS (VALIX LAB) · 参考 Print Bakery「FOCUS 2026」インタビュー、Songzio Galerie Noir"],
 "line1":["그은 선은 저장하지 않아요. 전시를 떠나면 사라져요.","Your line is not saved. It disappears when you leave.","你画的线不会保存，离开展览就会消失。","描いた線は保存されません。展示を出ると消えます。"]};
moreRows(TX, 1, 4);
const LI = MORE.includes(lang) ? 4 : Math.max(0, ['ko', 'en', 'zh', 'ja'].indexOf(lang)), tr = (k) => TX[k][LI] || TX[k][0], TRY = location.hash === '#try';
document.documentElement.lang = lang; document.title = tr('title') + (LI ? ' — Husin Lee | ARTMOS' : ' — 이후신 | ARTMOS');
document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = tr(e.dataset.t); });

const $=i=>document.getElementById(i),cv=$('c');
let R=null;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true})}catch(e){$('d').textContent=tr('no3d');$('nx').hidden=true}
if(R){
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,V3=THREE.Vector3,lerp=(a,b,k)=>a+(b-a)*k,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

// ── 1. 사진 → 벡터 ─────────────────────────────
// 색을 묶고(k-평균, Lab) → 이어진 칸을 찾고 → 테두리를 따라가 → 매끈한 도형으로
const toLab=(r,g,b)=>{[r,g,b]=[r,g,b].map(c=>(c/=255)>.04045?((c+.055)/1.055)**2.4:c/12.92);const f=t=>t>.008856?Math.cbrt(t):7.787*t+.138,x=f((.4124*r+.3576*g+.1805*b)/.9505),y=f(.2126*r+.7152*g+.0722*b),z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
function vectorize(src,K=11,MAX=70){
 const k=Math.min(1,300/Math.max(src.width,src.height)),w=Math.round(src.width*k),h=Math.round(src.height*k),N=w*h,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.filter='blur(1.2px)';x.drawImage(src,0,0,w,h);
 const px=x.getImageData(0,0,w,h).data,lab=new Float32Array(N*3);for(let i=0;i<N;i++){const l=toLab(px[i*4],px[i*4+1],px[i*4+2]);lab[i*3]=l[0]*.8;lab[i*3+1]=l[1];lab[i*3+2]=l[2]}
 const rd=rng(7),d2=(i,m)=>(lab[i*3]-m[0])**2+(lab[i*3+1]-m[1])**2+(lab[i*3+2]-m[2])**2,at=i=>[lab[i*3],lab[i*3+1],lab[i*3+2]];
 const smp=Array.from({length:3000},()=>rd()*N|0),M=[at(smp[0])];while(M.length<K){const D=smp.map(i=>Math.min(...M.map(m=>d2(i,m))));let s=D.reduce((a,b)=>a+b,0)*rd(),j=0;while(j<D.length-1&&(s-=D[j])>0)j++;M.push(at(smp[j]))}
 const near=i=>{let b=0,v=1e9;for(let j=0;j<K;j++){const d=d2(i,M[j]);if(d<v){v=d;b=j}}return b};
 for(let it=0;it<10;it++){const S=M.map(()=>[0,0,0,0]);for(const i of smp){const s=S[near(i)];s[0]+=lab[i*3];s[1]+=lab[i*3+1];s[2]+=lab[i*3+2];s[3]++}S.forEach((s,j)=>{if(s[3])M[j]=[s[0]/s[3],s[1]/s[3],s[2]/s[3]]})}
 // 거의 같은 색은 한 색으로
 const J=M.map((_,i)=>i);for(let i=0;i<K;i++)for(let j=0;j<i;j++)if(J[j]===j&&Math.hypot(M[i][0]-M[j][0],M[i][1]-M[j][1],M[i][2]-M[j][2])<11){J[i]=j;break}
 let L=new Uint8Array(N);for(let i=0;i<N;i++)L[i]=J[near(i)];
 for(let p=0;p<3;p++){const O=L.slice(),n=new Uint8Array(K);for(let y=0;y<h;y++)for(let X=0;X<w;X++){n.fill(0);let b=O[y*w+X],v=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const u=X+i,t=y+j;if(u<0||t<0||u>=w||t>=h)continue;const l=O[t*w+u];if(++n[l]>v){v=n[l];b=l}}L[y*w+X]=b}}
 let id,C;const comps=()=>{id=new Int32Array(N).fill(-1);C=[];const st=[];for(let s=0;s<N;s++)if(id[s]<0){const q=C.length,l=L[s],px=[];id[s]=q;st.push(s);while(st.length){const i=st.pop(),X=i%w;px.push(i);for(const j of[X?i-1:-1,X<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<N&&id[j]<0&&L[j]===l){id[j]=q;st.push(j)}}C.push(px)}};
 for(let min=N*.0012,it=0;it<14;it++){comps();const sm=C.map((p,i)=>i).filter(i=>C[i].length<min).sort((a,b)=>C[a].length-C[b].length);if(!sm.length){if(C.length<=MAX)break;min*=1.5;continue}
  for(const q of sm){const n={};for(const i of C[q]){const X=i%w;for(const j of[X?i-1:-1,X<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<N&&id[j]!==q)n[L[j]]=(n[L[j]]||0)+1}const b=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];if(b)for(const i of C[q])L[i]=+b[0]}}
 comps();
 const S=Math.min(3.2/w,4/h),pieces=C.map((P,q)=>{const E=new Map(),add=(a,b)=>{const e=E.get(a);e?e.push(b):E.set(a,[b])},W=w+1,inn=(X,Y)=>X>=0&&Y>=0&&X<w&&Y<h&&id[Y*w+X]===q;let r=0,g=0,b=0,cx=0,cy=0,edge=0;
  for(const i of P){const X=i%w,Y=i/w|0;r+=px[i*4];g+=px[i*4+1];b+=px[i*4+2];cx+=X;cy+=Y;if(!X||!Y||X===w-1||Y===h-1)edge++;if(!inn(X,Y-1))add(Y*W+X,Y*W+X+1);if(!inn(X+1,Y))add(Y*W+X+1,(Y+1)*W+X+1);if(!inn(X,Y+1))add((Y+1)*W+X+1,(Y+1)*W+X);if(!inn(X-1,Y))add((Y+1)*W+X,Y*W+X)}
  const loops=[];while(E.size){const s=E.keys().next().value;let a=s,l=[],pd=0;do{const e=E.get(a);if(!e)break;let n=e[0];if(e.length>1){n=e.find(z=>z-a!==pd)??e[0];e.splice(e.indexOf(n),1)}else E.delete(a);pd=n-a;l.push([a%W,a/W|0]);a=n}while(a!==s);if(l.length>7)loops.push(l)}
  const fair=l=>{const n=l.length,r=Math.min(3,n>>3||1);for(let t=0;t<2;t++)l=l.map((p,i)=>{if((p[0]===0||p[0]===w)&&(p[1]===0||p[1]===h))return p;let X=0,Y=0,s=0;for(let j=-r;j<=r;j++){const q=l[(i+j+n)%n],g=r+1-Math.abs(j);X+=q[0]*g;Y+=q[1]*g;s+=g}X/=s;Y/=s;return[p[0]===0||p[0]===w?p[0]:X,p[1]===0||p[1]===h?p[1]:Y]});
   const keep=new Uint8Array(n),st=[[0,n>>1],[n>>1,n]];keep[0]=keep[n>>1]=1;while(st.length){const[a,b]=st.pop(),A=l[a],B=l[b%n],dx=B[0]-A[0],dy=B[1]-A[1],m=Math.hypot(dx,dy)||1;let v=.32,z=-1;for(let i=a+1;i<b;i++){const d=Math.abs((l[i][0]-A[0])*dy-(l[i][1]-A[1])*dx)/m;if(d>v){v=d;z=i}}if(z>0){keep[z]=1;st.push([a,z],[z,b])}}l=l.filter((_,i)=>keep[i]);
   const m=l.length;return l.map((p,i)=>{const a=l[(i+m-1)%m],b=l[(i+1)%m],X=b[0]-a[0],Y=b[1]-a[1],d=Math.hypot(X,Y)||1;return[p[0]+Y/d*.55,p[1]-X/d*.55]})};
  const area=l=>l.reduce((s,p,i)=>{const n=l[(i+1)%l.length];return s+p[0]*n[1]-n[0]*p[1]},0)/2,F=loops.map(fair).filter(l=>l.length>2).map(l=>({l,a:area(l)})).sort((a,b)=>Math.abs(b.a)-Math.abs(a.a));if(!F.length)return null;
  const n=P.length;return{loops:F.map(f=>f.l),col:[r/n,g/n,b/n].map(v=>Math.round(v)),n:n/N,edge:edge/(2*(w+h)),cx:cx/n,cy:cy/n}}).filter(Boolean);
 // 높이: 가장자리에 닿은 넓은 칸은 뒤, 작고 가운데인 칸은 앞
 pieces.forEach(p=>{const bg=clamp(p.edge*4+p.n*1.6,0,1),ce=1-Math.hypot(p.cx/w-.5,p.cy/h-.5)*1.3;p.z=(1-bg)*(.35+.65*clamp(ce,0,1))*(.6+.4*(1-Math.sqrt(p.n)))});
 const s=[...pieces].sort((a,b)=>a.z-b.z);s.forEach((p,i)=>p.z=lerp(p.z,i/s.length,.55));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">`+s.map(p=>`<path fill="rgb(${p.col})" fill-rule="evenodd" d="${p.loops.map(l=>'M'+l.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z').join('')}"/>`).join('')+'</svg>';
 return{w,h,S,pieces:s,svg}}

// ── 2. 벡터 → 3D 조형 ───────────────────────────
function sculpt(v,src){const g=new THREE.Group(),map=new THREE.CanvasTexture(src);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;const rd=rng(v.pieces.length*31+5);g.userData={v,parts:[],map};
 for(const p of v.pieces){const P=l=>l.map(q=>new THREE.Vector2((q[0]-v.w/2)*v.S,(v.h/2-q[1])*v.S)),sh=new THREE.Shape(P(p.loops[0]));for(const l of p.loops.slice(1))sh.holes.push(new THREE.Path(P(l)));
  const dep=.05+p.z*.13,G=new THREE.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:true,bevelThickness:.012,bevelSize:.007,bevelSegments:2,curveSegments:1}),q=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<q.count;i++)uv.setXY(i,q.getX(i)/(v.w*v.S)+.5,q.getY(i)/(v.h*v.S)+.5);
  const cx=(p.cx-v.w/2)*v.S,cy=(v.h/2-p.cy)*v.S;G.translate(-cx,-cy,0);const col=new THREE.Color().setRGB(...p.col.map(c=>c/255),THREE.SRGBColorSpace),F=new THREE.MeshStandardMaterial({map,roughness:.62}),E=new THREE.MeshStandardMaterial({color:col.clone().multiplyScalar(.75),roughness:.7}),m=new THREE.Mesh(G,[F,E]);m.castShadow=m.receiveShadow=true;
  const a=rd()*6.283,r=1.6+rd()*2.2;m.userData={cx,cy,z:p.z,col,F,map,sx:Math.cos(a)*r*.75,sy:Math.sin(a)*r,sz:rd()*4-1,rx:(rd()-.5)*5,ry:(rd()-.5)*5,rz:(rd()-.5)*4,ph:rd()*6.283,dl:rd()*.45};g.add(m);g.userData.parts.push(m)}
 return g}

// ── 3. 시안용 그림 (작가 작품 아님): 겹친 유기 곡선 ──────────
const INK='#17100d',TONE=[['#3a2219','#b8552f','#e39a6d','#d9763a','#7c3a22','#f0c39c','#5b6a6c'],['#c9bfb2','#8f3b22','#d86a34','#40241a','#e8ad84','#6f7f80','#b04a2a'],['#22282a','#c4693f','#eab48c','#8a4128','#dd8440','#9aa7a5','#5a2a1b'],['#a8512f','#2a1a14','#f0bd93','#d67a45','#6b3322','#c8d0cb','#e58a4e'],['#59463b','#dd7a42','#a43f24','#f2caa5','#2c1c16','#84928f','#c96237']];
function paint(s){const rd=rng(s*97+13),c=document.createElement('canvas'),w=c.width=1000,h=c.height=[1240,1000,1240,1180,1100][s%5],x=c.getContext('2d'),T=TONE[s%5];x.fillStyle=T[0];x.fillRect(0,0,w,h);
 const blob=(cx,cy,rx,ry,rot,k)=>{const P=new Path2D(),n=7,ps=[];for(let i=0;i<n;i++){const a=i/n*6.283,r=1+(rd()-.5)*k,X=Math.cos(a)*rx*r,Y=Math.sin(a)*ry*r;ps.push([cx+X*Math.cos(rot)-Y*Math.sin(rot),cy+X*Math.sin(rot)+Y*Math.cos(rot)])}const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];P.moveTo(...m(ps[n-1],ps[0]));for(let i=0;i<n;i++)P.quadraticCurveTo(...ps[i],...m(ps[i],ps[(i+1)%n]));P.closePath();return P};
 const B=Array.from({length:6},(_,i)=>{const a=i*1.05+s*1.3,r=i?.2+.05*rd():0;return blob(w*(.5+Math.cos(a)*r),h*(.5+Math.sin(a)*r*1.05),w*(.17+.12*rd()),h*(.13+.13*rd()),rd()*3,.55)});
 B.forEach((p,i)=>{x.fillStyle=T[1+i%6];x.fill(p)});for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){x.save();x.clip(B[i]);x.fillStyle=T[1+(i*2+j*3+s)%6];x.fill(B[j]);x.restore()}
 x.strokeStyle=INK;x.lineWidth=11;x.lineJoin='round';B.slice(0,4).forEach(p=>x.stroke(p));
 const im=x.getImageData(0,0,w,h).data;x.lineCap='round';for(let i=0;i<5200;i++){const X=rd()*w,Y=rd()*h,o=((Y|0)*w+(X|0))*4;if(im[o]+im[o+1]+im[o+2]<75)continue;const v=(rd()-.45)*44,a=rd()*.9-1.2;x.strokeStyle=`rgba(${im[o]+v|0},${im[o+1]+v*.9|0},${im[o+2]+v*.8|0},.5)`;x.lineWidth=3+rd()*7;x.beginPath();x.moveTo(X,Y);x.lineTo(X+Math.cos(a)*(10+rd()*20),Y+Math.sin(a)*(10+rd()*20));x.stroke()}
 return c}

// ── 4. 전시장 ──────────────────────────────────
const Q=autoQuality(R,{max:IS_MOBILE?1.6:2,onLow(){spot.castShadow=false}});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.05,80);sc.background=new THREE.Color(0x050505);sc.fog=new THREE.Fog(0x050505,12,34);
const GAP=15,STOPS=['line','spit','flow','light','stand','mind','end'].map(k=>[k,tr(k+'T'),tr(k)]);
const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=rng(3);x.fillStyle='#8a8784';x.fillRect(0,0,512,512);for(let i=0;i<1500;i++){const v=110+r()*60|0;x.fillStyle=`rgba(${v},${v-2},${v-5},.10)`;x.beginPath();x.arc(r()*512,r()*512,4+r()*46,0,7);x.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t})();
const plane=(w,h,rx,x,y,z,col,rep,rough)=>{const t=grain.clone();t.needsUpdate=true;t.repeat.set(...rep);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:col,map:t,roughness:rough}));m.rotation.x=rx;m.position.set(x,y,z);m.receiveShadow=true;sc.add(m);return m};
const MID=GAP*(STOPS.length-1)/2;plane(150,40,-Math.PI/2,MID,-2.75,10,0x777370,[28,8],.55);const wall=plane(150,16,0,MID,5.2,-3.2,0x8f8a85,[24,3],.95);
const hemi=new THREE.HemisphereLight(0xfff4ea,0x201814,.7);sc.add(hemi);
const spot=new THREE.SpotLight(0xffe9d2,170,30,.42,.7,1.7);spot.castShadow=true;spot.shadow.mapSize.set(1024,1024);spot.shadow.bias=-.0006;spot.shadow.normalBias=.02;spot.shadow.camera.near=2;spot.shadow.camera.far=22;sc.add(spot,spot.target);
const fill=new THREE.PointLight(0xbfd0d8,14,16,1.8);sc.add(fill);
const lamp=new THREE.PointLight(0xffc890,0,14,1.6);sc.add(lamp);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.05,16,12),new THREE.MeshBasicMaterial({color:0xffe6c4}));bulb.visible=false;sc.add(bulb);
const rooms=STOPS.map((s,i)=>{const g=new THREE.Group();g.position.x=i*GAP;sc.add(g);return g});
let works=[],real=false,vec=false,cur=-1,busy=false;
const free=g=>g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>m.dispose())});
const wait=()=>new Promise(r=>setTimeout(r,20));
async function hang(srcs){busy=true;$('nx').disabled=true;const V=[];for(let i=0;i<srcs.length;i++){$('d').textContent=tr('cut')+` ${i+1} / ${srcs.length}`;await wait();V.push([vectorize(srcs[i]),srcs[i]])}
 for(const w of works)if(w){w.parent.remove(w);w.userData.map.dispose();free(w)}works=[];
 for(let i=1;i<6;i++){$('d').textContent=tr('raise')+` ${i} / 5`;await wait();const g=sculpt(...V[(i-1)%V.length]);g.userData.no=(i-1)%V.length;rooms[i].add(g);works[i]=g}
 // 마지막 방: 작은 조각들
 const E=rooms[6];while(E.children.length&&E.children[0].userData.mini){const m=E.children[0];E.remove(m)}works.slice(1).forEach((w,i)=>{const m=w.clone();m.userData={mini:1};m.children.forEach((c,j)=>{const u=w.userData.parts[j].userData;c.position.set(u.cx,u.cy,u.z*.5);c.rotation.set(0,0,0)});m.scale.setScalar(.3);const a=i/5*6.283+.5;m.position.set(Math.cos(a)*1.25,Math.sin(a)*1.75,-1+i*.25);E.children.unshift(m);m.parent=E});
 skin();busy=false;$('nx').disabled=false;label()}
const skin=()=>{for(const w of works)if(w)for(const m of w.userData.parts){const u=m.userData;u.F.map=vec?null:u.map;u.F.color.copy(vec?u.col:new THREE.Color(1,1,1));u.F.needsUpdate=true}};
// 관람객의 한 줄
let pen=[],tube=null,tube2=null;const setTube=()=>{for(const t of[tube,tube2])if(t){t.parent.remove(t);t.geometry.dispose()}tube=tube2=null;if(pen.length<4)return;const n=Math.min(90,pen.length),q=Array.from({length:n},(_,i)=>{const p=pen[Math.floor(i*(pen.length-1)/(n-1))];return new V3(p.x,p.y,lineDone?Math.sin(i/n*9)*.55:0)});
 const G=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q,false,'centripetal'),Math.min(360,n*5),.045,8),M=new THREE.MeshStandardMaterial({color:0xe9dfd2,roughness:.35});tube=new THREE.Mesh(G,M);tube.castShadow=true;rooms[0].add(tube);if(lineDone){tube2=new THREE.Mesh(G.clone(),M);tube2.scale.setScalar(.55);rooms[6].add(tube2)}};let lineDone=false;

// ── 5. 걷기와 체험 ───────────────────────────────
let D=9,st={},down=false,P=[0,0],lp=[0,0],tap=0,cx=0;
const fit=()=>{const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*Math.PI/360)*2;D=Math.max(3.9/(t*cam.aspect),4.9/(t*.62));cam.setViewOffset(w,h,0,h*.15,w,h);cam.updateProjectionMatrix()};fit();addEventListener('resize',fit);
const ray=new THREE.Raycaster(),pl=new THREE.Plane(new V3(0,0,1),0);
const world=(e,z=0)=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);pl.constant=-z;const p=new V3();ray.ray.intersectPlane(pl,p);p.x-=cur*GAP;return p};
const label=()=>{const s=STOPS[Math.max(0,cur)],w=works[cur];if(cur<0){$('t').textContent=tr('title');$('d').textContent=tr('intro')}else{$('t').textContent=s[1];$('d').textContent=s[0]==='end'&&!lineDone?tr('endNo'):s[2]}
 $('pv').hidden=cur<1;$('nx').textContent=cur<0?tr('enter'):cur===6?tr('about'):tr('next');$('dots').textContent=cur<0?'':`${cur+1} / 7`;$('vt').hidden=!w;$('sv').hidden=!w||!TRY;$('vt').textContent=vec?tr('brush'):tr('vector');$('vt').setAttribute('aria-pressed',vec);
 $('n').textContent=real?(w?`넣은 사진 ${w.userData.no+1}번, 조각 ${w.userData.parts.length}개. 이 기기 안에만 저장됩니다.`:'넣은 작품 사진으로 꾸민 전시입니다.'):tr('note');$('lang').hidden=cur>=0};
const go=i=>{cur=i;down=false;st={g:0,on:false,rx:0,ry:0,tx:.0,ty:-.5,wx:0,wy:0,wa:0,wt:-9,in:0,lx:-.9,ly:1.1,t:clock};if(STOPS[i][0]==='line'&&!lineDone){pen=[];setTube()}label()};
let clock=0;
$('nx').onclick=()=>{if(cur<0)sensor.enable&&Promise.resolve(sensor.enable()).catch(()=>{});if(cur===6)about(true);else go(cur+1)};const about=on=>{$('about').hidden=!on;if(on){down=false;$('about').scrollTop=0;$('back').focus({preventScroll:true})}else $('nx').focus({preventScroll:true})};$('back').onclick=()=>about(false);$('again').onclick=()=>{about(false);lineDone=false;pen=[];setTube();go(0)};$('pv').onclick=()=>go(cur-1);
addEventListener('keydown',e=>{if(busy||e.target.type==='file')return;if(!$('about').hidden){if(e.key==='Escape')about(false);return}if(e.key==='ArrowRight'&&cur<6)go(cur+1);if(e.key==='ArrowLeft'&&cur>0)go(cur-1)});
$('vt').onclick=()=>{vec=!vec;skin();label()};
$('sv').onclick=async()=>{try{await navigator.clipboard.writeText(works[cur].userData.v.svg);$('sv').textContent='복사했어요'}catch(_){$('sv').textContent='복사할 수 없어요'}setTimeout(()=>$('sv').textContent='SVG 복사',1600)};
const kind=()=>cur<0?'':STOPS[cur][0];
cv.onpointerdown=e=>{if(cur<0||busy)return;down=true;tap=clock;lp=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);const p=world(e),k=kind();if(k==='line'&&!lineDone){pen=[p]}if(k==='flow'){st.wx=p.x;st.wy=p.y;st.wa=1;st.wt=clock}if(k==='light'){st.lx=p.x;st.ly=p.y+.55}if(k==='spit'&&st.full){st.full=false;st.on=false;st.skip=true}};
cv.onpointermove=e=>{if(!down)return;const p=world(e),k=kind(),dx=e.clientX-lp[0],dy=e.clientY-lp[1];if(Math.hypot(dx,dy)<2)return;if(k==='line'&&!lineDone){if(p.distanceTo(pen.at(-1))>.045){pen.push(p);setTube()}}else if(k==='flow'){st.wx=p.x;st.wy=p.y;st.wa=Math.min(1.4,st.wa+.12)}else if(k==='light'){st.lx=p.x;st.ly=p.y+.55}else if(k==='stand'||k==='end'||k==='line'){st.tx+=dx*.011;st.ty=clamp(st.ty,-9e9,9e9);st.rx=clamp(st.rx+dy*.006,-.7,.7);st.t=1e9}lp=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>{if(!down)return;down=false;const k=kind();st.skip=false;if(k==='line'&&!lineDone){let l=0;for(let i=1;i<pen.length;i++)l+=pen[i].distanceTo(pen[i-1]);if(l<2.2){pen=[];setTube();$('d').textContent=tr('longer')}else{lineDone=true;const c=pen.reduce((a,p)=>a.add(p),new V3()).divideScalar(pen.length);pen.forEach(p=>p.sub(c));setTube();$('d').textContent=tr('first')}}};
const pose=(w,k,t,dt)=>{const act=k===kind(),S=act?st:{g:0,rx:0,tx:0,ty:0,wa:0,wt:-9,in:0};
 if(k==='spit'){if(act){if(down&&!S.skip)S.g=Math.min(1,S.g+dt*.55);else if(!S.full)S.g=Math.max(0,S.g-dt*.5);if(S.g>=1)S.full=true}}
 w.rotation.set(0,0,0);w.position.set(0,0,0);
 if(k==='stand'){if(act){S.ry=lerp(S.ry,S.tx+(still||S.t>1e8?0:Math.sin((t-S.t)*.5)*.6),.12)}w.rotation.set(S.rx||0,S.ry||0,0)}else if(!still)w.rotation.y=Math.sin(t*.35+w.id)*.09;
 if(k==='flow'&&act)S.wa*=Math.exp(-dt*(down?.2:.8));
 for(const m of w.userData.parts){const u=m.userData;let x=u.cx,y=u.cy,z=u.z*.55,a=0,b=0,c=0;
  if(k==='spit'){let g=clamp((S.g*1.45-u.dl),0,1);g=g*g*(3-2*g);const f=1-g,o=still?0:Math.sin(t*.6+u.ph)*.12*f;x=lerp(u.cx+u.sx,x,g);y=lerp(u.cy*.6+u.sy*.8+o,y,g);z=lerp(u.sz,z,g);a=u.rx*f;b=(u.ry+(still?0:t*.12))*f;c=u.rz*f}
  else if(k==='flow'){const d=Math.hypot(x-(S.wx||0),y-(S.wy||0)),q=(t-(S.wt||0))*4.5,v=(S.wa||0)*Math.exp(-d*.45)*Math.sin(d*3.2-q),i=still?0:Math.sin(x*1.4+t*1.1)*Math.cos(y*1.1-t*.8)*.13;z+=v*.75+i;b=v*.55+i*.6;a=-v*.35;y+=v*.12}
  else if(k==='stand')z=(u.z-.35)*1.5;
  else if(k==='light')z=u.z*1.15;
  else if(k==='mind'){z=lerp(u.z*.55,u.z*D*.72,S.in||0)}
  m.position.set(x,y,z);m.rotation.set(a,b,c)}};
let pt=performance.now();
const frame=n=>{const dt=Math.min(.05,(n-pt)/1000);pt=n;clock+=dt;const t=clock,k=kind(),i=Math.max(0,cur);
 cx=lerp(cx,cur<0?GAP:i*GAP,1-Math.exp(-dt*(still?60:2.6)));
 if(k==='mind')st.in=clamp(st.in+(down?dt*.32:-dt*.45),0,1);const e=k==='mind'?st.in*st.in*(3-2*st.in):0,mv=Math.abs(cx-i*GAP);
 const tl=still?0:clamp((sensor.tiltX||0),-1,1);cam.position.set(cx+tl*.35*(1-e),(still?0:Math.sin(t*.7)*.03)+Math.min(.12,mv*.02),lerp(D*(cur<0?1.12:1),D*.33,e)+Math.min(1.6,mv*.18));cam.rotation.set(0,cur<0||still?0:clamp((i*GAP-cx)*-.02,-.2,.2),0);
 rooms.forEach((r,j)=>{r.visible=Math.abs(r.position.x-cx)<GAP*1.3;if(r.visible&&works[j])pose(works[j],STOPS[j][0],t,dt)});
 if(cur<0&&works[1])for(const m of works[1].userData.parts){const u=m.userData;let g=clamp(t*.5-u.dl,0,1);g=g*g*(3-2*g);if(still)g=1;const f=1-g;m.position.set(lerp(u.cx+u.sx,u.cx,g),lerp(u.cy+u.sy,u.cy,g),lerp(u.sz,u.z*.9,g));m.rotation.set(u.rx*f,u.ry*f,u.rz*f)}
 if(cur<0&&works[1])works[1].rotation.y=still?-.35:-.35+Math.sin(t*.45)*.3;
 if(tube&&lineDone){if(k==='line')st.ry=lerp(st.ry,st.tx,.12);tube.rotation.y=(k==='line'?st.ry:0)+(still?.4:t*.35)}if(tube2){if(k==='end')st.ry=lerp(st.ry,st.tx,.12);tube2.rotation.y=(k==='end'?st.ry:0)+(still?.3:t*.3)}
 if(k==='end')rooms[6].children.forEach((m,j)=>{if(m.userData.mini)m.rotation.y=(still?.3:Math.sin(t*.5+j)*.5)+st.ry*.5});
 const dark=k==='light'?1:0;spot.intensity=lerp(spot.intensity,dark?2:170,.08);hemi.intensity=lerp(hemi.intensity,dark?.05:.7,.08);fill.intensity=lerp(fill.intensity,dark?0:14,.08);lamp.intensity=lerp(lamp.intensity,dark?16:0,.08);bulb.visible=dark>0;
 spot.position.set(cx-2.6,6.2,7.5);spot.target.position.set(cx,-.1,0);fill.position.set(cx+3.6,.5,4.5);if(dark){lamp.position.x=lerp(lamp.position.x,i*GAP+st.lx,.15);lamp.position.y=lerp(lamp.position.y,st.ly,.15);lamp.position.z=1.75;bulb.position.copy(lamp.position);if(!lamp.castShadow){lamp.castShadow=true;lamp.shadow.mapSize.set(512,512);lamp.shadow.bias=-.004;lamp.shadow.normalBias=.03}}else if(lamp.castShadow&&lamp.intensity<.5)lamp.castShadow=false;
 if($('about').hidden&&!document.hidden){R.render(sc,cam);Q.tick(n)}requestAnimationFrame(frame)};

// ── 6. 작품 사진 넣기 ─────────────────────────────
const read=async f=>{const q=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,2048/Math.max(q.width,q.height)),c=document.createElement('canvas');c.width=q.width*k;c.height=q.height*k;c.getContext('2d').drawImage(q,0,0,c.width,c.height);return c};
const store=(m,fn)=>new Promise(r=>{try{const q=indexedDB.open('husin-show',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onerror=()=>r();q.onsuccess=()=>{const s=q.result.transaction('p',m).objectStore('p'),x=fn(s);x.onsuccess=()=>r(x.result);x.onerror=()=>r()}}catch(_){r()}});
const load=async(fs,save)=>{const ok=[];let bad=0;for(const f of fs)try{ok.push(await read(f))}catch(_){bad++}if(ok.length){real=true;if(save)store('readwrite',s=>s.put(fs,'all'));await hang(ok);if(save)go(1)}if(bad)$('n').textContent=`${bad}장은 열 수 없었어요. JPG나 PNG로 바꿔서 다시 넣어 주세요.`;return ok.length};
$('ph').onchange=e=>{const f=[...e.target.files].slice(0,5);e.target.value='';if(f.length&&!busy)load(f,true)};
(async()=>{requestAnimationFrame(frame);const f=TRY&&await store('readonly',s=>s.get('all'));if(!(f&&f.length&&await load(f,false)))await hang([0,1,2,3,4].map(paint));clock=0})();
}
if (TRY) document.body.classList.add('try');
langSwitcher($('lang'));
// 나가기(앱 안이면 전시 틀을 닫음)·언어
document.querySelectorAll('.hu-exit').forEach((a) => a.addEventListener('click', (e) => { if (parent !== window) { e.preventDefault(); try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (er) {} setTimeout(() => { location.href = './'; }, 600); } }));
