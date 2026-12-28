// MUCH LOVED 선물: 인형과 함께 사진(2026-12-28 소유자: 체험 뒤 리워드 — 카메라로 인형과 셀카)
// 카메라(또는 고른 사진) 위에 내가 만진 자국이 남은 3D 인형을 얹어 한 장으로 만듦. 사진은 기기 안에서만, 저장·전송하지 않음.
// 처음엔 SNOW(아버지에게 받은 인형), 체험을 다 채운 인형마다 한 명씩 늘고, 열 점을 다 채우면 금실 테두리.
const PC_ICON = { flip: '<svg viewBox="0 0 24 24"><path d="M4 9a8 8 0 0 1 14-3l2 2M20 15a8 8 0 0 1-14 3l-2-2M20 3v5h-5M4 21v-5h5"/></svg>', pic: '<svg viewBox="0 0 24 24"><path d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.500h.01"/></svg>' };
const CSS = `
.ph-friends{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin:18px 0 14px;max-width:460px}
.ph-f{appearance:none;background:none;border:1px solid #3a3a3a;border-radius:12px;color:#fff;padding:6px 2px 7px;font-family:inherit;font-size:10px;line-height:1.3;font-weight:600;min-width:0;word-break:keep-all}
.ph-f img{display:block;width:100%;aspect-ratio:3/4;object-fit:contain;margin-bottom:4px}
.ph-f[disabled]{color:#777;border-style:dashed}.ph-f[disabled] img{filter:grayscale(1) brightness(.35)}
.d-photo{display:none;margin:10px auto 0;pointer-events:auto}.dsec.done .d-photo{display:inline-block}
html.ph-on,html.ph-on body{overflow:hidden}
html.ph-on .ml-gl{z-index:9101;opacity:1!important;transition:none}
#ph{position:fixed;inset:0;z-index:9100;background:#000;overflow:hidden}
#ph video,#ph .ph-pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#161514}#ph video.mir{transform:scaleX(-1)}
#phu{position:fixed;inset:0;z-index:9102;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}
#phu .stage{position:absolute;box-shadow:0 0 0 100vmax #000;pointer-events:none}
#phu .stage i{position:absolute;inset:12px;border:2px dashed rgba(255,255,255,.85);border-radius:10px}#phu.gold .stage i{border-color:#f0c56a}
#phu button{font-family:inherit;color:#fff}
#phu .x{position:absolute;left:calc(var(--l) + 22px);top:calc(env(safe-area-inset-top) + 24px);min-width:44px;height:44px;border-radius:22px;border:0;background:rgba(0,0,0,.5);font-size:14px;padding:0 16px}
#phu .msg{position:absolute;left:calc(var(--l) + 30px);right:calc(var(--l) + 30px);top:calc(env(safe-area-inset-top) + 84px);text-align:center;font-size:14px;line-height:1.55;text-shadow:0 1px 6px #000;word-break:keep-all;pointer-events:none}
#phu .cnt{position:absolute;inset:0;display:grid;place-items:center;font-size:120px;font-weight:700;text-shadow:0 2px 24px rgba(0,0,0,.6);pointer-events:none}
#phu .bar{position:absolute;left:var(--l);right:var(--l);bottom:0;padding:26px 18px calc(env(safe-area-inset-bottom) + 26px);background:linear-gradient(transparent,rgba(0,0,0,.72) 45%)}
#phu .who{display:flex;gap:8px;overflow-x:auto;padding:0 6px 14px;touch-action:pan-x;scrollbar-width:none;justify-content:safe center}
#phu .who button{flex:none;height:44px;padding:0 15px;border-radius:22px;border:1px solid rgba(255,255,255,.55);background:rgba(0,0,0,.45);font-size:12px;font-weight:600}#phu .who .on{background:#fff;color:#000}
#phu .ctl{display:flex;align-items:center;justify-content:space-between;max-width:300px;margin:0 auto}
#phu .ic{width:52px;height:52px;border-radius:50%;border:0;background:rgba(0,0,0,.5);padding:14px}#phu .ic svg{width:100%;fill:none;stroke:#fff;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#phu .sh{width:76px;height:76px;border-radius:50%;border:4px solid #fff;background:#fff;background-clip:content-box;padding:5px}
#phu .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none}
#phr{position:fixed;inset:0;z-index:9103;background:#0b0b0b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(env(safe-area-inset-top) + 16px) 18px calc(env(safe-area-inset-bottom) + 16px)}
#phr img{max-width:100%;max-height:calc(100% - 118px);border-radius:8px;-webkit-touch-callout:default!important;-webkit-user-select:auto!important;user-select:auto!important}
#phr div{display:flex;gap:10px}#phr button{min-height:48px;padding:0 22px;border-radius:24px;border:1px solid #fff;background:none;color:#fff;font-family:inherit;font-size:15px;font-weight:600}#phr .go{background:#fff;color:#000}#phr small{color:#aaa;font-size:12px;text-align:center}`;

export function makePhoto(api) { // api: { t, names, order, isDone, load(id), release(id), snd, artist, mobile, tilt() }
  const { t } = api, st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const P = { on: false, d: null, id: null, x: 0.68, y: 0.6, s: 0.44, r: -0.12, wantShot: null, stage: null };
  let box, ui, video, stream = null, facing = 'user', pic = null, seq = 0, busy = false;
  const all = () => api.order.every(api.isDone), open = (id) => id === 'snow' || api.isDone(id);
  function stage() { const W = innerWidth, H = innerHeight, w = Math.min(W, H * 0.75); P.stage = { x: (W - w) / 2, y: 0, w, h: H }; if (ui) { ui.style.setProperty('--l', P.stage.x + 'px'); Object.assign(ui.querySelector('.stage').style, { left: P.stage.x + 'px', top: 0, width: w + 'px', height: H + 'px' }); } }
  const msg = (s) => { if (ui) ui.querySelector('.msg').textContent = s; };
  function stop() { if (stream) stream.getTracks().forEach((k) => k.stop()); stream = null; if (video) video.srcObject = null; }
  async function cam() {
    const n = ++seq; stop(); setPic(null); msg(t('카메라를 켜는 중이에요'));
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      if (n !== seq || !P.on) { s.getTracks().forEach((k) => k.stop()); return; }
      stream = s; const real = s.getVideoTracks()[0].getSettings().facingMode; video.classList.toggle('mir', (real || facing) !== 'environment'); video.srcObject = s; await video.play();
      msg(t(api.mobile ? '인형을 끌어 옮기고, 두 손가락으로 키워 보세요' : '인형을 끌어 옮기고, 휠로 키워 보세요')); setTimeout(() => n === seq && msg(''), 4500);
    } catch (e) { if (n === seq && P.on && !pic) msg(t('카메라를 켤 수 없어요. 설정에서 카메라를 허용하거나, 가지고 있는 사진을 골라 주세요.')); }
  }
  function setPic(im) { if (pic) { URL.revokeObjectURL(pic.src); pic.remove(); } pic = im; if (im) { im.className = 'ph-pic'; box.appendChild(im); } }
  async function pick(id) {
    P.id = id; ui.querySelectorAll('.who button').forEach((b) => b.classList.toggle('on', b.dataset.id === id));
    const old = P.d; const d = await api.load(id); if (!P.on || P.id !== id) return; P.d = d; if (old && old !== d) api.release(old.id); if (d) api.snd.fx('rustle');
  }
  function openCam(id) {
    if (P.on) return; P.on = true; busy = false; P.x = 0.66; P.y = 0.58; P.s = 0.4; P.r = -0.12;
    box = document.createElement('div'); box.id = 'ph'; box.innerHTML = '<video playsinline muted autoplay></video>'; video = box.firstChild;
    ui = document.createElement('div'); ui.id = 'phu'; ui.classList.toggle('gold', all()); ui.setAttribute('role', 'dialog'); ui.setAttribute('aria-label', t('이 인형과 사진 찍기'));
    ui.innerHTML = `<div class="stage"><i></i></div><p class="msg" aria-live="polite"></p><div class="cnt"></div><button class="x">${t('닫기')}</button>
      <div class="bar"><div class="who">${api.order.filter(open).map((k) => `<button data-id="${k}">${api.names[k]}</button>`).join('')}</div>
      <div class="ctl"><button class="ic pk" aria-label="${t('사진 고르기')}">${PC_ICON.pic}</button><button class="sh" aria-label="${t('찍기')}"></button><button class="ic fl" aria-label="${t('카메라 바꾸기')}">${PC_ICON.flip}</button></div></div>
      <input type="file" accept="image/*" hidden><div class="flash"></div>`;
    document.body.append(box, ui); document.documentElement.classList.add('ph-on'); stage();
    ui.querySelector('.x').onclick = close; ui.querySelector('.sh').onclick = shoot; ui.querySelector('.fl').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; cam(); };
    ui.querySelector('.who').onclick = (e) => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); };
    const f = ui.querySelector('input'); ui.querySelector('.pk').onclick = () => f.click();
    f.onchange = () => { const file = f.files[0]; f.value = ''; if (!file) return; const im = new Image(); im.onload = () => { if (!P.on) return; seq++; stop(); setPic(im); msg(''); }; im.src = URL.createObjectURL(file); };
    drag(); pick(open(id) ? id : 'snow'); cam();
  }
  function drag() { // 끌기·두 손가락(크기·기울기)·휠
    const pt = new Map(); let g = null;
    const two = () => { const [a, b] = [...pt.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x) }; };
    ui.addEventListener('pointerdown', (e) => { if (e.target.closest('button, .who')) return; pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { ui.setPointerCapture(e.pointerId); } catch (x) {} g = pt.size === 2 ? { ...two(), s: P.s, r: P.r } : null; });
    ui.addEventListener('pointermove', (e) => {
      const q = pt.get(e.pointerId); if (!q) return; const k = 1 / Math.min(2, pt.size); P.x = Math.min(1.05, Math.max(-0.05, P.x + (e.clientX - q.x) / P.stage.w * k)); P.y = Math.min(1.05, Math.max(0, P.y + (e.clientY - q.y) / P.stage.h * k)); q.x = e.clientX; q.y = e.clientY;
      if (g && pt.size === 2) { const n = two(); P.s = Math.min(1.1, Math.max(0.16, g.s * n.d / g.d)); P.r = g.r - (n.a - g.a); }
    });
    const up = (e) => { pt.delete(e.pointerId); g = null; }; ui.addEventListener('pointerup', up); ui.addEventListener('pointercancel', up);
    ui.addEventListener('wheel', (e) => { e.preventDefault(); P.s = Math.min(1.1, Math.max(0.16, P.s * Math.exp(-e.deltaY / 900))); }, { passive: false });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  async function shoot() {
    if (busy || !P.d) return; busy = true; const c = ui.querySelector('.cnt');
    if (!pic && stream) for (const n of [3, 2, 1]) { c.textContent = n; api.snd.fx('knock'); await wait(850); if (!P.on) return; } c.textContent = '';
    P.wantShot = (gl) => { try { result(compose(gl)); } catch (e) { busy = false; } }; // 다음 그림을 그린 바로 그 순간에 합침
  }
  function compose(gl) {
    const S = P.stage, W = 1080, H = Math.round(W * S.h / S.w), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#161514'; x.fillRect(0, 0, W, H);
    const src = pic || (stream && video.videoWidth ? video : null);
    if (src) { // 화면과 똑같이: 창 전체를 덮은 그림에서 무대만큼
      const iw = src.videoWidth || src.naturalWidth, ih = src.videoHeight || src.naturalHeight, k = Math.max(innerWidth / iw, innerHeight / ih), z = W / S.w; x.save();
      if (src === video && video.classList.contains('mir')) { x.translate(W, 0); x.scale(-1, 1); }
      x.drawImage(src, ((innerWidth - iw * k) / 2 - S.x) * z, ((innerHeight - ih * k) / 2) * z, iw * k * z, ih * k * z); x.restore();
    }
    const gz = gl.width / innerWidth; x.drawImage(gl, S.x * gz, 0, S.w * gz, S.h * gz, 0, 0, W, H);
    const g = x.createLinearGradient(0, H - 260, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g; x.fillRect(0, H - 260, W, 260);
    const gold = all(); x.strokeStyle = gold ? '#f0c56a' : 'rgba(255,255,255,.92)'; x.lineWidth = 5; x.lineCap = 'round'; x.setLineDash([20, 15]); x.beginPath(); x.roundRect(34, 34, W - 68, H - 68, 26); x.stroke(); x.setLineDash([]);
    const D = new Date(), ds = `${D.getFullYear()}.${String(D.getMonth() + 1).padStart(2, '0')}.${String(D.getDate()).padStart(2, '0')}`;
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = '700 40px Pretendard, sans-serif'; x.fillText(`MUCH LOVED — ${api.names[P.id]}`, 76, H - 122); x.font = '400 27px Pretendard, sans-serif'; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillText(`${api.artist} · ARTMOS · ${ds}`, 76, H - 78);
    return c;
  }
  async function result(c) {
    api.snd.fx('chime', [79, 84, 88], 0.12); const fl = ui.querySelector('.flash'); if (fl.animate) fl.animate([{ opacity: 0.9 }, { opacity: 0 }], 500);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)); if (!P.on || !blob) { busy = false; return; } const url = URL.createObjectURL(blob), name = `much-loved-${P.id}.jpg`;
    const r = document.createElement('div'); r.id = 'phr'; r.innerHTML = `<img alt="MUCH LOVED — ${api.names[P.id]}" src="${url}"><div><button class="re">${t('다시 찍기')}</button><button class="go">${t('저장 · 공유')}</button></div><small>${t(all() ? '인형 열 점을 모두 채웠어요 · 금실 테두리' : '저장이 안 되면 사진을 길게 눌러 주세요')}</small>`;
    document.body.appendChild(r); r.querySelector('.re').onclick = () => { r.remove(); URL.revokeObjectURL(url); busy = false; };
    r.querySelector('.go').onclick = async () => {
      if (api.mobile) try { const f = new File([blob], name, { type: 'image/jpeg' }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); r.querySelector('small').textContent = t('저장이 안 되면 사진을 길게 눌러 주세요');
    };
  }
  function close() { if (!P.on) return; P.on = false; seq++; stop(); setPic(null); P.wantShot = null; const d = P.d; P.d = null; box.remove(); ui.remove(); const r = document.getElementById('phr'); if (r) r.remove(); box = ui = null; document.documentElement.classList.remove('ph-on'); if (d) api.release(d.id); }
  addEventListener('resize', () => P.on && stage());
  addEventListener('keydown', (e) => { if (P.on && e.key === 'Escape') close(); });
  document.addEventListener('visibilitychange', () => { if (!P.on || pic) return; if (document.hidden) { seq++; stop(); } else cam(); }); // 앱을 벗어나면 카메라 끔
  P.open = openCam; P.close = close; P.isOpen = open;
  P.friends = () => `<div class="ph-friends">${api.order.map((k) => `<button class="ph-f" data-id="${k}" ${open(k) ? '' : 'disabled'}><img src="assets/muchloved/t/${k}.webp" alt="" loading="lazy">${api.names[k]}</button>`).join('')}</div>${api.order.every(open) ? '' : `<p class="hint" style="font-size:12px">${t('점선 속 인형은 체험을 다 채우면 만나요')}</p>`}`;
  return P;
}
