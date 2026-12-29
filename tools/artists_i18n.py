# data/artists.json 에 영어·중국어·일본어(i18n)를 넣는 스크립트. 한국어 원문을 고치면 여기 번역도 같이 고칠 것.
# python3 tools/artists_i18n.py
import json

P = 'data/artists.json'
d = json.load(open(P))
A = {a['id']: a for a in d['artists']}

def put(o, **langs):
    o['i18n'] = {k: v for k, v in langs.items()}

# ---------- 김규진 ----------
a = A['kim-gyuzin']
put(a,
  en=dict(name='Kim Gyuzin', role='Sculptor',
    line='A sculptor who leaves worn comfort dolls unmended and sets them in resin and metal — keeping the places where love stayed.',
    story=['The dolls we held as children and slept beside carry grime, threadbare patches and lost stuffing.',
           'Kim Gyuzin does not repair them. Missing ears and frayed arms are cast as they are in resin and aluminium. As the soft doll hardens, a childhood that would have faded takes a shape that lasts.',
           'For the artist, a worn spot is not damage but proof of how long it was held.'],
    bio=['BFA in Sculpture, Chungnam National University', 'MFA in Sculpture, PhD coursework completed, Sungshin Women’s University',
         '2024 Solo exhibition 〈Kidult〉, Vista Valley', '2023 Solo exhibition 〈Journey to Childhood〉, Sungshin Univ. Pi Room',
         '2025 〈Next-Generation Artists: Forefesta〉 (Zaha Museum) and many group exhibitions', 'Grand Prize, Sculpture, Hoguk Art Competition',
         '2020 Critics’ Award, Non-figurative category, Grand Art Exhibition of Korea'],
    source='Catalogue 《MUCH LOVED》 (2026), URBK LAB'),
  zh=dict(name='Kim Gyuzin', role='雕塑家',
    line='不去修补磨旧的安抚玩偶，而是用树脂与金属将其凝固，留下爱停留过的地方。',
    story=['小时候握在手里、抱着入睡的玩偶，留下了污渍、磨损的地方和漏出的棉絮。',
           'Kim Gyuzin 不去修补它们。消失的耳朵、磨破的手臂，就这样用树脂和铝凝固下来。柔软的玩偶变得坚硬，终将消逝的童心便有了长久留存的形状。',
           '对艺术家而言，磨损之处不是损坏的痕迹，而是证明它被紧握了多久。'],
    bio=['忠南大学 雕塑系 毕业', '诚信女子大学 雕塑系 硕士、博士课程结业', '2024 个展〈Kidult〉，Vista Valley',
         '2023 个展〈Journey to Childhood〉，诚信女大 Pi Room', '2025〈新一代艺术家展 Forefesta〉（紫霞美术馆）等多次群展',
         '护国美术大展 雕塑部门 最优秀奖', '2020 大韩民国美术大展 非具象部门 评论家奖'],
    source='图录《MUCH LOVED》（2026），URBK LAB'),
  ja=dict(name='Kim Gyuzin', role='彫刻家',
    line='すり減った愛着のぬいぐるみを直さずに、レジンと金属で固め、愛がとどまった場所を残す彫刻家。',
    story=['幼いころ手に握り、抱きしめて眠ったぬいぐるみには、汚れやすり切れた跡、抜けた綿が残っています。',
           'Kim Gyuzin はそれを直しません。なくなった耳やほつれた腕をそのままレジンとアルミニウムで固めます。柔らかかったぬいぐるみが硬くなり、消えてしまうはずの童心が長く残るかたちになります。',
           '作家にとって、すり減った跡は壊れた痕跡ではなく、どれほど長く抱きしめていたかの証です。'],
    bio=['忠南大学校 彫塑科 卒業', '誠信女子大学校 彫塑科 修士、博士課程修了', '2024 個展〈Kidult〉、Vista Valley',
         '2023 個展〈Journey to Childhood〉、誠信女子大学 Pi Room', '2025〈次世代作家展 Forefesta〉（紫霞美術館）ほか グループ展多数',
         '護国美術大展 彫刻部門 最優秀賞', '2020 大韓民国美術大展 非具象部門 評論家賞'],
    source='図録《MUCH LOVED》（2026）、URBK LAB'))
for w in a['works']:
    put(w, en=dict(meta='Resin, acrylic · 2025'), zh=dict(meta='树脂、亚克力 · 2025'), ja=dict(meta='レジン、アクリル · 2025'))
put(a['articles'][0], en=dict(title='About Kim Gyuzin'), zh=dict(title='Kim Gyuzin 艺术家介绍'), ja=dict(title='Kim Gyuzin 作家紹介'))
put(a['links'][0], en=dict(label='URBK LAB artist page'), zh=dict(label='URBK LAB 艺术家页面'), ja=dict(label='URBK LAB 作家ページ'))

# ---------- 권지안 ----------
a = A['kwon-jian']; a['en'] = 'KWON JIAN'
put(a,
  en=dict(name='Kwon Jian', role='Painter',
    line='A painter who began in music and paints landscapes of wind and flowers with her fingers.',
    story=['Exhausted after finishing her fifth self-collaboration, “Blue,” she happened upon Monet’s garden in Giverny while travelling in Europe. A place she had only known from paintings felt like heaven, and the scent of flowers — and the wind that stirred that calm — stayed with her long after.',
           'She lays the canvas on the floor and, instead of a brush, places and pushes the paint with her fingers. Without waiting for it to dry, she paints a trembling moment in one go. Painting with the fingers like this is called finger painting (jiduhwa).',
           'Her father, who loved flowers, used to say, “Flowers are always right where they are.” She paints what does not change in a changing world — not the most beautiful moment, but the most ordinary day.',
           'The white lines that run across her paintings are letters written in humming instead of words.'],
    bio=['2018 Invited to 〈La Nuit Blanche Paris〉, France', '2021 Grand Prize, “Grand Artist Award,” Barcelona International Art Award, Spain',
         '2022 Solo exhibition 〈Systemized Language: Humming〉, Paris Koh Fine Arts (New Jersey, USA)', '2025 Solo exhibition 〈FLOWERS FROM HEAVEN〉',
         '2026 Solo exhibition 〈Humming Road〉, Gallery We Cheongdam (Seoul)'],
    source='Artist’s notes (artist profile), press reports'),
  zh=dict(name='Kwon Jian', role='画家',
    line='从音乐出发，用手指描绘风与花之风景的画家。',
    story=['完成第五次自我合作《Blue》而疲惫不堪时，她在欧洲旅行途中偶然来到法国吉维尼的莫奈花园。只在画中见过的地方宛如天堂，回来之后，花香和扰动那份宁静的风依然留在心里。',
           '她把画布铺在地上，不用画笔，而是用手指放上颜料、推开颜料。不等它干，一气呵成地画下摇曳的瞬间。这样用手指作画，称为指头画。',
           '喜欢花的父亲常说：“花总是在那里啊。”她描绘的是变化世界中不变的东西——不是最美的瞬间，而是最平凡的一天。',
           '划过画面的白线，是用哼唱代替语言写成的信。'],
    bio=['2018 受邀参加法国〈La Nuit Blanche Paris（巴黎白夜）〉', '2021 西班牙巴塞罗那国际艺术奖“Grand Artist Award”大奖',
         '2022 个展〈Systemized Language: Humming〉，Paris Koh Fine Arts（美国新泽西）', '2025 个展〈FLOWERS FROM HEAVEN〉',
         '2026 个展〈Humming Road〉，Gallery We 清潭（首尔）'],
    source='艺术家笔记（艺术家简介）、媒体报道'),
  ja=dict(name='Kwon Jian', role='画家',
    line='音楽から出発し、風と花の風景を指で描く画家。',
    story=['5回目のセルフコラボレーション「Blue」を終えて疲れていたころ、ヨーロッパ旅行の途中でフランス・ジヴェルニーのモネの庭に偶然出会いました。絵でしか見たことのなかった場所は天国のようで、帰ってからも花の香りと、その静けさを揺らす風が残りました。',
           'キャンバスを床に置き、筆の代わりに指で絵の具をのせ、押し広げます。乾くのを待たずに、揺れる瞬間を一気に描きます。このように指で描く絵を指頭画といいます。',
           '花が好きだった父は「花はいつもそこにあるだろう」と言いました。作家が描くのは、変わりゆく世界で変わらないもの——いちばん美しい瞬間よりも、いちばん平凡な一日です。',
           '絵の上を通る白い線は、言葉の代わりにハミングで書いた手紙です。'],
    bio=['2018 フランス〈La Nuit Blanche Paris〉招待', '2021 スペイン・バルセロナ国際芸術賞「グランドアーティストアワード」大賞',
         '2022 個展〈Systemized Language: Humming〉、Paris Koh Fine Arts（米国ニュージャージー）', '2025 個展〈FLOWERS FROM HEAVEN〉',
         '2026 個展〈Humming Road〉、Gallery We 清潭（ソウル）'],
    source='作家ノート（作家プロフィール）、報道'))
put(a['quote'], en=dict(text='That’s humming. It’s humming made visible.', src='Seoul Economic Daily interview, 2023'),
    zh=dict(text='那是哼唱。是把哼唱变成了看得见的东西。', src='《首尔经济》采访，2023'),
    ja=dict(text='あれはハミングです。ハミングを目に見えるようにしたものです。', src='ソウル経済インタビュー、2023'))
V = [('An artist’s working notes — Humming Letter & Apple series', 'Cheongmundang invitational', '艺术家讲述的创作笔记——Humming Letter 与苹果系列', '清闻堂邀请展', '作家が語る制作ノート — Humming Letter & アップルシリーズ', '清聞堂招待展'),
     ('Interview on winning the Barcelona International Art Award', 'KBS radio · 2021', '荣获巴塞罗那国际艺术奖大奖采访', 'KBS 电台 · 2021', 'バルセロナ国際芸術賞 大賞受賞インタビュー', 'KBS ラジオ · 2021'),
     ('From singer to painter: a second life', 'YTN · 2019', '从歌手到画家：人生第二幕', 'YTN · 2019', '歌手から画家へ、第二の人生', 'YTN · 2019'),
     ('An artist’s struggle to survive in the art world', 'web interview series', '艺术生存奋斗记', '网络访谈', '美術界サバイバル奮闘記', 'Web インタビュー')]
for v, t in zip(a['videos'], V):
    put(v, en=dict(title=t[0], by=t[1]), zh=dict(title=t[2], by=t[3]), ja=dict(title=t[4], by=t[5]))
for w in a['works']:
    m = w['meta']; put(w, en=dict(meta=m.replace('(3폭)', ' (triptych)')), zh=dict(meta=m.replace('(3폭)', '（三联）')), ja=dict(meta=m.replace('(3폭)', '（三連）')))
AR = [('Her first solo show in a year, ‘Humming Road’ — painting with fingers, not brushes', 'Sports Kyunghyang · 2026', '时隔一年的个展《Humming Road》——用手指代替画笔', 'Sports Kyunghyang · 2026', '1年ぶりの個展『Humming Road』— 筆の代わりに指で', 'スポーツ京郷 · 2026'),
      ('[Interview] From singer to painter… a second life', 'YTN · 2019', '[采访] 从歌手到画家……人生第二幕', 'YTN · 2019', '[インタビュー] 歌手から画家へ…第二の人生', 'YTN · 2019'),
      ('‘Humming’ invitational exhibition in New Jersey', 'Nocut News · 2022', '新泽西邀请展《Humming》开幕', 'Nocut News · 2022', 'ニュージャージー招待展『ハミング』開催', 'ノーカットニュース · 2022')]
for r, t in zip(a['articles'], AR):
    put(r, en=dict(title=t[0], src=t[1]), zh=dict(title=t[2], src=t[3]), ja=dict(title=t[4], src=t[5]))

# ---------- 장승효 ----------
a = A['jang-seunghyo']
put(a,
  en=dict(name='SHO Jang', role='Multidisciplinary contemporary artist',
    line='An artist who joins countless image fragments into a single body that breathes.',
    story=['SHO Jang pieces together hundreds of photographs and image fragments into a single form. Each piece is small, but joined together they become a body, a building.',
           'For the artist, every photographic image around him is paint. He finds colour and form in photo fragments and weaves them into collage across painting, sculpture, installation, video and print. Beneath it all lies the idea that people, too, are part of nature.',
           'He built a world he calls ‘SHO’ (Super Hyper Connected Organism), starting from his own name. Adding SHO to the artists he admires most, Nam June Paik and Gaudí, he brought them back as 《Nam June SHO》 and 《SHOni Gaudí》.',
           'The more AI takes over the work of sorting and judging, he says, the more people can devote themselves to empathy and connection.',
           'He hopes SHO will prove that life itself is art. Widening art from objects to spaces, to experiences and to people’s lives, he dreams of a final work: a single world, ‘SHO WORLD’, built together by many people and AI, and lived in. At its root, he says, is connection — and at the heart of connection, love.'],
    bio=['Founder of Col.l.age+ — collage work spanning painting, sculpture, installation, video and print',
         '2019 Co-created Museum DAH (Haeundae, Busan) — opening exhibition 《MAXIMALIA》',
         '2026 Main invited artist, 〈SHO: Becoming HANA〉 — marking the 20th anniversary of Nam June Paik’s death and the centenary of Gaudí’s death, Hana Art Bank Gallery (Seoul), with DMAF 2026',
         '2025 Media art exhibition 〈HI vs AI〉', '2022 Solo exhibition 〈STAY〉, Samjung Gallery (Busan)'],
    source='Artist’s Instagram, press reports (2025–2026)'),
  zh=dict(name='SHO Jang', role='跨领域当代艺术家',
    line='把无数图像碎片拼接起来，建造一个共同呼吸之身体的艺术家。',
    story=['SHO Jang 把数百张照片和图像碎片拼接成一个形象。每一片都很小，连在一起就成了身体，成了建筑。',
           '对艺术家来说，身边所有的照片图像都是颜料。他从照片碎片中寻找色彩与形态，跨越绘画、雕塑、装置、影像和版画，编织成拼贴。其底色是“人也是自然的一部分”这一想法。',
           '他从自己的名字出发，建立了名为“SHO（Super Hyper Connected Organism，超连接有机体）”的世界观。他在最敬仰的艺术家白南准和高迪身上加上 SHO，以《Nam June SHO》和《SHOni Gaudí》重新唤回他们。',
           '他说，越是 AI 迅速取代区分与判断的时代，人越能把心思放在共情与连接上。',
           '他希望 SHO 成为证明“生活即艺术”的项目。他把艺术从物件扩展到空间、经验与人的生活，梦想的最终作品，是由许多人与 AI 一起建造、并在其中生活的一个世界——“SHO WORLD”。他说，它的根源是连接，而连接的本质是爱。'],
    bio=['Col.l.age+ 创始人——跨越绘画、雕塑、装置、影像、版画的拼贴创作',
         '2019 共同创立 Museum DAH（釜山海云台）——开馆展《MAXIMALIA》',
         '2026〈SHO: Becoming HANA〉主邀艺术家——纪念白南准逝世 20 周年、高迪逝世 100 周年，Hana Art Bank 画廊（首尔），DMAF 2026 联动',
         '2025 参加媒体艺术展〈HI vs AI〉', '2022 个展〈STAY〉，三井画廊（釜山）'],
    source='艺术家 Instagram、媒体报道（2025–2026）'),
  ja=dict(name='SHO Jang', role='複合領域の現代美術家',
    line='無数のイメージの断片をつなぎ合わせ、ひとつに息づく体をつくる作家。',
    story=['SHO Jang は数百枚の写真やイメージの断片をつなぎ合わせ、ひとつのかたちをつくります。ひとつひとつは小さくても、つながれば体になり、建築になります。',
           '作家にとって、身の回りのあらゆる写真イメージが絵の具です。写真の断片から色とかたちを見つけ、絵画・彫刻・インスタレーション・映像・版画を行き来しながらコラージュに編み上げます。その根底には、人も自然の一部だという考えがあります。',
           '自分の名前から出発した「SHO（Super Hyper Connected Organism、超連結有機体）」という世界観を築きました。最も尊敬する芸術家ナム・ジュン・パイクとガウディに SHO を加え、《Nam June SHO》《SHOni Gaudí》としてよみがえらせました。',
           'AI が区別や判断を素早く肩代わりする時代ほど、人は共感とつながりにもっと心を注げる、と作家は語ります。',
           '作家は SHO が「生きることそのものが芸術」だと証明するプロジェクトであってほしいと願っています。芸術をモノから空間へ、体験へ、人の暮らしへと広げ、最後の作品として、多くの人と AI がともにつくり、その中で生きるひとつの世界「SHO WORLD」を夢見ています。その根にはつながりがあり、つながりの本質には愛がある、と語ります。'],
    bio=['Col.l.age+ 設立者 — 絵画・彫刻・インスタレーション・映像・版画を行き来するコラージュ作品',
         '2019 Museum DAH（釜山・海雲台）共同創設 — 開館展《MAXIMALIA》',
         '2026〈SHO: Becoming HANA〉メイン招待作家 — ナム・ジュン・パイク没後20年・ガウディ没後100年記念、ハナアートバンクギャラリー（ソウル）、DMAF 2026 連携',
         '2025 メディアアート展〈HI vs AI〉参加', '2022 個展〈STAY〉、三井ギャラリー（釜山）'],
    source='作家 Instagram、報道（2025–2026）'))
put(a['quote'], en=dict(text='That world, you could say, is the final work of art I will make.', src='The artist, 2026'),
    zh=dict(text='那个世界，可以说就是我将要创作的最终艺术作品。', src='艺术家自述，2026'),
    ja=dict(text='その世界こそ、私がつくる最後の芸術作品だと言えるんだ。', src='作家の言葉、2026'))
V = [('Artist SHO Jang interview — the metahuman project and his solo show', '《AIN Creators》', '艺术家 SHO Jang 采访——元人类项目与个展', 'AIN Creators', '作家 SHO Jang インタビュー — メタヒューマン・プロジェクトと個展', 'AIN Creators'),
     ('An artist immersed in AI and the metaverse: SHO Jang', 'AI Planet', '沉浸于人工智能与元宇宙的艺术家 SHO Jang', 'AI Planet', 'AIとメタバースにのめり込んだアーティスト SHO Jang', 'AI Planet'),
     ('Artwork ‘Moon Rise’', 'SDF', '作品《Moon Rise》', 'SDF', '作品『Moon Rise』', 'SDF')]
V[0] = (V[0][0], 'AIN Creators') + V[0][2:]
for v, t in zip(a['videos'], V):
    put(v, en=dict(title=t[0], by=t[1]), zh=dict(title=t[2], by=t[3]), ja=dict(title=t[4], by=t[5]))
WT = {'남준쇼 · TV 로봇': ('Nam June SHO · TV robot', 'Nam June SHO · 电视机器人', 'Nam June SHO · テレビロボット'),
      '쇼니가우디 · Becoming one': ('SHOni Gaudí · Becoming one', 'SHOni Gaudí · Becoming one', 'SHOni Gaudí · Becoming one'),
      '쇼니가우디 · 첨탑': ('SHOni Gaudí · Spire', 'SHOni Gaudí · 尖塔', 'SHOni Gaudí · 尖塔'),
      '모나리자와 조충도': ('Mona Lisa and Insects & Plants', '蒙娜丽莎与草虫图', 'モナ・リザと草虫図'),
      '진주귀걸이를 한 소녀': ('Girl with a Pearl Earring', '戴珍珠耳环的少女', '真珠の耳飾りの少女'),
      '클림트 연인': ('Klimt · The Lovers', '克里姆特 · 恋人', 'クリムト・恋人'),
      '클림트 다나에': ('Klimt · Danaë', '克里姆特 · 达那厄', 'クリムト・ダナエ'),
      '음과 양': ('Yin and Yang', '阴与阳', '陰と陽')}
for w in a['works']:
    if w['title'] in WT:
        e, z, j = WT[w['title']]; put(w, en=dict(title=e), zh=dict(title=z), ja=dict(title=j))
AR = [('‘SHO’, a media art show linking Nam June Paik and Gaudí', 'Newspim · 2026', '连接白南准与高迪的媒体艺术展《SHO》', 'Newspim · 2026', 'ナム・ジュン・パイクとガウディをつなぐメディアアート展『SHO』', 'ニュースピム · 2026'),
      ('[Career mentoring] SHO Jang: “Pursuing art within life”', 'Ilyo Seoul · 2022', '[职业指导] SHO Jang：“追求生活中的艺术”', '日曜首尔 · 2022', '[進路メンタリング] SHO Jang「暮らしの中の芸術を」', '日曜ソウル · 2022'),
      ('Interview with Col.l.age+ artists SHO Jang and Kim Yongmin', 'LG Display blog · 2017', 'Col.l.age+ 艺术家 SHO Jang、Kim Yongmin 访谈', 'LG Display 博客 · 2017', 'Col.l.age+ の SHO Jang・Kim Yongmin インタビュー', 'LG Display ブログ · 2017')]
for r, t in zip(a['articles'], AR):
    put(r, en=dict(title=t[0], src=t[1]), zh=dict(title=t[2], src=t[3]), ja=dict(title=t[4], src=t[5]))
put(a['links'][0], en=dict(label='Instagram @shojang71'), zh=dict(label='Instagram @shojang71'), ja=dict(label='Instagram @shojang71'))

# ---------- 신예진 ----------
a = A['shin-yejin']
put(a,
  en=dict(name='Shin Yejin', role='Installation artist',
    line='An artist who binds trees and machines into a single body.',
    story=['For Shin Yejin, the nature of her childhood was the most intense stimulus of all. It was so big it was a little frightening, but her curiosity was bigger, and its colours and movement stayed vivid.',
           'Wanting to watch it longer, she once slipped a frog into her pocket and quickly hid it. Nature seen through that child’s eyes — never still, always moving, a world of countless lives never fully knowable — is where her work begins.',
           'In her work, trees seem to chew up and swallow machines, or to lock them inside. Every one of those machines is a part that has stopped after its use ran out. She works mainly with mangrove wood, a tree said to connect water and land.',
           'Nature pushed out by human society takes in industrial civilisation and comes back to life — by mixing two things that each lack something, she seeks coexistence, mutual flourishing and a new birth.',
           'The ARTMOS exhibition 《Natural Selection》 begins with these childhood memories. At the end, you can also see photographs of the artist’s actual works.'],
    bio=['BA in Fine Arts, Changwon National University', 'MFA in Sculpture, PhD coursework, Sungshin Women’s University',
         '2025–2026 Solo exhibition 〈A Strange One, A Familiar Two〉, Lighting Museum (Yangju) — selected for the 14th Philux Light Art open call',
         '2024 6th solo exhibition 〈Among Ten Trees There Is One Child〉, Bongsan Cultural Center Glass Box–Art Star (Daegu)',
         '2022 Solo exhibition 〈Non-deterministic Aperiodic Flow〉, Jiwoong Fine Art',
         '2022 Solo exhibition 〈A Desirable Method of Propagation for Building a Forest Complex〉, Utdari Culture Village (Pyeongtaek)',
         'Two-person exhibition 〈Painting Coexistence, Rest and Meditation with Nature〉 (Shin Yejin · Park Jinheung), Mindfulground'],
    source='Artist’s website, exhibition venues, press reports'),
  zh=dict(name='Shin Yejin', role='装置艺术家',
    line='把树木与机器编织成一个身体的艺术家。',
    story=['对 Shin Yejin 来说，童年的自然是最强烈的刺激。它大得让人有些害怕，但好奇心更大，色彩与运动都鲜明地留在心里。',
           '为了看得更久，她曾把一只青蛙放进口袋里，赶紧藏起来。用那个孩子的眼睛看到的自然——从不静止、不断运动、无法完全了解的生命世界——正是她创作的起点。',
           '作品中的树木，仿佛把机器嚼碎吞下，又仿佛把它们关在里面。那些机器都是用尽了用途、停止运转的零件。她主要使用据说连接水与陆地的红树林木材。',
           '被人类社会挤出去的自然，接纳工业文明而重获新生——她把各自有所缺失的两者混在一起，想要创造共存、共生与新的诞生。',
           'ARTMOS 展览《自然选择》由这些童年记忆出发。在展览的最后，还可以看到艺术家真实作品的照片。'],
    bio=['国立昌原大学 美术系 毕业', '诚信女子大学 研究生院 雕塑硕士、博士在读',
         '2025–2026 个展〈奇异的一，熟悉的二〉，照明博物馆（杨州）——入选第 14 届 Philux 光艺术公募',
         '2024 第 6 次个展〈十棵树中有一个孩子〉，凤山文化会馆 玻璃箱—艺术之星（大邱）',
         '2022 个展〈非决定论的非周期之流〉，Jiwoong Fine Art',
         '2022 个展〈为营造森林园区的理想增殖法〉，Utdari 文化村（平泽）',
         '双人展〈描绘与自然的共生、休憩与冥想〉（Shin Yejin · Park Jinheung），Mindfulground'],
    source='艺术家网站、展览机构、媒体报道'),
  ja=dict(name='Shin Yejin', role='インスタレーション作家',
    line='木と機械をひとつの体に編み上げる作家。',
    story=['Shin Yejin にとって、幼いころの自然はいちばん強い刺激でした。大きすぎて少しこわくもあったけれど、それより好奇心が大きく、色と動きが鮮やかに残りました。',
           'もっと長く見ていたくて、カエルをポケットに入れてさっと隠したこともあります。その子どもの目で見た自然 — 止まらず絶えず動き続ける、すべては知りえない生命の世界 — が作品の出発点です。',
           '作品の中の木は、機械をかみ砕いて飲み込んだようにも、閉じ込めてしまったようにも見えます。その機械はどれも役目を終えて止まった部品です。作家は水と陸をつなぐといわれるマングローブの木を主に使います。',
           '人間社会から追いやられた自然が、産業文明を受け入れてふたたび生き返る姿 — 作家は欠けたもの同士を混ぜ合わせ、共存と共生、新しい誕生をつくろうとします。',
           'ARTMOS の展示《自然選択》は、この子どもの頃の記憶から出発した企画展です。展示の最後では、作家の実際の作品写真も見られます。'],
    bio=['国立昌原大学校 美術学科 卒業', '誠信女子大学校 大学院 彫塑修士、博士課程在籍',
         '2025–2026 個展〈奇妙なひとつ、見慣れたふたつ〉、照明博物館（楊州）— 第14回フィルックス・ライトアート公募選定',
         '2024 第6回個展〈十本の木の中にひとりの子どもがいます〉、鳳山文化会館 ガラスの箱—アートスター（大邱）',
         '2022 個展〈非決定論的な非周期の流れ〉、Jiwoong Fine Art',
         '2022 個展〈森林団地造成のための望ましい増殖法〉、ウッタリ文化村（平沢）',
         '二人展〈自然との共生、休息、瞑想を描く〉（Shin Yejin・Park Jinheung）、Mindfulground'],
    source='作家ウェブサイト、展示施設、報道'))
put(a['quote'], en=dict(text='I wanted to mix two things that each lack something, to make coexistence, mutual flourishing and a new birth.', src='Mindfulground two-person show interview'),
    zh=dict(text='我想把各自有所缺失的两者混在一起，创造共存、共生与新的诞生。', src='Mindfulground 双人展采访'),
    ja=dict(text='欠けたもの同士を混ぜ合わせ、共存と共生、新しい誕生をつくりたかったのです。', src='Mindfulground 二人展インタビュー'))
AR = [('Where nature and machine meet: ‘A Strange One, A Familiar Two’', 'Kyeonggi Ilbo · 2025', '自然与机器相遇的空间《奇异的一，熟悉的二》', '京畿日报 · 2025', '自然と機械が向き合う空間『奇妙なひとつ、見慣れたふたつ』', '京畿日報 · 2025'),
      ('Sublime urban ecology — an imagined city/forest (critique by Kim Sungho)', 'Artist’s website · 2024', '崇高的城市生态学——想象的城市/森林（金圣浩 评论）', '艺术家网站 · 2024', '崇高な都市生態学 — 想像の都市／森（キム・ソンホ評論）', '作家ウェブサイト · 2024'),
      ('Shin Yejin · Park Jinheung two-person show', 'Mindfulground', 'Shin Yejin · Park Jinheung 双人展', 'Mindfulground', 'Shin Yejin・Park Jinheung 二人展', 'Mindfulground')]
for r, t in zip(a['articles'], AR):
    put(r, en=dict(title=t[0], src=t[1]), zh=dict(title=t[2], src=t[3]), ja=dict(title=t[4], src=t[5]))
put(a['links'][0], en=dict(label='Artist website'), zh=dict(label='艺术家网站'), ja=dict(label='作家ウェブサイト'))

# ---------- 진시영 ----------
a = A['jin-kim']
put(a,
  en=dict(name='Jin Siyoung', role='Media artist',
    line='An artist who shines light on a single grain of rice to read one person’s life and memory.',
    story=['《Bitssal》 projects video onto glass objects. It reads a single grain of rice as one person’s life.',
           'Jin Siyoung is a media artist who works with light. Born in Gwangju, he studied painting and has drawn artificial and natural light with LEDs and video. He has also carried Gwangju’s memories into light, as in the media façade for the 40th anniversary of the May 18 Democratic Uprising.',
           'According to the artist’s notes, the round glass bowl below catches the falling grains of rice while also holding the tears of the victims and their families.',
           'The artist wrote that the rice demanded in Daegu in order to live became, in Gwangju, food shared to keep one another alive.'],
    bio=['Born 1971, Gwangju', 'MFA, New Forms, Pratt Institute (USA); PhD in Fine Arts, Chosun University',
         '2005–2006 Resident artist, MMCA Changdong Residency', '2006 Seoul International Media Art Biennale; Gwangju Biennale',
         '2011 17th Gwangju Art Award', '2012 Guest director, Gwangju Media Art Festival; art director, Gwangju UNESCO Media Art Creative Belt project',
         '2015 〈Light Club〉, E-Land Space (Seoul)', '2017 〈Docu-Report & Media Art: Jin Siyoung〉, Bitgoeul Art Space (Gwangju)',
         '2020 〈Garden of Light〉, Asia Culture Center (Gwangju)', '2022 〈Meta Flow〉, solo exhibition in the metaverse', '2026 〈Flow of Light〉, invitational exhibition, Byeolbam Museum in Cheomdan (Gwangju)', 'CEO of Sion Media; runs the convergence residency ‘New Forms’'],
    source='Jin Siyoung, 《Bitssal》 working notes · Korean Artist Project, Gwangju art archives, press reports'),
  zh=dict(name='Jin Siyoung', role='媒体艺术家',
    line='用光照亮一粒米，读出一个人的生命与记忆的艺术家。',
    story=['《光之米》是在玻璃物件上投射影像的作品。它把一粒米读作一个人的生命。',
           'Jin Siyoung 是用光创作的媒体艺术家。他生于光州，学习绘画，用 LED 和影像描绘人造之光与自然之光。他也曾把光州的记忆化为光，例如五一八民主化运动 40 周年的媒体立面作品。',
           '据创作笔记，下方圆形的玻璃碗既接住落下的米粒，也盛着牺牲者与遗属的眼泪。',
           '艺术家写道：在大邱为活下去而要求的米，在光州成了为彼此活下去而分享的食物。'],
    bio=['1971 年生于光州', '美国普瑞特艺术学院 New Forms 硕士，朝鲜大学 美术学博士',
         '2005–2006 国立现代美术馆 仓洞创作工作室 驻留艺术家', '2006 首尔国际媒体艺术双年展、光州双年展',
         '2011 第 17 届光州美术奖', '2012 光州媒体艺术节 特邀总监，光州 UNESCO 媒体艺术创意带 艺术总监',
         '2015〈Light Club〉，E-Land Space（首尔）', '2017〈纪实报道与媒体艺术：Jin Siyoung 展〉，光州 Bitgoeul Art Space',
         '2020〈光之庭园〉，国立亚洲文化殿堂（光州）', '2022 元宇宙个展〈Meta Flow〉', '2026 邀请展〈光之流〉，Byeolbam 美术馆 in Cheomdan（光州）', 'Sion Media 代表，运营跨界驻留项目“New Forms”'],
    source='Jin Siyoung《光之米》创作笔记 · Korean Artist Project、光州美术资料、媒体报道'),
  ja=dict(name='Jin Siyoung', role='メディアアーティスト',
    line='一粒の米に光を当て、ひとりの人生と記憶を読み取る作家。',
    story=['《光の米》は、ガラスのオブジェの上に映像を映す作品です。一粒の米を、ひとりの人生として読み取ります。',
           'Jin Siyoung は光を扱うメディアアーティストです。光州に生まれて絵画を学び、LED と映像で人工の光と自然の光を描いてきました。5・18民主化運動40周年のメディアファサードのように、光州の記憶を光に移す作品もつくってきました。',
           '作業ノートによれば、下の丸いガラスの器は、落ちてくる米粒を受け止めると同時に、犠牲者と遺族の涙を湛えています。',
           '大邱で生きるために求めた米が、光州では互いを生かすために分け合う食べ物になった、と作家は記しました。'],
    bio=['1971年 光州生まれ', '米国プラット・インスティテュート大学院 New Forms 修士、朝鮮大学校大学院 美術学博士',
         '2005–2006 国立現代美術館 倉洞創作スタジオ 入居作家', '2006 ソウル国際メディアアート・ビエンナーレ、光州ビエンナーレ参加',
         '2011 第17回 光州美術賞', '2012 光州メディアアート・フェスティバル招待ディレクター、光州ユネスコ・メディアアート創意ベルト造成事業 芸術監督',
         '2015〈Light Club〉、E-Land Space（ソウル）', '2017〈ドキュルポ＆メディアアート Jin Siyoung 展〉、ピッコウル・アートスペース（光州）',
         '2020〈光の庭園〉、国立アジア文化殿堂（光州）', '2022 メタバース個展〈Meta Flow〉', '2026 招待展〈光の流れ〉、ビョルバム美術館 in チョムダン（光州）', 'シオンメディア代表、融合レジデンス「New Forms」運営'],
    source='Jin Siyoung《光の米》作業ノート · Korean Artist Project、光州美術資料、報道'))
put(a['quote'], en=dict(text='it must become art anyone can enjoy, anytime', src='Jin Siyoung, lecture at Chosun University'),
    zh=dict(text='它应当成为任何人随时都能享受的艺术', src='Jin Siyoung，朝鲜大学讲座'),
    ja=dict(text='誰でもいつでも楽しめる芸術にならなければならず', src='Jin Siyoung、朝鮮大学校講演'))
V = [('《Bitssal》 artwork film', 'Single-channel video projected on glass objects · 2026', '《光之米》作品影像', '玻璃物件上的单频道影像投影 · 2026', '《光の米》作品映像', 'ガラスのオブジェに投影するシングルチャンネル映像 · 2026'),
     ('Accumulation and scarcity of rice', '《Bitssal》 artwork film', '米的累积与匮乏', '《光之米》作品影像', '米の蓄積と欠乏', '《光の米》作品映像'),
     ('Diffusion of particles and light', '《Bitssal》 artwork film', '粒子的扩散与光', '《光之米》作品影像', '粒子の拡散と光', '《光の米》作品映像'),
     ('A new wind in Gwangju: media artist Jin Siyoung', 'Jeonnam Ilbo', '为光州带来新风的媒体艺术家 Jin Siyoung', '全南日报', '光州に新しい風を — メディアアーティスト Jin Siyoung', '全南日報'),
     ('Jin Siyoung media façade performance', 'Opening of the 2021 Gwangju Design Biennale', 'Jin Siyoung 媒体立面演出', '2021 光州设计双年展 开幕式', 'Jin Siyoung メディアファサード公演', '2021 光州デザイン・ビエンナーレ開幕式')]
for v, t in zip(a['videos'], V):
    put(v, en=dict(title=t[0], by=t[1]), zh=dict(title=t[2], by=t[3]), ja=dict(title=t[4], by=t[5]))
for w in a['works']:
    put(w, en=dict(title='《Bitssal》 installation view'), zh=dict(title='《光之米》展场实景'), ja=dict(title='《光の米》展示風景'))
AR = [('Jin Siyoung: light, communication and people', 'Korean Artist Project', 'Jin Siyoung：光、沟通与人', 'Korean Artist Project', 'Jin Siyoung：光とコミュニケーション、そして人', 'Korean Artist Project'),
      ('Interview with Jin Siyoung, an artist who paints with light', 'LG Display blog · 2015', '用光作画的艺术家 Jin Siyoung 采访', 'LG Display 博客 · 2015', '光で描く作家 Jin Siyoung インタビュー', 'LG Display ブログ · 2015'),
      ('“I want to bring new energy to Gwangju through media art”', 'Jeonnam Ilbo · Masters series', '“想通过媒体艺术为光州注入活力”', '全南日报 · 名人名匠', '「メディアアートで光州に活力を」', '全南日報 · 名人名匠')]
for r, t in zip(a['articles'], AR):
    put(r, en=dict(title=t[0], src=t[1]), zh=dict(title=t[2], src=t[3]), ja=dict(title=t[4], src=t[5]))

d['_설명'] = d['_설명'].replace('외국어는 `en`', '') + ' 외국어: 각 항목(작가·영상·작품·기사·링크·작가의 말)의 i18n.en/zh/ja — 없으면 한국어. 번역 원본은 tools/artists_i18n.py.'
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=2); open(P, 'a').write('\n')
print('ok')
