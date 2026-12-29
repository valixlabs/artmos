// c009 자연선택 v4 '자연의 자극' 렌더러 (2026-12-28 소유자: 실사 같은 리얼리티로 자연의 경이로움만).
// 실사 이미지 한 장에 깊이·노멀·거칠기를 붙여 실시간으로 다시 조명함(라이브러리 없음, WebGL2).
//   절차적 노이즈(움직임) · 노멀 매핑 · 러프니스(젖은 반짝임) · 소프트 섀도(깊이를 따라 그림자) · 평면 반사 · 볼류메트릭 안개·빛줄기 · 발광 블룸 · ACES 톤 매핑
// 장면마다 조각(BODY)만 다르고 나머지는 공통. 번개·반딧불은 HDR 버퍼에 더해 그려 블룸이 번지게 함.
const VS = `#version 300 es
in vec2 p;out vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const HEAD = `#version 300 es
precision highp float;precision highp sampler2D;in vec2 v;out vec4 o;`;
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 curl(vec2 p){float e=.08;return vec2(ns(p+vec2(0,e))-ns(p-vec2(0,e)),-(ns(p+vec2(e,0))-ns(p-vec2(e,0))))/(2.*e);}`;
const COMMON = HEAD + `
uniform sampler2D uC,uD,uN,uS;   // 색, (깊이·움직이는 곳·거칠기), 노멀, 손길(물결·빛)
uniform vec2 uR,uCv,uP;uniform float uT,uK,uG,uA;uniform vec4 uL[4];uniform vec3 uLc[4];uniform vec4 uM0,uM1;uniform vec2 uFo;uniform float uZ;` + NOISE + `
vec2 iu(vec2 s){return (s-.5)*uCv+.5+uFo;}                 // 화면 → 이미지(꽉 채우기)
vec2 su(vec2 i){return (i-.5-uFo)/uCv+.5;}
vec3 dat(vec2 q){return texture(uD,vec2(q.x,1.-q.y)).rgb;}
vec3 inv(vec3 y){y=clamp(y,0.,.985);vec3 a=2.43*y-2.51,b=.59*y-.03,c=.14*y;return max((-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a),0.);} // ACES 거꾸로: 사진의 밝은 곳을 실제 빛 세기로 펼침
vec3 col(vec2 q){return inv(texture(uC,vec2(q.x,1.-q.y)).rgb);}
vec3 colL(vec2 q,float l){return inv(textureLod(uC,vec2(q.x,1.-q.y),l).rgb);}
vec3 nor(vec2 q){vec3 n=texture(uN,vec2(q.x,1.-q.y)).rgb*2.-1.;return normalize(n);}
vec2 par(vec2 q){vec2 r=q;for(int i=0;i<5;i++)r=q-uP*(dat(r).r-.45);return r;}  // 깊이만큼 어긋나는 시차
vec4 sim(vec2 s){return texture(uS,s);}
vec3 simN(vec2 s,float k){vec2 e=1./vec2(textureSize(uS,0));return normalize(vec3((sim(s-vec2(e.x,0)).r-sim(s+vec2(e.x,0)).r)*k,(sim(s-vec2(0,e.y)).r-sim(s+vec2(0,e.y)).r)*k,1.));}
// 점 조명: 노멀 + 거칠기 반사 + 깊이를 따라가는 부드러운 그림자
vec3 lit(vec2 s,vec2 q,vec3 alb,vec3 n,float dep,float ro,float hgt){vec3 r=vec3(0.);float as=uR.x/uR.y;
  for(int i=0;i<4;i++){if(uL[i].w<.003)continue;vec3 L=vec3((uL[i].xy-s)*vec2(as,1.),uL[i].z-dep*hgt);float d2=dot(L,L);vec3 l=L/sqrt(d2);
    float nl=max(dot(n,l),0.),sh=1.;
    float j=h1(gl_FragCoord.xy+fract(uT)*61.);for(int k=0;k<7;k++){float t=(float(k)+j)/7.;vec2 sp=mix(s,uL[i].xy,t*.55);float z=mix(dep*hgt,uL[i].z,t*.55);sh-=.16*smoothstep(0.,.05,dat(iu(sp)).r*hgt-z-.012);}
    sh=max(sh,.12);vec3 hv=normalize(l+vec3(0,0,1));float sp=pow(max(dot(n,hv),0.),mix(140.,8.,ro))*mix(1.5,.10,ro);
    r+=uLc[i]*uL[i].w*sh*(alb*nl*1.6+vec3(sp))/(.03+d2*3.2);}
  return r/(1.+.20*max(r.r,max(r.g,r.b)));}
vec3 stars(vec2 p,float dens){vec2 g=floor(p),f=fract(p)-.5;float h=h1(g);if(h<1.-dens)return vec3(0.);vec2 c=(vec2(h1(g+3.1),h1(g+7.7))-.5)*.6;float d=length(f-c);float tw=.55+.45*sin(uT*(1.+h1(g+1.)*3.)+h*80.);return mix(vec3(.7,.82,1.),vec3(1.,.8,.6),h1(g+9.))*exp(-d*d*260.)*tw*3.5;}
`;
/* ---------- 장면 ---------- */
export const BODY = {
// 1 풀숲: 어둡고 차가운 거대한 풀 → 손이 닿은 자리부터 색과 빛이 살아남. uM0 = 해 위치(xy, 이미지)
grass: `void main(){vec2 s=v,q0=iu(s);vec4 w=sim(s);vec3 d=dat(q0);float near=smoothstep(.15,.9,d.r);
  float g=ns(q0*3.+vec2(uT*.35,uT*.1))-.5,g2=ns(q0*9.-vec2(uT*.8,0.))-.5;
  vec2 sw=vec2(g*.022+g2*.006,g2*.004)*(.25+near)*(.4+q0.y);vec3 sn=simN(s,2.6);
  vec2 q=par(q0+sw-sn.xy*.028);vec3 c=col(q);d=dat(q);vec3 n=nor(q);
  vec2 wb=(vec2(fbm(s*vec2(7.,10.)+uT*.04),fbm(s*vec2(7.,10.)+7.3))-.47)*.17+(vec2(ns(q0*48.),ns(q0*48.+5.))-.5)*.035;float wv=(sim(s+wb).b+sim(s+wb*.45+vec2(.012,-.01)).b+sim(s-wb*.6).b)/3.;float e=fbm(s*vec2(6.,9.)+uT*.05);float rv=smoothstep(e*.35,e*.35+.72,wv+uG*1.3);
  float l=dot(c,vec3(.25,.6,.15));vec3 night=vec3(.05,.10,.17)*l*1.3+vec3(.35,.5,.7)*pow(l,2.6)*.05;
  vec3 live=mix(vec3(l),c,1.18)*(1.05+.2*sin(uT*.6+q.x*6.+g*4.)*near);
  vec3 r=mix(night,live,rv);
  float ed=smoothstep(.02,.4,rv)*smoothstep(1.,.5,rv);r+=vec3(.5,1.,.25)*ed*(l*.7+.008);
  r+=lit(s,q,mix(c,vec3(l),.4*(1.-rv)),n,d.r,d.b,.24);
  vec2 sun=uM0.xy,dl=(sun-q)/18.;vec2 m=q;float a=0.,j=h1(gl_FragCoord.xy);m+=dl*j;for(int i=0;i<18;i++){float b=dot(colL(m,3.).rgb,vec3(.33));a+=smoothstep(.55,2.2,b)*(1.-float(i)/22.);m+=dl;}
  float mist=fbm(q*vec2(2.2,3.)+vec2(uT*.06,-uT*.03));float lv=mix(.12,1.,uG);
  r+=vec3(1.,.93,.55)*a/18.*.6*lv*(.6+.8*mist);                                       // 풀 사이로 새는 빛줄기
  r=mix(r,mix(vec3(.02,.045,.07),vec3(.34,.5,.22),lv),(1.-smoothstep(.0,.55,d.r))*mist*mix(.38,.20,lv));
  float dew=smoothstep(1.6,3.4,max(c.r,c.g));r+=vec3(1.,1.,.85)*dew*pow(ns(q*190.+uT*1.7),6.)*7.*rv;
  o=vec4(r*uA,1.);}`,
// 2 날개: 비늘의 각도와 빛의 방향에 따라 색이 바뀌는 구조색. 손길이 물결처럼 번짐
wing: `vec3 film(float x){return .5+.5*cos(6.2832*(x*vec3(1.,1.12,1.28)+vec3(.58,.38,.08)));}
void main(){vec2 s=v,q0=iu(s);vec4 w=sim(s);vec3 sn=simN(s,3.);float br=sin(uT*.7);vec2 c0=q0-.5;float fp=sin(uT*.9)*.5+.5;fp=pow(fp,3.);q0.x+=c0.x*(br*.012+fp*.045*(.4+uG));q0.y+=abs(c0.x)*fp*.018;q0.y+=sin(q0.x*5.+uT*.9)*.0016;
  vec2 q=par(q0-sn.xy*.010);vec3 c=col(q);vec3 d=dat(q);vec3 n=normalize(nor(q)+vec3(sn.xy*1.6,0.));float l=dot(c,vec3(.25,.45,.3));
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));float sc=smoothstep(.03,.3,sat);                // 색비늘 있는 곳(검은 맥 빼고)
  vec3 r=c*mix(.26,.80,uG);vec3 vw=normalize(vec3((s-.5)*vec2(uR.x/uR.y,1.)*.8+uP*9.,1.));
  float sweep=fbm(q*2.2+uT*.05);float ph=dot(n,vw)*1.3+sweep*.7+uT*.03+w.b*.55+length(sn.xy)*1.4;vec3 fl=film(ph);
  float fr=pow(1.-max(dot(n,vw),0.),1.4);r+=(l*1.8+.02)*sc*fl*(fr*1.6+.10)*mix(.35,1.1,uG);
  for(int i=0;i<4;i++){if(uL[i].w<.003)continue;vec3 L=normalize(vec3((uL[i].xy-s)*vec2(uR.x/uR.y,1.),.13));vec3 h=normalize(L+vw);float nh=max(dot(n,h),0.);float dd=length((uL[i].xy-s)*vec2(uR.x/uR.y,1.));
    r+=film(nh*2.2+dd*1.6-uT*.1)*pow(nh,14.)*sc*uL[i].w*exp(-dd*4.2)*(c*3.+.05)*1.6;}
  r+=lit(s,q,c,n,d.r,.42,.16)*.5;
  float ed=clamp(w.b,0.,1.6);r+=film(ed*1.2+q.x*2.)*ed*sc*(l*2.4+.03)*1.2;
  float gl=pow(ns(q*vec2(520.)*uCv.yx),12.);r+=film(ph*2.)*gl*sc*(.6+2.*fr)*(.25+uG+ed);                 // 비늘 하나하나의 반짝임
  o=vec4(r*uA,1.);}`,
// 3 개구리: 바라봄 → (uK) 주머니 속 어둠 → 손끝의 빛만으로 젖은 피부·눈을 들여다봄. uM0 = 눈(xy, 반지름), uM1 = 목(xy, 반지름)
frog: `void main(){vec2 s=v,q0=iu(s);vec4 w=sim(s);float as=uCv.x*uR.y*1./(uCv.y*uR.x);
  vec2 th=q0-uM1.xy;float br=sin(uT*5.2)*.5+.5;br=br*br;float tw=exp(-dot(th,th)/(uM1.z*uM1.z));q0-=th*tw*.055*br;
  vec2 bd=q0-uM0.xy;q0-=vec2(0.,1.)*exp(-dot(bd,bd)*9.)*.0035*sin(uT*2.6);
  vec2 q=par(q0-simN(s,1.2).xy*.006);vec3 c=col(q);vec3 d=dat(q);vec3 n=nor(q);float wet=fbm(q*46.);
  vec3 day=c*1.02;float ro=mix(d.b,.22,.4*smoothstep(.35,.7,d.r));n=normalize(n+vec3((ns(q*vec2(170.)+3.)-.5),(ns(q*vec2(170.)+9.)-.5),0.)*.16*d.r);
  vec3 L=lit(s,q,c,n,d.r,ro,.22)*smoothstep(.015,.14,d.r);vec3 dark=c*.012+L*.62;
  vec3 r=mix(day+L*.22,dark,uK);
  // 주머니 천: 직조 무늬 + 노멀. 손끝 둘레로만 벌어짐
  vec2 fp=s*vec2(uR.x/uR.y,1.)*150.;vec2 wv=vec2(sin(fp.x+fp.y),sin(fp.x-fp.y));vec3 fn=normalize(vec3(wv*.5+(vec2(fbm(s*5.),fbm(s*5.+9.))-.5)*1.6,1.));
  float fold=fbm(vec2(s.x*3.+fbm(s*2.)*1.5,s.y*2.));vec3 cl=vec3(.035,.055,.105)*(.55+.45*abs(wv.x))*(.4+fold);vec3 cloth=cl*.06+lit(s,q,cl*3.,fn,.5,.95,.1)*.9;
  float ap=length((s-uM0.zw)*vec2(uR.x/uR.y,1.));float op=mix(2.,.27+.02*sin(uT*1.4)+uG*.42,uK)+(.05*(fbm(s*7.)-.5))*uK;
  float cm=smoothstep(op-.03,op+.05,ap)*uK;r=mix(r,cloth,cm);r*=1.-.7*smoothstep(op-.16,op,ap)*(1.-cm)*uK;
  o=vec4(r*uA,1.);}`,
// 이끼 숲: 꾹 누르면 가까이(uZ) — 초점이 얕아지고 물방울 하나하나가 렌즈처럼 반짝임
moss: `void main(){vec2 s=v,q0=iu(s);vec3 d=dat(q0);vec3 sn=simN(s,2.4);float g=ns(q0*4.+vec2(uT*.3,0.))-.5,g2=ns(q0*14.-uT*.5)-.5;
  vec2 q=par(q0+vec2(g*.006+g2*.0016,g2*.0008)*(.3+d.r)*(.4+q0.y)-sn.xy*.004*(1.-.6*uZ));d=dat(q);vec3 n=nor(q);
  float fd=dat(iu(vec2(.5))).r,bl=abs(d.r-fd)*3.4*uZ;vec3 c=mix(col(q),colL(q,min(bl*2.2,4.)),clamp(bl*1.6-.25,0.,1.));
  float l=dot(c,vec3(.25,.6,.15));vec3 r=mix(vec3(l)*vec3(.55,.8,.7),c,.55+.6*uG)*mix(.42,1.02,uG);
  float gl=smoothstep(.7,2.6,l);float tw=ns(q*vec2(150.)+uT*1.1);r+=mix(vec3(1.,1.,.8),vec3(.7,1.,1.),tw)*gl*pow(tw,3.)*(1.2+2.2*uZ);
  r+=lit(s,q,c,normalize(mix(n,vec3(0.,0.,1.),.55*uZ)),d.r,mix(d.b,.8,uZ),.22)*smoothstep(.12,.4,d.r)*(1.-.62*uZ);
  float m=fbm(q0*vec2(2.4,3.4)+vec2(uT*.05,-uT*.02));r=mix(r,vec3(.10,.17,.07)*(.5+1.1*uG),(1.-smoothstep(.05,.6,d.r))*m*.42);
  float sh=ns(vec2(q0.x*3.-q0.y*1.4+uT*.04,3.));r+=vec3(1.,.95,.5)*pow(sh,3.)*(.05+.13*uG)*(.4+m)*smoothstep(.1,.9,q0.y);
  o=vec4(r*uA,1.);}`,
// 소나기: 빗줄기 세 겹(멀수록 가늘고 느림), 잎은 빗방울마다 떨림
rain: `float rn(vec2 p,float k){p.x+=p.y*.05;vec2 u=vec2(p.x*(26.+k*22.),p.y*(1.1+k*.35));float cx=floor(u.x);u.y+=uT*(3.4-k*.7)*(.85+.3*h1(vec2(cx,k)))+h1(vec2(cx,k+4.))*9.;vec2 g=vec2(cx,floor(u.y)),f=fract(u);float h=h1(g+k*31.);float x=abs(f.x-.2-.6*h);return step(.52,h)*smoothstep(.07,.0,x)*smoothstep(0.,.16,f.y)*smoothstep(.42+.3*h,.2,f.y);}
void main(){vec2 s=v,q0=iu(s);vec3 d=dat(q0);vec3 sn=simN(s,3.);float ax=uR.x/uR.y;float sw=sin(uT*1.3+q0.x*3.)*.004+(ns(q0*2.5+uT*1.1)-.5)*.008;
  vec2 q=par(q0+vec2(sw*.5,sw)*(.4+d.r)-sn.xy*.012);d=dat(q);vec3 c=col(q);vec3 n=normalize(nor(q)+vec3(sn.xy*1.3,0.));float l=dot(c,vec3(.25,.6,.15));
  vec3 r=mix(vec3(l)*vec3(.6,.85,.9),c,.72+.42*uG)*mix(.50,1.04,uG);
  vec4 w=sim(s);r+=c*w.b*1.1+vec3(.6,1.,.6)*w.b*w.b*l*.5;                                             // 두드린 자리로 빛이 비쳐 듦
  float run=ns(vec2(q.x*60.,q.y*9.+uT*.9));r+=vec3(.9,1.,.95)*smoothstep(.55,1.9,l)*pow(run,5.)*2.2;       // 잎맥을 타고 흐르는 물
  r+=lit(s,q,c,n,d.r,.24,.2)*.9;r+=vec3(.8,1.,.85)*pow(clamp(length(sn.xy)*1.5,0.,1.),2.)*.35*(.3+l);
  float far=1.-smoothstep(.25,.75,d.r);vec2 p=vec2(s.x*ax,s.y);float st=rn(p,2.)*.30*far+rn(p+3.,1.)*.42*(.25+.75*far)+rn(p+7.,0.)*.30*(.35+.65*far);
  r+=vec3(.75,.95,.95)*st*(.22+l*.9+.25*uG);
  float m=fbm(q0*vec2(2.,3.)+vec2(uT*.12,uT*.05));r=mix(r,vec3(.10,.17,.15)*(.6+uG),far*m*.40);
  o=vec4(r*uA,1.);}`,
// 새벽 들판: 쓸면 바람이 풀을 눕히며 지나감. uM0 = 해(xy), z = 지평선
dawn: `void main(){vec2 s=v,q0=iu(s);vec4 w=sim(s);vec3 d=dat(q0);vec3 sn=simN(s,2.6);float hz=uM0.z;float gr=smoothstep(hz+.05,hz-.10,q0.y);
  float gu=fbm(vec2(q0.x*2.2-uT*.32,q0.y*3.));float bd=(gu-.45)*.030+sin(uT*1.5+q0.x*13.+q0.y*7.)*.0022+(ns(q0*vec2(34.,8.)+uT*1.6)-.5)*.0035;
  vec2 q=q0+vec2(bd*(.3+d.r*1.2),-abs(bd)*.25)*gr-sn.xy*.010*gr;q.x+=(1.-gr)*(fbm(q0*vec2(2.,4.)+uT*.02)-.5)*.010;q=par(q);
  vec3 c=col(q);d=dat(q);vec3 n=nor(q);float l=dot(c,vec3(.33));vec3 r=mix(vec3(l)*vec3(.62,.72,1.),c*1.02,.35+.65*uG)*mix(.42,.94,uG);
  r+=c*vec3(1.2,.9,.5)*(gu-.42)*1.1*gr*(.4+uG)+c*vec3(1.9,1.35,.75)*min(w.b,1.4)*gr*1.3+vec3(1.,.72,.34)*w.b*gr*.012;
  vec2 dl=(uM0.xy-q)/18.,m=q;float a=0.;m+=dl*h1(gl_FragCoord.xy);for(int i=0;i<18;i++){a+=smoothstep(.7,2.6,dot(colL(m,3.).rgb,vec3(.33)))*(1.-float(i)/22.);m+=dl;}
  float mi=fbm(q0*vec2(2.5,6.)+vec2(uT*.05,0.));r+=vec3(1.,.70,.40)*a/18.*(.20+.42*uG)*(.6+.7*mi);
  r=mix(r,vec3(.62,.42,.28)*(.25+.6*uG),exp(-abs(q0.y-hz)*9.)*mi*.42);
  float dw=smoothstep(.6,1.9,l)*gr;r+=vec3(1.,.92,.7)*dw*pow(ns(q*170.+uT*1.4),6.)*7.*(.3+uG);
  r+=lit(s,q,c,n,d.r,.75,.2)*.14*gr;o=vec4(r*uA,1.);}`,
// 4 연못 속: 수면에서 내려오는 빛줄기·일렁이는 빛 그물·물의 굴절. 올챙이는 따로 그림. uM0 = 빛이 들어오는 곳(xy)
pond: `float ca(vec2 p){float t=uT*.55;vec2 i=p;float c=0.;for(int n=0;n<3;n++){float tt=t*(1.-2.6/float(n+2));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)*90.),p.y/(cos(i.y+tt)*90.)));}c/=3.;c=1.17-pow(c,1.4);return pow(abs(c),7.);}
void main(){vec2 s=v,q0=iu(s);vec4 w=sim(s);vec3 sn=simN(s,3.2);vec3 d0=dat(q0);
  vec2 sw=vec2(sin(q0.y*7.+uT*.8)*.006+sin(q0.y*17.-uT*1.3)*.0016,0.)*(.35+d0.r)*(1.-q0.y*.5);sw+=curl(q0*4.+uT*.08)*.0018;
  vec2 q=par(q0+sw-sn.xy*.026);vec3 c=col(q);vec3 d=dat(q);vec3 n=nor(q);float l=dot(c,vec3(.3,.5,.2));c=mix(vec3(l),c,1.14);
  vec3 r=c*mix(.34,.95,uG);float cs=ca(mod(q*vec2(9.,13.)*(1.3-.5*d.r)+sn.xy*1.5,6.2832)-250.);
  r+=c*cs*vec3(.9,1.,.55)*mix(.7,2.1,uG)*(.35+.65*max(n.y+.35,0.))*(.35+d.r);
  vec2 dl=(uM0.xy-q)/20.,m=q;float a=0.,j=h1(gl_FragCoord.xy);m+=dl*j;float an=atan(q.x-uM0.x,uM0.y-q.y+.25);
  for(int i=0;i<20;i++){a+=smoothstep(.45,1.9,dot(colL(m,3.5),vec3(.33)))*(1.-float(i)/24.);m+=dl;}
  float ray=.45+.55*fbm(vec2(an*9.+uT*.10,uT*.13));ray*=.6+.7*ns(vec2(an*26.-uT*.2,3.));r+=vec3(.62,1.,.42)*a/20.*ray*mix(.5,1.35,uG);
  float mu=fbm(q*3.+vec2(uT*.03,uT*.02));r=mix(r,vec3(.02,.13,.09)*(1.+uG*2.),(1.-smoothstep(0.,.6,d.r))*mu*.36);
  for(int k=0;k<3;k++){float z=1.+float(k)*.7;vec2 u=(q+uP*z)*vec2(26.,26.*uCv.x*uR.y/(uCv.y*uR.x))*z+vec2(sin(uT*.2+float(k))*1.2,-uT*.16*z);vec2 g=floor(u),f=fract(u)-.5;float h=h1(g+float(k)*17.);vec2 pc=(vec2(h1(g+2.),h1(g+5.))-.5)*.7;float e=length(f-pc+sn.xy*.8);r+=step(.84,h)*smoothstep(.055+.04*h1(g+3.),.0,e)*vec3(.7,1.,.55)*(.10+.7*a/20.+.4*cs)*(.5+uG);}
  r+=lit(s,q,c,normalize(n+vec3(sn.xy*2.,0.)),d.r,d.b,.18)*.6;r+=vec3(.8,1.,.6)*smoothstep(.05,.3,abs(sn.x)+abs(sn.y))*.10;
  o=vec4(r*uA,1.);}`,
// 5 반딧불: 모인 빛이 숲을 비추고 검은 물에 그대로 비침. uM0.y = 물가(이미지)
fireflies: `void main(){vec2 s=v,q0=par(iu(s));vec3 d=dat(q0);float m=d.g,hz=uM0.y;vec3 sn=simN(s,3.4);
  float wx=ns(q0*vec2(12.,70.)+vec2(0.,uT*.6))-.5;vec2 wo=(sn.xy*.03+vec2(wx*.004,0.))*m;float g=ns(q0*3.+uT*.25)-.5;wo+=vec2(g*.007,0.)*smoothstep(.45,.9,d.r)*(1.-m);
  vec2 q=q0+wo;vec3 c=col(q);vec3 n=nor(q);float sky=smoothstep(.22,.05,d.r)*(1.-m);
  float l=dot(c,vec3(.3,.5,.2));c=mix(vec3(l),c,1.12);vec3 r=c*mix(.30,1.05,uG);
  float ma=fbm(q0*vec2(4.,5.)+vec2(uT*.02,-uT*.015));r*=1.+sky*(ma-.4)*1.1*(.4+uG);r+=stars(q0*vec2(110.,110.*uCv.x*uR.y/(uCv.y*uR.x)),.045)*sky*(.35+uG);
  r+=lit(s,q,c*1.2+.006,normalize(n+vec3(sn.xy*3.*m,0.)),d.r,mix(d.b,.08,m),.2)*.75*(1.-sky);
  vec4 w=sim(s);r+=vec3(.75,1.,.35)*w.b*w.b*.02*(1.+m*2.);
  float fg=fbm(vec2(q0.x*3.+uT*.05,q0.y*7.-uT*.02));vec3 fc=vec3(.02,.04,.05);for(int i=0;i<4;i++){vec2 e=(uL[i].xy-s)*vec2(uR.x/uR.y,1.);fc+=uLc[i]*uL[i].w*exp(-dot(e,e)*10.)*.35;}
  r+=fc*smoothstep(.3,.8,fg)*exp(-abs(q0.y-hz-.03)*7.)*.8;                               // 물안개가 빛을 머금음
  o=vec4(r*uA,1.);}`,
};
const SIM = HEAD + `
uniform sampler2D uS;uniform vec2 uX;uniform float uAs,uDt,uDecay,uSpread,uT;uniform vec4 uQ[6];uniform vec3 uW[6]; // uQ = 지금xy·이전xy, uW = 세기·반지름·색
float sg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,r=b-a;return length(q-r*clamp(dot(q,r)/max(dot(r,r),1e-6),0.,1.));}
void main(){vec4 c=texture(uS,v);vec4 l=texture(uS,v-vec2(uX.x,0)),r=texture(uS,v+vec2(uX.x,0)),d=texture(uS,v-vec2(0,uX.y)),u=texture(uS,v+vec2(0,uX.y));
  float av=(l.r+r.r+d.r+u.r)*.25;float ve=(c.g+(av-c.r)*1.7)*.985;float h=(c.r+ve)*.993;
  float b=mix(c.b,(l.b+r.b+d.b+u.b)*.25,.18);b=b*uDecay+uSpread*smoothstep(.12,.5,(l.b+r.b+d.b+u.b)*.25)*(1.-smoothstep(.9,1.,b));
  vec2 as=vec2(uAs,1.);for(int i=0;i<6;i++){if(uW[i].x<=0.)continue;float e=sg(v*as,uQ[i].xy*as,uQ[i].zw*as);float k=exp(-e*e/(uW[i].y*uW[i].y));h-=k*uW[i].x*.10;b+=k*uW[i].z;}
  o=vec4(clamp(h,-2.,2.),clamp(ve,-2.,2.),clamp(b,0.,2.4),1.);}`;
const DOWN = HEAD + `uniform sampler2D uS;uniform vec2 uX;uniform float uTh;void main(){vec3 c=(texture(uS,v+uX*vec2(-1,-1)).rgb+texture(uS,v+uX*vec2(1,-1)).rgb+texture(uS,v+uX*vec2(-1,1)).rgb+texture(uS,v+uX).rgb)*.25;float l=max(c.r,max(c.g,c.b));c=min(c,vec3(30.));o=vec4(uTh>0.?c*smoothstep(uTh*.6,uTh*2.2,l):c,1.);}`;
const BLUR = HEAD + `uniform sampler2D uS;uniform vec2 uX;void main(){vec3 c=texture(uS,v).rgb*.227;c+=(texture(uS,v+uX*1.385).rgb+texture(uS,v-uX*1.385).rgb)*.316;c+=(texture(uS,v+uX*3.231).rgb+texture(uS,v-uX*3.231).rgb)*.0703;o=vec4(c,1.);}`;
const FINAL = HEAD + `uniform sampler2D uS,uB1,uB2,uB3;uniform vec2 uR;uniform float uT,uE,uV,uF;` + `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 d=v-.5;float ca=dot(d,d)*.0035;vec3 c=vec3(texture(uS,v+d*ca).r,texture(uS,v).g,texture(uS,v-d*ca).b);
  c+=texture(uB1,v).rgb*.55+texture(uB2,v).rgb*.5+texture(uB3,v).rgb*.55;c*=uE*(1.-uV*dot(d,d)*1.25);
  c=aces(c);c=mix(c*12.92,1.055*pow(max(c,.0031308),vec3(1./2.4))-.055,step(.0031308,c));c+=(h1(gl_FragCoord.xy+fract(uT)*97.)-.5)*.022;o=vec4(c*uF,1.);}`;
// 번개·유성: 화면 좌표 띠 / 반딧불: 점
const LVS = `#version 300 es
in vec4 a;out vec2 v;void main(){v=a.zw;gl_Position=vec4(a.xy*2.-1.,0.,1.);}`;
const LFS = HEAD + `uniform vec3 uCol;void main(){float x=abs(v.x);float core=smoothstep(.34,.0,x),gl=exp(-x*x*9.);o=vec4((vec3(1.,.97,1.)*core*9.+uCol*gl*1.3)*v.y,1.);}`;
const PVS = `#version 300 es
in vec4 a;uniform float uPx;uniform float uHz;out float b;void main(){b=a.w;gl_Position=vec4(a.xy*2.-1.,0.,1.);gl_PointSize=max(2.,uPx*a.z);}`;
const PFS = `#version 300 es
precision highp float;in float b;out vec4 o;uniform vec3 uCol;void main(){float d=length(gl_PointCoord-.5)*2.;float c=smoothstep(.30,.0,d)*7.+exp(-d*d*6.)*.8*(1.-smoothstep(.8,1.,d));o=vec4(mix(uCol,vec3(1.,1.,.8),smoothstep(.35,.0,d))*c*b,1.);}`;

const DFS = HEAD + `uniform vec3 uCol;void main(){float x=abs(v.x);float a=smoothstep(1.,.72,x)*min(1.,v.y);vec3 c=uCol*(pow(1.-abs(x-.62)*2.2,3.)*step(abs(x-.62),.45))*.5+uCol*.05;o=vec4(c*a,a);}`;

export function makeGL(cv, { mobile = false } = {}) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const hf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
  if (!hf) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  function prog(vs, fs) {
    const p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.bindAttribLocation(p, 0, 'p'); if (vs !== VS) gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    const o = { p, u: {}, ok: false, check() { if (this.ok) return; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader: ' + (gl.getShaderInfoLog(b) || gl.getShaderInfoLog(a) || gl.getProgramInfoLog(p))); const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i).name; this.u[f.replace('[0]', '')] = gl.getUniformLocation(p, f); } this.ok = true; } };
    return o;
  }
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const dyn = gl.createBuffer();
  const P = {}; const scene = (k) => P[k] || (P[k] = prog(VS, COMMON + BODY[k]));
  const Psim = prog(VS, SIM), Pd = prog(VS, DOWN), Pb = prog(VS, BLUR), Pf = prog(VS, FINAL), Pl = prog(LVS, LFS), Pp = prog(PVS, PFS), Pk = prog(LVS, DFS);
  function target(w, h) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f, w, h, del() { gl.deleteTexture(t); gl.deleteFramebuffer(f); } }; }
  let W = 0, H = 0, scale = 1, T = {}, sA = null, sB = null;
  const maxPr = mobile ? 1.6 : 1.5;
  function size() {
    const pr = Math.min(devicePixelRatio || 1, maxPr) * scale, w = Math.max(2, Math.round(cv.clientWidth * pr)), h = Math.max(2, Math.round(cv.clientHeight * pr)); if (w === W && h === H) return;
    W = cv.width = w; H = cv.height = h; Object.values(T).forEach((t) => t.del()); const q = (k) => [Math.max(2, W / k | 0), Math.max(2, H / k | 0)];
    T = { hdr: target(W, H) }; [4, 8, 16].forEach((k, i) => { T['a' + i] = target(...q(k)); T['b' + i] = target(...q(k)); });
    const as = W / H, sw = as > 1 ? 288 : 168, shh = Math.round(sw / as); if (!sA || sA.w !== sw || Math.abs(sA.h - shh) > 12) { if (sA) { sA.del(); sB.del(); } sA = target(sw, shh); sB = target(sw, shh); }
  }
  const bind = (loc, unit, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); };
  function full(p, out) { p.check(); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, out ? out.w : W, out ? out.h : H); gl.useProgram(p.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
  function tex(img, srgb, mip) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; }
  const Ls = new Float32Array(16), Lc = new Float32Array(12), Q = new Float32Array(24), Qw = new Float32Array(18);
  return {
    gl, tex, size, scene, get w() { return W; }, get h() { return H; }, get aspect() { return W / H; },
    set scale(v) { scale = v; size(); }, get scale() { return scale; },
    free(t) { if (t) gl.deleteTexture(t); },
    clearSim() { for (const s of [sA, sB]) if (s) { gl.bindFramebuffer(gl.FRAMEBUFFER, s.f); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } },
    // f: { key, tex:{c,d,n}, cover:[x,y], par:[x,y], t, dt, K, G, A, M0, M1, lights:[{x,y,z,i,c}], pts:[{x,y,px,py,w,r,b}], decay, spread, strips:[{data,col}], points:{data,col,px}, exp, vig, fade }
    draw(f) {
      size(); gl.disable(gl.BLEND);
      Q.fill(0); Qw.fill(0); f.pts.slice(0, 6).forEach((p, i) => { Q.set([p.x, p.y, p.px, p.py], i * 4); Qw.set([p.w, p.r, p.b], i * 3); });
      const n = Math.min(3, Math.max(1, Math.round(f.dt * 90)));
      for (let k = 0; k < n; k++) { full(Psim, sB); const u = Psim.u; bind(u.uS, 0, sA.t); gl.uniform2f(u.uX, 1 / sA.w, 1 / sA.h); gl.uniform1f(u.uAs, W / H); gl.uniform1f(u.uDecay, Math.pow(f.decay, 1 / n)); gl.uniform1f(u.uSpread, f.spread / n); gl.uniform4fv(u.uQ, Q); if (k) for (let i = 0; i < 6; i++) Qw[i * 3] = Qw[i * 3 + 2] = 0; gl.uniform3fv(u.uW, Qw); tri(); [sA, sB] = [sB, sA]; }
      const p = scene(f.key); full(p, T.hdr); const u = p.u;
      bind(u.uC, 0, f.tex.c); bind(u.uD, 1, f.tex.d); bind(u.uN, 2, f.tex.n); bind(u.uS, 3, sA.t);
      gl.uniform2f(u.uR, W, H); gl.uniform2fv(u.uCv, f.cover); gl.uniform2fv(u.uP, f.par); if (u.uFo) gl.uniform2fv(u.uFo, f.fo || [0, 0]); if (u.uZ) gl.uniform1f(u.uZ, f.Z || 0); gl.uniform1f(u.uT, f.t); gl.uniform1f(u.uK, f.K); gl.uniform1f(u.uG, f.G); gl.uniform1f(u.uA, f.A); gl.uniform4fv(u.uM0, f.M0); gl.uniform4fv(u.uM1, f.M1);
      Ls.fill(0); Lc.fill(0); f.lights.slice(0, 4).forEach((l, i) => { Ls.set([l.x, l.y, l.z, l.i], i * 4); Lc.set(l.c, i * 3); }); gl.uniform4fv(u.uL, Ls); gl.uniform3fv(u.uLc, Lc); tri();
      gl.enable(gl.BLEND);
      const attr = (d) => { gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); };
      if (f.dark) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); Pk.check(); gl.useProgram(Pk.p); attr(f.dark.data); gl.uniform3fv(Pk.u.uCol, f.dark.col); gl.drawArrays(gl.TRIANGLES, 0, f.dark.n); }
      gl.blendFunc(gl.ONE, gl.ONE); if (f.strips.length) { Pl.check(); gl.useProgram(Pl.p); for (const s of f.strips) { attr(s.data); gl.uniform3fv(Pl.u.uCol, s.col); gl.drawArrays(gl.TRIANGLES, 0, s.data.length / 4); } }
      if (f.points) { Pp.check(); gl.useProgram(Pp.p); attr(f.points.data); gl.uniform1f(Pp.u.uPx, H); gl.uniform3fv(Pp.u.uCol, f.points.col); gl.drawArrays(gl.POINTS, 0, f.points.n); }
      gl.disable(gl.BLEND);
      let src = T.hdr; for (let i = 0; i < 3; i++) { const a = T['a' + i], b = T['b' + i]; full(Pd, a); bind(Pd.u.uS, 0, src.t); gl.uniform2f(Pd.u.uX, .9 / src.w, .9 / src.h); gl.uniform1f(Pd.u.uTh, i ? 0 : 1.15); tri(); full(Pb, b); bind(Pb.u.uS, 0, a.t); gl.uniform2f(Pb.u.uX, 1 / a.w, 0); tri(); full(Pb, a); bind(Pb.u.uS, 0, b.t); gl.uniform2f(Pb.u.uX, 0, 1 / a.h); tri(); src = a; }
      full(Pf, null); bind(Pf.u.uS, 0, T.hdr.t); bind(Pf.u.uB1, 1, T.a0.t); bind(Pf.u.uB2, 2, T.a1.t); bind(Pf.u.uB3, 3, T.a2.t); gl.uniform1f(Pf.u.uT, f.t); gl.uniform1f(Pf.u.uE, f.exp); gl.uniform1f(Pf.u.uV, f.vig); gl.uniform1f(Pf.u.uF, f.fade); tri();
    },
  };
}
