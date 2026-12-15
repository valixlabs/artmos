# 작가 인물 누끼 — tools/portraits/src/<작가id>.(jpg|jpeg|png|webp) 원본 사진을 배경 없는 인물로 오려
#   assets/artists/<작가id>/portrait.webp      인물 누끼(투명 배경, 긴 변 최대 1600px)
#   assets/artists/<작가id>/portrait-face.webp 얼굴 중심 정사각형(512px, 투명 배경) — 동그란 프로필 사진용
#   data/portraits.json                       작가 얼굴 데이터(어디서든 불러 씀: js/artist-face.js)
# 를 만듦. 처리한 원본은 지움(공개 저장소에 원본을 남기지 않게).
# 누끼: rembg + BiRefNet-portrait(MIT) — 인물 머리카락까지 잘 오림. 얼굴 위치: OpenCV 얼굴 찾기(없으면 위쪽 가운데로 어림).
# 실행: GitHub Actions '작가 인물 누끼'(.github/workflows/artist-portrait.yml)가 src에 사진이 올라오면 자동으로.
#       직접: pip install "rembg[cpu]" opencv-python-headless pillow && python tools/portraits/cutout.py
import json, os, sys, time
from pathlib import Path
import numpy as np
import cv2
from PIL import Image, ImageOps
sys.path.insert(0, str(Path(__file__).resolve().parent))
from frame import frame  # noqa: E402
_FJ = Path(__file__).resolve().parent / 'faces.json'
FACES = json.loads(_FJ.read_text('utf-8')) if _FJ.exists() else {}

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'tools/portraits/src'
OUT = ROOT / 'assets/artists'
DATA = ROOT / 'data/portraits.json'
EXT = ('.jpg', '.jpeg', '.png', '.webp')
MAX_IN, MAX_OUT, FACE_PX = 2400, 1600, 512
MODEL = os.environ.get('PORTRAIT_MODEL', 'birefnet-portrait')


def load_data():
    try:
        return json.loads(DATA.read_text('utf-8'))
    except Exception:
        return {'_note': '작가 얼굴 데이터. tools/portraits/cutout.py가 만듦. face = 얼굴 가운데(x·y)와 반지름(r), 누끼 그림 크기에 대한 비율(0~1). credit = 사진 출처·촬영자(화면에 작게 표시).', 'artists': {}}


def find_face(rgb):
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    best = None
    for name in ('haarcascade_frontalface_default.xml', 'haarcascade_profileface.xml'):
        det = cv2.CascadeClassifier(cv2.data.haarcascades + name)
        m = max(40, min(gray.shape) // 12)
        for (x, y, w, h) in det.detectMultiScale(gray, 1.1, 5, minSize=(m, m)):
            if best is None or w * h > best[2] * best[3]:
                best = (x, y, w, h)
        if best is not None:
            break
    return best


def main():
    files = sorted(p for p in SRC.glob('*') if p.suffix.lower() in EXT) if SRC.exists() else []
    if not files:
        print('원본 사진이 없어요: tools/portraits/src/<작가id>.jpg'); return 0
    from rembg import new_session, remove
    try:
        session = new_session(MODEL)
    except Exception as e:
        print('모델', MODEL, '실패 → u2net_human_seg', e); session = new_session('u2net_human_seg')
    data = load_data(); arts = data.setdefault('artists', {})
    for f in files:
        aid = f.stem.lower()
        img = ImageOps.exif_transpose(Image.open(f)).convert('RGB')
        img.thumbnail((MAX_IN, MAX_IN), Image.LANCZOS)
        cut = remove(img, session=session, post_process_mask=True).convert('RGBA')
        a = np.array(cut)
        al = a[:, :, 3]
        al[al < 10] = 0
        ys, xs = np.where(al > 24)
        if not len(xs):
            print(aid, ': 인물을 찾지 못했어요'); continue
        pad = int(max(a.shape[:2]) * 0.01)
        x0, x1 = max(0, xs.min() - pad), min(a.shape[1], xs.max() + pad + 1)
        y0, y1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + pad + 1)
        crop = a[y0:y1, x0:x1].copy()
        h, w = crop.shape[:2]
        # 얼굴: 원본 사진에서 찾아 자른 좌표로 옮김
        fc = find_face(np.array(img))
        ov = FACES.get(aid)  # 얼굴을 잘못 찾는 사진(기울어진 얼굴 등)은 faces.json에 직접 적음: 원본 비율 x·y, r = 반지름 ÷ 긴 변
        if ov:
            W0, H0 = img.size
            fx, fy, fr = ov['x'] * W0 - x0, ov['y'] * H0 - y0, ov['r'] * max(W0, H0)
        elif fc is not None:
            fx, fy = fc[0] + fc[2] / 2 - x0, fc[1] + fc[3] / 2 - y0
            fr = max(fc[2], fc[3]) * 0.62
        else:  # 못 찾으면: 위쪽 1/5 높이에서 인물 폭 가운데
            row = crop[int(h * 0.12):int(h * 0.22), :, 3]
            cols = np.where(row.max(0) > 24)[0]
            fx = (cols.min() + cols.max()) / 2 if len(cols) else w / 2
            fy, fr = h * 0.17, min(w, h) * 0.16
        # 자연스럽게 다듬기(같은 틀로 자르기·가장자리·잘린 곳 서서히 사라지게) — frame.py
        crop, fx, fy, fr = frame(crop, fx, fy, fr)
        h, w = crop.shape[:2]
        # 누끼 저장(긴 변 MAX_OUT)
        k = min(1.0, MAX_OUT / max(w, h))
        out = Image.fromarray(crop, 'RGBA')
        if k < 1: out = out.resize((round(w * k), round(h * k)), Image.LANCZOS)  # 얼굴 좌표는 비율로 적으니 그대로
        d = OUT / aid; d.mkdir(parents=True, exist_ok=True)
        out.save(d / 'portrait.webp', 'WEBP', quality=88, method=6)
        # 얼굴 정사각형(얼굴 반지름의 2.3배 둘레)
        s = fr * 2.3
        box = (int(fx - s), int(fy - s * 0.92), int(fx + s), int(fy + s * 1.08))
        face = Image.fromarray(crop, 'RGBA').crop(box).resize((FACE_PX, FACE_PX), Image.LANCZOS)
        face.save(d / 'portrait-face.webp', 'WEBP', quality=88, method=6)
        old = arts.get(aid, {})
        arts[aid] = {
            'src': f'assets/artists/{aid}/portrait.webp',
            'face_src': f'assets/artists/{aid}/portrait-face.webp',
            'w': out.width, 'h': out.height,
            'face': {'x': round(fx / w, 4), 'y': round(fy / h, 4), 'r': round(fr / max(w, h), 4)},
            'credit': old.get('credit', ''),
            'framed': 1,
            'v': int(time.time()),
        }
        print(aid, '→', out.size, '얼굴', '찾음' if fc is not None else '어림', arts[aid]['face'])
        f.unlink()
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', 'utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
