"""장면 이미지(jpg) + 깊이(npz) → 전시가 읽는 세 장: <장면>-<p|l>.webp 색 · -d.webp (R 가까움, G 움직이는 곳, B 거칠기) · -n.webp 노멀(위가 +y)
사용: python3 tools/nature/pack.py <장면> <p|l> <jpg> <npz> [수평선 0~1(아래가 0)]"""
import sys, numpy as np, cv2, json
s,o,J,N=sys.argv[1:5]; hz=float(sys.argv[5]) if len(sys.argv)>5 else .5
im=cv2.imread(J); H,W=im.shape[:2]; PAD=round(W/.475)-H if s+o=='frogp' else 0  # 폰 개구리: 두 눈이 다 보이게 위쪽 어둠을 늘림
if PAD:
  t=cv2.GaussianBlur(im[:max(8,H//40)],(0,0),40).mean((0,1)); g0=np.linspace(.75,1,PAD)[:,None,None]*np.broadcast_to(t,(PAD,W,3))+np.random.default_rng(1).normal(0,1.6,(PAD,W,3)); im=np.vstack([np.clip(g0,0,255).astype(np.uint8),im]); b=slice(PAD-60,PAD+60); im[b]=cv2.GaussianBlur(im,(0,0),14)[b]; H=im.shape[0]
if True:
  f=im[:,:,::-1].astype(np.float32)/255
lin=np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4); L=lin@np.array([.2126,.7152,.0722],np.float32); Lg=np.cbrt(np.clip(L,0,1)).astype(np.float32)
if N=='-': d=np.linspace(0,1,H,dtype=np.float32)[:,None].repeat(W,1); d=.55*d+.45*cv2.GaussianBlur(Lg,(0,0),W/60)
else:
  z=np.load(N)['d'].astype(np.float32); iz=1/np.maximum(z,1e-3) if z.min()>0 else -z; lo,hi=np.percentile(iz,1),np.percentile(iz,99.97 if s=='frog' else 98); d=cv2.resize(np.clip((iz-lo)/(hi-lo),0,1),(W,H-PAD),interpolation=cv2.INTER_CUBIC)
  if PAD: d=np.vstack([np.zeros((PAD,W),np.float32),d])
d=np.clip(cv2.bilateralFilter(d,9,.08,7),0,1)
ss0=lambda a,b,x:np.clip((x-a)/(b-a),0,1)
g=lambda x,r:cv2.GaussianBlur(x,(0,0),r)
# 높이: 큰 모양(깊이) + 결(밝기의 여러 굵기) → 노멀
amp={'wing':(.9,1.0,1.5,1.0),'grass':(1.2,.7,.6,.5),'frog':(2.2,.7,.8,.7),'pond':(1.2,.5,.7,.5),'fireflies':(1.,.5,.6,.5),'moss':(1.1,.6,.7,.6),'rain':(1.0,.8,.9,.7),'dawn':(.8,.5,.6,.5)}[s]
k=W/1408 if W<H else W/2560; sc=min(W,H)
h=g(d,6*k)*amp[0]*sc*.10+(g(Lg,14*k)-g(Lg,60*k))*amp[1]*22*k+(g(Lg,4*k)-g(Lg,14*k))*amp[2]*9*k+(g(Lg,1.1*k)-g(Lg,4*k))*amp[3]*3.2*k
if s=='frog': h=h*ss0(.0,.05,g(d,5*k))
gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8
n=np.dstack([-gx,gy,np.ones_like(gx)*.8]); n/=np.linalg.norm(n,axis=2,keepdims=True)
y=1-np.arange(H,dtype=np.float32)[:,None]/H; ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
B,R=lin[:,:,2],lin[:,:,0]
if s=='fireflies': m=ss(hz+.004,hz-.012,y)*(1-ss(.72,.9,d))
else: m=np.zeros((H,W),np.float32)
m=np.broadcast_to(m,(H,W)).astype(np.float32)
loc=np.sqrt(np.maximum(g(Lg*Lg,3*k)-g(Lg,3*k)**2,0)); ro=np.clip({'grass':.62,'wing':.55,'frog':.38,'pond':.6,'fireflies':.7,'moss':.6,'rain':.34,'dawn':.7}[s]-loc*1.6-(m*.2),.06,1)
cs=lambda a,w:cv2.resize(a,(w,round(H*w/W)),interpolation=cv2.INTER_AREA)
q=lambda a:(np.clip(a,0,1)*255+.5).astype(np.uint8); out=f'assets/nature/{s}-{o}'
cw=min(W,1408 if o=='p' else 2400); c=cs(im,cw); cv2.imwrite(out+'.webp',c,[cv2.IMWRITE_WEBP_QUALITY,86])
dw=512 if o=='p' else 896; D=cs(np.dstack([ro,m,d]).astype(np.float32),dw); cv2.imwrite(out+'-d.webp',q(D),[cv2.IMWRITE_WEBP_QUALITY,92])
nw=900 if o=='p' else 1600; Q=cs(n.astype(np.float32),nw); Q/=np.linalg.norm(Q,axis=2,keepdims=True); cv2.imwrite(out+'-n.webp',q(Q[:,:,::-1]*.5+.5),[cv2.IMWRITE_WEBP_QUALITY,90])
import os; print(out,c.shape,[os.path.getsize(out+e)//1024 for e in('.webp','-d.webp','-n.webp')])
