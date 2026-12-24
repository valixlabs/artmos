"""앱 오프닝 소리: earshot(MIT) 소리들을 낮은 A 조로 내려 한 줄(5.6초)로 섞음. 가장 큰 순간 = HIT초(js/app-intro.js T.hit과 같아야 함).
  pip install "earshot @ git+https://github.com/Leonxlnx/earshot" scipy soundfile
  earshot make --spec tools/intro-sound/spec.json -o /tmp/snd --format wav
  python3 tools/intro-sound/mix.py /tmp/snd assets/intro/opening.mp3
"""
import sys, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve
src, out = sys.argv[1], sys.argv[2]
SR, HIT, LEN = 48000, .42, 5.6
N = int(SR * LEN); dry = np.zeros((N, 2)); send = np.zeros((N, 2))
semi = lambda n: 2 ** (n / 12)

def get(name, pitch=0, lp=None, hp=None, rev=False):  # pitch: 반음(내리면 음수, 길이도 함께 늘어남)
  a, sr = sf.read(f'{src}/{name}.wav', always_2d=True); assert sr == SR
  r = semi(pitch); x = np.arange(0, len(a) - 1, r); a = np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1)
  if lp: a = sosfilt(butter(2, lp, 'low', fs=SR, output='sos'), a, axis=0)
  if hp: a = sosfilt(butter(2, hp, 'high', fs=SR, output='sos'), a, axis=0)
  a = a / np.abs(a).max()
  return a[::-1].copy() if rev else a

def put(a, at, gain, wet=.3, env=None):  # env: [(초, 크기)…] — 전체 시간 기준
  i = int(at * SR); s = 0
  if i < 0: s, i = -i, 0
  a = a[s:s + N - i] * gain
  if env: t = i / SR + np.arange(len(a)) / SR; a = a * np.interp(t, *zip(*env))[:, None]
  dry[i:i + len(a)] += a; send[i:i + len(a)] += a * wet

# 장면이 나뉘어 들리지 않게: 모든 소리가 0초부터 함께 부풀어 HIT에서 만나고 한 번에 길게 잦아듦
# 1) 우주의 낮은 울림(D → A)
put(get('drone', -5)[int(.8 * SR):], 0, .5, .3, [(0, 0), (HIT, 1), (2.6, .75), (4.2, .45), (5.5, 0)])
# 2) 부푸는 숨: 거꾸로 튼 징(끝을 터짐 뒤까지 겹쳐 이음)과 낮은 바람
g = get('gong', -9, lp=900, rev=True); put(g, HIT + .12 - len(g) / SR, .3, .5, [(0, 0), (HIT, .5), (HIT + .12, 0)])
w = get('suck', -5, lp=1200); put(w, HIT - .55, .5, .4, [(0, 0), (HIT * .8, 1), (HIT + .9, 0)])
# 3) 터짐: 징 + 큰북(C → A) + 가라앉는 저음 — 앞을 살짝 둥글게
soft = [(0, 0), (HIT - .03, 0), (HIT + .03, 1), (5.6, 1)]
put(get('boom', -3, lp=700), HIT - .03, .5, .2, [(0, 0), (HIT - .03, 0), (HIT + .03, 1), (1.6, .35), (2.8, 0)])  # 징의 긴 울림은 뺌(의식·성당 느낌)
put(get('sub', -2), HIT - .02, .5, .15, soft)
# 4) 같이 열리는 화음: 따뜻한 패드(C → A) + 피아노 한 번(현·싱잉볼은 성스럽게 들려 뺌)
E = [(0, 0), (HIT, .45), (1.3, 1), (3.4, .8), (5.4, 0)]
put(get('warm', -3, lp=1000)[int(.5 * SR):], 0, .42, .3, E)
put(get('bloom', -17, lp=1000), HIT + .15, .16, .35)
# 짧은 잔향(높은 소리가 먼저 사라짐)
rng = np.random.default_rng(7); n = int(SR * 1.4); t = np.arange(n) / SR
ir = sosfilt(butter(1, 1800, 'low', fs=SR, output='sos'), rng.standard_normal((n, 2)), axis=0) * np.exp(-t * 4.5)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
m = dry + wet * .6
m = sosfilt(butter(2, 32, 'high', fs=SR, output='sos'), m, axis=0)
m = np.tanh(m / np.abs(m).max() * 1.7); m *= 10 ** (-1.5 / 20) / np.abs(m).max()
m[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None]
sf.write('/tmp/opening.wav', m, SR)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', '/tmp/opening.wav', '-b:a', '128k', '-ar', '44100', out], check=True)
