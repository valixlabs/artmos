// If You Choose To(c007) — '실낱같은 희망을 붙잡았던 사람들'. 실제로 있었던 일곱 이야기 + 비워 둔 한 자리(당신).
// 사실은 공개 자료로 확인한 것만 적음(출처·확인 내용: docs/exhibitions/c007-silnat/people.md). 숫자를 바꿀 때는 그 문서부터.
// 그림은 ARTMOS가 코드로 수놓은 것(작가 원작 아님). 얼굴은 그리지 않음.
import { moreLangs } from './i18n-more.js?v=1';
import { curve } from './silnat-art.js?v=3';

export const PT = moreLangs({
  ko: {
    no: 'THOSE WHO HELD ON', h: '실낱같은 희망을<br>붙잡았던 사람들', sub: ['실을 잡은 건 소녀만이 아니었습니다.', '실제로 있었던 일들입니다.'], end: '실의 다른 쪽에는',
    list: [
      ['1916 · 남극 엘리펀트섬', '128일', '뒤집은 보트 아래의 스물두 사람', ['얼음에 배를 잃은 탐험대 스물두 사람이 무인도에 남았습니다. 보트 두 척을 뒤집어 지붕으로 삼았습니다.', '바다가 열리는 날이면 침낭을 말며 말했습니다. 오늘 대장이 올지도 모른다고. 배가 온 날, 스물두 사람은 모두 살아 있었습니다.'], '섀클턴 대장은 얼음에 막혀 세 번을 되돌아서고도, 네 번째 배를 띄웠습니다.'],
      ['1983 · 서울 여의도', '138일', '이름을 적어 든 사람들', ['전쟁 때 헤어진 가족을 찾는 생방송이 열리자, 사람들은 이름과 기억을 종이에 적어 들고 방송국으로 모여들었습니다.', '하룻밤으로 예정됐던 방송은 138일 동안 이어졌고, 1만 189건의 만남이 이루어졌습니다.'], '똑같이 이름을 적어 들고, 30년 넘게 나를 찾던 사람이 있었습니다.'],
      ['2010 · 전북 완주', '960번', '차사순 할머니', ['버스가 두 시간에 한 번 오는 마을에서 채소를 팔던 할머니는, 직접 운전을 하고 싶었습니다.', '필기시험은 950번째에 붙었습니다. 운전 시험까지 모두 960번. 예순아홉에 면허증을 받았습니다.'], '합격하던 날, 운전학원 사람들이 모두 나와 할머니를 안고 꽃을 건넸습니다.'],
      ['2010 · 칠레 산호세 광산', '69일', '땅속 700미터의 서른세 사람', ['무너진 광산에 갇힌 서른세 사람은 얼마 안 되는 식량을 조금씩 나누며 버텼습니다.', '17일째, 땅 위에서 내려온 드릴 끝에 쪽지를 묶어 보냈습니다. 서른세 명 모두 무사하다고. 그리고 69일째, 모두 땅 위로 올라왔습니다.'], '어디에 있는지도 모르는 채, 땅 위의 사람들은 구멍을 뚫고 또 뚫었습니다.'],
      ['2018 · 태국 탐루앙 동굴', '18일', '열두 소년과 코치', ['갑자기 내린 비로 동굴 깊은 곳에 갇힌 열세 사람은, 아흐레를 어둠 속에서 함께 기다렸습니다.', '물속을 헤엄쳐 온 잠수사의 불빛이 그들을 찾았고, 열여드레 만에 모두 동굴 밖으로 나왔습니다.'], '여러 나라의 잠수사들이 물속을 오갔습니다. 그 길에서 돌아오지 못한 구조대원을 함께 기억합니다.'],
      ['2022 · 경북 봉화', '221시간', '지하 190미터의 두 광부', ['갱도가 막히자 두 사람은 비닐로 천막을 치고 모닥불을 피웠습니다. 커피믹스를 밥처럼 나눠 마셨습니다.', '221시간 만에, 두 사람은 제 발로 걸어 나왔습니다.'], '땅 위에서는 뚫어 놓은 구멍으로 가족의 편지를 내려보냈습니다.'],
      ['1985–2023 · 헝가리에서 미국으로', '38년', '과학자 커털린 커리코', ['두 살 딸의 곰 인형 속에 가진 돈을 꿰매 넣고 고향을 떠났습니다.', '연구비는 번번이 거절당했고 자리는 낮아졌지만, 연구를 놓지 않았습니다. 그 연구는 코로나19 백신의 바탕이 되었고, 2023년 노벨상을 받았습니다.'], '복사기 앞에서 우연히 만난 동료 드루 와이스먼이, 오래 함께 붙잡았습니다.'],
    ],
    lastH: '그리고, 당신.', last: ['희망이 언제나 모두를 구하지는 못합니다.<br>그래도 실의 다른 쪽에는, 늘 누군가가 있었습니다.'],
    empty: '맨 끝 한 자리는 비워 두었어요.<br>오늘이 아니어도 괜찮아요.', full: '맨 끝자리에, 당신을 수놓았어요.',
    note: '이야기는 신문·방송·기록관 등의 공개 자료를 확인해 적었습니다. 이 장의 그림은 ARTMOS가 전시를 위해 만든 것으로, 김바늘 작가의 원작이 아닙니다.',
  },
  en: {
    no: 'THOSE WHO HELD ON', h: 'People who held on<br>to a thread of hope', sub: ['The girl was not the only one.', 'These things really happened.'], end: 'At the other end of the thread',
    list: [
      ['1916 · Elephant Island, Antarctica', '128 days', 'Twenty-two people under upturned boats', ['After losing their ship to the ice, twenty-two of the crew were left on an uninhabited island. They turned two boats over to make a roof.', 'Whenever the sea looked clear, they rolled up their sleeping bags: the boss might come today. When a ship did come, all twenty-two were alive.'], 'Turned back by ice three times, Shackleton set out in a fourth ship.'],
      ['1983 · Yeouido, Seoul', '138 days', 'People holding up names', ['When a live broadcast began searching for families parted by war, people wrote down names and memories and gathered at the station.', 'Planned for a single night, it ran for 138 days and led to 10,189 reunions.'], 'Someone had been searching for them too, for more than thirty years.'],
      ['2010 · Wanju, Korea', '960 tries', 'Grandmother Cha Sa-soon', ['In a village where the bus came once every two hours, a woman who sold vegetables wanted to drive herself.', 'She passed the written test on her 950th attempt. With the driving tests it took 960 in all. She got her licence at sixty-nine.'], 'The day she passed, everyone at the driving school came out with hugs and flowers.'],
      ['2010 · San José mine, Chile', '69 days', 'Thirty-three people, 700 metres down', ['Trapped in a collapsed mine, thirty-three men shared what little food they had, bit by bit.', 'On day 17 they tied a note to a drill that had broken through from above: all thirty-three were safe. On day 69, every one of them was back on the surface.'], 'Without knowing where they were, people above kept drilling, hole after hole.'],
      ['2018 · Tham Luang cave, Thailand', '18 days', 'Twelve boys and their coach', ['Cut off deep in a cave by sudden rain, the thirteen waited together in the dark for nine days.', 'The light of divers who swam in through the flood found them. By day 18, all of them were out.'], 'Divers from many countries went back and forth underwater. We also remember the rescuer who did not return.'],
      ['2022 · Bonghwa, Korea', '221 hours', 'Two miners, 190 metres down', ['When their tunnel was blocked, two men put up a plastic sheet and lit a fire. They drank instant coffee as their meals.', 'After 221 hours, both walked out on their own feet.'], 'Letters from their families were sent down through a drilled hole.'],
      ['1985–2023 · From Hungary to the United States', '38 years', 'Katalin Karikó, scientist', ['She left home with the family’s money sewn into her two-year-old daughter’s teddy bear.', 'Her grant applications were turned down again and again, and she was demoted, but she kept on. Her work became a foundation for COVID-19 vaccines, and in 2023 she received the Nobel Prize.'], 'Drew Weissman, a colleague she met by chance at a photocopier, held on with her.'],
    ],
    lastH: 'And you.', last: ['Hope does not always save everyone.<br>Still, someone was always at the other end of the thread.'],
    empty: 'We left the last place open.<br>It doesn’t have to be today.', full: 'In the last place, we have stitched you.',
    note: 'These accounts were checked against published news, broadcast and archive sources. The drawings in this chapter were made by ARTMOS for the exhibition and are not works by Kim Baneul.',
  },
  zh: {
    no: 'THOSE WHO HELD ON', h: '那些抓住了<br>一线希望的人', sub: ['抓住线的，不只是那个女孩。', '以下都是真实发生过的事。'], end: '在线的另一端',
    list: [
      ['1916 · 南极 象岛', '128天', '倒扣小船下的二十二个人', ['探险队的船毁于浮冰，二十二名队员留在了无人岛上。他们把两艘小船倒扣过来当作屋顶。', '每当海面放晴，他们就卷起睡袋说：队长今天也许会来。船来的那天，二十二个人都还活着。'], '沙克尔顿三次被浮冰逼退，仍然第四次出航。'],
      ['1983 · 首尔 汝矣岛', '138天', '举着名字的人们', ['寻找战争中失散亲人的直播开始后，人们把名字和记忆写在纸上，聚集到电视台。', '原定一晚的节目持续了138天，促成了10,189次重逢。'], '也有人写着同样的名字，找了自己三十多年。'],
      ['2010 · 韩国 完州', '960次', '车四顺奶奶', ['在两小时才来一班公交的村子里，卖菜的奶奶想自己开车。', '笔试在第950次通过。加上驾驶考试，一共960次。她在六十九岁拿到了驾照。'], '合格那天，驾校的人都出来拥抱她，为她献花。'],
      ['2010 · 智利 圣何塞矿', '69天', '地下七百米的三十三个人', ['被困在坍塌矿井里的三十三个人，把仅有的一点食物分着吃，坚持了下来。', '第17天，他们把纸条绑在从地面钻下来的钻头上：三十三人全部平安。第69天，所有人回到了地面。'], '地面上的人不知道他们在哪里，却一个孔接一个孔地钻下去。'],
      ['2018 · 泰国 睡美人洞', '18天', '十二个少年和教练', ['突如其来的大雨把十三个人困在洞穴深处，他们在黑暗中一起等了九天。', '潜水员游过积水，灯光照到了他们。到第18天，所有人都走出了洞穴。'], '许多国家的潜水员在水下往返。我们也一同记住那位没能回来的救援队员。'],
      ['2022 · 韩国 奉化', '221小时', '地下190米的两名矿工', ['坑道被堵后，两个人用塑料布搭起帐篷，生起火，把速溶咖啡当饭分着喝。', '221小时后，两个人自己走了出来。'], '地面上的人通过钻开的孔，把家人的信送了下去。'],
      ['1985–2023 · 从匈牙利到美国', '38年', '科学家 卡塔琳·考里科', ['她把家里的钱缝进两岁女儿的泰迪熊里，离开了故乡。', '经费申请一次次被拒，职位也被降低，她仍没有放下研究。这项研究成为新冠疫苗的基础，2023年她获得了诺贝尔奖。'], '在复印机前偶遇的同事德鲁·魏斯曼，和她一起长久地坚持着。'],
    ],
    lastH: '还有，你。', last: ['希望并不总能拯救所有人。<br>但在线的另一端，总有一个人在。'],
    empty: '最后一个位置，我们空着。<br>不是今天也没关系。', full: '在最后的位置上，我们绣上了你。',
    note: '以上故事依据报刊、广播电视和档案馆等公开资料核实后写成。本章的图画由 ARTMOS 为展览制作，并非 Kim Baneul 的原作。',
  },
  ja: {
    no: 'THOSE WHO HELD ON', h: '一縷の望みを<br>つかんだ人たち', sub: ['糸をつかんだのは、少女だけではありません。', '実際にあった出来事です。'], end: '糸のもう一方の端には',
    list: [
      ['1916 · 南極 エレファント島', '128日', '伏せたボートの下の二十二人', ['氷に船を失った探検隊の二十二人が、無人島に残りました。二艘のボートを伏せて屋根にしました。', '海が開けた日には寝袋を巻いて言いました。今日、隊長が来るかもしれないと。船が来た日、二十二人は全員生きていました。'], 'シャクルトンは氷に三度はばまれても、四度目の船を出しました。'],
      ['1983 · ソウル 汝矣島', '138日', '名前を掲げた人たち', ['戦争で離ればなれになった家族を探す生放送が始まると、人々は名前と記憶を紙に書いて放送局に集まりました。', '一晩の予定だった放送は138日間続き、10,189件の再会が生まれました。'], '同じように名前を書いて、三十年以上も自分を探していた人がいました。'],
      ['2010 · 韓国 完州', '960回', 'チャ・サスンさん', ['バスが二時間に一本の村で野菜を売っていたおばあさんは、自分で運転したいと思いました。', '筆記試験は950回目に合格。運転の試験も合わせて960回。六十九歳で免許証を手にしました。'], '合格した日、教習所の人たちがみんな出てきて抱きしめ、花を贈りました。'],
      ['2010 · チリ サンホセ鉱山', '69日', '地下700メートルの三十三人', ['崩れた鉱山に閉じ込められた三十三人は、わずかな食料を少しずつ分け合って耐えました。', '17日目、地上から届いたドリルの先に紙を結びつけました。三十三人、全員無事だと。そして69日目、全員が地上に戻りました。'], 'どこにいるのかもわからないまま、地上の人たちは穴を掘り続けました。'],
      ['2018 · タイ タムルアン洞窟', '18日', '十二人の少年とコーチ', ['突然の雨で洞窟の奥に閉じ込められた十三人は、九日間、暗闇の中で一緒に待ちました。', '水の中を泳いできたダイバーの灯りが彼らを見つけ、18日目までに全員が外へ出ました。'], 'さまざまな国のダイバーが水の中を行き来しました。帰らなかった救助隊員のことも、ともに記憶します。'],
      ['2022 · 韓国 奉化', '221時間', '地下190メートルの二人の鉱夫', ['坑道がふさがると、二人はビニールでテントを張り、火をおこしました。インスタントコーヒーを食事代わりに分け合いました。', '221時間後、二人は自分の足で歩いて出てきました。'], '地上からは、掘った穴を通して家族の手紙が届けられました。'],
      ['1985–2023 · ハンガリーからアメリカへ', '38年', '科学者 カタリン・カリコ', ['二歳の娘のテディベアにお金を縫い込み、故郷を離れました。', '研究費の申請は何度も断られ、地位も下げられましたが、研究を手放しませんでした。その研究は新型コロナワクチンの土台となり、2023年にノーベル賞を受けました。'], 'コピー機の前で偶然出会った同僚ドリュー・ワイスマンが、長いあいだ一緒につかんでいました。'],
    ],
    lastH: 'そして、あなた。', last: ['希望がいつもすべての人を救えるわけではありません。<br>それでも糸のもう一方の端には、いつも誰かがいました。'],
    empty: 'いちばん端の席は空けておきました。<br>今日でなくても大丈夫。', full: 'いちばん端の席に、あなたを刺繍しました。',
    note: '物語は新聞・放送・公文書館などの公開資料を確認して書きました。この章の絵は ARTMOS が展示のために制作したもので、Kim Baneul の原作ではありません。',
  },
});

// ───────── 수놓을 선(1000×720 칸) ─────────
const W = 1000, H = 720;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const E = (cx, cy, rx, ry = rx, a = 0, b = 360, n = 0) => { n = n || Math.max(8, Math.round(Math.abs(b - a) / 14)); return Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; }); };
const S = (...p) => curve(p, 8);
const L = (...p) => p;
const f = (...ls) => ls.map((p) => ({ p, w: 1.9 }));            // 가는 실
const b = (...ls) => ls.map((p) => ({ p, w: 3 }));              // 굵은 실
const pc = (...ls) => ls.map((p) => ({ p, w: 0 }));            // 연필
const J = (n, k = 1) => (hash(n) - .5) * 2 * k;
// 연필 머리카락: 정수리에서 흘러내리는 결. len은 머리 길이(머리 반지름의 배수), fr은 앞머리 자리
function hair(x, y, rx, ry, len = 1, sd = 1, n = 46) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const u = -1 + 2 * i / (n - 1), e = Math.abs(u), side = Math.sign(u) || 1, x1 = x + u * rx * 1.08, x2 = x + side * rx * (.92 + .22 * e);
    const y2 = e > .55 ? y + ry * (len * (.75 + hash(sd + i) * .35)) : y - ry * (.38 - e * .5) + J(sd + i, ry * .12);
    out.push(S([x + J(sd + i * 3, rx * .16), y - ry * 1.08], [(x + x1) / 2 + u * rx * .28, y - ry * .98], e > .55 ? [x2, y - ry * .1] : [x1 * .5 + x * .5 + u * rx * .3, y - ry * .7], [e > .55 ? x2 + J(sd + i * 7, rx * .1) : x1, y2]));
  }
  return pc(...out);
}
const cap = (x, y, rx, ry) => [...b(S([x - rx * 1.12, y - ry * .28], [x - rx * .98, y - ry * .95], [x, y - ry * 1.38], [x + rx * .98, y - ry * .95], [x + rx * 1.12, y - ry * .28]), S([x - rx * 1.14, y - ry * .26], [x, y - ry * .5], [x + rx * 1.14, y - ry * .26]), S([x - rx * 1.1, y - ry * .05], [x, y - ry * .28], [x + rx * 1.1, y - ry * .05])), ...f(E(x, y - ry * 1.46, rx * .2)),
  ...pc(...Array.from({ length: 13 }, (_, i) => { const u = -.9 + i * .15; return L([x + u * rx, y - ry * (1.2 - u * u * .5)], [x + u * rx * 1.12, y - ry * (.46 - u * u * .16)]); }))];
// 소매: 어깨(sx,sy) → 손(ax,ay), 두 줄 + 주먹
function sleeve(sx, sy, ax, ay, w, bend = .5) {
  const dx = ax - sx, dy = ay - sy, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, dn = ny > 0 ? 1 : -1, mx = sx + dx * .5 + nx * dn * w * bend * 1.5, my = sy + dy * .5 + ny * dn * w * bend * 1.5, hx = ax - dx / l * w * .55, hy = ay - dy / l * w * .55;
  const side = (k, a = .62) => S([sx + nx * w * k, sy + ny * w * k], [mx + nx * w * k * .85, my + ny * w * k * .85], [hx + nx * w * k * a, hy + ny * w * k * a]);
  return [...b(side(.8), side(-.8)), ...f(L([hx + nx * w * .5, hy + ny * w * .5], [hx - nx * w * .5, hy - ny * w * .5]), E(ax, ay, w * .5, w * .46)), ...pc(L([mx - nx * w * .2, my - ny * w * .2], [mx + nx * w * .6 + dx / l * w * .4, my + ny * w * .6 + dy / l * w * .4]), L([mx - dx / l * w * .4, my - dy / l * w * .4], [mx + nx * w * .5, my + ny * w * .5]))];
}
// 선 사람: 발끝(x,y), 키 h. arms: 손이 닿는 곳. 얼굴은 비워 둠
function stand(x, y, h, arms = [], o = {}) {
  const k = h, d = o.lean || 0, hx = x + d, rx = k * .068, ry = k * .083, hy = y - k * .905, X = (a) => x + a * k, Y = (a) => y - a * k, T = (a, v) => [X(a) + d * Math.max(0, (v - .45) / .45), Y(v)], sd = Math.round(x + h), sk = o.skirt;
  const hem = sk ? .27 : .43, w = sk ? .15 : .115;
  const out = [...b(E(hx, hy, rx, ry), L(T(-.03, .825), T(-.034, .79)), L(T(.03, .825), T(.034, .79)),
    S(T(-.034, .79), T(-.09, .77), T(-.118, .73), T(-.1, .6), T(-.09, .52), T(-w, hem)), S(T(.034, .79), T(.09, .77), T(.118, .73), T(.1, .6), T(.09, .52), T(w, hem)), S(T(-w, hem), T(0, hem - .018), T(w, hem))),
    ...f(S(T(-.034, .79), T(0, .755), T(.034, .79)), ...(o.coat ? [L(T(0, .755), T(.004, hem - .015)), ...[.68, .6, .52].map((v) => E(T(.02, v)[0], Y(v), k * .008))] : [])),
    ...pc(...Array.from({ length: sk ? 9 : 5 }, (_, i) => { const u = -1 + 2 * (i + .5) / (sk ? 9 : 5); return S(T(u * .07, .5), T(u * w * .8, (hem + .47) / 2), T(u * w * .92 + J(sd + i, .008), hem + .02)); }), S(T(-.07, .56), T(0, .535), T(.075, .56)), L(T(.075, .72), T(.05, .64)), L(T(-.075, .72), T(-.055, .63)))];
  const lx = .055, foot = (s) => S([X(s * .018), Y(.03)], [X(s * .02), Y(0)], [X(s * .1), Y(-.002)], [X(s * .115), Y(.014)], [X(s * .075), Y(.036)]);
  if (sk) out.push(...f(L([X(-.065), Y(hem - .01)], [X(-.06), Y(.035)]), L([X(-.022), Y(hem - .015)], [X(-.022), Y(.035)]), L([X(.065), Y(hem - .01)], [X(.06), Y(.035)]), L([X(.022), Y(hem - .015)], [X(.022), Y(.035)])));
  else out.push(...b(L([X(-.1), Y(hem - .005)], [X(-.082), Y(.03)]), L([X(.1), Y(hem - .005)], [X(.082), Y(.03)]), L([X(-.004), Y(hem - .02)], [X(-.02), Y(.03)]), L([X(.004), Y(hem - .02)], [X(.02), Y(.03)])), ...pc(L([X(-lx), Y(.24)], [X(-.03), Y(.21)]), L([X(lx), Y(.24)], [X(.03), Y(.21)]), L([X(-.075), Y(.08)], [X(-.035), Y(.06)]), L([X(.075), Y(.08)], [X(.035), Y(.06)])));
  out.push(...b(foot(-1), foot(1)));
  arms.forEach(([ax, ay]) => { const s = ax < x ? -1 : 1, q = T(s * .098, .735); out.push(...sleeve(q[0], q[1], ax, ay, k * .04)); });
  if (o.hair === 'hat') out.push(...cap(hx, hy, rx, ry), ...pc(...[-1, 1].flatMap((q) => [0, 1, 2].map((i) => L([hx + q * rx * (.95 - i * .08), hy - ry * .1], [hx + q * rx * (1 - i * .1), hy + ry * .45])))));
  else if (o.hair === 'bun') out.push(...hair(hx, hy, rx, ry, .5, sd), ...pc(...[0, 1, 2, 3, 4].map((i) => E(hx, hy - ry * 1.28, rx * (.5 - i * .09), ry * (.36 - i * .07)))));
  else if (o.hair === 'long') out.push(...hair(hx, hy, rx, ry, 2.5, sd, 70));
  else if (o.hair !== 'none') out.push(...hair(hx, hy, rx, ry, o.hair === 'bob' ? 1.25 : .35, sd));
  return out;
}
// 무릎을 세우고 앉은 사람(옆모습). s=1이면 오른쪽을 봄
function sit(x, y, h, s = 1, hand, helmet = false) {
  const X = (a) => x + a * h * s, Y = (a) => y - a * h, P = (a, v) => [X(a), Y(v)], hx = X(.1), hy = Y(.86), rx = h * .092, ry = h * .108;
  const sh = P(.03, .62), dx = hand[0] - sh[0], dy = hand[1] - sh[1], ex = P(.17, .4), w = h * .05;
  const arm = (k) => S([sh[0], sh[1] - k * w * .4], [ex[0] - k * w * .5 * s, ex[1] + k * w * .7], [hand[0] - w * .8 * s, hand[1] + k * w * .62]);
  return [...b(E(hx, hy, rx, ry), S(P(.035, .765), P(.0, .73), P(-.12, .64), P(-.19, .46), P(-.2, .22), P(-.17, .04), P(-.06, -.004)), S(P(.12, .75), P(.14, .69), P(.13, .56), P(.1, .4), P(.09, .3)),
    S(P(-.06, -.004), P(.1, .02), P(.2, .1), P(.32, .27), P(.36, .33)), S(P(.08, .27), P(.2, .37), P(.32, .435), P(.4, .42), P(.425, .36)), S(P(.425, .36), P(.43, .2), P(.425, .07)), S(P(.34, .3), P(.35, .18), P(.345, .07)),
    S(P(.345, .07), P(.335, .0), P(.45, -.005), P(.52, .0), P(.515, .035), P(.425, .075), P(.345, .07)), arm(1), arm(-1)),
    ...f(E(hand[0], hand[1], w * .75, w * .68), L([hand[0] - w * .8 * s, hand[1] + w * .62], [hand[0] - w * .8 * s, hand[1] - w * .62]), S(P(.035, .765), P(.08, .725), P(.12, .75))),
    ...pc(S(P(-.12, .56), P(-.06, .5), P(-.05, .4)), S(P(-.17, .36), P(-.1, .31), P(-.02, .31)), S(P(-.16, .24), P(-.08, .2), P(.0, .22)), S(P(-.15, .14), P(-.05, .11), P(.03, .15)), S(P(.36, .37), P(.39, .33), P(.41, .3)), S(P(.36, .2), P(.39, .18), P(.42, .19)), S(P(.12, .3), P(.18, .27), P(.21, .2)), S(ex, [ex[0] + w * .8 * s, ex[1] - w * .3], [ex[0] + w * 1.4 * s, ex[1]])),
    ...(helmet ? [...b(S([hx - rx * 1.2 * s, hy - ry * .25], [hx - rx * 1.05 * s, hy - ry * 1.05], [hx + rx * .1 * s, hy - ry * 1.42], [hx + rx * 1.1 * s, hy - ry * .95], [hx + rx * 1.2 * s, hy - ry * .3]), L([hx - rx * 1.3 * s, hy - ry * .25], [hx + rx * 1.75 * s, hy - ry * .32])), ...f(E(hx + rx * 1.12 * s, hy - ry * .78, rx * .26)), ...pc(...[0, 1, 2, 3, 4].map((i) => L([hx - rx * (.9 - i * .1) * s, hy - ry * .15], [hx - rx * (.95 - i * .16) * s, hy + ry * .4])), S([hx - rx * .5 * s, hy - ry * .4], [hx - rx * .4 * s, hy - ry * 1], [hx, hy - ry * 1.3]))] : hair(hx, hy, rx, ry, .5, x))];
}
const head = (x, y, r) => [...hair(x, y, r, r * 1.1, .5, x + y, 26), ...pc(S([x - r * 1.1, y + r * 1.9], [x, y + r * 2.1], [x + r * 1.1, y + r * 1.9])), ...b(E(x, y, r, r * 1.1), S([x - r * 1.5, y + r * 2.6], [x - r * 1.1, y + r * 1.35], [x, y + r * 1.1], [x + r * 1.1, y + r * 1.35], [x + r * 1.5, y + r * 2.6]))];
const helm = (x, y, r) => [...b(E(x, y, r, r, -10, 190)), ...b(E(x, y - r * .1, r * 1.2, r * 1.15, 180, 360), L([x - r * 1.45, y - r * .1], [x + r * 1.45, y - r * .1])), ...f(E(x, y - r * .7, r * .24)), ...b(S([x - r * 1.7, y + r * 2.6], [x - r * 1.2, y + r * 1.4], [x, y + r * 1.1], [x + r * 1.2, y + r * 1.4], [x + r * 1.7, y + r * 2.6]))];
const paper = (x, y, w, h, n = 3) => f(L([x, y], [x + w, y + 3], [x + w - 2, y + h], [x + 2, y + h - 3], [x, y]), ...Array.from({ length: n }, (_, i) => L([x + w * .18, y + h * (i + 1) / (n + 1)], [x + w * (i % 2 ? .62 : .82), y + h * (i + 1) / (n + 1)])));

// 장면마다 [선, 붉은 실이 지나는 자리(왼쪽 → 오른쪽)]
const SC = [
  // 1916 뒤집은 보트 · 손 · 수평선의 배
  () => [[...stand(600, 590, 250, [[668, 352], [532, 452]], { hair: 'hat', coat: 1 }), ...b(S([40, 560], [90, 455], [220, 395], [370, 440], [450, 560]), S([90, 455], [220, 425], [370, 442])), ...f(S([70, 505], [230, 465], [412, 500]), S([52, 535], [240, 505], [434, 535])),
    ...b(...[60, 118, 178, 240, 300, 362, 420].map((x, i) => E(x, 588 + (i % 2) * 6, 31, 23))), ...b(S([20, 632], [260, 622], [520, 636], [740, 612], [820, 640])),
    ...f(L([700, 330], [985, 330]), S([690, 392], [740, 384], [790, 394], [840, 384]), S([780, 446], [830, 438], [880, 448], [940, 438]), S([850, 510], [900, 502], [960, 512])),
    ...b(S([800, 288], [818, 326], [908, 326], [930, 284]), L([800, 288], [930, 284]), L([850, 286], [850, 200]), L([884, 285], [884, 236], [904, 236], [904, 284])), ...f(S([894, 226], [910, 196], [945, 190], [965, 160]), L([850, 206], [806, 284]), L([850, 206], [925, 282])),], [[-10, 250], [120, 330], [300, 300], [480, 380], [532, 452], [590, 420], [668, 352], [740, 250], [806, 270], [850, 200], [930, 230], [1010, 180]]],
  // 1983 이름표를 든 두 사람
  () => [[...paper(60, 60, 120, 96), ...paper(205, 40, 96, 120, 4), ...paper(326, 70, 126, 90), ...paper(478, 44, 104, 118, 4), ...paper(606, 66, 124, 92), ...paper(754, 40, 98, 122, 4), ...paper(872, 72, 96, 90),
    ...stand(270, 672, 420, [[462, 418], [120, 470]], { hair: 'bob', skirt: 1, lean: 14 }), ...stand(740, 672, 440, [[540, 414], [900, 470]], { lean: -14, coat: 1 }), ...paper(52, 452, 108, 130, 4), ...paper(862, 452, 108, 130, 4), ...b(S([20, 684], [300, 676], [620, 688], [980, 678]))],
    [[-10, 300], [30, 440], [120, 470], [200, 400], [330, 440], [462, 418], [482, 370], [506, 402], [490, 440], [540, 414], [680, 430], [800, 400], [900, 470], [970, 400], [1010, 330]]],
  // 2010 할머니의 작은 차
  () => [[...f(S([10, 300], [140, 190], [270, 258], [390, 172], [480, 232]), S([440, 204], [620, 150], [800, 250], [990, 200])),
    ...b(S([210, 520], [206, 430], [250, 398], [330, 390]), S([330, 390], [390, 290], [430, 272], [600, 272], [650, 300], [706, 392]), S([706, 392], [800, 404], [826, 450], [822, 520]), L([210, 520], [272, 520]), L([404, 520], [634, 520]), L([766, 520], [822, 520]),
      E(338, 524, 58), E(700, 524, 58)), ...f(E(338, 524, 24), E(700, 524, 24), L([530, 278], [530, 512]), S([362, 390], [410, 304], [512, 298], [512, 390], [362, 390]), S([550, 390], [550, 298], [620, 302], [676, 390], [550, 390]), E(800, 446, 14), L([548, 430], [580, 430])),
    ...hair(586, 350, 29, 31, .5, 9, 34), ...b(E(586, 350, 29, 31)), ...pc(...[0, 1, 2, 3].map((i) => E(558, 322, 13 - i * 3))), ...f(E(652, 372, 9, 26), S([560, 392], [566, 384], [586, 382], [606, 384], [614, 392])),
    ...f(...[258, 300, 342].map((x) => E(x, 372, 25, 21)), ...[258, 300, 342].map((x) => S([x - 12, 382], [x, 356], [x + 12, 380]))), ...f(L([880, 620], [880, 470]), L([905, 470], [905, 400], [855, 400], [855, 470], [905, 470]), L([868, 424], [892, 424]), L([868, 444], [886, 444]))],
    [[-10, 420], [60, 560], [180, 600], [338, 590], [520, 600], [700, 590], [840, 610], [940, 560], [1010, 440]]],
  // 2010 드릴 끝의 쪽지
  () => [[...b(S([10, 170], [200, 160], [420, 168]), S([600, 168], [800, 158], [990, 172]), L([440, 168], [512, 26], [584, 168]), L([462, 124], [562, 124])), ...f(L([478, 92], [546, 92]), L([462, 124], [546, 92]), L([478, 92], [562, 124])),
    ...f(L([700, 160], [700, 60]), S([700, 62], [735, 52], [768, 70], [768, 104], [735, 90], [700, 102]), L([80, 160], [130, 96], [184, 160]), L([850, 158], [900, 92], [955, 162]), ...[250, 300, 350].map((x) => E(x, 112, 13)), ...[250, 300, 350].map((x) => S([x - 20, 160], [x - 12, 132], [x, 126], [x + 12, 132], [x + 20, 160]))),
    ...f(L([488, 168], [488, 418]), L([536, 168], [536, 418])), ...f(...[[90, 240], [220, 300], [340, 230], [120, 370], [640, 250], [780, 310], [900, 240], [700, 380], [930, 380]].map(([x, y]) => S([x - 28, y + 6], [x - 8, y - 10], [x + 26, y + 2]))),
    ...b(S([488, 418], [330, 430], [140, 470], [70, 560], [90, 680], [300, 696], [540, 688], [780, 698], [930, 670], [940, 560], [850, 460], [680, 432], [536, 418])),
    ...helm(200, 556, 32), ...helm(322, 566, 34), ...helm(690, 560, 34), ...helm(806, 552, 32), ...helm(438, 588, 36), ...helm(586, 590, 36), ...paper(462, 440, 100, 66, 2)],
    [[-10, 60], [180, 70], [380, 60], [500, 30], [512, 120], [510, 240], [514, 360], [512, 436], [474, 470], [512, 520], [570, 470], [640, 500], [800, 470], [900, 420], [1010, 460]]],
  // 2018 동굴 · 열세 사람 · 잠수사의 불빛
  () => [[...b(S([10, 190], [90, 90], [160, 130], [190, 210], [214, 120], [340, 70], [400, 180], [430, 80], [600, 60], [650, 170], [690, 80], [840, 90], [890, 200], [990, 150]),
    S([10, 560], [80, 520], [300, 528], [470, 536], [520, 600], [560, 690])), ...f(S([110, 560], [200, 552], [300, 562]), S([240, 600], [340, 590], [440, 602]),
    S([560, 560], [610, 550], [660, 562], [710, 552], [760, 562]), S([880, 560], [930, 550], [990, 560]), S([600, 630], [670, 620], [740, 632]), S([800, 650], [870, 640], [950, 652])),
    ...[92, 160, 228, 296, 364, 426].flatMap((x, i) => head(x, 372 + (i % 2) * 10, 21)), ...[60, 126, 194, 262, 330, 396, 462].flatMap((x, i) => head(x, 456 + (i % 2) * 8, 24)),
    ...b(E(800, 480, 40, 42), S([766, 470], [800, 458], [836, 470], [834, 498], [800, 506], [768, 498], [766, 470]), S([752, 566], [762, 530], [800, 524], [842, 532], [856, 566]), S([764, 540], [716, 520], [668, 530])), ...f(E(772, 440, 11), L([758, 438], [600, 352]), L([758, 446], [580, 440]), L([760, 432], [650, 290]))],
    [[-10, 640], [120, 660], [300, 640], [440, 580], [500, 510], [580, 500], [668, 530], [720, 600], [840, 610], [930, 600], [1010, 520]]],
  // 2022 모닥불 앞 두 사람
  () => [[...b(L([60, 690], [60, 60], [940, 60], [940, 690]), L([60, 130], [130, 60]), L([940, 130], [870, 60])), ...f(L([90, 690], [90, 86]), L([910, 690], [910, 86]), S([90, 230], [260, 170], [500, 140], [740, 170], [910, 230]), S([150, 214], [140, 380], [156, 560]), S([850, 214], [862, 380], [846, 560]), S([500, 142], [496, 172], [504, 200])),
    ...sit(236, 662, 330, 1, [398, 508], true), ...sit(764, 662, 330, -1, [602, 508], true),
    ...b(L([430, 656], [570, 620]), L([430, 620], [570, 656]), S([452, 612], [440, 560], [486, 520], [500, 440], [524, 510], [560, 556], [548, 612])), ...f(S([482, 612], [476, 574], [500, 536], [522, 576], [516, 612])),
    ...f(L([386, 478], [392, 520], [424, 520], [430, 478], [386, 478]), E(434, 498, 11, 11, -90, 90), L([570, 478], [576, 520], [608, 520], [614, 478], [570, 478])), ...b(S([110, 662], [400, 670], [640, 664], [890, 670]))],
    [[-10, 200], [100, 330], [250, 288], [356, 372], [398, 500], [414, 430], [396, 372], [450, 330], [500, 380], [550, 330], [604, 372], [586, 430], [602, 500], [644, 372], [750, 288], [900, 330], [1010, 420]]],
  // 1985–2023 곰 인형의 솔기
  () => [[...b(E(430, 210, 118, 106), E(332, 118, 42), E(528, 118, 42), S([352, 288], [290, 380], [288, 520], [360, 610], [500, 610], [572, 520], [570, 380], [508, 288]),
    S([326, 330], [240, 350], [196, 430], [226, 486], [296, 446]), S([534, 330], [620, 350], [664, 430], [634, 486], [564, 446]), S([330, 580], [262, 590], [240, 650], [290, 690], [380, 676], [410, 612]), S([530, 580], [598, 590], [620, 650], [570, 690], [480, 676], [450, 612])),
    ...f(E(332, 118, 20), E(528, 118, 20), E(430, 240, 46, 36), E(390, 190, 7), E(470, 190, 7), E(430, 222, 11, 8), S([430, 230], [430, 246], [412, 256]), S([430, 246], [448, 256]), E(292, 644, 20), E(568, 644, 20)),
    ...b(L([780, 330], [780, 440], [712, 610], [724, 640], [896, 640], [908, 610], [840, 440], [840, 330]), L([764, 330], [856, 330])), ...f(S([742, 540], [790, 530], [830, 550], [878, 538]), E(790, 590, 9), E(836, 606, 7), E(812, 566, 6))],
    [[-10, 300], [120, 380], [210, 440], [330, 400], [402, 330], [458, 352], [402, 386], [458, 408], [402, 442], [458, 464], [402, 498], [458, 520], [420, 560], [540, 570], [660, 540], [760, 500], [800, 420], [812, 320], [800, 230], [880, 180], [1010, 240]]],
  // 모두 — 그리고 비워 둔 한 자리
  () => { const y = 560, X = [84, 200, 314, 428, 542, 656, 770], hs = [300, 280, 246, 296, 212, 300, 284], hr = ['hat', 'bob', 'bun', '', 'bob', 'hat', 'long'], sk = [0, 1, 1, 0, 0, 0, 1];
    const hand = X.map((x, i) => [x + 57, y - 118 - (i % 2) * 22]);
    return [X.flatMap((x, i) => stand(x, y, hs[i], [hand[i], ...(i ? [hand[i - 1]] : [[x - 50, y - 130]])], { hair: hr[i], skirt: sk[i], coat: i % 3 === 0 })).concat(b(S([10, 574], [300, 568], [640, 576], [990, 568]))),
      [[-10, 380], [34, 430], ...hand.flatMap((h, i) => i < 6 ? [h, [(h[0] + hand[i + 1][0]) / 2, h[1] + 34]] : [h]), [870, 448], [886, 430]], stand(906, y, 280, [[hand[6][0] + 4, hand[6][1] + 4], [968, y - 130]], {})]; },
];

export function holdersHTML(T, img = '') {
  const cv = (k) => `<div class="ho-art"><canvas data-k="${k}" aria-hidden="true"></canvas></div>`;
  return `<section class="sl-people" id="people">
  <div class="card reveal ho-head"><p class="no">${T.no}</p><h2>${T.h}</h2>${T.sub.map((t) => `<p>${t}</p>`).join('')}</div>
  ${T.list.map(([when, num, who, story, other], k) => `<article class="ho" data-k="${k}">${cv(k)}
    <div class="ho-tx"><p class="when">${when}</p><p class="num">${num}</p><h3>${who}</h3>${story.map((s) => `<p>${s}</p>`).join('')}<p class="other"><b>${T.end}</b><span>${other}</span></p></div></article>`).join('')}
  <article class="ho last" data-k="7">${cv(7)}
    <div class="ho-tx"><h3>${T.lastH}</h3>${T.last.map((s) => `<p>${s}</p>`).join('')}<p class="seat" id="seat">${T.empty}</p><p class="note">${T.note}</p></div></article>
</section>`;
}

function stitches(lines, seed) {
  const out = []; let sd = seed;
  for (const { p, w } of lines) {
    const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const Ln = cum[cum.length - 1]; if (Ln < 4) continue;
    const at = (s) => { let i = 1; while (i < p.length - 1 && cum[i] < s) i++; const t = Math.max(0, Math.min(1, (s - cum[i - 1]) / Math.max(.001, cum[i] - cum[i - 1]))); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t]; };
    if (!w) { for (let i = 1; i < p.length; i += 4) { const q = p.slice(i - 1, i + 4); out.push([q[0][0], q[0][1], q[q.length >> 1][0], q[q.length >> 1][1], q[q.length - 1][0], q[q.length - 1][1], 0, hash(sd++)]); } continue; }
    const base = w > 2.5 ? 19 : 14; let s = 0;
    while (s < Ln - 1) { let e = s + base * (.75 + hash(sd++) * .5); if (Ln - e < base * .45) e = Ln; const j = () => (hash(sd++) - .5) * 1.6; const a = at(s + .8), m = at((s + e) / 2), z = at(e - .8); out.push([a[0] + j(), a[1] + j(), m[0], m[1], z[0] + j(), z[1] + j(), w * (.88 + hash(sd++) * .26)]); s = e; }
  }
  return out;
}
function draw(g, st, a, z, ghost) {
  const pass = (col, k, dx = 0, dy = 0) => { g.strokeStyle = col; for (let i = a; i < z; i++) { const s = st[i]; if (!s[6]) continue; g.lineWidth = s[6] * 2 * k; g.beginPath(); g.moveTo(s[0] + dx, s[1] + dy); g.quadraticCurveTo(s[2] + dx, s[3] + dy, s[4] + dx, s[5] + dy); g.stroke(); } };
  if (ghost) { g.fillStyle = 'rgba(120,104,82,.5)'; for (let i = a; i < z; i++) { if (!st[i][6]) continue; g.beginPath(); g.arc(st[i][0], st[i][1], 2.3, 0, 7); g.fill(); } return; }
  for (let i = a; i < z; i++) { const s = st[i]; if (s[6]) continue; g.strokeStyle = `rgba(48,45,49,${(.4 + s[7] * .3).toFixed(2)})`; g.lineWidth = 1.7 + s[7]; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.lineTo(s[4], s[5]); g.stroke(); }
  pass('rgba(66,52,34,.16)', 1.15, 2.6, 3.4); pass('rgba(56,44,28,.24)', 1.02, 1.3, 1.7); pass('#1B1A1B', 1); 
  g.strokeStyle = 'rgba(196,194,206,.26)'; g.lineWidth = 1.1;
  for (let i = a; i < z; i++) { const [x0, y0, , , x1, y1, w] = st[i]; if (!w) continue; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, tx = dx / l, ty = dy / l; g.beginPath(); for (const u of [.28, .52, .76]) { const cx = x0 + dx * u, cy = y0 + dy * u; g.moveTo(cx - ty * -w * .6 - tx * w * .7, cy - tx * w * .6 - ty * w * .7); g.lineTo(cx + ty * -w * .5 + tx * w * .7, cy + tx * w * .5 + ty * w * .7); } g.stroke(); }
}
// 화면에 들어오면 한 땀씩(약 2.3초). you(true)면 마지막 빈자리도 수놓음
export function setupHolders({ RM, onShow }) {
  const root = document.getElementById('people'), its = SC.map((mk, k) => { const [lines, thr, ghost] = mk(); return { k, thr, st: stitches(lines, k * 997 + 5), gh: ghost ? stitches(ghost, 77) : null, n: 0, yn: 0, on: false, cv: root.querySelector(`canvas[data-k="${k}"]`) }; });
  let seat = false, raf = 0, last = 0;
  const size = (it) => { const r = it.cv.clientWidth, d = Math.min(2, window.devicePixelRatio || 1); it.cv.width = Math.round(r * d); it.cv.height = Math.round(r * d * H / W); it.g = it.cv.getContext('2d'); it.g.setTransform(it.cv.width / W, 0, 0, it.cv.width / W, 0, 0); it.g.lineCap = 'round'; };
  const paint = (it) => { if (!it.on) return; size(it); if (it.gh && it.n >= it.st.length) draw(it.g, it.gh, 0, it.gh.length, true); draw(it.g, it.st, 0, it.n); if (it.yn) draw(it.g, it.gh, 0, it.yn); };
  const tick = (now) => {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; let more = false;
    for (const it of its) {
      if (!it.on) continue;
      if (it.n < it.st.length) { const z = RM ? it.st.length : Math.min(it.st.length, it.n + Math.max(1, Math.ceil(it.st.length * dt / 2.3))); draw(it.g, it.st, it.n, z); it.n = z; if (z >= it.st.length && it.gh) draw(it.g, it.gh, 0, it.gh.length, true); more = true; }
      else if (it.gh && seat && it.yn < it.gh.length) { const z = RM ? it.gh.length : Math.min(it.gh.length, it.yn + Math.max(1, Math.ceil(it.gh.length * dt / 1.8))); draw(it.g, it.gh, it.yn, z); it.yn = z; more = true; }
    }
    if (more) raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; io.unobserve(e.target); const it = its[+e.target.dataset.k]; it.on = true; size(it); onShow && onShow(it.k); go(); }), { threshold: .3 });
  its.forEach((it) => io.observe(it.cv));
  return {
    // 붉은 실이 지나는 자리(페이지 좌표). 장면마다 좌우를 번갈아 오가며 글 옆으로 내려감
    route(edgeL, edgeR) {
      const out = []; let side = 1; // 1: 오른쪽에서 들어옴
      its.forEach((it, k) => {
        const r = it.cv.getBoundingClientRect(), x = r.left + scrollX, y = r.top + scrollY, s = r.width / W;
        let p = it.thr.map(([a, c]) => [x + a * s, y + c * s]);
        const enterR = k === 7 ? false : side === 1; if (enterR) p = p.reverse();
        const ex = enterR ? edgeR : edgeL, m = p.length - 1; p[0] = [ex, p[1][1] - 46 * s * 2.5]; if (k !== 7) p[m] = [enterR ? edgeL : edgeR, p[m - 1][1] + 46 * s * 2.5];
        if (out.length) { const a = out[out.length - 1], from = a[1] + 90, to = p[0][1] - 90, n = Math.max(1, Math.round((to - from) / 190)); const x0 = a[0]; for (let i = 0; i <= n; i++) { const t = i / n; out.push([x0 + (ex - x0) * t + (i % 2 ? 3 : -3), from + (to - from) * t]); } }
        out.push(...p); side = enterR ? 0 : 1;
      });
      return out;
    },
    you(T) { seat = true; const s = document.getElementById('seat'); if (s) s.innerHTML = T.full; go(); },
    resize() { its.forEach(paint); }, its,
  };
}
