import json
T = {
"새로운 공존의 시작 · 신예진 작가의 나무와 기계에서 출발한 3D 전시":
 ["A New Coexistence Begins · A 3D exhibition inspired by Shin Yejin's trees and machines","新共存的开始 · 从申艺真的树与机械出发的3D展览","新たな共存のはじまり · シン・イェジンの木と機械から生まれた3D展示"],
"아래로 내려가며 네 개의 장면을 만나요.<br>누르고, 문지르고, 돌리고, 꾹 눌러 보세요.<br>소리가 함께 나니 소리를 켜 주세요.":
 ["Scroll down to meet four scenes.<br>Tap, rub, spin and press and hold.<br>There is sound, so please turn it on.","向下滚动，你会遇见四个场景。<br>点一点、擦一擦、转一转、长按试试。<br>展览有声音，请打开声音。","下へスクロールすると4つの場面に出会えます。<br>押す、こする、回す、長押ししてみてください。<br>音も流れるので、音をオンにしてください。"],
"들어가기":["Enter","进入","入る"],
"신예진 작가의 작업 세계에서 영감을 받아 ARTMOS가 만든 기획 전시예요(작가와 협의 중). 화면 속 나무와 기계는 작품 사진이 아니라 코드로 새로 만든 모습이며, 실제 작품과 다를 수 있어요.":
 ["An exhibition curated by ARTMOS, inspired by Shin Yejin's body of work (in discussion with the artist). The trees and machines on screen are newly built in code, not photographs of the works, and may differ from the actual pieces.","这是ARTMOS受申艺真作品世界启发而策划的展览（正在与艺术家协商）。画面中的树与机械并非作品照片，而是用代码重新制作的形态，可能与实际作品不同。","シン・イェジンの作品世界に着想を得てARTMOSが企画した展示です（作家と協議中）。画面の木と機械は作品写真ではなくコードで新たに作った姿で、実際の作品とは異なる場合があります。"],
"자연선택":["Natural Selection","自然选择","自然選択"],
"소리 끄기":["Sound off","关闭声音","音をオフ"],
"소리 켜기":["Sound on","打开声音","音をオン"],
"나무":["Tree","树","木"],"기계":["Machine","机械","機械"],"공존":["Coexist","共存","共存"],
"엔진을 눌러 깨우고, 나무를 문질러 보세요.":["Tap the engine to wake it, then rub the tree.","点击引擎唤醒它，再擦一擦树。","エンジンを押して目覚めさせ、木をこすってみてください。"],
"새로운 공존의 시작":["A New Coexistence Begins","新共存的开始","新たな共存のはじまり"],
"스크롤로 돌아가기":["Back to scrolling","返回滚动","スクロールに戻る"],
"정면으로":["Face front","回到正面","正面へ"],
"다음 장으로 ↓":["Next scene ↓","下一章 ↓","次の場面へ ↓"],
"맺음으로 ↓":["To the ending ↓","前往结尾 ↓","結びへ ↓"],
"신성한 숲":["Sacred Forest","神圣之林","神聖な森"],
"먹 무늬 도자기 탑들이 숲을 이루고, 그 가운데 엔진을 품은 나무가 서 있어요. 기계가 나무를 살리고, 나무가 기계를 품는 곳이에요.":
 ["Towers of ink-patterned porcelain form a forest, and in its midst stands a tree holding an engine. Here the machine keeps the tree alive, and the tree embraces the machine.","墨纹瓷塔连成一片森林，林中站着一棵怀抱引擎的树。在这里，机械让树活下去，树也拥抱着机械。","墨模様の磁器の塔が森をつくり、その中央にエンジンを抱いた木が立っています。機械が木を生かし、木が機械を抱く場所です。"],
"엔진을 눌러 깨우고 · 나무를 문질러 보세요":["Tap the engine to wake it · Rub the tree","点击唤醒引擎 · 擦一擦树","エンジンを押して目覚めさせ · 木をこすってみて"],
"체험하기":["Try it","开始体验","体験する"],
"이끼가 덮은 나무":["Moss-Covered Tree","被苔藓覆盖的树","苔に覆われた木"],
"말라 버린 나무 위로 노란 이끼가 번져요. 밀려났던 자연이 다시 제 자리를 넓혀 가요.":
 ["Yellow moss spreads over the dried-out wood. Nature, once pushed aside, is reclaiming its place.","黄色的苔藓在枯木上蔓延。曾被挤走的自然，正重新扩展自己的位置。","枯れた木の上に黄色い苔が広がります。押しのけられた自然が、再び自分の場所を広げていきます。"],
"나무를 문지르면 그 자리부터 이끼가 번져요":["Rub the wood and moss spreads from that spot","擦一擦树，苔藓就会从那里蔓延","木をこすると、その場所から苔が広がります"],
"기계를 품은 조각":["Sculpture Holding Machines","怀抱机械的雕塑","機械を抱く彫刻"],
"나뭇가지 사이에 톱니와 베어링, 용수철이 박혀 있어요. 자연이 기계 부품을 제 몸처럼 쓰기 시작했어요.":
 ["Gears, bearings and springs are lodged between the branches. Nature has begun to use machine parts as its own body.","齿轮、轴承和弹簧嵌在树枝之间。自然开始把机械零件当作自己的身体来使用。","枝のあいだに歯車やベアリング、ばねが埋まっています。自然が機械の部品を自分の体のように使い始めました。"],
"조각을 옆으로 밀어 돌려 보세요":["Push a sculpture sideways to spin it","把雕塑往旁边推，让它转起来","彫刻を横に押して回してみてください"],
"빛을 내는 존재":["The Glowing Being","发光的存在","光を放つ存在"],
"가지를 다리 삼아 선 커다란 존재가 기계의 빛을 눈으로 삼았어요. 낯설지만, 무섭기만 하지는 않아요.":
 ["A great being standing on branches for legs has taken the machine's light for its eyes. Strange, but not only frightening.","一个以树枝为腿站立的巨大存在，把机械的光当作了眼睛。陌生，却并不只是可怕。","枝を脚にして立つ大きな存在が、機械の光を目にしました。見慣れないけれど、怖いだけではありません。"],
"존재를 꾹 누르고 있으면 깨어나요":["Press and hold the being to wake it","长按这个存在，它就会醒来","存在を長押しすると目を覚まします"],
"자연이 기계를 받아들여 스스로 강해진다면, 그건 사람에게 디스토피아일까요, 새로운 공존의 시작일까요. 자연을 장식이나 자원이 아니라 스스로 숨 쉬는 주체로 바라보는 상상을 남겨요.":
 ["If nature took in machines and grew stronger on its own, would that be a dystopia for people, or the start of a new coexistence? We leave you with the thought of seeing nature not as decoration or resource, but as a living being that breathes for itself.","如果自然接纳机械、自己变得更强大，那对人类来说是反乌托邦，还是新共存的开始？我们留下这样的想象：不把自然看作装饰或资源，而是自己呼吸的主体。","自然が機械を受け入れて自ら強くなるなら、それは人にとってディストピアでしょうか、新たな共存のはじまりでしょうか。自然を飾りや資源ではなく、自ら息づく主体として見る想像を残します。"],
"전시 행성 나가기":["Leave this exhibition planet","离开展览星球","展示惑星を出る"],
"영감: 신예진 작가의 나무와 기계 작업 · 화면 속 형태는 ARTMOS가 코드로 새로 만든 재해석이며 실제 작품과 달라요 · 작가와 협의 중<br>질감: Poly Haven · ambientCG (CC0) · 소리: earshot으로 제작":
 ["Inspiration: Shin Yejin's works with trees and machines · The forms on screen are ARTMOS's reinterpretation built in code and differ from the actual works · In discussion with the artist<br>Textures: Poly Haven · ambientCG (CC0) · Sound: made with earshot","灵感：申艺真的树与机械作品 · 画面中的形态是ARTMOS用代码重新制作的诠释，与实际作品不同 · 正在与艺术家协商<br>材质：Poly Haven · ambientCG（CC0）· 声音：使用 earshot 制作","着想：シン・イェジンの木と機械の作品 · 画面の形はARTMOSがコードで新たに作った再解釈で、実際の作品とは異なります · 作家と協議中<br>質感：Poly Haven · ambientCG（CC0）· 音：earshotで制作"],
# JS
"소리를 불러오는 중…":["Loading sound…","正在加载声音…","音を読み込み中…"],
"엔진을 눌러 깨우고, 나무를 손끝으로 문질러 보세요.":["Tap the engine to wake it, and rub the tree with your fingertip.","点击唤醒引擎，再用指尖擦一擦树。","エンジンを押して目覚めさせ、指先で木をこすってみてください。"],
"나무를 문지르면 그 자리부터 이끼가 번져요.":["Rub the wood and moss spreads from that spot.","擦一擦树，苔藓就会从那里蔓延。","木をこすると、その場所から苔が広がります。"],
"조각을 옆으로 밀어 돌려 보세요.":["Push a sculpture sideways to spin it.","把雕塑往旁边推，让它转起来。","彫刻を横に押して回してみてください。"],
"존재를 꾹 누르고 있으면 깨어나요.":["Press and hold the being to wake it.","长按这个存在，它就会醒来。","存在を長押しすると目を覚まします。"],
"빈 곳을 끌면 둘러보기 · 두 손가락으로 확대·이동":["Drag empty space to look around · Two fingers to zoom and move","拖动空白处环顾四周 · 双指缩放和移动","何もない所をドラッグで見回す · 2本指で拡大・移動"],
"빈 곳 끌기 둘러보기 · 휠 확대 · 오른쪽 끌기 이동":["Drag empty space to look around · Wheel to zoom · Right-drag to move","拖动空白处环顾 · 滚轮缩放 · 右键拖动移动","何もない所をドラッグで見回す · ホイールで拡大 · 右ドラッグで移動"],
" · 폰을 좌우로 기울이면 나무가, 흔들면 엔진이 깨어나요":[" · Tilt your phone side to side to wake the tree, shake it to wake the engine"," · 左右倾斜手机唤醒树，摇一摇唤醒引擎"," · スマホを左右に傾けると木が、振るとエンジンが目覚めます"],
" · 흔들면 포자가 퍼져요":[" · Shake to scatter spores"," · 摇一摇，孢子就会散开"," · 振ると胞子が広がります"],
" · 폰을 기울이거나 흔들면 돌아요":[" · Tilt or shake your phone to spin it"," · 倾斜或摇动手机，它就会转"," · スマホを傾けたり振ったりすると回ります"],
" · 흔들어도 깨어나요":[" · Shaking wakes it too"," · 摇一摇也会醒来"," · 振っても目を覚まします"],
"기계의 힘이 나무로 흐르고, 나무가 기계를 품고 있어요.":["The machine's power flows into the tree, and the tree embraces the machine.","机械的力量流向树，树怀抱着机械。","機械の力が木へ流れ、木が機械を抱いています。"],
"기계만 돌면 숲이 탁해져요. 나무도 문질러 깨워 주세요.":["When only the machine runs, the forest grows murky. Rub the tree to wake it too.","只有机械在转，森林就会变得浑浊。也擦一擦树，唤醒它吧。","機械だけが動くと森が濁ります。木もこすって目覚めさせてください。"],
"나무가 깨어났어요. 이제 엔진을 눌러 움직여 보세요.":["The tree is awake. Now tap the engine to start it.","树醒了。现在点击引擎让它运转吧。","木が目覚めました。今度はエンジンを押して動かしてみてください。"],
"기계와 나무가 서로에게 닿고 있어요. 조금 더요.":["The machine and the tree are reaching each other. A little more.","机械与树正在彼此靠近。再多一点。","機械と木が互いに触れ合っています。もう少し。"],
"나무 전체에 이끼가 번졌어요.":["Moss has spread over the whole tree.","苔藓已经长满整棵树。","木全体に苔が広がりました。"],
"이끼가 번지고 있어요 · {n}%":["Moss is spreading · {n}%","苔藓正在蔓延 · {n}%","苔が広がっています · {n}%"],
"톱니와 베어링이 나무와 함께 돌아요.":["The gears and bearings turn together with the wood.","齿轮和轴承与树一同转动。","歯車とベアリングが木と一緒に回ります。"],
"깨어났어요. 기계의 빛을 눈으로 삼은 존재예요.":["It's awake — a being that took the machine's light for its eyes.","它醒了。这是把机械之光当作眼睛的存在。","目を覚ましました。機械の光を目にした存在です。"],
"깨어나는 중…":["Waking…","正在醒来…","目覚めている途中…"],
"기계는 나무에 힘을 보내고, 나무는 기계를 품어요.<br>누구도 한쪽만 빼앗지 않는 세계예요.":["The machine sends strength to the tree, and the tree embraces the machine.<br>A world where neither side only takes.","机械把力量送给树，树拥抱着机械。<br>这是一个谁也不只从一方索取的世界。","機械は木に力を送り、木は機械を抱きます。<br>どちらか一方だけが奪うことのない世界です。"],
"가지를 다리 삼아 선 존재가 기계의 빛으로 눈을 떴어요.":["The being standing on branch legs has opened its eyes with the machine's light.","以树枝为腿的存在，借着机械的光睁开了眼睛。","枝を脚にして立つ存在が、機械の光で目を開きました。"],
"엔진 누르기":["Tap the engine","点击引擎","エンジンを押す"],
"나무 문지르기":["Rub the tree","擦一擦树","木をこする"],
"문질러 이끼 번지기":["Rub to spread moss","擦一擦，让苔藓蔓延","こすって苔を広げる"],
"옆으로 밀어 돌리기":["Push sideways to spin","往旁边推，让它转","横に押して回す"],
"꾹 누르고 있기":["Press and hold","长按不放","長押しする"],
"끌어서 둘러보기":["Drag to look around","拖动环顾四周","ドラッグで見回す"],
"두 손가락 확대·이동":["Two fingers: zoom · move","双指缩放 · 移动","2本指で拡大・移動"],
"살짝 기울이기":["Tilt gently","轻轻倾斜","少し傾ける"],
"휠로 확대":["Wheel to zoom","滚轮缩放","ホイールで拡大"],
"오른쪽 끌기로 이동":["Right-drag to move","右键拖动移动","右ドラッグで移動"],
"이렇게 체험해요":["HOW TO PLAY","体验方法","体験のしかた"],
"둘러보기":["LOOK AROUND","环顾","見回す"],
"화면을 누르면 시작해요":["Touch the screen to begin","点击屏幕开始","画面に触れると始まります"],
"클릭하면 시작해요":["Click to begin","点击开始","クリックで始まります"],
"체험 방법":["How to play","体验方法","体験のしかた"],
# 주머니 속 개구리 (2026-12-28 재구성)
"신예진 작가의 어린 시절에서 출발한 3D 전시<br>새로운 공존의 시작":["A 3D exhibition that begins in Shin Yejin's childhood<br>A New Coexistence Begins", "从申艺真的童年出发的3D展览<br>新共存的开始", "シン・イェジンの子ども時代から始まる3D展示<br>新たな共存のはじまり"],
"자연은 너무 커서 무서웠어요.<br>그래도 궁금한 마음이 더 컸어요.<br>개구리를 주머니에 얼른 숨긴 아이의 눈으로<br>여섯 장면을 만나요. 소리를 켜 주세요.":["Nature was so big it was scary.<br>But the curiosity was bigger.<br>Meet six scenes through the eyes of a child<br>who hid a frog in a pocket. Please turn on the sound.", "大自然大得让人害怕。<br>可是好奇心更大。<br>用那个把青蛙悄悄藏进口袋的孩子的眼睛，<br>去遇见六个场景。请打开声音。", "自然は大きすぎて、こわいほどでした。<br>それでも、知りたい気持ちのほうが大きかった。<br>カエルをポケットに隠した子どもの目で、<br>6つの場面に出会います。音をオンにしてください。"],
"신예진 작가의 어린 시절 기억과 나무·기계 작업에서 영감을 받아 ARTMOS가 만든 기획 전시예요(작가와 협의 중). 장면과 문장은 ARTMOS가 상상해 새로 만들었으며, 실제 작품·기억과 다를 수 있어요.":["An exhibition by ARTMOS inspired by Shin Yejin's childhood memories and her tree-and-machine works (in discussion with the artist). The scenes and sentences were newly imagined by ARTMOS and may differ from the actual works and memories.", "这是ARTMOS受申艺真的童年记忆与树和机械作品启发而策划的展览（正在与艺术家协商）。场景与文字由ARTMOS重新想象创作，可能与实际作品和记忆不同。", "シン・イェジンの子ども時代の記憶と、木と機械の作品に着想を得てARTMOSが企画した展示です（作家と協議中）。場面と文章はARTMOSが新たに想像して作ったもので、実際の作品や記憶とは異なる場合があります。"],
"풀숲의 개구리":["The Frog in the Grass", "草丛里的青蛙", "草むらのカエル"],
"풀은 키보다 크고, 무언가 자꾸 움직여요. 무서워서 돌아서려는데, 궁금해서 발이 떨어지지 않아요.":["The grass is taller than you, and something keeps moving. Scared, you want to turn back, but you're too curious to leave.", "草比人还高，有什么东西一直在动。害怕得想转身，却好奇得挪不开脚步。", "草は背より高く、何かがずっと動いています。こわくて引き返したいのに、気になって足が動きません。"],
"풀을 헤치고 · 개구리를 잡아 · 주머니에 얼른 숨겨요":["Part the grass · catch the frog · quickly hide it in your pocket", "拨开草丛 · 抓住青蛙 · 赶快藏进口袋", "草をかき分け · カエルをつかまえ · 急いでポケットに隠す"],
"숨소리가 나는 나무":["The Tree That Breathes", "会呼吸的树", "息づかいのする木"],
"고개를 끝까지 젖혀야 보이는 나무예요. 몸속에 엔진을 품고 있어요. 저 소리는 어디서 나는 걸까, 한 걸음 더 다가가요.":["You have to tip your head all the way back to see this tree. It carries an engine inside its body. Where is that sound coming from? One step closer.", "这棵树要把头仰到底才看得见。它的身体里抱着一台引擎。那声音是从哪里来的？再走近一步。", "首をいっぱいに反らさないと見えない木です。体の中にエンジンを抱いています。あの音はどこから？もう一歩近づきます。"],
"번져 가는 이끼":["Spreading Moss", "蔓延的苔藓", "広がる苔"],
"말라 버린 줄 알았는데, 가까이 들여다보니 살아 있어요. 손이 닿은 자리마다 노란 이끼가 번져요.":["It looked dried out, but up close it is alive. Yellow moss spreads wherever your hand touches.", "以为它已经枯了，凑近一看却还活着。手碰到的地方，黄色的苔藓就会蔓延。", "枯れたと思ったのに、近くで見ると生きています。手がふれた場所から黄色い苔が広がります。"],
"뼈일까, 톱니일까":["Bone or Gear?", "是骨头，还是齿轮？", "骨かな、歯車かな"],
"나뭇가지 사이에 톱니와 용수철이 박혀 있어요. 이상하게 생긴 걸 만나면 이리저리 돌려 보던 그때처럼, 돌려 봐요.":["Gears and springs are lodged between the branches. Turn it this way and that, the way a child turns a strange thing they've found.", "树枝之间嵌着齿轮和弹簧。像小时候遇见奇怪的东西那样，把它转来转去看一看。", "枝のあいだに歯車やばねが埋まっています。ふしぎなものを見つけた子どものように、あちこち回してみます。"],
"무섭지만, 궁금한":["Scary, but Curious", "可怕，却好奇", "こわいけど、気になる"],
"가지를 다리 삼아 선 커다란 존재예요. 무섭지만 눈을 뗄 수가 없어요. 도망가는 대신 손을 대 봐요.":["A great being standing on branches for legs. It's scary, but you can't look away. Instead of running, reach out and touch it.", "一个以树枝为腿站立的巨大存在。虽然可怕，却移不开目光。别逃跑，伸手摸一摸。", "枝を脚にして立つ大きな存在です。こわいのに目が離せません。逃げるかわりに、手をふれてみます。"],
"놓아주기":["Letting Go", "放它走", "はなしてあげる"],
"주머니가 꿈틀거려요. 충분히 들여다봤으니 이제 돌려보낼 시간이에요.":["Your pocket is wriggling. You've looked long enough. It's time to send the frog home.", "口袋在扭动。已经看得够久了，现在该送它回去了。", "ポケットがもぞもぞ動いています。たっぷり見つめたから、そろそろ帰してあげる時間です。"],
"주머니를 위로 쓸어 개구리를 놓아주세요":["Swipe up from the pocket to let the frog go", "从口袋向上滑，放走青蛙", "ポケットを上にはらって、カエルをはなしてあげてください"],
"그 아이의 눈으로":["Through That Child's Eyes", "用那个孩子的眼睛", "あの子の目で"],
"무서움보다 궁금함이 컸던 아이는, 자연을 얌전한 풍경이 아니라 끊임없이 움직이는 생명으로 기억해요. 그 눈으로 다시 보면, 자연이 기계를 품은 세계도 두렵기만 한 곳은 아닐지 몰라요. 오래 들여다보는 일에서 새로운 공존이 시작돼요.":["The child whose curiosity was bigger than fear remembers nature not as a quiet landscape but as life that never stops moving. Seen through those eyes, a world where nature embraces machines may not be only frightening. A new coexistence begins with looking for a long time.", "那个好奇心大过恐惧的孩子，记忆里的自然不是安静的风景，而是不停运动的生命。用那双眼睛再看，自然怀抱机械的世界，也许并不只是可怕。新的共存，从长久的凝视开始。", "こわさより知りたい気持ちが大きかった子どもは、自然をおとなしい風景ではなく、動き続ける命として覚えています。その目で見直せば、自然が機械を抱く世界も、こわいだけの場所ではないかもしれません。長く見つめることから、新たな共存が始まります。"],
"영감: 신예진 작가의 어린 시절 기억과 나무·기계 작업 · 화면 속 장면은 ARTMOS가 코드로 새로 만든 재해석이며 실제 작품과 달라요 · 작가와 협의 중<br>질감: Poly Haven · ambientCG (CC0) · 소리: earshot · 직접 합성":["Inspiration: Shin Yejin's childhood memories and her works with trees and machines · The scenes on screen are ARTMOS's reinterpretation built in code and differ from the actual works · In discussion with the artist<br>Textures: Poly Haven · ambientCG (CC0) · Sound: earshot and original synthesis", "灵感：申艺真的童年记忆与树和机械作品 · 画面中的场景是ARTMOS用代码重新制作的诠释，与实际作品不同 · 正在与艺术家协商<br>材质：Poly Haven · ambientCG（CC0）· 声音：earshot 与自制合成", "着想：シン・イェジンの子ども時代の記憶と、木と機械の作品 · 画面の場面はARTMOSがコードで新たに作った再解釈で、実際の作品とは異なります · 作家と協議中<br>質感：Poly Haven · ambientCG（CC0）· 音：earshot・自作の合成音"],
"풀을 옆으로 헤쳐 보세요. 안에서 뭔가 움직여요.":["Push the grass aside. Something is moving inside.", "把草往旁边拨开。里面有东西在动。", "草を横にかき分けてみてください。中で何かが動いています。"],
"무섭지만, 궁금해요. 조금만 더 헤쳐 볼까요.":["It's scary, but you're curious. Just a little further.", "有点害怕，但很好奇。再拨开一点点吧。", "こわいけど、気になります。もう少しかき分けてみましょう。"],
"개구리예요! 살며시 눌러 잡아 보세요.":["It's a frog! Tap it gently to catch it.", "是青蛙！轻轻点它，抓住它。", "カエルです！そっと押してつかまえてみてください。"],
"앗, 뛰었어요. 다시 한번 가만히 눌러 보세요.":["Oh, it jumped! Tap it gently once more.", "啊，跳走了。再轻轻点一次。", "あっ、跳ねました。もう一度そっと押してみてください。"],
"잡았다! 얼른 주머니로 끌어다 숨겨요.":["Got it! Quick, drag it into your pocket.", "抓到了！快把它拖进口袋藏起来。", "つかまえた！急いでポケットへ引っぱって隠して。"],
"쉿. 주머니를 꾹 누르고 있으면 안을 들여다볼 수 있어요.":["Shh. Press and hold the pocket to look inside.", "嘘。按住口袋，就能看到里面。", "しーっ。ポケットを長押しすると、中をのぞけます。"],
"더 오래 보고 싶어서, 주머니에 숨겼어요. 이제 더 큰 숲으로 가요.":["Hidden in a pocket, just to look a little longer. Now on to a bigger forest.", "因为想看得更久，把它藏进了口袋。现在去更大的森林吧。", "もっと長く見ていたくて、ポケットに隠しました。さあ、もっと大きな森へ。"],
"주머니를 위로 쓸어 개구리를 놓아주세요.":["Swipe up from the pocket to let the frog go.", "从口袋向上滑，放走青蛙。", "ポケットを上にはらって、カエルをはなしてあげてください。"],
"개구리가 돌아갔어요. 물을 눌러 보세요. 아직도 서로를 보고 있어요.":["The frog is home. Tap the water. You're still watching each other.", "青蛙回家了。点一点水面，你们还在看着彼此。", "カエルが帰りました。水を押してみてください。まだお互いを見つめています。"],
" · 폰을 흔들어도 뛰어나가요":[" · Shaking your phone works too", " · 摇一摇手机也会跳出去", " · スマホを振っても跳び出します"],
"서로를 바라보는 사이":["Watching Each Other", "彼此凝望", "見つめ合うふたり"],
"작은 개구리가 뛰어든 곳에서 꽃과 톱니가 함께 피어요.<br>무서움보다 궁금함이 클 때, 공존은 시작돼요.":["Where the little frog leapt in, flowers and gears bloom together.<br>Coexistence begins when curiosity outgrows fear.", "小青蛙跃入的地方，花与齿轮一同绽放。<br>当好奇大过恐惧，共存就开始了。", "小さなカエルが飛びこんだ場所で、花と歯車がいっしょに咲きます。<br>こわさより知りたい気持ちが大きいとき、共存は始まります。"],
"더 오래, 더 가까이 보고 싶어.":["I want to look longer, closer.", "想看得更久、更近。", "もっと長く、もっと近くで見たい。"],
"저 큰 나무 속에서 나는 소리는 뭘까?":["What's that sound inside the big tree?", "那棵大树里传来的是什么声音？", "あの大きな木の中の音は何だろう？"],
"이끼는 어디까지 갈 수 있을까?":["How far can moss travel?", "苔藓能走到多远呢？", "苔はどこまで行けるのかな？"],
"저건 뼈일까, 톱니일까?":["Is that a bone, or a gear?", "那是骨头，还是齿轮？", "あれは骨かな、歯車かな？"],
"무서운데, 왜 자꾸 보고 싶을까?":["It's scary, so why do I keep wanting to look?", "明明害怕，为什么总想看呢？", "こわいのに、どうして見たくなるんだろう？"],
"이제 어디로 가고 싶어?":["Where do you want to go now?", "现在你想去哪里？", "これからどこへ行きたい？"],
"풀숲 헤치기":["Part the grass", "拨开草丛", "草をかき分ける"],
"개구리 잡기":["Catch the frog", "抓青蛙", "カエルをつかまえる"],
"주머니에 숨기기":["Hide it in the pocket", "藏进口袋", "ポケットに隠す"],
"위로 쓸어 놓아주기":["Swipe up to let go", "向上滑，放走它", "上にはらってはなす"],
"주머니":["Pocket", "口袋", "ポケット"],
}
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
