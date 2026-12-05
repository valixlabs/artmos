// If You Choose To(c007) — 김바늘. 붉은 실을 붙잡은 한 소녀의 다섯 장면(원작 Take 1~5, 작가 허락).
// 스크롤하면 다섯 장면이 차례로 바뀌고, 마지막 장면에서 액자 밖으로 흘러나온 실이 화면을 따라 내려와
// '당신은 이 실을 잡으시겠습니까?'에서 관람객의 손에 닿는다. 센서 없음.
import { redThread, curve, loop } from './silnat-art.js?v=3';
import { lang, langSwitcher } from './i18n.js?v=7';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IN_FRAME = window !== window.top;
const $ = (s, el = document) => el.querySelector(s);
const SHARE_URL = 'https://valixlabs.github.io/artmos/silnat.html';

// ───────── 글 — 한·영·중·일 ─────────
const TEXT = {
  ko: {
    title: 'If You Choose To', sub: '당신이 그러기로 했다면', by: '김바늘 · 아르쉬지에 드로잉, 실 · 2026', hint: '천천히 내려 보세요',
    takes: [
      ['방 한구석.<br>소녀는 무릎에 얼굴을 묻고 있습니다.', '아무것도 보이지 않는 날이 있습니다.'],
      ['소녀가 조금, 고개를 듭니다.', '맞은편 구석에<br>붉은 실 한 가닥.'],
      ['실낱같은 실을 붙잡고<br>소녀가 일어섭니다.', '맨발로, 실이 이끄는 쪽으로.'],
      ['실 끝에 붉은 세모가 보입니다.', '소녀는 이제 달려갑니다.'],
      ['마침내, 안식처.', '소녀는 실을 꼭 쥔 채 웃습니다.', '그리고 실은<br>액자 밖으로 흘러나옵니다.'],
    ],
    t3stay: '충분히 머문 뒤,<br>소녀가 실을 붙잡고 일어섭니다.',
    alts: ['방 한구석에 웅크려 무릎에 얼굴을 묻은 소녀', '고개를 조금 든 소녀, 맞은편 구석에 작은 붉은 실', '붉은 실을 손에 쥐고 맨발로 복도를 걸어가는 소녀', '붉은 실을 따라 벽의 붉은 세모를 향해 달려가는 소녀', '붉은 실 세모 안에 앉아 실을 쥐고 웃는 소녀, 실이 종이 밖으로 흘러나감'],
    q: '소녀는 저 실을 잡을까요?', yes: '잡아 본다', stay: '조금 더 머문다',
    yesR: '소녀가 손을 뻗습니다.', stayR: '괜찮아요. 실은 그 자리에 있어요.<br>천천히 내려오면, 소녀도 천천히 일어납니다.',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: '당신은 이 실을<br>잡으시겠습니까?',
    ask: ['소녀가 붙잡았던 실이 여기까지 왔습니다.', '잡아도, 지금은 바라만 보아도 괜찮아요.'],
    hold: '꾹 눌러 실 잡기', look: '지금은 바라만 볼게요', lookR: '괜찮아요. 실은 언제든 여기 있어요.',
    got: ['실이 당신에게 닿았습니다.', '이 실을 누군가에게 이어 줄 수도 있어요.<br>떠오르는 사람이 있나요?'],
    pass: '실 한 가닥 건네기', passText: '당신에게 붉은 실 한 가닥을 건넵니다. — 김바늘 《If You Choose To》', copied: '링크를 복사했어요',
    p2No: 'PART 2 · 작품과 작가', p2H: '김바늘 《If You Choose To》',
    p2: ['실낱같은 희망을 붙잡고 일어설 것인가, 그마저 놓아 버릴 것인가. 희망과 선택에 관한 다섯 장면의 연작입니다.',
      '붉은 실을 붙잡고 마침내 안식처에 닿은 소녀. 마지막 장면에서 액자 밖으로 흘러나오는 붉은 실은, 또 다른 누군가에게 이어질 희망을 뜻합니다.',
      '실제 전시에서는 이 실이 액자 밖으로 이어지는 설치로 만들어집니다. 이 온라인 전시에서는 화면 위를 흐르는 실로 이어 보였습니다.'],
    mkH: '한 땀, 한 땀', mk: '판화용 아르쉬지 위에 밑그림을 그린 뒤 바늘로 수놓습니다. 옷, 몸의 윤곽, 벽처럼 요소마다 실의 가닥 수를 달리해 선의 굵기와 질감, 입체감을 다르게 했습니다.',
    mk1: '밑그림 위에 수놓는 중인 Take 5', mk2: '가까이 본 실의 결', zoom: '눌러서 크게 보기', close: '닫기',
    quote: '나에게 작업은 지나간 것을 붙잡는 일이 아니라, 바라본 것에 마음을 건네는 하나의 방식이다.', quoteSrc: '김바늘, 작가 노트에서',
    dl: [['작가', '김바늘 · Texture Artist'], ['연도', '2026'], ['재료', '아르쉬지(판화용 종이)에 드로잉, 혼합매체(실)'], ['크기', '50 × 50 cm, 다섯 점'], ['연작', 'Take 1 – Take 5']],
    credit: '© 김바늘. 작품 이미지와 작업 과정 사진은 작가의 허락을 받아 사용했습니다. 화면 위를 흐르는 실과 질문에 답하는 부분은 온라인 전시를 위해 더한 것입니다.',
    end: '오늘, 당신의 실은<br>어디로 이어져 있나요.', exit: '전시 행성 나가기',
    help: '마음이 힘들 때는 자살예방 상담전화 <b>109</b>(24시간),<br>카카오톡·문자 상담 ‘마들랜’에서 이야기를 들어 줍니다.',
    sndOn: '소리 켜기', sndOff: '소리 끄기',
  },
  en: {
    title: 'If You Choose To', sub: 'If you choose to', by: 'Kim Baneul · Drawing and thread on Arches paper · 2026', hint: 'Scroll down slowly',
    takes: [
      ['A corner of a room.<br>A girl buries her face in her knees.', 'There are days when nothing can be seen.'],
      ['The girl lifts her head, just a little.', 'In the far corner,<br>a single red thread.'],
      ['Holding on to the slender thread,<br>the girl gets up.', 'Barefoot, she follows where it leads.'],
      ['At the end of the thread, a red triangle.', 'Now the girl begins to run.'],
      ['At last, a refuge.', 'Holding the thread tight, the girl smiles.', 'And the thread<br>flows out of the frame.'],
    ],
    t3stay: 'After staying a while,<br>the girl takes the thread and gets up.',
    alts: ['A girl curled up in the corner of a room, face buried in her knees', 'The girl lifts her head slightly; a small red thread in the far corner', 'The girl walks barefoot down a corridor holding a red thread', 'The girl runs along the red thread toward a red triangle on the wall', 'The girl sits smiling inside a triangle of red thread; the thread flows off the paper'],
    q: 'Will the girl take that thread?', yes: 'Take it', stay: 'Stay a little longer',
    yesR: 'The girl reaches out.', stayR: 'That’s all right. The thread stays where it is.<br>Scroll slowly, and she will rise slowly too.',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: 'Would you<br>take the thread?',
    ask: ['The thread the girl held on to has come all the way here.', 'You can take it, or simply look at it for now.'],
    hold: 'Press and hold to take the thread', look: 'I’ll just look for now', lookR: 'That’s all right. The thread will always be here.',
    got: ['The thread has reached you.', 'You could pass it on to someone.<br>Is there someone who comes to mind?'],
    pass: 'Pass on a thread', passText: 'I’m passing you a single red thread. — Kim Baneul, If You Choose To', copied: 'Link copied',
    p2No: 'PART 2 · The work and the artist', p2H: 'Kim Baneul, If You Choose To',
    p2: ['Will you hold on to a slender thread of hope and rise, or let even that go? A series of five scenes about hope and choice.',
      'A girl holds on to a red thread and at last reaches a refuge. In the final scene, the red thread spilling out of the frame stands for hope that will reach someone else.',
      'In the physical exhibition, the thread continues beyond the frame as an installation. Here, online, it runs on across the screen.'],
    mkH: 'Stitch by stitch', mk: 'The artist draws on Arches printmaking paper and then embroiders it with a needle. For each element — clothing, the outline of the body, the walls — she changes the number of strands, giving the lines different weights, textures and depth.',
    mk1: 'Take 5, being stitched over the drawing', mk2: 'The texture of the thread, up close', zoom: 'Tap to enlarge', close: 'Close',
    quote: 'For me, making work is not holding on to what has passed, but a way of offering my heart to what I have looked at.', quoteSrc: 'Kim Baneul, from the artist’s statement',
    dl: [['Artist', 'Kim Baneul · Texture artist'], ['Year', '2026'], ['Medium', 'Drawing and mixed media (thread) on Arches paper'], ['Size', '50 × 50 cm, five works'], ['Series', 'Take 1 – Take 5']],
    credit: '© Kim Baneul. Images of the works and the process photographs are used with the artist’s permission. The thread running across the screen and the question you answer were added for this online exhibition.',
    end: 'Today, where does<br>your thread lead?', exit: 'Leave this planet',
    help: 'If you are struggling, please reach out to a crisis line or counselling service near you.',
    sndOn: 'Sound on', sndOff: 'Sound off',
  },
  zh: {
    title: 'If You Choose To', sub: '如果你决定这样做', by: 'Kim Baneul · 阿诗纸上素描、线 · 2026', hint: '请慢慢向下滑动',
    takes: [
      ['房间的一角。<br>女孩把脸埋在膝盖里。', '有些日子，什么也看不见。'],
      ['女孩稍稍抬起了头。', '对面的角落里，<br>有一根红线。'],
      ['抓住那根细细的线，<br>女孩站了起来。', '光着脚，朝线引领的方向走去。'],
      ['线的尽头，出现了一个红色三角。', '女孩开始奔跑。'],
      ['终于，到了安身之处。', '女孩紧紧握着线，笑了。', '而那根线，<br>流出了画框。'],
    ],
    t3stay: '待了足够久之后，<br>女孩抓住线站了起来。',
    alts: ['蜷缩在房间角落、把脸埋在膝盖里的女孩', '女孩微微抬头，对面角落里有一小段红线', '女孩手握红线，赤脚走在走廊上', '女孩沿着红线奔向墙上的红色三角', '女孩坐在红线三角中握线微笑，线流出纸外'],
    q: '女孩会抓住那根线吗？', yes: '抓住它', stay: '再待一会儿',
    yesR: '女孩伸出了手。', stayR: '没关系，线一直在那里。<br>慢慢往下滑，女孩也会慢慢站起来。',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: '你会抓住<br>这根线吗？',
    ask: ['女孩紧握过的线，一直延伸到了这里。', '抓住它也好，现在只是看看也没关系。'],
    hold: '长按抓住线', look: '现在我只想看看', lookR: '没关系，线一直都在这里。',
    got: ['线来到了你的手里。', '你也可以把它传给某个人。<br>有没有想到谁？'],
    pass: '递出一根线', passText: '递给你一根红线。— Kim Baneul《If You Choose To》', copied: '链接已复制',
    p2No: 'PART 2 · 作品与艺术家', p2H: 'Kim Baneul《If You Choose To》',
    p2: ['是抓住一线希望站起来，还是连它也放弃？这是一组关于希望与选择的五幅连作。',
      '女孩抓住红线，终于抵达了安身之处。最后一幕中流出画框的红线，象征着将延续到另一个人身上的希望。',
      '在实体展览中，这根线会以装置的形式延伸到画框之外。在这个线上展览里，它化作在屏幕上流动的线。'],
    mkH: '一针一线', mk: '艺术家先在版画用的阿诗纸上画好底稿，再用针刺绣。衣服、身体轮廓、墙壁等不同元素，使用不同股数的线，让线条的粗细、质感与立体感各不相同。',
    mk1: '正在底稿上刺绣的 Take 5', mk2: '近看线的纹理', zoom: '点击放大', close: '关闭',
    quote: '对我来说，创作不是抓住已经过去的东西，而是向我所凝望的事物传递心意的一种方式。', quoteSrc: 'Kim Baneul，摘自艺术家手记',
    dl: [['艺术家', 'Kim Baneul · Texture Artist'], ['年份', '2026'], ['材料', '阿诗纸（版画用纸）上素描、综合材料（线）'], ['尺寸', '50 × 50 cm，五件'], ['系列', 'Take 1 – Take 5']],
    credit: '© Kim Baneul。作品图像与创作过程照片经艺术家许可使用。屏幕上流动的线和回答问题的部分，是为线上展览而添加的。',
    end: '今天，你的线<br>通向哪里？', exit: '离开展览星球',
    help: '如果你感到难以承受，请联系当地的心理援助热线或咨询机构。',
    sndOn: '开启声音', sndOff: '关闭声音',
  },
  ja: {
    title: 'If You Choose To', sub: 'あなたがそう決めたなら', by: 'Kim Baneul · アルシュ紙にドローイング、糸 · 2026', hint: 'ゆっくりスクロールしてください',
    takes: [
      ['部屋の片隅。<br>少女は膝に顔をうずめています。', '何も見えない日があります。'],
      ['少女が少しだけ、顔を上げます。', '向かいの隅に、<br>赤い糸が一本。'],
      ['細い糸をつかんで、<br>少女は立ち上がります。', '裸足で、糸の導くほうへ。'],
      ['糸の先に、赤い三角が見えます。', '少女は走りはじめます。'],
      ['ついに、安らげる場所へ。', '少女は糸をしっかり握って笑います。', 'そして糸は<br>額の外へ流れ出していきます。'],
    ],
    t3stay: 'じゅうぶんにとどまったあと、<br>少女は糸をつかんで立ち上がります。',
    alts: ['部屋の片隅でうずくまり、膝に顔をうずめる少女', '少し顔を上げた少女、向かいの隅に小さな赤い糸', '赤い糸を手に、裸足で廊下を歩く少女', '赤い糸をたどり、壁の赤い三角へ走る少女', '赤い糸の三角の中で糸を握って笑う少女、糸が紙の外へ流れ出す'],
    q: '少女はあの糸をつかむでしょうか？', yes: 'つかんでみる', stay: 'もう少しとどまる',
    yesR: '少女が手を伸ばします。', stayR: '大丈夫。糸はそこにあります。<br>ゆっくり降りていけば、少女もゆっくり立ち上がります。',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: 'あなたはこの糸を<br>つかみますか？',
    ask: ['少女がつかんだ糸が、ここまで届きました。', 'つかんでも、いまは眺めるだけでも大丈夫です。'],
    hold: '長押しで糸をつかむ', look: 'いまは眺めるだけにします', lookR: '大丈夫。糸はいつでもここにあります。',
    got: ['糸があなたに届きました。', 'この糸を誰かにつなぐこともできます。<br>思い浮かぶ人はいますか？'],
    pass: '糸を一本わたす', passText: 'あなたに赤い糸を一本わたします。— Kim Baneul《If You Choose To》', copied: 'リンクをコピーしました',
    p2No: 'PART 2 · 作品と作家', p2H: 'Kim Baneul《If You Choose To》',
    p2: ['一縷の望みをつかんで立ち上がるのか、それさえ手放すのか。希望と選択をめぐる五つの場面の連作です。',
      '赤い糸をつかみ、ついに安らげる場所へたどり着いた少女。最後の場面で額の外へ流れ出す赤い糸は、また別の誰かへつながっていく希望を表しています。',
      '実際の展示では、この糸が額の外へ続くインスタレーションとしてつくられます。このオンライン展示では、画面の上を流れる糸でつなぎました。'],
    mkH: '一針、一針', mk: '版画用のアルシュ紙に下絵を描き、針で刺繍します。服、体の輪郭、壁など要素ごとに糸の本数を変え、線の太さや質感、立体感に違いをもたせています。',
    mk1: '下絵の上に刺繍している Take 5', mk2: '近くで見た糸の質感', zoom: 'タップして拡大', close: '閉じる',
    quote: '私にとって制作とは、過ぎ去ったものをつかむことではなく、見つめたものに心を手わたす一つの方法だ。', quoteSrc: 'Kim Baneul、作家ノートより',
    dl: [['作家', 'Kim Baneul · Texture Artist'], ['制作年', '2026'], ['素材', 'アルシュ紙（版画用紙）にドローイング、ミクストメディア（糸）'], ['サイズ', '50 × 50 cm、五点'], ['連作', 'Take 1 – Take 5']],
    credit: '© Kim Baneul。作品画像と制作過程の写真は作家の許可を得て使用しています。画面を流れる糸と、問いに答える部分はオンライン展示のために加えたものです。',
    end: '今日、あなたの糸は<br>どこへつながっていますか。', exit: '展示の惑星を出る',
    help: 'つらいときは、お住まいの地域の相談窓口や電話相談に連絡してください。',
    sndOn: '音をオン', sndOff: '音をオフ',
  },
};
const T = TEXT[lang] || TEXT.ko;
const ARTIST = lang === 'ko' ? '김바늘' : 'Kim Baneul';

// 장면 진행(스티키 구간 0~1): [시작, 끝]
const WIN = [[0.05, 0.22], [0.22, 0.44], [0.44, 0.61], [0.61, 0.77], [0.77, 1.0]];
const EXIT = [0.068, 1.0];   // Take 5에서 실이 종이 밖으로 나가는 자리(종이 기준)
const STUB = [0.83, 0.795];  // Take 2 구석의 붉은 실

// ───────── 페이지 만들기 ─────────
const story = $('#story');
function build() {
  const imgs = [1, 2, 3, 4, 5].map((n) => `<img class="tk" data-n="${n}" src="assets/silnat/take${n}.webp?v=1" alt="Take ${n}. ${T.alts[n - 1]}" ${n > 2 ? 'loading="lazy"' : ''} decoding="async" draggable="false">`).join('');
  const caps = T.takes.map((lines, i) => `<div class="cap" data-t="${i}">${lines.map((l, j) => `<p data-l="${j}">${l}</p>`).join('')}</div>`).join('');
  story.innerHTML = `
<section class="sl-takes" id="takes">
  <div class="stick">
    <div class="intro"><p class="pre">${ARTIST}</p><h1>${T.title}</h1><p class="sub">${T.sub}</p><p class="hint">${T.hint}</p></div>
    <div class="frame" id="frame">
      <div class="paper"><div class="win">${imgs}<span class="stub" aria-hidden="true"></span></div></div>
    </div>
    <p class="takeno" aria-hidden="true"><b>TAKE <span id="tkn">1</span></b> / 5</p>
    <div class="caps">${caps}
      <div class="choice" id="choice" aria-live="polite">
        <p class="q">${T.q}</p>
        <div class="btns"><button type="button" data-c="yes">${T.yes}</button><button type="button" data-c="stay" class="soft">${T.stay}</button></div>
        <p class="resp"></p>
      </div>
    </div>
  </div>
</section>
<section class="sl-ask" id="ask">
  <div class="tie" id="tie"><svg viewBox="-70 -70 140 140" aria-hidden="true"><g id="knot"></g></svg></div>
  <div class="card reveal">
    <p class="no">${T.askNo}</p>
    <h2>${T.askH}</h2>
    ${T.ask.map((t) => `<p>${t}</p>`).join('')}
  </div>
  <div class="acts" id="acts">
    <button type="button" class="hold" id="hold"><i></i><span>${T.hold}</span></button>
    <button type="button" class="look" id="look">${T.look}</button>
  </div>
  <div class="after" id="after" aria-live="polite"></div>
</section>
<section class="sl-part2">
  <div class="card reveal">
    <p class="no">${T.p2No}</p>
    <h2>${T.p2H}</h2>
    ${T.p2.map((t) => `<p>${t}</p>`).join('')}
  </div>
  <div class="works">
    ${[1, 2, 3, 4, 5].map((n) => `<figure><img src="assets/silnat/take${n}.webp?v=1" alt="Take ${n}. ${T.alts[n - 1]}" loading="lazy" decoding="async"><figcaption>Take ${n}</figcaption></figure>`).join('')}
  </div>
  <div class="card reveal">
    <h3>${T.mkH}</h3>
    <p>${T.mk}</p>
  </div>
  <div class="making">
    <figure><img src="assets/silnat/process-sketch.webp?v=1" alt="${T.mk1}" loading="lazy" decoding="async"><figcaption>${T.mk1}</figcaption></figure>
    <figure class="zoomable" tabindex="0" role="button" aria-label="${T.mk2} — ${T.zoom}"><img src="assets/silnat/process-stitch.webp?v=1" alt="${T.mk2}" loading="lazy" decoding="async"><figcaption>${T.mk2} · ${T.zoom}</figcaption></figure>
  </div>
  <blockquote class="quote reveal"><p>${T.quote}</p><cite>${T.quoteSrc}</cite></blockquote>
  <div class="card">
    <dl>${T.dl.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <p class="note">${T.credit}</p>
  </div>
</section>
<section class="sl-end" data-artist-slot>
  <p>${T.end}</p>
  <a class="sl-back" href="./">${T.exit}</a>
  <p class="help">${T.help}</p>
</section>
<div class="zoombox" id="zoombox" hidden><button type="button" class="zclose">${T.close}</button><div class="zin"><img src="assets/silnat/process-stitch.webp?v=1" alt="${T.mk2}"></div></div>`;
}

// ───────── 붉은 실 한 줄 (Take 5 액자 밖 → 질문) ─────────
const th = $('#thread');
let PATH = null, shown = 0, needle = null;
const pageBox = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };

function buildThread() {
  const W = document.documentElement.clientWidth, vh = innerHeight;
  const sec = $('#takes'), stick = $('.stick', sec), paper = $('.win', sec);
  const sb = pageBox(sec), pr = paper.getBoundingClientRect(), kr = stick.getBoundingClientRect();
  // 스티키가 끝날 때 종이의 자리
  const py = sb.y + sb.h - vh + (pr.top - kr.top);
  const a = [pr.left + scrollX + EXIT[0] * pr.width, py + EXIT[1] * pr.height - 2];
  const tb = pageBox($('#tie')), b = [tb.x + tb.w / 2, tb.y + tb.h / 2];
    const L = Math.max(14, Math.min(a[0] - 18, 40)), top = a[1] + 120, gap = b[1] - top;
  // 종이 밖으로 흘러 액자 아래로 → 왼쪽 가장자리를 따라 출렁이며 내려옴 → 위에서 실 끝(질문 위)으로 들어옴
  const raw = [a, [a[0] - 8, a[1] + 40], [L + 10, top], [L, top + gap * .3], [L + 28, top + gap * .55], [L + 8, top + gap * .75],
    [(L + b[0]) / 2 - 20, b[1] - 70], [b[0] - 30, b[1] - 18], b];
  const pts = curve(raw, 18);
  const len = [0], ey = [pts[0][1]];
  for (let i = 1; i < pts.length; i++) {
    const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    len.push(len[i - 1] + s);
    ey.push(Math.max(ey[i - 1] + s * .3, pts[i][1]));
  }
  PATH = { pts, len, ey, total: len[len.length - 1] };
  const chunks = [];
  for (let i = 0; i < pts.length - 1;) {
    let j = i + 1; while (j < pts.length - 1 && len[j] - len[i] < 280) j++;
    const seg = pts.slice(i, j + 1), ys = seg.map((q) => q[1]);
    chunks.push({ i, j, L0: len[i], L1: len[j], y0: Math.min(...ys) - 40, y1: Math.max(...ys) + 40, seg });
    i = j;
  }
  th.style.height = document.documentElement.scrollHeight + 'px';
  th.innerHTML = chunks.map((c, k) => {
    const d = 'M' + c.seg.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L'), Lk = c.L1 - c.L0, h = c.y1 - c.y0;
    return `<svg class="ch" style="top:${c.y0.toFixed(0)}px;height:${h.toFixed(0)}px;display:none" viewBox="0 ${c.y0.toFixed(0)} ${W} ${h.toFixed(0)}" width="${W}" height="${h.toFixed(0)}">` +
      `<defs><mask id="rv${k}" maskUnits="userSpaceOnUse" x="0" y="${c.y0}" width="${W}" height="${h}"><path d="${d}" stroke="#fff" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${Lk.toFixed(1)} ${(Lk + 60).toFixed(1)}" stroke-dashoffset="${Lk.toFixed(1)}"/></mask></defs>` +
      `<g>${redThread(c.seg, 11 + k, { width: 4, flat: true })}</g></svg>`;
  }).join('') + `<svg id="needle" class="needle" viewBox="-32 -8 46 16" width="46" height="16" style="opacity:0"><path d="M-30 0 L6 0" stroke="#8a8580" stroke-width="2" stroke-linecap="round"/><ellipse cx="-24" cy="0" rx="4" ry="1.6" fill="none" stroke="#8a8580" stroke-width="1.2"/><path d="M6 0 L12 0" stroke="#b9b4ae" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  const svgs = th.querySelectorAll('svg.ch');
  chunks.forEach((c, k) => { c.svg = svgs[k]; c.g = svgs[k].querySelector('g'); c.m = svgs[k].querySelector('mask path'); c.k = k; c.state = ''; });
  PATH.chunks = chunks;
  needle = $('#needle', th);
  shown = Math.min(shown, PATH.total);
}
function targetLen() {
  const t = scrollY + innerHeight * .66, { ey, len } = PATH;
  if (t <= ey[0]) return 0;
  let lo = 0, hi = ey.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ey[m] <= t) lo = m; else hi = m - 1; }
  if (lo >= ey.length - 1) return PATH.total;
  const f = (t - ey[lo]) / Math.max(1, ey[lo + 1] - ey[lo]);
  return len[lo] + (len[lo + 1] - len[lo]) * Math.min(1, f);
}
function pointAt(L) {
  const { len, pts } = PATH;
  let lo = 0, hi = len.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (len[m] <= L) lo = m; else hi = m - 1; }
  const a = pts[lo], b = pts[Math.min(lo + 1, pts.length - 1)];
  const f = (L - len[lo]) / Math.max(.001, (len[lo + 1] ?? len[lo]) - len[lo]);
  return [a[0] + (b[0] - a[0]) * Math.min(1, f), a[1] + (b[1] - a[1]) * Math.min(1, f), Math.atan2(b[1] - a[1], b[0] - a[0])];
}

// ───────── 다섯 장면(스크롤 진행도) ─────────
const clamp = (t) => t < 0 ? 0 : t > 1 ? 1 : t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
let choice = '', curTake = -1;
function takesFrame() {
  const sec = $('#takes'); if (!sec) return;
  const r = sec.getBoundingClientRect();
  const p = clamp(-r.top / (r.height - innerHeight));
  $('.intro', sec).style.opacity = String(1 - ease((p - .02) / .05));
  $('#frame').style.opacity = String(ease((p - .015) / .05));
  // 그림: 앞 장면 위로 다음 장면이 서서히 겹침
  const imgs = sec.querySelectorAll('img.tk');
  let k = 0;
  for (let i = 0; i < 5; i++) {
    const fadeIn = i === 0 ? 1 : ease((p - (WIN[i][0] - .035)) / .07);
    imgs[i].style.opacity = String(fadeIn);
    if (fadeIn > .5) k = i;
    const lp = clamp((p - WIN[i][0]) / (WIN[i][1] - WIN[i][0]));
    if (!RM) imgs[i].style.transform = `scale(${(1 + .028 * lp).toFixed(4)})`;
  }
  if (k !== curTake) { curTake = k; $('#tkn').textContent = k + 1; if (p > .06) pluck(k); }
  $('.takeno', sec).style.opacity = String(p > .05 ? 1 : 0);
  // 글: 장면 안에서 한 줄씩
  sec.querySelectorAll('.cap').forEach((c, i) => {
    const lp = (p - WIN[i][0]) / (WIN[i][1] - WIN[i][0]);
    const on = lp > 0 && lp < 1 && p > .05;
    c.classList.toggle('on', on);
    const n = c.children.length, span = i === 1 ? .48 : .8; // Take 2는 뒷부분에 선택이 나옴
    [...c.children].forEach((el, j) => el.classList.toggle('on', on && lp > j * span / n && (i !== 1 || lp < .52)));
  });
  // Take 2 구석의 붉은 실 반짝임 + 선택
  const lp2 = (p - WIN[1][0]) / (WIN[1][1] - WIN[1][0]);
  $('.stub', sec).classList.toggle('on', lp2 > .3 && lp2 < 1.05 && !RM);
  $('#choice').classList.toggle('on', lp2 > .5 && lp2 < 1);
}
function choose(c) {
  if (choice) return;
  choice = c;
  const box = $('#choice');
  box.classList.add('done');
  $('.resp', box).innerHTML = c === 'yes' ? T.yesR : T.stayR;
  if (c === 'stay') $('.cap[data-t="2"] p[data-l="0"]').innerHTML = T.t3stay;
  pluck(1);
}

// ───────── 소리(아주 작게, 끌 수 있음) ─────────
let ac = null, rustle = null, sndOn = false;
function soundOn() {
  if (ac) { ac.resume(); return; }
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  ac = new (window.AudioContext || window.webkitAudioContext)();
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = .7;
  rustle = ac.createGain(); rustle.gain.value = 0;
  src.connect(bp).connect(rustle).connect(ac.destination); src.start();
}
const NOTES = [196, 220, 246.9, 293.7, 329.6, 392];
function pluck(i = 0) {
  if (!ac || !sndOn || ac.state !== 'running') return;
  const o = ac.createOscillator(), g = ac.createGain(), now = ac.currentTime, f = NOTES[Math.min(NOTES.length - 1, i)];
  o.type = 'triangle';
  o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(f * .985, now + .5);
  g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(.09, now + .01); g.gain.exponentialRampToValueAtTime(.0001, now + 1.1);
  o.connect(g).connect(ac.destination); o.start(now); o.stop(now + 1.2);
}
const sndBtn = $('.sl-snd');
sndBtn.textContent = T.sndOn;
$('.sl-title').textContent = T.title;
document.title = `${T.title} — ${ARTIST} | ARTMOS`;
langSwitcher($('.sl-top'), { before: sndBtn, cls: 'sl-lang' });
sndBtn.addEventListener('click', () => {
  sndOn = !sndOn; sndBtn.setAttribute('aria-pressed', String(sndOn)); sndBtn.textContent = sndOn ? T.sndOff : T.sndOn;
  if (sndOn) soundOn(); else if (ac) ac.suspend();
});
document.addEventListener('visibilitychange', () => { if (ac && sndOn) document.hidden ? ac.suspend() : ac.resume(); });

// ───────── 매 프레임 ─────────
let lastY = scrollY, ticking = false;
function frame() {
  ticking = false;
  try { takesFrame(); } catch (e) {}
  if (!PATH) return;
  const target = targetLen();
  shown += (target - shown) * (RM ? 1 : .18);
  if (Math.abs(target - shown) < .5) shown = target;
  const top = scrollY - 60, bot = scrollY + innerHeight + 60;
  for (const c of PATH.chunks) {
    const vis = shown > c.L0 && c.y1 > top && c.y0 < bot;
    const st = !vis ? 'off' : shown >= c.L1 ? 'full' : 'part';
    if (st !== c.state) {
      c.svg.style.display = st === 'off' ? 'none' : '';
      if (st === 'part') c.g.setAttribute('mask', `url(#rv${c.k})`); else c.g.removeAttribute('mask');
      c.state = st;
    }
    if (st === 'part') c.m.setAttribute('stroke-dashoffset', String((c.L1 - c.L0) - (shown - c.L0)));
  }
  const [x, y, a] = pointAt(shown);
  needle.style.opacity = shown > 2 && shown < PATH.total - 2 ? '1' : '0';
  needle.style.transform = `translate(${(x - 32).toFixed(1)}px, ${(y - 8).toFixed(1)}px) rotate(${(a * 180 / Math.PI).toFixed(1)}deg)`;
  $('#ask').classList.toggle('arrived', shown >= PATH.total - 2);
  if (rustle && sndOn) { const v = Math.min(1, Math.abs(scrollY - lastY) / 40); rustle.gain.setTargetAtTime(v * .03, ac.currentTime, .05); }
  lastY = scrollY;
  if (Math.abs(target - shown) > .5) request();
}
const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', request, { passive: true });
let lastW = 0, rt = 0;
addEventListener('resize', () => {
  const w = document.documentElement.clientWidth;
  if (w === lastW) return; // 주소창 때문에 높이만 바뀌면 무시
  lastW = w; clearTimeout(rt); rt = setTimeout(() => { buildThread(); request(); }, 150);
});

// ───────── 실 잡기 · 바라보기 · 건네기 ─────────
function setupAsk() {
  const hold = $('#hold'), acts = $('#acts'), after = $('#after');
  let t0 = 0, raf = 0, done = false;
  const DUR = 1400;
  const tick = () => {
    const f = Math.min(1, (performance.now() - t0) / DUR);
    hold.style.setProperty('--f', f.toFixed(3));
    if (f >= 1) return grab();
    raf = requestAnimationFrame(tick);
  };
  const start = (e) => {
    if (done) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!ac && sndOn) soundOn();
    t0 = performance.now(); hold.classList.add('pressing'); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
    try { hold.setPointerCapture(e.pointerId); } catch (err) {}
  };
  const stop = () => { if (done) return; cancelAnimationFrame(raf); hold.classList.remove('pressing'); hold.style.setProperty('--f', 0); };
  hold.addEventListener('pointerdown', start);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => hold.addEventListener(ev, stop));
  hold.addEventListener('click', (e) => { if (e.detail === 0) grab(); }); // 키보드(엔터·스페이스)는 바로
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  function grab() {
    if (done) return; done = true;
    cancelAnimationFrame(raf);
    $('#knot').innerHTML = redThread(loop(0, 0, 22, 15, 1.5, -Math.PI / 2, 44), 21, { width: 4, flat: true });
    $('#ask').classList.add('held');
    acts.hidden = true;
    after.innerHTML = `${T.got.map((t) => `<p>${t}</p>`).join('')}<button type="button" class="pass" id="pass">${T.pass}</button><p class="copied" id="copied"></p>`;
    $('#pass').addEventListener('click', pass);
    pluck(5); setTimeout(() => pluck(3), 180);
    try { navigator.vibrate && navigator.vibrate(30); } catch (err) {}
  }
  $('#look').addEventListener('click', () => {
    $('#look').hidden = true;
    after.innerHTML = `<p class="soft">${T.lookR}</p>`;
  });
}
async function pass() {
  const data = { title: `${T.title} — ${ARTIST}`, text: T.passText, url: SHARE_URL };
  try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${T.passText}\n${SHARE_URL}`); $('#copied').textContent = T.copied; }
  catch (e) { $('#copied').textContent = SHARE_URL; }
}

// ───────── 실의 결 크게 보기 ─────────
function setupZoom() {
  const box = $('#zoombox'), fig = $('.zoomable');
  const open = () => { box.hidden = false; document.documentElement.classList.add('zooming'); const z = $('.zin', box); requestAnimationFrame(() => { z.scrollLeft = (z.scrollWidth - z.clientWidth) / 2; z.scrollTop = (z.scrollHeight - z.clientHeight) / 2; }); };
  const close = () => { box.hidden = true; document.documentElement.classList.remove('zooming'); fig.focus(); };
  fig.addEventListener('click', open);
  fig.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  $('.zclose', box).addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
}

// ───────── 시작 ─────────
build();
lastW = document.documentElement.clientWidth;
$('#choice').addEventListener('click', (e) => { const b = e.target.closest('button[data-c]'); if (b) choose(b.dataset.c); });
setupAsk(); setupZoom();
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
document.querySelectorAll('.sl-back').forEach((a) => a.addEventListener('click', (e) => {
  if (e.defaultPrevented) return; // 앱 안이면 i18n.js가 이미 '전시 닫기'를 보냄
  if (IN_FRAME) { e.preventDefault(); try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (err) {} setTimeout(() => (location.href = './'), 600); }
}));
requestAnimationFrame(() => requestAnimationFrame(() => { buildThread(); frame(); }));
const rebuild = () => { buildThread(); request(); };
if (document.fonts) document.fonts.ready.then(rebuild);
addEventListener('load', rebuild);
if (location.hash === '#debug') window.__sl = { get choice() { return choice; }, get PATH() { return PATH; }, choose };
