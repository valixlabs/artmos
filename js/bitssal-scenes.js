// A-002 · 빛쌀 — 장면 구성 (이야기 중심 · 기록은 짧게 · 인터랙션은 이야기에 맞춤)
// 이야기 본문은 bitssal-story.js(순이, 가상의 인물). 여기서는 장면 순서·카드·짧은 기록·조작 안내·화면 문구(4개 언어)를 정한다.
// 기록 수치는 바꾸지 말 것: 1,800명 이상 추정 / 유족회 3,500명 이상 / 신원 확인 127명 / 2009.11.17 결정 / 2010.3.30 결정
import { STORY } from './bitssal-story.js?v=4';

// 장면마다 이야기 카드에 붙는 제목과 얼굴(쌀로 그린 초상)
export const FACES = { prologue: ['suniOld'], life: ['suniChild'], hunger: ['mother'], demand: ['brother'], street: [null], spread: [null], erased: [null], boundary: ['brother'], mine: [null], truth: ['mother', 'suniOld'], share: ['suni44'], light: ['suniOld'] };
export const YEARS_AT = { 1993: 0.45, 2000: 0.5, 2001: 0.53, 2007: 0.58, 2009: 0.64 };

const T = {
  ko: {
    titles: { prologue: '한 톨', work: '작품', life: '밥상', hunger: '쌀독', demand: '쌀', street: '밤', spread: '번짐', erased: '낮은 목소리', boundary: '1950', mine: '한 그릇 더', truth: '7월', share: '주먹밥', light: '빛', records: "기록", archive: '아카이브' },
    heads: { prologue: ['한 그릇 더'], life: ['열 식구의 밥상'], hunger: ['아홉, 열'], demand: ['쌀 달라고 하러 간다'], street: ['등잔을 켜지 않은 밤'], spread: ['대구 일'], erased: ['낮아진 목소리'], boundary: ['저녁밥 해 놔라'], mine: ['돌아오지 않은 저녁'], truth: ['7월의 밥 한 그릇', '127명'], share: ['서로를 살리는 밥'], light: ['한 톨만큼만'] },
    chap: { life: '01', hunger: '02', demand: '03', street: '04', spread: '05', erased: '06', boundary: '07', mine: '08', truth: '09', light: '10' },
    p0: (touch) => `<p class="kicker">A-002 · 진시영 · 김동선 《빛쌀》</p><h1>빛쌀</h1><p class="lead">한 톨의 쌀알에 얽힌 이야기<br>아흔 살 순이가 대구에서 겪은 일</p><p class="hint">${touch ? '천천히 아래로 내려 보세요. 이야기가 시작됩니다.' : '어둠 속 쌀알에 커서를 가져가 눌러 보세요. 이야기가 시작됩니다.'}</p>`,
    part1: "PART 1 · 순이의 이야기",
    part2: "<p class=\"kicker\">PART 2 · 작품과 기록</p><h2>이야기가 시작된 곳</h2><p>여기까지가 순이의 이야기입니다. 이제 이 이야기가 흘러나온 유리 조형물 《빛쌀》과, 이야기 뒤에 있는 실제 기록을 봅니다.</p>",
    recIntro: "<p class=\"kicker\">그때의 기록</p><h2>이야기 뒤의 사실</h2><p>순이의 이야기는 아래 기록 위에서 만들어졌습니다. 출처는 진실·화해를위한과거사정리위원회의 조사 결과입니다.</p>",
    recNote: "순이와 가족은 가상의 인물이며, 한 가족의 이야기로 1946년과 1950년을 이었습니다. 이 연결을 모든 희생자에게 일반화하지 않습니다.",
    bTitle: "<h2 class=\"big\">4년 뒤,<br>1950년 여름</h2>",
    work0: "<p class=\"kicker\">작품 《빛쌀》</p><h2>유리 위에 맺힌 빛</h2><p>넓은 밥상에서 좁은 통로를 지나 바닥의 그릇까지, 쌀과 빛의 영상이 유리 조형물 위를 흐릅니다. 사진을 넘기며 네 부분을 둘러보세요.</p>",
    workTilt: '폰을 기울일수록 쌀알이 유리 통로를 더 빠르게 흘러내립니다. 반듯하게 들면 천천히 흐릅니다.',
    workItems: [['01 · 밥상', '넓은 윗부분. 쌀알이 모여 한 사람의 하루가 되는 자리.'], ['02 · 통로', '좁아지는 유리 목. 삶이 좁은 길로 내몰리는 시간.'], ['03 · 어둠', '아래로 이어지는 깊은 몸체.'], ['04 · 그릇', '바닥의 둥근 그릇. 남겨진 빛이 고이는 곳.']],
    workVid: ['작품 영상', '진시영 · 김동선, 《빛쌀》, 2026, 가변 크기, 유리 오브제 위 단채널 영상 프로젝션'],
    ia: {
      life: (m) => `${m ? '<p class="try">폰을 <b>원하는 쪽으로 기울여</b> 보세요. 위에서 쌀이 쏟아져 그쪽 그릇이 채워집니다.</p>' : ''}<p><b>그릇을 누르고 있으면</b> 밥이 담깁니다. 열 식구의 밥을 차려 보세요.</p><p class="legend share">차린 그릇 <b class="bowl-n">0</b> / 10</p><p class="note">밥상은 이해를 돕기 위한 일러스트입니다.</p>`,
      hunger: (m) => `<p class="try">${m ? '<b>폰을 세게 흔들어</b> 쌀독을 털어 보세요.' : '<b>쌀독을 눌러</b> 털어 보세요.'} 털수록 나오는 쌀이 줄어듭니다.</p><p>스크롤을 내리면 그릇이 하나씩 비어 갑니다. 화면을 <b>길게 누르면</b> 잠시 붙잡을 수 있습니다.</p><p class="legend share">쌀독에서 나온 쌀 <b class="jar-n">0</b>알</p>`,
      demand: (m, touch) => `${m ? '<p class="try">일어서서 <b>제자리에서 천천히 한 바퀴</b> 돌아 보세요. 사방에서 사람들이 모여듭니다. 폰을 <b>기울이면</b> 그쪽으로 걸어갑니다.</p>' : ''}<p>${touch ? '<b>화면을 누를 때마다</b> 사람들이 모여듭니다.' : '<b>화면을 누를 때마다</b> 사람들이 모여들고, 커서 쪽으로 걸어갑니다.'}</p><button class="act-btn add-voice">오빠 곁에 한 톨 보태기</button><p class="legend share">모인 사람 <b class="crowd-n">1,000</b>명 · 쌀알 하나 = 10명 · 보탠 쌀알 <b class="voice-n">0</b></p>`,
      street: (m) => `<p class="chap">기다리는 밤</p><p>어머니처럼, 등잔을 켜지 않고 기다려 봅니다.</p><p class="try">${m ? '폰을 <b>가만히 들고 있거나 엎어 두면</b> 별이 돋고, 밤이 지나 새벽이 옵니다.' : '<b>마우스를 움직이지 말고</b> 기다려 보세요. 별이 돋고 새벽이 옵니다.'}</p><p class="legend share">기다림 <b class="wait-n">0</b>%</p>`,
      erased: (m, touch) => `<p class="try">${touch ? '흐려진 문서를 <b>손가락으로 문질러</b>' : '흐려진 문서를 <b>커서로 문질러</b>'} 오빠의 기록을 되살려 보세요.</p>${m ? '<button class="act-btn mic-btn" data-on="후~ 불면 먼지가 걷혀요">후 불어 먼지 걷기 (마이크)</button>' : ''}`,
      truth: () => '<p><b>화면을 누를 때마다</b> 7월의 밥 한 그릇. <b>길게 누르고 있으면</b> 해마다 이어서 놓입니다.</p><p class="legend share">놓은 그릇 <b class="july-n">0</b> · <span class="july-y">1950</span>년 7월까지</p>',
      share: (m) => `${m ? '<p class="try">폰을 <b>핸들처럼 천천히 돌리면</b> 주먹밥 고리가 함께 돌며 옆 사람에게 건네집니다.</p>' : ''}<p>주먹밥 고리를 <b>끌어서 돌리거나</b>, 주먹밥을 눌러 옆 사람에게 건네 보세요.</p><p class="legend share">나눈 주먹밥 <b class="share-n">0</b>개</p>`,
      light: () => '<p class="try">어둠 어디든 <b>눌러서</b> 작은 빛을 켜 보세요. 폰을 <b>하늘로 들어 올리면</b> 빛이 더 높이 떠오릅니다. 빛이 열 개 모이면, 오빠가 돌아오는 길이 보입니다.</p><p class="legend share">켜진 빛 <b class="lamp-n">0</b></p>',
      mine: (m, touch) => `<p class="chap">바닥 없는 어둠</p><p>스크롤할수록 깊이 내려갑니다. 관람객이 무언가를 떨어뜨리는 조작은 없습니다.</p><p class="try">${touch ? '어둠 속에서는 <b>누른 곳이 손전등처럼</b> 밝아집니다.' : '어둠 속에서는 <b>커서가 손전등</b>이 됩니다.'}</p>`,
    },
    mia: { // 휴대폰(앱) 체험 문구
      light: (tail) => '<p class="try">폰 <b>뒷면을 톡톡</b> 두드려 어둠 속에 작은 빛을 켜 보세요. 폰을 <b>하늘로 들어 올리면</b> 빛이 더 높이 떠오릅니다. 빛이 열 개 모이면, 오빠가 돌아오는 길이 보입니다.</p>' + tail,
      life: (tail) => `<p class="try">폰을 <b>주걱처럼</b> 쥐고, <b>앞으로 숙였다가 들어 올려</b> 밥을 떠 보세요. 솥에서 뜬 밥이 그릇에 담깁니다.</p><p>가운데 <b>솥을 눌러도</b> 밥을 풀 수 있어요. 열 식구의 밥을 차려 보세요.</p>${tail}`,
      erased: (btn) => `<p class="try">먼지 쌓인 문서에 <b>후~ 숨을 불어</b> 보세요. 먼지가 걷히며 오래된 문서가 드러납니다. <b>손가락으로 문질러도</b> 됩니다.</p>${btn}<p class="note">문서는 이해를 돕기 위한 일러스트입니다.</p>`,
    },
    mob: { geo: '내가 있는 곳에서 대구까지 거리 보기', geoNote: '위치는 거리 계산에만 쓰이고 저장·전송되지 않습니다.', mic: '후 불어 빛 띄우기 (마이크)', ar: '카메라로 내 공간에 빛 남기기', arNote: '카메라 영상은 이 화면에서만 보이고 저장·전송되지 않습니다.', bow: '잠시 폰을 엎어 두고 묵념해 보세요. 소리가 잦아듭니다.' },
    rec: {
      hunger: ['1946년 여름', '미군정의 「미곡수집령」으로 쌀이 거두어졌다. 귀환 동포가 늘고 5월 콜레라, 6월 수해가 겹쳐 굶주림이 깊어졌다.'],
      demand: ['1946년 10월 1일', '오전 대구부청 앞에서 시민 1,000여 명이 쌀을 요구했다. 대구역 앞 노동자 시위대는 1만 5천 명까지 불어났다.'],
      street: ['10월 1일~2일', '1일 저녁 대구역 앞에서 경찰이 발포해 철도노조원 두 명이 숨졌다. 2일 오후에도 발포가 있었고, 민간인 17~18명과 경찰 4명이 숨졌다. 미군은 그날 오후 5시 계엄령을 선포했다.', '이 전시는 그 순간을 재현하지 않습니다. 지도는 약도이며, 장소를 누르면 짧은 기록이 열립니다.'],
      spread: ['1946년 가을', '달성군에서 시작해 경북 19개 군으로, 12월 중순까지 전국 73개 시군으로 번졌다.', '지역 이름을 누르면 그날로 이동합니다.'],
      erased: ['항쟁 이후', '관련자들은 현장에서 살해되거나 검거되었고, 관련 없는 주민도 희생되었다. 2010년 3월 30일 진실화해위원회는 일부 지역 조사만으로도 민간인 60명 정도의 희생을 추산했다.'],
      mine: ['1950년 7~8월, 경산 코발트광산', '국민보도연맹원·요시찰 대상자·대구형무소 재소자 등이 적법한 절차 없이 희생되었다. 가해 주체는 경산·청도 경찰, 경북지구CIC 파견대, 국군 제22헌병대. 진실화해위원회는 1,800명 이상으로 추정했고(유족회 추정 3,500명 이상), 신원이 확인된 사람은 127명이다.', '희미한 점은 추정치, 밝은 점은 신원이 확인된 사람입니다. 두 숫자는 서로 다른 지표입니다.'],
      truth: ['1993~2009년', '1993년 지역 언론 보도, 2000년 유족회 결성, 2001년 갱도 입구 개방과 유해 40구 수습, 2007년 공식 유해 발굴, 2009년 11월 17일 진실규명 결정. 지금도 모든 유해를 수습하지 못했다.'],
    },
    choice: ['<p class="warn">다음 장은 민간인 집단희생을 다룹니다.</p><p>사진이나 잔혹한 장면 없이, 기다리는 가족의 자리에서 전합니다.</p>', '1950년 7~8월, 경북 경산 코발트광산 등지에서 국민보도연맹원·요시찰 대상자·대구형무소 재소자 등이 적법한 절차 없이 집단 희생되었습니다. 진실화해위원회는 2009년 11월 17일 진실규명을 결정했습니다.'],
    mineEnd: '<p class="center">확인되지 않은 이름까지,<br>기억의 밖에 둘 수는 없습니다.</p><p class="note center">전시 문안</p>',
    quote: '<blockquote>대구에서 삶을 위해 요구했던 쌀은 광주에서 서로를 살리기 위해 나누는 음식이 되었다.</blockquote><p class="note">진시영 · 김동선, 《빛쌀》 작업노트 중에서</p>',
    end: '<p class="center big-quote">LIFE remains in LIGHT.</p><p class="note center">어둠 속에 묻힌 삶은 기억하는 사람들의 빛 속에서 다시 한 톨의 이름이 된다 — 《빛쌀》 설치계획 중에서</p>',
    vids: { acc: ['쌀의 축적과 부족', '작품 영상 — 쌀의 축적과 부족. 작품의 장면이며 당시 기록 영상이 아닙니다.'], dark: ['원형 시점과 어둠', '작품 영상 — 원형 시점과 어둠. 실제 장소가 아닌 작품의 상징적 장면입니다.'], light: ['입자의 확산과 빛', '작품 영상 — 입자의 확산과 빛'] },
    ui: {
      clock: [["10월 1일", "아침"], ["10월 1일", "낮"], ["10월 1일", "저녁"], ["10월 1일", "밤"], ["10월 2일", "새벽 전"]], year: "1946년",
      family: ['아버지', '어머니', '큰오빠', '순이', '막내', '할머니', '작은아버지', '작은어머니', '사촌 오빠', '사촌 동생'],
      bowlOf: '{n}의 그릇', bowlMore: '한 번 더 누르면 가득 찹니다.', bowlFull: '한 그릇을 다 담았습니다.', bowlsDone: '열 식구의 밥상이 차려졌습니다', bowlsDoneT: '다음 장면에서 이 그릇들이 비어 갑니다.', bowlHover: '눌러서 밥을 담아 보세요 (일러스트)',
      jar: '쌀독', jarEmpty: '쌀독이 비었습니다', jarEmptyT: '아홉, 열. 열하나는 없었다.', dawn: '새벽', dawnT: '오빠가 돌아왔다. 신발에 흙이 잔뜩 묻어 있었다.',
      july: '{y}년 7월', julyDone: '일흔여섯 번의 7월', julyDoneT: '지금도 7월이면 밥을 한 그릇 더 풉니다.', brotherLight: '오빠가 돌아오는 길', brotherLightT: '기억하는 사람들의 빛이 모여 한 사람의 얼굴이 되었습니다.', label: '기록',
    },
  },
  en: {
    titles: { prologue: 'A grain', work: 'The work', life: 'The table', hunger: 'Rice jar', demand: 'Rice', street: 'Night', spread: 'Spreading', erased: 'Low voices', boundary: '1950', mine: 'One more bowl', truth: 'July', share: 'Rice balls', light: 'Light', records: "Records", archive: 'Archive' },
    heads: { prologue: ['One more bowl'], life: ['A table for ten'], hunger: ['Nine, ten'], demand: ['Going to ask for rice'], street: ['A night without the lamp'], spread: ['“The Daegu thing”'], erased: ['Lowered voices'], boundary: ['Have supper ready'], mine: ['The evening he did not return'], truth: ['A bowl of rice in July', '127'], share: ['Rice that keeps us alive'], light: ['Just one grain’s worth'] },
    chap: {},
    p0: (touch) => `<p class="kicker">A-002 · Jin Siyoung · Kim Dongsun, Bitssal</p><h1>Bitssal</h1><p class="lead">The story held in a single grain of rice<br>What Suni, now ninety, lived through in Daegu</p><p class="hint">${touch ? 'Scroll down slowly. The story begins.' : 'Move your cursor to the grain in the dark and click it. The story begins.'}</p>`,
    part1: "PART 1 · Suni’s story",
    part2: "<p class=\"kicker\">PART 2 · The work and the records</p><h2>Where the story began</h2><p>This is where Suni’s story ends. Now we look at the glass sculpture Bitssal that the story flowed from, and the real records behind it.</p>",
    recIntro: "<p class=\"kicker\">Records of the time</p><h2>The facts behind the story</h2><p>Suni’s story was built on the records below, from the findings of the Truth and Reconciliation Commission.</p>",
    recNote: "Suni and her family are fictional; the years 1946 and 1950 are joined through one family’s story. This link is not generalized to every victim.",
    bTitle: "<h2 class=\"big\">Four years later,<br>summer 1950</h2>",
    work0: "<p class=\"kicker\">The work: Bitssal</p><h2>Light held on glass</h2><p>From the wide table, through the narrow passage, down to the bowl at the bottom, images of rice and light flow over the glass sculpture. Browse the photos to see its four parts.</p>",
    workTilt: 'The more you tilt your phone, the faster the grains run down the glass passage. Hold it level and they flow slowly.',
    workItems: [['01 · Table', 'The wide top. Where grains gather to become one person’s day.'], ['02 · Passage', 'The narrowing glass neck. A time when lives are pushed into a narrow path.'], ['03 · Darkness', 'The deep body that continues downward.'], ['04 · Bowl', 'The round bowl at the bottom. Where the light that remains gathers.']],
    workVid: ['Artwork video', 'Jin Siyoung · Kim Dongsun, Bitssal, 2026, dimensions variable, single-channel video projection on glass object'],
    ia: {
      life: (m) => `${m ? '<p class="try"><b>Tilt your phone in any direction.</b> Rice pours from above into the bowl on that side.</p>' : ''}<p><b>Press and hold a bowl</b> to fill it. Set the table for ten.</p><p class="legend share">Bowls served <b class="bowl-n">0</b> / 10</p><p class="note">The table is an illustration to aid understanding.</p>`,
      hunger: (m) => `<p class="try">${m ? '<b>Shake your phone hard</b> to shake out the rice jar.' : '<b>Click the rice jar</b> to shake it out.'} Each time, less rice comes out.</p><p>As you scroll, the bowls empty one by one. <b>Press and hold</b> to hold on for a moment.</p><p class="legend share">Rice from the jar <b class="jar-n">0</b> grains</p>`,
      demand: (m, touch) => `${m ? '<p class="try">Stand up and <b>slowly turn a full circle</b> where you are. People gather from every side. <b>Tilt</b> your phone and they walk that way.</p>' : ''}<p>${touch ? '<b>Each time you tap</b>, more people gather.' : '<b>Each click</b> gathers more people, and they walk toward your cursor.'}</p><button class="act-btn add-voice">Add a grain beside my brother</button><p class="legend share">Gathered <b class="crowd-n">1,000</b> people · one grain = 10 people · grains added <b class="voice-n">0</b></p>`,
      street: (m) => `<p class="chap">A night of waiting</p><p>Like Mother, wait without lighting the lamp.</p><p class="try">${m ? '<b>Hold your phone still, or lay it face down.</b> Stars come out, the night passes, and dawn comes.' : '<b>Keep your mouse still</b> and wait. Stars come out and dawn comes.'}</p><p class="legend share">Waiting <b class="wait-n">0</b>%</p>`,
      erased: (m, touch) => `<p class="try">${touch ? '<b>Rub the faded document with your finger</b>' : '<b>Rub the faded document with your cursor</b>'} to bring my brother’s record back.</p>${m ? '<button class="act-btn mic-btn" data-on="Blow and the dust clears">Blow the dust away (microphone)</button>' : ''}`,
      truth: () => '<p><b>Each tap</b> sets down one July bowl. <b>Press and hold</b> to keep setting them down, year after year.</p><p class="legend share">Bowls set <b class="july-n">0</b> · up to July <span class="july-y">1950</span></p>',
      share: (m) => `${m ? '<p class="try"><b>Turn your phone slowly like a steering wheel</b> and the ring of rice balls turns with it, passing them along.</p>' : ''}<p><b>Drag the ring to turn it</b>, or click a rice ball to pass it to the next person.</p><p class="legend share">Rice balls shared <b class="share-n">0</b></p>`,
      light: () => '<p class="try"><b>Tap</b> anywhere in the dark to light a small lamp. <b>Raise your phone toward the sky</b> and the lights rise higher. When ten lights gather, the road my brother comes home on appears.</p><p class="legend share">Lights lit <b class="lamp-n">0</b></p>',
      mine: (m, touch) => `<p class="chap">Darkness without a floor</p><p>The more you scroll, the deeper you go. There is no action in which the viewer drops anything.</p><p class="try">${touch ? 'In the dark, <b>wherever you tap lights up like a flashlight</b>.' : 'In the dark, <b>your cursor becomes a flashlight</b>.'}</p>`,
    },
    mia: {
      light: (tail) => '<p class="try"><b>Tap the back</b> of your phone to light a small lamp in the dark. <b>Raise your phone toward the sky</b> and the lights rise higher. When ten lights gather, the road my brother comes home on appears.</p>' + tail,
      life: (tail) => `<p class="try">Hold your phone <b>like a rice paddle</b>: <b>dip it forward, then lift it up</b> to scoop. Rice from the pot goes into a bowl.</p><p>You can also <b>tap the pot</b> in the middle to scoop. Set the table for ten.</p>${tail}`,
      erased: (btn) => `<p class="try"><b>Blow gently</b> on the dusty document. As the dust lifts, an old document appears. You can also <b>rub it with your finger</b>.</p>${btn}<p class="note">The document is an illustration to aid understanding.</p>`,
    },
    mob: { geo: 'See the distance from where I am to Daegu', geoNote: 'Your location is used only to calculate the distance and is not stored or sent.', mic: 'Blow to lift a light (microphone)', ar: 'Leave a light in my space with the camera', arNote: 'The camera image is shown only on this screen and is not stored or sent.', bow: 'Lay your phone face down for a moment of silence. The sound will fade.' },
    rec: {
      hunger: ['Summer 1946', 'Rice was taken under the US Military Government’s Rice Collection Order. As Koreans returned from abroad and cholera (May) and floods (June) struck, hunger deepened.'],
      demand: ['October 1, 1946', 'In the morning, over 1,000 citizens demanded rice in front of Daegu City Hall. The workers’ demonstration at Daegu Station grew to 15,000.'],
      street: ['October 1–2', 'On the evening of the 1st, police opened fire in front of Daegu Station and two railway union members died. On the afternoon of the 2nd there was firing again; 17 to 18 civilians and 4 police officers died. The US military declared martial law at 5 p.m. that day.', 'This exhibition does not reenact those moments. The map is a simplified sketch; click a place to open a short record.'],
      spread: ['Autumn 1946', 'Starting in Dalseong County, it spread to 19 counties of North Gyeongsang, and by mid-December to 73 cities and counties nationwide.', 'Click a region name to jump to that day.'],
      erased: ['After the uprising', 'People involved were killed on the spot or arrested, and residents with no connection were also killed. On March 30, 2010, the Truth and Reconciliation Commission estimated about 60 civilian deaths from investigating only some areas.'],
      mine: ['July–August 1950, Gyeongsan Cobalt Mine', 'Members of the National Guidance Alliance, people under surveillance and Daegu Prison inmates were killed without lawful procedure. The perpetrators were the Gyeongsan and Cheongdo police, the Gyeongbuk District CIC detachments and the ROK Army 22nd Military Police Unit. The Commission estimated over 1,800 victims (bereaved families estimate over 3,500); 127 have been identified.', 'Faint dots are estimates; bright dots are identified people. The two numbers are different measures.'],
      truth: ['1993–2009', 'Local media reported in 1993; the bereaved families’ association formed in 2000; in 2001 the sealed mine entrance was opened and 40 remains recovered; official excavation began in 2007; the truth was established on November 17, 2009. Not all remains have been recovered even now.'],
    },
    choice: ['<p class="warn">The next chapter deals with the mass killing of civilians.</p><p>Without photos or graphic scenes, it is told from where the waiting family stood.</p>', 'In July–August 1950, at the Gyeongsan Cobalt Mine in North Gyeongsang and elsewhere, members of the National Guidance Alliance, people under surveillance and Daegu Prison inmates were collectively killed without lawful procedure. The Truth and Reconciliation Commission established the truth on November 17, 2009.'],
    mineEnd: '<p class="center">Even the names not yet confirmed<br>cannot be left outside memory.</p><p class="note center">Exhibition text</p>',
    quote: '<blockquote>The rice demanded in Daegu in order to live became, in Gwangju, food shared to keep one another alive.</blockquote><p class="note">From the working notes of Jin Siyoung · Kim Dongsun, Bitssal</p>',
    end: '<p class="center big-quote">LIFE remains in LIGHT.</p><p class="note center">A life buried in darkness becomes a named grain again in the light of those who remember — from the Bitssal installation plan</p>',
    vids: { acc: ['Accumulation and scarcity of rice', 'Artwork video — accumulation and scarcity of rice. A scene from the artwork, not archival footage of the time.'], dark: ['Circular view and darkness', 'Artwork video — circular view and darkness. A symbolic scene from the artwork, not the actual site.'], light: ['Diffusion of particles and light', 'Artwork video — diffusion of particles and light'] },
    ui: {
      clock: [["October 1", "Morning"], ["October 1", "Afternoon"], ["October 1", "Evening"], ["October 1", "Night"], ["October 2", "Before dawn"]], year: "1946",
      family: ['Father', 'Mother', 'Eldest brother', 'Suni', 'Youngest', 'Grandmother', 'Uncle', 'Aunt', 'Older cousin', 'Little cousin'],
      bowlOf: '{n}’s bowl', bowlMore: 'Click once more to fill it.', bowlFull: 'The bowl is full.', bowlsDone: 'The table for ten is set', bowlsDoneT: 'In the next scene, these bowls begin to empty.', bowlHover: 'Click to serve rice (illustration)',
      jar: 'Rice jar', jarEmpty: 'The rice jar is empty', jarEmptyT: 'Nine, ten. There was no eleven.', dawn: 'Dawn', dawnT: 'My brother came home, his shoes caked with mud.',
      july: 'July {y}', julyDone: 'Seventy-six Julys', julyDoneT: 'Even now, every July, one extra bowl is served.', brotherLight: 'The way my brother comes home', brotherLightT: 'The lights of those who remember gathered into one person’s face.', label: 'Record',
    },
  },
  zh: {
    titles: { prologue: '一粒', work: '作品', life: '饭桌', hunger: '米缸', demand: '米', street: '夜', spread: '蔓延', erased: '低声', boundary: '1950', mine: '多盛一碗', truth: '七月', share: '饭团', light: '光', records: "记录", archive: '档案' },
    heads: { prologue: ['多盛一碗'], life: ['十口人的饭桌'], hunger: ['九、十'], demand: ['去要米'], street: ['没点灯的夜'], spread: ['“大邱的事”'], erased: ['压低的声音'], boundary: ['把晚饭做好'], mine: ['没有回来的傍晚'], truth: ['七月的一碗饭', '127人'], share: ['让彼此活下去的饭'], light: ['只要一粒米那么多'] },
    chap: {},
    p0: (touch) => `<p class="kicker">A-002 · Jin Siyoung · Kim Dongsun《光之米》</p><h1>光之米</h1><p class="lead">一粒米里藏着的故事<br>九十岁的顺伊在大邱经历的事</p><p class="hint">${touch ? '请慢慢向下滑动，故事就开始了。' : '把光标移到黑暗中的米粒上并点击，故事就开始了。'}</p>`,
    part1: "PART 1 · 顺伊的故事",
    part2: "<p class=\"kicker\">PART 2 · 作品与记录</p><h2>故事开始的地方</h2><p>顺伊的故事到这里结束。接下来，我们来看故事流出的玻璃雕塑《光之米》，以及故事背后的真实记录。</p>",
    recIntro: "<p class=\"kicker\">当时的记录</p><h2>故事背后的事实</h2><p>顺伊的故事建立在以下记录之上，出处为真实·和解委员会的调查结果。</p>",
    recNote: "顺伊和她的家人是虚构人物，通过一个家庭的故事把1946年与1950年连在一起。本展不把这种联系推及所有遇难者。",
    bTitle: "<h2 class=\"big\">四年后，<br>1950年夏</h2>",
    work0: "<p class=\"kicker\">作品《光之米》</p><h2>凝结在玻璃上的光</h2><p>从宽阔的饭桌，穿过狭窄的通道，直到底部的碗，米与光的影像在玻璃雕塑上流动。翻看照片，看一看作品的四个部分。</p>",
    workTilt: '手机倾斜得越厉害，米粒就越快地流下玻璃通道；端平时，就会慢慢流动。',
    workItems: [['01 · 饭桌', '宽阔的上部。米粒聚集，成为一个人的一天。'], ['02 · 通道', '逐渐变窄的玻璃颈部。生活被逼进狭窄道路的时间。'], ['03 · 黑暗', '向下延伸的深深的主体。'], ['04 · 碗', '底部圆圆的碗。留下的光汇聚的地方。']],
    workVid: ['作品影像', 'Jin Siyoung · Kim Dongsun，《光之米》，2026，尺寸可变，玻璃物件上的单频道影像投影'],
    ia: {
      life: (m) => `${m ? '<p class="try">把手机<b>朝任意方向倾斜</b>。米会从上方倾泻，装满那一侧的碗。</p>' : ''}<p><b>按住碗</b>就能盛饭。为十口人摆好饭桌吧。</p><p class="legend share">已盛的碗 <b class="bowl-n">0</b> / 10</p><p class="note">饭桌是帮助理解的插图。</p>`,
      hunger: (m) => `<p class="try">${m ? '<b>用力摇晃手机</b>，抖一抖米缸。' : '<b>点击米缸</b>抖一抖。'}越抖，倒出的米越少。</p><p>向下滚动，碗会一个个变空。<b>长按屏幕</b>可以暂时留住。</p><p class="legend share">从米缸倒出的米 <b class="jar-n">0</b> 粒</p>`,
      demand: (m, touch) => `${m ? '<p class="try">站起来，<b>在原地慢慢转一圈</b>。人们从四面八方聚过来。<b>倾斜</b>手机，他们就朝那边走。</p>' : ''}<p>${touch ? '<b>每点一下</b>，就有更多人聚过来。' : '<b>每点一下</b>，就有更多人聚过来，并朝光标走去。'}</p><button class="act-btn add-voice">在哥哥身边添一粒米</button><p class="legend share">聚集 <b class="crowd-n">1,000</b> 人 · 一粒米 = 10 人 · 添上的米 <b class="voice-n">0</b></p>`,
      street: (m) => `<p class="chap">等待的夜</p><p>像母亲那样，不点灯，静静等待。</p><p class="try">${m ? '<b>把手机拿稳不动，或把它朝下放着。</b>星星出来，夜过去，黎明到来。' : '<b>不要移动鼠标</b>，等一等。星星出来，黎明到来。'}</p><p class="legend share">等待 <b class="wait-n">0</b>%</p>`,
      erased: (m, touch) => `<p class="try">${touch ? '<b>用手指擦拭</b>模糊的文件，' : '<b>用光标擦拭</b>模糊的文件，'}让哥哥的记录重新显现。</p>${m ? '<button class="act-btn mic-btn" data-on="吹一口气，灰尘就会散去">吹去灰尘（麦克风）</button>' : ''}`,
      truth: () => '<p><b>每点一下</b>，放下一碗七月的饭。<b>长按</b>就会一年接一年地放下去。</p><p class="legend share">已放的碗 <b class="july-n">0</b> · 到 <span class="july-y">1950</span> 年7月</p>',
      share: (m) => `${m ? '<p class="try">把手机<b>像方向盘一样慢慢转动</b>，饭团圈会一起转，传给身边的人。</p>' : ''}<p><b>拖动饭团圈转动它</b>，或点击饭团递给身边的人。</p><p class="legend share">分出的饭团 <b class="share-n">0</b> 个</p>`,
      light: () => '<p class="try">在黑暗中任意处<b>点击</b>，点亮小小的光。把手机<b>举向天空</b>，光会升得更高。十盏光聚齐时，就能看见哥哥回家的路。</p><p class="legend share">点亮的光 <b class="lamp-n">0</b></p>',
      mine: (m, touch) => `<p class="chap">没有底的黑暗</p><p>越往下滚动，就走得越深。这里没有让观众丢下任何东西的操作。</p><p class="try">${touch ? '在黑暗中，<b>你点的地方会像手电筒一样亮起</b>。' : '在黑暗中，<b>光标会变成手电筒</b>。'}</p>`,
    },
    mia: {
      light: (tail) => '<p class="try">轻轻<b>敲击手机背面</b>，在黑暗中点亮小小的光。把手机<b>举向天空</b>，光会升得更高。十盏光聚齐时，就能看见哥哥回家的路。</p>' + tail,
      life: (tail) => `<p class="try">把手机<b>像饭勺一样</b>握住，<b>往前一倾再抬起来</b>，把饭舀出来。锅里舀起的饭会盛进碗里。</p><p><b>点一下中间的锅</b>也可以盛饭。为十口人摆好饭吧。</p>${tail}`,
      erased: (btn) => `<p class="try">对着积满灰尘的文件<b>轻轻吹一口气</b>。灰尘散开，一份旧文件会显现出来。也可以<b>用手指擦一擦</b>。</p>${btn}<p class="note">文件是帮助理解的插图。</p>`,
    },
    mob: { geo: '查看我所在的位置到大邱的距离', geoNote: '位置仅用于计算距离，不会被保存或发送。', mic: '吹一口气让光升起（麦克风）', ar: '用相机在我的空间留下光', arNote: '相机画面只显示在此屏幕上，不会被保存或发送。', bow: '把手机朝下放一会儿，默哀片刻。声音会渐渐减弱。' },
    rec: {
      hunger: ['1946年夏', '美军政厅以《米谷收集令》征收大米。归国同胞增多，又逢5月霍乱、6月水灾，饥饿愈发严重。'],
      demand: ['1946年10月1日', '上午，1000多名市民在大邱府厅前要求大米。大邱站前的工人示威队伍扩大到1万5千人。'],
      street: ['10月1日~2日', '1日傍晚，警察在大邱站前开枪，两名铁路工会成员死亡。2日下午再次开枪，平民17~18人和警察4人死亡。美军于当天下午5点宣布戒严。', '本展不重现那些时刻。地图是简图，点击地点可打开简短记录。'],
      spread: ['1946年秋', '从达城郡开始，蔓延到庆尚北道19个郡，到12月中旬扩散至全国73个市郡。', '点击地区名称可跳转到当天。'],
      erased: ['抗争之后', '相关人员当场遇害或被捕，无关的居民也成了牺牲者。2010年3月30日，真实·和解委员会仅调查部分地区，就推算约60名平民遇害。'],
      mine: ['1950年7~8月，庆山钴矿', '国民保导联盟成员、监视对象、大邱刑务所在押人员等未经合法程序遇害。加害者为庆山·清道警察、庆北地区CIC派遣队、国军第22宪兵队。委员会推算遇难者超过1,800人（遗属会推算超过3,500人），已确认身份者127人。', '暗淡的点是推算数，明亮的点是已确认身份的人。两个数字是不同的指标。'],
      truth: ['1993~2009年', '1993年地方媒体报道，2000年遗属会成立，2001年打开矿井入口并收殓40具遗骸，2007年开始正式发掘，2009年11月17日作出真相查明决定。至今仍未收殓全部遗骸。'],
    },
    choice: ['<p class="warn">下一章涉及平民集体遇害。</p><p>不使用照片或残酷场面，从等待的家人的位置讲述。</p>', '1950年7~8月，在庆尚北道庆山钴矿等地，国民保导联盟成员、监视对象、大邱刑务所在押人员等未经合法程序遭到集体杀害。真相与和解委员会于2009年11月17日作出真相查明决定。'],
    mineEnd: '<p class="center">连尚未确认的名字，<br>也不能被放在记忆之外。</p><p class="note center">展览文案</p>',
    quote: '<blockquote>在大邱为了活下去而要求的米，在光州成了为了让彼此活下去而分享的食物。</blockquote><p class="note">摘自 Jin Siyoung · Kim Dongsun《光之米》创作笔记</p>',
    end: '<p class="center big-quote">LIFE remains in LIGHT.</p><p class="note center">埋在黑暗中的生命，在记住它的人们的光里，重新成为一粒有名字的米 — 摘自《光之米》装置计划</p>',
    vids: { acc: ['米的积累与短缺', '作品影像 — 米的积累与短缺。这是作品中的场景，并非当时的记录影像。'], dark: ['环形视角与黑暗', '作品影像 — 环形视角与黑暗。这是作品中的象征性场景，并非真实地点。'], light: ['粒子的扩散与光', '作品影像 — 粒子的扩散与光'] },
    ui: {
      clock: [["10月1日", "早晨"], ["10月1日", "白天"], ["10月1日", "傍晚"], ["10月1日", "夜里"], ["10月2日", "黎明前"]], year: "1946年",
      family: ['父亲', '母亲', '大哥', '顺伊', '小弟', '奶奶', '叔叔', '婶婶', '堂哥', '堂妹'],
      bowlOf: '{n}的碗', bowlMore: '再点一次就盛满了。', bowlFull: '这一碗盛满了。', bowlsDone: '十口人的饭桌摆好了', bowlsDoneT: '在下一个场景里，这些碗将渐渐变空。', bowlHover: '点击盛饭（插图）',
      jar: '米缸', jarEmpty: '米缸空了', jarEmptyT: '九、十。没有第十一粒。', dawn: '黎明', dawnT: '哥哥回来了，鞋上沾满了泥。',
      july: '{y}年7月', julyDone: '七十六个七月', julyDoneT: '如今每到七月，仍会多盛一碗饭。', brotherLight: '哥哥回家的路', brotherLightT: '记住的人们的光聚在一起，成了一个人的脸。', label: '记录',
    },
  },
  ja: {
    titles: { prologue: 'ひと粒', work: '作品', life: '食卓', hunger: '米びつ', demand: '米', street: '夜', spread: '広がり', erased: 'ひそめた声', boundary: '1950', mine: 'もう一杯', truth: '七月', share: 'おにぎり', light: '光', records: "記録", archive: 'アーカイブ' },
    heads: { prologue: ['もう一杯'], life: ['十人の食卓'], hunger: ['九つ、十'], demand: ['米をくれと言いに行く'], street: ['灯りをつけない夜'], spread: ['「大邱のこと」'], erased: ['ひそめた声'], boundary: ['夕飯、炊いといてくれ'], mine: ['帰らなかった夕方'], truth: ['七月のご飯一杯', '127人'], share: ['たがいを生かすご飯'], light: ['一粒ぶんだけ'] },
    chap: {},
    p0: (touch) => `<p class="kicker">A-002 · Jin Siyoung · Kim Dongsun《光の米》</p><h1>光の米</h1><p class="lead">ひと粒のお米にまつわる物語<br>九十歳のスニが大邱で経験したこと</p><p class="hint">${touch ? 'ゆっくり下へスクロールしてください。物語が始まります。' : '闇の中の米粒にカーソルを近づけて押してください。物語が始まります。'}</p>`,
    part1: "PART 1 · スニの物語",
    part2: "<p class=\"kicker\">PART 2 · 作品と記録</p><h2>物語がはじまった場所</h2><p>スニの物語はここまでです。ここからは、物語が流れ出たガラスの造形《光の米》と、物語の背後にある実際の記録を見ていきます。</p>",
    recIntro: "<p class=\"kicker\">当時の記録</p><h2>物語の背後にある事実</h2><p>スニの物語は、以下の記録をもとに作られました。出典は真実和解委員会の調査結果です。</p>",
    recNote: "スニとその家族は架空の人物で、ひとつの家族の物語として1946年と1950年をつなぎました。このつながりを、すべての犠牲者に一般化することはしません。",
    bTitle: "<h2 class=\"big\">4年後、<br>1950年の夏</h2>",
    work0: "<p class=\"kicker\">作品《光の米》</p><h2>ガラスに宿る光</h2><p>広い食卓から細い通路を抜けて底の器まで、米と光の映像がガラスの造形の上を流れます。写真をめくって、四つの部分を見てみましょう。</p>",
    workTilt: 'スマホを傾けるほど、米粒がガラスの通路を速く流れ落ちます。まっすぐ持つと、ゆっくり流れます。',
    workItems: [['01 · 食卓', '広い上部。米粒が集まって、ひとりの一日になる場所。'], ['02 · 通路', '細くなっていくガラスの首。暮らしが狭い道へと追いやられる時間。'], ['03 · 闇', '下へと続く深い胴体。'], ['04 · 器', '底の丸い器。残された光がたまる場所。']],
    workVid: ['作品映像', 'Jin Siyoung · Kim Dongsun《光の米》2026、サイズ可変、ガラスオブジェへのシングルチャンネル映像プロジェクション'],
    ia: {
      life: (m) => `${m ? '<p class="try">スマホを<b>好きな方向に傾けて</b>みてください。上からお米が注がれ、その側の茶碗が満たされます。</p>' : ''}<p><b>茶碗を押し続けると</b>ご飯がよそわれます。十人の食卓を整えてみてください。</p><p class="legend share">よそった茶碗 <b class="bowl-n">0</b> / 10</p><p class="note">食卓は理解を助けるためのイラストです。</p>`,
      hunger: (m) => `<p class="try">${m ? '<b>スマホを強く振って</b>米びつをはたいてみてください。' : '<b>米びつをクリックして</b>はたいてみてください。'}はたくほど、出てくるお米は減っていきます。</p><p>スクロールすると、茶碗がひとつずつ空になります。<b>長押し</b>すると、しばらく引き止められます。</p><p class="legend share">米びつから出たお米 <b class="jar-n">0</b>粒</p>`,
      demand: (m, touch) => `${m ? '<p class="try">立ち上がって、<b>その場でゆっくり一回り</b>してみてください。四方から人が集まってきます。<b>傾けると</b>その方向へ歩いていきます。</p>' : ''}<p>${touch ? '<b>画面を押すたびに</b>人が集まってきます。' : '<b>クリックするたびに</b>人が集まり、カーソルの方へ歩いていきます。'}</p><button class="act-btn add-voice">兄のそばに一粒添える</button><p class="legend share">集まった人 <b class="crowd-n">1,000</b>人 · 一粒 = 10人 · 添えたお米 <b class="voice-n">0</b></p>`,
      street: (m) => `<p class="chap">待つ夜</p><p>母のように、灯りをつけずに待ってみます。</p><p class="try">${m ? '<b>スマホを動かさずに持つか、伏せて置くと</b>星が出て、夜が明けていきます。' : '<b>マウスを動かさずに</b>待ってみてください。星が出て、夜が明けます。'}</p><p class="legend share">待つ時間 <b class="wait-n">0</b>%</p>`,
      erased: (m, touch) => `<p class="try">${touch ? 'かすれた文書を<b>指でこすって</b>' : 'かすれた文書を<b>カーソルでこすって</b>'}、兄の記録をよみがえらせてください。</p>${m ? '<button class="act-btn mic-btn" data-on="息を吹くとほこりが晴れます">息でほこりを払う（マイク）</button>' : ''}`,
      truth: () => '<p><b>押すたびに</b>七月のご飯を一杯。<b>長押しすると</b>一年ずつ続けて置かれます。</p><p class="legend share">置いた茶碗 <b class="july-n">0</b> · <span class="july-y">1950</span>年7月まで</p>',
      share: (m) => `${m ? '<p class="try">スマホを<b>ハンドルのようにゆっくり回すと</b>、おにぎりの輪が一緒に回り、隣の人へ手渡されます。</p>' : ''}<p>おにぎりの輪を<b>ドラッグして回すか</b>、おにぎりを押して隣の人へ渡してみてください。</p><p class="legend share">分けたおにぎり <b class="share-n">0</b>個</p>`,
      light: () => '<p class="try">暗闇のどこでも<b>押して</b>小さな光をともしてください。スマホを<b>空へ持ち上げると</b>光がもっと高く昇ります。光が十集まると、兄が帰ってくる道が見えてきます。</p><p class="legend share">ともった光 <b class="lamp-n">0</b></p>',
      mine: (m, touch) => `<p class="chap">底のない闇</p><p>スクロールするほど深く降りていきます。観覧者が何かを落とすような操作はありません。</p><p class="try">${touch ? '闇の中では、<b>タップした場所が懐中電灯</b>のように明るくなります。' : '闇の中では、<b>カーソルが懐中電灯</b>になります。'}</p>`,
    },
    mia: {
      light: (tail) => '<p class="try">スマホの<b>背面をトントン</b>と叩いて、暗闇に小さな光をともしてください。スマホを<b>空へ持ち上げると</b>光がもっと高く昇ります。光が十集まると、兄が帰ってくる道が見えてきます。</p>' + tail,
      life: (tail) => `<p class="try">スマホを<b>しゃもじのように</b>持ち、<b>前に傾けてからすくい上げて</b>みてください。お釜からすくったご飯が茶碗によそわれます。</p><p>真ん中の<b>お釜を押して</b>もよそえます。十人分のご飯を並べてみましょう。</p>${tail}`,
      erased: (btn) => `<p class="try">ほこりをかぶった書類に<b>そっと息を吹きかけて</b>みてください。ほこりが払われ、古い書類が現れます。<b>指でこすって</b>もかまいません。</p>${btn}<p class="note">書類は理解を助けるためのイラストです。</p>`,
    },
    mob: { geo: '今いる場所から大邱までの距離を見る', geoNote: '位置は距離の計算にだけ使い、保存・送信しません。', mic: '息を吹いて光を浮かべる（マイク）', ar: 'カメラで自分の空間に光を残す', arNote: 'カメラ映像はこの画面にだけ表示され、保存・送信されません。', bow: 'しばらくスマホを伏せて、黙祷してみてください。音が静まります。' },
    rec: {
      hunger: ['1946年夏', '米軍政の「米穀収集令」で米が取り立てられた。帰国同胞が増え、5月のコレラと6月の水害が重なって、飢えが深まった。'],
      demand: ['1946年10月1日', '午前、大邱府庁前で市民1,000人余りが米を求めた。大邱駅前の労働者のデモは1万5千人にまで膨らんだ。'],
      street: ['10月1日〜2日', '1日夕方、大邱駅前で警察が発砲し、鉄道労組員2人が亡くなった。2日午後にも発砲があり、民間人17〜18人と警察官4人が亡くなった。米軍はその日の午後5時に戒厳令を宣布した。', 'この展示はその瞬間を再現しません。地図は略図で、場所を押すと短い記録が開きます。'],
      spread: ['1946年秋', '達城郡から始まり、慶尚北道の19郡へ、12月中旬までに全国73の市郡へ広がった。', '地域名を押すとその日へ移動します。'],
      erased: ['抗争のあと', '関係者はその場で殺されたり検挙されたりし、関係のない住民も犠牲になった。2010年3月30日、真実和解委員会は一部の地域の調査だけで民間人約60人の犠牲を推計した。'],
      mine: ['1950年7〜8月、慶山コバルト鉱山', '国民保導連盟員・要視察者・大邱刑務所の在監者らが、適法な手続きなしに犠牲になった。加害主体は慶山・清道の警察、慶北地区CIC派遣隊、国軍第22憲兵隊。委員会は1,800人以上と推定し（遺族会の推定は3,500人以上）、身元が確認されたのは127人。', 'かすかな点は推定値、明るい点は身元が確認された人です。二つの数字は別の指標です。'],
      truth: ['1993〜2009年', '1993年に地元メディアが報道、2000年に遺族会結成、2001年に坑道入口を開いて遺骨40体を収拾、2007年に公式発掘、2009年11月17日に真実究明決定。今もすべての遺骨は収拾されていない。'],
    },
    choice: ['<p class="warn">次の章は、民間人の集団犠牲を扱います。</p><p>写真や残酷な場面は使わず、待つ家族の場所から伝えます。</p>', '1950年7〜8月、慶尚北道の慶山コバルト鉱山などで、国民保導連盟員・要視察者・大邱刑務所の在監者らが、適法な手続きなしに集団で犠牲になりました。真実和解委員会は2009年11月17日、真実究明を決定しました。'],
    mineEnd: '<p class="center">確認されていない名前まで、<br>記憶の外に置いておくことはできません。</p><p class="note center">展示文</p>',
    quote: '<blockquote>大邱で生きるために求めた米は、光州でたがいを生かすために分け合う食べ物になった。</blockquote><p class="note">Jin Siyoung · Kim Dongsun《光の米》制作ノートより</p>',
    end: '<p class="center big-quote">LIFE remains in LIGHT.</p><p class="note center">闇に埋もれた命は、記憶する人々の光の中で、ふたたびひと粒の名前になる — 《光の米》設置計画より</p>',
    vids: { acc: ['米の蓄積と不足', '作品映像 — 米の蓄積と不足。作品の一場面であり、当時の記録映像ではありません。'], dark: ['円形の視点と闇', '作品映像 — 円形の視点と闇。実際の場所ではなく、作品の象徴的な場面です。'], light: ['粒子の拡散と光', '作品映像 — 粒子の拡散と光'] },
    ui: {
      clock: [["10月1日", "朝"], ["10月1日", "昼"], ["10月1日", "夕方"], ["10月1日", "夜"], ["10月2日", "夜明け前"]], year: "1946年",
      family: ['父', '母', '長兄', 'スニ', '末っ子', '祖母', '叔父', '叔母', '従兄', '従妹'],
      bowlOf: '{n}の茶碗', bowlMore: 'もう一度押すといっぱいになります。', bowlFull: '一杯よそいました。', bowlsDone: '十人の食卓が整いました', bowlsDoneT: '次の場面で、この茶碗が空になっていきます。', bowlHover: '押してご飯をよそう（イラスト）',
      jar: '米びつ', jarEmpty: '米びつが空になりました', jarEmptyT: '九つ、十。十一はなかった。', dawn: '夜明け', dawnT: '兄が帰ってきた。靴は泥だらけだった。',
      july: '{y}年7月', julyDone: '七十六回の七月', julyDoneT: '今も七月になると、ご飯をもう一杯よそいます。', brotherLight: '兄が帰ってくる道', brotherLightT: '記憶する人々の光が集まって、ひとりの顔になりました。', label: '記録',
    },
  },
};

// 장면 목록 만들기
export function buildScenes({ lang, IS_MOBILE: M, TOUCH, PH, VD, photo, vid, SRC1, SRC2 }) {
  const L = T[lang] || T.ko, SY = STORY[lang] || STORY.ko;
  const story = (id, k, at) => { const s = SY[id][k]; const chap = (T.ko.chap[id] ? `${T.ko.chap[id]} · ` : '') + (L.titles[id] || ''); return { at, kind: 'story', nk: SY[id].length > 1 ? `${id}_${k + 1}` : id, chap: id === 'prologue' ? '' : chap, head: L.heads[id][k], who: s.who, html: s.html, face: FACES[id][k], first: id === 'prologue' }; };
  const rec = (id, at, src, tone) => { const r = L.rec[id]; return { at, kind: 'record', title: r[0], html: `<p>${r[1]}</p>${r[2] ? `<p class="quiet">${r[2]}</p>` : ''}`, src, tone }; };
  const mobIa = (id, html) => { // 휴대폰(앱): 밥 푸기 · 쌀독만 털기 · 문서 후 불기
    if (!M) return html;
    if (id === 'life') return L.mia.life((html.match(/<p class="legend[^]*$/) || [''])[0]);
    if (id === 'hunger') return html.replace(/<\/p><p>[^]*?<\/p><p class="legend/, '</p><p class="legend');
    if (id === 'light' && L.mia.light) return L.mia.light((html.match(/<p class="legend[^]*$/) || [''])[0]);
    if (id === 'erased') return L.mia.erased((html.match(/<button[^]*?<\/button>/) || [''])[0]);
    return html;
  };
  const ia = (id, at) => ({ at, play: true, html: mobIa(id, L.ia[id](M, TOUCH)) });
  // 장 여는 표지: 화면 가운데 번호·제목만 (다른 그림과 겹치지 않게 카드 흐름 안에 둠)
  const open = (id) => ({ at: 0, kind: 'open', num: T.ko.chap[id] || '', title: L.titles[id] || '' });
  const mobBtn = (cls, label, note) => (M ? `<button class="act-btn ${cls}">${label}</button>${note ? `<p class="note">${note}</p>` : ''}` : '');
  const V = (k, id, at) => ({ at, ...vid(id, L.vids[k][1], L.vids[k][0]) });
  // PART 1 — 순이의 이야기 (이야기와 조작만, 기록·사진·영상 없음)
  // PART 2 — 작품 《빛쌀》과 기록 (조형물·사진·영상·짧은 기록·아카이브)
  const SCENES = [
    { id: 'prologue', part: 1, h: 220, cards: [{ at: M ? 0.27 : 0.05, html: L.p0(TOUCH).replace('<h1>', `<p class="chap">${L.part1}</p><h1>`) }, story('prologue', 0, 0.42)] },
    { id: 'life', part: 1, h: 220, cards: [open('life'), story('life', 0, 0.05), ia('life', 0.5)] },
    { id: 'hunger', part: 1, h: 220, cards: [open('hunger'), story('hunger', 0, 0.05), ia('hunger', 0.5)] },
    { id: 'demand', part: 1, h: 220, cards: [open('demand'), story('demand', 0, 0.05), ia('demand', 0.5)] },
    { id: 'street', part: 1, h: 360, cards: [open('street'), story('street', 0, 0.04), ia('street', 0.76)] },
    { id: 'spread', part: 1, h: 200, cards: [open('spread'), story('spread', 0, 0.06), ...(M ? [{ at: 0.55, play: true, html: `${mobBtn('geo-btn', L.mob.geo)}<p class="geo-out"></p><p class="note">${L.mob.geoNote}</p>` }] : [])] },
    { id: 'erased', part: 1, h: 220, cards: [open('erased'), story('erased', 0, 0.05), ia('erased', 0.5)] },
    { id: 'boundary', part: 1, h: 240, cards: [open('boundary'), { at: 0.04, html: L.bTitle }, story('boundary', 0, 0.26), { at: 0.7, kind: 'choice', html: L.choice[0], summary: L.choice[1] }] },
    { id: 'mine', part: 1, h: 400, cards: [open('mine'), story('mine', 0, 0.05), ...(M ? [] : [{ at: 0.4, play: true, html: L.ia.mine(M, TOUCH) }]), { at: 0.86, html: L.mineEnd + (M ? `<p class="try center">${L.mob.bow}</p>` : '') }] },
    { id: 'truth', part: 1, h: 340, cards: [open('truth'), story('truth', 0, 0.04), ia('truth', 0.36), story('truth', 1, 0.64)] },
    // 'share'(1980 광주 주먹밥) 장은 뺌 — 2026-11-18 소유자 결정. 글·체험 문구는 파일에 남겨 둠
    { id: 'light', part: 1, h: 340, cards: [open('light'), story('light', 0, 0.04), { at: 0.3, play: true, html: mobIa('light', L.ia.light()) }, { at: 0.55, kind: 'input' }, { at: 0.86, html: L.end }] },
    { id: 'work', part: 2, h: 420, cards: [{ at: 0.03, html: L.part2 }, { at: 0.16, html: L.work0 }, ...(M ? [{ at: 0.2, play: true, html: `<p class="try">${L.workTilt}</p>` }] : []), { at: 0.3, kind: 'carousel', items: L.workItems.map(([t, d], k) => ({ id: PH[k], t, d })) }, { at: 0.52, ...vid(VD.main, L.workVid[1], L.workVid[0]) }, V('acc', VD.acc, 0.66), V('dark', VD.dark, 0.78), V('light', VD.light, 0.9)] },
    { id: 'records', part: 2, h: 420, cards: [{ at: 0.03, html: L.recIntro }, ...['hunger', 'demand', 'street', 'spread', 'erased', 'mine', 'truth'].map((k, i) => { const r = L.rec[k]; return { at: 0.14 + i * 0.11, kind: 'record', title: r[0], html: `<p>${r[1]}</p>`, src: ['mine', 'truth'].includes(k) ? SRC2 : SRC1 }; }), { at: 0.94, html: `<p class="note">${L.recNote}</p>` }] },
    { id: 'archive', part: 2, h: 270, cards: [{ at: 0.06, kind: 'archive' }] },
  ];
  SCENES.forEach((s) => { s.title = L.titles[s.id]; });
  return { SCENES, UI: L.ui, NOTE: SY.note, LABEL: SY.label, PARTS: [L.part1, (L.part2.match(/kicker">([^<]+)/) || [])[1] || 'PART 2'] };
}
