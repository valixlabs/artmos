"""earshot로 만든 wav → 전시용 mp3. 반복 소리(spec의 loop: true)는 끝을 앞에 겹쳐 이음 자국 없이 만들고,
mp3 앞 빈칸 때문에 0.1초 뒤부터 돌도록 앞에 0.1초·뒤에 0.6초를 덧붙임(재생은 loopStart 0.1, loopEnd 0.1+길이).
  python3 tools/humming-model/sound_loop.py <wav 폴더> <mp3 폴더> <spec.json>
"""
import sys, os, json, subprocess, wave
import numpy as np

src, dst, spec = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(dst, exist_ok=True)
S = {s['name']: s for s in json.load(open(spec))['sounds']}
lens = {}

def read(p):
  with wave.open(p) as w:
    n, ch, sr, sw = w.getnframes(), w.getnchannels(), w.getframerate(), w.getsampwidth()
    a = np.frombuffer(w.readframes(n), dtype={2: np.int16, 4: np.int32}[sw]).astype(np.float32)
    a /= 32768.0 if sw == 2 else 2147483648.0
  return a.reshape(-1, ch), sr

def write(p, a, sr):
  a = np.clip(a, -1, 1); b = (a * 32767).astype(np.int16)
  with wave.open(p, 'wb') as w:
    w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(sr); w.writeframes(b.tobytes())

for f in sorted(os.listdir(src)):
  if not f.endswith('.wav'): continue
  name = f[:-4]; s = S.get(name, {}); a, sr = read(os.path.join(src, f))
  pk = np.abs(a).max() or 1; a = a / pk * (10 ** (s.get('peak_db', -3) / 20))  # 크기 맞춤
  if s.get('loop'):
    x = int(sr * min(1.5, len(a) / sr * 0.25))
    body, tail = a[:-x].copy(), a[-x:]
    r = np.linspace(0, 1, x)[:, None]
    body[:x] = body[:x] * np.sqrt(r) + tail * np.sqrt(1 - r)  # 끝을 앞에 겹침
    lens[name] = round(len(body) / sr, 3)
    out = np.concatenate([body[-int(sr * 0.1):], body, body[:int(sr * 0.6)]])
  else:
    fade = int(sr * 0.02); a[-fade:] *= np.linspace(1, 0, fade)[:, None]; out = a
  tmp = os.path.join(src, name + '.n.wav'); write(tmp, out, sr)
  br = '112k' if out.shape[1] > 1 else '80k'
  subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', br, '-ar', '44100', os.path.join(dst, name + '.mp3')], check=True)
  print(name, round(len(out) / sr, 2), 's', 'loop' if s.get('loop') else '')
json.dump(lens, open(os.path.join(dst, 'loops.json'), 'w'))
