// 작가전 잠금(단독 전시 공용). 전시 페이지에 한 줄:
//   <script type="module" src="js/gate.js?v=1" data-cell="c011" data-stop="#sho > .st:nth-child(4)"></script>
// 티켓·패스·멤버십이 없으면 data-stop 자리까지만 보여 주고 결제 안내를 띄움. 결제가 꺼져 있으면(config.paywall.enabled) 아무 일도 안 함.
// data-stop: 스크롤 전시에서 멈출 요소(그 윗변이 화면 아래에 닿을 때) · data-stop-vh: 맨 위에서 화면 몇 개까지 · data-stop-scene: 장면을 넘기는 전시에서 막을 장면 번호(0부터, 전시가 window.__artmosGate 를 부름)
// 화면 잠금일 뿐 — 전시 파일은 공개 주소에 있어 완전히 막지는 못함(docs/paid/README.md 6번)
import * as MB from './membership.js?v=22';

const me = document.querySelector('script[src*="js/gate.js"]');
const cell = { id: me.dataset.cell };
if (!MB.canView(cell)) {
  const html = document.documentElement;
  let box = null;
  const limit = () => {
    if (me.dataset.stopVh) return Number(me.dataset.stopVh) * innerHeight;
    const el = me.dataset.stop && document.querySelector(me.dataset.stop);
    if (!el || !el.offsetHeight) return Infinity;
    return Math.max(innerHeight * .5, el.getBoundingClientRect().top + scrollY - innerHeight);
  };
  const draw = () => { box.innerHTML = MB.paywallHTML(cell) + `<button class="gt-back" type="button">${MB.mt('back')}</button>`; };
  const open = () => {
    if (box) return;
    box = document.createElement('div'); box.className = 'gt'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    draw(); document.body.appendChild(box); html.classList.add('gt-on');
    box.querySelector('.pay-go, .mb-plan')?.focus({ preventScroll: true });
    // 전시의 만지기·스크롤로 넘어가지 않게
    ['touchstart', 'touchmove', 'pointerdown', 'wheel', 'keydown'].forEach((t) => box.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    box.addEventListener('click', (e) => {
      e.stopPropagation();
      if (e.target.closest('.gt-back')) { close(); return; }
      MB.handleMembershipClick(e, { notify: (m) => { const el = box && box.querySelector('.mb-state'); if (el) el.textContent = m; }, refresh: () => { if (MB.canView(cell)) location.reload(); else draw(); } });
    });
  };
  const close = () => { box.remove(); box = null; html.classList.remove('gt-on'); if (!me.dataset.stopScene) scrollTo({ top: 0, behavior: 'auto' }); };
  if (me.dataset.stopScene) window.__artmosGate = (i) => { if (i < Number(me.dataset.stopScene)) return false; open(); return true; };
  else {
    const check = () => { const l = limit(); if (scrollY > l) { scrollTo({ top: l, behavior: 'instant' }); open(); } };
    addEventListener('scroll', check, { passive: true }); addEventListener('resize', check);
  }
  const st = document.createElement('style');
  st.textContent = `html.gt-on,html.gt-on body{overflow:hidden!important}.gt{position:fixed;inset:0;z-index:9500;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 40px) 0 calc(env(safe-area-inset-bottom,0px) + 28px);background:rgba(0,0,0,.94);color:#f1f1f1;font-family:Pretendard,system-ui,sans-serif;touch-action:pan-y;cursor:auto}
.gt .b-paywall{flex:none;margin:auto 0 0;padding:0 22px;background:none}html:lang(ja) .gt *,html:lang(zh) .gt *{word-break:normal;overflow-wrap:anywhere}.gt .eyebrow{font-size:12px;letter-spacing:.16em}.gt-back{display:block;flex:none;margin:10px auto auto;min-height:44px;padding:0 18px;border:0;background:none;color:#c1c1c1;font:inherit;font-size:14px;text-decoration:underline;text-underline-offset:3px;cursor:pointer}`;
  document.head.appendChild(st);
}
