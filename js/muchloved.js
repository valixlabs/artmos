// c008 MUCH LOVED — 김규진. 닳고 해진 애착 인형을 손끝으로 다시 만나는 전시. (v3, 2026-11-19)
// 세로 스크롤 하나로 이어짐: 0 쥐기 → 1 액자 속 인형(레진 7) → 2 서랍(TOMMY) → 3 소파(레진 3) + 감싸기
//   → 4 은빛 바닥(알루미늄 4) + 잠들기 → 5 나의 인형(남긴 자국) → 6 맺음
// 레진 인형은 도록 사진 한 장으로 만든 앞면 입체(뒷면 없음). 인형마다 '자국 지도'(캔버스, R 손때 · G 해진 곳 · B 눌림)를
// 셰이더가 읽어: 문지르면 손때가 쌓이고, 후~ 불면 해진 곳이 벌어지며 솜이 날리고, 꾹 누르면 눌렸다가 조금 납작하게 남고,
// 흔들면 해진 틈으로 솜이 빠져나옴. 체험 효과는 이 화면에만 생기고 '원래대로'로 언제든 작품 원래 모습.
// 알루미늄은 사진: 만지면 입김처럼 뿌옇게 흐렸다가 다시 맑아짐(닳지 않는 금속).
// 모든 센서에 버튼·끌기 대체. 마이크·카메라는 누른 사람에게만. 문서: docs/exhibitions/c008-muchloved/
import * as THREE from './vendor/three.module.js';
import { sensor, IS_MOBILE, startMic, keepAwake } from './sensors.js?v=15';
import { lang, langSwitcher } from './i18n.js?v=10';
import { t, ARTIST } from './muchloved-i18n.js?v=12';
import { snd } from './muchloved-sound.js?v=3';
import { autoQuality } from './perf.js?v=2';
import { makePhoto } from './muchloved-photo.js?v=1';
import { makeCoach } from './coach.js?v=6';

const $ = (s, el = document) => el.querySelector(s);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IN_FRAME = window !== window.top;
const A = 'assets/muchloved/';
const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ── 작품
const RESIN = 'Resin, Acrylic Paint', ALU = 'Aluminium, Urethane Paint';
const W = {
  snow: ['SNOW', RESIN, '120×75×210'], dino: ['DINO', RESIN, '100×65×200'], floopy: ['FLOOPY', RESIN, '190×120×345'],
  hobby: ['HOBBY', RESIN, '160×130×303'], fufu: ['FU FU', RESIN, '230×140×410'], 'peanut-frame': ['PEANUT', RESIN, '200×54×200'],
  moon: ['MOON', RESIN, '170×150×340'], jake: ['JAKE', RESIN, '210×120×300'], peanut: ['PEANUT', RESIN, '200×54×200'],
  mas: ['MAS', RESIN, '240×160×410'], tommy: ['TOMMY', ALU, '200×125×350'], pin: ['PIN', ALU, '120×65×200'],
  moa: ['MOA', ALU, '70×65×150'], jelly: ['JELLY', ALU, '110×75×200'], bread: ['BREAD', ALU, '150×84×230'],
};
const WALL = ['snow', 'dino', 'floopy', 'hobby', 'fufu', 'peanut-frame', 'moon'];
const SOFA = ['jake', 'peanut', 'mas'];
const FLOOR = ['pin', 'moa', 'jelly', 'bread'];
const ORDER = ['tommy', ...WALL, ...SOFA, ...FLOOR];
// 인형마다 앞세우는 동작 (모든 동작은 어디서나 됨)
// 인형마다 체험 하나씩 (2026-11-19 소유자: 각 인형별로 다른 체험, 하나씩만)
const MODE = { snow: 'rub', dino: 'blow', floopy: 'press', hobby: 'shake', fufu: 'hug', 'peanut-frame': 'tap', moon: 'stretch', jake: 'roll', peanut: 'pull', mas: 'cover' };
// PC·노트북은 휴대폰과 다른 체험(2026-11-25 소유자): 마우스 올리기·휠·잡고 흔들기·둘레 그리기·키보드
const PC = !IS_MOBILE;
const TEXT_PC = {
  rub: [t('마우스를 올려 쓰다듬어 보세요'), t('쓰다듬을수록 손때가 묻어요')],
  blow: [t('스페이스바를 누르고 있어 보세요'), t('후~ 바람에 해진 곳이 벌어지고 솜이 날려요')],
  press: [t('인형 위에서 마우스 휠을 굴려 보세요'), t('굴린 만큼 깊이 눌려요')],
  shake: [t('인형을 잡고 좌우로 세게 흔들어 보세요'), t('해진 틈으로 솜이 빠져나와요')],
  hug: [t('인형 둘레로 마우스를 한 바퀴 그려 보세요'), t('감싸 안으면 심장이 뛰어요')],
  tap: [t('키보드를 톡톡 두드려 보세요'), t('마우스가 가리킨 자리가 반들반들 닳아요')],
  roll: [t('← → 키로 굴려 보세요'), t('소파 위를 구르며 먼지가 일어요')],
  cover: [t('이불을 덮어 주세요'), t('인형을 잡고 위로 끌어 올려요 · 휠을 굴려도 돼요')],
};
const TEXT = {
  rub: [t('문질러 보세요'), t('만질수록 손때가 묻어요')],
  blow: [t('후~ 불어 보세요'), t('해진 곳이 벌어지고 솜이 날려요')],
  press: IS_MOBILE ? [t('폰을 평평하게 눕혀 보세요'), t('눕힌 만큼 인형이 폭 눌려 납작한 자리가 남아요')] : [t('꾹 누르고 있어 보세요'), t('눌린 자리가 납작하게 남아요')],
  shake: [IS_MOBILE ? t('휴대폰을 흔들어 보세요') : t('흔들기를 눌러 보세요'), t('해진 틈으로 솜이 빠져나와요')],
  hug: IS_MOBILE ? [t('폰을 두 손으로 감싸 쥐고 가만히 있어 보세요'), t('가만히 안고 있으면 심장이 뛰어요')] : [t('꾹 누르고 있어 보세요'), t('폭 안기며 심장이 뛰어요')],
  tap: IS_MOBILE ? [t('폰 뒷면을 톡톡 두드려 보세요'), t('두드릴 때마다 인형이 반들반들 닳아요')] : [t('톡톡 두드려 보세요'), t('두드린 자리가 반들반들 닳아요')],
  stretch: [t('잡아당겨 보세요'), t('천이 늘어나요 · 세게 당기면 실밥이 터져요')],
  roll: [IS_MOBILE ? t('휴대폰을 좌우로 기울여 보세요') : t('인형을 좌우로 끌어 보세요'), t('소파 위를 구르며 먼지가 일어요')],
  pull: [t('위로 끌어 꺼내 보세요'), t('쿠션 틈에 끼어 있어요')],
  cover: [t('이불을 덮어 주세요'), t('아래에서 위로 끌어 올려요')],
};
if (PC) Object.assign(TEXT, TEXT_PC);
const BTN = PC ? { blow: t('마이크로 불기') } : { blow: t('후~ 불기'), shake: t('흔들기 (버튼)') };
const MARKS = new Set(['rub', 'blow', 'press', 'shake', 'tap', 'stretch', 'roll']); // 자국이 남는 체험 → '원래대로'
const TOUCH = new Set(['rub', 'press', 'hug', 'tap', 'stretch', 'pull', 'cover', ...(IS_MOBILE ? [] : ['roll', 'shake'])]); // 인형 위 터치로 하는 체험(이때만 스크롤 대신 체험)
// 체험 방법 안내(2026-12-05 소유자: 자연선택처럼 — 인형을 처음 만날 때 반투명 아이콘으로)
const coach = makeCoach();
const CICON = PC
  ? { rub: ['hover'], blow: ['space', 'mic'], press: ['wheel'], shake: ['swipe'], hug: ['circle'], tap: ['key'], stretch: ['drag'], roll: ['arrows', 'drag'], pull: ['up'], cover: ['up', 'wheel'] }
  : { rub: ['rub'], blow: ['blow'], press: ['lay'], shake: ['shake'], hug: ['still'], tap: ['knock'], stretch: ['drag'], roll: ['tilt'], pull: ['up'], cover: ['up'] };
const coachFor = (m) => (CICON[m] || ['tap']).map((k, i) => k + ':' + (i === 0 ? TEXT[m][0] : ''));
function tapAt(d, u, v) { stamp(d, u, v, 7, 'b', 0.36); d.press.x = u; d.press.y = v; d.press.z = 0.3; d.ph.pv = 0; poke(d, u, v, 1); d.n++; d.touched = true; sensor.vibrate(8); snd.fx('knock'); }
// 폰 뒷면 두드리기 → 액자 PEANUT이 두드린 만큼 반들반들(화면을 안 만지니 손가락에 가리지 않음)
sensor.onKnock(() => { if (!IS_MOBILE || !active || active.d.mode !== 'tap') return; const d = active.d; const [u, v] = d.inside[(Math.random() * d.inside.length) | 0] || [0.5, 0.5]; tapAt(d, u, v); });
const tagHTML = (id) => `<b>${W[id][0]}</b><span>${W[id][2]}mm · ${W[id][1]} · 2025</span>`;

// ── 진동 + 화면 박동 (아이폰 웹은 진동이 없어서 가장자리가 박동에 맞춰 밝아짐)
const edge = $('#ml-edge');
function beat(p = [30, 120, 30]) { sensor.vibrate(p); snd.fx('heart', 0.9); if (RM) return; edge.classList.remove('beat'); void edge.offsetWidth; edge.classList.add('beat'); }
const back = $('#ml-back');
const setBack = (c) => { back.style.backgroundColor = c; };

// ── 화면
const dollSec = (id, ch, extra = '') => `
<section class="sc dsec" data-i="${ch}" data-doll="${id}">
  <div class="stk">
    <div class="d-top"><div class="tag show">${tagHTML(id)}${id === 'peanut' ? `<span style="color:#888">${t('액자 작품과 이름이 같아요 · 작가 확인 중')}</span>` : ''}</div></div>
    ${extra}
    <div class="d-bot">
      ${coach.icons(CICON[MODE[id]] || ['tap'])}<p class="d-verb"><b>${TEXT[MODE[id]][0]}</b><span>${TEXT[MODE[id]][1]}</span></p>
      <div class="d-prog" aria-hidden="true"><i></i></div>
      <p class="d-meter" aria-live="polite"></p>
      <div class="chip-row">${BTN[MODE[id]] ? `<button class="chip hold" data-act="${MODE[id]}">${BTN[MODE[id]]}</button>` : ''}${MARKS.has(MODE[id]) ? `<button class="chip ghost" data-act="reset">${t('원래대로')}</button>` : ''}</div>
    </div>
  </div>
</section>`;
const chapter = (ch, n, title, lead) => `<section class="sc chap" data-i="${ch}"><p class="sc-head">${n}</p><h2 class="sc-title">${title}</h2><p class="sc-lead">${lead}</p><p class="scroll-cue">${t('아래로 ↓')}</p></section>`;
const floorSec = (id) => `
<section class="sc fsec" data-i="4" data-floor="${id}">
  <div class="stk">
    <div class="ph"><img src="${A}p/${id}.webp" alt="${W[id][0]}" loading="lazy" draggable="false"><canvas class="fog"></canvas><i class="sheen"></i></div>
    <div class="d-bot"><div class="tag show">${tagHTML(id)}</div><p class="d-verb"><span>${t(IS_MOBILE ? '만져 보거나 기울여 보세요' : '마우스로 쓸어 보세요')} · ${t('금속은 닳지 않아요')}</span></p></div>
  </div>
</section>`;

const main = $('#ml');
main.innerHTML = `
<section class="sc" id="s0" data-i="0">
  <div class="s0-wrap">
    <p class="s0-cap" id="cap"></p>
    <div class="coat" id="coat" role="img" aria-label="${t('아버지의 코트')}"></div>
    <div class="s0-end" id="s0end">
      <h1 class="s0-name"><img src="assets/posters/c008-logo.webp" alt="MUCH LOVED" width="900" height="391"></h1>
      <p class="s0-by">${lang === 'ko' ? '김규진 · KIM GYUZIN' : 'KIM GYUZIN'}</p>
    </div>
    <div class="ring"><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="39"/><circle class="fg" cx="42" cy="42" r="39"/></svg></div>
    <p class="hint" id="h0"></p>
    <div class="under"><button class="btn" id="go1" hidden>${t('들어가기')}</button><button class="s0-skip" id="skip0">${t('건너뛰기')}</button></div>
  </div>
</section>
${chapter(1, t('1 · 액자 속 인형들'), t('많이 사랑받은 것은 닳는다'), PC ? t('인형마다 만나는 방법이 하나씩 달라요. 마우스로 쓰다듬고, 휠로 누르고, 잡고 흔들고, 둘레를 감싸고, 키보드로 두드리고 이름을 써 보세요. ‘원래대로’를 누르면 언제든 작품의 원래 모습으로 돌아가요.') : t('인형마다 만나는 방법이 하나씩 달라요. 문지르고, 불고, 누르고, 흔들고, 껴안고, 두드리고, 잡아당겨 보세요. ‘원래대로’를 누르면 언제든 작품의 원래 모습으로 돌아가요.'))}
${WALL.map((id) => dollSec(id, 1)).join('')}
${chapter(2, t('2 · 서랍'), t('넣어 둔 기억'), t('천천히 내려가면 서랍이 열려요.'))}
<section class="sc tsec" id="s2" data-i="2">
  <div class="stk">
    <div class="drawer" id="drawer"><img src="${A}p/tommy.webp" alt="${t('나무 서랍 안에서 고개를 내민 TOMMY')}" loading="lazy" draggable="false"><div class="front"></div></div>
    <div class="d-bot"><div class="tag" id="d-tag">${tagHTML('tommy')}</div><p class="d-verb" id="h2"><span>${t(IS_MOBILE ? '천천히 내려 보세요 · 휴대폰을 몸 쪽으로 당겨 세워도 열려요' : '천천히 내려 보세요')}</span></p></div>
  </div>
</section>
${chapter(3, t('3 · 소파'), t('생활 속에 숨은 인형'), t('소파에 놓인 인형들이에요. 굴리고, 꺼내고, 불러 보세요.'))}
${SOFA.map((id) => dollSec(id, 3)).join('')}
${chapter(4, t('4 · 은빛 바닥'), t('굳어 버린 시간'), t('금속이 된 인형은 더 이상 닳지 않아요. 만지면 입김처럼 흐려졌다가 다시 맑아져요.'))}
${FLOOR.map(floorSec).join('')}
<section class="sc" id="s4s" data-i="4">
  <div style="text-align:center;margin:auto 0">
    <p class="sc-title">${t('함께 잠들어 볼까요?')}</p>
    <p class="sc-lead" style="margin:10px auto 16px">${t(IS_MOBILE ? '휴대폰을 엎어 두거나, 손바닥을 화면에 얹어 보세요.' : '노트북을 덮어 두거나, 손을 떼고 10초 동안 가만히 있어 보세요.')}</p>
    <button class="btn line" id="sleepbtn">${t('잠들기')}</button>
    <p class="hint" id="h5"></p>
  </div>
</section>
<section class="sc" id="s5" data-i="5">
  <p class="sc-head">${t('5 · 나의 인형')}</p>
  <h2 class="sc-title">${t('당신이 남긴 자국')}</h2>
  <div class="marks" id="marks"></div>
  <div id="gift"></div>
  <h2 class="sc-title" style="margin-top:34px">${t('당신의 인형 이름은<br>무엇이었나요?')}</h2>
  <div class="my">
    <input id="myname" maxlength="12" placeholder="${t('이름 (12자까지)')}" autocomplete="off" enterkeyhint="done">
    <canvas id="tagcv" width="640" height="400"></canvas>
    <button class="btn" id="sew">${t('꾹 눌러 바느질하기')}</button>
    <a class="btn line" id="keep" hidden download="much-loved-tag.png">${t('간직하기')}</a>
    <p class="hint" style="font-size:11px;color:#666">${t('이름은 이 기기에만 저장돼요.')}</p>
  </div>
</section>
<section class="sc" id="s6" data-i="6" style="display:block">
  <p class="end-msg">${t('닳은 자리마다,<br>사랑이 머물렀다.')}</p>
  <div class="note">
    <p>${t('작업은 어린 시절, 아버지가 퇴근길에 몰래 건네주던 작은 장난감에서 시작됩니다. 어른이 되어 다시 마주한 장난감은 도장이 벗겨지고 망가져 있었지만, 작가는 그 흔적 속에서 아련한 슬픔과 따뜻한 향수를 함께 발견했습니다.')}</p>
    <p>${t('동심, 유년 시절의 추억, 그리고 자란 나와 어린 나 사이의 거리. 작가는 한 사람의 기억을 넘어 한 세대가 함께 나눈 추억을 망가진 장난감의 모습으로 담아, 각박한 하루 속에 잊혀 가는 순수함을 다시 불러냅니다.')}</p>
    <p>${t('작가는 그 흔적을 고치지 않습니다. 사라진 자리를 그대로 굳혀, 결핍을 슬픔이 아니라 사랑이 머문 자리로, 상처를 시간이 남긴 문장으로 보여 줍니다.')}</p>
    <p>${t('작품 앞에서 당신만의 어린 시절을 떠올리고, 그때와 달라진 지금의 나를 잠시 돌아보는 시간이 되기를 바랍니다.')}</p>
    <small>${t('작가 노트에서 (요약)')}</small>
  </div>
  <img class="space" src="${A}p/space-wall.webp" alt="${t('액자 벽과 서랍장 설치 전경')}" loading="lazy">
  <img class="space" src="${A}p/space-sofa.webp" alt="${t('소파 설치 전경')}" loading="lazy">
  <img class="space" src="${A}p/space-table.webp" alt="${t('은빛 탁자 설치 전경')}" loading="lazy">
  <div class="grid">${ORDER.map((k) => `<figure><img src="${A}t/${k}.webp" alt="${W[k][0]}" loading="lazy"><figcaption><b>${W[k][0]}</b><br>${W[k][1]}<br>${W[k][2]}mm, 2025</figcaption></figure>`).join('')}</div>
  <div class="bio"><h3>${t('작가')}</h3>${t('BIO')}</div>
  <div class="credit"><h3>${t('크레딧')}</h3>${t('CREDIT')}</div>
  <a class="btn exit ml-exit" href="./">${t('전시 행성 나가기')}</a>
</section>`;

// ── 진행 점(장 단위)
const dots = $('#ml-dots');
dots.innerHTML = '<i></i>'.repeat(7);
const done = new Set();
function mark(i) { done.add(i); [...dots.children].forEach((d, k) => d.classList.toggle('done', done.has(k))); }
const goto = (el) => (typeof el === 'string' ? $(el) : el).scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
let cur = -1;
const secs = [...document.querySelectorAll('.sc')];
const vis = new Map();
const io = new IntersectionObserver((es) => {
  es.forEach((e) => vis.set(e.target, e.intersectionRatio));
  let best = null, br = 0; vis.forEach((r, el) => { if (r > br) { br = r; best = el; } });
  if (!best) return; const i = +best.dataset.i;
  if (i !== cur) { cur = i; if (!sleeping) snd.scene(['intro', 'wall', 'drawer', 'sofa', 'floor', 'end', 'end'][i] || 'wall'); [...dots.children].forEach((d, k) => d.classList.toggle('now', k === i)); store.set('valix-muchloved-step', String(i)); if (i > 0) mark(i - 1); }
}, { threshold: [0, .25, .5, .75, 1] });
secs.forEach((s) => io.observe(s));

// ════════════════ 3D: 인형마다 자국 지도 ════════════════
const cv = $('#ml-gl');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, IS_MOBILE ? 1.75 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// 하얗게 날아가던 것(2026-12-04 소유자: 중간이 터져 보임): 빛을 줄이고 밝은 곳을 부드럽게 눌러 줌(AgX)
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// 휴대폰: 끊기는 기기에서만 해상도를 단계적으로 낮추고, 그래도 느리면 그림자를 끔(js/perf.js)
let furOff = false;
const QQ = IS_MOBILE ? autoQuality(renderer, { max: 1.75, min: 1, onLow: () => { if (!location.hash.includes('furtest')) { furOff = true; furLow(); } renderer.shadowMap.enabled = false; scene.traverse((o) => { const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => { x.needsUpdate = true; }); }); } }) : null;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
camera.position.set(0, 0, 6);
const VH = 2 * 6 * Math.tan(THREE.MathUtils.degToRad(15)); // 화면 높이(월드)
scene.add(new THREE.HemisphereLight(0xffffff, 0x1a1a1a, 0.5));
// 레진 광택이 비칠 전시장(부드러운 조명 판 셋이 있는 어두운 방)을 반사용으로 한 번 만들어 둠
{
  const env = new THREE.Scene(); env.background = new THREE.Color(0x141414);
  const panel = (w, h, x, y, z, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v * 0.94), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  panel(6, 3, 0, 5, 3, 3.2); panel(2, 6, -6, 1, 2, 1.4); panel(2, 6, 6, 0, 1, 0.9); panel(10, 2, 0, -5, 2, 0.12);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.035).texture; pm.dispose();
}
const key = new THREE.DirectionalLight(0xffffff, 0.55); key.position.set(1.2, 1.6, 3); scene.add(key);
// 전시장 조명: 위 앞에서 비추는 스포트라이트 하나가 지금 보이는 인형을 따라가며 액자 안·소파에 그림자를 드리움
const spot = new THREE.SpotLight(0xfff6ea, 13, 0, 0.42, 0.55, 1.6);
spot.castShadow = true; spot.shadow.mapSize.set(IS_MOBILE ? 1024 : 2048, IS_MOBILE ? 1024 : 2048); spot.shadow.bias = -0.0004; spot.shadow.radius = 6;
spot.shadow.camera.near = 1; spot.shadow.camera.far = 14;
scene.add(spot, spot.target);
const loader = new THREE.TextureLoader();
const texCache = new Map();
function tex(u, color) {
  if (!texCache.has(u)) texCache.set(u, new Promise((r) => loader.load(u, (t) => { if (color) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; } r(t); }, undefined, () => r(null))));
  const pr = texCache.get(u); pr.then((t) => { if (!t && texCache.get(u) === pr) texCache.delete(u); }); return pr; // 못 받은 그림은 다음에 다시
}
const DEPTH = 0.36, BACK = 0.3, FRONT_K = 1.25, BACK_K = 1.1, MAX = THREE.MathUtils.degToRad(22), TURN = THREE.MathUtils.degToRad(42);

// 셰이더: 표준 재질에 자국 지도(R 손때 · G 해진 곳 · B 눌림)와 누르는 자리(uPress)를 더함
// 천·솜의 움직임(2026-12-28 소유자: 더 실감나고 실제적으로) — 팔다리·귀는 몸보다 조금 늦게 따라오고(uLag), 잡아당기면 앞뒤가 함께 늘어남
const BODY = `
  uniform vec4 uPull; uniform vec3 uLag; uniform vec2 uDrift; uniform float uAsp;
  vec3 bodyMove(vec2 q, vec3 p) {
    vec2 pd = (q - uPull.xy) * vec2(uAsp, 1.0); float e2 = dot(pd, pd);
    p.xy += uPull.zw * (exp(-e2 / 0.022) * 0.8 + exp(-e2 / 0.16) * 0.28);
    vec2 c = (q - vec2(0.5, 0.45)) * vec2(uAsp, 1.0); float w = smoothstep(0.08, 0.6, length(c)); w *= w * 1.5;
    p.z += (c.y * uLag.x - c.x * uLag.y) * w;
    p.xy += (vec2(-c.y, c.x) * uLag.z + uDrift) * w;
    return p;
  }`;
function bodyUni(sh, d) { sh.uniforms.uPull = { value: d.pull }; sh.uniforms.uLag = { value: d.lag }; sh.uniforms.uDrift = { value: d.drift }; sh.uniforms.uAsp = { value: d.asp }; }
function follow(m, d, key) { // 뒷면·그림자도 앞면과 같이 움직이게
  m.onBeforeCompile = (sh) => { bodyUni(sh, d); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + BODY).replace('#include <displacementmap_vertex>', '#include <displacementmap_vertex>\ntransformed = bodyMove(uv, transformed);'); };
  m.customProgramCacheKey = () => 'body1' + key; return m;
}
function wearMaterial(d) {
  // 레진(2026-12-04 소유자: 더 사실적인 레진 질감): 물감 칠한 레진 위 얇은 투명 코팅 — 바탕은 반무광, 코팅은 은은한 광택
  const m = new THREE.MeshPhysicalMaterial({ map: d.col, normalMap: d.nor, normalScale: new THREE.Vector2(1.15, 1.15), roughness: 0.62, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.28, specularIntensity: 0.45, envMapIntensity: 0.55 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBack = { value: d.bak };
    sh.uniforms.uWear = { value: d.wearTex }; sh.uniforms.uFur = { value: d.fur };
    sh.uniforms.uPress = { value: d.press };
    bodyUni(sh, d);
    sh.uniforms.uGlow = d.glow;
    sh.uniforms.uFresh = { value: d.freshTex };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aMid; uniform sampler2D uWear; uniform vec4 uPress; varying vec2 vWUv; varying float vDent; varying vec4 vSd;' + BODY)
      .replace('#include <displacementmap_vertex>', `#include <displacementmap_vertex>
        vWUv = uv; vSd = vec4(position, normal.z);
        vec3 wv = texture2D(uWear, uv).rgb; float flat_ = wv.b;
        vec2 dd = (uv - uPress.xy) * vec2(uPress.w, 1.0);
        float dent = uPress.z * exp(-dot(dd, dd) / 0.012);
        vDent = dent + flat_ * ${d.mode === 'tap' ? '0.0' : '0.6'};
        // 눌린 만큼 솜이 옆으로 밀려 둘레가 살짝 부풂
        float ring = uPress.z * exp(-(length(dd) - 0.19) * (length(dd) - 0.19) / 0.006);
        float z0 = transformed.z - aMid;
        transformed.z -= smoothstep(0.0, 0.05, z0) * (flat_ * ${d.mode === 'tap' ? '0.015' : '0.16'} + dent * 0.3 - ring * 0.035 - smoothstep(0.35, 0.7, wv.g) * 0.08);
        transformed.z = max(transformed.z, aMid + z0 * 0.25); // 깊이 눌러도 뒷면을 뚫지 않게
        transformed = bodyMove(uv, transformed);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uWear; uniform sampler2D uFur; uniform sampler2D uFresh; uniform float uGlow; uniform vec4 uPress; uniform vec4 uPull; uniform sampler2D uBack; varying vec2 vWUv; varying float vDent; varying vec4 vSd;
        float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
        // 표면 높이: 눌린 자리·둘레 주름·당길 때 팽팽한 주름·비어져 나온 솜결 → 빛이 실제 굴곡대로 받게(그림자를 칠하지 않음)
        float hgt(vec2 q) {
          vec3 w = textureLod(uWear, q, 0.0).rgb; vec2 a = vec2(uPress.w, 1.0), dd = (q - uPress.xy) * a; float r = length(dd), pz = uPress.z;
          float h = -pz * exp(-r * r / 0.012) * 0.1 - w.b * ${d.mode === 'tap' ? '0.006' : '0.07'};
          h += pz * exp(-(r - 0.13) * (r - 0.13) / 0.005) * sin(atan(dd.y, dd.x + 1e-5) * 9.0 + vn(q * 14.0) * 5.0) * 0.007;
          float L = length(uPull.zw); if (L > 0.004) { vec2 dir = uPull.zw / L, e = (q - uPull.xy) * a; float al = dot(e, dir), ac = dot(e, vec2(-dir.y, dir.x));
            h += sin(ac * 110.0 + vn(q * 9.0) * 3.0) * exp(-ac * ac / 0.012) * exp(-al * al / 0.07) * L * 0.05; }
          float f = smoothstep(0.34, 0.6, w.g);
          vec2 k = q * a; k += (vec2(vn(k * 28.0), vn(k * 28.0 + 7.3)) - 0.5) * 0.07; h += f * ((vn(k * 34.0) * 0.9 + vn(k * 95.0) * 0.3) * 0.016 + 0.014) - smoothstep(0.2, 0.34, w.g) * (1.0 - f) * 0.012;
          return h;
        }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        // 옆선: 사진이 늘어나 줄줄이 번지지 않게 뒷면과 같은 천 색으로 이어짐
        float side = 1.0 - smoothstep(0.06, 0.42, vSd.w);
        diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uBack, vWUv).rgb * (0.9 + 0.2 * vn(vSd.zy * 170.0)), side);
        vec3 wr = texture2D(uWear, vWUv).rgb;
        diffuseColor.rgb *= 1.0 - texture2D(uFur, vWUv).r * 0.34; // 털 뿌리 쪽은 그늘
        float n1 = vn(vWUv * 90.0), n2 = vn(vWUv * 23.0);
        // 결 무늬는 해진 자국이 있는 곳에만(만지지 않은 곳에 얼룩이 생기지 않게)
        float tear = min(wr.g, 0.72) + ((n1 - 0.5) * 0.25 + (n2 - 0.5) * 0.2) * smoothstep(0.02, 0.12, wr.g);
        // 손때: 문지른 만큼 어둡고 누렇게, 결을 따라 얼룩지게
        // 때는 솔기·골 같은 어두운 자리에 먼저 끼고, 도드라진 곳은 덜 탐
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        float dirt = clamp(wr.r * (0.7 + n2 * 0.6) * mix(2.5, 1.45, smoothstep(0.05, 0.6, lum)), 0.0, 1.0);
        ${d.mode === 'roll'
          ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.47, 0.43) * (0.7 + 0.5 * vn(vWUv * vec2(260.0, 70.0))), dirt * (0.45 + 0.35 * n1));' // 소파 먼지: 뿌연 회색 보풀
          : 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.36, 0.27, 0.19), dirt * 0.92);'}
        // 해진 곳: 가장자리는 실밥처럼 어둡고, 안쪽은 비어져 나온 솜
        float rim = smoothstep(0.22, 0.34, tear) * (1.0 - smoothstep(0.34, 0.42, tear));
        float fluff = smoothstep(0.36, 0.5, tear);
        diffuseColor.rgb *= 1.0 - rim * 0.45;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.8, 0.765, 0.69) * (0.74 + n2 * 0.22 + n1 * 0.12), fluff);
        // 눌린 자리: 오목하게 그늘
        diffuseColor.rgb *= 1.0 - clamp(vDent, 0.0, 1.0) * 0.42;
        ${d.mode === 'tap' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * 1.34 + 0.03, vec3(1.0)), smoothstep(0.08, 0.45, wr.b));' : ''} // 두드린 자리: 닳아서 밝고 반들반들
        // 다 채우면: 남긴 자국이 금빛으로(닳은 자리 = 사랑받은 자리)
        float gW = clamp(max(dirt, max(rim + fluff * 0.6, clamp(vDent, 0.0, 1.0))) * 1.2, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.8, 0.45) * (0.75 + n1 * 0.35), uGlow * gW * 0.42);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        // 손이 많이 닿은 곳은 기름기로 은은하게, 두드린 곳은 반들반들, 솜·먼지는 빛을 먹음
        roughnessFactor = mix(roughnessFactor, ${d.mode === 'roll' ? '0.98' : '0.42'}, dirt * 0.8);
        roughnessFactor = mix(roughnessFactor, ${d.mode === 'tap' ? '0.14' : '0.4'}, clamp(wr.b * 1.8, 0.0, 1.0));
        roughnessFactor = mix(roughnessFactor, 1.0, fluff);`)
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
        { float fa = texture2D(uFur, vWUv).r; material.clearcoat *= 1.0 - fa * 0.8; material.roughness = mix(material.roughness, max(material.roughness, 0.85), fa); } // 털 있는 곳은 보송하게, 눈·코는 그대로 반짝
`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        normal = normalize(mix(normal, nonPerturbedNormal, side));
        #ifdef USE_NORMALMAP_TANGENTSPACE
        if (abs(uPress.z) > 0.01 || abs(uPull.z) + abs(uPull.w) > 0.004 || wr.b + wr.g > 0.02) {
          const float E = 0.004; float h0 = hgt(vWUv);
          vec3 g3 = tbn[0] * (hgt(vWUv + vec2(E / uPress.w, 0.0)) - h0) / E + tbn[1] * (hgt(vWUv + vec2(0.0, E)) - h0) / E;
          normal = normalize(normal - g3 * (1.0 - side)); clearcoatNormal = normalize(clearcoatNormal - g3 * 0.8);
        }
        #endif
        totalEmissiveRadiance += vec3(1.0, 0.72, 0.36) * uGlow * (gW * 0.32 + 0.08) * (0.6 + 0.4 * n1);
        // 방금 손길이 닿은 자리: 1~2초 따뜻하게 빛남(무엇이 바뀌었는지 바로 보이게)
        float fr = texture2D(uFresh, vWUv).r;
        totalEmissiveRadiance += vec3(1.0, 0.74, 0.46) * fr * 0.22;`);
  };
  m.customProgramCacheKey = () => 'wear16' + (d.mode === 'tap' ? 'p' : d.mode === 'roll' ? 'r' : '');
  return m;
}

// 용수철 물리: 톡 치면 흔들렸다 멎고(rr), 팔다리는 늦게 따라오고(L), 눌린 자리·당긴 자리는 출렁이며 돌아옴
const newPh = () => ({ rr: [0, 0, 0], rv: [0, 0, 0], L: null, Lv: [0, 0, 0, 0, 0], pv: 0, qx: 0, qy: 0, at: 0 });
function kick(d, x, y, z) { if (RM) return; const v = d.ph.rv; v[0] = clamp(v[0] + x, -3.5, 3.5); v[1] = clamp(v[1] + y, -3.5, 3.5); v[2] = clamp(v[2] + z, -3.5, 3.5); }
const poke = (d, u, v, s) => kick(d, (0.5 - v) * 5 * s - 0.35 * s, (u - 0.5) * 7 * s, (0.5 - u) * 2.2 * s); // 닿은 쪽이 뒤로 밀림
function physics(d, sp, y0, now) {
  const P = d.ph, gap = now - P.at; P.at = now; const dt = Math.min(0.05, gap / 1000), n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n;
  const holdP = (press && press.d === d && d.mode === 'press') || (d.wheelAt && now - d.wheelAt < 450) || (d.holdAt && now - d.holdAt < 90), holdQ = press && press.d === d;
  if (holdP) P.pv = 0; if (holdQ) P.qx = P.qy = 0;
  if (RM) { if (!holdP) d.press.z *= 0.9; if (!holdQ) { d.pull.z *= 0.86; d.pull.w *= 0.86; } return; }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) { P.rv[k] += (-62 * P.rr[k] - 4.6 * P.rv[k]) * h; P.rr[k] += P.rv[k] * h; }
    if (!holdP) { P.pv += (-190 * d.press.z - 10 * P.pv) * h; d.press.z += P.pv * h; }
    if (!holdQ) { P.qx += (-260 * d.pull.z - 9 * P.qx) * h; P.qy += (-260 * d.pull.w - 9 * P.qy) * h; d.pull.z += P.qx * h; d.pull.w += P.qy * h; }
  }
  sp.rotation.x += P.rr[0]; sp.rotation.y += P.rr[1]; sp.rotation.z += P.rr[2];
  const T = [sp.rotation.x, sp.rotation.y, sp.rotation.z, sp.position.x, y0];
  if (!P.L || gap > 400) { P.L = T.slice(); P.Lv.fill(0); } // 다시 보일 때는 가만히 있는 데서 시작
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { P.Lv[k] += (118 * (T[k] - P.L[k]) - 6.5 * P.Lv[k]) * h; P.L[k] += P.Lv[k] * h; }
  const q = (k, m, g = 1) => clamp((P.L[k] - T[k]) * g, -m, m);
  d.lag.set(q(0, 0.5, 1.2), q(1, 0.5), q(2, 0.6, 1.3)); d.drift.set(q(3, 0.07, 0.6), q(4, 0.07, 0.35));
}
// 인형 (가까워지면 한 번 만들어 둠, 자국은 페이지를 떠날 때까지 남음)
let photo = null; const PH_OFF = new URLSearchParams(location.search).has('kids'); // 아이들 앱에서는 카메라 선물을 보이지 않음
const dolls = new Map(); // id → doll (만들어진 것)
// 2026-12-18 소유자(끊김·꺼짐): 멀리 지나간 인형은 GPU에서 내리고(그림·모양), 남긴 자국·기록만 KEEP에 둠 → 다시 가까워지면 되살림
const KEEP = new Map(), wantNear = new Set();
const KEEP_F = ['n', 'm', 'note', 'done', 'doneAt', 'found', 'seeds', 'stats', 'hugT', 'rollT', 'cover', 'coverT', 'touched', 'outT'];
const dollOf = (id) => dolls.get(id) || KEEP.get(id);
function dropDoll(id) {
  const d = dolls.get(id); if (!d) return;
  if ((active && active.d === d) || (photo && photo.on && photo.id === id)) return; // 지금 보는 인형·함께 사진 찍는 인형은 그대로
  scene.remove(d.g);
  const keepM = new Set([FR.mat, FR.inner, CUSH]), keepT = new Set([KNIT, BLA, _pool].filter(Boolean));
  d.g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    [].concat(o.material || [], o.customDepthMaterial || []).forEach((m) => {
      if (!m || keepM.has(m)) return;
      for (const k of ['map', 'normalMap', 'displacementMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'roughnessMap']) { const t = m[k]; if (t && !keepT.has(t)) t.dispose(); }
      m.dispose();
    });
  });
  d.g.traverse((o) => FUR.all.delete(o));
  [d.col, d.bak, d.nor, d.bnor, d.fur !== BLANK && d.fur, d.wearTex, d.freshTex].forEach((t) => t && t.dispose());
  for (const u of [...texCache.keys()]) if (u.includes(`m/${id}_`)) texCache.delete(u);
  KEEP.set(id, { ...Object.fromEntries(KEEP_F.map((k) => [k, d[k]])), glow: { value: d.glow.value }, wc: d.wc, id, mode: d.mode });
  dolls.delete(id); making.delete(id);
}
// 그림 올리기·셰이더 준비를 화면에 들어오기 전 쉬는 틈에(들어오는 순간 멈칫하지 않게)
const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 900 }) : setTimeout(f, 60));
function prewarm(d) {
  const ts = [d.col, d.bak, d.nor, d.bnor, d.fur, d.wearTex, d.freshTex]; d.g.traverse((o) => [].concat(o.material || []).forEach((m) => m && m.map && ts.push(m.map)));
  let i = 0; const step = () => { if (!dolls.has(d.id)) return; if (i < ts.length) { try { ts[i] && renderer.initTexture(ts[i]); } catch (e) {} i++; idle(step); return; }
    try { const v = d.g.visible; d.g.visible = true; renderer.compile(scene, camera); d.g.visible = v; } catch (e) {} };
  idle(step);
}
const making = new Map(); // id → Promise
let _th = null;
const thick = () => _th || (_th = fetch(A + 'r/depth.json?v=4').then((r) => r.json()).catch(() => ({})));
function makeDoll(id) {
  if (making.has(id)) return making.get(id);
  const p = (async () => {
    // 한 몸 그물(tools/muchloved-relief/mesh.py) + 휴대폰은 작은 그림
    const SM = IS_MOBILE ? '-m' : '', [col, nor, bak, sk, TH, fur, bnor] = await Promise.all([tex(A + `m/${id}_c${SM}.webp?v=1`, 1), tex(A + `m/${id}_n${SM}.webp?v=1`), tex(A + `m/${id}_b.webp?v=2`, 1), skin(id), thick(), FUR_LEN[id] ? tex(A + `m/${id}_f.webp?v=1`) : null, ['snow', 'dino', 'fufu'].includes(id) ? tex(A + `m/${id}_bn.webp?v=1`) : null]);
    if (!wantNear.has(id)) { making.delete(id); return null; } // 받는 사이 멀어졌으면 만들지 않음
    if (!col || !sk) { making.delete(id); setTimeout(() => wantNear.has(id) && makeDoll(id), 1500); return null; } // 인터넷이 끊겨 못 받았으면 잠시 뒤 다시(예전엔 다시 받지 않아 인형이 끝내 안 떴음)
    const asp = sk.W / sk.H;
    // 인형마다 실제 두께 — 없으면 예전 값
    const th = TH[id] || 0.18, dz = th * FRONT_K, bz = th * BACK_K;
    const wc = document.createElement('canvas'); wc.width = 256; wc.height = Math.round(256 / asp);
    const wx = wc.getContext('2d', { willReadFrequently: true }); wx.fillStyle = '#000'; wx.fillRect(0, 0, wc.width, wc.height);
    const wearTex = new THREE.CanvasTexture(wc);
    const fc = document.createElement('canvas'); fc.width = 128; fc.height = Math.round(128 / asp); const fx = fc.getContext('2d'); fx.fillStyle = '#000'; fx.fillRect(0, 0, fc.width, fc.height);
    const freshTex = new THREE.CanvasTexture(fc);
    // 인형 모양 지도 — 빈 곳 거르기·자국 비율·씨앗
    const mc = { width: sk.mw, height: sk.mh }, grid = sk.mask, inside = [];
    for (let y = 0; y < mc.height; y++) for (let x = 0; x < mc.width; x++) if (grid[y * mc.width + x]) inside.push([(x + 0.5) / mc.width, 1 - (y + 0.5) / mc.height]);
    const isIn = (u, v) => { const x = Math.floor(u * mc.width), y = Math.floor((1 - v) * mc.height); return x >= 0 && y >= 0 && x < mc.width && y < mc.height && grid[y * mc.width + x] === 1; };
    const d = { id, mode: MODE[id], col, bak, nor, fur: fur || BLANK, bnor: bnor || null, asp, dz, bz, wc, wx, wearTex, fc, fx, freshTex, freshT: 0, eng: 0, inside, isIn, press: new THREE.Vector4(0.5, 0.5, 0, asp), pull: new THREE.Vector4(0.5, 0.5, 0, 0), lag: new THREE.Vector3(), drift: new THREE.Vector2(), ph: newPh(), glow: { value: 0 }, done: false, doneAt: 0, seeds: [], stats: { dirt: 0, tear: 0, flat: 0 }, touched: false, rz: 0, rollT: 0, hug: 0, hugT: 0, out: 0, outT: 0, call: 0, n: 0, m: 0, note: '' };
    const mesh = new THREE.Mesh(skinGeo(sk, 0), wearMaterial(d));
    mesh.castShadow = true;
    mesh.customDepthMaterial = follow(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), d, 'fd');
    const back = new THREE.Mesh(skinGeo(sk, 1), backMat(bak, d)); back.castShadow = true; back.customDepthMaterial = mesh.customDepthMaterial;
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(asp, 1), back.material); hit.visible = false; // 인형 둘레까지 넉넉히 잡는 보이지 않는 판
    const spin = new THREE.Group(); spin.add(mesh, back, hit); if (fur && !furOff) spin.add(furShell(sk, 0, d), furShell(sk, 1, d));
    const g = new THREE.Group(); g.add(spin); g.visible = false; scene.add(g);
    const box = SOFA.includes(id) ? sofaCatcher(asp, MODE[id] === 'pull') : frameBox(asp);
    g.add(box);
    Object.assign(d, { mesh, back, hit, spin, box, g, w: asp, h: 1 });
    if (d.mode === 'cover') { d.cover = 0; d.coverT = 0; d.blanket = makeBlanket(asp); g.add(d.blanket); }
    // 예전에 내려 둔 인형이면 남긴 자국·기록을 그대로 되살림
    const old = KEEP.get(id);
    if (old) { for (const k of KEEP_F) if (k in old) d[k] = old[k]; d.glow.value = old.glow.value; wx.drawImage(old.wc, 0, 0, wc.width, wc.height); wearTex.needsUpdate = true; KEEP.delete(id); }
    dolls.set(id, d);
    prewarm(d);
    return d;
  })();
  making.set(id, p); return p;
}

// 이불(2026-12-04 소유자: '이름 부르기'가 애매함 → MAS는 이불 덮어 주기): 도톰한 니트 담요가 아래에서 올라와 인형을 덮음
function knitTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#b99a86'; x.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) for (let k = 0; k < 16; k++) { // 니트 코: V자 고리
    const cx = k * 16 + 8, cy = r * 16 + 8, l = 0.9 + Math.random() * 0.12;
    x.fillStyle = `rgba(${Math.round(214 * l)},${Math.round(186 * l)},${Math.round(166 * l)},0.95)`;
    x.beginPath(); x.ellipse(cx - 3.5, cy, 4, 7, -0.5, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(cx + 3.5, cy, 4, 7, 0.5, 0, Math.PI * 2); x.fill();
  }
  x.fillStyle = 'rgba(120,70,60,0.35)'; for (let y = 40; y < 256; y += 96) x.fillRect(0, y, 256, 10); // 줄무늬 두 줄
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 4; return t;
}
let KNIT = null;
let BLA = null;
function blanketAlpha() { // 둥근 모서리 + 위 가장자리 술 장식
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fff';
  x.beginPath(); x.roundRect(6, 14, 244, 236, 26); x.fill();
  for (let k = 12; k < 244; k += 9) x.fillRect(k, 4, 3, 14); // 술
  return new THREE.CanvasTexture(c);
}
function makeBlanket(asp) {
  KNIT = KNIT || knitTex(); BLA = BLA || blanketAlpha();
  const W = asp * 1.3 + 0.12, H = 0.95, geo = new THREE.PlaneGeometry(W, H, 26, 24);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ map: KNIT, alphaMap: BLA, alphaTest: 0.5, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xf3e2d6), sheenRoughness: 0.6, side: THREE.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true; m.userData = { W, H, base: geo.attributes.position.array.slice() }; m.visible = false;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: BLA, alphaTest: 0.5 });
  return m;
}
function blanketStep(d, now) { // 인형 몸을 감싸듯 휘고, 위 가장자리는 살짝 말리고, 천이 숨 쉬듯 출렁임
  const b = d.blanket; if (!b) return; const c = d.cover; b.visible = c > 0.01;
  const u = b.userData, top = -0.58 + c * 0.86, pos = b.geometry.attributes.position, a = u.base, t = now / 1000, hw = u.W / 2;
  b.position.set(0, top - u.H / 2, 0.12 + (d.dz || 0.3) * 0.7);
  for (let i = 0; i < pos.count; i++) {
    const x = a[i * 3], y = a[i * 3 + 1], fromTop = (u.H / 2 - y) / u.H, nx = x / hw;
    const hugZ = (d.dz || 0.3) * 0.6 * Math.max(0, 1 - nx * nx * 1.15); // 몸 위로 불룩
    const curl = Math.exp(-fromTop * 10) * 0.07, fold = Math.sin(x * 9 + y * 4) * 0.012 + Math.sin(x * 3 - t * 0.8) * 0.01 * (d.slept ? 1.8 : 1);
    pos.setZ(i, hugZ - nx * nx * 0.12 - curl + fold);
    pos.setY(i, y - curl * 0.5 - Math.max(0, fromTop - 0.75) * nx * nx * 0.2);
  }
  pos.needsUpdate = true; b.geometry.computeVertexNormals();
}
// 한 몸 그물(2026-12-28 소유자: 봉제가 찢어져 보임): 앞면·뒷면이 테두리 점을 똑같이 써서 어느 각도에서도 갈라지지 않음
const skins = new Map();
function skin(id) {
  if (!skins.has(id)) skins.set(id, fetch(A + `m/${id}.bin?v=2`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => {
    const [nv, nt, mw, mh, W, H] = new Uint32Array(b, 0, 6); let o = 24; const P = new Uint16Array(b, o, nv * 2); o += nv * 4; const Z = new Int16Array(b, o, nv * 3); o += nv * 6; const T = new Uint16Array(b, o, nt * 3); o += nt * 6;
    const nA = new Int8Array(b, o, nv * 3); o += nv * 3; const nB = new Int8Array(b, o, nv * 3); o += nv * 3; return { nv, nt, mw, mh, W, H, P, Z, T, nA, nB, mask: new Uint8Array(b, o, mw * mh) };
  }).catch(() => { skins.delete(id); return null; }));
  return skins.get(id);
}
function skinGeo(k, back) { // Z: 앞 깊이·뒤 깊이·몸 가운데 깊이(실물 옆모습대로 휜 등) — 키 1에 대한 실제 값
  const pos = new Float32Array(k.nv * 3), uv = new Float32Array(k.nv * 2), nor = new Float32Array(k.nv * 3), mid = new Float32Array(k.nv), src = back ? k.nB : k.nA, asp = k.W / k.H;
  for (let i = 0; i < k.nv; i++) { const u = k.P[i * 2] / 65535, v = k.P[i * 2 + 1] / 65535; uv[i * 2] = u; uv[i * 2 + 1] = v; pos[i * 3] = (u - 0.5) * asp; pos[i * 3 + 1] = v - 0.5; pos[i * 3 + 2] = k.Z[i * 3 + (back ? 1 : 0)] / 65535; mid[i] = k.Z[i * 3 + 2] / 65535; for (let a = 0; a < 3; a++) nor[i * 3 + a] = src[i * 3 + a] / 127; }
  let idx = k.T; if (back) { idx = new Uint16Array(k.T.length); for (let i = 0; i < idx.length; i += 3) { idx[i] = k.T[i]; idx[i + 1] = k.T[i + 2]; idx[i + 2] = k.T[i + 1]; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aMid', new THREE.BufferAttribute(mid, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}
// 털(2026-12-30 소유자: 실제 인형의 질감, 털이 살아 있게) — 겉면을 조금씩 띄운 얇은 겹마다 털 한 올씩만 남겨 그림. 눈·코·옷은 털 지도(_f)에서 0
// 문지른 자리는 털이 눌리고 닳아 짧아짐, 흔들리면 털끝이 늦게 따라옴
const FUR_LEN = { snow: 0.008, dino: 0.006, floopy: 0.013, fufu: 0.011, mas: 0.012, jake: 0.008, 'peanut-frame': 0.009, peanut: 0.01 };
const FUR = { n: IS_MOBILE ? 9 : 16, all: new Set() };
const BLANK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); BLANK.needsUpdate = true;
function furShell(sk, back, d) {
  const g0 = skinGeo(sk, back), g = new THREE.InstancedBufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]);
  const NM = FUR.n, L = new Float32Array(NM); for (let i = 0; i < NM; i++) L[i] = (i + 1) / NM; g.setAttribute('aLay', new THREE.InstancedBufferAttribute(L, 1)); g.instanceCount = NM;
  const m = new THREE.MeshLambertMaterial({ map: back ? d.bak : d.col });
  m.onBeforeCompile = (sh) => {
    bodyUni(sh, d); Object.assign(sh.uniforms, { uFur: { value: d.fur }, uBack: { value: d.bak }, uWear: { value: d.wearTex || BLANK }, uFresh: { value: d.freshTex || BLANK }, uPress: { value: d.press }, uGlow: d.glow, uLen: { value: FUR_LEN[d.id] } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute float aMid; attribute float aLay; uniform sampler2D uWear; uniform vec4 uPress; uniform float uLen; varying vec2 vFU; varying vec3 vFP; varying vec3 vFN; varying float vLay;` + BODY)
      .replace('#include <displacementmap_vertex>', `
        vFU = uv; vFP = position; vFN = normal; vLay = aLay;
        ${back ? '' : `vec3 wv = texture2D(uWear, uv).rgb; vec2 dd = (uv - uPress.xy) * vec2(uPress.w, 1.0); float z0 = transformed.z - aMid;
        transformed.z -= smoothstep(0.0, 0.05, z0) * (wv.b * ${d.mode === 'tap' ? '0.015' : '0.16'} + uPress.z * exp(-dot(dd, dd) / 0.012) * 0.3); transformed.z = max(transformed.z, aMid + z0 * 0.25);`}
        transformed = bodyMove(uv, transformed);
        float fl = uLen * aLay; transformed += normal * fl; transformed.y -= fl * aLay * 0.75;
        transformed.xy += (uDrift * 2.0 + vec2(uLag.y, uLag.x) * 1.4) * fl * aLay;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        uniform sampler2D uFur; uniform sampler2D uBack; uniform sampler2D uWear; uniform sampler2D uFresh; uniform float uGlow; varying vec2 vFU; varying vec3 vFP; varying vec3 vFN; varying float vLay;
        float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
        float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `
        vec3 an = abs(vFN); vec2 q = an.z > 0.55 ? vFP.xy : (an.x > an.y ? vFP.zy : vFP.xz); q += 3.0;
        float cl = vn(q * 26.0), len = texture2D(uFur, vFU).r * (0.55 + 0.45 * cl);
        vec3 wr = ${back ? 'vec3(0.0)' : 'texture2D(uWear, vFU).rgb'}; len *= 1.0 - clamp(wr.r * 0.75 + wr.g * 2.2 + wr.b * 1.6, 0.0, 0.92);
        // 털 다발은 자리마다 조금씩 다른 쪽으로 누움
        vec2 c = q * vec2(270.0, 125.0); c.x += (vn(q * 17.0) - 0.5) * 9.0 + vLay * (cl - 0.5) * 1.6;
        vec2 id = floor(c), f = fract(c) - 0.5; float h = 0.35 + 0.65 * h21(id + 7.0), l = vLay / max(len * h, 1e-3);
        f.x += (h21(id) - 0.5) * 0.4; if (l > 1.0 || abs(f.x) > 0.5 * (1.05 - l * 0.85) || abs(f.y) > 0.62 - l * 0.2) discard;
        float side = 1.0 - smoothstep(0.06, 0.42, abs(vFN.z)); vec3 col = ${back ? 'texture2D(uBack, vFU).rgb' : 'mix(texture2D(map, vFU).rgb, texture2D(uBack, vFU).rgb, side)'};
        col *= mix(0.7, 1.08, vLay) * (0.9 + 0.2 * h21(id + 3.0)); col = mix(col, col * vec3(0.36, 0.27, 0.19), clamp(wr.r * 1.5, 0.0, 0.92));
        float far = clamp(fwidth(c.x) * 1.1 - 0.35, 0.0, 1.0); diffuseColor.rgb *= mix(col, col / mix(0.7, 1.08, vLay) * 0.86, far * 0.8);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${back ? '' : 'totalEmissiveRadiance += vec3(1.0, 0.74, 0.46) * texture2D(uFresh, vFU).r * 0.22;'}
        totalEmissiveRadiance *= diffuseColor.rgb * 1.6; totalEmissiveRadiance += vec3(1.0, 0.72, 0.36) * uGlow * clamp(wr.r + wr.b, 0.0, 1.0) * 0.3;`);
  };
  m.customProgramCacheKey = () => 'fur3' + (back ? 'b' : 'f') + (d.mode === 'tap' ? 'p' : '');
  const o = new THREE.Mesh(g, m); o.raycast = () => {}; o.frustumCulled = false; FUR.all.add(o); return o;
}
function furLow() { FUR.n = Math.min(FUR.n, 5); FUR.all.forEach((o) => { if (o.parent) o.geometry.instanceCount = Math.min(o.geometry.instanceCount, 0); }); } // 느린 기기: 털을 끄고 매끈하게

function backMat(bak, d) {
  const m = new THREE.MeshPhysicalMaterial({ map: bak, roughness: 0.62, clearcoat: 0.55, clearcoatRoughness: 0.28, specularIntensity: 0.45, envMapIntensity: 0.55 });
  if (d && d.bnor) { m.normalMap = d.bnor; m.normalScale.set(1.3, 1.3); } if (d && d.fur && d.fur !== BLANK) { m.clearcoat = 0.12; m.roughness = 0.82; }
  const hasF = !!(d && d.fur && d.fur !== BLANK);
  if (d) follow(m, d, 'b'); const f0 = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { if (d) f0(sh, r); if (hasF) sh.uniforms.uFurB = { value: d.fur };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvLP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D uFurB; varying vec3 vLP; float h21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= 0.9 + 0.1 * vn(vLP.zy * 170.0) + 0.1 * vn(vLP.xy * 170.0);' + (hasF ? '\ndiffuseColor.rgb *= 1.0 - texture2D(uFurB, vMapUv).r * 0.34;' : '')); };
  m.customProgramCacheKey = () => 'back4' + (d ? 'd' : '') + (hasF ? 'f' : ''); return m;
}
// 액자 상자: 깊은 나무 틀 + 안쪽 판(그림자가 드리움). 인형 크기 1을 기준으로
const FR = { mat: new THREE.MeshStandardMaterial({ color: 0xe9e6e0, roughness: 0.7 }), inner: new THREE.MeshStandardMaterial({ color: 0x3a3936, roughness: 1 }) };
const frameW = (asp) => asp * 1.22 + 0.16;
function frameBox(asp) {
  const g = new THREE.Group(), W2 = frameW(asp), H2 = 1.3, D = 0.62, t = 0.06, zb = -0.42;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(W2, H2), FR.inner); panel.position.z = zb; panel.receiveShadow = true; g.add(panel);
  const bar = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), FR.mat); b.position.set(x, y, z); b.castShadow = true; b.receiveShadow = true; g.add(b); };
  const zc = zb + D / 2;
  bar(W2 + 2 * t, t, D, 0, H2 / 2 + t / 2, zc); bar(W2 + 2 * t, t, D, 0, -H2 / 2 - t / 2, zc);
  bar(t, H2, D, -W2 / 2 - t / 2, 0, zc); bar(t, H2, D, W2 / 2 + t / 2, 0, zc);
  // 안쪽 판 위 조명 웅덩이(전시장 핀 조명 느낌)
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(W2, H2), new THREE.MeshBasicMaterial({ map: poolTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 }));
  pool.position.z = zb + 0.002; g.add(pool);
  g.userData.zb = zb;
  return g;
}
let _pool = null;
function poolTex() {
  if (_pool) return _pool; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 46, 4, 64, 60, 76); gr.addColorStop(0, 'rgba(255,248,236,.55)'); gr.addColorStop(1, 'rgba(255,248,236,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  return (_pool = new THREE.CanvasTexture(c));
}
// 소파 인형: 천 쿠션 두 개(등받이·앉는 자리) 위에 놓임 — 그림자가 쿠션 굴곡을 따라 드리움
const CUSH = new THREE.MeshStandardMaterial({ color: 0x5e5b57, roughness: 1 });
function pillow(w, h, d) {
  // 둥근 상자(모서리가 부푼 쿠션): 구를 늘리고 가운데를 평평하게
  const g = new THREE.SphereGeometry(1, 48, 32), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const k = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.45); x = k(x); y = k(y); z = Math.sign(z) * Math.pow(Math.abs(z), 0.8);
    P.setXYZ(i, x * w / 2, y * h / 2, z * d / 2);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, CUSH); m.receiveShadow = true; m.castShadow = true; return m;
}
function sofaCatcher(asp, front) {
  // 휴대폰은 소파를 좁게 해서 팔걸이까지 화면 안에 다 들어오게(2026-11-25 소유자: 모바일에서 소파가 잘 안 보임)
  const g = new THREE.Group(), W2 = IS_MOBILE ? Math.max(asp * 1.05 + 0.25, 1.1) : Math.max(asp * 1.7 + 0.6, 1.6);
  const backC = pillow(W2, 1.25, 0.42); backC.position.set(0, 0.12, -0.62); backC.rotation.x = -0.12; g.add(backC);
  const seat = pillow(W2 * 1.05, 0.34, 1.1); seat.position.set(0, -0.62, -0.05); g.add(seat);
  for (const sx of [-1, 1]) { const aw = IS_MOBILE ? 0.26 : 0.34, a = pillow(aw, 0.92, 1.2); a.position.set(sx * (W2 / 2 + aw * 0.35), -0.34, -0.08); g.add(a); } // 팔걸이
  g.userData.w = W2 + (IS_MOBILE ? 0.44 : 0.6);
  if (front) { const f = pillow(W2 * 1.1, 0.78, 0.55); f.position.set(0, -0.42, 0.42); f.rotation.x = 0.1; g.add(f); } // 쿠션 틈(꺼내기)
  g.userData.zb = -0.45; return g;
}

// 자국 그리기 (캔버스에 채널별로 더함)
function stamp(d, u, v, r, ch, a) {
  const x = u * d.wc.width, y = (1 - v) * d.wc.height, c = d.wx;
  c.globalCompositeOperation = 'lighter';
  const col = ch === 'r' ? '255,0,0' : ch === 'g' ? '0,255,0' : '0,0,255';
  const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill();
  d.wearTex.needsUpdate = true; d.touched = true; d.dirty = true;
  if (ch === 'g') d.freshT = performance.now(); else glowAt(d, u, v, r); // 솜은 그 자체로 잘 보임
}
// 방금 닿은 자리를 빛으로(2026-12-18 소유자: 체험이 뚜렷하게 티가 안 남) — 자국이 은은해도 어디가 바뀌는지 바로 보이게
function glowAt(d, u, v, r, a = 0.55) {
  if (!d.fx) return; const s = d.fc.width / d.wc.width, x = u * d.fc.width, y = (1 - v) * d.fc.height, R = Math.max(6, r * s * 1.6);
  const c = d.fx; c.globalCompositeOperation = 'lighter';
  const gr = c.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = gr; c.beginPath(); c.arc(x, y, R, 0, 6.3); c.fill(); c.globalCompositeOperation = 'source-over';
  d.freshTex.needsUpdate = true; d.freshT = performance.now();
}
function fadeFresh(d, now, dt = 16) {
  if (!d.fx || now - d.freshT > 2600) return;
  d.fx.fillStyle = now - d.freshT > 2200 ? '#000' : `rgba(0,0,0,${(1 - Math.pow(0.925, dt / 16)).toFixed(3)})`; d.fx.fillRect(0, 0, d.fc.width, d.fc.height); d.freshTex.needsUpdate = true;
}
function resetDoll(d) { Object.assign(d, { n: 0, m: 0, note: '', rollT: 0, hugT: 0, done: false, doneAt: 0, found: false, outT: 0 }); d.glow.value = 0; undone(d); d.wx.globalCompositeOperation = 'source-over'; d.wx.fillStyle = '#000'; d.wx.fillRect(0, 0, d.wc.width, d.wc.height); d.wearTex.needsUpdate = true; d.seeds = []; d.dirty = true; d.stats = { dirt: 0, tear: 0, flat: 0 }; }
function measure(d) {
  const px = d.wx.getImageData(0, 0, d.wc.width, d.wc.height).data, W2 = d.wc.width, H2 = d.wc.height; let n = 0, r = 0, g = 0, b = 0;
  for (const [u, v] of d.inside) { const i = (Math.min(H2 - 1, Math.floor((1 - v) * H2)) * W2 + Math.min(W2 - 1, Math.floor(u * W2))) * 4; n++; if (px[i] > 70) r++; if (px[i + 1] > 110) g++; if (px[i + 2] > 25) b++; }
  d.stats = { dirt: Math.round(r / n * 100), tear: Math.round(g / n * 100), flat: Math.round(b / n * 100) }; d.dirty = false;
}

// 해진 곳 씨앗: 손때가 많은 곳부터(없으면 아무 데나)
function seedsOf(d) {
  if (d.seeds.length) return d.seeds;
  const px = d.wx.getImageData(0, 0, d.wc.width, d.wc.height).data; const cand = [];
  for (let k = 0; k < 60; k++) { const [u, v] = d.inside[(Math.random() * d.inside.length) | 0]; const i = (Math.min(d.wc.height - 1, Math.floor((1 - v) * d.wc.height)) * d.wc.width + Math.floor(u * d.wc.width)) * 4; cand.push([u, v, px[i] + Math.random() * 60]); }
  cand.sort((a, b) => b[2] - a[2]);
  d.seeds = cand.slice(0, 3).map(([u, v]) => ({ u, v, a: Math.random() * 6.28 }));
  return d.seeds;
}
let lastRip = 0;
function tearStep(d, power) {
  if (d.stats.tear > 30) { seedsOf(d).forEach((s) => Math.random() < 0.3 && puff(d, s.u, s.v, 1)); return; } // 인형이 남아 있게 30%까지만
  seedsOf(d).forEach((s) => {
    s.a += (Math.random() - 0.5) * 0.9; const step = 0.012 * power;
    const nu = s.u + Math.cos(s.a) * step / d.asp, nv = s.v + Math.sin(s.a) * step;
    if (d.isIn(nu, nv)) { s.u = nu; s.v = nv; } else s.a += Math.PI * 0.7;
    stamp(d, s.u, s.v, 7 + Math.random() * 8 * power, 'g', 0.5);
    if (Math.random() < 0.45) { puff(d, s.u, s.v, 1); if (Math.random() < 0.3) snd.fx('fluff'); }
    const nw = performance.now(); if (nw - lastRip > 170) { lastRip = nw; snd.fx('rip', 0.5 + power * 0.5); }
  });
}

// 솜 입자(2026-12-28: 동그란 점 → 실제 솜뭉치) — 가는 섬유가 엉킨 네 모양, 저마다 크기·방향, 공기를 타고 흔들리며 떨어져 바닥에 쌓임
const PN = 360, pPos = new Float32Array(PN * 3), pLook = new Float32Array(PN * 4), pVel = [], pLife = new Float32Array(PN), pFloor = new Float32Array(PN);
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aL', new THREE.BufferAttribute(pLook, 4));
const tuftCv = document.createElement('canvas'); tuftCv.width = tuftCv.height = 128;
{ const c = tuftCv.getContext('2d'); c.lineCap = 'round';
  for (let q = 0; q < 4; q++) { const ox = (q % 2) * 64 + 32, oy = (q >> 1) * 64 + 32;
    for (let b = 0; b < 5; b++) { const x = ox + (Math.random() - 0.5) * 18, y = oy + (Math.random() - 0.5) * 16, r = 7 + Math.random() * 7, g = c.createRadialGradient(x - 2, y - 3, 0, x, y, r); g.addColorStop(0, 'rgba(255,253,247,.75)'); g.addColorStop(0.6, 'rgba(226,220,208,.4)'); g.addColorStop(1, 'rgba(200,192,178,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.28, r0 = Math.random() * 9, r1 = 9 + Math.random() * 17, b = a + (Math.random() - 0.5) * 2.4, l = 200 + Math.random() * 55 | 0; c.strokeStyle = `rgba(${l},${l - 3},${l - 12},${0.22 + Math.random() * 0.4})`; c.lineWidth = 0.4 + Math.random() * 0.7;
      c.beginPath(); c.moveTo(ox + Math.cos(a) * r0, oy + Math.sin(a) * r0); c.quadraticCurveTo(ox + Math.cos(a) * r1, oy + Math.sin(a) * r1, ox + Math.cos(b) * r1 * 0.8, oy + Math.sin(b) * r1 * 0.8); c.stroke(); } } }
const pMat = new THREE.PointsMaterial({ size: 0.13, color: 0xe6e1d8, map: new THREE.CanvasTexture(tuftCv), transparent: true, depthWrite: false });
pMat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aL; varying vec3 vL;').replace('gl_PointSize = size;', 'gl_PointSize = size * aL.x; vL = aL.yzw;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL;')
    .replace('#include <map_particle_fragment>', `vec2 pc = gl_PointCoord - 0.5; float cs = cos(vL.x), sn = sin(vL.x); pc = clamp(mat2(cs, sn, -sn, cs) * pc + 0.5, 0.02, 0.98);
      diffuseColor *= texture2D(map, (pc + vec2(mod(vL.y, 2.0), floor(vL.y / 2.0))) * 0.5); diffuseColor.a *= vL.z;`);
};
const pts = new THREE.Points(pGeo, pMat);
pts.frustumCulled = false; scene.add(pts);
for (let i = 0; i < PN; i++) { pVel.push(new THREE.Vector3()); pPos[i * 3 + 2] = -99; }
let pi = 0, gust = 0, pLastY = null, pLastT = 0;
const tmpV = new THREE.Vector3();
function puff(d, u, v, n, fall = false) {
  const sc = d.g.scale.y;
  for (let k = 0; k < n; k++) {
    tmpV.set((u - 0.5) * d.w, (v - 0.5) * d.h, d.dz * 0.75); d.mesh.localToWorld(tmpV);
    pPos[pi * 3] = tmpV.x; pPos[pi * 3 + 1] = tmpV.y; pPos[pi * 3 + 2] = tmpV.z;
    pVel[pi].set((Math.random() - 0.5) * 0.9, fall ? Math.random() * 0.3 : 0.4 + Math.random() * 0.7, 0.35 + Math.random() * 0.6).multiplyScalar(sc);
    pLook[pi * 4] = 0.35 + Math.pow(Math.random(), 2) * 1.1; pLook[pi * 4 + 1] = Math.random() * 6.28; pLook[pi * 4 + 2] = (Math.random() * 4) | 0; pLook[pi * 4 + 3] = 1;
    pFloor[pi] = (SOFA.includes(d.id) ? -0.47 : -0.53) + Math.random() * 0.05; pLife[pi] = 7 + Math.random() * 3; pi = (pi + 1) % PN;
  }
}
function puffTick() {
  const now = performance.now(), dt = Math.min(0.05, (now - pLastT) / 1000); pLastT = now;
  const d = active && active.d, gy = d ? d.g.position.y : null, sc = d ? d.g.scale.y : 1, sh = gy != null && pLastY != null ? gy - pLastY : 0; pLastY = gy;
  gust *= Math.pow(0.2, dt); motes(dt, sc);
  let any = false;
  for (let i = 0; i < PN; i++) {
    if (pLife[i] <= 0) continue; any = true; pLife[i] -= dt; const V = pVel[i]; pPos[i * 3 + 1] += sh; // 화면을 내리면 인형과 함께
    const fl = d ? gy + pFloor[i] * sc : -99;
    if (pPos[i * 3 + 1] > fl) { // 가벼워서 금세 느려지고, 살랑이며 내려옴
      const drag = Math.pow(0.09, dt), w = now / 1000 * (1.3 + (i % 7) * 0.23) + i;
      V.multiplyScalar(drag); V.y -= 0.62 * sc * dt * (0.7 + pLook[i * 4] * 0.5); V.x += Math.sin(w) * 0.5 * sc * dt; V.z += (Math.cos(w * 0.8) * 0.2 - gust * 1.2) * sc * dt;
      pPos[i * 3] += V.x * dt; pPos[i * 3 + 1] = Math.max(fl, pPos[i * 3 + 1] + V.y * dt); pPos[i * 3 + 2] += V.z * dt; pLook[i * 4 + 1] += Math.sin(w) * dt * 1.4;
    }
    pLook[i * 4 + 3] = Math.min(1, pLife[i] / 1.5);
    if (pLife[i] <= 0) pPos[i * 3 + 2] = -99;
  }
  if (any) { pGeo.attributes.position.needsUpdate = true; pGeo.attributes.aL.needsUpdate = true; }
}
// 조명 속을 떠다니는 먼지: 불거나 흔들면 휘돎
const MN = 60, mPos = new Float32Array(MN * 3), mV = new Float32Array(MN * 3), mGeo = new THREE.BufferGeometry(); mGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
const moteCv = document.createElement('canvas'); moteCv.width = moteCv.height = 16; { const c = moteCv.getContext('2d'), g = c.createRadialGradient(8, 8, 0, 8, 8, 8); g.addColorStop(0, 'rgba(255,250,238,1)'); g.addColorStop(1, 'rgba(255,250,238,0)'); c.fillStyle = g; c.fillRect(0, 0, 16, 16); }
const mPts = new THREE.Points(mGeo, new THREE.PointsMaterial({ size: 0.022, map: new THREE.CanvasTexture(moteCv), transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })); mPts.frustumCulled = false; scene.add(mPts);
for (let i = 0; i < MN; i++) { mPos[i * 3] = (Math.random() - 0.5) * 2; mPos[i * 3 + 1] = (Math.random() - 0.5) * 2; mPos[i * 3 + 2] = Math.random(); }
function motes(dt, sc) {
  mPts.visible = !RM && !!active; if (!mPts.visible) return;
  mPts.scale.setScalar(sc); mPts.position.copy(active.d.g.position); const t = performance.now() / 1000;
  for (let i = 0; i < MN; i++) { const j = i * 3, k = 0.012 + gust * 0.5;
    mV[j] += (Math.sin(t * 0.4 + i * 1.7 + mPos[j + 1] * 4) * k - mV[j]) * dt * 2; mV[j + 1] += (Math.cos(t * 0.3 + i * 2.3 + mPos[j] * 4) * k - 0.006 - mV[j + 1]) * dt * 2;
    mPos[j] += mV[j] * dt; mPos[j + 1] += mV[j + 1] * dt; for (let a = 0; a < 2; a++) { if (mPos[j + a] > 1) mPos[j + a] = -1; if (mPos[j + a] < -1) mPos[j + a] = 1; } }
  mGeo.attributes.position.needsUpdate = true;
}

// 금빛 가루(다 채웠을 때)
const GN = 220, gPos = new Float32Array(GN * 3), gVel = [], gLife = new Float32Array(GN);
const gGeo = new THREE.BufferGeometry(); gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
const goldCv = document.createElement('canvas'); goldCv.width = goldCv.height = 32; { const c = goldCv.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,246,214,1)'); g.addColorStop(0.35, 'rgba(255,205,120,.75)'); g.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
const gPts = new THREE.Points(gGeo, new THREE.PointsMaterial({ size: 0.05, map: new THREE.CanvasTexture(goldCv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
gPts.frustumCulled = false; scene.add(gPts);
for (let i = 0; i < GN; i++) { gVel.push(new THREE.Vector3()); gPos[i * 3 + 2] = -99; }
let gi = 0;
function sparkle(d, n) {
  for (let k = 0; k < n; k++) {
    const [u, v] = d.inside[(Math.random() * d.inside.length) | 0] || [0.5, 0.5];
    tmpV.set((u - 0.5) * d.w, (v - 0.5) * d.h, d.dz * 0.7); d.mesh.localToWorld(tmpV);
    gPos[gi * 3] = tmpV.x; gPos[gi * 3 + 1] = tmpV.y; gPos[gi * 3 + 2] = tmpV.z;
    gVel[gi].set((Math.random() - 0.5) * 0.006, 0.004 + Math.random() * 0.012, (Math.random() - 0.2) * 0.008);
    gLife[gi] = 0.6 + Math.random() * 0.6; gi = (gi + 1) % GN;
  }
}
function sparkTick() {
  for (let i = 0; i < GN; i++) {
    if (gLife[i] <= 0) continue; gLife[i] -= 0.008;
    gVel[i].x += (Math.random() - 0.5) * 0.0008; gPos[i * 3] += gVel[i].x; gPos[i * 3 + 1] += gVel[i].y; gPos[i * 3 + 2] += gVel[i].z;
    if (gLife[i] <= 0) gPos[i * 3 + 2] = -99;
  }
  gGeo.attributes.position.needsUpdate = true;
}
// 인형마다 '다 채움'까지 얼마나 왔는지 (0~1)
function progOf(d) {
  const st = d.stats;
  switch (d.mode) {
    case 'rub': return st.dirt / 40;
    case 'blow': return st.tear / 28;
    case 'press': return d.n / 5;
    case 'shake': return d.n / 12;
    case 'hug': return d.hugT / 8000;
    case 'tap': return d.n / 20;
    case 'stretch': return (d.n + d.m * 2) / 8;
    case 'roll': return d.rollT / 8;
    case 'pull': return d.found ? 1 : d.out * 0.9;
    case 'cover': return d.slept ? 1 : clamp(d.cover / 0.82, 0, 1) * 0.95;
  }
  return 0;
}
const DONE_LINE = {
  rub: '손때 묻은 자리가 빛나요. 그만큼 오래 쥐었다는 뜻이에요',
  blow: '해진 곳도 그대로, 사랑받은 자리예요',
  press: '납작해진 곳은 기대어 잠들던 자리예요',
  shake: '흔들리고 빠져나가도, 곁에 남았어요',
  hug: '안겨 있던 시간이 몸에 남았어요',
  tap: '반들해진 곳은 자꾸 만지던 자리예요',
  stretch: '터진 실밥까지 그대로 굳혀 두었어요',
  roll: '함께 뒹굴던 소파의 먼지까지',
  pull: '잃어버린 줄 알았던 것을 찾았어요',
  cover: '이불을 덮어 주던 손이, 오늘 밤에도 거기 있었어요',
};
const friends = () => { try { return JSON.parse(store.get('valix-muchloved-friends')) || []; } catch (e) { return []; } };
function complete(d, s) {
  if (d.done) return; d.done = true; d.doneAt = performance.now(); d.touched = true;
  s.classList.add('done'); const v = $('.d-verb', s);
  if (!v._orig) v._orig = v.innerHTML;
  v.innerHTML = `<b>${t('다 채웠어요')}</b><span>${t(DONE_LINE[d.mode])}</span>`;
  store.set('valix-muchloved-friends', JSON.stringify([...new Set([...friends(), d.id])]));
  if (photo && !$('.d-photo', s)) { const b = document.createElement('button'); b.className = 'btn d-photo'; b.textContent = t('이 인형과 사진 찍기'); b.onclick = () => photo.open(d.id); $('.d-bot', s).appendChild(b); }
  sparkle(d, 90); beat([20, 80, 20, 80, 20]); snd.fx('chime', [72, 76, 79, 84, 88], 0.2); sensor.vibrate([30, 60, 30, 60, 90]);
}
function undone(d) {
  const s = dsecs.find((x) => x.dataset.doll === d.id); if (!s) return;
  s.classList.remove('done'); const v = $('.d-verb', s); if (v._orig) v.innerHTML = v._orig;
  const bar = $('.d-prog i', s); if (bar) bar.style.transform = 'scaleX(0)';
}

// 인형 장면: 붙박이 칸(.stk)을 따라 3D가 함께 오르내림
const dsecs = [...document.querySelectorAll('.dsec')];
const near = new IntersectionObserver((es) => es.forEach((e) => { const id = e.target.dataset.doll; if (e.isIntersecting) { wantNear.add(id); makeDoll(id); } }), { rootMargin: '150% 0px' });
// 화면에서 네 화면 넘게 멀어진 인형은 내림(돌아오면 위 near가 다시 만듦)
const far = new IntersectionObserver((es) => es.forEach((e) => { const id = e.target.dataset.doll; if (!e.isIntersecting) { wantNear.delete(id); dropDoll(id); } }), { rootMargin: '400% 0px' });
dsecs.forEach((s) => { near.observe(s); far.observe(s); });
// 쉬는 틈에 인형 파일을 차례로 미리 받아 둠 → 내려가면 바로 뜸(2026-12-28 소유자: 바로 안 뜸)
(async () => { await new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))); const SM = IS_MOBILE ? '-m' : '';
  for (const s of dsecs) { const id = s.dataset.doll; await Promise.all([skin(id), ...[`c${SM}`, `n${SM}`, 'b'].map((k) => fetch(A + `m/${id}_${k}.webp?v=1`).then((r) => r.blob()).catch(() => 0))]); } })();
let active = null; // 지금 만질 수 있는 인형 장면 { s, d }
function layout() { const H = innerHeight, Wd = innerWidth; renderer.setSize(Wd, H, false); camera.aspect = Wd / H; camera.updateProjectionMatrix(); }
addEventListener('resize', layout); layout();
let tx = 0, ty = 0, rx = 0, ry = 0, mouse = null, dbgTurn = null; // dbgTurn: 시험용 각도(#debug)
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') mouse = { x: e.clientX / innerWidth * 2 - 1, y: e.clientY / innerHeight * 2 - 1 }; });
const clock = new THREE.Clock();
let anyOn = false, lastActive = null;

// ════════════════ 0 아버지의 코트(3D) ════════════════
// 2026-12-04 소유자: 처음의 아빠 품도 3D로. 모직 섶 두 장이 실제로 바깥 앞으로 열리고, 안쪽엔 셔츠·넥타이·윤기 있는 안감,
// 품 안의 SNOW는 인형과 같은 입체(사진+깊이). 시간이 흐르면 코트는 사라지고 SNOW는 지금의 실제 모습으로.
const C0 = { o: 0, age: 0, vis: 0, taken: false, fin: false };
let wasPhoto = false;
const coat3 = (() => {
  // 아버지의 품(2026-12-28 소유자: 크게, 실제 아빠 품처럼): 아이 눈높이에서 화면을 가득 채운 가슴 — 스웨터·목도리·모직 코트와 감싸 안은 두 팔.
  // 두 팔로 품을 감싸 무언가를 숨기고 있다가(불룩), 누르면 팔이 느슨해지고 코트 섶이 벌어짐. 얼굴·손은 보이지 않음.
  const mats = [], keep = (m) => { m.userData.base = m.color.clone(); mats.push(m); return m; };
  const cvs = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); return c; };
  const txt = (c, rx, ry2, col) => { const k = new THREE.CanvasTexture(c); k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(rx, ry2); k.anisotropy = 8; if (col) k.colorSpace = THREE.SRGBColorSpace; return k; };
  // 헤링본 모직: 굵은 실 + 잔털
  const wool = cvs(512, (x) => { x.fillStyle = '#34312d'; x.fillRect(0, 0, 512, 512);
    for (let c = 0; c < 16; c++) for (let r = -2; r < 66; r++) { const l = 0.8 + Math.random() * 0.4, d = c % 2 ? 1 : -1; x.strokeStyle = `rgba(${104 * l | 0},${97 * l | 0},${88 * l | 0},.75)`; x.lineWidth = 3.4; x.beginPath(); x.moveTo(c * 32 + 1, r * 8 + (d > 0 ? 16 : 0)); x.lineTo(c * 32 + 31, r * 8 + (d > 0 ? 0 : 16)); x.stroke(); }
    for (let i = 0; i < 5200; i++) { const v = 40 + Math.random() * 120 | 0, X = Math.random() * 512, Y = Math.random() * 512, q = Math.random() * 6.3; x.strokeStyle = `rgba(${v},${v - 5},${v - 12},.28)`; x.lineWidth = 0.7; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(q) * 6, Y + Math.sin(q) * 6); x.stroke(); } });
  // 손뜨개: V자 코
  const knit = cvs(512, (x) => { x.fillStyle = '#5a5550'; x.fillRect(0, 0, 512, 512);
    for (let r = -1; r < 17; r++) for (let c = 0; c < 16; c++) for (const d of [-1, 1]) { const X = c * 32 + 16 + d * 7.5, Y = r * 32 + 16, l = 205 + Math.random() * 45 | 0; x.save(); x.translate(X, Y); x.rotate(d * 0.42); const g = x.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#8d877e'); g.addColorStop(0.45, `rgb(${l},${l - 4},${l - 12})`); g.addColorStop(1, '#7e786f'); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 7.6, 21, 0, 0, 6.3); x.fill();
      x.strokeStyle = 'rgba(70,62,54,.35)'; x.lineWidth = 1; for (let k = -2; k < 3; k++) { x.beginPath(); x.moveTo(-6, k * 7 + 4); x.lineTo(6, k * 7 - 4); x.stroke(); } x.restore(); } });
  const mk = (c, rx, ry2, color, bump, o = {}) => keep(new THREE.MeshPhysicalMaterial({ map: txt(c, rx, ry2, 1), bumpMap: txt(c, rx, ry2), bumpScale: bump, color, roughness: 0.95, sheen: 0.5, sheenRoughness: 0.6, sheenColor: new THREE.Color(0x8d8377), envMapIntensity: 0.4, side: THREE.DoubleSide, ...o }));
  const woolM = mk(wool, 5, 5, 0xffffff, 1.6), lapM = mk(wool, 5, 5, 0xd8d0c4, 1.6), armM = mk(wool, 1, 1, 0xffffff, 1.6);
  const knitM = mk(knit, 2.6, 2.6, 0xc9b79c, 3, { sheenColor: new THREE.Color(0xd8c3a2) }), scarfM = mk(knit, 1, 1, 0x8d2c2b, 3, { sheenColor: new THREE.Color(0xc06a5c) });
  const linM = keep(new THREE.MeshPhysicalMaterial({ color: 0x3a1310, roughness: 0.5, sheen: 0.25, sheenColor: new THREE.Color(0x8a4438), side: THREE.DoubleSide }));
  const hornM = keep(new THREE.MeshPhysicalMaterial({ color: 0x2a1c14, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.2 }));
  const g = new THREE.Group(); g.visible = false; scene.add(g); const add = (geo, m) => { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o; };
  // 몸: 넓은 가슴, 어깨로 갈수록 좁고 얕게. bul = 품에 숨긴 것
  const sm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const hw = (y) => 0.5 - 0.3 * sm(0.8, 1.1, y), dep = (y) => 0.27 - 0.13 * sm(0.72, 1.12, y) - 0.03 * sm(0.35, -0.3, y);
  const S = (x, y, off, bul) => { const q = Math.min(1, Math.abs(x) / hw(y)); return dep(y) * Math.sqrt(Math.max(0, 1 - Math.pow(q, 2.5))) + off + bul * Math.exp(-(x * x) / 0.028 - (y - 0.46) * (y - 0.46) / 0.035); };
  const grid = (nu, nv, tile = 1) => { const geo = new THREE.PlaneGeometry(1, 1, nu, nv); geo.userData = { nu, nv, tile }; return geo; };
  const fill = (geo, f) => { const { nu, nv } = geo.userData, P = geo.attributes.position, U = geo.attributes.uv; let i = 0; for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++, i++) { const [x, y, z, u, v] = f(a / nu, 1 - b / nv); P.setXYZ(i, x, y, z); U.setXY(i, u === undefined ? x : u, v === undefined ? y : v); } P.needsUpdate = U.needsUpdate = true; geo.computeVertexNormals(); };
  const Y0 = -0.55, Y1 = 1.1, yy = (v) => Y0 + (Y1 - Y0) * v;
  // 스웨터 + 목둘레 고무뜨기
  const swe = add(grid(44, 60), knitM); fill(swe.geometry, (u, v) => { const y = yy(v), x = (u * 2 - 1) * hw(y) * 0.98; return [x, y, S(x, y, -0.02, 0) + 0.004 * Math.sin(y * 17 + x * 9)]; });
  // 코트 앞섶(왼·오른), 깃, 안감 띠: 벌어진 만큼 다시 그림
  const edge = (y, o) => Math.min(hw(y) - 0.05, (0.2 * Math.pow(sm(0.5, 1.08, y), 1.2) - 0.035 * (1 - sm(0.42, 0.62, y))) + o * 0.185 * sm(-0.5, 0.25, y) * (1 - 0.55 * sm(0.7, 1.1, y)));
  const pan = [-1, 1].map((sx) => ({ sx, body: add(grid(30, 60), woolM), lap: add(grid(8, 44), lapM), lin: add(grid(6, 50), linM) }));
  const coatZ = (sx, x, y, u, o, bul) => S(x, y, 0.045 + (sx > 0 ? 0.014 : 0), bul) + 0.055 * o * Math.pow(u, 3) + (0.004 + 0.012 * o) * Math.sin(u * 15 + y * 5 + sx) * u * (1 - u) * 2.4 + 0.003 * Math.sin(y * 23 + x * 13);
  function shape(o) {
    const bul = 0.085 * (1 - o);
    pan.forEach(({ sx, body, lap, lin }) => {
      fill(body.geometry, (u, v) => { const y = yy(v), e = edge(y, o), x = hw(y) * 1.0 + (e - hw(y)) * u; return [sx * x, y, coatZ(sx, x, y, u, o, bul), sx * (x + (0.5 - hw(y)) * 0.4 - o * u * 0.24), y]; });
      fill(lap.geometry, (u, v) => { const y = 0.44 + 0.64 * v, e = edge(y, o), w = 0.145 * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.62)) * (v > 0.74 && v < 0.8 ? 0.72 : 1), x = Math.min(hw(y) - 0.005, e + w * u), n = clamp((x - hw(y)) / (e - hw(y)), 0, 1); return [sx * x, y - u * 0.02, coatZ(sx, x, y, n, o, bul) + 0.012 + 0.016 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.5), sx * x * 0.8 + y * 0.6, y * 0.8 - sx * x * 0.6]; });
      fill(lin.geometry, (u, v) => { const y = yy(v), e = edge(y, o), x = e + 0.012 - 0.042 * o * u; return [sx * x, y, coatZ(sx, e, y, 1, o, bul) - 0.02 - 0.05 * u]; });
    });
    btn.forEach((b, i) => { const y = 0.3 - i * 0.24, e = edge(y, o), x = e + 0.05; b.position.set(x, y, coatZ(1, x, y, 0.88, o, bul) + 0.012); });
  }
  const btn = [0, 1, 2].map(() => { const b = add(new THREE.CylinderGeometry(0.026, 0.028, 0.014, 28), hornM); b.rotation.x = Math.PI / 2; return b; });
  // 두 팔: 어깨에서 내려와 앞에서 포개져 품을 받침(한쪽 끝은 다른 팔 뒤로 들어가 손이 보이지 않음)
  const V = (a) => a.map((q) => new THREE.Vector3(...q));
  const tube = (pts, r, m, fold, tu, tv) => { const c = new THREE.CatmullRomCurve3(V(pts)), n = 90, k = 26, geo = new THREE.TubeGeometry(c, n, 1, k), P = geo.attributes.position, U = geo.attributes.uv, q = new THREE.Vector3(); let i = 0;
    for (let a = 0; a <= n; a++) { const s = a / n; c.getPointAt(s, q); for (let b = 0; b <= k; b++, i++) { const th = b / k * Math.PI * 2, R = r(s) * (1 + fold(s, th)); P.setXYZ(i, q.x + (P.getX(i) - q.x) * R, q.y + (P.getY(i) - q.y) * R, q.z + (P.getZ(i) - q.z) * R * 0.9); U.setXY(i, s * tu, b / k * tv); } }
    geo.computeVertexNormals(); const o = add(geo, m); return o; };
  const el = (s) => Math.exp(-(s - 0.42) * (s - 0.42) / 0.012), wr = (s, th) => 0.075 * el(s) * Math.sin(s * 120 + Math.sin(th * 2) * 2.2) + 0.03 * Math.sin(s * 46 + th * 2) + 0.02 * Math.sin(th * 3 + s * 17);
  const rad = (s) => 0.135 - 0.035 * sm(0.3, 0.75, s);
  const armR = new THREE.Group(), armL = new THREE.Group(); g.add(armR, armL);
  armL.add(tube([[-0.36, 0.95, 0.02], [-0.52, 0.72, 0.05], [-0.59, 0.36, 0.12], [-0.46, 0.1, 0.27], [-0.14, 0.05, 0.36], [0.16, 0.08, 0.35], [0.4, 0.14, 0.24]], rad, armM, wr, 9, 4));
  armR.add(tube([[0.36, 0.95, 0.02], [0.52, 0.72, 0.05], [0.59, 0.38, 0.14], [0.45, 0.17, 0.33], [0.12, 0.17, 0.46], [-0.2, 0.2, 0.46], [-0.5, 0.26, 0.3], [-0.6, 0.3, 0.1]], rad, armM, wr, 10, 4));
  // 목도리: 목을 두 번 감고 한 자락이 가슴으로 내려옴
  const sr = (k) => () => k, sf = (s, th) => 0.09 * Math.sin(th * 2 + s * 9) + 0.05 * Math.sin(s * 40 + th);
  tube([[-0.2, 1.17, -0.05], [-0.17, 1.08, 0.1], [0, 1.02, 0.19], [0.17, 1.07, 0.11], [0.21, 1.18, -0.05]], sr(0.082), scarfM, sf, 1.6, 1.3);
  tube([[-0.19, 1.26, -0.05], [-0.15, 1.19, 0.12], [0.02, 1.13, 0.2], [0.16, 1.2, 0.11], [0.2, 1.3, -0.05]], sr(0.085), scarfM, sf, 1.6, 1.3);
  const tail = add(grid(12, 40), scarfM); fill(tail.geometry, (u, v) => { const y = 0.05 + 1.01 * v, x = 0.075 + (u - 0.5) * 0.13 + 0.01 * Math.sin(v * 7); return [x, y, S(x, y, 0.012, 0) + 0.018 * Math.sin(u * Math.PI) + 0.006 * Math.sin(u * 16 + v * 4), u * 0.42, v * 3.2]; });
  shape(0); let lastO = 0;
  // 시간이 흐를 때 품이 어둠 속으로 멀어지는 막(장난감만 앞에 남음)
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); veil.position.z = 0.74; veil.visible = false; g.add(veil);
  // 품 안의 SNOW(인형과 같은 입체)
  const toyM = new THREE.MeshPhysicalMaterial({ roughness: 0.62, clearcoat: 0.55, clearcoatRoughness: 0.28, specularIntensity: 0.45, envMapIntensity: 0.55, emissive: new THREE.Color(0xffc890), emissiveIntensity: 0 });
  const toy = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 120, 160), toyM); toy.visible = false; toy.castShadow = true; g.add(toy);
  const toyB = { m: null }, SMt = IS_MOBILE ? '-m' : '';
  (function load(k) { Promise.all([tex(A + `m/snow_c${SMt}.webp?v=1`, 1), tex(A + `m/snow_n${SMt}.webp?v=1`), tex(A + 'm/snow_b.webp?v=2', 1), skin('snow'), tex(A + 'm/snow_f.webp?v=1'), tex(A + 'm/snow_bn.webp?v=1')]).then(([c, n, bk, sk, fu, bn]) => {
    if (!c || !sk) { if (k < 6) setTimeout(() => load(k + 1), 1500); return; }
    toy.geometry = skinGeo(sk, 0); Object.assign(toyM, { map: c, emissiveMap: c, normalMap: n }); toyM.needsUpdate = true;
    const d0 = { id: 'snow', col: c, bak: bk, fur: fu || BLANK, bnor: bn, asp: sk.W / sk.H, press: new THREE.Vector4(.5, .5, 0, 1), pull: new THREE.Vector4(.5, .5, 0, 0), lag: new THREE.Vector3(), drift: new THREE.Vector2(), glow: { value: 0 } };
    if (fu && !furOff) { toyB.f = [furShell(sk, 0, d0), furShell(sk, 1, d0)]; toy.add(...toyB.f); toyM.clearcoat = 0.2; toyM.roughness = 0.75; }
    toyB.m = backMat(bk, d0); toyB.m.emissive = toyM.emissive; toyB.m.emissiveMap = bk; const b = new THREE.Mesh(skinGeo(sk, 1), toyB.m); b.castShadow = true; toy.add(b); toy.userData.ok = true;
    toy.geometry.computeBoundingBox(); { const B = toy.geometry.boundingBox; toy.userData.box = { h: B.max.y - B.min.y, w: B.max.x - B.min.x, cy: (B.max.y + B.min.y) / 2 }; }
  }); })(0);
  // 품 안의 따뜻한 빛 + 현관 불빛
  const warm = new THREE.PointLight(0xffb36b, 0, 0, 0); g.add(warm);
  const hall = new THREE.SpotLight(0xffe6c4, 0, 0, 0.5, 0.6, 1.4); hall.castShadow = true; hall.shadow.mapSize.set(1024, 1024); hall.shadow.bias = -0.0005; scene.add(hall, hall.target);
  let vis = 0;
  return {
    hide() { g.visible = hall.visible = false; },
    step(t, VW) {
      const el = document.getElementById('s0'); const r = el && el.getBoundingClientRect(), H = innerHeight;
      const on = !!r && r.bottom > 0 && r.top < H && r.height > 10; g.visible = on; hall.visible = on; if (!on) return false;
      const sc0 = clamp(VW / 0.67, VH * 0.66, VH * 0.86), cy = (0.5 - (r.top + Math.min(r.height, H) / 2) / H) * VH;
      const dt = Math.min(0.1, t - (this.t || t)); this.t = t;
      vis += (C0.vis - vis) * Math.min(1, dt * 3); const a = C0.age, dim = 0.3 + 0.7 * vis, o = C0.o, ease = o * o * (3 - 2 * o);
      mats.forEach((m) => { m.color.copy(m.userData.base).multiplyScalar(dim); });
      if (Math.abs(ease - lastO) > 0.002) { lastO = ease; shape(ease); }
      const take = C0.taken ? 1 : 0; toy.userData.k = (toy.userData.k || 0) + (take - (toy.userData.k || 0)) * Math.min(1, dt * 2.6); const k = toy.userData.k;
      // 숨 쉬는 가슴, 누르는 동안은 심장 박동만큼 살짝 더. 다가와 안아 주듯 커짐
      const br = Math.sin(t * 1.5) * 0.5 + 0.5, bt = o > 0 && o < 1 ? Math.max(0, Math.sin(t * 6)) : 0, sc = sc0 * (1 + 0.05 * ease + 0.16 * k + 0.008 * br);
      g.scale.set(sc, sc, sc * (1 + 0.035 * br + 0.02 * bt)); g.position.set(0, cy - sc * 0.47, -0.25);
      g.rotation.set(0.03 + rx * 0.12, ry * 0.22 + Math.sin(t * 0.35) * 0.018, 0);
      armR.position.set(0.02 * ease, -0.05 * ease + 0.006 * br, 0.02 * ease + 0.07 * k); armR.rotation.set(0, 0.05 * ease, -0.05 * ease + 0.05 * k);
      armL.position.set(-0.02 * ease, -0.045 * ease + 0.005 * br, 0.01 * ease + 0.06 * k); armL.rotation.set(0, -0.05 * ease, 0.05 * ease - 0.05 * k);
      const fade = sm(0, 0.8, a) * 0.96; veil.visible = fade > 0.003; veil.material.opacity = fade;
      // SNOW: 코트 속 두 팔 위에 앉아 있다가, 건네받으면 눈앞으로
      toy.visible = !!toy.userData.ok && (ease > 0.02 || C0.taken);
      // 건네받은 뒤에는 글과 아래 로고·버튼 사이 빈칸에 온몸이 들어오게(2026-12-30 소유자: 처음에 인형이 잘림 — 낮은 화면에서 머리가 글 뒤로 올라갔음)
      const s0s = 0.48, y0s = 0.4 - (1 - ease) * 0.03, z0s = 0.34 + ease * 0.01, z1 = 0.86;
      if (k > 0.001 && toy.userData.box) {
        const q = (i) => { const e = document.getElementById(i); return e && !e.hidden ? e.getBoundingClientRect() : null; };
        const ct = q('cap'), en = q('s0end'), sk0 = q('skip0'), top = (ct ? ct.bottom : H * 0.16) + 12, bot = Math.min(C0.fin && en ? en.top - 24 : H, sk0 ? sk0.top - 26 : H, r.bottom);
        const zw = -0.25 + z1 * sc, wpp = VH / H * (6 - zw) / 6, bx = toy.userData.box, fitH = Math.max(80, bot - top) * wpp, fitW = VW * 0.84 * (6 - zw) / 6;
        const ts = Math.min(fitH / bx.h, fitW / bx.w, sc * 0.62) / sc, my = (H / 2 - (top + bot) / 2) * wpp;
        const F = toy.userData.fit || (toy.userData.fit = { s: ts, y: my }); F.s += (ts - F.s) * Math.min(1, dt * 4); F.y += (my - F.y) * Math.min(1, dt * 4);
        const ys = (F.y - g.position.y) / sc - bx.cy * F.s;
        toy.scale.setScalar(s0s + (F.s - s0s) * k); toy.position.set(0, y0s + (ys - y0s) * k, z0s + (z1 - z0s) * k);
      } else { toy.scale.setScalar(s0s); toy.position.set(0, y0s, z0s); }
      toy.rotation.set(0, Math.sin(t * 0.6) * 0.12 * (1 - a) + ry * 0.6, 0.05 * (1 - k));
      const mem = 1 - a; toyM.color.setRGB(1 + 0.22 * mem, 1 + 0.16 * mem, 1 + 0.08 * mem); toyM.emissiveIntensity = 0.26 * mem * ease; if (toyB.m) { toyB.m.color.copy(toyM.color); toyB.m.emissiveIntensity = toyM.emissiveIntensity; if (toyB.f) toyB.f.forEach((o) => { o.material.color.copy(toyM.color); o.material.emissive.copy(toyM.emissive); o.material.emissiveIntensity = toyM.emissiveIntensity; }); }
      warm.position.set(0, 0.62, 0.62); warm.intensity = 2.6 * ease * (1 - a * 0.7) * vis;
      hall.position.set(sc * 0.75, cy + sc * 1.25, sc * 1.9); hall.target.position.set(0, cy - sc * 0.08, 0); hall.target.updateMatrixWorld();
      hall.intensity = 18 * vis; hall.shadow.camera.near = 0.2 * sc; hall.shadow.camera.far = 6 * sc;
      return true;
    },
  };
})();
// 인형과 함께 사진: 카메라 위에 지금 고른 인형만(내가 남긴 자국 그대로) 그림
const UP = { jake: -2.56, peanut: 1.45 }; // 누워 있던 인형은 세워서
function photoFrame() {
  const d = photo.d, now = performance.now(), VW = VH * camera.aspect, S = photo.stage; for (const [, k] of dolls) k.g.visible = false; coat3.hide();
  pts.visible = gPts.visible = mPts.visible = false;
  if (d) {
    if (!d.ctr) { let a = 1, b = 0, c = 1, e = 0; for (const [u, v] of d.inside) { a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); e = Math.max(e, v); } d.ctr = [((a + b) / 2 - 0.5) * d.asp, (c + e) / 2 - 0.5, Math.max(e - c, (b - a) * d.asp)]; }
    const tl = sensor.on ? clamp(sensor.tiltX, -1, 1) : 0, sc = photo.s * VH / d.ctr[2], rz = photo.r + (UP[d.id] || 0), t = now / 1000, c = Math.cos(rz), n = Math.sin(rz);
    d.g.visible = true; d.box.visible = false; if (d.blanket) d.blanket.visible = false; d.g.scale.setScalar(sc); d.g.rotation.set(0, 0, 0);
    d.g.position.set(((S.x + photo.x * S.w) / innerWidth - 0.5) * VW, (0.5 - photo.y) * VH, 0);
    const sp = d.spin; sp.scale.set(1, 1, 1); sp.position.set(-(d.ctr[0] * c - d.ctr[1] * n), -(d.ctr[0] * n + d.ctr[1] * c), 0); sp.rotation.set(0, -0.22 + tl * 0.5 + Math.sin(t * 0.9) * 0.08, rz); physics(d, sp, photo.y * 2, now);
    d.press.z *= 0.8; const P = d.g.position; spot.position.set(P.x + sc * 0.7, P.y + sc * 1.9, sc * 2.4); spot.target.position.set(P.x, P.y, 0); spot.target.updateMatrixWorld(); spot.color.setHex(0xfff6ea); spot.intensity = 13; spot.shadow.camera.near = 0.3 * sc; spot.shadow.camera.far = 6 * sc; key.intensity = 0.5;
  }
  const f = photo.wantShot; if (f && d) { photo.wantShot = null; const pr = renderer.getPixelRatio(); renderer.setPixelRatio(Math.min(3, 1080 / S.w)); renderer.setSize(innerWidth, innerHeight, false); renderer.render(scene, camera); f(cv); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight, false); }
  renderer.render(scene, camera);
}
function frame() {
  requestAnimationFrame(frame);
  if (photo && photo.on) { wasPhoto = true; photoFrame(); return; }
  if (wasPhoto) { wasPhoto = false; pts.visible = gPts.visible = true; for (const [, k] of dolls) { k.box.visible = true; k.spin.rotation.set(0, 0, 0); } }
  const H = innerHeight, t = clock.getElapsedTime(), VW = VH * camera.aspect;
  let show = false; active = null;
  if (sensor.on) { tx = clamp(-sensor.tiltY, -1, 1) * MAX * 0.8; ty = clamp(sensor.tiltX, -1, 1) * MAX; }
  else if (mouse && !press) { ty = mouse.x * MAX * 0.7; tx = mouse.y * MAX * 0.4; }
  const k = RM ? 1 : 0.1; rx += (tx - rx) * k; ry += (ty - ry) * k;
  const idle = RM || sensor.on || mouse ? 0 : 1;
  if (coat3.step(t, VW)) show = true;
  for (const s of dsecs) {
    const d = dolls.get(s.dataset.doll); if (!d) continue;
    const r = s.getBoundingClientRect(), on = r.bottom > 0 && r.top < H;
    d.g.visible = on; if (!on) continue; show = true;
    const stk = s._stk || (s._stk = $('.stk', s)); const sr = stk.getBoundingClientRect();
    const sofa = SOFA.includes(d.id), sp = d.spin;
    const anchor = sr.top + H * (sofa ? 0.45 : 0.465);
    const hT = sofa ? Math.min(VH * 0.42, VW * 0.8 / d.asp, VW * 0.95 / d.box.userData.w) : Math.min(VH * 0.42, VW * (IS_MOBILE ? 0.8 : 0.84) / frameW(d.asp));
    d.g.scale.setScalar(hT); d.g.position.set(0, (0.5 - anchor / H) * VH, 0);
    // 장면 전체(액자+인형): 기울기에 조금만 → 액자 깊이가 보이는 시차
    d.g.rotation.set((sofa ? -0.12 : 0) + rx * 0.45, ry * 0.45, 0);
    // 들어올 때·나갈 때 옆으로 돌며(두께·뒷모습) 앞으로 나옴
    const enter = clamp(r.top / H, 0, 1), leave = clamp((H - r.bottom) / H, 0, 1);
    const turnIn = (enter - leave) * 1.35;
    const sway = Math.sin(t * 0.33 + d.asp * 3) * 0.32 * idle;
    sp.rotation.set(rx * 1.1 + Math.sin(t * 0.5 + d.asp) * 0.03 * idle, turnIn + ry * (TURN / MAX) + sway, 0);
    sp.position.set(0, 0, 0.12 + (enter + leave) * 0.25); sp.scale.set(1, 1, 1);
    if (dbgTurn != null) { sp.rotation.set(0, dbgTurn, 0); d.g.rotation.set(0, 0, 0); }
    if (d.mode === 'roll') { sp.rotation.z = -d.rz * 0.55; sp.position.x += d.rz * Math.min(0.3, VW * 0.18 / hT); }
    if (d.done) { // 다 채움: 한 바퀴 돌며 떠오르고, 금빛이 숨 쉬듯
      const k = clamp((performance.now() - d.doneAt) / 1800, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      sp.rotation.y += e * Math.PI * 2; sp.position.y += Math.sin(Math.PI * k) * 0.1;
      d.glow.value += ((0.82 + Math.sin(t * 1.6) * 0.18) - d.glow.value) * 0.05;
      if (on && Math.random() < 0.12) sparkle(d, 1);
    } else if (d.glow.value) d.glow.value *= 0.9;
    if (d.mode === 'shake' && d.wob) { sp.rotation.z += d.wob * 0.45; sp.position.x += d.wob * 0.12; }
    if (d.mode === 'hug') sp.scale.set(1 + 0.07 * d.hug, 1 - 0.09 * d.hug, 1 - 0.25 * d.hug);
    { const nw = performance.now(), busy = nw - d.freshT < 1400 || (press && press.d === d) || d.press.z > 0.2 || (d.hug || 0) > 0.15 || Math.abs(d.pull.z) + Math.abs(d.pull.w) > 0.02 || (d.flatOn ? 1 : 0);
      const dF = Math.min(100, nw - (d.lastF || nw)); d.lastF = nw;
      d.eng += ((busy ? 1 : 0) - d.eng) * Math.min(1, dF / (busy ? 220 : 900)); sp.scale.multiplyScalar(1 + 0.1 * d.eng); sp.position.z += 0.1 * d.eng;
      // 누르는 동안·안는 동안·당기는 동안에도 그 자리가 은은히 빛남
      if (d.press.z > 0.2) glowAt(d, d.press.x, d.press.y, 16, 0.05 * d.press.z);
      if (d.mode === 'hug' && (d.hug || 0) > 0.2) glowAt(d, 0.5, 0.55, 34, 0.035 * d.hug);
      if (Math.abs(d.pull.z) + Math.abs(d.pull.w) > 0.03) glowAt(d, d.pull.x, d.pull.y, 18, 0.05);
      fadeFresh(d, nw, dF); }
    if (d.mode === 'pull') { sp.position.y += -(1 - d.out) * 0.2 + d.out * 0.24; sp.position.z += d.out * 0.3; }
    if (d.mode === 'cover') { sp.position.y -= d.cover * 0.05; sp.rotation.z += d.slept ? Math.sin(t * 0.9) * 0.012 : 0; } // 덮어 주면 살짝 파묻히고, 잠들면 숨 쉬듯
    physics(d, sp, d.g.position.y / hT, performance.now());
    s.style.setProperty('--p', clamp(-r.top / Math.max(1, r.height - H), 0, 1).toFixed(3));
    if (r.top <= H * 0.22 && r.bottom >= H * 0.78 && (!active || Math.abs(r.top + r.bottom - H) < Math.abs(active.k))) active = { s, d, k: r.top + r.bottom - H };
  }
  key.position.set(1.2 - ry * 6, 1.6 + rx * 5, 3);
  // 스포트라이트: 화면 가운데에 가장 가까운 인형 위 앞에서
  let near0 = null, nd = 1e9; for (const [, d] of dolls) if (d.g.visible) { const k = Math.abs(d.g.position.y); if (k < nd) { nd = k; near0 = d; } }
  if (near0) {
    const P = near0.g.position, sc = near0.g.scale.y, lx = (mouse && !sensor.on ? mouse.x : ry / MAX) * 0.6;
    spot.position.set(P.x + (0.35 + lx) * sc * 2, P.y + 1.9 * sc, P.z + 2.2 * sc); spot.target.position.set(P.x, P.y - 0.05 * sc, P.z - 0.2 * sc); spot.target.updateMatrixWorld();
    spot.color.setHex(near0.done ? 0xffe2b0 : 0xfff6ea); spot.intensity = near0.done ? 17 : 13;
    spot.distance = 0; spot.shadow.camera.far = 6 * sc; spot.shadow.camera.near = 0.3 * sc;
  }
  // 만지는 인형이 바뀌면 지난 인형의 솜은 치움
  const aid = active && active.d.id; if (aid !== lastActive) { lastActive = aid; if (aid) coach.once('doll:' + aid, coachFor(active.d.mode), { sub: TEXT[active.d.mode][1] }); if (aid) { pLife.fill(0); for (let i = 0; i < PN; i++) pPos[i * 3 + 2] = -99; pGeo.attributes.position.needsUpdate = true; } }
  key.intensity = 0.5 - (active && active.d.mode === 'cover' && active.d.slept ? 0.2 : 0); // 잠들면 불을 조금 낮춤
  if (show !== anyOn) { anyOn = show; cv.classList.toggle('on', show); }
  if (!show) return;
  interact();
  puffTick(); sparkTick();
  if (QQ) QQ.tick(performance.now());
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// ── 만지기: 인형 위에서 시작한 터치는(그 인형이 터치로 하는 체험일 때만) 스크롤 대신 체험
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hitDoll(x, y, loose) {
  if (!active) return null; const d = active.d;
  d.g.updateMatrixWorld();
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const h = ray.intersectObject(d.mesh)[0] || (loose && ray.intersectObject(d.hit)[0]); if (!h) return null;
  const { x: u, y: v } = h.uv; 
  return { d, u, v };
}
const pxToLocal = (px, d) => px * (VH / innerHeight) / d.g.scale.y; // 화면 px → 인형 크기 단위
let press = null; // { d, u, v, x, y, t0, moved, last }
let rubLevel = 0, creakLevel = 0, callMuteUntil = 0;
const hugIds = new Set();
const skip = (t) => t.closest && t.closest('button, a, input, .hug, .ph, .drawer');
document.addEventListener('touchstart', (e) => {
  if (!active || !TOUCH.has(active.d.mode) || skip(e.target)) return;
  if ([...e.touches].some((t) => hitDoll(t.clientX, t.clientY, true))) e.preventDefault();
}, { passive: false });
addEventListener('pointerdown', (e) => {
  if (skip(e.target) || !active || !TOUCH.has(active.d.mode)) return;
  const h = hitDoll(e.clientX, e.clientY, active.d.mode === 'pull' || active.d.mode === 'hug' || active.d.mode === 'shake' || active.d.mode === 'cover'); if (!h) return;
  e.preventDefault();
  if (h.d.mode === 'hug') { hugIds.add(e.pointerId); }
  if (press) return; // 두 번째 손가락은 껴안기에만
  press = { ...h, x: e.clientX, y: e.clientY, t0: performance.now(), moved: 0, last: { u: h.u, v: h.v }, out0: h.d.out, c0: h.d.coverT || 0, burst: false };
  if (h.d.mode === 'rub') stamp(h.d, h.u, h.v, 11, 'r', 0.2);
});
addEventListener('pointermove', (e) => {
  if (!press) return; const d = press.d, m = d.mode;
  const dx = e.clientX - press.x, dy = e.clientY - press.y; press.moved = Math.max(press.moved, Math.hypot(dx, dy));
  if (m === 'rub') {
    let ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (!ev.length) ev = [e];
    ev.forEach((x) => {
      const h = hitDoll(x.clientX, x.clientY); if (!h || h.d !== d) return;
      const l = press.last, du = (h.u - l.u) * d.wc.width, dv = (h.v - l.v) * d.wc.height, n = Math.ceil(Math.hypot(du, dv) / 4);
      for (let i = 1; i <= n; i++) stamp(d, l.u + (h.u - l.u) * i / n, l.v + (h.v - l.v) * i / n, 11, 'r', 0.16);
      rubLevel = Math.min(1, rubLevel + Math.hypot(du, dv) / 30); kick(d, -dv * 0.006, du * 0.012, -du * 0.005); press.last = { u: h.u, v: h.v };
      if (Math.random() < 0.04) sensor.vibrate(4);
    });
  } else if (m === 'stretch') {
    // 잡은 자리를 끌면 천이 늘어남, 많이 당기면 실밥이 터짐(한 번 잡을 때 한 번)
    let lx = pxToLocal(dx, d), ly = -pxToLocal(dy, d); const L = Math.hypot(lx, ly), MX = 0.22;
    if (L > MX) { lx *= MX / L; ly *= MX / L; }
    d.pull.set(press.u, press.v, lx, ly); creakLevel = Math.min(1, L / MX); press.creak = L / MX;
    if (L > 0.2 && !press.burst) { snd.fx('snap'); press.burst = true; d.m++; stamp(d, press.u, press.v, 12, 'g', 0.6); stamp(d, press.u, press.v, 7, 'g', 0.5); puff(d, press.u, press.v, 8); beat([25, 50, 25]); }
    if (Math.random() < 0.05) sensor.vibrate(5);
  } else if (m === 'shake') {
    // PC: 잡고 좌우로 흔들기 — 방향이 바뀔 때마다 한 번 흔든 것
    d.wob = clamp(dx / (innerWidth * 0.18), -1, 1);
    const vx = e.movementX || 0, now = performance.now();
    if (Math.abs(vx) > 6) {
      const dir = Math.sign(vx);
      if (press.dir && dir !== press.dir && Math.abs(e.clientX - press.turnX) > 40 && now - (press.lastShake || 0) > 200) { press.lastShake = now; shakeNow(Math.min(1, Math.abs(e.clientX - press.turnX) / 260)); press.turnX = e.clientX; }
      if (!press.dir || dir !== press.dir) { press.dir = dir; if (press.turnX == null) press.turnX = e.clientX; }
    }
  } else if (m === 'roll') {
    d.rollDrag = clamp(dx / (innerWidth * 0.3), -1, 1);
  } else if (m === 'pull') {
    d.outT = clamp(press.out0 + (-dy) / (innerHeight * 0.28), 0, 1);
  } else if (m === 'cover') {
    d.coverT = clamp(press.c0 + (-dy) / (innerHeight * 0.34), 0, 1);
  }
});
const release = (e) => {
  if (e && e.pointerId != null) hugIds.delete(e.pointerId);
  if (!press) return; const d = press.d, now = performance.now();
  if (d.mode === 'press' && d.press.z > 0.15) { stamp(d, d.press.x, d.press.y, 20, 'b', 0.55 * d.press.z); d.n++; snd.fx('unsquish'); } // 눌린 자리가 조금 남음
  if (d.mode === 'tap' && now - press.t0 < 320 && press.moved < 12) tapAt(d, press.u, press.v);
  if (d.mode === 'stretch') { if (press.moved > 30) d.n++; kick(d, d.pull.w * 5, -d.pull.z * 9, d.pull.z * 7); if (press.moved > 30) snd.fx('boing', Math.hypot(d.pull.z, d.pull.w) / 0.22); }
  if (d.mode === 'roll') d.rollDrag = 0;
  creakLevel = 0; press = null;
};
addEventListener('pointerup', release); addEventListener('pointercancel', release);

// ── PC 전용 입력
let lastXY = null, lastInput = performance.now(), hover = null, keyHold = null;
const tmpC = new THREE.Vector3();
function dollCenter(d) { d.spin.updateMatrixWorld(); tmpC.setFromMatrixPosition(d.spin.matrixWorld).project(camera); return [(tmpC.x + 1) / 2 * innerWidth, (1 - tmpC.y) / 2 * innerHeight]; }
const typing = (e) => e.target && e.target.closest && e.target.closest('input, textarea, [contenteditable]');
if (PC) {
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (lastXY && Math.hypot(e.clientX - lastXY[0], e.clientY - lastXY[1]) > 6) lastInput = performance.now();
    lastXY = [e.clientX, e.clientY];
    if (!active || press) { hover = null; return; } const d = active.d;
    if (d.mode === 'rub') { // 누르지 않고 올려서 쓰다듬기
      const h = hitDoll(e.clientX, e.clientY); if (!h) { hover = null; return; }
      if (hover && hover.d === d) { const du = (h.u - hover.u) * d.wc.width, dv = (h.v - hover.v) * d.wc.height, n = Math.ceil(Math.hypot(du, dv) / 4); for (let i = 1; i <= n; i++) stamp(d, hover.u + (h.u - hover.u) * i / n, hover.v + (h.v - hover.v) * i / n, 12, 'r', 0.12); rubLevel = Math.min(1, rubLevel + Math.hypot(du, dv) / 45); kick(d, -dv * 0.004, du * 0.008, -du * 0.003); }
      hover = { d, u: h.u, v: h.v };
    } else if (d.mode === 'hug') { // 둘레를 한 바퀴 그리면 감싸 안음
      const [cx, cy] = dollCenter(d), a = Math.atan2(e.clientY - cy, e.clientX - cx), r = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (r < 40 || r > Math.min(innerWidth, innerHeight) * 0.62) { d.circA = null; return; }
      if (d.circA != null) { let da = a - d.circA; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; d.circ = (d.circ || 0) + da; }
      d.circA = a;
      if (Math.abs(d.circ || 0) >= Math.PI * 2) { d.circ = 0; d.hugUntil = performance.now() + 4200; d.touched = true; beat(); }
    }
  });
  addEventListener('wheel', (e) => { // 휠로 꾹 누르기
    lastInput = performance.now();
    if (active && active.d.mode === 'cover' && hitDoll(e.clientX, e.clientY, true)) { e.preventDefault(); const d = active.d; d.coverT = clamp((d.coverT || 0) - e.deltaY / 900, 0, 1); return; } // 휠로 이불 올리기
    if (!active || active.d.mode !== 'press') return; const h = hitDoll(e.clientX, e.clientY); if (!h) return;
    e.preventDefault(); const d = h.d, now = performance.now();
    if (!d.wheelAt || now - d.wheelAt > 450) { snd.fx('squish'); d.wheelDown = true; }
    d.press.x = h.u; d.press.y = h.v; d.press.z = Math.min(1, d.press.z + Math.abs(e.deltaY) / 500); d.wheelAt = now;
  }, { passive: false });
  addEventListener('keydown', (e) => {
    lastInput = performance.now();
    if (!active || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return; const d = active.d, m = d.mode;
    if (m === 'blow' && e.code === 'Space') { e.preventDefault(); if (!e.repeat) { holdAct = { act: 'blow', s: active.s, t: performance.now() }; keyHold = 'blow'; const b = $('.chip.hold', active.s); if (b) b.classList.add('on'); } return; }
    if (m === 'roll' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); d.keyRoll = e.key === 'ArrowLeft' ? -1 : 1; return; }
    if (e.repeat || e.key.length !== 1 || e.key === ' ') return;
    if (m === 'tap') { // 키보드로 톡톡 — 마우스가 가리킨 자리(없으면 아무 데나)
      let h = lastXY && hitDoll(lastXY[0], lastXY[1]); if (!h) { const [u, v] = d.inside[(Math.random() * d.inside.length) | 0] || [0.5, 0.5]; h = { u, v }; }
      tapAt(d, h.u, h.v);

    }
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'Space' && keyHold === 'blow') { keyHold = null; if (holdAct && holdAct.act === 'blow') holdAct = null; document.querySelectorAll('.chip.hold.on').forEach((b) => b.classList.remove('on')); }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && active) active.d.keyRoll = 0;
  });
  addEventListener('pointerdown', () => { lastInput = performance.now(); }, true);
}

// 버튼: 후~ 불기 / 흔들기 / 이름 부르기 (누르고 있는 동안) · 원래대로
let micTried = false, holdAct = null;
document.querySelectorAll('.dsec .chip').forEach((b) => {
  const act = b.dataset.act, sec = b.closest('.dsec');
  if (act === 'reset') { b.onclick = () => { const d = dolls.get(sec.dataset.doll); if (d) { resetDoll(d); snd.fx('reset'); $('.d-meter', sec).textContent = t('작품의 원래 모습이에요'); } }; return; }
  const on = async (e) => {
    e.preventDefault(); holdAct = { act, s: sec, t: performance.now() }; b.classList.add('on');
    if (act === 'blow' && !sensor.micOn && !micTried) { try { await startMic(sec); } catch (err) { micTried = true; } } // 이 인형 장면을 벗어나면 마이크는 저절로 꺼짐
    if (act === 'shake') shakeNow(0.7, sec);
  };
  const off = () => { holdAct = null; b.classList.remove('on'); };
  b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
});
function shakeNow(s, sec) {
  const d = sec ? dolls.get(sec.dataset.doll) : active && active.d; if (!d || d.mode !== 'shake') return;
  if (!d.stats.tear) tearStep(d, 0.6);
  const k = Math.round(4 + s * 10); seedsOf(d).forEach((sd) => puff(d, sd.u, sd.v, k, true)); d.n++;
  if (s > 0.5) tearStep(d, 0.4);
  d.shk = -(d.shk || 1); kick(d, 0.6 * s, d.shk * 1.3 * s, d.shk * (1.4 + 1.8 * s)); gust = Math.max(gust, s * 0.5);
  sensor.vibrate([20, 40, 20]); snd.fx('puff', 0.6 + s * 0.5);
}
let lastShake = 0;
sensor.onShake((s) => { const now = performance.now(); if (active && now - lastShake > 350) { lastShake = now; shakeNow(Math.min(1, s)); } });

const holding = (act) => holdAct && holdAct.act === act && holdAct.s === active.s;
let lastMeter = 0, lastI = 0;
function interact() {
  const now = performance.now(), dt = Math.min(250, now - (lastI || now)); lastI = now;
  rubLevel *= Math.pow(0.82, dt / 16);
  if (!active) { ['rustle', 'wind', 'creak', 'rumble', 'squeak'].forEach((k) => snd.set(k, 0)); return; }
  const d = active.d, m = d.mode;
  snd.set('rustle', m === 'rub' ? rubLevel : Math.max(0, cushV));
  snd.set('creak', m === 'stretch' ? creakLevel : 0, creakLevel * 0.8);
  if (m === 'press' && press && press.d === d && press.moved < 10 && now - press.t0 > 300) {
    if (!press.squished) { press.squished = true; snd.fx('squish'); }
    // 꾹 누르기: 300ms 넘게 가만히 → 그 자리가 눌림(1.2초면 가장 깊게)
    d.press.x = press.u; d.press.y = press.v; d.press.z = Math.min(1, d.press.z + dt / 1200);
    if (Math.random() < 0.05) sensor.vibrate(6);
  }
  // 휴대폰: 손가락이 인형을 가리지 않게 폰 동작으로(2026-12-06 소유자) — 눕히면 눌림, 가만히 감싸면 안김
  if (IS_MOBILE && sensor.on && m === 'press' && !(press && press.d === d)) {
    if (!d.pressPt) { const c = d.inside.filter(([u, y]) => Math.abs(u - 0.5) < 0.18 && y > 0.3 && y < 0.6); d.pressPt = c[(Math.random() * c.length) | 0] || [0.5, 0.45]; }
    const f = clamp((sensor.flat - 0.35) / 0.5, 0, 1);
    if (f > 0.05) { d.press.x = d.pressPt[0]; d.press.y = d.pressPt[1]; if (!d.flatOn && f > 0.4) { d.flatOn = true; snd.fx('squish'); } d.press.z = Math.max(d.press.z * 0.98, Math.min(1, d.press.z + dt / 1100 * f)); d.holdAt = now; }
    else if (d.flatOn) { d.flatOn = false; if (d.press.z > 0.15) { stamp(d, d.press.x, d.press.y, 20, 'b', 0.55 * d.press.z); d.n++; d.touched = true; snd.fx('unsquish'); } d.pressPt = null; }
  }
  if (m === 'press' && d.wheelDown && now - d.wheelAt > 450) { d.wheelDown = false; if (d.press.z > 0.15) { stamp(d, d.press.x, d.press.y, 20, 'b', 0.55 * d.press.z); d.n++; d.touched = true; snd.fx('unsquish'); } }
  if (m === 'shake' && d.wob && !(press && press.d === d)) { d.wob *= Math.pow(0.86, dt / 16); if (Math.abs(d.wob) < 0.01) d.wob = 0; }
  if (m === 'blow') {
    const bp = Math.max(sensor.micOn && sensor.blow > 0.3 ? sensor.blow : 0, holding('blow') ? 0.8 : 0);
    if (bp > 0) { const g = Math.sin(now / 90) * 0.5 + Math.sin(now / 37) * 0.5; kick(d, -bp * dt * 0.011 * (1 + g * 0.8), g * bp * dt * 0.007, g * bp * dt * 0.012); gust = Math.max(gust, bp); } // 바람에 뒤로 밀리며 팔랑
    if (bp > 0 && Math.random() < dt / 32) tearStep(d, bp);
    snd.set('wind', bp, bp * 0.4);
  } else snd.set('wind', 0);
  if (m === 'shake' && holding('shake') && now - holdAct.t > 500 && Math.random() < dt / 200) shakeNow(0.5);
  if (m === 'hug') {
    const on = hugIds.size >= 2 || (press && press.d === d && now - press.t0 > 400) || (d.hugUntil && now < d.hugUntil) || (IS_MOBILE && sensor.on && sensor.still > 0.6);
    d.hug += ((on ? 1 : 0) - d.hug) * Math.min(1, dt / 160);
    if (on) { d.hugT += dt; d.touched = true; if (Math.floor(d.hugT / 1100) > Math.floor((d.hugT - dt) / 1100)) beat(); }
  }
  if (m === 'roll') {
    const target = sensor.on ? clamp(sensor.tiltX / 0.6, -1, 1) : (d.rollDrag || d.keyRoll || 0);
    const prev = d.rz; d.rz += (target - d.rz) * Math.min(1, dt / 220);
    const v = Math.abs(d.rz - prev); d.rollT += v;
    if (v > 0.004 && Math.random() < v * 40) { // 구르면 아래쪽에 먼지 자국·먼지
      const pts = d.inside.filter(([, y]) => y < 0.35); const [u, y] = pts[(Math.random() * pts.length) | 0] || [0.5, 0.2];
      stamp(d, u, y, 9, 'r', 0.12); puff(d, u, y, 1, true); if (Math.random() < 0.25) snd.fx('thud', 0.3);
    }
    snd.set('rumble', Math.min(1, v * 70), d.rz * 0.3);
  } else snd.set('rumble', 0);
  if (m === 'pull') {
    const o0 = d.out; d.out += (d.outT - d.out) * Math.min(1, dt / 140);
    snd.set('squeak', Math.min(1, Math.abs(d.out - o0) * 60), d.out * 0.8);
    if (d.out > 0.95 && !d.found) { d.found = true; kick(d, -1.6, 0.8, 2.2); d.touched = true; beat([20, 80, 20]); snd.fx('pop'); }
  } else snd.set('squeak', 0);
  if (m === 'cover') { // 이불: 끌어 올린 만큼 덮임, 82% 넘게 덮으면 잠듦
    const c0 = d.cover; d.cover += (d.coverT - d.cover) * Math.min(1, dt / 160);
    snd.set('rustle', Math.min(1, Math.abs(d.cover - c0) * 40));
    if (d.cover > 0.82 && !d.slept) { d.slept = true; d.touched = true; beat([20, 80, 20]); snd.fx('chime', [79, 76, 72, 67], 0.32, 0.1); }
    blanketStep(d, now);
  }

  if (now - lastMeter > 500) {
    lastMeter = now; if (d.dirty) measure(d);
    const st = d.stats, sec = Math.round(d.hugT / 1000);
    const note = {
      rub: st.dirt ? t('손때 {p}%', { p: st.dirt }) : '',
      blow: st.tear ? t('해진 곳 {p}%', { p: st.tear }) : '',
      press: d.n ? t('{n}번 눌렀어요 · 납작해진 곳 {p}%', { n: d.n, p: st.flat }) : '',
      shake: d.n ? t('{n}번 흔들었어요 · 해진 틈 {p}%', { n: d.n, p: st.tear }) : '',
      hug: sec ? t('{s}초 동안 안았어요', { s: sec }) : (PC && Math.abs(d.circ || 0) > 0.4 ? t('한 바퀴까지 {p}%', { p: Math.min(99, Math.round(Math.abs(d.circ) / (Math.PI * 2) * 100)) }) : ''),
      tap: d.n ? t('{n}번 두드렸어요 · 반들해진 곳 {p}%', { n: d.n, p: st.flat }) : '',
      stretch: d.n || d.m ? t('{n}번 당겼어요', { n: d.n }) + (d.m ? t(' · 터진 실밥 {m}곳', { m: d.m }) : '') : '',
      roll: d.rollT > 0.05 ? t('소파 위를 굴렀어요 · 묻은 먼지 {p}%', { p: Math.max(1, st.dirt) }) : '',
      pull: d.found ? t('찾았다! 쿠션 틈에서 꺼냈어요') : '',
      cover: d.slept ? t('포근히 덮어 줬어요 · 잘 자') : d.cover > 0.05 ? t('이불 {p}%', { p: Math.round(d.cover / 0.82 * 100) }) : '',
    }[m];
    const pr = Math.min(1, progOf(d)), bar = $('.d-prog i', active.s);
    if (bar) bar.style.transform = `scaleX(${pr.toFixed(3)})`;
    if (pr >= 1 && !d.done) complete(d, active.s);
    if (note) { d.note = note + (d.done ? t(' · 다 채웠어요') : ''); $('.d-meter', active.s).textContent = d.note; }
  }
}

// ════════════════ 0 퇴근길, 아버지의 품 ════════════════
// 작가의 출발점: 어린 시절 아버지가 퇴근길에 몰래 건네주던 작은 장난감.
// 한 번만 꾹(1.3초, 2026-12-28 소유자: 처음이 너무 김) — 품이 열리면 나머지는 저절로 5초: 장난감을 건네받고 → 시간이 흘러 지금의 닳은 모습(실제 작품)으로. 건너뛰기 있음.
const CAP_OPEN = ['퇴근길, 아버지는 품 안에 무언가를 숨겨 왔습니다.'].map((l) => t(l));
const CAP_TIME = ['아버지가 몰래 건네준, 작은 장난감.', '다시 마주한 장난감은 도장이 벗겨지고,<br>여기저기 망가져 있었습니다.', '자란 나와 어린 나 사이의 거리.<br>당신에게도 그런 장난감이 있었나요?'].map((l) => t(l));
(() => {
  const s0 = $('#s0'), coat = $('#coat'), cap = $('#cap'), fg = $('#s0 .fg'), h0 = $('#h0'), go = $('#go1'), toy = $('#toy'), endEl = $('#s0end'), skip0 = $('#skip0');
  let phase = 'wait', open = 0, time = 0, held = false, last = performance.now(), lastBeat = 0, lastRustle = 0, capKey = '', started = false, dragX = null;
  const say = (html) => { if (html === capKey) return; capKey = html; cap.classList.remove('in'); setTimeout(() => { cap.innerHTML = html; cap.classList.add('in'); }, RM ? 0 : 260); };
  const hint = (k) => { h0.textContent = k ? t(k) : ''; };
  say(CAP_OPEN[0]); hint(PC ? '아버지의 코트 품을 마우스로 꾹 누르고 있어 보세요 (스페이스바도 돼요)' : '아버지의 코트 품을 꾹 누르고 있어 보세요');
  const arrive = () => { if (started) return; started = true; coat.classList.add('here'); snd.fx('rustle', 1); };
  const down = (e) => {
    if (phase === 'done' || (e.target && e.target.closest && e.target.closest('button,a,.ml-top'))) return;
    held = true; arrive(); dragX = e.clientX != null ? e.clientX : null; s0.classList.add('held');
  };
  const up = () => { held = false; dragX = null; s0.classList.remove('held'); if (phase === 'open' || phase === 'wait') hint(open > 0 ? '다시 꾹 누르면 이어져요' : null);};
  const move = (e) => { if (!held || dragX == null || phase === 'given' || phase === 'time') return; const dx = Math.abs(e.clientX - dragX); dragX = e.clientX; open = Math.min(1, open + dx / 900); };
  s0.addEventListener('pointerdown', down); s0.addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('keydown', (e) => { if (e.code === 'Space' && cur === 0 && !e.repeat) { e.preventDefault(); down(e); } });
  addEventListener('keyup', (e) => { if (e.code === 'Space' && cur === 0) up(); });
  // 처음 보이면 아버지가 어둠 속에서 다가옴
  new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { coat.classList.add('near'); if (phase === 'wait') setTimeout(() => { if (phase === 'wait' && !held) coach.once('coat', PC ? ['hold:' + t('마우스로 꾹 누르기'), 'space:' + t('스페이스바 누르고 있기')] : ['hold:' + t('품을 꾹 누르고 있기')]); }, 1400); } }), { threshold: 0.3 }).observe(coat);
  (function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (held && (phase === 'wait' || phase === 'open')) {
      phase = 'open'; open = Math.min(1, open + dt / 1.3);
      if (now - lastBeat > 620) { lastBeat = now; beat([25, 110, 25]); }
      if (now - lastRustle > 380 && open > 0.04) { lastRustle = now; snd.fx('rustle', 0.5 + open * 0.5); }
      hint(open < 0.5 ? '아버지의 심장 소리가 들려요. 그대로 누르고 있어요' : '품이 열리고 있어요');
      if (open >= 1) { phase = 'time'; held = false; s0.classList.remove('held'); coat.classList.add('opened', 'taken'); snd.fx('chime', [72, 76, 79, 84], 0.2, 0.15); beat([20, 80, 20]); say(CAP_TIME[0]); hint(''); }
    } else if (phase === 'time') {
      time = Math.min(1, time + dt / 5);
      const k = time < 0.36 ? 0 : time < 1 ? 1 : 2;
      if (CAP_TIME[k] !== capKey) { say(CAP_TIME[k]); beat([18, 90, 18]); }
      if (time >= 1) {
        phase = 'done'; held = false; s0.classList.remove('held'); s0.classList.add('fin'); hint(''); go.hidden = false; skip0.hidden = true; mark(0);
        snd.fx('chime', [79, 76, 72], 0.3, 0.1);
      }
    }
    // 화면에 반영: 코트가 열림(양쪽 섶이 바깥으로 돎), 장난감은 기억 속 새것 → 지금의 닳은 모습
    coat.style.setProperty('--o', open.toFixed(3)); C0.o = open; C0.taken = phase === 'time' || phase === 'done'; C0.fin = phase === 'done';
    C0.vis = coat.classList.contains('here') ? 1 : coat.classList.contains('near') ? 0.88 : 0.2;
    const age = clamp((time - 0.34) / 0.5, 0, 1);
    coat.style.setProperty('--age', age.toFixed(3)); C0.age = age;
    fg.style.strokeDashoffset = 245 * (1 - open);
  })(performance.now());
  const enter = async () => { await sensor.enable(); keepAwake(); goto(document.querySelector('.chap')); };
  go.addEventListener('click', enter); skip0.addEventListener('click', enter);
  if (location.hash.includes('debug')) window.__ml0 = { get open() { return open; }, set open(v) { open = v; }, get time() { return time; }, set time(v) { time = v; }, get phase() { return phase; }, set phase(v) { phase = v; } };
})();
// 휴대폰: 들어가기를 안 누르고 내려온 사람도 첫 탭에 센서 켜기
if (IS_MOBILE) addEventListener('click', () => { if (!sensor.on) sensor.enable(); }, { once: true });

// ════════════════ 2 서랍: 내려갈수록 열림(+ 몸 쪽으로 당기기) ════════════════
(() => {
  const s2 = $('#s2'), front = $('.front', s2), tag = $('#d-tag'); let base = null, opened = false, lastO = 0;
  (function tick() {
    requestAnimationFrame(tick);
    const r = s2.getBoundingClientRect(), H = innerHeight; if (r.bottom < 0 || r.top > H) { if (base !== null) snd.set('slide', 0); base = null; return; }
    const p = clamp(-r.top / Math.max(1, r.height - H), 0, 1);
    let tilt = 0; if (sensor.on) { if (base == null) base = sensor.tiltY; tilt = clamp((sensor.tiltY - base) / 0.6, 0, 1); }
    const o = Math.max(clamp((p - 0.1) / 0.55, 0, 1), tilt);
    front.style.transform = `translateY(${o * 100}%)`;
    snd.set('slide', Math.min(1, Math.abs(o - lastO) * 50)); lastO = o;
    if (o > 0.98 && !opened) { opened = true; tag.classList.add('show'); beat([15, 60, 15]); snd.fx('clunk'); setTimeout(() => snd.fx('chime', [72, 76, 79]), 200); mark(2); }
  })();
})();

// ════════════════ 3 소파: 쿠션은 내려갈수록 벌어짐(+ 기울이기) ════════════════
let cushV = 0;
(function cushTick() {
  requestAnimationFrame(cushTick); cushV *= 0.85;
  document.querySelectorAll('.dsec').forEach((s) => {
    const l = $('.cush.l', s); if (!l) return; const r = $('.cush.r', s);
    const rr = s.getBoundingClientRect(); if (rr.bottom < 0 || rr.top > innerHeight) return;
    const p = parseFloat(s.style.getPropertyValue('--p')) || 0;
    const part = Math.max(clamp((p - 0.04) / 0.3, 0, 1), sensor.on ? clamp(Math.abs(sensor.tiltX) / 0.45, 0, 1) : 0);
    l.style.transform = `translateX(${-part * 96}%)`; r.style.transform = `translateX(${part * 96}%)`;
    cushV = Math.max(cushV, Math.min(1, Math.abs(part - (s._part || 0)) * 25)); s._part = part;
  });
})();
// ════════════════ 4 은빛 바닥: 입김 흐림 + 기울이면 빛 ════════════════
document.querySelectorAll('.fsec').forEach((s) => {
  const ph = $('.ph', s), fc = $('.fog', s), fx = fc.getContext('2d'), sheen = $('.sheen', s), img = $('img', ph); let down = false;
  const size = () => { fc.width = Math.max(1, ph.clientWidth >> 1); fc.height = Math.max(1, ph.clientHeight >> 1); };
  new ResizeObserver(size).observe(ph);
  const fog = (e) => { const r = ph.getBoundingClientRect(), x = (e.clientX - r.left) / 2, y = (e.clientY - r.top) / 2; const g = fx.createRadialGradient(x, y, 0, x, y, 40); g.addColorStop(0, 'rgba(235,238,240,.5)'); g.addColorStop(1, 'rgba(235,238,240,0)'); fx.fillStyle = g; fx.beginPath(); fx.arc(x, y, 40, 0, 6.3); fx.fill(); };
  ph.addEventListener('pointerdown', (e) => { down = true; fog(e); snd.fx('breath'); if (Math.random() < 0.6) snd.fx('ding'); });
  ph.addEventListener('pointermove', (e) => { if (down || e.pointerType === 'mouse') fog(e); });
  addEventListener('pointerup', () => { down = false; });
  (function tick() {
    requestAnimationFrame(tick); const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    fx.globalCompositeOperation = 'destination-out'; fx.fillStyle = 'rgba(0,0,0,.025)'; fx.fillRect(0, 0, fc.width, fc.height); fx.globalCompositeOperation = 'source-over';
    const p = clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
    const tilt = sensor.on ? sensor.tiltX : (mouse ? mouse.x : Math.sin(performance.now() / 1600) * 0.4);
    sheen.style.transform = `translateX(${tilt * 40}%)`; img.style.transform = `scale(${1.08 - p * 0.08})`;
  })();
});
// 잠들기
let sleeping = false, sleepAt = 0, sleepIv = 0, palm = false, sleepHow = '';
const sl = $('#ml-sleep'), slT = $('.ml-sleep-t', sl), slH = $('.ml-sleep-h', sl), h5 = $('#h5'), s4s = $('#s4s');
const inSleepSec = () => { const r = s4s.getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4; };
function sleep(how) {
  if (sleeping) return; sleeping = true; sleepAt = Date.now();
  sleepHow = how; slH.textContent = t(how === 'palm' ? '손을 떼면 깨어나요' : how === 'face' ? '들어 올리면 깨어나요' : how === 'idle' ? '마우스를 움직이면 깨어나요' : '화면을 누르면 깨어나요');
  sl.hidden = false; slT.textContent = '00:00'; keepAwake(); snd.scene('sleep');
  clearInterval(sleepIv); sleepIv = setInterval(() => {
    const s = Math.floor((Date.now() - sleepAt) / 1000); slT.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    if (s >= 600) wake();
  }, 1000);
}
function wake() {
  if (!sleeping) return; sleeping = false; clearInterval(sleepIv); sl.hidden = true;
  const s = Math.max(1, Math.floor((Date.now() - sleepAt) / 1000)), m = Math.floor(s / 60);
  h5.textContent = m ? t('{m}분 {s}초 동안 곁에 있었어요', { m, s: s % 60 }) : t('{s}초 동안 곁에 있었어요', { s }); snd.scene('floor'); snd.fx('wake'); beat([20, 100, 20]); mark(4);
}
$('#sleepbtn').onclick = () => { h5.textContent = t('들어 올리면 깨어나요'); setTimeout(() => sleep('btn'), RM ? 0 : 1500); };
sl.addEventListener('pointerdown', () => { if (!palm) wake(); });
if (PC) {
  setInterval(() => {
    const now = performance.now();
    if (sleeping) { if (sleepHow === 'idle' && now - lastInput < 400) wake(); return; }
    if (!inSleepSec()) return;
    const idle = (now - lastInput) / 1000;
    if (idle >= 10) sleep('idle'); else if (idle >= 3) h5.textContent = t('{s}초 뒤 잠들어요', { s: Math.ceil(10 - idle) });
  }, 250);
  document.addEventListener('visibilitychange', () => { // 노트북을 덮으면(화면이 꺼지면) 잠들고, 열면 깨어남
    if (document.hidden) { if (inSleepSec() && !sleeping) { sleep('lid'); } }
    else if (sleeping && sleepHow === 'lid') wake();
  });
}
sensor.onFaceDown((down) => { if (!inSleepSec() && !sleeping) return; if (down) sleep('face'); else wake(); });
addEventListener('touchstart', (e) => {
  if (!inSleepSec() || sleeping) return;
  const big = [...e.touches].some((t) => (t.radiusX || 0) > 30);
  if (e.touches.length >= 3 || big) { palm = true; sleep('palm'); }
}, { passive: true });
addEventListener('touchend', (e) => { if (palm && e.touches.length === 0) { palm = false; wake(); } }, { passive: true });

// ════════════════ 5 남긴 자국 + 나의 인형 ════════════════
if (!PH_OFF) photo = makePhoto({ t, artist: ARTIST, mobile: IS_MOBILE, snd, names: Object.fromEntries([...WALL, ...SOFA].map((k) => [k, W[k][0]])), order: [...WALL, ...SOFA], isDone: (id) => friends().includes(id),
  load: async (id) => { wantNear.add(id); for (let i = 0; i < 5; i++) { const d = dolls.get(id) || await makeDoll(id); if (d) return d; await new Promise((r) => setTimeout(r, 800)); } return null; },
  release: (id) => { const s = dsecs.find((x) => x.dataset.doll === id), r = s && s.getBoundingClientRect(); if (!r || r.top > innerHeight * 4 || r.bottom < -innerHeight * 4) { wantNear.delete(id); dropDoll(id); } } });
new IntersectionObserver((es) => {
  if (!es[0].isIntersecting) return; const rows = [];
  for (const id of [...WALL, ...SOFA]) { const d = dollOf(id); if (!d || !d.note) continue; rows.push(`<li><b>${W[id][0]}</b><span>${d.note}</span></li>`); }
  if (photo) { const gi = $('#gift'); gi.innerHTML = `<h2 class="sc-title" style="margin-top:34px">${t('선물 · 인형과 함께 사진 한 장')}</h2><p class="sc-lead">${t('인형의 체험을 다 채울 때마다 함께 찍을 수 있는 친구가 늘어나요.')}</p>${photo.friends()}<p class="hint" style="font-size:12px;color:#999">${t('사진은 이 기기 안에서만 만들어지고, 어디에도 보내지 않아요.')}</p>`; gi.onclick = (e) => { const b = e.target.closest('.ph-f'); if (b && !b.disabled) photo.open(b.dataset.id); }; }
  const nd = [...dolls.values(), ...KEEP.values()].filter((d) => d.done).length;
  $('#marks').innerHTML = rows.length ? `<ul>${rows.join('')}</ul>${nd ? `<p class="marks-done">${t('다 채운 인형 {n} / {m}', { n: nd, m: WALL.length + SOFA.length })}</p>` : ''}<p class="sc-lead">${t('당신의 손이 지나간 자리예요. 인형들은 이렇게 사랑받아 왔어요.')}</p>` : `<p class="sc-lead">${t('아직 만진 인형이 없어요. 위로 올라가 한 번 만져 보세요.')}</p>`;
}, { threshold: 0.1 }).observe($('#s5'));
(() => {
  const inp = $('#myname'), tc = $('#tagcv'), x = tc.getContext('2d'), sew = $('#sew'), keep = $('#keep');
  const saved = store.get('valix-muchloved-tag'); if (saved) inp.value = saved;
  const today = new Date(); const ds = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
  let prog = 0, holding = false, lastStitch = 0, doneTag = false;
  function draw() {
    x.clearRect(0, 0, 640, 400);
    x.fillStyle = '#f2f0ec'; x.beginPath(); x.roundRect(10, 10, 620, 380, 8); x.fill();
    x.globalAlpha = 0.05; x.fillStyle = '#000'; for (let i = 0; i < 380; i += 3) x.fillRect(10, 10 + i, 620, 1); x.globalAlpha = 1;
    x.fillStyle = '#111'; x.textAlign = 'center';
    x.font = '700 54px Pretendard, sans-serif'; x.fillText(inp.value.trim() || t('이름'), 320, 190);
    x.font = '400 20px Pretendard, sans-serif'; x.fillStyle = '#555'; x.fillText(ds, 320, 240);
    x.font = '700 16px Pretendard, sans-serif'; x.fillText('M U C H   L O V E D', 320, 300);
    const P = [[34, 34], [606, 34], [606, 366], [34, 366], [34, 34]];
    const L = 2 * (572 + 332); let need = prog * L; x.strokeStyle = '#7d7a74'; x.lineWidth = 3; x.setLineDash([12, 9]); x.beginPath(); x.moveTo(34, 34);
    for (let i = 1; i < P.length && need > 0; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; const seg = Math.hypot(bx - ax, by - ay), f = Math.min(1, need / seg); x.lineTo(ax + (bx - ax) * f, ay + (by - ay) * f); need -= seg; }
    x.stroke(); x.setLineDash([]);
  }
  draw(); inp.addEventListener('input', draw);
  (function tick() {
    requestAnimationFrame(tick);
    if (!holding || doneTag) return; const now = performance.now();
    prog = Math.min(1, prog + 1 / 300); draw();
    if (now - lastStitch > 250) { lastStitch = now; sensor.vibrate(6); snd.fx('stitch'); }
    if (prog >= 1) {
      doneTag = true; holding = false; sew.textContent = t('완성했어요'); sew.disabled = true; beat([20, 80, 20]); snd.fx('chime', [72, 76, 79, 84], 0.18);
      store.set('valix-muchloved-tag', inp.value.trim());
      try { keep.href = tc.toDataURL('image/png'); keep.hidden = false; } catch (e) {}
      mark(5);
    }
  })();
  const on = (e) => { e.preventDefault(); if (!doneTag) holding = true; }, off = () => { holding = false; };
  sew.addEventListener('pointerdown', on); sew.addEventListener('pointerup', off); sew.addEventListener('pointerleave', off); sew.addEventListener('pointercancel', off);
})();

// ════════════════ 6 맺음 · 나가기 ════════════════
new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) mark(6); }), { threshold: 0.3 }).observe($('#s6'));
document.querySelectorAll('.ml-exit').forEach((a) => a.addEventListener('click', (e) => {
  if (IN_FRAME) { e.preventDefault(); try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (err) {} setTimeout(() => (location.href = './'), 600); }
}));
(() => {
  const top = $('.ml-top'); let y0 = scrollY;
  addEventListener('scroll', () => { if (!IS_MOBILE) return; const y = scrollY; if (y < 120) top.classList.remove('hide'); else if (y - y0 > 24) top.classList.add('hide'); else if (y0 - y > 14) top.classList.remove('hide'); y0 = y; }, { passive: true });
})();
// ── 소리: 첫 터치에 켜짐(소리 끄기를 고른 사람은 그대로), 상단 버튼으로 켜고 끄기
const sb = $('#ml-snd');
const sbUI = () => { sb.classList.toggle('on', snd.on); sb.setAttribute('aria-pressed', String(snd.on)); sb.textContent = t(snd.on ? '소리 켜짐' : '소리 꺼짐'); };
sb.addEventListener('click', async (e) => { e.stopPropagation(); if (snd.on) { snd.stop(); try { localStorage.setItem('xpace-sound', 'off'); } catch (err) {} } else { try { localStorage.setItem('xpace-sound', 'on'); } catch (err) {} await snd.start(); snd.scene(['intro', 'wall', 'drawer', 'sofa', 'floor', 'end', 'end'][Math.max(0, cur)] || 'intro'); } sbUI(); });
const firstTouch = async (e) => { if (e.target === sb || snd.on || !snd.allowed()) return; await snd.start(); snd.scene(['intro', 'wall', 'drawer', 'sofa', 'floor', 'end', 'end'][Math.max(0, cur)] || 'intro'); sbUI(); };
addEventListener('pointerdown', firstTouch, true); addEventListener('keydown', firstTouch, true);
sbUI();
document.title = `MUCH LOVED — ${ARTIST} | ARTMOS`;
{ const dm = document.querySelector('meta[name=description]'); if (dm) dm.content = t('닳고 해진 애착 인형을 손끝으로 다시 만나는 온라인 전시. 김규진 《MUCH LOVED》.'); }
langSwitcher($('.ml-top'), { before: sb, cls: 'ml-lang' });
$('.ml-sleep-h').textContent = t('들어 올리면 깨어나요');
if (location.hash.includes('debug')) window.__ml = { photo, complete, dsecs, sensor, dolls, renderer, KEEP, get active() { return active; }, scene, furShell, tearStep, shakeNow, stamp, measure, resetDoll, hugIds, tapAt, puff, kick, renderer, get gust() { return gust; }, snd, get cur() { return cur; }, set turn(v) { dbgTurn = v; } };
