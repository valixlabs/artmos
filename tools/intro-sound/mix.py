"""앱 오프닝 소리(2026-12-28 소유자가 셋 중 고른 C '부드러운 전자음'): 전기 피아노 화음이 낮은 A에서 펼쳐지고 옅은 공기.
earshot(MIT) 소리를 한 줄(5.6초)로 섞음. 가장 큰 순간 = HIT초(js/app-intro.js T.hit과 같아야 함).
  pip install "earshot @ git+https://github.com/Leonxlnx/earshot" scipy soundfile
  earshot make --spec tools/intro-sound/spec.json -o /tmp/snd --format wav
  python3 tools/intro-sound/mix.py /tmp/snd assets/intro/opening.mp3
"""
import sys, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
SRC, OUT = sys.argv[1], sys.argv[2]
SR, HIT, LEN = 48000, .42, 5.6; N = int(SR*LEN)
def get(name,pitch=0,lp=None,d=SRC,rev=False):
    a,_=sf.read(f'{d}/{name}.wav',always_2d=True)
    if a.shape[1]==1:a=np.repeat(a,2,1)
    x=np.arange(0,len(a)-1,2**(pitch/12));a=np.stack([np.interp(x,np.arange(len(a)),a[:,c]) for c in(0,1)],1)
    if lp:a=sosfilt(butter(2,lp,'low',fs=SR,output='sos'),a,axis=0)
    a=a/np.abs(a).max();return a[::-1].copy() if rev else a
class Mix:
    def __init__(s):s.d=np.zeros((N,2));s.w=np.zeros((N,2))
    def put(s,a,at,g,wet=.3,env=None,pan=0):
        i=int(at*SR);k=max(0,-i);i=max(0,i);a=a[k:k+N-i]*g*np.array([1-max(0,pan),1+min(0,pan)])
        if env:a=a*np.interp(i/SR+np.arange(len(a))/SR,*zip(*env))[:,None]
        s.d[i:i+len(a)]+=a;s.w[i:i+len(a)]+=a*wet
    def out(s,path,tail=1.6,peak=-3,drive=.8):
        r=np.random.default_rng(3);n=int(SR*tail);t=np.arange(n)/SR
        ir=sosfilt(butter(1,2600,'low',fs=SR,output='sos'),r.standard_normal((n,2)),axis=0)*np.exp(-t*4.2/tail*1.2)[:,None];ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum(0))
        m=s.d+np.stack([fftconvolve(s.w[:,c],ir[:,c])[:N] for c in(0,1)],1)*.7
        m=sosfilt(butter(2,30,'high',fs=SR,output='sos'),m,axis=0);m=np.tanh(m/np.abs(m).max()*drive);m*=10**(peak/20)/np.abs(m).max()
        k=int(.9*SR);m[-k:]*=(np.cos(np.linspace(0,np.pi,k))[:,None]+1)/2
        sf.write('/tmp/o.wav',m,SR);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/o.wav','-af','alimiter=limit=0.85:level=0','-b:a','128k','-ar','44100',path],check=True)
        b=[round(float(np.sqrt((m[int(q*SR/2):int((q+1)*SR/2)]**2).mean())),3) for q in range(11)];print(path,b)
# C 부드러운 전자음: 전기 피아노 화음이 낮게 펼쳐지고 옅은 공기
m=Mix()
m.put(get('kick',1.3,lp=300),HIT-.02,.45,.1)
for k,(n,g) in enumerate(((33,.42),(45,.5),(52,.4),(56,.3),(59,.28))): m.put(get('ep',n-60,lp=1700),HIT+k*.055,g,.4,pan=(-.12 if k%2 else .12) if k>1 else 0)
m.put(get('ep',64-60,lp=2000),HIT+1.5,.24,.6)
m.put(get('air',-15,lp=1100)[int(.6*SR):],0,.16,.4,[(0,0),(.6,.5),(1.8,1),(3.4,.6),(5.2,0),(5.6,0)])
m.out(OUT,tail=1.8)
