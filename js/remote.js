// ARTMOS SCREEN 컨트롤러 — 휴대폰이 나비 한 마리(장승효 · 나비의 정원). 앱 설치 없이(QR → 브라우저) 또는 앱 '스크린' 탭(앱 안 전시 틀)에서.
// 입력은 내 통로(artmos-scr-<코드>-<내 id>)로만 큰 화면에 보냄. 내 기록은 이 휴대폰에만 도착.
import { open, room, newId, linkMode } from './screen-link.js?v=3';
import { IS_MOBILE, sensor } from './sensors.js?v=15';

const $ = (s) => document.querySelector(s);
const app = $('#app');
const P = new URLSearchParams(location.search);
const IN_APP = P.get('app') === '1' && window.parent !== window;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 2026-12-07 보안: 실시간 통로(공개 채널)로 온 값은 누구나 보낼 수 있음 → 화면에 넣기 전에 숫자·글자·같은 출처 그림 주소로만 받음
const GAMES = ['bf', 'ml', 'm3'], gameOf = (g) => (GAMES.includes(g) ? g : 'bf'); // 나비의 정원 · 쓰다듬기 · 입체 전광판(인형이 되기)
const num = (v, d = 0, lo = -1e6, hi = 1e6) => { const n = Number(v); return Number.isFinite(n) ? clamp(n, lo, hi) : d; };
const str = (v, n = 40) => (v == null ? '' : String(v).slice(0, n));
const safeImg = (u) => { if (!u) return ''; try { const x = new URL(String(u), location.href); return x.origin === location.origin ? x.href : ''; } catch (e) { return ''; } };
const cleanTop = (t) => (Array.isArray(t) ? t.slice(0, 5).map((x) => ({ nick: str(x && x.nick, 20), n: Math.round(num(x && x.n, 0, 0, 1e5)) })) : []);
const buzz = (p) => sensor.vibrate(p);
// 앱 안(전시 틀)에서는 아이폰이 상태 표시줄 높이를 0으로 줌 → 빛쌀과 같은 방법으로 어림, 앱이 정확한 값을 보내면 그걸 씀
{ const setSat = (px) => document.documentElement.style.setProperty('--sat', `${Math.round(px)}px`);
  if (IN_APP && /iPhone|iPod/.test(navigator.userAgent)) {
    const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top);visibility:hidden'; document.body.appendChild(pr);
    const env = parseFloat(getComputedStyle(pr).paddingTop) || 0; pr.remove();
    if (env < 1) { const h = Math.max(screen.height, screen.width); setSat(h >= 852 ? 59 : h >= 812 ? 47 : 20); }
  }
  addEventListener('message', (e) => { const d = e.data; if (d && d.type === 'artmos:safe' && typeof d.top === 'number' && d.top > 0) setSat(d.top); }); }
let toastT = 0;
function toast(s) { const t = $('#toast'); t.textContent = s; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400); }
function myNick() {
  const q = P.get('me'); if (q) return q.slice(0, 20);
  try { const m = JSON.parse(localStorage.getItem('valix-me') || 'null'); if (m && m.nick) return m.nick; } catch (e) {}
  try { const s = localStorage.getItem('artmos-screen-nick'); if (s) return s; } catch (e) {}
  return '';
}

/* ---------- 연결 ---------- */
let S = null;
function enterView(err = '') {
  stopPlay();
  const code = (P.get('c') || '').replace(/\D/g, '').slice(0, 6);
  app.innerHTML = `<section class="rmt-enter">
      <h1>큰 화면과 연결하기</h1>
      <p class="rmt-lead">화면에 보이는 <b>숫자 6자리</b>를 넣어 주세요.</p>
      <input id="code" class="rmt-code" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="000000" value="${esc(code)}" aria-label="입장 숫자">
      <label class="rmt-nick"><span>화면에 보일 이름</span><input id="nick" maxlength="20" placeholder="방랑자" value="${esc(myNick())}"></label>
      ${err ? `<p class="rmt-err">${esc(err)}</p>` : ''}
      <button id="go" class="rmt-btn main" type="button">연결하기</button>
      <p class="rmt-note">움직임·기울기는 이 화면을 움직이는 데에만 쓰고 저장하지 않아요.${linkMode === 'local' ? '<br>시험 연결(같은 기기)' : ''}</p>
    </section>`;
  const inp = $('#code');
  inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, '').slice(0, 6); });
  $('#go').addEventListener('click', () => {
    const c = inp.value; if (c.length !== 6 && c.length !== 4) { inp.focus(); toast('숫자 6자리를 넣어 주세요'); return; } // 4자리는 예전 화면이 아직 켜져 있을 때만
    const nick = $('#nick').value.trim().slice(0, 20) || '방랑자';
    try { localStorage.setItem('artmos-screen-nick', nick); } catch (e) {}
    if (IS_MOBILE) sensor.enable().catch(() => {}); // 누른 순간 안에서 권한(아이폰)
    connect(c, nick);
  });
  if (!code) setTimeout(() => inp.focus(), 300);
}
function connect(code, nick) {
  app.innerHTML = `<section class="rmt-wait"><i class="rmt-spin"></i><p>화면에 연결하는 중…</p><small>입장 숫자 ${esc(code)}</small></section>`;
  const pid = newId();
  const s = S = { code, pid, nick, mine: 0, done: 0, total: 0, hz: 15, lastHeard: Date.now(), welcomed: false, view: 'wait' };
  s.ch = open(room(code) + '-' + pid, (m) => onScreen(s, m));
  s.main = open(room(code), (m) => onAll(s, m)); // 진행률·완성·새 작품은 모두에게 한 번에
  s.ping = setInterval(() => { if (s.welcomed || s.view === 'queue') s.ch.send({ t: 'ping' }); }, 3000);
  Promise.all([s.ch.ready, s.main.ready]).then(([a, b]) => {
    if (S !== s) return;
    if (!a || !b) { close(s); enterView('연결하지 못했어요. 인터넷을 확인하고 다시 눌러 주세요.'); return; }
    let tries = 0;
    const knock = () => {
      if (S !== s || s.welcomed || s.view === 'queue') return;
      if (tries++ >= 6) { close(s); enterView('그 숫자의 화면을 찾지 못했어요. 큰 화면의 숫자를 다시 확인해 주세요.'); return; }
      s.main.send({ t: 'join', pid, nick }); setTimeout(knock, 1500);
    };
    knock();
  });
}
function close(s) { if (!s) return; clearInterval(s.ping); try { s.ch.send({ t: 'bye' }); } catch (e) {} setTimeout(() => { s.ch.close(); s.main.close(); }, 300); if (S === s) S = null; }
function onScreen(s, m) {
  if (S !== s || !m) return;
  s.lastHeard = Date.now();
  if (m.t === 'welcome') { const first = !s.welcomed; s.welcomed = true; Object.assign(s, { game: gameOf(m.game), hue: num(m.hue, 30, 0, 360), bf: safeImg(m.bf), mir: !!m.mir, formName: str(m.formName, 30), hz: num(m.hz, 15, 1, 30), title: str(m.title, 60), total: num(m.total, 0, 0, 1e5), done: num(m.done, 0, 0, 1e5), mine: num(m.mine, 0, 0, 1e5) }); if (first || s.view !== 'play') { playView(s); buzz(30); } }
  else if (m.t === 'got') { const v = num(m.mine, s.mine, 0, 1e5); const up = v > s.mine; s.mine = v; paintHud(s); if (m.say) toast(str(m.say, 40)); if (up) { buzz(s.game === 'ml' ? 8 : 15); popGot(); } }
  else if (m.t === 'complete') completeView(s, { game: gameOf(m.game), title: str(m.title, 60), line: str(m.line, 200), img: safeImg(m.img), mine: Math.round(num(m.mine, 0, 0, 1e5)), players: Math.round(num(m.players, 1, 0, 1000)), rank: Math.round(num(m.rank, 0, 0, 1000)), top: cleanTop(m.top) });
  else if (m.t === 'queue') queueView(s, Math.round(num(m.n, 1, 1, 99)));
  else if (m.t === 'full') { close(s); enterView('지금 나비가 가득 찼어요. 조금 뒤에 다시 들어와 주세요.'); }
}
function onAll(s, m) {
  if (S !== s || !m) return;
  if (m.t === 'prog') { s.done = num(m.done, s.done, 0, 1e5); s.total = num(m.total, s.total, 0, 1e5); s.lastHeard = Date.now(); paintHud(s); }
  else if (m.t === 'rate') s.hz = num(m.hz, s.hz, 1, 30);
  else if (m.t === 'round') { s.title = str(m.title, 60); s.total = num(m.total, s.total, 0, 1e5); s.done = 0; s.mine = 0; if (s.welcomed && s.view !== 'play') { playView(s); toast(s.game === 'm3' ? '다시 시작해요. 잠든 인형을 깨워 볼까요' : s.game === 'ml' ? `새 인형 ${m.title}이 기다려요` : '새 작품이 숨었어요! 다시 모아 볼까요'); } }
}
setInterval(() => { // 화면 소식이 9초 넘게 없으면 끊긴 것
  const s = S; if (!s || !(s.welcomed || s.view === 'queue')) return;
  if (Date.now() - s.lastHeard > 9000) { close(s); enterView('큰 화면과 연결이 끊겼어요. 다시 연결해 주세요.'); }
}, 1000);

// MUCH LOVED: 손잡이에 그리는 손(화면의 내 손과 같은 색)
const handSVG = (h) => `<svg viewBox="-60 -70 120 120" aria-hidden="true"><g fill="hsl(${h},70%,88%)" stroke="rgba(0,0,0,.35)" stroke-width="3">${[0, 1, 2, 3].map((k) => { const fx = -27 + k * 18, fh = k === 1 || k === 2 ? 37 : 30; return `<ellipse cx="${fx}" cy="${-23 - fh * .45}" rx="8" ry="${fh / 2}"/>`; }).join('')}<ellipse cx="33" cy="1" rx="8" ry="18" transform="rotate(-52 33 1)"/><ellipse cx="0" cy="0" rx="35" ry="30"/></g></svg>`;
// 입체 전광판: 인형 아홉이 모두 움직이는 중이면 차례 기다리기
function queueView(s, n) {
  if (s.view !== 'queue') { stopPlay(); s.view = 'queue'; app.innerHTML = '<section class="rmt-wait"><i class="rmt-spin"></i><p>인형 아홉이 모두 움직이는 중이에요</p><small id="qn"></small></section>'; }
  const q = $('#qn'); if (q) q.textContent = n > 1 ? `앞에 ${n - 1}명 · 이 화면을 켜 두면 저절로 들어가요` : '바로 다음 차례예요 · 이 화면을 켜 두세요';
}
/* ---------- 조작 화면 (조이스틱 + 날갯짓 / MUCH LOVED는 쓰다듬기) ---------- */
let headX = 0, headY = 0, vx = 0, vy = 0, sentX = 9, sentY = 9, sentAt = 0, sendT = 0, tilt = false, off = { x: 0, y: 0 }, knob = null, padR = 1, dragId = null;
function stopPlay() { clearTimeout(sendT); sendT = 0; dragId = null; vx = vy = 0; }
function playView(s) {
  stopPlay(); s.view = 'play'; const ML = s.game === 'ml', M3 = s.game === 'm3';
  app.innerHTML = `<section class="rmt-play">
      <div class="rmt-hud"><span class="rmt-me"><b>${esc(s.nick)}</b><small>${esc(ML ? `${s.title || ''} · 따뜻한 손` : s.formName || '나비')}</small></span><span id="mine" class="rmt-mine">${mineText(s)}</span></div>
      <div class="rmt-prog"><i id="prog"></i><span id="progT"></span></div>
      <p class="rmt-tip" id="tip">${M3 ? '잠든 인형에게 <b>다가가 안아</b> 깨워요<br>폰을 기울이면 고개를 돌려요' : ML ? '손을 <b>인형 위</b>로 옮기고 아래 버튼을 누르고 있어요 · 둘 이상 함께면 꼭 안아요' : '나비로 떠다니는 <b>작품 조각</b>에 닿으면 모아져요 · 금빛 조각은 5개'}</p>
      <div class="rmt-pad" id="pad"><i class="rmt-ring"></i>${ML ? `<i class="rmt-knob hand" id="knob">${handSVG(s.hue || 30)}</i>` : `<i class="rmt-knob bf" id="knob">${s.bf ? `<img src="${esc(s.bf)}" alt="" draggable="false" style="${s.mir ? 'transform:scaleX(-1)' : ''}">` : ''}</i>`}</div>
 ${M3 ? '' : `<div class="rmt-mode" role="group" aria-label="움직이는 방법">
        <button data-mode="push" class="on" type="button">밀어서</button>
        <button data-mode="tilt" type="button"${IS_MOBILE ? '' : ' disabled'}>기울여서</button>
      </div>`}
      <button id="dash" class="rmt-btn grab${ML ? ' rub' : ''}" type="button"><b>${M3 ? '뛰어오르기' : ML ? '쓰다듬기' : '힘껏 날갯짓'}</b></button>
    </section>`;
  knob = $('#knob'); tilt = false; off = { x: sensor.tiltX || 0, y: sensor.tiltY || 0 }; // 처음 든 자세가 정면
  const pad = $('#pad');
  const measure = () => { const r = pad.getBoundingClientRect(); padR = r.width / 2 - 40; return r; };
  measure();
  const setFrom = (e) => { const r = measure(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy), k = d > padR ? padR / d : 1; vx = dx * k / padR; vy = dy * k / padR; };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); if (tilt) return; dragId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (x) {} setFrom(e); pad.classList.add('on'); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === dragId) setFrom(e); });
  const end = (e) => { if (e.pointerId !== dragId) return; dragId = null; vx = vy = 0; pad.classList.remove('on'); pushInput(true); };
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  app.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => {
    const want = b.dataset.mode === 'tilt';
    const mark = () => { app.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', (x.dataset.mode === 'tilt') === tilt)); pad.classList.toggle('tilt', tilt); };
    if (want) sensor.enable().then((ok) => { if (!ok) { toast('기울기를 켜지 못했어요. 밀어서 움직여 주세요.'); return; } tilt = true; off = { x: sensor.tiltX, y: sensor.tiltY }; mark(); toast('지금 든 자세가 가운데예요'); });
    else { tilt = false; vx = vy = 0; mark(); }
  }));
  const g = $('#dash');
  if (ML) { // 누르고 있는 동안 쓰다듬기
    let rubT = 0; const on = (e) => { e.preventDefault(); if (g.classList.contains('down')) return; g.classList.add('down'); s.ch.send({ t: 'rub', on: true }); buzz(12); clearInterval(rubT); rubT = setInterval(() => { s.ch.send({ t: 'rub', on: true }); buzz(6); }, 900); };
    const offR = () => { if (!g.classList.contains('down')) return; g.classList.remove('down'); clearInterval(rubT); s.ch.send({ t: 'rub', on: false }); };
    g.addEventListener('pointerdown', on); ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => g.addEventListener(ev, offR));
  } else {
    g.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.disabled) return; g.classList.add('down'); s.ch.send({ t: M3 ? 'jump' : 'dash' }); buzz([15, 30, 15]); g.disabled = true; setTimeout(() => g.classList.remove('down'), 160); setTimeout(() => { g.disabled = false; }, M3 ? 2800 : 1600); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => g.addEventListener(ev, () => g.classList.remove('down')));
  }
  const loop = () => { pushInput(false); sendT = setTimeout(loop, 1000 / (S ? S.hz : 10)); }; loop(); // 사람이 많으면 화면이 알려 준 만큼 덜 자주
  paintHud(s);
  requestAnimationFrame(drawKnob);
}
function pushInput(force) {
  const s = S; if (!s || s.view !== 'play') return;
  if (tilt) { vx = clamp((sensor.tiltX - off.x) * 1.8, -1, 1); vy = clamp((sensor.tiltY - off.y) * 1.8, -1, 1); if (Math.hypot(vx, vy) < .08) vx = vy = 0; }
  const now = Date.now();
  if (s.game === 'm3') { // 조이스틱 = 걷기, 폰 기울이기 = 고개
    const hy = IS_MOBILE ? clamp((sensor.tiltX - off.x) * 1.5, -1, 1) || 0 : 0, hx = IS_MOBILE ? clamp((sensor.tiltY - off.y) * 1.5, -1, 1) || 0 : 0;
    if (force || Math.abs(vx - sentX) > .04 || Math.abs(vy - sentY) > .04 || Math.abs(hx - headX) > .07 || Math.abs(hy - headY) > .07 || now - sentAt > 2500) { s.ch.send({ t: 'in', x: +vx.toFixed(2), y: +vy.toFixed(2), hx: +hx.toFixed(2), hy: +hy.toFixed(2) }); sentX = vx; sentY = vy; headX = hx; headY = hy; sentAt = now; }
    return;
  }
  if (force || Math.abs(vx - sentX) > .04 || Math.abs(vy - sentY) > .04 || now - sentAt > 2500) { s.ch.send({ t: 'in', x: +vx.toFixed(2), y: +vy.toFixed(2) }); sentX = vx; sentY = vy; sentAt = now; }
}
function drawKnob() {
  if (!knob || !knob.isConnected) return;
  knob.style.transform = `translate(calc(-50% + ${vx * padR}px), calc(-50% + ${vy * padR}px)) rotate(${(Math.hypot(vx, vy) > .1 ? Math.atan2(vx, -vy) : 0) * .5}rad)`;
  requestAnimationFrame(drawKnob);
}
function paintHud(s) {
  const m = $('#mine'), p = $('#prog'), t = $('#progT');
  if (m) m.textContent = mineText(s);
  if (p) p.style.transform = `scaleX(${s.total ? s.done / s.total : 0})`;
  if (t) t.textContent = s.total ? s.game === 'm3' ? `금빛 실 ${s.done} / ${s.total}` : `${s.game === 'ml' ? '함께 채운 사랑' : '함께 피우기'} ${Math.round(s.done / s.total * 100)}%` : '';
}
const mineText = (s) => s.game === 'm3' ? `이은 인형 ${s.mine}` : s.game === 'ml' ? `내 손길 ${s.mine}%` : `조각 ${s.mine}`;
function popGot() { const m = $('#mine'); if (!m) return; m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }

/* ---------- 완성 (이 휴대폰에만 내 기록) ---------- */
function completeView(s, m) {
  stopPlay(); s.view = 'done'; buzz([30, 60, 30, 60, 80]);
  if (m.game === 'm3') { // 입체 전광판: 내가 되어 본 인형
    app.innerHTML = `<section class="rmt-result win"><p class="rmt-kick">${m.players > 1 ? `${esc(m.players)}명이 함께` : '혼자서 모두'}</p><h1>모두 이어졌어요</h1>
      <div class="rmt-art"><img src="${esc(m.img)}" alt="" draggable="false" style="background:#1a1410"></div>
      <p class="rmt-meta">나는 ${esc(m.title)} · 김규진 《MUCH LOVED》</p>
      <p class="rmt-lead">${esc(m.line || '')}</p>
      <p class="rmt-lead">내가 이은 인형 <b>${esc(m.mine)}</b></p>
      <div class="rmt-row"><button id="see" class="rmt-btn main" type="button">MUCH LOVED 전시 보러 가기</button></div>
      <p class="rmt-note">이 화면을 켜 두면 다음 판도 바로 이어져요.</p>
      <div class="rmt-row"><button id="out" class="rmt-btn" type="button">나가기</button></div></section>`;
    $('#see').addEventListener('click', () => {
      if (IN_APP) { try { parent.postMessage({ type: 'artmos:open-exhibit', id: 'c008' }, '*'); } catch (e) {} return; }
      close(S); location.href = new URL('muchloved.html', location.href).href;
    });
    $('#out').addEventListener('click', leaveAll); return;
  }
  if (m.game === 'ml') { // MUCH LOVED: 인형·한 문장·내 손길 %, 전시로
    app.innerHTML = `<section class="rmt-result win"><p class="rmt-kick">손 ${esc(m.players)}개가 함께</p><h1>사랑이 가득 찼어요</h1>
      <div class="rmt-art"><img src="${esc(m.img)}" alt="" draggable="false" style="background:#1a1410"></div>
      <p class="rmt-meta">${esc(m.title)} · 김규진 《MUCH LOVED》</p>
      <p class="rmt-lead">${esc(m.line || '')}</p>
      <p class="rmt-lead">내가 채운 온기 <b>${esc(m.mine)}%</b>${m.rank && m.players > 1 ? ` · ${m.players}명 중 ${m.rank}번째` : ''}</p>
      ${m.top && m.top.length ? `<p class="rmt-note">가장 많이 쓰다듬은 손 · ${m.top.map((x) => `${esc(x.nick)} ${x.n}%`).join(' · ')}</p>` : ''}
      <div class="rmt-row"><button id="see" class="rmt-btn main" type="button">MUCH LOVED 전시 보러 가기</button></div>
      <p class="rmt-note">잠시 뒤 다음 인형이 기다려요. 이 화면을 켜 두면 바로 이어서 쓰다듬을 수 있어요.</p>
      <div class="rmt-row"><button id="out" class="rmt-btn" type="button">나가기</button></div></section>`;
    $('#see').addEventListener('click', () => {
      if (IN_APP) { try { parent.postMessage({ type: 'artmos:open-exhibit', id: 'c008' }, '*'); } catch (e) {} return; }
      close(S); location.href = new URL('muchloved.html', location.href).href;
    });
    $('#out').addEventListener('click', leaveAll); return;
  }
  app.innerHTML = `<section class="rmt-result win"><p class="rmt-kick">나비 ${esc(m.players)}마리가 함께</p><h1>활짝 피었어요!</h1>
      <div class="rmt-art"><img src="${esc(m.img)}" alt="" draggable="false"></div>
      <p class="rmt-meta">${m.title && m.title !== '장승효 작가의 나비' ? esc(m.title) + ' · ' : ''}장승효</p>
      <p class="rmt-lead">내가 모은 조각 <b>${esc(m.mine)}개</b>${m.rank && m.players > 1 ? ` · ${m.players}마리 중 ${m.rank}번째로 많이` : ''}</p>
      ${m.top && m.top.length ? `<p class="rmt-note">가장 많이 모은 나비 · ${m.top.map((x) => `${esc(x.nick)} ${x.n}`).join(' · ')}</p>` : ''}
      <div class="rmt-row"><button id="collect" class="rmt-btn main" type="button">장승효 작품 소장하러 가기</button></div>
      <p class="rmt-note">잠시 뒤 새 작품의 조각이 날아와요. 이 화면을 켜 두면 바로 이어서 날 수 있어요.</p>
      <div class="rmt-row"><button id="out" class="rmt-btn" type="button">나가기</button></div></section>`;
  $('#collect').addEventListener('click', () => {
    if (IN_APP) { try { parent.postMessage({ type: 'artmos:go-tab', tab: 'shop' }, '*'); } catch (e) {} return; }
    close(S); location.href = new URL('collect.html', location.href).href;
  });
  $('#out').addEventListener('click', leaveAll);
}

/* ---------- 나가기 ---------- */
function leaveAll() {
  close(S); stopPlay();
  if (IN_APP) { try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (e) {} return; }
  P.delete('c'); enterView();
}
$('#exit').addEventListener('click', () => { if (S) leaveAll(); else if (IN_APP) parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); else location.href = './'; });
addEventListener('pagehide', () => { if (S) try { S.ch.send({ t: 'bye' }); } catch (e) {} });

const c0 = (P.get('c') || '').replace(/\D/g, '');
const n0 = myNick();
if ((c0.length === 6 || c0.length === 4) && IN_APP && n0) connect(c0, n0); // 앱 '스크린' 탭에서 숫자를 넣고 온 경우 바로 연결
else enterView();
if (location.hash === '#debug') window.__rmt = { get S() { return S; } };
