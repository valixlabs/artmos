import json
# v4 '자연의 자극' (2026-12-28)
T = {
"소리를 켜고, 화면을 마음껏 만져 보세요.":["Turn the sound on and touch everything.", "请打开声音，尽情触摸画面。", "音をオンにして、画面を思いきり触ってください。"],
"색이,<br>눈앞으로 쏟아졌다.":["Color<br>came pouring in.", "色彩，<br>倾泻到眼前。", "色が、<br>目の前にあふれてきた。"],
"날개를 천천히 쓸어 보세요":["Slowly stroke the wing", "慢慢抚过翅膀", "羽をゆっくりなでてみてください"],
"숨을 참고, 더 가까이 다가갔다.":["Holding a breath, leaning closer.", "屏住呼吸，又靠近了一点。", "息を止めて、もっと近づいた。"],
"모든 것이<br>쉬지 않고 움직였다.":["Everything<br>kept on moving.", "一切<br>都在不停地动。", "すべてが<br>休まず動いていた。"],
"가만히 손을 대고 기다려 보세요":["Rest a finger there, and wait", "把手轻轻放上去，等一等", "そっと指を置いて待ってみてください"],
"기다리면, 그쪽에서 다가왔다.":["If you waited, they came to you.", "只要等待，它们就会靠过来。", "待っていれば、向こうから近づいてきた。"],
"자연선택":["Natural Selection", "自然选择", "自然選択"],
"소리 끄기":["Sound off", "关闭声音", "音をオフ"],
"소리 켜기":["Sound on", "打开声音", "音をオン"],
"다음 자연을 불러오는 중…":["Bringing the next wonder…", "正在带来下一片自然…", "次の自然を呼んでいます…"],
"다음 →":["Next →", "下一个 →", "次へ →"],
"신예진 작가가 어릴 적 만난 자연":["Nature, as Shin Yejin met it as a child", "申艺真小时候遇见的自然", "シン・イェジンが子どもの頃に出会った自然"],
"너무 커서 무서웠고,<br>그래서 더 궁금했다.":["So big it was frightening,<br>and all the more fascinating.", "大得让人害怕，<br>也因此更加好奇。", "大きすぎてこわくて、<br>だからもっと知りたかった。"],
"들어가기":["Enter", "进入", "入る"],
"자연은 지금도 그만큼 크다.":["Nature is still just as big.", "自然如今依然那么大。", "自然は今も、あの頃のまま大きい。"],
"무서움보다 궁금함이 컸던 아이는 개구리를 주머니에 얼른 숨겼습니다. 조금이라도 더 오래 들여다보고 싶어서였습니다. 그때의 색과 움직임은 자라서 신예진의 작업이 되었습니다.":["A child whose curiosity was bigger than her fear quickly hid a frog in her pocket, just to look at it a little longer. Those colors and movements grew up to become Shin Yejin's work.", "那个好奇多过害怕的孩子，赶快把青蛙藏进了口袋，只为了能多看一会儿。当时的色彩与动态，后来长成了申艺真的作品。", "こわさより好奇心が大きかった子どもは、カエルを急いでポケットに隠しました。少しでも長く見つめていたかったからです。あの頃の色と動きは、やがてシン・イェジンの作品になりました。"],
"처음부터 다시":["Start again", "从头再来", "はじめから"],
"전시 행성 나가기":["Leave this exhibition planet", "离开展览星球", "展示惑星を出る"],
"자연은, 너무 컸다.":["Nature was simply too big.", "自然，实在太大了。", "自然は、大きすぎた。"],
"어둠을 문질러 보세요":["Rub away the darkness", "擦开黑暗", "暗闇をこすってみてください"],
"무서움보다, 궁금함이 더 컸다.":["Curiosity was bigger than fear.", "好奇，大过了害怕。", "こわさより、好奇心が大きかった。"],
"개구리다.":["A frog.", "是青蛙。", "カエルだ。"],
"꾹 눌러, 얼른 주머니에 숨겨요":["Press and hold to hide it in your pocket, quick", "长按，赶快藏进口袋", "長押しして、急いでポケットに隠して"],
"손끝의 빛으로 들여다보세요":["Look inside by the light of your fingertip", "用指尖的光往里看", "指先の光でのぞいてみてください"],
"더 오래, 더 가까이 보고 싶었다.":["Wanting to look longer, closer.", "想看得更久、更近。", "もっと長く、もっと近くで見たかった。"],
"그 자극은,<br>아직도 빛난다.":["That wonder<br>is still glowing.", "那份震撼，<br>至今仍在发光。", "あの衝撃は、<br>今も光っている。"],
"빛을 불러 모아 보세요":["Gather the lights", "把光聚拢过来", "光を呼び集めてみてください"],
}
T.update({
"풀잎 하나가 키보다 높았다.<br>그 너머에 무엇이 있는지, 보이지 않았다.":["A single blade stood taller than the child.<br>What lay beyond could not be seen.","一片草叶，比人还高。<br>那后面有什么，看不见。","草の葉一枚が、背丈より高かった。<br>その向こうに何があるのか、見えなかった。"],
"안에서 무언가 바스락거렸다.<br>돌아갈까, 잠깐 망설였다.":["Something rustled inside.<br>Turn back? A moment of doubt.","里面有什么沙沙作响。<br>要不要回去，犹豫了一下。","中で何かがカサカサと鳴った。<br>引き返そうか、少しだけ迷った。"],
"손을 뻗어 풀을 젖히자,<br>빛이 쏟아져 들어왔다.":["A hand reached out, the grass parted,<br>and light came pouring in.","伸手拨开草丛，<br>光倾泻而入。","手をのばして草をかき分けると、<br>光がなだれこんできた。"],
"그래서 한 걸음, 더 들어갔다.":["So, one step further in.","于是，又往里走了一步。","だから一歩、さらに奥へ入った。"],
"엎드리니,<br>또 하나의 숲이 있었다.":["Down on the ground,<br>there was another forest.","趴下来，<br>又是一片森林。","ふせてみると、<br>もうひとつの森があった。"],
"발밑에도 세상이 있었다.<br>이끼가 나무처럼 서 있었다.":["There was a world underfoot, too.<br>Moss stood tall like trees.","脚下也有一个世界。<br>苔藓像树一样挺立。","足もとにも世界があった。<br>苔が木のように立っていた。"],
"보고 싶은 곳을 꾹 눌러, 더 가까이":["Press and hold anywhere to move closer","长按想看的地方，靠得更近","見たいところを長押しして、もっと近くへ"],
"가느다란 줄기 끝마다<br>붉은 등불이 달려 있었다.":["At the tip of every slender stem<br>hung a small red lantern.","每根细茎的顶端，<br>都挂着一盏红灯笼。","細い茎の先ごとに、<br>赤い灯りがさがっていた。"],
"아주 작은 것도<br>가까이 가면, 거대했다.":["Even the smallest thing<br>was immense up close.","再小的东西，<br>靠近了也无比巨大。","とても小さなものも、<br>近づけば巨大だった。"],
"여기서는, 아이가 거인이었다.":["Here, the child was the giant.","在这里，孩子才是巨人。","ここでは、子どものほうが巨人だった。"],
"숨소리에도 숲이 흔들렸다.":["Even a breath made the forest sway.","一声呼吸，森林也会摇动。","息をするだけで、森がゆれた。"],
"무언가 눈앞에 내려앉았다.<br>이름은 몰랐다.":["Something landed, right there.<br>It had no name yet.","有什么落在了眼前。<br>不知道它叫什么。","何かが目の前にとまった。<br>名前は知らなかった。"],
"파랑인 줄 알았는데,<br>고개를 돌리니 보라였다.":["It looked blue.<br>Tilt your head, and it was violet.","以为是蓝色，<br>转过头却是紫色。","青だと思ったのに、<br>首をかしげると紫だった。"],
"손끝에 고운 가루가 묻어났다.":["A fine powder came off on the fingertips.","指尖沾上了细细的粉。","指先に、細かな粉がついた。"],
"날개는 날아가고,<br>색만 눈에 남았다.":["The wings flew off.<br>Only the color stayed.","翅膀飞走了，<br>只有颜色留在眼里。","羽は飛び去り、<br>色だけが目に残った。"],
"젖은 잎 위에서,<br>이쪽을 보고 있었다.":["On a wet leaf,<br>looking straight back.","在湿漉漉的叶子上，<br>正看着这边。","ぬれた葉の上で、<br>こちらを見ていた。"],
"들키기 전에, 얼른 주머니 속으로.":["Quick, into the pocket, before anyone sees.","趁没人发现，赶快放进口袋。","見つかる前に、急いでポケットの中へ。"],
"주머니 속에서 심장이 뛰었다.<br>누구의 심장인지 알 수 없었다.":["A heart was beating in the pocket.<br>Whose, it was hard to say.","口袋里，有心在跳。<br>分不清是谁的心。","ポケットの中で心臓が鳴っていた。<br>だれの心臓なのか、わからなかった。"],
"어둠 속에서, 눈이 반짝였다.":["In the dark, an eye glinted.","黑暗中，眼睛闪了一下。","暗がりの中で、目が光った。"],
"주머니를 꼭 쥐고, 계속 걸었다.":["Holding the pocket tight, walking on.","紧紧攥着口袋，继续往前走。","ポケットをぎゅっと握って、歩きつづけた。"],
"갑자기,<br>하늘이 쏟아졌다.":["Suddenly,<br>the sky came down.","忽然，<br>天空倾泻而下。","とつぜん、<br>空が降ってきた。"],
"커다란 잎 아래로 뛰어들었다.":["A dash under one enormous leaf.","一头钻到大叶子底下。","大きな葉の下に飛びこんだ。"],
"빗방울처럼 잎을 톡톡 두드려 보세요":["Tap the leaf like raindrops","像雨点一样轻敲叶子","雨つぶのように葉をトントンたたいてみてください"],
"빗방울이 잎을 두드렸다.<br>온 숲이 북소리를 냈다.":["Rain drummed on the leaf.<br>The whole forest was a drum.","雨点敲打着叶子。<br>整片森林响起鼓声。","雨つぶが葉をたたいた。<br>森じゅうが太鼓の音をたてた。"],
"주머니 속에서 개구리가 꿈틀했다.<br>비가 온 걸 아는 모양이었다.":["The frog stirred in the pocket.<br>It seemed to know about the rain.","口袋里的青蛙动了一下。<br>它好像知道下雨了。","ポケットの中でカエルがもぞっと動いた。<br>雨が来たとわかったらしい。"],
"무서웠는데, 자꾸 웃음이 났다.":["It was scary, and yet the laughter kept coming.","明明害怕，却忍不住想笑。","こわいのに、なぜか笑いがこみあげた。"],
"비가 지나간 자리마다<br>물이 고였다.":["Wherever the rain had passed,<br>water gathered.","雨走过的地方，<br>都积起了水。","雨が通ったあとには、<br>どこも水がたまっていた。"],
"물속을 들여다보자<br>바깥 소리가 사라졌다.":["Looking into the water,<br>the outside sounds fell away.","往水里一看，<br>外面的声音消失了。","水の中をのぞきこむと、<br>外の音が消えた。"],
"까만 점들이 저마다<br>꼬리를 흔들고 있었다.":["Little black dots,<br>each one wagging a tail.","一个个小黑点，<br>都在摇着尾巴。","黒い点がそれぞれ、<br>しっぽをふっていた。"],
"이 작은 것들이 자라서<br>주머니 속 그 개구리가 된다.":["These tiny things grow up<br>to be the frog in the pocket.","这些小东西长大后，<br>就会变成口袋里的那只青蛙。","この小さなものたちが育って、<br>ポケットの中のあのカエルになる。"],
"고개를 들었을 때는<br>벌써 어두웠다.":["Looking up again,<br>it was already dark.","抬起头时，<br>天已经黑了。","顔を上げたときには、<br>もう暗くなっていた。"],
"밤이 왔는데,<br>어둡지 않았다.":["Night came,<br>but it wasn’t dark.","夜晚来了，<br>却并不黑暗。","夜が来たのに、<br>暗くなかった。"],
"집에 갈 시간이<br>한참 지나 있었다.":["It was long past<br>time to go home.","早就过了<br>该回家的时间。","家に帰る時間は、<br>とっくに過ぎていた。"],
"빛 하나가 켜지자<br>저쪽에서도 하나가 켜졌다.":["One light came on,<br>and over there, another.","一点光亮起，<br>那边也亮起一点。","光がひとつ灯ると、<br>向こうでもひとつ灯った。"],
"여기 있다고,<br>서로 부르는 것 같았다.":["As if calling to each other:<br>I’m here.","仿佛在互相呼唤：<br>我在这里。","ここにいるよと、<br>呼びあっているようだった。"],
"어디까지가 하늘이고<br>어디부터가 물인지 알 수 없었다.":["Where the sky ended<br>and the water began, no one could tell.","天空到哪里为止，<br>水从哪里开始，分不清了。","どこまでが空で、<br>どこからが水なのか、わからなかった。"],
"오래 들여다본 아이의 눈 속에도<br>빛이 켜졌다.":["In the eyes that had looked so long,<br>a light came on, too.","久久凝视的孩子眼中，<br>也亮起了光。","ずっと見つめていた子どもの目にも、<br>光が灯った。"],
"아이는 자랐다.<br>이제 풀은 키보다 높지 않다.":["The child grew up.<br>The grass is no longer taller.","孩子长大了。<br>草不再比人高。","子どもは大きくなった。<br>もう草は背丈より高くない。"],
"들판을 쓸어 바람을 보내 보세요":["Sweep the meadow to send a wind","抚过原野，送去一阵风","野原をなでて、風を送ってみてください"],
"그런데도 들판 앞에 서면<br>여전히 작아진다.":["And still, before a meadow,<br>one becomes small again.","可是站在原野前，<br>依然会变得渺小。","それでも野原の前に立つと、<br>今も小さくなる。"],
"다 알 수 없어서,<br>아직도 들여다본다.":["It can never be fully known,<br>so the looking goes on.","因为无法全部知晓，<br>所以至今仍在凝视。","すべては知りえないから、<br>今ものぞきこんでいる。"],
"주머니에 숨겼던 마음은<br>이제 숨기지 않아도 된다.":["What was once hidden in a pocket<br>no longer needs hiding.","曾藏在口袋里的心，<br>如今不必再藏。","ポケットに隠した気持ちは、<br>もう隠さなくていい。"],
"아이는, 나무를 세우기 시작했다.":["The child began to raise trees.","孩子开始立起一棵棵树。","その子は、木を立てはじめた。"],
"작품 보기 →":["See the works →","观看作品 →","作品を見る →"],
"작품 먼저 보기":["See the works first","先看作品","先に作品を見る"],
"그 아이는 자라서,<br>나무를 세웠다.":["That child grew up<br>and raised trees.","那个孩子长大后，<br>立起了树。","その子は大きくなって、<br>木を立てた。"],
"여기부터는 신예진 작가의 실제 작품입니다. 사진을 누르면 크게 볼 수 있어요.":["From here on, these are Shin Yejin’s actual works. Tap a photo to see it larger.","从这里开始，是申艺真的真实作品。点按照片可以放大观看。","ここからは、シン・イェジンの実際の作品です。写真を押すと大きく見られます。"],
"나무가 기계를 삼킨 듯도 하고, 가두어 버린 듯도 합니다. 나무에 안긴 기계는 모두 쓰임이 다해 멈춘 부품입니다.":["The tree seems to have swallowed the machine, or locked it inside. Every machine it holds is a part that stopped once its use ran out.","树仿佛吞下了机器，又仿佛把它关在了里面。树怀中的机器，都是用尽后停下的零件。","木が機械を飲みこんだようにも、閉じこめたようにも見えます。木に抱かれた機械は、どれも役目を終えて止まった部品です。"],
"개인전 〈열 명의 나무 가운데 한 아이가 있어요〉<br>봉산문화회관, 대구, 2024":["Solo exhibition 〈Among Ten Trees There Is One Child〉<br>Bongsan Cultural Center, Daegu, 2024","个展〈十棵树中有一个孩子〉<br>凤山文化会馆，大邱，2024","個展〈十本の木の中にひとりの子どもがいます〉<br>鳳山文化会館、大邱、2024"],
"이끼와 돌이 나무를 타고 오릅니다. 엎드려 들여다보던 그 작은 숲이 떠오릅니다.":["Moss and stones climb the tree, calling back the tiny forest seen from the ground.","苔藓与石头沿着树向上攀爬，让人想起趴在地上看见的那片小森林。","苔と石が木をのぼっていきます。ふせてのぞきこんだ、あの小さな森が思い浮かびます。"],
"제25회 단원미술제 선정작가전 〈여기 마주하다〉<br>단원미술관, 안산, 2024":["25th Danwon Art Festival, Selected Artists 〈Facing Here〉<br>Danwon Art Museum, Ansan, 2024","第25届檀园美术节 入选艺术家展〈在此相对〉<br>檀园美术馆，安山，2024","第25回檀園美術祭 選定作家展〈ここで向きあう〉<br>檀園美術館、安山、2024"],
"국제조각페스타, 서울, 2025":["International Sculpture Festa, Seoul, 2025","国际雕塑节，首尔，2025","国際彫刻フェスタ、ソウル、2025"],
"멈춰 있던 것들 속에 다시 빛이 켜집니다. 어두운 방에서, 나무는 살아 있는 몸처럼 서 있습니다.":["Light returns inside things that had stopped. In the dark room, the trees stand like a living body.","停下的事物之中，光再次亮起。在黑暗的房间里，树像活着的身体一样站立。","止まっていたものの中に、ふたたび光が灯ります。暗い部屋で、木は生きた体のように立っています。"],
"개인전 〈기이한 하나, 익숙한 둘〉<br>조명박물관, 양주, 2025–2026":["Solo exhibition 〈A Strange One, A Familiar Two〉<br>Lighting Museum, Yangju, 2025–2026","个展〈奇异的一，熟悉的二〉<br>照明博物馆，杨州，2025–2026","個展〈奇妙なひとつ、見慣れたふたつ〉<br>照明博物館、楊州、2025–2026"],
"“결핍된 두 가지를 서로 뒤섞어 공존과 상생, 새로운 탄생을 만들어보고자 했습니다.”":["“I wanted to mix two things that each lack something, to make coexistence, mutual flourishing and a new birth.”","“我想把各自有所缺失的两者混在一起，创造共存、共生与新的诞生。”","「欠けたもの同士を混ぜ合わせ、共存と共生、新しい誕生をつくりたかったのです。」"],
"신예진, 마음운동장 2인전 인터뷰":["Shin Yejin, interview for a two-person show at Mindfulground","申艺真，Mindfulground 双人展采访","シン・イェジン、Mindfulground 二人展インタビュー"],
"닫기":["Close","关闭","閉じる"],
"신예진 작가의 어린 시절 기억에서 출발한 ARTMOS 기획 전시<br>자연이 커서 무서웠지만 더 궁금했던 마음, 강렬한 색과 움직임, 주머니에 숨긴 개구리는 작가의 기억이고, 그 사이를 잇는 하루의 이야기는 ARTMOS의 상상이에요<br>여덟 장면은 AI로 만든 이미지(RealVisXL)를 실시간으로 다시 조명한 것으로, 작가의 작품이나 실제 장소가 아니에요<br>작품 사진: 신예진 인스타그램 @yejin_shin_3429 · 소리: earshot · 직접 합성":["An ARTMOS exhibition that begins with Shin Yejin’s childhood memories<br>Nature so big it was frightening yet fascinating, the intense colors and movement, and the frog hidden in a pocket are the artist’s memories. The day that connects them is imagined by ARTMOS<br>The eight scenes are AI-generated images (RealVisXL) relit in real time. They are not the artist’s works or real places<br>Photos of works: Shin Yejin, Instagram @yejin_shin_3429 · Sound: earshot and original synthesis","从申艺真的童年记忆出发的ARTMOS策划展<br>自然大得可怕却更令人好奇的心情、强烈的色彩与动态、藏进口袋的青蛙，是艺术家的记忆；把它们连成一天的故事，是ARTMOS的想象<br>八个场景是将AI生成的图像（RealVisXL）实时重新打光而成，并非艺术家的作品或真实地点<br>作品照片：申艺真 Instagram @yejin_shin_3429 · 声音：earshot · 自制合成","シン・イェジンの子どもの頃の記憶から始まるARTMOS企画展<br>自然が大きくてこわいのにもっと知りたかった気持ち、強烈な色と動き、ポケットに隠したカエルは作家の記憶で、その間をつなぐ一日の物語はARTMOSの想像です<br>八つの場面はAIで作った画像（RealVisXL）をリアルタイムで照らし直したもので、作家の作品や実在の場所ではありません<br>作品写真：シン・イェジン Instagram @yejin_shin_3429・音：earshot・自作の合成音"],
})
D={'en':{},'zh':{},'ja':{}}
for k,(en,zh,ja) in T.items():
    D['en'][k]=en;D['zh'][k]=zh;D['ja'][k]=ja
body=json.dumps(D,ensure_ascii=False,indent=1)
js=f"""// c009 자연선택 화면 문구 번역(한·영·중·일, 2026-12-04 소유자: 언어가 빠져 있었음). 키는 한국어 문장(띄어쓰기는 한 칸으로 줄여 비교), 없으면 한국어.
// HTML은 data-t가 붙은 요소의 안쪽 글을 키로 씀. {{n}} 자리에 숫자. 원문은 tools/coexist_i18n.py — 고치면 다시 돌릴 것.
import {{ lang, langSwitcher }} from './i18n.js?v=7';
const norm = (s) => String(s).replace(/\\s+/g, ' ').trim();
const D = {body};
export {{ lang, langSwitcher }};
export function t(ko, vars) {{
  let s = (lang !== 'ko' && D[lang] && (D[lang][ko] || D[lang][norm(ko)])) || ko;
  if (vars) for (const k in vars) s = s.split(`{{${{k}}}}`).join(vars[k]);
  return s;
}}
export function applyHTML(root = document) {{ if (lang === 'ko') return; root.querySelectorAll('[data-t]').forEach((el) => {{ el.innerHTML = t(el.innerHTML); }}); }}
"""
import os;open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','coexist-i18n.js'),'w').write(js)
print(len(T))
