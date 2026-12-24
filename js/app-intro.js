// 앱 첫 화면 인트로: 어둠에서 빛이 터지며 → ARTMOS (앱을 켤 때마다 한 번)
// 2026-12-21 소유자: 'ART COSMOS' 장면을 없애고 바로 ARTMOS, 소리는 더 낮은 음으로, 우주 효과를 더 → 앞의 은하 장면도 빼고 터지는 부분만, 구분되어 보이지 않게 자연스럽게.
// 1) 누를 것 없이 바로 시작. 빛 한 점이 부풀어 터지고, 같은 움직임 안에서 별이 뒤로 흐르고 성운이 드러나고 ARTMOS가 퍼져 나옴 → 카피 → 저절로 앱.
//    장면을 나누지 않음: 모든 값이 시간에 따라 끊김 없이 변하고(if로 갈리는 곳 없음), 로고는 처음부터 마지막 자리에 있고 빛도 그 자리에서 터짐.
//    건너뛸 수 없음(소유자: 꼭 끝까지 봄).
// 2) 그림: WebGL 한 캔버스(라이브러리 없음). 별·은하 먼지는 위치를 모두 그래픽 칩이 시간으로 계산하고, 성운 무늬는 처음 한 번만 만들어 둠.
//    느린 기기는 해상도를 저절로 낮춤. WebGL이 안 되면 검은 화면에 글자만. 색은 흰색·회색·검정만.
// 3) 소리: assets/intro/opening.mp3 한 개 — earshot(MIT)으로 만든 소리를 낮은 A 조로 섞음(tools/intro-sound). 가장 밝은 때가 T.hit과 같아야 함.
//    기기가 막으면 화면을 한 번 만질 때 지금 장면에 맞는 자리부터 이어서 남.
// 모션 줄이기: 멈춘 별하늘에 글자만. 소리 끄기(xpace-sound=off): 소리만 없음.
(() => {
  const L = (() => { // 앱(i18n.js)과 같은 순서: 주소 ?lang= → 지난번 선택 → 기기 언어 → 한국어
    const ok = (l) => ['ko', 'en', 'zh', 'ja'].includes(l);
    try { const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q; const s = localStorage.getItem('xpace-lang'); if (ok(s)) return s; } catch (e) {}
    const n = (navigator.language || 'ko').slice(0, 2).toLowerCase(); return ok(n) ? n : 'ko';
  })();
  const COPY = {
    ko: ['세상의 예술을 가까이 만나는 공간'],
    en: ['A space to meet the world’s art up close'],
    zh: ['近距离遇见世界艺术的空间'],
    ja: ['世界のアートに、もっと近くで出会える場所'],
  };
  const C = COPY[L] || COPY.ko;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || (() => { try { return localStorage.getItem('valix-motion') === 'reduce'; } catch (e) { return false; } })();
  const soundOn = (() => { try { return localStorage.getItem('xpace-sound') !== 'off'; } catch (e) { return true; } })();
  // 전체 인트로는 처음 설치했을 때와 마지막으로 본 지 하루가 지났을 때만. 그 사이에는 로고만 잠깐. (?intro=full / ?intro=short 로 시험)
  const KEY = 'valix-intro-at', DAY = 864e5;
  const brief = (() => {
    const q = new URLSearchParams(location.search).get('intro'); if (q === 'full') return false; if (q === 'short') return true;
    // 로그인 전(저장된 로그인 세션이 없음)에는 늘 전체 인트로(2026-11-17 소유자). 하루 규칙은 로그인한 사람에게만.
    let signedIn = false; try { signedIn = Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k) || k === 'artmos-authtest-user'); } catch (e) {}
    if (!signedIn) return false;
    let last = 0; try { last = +localStorage.getItem(KEY) || 0; } catch (e) {}
    return !!last && Date.now() - last >= 0 && Date.now() - last < DAY;
  })();
  const T = { hit: 420, letters: 330, copy: 1750, end: 3500 }; // ms (연출이 시작된 순간부터)
  const WAIT = 200, WAIT_MAX = 800, TAIL = 1000; // 소리·글꼴을 기다리는 짧은 틈(길어도 0.8초) / 연출 끝난 뒤 머무는 시간(ms)

  const css = `
  .ai{position:fixed;inset:0;z-index:80;background:#000;overflow:hidden;color:#fff;font-family:Pretendard,-apple-system,'Apple SD Gothic Neo',sans-serif;transition:opacity .7s ease;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;cursor:default;-webkit-tap-highlight-color:transparent;outline:none}
  .ai.out{opacity:0;pointer-events:none}
  .ai canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:transform .9s cubic-bezier(.55,0,.8,.4)}
  .ai.out canvas{transform:scale(1.35)}
  .ai .cam,.ai .zoom{position:absolute;inset:0;pointer-events:none}
  .ai .cam{transition:transform .9s cubic-bezier(.55,0,.8,.4),opacity .8s ease-in}
  .ai.run .zoom{animation:aiPush 5.4s cubic-bezier(.25,.1,.3,1) both}
  .ai.out .cam{transform:scale(1.18);opacity:0}
  @keyframes aiPush{from{transform:scale(.94)}to{transform:scale(1.06)}}
  .ai.rm.out canvas{transform:none}.ai.rm .zoom{animation:none}.ai.rm .cam{transition:opacity .7s}.ai.rm.out .cam{transform:none}
  @font-face{font-family:'ARTMOS Michroma';src:url('assets/fonts/michroma-latin-400.woff2') format('woff2');font-display:block}
  .ai .stage{position:absolute;left:0;right:0;top:calc(50% - 170px);width:100%;height:140px;display:flex;align-items:center;justify-content:center;pointer-events:none}
  .ai:not(.run) .stage{visibility:hidden}
  .ai .word{position:relative;display:flex;align-items:center;font-family:'ARTMOS Michroma','Michroma',sans-serif;font-weight:400;font-size:calc(clamp(22px,7vw,56px) * 1.35);letter-spacing:.18em;white-space:nowrap;-webkit-text-stroke:.055em currentColor}
  .ai .live{transform:scale(.88);transition:transform 3s cubic-bezier(.16,.8,.24,1)}
  .ai .live.big{transform:scale(1)}
  .ai .ch{display:inline-block;opacity:0;transform:translateX(var(--dx,0)) scale(.9);transition:transform 2.4s cubic-bezier(.16,.8,.24,1),opacity 1.3s cubic-bezier(.4,0,.5,1)}
  .ai .ch.on{opacity:1;transform:none}
  .ai.run .ch,.ai.run .live,.ai.run .copy{will-change:transform,opacity}
  .ai .copy{position:absolute;left:0;right:0;top:calc(50% - 16px);text-align:center;padding:0 28px;opacity:0;transform:translateY(8px);transition:opacity 1.5s ease,transform 1.5s cubic-bezier(.2,.7,.2,1);pointer-events:none}
  .ai.copyon .copy{opacity:1;transform:none}
  .ai .copy b{display:block;font-weight:400;font-size:clamp(17px,4.8vw,22px);line-height:1.5;color:#e9e9ee;letter-spacing:.02em}
  .ai.run:not(.brief) .by{animation:aiBy 1.8s .5s ease both}
  @keyframes aiBy{from{opacity:0}}
  .ai:not(.run) .by{visibility:hidden}
  .ai .by{position:absolute;left:0;right:0;text-align:center;bottom:calc(env(safe-area-inset-bottom,0px) + 30px);font-size:11px;letter-spacing:.3em;color:#fff;opacity:.85;pointer-events:none}
  .ai.brief .live{transition:none}
  .ai.brief .stage{top:calc(50% - 70px)}
  .ai.brief .ch{transform:none;transition:opacity .55s}
  .ai.brief canvas,.ai.brief .copy{display:none}
  .ai.rm .live{transition:none}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const el = document.createElement('div'); el.className = 'ai' + (reduce ? ' rm' : '') + (brief ? ' brief' : ''); el.dataset.phase = 'idle';
  el.setAttribute('aria-label', 'ARTMOS');
  el.innerHTML = `<canvas></canvas>
    <div class="cam"><div class="zoom">
    <div class="stage"><div class="word live" aria-hidden="true">${[...'ARTMOS'].map((t, i) => `<span class="ch" style="--dx:${((2.5 - i) * 0.22).toFixed(2)}em">${t}</span>`).join('')}</div></div>
    <div class="copy"><b>${C[0]}</b></div>
    </div></div>
    <p class="by">ARTMOS · BY VALIX LAB</p>`;
  document.body.appendChild(el);
  const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
  let fontOK = false; try { document.fonts.load("40px 'ARTMOS Michroma'").catch(() => {}).then(() => { fontOK = true; }); } catch (e) { fontOK = true; }

  // ---------- 화면: 성운 → 별 → 먼지 → 작은 빛·행성 ----------
  const cv = $('canvas'); let dpr = Math.min(devicePixelRatio || 1, 1.5), W = 0, H = 0;
  const NS = 420, ND = 1100;
  const space = brief ? null : (() => { try { return makeSpace(); } catch (e) { return null; } })();
  if (!space) cv.style.display = 'none';
  function makeSpace() {
    const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    const prog = (vs, fs) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([t, src]) => { const o = gl.createShader(t); gl.shaderSource(o, 'precision highp float;\n' + src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const QUAD = 'attribute vec4 a; varying vec2 v; void main(){ v = a.xy; gl_Position = vec4(a.xy, 0., 1.); }';
    const DOT = 'varying float al; void main(){ float d = length(gl_PointCoord - .5) * 2.; float k = max(0., 1. - d); gl_FragColor = vec4(vec3(1.), 1.) * al * k * k * 1.6; }';
    // 성운 무늬(이어 붙여도 자국 없는 구름) — 한 번만 그려 둠
    const cloud = prog(QUAD, `varying vec2 v;
      float h(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
      float n(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 j = mod(i + 1., w); i = mod(i, w);
        return mix(mix(h(i), h(vec2(j.x, i.y)), f.x), mix(h(vec2(i.x, j.y)), h(j), f.x), f.y); }
      float fb(vec2 p, float w){ float s = 0., a = .5; for (int i = 0; i < 6; i++) { s += a * n(p, w); p *= 2.; w *= 2.; a *= .52; } return s; }
      void main(){ vec2 p = v * .5 + .5; vec2 q = vec2(fb(p * 4., 4.), fb(p * 4. + 7., 4.));
        float c = fb(p * 4. + q * 3., 4.); float r = 1. - abs(2. * fb(p * 5. + q * 2., 5.) - 1.);
        gl_FragColor = vec4(smoothstep(.38, .82, c), pow(r, 5.), smoothstep(.3, .7, q.x), 1.); }`);
    // 성운을 화면에: 두 겹이 서로 다른 빠르기로 돌며 다가옴
    const neb = prog(QUAD, `varying vec2 v; uniform sampler2D tx; uniform vec2 asp; uniform float t, amt, R0, cy;
      mat2 R(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
      void main(){ vec2 p = v * asp - vec2(0., cy); float r = length(p);
        vec3 a = texture2D(tx, R(t * .035 + .4) * p * (.34 - t * .008) + .5).rgb;
        vec3 b = texture2D(tx, R(-t * .02 + .8) * p * (.6 - t * .016) + .2).rgb;
        float c = a.r * a.r * (.35 + .9 * b.g) + a.g * b.r * .55; c *= .35 + .65 * a.b;
        float shape = exp(-r * r / (R0 * R0)) * (.5 + .5 * exp(-r * r * .6)); // 빛이 퍼지는 만큼 드러남
        c *= shape * amt; gl_FragColor = vec4(vec3(c), 1.); }`);
    // 별: 앞으로 지나감. 점으로 한 번, 빠를 때는 꼬리(선)로 한 번 더. a = 방향, 거리, 깊이, 꼬리 쪽인지
    const STAR = `attribute vec4 a; uniform vec2 asp; uniform float D, L, line, px, fade, t, cy; varying float al;
      void main(){ float z = fract(a.z - D) * .97 + .03; float zz = min(1.15, z + a.w * L);
        float r = a.y * .16 / zz; vec2 p = vec2(cos(a.x + t * .012), sin(a.x + t * .012)) * r + vec2(0., cy);
        float near = 1. - z; float tw = .75 + .25 * sin(t * (2. + a.y * 5.) + a.x * 40.);
        al = smoothstep(0., .25, near) * (.25 + .75 * near) * fade * tw;
        if (line > .5) al *= (1. - a.w) * min(1., L * 7.) * .2;
        gl_Position = vec4(p / asp, 0., 1.); gl_PointSize = (1.4 + 2.2 * near * near * (.4 + a.y)) * px; }`;
    const star = prog(STAR, DOT), streak = prog(STAR, 'varying float al; void main(){ gl_FragColor = vec4(al); }');
    // 먼지: 가운데 한 점에서 사방으로 부드럽게 퍼짐(b = 퍼진 정도, al은 천천히 가라앉음). a = 거리, 난수 셋
    const dust = prog(`attribute vec4 a; uniform vec2 asp; uniform float t, b, px, glow, cy; varying float al;
      void main(){ float ph = a.y * 6.2832 + t * .1, c = a.z * 2. - 1., s = sqrt(1. - c * c), k = a.w;
        vec3 p = vec3(cos(ph) * s, c, sin(ph) * s) * ((.12 + 2.1 * a.x * a.x) * b + .04 * t * a.x);
        float w = 1. / max(.25, 1.9 + p.z); al = (.3 + .7 * k) * glow * min(1.4, w * 1.6) * smoothstep(.02, .55, length(p.xy));
        gl_Position = vec4((p.xy * w * 1.55 + vec2(0., cy)) / asp, 0., 1.); gl_PointSize = (1.1 + 1.9 * k * k) * (w * 1.7) * px; }`, DOT);
    // 앞쪽 빛: 작은 빛 한 점(f)만 + 아래 행성 가장자리는 가늘고 어둡게(뒤의 별을 가림)
    // 소유자(2026-12-21): '신이 온 것 같은 느낌'을 줄임 → 후광 고리·가로 빛줄기·로고 뒤 큰 빛·해돋이 같은 빛을 쓰지 않음. 밝기는 성운 안쪽에서 번지게.
    const glow = prog(QUAD, `varying vec2 v; uniform vec2 asp; uniform float f, rise, cy;
      void main(){ vec2 p = v * asp, o = p - vec2(0., cy); float r = length(o);
        float c = f * (.5 * exp(-r * r * 130.) + .2 * exp(-r * 7.));
        c = 1. - exp(-c * 1.35); float al = 0.;
        float RR = 2.5; vec2 q = p - vec2(0., -asp.y - RR + mix(.1, .3, rise)); float d = length(q) - RR;
        float sun = .3 + .2 * exp(-pow((p.x + .35) * 1.2, 2.));
        float inn = smoothstep(.004, -.004, d); al = inn * step(.001, rise);
        float rim = (d > 0. ? exp(-d * 40.) * .4 + exp(-d * 160.) * .5 : exp(d * 60.) * .4) * sun * rise;
        c = c * (1. - al * .8) + rim; gl_FragColor = vec4(vec3(c), al); }`);
    const buf = (arr) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return b; };
    const R = Math.random, sp = [], sl = [], dd = [];
    for (let i = 0; i < NS; i++) { const an = R() * 6.283, d = .06 + Math.pow(R(), .6) * 1.5, z = R(); sp.push(an, d, z, 0); sl.push(an, d, z, 0, an, d, z, 1); }
    for (let i = 0; i < ND; i++) dd.push(R(), R(), R(), R());
    const bq = buf([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]), bs = buf(sp), bl = buf(sl), bd = buf(dd);
    gl.enableVertexAttribArray(0);
    const use = (o, b, set, mode, n) => { gl.useProgram(o.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); for (const k in set) { const l = o.u[k], x = set[k]; if (l) Array.isArray(x) ? gl.uniform2f(l, x[0], x[1]) : gl.uniform1f(l, x); } gl.drawArrays(mode, 0, n); };
    const TX = 512, tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TX, TX, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, TX, TX); use(cloud, bq, {}, gl.TRIANGLES, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const cl = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
    return {
      draw(t) { // t: 연출이 시작된 뒤 흐른 초 — 그림은 이 값만으로 정해짐
        const m = Math.min(W, H) / 2, asp = [W / 2 / m, H / 2 / m], cy = 100 / m, px = dpr * Math.max(.9, Math.min(1.5, m / 195)), h = T.hit / 1000;
        const puff = (k) => { const x = t / k; return x * Math.exp(1 - x); }; // 0에서 부드럽게 올라 k초에 1, 그 뒤 천천히 잦아듦
        const out = (k) => 1 - (1 + k * t) * Math.exp(-k * t); // 부드럽게 출발해 부드럽게 멈춤(0→1)
        const f = puff(h), v = .025 + .42 * puff(h * 1.4), kv = 1 / (h * 1.4), D = .025 * t + .42 * Math.E / kv * out(kv), L = v * .2, seen = sm(t / .5);
        gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
        use(neb, bq, { asp, cy, t: t + 1, amt: .5 + .55 * f, R0: .05 + 3.2 * out(1.5) }, gl.TRIANGLES, 3);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        const line = sm((L - .012) / .04); // 꼬리는 빨라지면 나타났다가 느려지며 스르르 사라짐
        if (line > .01) use(streak, bl, { asp, cy, D, L, line: 1, px, fade: seen * line, t }, gl.LINES, NS * 2);
        use(star, bs, { asp, cy, D, L, line: 0, px, fade: seen * .7, t }, gl.POINTS, NS);
        use(dust, bd, { asp, cy, t, b: out(2.2), glow: .38 * puff(.7) + .08 * sm((t - .8) / 1.5), px }, gl.POINTS, ND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        use(glow, bq, { asp, cy, f, rise: sm((t - .9) / 2.4) }, gl.TRIANGLES, 3);
      },
      free() { try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) {} },
    };
  }
  const size = () => { W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr)); };

  // ---------- 소리: 만들어 둔 한 줄을 장면에 맞춰 냄 ----------
  let ac = null, abuf = null, playing = false, sndReady = !soundOn || brief, sBase = 0;
  function play() { // 소리가 준비되고 기기가 허락한 순간, 지금 장면에 맞는 자리부터
    if (playing || !abuf || !ac || ac.state !== 'running' || phase !== 'run' || closing) return;
    const at = sBase + Math.max(0, (performance.now() - tRun) / 1000); if (at > abuf.duration - 0.4) return;
    playing = true;
    try { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = abuf; g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.75, ac.currentTime + 0.04); s.connect(g); g.connect(ac.destination); s.start(0, at); } catch (e) {}
  }
  function wake() { // 자동재생이 막힌 기기는 화면을 만질 때 풀림
    if (!ac) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try { if (ac.state !== 'running') ac.resume().then(play, () => {}); } catch (e) {}
    play();
  }
  if (!sndReady) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)(); ac.onstatechange = () => play();
      fetch(new URL('../assets/intro/opening.mp3', import.meta.url)).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then((d) => new Promise((ok, no) => ac.decodeAudioData(d, ok, no))).then((b) => { abuf = b; play(); }).catch(() => {}).then(() => { sndReady = true; });
    } catch (e) { ac = null; sndReady = true; }
  }

  // ---------- 진행: 대기(아주 짧게) → 연출(run) → 앱 ----------
  let phase = 'idle', raf = 0, lt = 0, t0 = 0, tRun = 0, ev = [], evI = 0, closing = false, qN = 0, qAcc = 0;
  const setPhase = (v) => { phase = v; el.dataset.phase = v; }; setPhase('idle');
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); wake(); }); // 소리만 풀림(건너뛰기 없음)
  el.addEventListener('pointerup', wake); el.addEventListener('touchend', wake); // 손을 뗄 때만 소리를 허락하는 기기
  el.addEventListener('contextmenu', (e) => e.preventDefault());

  function finish() {
    if (closing) return; closing = true; el.classList.add('out');
    setTimeout(() => {
      cancelAnimationFrame(raf); space?.free(); el.remove(); st.remove();
      if (ac && ac.state !== 'closed') setTimeout(() => ac.close().catch(() => {}), 4000);
    }, 720);
  }
  function commit(now) { // 연출 시작
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    setPhase('run'); el.classList.add('run'); tRun = now;
    const live = $('.live'), ch = $$('.live .ch'), E = (ms, fn) => ev.push([ms, fn]);
    if (reduce) {
      sBase = T.hit / 1000;
      E(80, () => { ch.forEach((c) => c.classList.add('on')); live.classList.add('big'); el.classList.add('copyon'); });
      E(2300, finish);
    } else {
      E(T.letters, () => live.classList.add('big')); E(T.hit, () => { try { navigator.vibrate && navigator.vibrate(25); } catch (e) {} });
      ch.forEach((c, i) => E(T.letters + Math.abs(i - 2.5) * 70, () => c.classList.add('on'))); // 가운데 글자부터 빛에서 퍼져 나옴
      E(T.copy, () => el.classList.add('copyon'));
      E(T.end + TAIL, finish);
    }
    ev.sort((a, b) => a[0] - b[0]); wake();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (cv.clientWidth !== W || cv.clientHeight !== H) size(); // 화면 크기가 늦게 정해지는 기기가 있어 매번 확인
    if (!t0) t0 = now; const dt = Math.min(0.1, (now - (lt || now)) / 1000); lt = now;
    if (phase === 'idle') { const w = now - t0; if (!document.hidden && w >= WAIT && ((sndReady && fontOK) || w >= WAIT_MAX)) commit(now); else return; }
    if (dpr > 1 && ++qN > 8) { qAcc += dt; if (qN === 32) { if (qAcc / 24 > 0.024) { dpr = 1; size(); } qN = 8; qAcc = 0; } } // 느린 기기: 해상도를 낮춤
    const tr = now - tRun;
    while (evI < ev.length && tr >= ev[evI][0]) ev[evI++][1]();
    if (space) { if (!reduce) space.draw(tr / 1000); else if (!frame.still || frame.still !== W + 'x' + H) { frame.still = W + 'x' + H; space.draw(4); } }
  }
  if (brief) { // 평소: 검은 화면에 ARTMOS가 잠깐 떴다가 바로 앱으로 (누를 것 없음)
    setPhase('run'); el.classList.add('run'); $('.live').classList.add('big');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.live .ch').forEach((x) => x.classList.add('on'))));
    setTimeout(finish, 1000);
  } else raf = requestAnimationFrame(frame);
})();
