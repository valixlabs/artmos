// 입체 전광판을 휴대폰으로 움직이기 — 김규진 · MUCH LOVED (2026-12-30 소유자: 3D 아나모픽 스크린을 인터랙티브형으로)
// 휴대폰 한 대 = 인형 하나(9점). 조이스틱으로 방을 걷고, 폰을 기울이면 고개, '뛰어오르기'로 틀 밖으로.
// 맡은 사람이 없는 인형은 방 안에서 잠들어 있음 → 다가가 안으면 깨어나 금빛 실로 이어짐(높이 매달린 인형은 뛰어올라야 닿음).
// 아홉이 모두 이어지면(실 8줄) 함께 틀 앞으로 나와 심장이 뛰고 다음 판. 혼자서도 아홉이서도 됨. 열 번째부터는 차례 기다리기.
// 통로는 다른 스크린 체험과 같음: 폰 입력은 그 폰 통로로만, 진행은 큰 통로로. 받은 값은 숫자로만 씀.
import { open, room, newCode, newId, linkMode } from './screen-link.js?v=3';
import { qrSVG } from './qr.js?v=1';
import { tr, sample } from './screen-ml3d-tracks.js?v=2';

const P = new URLSearchParams(location.search), $ = (s) => document.querySelector(s), cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, num = (v) => (Number.isFinite(+v) ? cl(+v, -1, 1) : 0);
const ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const ORDER = ['snow', 'fufu', 'hobby', 'mas', 'moon', 'floopy', 'jake', 'peanut-frame', 'dino'];
const NAME = { snow: 'SNOW', fufu: 'FU FU', hobby: 'HOBBY', moon: 'MOON', mas: 'MAS', floopy: 'FLOOPY', jake: 'JAKE', dino: 'DINO', 'peanut-frame': 'PEANUT' };
const LINE = { snow: '손때 묻은 자리가 빛나요. 그만큼 오래 쥐었다는 뜻이에요', fufu: '안겨 있던 시간이 몸에 남았어요', hobby: '흔들리고 빠져나가도, 곁에 남았어요', moon: '터진 실밥까지 그대로 굳혀 두었어요', mas: '이불을 덮어 주던 손이, 오늘 밤에도 거기 있었어요', floopy: '납작해진 곳은 기대어 잠들던 자리예요', jake: '함께 뒹굴던 소파의 먼지까지', dino: '해진 곳도 그대로, 사랑받은 자리예요', 'peanut-frame': '반들해진 곳은 자꾸 만지던 자리예요' };
const SMALL = { jake: 0.72, 'peanut-frame': 0.74, mas: 0.74, floopy: 0.82, dino: 0.66 }; // 인형 크기 차이(몸 높이)
const SLOT = [[-0.8, -1.8], [0.8, -1.8], [-0.3, -6.4], [0.3, -6.4], [-0.5, -2.8], [0.5, -2.8], [0, -8], [-0.14, -4.6], [0.14, -4.6]]; // 잠든 자리
// 뛰어오르기: z·y·s는 0(걷는 자리)~1(틀 밖 가장 앞)
const LEAP = tr([0, { x: 0, y: 0, z: 0, s: 0 }], [0.22, { q: 0.82, al: 0.5, ar: 0.5 }], [0.72, { q: 1.05, z: 0.86, y: 1, s: 1, rx: 0.78, hx: -0.6, l: 0.75, r: 0.45, al: -1.1, ar: -1.1 }], [1.25, { q: 1, z: 1, rx: 0.84, hx: -0.68, l: 0.55, r: 0.75 }], [1.95, { z: 1, l: 0.75, r: 0.5 }], [2.42, { z: 0, y: 0, s: 0, rx: 0.05, hx: 0, l: 0, r: 0, al: 0, ar: 0, q: 0.84 }], [2.7, { q: 1 }]), LEAP_T = 2.7;
const HUG = 0.9, NEXT_AFTER = 14, IDLE_BACK = 5, NOTES = [-5, -3, 0, 2, 4, 7, 9, 12];

export function makeLive({ dolls, hud, tag, trackPose, stage }) {
  const A = {}; for (const id of ORDER) A[id] = { id, x: 0, z: 0, vx: 0, vz: 0, ry: 0, hx: 0, hy: 0, hgt: 0, walk: 0, amt: 0, y: 0, jump: -1, p: null, awake: false, g: 0, near: null, nearT: 0, boss: null, turn: 0, wakeAt: -9 };
  const people = new Map(), wait = []; let links = [], now = 0, mode = 'loop', veil = 1, beatT = -9, doneAt = 0, emptyAt = 0, msg = '', msgAt = -9, spawnN = 0;
  const U = () => { const s = stage(); return s.tall ? s.hw * 1.55 : s.h; };

  /* ---------- 소리(브라우저가 허락하면, 막히면 한 번 누른 뒤부터) ---------- */
  let ac = null; const buf = {};
  function wakeSound() { if (P.get('snd') === 'off') return; try { ac = ac || new AudioContext(); ac.resume(); if (!buf.on) { buf.on = 1; for (const n of ['musicbox', 'heart', 'land', 'pop', 'soft', 'rustle']) fetch(`assets/muchloved/snd/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((b) => { buf[n] = b; }).catch(() => {}); } } catch { /* 소리 없이 */ } }
  const play = (n, v = 0.6, semi = 0) => { if (!ac || ac.state !== 'running' || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = 2 ** (semi / 12); g.gain.value = v; s.connect(g).connect(ac.destination); s.start(); };
  addEventListener('pointerdown', wakeSound); addEventListener('keydown', wakeSound); wakeSound();

  /* ---------- 입장: QR · 숫자 ---------- */
  const me = 'screen-' + newId(), born = Date.now(); let code = '', main = null;
  function openRoom() {
    if (main) main.close(); code = newCode(); const mine = code, u = new URL('remote.html', location.href); u.search = ''; u.searchParams.set('c', code); if (linkMode === 'local') u.searchParams.set('local', '1');
    $('#qr').innerHTML = qrSVG(u.href); $('#code').textContent = code.slice(0, 3) + ' ' + code.slice(3);
    main = open(room(code), onMain, { presence: me, onPresence(l) { if (mine === code && !people.size && l.some((s) => s.screen && s.screen !== me && s.at < born)) openRoom(); } });
    main.ready.then((ok) => { $('#net').hidden = ok; if (ok) main.track({ screen: me, at: born }); else setTimeout(() => { if (mine === code) openRoom(); }, 4000); });
  }
  const hz = () => cl(Math.floor(90 / Math.max(1, people.size)), 6, 12);
  function onMain(m) {
    if (!m || m.t !== 'join' || !m.pid) return; const pid = String(m.pid).slice(0, 20); const ex = people.get(pid) || wait.find((w) => w.pid === pid); if (ex) { hello(ex); return; }
    if (people.size + wait.length >= 40) return; const p = { pid, nick: String(m.nick || '').slice(0, 12) || '방랑자', id: null, ix: 0, iy: 0, hx: 0, hy: 0, made: 0, moved: false, seen: Date.now(), used: now, since: now }; p.ch = open(room(code) + '-' + pid, (x) => onPerson(p, x));
    if (free()) seat(p); else wait.push(p); p.ch.ready.then(() => hello(p)); line(); corner();
  }
  const free = () => ORDER.find((id) => !A[id].p);
  const hello = (p) => { if (p.id) p.ch.send({ t: 'welcome', game: 'm3', formName: NAME[p.id], bf: new URL(`assets/muchloved/r/${p.id}_color.webp`, location.href).href, hz: hz(), title: 'MUCH LOVED', total: 8, done: links.length, mine: p.made }); else p.ch.send({ t: 'queue', n: wait.indexOf(p) + 1 }); };
  function line() { wait.forEach((p, i) => p.ch.send({ t: 'queue', n: i + 1 })); }
  function seat(p) {
    // 자는 인형부터(이미 이어진 인형은 뒤로) — 처음 들어온 사람은 SNOW
    const id = ORDER.find((i) => !A[i].p && !A[i].awake) || free(), a = A[id]; p.id = id; p.made = 0; p.moved = false; p.used = p.since = now; a.p = p; a.boss = null; people.set(p.pid, p); const s = stage();
    if (mode === 'live' && !doneAt) { if (!a.awake) { a.x = s.cx + s.hw * [-0.25, 0.25, -0.5, 0.5, 0][spawnN++ % 5]; a.z = -3; a.vx = a.vz = 0; } a.awake = true; a.wakeAt = now; } tag(id, p.nick); say(`${p.nick} 님이 ${NAME[id]}가 되었어요`); play('pop', 0.5);
    if (mode === 'loop') mode = 'in'; emptyAt = 0;
  }
  function onPerson(p, m) {
    if (!m) return; p.seen = Date.now(); if (m.t === 'bye') { leave(p); return; } const a = p.id && A[p.id]; if (!a) return;
    if (m.t === 'in') { p.ix = num(m.x); p.iy = num(m.y); p.hx = num(m.hx); p.hy = num(m.hy); if (Math.hypot(p.ix, p.iy) > 0.15) { p.used = now; p.moved = true; } }
    else if (m.t === 'jump' && mode === 'live' && !doneAt && a.jump < 0) { a.jump = 0; p.used = now; play('rustle', 0.6); }
  }
  function leave(p) {
    const i = wait.indexOf(p); if (i >= 0) wait.splice(i, 1); people.delete(p.pid); if (p.id) { A[p.id].p = null; tag(p.id, ''); if (mode === 'live' && !links.some((l) => l.a === p.id || l.b === p.id)) { A[p.id].awake = false; } else A[p.id].boss = other(p.id); }
    p.id = null; p.ch.close(); next(); if (!people.size) emptyAt = now; corner();
  }
  const other = (id) => { const l = links.find((x) => x.a === id || x.b === id); return l ? (l.a === id ? l.b : l.a) : null; };
  function next() { let n = 0; while (wait.length && free()) { const p = wait.shift(); seat(p); hello(p); n++; } if (n) line(); }
  function unseat(p) { A[p.id].p = null; tag(p.id, ''); people.delete(p.pid); p.id = null; p.ix = p.iy = 0; wait.push(p); }
  setInterval(() => { const t = Date.now(); for (const p of [...people.values(), ...wait]) { p.ch.send({ t: 'hb' }); if (t - p.seen > 10000) leave(p); } if (wait.length) { const z = [...people.values()].find((p) => now - p.used > 40); if (z) { unseat(z); next(); line(); } } if (main && people.size) main.send({ t: 'prog', done: links.length, total: 8 }); }, 3000);
  function corner() { document.body.classList.toggle('playing', people.size > 0); $('#who').textContent = wait.length ? `차례를 기다리는 사람 ${wait.length}명` : people.size ? `함께하는 사람 ${people.size}명` : ''; }
  function say(s) { msg = s; msgAt = now; }

  /* ---------- 한 판 ---------- */
  function start() {
    links = []; doneAt = 0; const s = stage(); let k = 0, n = 0; if (main) main.send({ t: 'round', title: 'MUCH LOVED', total: 8 });
    if (wait.length && mode === 'next') { const old = [...people.values()].sort((a, b) => a.since - b.since).slice(0, wait.length); const q = wait.splice(0, old.length); old.forEach(unseat); wait.unshift(...q); for (const id of ORDER) A[id].awake = false; next(); line(); corner(); }
    for (const id of ORDER) { const a = A[id]; Object.assign(a, { vx: 0, vz: 0, jump: -1, near: null, nearT: 0, boss: null, g: 0, wakeAt: now }); if (a.p) { a.awake = true; a.p.made = 0; a.p.moved = false; hello(a.p); const m = people.size; a.x = s.cx + s.hw * (m > 1 ? lerp(-1, 1, n++ / (m - 1)) * Math.min(0.62, 0.12 * m) : 0); a.z = n % 2 ? -0.4 : -3.2; } else { a.awake = false; if (id === 'dino') { a.x = s.cx + s.hw * 0.4; a.z = 1.4; } else { const q = SLOT[k++]; a.x = s.cx + s.hw * q[0] * (s.flat || q[0] < 0.5 ? 1 : 0.72); a.z = s.flat ? q[1] : q[1] * 0.8; } } a.hgt = 0; a.y = a.p || id !== 'dino' ? 0 : 1; }
    mode = 'live'; say(people.size > 1 ? '잠든 인형을 안아 깨우고, 서로 이어 주세요' : '잠든 인형에게 다가가 안아 주세요');
  }
  const root = (id) => { const up = {}; const f = (x) => (up[x] === undefined ? x : f(up[x])); for (const l of links) { const a = f(l.a), b = f(l.b); if (a !== b) up[a] = b; } return f(id); };
  function link(a, b) {
    links.push({ a: a.id, b: b.id, at: now }); beatT = now; play('musicbox', 0.8, NOTES[links.length - 1]); play('heart', 0.5); a.g = b.g = 1; const p = a.p; if (p) p.made++;
    if (!b.awake) { b.awake = true; b.wakeAt = now; b.boss = a.id; }
    say(b.p ? `${p.nick} 님과 ${b.p.nick} 님이 이어졌어요` : `${p.nick} 님이 ${NAME[b.id]}를 깨웠어요`); if (p) p.ch.send({ t: 'got', mine: p.made, say: `${b.p ? b.p.nick : NAME[b.id]}와 이어졌어요` }); if (b.p) { b.p.made++; b.p.ch.send({ t: 'got', mine: b.p.made, say: `${p.nick}와 이어졌어요` }); }
    main.send({ t: 'prog', done: links.length, total: 8 }); if (links.length >= 8) finish();
  }
  let cards = null; function finish() { doneAt = now + 0.9; const rank = [...people.values()].sort((a, b) => b.made - a.made), top = rank.slice(0, 3).map((p) => ({ nick: p.nick, n: p.made })); cards = () => { for (const p of people.values()) p.ch.send({ t: 'complete', game: 'm3', title: NAME[p.id], line: LINE[p.id], img: new URL(`assets/muchloved/r/${p.id}_color.webp`, location.href).href, mine: p.made, players: people.size, rank: rank.indexOf(p) + 1, top }); }; }

  const zero = { rx: 0, ry: 0, rz: 0, hx: 0, hy: 0, hz: 0, l: 0, r: 0, al: 0, ar: 0, q: 1, g: 0 };
  const L = { lv: 1, beat: 0, pose: {}, links: [], now: 0, names: true, hang: 0, beams: [] }; let lastBeat = -1;
  function step(dt) {
    now += dt; if (mode === 'loop') { hud('휴대폰으로 인형이 되어 보세요'); return null; }
    if (mode === 'in') { veil = Math.max(0, veil - dt * 1.6); if (veil <= 0) start(); else return dim(); }
    if (mode === 'out') { veil = Math.max(0, veil - dt * 1.2); if (veil <= 0) { mode = 'loop'; veil = 1; links = []; for (const id of ORDER) { A[id].awake = false; tag(id, A[id].p ? A[id].p.nick : ''); } if (people.size) mode = 'in'; return null; } } else veil = Math.min(1, veil + dt * 1.2);
    if (mode === 'live' && !people.size && now - emptyAt > IDLE_BACK) mode = 'out';
    const s = stage(), u = U(), n = people.size, bigK = (s.flat && !s.tall ? 1.2 : 1) * lerp(0.62, 0.5, cl((n - 1) / 6)), fin = doneAt ? ss(0, 1.5, now - doneAt) : 0;
    // 걷기 · 뛰어오르기 · 따라가기
    for (const id of ORDER) { const a = A[id], b = dolls[id].box, sm = SMALL[id] || 1, k = 1 - Math.exp(-dt * 7); let tx = 0, tz = 0;
      if (a.p && a.jump < 0 && !doneAt) { tx = a.p.ix; tz = a.p.iy; const m = Math.hypot(tx, tz); if (m < 0.12) tx = tz = 0; tx *= s.hw * 0.46; tz *= 5; }
      else if (a.boss && !doneAt) { const h = A[a.boss], i = ORDER.indexOf(id), ox = (i % 2 ? 1 : -1) * (1.6 + (i % 3) * 0.7), oz = -1.1 - (i % 3) * 0.8, dx = h.x + ox - a.x, dz = cl(h.z, -9, 0.4) + oz - a.z, d = Math.hypot(dx, dz); if (d > 0.7 && now - a.wakeAt > 0.8) { const v = Math.min(5.5, d * 1.8) / d; tx = dx * v; tz = dz * v; } }
      a.vx += (tx - a.vx) * k; a.vz += (tz - a.vz) * k; a.x += a.vx * dt; a.z += a.vz * dt; const sp = Math.hypot(a.vx, a.vz);
      a.walk += dt * (1.1 + sp * 0.16) * Math.PI * 2 * (sp > 0.3 ? 1 : 0); a.amt += (cl(sp / 3) - a.amt) * k; a.turn += ((sp > 0.5 ? cl(a.vx / 7, -1, 1) * 0.75 : 0) - a.turn) * k;
      const want = u * sm * (a.p ? bigK + 0.02 : a.awake ? bigK * 0.92 : s.flat && !s.tall ? 0.6 : 0.46); a.hgt = a.hgt ? a.hgt + (want - a.hgt) * (1 - Math.exp(-dt * 4)) : want; a.g = Math.max(a.awake ? 0.05 : 0, a.g - dt * 0.8);
      a.hx += ((a.p ? a.p.hx * 0.55 : 0) - a.hx) * k; a.hy += ((a.p ? a.p.hy * 0.9 : 0) - a.hy) * k; if (a.jump >= 0) { const o = a.jump; a.jump += dt; if (o < 2.35 && a.jump >= 2.35) play('land', 0.8); if (a.jump >= LEAP_T) a.jump = -1; } a.y += ((id === 'dino' && !a.awake ? 1 : 0) - a.y) * (1 - Math.exp(-dt * 3)); a.r = b.w / b.h * a.hgt * 0.4;
    }
    // 서로 밀치지 않고 비켜서기 + 안기
    for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) { const a = A[ORDER[i]], b = A[ORDER[j]]; if (a.jump >= 0 || b.jump >= 0 || a.y > 0.4 || b.y > 0.4 || doneAt) continue; const dx = b.x - a.x, dz = (b.z - a.z) * 1.5, d = Math.hypot(dx, dz) || 0.01, m = (a.r + b.r) * 0.86; if (d < m) { const f = (m - d) * Math.min(1, dt * 6) / d, wa = a.awake ? (b.awake ? 0.5 : 1) : 0, wb = b.awake ? 1 - wa : 0; a.x -= dx * f * wa; a.z -= dz * f * wa * 0.5; b.x += dx * f * wb; b.z += dz * f * wb * 0.5; } }
    for (const id of ORDER) { const a = A[id], w = s.hw * (s.flat ? 0.9 : 0.86) - a.r * 0.5, right = s.flat ? w : w * 0.8; a.x = cl(a.x, s.cx - w, s.cx + right); if (id !== 'dino' || a.awake) a.z = cl(a.z, -(s.D - 3.4), 0.9); }
    if (!doneAt && mode === 'live') for (const p of people.values()) { const a = A[p.id]; if (!p.moved) continue; let best = null, bd = 1; const fly = a.jump > 0.55 && a.jump < 2.1; for (const id of ORDER) { const b = A[id]; if (b === a || root(id) === root(a.id)) continue; let d; if (b.y > 0.5) d = fly ? Math.abs(b.x - a.x) / (a.r + b.r + 1.6) : 9; else if (a.jump >= 0 || b.jump >= 0) continue; else d = Math.hypot(b.x - a.x, (b.z - a.z) * 1.4) / ((a.r + b.r) * 1.05 + 0.5); if (d < bd) { bd = d; best = b; } }
      if (best && best === a.near) { a.nearT += dt; if (a.nearT > HUG) { a.near = null; a.nearT = 0; link(a, best); if (doneAt) break; } } else { a.near = best; a.nearT = 0; } }
    // 자세
    L.names = !doneAt; L.now = now; L.links = links; L.hang = Math.max(A.dino.y, fin);
    for (const id of ORDER) { const a = A[id], D = dolls[id], b = D.box, w = Math.sin(a.walk) * a.amt, up = Math.abs(w), br = Math.sin(now * 1.7 + ORDER.indexOf(id)), hug = a.near ? cl(a.nearT / HUG) : 0; let S1 = a.hgt / b.h; const o = { ...zero };
      o.x = a.x; o.z = a.z; o.ry = a.turn; o.rz = D.base + w * 0.07 + br * 0.012; o.l = w * 0.55; o.r = -w * 0.55; o.al = -w * 0.4 - hug * 0.9; o.ar = w * 0.4 - hug * 0.9; o.q = 1 + br * 0.008 - hug * 0.04; o.hx = a.hx; o.hy = a.hy; o.hz = br * 0.035; o.g = a.g * 0.5; let lift = up * a.hgt * 0.035;
      if (!a.awake) { o.hx = 0.34 + Math.sin(now * 0.9 + ORDER.indexOf(id)) * 0.05; o.hz = 0.1; o.q = 0.975 + Math.sin(now * 1.1) * 0.01; } else { const e = now - a.wakeAt; if (e < 0.9 && !a.p) { lift += Math.sin(cl(e / 0.6) * Math.PI) * a.hgt * 0.18; } }
      let y = s.y0 - b.foot * S1 * o.q + lift; if (id === 'dino' && a.y > 0.01) { y = lerp(y, s.y0 + s.h * (s.tall ? 0.6 : 0.68), a.y); o.rz += Math.sin(now * 1.3) * 0.12 * a.y; }
      if (a.jump >= 0) { const j = sample(LEAP, a.jump), big = u * (s.flat && !s.tall ? 0.92 : 0.98) / b.h * lerp(1, sm(id), 0.45); S1 = lerp(S1, big, j.s); y = lerp(y, s.y0 + s.h * (s.tall ? 0.4 : s.flat ? 0.415 : 0.3), j.y); o.z = lerp(a.z, 6.6, j.z); o.x = lerp(a.x, s.cx + (a.x - s.cx) * 0.72 + (s.flat ? 0 : s.hw * 0.12), j.z); o.rx = j.rx; o.hx = j.hx + a.hx * 0.7; o.hy = a.hy * 1.1; o.l = j.l; o.r = j.r; o.al = j.al; o.ar = j.ar; o.q = j.q; o.ry *= 1 - j.s; }
      o.y = y; o.s = S1;
      if (fin > 0) { const f = trackPose(id, 14.3 + Math.min(2.2, (now - doneAt) * 0.2)); if (f) for (const c in o) o[c] = lerp(o[c], f[c], fin); }
      L.pose[id] = o; }
    L.beams = doneAt && fin > 0.7 ? [{ id: 'snow', k: ss(0.7, 1, fin) * (1 - ss(4.6, 5.4, now - doneAt)), t: now }] : ORDER.filter((id) => A[id].jump > 0.5 && A[id].jump < 2.3).map((id) => ({ id, k: ss(0.5, 1.0, A[id].jump) * (1 - ss(1.85, 2.25, A[id].jump)), t: now }));
    // 심장 · 빛 · 위 글
    if (cards && doneAt && now > doneAt + 1.6) { cards(); cards = null; }
    let bt = Math.exp(-(now - beatT) * 4) * Math.min(1, (now - beatT) * 14) * 0.7; if (fin > 0.6) { const c = (now - doneAt) % 1.4, i = Math.floor((now - doneAt) / 1.4); if (i !== lastBeat) { lastBeat = i; play('heart', 1); } for (const b of [0.05, 0.38]) if (c > b) bt = Math.max(bt, Math.exp(-(c - b) * 5) * Math.min(1, (c - b) * 14)); }
    L.beat = Math.max(0, bt); L.lv = veil * (doneAt ? 1 : lerp(0.72, 1, links.length / 8));
    if (doneAt && now > doneAt) hud('닳은 자리마다, 사랑이 머물렀다'); else if (now - msgAt < 2.8) hud(msg); else hud(!A.dino.awake && links.length >= 5 ? '높이 매달린 DINO는 뛰어올라 닿아 보세요' : '금빛 실', !A.dino.awake && links.length >= 5 ? -1 : links.length);
    if (doneAt && now - doneAt > NEXT_AFTER) { if (people.size) { mode = 'next'; start(); veil = 0.15; } else mode = 'out'; }
    return L;
  }
  const sm = (id) => SMALL[id] || 1;
  function dim() { for (const id of ORDER) L.pose[id] = null; L.lv = veil * 0.5; L.beat = 0; L.links = []; L.beams = []; L.hang = 0; return L; }

  /* ---------- 사이니지용 ---------- */
  const KIOSK = P.has('kiosk'); if (KIOSK) document.body.classList.add('kiosk'); $('#fs').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); });
  const keep = () => { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(() => {}); }; document.addEventListener('visibilitychange', keep); keep(); let it = 0; const cur = () => { document.body.classList.remove('still'); clearTimeout(it); it = setTimeout(() => document.body.classList.add('still'), KIOSK ? 800 : 3000); }; addEventListener('mousemove', cur); cur();
  openRoom(); corner();
  return { step, A, people, wait, get links() { return links; }, get code() { return code; }, get mode() { return mode; } };
}
