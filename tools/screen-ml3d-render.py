# 입체 전광판 영상 뽑기: python3 -m http.server 8765 를 켠 뒤
#   python3 tools/screen-ml3d-render.py <flat|city|led> <폭> <높이> <프레임 폴더> [fps] → ffmpeg로 묶기. 끊기면 다시 돌리면 이어서 함
import sys, os, base64
from playwright.sync_api import sync_playwright
view, w, h, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; fps = int(sys.argv[5]) if len(sys.argv) > 5 else 30
os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(viewport={'width': w, 'height': h})
    g.goto(f'http://localhost:8765/screen-ml3d.html?view={view}&rec=1'); g.wait_for_function('window.__m3', timeout=180000)
    for i in range(20 * fps):
        f = f'{out}/{i:04d}.jpg'
        if os.path.exists(f): continue
        d = g.evaluate("t=>{__m3.render(t);return document.getElementById('c').toDataURL('image/jpeg',.95)}", i / fps)
        open(f + '.p', 'wb').write(base64.b64decode(d.split(',')[1])); os.rename(f + '.p', f)
    b.close()
