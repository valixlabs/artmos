// If You Choose To(c007) — 김바늘. 원작 Take 1~5의 수놓은 선을 벡터로 따서(tools/silnat-stitch.py → assets/silnat/stitch.json)
// 화면에서 한 땀씩 다시 수놓으며, 작가의 이야기를 장면 18개로 풀어 낸 스크롤 전시.
// 처음부터 끝까지 붉은 실 한 가닥이 끊기지 않고 이어진다: 위에서 내려온 실 → 방의 틈 → 소녀의 손 → 복도 → 세모 → 액자 밖 → 관람객.
import { moreLangs, tl } from './i18n-more.js?v=1';
import { curve } from './silnat-art.js?v=3';
import { lang, langSwitcher } from './i18n.js?v=10';
import { snd } from './silnat-sound.js?v=4';
import { sensor } from './sensors.js?v=15';
import { makeInk } from './silnat-ink.js?v=1';
import { PT, holdersHTML, setupHolders } from './silnat-people.js?v=2';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IN_FRAME = window !== window.top;
const $ = (s, el = document) => el.querySelector(s);
const SHARE_URL = 'https://valixlabs.github.io/artmos/silnat.html';
const DBG = location.hash === '#debug';

// ───────── 글 — 한·영·중·일 ─────────
// beats: 장면마다 [줄, …]. 순서는 아래 BEATS와 같음.
const TEXT = moreLangs({
  ko: {
    title: 'If You Choose To', sub: '당신이 그러기로 했다면', hint: '천천히 내려 보세요',
    beats: [
      [],
      ['흰 종이 위에, 바늘이 첫 땀을 놓습니다.', '이 이야기는 붉은 실 한 가닥에서 시작됩니다.'],
      ['방 한구석.', '한 소녀가 무릎에 얼굴을 묻고 있습니다.'],
      ['언제부터 이렇게 앉아 있었는지,<br>소녀도 잘 모릅니다.', '일어나야 할 이유가 떠오르지 않는 날이 있습니다.'],
      ['벽은 높고, 방은 조용합니다.', '그런데 그 방 바깥으로<br>붉은 실 한 가닥이 천천히 내려옵니다.'],
      ['실은 벽과 바닥 사이,<br>아주 작은 틈으로 들어옵니다.', '누가 보냈는지는 아무도 모릅니다.'],
      ['소녀가 조금, 고개를 듭니다.', '저기, 맞은편 구석에.<br>가느다란 붉은 실.'],
      ['저 실을 잡으면, 일어나야 합니다.', '잡지 않으면, 이대로 있어도 괜찮습니다.'],
      ['소녀는 손을 뻗습니다.', '실은 방을 빠져나가<br>어딘가로 이어져 있습니다.'],
      ['실은 생각보다 가늘고,<br>생각보다 따뜻합니다.'],
      ['실을 쥐고 일어서자,<br>방은 긴 복도가 됩니다.', '맨발로, 한 걸음씩.'],
      ['복도는 길고,<br>실은 가끔 끊어질 것처럼 가늘어집니다.', '그럴 땐, 누군가 함께 잡아 주면 됩니다.'],
      ['실 끝에, 붉은 세모가 보입니다.', '실로 지은 작은 집.'],
      ['소녀는 이제 달려갑니다.', '실이 이끄는 쪽으로, 조금 더 빨리.'],
      ['세모 안으로 들어서는 순간.'],
      ['마침내, 안식처.', '소녀는 실을 꼭 쥔 채 웃습니다.'],
      ['소녀를 여기까지 데려온 것은<br>실 한 가닥이었습니다.', '그 실은 처음부터 끝까지,<br>한 번도 끊어지지 않았습니다.'],
      ['그리고 실은 여기서 끝나지 않습니다.', '액자 밖으로,<br>또 다른 누군가에게로.'],
    ],
    b8stay: ['충분히 머문 뒤,<br>소녀는 손을 뻗습니다.', '실은 그동안 한 번도<br>그 자리를 떠나지 않았습니다.'],
    q: '소녀는 저 실을 잡을까요?', yes: '잡아 본다', stay: '조금 더 머문다',
    yesR: '소녀가 실을 향해 손을 뻗습니다.', stayR: '괜찮아요. 실은 그 자리에 있어요.<br>천천히 내려오면, 소녀도 천천히 일어납니다.',
    holdThin: '꾹 눌러 함께 붙잡기', thinDone: '실이 다시 단단해졌어요. 함께 잡아 줘서 고마워요.',
    take: 'TAKE',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: '당신은 이 실을<br>잡으시겠습니까?',
    ask: ['소녀가 붙잡았던 실이 여기까지 왔습니다.', '잡아도, 지금은 바라만 보아도 괜찮아요.'],
    hold: '꾹 눌러 실 잡기', look: '지금은 바라만 볼게요', lookR: '괜찮아요. 실은 언제든 여기 있어요.',
    pluck: '실을 살짝 당겼다 놓아 보세요', len: '당신이 여기까지 따라온 실, 약 {n}m.<br><small>원작 크기로 잰 길이예요.</small>',
    got: ['실이 당신에게 닿았습니다.', '이 실을 누군가에게 이어 줄 수도 있어요.<br>떠오르는 사람이 있나요?'],
    pass: '실 한 가닥 건네기', passText: '당신에게 붉은 실 한 가닥을 건넵니다. — 김바늘 《If You Choose To》', copied: '링크를 복사했어요',
    p2No: 'PART 2 · 작품과 작가', p2H: '김바늘 《If You Choose To》',
    p2: ['실낱같은 희망을 붙잡고 일어설 것인가, 그마저 놓아 버릴 것인가. 희망과 선택에 관한 다섯 장면의 연작입니다.',
      '붉은 실을 붙잡고 마침내 안식처에 닿은 소녀. 마지막 장면에서 액자 밖으로 흘러나오는 붉은 실은, 또 다른 누군가에게 이어질 희망을 뜻합니다.',
      '실제 전시에서는 이 실이 액자 밖으로 이어지는 설치로 만들어집니다. 이 온라인 전시는 다섯 점에 수놓인 선을 따라 화면에서 한 땀씩 다시 수놓고, 그 사이를 이야기로 이었습니다.'],
    mkH: '한 땀, 한 땀', mk: '판화용 아르쉬지 위에 밑그림을 그린 뒤 바늘로 수놓습니다. 옷, 몸의 윤곽, 벽처럼 요소마다 실의 가닥 수를 달리해 선의 굵기와 질감, 입체감을 다르게 했습니다.',
    mk1: '밑그림 위에 수놓는 중인 Take 5', mk2: '가까이 본 실의 결', zoom: '눌러서 크게 보기', close: '닫기',
    moNo: 'MORE BY THE ARTIST', moH: '작가의 다른 작품', moSub: '《Eternal Sunshine》(2018)부터 실로 엮어 온 김바늘의 작품들이에요. 눌러서 크게 볼 수 있어요.', moAll: '작가 페이지에서 모두 보기 →',
    quote: '나에게 작업은 지나간 것을 붙잡는 일이 아니라, 바라본 것에 마음을 건네는 하나의 방식이다.', quoteSrc: '김바늘, 작가 노트에서',
    dl: [['작가', '김바늘 · Texture Artist'], ['연도', '2026'], ['재료', '아르쉬지(판화용 종이)에 드로잉, 혼합매체(실)'], ['크기', '50 × 50 cm, 다섯 점'], ['연작', 'Take 1 – Take 5']],
    credit: '© 김바늘. 작품 이미지와 작업 과정 사진은 작가의 허락을 받아 사용했습니다. 이야기 1부의 장면은 원작에 수놓인 선을 따서 다시 수놓은 것이고, 장면 사이의 글은 작가의 뜻을 바탕으로 전시를 위해 각색했습니다.',
    end: '오늘, 당신의 실은<br>어디로 이어져 있나요.', exit: '전시 행성 나가기',
    help: '마음이 힘들 때는 자살예방 상담전화 <b>109</b>(24시간),<br>카카오톡·문자 상담 ‘마들랜’에서 이야기를 들어 줍니다.',
    wNo: "THE WORKS", wH: "실제 작품", wSub: "다섯 점의 원작이에요. 눌러서 크게 볼 수 있어요.", wCaps: ["방 한구석에 웅크린 소녀", "고개를 들고, 구석의 붉은 실", "실을 쥐고 걷는 복도", "붉은 세모를 향해", "안식처, 그리고 액자 밖으로 흘러나온 실"], wNote5: "액자 밖 바닥까지 이어진 붉은 실은 실제 전시의 설치예요.", wMeta: "2026 · 50 × 50 cm · 아르쉬지에 드로잉, 실",
    introSnd: '🎧 소리를 켜고 보면 더 좋아요',
    sndOn: '소리 켜기', sndOff: '소리 끄기',
  },
  en: {
    title: 'If You Choose To', sub: 'If you choose to', hint: 'Scroll down slowly',
    beats: [
      [],
      ['On white paper, the needle makes its first stitch.', 'This story begins with a single red thread.'],
      ['A corner of a room.', 'A girl buries her face in her knees.'],
      ['How long she has been sitting like this,<br>even she doesn’t know.', 'There are days when no reason to get up comes to mind.'],
      ['The walls are high, the room is quiet.', 'But outside that room,<br>a single red thread slowly comes down.'],
      ['The thread slips in through a tiny gap<br>between the wall and the floor.', 'No one knows who sent it.'],
      ['The girl lifts her head, just a little.', 'Over there, in the far corner —<br>a slender red thread.'],
      ['If she takes the thread, she will have to stand up.', 'If she doesn’t, it is all right to stay as she is.'],
      ['The girl reaches out.', 'The thread leaves the room<br>and leads somewhere.'],
      ['The thread is thinner than she thought,<br>and warmer than she thought.'],
      ['Holding the thread, she stands up,<br>and the room becomes a long corridor.', 'Barefoot, one step at a time.'],
      ['The corridor is long,<br>and at times the thread grows thin enough to break.', 'Then, someone can hold it with her.'],
      ['At the end of the thread, a red triangle.', 'A small house made of thread.'],
      ['Now the girl runs.', 'Toward where the thread leads, a little faster.'],
      ['The moment she steps inside the triangle.'],
      ['At last, a refuge.', 'Holding the thread tight, the girl smiles.'],
      ['What brought her here<br>was a single thread.', 'From beginning to end,<br>it never once broke.'],
      ['And the thread does not end here.', 'Out of the frame,<br>toward someone else.'],
    ],
    b8stay: ['After staying a while,<br>the girl reaches out.', 'All that time, the thread<br>never left its place.'],
    q: 'Will the girl take that thread?', yes: 'Take it', stay: 'Stay a little longer',
    yesR: 'The girl reaches toward the thread.', stayR: 'That’s all right. The thread stays where it is.<br>Scroll slowly, and she will rise slowly too.',
    holdThin: 'Press and hold to hold it with her', thinDone: 'The thread is strong again. Thank you for holding it with her.',
    take: 'TAKE',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: 'Would you<br>take the thread?',
    ask: ['The thread the girl held on to has come all the way here.', 'You can take it, or simply look at it for now.'],
    hold: 'Press and hold to take the thread', look: 'I’ll just look for now', lookR: 'That’s all right. The thread will always be here.',
    pluck: 'Pull the thread gently, then let go', len: 'You have followed about {n} m of thread to get here.<br><small>Measured at the size of the original works.</small>',
    got: ['The thread has reached you.', 'You could pass it on to someone.<br>Is there someone who comes to mind?'],
    pass: 'Pass on a thread', passText: 'I’m passing you a single red thread. — Kim Baneul, If You Choose To', copied: 'Link copied',
    p2No: 'PART 2 · The work and the artist', p2H: 'Kim Baneul, If You Choose To',
    p2: ['Will you hold on to a slender thread of hope and rise, or let even that go? A series of five scenes about hope and choice.',
      'A girl holds on to a red thread and at last reaches a refuge. In the final scene, the red thread spilling out of the frame stands for hope that will reach someone else.',
      'In the physical exhibition, the thread continues beyond the frame as an installation. This online exhibition follows the lines stitched into the five works, stitches them again on screen one by one, and links the scenes with a story.'],
    mkH: 'Stitch by stitch', mk: 'The artist draws on Arches printmaking paper and then embroiders it with a needle. For each element — clothing, the outline of the body, the walls — she changes the number of strands, giving the lines different weights, textures and depth.',
    mk1: 'Take 5, being stitched over the drawing', mk2: 'The texture of the thread, up close', zoom: 'Tap to enlarge', close: 'Close',
    moNo: 'MORE BY THE ARTIST', moH: 'Other works by the artist', moSub: 'Kim Baneul’s works stitched in thread since Eternal Sunshine (2018). Tap to see them larger.', moAll: 'See all on the artist page →',
    quote: 'For me, making work is not holding on to what has passed, but a way of offering my heart to what I have looked at.', quoteSrc: 'Kim Baneul, from the artist’s statement',
    dl: [['Artist', 'Kim Baneul · Texture artist'], ['Year', '2026'], ['Medium', 'Drawing and mixed media (thread) on Arches paper'], ['Size', '50 × 50 cm, five works'], ['Series', 'Take 1 – Take 5']],
    credit: '© Kim Baneul. Images of the works and the process photographs are used with the artist’s permission. The scenes in Part 1 were re-stitched by tracing the lines of the original works, and the text between the scenes was adapted for this exhibition from the artist’s intentions.',
    end: 'Today, where does<br>your thread lead?', exit: 'Leave this planet',
    help: 'If you are struggling, please reach out to a crisis line or counselling service near you.',
    wNo: "THE WORKS", wH: "The works", wSub: "The five original works. Tap to see them larger.", wCaps: ["A girl curled up in the corner", "Lifting her head; a red thread in the corner", "The corridor, thread in hand", "Toward the red triangle", "A refuge, and the thread flowing out of the frame"], wNote5: "The red thread running onto the floor outside the frame is part of the installation.", wMeta: "2026 · 50 × 50 cm · Drawing and thread on Arches paper",
    introSnd: '🎧 Best with sound on',
    sndOn: 'Sound on', sndOff: 'Sound off',
  },
  zh: {
    title: 'If You Choose To', sub: '如果你决定这样做', hint: '请慢慢向下滑动',
    beats: [
      [],
      ['白纸上，针落下了第一针。', '这个故事，从一根红线开始。'],
      ['房间的一角。', '一个女孩把脸埋在膝盖里。'],
      ['她这样坐了多久，<br>连她自己也不太清楚。', '有些日子，想不出站起来的理由。'],
      ['墙很高，房间很安静。', '可是在那个房间外面，<br>一根红线正慢慢垂下来。'],
      ['线从墙与地板之间<br>一道小小的缝隙钻了进来。', '没有人知道是谁送来的。'],
      ['女孩稍稍抬起了头。', '那边，对面的角落里——<br>一根细细的红线。'],
      ['抓住那根线，就得站起来。', '不抓的话，就这样待着也没关系。'],
      ['女孩伸出了手。', '线穿出房间，<br>通向某个地方。'],
      ['线比想象的更细，<br>也比想象的更温暖。'],
      ['握着线站起来，<br>房间变成了长长的走廊。', '光着脚，一步一步。'],
      ['走廊很长，<br>线有时细得好像就要断了。', '那时，只要有人一起抓住它就好。'],
      ['线的尽头，出现了一个红色三角。', '一座用线搭成的小房子。'],
      ['女孩开始奔跑。', '朝着线引领的方向，再快一点。'],
      ['走进三角的那一刻。'],
      ['终于，到了安身之处。', '女孩紧紧握着线，笑了。'],
      ['把她带到这里的，<br>是一根线。', '那根线从头到尾，<br>一次也没有断过。'],
      ['而线，并没有在这里结束。', '流出画框，<br>流向另一个人。'],
    ],
    b8stay: ['待了足够久之后，<br>女孩伸出了手。', '这段时间里，线一次也<br>没有离开过那里。'],
    q: '女孩会抓住那根线吗？', yes: '抓住它', stay: '再待一会儿',
    yesR: '女孩朝着线伸出手。', stayR: '没关系，线一直在那里。<br>慢慢往下滑，女孩也会慢慢站起来。',
    holdThin: '长按一起抓住', thinDone: '线又变结实了。谢谢你和她一起抓住它。',
    take: 'TAKE',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: '你会抓住<br>这根线吗？',
    ask: ['女孩紧握过的线，一直延伸到了这里。', '抓住它也好，现在只是看看也没关系。'],
    hold: '长按抓住线', look: '现在我只想看看', lookR: '没关系，线一直都在这里。',
    pluck: '轻轻拉一下线，再松开', len: '你一路跟随到这里的线，约 {n} 米。<br><small>按原作尺寸计算。</small>',
    got: ['线来到了你的手里。', '你也可以把它传给某个人。<br>有没有想到谁？'],
    pass: '递出一根线', passText: '递给你一根红线。— Kim Baneul《If You Choose To》', copied: '链接已复制',
    p2No: 'PART 2 · 作品与艺术家', p2H: 'Kim Baneul《If You Choose To》',
    p2: ['是抓住一线希望站起来，还是连它也放弃？这是一组关于希望与选择的五幅连作。',
      '女孩抓住红线，终于抵达了安身之处。最后一幕中流出画框的红线，象征着将延续到另一个人身上的希望。',
      '在实体展览中，这根线会以装置的形式延伸到画框之外。这个线上展览沿着五件作品上绣出的线条，在屏幕上一针一针重新绣出，并用故事把场景连接起来。'],
    mkH: '一针一线', mk: '艺术家先在版画用的阿诗纸上画好底稿，再用针刺绣。衣服、身体轮廓、墙壁等不同元素，使用不同股数的线，让线条的粗细、质感与立体感各不相同。',
    mk1: '正在底稿上刺绣的 Take 5', mk2: '近看线的纹理', zoom: '点击放大', close: '关闭',
    moNo: 'MORE BY THE ARTIST', moH: '艺术家的其他作品', moSub: '从《Eternal Sunshine》(2018)起，Kim Baneul 用线编织的作品。点击可放大。', moAll: '在艺术家页面查看全部 →',
    quote: '对我来说，创作不是抓住已经过去的东西，而是向我所凝望的事物传递心意的一种方式。', quoteSrc: 'Kim Baneul，摘自艺术家手记',
    dl: [['艺术家', 'Kim Baneul · Texture Artist'], ['年份', '2026'], ['材料', '阿诗纸（版画用纸）上素描、综合材料（线）'], ['尺寸', '50 × 50 cm，五件'], ['系列', 'Take 1 – Take 5']],
    credit: '© Kim Baneul。作品图像与创作过程照片经艺术家许可使用。第一部分的场景是沿着原作上绣出的线条重新绣出的，场景之间的文字依据艺术家的创作意图为本次展览改编。',
    end: '今天，你的线<br>通向哪里？', exit: '离开展览星球',
    help: '如果你感到难以承受，请联系当地的心理援助热线或咨询机构。',
    wNo: "THE WORKS", wH: "原作", wSub: "五件原作，点击可放大。", wCaps: ["蜷缩在角落的女孩", "抬起头，角落里的红线", "握着线走过的走廊", "奔向红色三角", "安身之处，以及流出画框的线"], wNote5: "一直延伸到画框外地面的红线，是实体展览中的装置。", wMeta: "2026 · 50 × 50 cm · 阿诗纸上素描、线",
    introSnd: '🎧 打开声音观看效果更好',
    sndOn: '开启声音', sndOff: '关闭声音',
  },
  ja: {
    title: 'If You Choose To', sub: 'あなたがそう決めたなら', hint: 'ゆっくりスクロールしてください',
    beats: [
      [],
      ['白い紙の上に、針が最初のひと針を置きます。', 'この物語は、一本の赤い糸から始まります。'],
      ['部屋の片隅。', 'ひとりの少女が膝に顔をうずめています。'],
      ['いつからこうして座っているのか、<br>少女にもよくわかりません。', '立ち上がる理由が思い浮かばない日があります。'],
      ['壁は高く、部屋は静かです。', 'けれどその部屋の外を、<br>一本の赤い糸がゆっくり降りてきます。'],
      ['糸は壁と床のあいだの、<br>ほんの小さなすき間から入ってきます。', '誰が送ったのかは、誰も知りません。'],
      ['少女が少しだけ、顔を上げます。', 'あそこ、向かいの隅に——<br>細い赤い糸。'],
      ['あの糸をつかめば、立ち上がらなければなりません。', 'つかまなければ、このままでいても大丈夫です。'],
      ['少女は手を伸ばします。', '糸は部屋を抜け出し、<br>どこかへつながっています。'],
      ['糸は思ったより細く、<br>思ったよりあたたかい。'],
      ['糸を握って立ち上がると、<br>部屋は長い廊下になります。', '裸足で、一歩ずつ。'],
      ['廊下は長く、<br>糸はときどき切れそうなほど細くなります。', 'そんなときは、誰かが一緒につかんでくれればいい。'],
      ['糸の先に、赤い三角が見えます。', '糸でつくった小さな家。'],
      ['少女は走りはじめます。', '糸の導くほうへ、もう少し速く。'],
      ['三角の中へ足を踏み入れた瞬間。'],
      ['ついに、安らげる場所へ。', '少女は糸をしっかり握って笑います。'],
      ['少女をここまで連れてきたのは、<br>一本の糸でした。', 'その糸は最初から最後まで、<br>一度も切れませんでした。'],
      ['そして糸は、ここで終わりません。', '額の外へ、<br>また別の誰かのもとへ。'],
    ],
    b8stay: ['じゅうぶんにとどまったあと、<br>少女は手を伸ばします。', 'そのあいだ、糸は一度も<br>その場所を離れませんでした。'],
    q: '少女はあの糸をつかむでしょうか？', yes: 'つかんでみる', stay: 'もう少しとどまる',
    yesR: '少女が糸へ手を伸ばします。', stayR: '大丈夫。糸はそこにあります。<br>ゆっくり降りていけば、少女もゆっくり立ち上がります。',
    holdThin: '長押しで一緒につかむ', thinDone: '糸はまた丈夫になりました。一緒につかんでくれてありがとう。',
    take: 'TAKE',
    askNo: 'WOULD YOU TAKE THE THREAD?', askH: 'あなたはこの糸を<br>つかみますか？',
    ask: ['少女がつかんだ糸が、ここまで届きました。', 'つかんでも、いまは眺めるだけでも大丈夫です。'],
    hold: '長押しで糸をつかむ', look: 'いまは眺めるだけにします', lookR: '大丈夫。糸はいつでもここにあります。',
    pluck: '糸をそっと引いて、離してみてください', len: 'ここまであなたがたどってきた糸、約{n}m。<br><small>原作の大きさで測った長さです。</small>',
    got: ['糸があなたに届きました。', 'この糸を誰かにつなぐこともできます。<br>思い浮かぶ人はいますか？'],
    pass: '糸を一本わたす', passText: 'あなたに赤い糸を一本わたします。— Kim Baneul《If You Choose To》', copied: 'リンクをコピーしました',
    p2No: 'PART 2 · 作品と作家', p2H: 'Kim Baneul《If You Choose To》',
    p2: ['一縷の望みをつかんで立ち上がるのか、それさえ手放すのか。希望と選択をめぐる五つの場面の連作です。',
      '赤い糸をつかみ、ついに安らげる場所へたどり着いた少女。最後の場面で額の外へ流れ出す赤い糸は、また別の誰かへつながっていく希望を表しています。',
      '実際の展示では、この糸が額の外へ続くインスタレーションとしてつくられます。このオンライン展示では、五点に刺繍された線をたどって画面の上で一針ずつ縫い直し、場面のあいだを物語でつなぎました。'],
    mkH: '一針、一針', mk: '版画用のアルシュ紙に下絵を描き、針で刺繍します。服、体の輪郭、壁など要素ごとに糸の本数を変え、線の太さや質感、立体感に違いをもたせています。',
    mk1: '下絵の上に刺繍している Take 5', mk2: '近くで見た糸の質感', zoom: 'タップして拡大', close: '閉じる',
    moNo: 'MORE BY THE ARTIST', moH: '作家のほかの作品', moSub: '《Eternal Sunshine》(2018)から糸で編んできたキム・バヌルの作品です。タップすると大きく見られます。', moAll: '作家ページですべて見る →',
    quote: '私にとって制作とは、過ぎ去ったものをつかむことではなく、見つめたものに心を手わたす一つの方法だ。', quoteSrc: 'Kim Baneul、作家ノートより',
    dl: [['作家', 'Kim Baneul · Texture Artist'], ['制作年', '2026'], ['素材', 'アルシュ紙（版画用紙）にドローイング、ミクストメディア（糸）'], ['サイズ', '50 × 50 cm、五点'], ['連作', 'Take 1 – Take 5']],
    credit: '© Kim Baneul。作品画像と制作過程の写真は作家の許可を得て使用しています。第1部の場面は原作に刺繍された線をたどって縫い直したもので、場面のあいだの文章は作家の意図をもとに展示のために脚色しました。',
    end: '今日、あなたの糸は<br>どこへつながっていますか。', exit: '展示の惑星を出る',
    help: 'つらいときは、お住まいの地域の相談窓口や電話相談に連絡してください。',
    wNo: "THE WORKS", wH: "実際の作品", wSub: "五点の原作です。タップすると大きく見られます。", wCaps: ["部屋の隅にうずくまる少女", "顔を上げて、隅の赤い糸", "糸を握って歩く廊下", "赤い三角へ", "安らげる場所、そして額の外へ流れ出した糸"], wNote5: "額の外の床まで続く赤い糸は、実際の展示のインスタレーションです。", wMeta: "2026 · 50 × 50 cm · アルシュ紙にドローイング、糸",
    introSnd: '🎧 音をオンにするとより楽しめます',
    sndOn: '音をオン', sndOff: '音をオフ',
  },
});
const T = TEXT[lang] || TEXT.ko, TP = PT[lang] || PT.ko;
const ARTIST = lang === 'ko' ? '김바늘' : 'Kim Baneul';

// ───────── 세계(긴 종이 한 장) ─────────
// 원작 다섯 점을 1000×1000 칸으로 놓음. Take 1·2는 같은 방이라 같은 자리에서 겹쳐 바뀜.
const POS = { 1: [0, 0], 2: [0, 0], 3: [380, 1950], 4: [-300, 3900], 5: [120, 5850] };
const W_ = (t, x, y) => [POS[t][0] + x, POS[t][1] + y];

// 붉은 실 한 줄(세계 좌표). 이름 붙은 지점(anchor)은 장면이 '여기까지'를 정할 때 씀.
const STEP = 16;
function buildRoute() {
  const segs = [], marks = {};
  const add = (name, pts) => { segs.push(pts); if (name) marks[name] = segs.length; };
  add('start', [[1320, -1500], [1290, -1150], [1340, -820], [1250, -520], [1150, -260]]);
  add('outside', [[1100, -60], [1075, 200], [1090, 460], [1070, 640]]);            // 방 바깥, 오른쪽 벽 너머
  add('t2in', [W_(2, 1035, 760), W_(2, 960, 812), W_(2, 880, 816), W_(2, 846, 812), W_(2, 836, 790), W_(2, 836, 765)]); // 틈 → 구석의 실
  add('leave2', [W_(2, 846, 800), W_(2, 880, 900), W_(2, 900, 1000), [990, 1240], [1150, 1500]]);
  add('t3in', [W_(3, 1060, 330), W_(3, 1000, 470), W_(3, 900, 474), W_(3, 805, 469)]);
  add('t3hand', [W_(3, 778, 520), W_(3, 768, 560), W_(3, 728, 593), W_(3, 684, 622), W_(3, 620, 668), W_(3, 568, 678), W_(3, 528, 656), W_(3, 502, 614), W_(3, 490, 650), W_(3, 474, 712), W_(3, 446, 740)]);
  add('leave3', [W_(3, 430, 820), W_(3, 418, 1000), [700, 3050], [420, 3380], [40, 3620], [-420, 3760]]);       // 가늘어지는 구간
  add('t4in', [W_(4, -170, 250), W_(4, -140, 560), W_(4, -90, 780), W_(4, 10, 829)]);
  add('t4hand', [W_(4, 120, 800), W_(4, 250, 735), W_(4, 330, 690), W_(4, 395, 643)]);
  add('t4tri', [W_(4, 450, 615), W_(4, 502, 592), W_(4, 532, 540), W_(4, 564, 482), W_(4, 604, 505), W_(4, 655, 482), W_(4, 690, 430), W_(4, 660, 424), W_(4, 608, 420), W_(4, 604, 412), W_(4, 660, 310), W_(4, 712, 214), W_(4, 720, 214), W_(4, 775, 320), W_(4, 828, 424)]);
  add('leave4', [W_(4, 900, 440), W_(4, 1010, 500), [860, 4500], [1040, 4820], [900, 5200], [640, 5540]]);
  add('t5apex', [W_(5, 502, -60), W_(5, 502, 184)]);
  add('t5hand', [W_(5, 506, 202), W_(5, 520, 300), W_(5, 538, 400), W_(5, 546, 466), W_(5, 550, 513)]);
  add('t5out', [W_(5, 575, 610), W_(5, 605, 690), W_(5, 655, 755), W_(5, 662, 790), W_(5, 600, 815), W_(5, 520, 826), W_(5, 440, 868), W_(5, 360, 897), W_(5, 270, 899), W_(5, 150, 940), W_(5, 64, 987), W_(5, 0, 1010)]);
  add('end', [W_(5, -190, 1090), W_(5, -370, 1260), W_(5, -435, 1520), W_(5, -425, 1900), W_(5, -445, 2500), W_(5, -430, 3200), W_(5, -440, 4200)]);
  // 이어 붙여 매끄럽게
  const raw = [], idx = {};
  segs.forEach((s, i) => { s.forEach((p) => raw.push(p)); Object.entries(marks).forEach(([k, v]) => { if (v === i + 1) idx[k] = raw.length - 1; }); });
  const SEG = 8, pts = curve(raw, SEG);
  const len = [0];
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  // 같은 간격(STEP)으로 다시 나눔 — 실을 줄처럼 떨리게 하려고
  const total = len[len.length - 1], N = Math.floor(total / STEP), P2 = [];
  for (let i = 0, k = 0; i <= N; i++) { const L = i * STEP; while (k < len.length - 2 && len[k + 1] < L) k++; const f = (L - len[k]) / Math.max(.001, len[k + 1] - len[k]); P2.push([pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f]); }
  const NM = P2.map((_, i) => { const a = P2[Math.max(0, i - 1)], b = P2[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  // 종이 위에 놓인 곳은 눌려 있고(조금만), 허공에 걸린 곳은 자유롭게
  const FREE = P2.map(([x, y]) => Object.values(POS).some(([ox, oy]) => x > ox - 40 && x < ox + 1040 && y > oy - 40 && y < oy + 1040) ? .3 : 1);
  const A = {};
  Object.entries(idx).forEach(([k, i]) => { A[k] = len[Math.min(len.length - 1, i * SEG)]; });
  A.thinA = A.t3hand + 220; A.thinB = A.t4in - 120;
  return { pts: P2, nm: NM, free: FREE, A, total: N * STEP, n: N, D: new Float32Array(N + 1), V: new Float32Array(N + 1) };
}

// 장면 18개: cam(카메라: 원작 칸 t 기준 x,y와 보이는 넓이 f, follow는 바늘을 따라감), L(실이 여기까지), rv(원작 수놓기), al(보이기)
const BEATS = [
  { cam: { t: 1, x: 900, y: -980, f: 1500 }, L: [0, 0] },
  { cam: { follow: 1, f: 1000 }, L: [0, 'start'] },
  { cam: { t: 1, x: 500, y: 520, f: 1180 }, L: ['start', 'outside'], rv: { 1: [0, 1] } },
  { cam: { t: 1, x: 190, y: 650, f: 560 }, cam2: { t: 1, x: 220, y: 600, f: 520 } },
  { cam: { t: 1, x: 640, y: 480, f: 1420 }, L: ['outside', 'outside'] },
  { cam: { t: 1, x: 860, y: 760, f: 460 }, L: ['outside', 't2in'], al: { 1: [1, 0], 2: [0, 1] } },
  { cam: { t: 2, x: 250, y: 600, f: 560 } },
  { cam: { t: 2, x: 520, y: 540, f: 1180 }, choice: 1 },
  { cam: { follow: 1, f: 1150 }, L: ['t2in', 't3in'], rv: { 3: [0, .55] }, al: { 2: [1, .15] } },
  { cam: { t: 3, x: 590, y: 640, f: 600 }, L: ['t3in', 't3hand'], rv: { 3: [.55, 1] } },
  { cam: { t: 3, x: 330, y: 560, f: 1180 }, cam2: { t: 3, x: 640, y: 520, f: 1180 } },
  { cam: { follow: 1, f: 1250 }, L: ['t3hand', 't4in'], thin: 1, rv: { 4: [0, .4] }, al: { 3: [1, .15] } },
  { cam: { t: 4, x: 660, y: 360, f: 640 }, L: ['t4in', 't4tri'], rv: { 4: [.4, 1] } },
  { cam: { t: 4, x: 480, y: 560, f: 1180 } },
  { cam: { follow: 1, f: 1250 }, L: ['t4tri', 't5apex'], rv: { 5: [0, .5] }, al: { 4: [1, .15] } },
  { cam: { t: 5, x: 540, y: 430, f: 580, wide: { t: 5, x: 500, y: 540, f: 850 } }, L: ['t5apex', 't5hand'], rv: { 5: [.5, 1] } },
  { cam: { t: 5, x: 500, y: 560, f: 1180 } },
  { cam: { t: 5, x: 260, y: 1060, f: 1500 }, L: ['t5hand', 'end'] },
];
const NB = BEATS.length;
// 장면마다 길이를 글 양에 맞춤(글이 많은 장면은 더 길게 머묾 — 빨리 내려도 읽을 틈)
const CH_PER = moreLangs({ ko: 62, en: 150, zh: 40, ja: 52 })[lang] || 62;
const WB = BEATS.map((_, i) => {
  const txt = (T.beats[i] || []).join('').replace(/<[^>]+>/g, '').replace(/\s+/g, '');
  let w = Math.min(2.3, Math.max(1, .7 + txt.length / CH_PER));
  if (i === 7) w += .7;   // 선택지가 뜨는 장면
  if (i === 11) w += .6;  // 함께 붙잡는 장면
  return +w.toFixed(3);
});
const CUM = WB.reduce((a, w) => (a.push(a[a.length - 1] + w), a), [0]);
const SUMW = CUM[NB];

// ───────── 페이지 ─────────
const story = $('#story');
function build() {
  const caps = T.beats.map((lines, i) => `<div class="cap" data-b="${i}">${lines.map((l, j) => `<p data-l="${j}">${l}</p>`).join('')}</div>`).join('');
  story.innerHTML = `
<section class="sl-world" id="world" style="--beats:${SUMW}">
  <div class="stick">
    <canvas id="cv" aria-hidden="true"></canvas>
    <div class="intro"><p class="pre">${ARTIST}</p><h1>${T.title}</h1><p class="sub">${T.sub}</p><p class="hint">${T.hint}</p><button type="button" class="intro-snd" id="introSnd" aria-pressed="false">${T.introSnd}</button></div>
    <p class="takeno" aria-hidden="true"><b>${T.take} <span id="tkn">1</span></b> / 5</p>
    <p class="pluck" id="pluckHint" aria-hidden="true">${T.pluck}</p>
    <div class="caps" aria-live="polite">${caps}
      <div class="choice" id="choice">
        <p class="q">${T.q}</p>
        <div class="btns"><button type="button" data-c="yes">${T.yes}</button><button type="button" data-c="stay" class="soft">${T.stay}</button></div>
        <p class="resp"></p>
      </div>
      <div class="thin" id="thin"><button type="button" class="hold sm" id="thinHold"><i></i><span>${T.holdThin}</span></button><p class="resp"></p></div>
    </div>
    <div class="prog" aria-hidden="true"><i id="progBar"></i></div>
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
${holdersHTML(TP)}
<section class="sl-works" id="works">
  <div class="card reveal"><p class="no">${T.wNo}</p><h2>${T.wH}</h2><p>${T.wSub}</p></div>
  ${[1, 2, 3, 4, 5].map((n) => `<figure class="work reveal" data-zoom="assets/silnat/work${n}.webp?v=1" tabindex="0" role="button" aria-label="Take ${n} — ${T.zoom}">
    <img src="assets/silnat/work${n}.webp?v=1" alt="Take ${n}. ${T.wCaps[n - 1]}" loading="lazy" decoding="async" width="1100" height="1030">
    <figcaption><b>Take ${n}</b><span>${T.wCaps[n - 1]}</span><small>${T.wMeta}</small>${n === 5 ? `<em>${T.wNote5}</em>` : ''}</figcaption>
  </figure>`).join('')}
</section>
<section class="sl-part2">
  <div class="card reveal">
    <p class="no">${T.p2No}</p>
    <h2>${T.p2H}</h2>
    ${T.p2.map((t) => `<p>${t}</p>`).join('')}
  </div>
  <div class="card reveal">
    <h3>${T.mkH}</h3>
    <p>${T.mk}</p>
  </div>
  <div class="making">
    <figure><img src="assets/silnat/process-sketch.webp?v=1" alt="${T.mk1}" loading="lazy" decoding="async"><figcaption>${T.mk1}</figcaption></figure>
    <figure class="zoomable" data-zoom="assets/silnat/process-stitch.webp?v=1" tabindex="0" role="button" aria-label="${T.mk2} — ${T.zoom}"><img src="assets/silnat/process-stitch.webp?v=1" alt="${T.mk2}" loading="lazy" decoding="async"><figcaption>${T.mk2} · ${T.zoom}</figcaption></figure>
  </div>
  <blockquote class="quote reveal"><p>${T.quote}</p><cite>${T.quoteSrc}</cite></blockquote>
  <div class="card">
    <dl>${T.dl.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
    <p class="note">${T.credit}</p>
  </div>
</section>
<section class="sl-more" id="more" hidden>
  <div class="card reveal"><p class="no">${T.moNo}</p><h2>${T.moH}</h2><p>${T.moSub}</p></div>
  <div class="mo-row"></div>
  <a class="mo-all" href="artist.html?id=kim-baneul#works">${T.moAll}</a>
</section>
<section class="sl-end">
  <p>${T.end}</p>
  <div data-artist-slot></div>
  <a class="sl-back" href="./">${T.exit}</a>
  <p class="help">${T.help}</p>
</section>
<div class="zoombox" id="zoombox" hidden><button type="button" class="zclose">${T.close}</button><div class="zin"><img src="assets/silnat/process-stitch.webp?v=1" alt="${T.mk2}"></div></div>`;
}

// ───────── 상태 ─────────
let ST = null;          // stitch.json
let R = null;           // 실 경로
let cv, ctx, DPR = 1, VW = 0, VH = 0;
let choice = '', thinHeld = 0, thinDone = false, thinPress = false;
const clamp = (t, a = 0, b = 1) => t < a ? a : t > b ? b : t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function anchorL(v) { return typeof v === 'number' ? v : R.A[v] ?? 0; }

// 스크롤 → (장면 번호, 장면 안 진행도)
function progress() {
  const sec = $('#world'), r = sec.getBoundingClientRect();
  const P = clamp(-r.top / Math.max(1, r.height - innerHeight));
  const x = P * SUMW; let b = 0;
  while (b < NB - 1 && x >= CUM[b + 1]) b++;
  return { P, b, p: clamp((x - CUM[b]) / WB[b]) };
}
// 장면 b, 진행도 p에서 실 길이
function threadLen(b, p) {
  let L = 0;
  for (let i = 0; i <= b; i++) {
    const d = BEATS[i].L; if (!d) continue;
    const a = anchorL(d[0]), z = anchorL(d[1]);
    L = i < b ? z : lerp(a, z, ease(p));
  }
  return L;
}
// 원작 t의 수놓기·보이기
function takeState(t, b, p) {
  let rv = 0, al = t === 2 ? 0 : 1;
  for (let i = 0; i <= b; i++) {
    const B = BEATS[i];
    if (B.rv && B.rv[t]) rv = i < b ? B.rv[t][1] : lerp(B.rv[t][0], B.rv[t][1], ease(p));
    if (B.al && B.al[t]) al = i < b ? B.al[t][1] : lerp(B.al[t][0], B.al[t][1], ease(p));
  }
  if (t === 2) rv = al > 0 ? 1 : 0;
  return { rv, al };
}
const PX = (i) => R.pts[i][0] + R.nm[i][0] * R.D[i], PY = (i) => R.pts[i][1] + R.nm[i][1] * R.D[i];
function pointAt(L) {
  const u = clamp(L / STEP, 0, R.n), i = Math.min(R.n - 1, Math.floor(u)), f = u - i, a = R.pts[i], c = R.pts[i + 1];
  return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, Math.atan2(c[1] - a[1], c[0] - a[0]), i];
}
function camOf(c, L) {
  if (c.follow) { const [x, y] = pointAt(L); return { x, y: y + c.f * .08, f: c.f }; }
  if (c.wide && VW > VH * 1.05) c = c.wide;
  const [x, y] = W_(c.t, c.x, c.y); return { x, y, f: c.f };
}
function camera(b, p, L) {
  const B = BEATS[b], prev = BEATS[Math.max(0, b - 1)];
  const end = (c, c2) => c2 || c;
  const from = b ? camOf(end(prev.cam, prev.cam2), prev.L ? anchorL(prev.L[1]) : L) : camOf(B.cam, L);
  const to = camOf(B.cam, L);
  const k = ease(p / .42);
  let c = { x: lerp(from.x, to.x, k), y: lerp(from.y, to.y, k), f: lerp(from.f, to.f, k) };
  if (B.cam2) { const c2 = camOf(B.cam2, L), k2 = ease((p - .42) / .58); c = { x: lerp(c.x, c2.x, k2), y: lerp(c.y, c2.y, k2), f: lerp(c.f, c2.f, k2) }; }
  return c;
}
// 무대(글 위쪽 영역)
function stage() {
  const wide = VW > VH * 1.05;
  const top = 58, bot = wide ? VH * .24 : VH * .3;
  return { x: 0, y: top, w: VW, h: VH - top - bot };
}

// ───────── 붉은 실의 떨림(줄 하나처럼): 스크롤에 흔들리고, 손끝으로 당겼다 놓으면 울림 ─────────
let grabI = -1, grabH = 0, plucked = 0;
function stringStep(dt, endI, dy) {
  if (RM) return;
  const { D, V, free } = R, lo = Math.max(1, endI - 420), hi = Math.min(R.n - 1, endI);
  if (Math.abs(dy) > .5) { const q = clamp(dy, -60, 60) * .035; for (let i = lo; i < hi; i++) V[i] += q * free[i] * Math.sin(i * .085); }
  const n = Math.min(4, Math.max(1, Math.round(dt / 8)));
  for (let s = 0; s < n; s++) {
    for (let i = lo; i < hi; i++) V[i] = (V[i] + (V[i - 1] - 2 * V[i] + V[i + 1]) * .16 + (D[i - 1] - 2 * D[i] + D[i + 1]) * .3 - D[i] * .02) * .975;
    for (let i = lo; i < hi; i++) D[i] += V[i];
    D[hi] = 0; V[hi] = 0; D[lo - 1] = 0;
    if (grabI > 0) { const w = 30; for (let i = Math.max(lo, grabI - w); i <= Math.min(hi - 1, grabI + w); i++) { const h = grabH * Math.exp(-Math.abs(i - grabI) / 5.5); D[i] = h; V[i] = 0; } }
  }
}
function pluck(i, amp) {
  const { V, n } = R; if (i < 2 || i > n - 2) return;
  for (let k = -5; k <= 5; k++) if (V[i + k] !== undefined) V[i + k] += amp * Math.exp(-k * k / 7);
  plucked++; $('#pluckHint').classList.remove('on');
  snd.pluck(i, Math.min(1, Math.abs(amp) / 9));
  try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
}
let VT = null;   // 지금 화면 변환 { sc, ox, oy, L }
function setupString() {
  if (RM) return;
  // 화면 위치에서 가장 가까운 실
  const near = (x, y, r) => {
    if (!VT) return null; const { sc, ox, oy, L } = VT, wx = (x - ox) / sc, wy = (y - oy) / sc, hi = Math.min(R.n - 1, Math.floor(L / STEP) - 2);
    let best = -1, bd = r / sc; for (let i = Math.max(2, hi - 420); i < hi; i++) { const d = Math.hypot(PX(i) - wx, PY(i) - wy); if (d < bd) { bd = d; best = i; } }
    return best < 0 ? null : { i: best, wx, wy };
  };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  let pid = null, last = null, cool = 0;
  const side = (i, wx, wy) => (wx - R.pts[i][0]) * R.nm[i][0] + (wy - R.pts[i][1]) * R.nm[i][1];
  const stage_ = $('.sl-world .stick');
  stage_.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || pid !== null) return;
    const h = near(...at(e), e.pointerType === 'mouse' ? 26 : 44); if (!h) return;
    pid = e.pointerId; grabI = h.i; grabH = side(h.i, h.wx, h.wy); kick();
  });
  addEventListener('pointermove', (e) => {
    if (!VT) return; const [x, y] = at(e);
    if (e.pointerType === 'mouse') { LIGHT.tx = clamp(x / VW * 2 - 1, -1, 1); LIGHT.ty = clamp(y / VH * 2 - 1, -1, 1); }
    if (e.pointerId === pid) { const { sc, ox, oy } = VT; grabH = clamp(side(grabI, (x - ox) / sc, (y - oy) / sc), -130, 130); kick(); return; }
    // 마우스로 실을 스치면 살짝 울림
    if (e.pointerType === 'mouse' && !e.buttons && last && performance.now() > cool) {
      const h = near(x, y, 14);
      if (h) { const v = (x - last[0]) * R.nm[h.i][0] + (y - last[1]) * R.nm[h.i][1]; if (Math.abs(v) > 3) { cool = performance.now() + 220; pluck(h.i, clamp(v * .35, -7, 7)); kick(); } }
    }
    last = [x, y];
  }, { passive: true });
  const end = (e) => {
    if (e.pointerId !== pid) return; pid = null;
    const i = grabI, h = grabH; grabI = -1; if (i > 0) pluck(i, Math.abs(h) < 8 ? 6 : -h * .05); kick();
  };
  ['pointerup', 'pointercancel'].forEach((k) => addEventListener(k, end));
  // 기울이면 빛이 움직임 — 따로 권한을 묻지 않는 기기에서만(앱 안에서는 앱이 이미 넘겨주는 값을 씀)
  try { if (!IN_FRAME && !(window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission)) sensor.enable(); } catch (e) {}
}

// ───────── 그리기 ─────────
const LIGHT = { x: 0, y: 0, tx: 0, ty: 0 };
let INK = null, WIND = 0;
// 장면의 온도: -1 차갑고 어두움 ~ +1 따뜻함
const MOOD = [0, 0, -.6, -1, -.85, -.6, -.45, -.35, -.1, .15, 0, -.55, .2, .25, .3, .9, 1, .5];
function moodOf(b, p) { return lerp(MOOD[Math.max(0, b - 1)], MOOD[b], ease(p / .5)) * (b === NB - 1 ? 1 - ease((p - .5) / .5) : 1); }
function drawMood(k, sc, end) {
  if (k >= -.02) return;
  // 어두운 방: 붉은 실 끝(보이면) 둘레만 밝음
  const a = -k, sx = VT.ox + end[0] * sc, sy = VT.oy + end[1] * sc, sg = stage();
  const inside = VT.L > 1 && sx > -80 && sx < VW + 80 && sy > -80 && sy < VH + 80;
  const cx = inside ? clamp(sx, 0, VW) : VW * .5, cy = inside ? clamp(sy, 60, sg.y + sg.h) : sg.y + sg.h * .55;
  drawMood.x += (cx - drawMood.x) * .05; drawMood.y += (cy - drawMood.y) * .05;
  const g = ctx.createRadialGradient(drawMood.x, drawMood.y, 20, drawMood.x, drawMood.y, Math.hypot(VW, VH) * .62);
  g.addColorStop(0, 'rgba(52,58,80,0)'); g.addColorStop(.45, `rgba(52,58,80,${(.15 * a).toFixed(3)})`); g.addColorStop(1, `rgba(40,44,66,${(.36 * a).toFixed(3)})`);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  // 글 자리는 그대로 밝게: 아래로 갈수록 사라짐
  const bot = sg.y + sg.h;
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); ctx.restore();
}
drawMood.x = drawMood.y = 200;
// 안식처: 세모 안에 번지는 따뜻한 빛
function drawHome(k, t) {
  if (k <= .02) return;
  const [ox, oy] = POS[5]; ctx.save(); ctx.translate(ox, oy);
  ctx.beginPath(); ctx.moveTo(502, 186); ctx.lineTo(188, 745); ctx.lineTo(800, 757); ctx.closePath(); ctx.clip();
  const r = 430 + (RM ? 0 : 16 * Math.sin(t * 1.1)), g = ctx.createRadialGradient(505, 560, 20, 505, 560, r);
  g.addColorStop(0, `rgba(255,190,112,${(.5 * k).toFixed(3)})`); g.addColorStop(.6, `rgba(255,206,146,${(.28 * k).toFixed(3)})`); g.addColorStop(1, `rgba(255,220,175,${(.1 * k).toFixed(3)})`);
  ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(150, 150, 700, 640); ctx.restore();
}
// 붉은 실: 0~L. 가늘어지는 구간은 함께 잡아 줄수록 굵어짐
function drawThread(L, sc, t, box) {
  const { A } = R, end = pointAt(L), hi = end[3];
  const strong = thinDone ? 1 : clamp(thinHeld / 2.2);
  const thinAt = (i) => { const l = i * STEP; if (l < A.thinA || l > A.thinB) return 1; const e = Math.min(l - A.thinA, A.thinB - l) / 160, q = lerp(1, lerp(.28, 1, strong), clamp(e)); return q < .95 && !RM ? q * (1 + .1 * Math.sin(t * 9 + i)) : q; };
  // 보이는 구간만, 끊긴 곳마다 나눔
  const runs = []; let cur = null;
  for (let i = 0; i <= hi; i++) {
    const x = PX(i), y = PY(i), v = x > box[0] && x < box[1] && y > box[2] && y < box[3];
    if (v) { if (!cur) { cur = []; if (i) cur.push([PX(i - 1), PY(i - 1), thinAt(i - 1), i - 1]); runs.push(cur); } cur.push([x, y, thinAt(i), i]); }
    else if (cur) { cur.push([x, y, thinAt(i), i]); cur = null; }
  }
  if (cur && L > 1) cur.push([end[0], end[1], thinAt(hi), hi + 1]);
  for (const r of runs) INK.yarn(ctx, r, Math.max(6.4, 3.8 / sc), sc, LIGHT);
  return end;
}
// 바늘: 귀에 실이 꿰어져 있고, 종이를 드나들듯 살짝 까딱임
function drawNeedle(x, y, a, sc, L) {
  const bob = RM ? 0 : Math.sin(L * .045) * .16, k = clamp(VW / 420, .95, 1.5);
  const body = () => { ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-6, -2.5, 0, -2.5); ctx.lineTo(24, -1.7); ctx.lineTo(60, 0); ctx.lineTo(24, 1.7); ctx.lineTo(0, 2.5); ctx.quadraticCurveTo(-6, 2.5, -7, 0); ctx.closePath(); };
  ctx.save(); ctx.translate(x, y); ctx.scale(k / sc, k / sc);
  ctx.save(); ctx.translate(4 + LIGHT.x * 3, 6 + LIGHT.y * 3); ctx.rotate(a + bob * .5); body(); ctx.fillStyle = 'rgba(50,38,25,.2)'; ctx.fill(); ctx.restore();
  ctx.rotate(a + bob); body();
  const up = Math.cos(a) >= 0 ? 1 : -1, g = ctx.createLinearGradient(0, -2.6 * up, 0, 2.6 * up);
  g.addColorStop(0, '#f6f5f2'); g.addColorStop(.35, '#c9c6c1'); g.addColorStop(.62, '#7d7974'); g.addColorStop(1, '#b7b3ad');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(60,55,50,.45)'; ctx.lineWidth = .5; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, 0, 4.4, 1.05, 0, 0, 7); ctx.fillStyle = '#4a433c'; ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = '#8f1814'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(-4, -3.6, 1.5, -.4); ctx.stroke();
  ctx.strokeStyle = '#c23a30'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.restore();
}

let lastT = 0, lastSY = 0, cost = 0, costN = 0;
let lastB = -1, lastTk = 1, needleShown = 0, lastL = 0, lastRv = 0;
function render(now) {
  if (!R || !ST) return;
  const { P, b, p } = progress();
  const L = threadLen(b, p), t0 = performance.now(), tm = now / 1000, dt = Math.min(50, now - lastT || 16); lastT = now;
  const dy = scrollY - lastSY; lastSY = scrollY;
  const cam = camera(b, p, L);
  const sg = stage();
  const sc = Math.min(sg.w, sg.h) / cam.f;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.clearRect(0, 0, VW, VH);
  ctx.setTransform(DPR * sc, 0, 0, DPR * sc, DPR * (sg.x + sg.w / 2 - cam.x * sc), DPR * (sg.y + sg.h / 2 - cam.y * sc));
  VT = { sc, ox: sg.x + sg.w / 2 - cam.x * sc, oy: sg.y + sg.h / 2 - cam.y * sc, L };
  stringStep(dt, Math.floor(L / STEP), dy);
  WIND += (clamp(Math.abs(dy) / 30) - WIND) * .06;
  if (Math.abs(sensor.tiltX) > .01 || Math.abs(sensor.tiltY) > .01) { LIGHT.tx = clamp(sensor.tiltX * 1.6, -1, 1); LIGHT.ty = clamp(sensor.tiltY * 1.6, -1, 1); }
  LIGHT.x += (LIGHT.tx - LIGHT.x) * .08; LIGHT.y += (LIGHT.ty - LIGHT.y) * .08;
  const vx0 = cam.x - (sg.w / 2 + 40) / sc, vx1 = cam.x + (VW - sg.w / 2 + 40) / sc;
  const vy0 = cam.y - (sg.h / 2 + sg.y + 40) / sc, vy1 = cam.y + (VH - sg.y - sg.h / 2 + 40) / sc;
  for (const t of [1, 2, 3, 4, 5]) {
    const [ox, oy] = POS[t];
    if (ox + 1040 < vx0 || ox - 40 > vx1 || oy + 1040 < vy0 || oy - 40 > vy1) continue;
    const s = takeState(t, b, p);
    if (s.al > .01 && s.rv > 0) INK.take(ctx, t, ox, oy, s.rv, s.al, sc, { t: RM ? 0 : tm, wind: RM ? 0 : WIND + (t === 4 ? .35 : 0), still: RM, light: LIGHT });
  }
  const mk = moodOf(b, p);
  if (b >= 14) drawHome(clamp((mk - .3) / .6), tm);
  { const T_ = ctx.getTransform(); drawMood(mk, sc, pointAt(L)); ctx.setTransform(T_); }
  const end = drawThread(L, sc, tm, [vx0, vx1, vy0, vy1]);
  const moving = L > 1 && L < R.total - 1 && BEATS[b].L && anchorL(BEATS[b].L[0]) !== anchorL(BEATS[b].L[1]);
  needleShown += ((moving ? 1 : 0) - needleShown) * .15;
  if (needleShown > .05 && L > 1) { ctx.globalAlpha = needleShown; drawNeedle(end[0], end[1], end[2], sc, L); ctx.globalAlpha = 1; }
  // 글
  // 소리: 장면, 바늘(실이 나아간 만큼 + 원작을 수놓는 만큼), 달리기
  let rvSum = 0; for (const t of [1, 3, 4, 5]) rvSum += takeState(t, b, p).rv;
  const dL = Math.abs(L - lastL) + Math.abs(rvSum - lastRv) * 3000; lastL = L; lastRv = rvSum;
  snd.scene(b, p); snd.stitch(dL); if (b === 13) snd.run(scrollY !== lastY);
  if (b !== lastB) onBeat(b);
  ui(b, p, P);
  // 느린 기기는 해상도를 조금 낮춤
  if (idle < 60) { cost += dt; if (++costN === 50) { if (cost / costN > 25 && DMAX > 1.25) { DMAX = Math.max(1.25, DMAX - .35); resize(); } if (DBG) { window.__sl.ms = +(cost / costN).toFixed(1); window.__sl.js = +(performance.now() - t0).toFixed(1); } cost = costN = 0; } }
  if (DBG) window.__sl.state = { b, p: +p.toFixed(3), L: Math.round(L), cam };
}
function onBeat(b) {
  lastB = b;
  const tk = b <= 4 ? 1 : b <= 7 ? 2 : b <= 10 ? 3 : b <= 13 ? 4 : 5;
  $('#tkn').textContent = tk;
  if (tk !== lastTk && b > 1) snd.take();
  lastTk = tk; snd.beat(b);
}
function ui(b, p, P) {
  const W = $('#world');
  const io_ = b === 0 ? 1 - ease((p - .25) / .5) : 0; const ie = $('.intro', W); ie.style.opacity = String(io_); ie.classList.toggle('gone', io_ < .05);
  $('.takeno', W).style.opacity = b >= 2 ? '1' : '0';
  $('#progBar').style.transform = `scaleX(${P.toFixed(4)})`;
  W.querySelectorAll('.cap').forEach((c, i) => {
    const on = i === b && !(i === 7 && p > .6) && !(i === 11 && p > .56);
    c.classList.toggle('on', on);
    const n = c.children.length;
    // 줄은 장면 앞 1/3 안에 차례로 다 나오고, 장면이 끝날 때까지 남아 있음
    [...c.children].forEach((el, j) => el.classList.toggle('on', on && p > .03 + j * (.26 / Math.max(1, n))));
  });
  $('#choice').classList.toggle('on', b === 7 && p > .6);
  $('#thin').classList.toggle('on', b === 11 && p > .56);
  // 실을 만질 수 있다는 귀띔(한 번 튕기면 다시 안 나옴)
  $('#pluckHint').classList.toggle('on', !RM && !plucked && ((b === 1 && p > .45) || (b === 9 && p > .5)));
  if (b === 0) $('#introSnd').hidden = snd.on && snd.running;
}
function choose(c) {
  if (choice) return;
  choice = c;
  const box = $('#choice'); box.classList.add('done');
  $('.resp', box).innerHTML = c === 'yes' ? T.yesR : T.stayR;
  if (c === 'stay') { const cap = $('.cap[data-b="8"]'); T.b8stay.forEach((l, j) => { const el = $(`p[data-l="${j}"]`, cap); if (el) el.innerHTML = l; }); }
  snd.choose(c);
}

// ───────── 소리(아주 작게, 끌 수 있음) ─────────
const sndBtn = $('.sl-snd');
sndBtn.textContent = T.sndOn;
$('.sl-title').textContent = T.title;
document.title = `${T.title} — ${ARTIST} | ARTMOS`;
langSwitcher($('.sl-top'), { before: sndBtn, cls: 'sl-lang' });
function setSound(v, save = true) {
  if (v) snd.start(); else snd.stop();
  if (save) { try { localStorage.setItem('xpace-sound', v ? 'on' : 'off'); } catch (e) {} }
  sndBtn.setAttribute('aria-pressed', String(v)); sndBtn.textContent = v ? T.sndOff : T.sndOn;
  const ib = $('#introSnd'); if (ib) { ib.setAttribute('aria-pressed', String(v)); ib.textContent = T.introSnd; }
  kick();
}
// 켜 두었는데 브라우저가 막고 있던 거라면, 끄지 말고 깨움
const tapSound = () => { if (snd.on && !snd.running) snd.wake(); else setSound(!snd.on); };
sndBtn.addEventListener('click', tapSound);
document.addEventListener('visibilitychange', () => snd.pause(document.hidden));

// ───────── 화면 밖으로 나간 실 → 질문까지 (화면 위 실, 예전 방식) ─────────
const th = $('#thread');
let PATH = null;
const pageBox = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
// 마지막 장면에서 실이 화면 아래 가장자리를 지나는 x
function exitX() {
  const b = NB - 1, L = R.total, cam = camera(b, 1, L), sg = stage(), sc = Math.min(sg.w, sg.h) / cam.f;
  const X = (x) => sg.x + sg.w / 2 + (x - cam.x) * sc, Y = (y) => sg.y + sg.h / 2 + (y - cam.y) * sc;
  for (let i = 1; i < R.pts.length; i++) {
    const y0 = Y(R.pts[i - 1][1]), y1 = Y(R.pts[i][1]);
    if (y0 < VH && y1 >= VH) { const f = (VH - y0) / (y1 - y0); return X(R.pts[i - 1][0] + (R.pts[i][0] - R.pts[i - 1][0]) * f); }
  }
  return VW * .2;
}
// 화면 위 실도 캔버스와 같은 털실로 그려 그림으로 끼움
function yarnImage(pts, x, y, w, h, L0 = 0) {
  const k = Math.min(2, window.devicePixelRatio || 1), c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const g = c.getContext('2d'); g.scale(k, k); g.translate(-x, -y);
  const r = [[pts[0][0], pts[0][1], 1, Math.round(L0 / 13)]]; let q = pts[0];
  for (let i = 1; i < pts.length; i++) if (i === pts.length - 1 || Math.hypot(pts[i][0] - q[0], pts[i][1] - q[1]) > 11) { q = pts[i]; r.push([q[0], q[1], 1, r[0][3] + r.length]); }
  INK.yarn(g, r, 3.9, 1.05, { x: 0, y: 0 });
  return `<image href="${c.toDataURL()}" x="${x}" y="${y}" width="${c.width / k}" height="${c.height / k}"/>`;
}
const RING = (() => { const a = [[0, 0]]; for (let i = 1; i <= 40; i++) { const t = -Math.PI / 2 - i / 40 * Math.PI * 2.08; a.push([Math.cos(t) * (25 + i * .03), 25 + Math.sin(t) * (25 + i * .03)]); } return a.concat([[14, 5], [25, 13], [33, 27], [35, 44], [30, 58]]); })();
let PATHS = [], HELD = false, HO = null;
function buildThread() {
  if (!INK) return;
  const W = document.documentElement.clientWidth, old = PATHS;
  const sec = pageBox($('#world'));
  const x0 = Math.max(16, Math.min(W - 16, exitX()));
  const a = [x0, sec.y + sec.h];
  const tb = pageBox($('#tie')), b = [tb.x + tb.w / 2, tb.y + tb.h / 2];
  const gap = b[1] - a[1];
  th.style.height = document.documentElement.scrollHeight + 'px'; th.innerHTML = '';
  const one = makePath(W, [[a[0], a[1] - 5], a, [a[0] - 10, a[1] + gap * .22], [a[0] + 24, a[1] + gap * .45], [(a[0] + b[0]) / 2 - 30, b[1] - 80], [b[0] - 30, b[1] - 18], b], 0, 30, 0);
  // 둘째 실: 매듭 → 버튼 옆 → 희망을 붙잡았던 사람들 손에서 손으로 → 비워 둔 자리
  const pb = pageBox($('#people')), eL = pb.x + 13, eR = pb.x + pb.w - 13, st = HELD ? [b[0] + 30, b[1] + 58] : b;
  const way = HO.route(eL, eR), y1 = st[1] + 60, y2 = way[0][1] - 60, mid = [];
  for (let i = 0, n = Math.max(2, Math.round((y2 - y1) / 190)); i <= n; i++) mid.push([eR + (i % 2 ? 3 : -3), y1 + (y2 - y1) * i / n]);
  const two = makePath(W, [st, [(st[0] + eR) / 2, st[1] + 26], ...mid.slice(1), ...way], pb.y, 0, 1);
  PATHS = [one, two]; PATH = one;
  PATHS.forEach((p, i) => { if (old[i]) p.shown = Math.min(p.total, old[i].shown / old[i].total * p.total); });
}
// floor: 화면이 여기까지 내려오기 전엔 실이 나아가지 않음 / min: 늘 채워 두는 길이
function makePath(W, raw, floor, min, id) {
  const pts = curve(raw, 18), len = [0], ey = [Math.max(floor, pts[0][1])];
  for (let i = 1; i < pts.length; i++) {
    const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    len.push(len[i - 1] + s); ey.push(Math.max(ey[i - 1] + s * (pts[i][1] < floor ? .02 : .3), pts[i][1]));
  }
  const chunks = [];
  for (let i = 0; i < pts.length - 1;) {
    let j = i + 1; while (j < pts.length - 1 && len[j] - len[i] < 280) j++;
    const seg = pts.slice(i, j + 1), ys = seg.map((q) => q[1]);
    chunks.push({ L0: len[i], L1: len[j], y0: Math.min(...ys) - 40, y1: Math.max(...ys) + 40, seg });
    i = j;
  }
  const box = document.createElement('div');
  box.innerHTML = chunks.map((c, k) => {
    const d = 'M' + c.seg.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L'), Lk = c.L1 - c.L0, h = c.y1 - c.y0;
    return `<svg class="ch" style="top:${c.y0.toFixed(0)}px;height:${h.toFixed(0)}px;display:none" viewBox="0 ${c.y0.toFixed(0)} ${W} ${h.toFixed(0)}" width="${W}" height="${h.toFixed(0)}">` +
      `<defs><mask id="rv${id}_${k}" maskUnits="userSpaceOnUse" x="0" y="${c.y0}" width="${W}" height="${h}"><path d="${d}" stroke="#fff" stroke-width="28" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${Lk.toFixed(1)} ${(Lk + 60).toFixed(1)}" stroke-dashoffset="${Lk.toFixed(1)}"/></mask></defs><g></g></svg>`;
  }).join('') + `<svg class="needle" viewBox="-32 -8 100 16" width="100" height="16" style="opacity:0"><defs><linearGradient id="ndl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f5f2"/><stop offset=".6" stop-color="#8a867f"/><stop offset="1" stop-color="#bbb7b0"/></linearGradient></defs><path d="M-7 0Q-6 -2.5 0 -2.5L24 -1.7L60 0L24 1.7L0 2.5Q-6 2.5 -7 0Z" fill="url(#ndl${id})" stroke="rgba(60,55,50,.45)" stroke-width=".5"/><ellipse rx="4.4" ry="1.05" fill="#4a433c"/><path d="M-9 0Q-4 -3.6 1.5 -.4" fill="none" stroke="#a51d17" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  th.appendChild(box);
  const svgs = box.querySelectorAll('svg.ch');
  chunks.forEach((c, k) => { c.svg = svgs[k]; c.g = svgs[k].querySelector('g'); c.m = svgs[k].querySelector('mask path'); c.id = `rv${id}_${k}`; c.state = ''; });
  return { pts, len, ey, total: len[len.length - 1], chunks, needle: box.querySelector('.needle'), shown: 0, min, W };
}
function domThread() {
  if (!PATHS.length) return false;
  let busy = false; for (const P of PATHS) busy = stepPath(P) || busy;
  $('#ask').classList.toggle('arrived', PATH.shown >= PATH.total - 2);
  return busy;
}
function stepPath(P) {
  const t = scrollY + innerHeight * .66, { ey, len, pts, needle } = P;
  let target = 0;
  if (t > ey[0]) {
    let lo = 0, hi = ey.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ey[m] <= t) lo = m; else hi = m - 1; }
    target = lo >= ey.length - 1 ? P.total : len[lo] + (len[lo + 1] - len[lo]) * Math.min(1, (t - ey[lo]) / Math.max(1, ey[lo + 1] - ey[lo]));
  }
  // 앞 구간(화면 아래 가장자리까지)은 늘 채워 둠 → 캔버스 실과 끊기지 않게
  target = Math.max(target, P.min);
  P.shown += (target - P.shown) * (RM ? 1 : .18);
  if (Math.abs(target - P.shown) < .5) P.shown = target;
  const shown = P.shown, top = scrollY - 60, bot = scrollY + innerHeight + 60;
  for (const c of P.chunks) {
    const vis = shown > c.L0 && c.y1 > top && c.y0 < bot;
    const st = !vis ? 'off' : shown >= c.L1 ? 'full' : 'part';
    if (st !== c.state) {
      if (vis && !c.made) { c.made = 1; c.g.innerHTML = yarnImage(c.seg, 0, c.y0, P.W, c.y1 - c.y0, c.L0); } // 보일 때 처음 그림
      c.svg.style.display = st === 'off' ? 'none' : '';
      if (st === 'part') c.g.setAttribute('mask', `url(#${c.id})`); else c.g.removeAttribute('mask');
      c.state = st;
    }
    if (st === 'part') c.m.setAttribute('stroke-dashoffset', String((c.L1 - c.L0) - (shown - c.L0)));
  }
  let lo = 0, hi = len.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (len[m] <= shown) lo = m; else hi = m - 1; }
  const p0 = pts[lo], p1 = pts[Math.min(lo + 1, pts.length - 1)], f = clamp((shown - len[lo]) / Math.max(.001, (len[lo + 1] ?? len[lo]) - len[lo]));
  const x = p0[0] + (p1[0] - p0[0]) * f, y = p0[1] + (p1[1] - p0[1]) * f, a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  needle.style.opacity = shown > 32 && shown < P.total - 2 ? '1' : '0';
  needle.style.transform = `translate(${(x - 32).toFixed(1)}px, ${(y - 8).toFixed(1)}px) rotate(${(a * 180 / Math.PI).toFixed(1)}deg)`;
  return Math.abs(target - shown) > .5;
}

// ───────── 캔버스 크기 ─────────
let DMAX = innerWidth < 700 ? 2 : 1.75;
function resize() {
  VW = cv.clientWidth; VH = cv.clientHeight;
  DPR = Math.min(window.devicePixelRatio || 1, DMAX);
  cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
}

// ───────── 매 프레임 ─────────
let lastY = scrollY, raf = 0, idle = 0, skipF = 0, lastF = 0;
function loopFrame(now) {
  raf = 0;
  let busy = false, live = false; const fdt = Math.min(.05, (now - lastF) / 1000 || .016); lastF = now;
  try {
    const sec = $('#world').getBoundingClientRect(); live = sec.bottom > -50 && !RM;
    // 숨 쉬기·머리카락은 가만히 있어도 이어지되, 손대지 않을 땐 두 프레임에 한 번만
    if (sec.bottom > -50 && (idle < 60 || grabI > 0 || (skipF ^= 1))) render(now);
    if (sec.bottom < innerHeight * .5) { snd.scene('after', 0); snd.stitch(0); }
    busy = domThread() || busy;
  } catch (e) { if (DBG) console.error(e); }
  const moved = scrollY !== lastY; lastY = scrollY;
  idle = moved || busy || thinPress ? 0 : idle + 1;
  if (thinPress) { thinHeld += fdt; snd.hold(clamp(thinHeld / 2.2)); if (thinHeld > 2.2 && !thinDone) finishThin(); }
  if (live || idle < 90) raf = requestAnimationFrame(loopFrame); // 1부를 벗어나 가만히 있으면 멈춤
}
const kick = () => { idle = 0; if (!raf) raf = requestAnimationFrame(loopFrame); };
addEventListener('scroll', kick, { passive: true });
let lastW = 0, rt = 0;
addEventListener('resize', () => {
  resize(); kick();
  const w = document.documentElement.clientWidth;
  if (w === lastW) return;
  lastW = w; clearTimeout(rt); rt = setTimeout(() => { HO.resize(); buildThread(); kick(); }, 150);
});

// ───────── 가늘어지는 실 함께 잡기 ─────────
function setupThin() {
  const h = $('#thinHold');
  const start = (e) => { if (thinDone) return; if (e.pointerType === 'mouse' && e.button !== 0) return; thinPress = true; h.classList.add('pressing'); try { h.setPointerCapture(e.pointerId); } catch (err) {} kick(); };
  const stop = () => { thinPress = false; h.classList.remove('pressing'); snd.release(); };
  h.addEventListener('pointerdown', start);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => h.addEventListener(ev, stop));
  h.addEventListener('click', (e) => { if (e.detail === 0) finishThin(); });
  h.addEventListener('contextmenu', (e) => e.preventDefault());
  setInterval(() => { if (!thinDone) h.style.setProperty('--f', clamp(thinHeld / 2.2).toFixed(3)); }, 50);
}
function finishThin() {
  if (thinDone) return;
  thinDone = true; thinPress = false; thinHeld = 2.2;
  const box = $('#thin'); box.classList.add('done'); $('.resp', box).textContent = T.thinDone;
  snd.thinDone(); kick();
}

// ───────── 실 잡기 · 바라보기 · 건네기 ─────────
function setupAsk() {
  const hold = $('#hold'), acts = $('#acts'), after = $('#after');
  let t0 = 0, r = 0, done = false;
  const DUR = 1400;
  const tick = () => {
    const f = Math.min(1, (performance.now() - t0) / DUR);
    hold.style.setProperty('--f', f.toFixed(3)); snd.graspHold(f);
    if (f >= 1) return grab();
    r = requestAnimationFrame(tick);
  };
  const start = (e) => {
    if (done) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    t0 = performance.now(); hold.classList.add('pressing'); cancelAnimationFrame(r); r = requestAnimationFrame(tick);
    try { hold.setPointerCapture(e.pointerId); } catch (err) {}
  };
  const stop = () => { if (done) return; cancelAnimationFrame(r); hold.classList.remove('pressing'); hold.style.setProperty('--f', 0); snd.graspStop(); };
  hold.addEventListener('pointerdown', start);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => hold.addEventListener(ev, stop));
  hold.addEventListener('click', (e) => { if (e.detail === 0) grab(); });
  hold.addEventListener('contextmenu', (e) => e.preventDefault());
  function grab() {
    if (done) return; done = true;
    cancelAnimationFrame(r);
    $('#knot').innerHTML = INK ? yarnImage(RING, -70, -20, 140, 100) : '';
    $('#ask').classList.add('held');
    acts.hidden = true;
    after.innerHTML = `${T.got.map((t) => `<p>${t}</p>`).join('')}<p class="len">${T.len.replace('{n}', (R.A.t5out * .0005).toFixed(1))}</p><button type="button" class="pass" id="pass">${T.pass}</button><p class="copied" id="copied"></p>`;
    $('#pass').addEventListener('click', pass);
    snd.grab(); HELD = true; HO.you(TP); buildThread(); kick();
    try { navigator.vibrate && navigator.vibrate(30); } catch (err) {}
  }
  $('#look').addEventListener('click', () => { snd.look(); $('#look').hidden = true; after.innerHTML = `<p class="soft">${T.lookR}</p>`; buildThread(); kick(); });
}
async function pass() {
  snd.pass();
  const data = { title: `${T.title} — ${ARTIST}`, text: T.passText, url: SHARE_URL };
  try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${T.passText}\n${SHARE_URL}`); $('#copied').textContent = T.copied; }
  catch (e) { $('#copied').textContent = SHARE_URL; }
}

// ───────── 실의 결 크게 보기 ─────────
function setupZoom() {
  const box = $('#zoombox'), img = $('.zin img', box); let from = null;
  const open = (fig) => {
    from = fig; img.src = fig.dataset.zoom; img.alt = (fig.querySelector('img') || {}).alt || '';
    box.classList.toggle('wide', fig.classList.contains('zoomable'));
    box.hidden = false; document.documentElement.classList.add('zooming');
    const z = $('.zin', box); requestAnimationFrame(() => { z.scrollLeft = (z.scrollWidth - z.clientWidth) / 2; z.scrollTop = (z.scrollHeight - z.clientHeight) / 2; });
  };
  const close = () => { box.hidden = true; document.documentElement.classList.remove('zooming'); if (from) from.focus(); };
  // 나중에 붙는 작품(작가의 다른 작품)도 열리게 위임
  document.addEventListener('click', (e) => { const fig = e.target.closest('[data-zoom]'); if (fig) open(fig); });
  document.addEventListener('keydown', (e) => { const fig = e.target.closest && e.target.closest('[data-zoom]'); if (fig && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(fig); } });
  $('.zclose', box).addEventListener('click', close);
  $('.zin', box).addEventListener('click', (e) => { if (e.target === e.currentTarget) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
}

// ───────── 작가의 다른 작품(작가 페이지와 같은 data/artists.json) ─────────
const MORE_PICK = ['eternal-sunshine', 'frida', 'healing-forest', 'happiest', 'samche', 'secret-forest', 'rainbow', 'gaze'];
function loadMore() {
  const sec = $('#more'); if (!sec) return;
  const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const loc = (o, k) => { const t = lang !== 'ko' && tl(o.i18n, lang); return t && t[k] != null ? t[k] : o[k]; };
  fetch('data/artists.json?v=' + Date.now().toString(36).slice(0, -3)).then((r) => r.json()).then((d) => {
    const a = (d.artists || []).find((x) => x.id === 'kim-baneul'); if (!a) return;
    const ws = MORE_PICK.map((k) => (a.works || []).find((w) => w.img.endsWith('/' + k + '.webp'))).filter(Boolean);
    if (!ws.length) return;
    $('.mo-row', sec).innerHTML = ws.map((w) => `<figure class="mo" data-zoom="${esc(w.img)}" tabindex="0" role="button" aria-label="${esc(loc(w, 'title'))} — ${esc(T.zoom)}">
      <span><img src="${esc(w.img)}" alt="${esc(loc(w, 'title'))}" loading="lazy" decoding="async"></span>
      <figcaption><b>${esc(loc(w, 'title'))}</b><small>${esc(String(loc(w, 'meta') || '').split(' · ')[0])}</small></figcaption></figure>`).join('');
    sec.hidden = false;
    sec.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  }).catch(() => {});
}

// ───────── 시작 ─────────
build();
cv = $('#cv'); ctx = cv.getContext('2d');
resize();
lastW = document.documentElement.clientWidth;
R = buildRoute();
if (DBG) window.__sl = { R, BEATS, go(b, p) { const s = $('#world'); scrollTo(0, s.offsetTop + (CUM[b] + p * WB[b]) / SUMW * (s.offsetHeight - innerHeight)); kick(); }, get choice() { return choice; }, choose, finishThin, state: null };
$('#choice').addEventListener('click', (e) => { const b = e.target.closest('button[data-c]'); if (b) choose(b.dataset.c); });
HO = setupHolders({ RM, onShow: (k) => snd.holder(k) });
setupAsk(); setupThin(); setupZoom();
loadMore();
$('#introSnd').addEventListener('click', tapSound);
// 소리는 저절로 켬(꺼 둔 사람만 빼고). 브라우저가 막으면 첫 터치·클릭·키에서 바로 이어 켬
(function autoSound() {
  let off = false; try { off = localStorage.getItem('xpace-sound') === 'off'; } catch (e) {}
  if (off) return;
  setSound(true, false);
  const kinds = ['pointerdown', 'touchend', 'keydown', 'click'];
  const unlock = (e) => {
    if (!snd.on) { done(); return; }
    // 소리 버튼을 누른 거면 그 버튼이 알아서 함
    if (e && e.target && e.target.closest && e.target.closest('.sl-snd, #introSnd')) { done(); return; }
    snd.wake();
    setTimeout(() => { if (snd.running) done(); }, 60);
  };
  const done = () => kinds.forEach((k) => removeEventListener(k, unlock, true));
  setTimeout(() => { if (snd.running) done(); else kinds.forEach((k) => addEventListener(k, unlock, { capture: true, passive: true })); }, 400);
})();
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
document.querySelectorAll('.sl-back').forEach((a) => a.addEventListener('click', (e) => {
  if (e.defaultPrevented) return; // 앱 안이면 i18n.js가 이미 '전시 닫기'를 보냄
  if (IN_FRAME) { e.preventDefault(); try { parent.postMessage({ type: 'artmos:close-exhibit' }, '*'); } catch (err) {} setTimeout(() => (location.href = './'), 600); }
}));
const getJ = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
Promise.all([getJ('assets/silnat/stitch.json?v=1'), getJ('assets/silnat/hair.json?v=1').catch(() => ({}))]).then(([j, h]) => { INK = makeInk(j, h); ST = j; setupString(); buildThread(); kick(); });
const rebuild = () => { if (ST) { buildThread(); kick(); } };
if (document.fonts) document.fonts.ready.then(rebuild);
addEventListener('load', rebuild);
kick();
