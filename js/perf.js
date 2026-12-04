// 자동 화질(2026-12-04 소유자: 아이폰 앱에서 끊김): 그리기가 느린 기기에서만 해상도를 한 단계씩 낮춤.
// 매끄러운 기기는 그대로. 쓰는 법: const q = autoQuality(renderer, { max: 1.6 }); 그리기 루프에서 q.tick(now)
// 맨 아래 단계에서도 느리면 onLow()를 한 번 부름(그림자 끄기 등). #debug면 window.__q로 상태를 봄.
export function autoQuality(renderer, { max = 1.6, min = 0.9, step = 0.2, slowMs = 24, fastMs = 13, onLow = null } = {}) {
  const dev = window.devicePixelRatio || 1;
  let pr = Math.min(dev, max), last = 0, acc = 0, n = 0, calm = 0, lowDone = false, since = performance.now();
  renderer.setPixelRatio(pr);
  const q = {
    get pr() { return pr; },
    tick(now) {
      if (document.hidden) { last = 0; return; }
      if (last) {
        const dt = now - last;
        if (dt < 250) { acc += dt; n++; } // 화면을 벗어났다 온 긴 멈춤은 빼고
      }
      last = now;
      if (n < 45 || now - since < 1500) return; // 약 0.75초마다 판단(시작 직후 셰이더 준비 시간은 빼고)
      const avg = acc / n; acc = 0; n = 0;
      if (avg > slowMs) {
        calm = 0;
        if (pr - step >= min - 1e-3) { pr = Math.max(min, +(pr - step).toFixed(2)); renderer.setPixelRatio(pr); }
        else if (!lowDone && onLow) { lowDone = true; try { onLow(); } catch (e) {} }
      } else if (avg < fastMs && pr < Math.min(dev, max)) {
        if (++calm > 6) { calm = 0; pr = Math.min(Math.min(dev, max), +(pr + 0.1).toFixed(2)); renderer.setPixelRatio(pr); } // 오래 넉넉하면 조금 올림
      } else calm = 0;
    },
  };
  if (location.hash.includes('debug')) window.__q = q;
  return q;
}
