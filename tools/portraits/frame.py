#!/usr/bin/env python3
"""작가 인물 누끼를 자연스럽게 다듬기(2026-12-14 소유자: 누끼가 이상하고 크기가 제각각).

- 모두 같은 틀(얼굴 기준 상반신)로 자름: 머리 위 여유 = 얼굴 반지름 2배, 전체 높이 = 얼굴 반지름 6.8배
- 가장자리: 1px 안으로 줄이고 부드럽게(톱니·밝은 테두리 없앰), 테두리 색은 안쪽 색으로(배경색 번짐 없앰)
- 떨어진 작은 조각은 지움
- 사진 틀에 잘린 곳(아래·양옆·위)은 투명하게 서서히 사라지게

cutout.py가 새 누끼를 만들 때 부름. 이미 만든 누끼를 한 번 다듬으려면:
  python3 tools/portraits/frame.py          (data/portraits.json에 framed 표시가 없는 것만)
"""
import json, sys, time
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'data' / 'portraits.json'
FACE_PX = 512


def _smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def frame(a, fx, fy, fr):
    """a: RGBA uint8 (h,w,4), 얼굴 가운데·반지름(픽셀). 다듬은 RGBA와 새 얼굴 좌표를 돌려줌."""
    a = a.copy()
    al = a[:, :, 3]
    # 가장 큰 덩어리만(작은 조각·떠 있는 얼룩 지움)
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > 40).astype(np.uint8), 8)
    if n > 2:
        big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        keep = np.zeros(n, bool); keep[big] = True
        keep[1:] |= st[1:, cv2.CC_STAT_AREA] > st[big, cv2.CC_STAT_AREA] * 0.03
        keep[0] = False
        m = keep[lab].astype(np.uint8)
        m = cv2.dilate(m, np.ones((5, 5), np.uint8))
        al = (al * m).astype(np.uint8)
    # 가장자리 1px 안으로 + 살짝 흐림
    e = max(1, round(min(a.shape[:2]) / 900))
    al = cv2.erode(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * e + 1, 2 * e + 1)))
    al = cv2.GaussianBlur(al, (0, 0), 0.6 + e * 0.4)
    # 테두리 색 = 안쪽 색(흰 벽·배경 번짐 없앰)
    inner = (al > 235).astype(np.float32)
    rgb = a[:, :, :3].astype(np.float32)
    rad = max(3, round(min(a.shape[:2]) / 120))
    num = cv2.GaussianBlur(rgb * inner[:, :, None], (0, 0), rad)
    den = cv2.GaussianBlur(inner, (0, 0), rad)[:, :, None]
    fill = np.where(den > 1e-3, num / np.maximum(den, 1e-3), rgb)
    edge = ((al > 0) & (al <= 235)).astype(np.float32)[:, :, None]
    rgb = rgb * (1 - edge) + fill * edge
    # 같은 틀로 자르기
    h, w = al.shape
    H = fr * 6.8
    top = fy - fr * 2.0
    W = H * 0.92
    x0, x1 = fx - W / 2, fx + W / 2
    y0, y1 = top, top + H
    x0, x1 = int(max(0, x0)), int(min(w, x1))
    y0, y1 = int(max(0, y0)), int(min(h, y1))
    rgb = rgb[y0:y1, x0:x1]; al = al[y0:y1, x0:x1].astype(np.float32)
    fx, fy = fx - x0, fy - y0
    h, w = al.shape
    # 틀에 닿아 잘린 쪽은 서서히 투명하게
    def touches(edge_px):
        return edge_px.size and (edge_px > 60).mean() > 0.02
    yy = np.arange(h, dtype=np.float32)[:, None]
    xx = np.arange(w, dtype=np.float32)[None, :]
    fade = np.ones((h, w), np.float32)
    if touches(al[-2:, :]):  # 아래
        s = max(fy + fr * 2.6, h * 0.66)
        fade *= 1 - _smooth((yy - s) / max(1.0, h - s))
    span = fr * 1.1
    if touches(al[:, :2]):  # 왼쪽
        fade *= _smooth(xx / span)
    if touches(al[:, -2:]):  # 오른쪽
        fade *= _smooth((w - 1 - xx) / span)
    if touches(al[:2, :]):  # 위(머리가 잘린 사진)
        fade *= _smooth(yy / (fr * 0.35))
    al = al * fade
    out = np.dstack([np.clip(rgb, 0, 255), al]).astype(np.uint8)
    return out, fx, fy, fr


def face_square(a, fx, fy, fr):
    s = fr * 2.3
    box = (int(fx - s), int(fy - s * 0.92), int(fx + s), int(fy + s * 1.08))
    return Image.fromarray(a, 'RGBA').crop(box).resize((FACE_PX, FACE_PX), Image.LANCZOS)


def main():
    data = json.loads(DATA.read_text('utf-8'))
    for aid, p in data.get('artists', {}).items():
        if p.get('framed'):
            continue
        src = ROOT / p['src']
        a = np.array(Image.open(src).convert('RGBA'))
        h, w = a.shape[:2]
        f = p['face']
        out, fx, fy, fr = frame(a, f['x'] * w, f['y'] * h, f['r'] * max(w, h))
        im = Image.fromarray(out, 'RGBA'); im.save(src, 'WEBP', quality=88, method=6)
        face_square(out, fx, fy, fr).save(ROOT / p['face_src'], 'WEBP', quality=88, method=6)
        oh, ow = out.shape[:2]
        p.update({'w': ow, 'h': oh, 'face': {'x': round(fx / ow, 4), 'y': round(fy / oh, 4), 'r': round(fr / max(ow, oh), 4)},
                  'framed': 1, 'v': int(time.time())})
        print(aid, (w, h), '→', (ow, oh))
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', 'utf-8')


if __name__ == '__main__':
    sys.exit(main())
