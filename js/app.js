// ARTMOS 앱 화면 — 시작 화면 → 소개 → 로그인 → 닉네임 → 탭(홈·플레이·컬렉트·마이)
// 전시 내용은 기존 ARTMOS 페이지(cell.html, bitssal.html)를 같은 주소에서 그대로 불러옵니다.
// 데이터는 기존 data.js(구글 시트 → 백업 JSON)를 그대로 씁니다. 개인 기록은 기기 안(localStorage)에만 저장합니다.
import { MORE, moreLangs, tl } from './i18n-more.js?v=1';
import { loadData, loadLocalData, esc, isClosed } from './data.js?v=41';
import { lang, LANGS } from './i18n.js?v=10';
import { hasRing } from './planets.js?v=4';
import { planetSrc, planetKey, onPlanet, planetBitmap, warm } from './planet-store.js?v=2';
import { videoHTML, mountVideos, playVideo, stopVideos } from './video.js?v=5';
import { IS_MOBILE, sensor } from './sensors.js?v=15';
import { createAppSky } from './app-sky.js?v=3';
import { createAppSheet } from './app-sheet.js?v=2';
import { createAppLanding } from './app-landing.js?v=5';
import { createMotionPreference } from './app-preferences.js?v=2';
import { createAppDiscover } from './app-discover.js?v=5';
import { createExhibitShare } from './app-share.js?v=2';
import { APP_COPY } from './app-copy.js?v=3';
import * as MB from './membership.js?v=22';
import * as SHOP from './app-shop.js?v=27';
import * as AU from './auth.js?v=20';
import { bizHTML } from './biz.js?v=4';
import { web, IN_SHELL } from './web-base.js?v=1';
import { loadLive, mergeClubs } from './live-content.js?v=2';
import { loadEarth, earthList, earthNow, earthById, earthCard, earthRow, earthDetail, toggleWant, wantList, ew, eloc } from './earth.js?v=6';
const motionQuery = createMotionPreference();
let nativeActive = true;

/* ---------- 문구 ---------- */
const T = moreLangs({
  en: { '마지막으로\n이 우주에서 불릴\n이름을 정해주세요': 'Last step:\nchoose the name\nthis universe will call you', '항해명': 'Voyager name', '이름은 이 기기에만 저장돼요.': 'Your name stays on this device.', '탑승하기': 'Board', '먼저 우주 둘러보기': 'Explore first', '다른 이름 뽑기': 'Draw another name', '이름 바꾸기': 'Rename', '탑승': 'boarded', '곳 착륙': ' planets landed', '최대 12자까지 입력 가능해요': 'Up to 12 characters', '전시': 'Exhibits', '플레이': 'Play', '리워드': 'Rewards', '마이': 'My', '일상은 작고,\n우주는 넓으니까': 'Days feel small,\nthe universe is vast', '잠시 고개를 들어 더 큰 것을 바라보는 시간': 'Look up for a moment at something bigger', '전시 하나가\n행성 하나가 되는 곳': 'Where every exhibition\nbecomes a planet', '매주 새로운 행성에 착륙해 보세요': 'Land on a new planet every week', '다음': 'Next', '건너뛰기': 'Skip', '매주 착륙하는\n온라인 인터랙티브 전시': 'An interactive exhibition\nyou land on every week', '생각과 마음의 폭을 넓히는 시간': 'Widen your thoughts and heart', '카카오로 시작하기': 'Continue with Kakao', 'Apple로 계속하기': 'Continue with Apple', '로그인 전 둘러보기': 'Look around first', '로그인은 곧 열려요. 지금은 둘러보기로 시작할게요.': 'Sign-in is coming soon. Let’s start by looking around.', '마지막으로\n닉네임을 정해주세요': 'Last step:\nchoose a nickname', '닉네임': 'Nickname', '최대 8자까지 입력 가능해요': 'Up to 8 characters', '닉네임은 이 기기에만 저장돼요.': 'Your nickname stays on this device.', '시작하기': 'Start', '입장하기': 'Enter', '이번 주 열린 행성': 'Planets open this week', '지금 상영 중': 'Now showing', '곧 착륙할 행성': 'Landing soon', '기획전': 'Group show', '단독전': 'Solo', '공개': 'Open', '예정': 'Soon', '남음': 'left', '일': 'd', '체험 방법': 'How to play', '휴대폰에서 더 많은 체험을 할 수 있어요.': 'More to try on your phone.', 'n주차, 함께 시작해요!': 'Week {n}, let’s go!', 'n주차': 'Wk {n}', '참여 안내': 'How it works', '3주 연속 착륙하면 <em>항해 리포트</em>가 열려요': 'Land 3 weeks in a row to unlock your <em>voyage report</em>', '이번 주 행성 3곳에 착륙하면\n항해 스탬프 완성!': 'Land on 3 planets this week\nto complete your stamps!', '행성 3곳에 착륙하면 완성돼요': 'Land on 3 planets to complete', '이번 주 스탬프 완성!': 'Stamps complete this week!', '스탬프와 기록은 이 기기에만 저장돼요.': 'Stamps and records stay on this device.', '매주 월요일에 새 주차가 시작돼요. 그 주에 전시에 한 번 이상 입장하면 그 주의 책이 채워져요.': 'A new week starts every Monday. Enter any exhibition that week to fill its book.', '내 프로필': 'My profile', '나의 기록': 'My records', '항해 리포트': 'Voyage report', '다녀온 행성': 'Planets visited', '머문 시간': 'Time spent', '최근 본 전시': 'Recently viewed', '아직 다녀온 행성이 없어요.': 'No planets visited yet.', '언어': 'Language', '체험 권한': 'Sensor access', '기울기·흔들기·마이크·카메라·위치는 전시 안에서 체험할 때만 쓰고, 기기 밖으로 저장하거나 보내지 않아요.': 'Tilt, shake, mic, camera and location are only used during the experience and never stored or sent.', '관람 기록 지우기': 'Clear history', '버전': 'Version', '닉네임을 바꿀까요?': 'Change nickname?', '우주인': 'Astronaut', '분': 'min', '시간': 'h', '착륙하는 중': 'Landing', '대기권 진입': 'Entering atmosphere', '착륙 완료': 'Landed', '신호가 약해요. 연결을 확인해 주세요.': 'Weak signal. Check your connection.', '다시 시도': 'Try again', '전시를 불러오지 못했어요.': 'Could not load exhibitions.', '기록을 지웠어요.': 'History cleared.' },
  zh: { '마지막으로\n이 우주에서 불릴\n이름을 정해주세요': '最后，\n请取一个\n在这片宇宙里的名字', '항해명': '航行名', '이름은 이 기기에만 저장돼요.': '名字只保存在本设备上。', '탑승하기': '登船', '먼저 우주 둘러보기': '先看看宇宙', '다른 이름 뽑기': '换一个名字', '이름 바꾸기': '改名', '탑승': '登船', '곳 착륙': ' 颗行星已登陆', '최대 12자까지 입력 가능해요': '最多 12 个字', '전시': '展览', '플레이': '互动', '리워드': '奖励', '마이': '我的', '일상은 작고,\n우주는 넓으니까': '日常很小，\n宇宙很大', '잠시 고개를 들어 더 큰 것을 바라보는 시간': '抬起头，看看更大的世界', '전시 하나가\n행성 하나가 되는 곳': '一个展览\n就是一颗行星', '매주 새로운 행성에 착륙해 보세요': '每周登陆一颗新行星', '다음': '下一步', '건너뛰기': '跳过', '매주 착륙하는\n온라인 인터랙티브 전시': '每周登陆的\n线上互动展览', '생각과 마음의 폭을 넓히는 시간': '拓宽思想与心灵', '카카오로 시작하기': '使用 Kakao 开始', 'Apple로 계속하기': '通过 Apple 继续', '로그인 전 둘러보기': '先逛逛', '로그인은 곧 열려요. 지금은 둘러보기로 시작할게요.': '登录功能即将开放，先随便看看吧。', '마지막으로\n닉네임을 정해주세요': '最后，\n请设置昵称', '닉네임': '昵称', '최대 8자까지 입력 가능해요': '最多 8 个字', '닉네임은 이 기기에만 저장돼요.': '昵称只保存在本设备上。', '시작하기': '开始', '입장하기': '进入', '이번 주 열린 행성': '本周开放的行星', '지금 상영 중': '正在展出', '곧 착륙할 행성': '即将登陆', '기획전': '策划展', '단독전': '个展', '공개': '开放', '예정': '即将', '남음': '后结束', '일': '天', '체험 방법': '体验方法', '휴대폰에서 더 많은 체험을 할 수 있어요.': '在手机上可以体验更多。', 'n주차, 함께 시작해요!': '第 {n} 周，一起开始吧！', 'n주차': '第{n}周', '참여 안내': '参与说明', '3주 연속 착륙하면 <em>항해 리포트</em>가 열려요': '连续 3 周登陆即可解锁<em>航行报告</em>', '이번 주 행성 3곳에 착륙하면\n항해 스탬프 완성!': '本周登陆 3 颗行星\n即可集齐印章！', '행성 3곳에 착륙하면 완성돼요': '登陆 3 颗行星即可完成', '이번 주 스탬프 완성!': '本周印章已集齐！', '스탬프와 기록은 이 기기에만 저장돼요.': '印章与记录只保存在本设备上。', '매주 월요일에 새 주차가 시작돼요. 그 주에 전시에 한 번 이상 입장하면 그 주의 책이 채워져요.': '每周一开始新的一周。当周进入任一展览，即可填满当周的书。', '내 프로필': '我的资料', '나의 기록': '我的记录', '항해 리포트': '航行报告', '다녀온 행성': '到访行星', '머문 시간': '停留时间', '최근 본 전시': '最近观看', '아직 다녀온 행성이 없어요.': '还没有到访的行星。', '언어': '语言', '체험 권한': '体验权限', '기울기·흔들기·마이크·카메라·위치는 전시 안에서 체험할 때만 쓰고, 기기 밖으로 저장하거나 보내지 않아요.': '倾斜、摇晃、麦克风、相机与位置仅在体验中使用，不会保存或发送。', '관람 기록 지우기': '清除记录', '버전': '版本', '닉네임을 바꿀까요?': '修改昵称？', '우주인': '宇航员', '분': '分钟', '시간': '小时', '착륙하는 중': '正在着陆', '대기권 진입': '进入大气层', '착륙 완료': '着陆完成', '신호가 약해요. 연결을 확인해 주세요.': '信号较弱，请检查网络。', '다시 시도': '重试', '전시를 불러오지 못했어요.': '无法加载展览。', '기록을 지웠어요.': '记录已清除。' },
  ja: { '마지막으로\n이 우주에서 불릴\n이름을 정해주세요': '最後に\nこの宇宙で呼ばれる\n名前を決めてください', '항해명': '航海名', '이름은 이 기기에만 저장돼요.': '名前はこの端末にのみ保存されます。', '탑승하기': '搭乗する', '먼저 우주 둘러보기': 'まず宇宙を見てみる', '다른 이름 뽑기': '別の名前をひく', '이름 바꾸기': '名前を変える', '탑승': '搭乗', '곳 착륙': 'つの惑星に着陸', '최대 12자까지 입력 가능해요': '12文字まで入力できます', '전시': '展示', '플레이': 'プレイ', '리워드': 'リワード', '마이': 'マイ', '일상은 작고,\n우주는 넓으니까': '日常は小さく、\n宇宙は広いから', '잠시 고개를 들어 더 큰 것을 바라보는 시간': '少し顔を上げて、もっと大きなものを見る時間', '전시 하나가\n행성 하나가 되는 곳': 'ひとつの展示が\nひとつの惑星になる場所', '매주 새로운 행성에 착륙해 보세요': '毎週、新しい惑星に着陸してみましょう', '다음': '次へ', '건너뛰기': 'スキップ', '매주 착륙하는\n온라인 인터랙티브 전시': '毎週着陸する\nオンライン・インタラクティブ展示', '생각과 마음의 폭을 넓히는 시간': '考えと心の幅を広げる時間', '카카오로 시작하기': 'Kakaoではじめる', 'Apple로 계속하기': 'Appleで続ける', '로그인 전 둘러보기': 'ログインせずに見る', '로그인은 곧 열려요. 지금은 둘러보기로 시작할게요.': 'ログインはまもなく公開します。まずは見てみましょう。', '마지막으로\n닉네임을 정해주세요': '最後に\nニックネームを決めてください', '닉네임': 'ニックネーム', '최대 8자까지 입력 가능해요': '8文字まで入力できます', '닉네임은 이 기기에만 저장돼요.': 'ニックネームはこの端末にのみ保存されます。', '시작하기': 'はじめる', '입장하기': '入場する', '이번 주 열린 행성': '今週ひらいた惑星', '지금 상영 중': '公開中', '곧 착륙할 행성': 'まもなく着陸', '기획전': '企画展', '단독전': '個展', '공개': '公開', '예정': '予定', '남음': '残り', '일': '日', '체험 방법': '体験方法', '휴대폰에서 더 많은 체험을 할 수 있어요.': 'スマートフォンではさらに体験できます。', 'n주차, 함께 시작해요!': '{n}週目、一緒に始めましょう！', 'n주차': '{n}週目', '참여 안내': '参加案内', '3주 연속 착륙하면 <em>항해 리포트</em>가 열려요': '3週連続で着陸すると<em>航海レポート</em>がひらきます', '이번 주 행성 3곳에 착륙하면\n항해 스탬프 완성!': '今週3つの惑星に着陸すると\nスタンプ完成！', '행성 3곳에 착륙하면 완성돼요': '3つの惑星に着陸すると完成します', '이번 주 스탬프 완성!': '今週のスタンプ完成！', '스탬프와 기록은 이 기기에만 저장돼요.': 'スタンプと記録はこの端末にのみ保存されます。', '매주 월요일에 새 주차가 시작돼요. 그 주에 전시에 한 번 이상 입장하면 그 주의 책이 채워져요.': '毎週月曜日に新しい週が始まります。その週に展示へ一度でも入場すると、その週の本が埋まります。', '내 프로필': 'マイプロフィール', '나의 기록': 'わたしの記録', '항해 리포트': '航海レポート', '다녀온 행성': '訪れた惑星', '머문 시간': '滞在時間', '최근 본 전시': '最近見た展示', '아직 다녀온 행성이 없어요.': 'まだ訪れた惑星はありません。', '언어': '言語', '체험 권한': '体験の権限', '기울기·흔들기·마이크·카메라·위치는 전시 안에서 체험할 때만 쓰고, 기기 밖으로 저장하거나 보내지 않아요.': '傾き・振る・マイク・カメラ・位置情報は体験中にのみ使い、保存・送信しません。', '관람 기록 지우기': '記録を消去', '버전': 'バージョン', '닉네임을 바꿀까요?': 'ニックネームを変更しますか？', '우주인': '宇宙飛行士', '분': '分', '시간': '時間', '착륙하는 중': '着陸中', '대기권 진입': '大気圏突入', '착륙 완료': '着陸完了', '신호가 약해요. 연결을 확인해 주세요.': '電波が弱いようです。接続を確認してください。', '다시 시도': '再試行', '전시를 불러오지 못했어요.': '展示を読み込めませんでした。', '기록을 지웠어요.': '記録を消去しました。' },
});
Object.keys(APP_COPY).forEach((language) => Object.assign(T[language], APP_COPY[language]));
// 아티스트 플래닛 탭 문구(2026-12-02, 글로벌: 영어 필수·중국어·일본어)
const AP_COPY = moreLangs({
  en: { '아티스트 플래닛': 'Artist Planet', '아티스트': 'Artists', '작가 행성을 불러오는 중…': 'Loading artist planets…', '아직 소개할 작가가 없어요.': 'No artists to show yet.', '최근 전시순': 'Newest', '이름순': 'A–Z', '영상 많은순': 'Most films', '전시를 만든 사람들의 행성이에요. 작가의 이야기와 다큐, 작품을 만나 보세요.': 'Planets of the people behind the exhibitions. Meet their stories, documentaries and works.', '작가': 'Artist', '영상': 'Films', '작품': 'Works', '작가 다큐 모아 보기': 'Artist documentaries', '영상·기사는 각 매체의 것이에요. 작가 약력은 공개 자료로 정리했어요.': 'Films and articles belong to their publishers. Biographies are compiled from public sources.' },
  zh: { '아티스트 플래닛': '艺术家星球', '아티스트': '艺术家', '작가 행성을 불러오는 중…': '正在加载艺术家星球…', '아직 소개할 작가가 없어요.': '暂时还没有可介绍的艺术家。', '최근 전시순': '最新展览', '이름순': '按姓名', '영상 많은순': '影像最多', '전시를 만든 사람들의 행성이에요. 작가의 이야기와 다큐, 작품을 만나 보세요.': '这里是创作展览的人们的星球。来看看艺术家的故事、纪录片和作品吧。', '작가': '艺术家', '영상': '影像', '작품': '作品', '작가 다큐 모아 보기': '艺术家纪录片合集', '영상·기사는 각 매체의 것이에요. 작가 약력은 공개 자료로 정리했어요.': '影像与报道版权归各媒体所有。艺术家简历根据公开资料整理。' },
  ja: { '아티스트 플래닛': 'アーティスト・プラネット', '아티스트': 'アーティスト', '작가 행성을 불러오는 중…': 'アーティストの惑星を読み込み中…', '아직 소개할 작가가 없어요.': 'まだ紹介できるアーティストがいません。', '최근 전시순': '新着順', '이름순': '名前順', '영상 많은순': '映像が多い順', '전시를 만든 사람들의 행성이에요. 작가의 이야기와 다큐, 작품을 만나 보세요.': '展示をつくった人たちの惑星です。アーティストの物語やドキュメンタリー、作品に出会ってください。', '작가': 'アーティスト', '영상': '映像', '작품': '作品', '작가 다큐 모아 보기': 'アーティスト・ドキュメンタリー', '영상·기사는 각 매체의 것이에요. 작가 약력은 공개 자료로 정리했어요.': '映像・記事は各媒体のものです。略歴は公開資料をもとにまとめました。' },
});
Object.keys(AP_COPY).forEach((language) => Object.assign(T[language], AP_COPY[language]));
const al = (o, k) => { const x = lang !== 'ko' && o && tl(o.i18n, lang); return x && x[k] != null ? x[k] : (o ? o[k] : ''); }; // data/artists.json 번역
const asub = (a) => (lang === 'ko' ? a.en : a.name);
const t = (k, n) => { let s = (T[lang] && T[lang][k]) ?? k; if (n != null) s = s.replace('{n}', n).replace(/^n/, n); return s; };
const br = (s) => esc(s).replace(/\n/g, '<br>');
const TAB_WORDS = moreLangs({ en: { '홈': 'Home', '클럽': 'Club', '클럽을 불러오는 중…': 'Loading clubs…', '클럽을 불러오지 못했어요.': 'Couldn’t load clubs.', '스크린': 'Screen', '아티스트': 'Artists' }, zh: { '홈': '首页', '클럽': '俱乐部', '클럽을 불러오는 중…': '正在加载俱乐部…', '클럽을 불러오지 못했어요.': '俱乐部加载失败。', '스크린': '大屏', '아티스트': '艺术家' }, ja: { '홈': 'ホーム', '클럽': 'クラブ', '클럽을 불러오는 중…': 'クラブを読み込み中…', '클럽을 불러오지 못했어요.': 'クラブを読み込めませんでした。', '스크린': 'スクリーン', '아티스트': 'アーティスト' } });
document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = (TAB_WORDS[lang] && TAB_WORDS[lang][el.dataset.t]) || t(el.dataset.t); });

const tw = (k) => (TAB_WORDS[lang] && TAB_WORDS[lang][k]) || k;

const VERSION = '0.9.0';

/* ---------- 우주 방랑자 이름 ---------- */
const NAMES = moreLangs({
  ko: [['떠도는', '고요한', '새벽의', '잠든', '푸른', '먼', '길 잃은', '느린', '반짝이는', '이름 없는', '마지막', '첫'], ['방랑자', '혜성', '성운', '항해자', '별지기', '위성', '유성', '관측자', '순례자', '등대지기', '여행자', '우주인']],
  en: [['Drifting', 'Quiet', 'Dawn', 'Sleeping', 'Blue', 'Distant', 'Lost', 'Slow', 'Glimmering', 'Nameless', 'Last', 'First'], ['Wanderer', 'Comet', 'Nebula', 'Voyager', 'Stargazer', 'Moon', 'Meteor', 'Observer', 'Pilgrim', 'Keeper', 'Traveler', 'Astronaut']],
  zh: [['流浪的', '安静的', '黎明的', '沉睡的', '蓝色的', '遥远的', '迷路的', '缓慢的', '闪烁的', '无名的'], ['旅人', '彗星', '星云', '航海者', '观星人', '卫星', '流星', '朝圣者', '守灯人', '宇航员']],
  ja: [['さすらう', 'しずかな', '夜明けの', '眠る', '青い', '遠い', '迷子の', 'ゆっくりの', 'またたく', '名もなき'], ['旅人', '彗星', '星雲', '航海士', '星守り', '衛星', '流星', '観測者', '巡礼者', '灯台守']],
});
function wanderer() {
  const [a, b] = NAMES[lang] || NAMES.ko, r = (x) => x[Math.floor(Math.random() * x.length)];
  return MORE.includes(lang) ? `${r(b)} ${r(a)}` : `${r(a)} ${r(b)}`; // 프랑스어·스페인어·인도네시아어는 꾸미는 말이 뒤
}
const LAUNCH = new Date('2026-10-05T00:00:00'); // ARTMOS 개관 주의 월요일 → Vol.1
const $ = (s) => document.querySelector(s);
const view = $('#view'), tabsEl = $('#tabs');
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

function toast(msg) { const el = $('#toast'); el.textContent = msg; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 2600); }

/* ---------- 날짜 · 주차 ---------- */
const DAY = 864e5;
const monday = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const weekEnd = () => new Date(monday(Date.now()).getTime() + 7 * DAY - 1000);
const vol = () => Math.max(1, Math.floor((monday(Date.now()) - LAUNCH) / (7 * DAY)) + 1);
function left(c) {
  let end = weekEnd();
  if (c && c.ends && /^\d{4}-\d{2}-\d{2}$/.test(c.ends)) { const e = new Date(c.ends + 'T23:59:59'); if (e < end) end = e; }
  const s = Math.max(0, Math.floor((end - Date.now()) / 1000));
  const d = Math.floor(s / 86400), h = String(Math.floor(s / 3600) % 24).padStart(2, '0'), m = String(Math.floor(s / 60) % 60).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
  return `${d ? d + t('일') + ' ' : ''}${h}:${m}:${ss} ${t('남음')}`;
}

/* ---------- 기록 (기기 안에만) ---------- */
const hist = () => store.get('valix-history', {});
const visits = () => store.get('valix-visits', []); // [{id, at}]
const me = () => store.get('valix-me', null);
function fmtTime(sec) { const m = Math.round(sec / 60); return m < 60 ? `${m}${t('분')}` : `${Math.floor(m / 60)}${t('시간')} ${m % 60 ? (m % 60) + t('분') : ''}`.trim(); }

/* ---------- 전시 도우미 ---------- */
let cells = [], APP_HIDDEN = []; // APP_HIDDEN: 웹엔 열려 있지만 앱에서만 닫은 전시(remote.json appOpen 밖) — 아티스트 탭에서 작가를 보여 줄 때만 씀
const name = (c) => String(c.title || '').replace(/^\s*(?:(?:CELL|X|N|A)\s*-?\s*\d+\s*[·:|–-]\s*)+/i, '');
const href = (c) => c.url || `cell.html?id=${encodeURIComponent(c.id)}`;
const isOpen = (c) => c.status === 'open';
const ringFx = (c) => ['prism', 'trio', 'stars'].includes(c.fx);
const poster = (c, cls = '') => `<span class="poster ${cls}" style="--c:${esc(c.color || '#b7b7b7')}"><img class="pl" data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt="" draggable="false"><span class="pc">${esc(c.code || '')}</span><span class="pt">${esc(name(c))}</span></span>`;
const kindTag = (c) => c.isGroup ? `<span class="tag t3">${t('기획전')}</span>` : c.url ? `<span class="tag t1">${t('단독전')}</span>` : `<span class="tag t2">${t('전시')}</span>`;
const featured = () => { const o = cells.filter(isOpen); return o[o.length - 1] || cells[0]; };

// 플레이 카드에 쓰는 체험 안내 (전시 id 기준, 없으면 기본 문구)
const PLAYS = moreLangs({
  g001: { ko: ['오늘 당신을 힘들게 한 고민 하나,\n우주에 놓으면 얼마나 작을까요?', '꾹 눌러 고민의 무게 · 숨 · 멀어지기 · 귀 기울이기 · 엎어 두어 놓아 주기'], en: ['The one worry that weighed on you today —\nhow small is it in the universe?', 'Hold to weigh it · breathe · move away · listen · lay face down to let go'], zh: ['今天让你辛苦的那个烦恼，\n放进宇宙里会有多小？', '按住感受烦恼的重量 · 呼吸 · 远离 · 倾听 · 朝下放置放下它'], ja: ['今日あなたを苦しめた悩みひとつ、\n宇宙に置いたらどれほど小さい？', '長押しで悩みの重さ · 息 · 遠ざかる · 耳をすます · 伏せて手放す'], glyph: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0' },
  c005: { ko: ['한 톨의 쌀은\n누구의 삶이었을까요?', '기울이면 쌀이 쏟아지고, 엎어두면 묵념이 돼요'], en: ['Whose life was\na single grain of rice?', 'Tilt to pour rice · lay your phone face down to observe silence'], zh: ['一粒米，\n曾是谁的人生？', '倾斜让米流下 · 手机朝下放置即为默哀'], ja: ['一粒の米は\n誰の人生だったのでしょう？', '傾けると米がこぼれ、伏せると黙祷になります'], glyph: 'M12 4c3 4 3 12 0 16c-3-4-3-12 0-16z' },
  c006: { ko: ['오늘, 아무것도 하지 않아도\n괜찮을까요?', '앞으로 기울이면 걷고, 몸을 돌려 둘러보고, 앉아서 엎어 두면 좌선'], en: ['Is it alright\nto do nothing today?', 'Tilt forward to walk, turn to look around, sit and lay the phone down to meditate'], zh: ['今天，什么都不做\n也可以吗？', '向前倾斜行走，转身环顾，坐下后把手机朝下放即坐禅'], ja: ['今日は、何もしなくても\nいいですか？', '前に傾けて歩き、体を回して見渡し、座って伏せると坐禅'] },
  c004: { ko: ['소음과 음악,\n그 경계는 어디일까요?', '소리를 듣고, 건반을 직접 눌러 보세요'], en: ['Noise and music —\nwhere is the line?', 'Listen, then play the keys yourself'], zh: ['噪音与音乐，\n界线在哪里？', '聆听，然后亲手弹奏'], ja: ['ノイズと音楽、\nその境界はどこでしょう？', '音を聴いて、鍵盤を押してみましょう'], glyph: 'M4 12h2l2-5 3 10 3-8 2 3h4' },
});
const playOf = (c) => { const p = PLAYS[c.id]; const l = p ? (p[lang] || p.ko) : [c.subtitle || name(c), c.summary || '']; return { q: l[0], how: l[1], glyph: (p && p.glyph) || 'M12 12m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0' }; };

/* ---------- 첫 실행: 소개 → 로그인 → 닉네임 ---------- */
const ob = $('#onboard');
function wall() {
  const list = cells.length ? cells : [{ color: '#b7b7b7', title: 'ARTMOS' }];
  const row = (k) => `<div class="row">${Array.from({ length: 9 }, (_, i) => poster(list[(i + k) % list.length])).join('')}</div>`;
  return `<div class="ob-wall"><div class="rows">${row(0)}${row(1)}${row(2)}</div></div>`;
}
const OB = {
  intro(step) {
    const s = [['일상은 작고,\n우주는 넓으니까', '잠시 고개를 들어 더 큰 것을 바라보는 시간'], ['전시 하나가\n행성 하나가 되는 곳', '매주 새로운 행성에 착륙해 보세요']][step];
    return `${wall()}<div class="ob-text"><h1>${br(t(s[0]))}</h1><p>${esc(t(s[1]))}</p></div>
      <div class="dots"><i class="${step === 0 ? 'on' : ''}"></i><i class="${step === 1 ? 'on' : ''}"></i></div>
      <button class="btn black" data-ob="${step === 0 ? 'intro1' : 'login'}">${t('다음')}</button><button class="link" data-ob="login">${t('건너뛰기')}</button>`;
  },
  login() { return AU.loginHTML(); },
  agree() { return AU.agreeHTML(); },
  signup() { return AU.signupHTML(); },
  'login-form'() { return AU.loginFormHTML(); },
  reset() { return AU.resetHTML(); },
  verify(email) { return AU.verifyHTML(email); },
  sensor() {
    return `<h1 class="ob-h">${br(t('ARTMOS의 전시는\n폰을 기울이고 흔들며\n함께 움직여요'))}</h1>
      <p class="ob-sensor-p">${esc(t('기울기·움직임 센서를 켜 주세요. 체험할 때만 쓰고, 저장하거나 보내지 않아요.'))}</p>
      <p class="ob-sensor-p dim">${esc(t('마이크·카메라는 쓰는 장면에서 그때 따로 물어볼게요.'))}</p>
      <div style="margin-top:auto"><button class="btn black" data-ob="sensor-on">${t('센서 켜기')}</button><button class="link" data-ob="sensor-skip">${t('나중에')}</button></div>`;
  },
  nick() {
    return `<button class="back" data-ob="login" aria-label="뒤로"><svg viewBox="0 0 24 24"><path d="M20 12H4M10 6l-6 6 6 6"/></svg></button>
      <h1 class="ob-h">${br(t('마지막으로\n이 우주에서 불릴\n이름을 정해주세요'))}</h1>
      <div class="field"><label for="nick">${t('항해명')}</label>
        <div class="in"><input id="nick" maxlength="20" autocomplete="off" placeholder="${esc(t('최대 20자까지 입력 가능해요'))}" /><button class="btn dice" data-dice aria-label="${esc(t('다른 이름 뽑기'))}"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/></svg></button></div>
        <div class="names" id="names"></div>
        <p class="hint au-nick" id="nick-state" aria-live="polite">${AU.cachedUser() ? '' : AU.at('nickGuest')}</p></div>
      <div style="margin-top:auto"><button class="btn black" id="nick-go" data-ob="done">${t('탑승하기')}</button></div>`;
  },
};
function showOB(k, arg) {
  stopViewEffects(); ob.hidden = false; view.hidden = true; tabsEl.hidden = true;
  if (!OB[k] && k !== 'intro0' && k !== 'intro1') k = 'login';
  ob.innerHTML = (k === 'intro0' ? OB.intro(0) : k === 'intro1' ? OB.intro(1) : OB[k](arg)) + (k === 'login' ? bizHTML() : ''); // 로그인 첫 화면 아래 사업자 정보
  ob.dataset.step = k;
  if (k === 'nick') {
    const i = $('#nick'), b = $('#nick-go'), p = me();
    const fill = () => { const seen = new Set(); const list = []; while (list.length < 4) { const n = wanderer(); if (!seen.has(n)) { seen.add(n); list.push(n); } } $('#names').innerHTML = list.map((n) => `<button data-name="${esc(n)}">${esc(n)}</button>`).join(''); };
    i.value = (p && p.nick) || wanderer(); fill(); checkNick();
    i.addEventListener('input', () => { b.className = 'btn ' + (i.value.trim() ? 'black' : 'off'); checkNick(); });
    i.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.isComposing && i.value.trim()) { event.preventDefault(); b.click(); } });
  }
  syncRuntime();
}
// 항해명 겹침 확인(로그인한 사람만 서버로 확인, 0.35초 쉬었다가)
let nickTimer = 0, nickSeq = 0;
function checkNick() {
  const el = $('#nick-state'), v = $('#nick') && $('#nick').value; if (!el) return;
  clearTimeout(nickTimer); const seq = ++nickSeq;
  const f = AU.nickFormat(v); if (!f.ok) { el.textContent = f.msg; el.dataset.s = 'bad'; return; }
  if (!AU.cachedUser()) { el.textContent = AU.at('nickGuest'); el.dataset.s = ''; return; }
  el.textContent = AU.at('nickChecking'); el.dataset.s = '';
  nickTimer = setTimeout(async () => { const ok = await AU.nickAvailable(f.value); if (seq !== nickSeq) return; el.textContent = ok === false ? AU.at('nickTaken') : ok ? AU.at('nickOk') : ''; el.dataset.s = ok === false ? 'bad' : ok ? 'ok' : ''; }, 350);
}
// 로그인을 마치면: 서버에 이름이 있으면 그 이름으로 바로 입장, 없으면 항해명 정하기
// 주문 페이지 등에서 로그인하러 왔으면(app.html?login=1&next=…) 로그인 뒤 그 페이지로 돌려보냄(같은 사이트 안 주소만)
function returnAfterLogin() {
  let next = ''; try { next = sessionStorage.getItem('artmos-next') || ''; } catch (e) {}
  if (!next || !/^[\w.-]+\.html(\?[^#]*)?$/.test(next)) return false;
  try { sessionStorage.removeItem('artmos-next'); } catch (e) {}
  location.href = next; return true;
}
// 아이폰(기울기 권한을 물어야 하는 기기)에서 처음 한 번: 입장 전에 센서 안내 화면 → [센서 켜기] 누를 때 권한 요청
const NEEDS_SENSOR_ASK = IS_MOBILE && typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
let afterSensor = null;
function enterApp(then) {
  if (NEEDS_SENSOR_ASK && !sensor.on && !store.get('valix-sensor-intro', false)) { afterSensor = then; showOB('sensor'); return; }
  then();
}
async function afterLogin() {
  if (await AU.needsConsent()) { showOB('agree'); return; } // 소셜 첫 가입: 동의 먼저
  const n = await AU.profileNick();
  if (n) { const old = me(); store.set('valix-me', { nick: n, since: (old && old.since) || Date.now() }); store.set('valix-onboarded', true); if (returnAfterLogin()) return; enterApp(() => { ob.hidden = true; ob.innerHTML = ''; toast(AU.at('welcome')); go(tab); }); return; }
  showOB('nick');
}
const auCtx = { show: (k, arg) => showOB(k, arg), done: afterLogin, browse: () => showOB('nick'), toast: (m) => toast(m) };
ob.addEventListener('submit', (e) => { AU.handleSubmit(e, auCtx); });
ob.addEventListener('click', (e) => {
  if (e.target.closest('[data-au], [data-au-social], .au-agree input')) { AU.handleClick(e, auCtx); return; }
  if (e.target.closest('[data-dice]')) { $('#nick').value = wanderer(); $('#nick-go').className = 'btn black'; checkNick(); return; }
  const nm = e.target.closest('[data-name]'); if (nm) { $('#nick').value = nm.dataset.name; $('#nick-go').className = 'btn black'; checkNick(); return; }
  const b = e.target.closest('[data-ob]'); if (!b) return;
  const k = b.dataset.ob;
  if (k === 'sensor-on' || k === 'sensor-skip') {
    store.set('valix-sensor-intro', true);
    const then = afterSensor || (() => { ob.hidden = true; ob.innerHTML = ''; go(tab); }); afterSensor = null;
    if (k === 'sensor-skip') { then(); return; }
    b.disabled = true;
    sensor.enable().then((on) => { b.disabled = false; if (!on) toast(t('센서를 켜지 못했어요. 전시 안에서 다시 켤 수 있어요.')); then(); }); // 누른 순간 안에서 권한 요청
    return;
  }
  if (k === 'soon') { toast(t('로그인은 곧 열려요. 지금은 둘러보기로 시작할게요.')); setTimeout(() => showOB('nick'), 900); return; }
  if (k === 'done') {
    const f = AU.nickFormat($('#nick').value), st = $('#nick-state');
    if (!f.ok) { st.textContent = f.msg; st.dataset.s = 'bad'; $('#nick').focus(); return; }
    const nick = f.value;
    b.disabled = true;
    AU.saveNick(nick).then((r) => { // 서버가 있으면 겹치지 않는지 마지막으로 확인하며 저장
      b.disabled = false;
      if (!r.ok) { st.textContent = r.taken ? AU.at('nickTaken') : (r.msg || ''); st.dataset.s = 'bad'; $('#nick').focus(); return; }
      finishNick(nick);
    });
    return;
  }
  showOB(k);
});
function finishNick(nick) {
  {
    const old = me();
    store.set('valix-me', { nick, since: (old && old.since) || Date.now() });
    store.set('valix-onboarded', true); if (returnAfterLogin()) return; enterApp(() => { ob.hidden = true; ob.innerHTML = ''; go(tab); });
  }
}

/* ---------- 추가 문구 ---------- */
const T2 = moreLangs({
  en: { '알림': 'Notifications', '모두 읽음': 'Mark all read', '행성이 열렸어요': 'planet is open', '이번 달 행성이 도착했어요': 'This month’s planets have arrived', '이번 주 행성이 도착했어요': 'This week’s planets have arrived', '플레이 마감까지': 'Play closes in', '새 알림이 없어요.': 'No new notifications.', '지난 호': 'Past issues', '진행 중': 'Now', '전체 행성': 'All planets', '착륙하기': 'Land', '좋아요': 'Like', '좋아요한 행성': 'Liked planets', '아직 좋아요한 행성이 없어요.': 'No liked planets yet.', '좋아요에 담았어요.': 'Added to likes.', '좋아요를 뺐어요.': 'Removed from likes.', '방': 'Rooms', '이렇게 체험해요': 'How to experience', '휴대폰을 기울이고, 흔들고, 엎어 보세요. 권한은 입장할 때 한 번 물어봐요.': 'Tilt, shake and lay your phone down. Permission is asked once when you enter.', '참여 방법': 'How rewards work', '매주 월요일 새 Vol.이 열려요.': 'A new Vol. opens every Monday.', '그 주에 행성 한 곳 이상 착륙하면 그 주의 책이 채워져요.': 'Land on at least one planet that week to fill its book.', '한 주에 서로 다른 행성 3곳에 착륙하면 스탬프가 완성돼요.': 'Land on 3 different planets in a week to complete the stamps.', '3주 연속으로 책을 채우면 항해 리포트가 열려요.': 'Fill books 3 weeks in a row to unlock your voyage report.', '연속': 'streak', '주': 'wk', '닫기': 'Close', '지난 호는 이번 주와 같은 행성으로 보여줘요. (프로토타입)': 'Past issues show the planets open at that time. (prototype)', '항해 리포트가 열렸어요': 'Your voyage report is open', '가장 오래 머문 행성': 'Longest stay', '처음 착륙한 날': 'First landing' },
  zh: { '알림': '通知', '모두 읽음': '全部已读', '행성이 열렸어요': '行星已开放', '이번 달 행성이 도착했어요': '本月的行星已抵达', '이번 주 행성이 도착했어요': '本周的行星已抵达', '플레이 마감까지': '互动截止还有', '새 알림이 없어요.': '没有新通知。', '지난 호': '往期', '진행 중': '进行中', '전체 행성': '全部行星', '착륙하기': '着陆', '좋아요': '喜欢', '좋아요한 행성': '喜欢的行星', '아직 좋아요한 행성이 없어요.': '还没有喜欢的行星。', '좋아요에 담았어요.': '已加入喜欢。', '좋아요를 뺐어요.': '已取消喜欢。', '방': '展厅', '이렇게 체험해요': '体验方法', '휴대폰을 기울이고, 흔들고, 엎어 보세요. 권한은 입장할 때 한 번 물어봐요.': '倾斜、摇晃、把手机朝下放。进入时会询问一次权限。', '참여 방법': '参与方法', '매주 월요일 새 Vol.이 열려요.': '每周一开启新的 Vol.。', '그 주에 행성 한 곳 이상 착륙하면 그 주의 책이 채워져요.': '当周登陆任一行星，即可填满当周的书。', '한 주에 서로 다른 행성 3곳에 착륙하면 스탬프가 완성돼요.': '一周内登陆 3 颗不同行星即可集齐印章。', '3주 연속으로 책을 채우면 항해 리포트가 열려요.': '连续 3 周填满书即可解锁航行报告。', '연속': '连续', '주': '周', '닫기': '关闭', '지난 호는 이번 주와 같은 행성으로 보여줘요. (프로토타입)': '往期显示当时开放的行星。（原型）', '항해 리포트가 열렸어요': '航行报告已开启', '가장 오래 머문 행성': '停留最久的行星', '처음 착륙한 날': '首次着陆' },
  ja: { '알림': 'お知らせ', '모두 읽음': 'すべて既読', '행성이 열렸어요': 'の惑星がひらきました', '이번 달 행성이 도착했어요': '今月の惑星が届きました', '이번 주 행성이 도착했어요': '今週の惑星が届きました', '플레이 마감까지': 'プレイ締切まで', '새 알림이 없어요.': '新しいお知らせはありません。', '지난 호': 'バックナンバー', '진행 중': '公開中', '전체 행성': 'すべての惑星', '착륙하기': '着陸する', '좋아요': 'いいね', '좋아요한 행성': 'いいねした惑星', '아직 좋아요한 행성이 없어요.': 'まだいいねした惑星はありません。', '좋아요에 담았어요.': 'いいねに追加しました。', '좋아요를 뺐어요.': 'いいねを外しました。', '방': '部屋', '이렇게 체험해요': '体験のしかた', '휴대폰을 기울이고, 흔들고, 엎어 보세요. 권한은 입장할 때 한 번 물어봐요.': 'スマホを傾けたり、振ったり、伏せたりしてみましょう。権限は入場時に一度だけ聞きます。', '참여 방법': '参加方法', '매주 월요일 새 Vol.이 열려요.': '毎週月曜日に新しいVol.がひらきます。', '그 주에 행성 한 곳 이상 착륙하면 그 주의 책이 채워져요.': 'その週に惑星へ一度でも着陸すると、その週の本が埋まります。', '한 주에 서로 다른 행성 3곳에 착륙하면 스탬프가 완성돼요.': '1週間で異なる惑星3つに着陸するとスタンプ完成です。', '3주 연속으로 책을 채우면 항해 리포트가 열려요.': '3週連続で本を埋めると航海レポートがひらきます。', '연속': '連続', '주': '週', '닫기': '閉じる', '지난 호는 이번 주와 같은 행성으로 보여줘요. (프로토타입)': 'バックナンバーは当時公開中の惑星を表示します。（プロトタイプ）', '항해 리포트가 열렸어요': '航海レポートがひらきました', '가장 오래 머문 행성': '最も長く滞在した惑星', '처음 착륙한 날': '初めて着陸した日' },
});
Object.keys(T2).forEach((l) => Object.assign(T[l], T2[l]));
const T_SENSOR = moreLangs({
  en: { 'ARTMOS의 전시는\n폰을 기울이고 흔들며\n함께 움직여요': 'ARTMOS exhibitions\nmove with you as you\ntilt and shake your phone', '기울기·움직임 센서를 켜 주세요. 체험할 때만 쓰고, 저장하거나 보내지 않아요.': 'Please turn on the motion sensors. They are used only during the experience and never stored or sent.', '마이크·카메라는 쓰는 장면에서 그때 따로 물어볼게요.': 'We’ll ask about the mic and camera only in the scenes that use them.', '센서 켜기': 'Turn on sensors', '나중에': 'Later', '센서를 켜지 못했어요. 전시 안에서 다시 켤 수 있어요.': 'Sensors are off. You can turn them on inside an exhibition.', '센서가 켜졌어요. 폰을 기울여 보세요.': 'Sensors on. Try tilting your phone.', '센서를 켜지 못했어요. 앱을 완전히 닫았다가 다시 열고 허용을 눌러 주세요.': 'Couldn’t turn on sensors. Fully close and reopen the app, then tap Allow.', '눌러서 센서 켜기': 'Tap to turn on sensors', '눌러서 마이크 켜기': 'Tap to turn on the mic', '마이크가 막혀 있어요': 'Mic is blocked', '아이폰은 한 번 거절하면 다시 묻지 않아요. 설정에서 직접 켜 주세요.': 'Once you tap Don\'t Allow, iPhone won\'t ask again. Please turn it on in Settings.', '아래 [설정 열기]를 누르세요': 'Tap [Open Settings] below', '마이크를 켜세요(초록색)': 'Turn on Microphone (green)', 'ARTMOS로 돌아오면 저절로 다시 켜져요': 'Come back to ARTMOS and it turns on by itself', '설정 열기': 'Open Settings', '다시 시도': 'Try again', '마이크 없이 보기': 'Continue without mic', '마이크가 꺼져 있어요 · 설정 열기': 'Mic is off · Open Settings' },
  zh: { 'ARTMOS의 전시는\n폰을 기울이고 흔들며\n함께 움직여요': 'ARTMOS 的展览\n会随着你倾斜、摇晃手机\n一起动起来', '기울기·움직임 센서를 켜 주세요. 체험할 때만 쓰고, 저장하거나 보내지 않아요.': '请开启倾斜与动作传感器。仅在体验中使用，不会保存或发送。', '마이크·카메라는 쓰는 장면에서 그때 따로 물어볼게요.': '麦克风和相机只会在需要的场景中另行询问。', '센서 켜기': '开启传感器', '나중에': '以后再说', '센서를 켜지 못했어요. 전시 안에서 다시 켤 수 있어요.': '传感器未开启，可在展览中再次开启。', '센서가 켜졌어요. 폰을 기울여 보세요.': '传感器已开启，试着倾斜手机吧。', '센서를 켜지 못했어요. 앱을 완전히 닫았다가 다시 열고 허용을 눌러 주세요.': '无法开启传感器。请完全关闭应用后重新打开，并点击“允许”。', '눌러서 센서 켜기': '点按开启传感器', '눌러서 마이크 켜기': '点按开启麦克风', '마이크가 막혀 있어요': '麦克风被阻止了', '아이폰은 한 번 거절하면 다시 묻지 않아요. 설정에서 직접 켜 주세요.': 'iPhone 拒绝一次后不会再询问，请在设置中手动开启。', '아래 [설정 열기]를 누르세요': '点下方的［打开设置］', '마이크를 켜세요(초록색)': '打开麦克风（绿色）', 'ARTMOS로 돌아오면 저절로 다시 켜져요': '回到 ARTMOS 会自动重新开启', '설정 열기': '打开设置', '다시 시도': '再试一次', '마이크 없이 보기': '不用麦克风继续', '마이크가 꺼져 있어요 · 설정 열기': '麦克风已关闭 · 打开设置' },
  ja: { 'ARTMOS의 전시는\n폰을 기울이고 흔들며\n함께 움직여요': 'ARTMOSの展示は\nスマホを傾けたり振ったりすると\n一緒に動きます', '기울기·움직임 센서를 켜 주세요. 체험할 때만 쓰고, 저장하거나 보내지 않아요.': '傾き・動きセンサーをオンにしてください。体験中だけ使い、保存・送信しません。', '마이크·카메라는 쓰는 장면에서 그때 따로 물어볼게요.': 'マイク・カメラは使う場面でその都度おたずねします。', '센서 켜기': 'センサーをオン', '나중에': 'あとで', '센서를 켜지 못했어요. 전시 안에서 다시 켤 수 있어요.': 'センサーはオフです。展示の中で再びオンにできます。', '센서가 켜졌어요. 폰을 기울여 보세요.': 'センサーがオンになりました。スマホを傾けてみてください。', '센서를 켜지 못했어요. 앱을 완전히 닫았다가 다시 열고 허용을 눌러 주세요.': 'センサーをオンにできませんでした。アプリを完全に閉じて再度開き、「許可」をタップしてください。', '눌러서 센서 켜기': 'タップしてセンサーをオン', '눌러서 마이크 켜기': 'タップしてマイクをオン', '마이크가 막혀 있어요': 'マイクがブロックされています', '아이폰은 한 번 거절하면 다시 묻지 않아요. 설정에서 직접 켜 주세요.': 'iPhoneは一度拒否すると再び尋ねません。設定でオンにしてください。', '아래 [설정 열기]를 누르세요': '下の［設定を開く］をタップ', '마이크를 켜세요(초록색)': 'マイクをオン（緑）にする', 'ARTMOS로 돌아오면 저절로 다시 켜져요': 'ARTMOSに戻ると自動でオンになります', '설정 열기': '設定を開く', '다시 시도': 'もう一度', '마이크 없이 보기': 'マイクなしで見る', '마이크가 꺼져 있어요 · 설정 열기': 'マイクがオフです · 設定を開く' },
});
Object.keys(T_SENSOR).forEach((l) => Object.assign(T[l], T_SENSOR[l]));
{ const sa = document.querySelector('#sensor-ask span'); if (sa) sa.textContent = t('눌러서 센서 켜기'); }
{ const ma = document.querySelector('#mic-ask span'); if (ma) ma.textContent = t('눌러서 마이크 켜기'); }

/* ---------- 앱 상태에 따라 쉬는 배경 · 시트 ---------- */
const sky = createAppSky({ sensor, motionQuery, getTilt: () => tilt });
const sheet = createAppSheet({
  stopVideos, translate: t, motionQuery, background: [view, tabsEl, ob],
  returnFocus: () => tabsEl.querySelector('[data-tab].on'),
  onChange() { syncRuntime(); if (!sheet.isOpen) applyPendingData(); },
});

/* ---------- 좋아요 · 알림 ---------- */
const likes = () => store.get('valix-likes', []);
const isLiked = (id) => likes().includes(id);
function toggleLike(id) {
  const list = likes(), index = list.indexOf(id);
  if (index >= 0) list.splice(index, 1); else list.unshift(id);
  store.set('valix-likes', list); toast(t(index >= 0 ? '좋아요를 뺐어요.' : '좋아요에 담았어요.'));
  const on = index < 0;
  document.querySelectorAll('[data-like]').forEach((button) => {
    if (button.dataset.like !== id) return;
    button.classList.toggle('on', on); button.setAttribute('aria-pressed', String(on)); button.innerHTML = heart(on);
  });
  document.querySelectorAll('[data-saved] span').forEach((count) => { count.textContent = list.length; });
  return on;
}
const heart = (on) => `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" ${on ? 'fill="#fff" stroke="#fff"' : ''}/></svg>`;
const unread = () => store.get('valix-noti', 0) < vol();
function notiSheet() {
  const open = cells.filter(isOpen).slice().reverse(), mon = monday(Date.now());
  const d = Math.ceil((weekEnd() - Date.now()) / DAY);
  const items = [
    { c: picksFor(thisMonth())[0] || featured(), h: `No.${issueNo(thisMonth())} · ${t('이번 달 행성이 도착했어요')}`, s: picksFor(thisMonth()).map(name).join(' · '), at: monthDate(thisMonth()).getTime() },
    { c: featured(), h: `${t('플레이 마감까지')} ${d}${t('일')}`, s: playOf(featured()).how, at: Date.now() - 3600e3 },
    ...open.map((c, i) => ({ c, h: `${name(c)} ${t('행성이 열렸어요')}`, s: c.artist || '', at: mon - (i + 1) * DAY })),
  ];
  const isNew = unread();
  sheet.open(`<div class="sh-h"><h3>${t('알림')}</h3><button data-read>${t('모두 읽음')}</button></div>
    <div class="noti">${items.map((n, i) => `<button class="nrow${isNew && i < 2 ? ' new' : ''}" data-detail="${esc(n.c.id)}"><img data-pl="${esc(planetKey(n.c))}" src="${planetSrc(n.c)}" decoding="async" alt=""><span><b>${esc(n.h)}</b><small>${esc(n.s)}</small></span><em>${new Date(n.at).toLocaleDateString(lang, { month: 'numeric', day: 'numeric' })}</em></button>`).join('')}</div>`);
}

const startOf = (c) => { const m = String(c.period || '').match(/(\d{4})\.(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, 1) : new Date(0); };

/* ---------- 전시 상세 ---------- */
const needPay = (c) => MB.ENABLED && isOpen(c) && MB.isPaid(c) && !MB.canView(c); // 유료 전시인데 아직 결제 전
const landBtn = (c) => needPay(c) ? `<button class="btn black" data-pay="${esc(c.id)}">${esc(MB.mt('payBtn'))}</button>` : `<button class="btn black" data-land="${esc(c.id)}" ${isOpen(c) ? '' : 'disabled'}>${t(isOpen(c) ? '착륙하기' : '준비 중')}</button>`;
// 전시 소개를 열면 그 전시 페이지·스크립트·3D 엔진을 미리 받아 둠 → '착륙하기' 뒤 빨리 뜸(2026-12-04 소유자: 앱에서 늦게 뜸)
const prefetched = new Set();
function prefetchExhibit(c) {
  if (!IN_SHELL || !c || prefetched.has(c.id) || (navigator.connection && navigator.connection.saveData)) return;
  prefetched.add(c.id);
  const base = new URL(web(href(c))); base.search = '';
  fetch(base.href, { cache: 'force-cache' }).then((r) => r.text()).then((h) => {
    const urls = new Set();
    for (const m of h.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) urls.add(new URL(m[1], base).href);
    if (/vendor\/three\.module\.js/.test(h)) urls.add(new URL('js/vendor/three.module.js', base).href);
    urls.forEach((u) => fetch(u, { cache: 'force-cache' }).catch(() => {}));
  }).catch(() => {});
}
function detailSheet(c) {
  prefetchExhibit(c);
  if (!c) return;
  const p = playOf(c), liked = isLiked(c.id);
  const el = sheet.open(`
    <div class="dt-stage" style="--c:${esc(c.color || '#b7b7b7')}"><span class="dt-orbit"><i></i></span><img class="dt-pl" data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt=""></div>
    <div class="dt-body">
      <p class="dt-code">${esc(c.code)} ${kindTag(c)}${MB.badge(c)}</p>${MB.passLine(c) ? `<p class="dt-pass">${esc(MB.passLine(c))}</p>` : ''}
      <h2>${esc(name(c))}</h2>
      <p class="dt-sub">${esc(c.subtitle || '')}</p>
      <p class="dt-meta">${esc(c.artist || '')}${c.period ? ' · ' + esc(c.period) : ''}</p>
      ${c.summary ? `<p class="dt-sum">${esc(c.summary)}</p>` : ''}
      ${c.rooms && c.rooms.length && !c.single ? `<div class="dt-rooms"><h4>${t('방')}</h4>${c.rooms.map((r, i) => `<div><em>${String(i + 1).padStart(2, '0')}</em><span><b>${esc(r.short || name(r))}</b><small>${esc(r.subtitle || '')}</small></span></div>`).join('')}</div>` : ''}
      ${needPay(c) ? `<button class="dt-preview" data-land="${esc(c.id)}">${esc(MB.mt('preview'))} ›</button>` : ''}
      ${SHOP.worksForCellHTML(c.id)}
      <div class="dt-how"><h4>${t('이렇게 체험해요')}</h4><p>${esc(p.how)}</p><p class="small">${t('휴대폰을 기울이고, 흔들고, 엎어 보세요. 권한은 입장할 때 한 번 물어봐요.')}</p></div>
    </div>
    <div class="dt-cta"><button class="like${liked ? ' on' : ''}" data-like="${esc(c.id)}" aria-label="${t('좋아요')}" aria-pressed="${liked}">${heart(liked)}</button><button class="nb-share" data-share="${esc(c.id)}" aria-label="${t('공유하기')}">${shareIcon}</button>${landBtn(c)}</div>`, 'detail');
  return el;
}

onPlanet((k, u) => { document.querySelectorAll('img[data-pl]').forEach((im) => { if (im.dataset.pl === k) im.src = u; }); });

/* ---------- 탭 화면 ---------- */
let tab = 'home', ticker = 0, revealIO = null;
const tabScroll = { home: 0, artists: 0, club: 0, screen: 0, play: 0, shop: 0, my: 0 };
let countdownNodes = [];
function stopViewEffects() {
  revealIO?.disconnect(); revealIO = null;
  tiltIO?.disconnect(); tiltIO = null; tiltZones = [];
  cancelAnimationFrame(tiltRaf); tiltRaf = 0;
  clearInterval(ticker); ticker = 0; countdownNodes = [];
}
const bell = () => `<button class="${unread() ? 'dot' : ''}" data-noti aria-label="${t('알림')}"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0"/></svg></button>`;
const clock = `<button data-recent aria-label="${t('최근 본 전시')}"><svg viewBox="0 0 24 24"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 8v4l3 2"/></svg></button>`;
const searchIcon = '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
const shareIcon = '<svg viewBox="0 0 24 24"><path d="M12 16V3m-4 4 4-4 4 4M6 11H4v10h16V11h-2"/></svg>';
const plus = `<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16"/></svg>`;
const lock = `<svg viewBox="0 0 24 24"><path d="M7 10V8a5 5 0 0 1 10 0v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1zm2 0h6V8a3 3 0 0 0-6 0z"/></svg>`;
function streakInfo() {
  const p = me() || { since: Date.now() };
  const startW = monday(p.since).getTime(), curW = Math.max(0, Math.floor((monday(Date.now()) - startW) / (7 * DAY)));
  const v = visits(), weekHas = (w) => v.find((x) => monday(x.at).getTime() === startW + w * 7 * DAY);
  let streak = 0; for (let w = curW; w >= 0 && weekHas(w); w--) streak++;
  return { startW, curW, weekHas, streak };
}

const discover = createAppDiscover({ sheet, getCells: () => cells, getLikes: likes, name, planetSrc, planetKey, esc, t });
const exhibitShare = createExhibitShare({ sheet, name, esc, t, lang, toast });
function recentPlanet() {
  const id = Object.entries(hist()).sort((a, b) => (b[1].last || 0) - (a[1].last || 0)).find(([id]) => cells.some((cell) => cell.id === id && isOpen(cell)))?.[0];
  return cells.find((cell) => cell.id === id);
}
function recentHTML() {
  const cell = recentPlanet();
  if (!cell) return '';
  return `<aside class="nb-resume"><img data-pl="${esc(planetKey(cell))}" src="${planetSrc(cell)}" decoding="async" alt=""/><div><small>${t('최근 본 전시')}</small><b>${esc(name(cell))}</b></div><button data-open="${esc(cell.id)}" aria-label="${esc(t('다시 착륙하기') + ' · ' + name(cell))}">↗</button></aside>`;
}
function syncPreferenceControls() {
  document.querySelectorAll('[data-motion]').forEach((button) => {
    button.setAttribute('aria-checked', String(motionQuery.matches)); button.disabled = motionQuery.systemReduced;
    const description = button.querySelector('small');
    if (description) description.textContent = t(motionQuery.systemReduced ? '시스템에서 모션 감소를 사용 중이에요.' : '카드 기울기와 장식 애니메이션을 줄여요.');
  });
}
const screens = {
  home() {
    const k = viewMonth || thisMonth(), n = issueNo(k), open = picksFor(k), iss = ISSUES[k] || {};
    if (coverIdx >= open.length) coverIdx = 0;
    const f = open[coverIdx] || featured(), rest = open.filter((c) => c !== f), issue = [f, ...rest];
    const soon = cells.filter((c) => c.status === 'coming');
    const KICK = ['COVER STORY', 'FEATURE', 'ESSAY', 'REPORT', 'ARCHIVE'];
    const date = (d) => d.toLocaleDateString(lang, { year: 'numeric', month: 'long', day: 'numeric' });
    const pub = monthDate(k);
    const quote = pullQuote(f);
    return `
      <section class="mag-cover" style="--c:${esc(f.color || '#b7b7b7')}" data-tiltzone>
        <div class="mc-top">
          <button class="mc-mast nb-brand" data-vols aria-label="ARTMOS · ${t('지난 호')}"><img class="nb-brand-mark" src="assets/artmos-mark.svg" alt=""/><span><b class="nb-brand-word">ARTMOS</b><small class="nb-brand-caption">MONTHLY PLANET · No.${n}</small></span></button>
          <div class="icons"><button data-search aria-label="${t('전시 검색')}">${searchIcon}</button>${bell()}</div>
        </div>
        <div class="mc-stage">
          <span class="mc-layer mc-far" data-depth="-14"></span>
          <span class="mc-orbit" data-depth="6"><i></i></span>
          <img class="mc-planet" data-depth="22" data-pl="${esc(planetKey(f))}" src="${planetSrc(f)}" decoding="async" alt="" draggable="false">
          <span class="mc-gloss" data-gloss></span>
        </div>
        ${open.length > 1 ? `<div class="nb-cover-nav"><button class="nb-cover-arrow" data-cover="-1" aria-label="${t('이전 표지')}">←</button><div class="nb-cover-pager">${open.map((cell, index) => `<button data-cover-index="${index}" aria-pressed="${index === coverIdx}" aria-label="${esc(t('표지') + ' ' + (index + 1) + ' · ' + name(cell))}"><i></i></button>`).join('')}</div><small class="nb-cover-count">${String(coverIdx + 1).padStart(2, '0')} / ${String(open.length).padStart(2, '0')}</small><button class="nb-cover-arrow" data-cover="1" aria-label="${t('다음 표지')}">→</button></div>` : ''}
        <div class="mc-lines">
          ${iss.title ? `<p class="mc-issue">${esc(iss.title)}</p>` : ''}
          <p class="mc-kick">COVER STORY · ${esc(f.code)}</p>
          <h1 class="mc-title">${esc(name(f))}</h1>
          <p class="mc-dek">${esc(f.subtitle || '')}</p>
          <p class="mc-by">${esc(f.artist || '')}</p>
          ${rest.length ? `<p class="mc-more">+ ${rest.map((c) => esc(name(c))).join(' · ')}</p>` : ''}
        </div>
        <div class="mc-foot">
          <button class="mc-read" data-jump="mag-toc">${t('읽기 시작')} ↓</button>
          <button class="mc-land" data-open="${esc(f.id)}">${t('착륙하기')} →</button>
        </div>
        <p class="mc-hint" data-sensor-hint><svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2" transform="rotate(-12 12 12)"/></svg><span>${t(motionQuery.matches ? '읽기와 탐색' : IS_MOBILE ? '기울이면 표지가 빛나요 · 옆으로 밀면 다음 표지' : '마우스를 움직이면 표지가 빛나요')}</span></p>
      </section>

      <div class="nb-home-tools"><button data-all>${t('전시 탐색')} ↗</button><button data-saved>${t('좋아요 모아보기')} <span>${likes().length}</span></button></div>
      ${recentHTML()}
      <section class="mag-sec" id="mag-toc">
        <p class="mag-label">${t('이번 호')} · ${esc(monthName(k))}${iss.title ? ' · ' + esc(iss.title) : ''}</p>
        <ol class="toc">${issue.map((c, i) => `<li><button data-jump="art-${esc(c.id)}"><em>${String(i + 1).padStart(2, '0')}</em><span><small>${KICK[Math.min(i, KICK.length - 1)]}</small><b>${esc(name(c))}</b><i>${esc(c.artist || '')} · ${readMin(c)}${t('분')}${linksFor(c, k).length ? ' · ' + t('영상·기사') + ' ' + linksFor(c, k).length : ''}</i></span></button></li>`).join('')}
          <li><button data-jump="mag-quote"><em>${String(issue.length + 1).padStart(2, '0')}</em><span><small>QUOTE</small><b>${t('이번 주의 문장')}</b></span></button></li>
          <li><button data-jump="mag-letter"><em>${String(issue.length + 2).padStart(2, '0')}</em><span><small>LETTER</small><b>${t('에디터의 편지')}</b></span></button></li></ol>
      </section>

      ${issue.map((c, i) => { const q = pullQuote(c), p = playOf(c); return `
      <article class="mag-art" id="art-${esc(c.id)}" style="--c:${esc(c.color || '#b7b7b7')}">
        <p class="mag-label">${String(i + 1).padStart(2, '0')} · ${KICK[Math.min(i, KICK.length - 1)]}</p>
        <button class="art-visual" data-detail="${esc(c.id)}" data-tiltcard><img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt="" data-depth="16"><span class="art-code">${esc(c.code)}</span><span class="art-gloss" data-gloss></span></button>
        <h2 class="art-title">${esc(name(c))}</h2>
        <p class="art-dek">${esc(c.subtitle || '')}</p>
        <p class="art-by">${esc(c.artist || '')}${c.period ? ' · ' + esc(c.period) : ''} · ${readMin(c)}${t('분')}</p>
        ${q ? `<blockquote class="art-quote">${esc(q.body)}${q.caption ? `<cite>${esc(q.caption)}</cite>` : ''}</blockquote>` : ''}
        ${c.summary ? `<p class="art-body">${esc(c.summary)}</p>` : ''}
        ${linksHTML(c, k)}
        <p class="art-play"><svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M4 9c-1 2-1 4 0 6M20 9c1 2 1 4 0 6"/></svg>${esc(p.how)}</p>
        <div class="art-cta"><button class="like${isLiked(c.id) ? ' on' : ''}" data-like="${esc(c.id)}" aria-label="${t('좋아요')}" aria-pressed="${isLiked(c.id)}">${heart(isLiked(c.id))}</button><button class="btn black" data-open="${esc(c.id)}">${t('이 행성에 착륙하기')} →</button></div>
      </article>`; }).join('')}

      <section class="mag-sec mag-quote" id="mag-quote" style="--c:${esc(f.color || '#b7b7b7')}">
        <p class="mag-label">${t('이번 주의 문장')}</p>
        ${quote ? `<blockquote>${esc(quote.body)}</blockquote><p class="q-src">${esc(quote.caption || name(f))}</p>` : `<blockquote>${esc(f.summary || f.subtitle || '')}</blockquote>`}
      </section>

      <section class="mag-sec mag-letter" id="mag-letter">
        <p class="mag-label">${t('에디터의 편지')}</p>
        ${iss.letter ? String(iss.letter).split(/\n+/).map((x) => `<p>${esc(x)}</p>`).join('') : `<p>${esc(t('이번 달에도 행성 {n}곳이 궤도에 올랐습니다.').replace('{n}', issue.length))}</p>
        <p>${esc(t('하루의 작은 고민에서 잠시 고개를 들어, 더 큰 것을 바라보는 시간. 한 행성에 머무는 몇 분이 생각과 마음의 폭을 조금 넓혀 주기를 바랍니다.'))}</p>`}
        <p class="sign">— ARTMOS ${t('편집실')}</p>
      </section>

      <section class="mag-sec mag-next">
        <p class="mag-label">${t('다음 호')} · No.${n + 1}</p>
        <p class="next-date">${esc(monthName(nextKey(k)))}</p>
        ${soon.length ? `<div class="hscroll">${soon.map((c) => `<button class="card" data-detail="${esc(c.id)}">${poster(c)}<p class="ct">${esc(name(c))}</p></button>`).join('')}</div>` : `<p class="small">${t('다음 호에서 새로운 행성을 만나요.')}</p>`}
        <button class="btn line" data-all style="margin-top:22px">${t('전체 행성')}</button>
        <p class="colophon">ARTMOS · MONTHLY PLANET No.${n} · ${esc(monthName(k))}</p>
      </section>`;
  },
  play() {
    const open = cells.filter(isOpen).slice().reverse();
    const wk = (Date.now() - monday(Date.now())) / (7 * DAY);
    return `<header class="page-h"><div><small class="nb-page-kicker">ARTMOS · EXPERIENCE</small><h1>${t('플레이')}</h1></div><div class="icons">${bell()}</div></header>
      <div class="plays">${open.map((c) => { const p = playOf(c); return `
        <div class="play" style="--c:${esc(c.color || '#b7b7b7')}">
          <button class="art" data-detail="${esc(c.id)}" aria-label="${esc(name(c) + ' · ' + t('체험 방법'))}"><img class="pl" data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt="" draggable="false"><span class="timer" data-left="${esc(c.id)}">${left(c)}</span></button>
          <div class="body"><p class="who">${esc(c.code)} · ${esc(c.artist || '')}</p><h3>${br(p.q)}</h3><p class="how">${esc(p.how)}</p>
            <div class="bar"><i style="--w:${Math.round(wk * 100)}%"></i></div>
            <div class="two"><button data-how="${esc(c.id)}">${t('체험 방법')}</button><button class="w" data-open="${esc(c.id)}">${t('입장하기')}</button></div></div>
        </div>`; }).join('')}</div>`;
  },
  reward() {
    const { startW, curW, weekHas, streak } = streakInfo();
    const base = Math.floor(curW / 6) * 6;
    const books = Array.from({ length: 6 }, (_, i) => { const w = base + i, hit = weekHas(w), c = hit && cells.find((x) => x.id === hit.id);
      return `<div class="book${hit ? ' done' : ''}${w === curW ? ' now' : ''}" style="--c:${esc((c && c.color) || '#4b4b4b')};--i:${i}"><i>${hit ? `<b>Vol. ${vol() - (curW - w)}</b>` : ''}</i><span>${t('n주차', w + 1)}</span></div>`; }).join('');
    const v = visits(), thisWeek = [...new Set(v.filter((x) => monday(x.at).getTime() === monday(Date.now()).getTime() && cells.some((cell) => cell.id === x.id)).map((x) => x.id))];
    return `<header class="page-h"><div><small class="nb-page-kicker">ARTMOS · VOYAGE</small><h1>${t('리워드')}</h1></div><button class="txt" data-guide>${t('참여 안내')}</button></header>
      <section class="nb-week-card"><div><small>${t('이번 주의 궤도')}</small><strong>${Math.min(3, thisWeek.length)}<em> / 3</em></strong></div><p>${t(thisWeek.length >= 3 ? '이번 주 스탬프 완성!' : '목표까지 {n}곳').replace('{n}', Math.max(0, 3 - thisWeek.length))}</p><div class="nb-week-track"><i style="--w:${Math.min(100, thisWeek.length / 3 * 100)}%"></i></div></section>
      <p class="rw-h">${t('n주차, 함께 시작해요!', curW + 1)}</p>
      <div class="shelf">${books}<div class="book sp" style="--i:6"><i><b>SPECIAL</b></i><span>Special</span></div></div>
      <button class="lockcard${streak >= 3 ? ' open' : ''}" data-report>${lock}<div>${streak >= 3 ? `<em>${t('항해 리포트가 열렸어요')}</em>` : t('3주 연속 착륙하면 <em>항해 리포트</em>가 열려요')}<small class="prog"><i style="--w:${Math.min(100, streak / 3 * 100)}%"></i></small><small>${t('연속')} ${streak}/3${t('주')}</small></div></button>
      <div class="mission"><h3>${br(t('이번 주 행성 3곳에 착륙하면\n항해 스탬프 완성!'))}</h3>
        <div class="stamps">${[0, 1, 2].map((i) => { const c = cells.find((x) => x.id === thisWeek[i]); return c ? `<i class="on" style="--d:${i * 0.15}s"><img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt=""></i>` : `<i>${i + 1}</i>`; }).join('')}</div>
        <div class="note${thisWeek.length >= 3 ? ' ready' : ''}">${thisWeek.length >= 3 ? t('이번 주 스탬프 완성!') : t('행성 3곳에 착륙하면 완성돼요')}</div>
        <p>${t('스탬프와 기록은 이 기기에만 저장돼요.')}</p></div>`;
  },
  shop() { return SHOP.screenHTML(bell()); },
  // 아티스트 플래닛(2026-12-02 소유자: 스크린 탭 대신, 작가별로 정렬·다큐·작가 정보). 데이터는 웹 data/artists.json(앱을 다시 내지 않아도 고칠 수 있음),
  // 작가를 누르면 웹 artist.html을 전시 틀에 띄움(openArtist). 스크린 화면 코드(screen)는 남겨 둠(들어갈 탭 없음).
  artists() {
    const head = `<header class="page-h"><div><small class="nb-page-kicker">ARTMOS · ARTIST PLANET</small><h1>${t('아티스트 플래닛')}</h1></div><div class="icons">${bell()}</div></header>`;
    if (!ARTISTS) { loadArtists().then(() => { if (tab === 'artists') go('artists', true); }, () => {}); return `${head}<p class="empty ap-wait">${t('작가 행성을 불러오는 중…')}</p>`; }
    const list = artistList();
    if (!list.length) return `${head}<p class="empty">${t('아직 소개할 작가가 없어요.')}</p>`;
    const S = { new: '최근 전시순', name: '이름순', film: '영상 많은순' };
    const docs = list.flatMap((a) => (a.videos || []).filter((v) => v.kind !== 'work' && ytId(v.src)).map((v) => ({ url: v.src, title: al(v, 'title'), source: `${al(a, 'name')} · ${al(v, 'by') || ''}` })));
    return `<div class="tv-home ap">${head}
      <p class="ap-lead">${t('전시를 만든 사람들의 행성이에요. 작가의 이야기와 다큐, 작품을 만나 보세요.')}</p>
      <div class="ap-orbit">${list.map((a, i) => `<button data-aplanet="${esc(a.id)}" style="--i:${i}"><span class="ap-pl${aPortrait(a.id) && aPortrait(a.id).face ? ' face' : ''}">${aPortrait(a.id) && aPortrait(a.id).face ? `<img src="${esc(aPortrait(a.id).face)}" decoding="async" alt="">` : `<img data-pl="${esc(planetKey(a.last))}" src="${planetSrc(a.last)}" decoding="async" alt="">`}</span><b>${esc(al(a, 'name'))}</b></button>`).join('')}</div>
      ${nowShowsHTML(list)}
      <div class="chips ap-sort">${Object.entries(S).map(([k, v]) => `<button data-asort="${k}" class="${artistSort === k ? 'on' : ''}">${t(v)}</button>`).join('')}</div>
      <div class="ap-list">${list.map((a) => { const th = artOf(a.last).thumb, pt = aPortrait(a.id), nv = (a.videos || []).length, nw = (a.works || []).length;
        return `<button class="ap-card${pt ? ' has-pt' : ''}" data-aplanet="${esc(a.id)}">${th ? `<img class="ap-bg" src="${esc(th)}" loading="lazy" decoding="async" alt="">` : ''}${pt ? `<img class="ap-pt" style="${pt.st}" src="${esc(pt.src)}" loading="lazy" decoding="async" alt="">` : ''}
          <span class="ap-in"><small>${esc(al(a, 'role') || t('작가'))}</small><b>${esc(al(a, 'name'))}</b>${asub(a) ? `<i>${esc(asub(a))}</i>` : ''}<p>${esc(al(a, 'line') || '')}</p>
          <span class="ap-meta">${earthList(a.id).map((e) => `<em class="eth-chip">${ew('offline')} · ${esc(eloc(e, 'title'))}</em>`).join('')}${a.open.map((c) => `<em>${esc(name(c))}</em>`).join('')}${nv ? `<em>${t('영상')} ${nv}</em>` : ''}${nw ? `<em>${t('작품')} ${nw}</em>` : ''}</span></span></button>`; }).join('')}</div>
      ${docs.length ? `<section class="tv-sec">${rowH(t('작가 다큐 모아 보기'))}<div class="tv-row">${docs.map(ytCard).join('')}</div></section>` : ''}
      <p class="ap-note">${t('영상·기사는 각 매체의 것이에요. 작가 약력은 공개 자료로 정리했어요.')}</p></div>`;
  },
  // 스크린(2026-11-19): 큰 화면(사이니지·노트북·데스크톱)의 screen.html을 휴대폰으로 조작. 컨트롤러는 웹 remote.html을 전시 틀에 띄움(앱을 다시 내지 않아도 고칠 수 있게)
  screen() {
    const url = SCREEN_URL.replace(/^https?:\/\//, '');
    return `<header class="page-h"><div><small class="nb-page-kicker">ARTMOS · SCREEN</small><h1>스크린</h1></div></header>
      <section class="scr-tab">
        <p class="scr-tab-lead">큰 화면의 우주를 휴대폰으로 움직여요.<br>디지털 사이니지·노트북·데스크톱 어디서나.</p>
        <div class="scr-tab-card">
          <h2>화면과 연결하기</h2>
          <p>큰 화면에 보이는 <b>숫자 6자리</b>를 넣어 주세요.</p>
          <input class="scr-tab-code" data-scr-code inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" placeholder="000000" aria-label="입장 숫자">
          <button class="scr-tab-go" data-scr-go type="button">연결하기</button>
        </div>
        <div class="scr-tab-card">
          <h2>큰 화면 열기</h2>
          <p>사이니지·노트북·데스크톱 브라우저에서 아래 주소를 열면 QR과 숫자가 나와요. 함께 온 사람은 휴대폰 카메라로 QR만 비추면 앱 없이도 들어올 수 있어요.</p>
          <p class="scr-tab-url">${esc(url)}</p>
          <div class="scr-tab-row"><button data-scr-copy type="button">주소 복사</button><button data-scr-share type="button">주소 보내기</button></div>
        </div>
        <div class="scr-tab-card">
          <small>지금 열린 스크린 체험</small>
          <h2>장승효 · 나비의 정원</h2>
          <p>큰 화면에 장승효 작가의 작품이 조각으로 숨어 있어요. 휴대폰으로 각자 작품 속 나비 한 마리를 날려 떠다니는 조각을 모으면, 모두 함께 작품이 완성돼요. 여러 사람이 동시에 들어와 함께해요.</p>
        </div>
        <p class="scr-tab-note">움직임·기울기는 큰 화면을 움직이는 데에만 쓰고 저장하지 않아요.</p>
      </section>`;
  },
  my() {
    const p = me() || { nick: wanderer(), since: Date.now() }, h = hist();
    const seen = Object.entries(h).filter(([id]) => cells.some((c) => c.id === id)).sort((a, b) => b[1].last - a[1].last);
    const total = seen.reduce((s, [, x]) => s + (x.time || 0), 0), lk = likes().map((id) => cells.find((c) => c.id === id)).filter(Boolean);
    const { streak } = streakInfo();
    const avatar = `<svg viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="30" cy="25" r="15"/><rect x="21" y="19" width="18" height="12" rx="6" fill="#232323" stroke="none"/><path d="M24 22c1.5-1 3-1 4 0" stroke="#d9d9d9"/><path d="M10 58c2-9 10-14 20-14s18 5 20 14"/></svg>`;
    return `<header class="page-h"><div><small class="nb-page-kicker">ARTMOS · MY ORBIT</small><h1>${t('내 궤도')}</h1></div><div class="icons">${clock}</div></header>
      <div class="me"><span class="avatar">${avatar}</span><div><b>${esc(p.nick)}</b><p class="mesub">${new Date(p.since).toLocaleDateString(lang)} ${t('탑승')} · ${seen.length}${t('곳 착륙')}</p><button data-rename>${t('이름 바꾸기')} ›</button></div></div>
      <section class="sec"><div class="sec-h"><h2 class="h20">${t('나의 기록')}</h2></div>
        <button class="lockcard v${streak >= 3 ? ' open' : ''}" data-report style="margin:18px 0 0">${lock}<div><small>${t('항해 리포트')}</small>${streak >= 3 ? `<em>${t('항해 리포트가 열렸어요')}</em>` : t('3주 연속 착륙하면 <em>항해 리포트</em>가 열려요')}</div></button>
        <div class="stat2"><div>${t('다녀온 행성')}<b>${seen.length || '-'}</b></div><div>${t('머문 시간')}<b>${total ? fmtTime(total) : '-'}</b></div></div></section>
      <section class="sec"><div class="sec-h"><h2 class="h20">${t('좋아요한 행성')}</h2></div>
        ${lk.length ? `<div class="hscroll mini">${lk.map((c) => `<button data-detail="${esc(c.id)}"><img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt=""><span>${esc(name(c))}</span></button>`).join('')}</div>` : `<p class="empty">${t('아직 좋아요한 행성이 없어요.')}</p>`}</section>
      ${wantList().length ? `<section class="sec"><div class="sec-h"><h2 class="h20">${ew('mine')}</h2></div><div class="eth-rows" style="margin-top:16px">${wantList().map(earthRow).join('')}</div></section>` : ''}
      <section class="sec"><div class="sec-h"><h2 class="h20">${t('최근 본 전시')}</h2></div>
        ${seen.length ? `<div class="list">${seen.map(([id, x]) => { const c = cells.find((y) => y.id === id); return `<button class="row" data-detail="${esc(id)}">${poster(c)}<div><b>${esc(name(c))}</b><span>${new Date(x.last).toLocaleDateString(lang)}</span></div><span class="v">${fmtTime(x.time || 0)}</span></button>`; }).join('')}</div>` : `<p class="empty">${t('아직 다녀온 행성이 없어요.')}</p>`}</section>
      ${AU.accountHTML(AU.cachedUser())}
      ${SHOP.myHTML()}
      ${MB.ENABLED ? `<section class="sec list"><button class="row" data-membership><b>${MB.mt('title')}</b><span class="v">${MB.isMember() ? MB.mt('active') : MB.ENABLED ? MB.mt('start') : '›'}</span></button></section>` : ''}
      <section class="sec"><div class="sec-h"><h2 class="h20">${t('언어')}</h2></div><div class="chips">${LANGS.map((l) => `<button data-lang="${l.id}" class="${l.id === lang ? 'on' : ''}">${l.name}</button>`).join('')}</div></section>
      <section class="sec"><button class="nb-preference" data-motion role="switch" aria-checked="${motionQuery.matches}" ${motionQuery.systemReduced ? 'disabled' : ''}><span><b>${t('모션 줄이기')}</b><small>${t(motionQuery.systemReduced ? '시스템에서 모션 감소를 사용 중이에요.' : '카드 기울기와 장식 애니메이션을 줄여요.')}</small></span><i class="nb-switch" aria-hidden="true"></i></button></section>
      <section class="sec list"><button class="row" data-intro-replay><b>${t('인트로 다시 보기')}</b><span class="v">›</span></button></section>
      <section class="sec"><div class="sec-h"><h2 class="h20">${t('체험 권한')}</h2></div><p class="small">${t('기울기·흔들기·마이크·카메라·위치는 전시 안에서 체험할 때만 쓰고, 기기 밖으로 저장하거나 보내지 않아요.')}</p></section>
      <section class="sec list"><button class="row" data-clear><b>${t('관람 기록 지우기')}</b></button><button class="row" data-ver><b>${t('버전')}</b><span class="v">ARTMOS ${VERSION}</span></button>${MB.TEST ? `<button class="row" data-paytest-off><b>결제 시험 모드 켜짐</b><span class="v">끄기</span></button>` : ''}</section>
      ${bizHTML()}`;
  },
};

const magazineHTML = screens.home;
screens.home = () => homeHTML();
delete screens.reward;
screens.club = () => ''; // 클럽은 view가 아니라 #clubpane(웹 club.html)에 — showClub()

/* ---------- 앱 홈 (2026-11-16 개편: 티빙식 — 위 분류 · 큰 카드 · 동그란 바로가기 · 순위 · 보던 전시 · 줄마다 더보기) ---------- */
const HT = moreLangs({
  en: { '홈': 'Home', '전시': 'Exhibits', '영상': 'Videos', '기사': 'Reads', '매거진': 'Magazine', '지금 열린 행성 TOP': 'Open now · TOP', '님이 보던 전시': '’s exhibitions', '더보기': 'More', '함께 보기': 'Watch along', '함께 읽기': 'Read along', '곧 착륙할 행성': 'Landing soon', '전체 행성': 'All planets', '좋아요': 'Likes', '최근 본': 'Recent', '지난 호': 'Past issues', '컬렉트': 'Collect', '플레이': 'Play', '검색': 'Search', '분 관람': ' min viewed', '공개 예정': 'Coming soon', '아직 영상이 없어요.': 'No videos yet.', '아직 기사가 없어요.': 'No reads yet.', '모든 전시': 'All exhibitions', '이번 달 행성': 'This month' },
  zh: { '홈': '首页', '전시': '展览', '영상': '视频', '기사': '文章', '매거진': '杂志', '지금 열린 행성 TOP': '正在开放 · TOP', '님이 보던 전시': ' 看过的展览', '더보기': '更多', '함께 보기': '一起看', '함께 읽기': '一起读', '곧 착륙할 행성': '即将登陆', '전체 행성': '全部行星', '좋아요': '喜欢', '최근 본': '最近', '지난 호': '往期', '컬렉트': '收藏', '플레이': '互动', '검색': '搜索', '분 관람': ' 分钟', '공개 예정': '即将开放', '아직 영상이 없어요.': '还没有视频。', '아직 기사가 없어요.': '还没有文章。', '모든 전시': '全部展览', '이번 달 행성': '本月行星' },
  ja: { '홈': 'ホーム', '전시': '展示', '영상': '動画', '기사': '記事', '매거진': 'マガジン', '지금 열린 행성 TOP': '公開中 · TOP', '님이 보던 전시': 'さんが見ていた展示', '더보기': 'もっと見る', '함께 보기': '一緒に見る', '함께 읽기': '一緒に読む', '곧 착륙할 행성': 'まもなく着陸', '전체 행성': 'すべての惑星', '좋아요': 'いいね', '최근 본': '最近', '지난 호': 'バックナンバー', '컬렉트': 'コレクト', '플레이': 'プレイ', '검색': '検索', '분 관람': '分 観覧', '공개 예정': '公開予定', '아직 영상이 없어요.': 'まだ動画はありません。', '아직 기사가 없어요.': 'まだ記事はありません。', '모든 전시': 'すべての展示', '이번 달 행성': '今月の惑星' },
});
const ht = (k) => (HT[lang] && HT[lang][k]) || t(k);
let homeCat = 'home';
// 영상·기사는 아티스트 플래닛에서만(2026-12-15 소유자) — 홈 분류·줄에서 뺌
const HOME_CATS = [['home', '홈'], ['all', '전시'], ['earth', '오프라인 전시']];
function allLinks() {
  const out = [], seen = new Set(), keys = Object.keys(ISSUES).sort().reverse();
  for (const k of (keys.length ? keys : [thisMonth()])) for (const c of cells) for (const l of linksFor(c, k)) if (!seen.has(l.url)) { seen.add(l.url); out.push({ ...l, c }); }
  return out;
}
const isNewCell = (c) => { const s = startOf(c), n = new Date(); return isOpen(c) && s.getFullYear() === n.getFullYear() && s.getMonth() === n.getMonth(); };
// 전시 포스터·로고 (시트에 poster·logo 칸이 있으면 그게 우선)
const POSTERS = {
  c005: { poster: 'assets/posters/c005-poster.webp', thumb: 'assets/posters/c005-poster-s.webp', logo: 'assets/posters/c005-logo.webp' },
  g001: { poster: 'assets/posters/g001-poster.webp', thumb: 'assets/posters/g001-poster-s.webp', logo: 'assets/posters/g001-logo.webp', by: 'ARTMOS' },
};
const artOf = (c) => { const d = POSTERS[c.id] || {}; return { poster: web(c.poster || d.poster || ''), thumb: web(c.poster || d.thumb || d.poster || ''), logo: web(c.logo || d.logo || ''), by: d.by || c.artist || '' }; }; // 포스터는 웹에서(앱 틀 안에서도)
const tvPoster = (c, extra = '') => `<span class="tv-poster${isOpen(c) ? '' : ' soon'}${artOf(c).thumb ? ' has-art' : ''}">${artOf(c).thumb ? `<img class="tv-art" src="${esc(artOf(c).thumb)}" loading="lazy" decoding="async" alt="" draggable="false">` : `<img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt="" draggable="false">`}${isNewCell(c) ? '<em class="tv-new">NEW</em>' : !isOpen(c) ? `<em class="tv-new soon">${esc(ht('공개 예정'))}</em>` : ''}<span class="tv-pt"><small>${esc(c.code || '')}</small><b>${esc(name(c))}</b></span>${extra}</span>`;
/* ---------- 홈의 클럽 줄(2026-12-17 소유자: 홈에도 클럽이 보이게) — 카드를 누르면 클럽 탭에서 그 클럽을 엶 ---------- */
let CLUBS = [];
const CW = moreLangs({
  row: { ko: '오프라인 클럽', en: 'Offline clubs', zh: '线下俱乐部', ja: 'オフラインクラブ' },
  lead: { ko: '작가가 클럽장이 되어 직접 만나는 모임', en: 'Gatherings hosted by the artists', zh: '由艺术家亲自主持的聚会', ja: 'アーティストがホストを務める集まり' },
  club: { ko: '클럽', en: 'Club', zh: '俱乐部', ja: 'クラブ' }, full: { ko: '모집 마감', en: 'Full', zh: '名额已满', ja: '募集終了' },
  apply: { ko: '신청 받는 중', en: 'Open for applications', zh: '正在报名', ja: '受付中' },
});
const cw = (k) => CW[k][lang] || CW[k].ko;
const cloc = (o, k) => { const x = lang !== 'ko' && o && tl(o.i18n, lang); return x && x[k] != null ? x[k] : (o ? o[k] : ''); };
const okImg = (u) => (/^assets\/[\w./-]+\.(webp|png|jpe?g)$/i.test(String(u || '')) ? String(u) : '');
function loadClubs() { // 클럽 탭(club.js)과 같은 규칙: 모집 중·마감만, 장소가 있고 신청폼이 있거나 일정·가격이 정해진 것
  return Promise.all([fetch(web('data/clubs.json'), { cache: 'no-cache' }).then((r) => r.json()), loadLive()]).then(([d, L]) => {
    CLUBS = mergeClubs(d.clubs || [], L).filter((c) => c && !c.sample && /^[a-z0-9-]{1,60}$/.test(String(c.id || '')) && c.title && ['open', 'full'].includes(c.status) && c.venue
      && (/^https:\/\//.test(String(c.apply_url || '')) || ((c.dates || []).some((x) => x && !Number.isNaN(Date.parse(x.at))) && Number(c.price_krw) > 0)));
    return CLUBS;
  }).catch(() => CLUBS);
}
const clubNext = (c) => { const n = (c.dates || []).map((x) => Date.parse(x && x.at)).filter((x) => x > Date.now()).sort((a, b) => a - b)[0]; return n ? new Intl.DateTimeFormat(lang, { timeZone: 'Asia/Seoul', month: 'short', day: 'numeric', weekday: 'short' }).format(n) : ''; };
const clubCard = (c) => { const p = okImg(c.poster); return `<button class="eth-card" data-club-go="${esc(c.id)}"><span class="eth-art">${p ? `<img src="${esc(web(p))}" alt="" loading="lazy" decoding="async">` : `<i aria-hidden="true"></i><b>${esc(cloc(c, 'title'))}</b>`}<em>${cw('club')}</em></span><b>${esc(cloc(c, 'title'))}</b><small>${esc(cloc(c, 'venue'))}</small><small><strong>${cw(c.status === 'full' ? 'full' : 'apply')}</strong></small>${clubNext(c) ? `<small>${esc(clubNext(c))}</small>` : ''}</button>`; };
let clubWant = ''; // 클럽 탭이 준비되면 열 클럽

const rowH = (title, more) => `<div class="tv-rh"><h2>${esc(title)}</h2>${more ? `<button ${more}>${esc(ht('더보기'))}</button>` : ''}</div>`;
const ytCard = (l) => { const id = ytId(l.url); return `<button class="tv-yt" data-yt="${id}" data-ytt="${esc(l.title)}"><span class="tv-yt-th"><img loading="lazy" src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" decoding="async"><i></i></span><b>${esc(l.title)}</b><small>${esc(l.source || '')}</small></button>`; };
const rdCard = (l) => `<a class="tv-rd" href="${esc(l.url)}" target="_blank" rel="noopener"><span><b>${esc(l.title)}</b><small>${esc(l.source || '')}${l.c ? ' · ' + esc(name(l.c)) : ''}</small></span><i>↗</i></a>`;
// 오프라인 전시(2026-12-15 소유자): 보여 줄 전시가 없으면 분류·줄 모두 숨김
function earthSheet(e) {
  const names = (ARTISTS || []).filter((a) => e.artists.includes(a.id));
  const ids = e.cells.length ? e.cells : names.flatMap((a) => a.cells || []);
  const open = cells.filter((c) => isOpen(c) && ids.includes(c.id)).map((c) => ({ id: c.id, title: name(c) }));
  sheet.open(earthDetail(e, { artists: names.map((a) => al(a, 'name')).join(' · '), cells: open, open: 'data-open', want: true }), 'earth');
}
// 아티스트 플래닛 맨 위: 작가들의 지금 진행 중인 전시 — 오프라인 먼저, 그다음 들어갈 수 있는 온라인 전시
function nowShowsHTML(list) {
  const ids = new Set(list.map((a) => a.id)), off = earthNow().filter((e) => e.artists.some((id) => ids.has(id)));
  const on = [...new Set(list.flatMap((a) => a.open))];
  if (!off.length && !on.length) return '';
  return `<section class="tv-sec eth-now">${rowH(ew('nowShows'))}<div class="tv-row">${off.map(earthCard).join('')}${on.map((c) => `<button class="eth-card" data-detail="${esc(c.id)}"><span class="eth-art">${artOf(c).thumb ? `<img src="${esc(artOf(c).thumb)}" alt="" loading="lazy" decoding="async">` : `<img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" alt="" decoding="async">`}<em class="soon">${ew('online')}</em></span><b>${esc(name(c))}</b><small>${esc(c.artist || '')}</small></button>`).join('')}</div></section>`;
}
function homeHTML() {
  const earth = earthList();
  if ((homeCat === 'earth' && !earth.length) || homeCat === 'video' || homeCat === 'read') homeCat = 'home';
  const top = `<header class="tv-top"><b class="tv-logo nb-brand-word">ARTMOS</b><div class="icons"><button data-search aria-label="${t('전시 검색')}">${searchIcon}</button>${bell()}</div></header>
    <nav class="tv-cats" aria-label="${esc(ht('홈'))}">${HOME_CATS.filter(([id]) => id !== 'earth' || earth.length).map(([id, k]) => `<button data-cat="${id}" class="${homeCat === id ? 'on' : ''}" aria-pressed="${homeCat === id}">${esc(id === 'earth' ? ew('row') : id === 'all' ? ew('onShows') : ht(k))}</button>`).join('')}</nav>`;
  const k = viewMonth || thisMonth(), picks = picksFor(k), open = cells.filter(isOpen);
  if (homeCat === 'all') {
    const list = [...open.slice().reverse(), ...cells.filter((c) => !isOpen(c))];
    return `<div class="tv-home">${top}<section class="tv-sec">${rowH(ew('onShows'))}<div class="tv-grid">${list.map((c) => `<button class="tv-card" data-detail="${esc(c.id)}">${tvPoster(c)}</button>`).join('')}</div></section></div>`;
  }
  if (homeCat === 'earth') return `<div class="tv-home">${top}<section class="tv-sec">${rowH(ew('row'))}<p class="eth-lead">${ew('lead')}</p><div class="eth-rows">${earth.map(earthRow).join('')}</div></section></div>`;
  const L = allLinks(), yt = L.filter((l) => l.type === 'youtube' && ytId(l.url)), rd = L.filter((l) => !(l.type === 'youtube' && ytId(l.url)));
  if (homeCat === 'video') return `<div class="tv-home">${top}<section class="tv-sec">${rowH(ht('함께 보기'))}${yt.length ? `<div class="tv-vgrid">${yt.map(ytCard).join('')}</div>` : `<p class="empty">${ht('아직 영상이 없어요.')}</p>`}</section></div>`;
  if (homeCat === 'read') return `<div class="tv-home">${top}<section class="tv-sec">${rowH(ht('함께 읽기'))}${rd.length ? `<div class="tv-rlist">${rd.map(rdCard).join('')}</div>` : `<p class="empty">${ht('아직 기사가 없어요.')}</p>`}</section></div>`;

  const heroList = (picks.length ? picks : open.slice().reverse()).filter(Boolean);
  const rank = [...new Set([...heroList, ...open.slice().reverse()])].filter(isOpen).slice(0, 20);
  const p = me(), seen = Object.entries(hist()).map(([id, x]) => [cells.find((c) => c.id === id), x]).filter(([c]) => c && isOpen(c)).sort((a, b) => (b[1].last || 0) - (a[1].last || 0));
  const soon = cells.filter((c) => c.status === 'coming');
  return `<div class="tv-home">${top}
    <section class="tv-hero" aria-label="${esc(ht('이번 달 행성'))}"><div class="tv-hero-track">${heroList.map((c) => { const A = artOf(c); return A.poster ? `
      <button class="tv-hcard tv-hposter" data-detail="${esc(c.id)}" aria-label="${esc(name(c))}">
        <img class="tv-hp-img" src="${esc(A.poster)}" decoding="async" alt="" draggable="false">
        <span class="tv-hp-shade"></span>
        <span class="tv-hp-copy">${A.logo ? `<img class="tv-hp-logo" src="${esc(A.logo)}" decoding="async" alt="${esc(name(c))}" draggable="false">` : `<b class="tv-hp-title">${esc(name(c))}</b>`}<i>${esc(playOf(c).q || c.subtitle || '')}</i>${A.by ? `<small class="tv-hp-by">${esc(A.by)}</small>` : ''}</span>
      </button>` : `
      <button class="tv-hcard" data-detail="${esc(c.id)}" style="--c:${esc(c.color || '#b7b7b7')}">
        <span class="tv-hstage"><img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt="" draggable="false"></span>
        <span class="tv-htext"><small>${esc(c.code || '')}${c.artist ? ' · ' + esc(c.artist) : ''}</small><b>${esc(name(c))}</b><i>${esc(c.subtitle || playOf(c).q || '')}</i></span>
      </button>`; }).join('')}</div>
      ${heroList.length > 1 ? `<div class="tv-dots">${heroList.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}</section>
    ${rank.length ? `<section class="tv-sec">${rowH(ht('지금 열린 행성 TOP') + ' ' + rank.length)}<div class="tv-row tv-rank">${rank.map((c, i) => `<button class="tv-rk" data-detail="${esc(c.id)}"><em>${i + 1}</em>${tvPoster(c)}</button>`).join('')}</div></section>` : ''}
    ${earth.length ? `<section class="tv-sec">${rowH(ew('row'), 'data-cat="earth"')}<div class="tv-row">${earth.slice(0, 10).map(earthCard).join('')}</div></section>` : ''}
    ${CLUBS.length ? `<section class="tv-sec">${rowH(cw('row'), 'data-club-go=""')}<p class="eth-lead">${esc(cw('lead'))}</p><div class="tv-row">${CLUBS.slice(0, 10).map(clubCard).join('')}</div></section>` : ''}
    ${seen.length ? `<section class="tv-sec">${rowH((p && p.nick ? p.nick : '') + ht('님이 보던 전시'), 'data-recent')}<div class="tv-row">${seen.map(([c, x]) => { const pr = Math.max(.04, Math.min(1, (x.time || 0) / (readMin(c) * 60))); return `<button class="tv-card tv-cont" data-open="${esc(c.id)}">${tvPoster(c, `<span class="tv-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="tv-prog"><i style="width:${Math.round(pr * 100)}%"></i></span>`)}<span class="tv-cap">${fmtTime(x.time || 0)}</span></button>`; }).join('')}</div></section>` : ''}
    ${soon.length ? `<section class="tv-sec">${rowH(ht('곧 착륙할 행성'), 'data-all')}<div class="tv-row">${soon.map((c) => `<button class="tv-card" data-detail="${esc(c.id)}">${tvPoster(c)}</button>`).join('')}</div></section>` : ''}
    <p class="tv-foot">ARTMOS · BY VALIX LAB</p>
  </div>`;
}
function bindHero() {
  const track = view.querySelector('.tv-hero-track'); if (!track) return;
  const dots = [...view.querySelectorAll('.tv-dots i')];
  // 카드가 가운데 오면 로고·설명이 차례로 떠오름 (떠나면 다시 숨겨 다음에 또 떠오름)
  const cards = [...track.querySelectorAll('.tv-hcard')];
  if (motionQuery.matches || !('IntersectionObserver' in window)) cards.forEach((card) => card.classList.add('in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.intersectionRatio >= .7) e.target.classList.add('in'); else if (e.intersectionRatio < .25) e.target.classList.remove('in');
    }), { root: track, threshold: [0, .25, .7, 1] });
    cards.forEach((card) => io.observe(card));
  }
  track.addEventListener('scroll', () => {
    const w = track.firstElementChild ? track.firstElementChild.offsetWidth + 12 : 1, i = Math.round(track.scrollLeft / w);
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
  }, { passive: true });
}

const TAB_I = { home: 0, artists: 1, club: 2, shop: 3, my: 4 };
function go(next, keepScroll) {
  if (!Object.hasOwn(screens, next)) return;
  const previous = tab, oldScroll = scrollY;
  if (!view.hidden) tabScroll[previous] = oldScroll;
  stopViewEffects(); applyPendingData(false);
  tab = next; view.hidden = false; tabsEl.hidden = false;
  view.className = 'vx-view'; view.innerHTML = screens[tab]();
  showClub(tab === 'club', previous !== next);
  let i = 0;
  view.querySelectorAll('.mc-top, .mc-lines, .mc-foot, .hero, .page-h, .sp-lead, .sp-note, .sp-art, .sp-card, .rw-h, .sec-h, .sec-sub, .card, .gcard, .play, .shelf, .lockcard, .mission, .me, .stat2, .row, .chips, .about, .hscroll.mini, .empty').forEach((el) => {
    el.classList.add('rv'); el.style.animationDelay = `${Math.min(i++, 14) * 45}ms`;
  });
  if (tab === 'home') {
    const elements = [...view.querySelectorAll('.mag-art > *, .mag-sec > *')];
    if ('IntersectionObserver' in window && !motionQuery.matches) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('in'); revealIO?.unobserve(entry.target); } });
      }, { threshold: .12 });
      elements.forEach((el) => { el.classList.add('rs'); revealIO.observe(el); });
    } else elements.forEach((el) => el.classList.add('in'));
  }
  tabsEl.querySelectorAll('[data-tab]').forEach((button) => {
    const selected = button.dataset.tab === tab;
    button.classList.toggle('on', selected); button.setAttribute('aria-current', selected ? 'page' : 'false');
  });
  tabsEl.querySelector('.ind').style.transform = `translateX(${TAB_I[tab] * 100}%)`;
  const targetScroll = keepScroll && previous === next ? oldScroll : previous !== next ? tabScroll[next] : 0;
  scrollTo(0, targetScroll);
  if (tab === 'home') bindHero();
  tlx = tly = 9; bindTilt();
  countdownNodes = [...view.querySelectorAll('[data-left]')].map((el) => ({ el, cell: cells.find((c) => c.id === el.dataset.left) }));
  syncRuntime(); syncPreferenceControls();
}

/* ---------- 클럽 탭(2026-12-17 소유자: 하단 피드 탭을 클럽으로) ----------
   화면은 웹 club.html(앱을 다시 내지 않아도 고칠 수 있음), 신청·찜은 작가 페이지 클럽과 같은 표. 로그인은 토큰만 건넴. */
const clubPane = $('#clubpane'), clubFrame = $('#clubframe'), clubWait = $('#club-wait');
let clubUser = null, clubFor = null, clubTimer = 0; // clubFor = 지금 틀이 열린 때의 로그인(없으면 '')
const clubOrigin = () => new URL(web('club.html'), location.href).origin;
const tellClub = (type, more) => { try { clubFrame.contentWindow.postMessage({ type: 'artmos:club-' + type, ...more }, clubOrigin()); } catch (e) {} };
function loadClub() {
  const u = new URL(web('club.html'), location.href);
  u.searchParams.set('tab', '1'); u.searchParams.set('app', '1'); u.searchParams.set('lang', lang);
  clubPane.classList.remove('ready', 'late'); clubWait.textContent = tw('클럽을 불러오는 중…');
  clubFor = clubUser || ''; clearTimeout(clubTimer);
  clubTimer = setTimeout(() => { clubPane.classList.add('late'); clubWait.innerHTML = `${esc(tw('클럽을 불러오지 못했어요.'))}<button data-club-retry>${esc(t('다시 시도'))}</button>`; }, 12000);
  try { clubFrame.contentWindow.location.replace(u.href); } catch (e) { clubFrame.src = u.href; }
}
function showClub(on, entering) {
  clubPane.hidden = !on; if (!on) return;
  clubPane.style.setProperty('--tabs-h', tabsEl.offsetHeight + 'px');
  if (clubFor !== (clubUser || '')) loadClub(); // 처음이거나 로그인이 바뀌었으면 새로
  else if (entering) tellClub('show');
}
addEventListener('resize', () => { if (tab === 'club' && tabsEl.offsetHeight) clubPane.style.setProperty('--tabs-h', tabsEl.offsetHeight + 'px'); });
clubWait.addEventListener('click', (e) => { if (e.target.closest('[data-club-retry]')) loadClub(); });
AU.onAuth?.((u) => { clubUser = (u && u.id) || null; if (tab === 'club' && !view.hidden && clubFor !== null && clubFor !== (clubUser || '')) loadClub(); });
addEventListener('message', (e) => {
  const d = e.data; if (e.source !== clubFrame.contentWindow || e.origin !== clubOrigin() || !d) return;
  if (d.type === 'artmos:club-ready') { clearTimeout(clubTimer); clubPane.classList.add('ready'); tellClub('safe', { top: safeTop() }); if (clubWant) { tellClub('open', { id: clubWant }); clubWant = ''; } }
  else if (d.type === 'artmos:need-token') AU.accessToken().then((token) => { try { clubFrame.contentWindow.postMessage({ type: 'artmos:token', token }, clubOrigin()); } catch (er) {} });
  else if (d.type === 'artmos:open-artist' && typeof d.id === 'string' && /^[\w-]{1,60}$/.test(d.id)) openArtist(d.id, '#club');
  else if (d.type === 'artmos:open-exhibit' && typeof d.id === 'string') { const c = cellById(d.id); if (c && isOpen(c)) openExhibit(c); }
  else if (d.type === 'artmos:go-tab' && Object.hasOwn(TAB_I, d.tab)) go(d.tab);
});

tabsEl.addEventListener('click', (e) => {
  const button = e.target.closest('[data-tab]');
  if (button) {
    const next = button.dataset.tab;
    if (next === tab && !view.hidden && !(next === 'home' && viewMonth)) {
      if (next === 'club') { tellClub('top'); return; }
      scrollTo({ top: 0, behavior: motionQuery.matches ? 'auto' : 'smooth' }); return;
    }
    if (next === 'home') { viewMonth = ''; coverIdx = 0; }
    go(next);
  } else if (e.target.closest('[data-orb]')) openExhibit(featured());
});

function tickCountdown() {
  for (const { el, cell } of countdownNodes) {
    const value = left(cell);
    if (el.textContent !== value) el.textContent = value;
    let end = weekEnd();
    if (cell?.ends && /^\d{4}-\d{2}-\d{2}$/.test(cell.ends)) end = Math.min(end, new Date(cell.ends + 'T23:59:59').getTime());
    el.classList.toggle('urgent', end - Date.now() < DAY);
  }
}
function syncRuntime() {
  const foreground = nativeActive && !document.hidden;
  const active = foreground && viewer.hidden && ob.hidden && !view.hidden && !sheet.isOpen;
  document.body.classList.toggle('vx-paused', !foreground || !viewer.hidden || sheet.isOpen);
  document.body.classList.toggle('exhibit-open', !viewer.hidden);
  view.inert = tabsEl.inert = clubPane.inert = !viewer.hidden || sheet.isOpen;
  ob.inert = !viewer.hidden || sheet.isOpen;
  if (active && tab !== 'club') sky.start(); else sky.stop();
  if (active && tab === 'home' && !motionQuery.matches) scheduleTilt();
  else { cancelAnimationFrame(tiltRaf); tiltRaf = 0; }
  if (active && tab === 'play') {
    if (!ticker) { tickCountdown(); ticker = setInterval(tickCountdown, 1000); }
  } else { clearInterval(ticker); ticker = 0; }
  landing.setActive(foreground);
  const watching = foreground && current && !viewer.hidden && $('#landing').hidden;
  if (watching) { if (!enteredAt) enteredAt = Date.now(); }
  else flushWatchTime();
}


// 화면·시트 공통 버튼
function onAction(e) {
  const q = (selector) => { const candidate = e.target.closest(selector); return candidate && e.currentTarget.contains(candidate) ? candidate : null; };
  const byId = (id) => cells.find((x) => x.id === id);
  let b;
  if (SHOP.shopAction(e, { sheet, toast, refresh: shopRefresh, login: () => showOB('login') })) return true;
  if (q('[data-ver]')) { // 버전을 7번 누르면 이 기기에서 결제 시험 모드(돈은 안 나감) — 앱 안에서는 끔(애플 심사 2.1(b): 인앱결제 상품 없이 구독 화면이 보이면 반려)
    if (IN_SHELL) return true;
    verTaps = Date.now() - verAt < 1500 ? verTaps + 1 : 1; verAt = Date.now();
    if (verTaps >= 7) { verTaps = 0; try { localStorage.setItem('artmos-paytest', '1'); } catch (e) {} toast('결제 시험 모드를 켰어요. 실제 결제는 아니에요.'); setTimeout(() => location.reload(), 900); }
    return true;
  }
  if (q('[data-paytest-off]')) { try { localStorage.removeItem('artmos-paytest'); sessionStorage.removeItem('nebula-paytest'); } catch (e) {} toast('결제 시험 모드를 껐어요.'); setTimeout(() => location.replace(location.pathname), 900); return true; }
  if ((b = q('[data-pay]'))) { openPay(byId(b.dataset.pay)); return true; }
  if ((b = q('[data-pay-opt]'))) { const c = byId(payCell); if (c) sheet.open(MB.paySheetHTML(payView(c), b.dataset.payOpt, artOf(c).thumb), 'pay'); return true; }
  if ((b = q('[data-pay-go]'))) { doPay(b); return true; }
  if (q('[data-membership]')) { sheet.open(MB.membershipHTML(), 'membership'); return true; }
  if (q('[data-mb-buy], [data-mb-restore], [data-mb-reset]')) { MB.handleMembershipClick(e, { notify: toast, refresh: () => { if (sheet.isOpen) sheet.open(MB.membershipHTML(), 'membership'); if (tab === 'my') go('my', true); } }); return true; }
  if ((b = q('[data-land]'))) { const c = byId(b.dataset.land); sheet.close({ restoreFocus: false }); openExhibit(c); return true; }
  if ((b = q('[data-open]'))) { const c = byId(b.dataset.open); if (c && isOpen(c)) { if (sheet.isOpen) sheet.close({ restoreFocus: false }); openExhibit(c); } return true; }
  if ((b = q('[data-detail]'))) { const c = byId(b.dataset.detail); if (c) detailSheet(c); return true; }
  if ((b = q('[data-club-go]'))) { clubWant = b.dataset.clubGo; go('club'); if (clubWant && clubPane.classList.contains('ready')) { tellClub('open', { id: clubWant }); clubWant = ''; } return true; }
  if ((b = q('[data-earth]'))) { // 작가 이름·온라인 전시를 이으려면 작가 목록이 필요
    const e2 = earthById(b.dataset.earth), rev = sheet.revision; if (!e2) return true;
    if (ARTISTS) earthSheet(e2); else loadArtists().catch(() => {}).then(() => { if (sheet.revision === rev && viewer.hidden) earthSheet(e2); });
    return true;
  }
  if ((b = q('[data-earth-want]'))) {
    const on = toggleWant(b.dataset.earthWant); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.textContent = ew(on ? 'wanted' : 'want');
    if (tab === 'my') go('my', true); return true;
  }
  if ((b = q('[data-like]'))) {
    toggleLike(b.dataset.like); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    if (tab === 'my') go('my', true); return true;
  }
  if ((b = q('[data-share]'))) { const cell = byId(b.dataset.share); if (cell) exhibitShare.share(cell); return true; }
  if ((b = q('[data-cover]'))) { changeCover(Number(b.dataset.cover), null, b.dataset.cover); return true; }
  if ((b = q('[data-cover-index]'))) { changeCover(0, Number(b.dataset.coverIndex), 'index:' + b.dataset.coverIndex); return true; }
  if ((b = q('[data-cat]'))) { homeCat = b.dataset.cat; if (sheet.isOpen) sheet.close({ restoreFocus: false }); tabScroll.home = 0; go('home'); return true; }
  if ((b = q('[data-gotab]'))) { go(b.dataset.gotab); return true; }
  if (q('[data-scr-go]')) { const inp = view.querySelector('[data-scr-code]'), c = (inp && inp.value || '').replace(/\D/g, ''); if (c.length !== 6) { toast('숫자 6자리를 넣어 주세요'); inp && inp.focus(); } else { inp.blur(); openRemote(c); } return true; }
  if ((b = q('[data-aplanet]'))) { openArtist(b.dataset.aplanet); return true; }
  if ((b = q('[data-asort]'))) { artistSort = b.dataset.asort; try { localStorage.setItem('valix-artist-sort', artistSort); } catch (er) {} go('artists', true); return true; }
  if (q('[data-scr-copy]')) { (navigator.clipboard ? navigator.clipboard.writeText(SCREEN_URL) : Promise.reject()).then(() => toast('주소를 복사했어요'), () => toast(SCREEN_URL)); return true; }
  if (q('[data-scr-share]')) { if (navigator.share) navigator.share({ title: 'ARTMOS SCREEN', url: SCREEN_URL }).catch(() => {}); else toast(SCREEN_URL); return true; }
  if (q('[data-search]')) { discover.open('all', true); return true; }
  if (q('[data-saved]')) { discover.open('liked'); return true; }
  if (q('[data-intro-replay]')) { try { localStorage.removeItem('valix-intro-at'); } catch (e) {} location.reload(); return true; } // 다음에 켤 때가 아니라 지금 바로 전체 인트로
  if (q('[data-motion]')) { motionQuery.setReduced(!motionQuery.requested); syncPreferenceControls(); return true; }
  if ((b = q('[data-jump]'))) { const el = document.getElementById(b.dataset.jump); if (el) { el.scrollIntoView({ block: 'start', behavior: motionQuery.matches ? 'auto' : 'smooth' }); let touched = false; const stop = () => { touched = true; }; ['touchstart', 'wheel'].forEach((ev) => addEventListener(ev, stop, { once: true, passive: true })); [500, 1100].forEach((ms) => setTimeout(() => { if (!touched && Math.abs(el.getBoundingClientRect().top - 20) > 12) el.scrollIntoView({ block: 'start', behavior: 'auto' }); }, ms)); } return true; } // 화면 밖 섹션을 늦게 그려도 정확히 도착
  if (q('[data-noti]')) { notiSheet(); return true; }
  if (q('[data-read]')) { store.set('valix-noti', vol()); sheet.close(); go(tab, true); return true; }
  if (q('[data-recent]')) {
    const seen = Object.entries(hist()).filter(([id]) => byId(id)).sort((a, b2) => b2[1].last - a[1].last);
    sheet.open(`<div class="sh-h"><h3>${t('최근 본 전시')}</h3></div>${seen.length ? `<div class="noti">${seen.map(([id, x]) => { const c = byId(id); return `<button class="nrow" data-detail="${esc(id)}"><img data-pl="${esc(planetKey(c))}" src="${planetSrc(c)}" decoding="async" alt=""><span><b>${esc(name(c))}</b><small>${fmtTime(x.time || 0)} · ${new Date(x.last).toLocaleDateString(lang)}</small></span></button>`; }).join('')}</div>` : `<p class="empty">${t('아직 다녀온 행성이 없어요.')}</p>`}`);
    return true;
  }
  if (q('[data-vols]')) { issueSheet(); return true; }
  if ((b = q('[data-month]'))) { viewMonth = b.dataset.month === thisMonth() ? '' : b.dataset.month; coverIdx = 0; sheet.close(); go('home'); return true; }
  if ((b = q('[data-yt]'))) {
    const id = b.dataset.yt;
    const sh = sheet.open(`<div class="yt-player">${videoHTML(`https://youtu.be/${id}`, { w: 1280 })}</div><p class="yt-title">${esc(b.dataset.ytt)}</p><div style="padding:16px 24px 0"><a class="btn line" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">${t('YouTube에서 보기')} ↗</a></div>`, 'video');
    mountVideos(sh); playVideo(sh.querySelector('.vx-v'));
    return true;
  }
  if (q('[data-all]')) { discover.open('all'); return true; }

  if ((b = q('[data-how]'))) {
    detailSheet(byId(b.dataset.how));
    const target = sheet.el.querySelector('.dt-how');
    setTimeout(() => { if (target?.isConnected && sheet.isOpen && sheet.el.contains(target)) sheet.el.scrollTo({ top: target.offsetTop - 40, behavior: motionQuery.matches ? 'auto' : 'smooth' }); }, 380);
    return true;
  }
  if (q('[data-guide]')) {
    sheet.open(`<div class="sh-h"><h3>${t('참여 방법')}</h3></div><ol class="guide">${['매주 월요일 새 Vol.이 열려요.', '그 주에 행성 한 곳 이상 착륙하면 그 주의 책이 채워져요.', '한 주에 서로 다른 행성 3곳에 착륙하면 스탬프가 완성돼요.', '3주 연속으로 책을 채우면 항해 리포트가 열려요.'].map((s, i) => `<li><em>${i + 1}</em>${t(s)}</li>`).join('')}</ol><p class="small" style="padding:0 24px">${t('스탬프와 기록은 이 기기에만 저장돼요.')}</p><div style="padding:20px 24px 0"><button class="btn line" data-close>${t('닫기')}</button></div>`);
    return true;
  }
  if (q('[data-report]')) {
    const { streak } = streakInfo(), h = Object.entries(hist()).filter(([id]) => byId(id)).sort((a, b2) => (b2[1].time || 0) - (a[1].time || 0)), v = visits();
    if (streak < 3) { toast(`${t('연속')} ${streak}/3${t('주')} — ${t('3주 연속으로 책을 채우면 항해 리포트가 열려요.')}`); return true; }
    const top = h[0] && byId(h[0][0]);
    sheet.open(`<div class="sh-h"><h3>${t('항해 리포트')}</h3></div><div class="report">${top ? `<img data-pl="${esc(planetKey(top))}" src="${planetSrc(top)}" decoding="async" alt="">` : ''}<p>${t('가장 오래 머문 행성')}<b>${top ? esc(name(top)) : '-'}</b></p><p>${t('처음 착륙한 날')}<b>${v[0] ? new Date(v[0].at).toLocaleDateString(lang) : '-'}</b></p><p>${t('다녀온 행성')}<b>${h.length}</b></p></div>`);
    return true;
  }
  if (q('[data-rename]')) { showOB('nick'); return true; }
  if ((b = q('[data-acct]'))) {
    const k = b.dataset.acct;
    if (k === 'login') showOB('login');
    else if (k === 'logout') AU.signOut().then(() => { try { localStorage.removeItem('valix-intro-at'); } catch (e) {} location.reload(); }); // 로그아웃하면 인트로부터 다시(로그인 전에는 늘 인트로)
    else if (k === 'delete') sheet.open(AU.deleteConfirmHTML(), 'confirm');
    else if (k === 'delete-go') { b.disabled = true; AU.deleteAccount().then(() => { sheet.close(); store.set('valix-onboarded', false); store.set('valix-me', null); toast(AU.at('deleted')); setTimeout(() => location.replace('app.html'), 900); }).catch(() => { b.disabled = false; toast(AU.at('eNet')); }); } // 지우면 처음(인트로→로그인)부터
    return true;
  }
  if ((b = q('[data-lang]'))) { if (b.dataset.lang !== lang) { try { localStorage.setItem('xpace-lang', b.dataset.lang); } catch (er) {} location.reload(); } return true; }
  if (q('[data-clear]')) {
    sheet.open(`<div class="sh-h"><h3>${t('관람 기록을 지울까요?')}</h3></div><div class="nb-danger"><p>${t('항해명과 좋아요는 유지돼요. 관람 시간과 스탬프만 삭제됩니다.')}</p><div class="nb-confirm-actions"><button class="btn line" data-close>${t('취소')}</button><button class="btn black" data-confirm-clear>${t('기록 삭제')}</button></div></div>`, 'confirm');
    return true;
  }
  if (q('[data-confirm-clear]') && sheet.el.classList.contains('confirm')) {
    store.set('valix-history', {}); store.set('valix-visits', []); sheet.close(); toast(t('기록을 지웠어요.')); go(tab, true); return true;
  }
  return false;
}
view.addEventListener('click', onAction);
sheet.el.addEventListener('submit', (e) => SHOP.shopSubmit(e, { sheet, toast, refresh: shopRefresh, login: () => showOB('login') }));
// 컬렉트(아트 판매): 작품 목록은 뒤에서 받고, 받으면 보고 있는 탭만 다시 그림
function shopRefresh(name) { if (tab === name && !view.hidden) go(name, true); }
{ const lab = tabsEl.querySelector('[data-tab="shop"] span'); if (lab) lab.textContent = SHOP.st('tab'); }
SHOP.loadShop().then(() => { if (tab === 'shop' || tab === 'my') shopRefresh(tab); });
sheet.el.addEventListener('click', onAction);

// 포스터 그림이 다 오면 빈칸 빛(스켈레톤)을 멈춤
// 포스터 그림을 못 받으면(끊김) 한 번 더 받아 봄
document.addEventListener('error', (e) => { const el = e.target; if (!el || !el.classList || !(el.classList.contains('tv-art') || el.classList.contains('tv-hp-img')) || el.dataset.retry) return; el.dataset.retry = '1'; const u = el.getAttribute('src') || ''; setTimeout(() => { el.src = u + (u.includes('?') ? '&' : '?') + 'r=' + Date.now(); }, 600); }, true);
document.addEventListener('load', (e) => { const el = e.target; if (el && el.classList && (el.classList.contains('tv-art') || el.classList.contains('tv-hp-img')) && el.parentElement) el.parentElement.classList.add('ld'); }, true);
/* ---------- 전시 보기 ---------- */
const viewer = $('#viewer'), frame = $('#frame');
let current = null, enteredAt = 0, frameRaf = 0, waitingForBack = false, queuedExhibit = null;
function flushWatchTime() {
  if (!current || !enteredAt) return;
  const seconds = Math.max(0, Date.now() - enteredAt) / 1000;
  enteredAt = 0;
  const h = hist(), record = h[current.id] || {};
  record.time = (record.time || 0) + seconds; record.last = Date.now(); h[current.id] = record;
  store.set('valix-history', h);
}
function replaceFrame(url) {
  try { frame.contentWindow.location.replace(url); }
  catch { frame.src = url; }
}
// 전시 주소. 앱 틀(껍데기 안)에서는 전시가 웹 주소(다른 출처)라 기기 저장값이 따로 놀아서 언어·소리·항해명을 주소로 넘겨줌
function exhibitUrl(c) {
  if (!IN_SHELL) return href(c);
  const u = new URL(web(href(c)));
  u.searchParams.set('lang', lang); u.searchParams.set('app', '1');
  if (MB.ENABLED && MB.isPaid(c) && MB.canView(c)) u.searchParams.set('ent', '1'); // 결제 확인됨(멤버십·티켓·패스)
  if (MB.ENABLED) u.searchParams.set('tk', '1'); // 이 앱은 전시 티켓을 팔 수 있음(없으면 전시가 잠기지 않음)
  if (MB.TEST) u.searchParams.set('paytest', '1'); // 시험 모드면 전시 안 잠금·'결제하고 이어 보기'도 보이게
  try { if (localStorage.getItem('xpace-sound') === 'off') u.searchParams.set('snd', 'off'); } catch (e) {}
  const m = me(); if (m && m.nick) u.searchParams.set('me', m.nick);
  return u.href;
}
function loadExhibitFrame(c) {
  cancelAnimationFrame(frameRaf); replaceFrame('about:blank');
  frameRaf = requestAnimationFrame(() => { frameRaf = 0; if (current === c && !viewer.hidden) replaceFrame(exhibitUrl(c)); });
}
// 앱 틀 안: 전시(다른 출처 iframe)는 아이폰이 기울기·움직임 신호를 직접 받지 못함 → 앱 화면이 받아서 그대로 넘겨줌
let relayOn = false;
const xyz = (v) => v ? { x: v.x, y: v.y, z: v.z } : null;
const relay = (msg) => { if (!viewer.hidden && frame.contentWindow) try { frame.contentWindow.postMessage(msg, '*'); } catch (e) {} };
const sensorAsk = $('#sensor-ask');
const showSensorAsk = (v) => { if (sensorAsk) sensorAsk.hidden = !v || sensor.on || !NEEDS_SENSOR_ASK; };
function startSensorRelay(fromTap = true) {
  if (!IN_SHELL || !IS_MOBILE) return;
  if (fromTap) sensor.enable().then((on) => { if (!on && !viewer.hidden) showSensorAsk(true); }); // 사용자가 누른 순간(착륙하기) 안에서 권한 요청
  else if (!sensor.on) showSensorAsk(true); // 전시가 센서를 원하는데 아직 꺼져 있음 → 누를 버튼을 띄움(누르지 않은 때 물으면 아이폰이 무시함)
  if (relayOn) return; relayOn = true;
  addEventListener('deviceorientation', (e) => relay({ type: 'artmos:sensor', o: { alpha: e.alpha, beta: e.beta, gamma: e.gamma, absolute: e.absolute, webkitCompassHeading: e.webkitCompassHeading } }), true);
  addEventListener('deviceorientationabsolute', (e) => relay({ type: 'artmos:sensor', a: { alpha: e.alpha } }), true);
  addEventListener('devicemotion', (e) => relay({ type: 'artmos:sensor', m: { acceleration: xyz(e.acceleration), accelerationIncludingGravity: xyz(e.accelerationIncludingGravity), rotationRate: e.rotationRate ? { alpha: e.rotationRate.alpha, beta: e.rotationRate.beta, gamma: e.rotationRate.gamma } : null } }), true);
}
/* ---------- 마이크 중계(2026-12-03 소유자: 음성 센서가 계속 막힘) ----------
   전시는 다른 출처(웹) iframe 안이라 아이폰 웹뷰가 그 안의 마이크를 막거나 매번 따로 묻는 일이 있음.
   → 마이크는 앱 화면(capacitor://localhost)이 직접 받고, 소리 조각(시간 파형 2048개, 초당 30번)만 전시에 넘김.
   전시 쪽(js/mic-relay.js)은 이 조각으로 지금까지와 똑같이 분석함. 소리는 기기 밖으로 나가지 않음. */
let micR = null;
const micAsk = $('#mic-ask');
const micState = (state, name = '') => relay({ type: 'artmos:mic-state', state, name });
const nativeMic = () => { try { const P = window.Capacitor && window.Capacitor.Plugins; return P && P.ArtmosMic && window.Capacitor.isPluginAvailable && window.Capacitor.isPluginAvailable('ArtmosMic') ? P.ArtmosMic : null; } catch (e) { return null; } };
function stopMicRelay() {
  if (!micR) return;
  if (micR.native) { // 앱이 직접 받던 마이크(통화 모드 없음) — 끄면 앱이 소리 설정을 재생으로 되돌림
    const m = micR; micR = null; if (micAsk) micAsk.hidden = true;
    try { m.subs.forEach((h) => h && h.remove && h.remove()); } catch (e) {}
    try { m.plugin.stop(); } catch (e) {}
    return;
  }
  clearInterval(micR.timer); try { micR.stream.getTracks().forEach((t) => t.stop()); } catch (e) {} try { micR.ac.close(); } catch (e) {}
  micR = null; if (micAsk) micAsk.hidden = true;
  setTimeout(() => { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} }, 120); // 통화 소리에서 원래 재생으로(2026-12-04)
}
function micBuild() { // 소리 장치는 마이크를 받은 뒤에 만듦(먼저 만들면 아이폰에서 멈추거나 0만 받는 일이 있음)
  try { micR.ac && micR.ac.close(); } catch (e) {}
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0;
  ac.createMediaStreamSource(micR.stream).connect(an);
  const mute = ac.createGain(); mute.gain.value = 0; an.connect(mute); mute.connect(ac.destination);
  Object.assign(micR, { ac, an, buf: new Float32Array(2048), built: performance.now(), zero: 0 });
  try { ac.resume(); } catch (e) {}
}
function b64f32(b64) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Float32Array(u.buffer); }
async function startNativeMic(P) { // 2026-12-05: 웹뷰 getUserMedia는 아이폰을 통화 모드(수화기·작은 소리·끊김)로 바꿈 → 앱이 직접 받음
  micState('asking');
  const m = { native: true, plugin: P, subs: [] }; micR = m;
  try {
    m.subs.push(await P.addListener('frame', (f) => { if (micR !== m || !f || !f.b64) return; relay({ type: 'artmos:mic', sr: f.sr, d: b64f32(f.b64) }); }));
    m.subs.push(await P.addListener('state', (f) => { if (micR === m && f) micState(f.state, f.name || ''); }));
    await P.start();
  } catch (e) {
    if (micR === m) { try { m.subs.forEach((h) => h && h.remove && h.remove()); } catch (er) {} micR = null; }
    const code = (e && (e.code || e.message)) || '';
    if (/denied/.test(code)) { micDenied(); micState('denied', 'native'); return true; }
    return false; // 앱 마이크가 안 되면 예전 방식으로
  }
  if (micR !== m || viewer.hidden) { stopMicRelay(); return true; }
  micState('on'); return true;
}
async function startMicRelay(opt = {}) {
  if (micR && micR.native) { micState('on'); return; }
  if (micR) { try { micR.ac.resume(); } catch (e) {} micState(micR.ac.state === 'running' ? 'on' : 'need-tap'); return; }
  { const P = nativeMic(); if (P && await startNativeMic(P)) return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { micState('error', 'unsupported'); return; }
  micState('asking'); // 권한 창이 떠 있는 동안 전시가 기다리게
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: !!opt.echo, noiseSuppression: false, autoGainControl: false } }); }
  catch (e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) { micDenied(); micState('denied', e.name); return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e2) { if (e2 && /NotAllowed|Security/.test(e2.name)) micDenied(); micState(e2 && /NotAllowed|Security/.test(e2.name) ? 'denied' : 'error', (e2 && e2.name) || 'error'); return; }
  }
  if (viewer.hidden) { stream.getTracks().forEach((t) => t.stop()); return; } // 그 사이 전시를 닫았음
  micR = { stream, rebuilds: 0 }; micBuild();
  micR.timer = setInterval(() => {
    const m = micR; if (!m) return;
    if (m.ac.state !== 'running') { // 멈춤: 깨우고, 오래 멈추면 다시 만들고, 그래도 안 되면 누를 버튼
      try { m.ac.resume(); } catch (e) {}
      if (performance.now() - m.built > 2000 && m.rebuilds < 3) { m.rebuilds++; micBuild(); }
      if (micAsk) micAsk.hidden = false; micState('need-tap'); return;
    }
    if (micAsk && !micAsk.hidden) micAsk.hidden = true;
    m.an.getFloatTimeDomainData(m.buf);
    let z = true; for (let i = 0; i < m.buf.length; i += 16) if (m.buf[i] !== 0) { z = false; break; }
    if (z) { if (!m.zero) m.zero = performance.now(); else if (performance.now() - m.zero > 1500 && m.rebuilds < 3) { m.rebuilds++; micBuild(); } return; }
    m.zero = 0;
    relay({ type: 'artmos:mic', sr: m.ac.sampleRate, d: m.buf.slice() });
  }, 33);
  stream.getAudioTracks().forEach((t) => t.addEventListener('ended', () => { stopMicRelay(); micState('error', 'ended'); }));
  micState('on');
}
// 거절됨: 아이폰은 다시 묻지 않으니 앱 화면 아래 버튼으로 설정을 바로 열게 함(모든 전시 공통)
function micDenied() { // 막혀 있으면 화면 가득 안내 → 설정 열기 → 돌아오면 저절로 다시 시도
  if (micAsk) micAsk.hidden = true;
  let o = $('#mic-blocked');
  if (!o) {
    o = document.createElement('div'); o.id = 'mic-blocked'; o.className = 'vx-mic-blocked';
    o.innerHTML = `<div class="mb-card"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M4 4l16 16"/></svg>
      <h3>${t('마이크가 막혀 있어요')}</h3>
      <p>${t('아이폰은 한 번 거절하면 다시 묻지 않아요. 설정에서 직접 켜 주세요.')}</p>
      <ol><li>${t('아래 [설정 열기]를 누르세요')}</li><li>${t('마이크를 켜세요(초록색)')}</li><li>${t('ARTMOS로 돌아오면 저절로 다시 켜져요')}</li></ol>
      <button class="mb-go" data-mb="go">${t('설정 열기')}</button>
      <button class="mb-sub" data-mb="retry">${t('다시 시도')}</button>
      <button class="mb-sub" data-mb="skip">${t('마이크 없이 보기')}</button></div>`;
    (viewer || document.body).appendChild(o);
    o.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mb]'); if (!b) return;
      if (b.dataset.mb === 'go') { o.dataset.wait = '1'; openAppSettings(); }
      else if (b.dataset.mb === 'retry') { o.hidden = true; startMicRelay(); }
      else o.hidden = true;
    });
  }
  o.hidden = false;
}
if (micAsk) micAsk.addEventListener('click', () => { if (micR) { try { micR.ac && micR.ac.resume(); } catch (e) {} micAsk.hidden = true; } else startMicRelay(); });
// 마이크를 한 번 '허용 안 함'으로 누르면 아이폰은 다시 묻지 않음 → 이 앱의 설정 화면을 바로 엶
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (micR && micR.ac) { try { micR.ac.resume(); } catch (e) {} }
  const o = $('#mic-blocked'); // 설정에서 돌아옴 → 바로 다시 받아 봄
  if (o && !o.hidden && o.dataset.wait && !viewer.hidden) { o.dataset.wait = ''; o.hidden = true; setTimeout(() => startMicRelay(), 300); }
});
function openAppSettings() { // 아이폰: 이 앱의 설정 화면 / 안드로이드: 앱 정보
  try { const C = window.Capacitor; if (C && C.getPlatform && C.getPlatform() === 'android') { location.href = 'intent:#Intent;action=android.settings.APPLICATION_DETAILS_SETTINGS;data=package:lab.valix.artmos;end'; return; } } catch (e) {}
  try { location.href = 'app-settings:'; } catch (e) {}
}

/* ---------- 결제(전시 티켓·작가전 패스·멤버십) ---------- */
let payCell = '';
let verTaps = 0, verAt = 0;
const cellById = (id) => cells.find((x) => x.id === id);
window.__artmosHasCell = (id) => !!cellById(id); // 컬렉트 작품 상세의 '전시 보기'는 앱에서 들어갈 수 있는 전시일 때만(app-shop.js)
// 작가전 패스는 든 전시가 모두 열려 있을 때만 팖
const packNames = (c) => { const l = MB.PACK.map(cellById); return MB.PACK.includes(c.id) && l.every((x) => x && isOpen(x)) ? l.map(name) : null; };
const payView = (c) => ({ id: c.id, title: name(c), code: c.code, artist: c.artist, pack: packNames(c) });
async function openPay(c) {
  if (!c) return;
  // 실제 결제(스토어)는 로그인한 회원만 — 멤버십이 계정에 묶여 웹·앱 어디서나 이어지게
  if (MB.STORE_READY() && AU.AUTH_ON && !(await AU.currentUser())) { toast(MB.mt('needLogin')); sheet.close({ restoreFocus: false }); showOB('login'); return; }
  payCell = c.id; sheet.open(MB.paySheetHTML(payView(c), 'ticket', artOf(c).thumb), 'pay');
}
async function doPay(b) {
  const c = cellById(b.dataset.mbCell); if (!c || b.disabled) return;
  b.disabled = true;
  const ok = await MB.purchase(b.dataset.payGo, c.id);
  b.disabled = false;
  if (!ok) { if (MB.purchaseError()) toast(MB.mt('fail')); return; } // 취소는 조용히
  toast(MB.mt(MB.PAY_DONE[b.dataset.payGo] || 'done', { n: MB.PACK.length }));
  sheet.close({ restoreFocus: false }); openExhibit(c);
}
MB.initStore().catch(() => {});
AU.onAuth?.((u) => { MB.initStore(u && u.id).catch(() => {}); });
view.addEventListener('input', (e) => { const i = e.target.closest && e.target.closest('[data-scr-code]'); if (i) i.value = i.value.replace(/\D/g, '').slice(0, 6); });
view.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.closest && e.target.closest('[data-scr-code]')) { e.preventDefault(); view.querySelector('[data-scr-go]')?.click(); } });
// 아티스트 플래닛 데이터·정렬·열기
let ARTISTS = null, artistSort = 'new', PORTRAITS = {};
try { artistSort = localStorage.getItem('valix-artist-sort') || 'new'; } catch (e) {}
function loadArtists() {
  // 작가 인물 누끼(2026-12-14): 웹 data/portraits.json — 없어도 목록은 그대로
  fetch(web('data/portraits.json'), { cache: 'no-cache' }).then((r) => r.json()).then((d) => { PORTRAITS = d.artists || {}; if (tab === 'artists' && ARTISTS) go('artists', true); }, () => {});
  return fetch(web('data/artists.json?v=3'), { cache: 'no-cache' }).then((r) => r.json()).then((d) => { ARTISTS = d.artists || []; return ARTISTS; });
}
// 작가 사진(누끼·얼굴) 주소와 얼굴 크기 맞춤값 k
function aPortrait(id) {
  const p = PORTRAITS[id]; if (!p || !p.src) return null;
  const v = p.v ? '?v=' + p.v : '', rh = p.face && p.h ? p.face.r * Math.max(p.w, p.h) / p.h * (p.adj || 1) : 0;
  const f = p.face || { x: 0.5, y: 0.25 };
  return { src: web(p.src + v), face: p.face_src ? web(p.face_src + v) : '', st: rh ? `--fh:${(0.15 / rh).toFixed(3)};--fy:${f.y};--fx:${f.x}` : '' };
}
function artistList() {
  const order = (c) => Number(c.order) || 0;
  // 앱에서만 닫은 전시의 작가도 소통(피드)을 위해 보여 줌 — 전시 이름 칩(open)은 앱에서 들어갈 수 있는 전시만
  const pool = cells.concat(APP_HIDDEN);
  const L = ARTISTS.map((a) => { const any = (a.cells || []).map((id) => pool.find((c) => c.id === id)).filter((c) => c && isOpen(c)).sort((x, y) => order(x) - order(y));
    return { ...a, any, open: any.filter((c) => cells.includes(c)), last: any[any.length - 1] }; })
    .filter((a) => a.any.length && ((a.story && a.story.length) || (a.bio && a.bio.length)));
  const key = (a) => String(a.name || '').replace(/\s/g, '');
  if (artistSort === 'name') L.sort((x, y) => String(al(x, 'name')).localeCompare(String(al(y, 'name')), lang));
  else if (artistSort === 'film') L.sort((x, y) => (y.videos || []).length - (x.videos || []).length || order(y.last) - order(x.last));
  else L.sort((x, y) => order(y.last) - order(x.last));
  return L;
}
function openArtist(id, hash = '') { // 작가 페이지를 전시 틀에 띄움 (착륙 화면 없이)
  if (!viewer.hidden) return;
  stopVideos(); current = null; enteredAt = 0;
  const u = new URL(web('artist.html'), location.href);
  u.searchParams.set('id', id); u.searchParams.set('src', 'tab'); u.searchParams.set('app', '1'); u.searchParams.set('lang', lang); u.hash = hash;
  $('#toast').hidden = true; viewer.hidden = false; replaceFrame(u.href);
  history.pushState({ viewer: true }, ''); syncRuntime();
}
const SCREEN_URL = new URL(web('screen.html'), location.href).href;
function openRemote(code) { // 스크린 컨트롤러를 전시 틀에 띄움 (착륙 화면 없이)
  if (!viewer.hidden) return;
  startSensorRelay(); // 누른 순간 안에서 기울기 권한 · 앱 안이면 센서 중계
  stopVideos(); current = null; enteredAt = 0;
  const u = new URL(web('remote.html'), location.href);
  u.searchParams.set('c', code); u.searchParams.set('app', '1'); u.searchParams.set('lang', lang);
  const m = me(); if (m && m.nick) u.searchParams.set('me', m.nick);
  $('#toast').hidden = true; viewer.hidden = false; replaceFrame(u.href);
  history.pushState({ viewer: true }, ''); syncRuntime();
}
function openExhibit(c) {
  if (!c || !isOpen(c) || !viewer.hidden) return;
  startSensorRelay();
  if (waitingForBack) { queuedExhibit = c; return; }
  stopVideos(); current = c; enteredAt = 0;
  const h = hist(); h[c.id] = { ...(h[c.id] || {}), last: Date.now(), visits: ((h[c.id] && h[c.id].visits) || 0) + 1 }; store.set('valix-history', h);
  const v = visits(); v.push({ id: c.id, at: Date.now() }); store.set('valix-visits', v.slice(-500));
  $('#toast').hidden = true; viewer.hidden = false; landing.start(c); loadExhibitFrame(c);
  history.pushState({ viewer: true }, ''); syncRuntime();
}
function closeExhibit(fromPop = false) {
  if (viewer.hidden) return;
  flushWatchTime(); cancelAnimationFrame(frameRaf); frameRaf = 0;
  landing.stop(); showSensorAsk(false); stopMicRelay(); { const o = $('#mic-blocked'); if (o) o.hidden = true; } viewer.hidden = true; replaceFrame('about:blank'); current = null;
  if (!fromPop && history.state?.viewer) { waitingForBack = true; history.back(); }
  go(tab, true);
}
$('#close').addEventListener('click', () => closeExhibit());
if (sensorAsk) sensorAsk.addEventListener('click', () => {
  sensorAsk.disabled = true;
  sensor.enable().then((on) => { sensorAsk.disabled = false; showSensorAsk(!on); toast(on ? t('센서가 켜졌어요. 폰을 기울여 보세요.') : t('센서를 켜지 못했어요. 앱을 완전히 닫았다가 다시 열고 허용을 눌러 주세요.')); });
});
addEventListener('message', (e) => { if (e.source !== frame.contentWindow || !e.data) return; if (e.data.type === 'artmos:close-exhibit') closeExhibit(); else if (e.data.type === 'artmos:need-token') { AU.accessToken().then((token) => { try { frame.contentWindow.postMessage({ type: 'artmos:token', token }, new URL(web('artist.html'), location.href).origin); } catch (er) {} }); } else if (e.data.type === 'artmos:sensor-want') startSensorRelay(false); else if (e.data.type === 'artmos:mic-want') startMicRelay(e.data); else if (e.data.type === 'artmos:mic-stop') stopMicRelay(); else if (e.data.type === 'artmos:open-settings') openAppSettings(); else if (e.data.type === 'artmos:open-exhibit') { const c = cellById(e.data.id); if (c && isOpen(c)) { closeExhibit(); openExhibit(c); } } else if (e.data.type === 'artmos:go-tab' && TAB_I[e.data.tab] != null) { closeExhibit(); go(e.data.tab); } else if (e.data.type === 'artmos:pay') { const c = cellById(e.data.cell) || current; closeExhibit(); openPay(c); } }); // 전시 안 '전시 행성 나가기'
$('#land-cancel').addEventListener('click', () => closeExhibit());
addEventListener('popstate', () => {
  if (waitingForBack) {
    waitingForBack = false;
    const next = queuedExhibit; queuedExhibit = null;
    if (next) openExhibit(next);
  } else closeExhibit(true);
});
// 전시 틀(iframe) 안에서는 아이폰 상태 표시줄 높이가 0으로 보여서, 앱이 잰 값을 전시에 알려 줌 (빛쌀 상단 바 위치)
const safeTop = () => { const pr = document.createElement('div'); pr.style.cssText = 'position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top);visibility:hidden'; document.body.appendChild(pr); const v = parseFloat(getComputedStyle(pr).paddingTop) || 0; pr.remove(); return v; };
frame.addEventListener('load', () => {
  try { const st = safeTop(); if (st > 0) frame.contentWindow.postMessage({ type: 'artmos:safe', top: st }, '*'); } catch (e) {}
  if (!current) return;
  let path = '', full = '';
  try { full = frame.contentWindow.location.href; path = frame.contentWindow.location.pathname; } catch (e) { full = 'cross-origin'; } // 앱 틀 안: 전시가 웹 주소라 안을 못 읽음 → 열린 것으로 봄(나가기는 postMessage)
  if (!full || full === 'about:blank') return;
  if (/\/(index\.html)?$/.test(path) || path.endsWith('/app.html')) { closeExhibit(); return; }
  landing.loaded();
});
const CapApp = window.Capacitor?.Plugins?.App;
if (CapApp) {
  CapApp.addListener('backButton', () => {
    if (sheet.isOpen) sheet.close(); else if (!viewer.hidden) closeExhibit();
    else if (!ob.hidden) showOB('login'); else if (tab !== 'home') go('home'); else CapApp.exitApp();
  });
  CapApp.addListener('appUrlOpen', async ({ url }) => { const r = await AU.finishDeepLink(url); if (r === true) afterLogin(); else if (r === 'error') toast(AU.at('eNet')); }); // 소셜 로그인 뒤 artmos://auth 로 돌아옴
  CapApp.addListener('appStateChange', ({ isActive }) => {
    nativeActive = isActive; syncRuntime(); if (isActive) applyPendingData();
  });
}
document.addEventListener('visibilitychange', () => { syncRuntime(); if (!document.hidden) applyPendingData(); });
addEventListener('pagehide', () => { nativeActive = false; syncRuntime(); });
addEventListener('pageshow', () => { nativeActive = true; syncRuntime(); applyPendingData(); });



/* ---------- 매거진 도우미 ---------- */
let blocks = [], coverIdx = 0;

/* ---------- 월간 호 (data/issues.json + 시트의 month 칸 · watch/read 블록) ---------- */
let ISSUES = {}, viewMonth = '';
const mkey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const thisMonth = () => mkey(new Date());
const LAUNCH_M = '2026-10'; // No.1
const monthDate = (k) => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1); };
const issueNo = (k) => { const [y, m] = k.split('-').map(Number), [y0, m0] = LAUNCH_M.split('-').map(Number); return (y - y0) * 12 + (m - m0) + 1; };
const nextKey = (k) => { const d = monthDate(k); d.setMonth(d.getMonth() + 1); return mkey(d); };
const prevKey = (k) => { const d = monthDate(k); d.setMonth(d.getMonth() - 1); return mkey(d); };
const monthFmt = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long' }), monthNames = {}; // 날짜 형식 도구는 한 번만 만듦
const monthName = (k) => monthNames[k] || (monthNames[k] = monthFmt.format(monthDate(k)) + t('호'));
const byAnyId = (id) => cells.find((c) => c.id === id) || cells.find((c) => c.rooms && c.rooms.some((r) => r.id === id));
const monthsOf = (c) => [c.month, ...(c.rooms || []).map((r) => r.month)].join(',').split(/[,\s]+/).filter(Boolean);
function picksFor(k) {
  const fromJson = ((ISSUES[k] && ISSUES[k].picks) || []).map(byAnyId);
  const fromSheet = cells.filter((c) => monthsOf(c).includes(k));
  let list = [...fromJson, ...fromSheet].filter((c, i, a) => c && isOpen(c) && a.indexOf(c) === i);
  if (!list.length) { const end = monthDate(nextKey(k)); list = cells.filter((c) => isOpen(c) && startOf(c) < end).reverse(); }
  return list;
}
const ytId = (u) => (String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || [])[1];
function linksFor(c, k) {
  const ids = [c.id, ...(c.rooms || []).map((r) => r.id)];
  const j = ((ISSUES[k] && ISSUES[k].links) || []).filter((l) => ids.includes(l.cell));
  const sh = blocksOf(c).filter((b) => (b.type === 'watch' || b.type === 'read') && b.media).map((b) => ({ type: b.type === 'watch' ? 'youtube' : 'article', url: b.media, title: b.title || b.media, source: b.caption || '' }));
  const seen = new Set(); return [...j, ...sh].filter((l) => !seen.has(l.url) && seen.add(l.url));
}
function linksHTML(c, k) {
  const L = linksFor(c, k), yt = L.filter((l) => l.type === 'youtube' && ytId(l.url)), ar = L.filter((l) => !(l.type === 'youtube' && ytId(l.url)));
  return (yt.length ? `<div class="art-links"><h4>${t('함께 보기')} <span>${yt.length}</span></h4><div class="yt-row">${yt.map((l) => { const id = ytId(l.url); return `<button class="yt" data-yt="${id}" data-ytt="${esc(l.title)}"><span class="yt-th"><img loading="lazy" src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" decoding="async"><i></i></span><b>${esc(l.title)}</b><small>${esc(l.source || '')}</small></button>`; }).join('')}</div></div>` : '')
    + (ar.length ? `<div class="art-links"><h4>${t('함께 읽기')} <span>${ar.length}</span></h4>${ar.map((l) => `<a class="rd" href="${esc(l.url)}" target="_blank" rel="noopener"><span><b>${esc(l.title)}</b><small>${esc(l.source || '')}</small></span><i>↗</i></a>`).join('')}</div>` : '');
}
function issueSheet() {
  const keys = []; for (let k = thisMonth(); issueNo(k) >= 1; k = prevKey(k)) keys.push(k);
  const cur = viewMonth || thisMonth();
  sheet.open(`<div class="sh-h"><h3>${t('지난 호')}</h3></div><div class="vols">${keys.map((k) => { const P = picksFor(k), f = P[0];
    return `<button class="vrow${cur === k ? ' on' : ''}" data-month="${k}">${f ? `<img data-pl="${esc(planetKey(f))}" src="${planetSrc(f)}" decoding="async" alt="">` : '<span class="ph"></span>'}<span><b>No.${issueNo(k)} · ${esc(monthName(k))}</b><small>${ISSUES[k] && ISSUES[k].title ? esc(ISSUES[k].title) + ' · ' : ''}${P.map((cell) => esc(name(cell))).join(' · ') || '—'}</small></span>${k === thisMonth() ? `<em>${t('진행 중')}</em>` : ''}</button>`; }).join('')}</div>`);
}
const blocksOf = (c) => { const ids = c.rooms ? c.rooms.map((r) => r.id) : [c.id]; return blocks.filter((b) => ids.includes(b.cell_id)); };
const pullQuote = (c) => blocksOf(c).find((b) => b.type === 'quote' && b.body);
const readMin = (c) => Math.max(3, Math.round(blocksOf(c).reduce((s, b) => s + String(b.body || '').length + String(b.title || '').length, 0) / 380) + 2);

/* ---------- 센서로 움직이는 홈 (PC는 마우스로 흉내) ---------- */
const T3 = moreLangs({
  en: { '읽기 시작': 'Start reading', '이번 호': 'In this issue', '분': 'min', '이번 주의 문장': 'Line of the week', '에디터의 편지': 'Editor’s letter', '이번 주에도 행성 {n}곳이 궤도에 올랐습니다.': 'This week, {n} planets entered orbit.', '하루의 작은 고민에서 잠시 고개를 들어, 더 큰 것을 바라보는 시간. 한 행성에 머무는 몇 분이 생각과 마음의 폭을 조금 넓혀 주기를 바랍니다.': 'Look up from the small worries of the day toward something larger. We hope a few minutes on one planet widen your thoughts and heart a little.', '편집실': 'Editors', '다음 호': 'Next issue', '다음 호에서 새로운 행성을 만나요.': 'New planets arrive in the next issue.', '이 행성에 착륙하기': 'Land on this planet', '기울이면 표지가 빛나요 · 흔들면 다음 표지': 'Tilt to light the cover · shake for the next cover', '마우스를 움직이면 표지가 빛나요': 'Move the mouse to light the cover', '다음 표지': 'Next cover' },
  zh: { '읽기 시작': '开始阅读', '이번 호': '本期内容', '분': '分钟', '이번 주의 문장': '本周一句', '에디터의 편지': '编辑来信', '이번 주에도 행성 {n}곳이 궤도에 올랐습니다.': '本周又有 {n} 颗行星进入轨道。', '하루의 작은 고민에서 잠시 고개를 들어, 더 큰 것을 바라보는 시간. 한 행성에 머무는 몇 분이 생각과 마음의 폭을 조금 넓혀 주기를 바랍니다.': '从一天的小烦恼中抬起头，看向更大的事物。愿在一颗行星停留的几分钟，让你的思想与心灵更开阔一些。', '편집실': '编辑部', '다음 호': '下一期', '다음 호에서 새로운 행성을 만나요.': '下一期将迎来新的行星。', '이 행성에 착륙하기': '登陆这颗行星', '기울이면 표지가 빛나요 · 흔들면 다음 표지': '倾斜让封面发光 · 摇晃换下一张封面', '마우스를 움직이면 표지가 빛나요': '移动鼠标让封面发光', '다음 표지': '下一张封面' },
  ja: { '읽기 시작': '読みはじめる', '이번 호': '今号の目次', '분': '分', '이번 주의 문장': '今週の言葉', '에디터의 편지': '編集後記', '이번 주에도 행성 {n}곳이 궤도에 올랐습니다.': '今週も {n} つの惑星が軌道に乗りました。', '하루의 작은 고민에서 잠시 고개를 들어, 더 큰 것을 바라보는 시간. 한 행성에 머무는 몇 분이 생각과 마음의 폭을 조금 넓혀 주기를 바랍니다.': '一日の小さな悩みから少し顔を上げて、もっと大きなものを見る時間。ひとつの惑星で過ごす数分が、考えと心の幅を少し広げてくれますように。', '편집실': '編集部', '다음 호': '次号', '다음 호에서 새로운 행성을 만나요.': '次号で新しい惑星に出会えます。', '이 행성에 착륙하기': 'この惑星に着陸する', '기울이면 표지가 빛나요 · 흔들면 다음 표지': '傾けると表紙が光る · 振ると次の表紙', '마우스를 움직이면 표지가 빛나요': 'マウスを動かすと表紙が光る', '다음 표지': '次の表紙' },
});
Object.keys(T3).forEach((l) => Object.assign(T[l], T3[l]));
const T4 = moreLangs({
  en: { '함께 보기': 'Watch', '함께 읽기': 'Read', '호': ' issue', 'YouTube에서 보기': 'Open in YouTube', '영상·기사': 'links', '이번 달에도 행성 {n}곳이 궤도에 올랐습니다.': 'This month, {n} planets entered orbit.' },
  zh: { '함께 보기': '一起看', '함께 읽기': '一起读', '호': '刊', 'YouTube에서 보기': '在 YouTube 观看', '영상·기사': '视频·文章', '이번 달에도 행성 {n}곳이 궤도에 올랐습니다.': '本月又有 {n} 颗行星进入轨道。' },
  ja: { '함께 보기': '一緒に見る', '함께 읽기': '一緒に読む', '호': '号', 'YouTube에서 보기': 'YouTubeで見る', '영상·기사': '動画・記事', '이번 달에도 행성 {n}곳이 궤도에 올랐습니다.': '今月も {n} つの惑星が軌道に乗りました。' },
});
Object.keys(T4).forEach((l) => Object.assign(T[l], T4[l]));

const tilt = { x: 0, y: 0, px: 0, py: 0 }; window.__vxTilt = tilt;
addEventListener('pointermove', (e) => {
  if (!IS_MOBILE && tab === 'home' && viewer.hidden && !sheet.isOpen && !motionQuery.matches) {
    tilt.px = (e.clientX / innerWidth - .5) * 2; tilt.py = (e.clientY / innerHeight - .5) * 2; scheduleTilt();
  }
}, { passive: true });
// iPhone은 탭 안에서만 센서 권한을 물을 수 있음 → 첫 탭에서 켬
// (로그인·항해명·센서 안내 화면에서는 묻지 않음 — 카카오 버튼 누를 때 권한 창이 뜨면 헷갈림. 처음엔 센서 안내 화면의 [센서 켜기]에서 물음)
addEventListener('click', function once() {
  if (IS_MOBILE && motionQuery.matches) return;
  if (!ob.hidden) return;
  removeEventListener('click', once, true);
  if (IS_MOBILE) sensor.enable().then((ok) => { if (ok) { document.body.classList.add('sensing'); scheduleTilt(); } });
}, true);
// Buttons, a deliberate horizontal swipe and shake use the same cover transition.
function changeCover(step, index = null, restore = '') {
  if (tab !== 'home' || view.hidden || !viewer.hidden || sheet.isOpen || document.hidden || !nativeActive || coverChanging) return;
  const cover = view.querySelector('.mag-cover'), list = picksFor(viewMonth || thisMonth());
  if (!cover || list.length < 2) return;
  const next = index == null ? (coverIdx + step + list.length) % list.length : index;
  if (!Number.isInteger(next) || next < 0 || next >= list.length || next === coverIdx) return;
  const month = viewMonth, target = next;
  function apply() {
    coverChanging = false;
    if (tab !== 'home' || view.hidden || !viewer.hidden || sheet.isOpen || document.hidden || !cover.isConnected || viewMonth !== month) return;
    coverIdx = target; go('home', true);
    const freshCover = view.querySelector('.mag-cover');
    if (!motionQuery.matches) freshCover?.classList.add('flip-in');
    const control = restore.startsWith('index:') ? `[data-cover-index="${restore.slice(6)}"]` : restore ? `[data-cover="${restore}"]` : '';
    if (control) view.querySelector(control)?.focus({ preventScroll: true });
  }
  if (motionQuery.matches) apply();
  else { coverChanging = true; cover.classList.add('flip-out'); setTimeout(apply, 220); }
}
sensor.onShake(() => {
  if (motionQuery.matches) return;
  const cover = view.querySelector('.mag-cover');
  if (cover && cover.getBoundingClientRect().bottom >= innerHeight * .4) { changeCover(1); sensor.vibrate([15, 40, 25]); }
});
let coverTouch = null;
view.addEventListener('touchstart', (event) => {
  coverTouch = event.touches.length === 1 && event.target.closest('.mc-stage') ? { x: event.touches[0].clientX, y: event.touches[0].clientY, at: performance.now() } : null;
}, { passive: true });
view.addEventListener('touchmove', (event) => {
  if (event.touches.length !== 1) coverTouch = null;
}, { passive: true });
view.addEventListener('touchend', (event) => {
  const start = coverTouch; coverTouch = null;
  if (!start || !event.changedTouches.length || performance.now() - start.at > 1000) return;
  const dx = event.changedTouches[0].clientX - start.x, dy = event.changedTouches[0].clientY - start.y;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) changeCover(dx < 0 ? 1 : -1);
}, { passive: true });
view.addEventListener('touchcancel', () => { coverTouch = null; });


// 홈 화면을 그릴 때 움직일 요소를 한 번만 찾아 두고, 화면에 보이는 것만 움직임
let tiltZones = [], tiltIO = null, tiltRaf = 0, tiltLastDraw = 0, tiltDirty = true, coverChanging = false;
function bindTilt() {
  tiltIO?.disconnect(); tiltIO = null; tiltZones = []; tiltDirty = true;
  if (tab !== 'home' || motionQuery.matches) return;
  const zoneMap = new Map();
  if ('IntersectionObserver' in window) tiltIO = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const zone = zoneMap.get(entry.target);
      if (zone) { zone.visible = entry.isIntersecting; tiltDirty = true; }
    }
    scheduleTilt();
  });
  view.querySelectorAll('[data-tiltzone], [data-tiltcard]').forEach((el) => {
    const card = el.hasAttribute('data-tiltcard');
    const zone = { el, card, visible: !tiltIO,
      depth: [...el.querySelectorAll('[data-depth]')].map((item) => [item, +item.dataset.depth * (card ? .6 : 1)]), gloss: el.querySelector('[data-gloss]') };
    tiltZones.push(zone); zoneMap.set(el, zone); tiltIO?.observe(el);
  });
}
let tlx = 9, tly = 9;
function canTilt() {
  return nativeActive && !document.hidden && tab === 'home' && !view.hidden && viewer.hidden && !sheet.isOpen && !motionQuery.matches && tiltZones.some((zone) => zone.visible);
}
function scheduleTilt() { if (!tiltRaf && canTilt()) tiltRaf = requestAnimationFrame(tiltLoop); }
function tiltLoop(now) {
  tiltRaf = 0;
  if (!canTilt()) return;
  if (now - tiltLastDraw < 1000 / 30) { scheduleTilt(); return; }
  tiltLastDraw = now;
  const usingSensor = IS_MOBILE && sensor.on;
  const tx = usingSensor ? sensor.tiltX : tilt.px, ty = usingSensor ? sensor.tiltY : tilt.py;
  tilt.x += (tx - tilt.x) * .20; tilt.y += (ty - tilt.y) * .20;
  const changed = tiltDirty || Math.abs(tilt.x - tlx) >= .002 || Math.abs(tilt.y - tly) >= .002;
  if (changed) {
    tiltDirty = false; tlx = tilt.x; tly = tilt.y;
    for (const zone of tiltZones) {
      if (!zone.visible) continue;
      for (const [el, depth] of zone.depth) el.style.translate = `${(tilt.x * depth).toFixed(1)}px ${(tilt.y * depth).toFixed(1)}px`;
      if (zone.gloss) { zone.gloss.style.setProperty('--gx', `${(50 + tilt.x * 45).toFixed(1)}%`); zone.gloss.style.setProperty('--gy', `${(40 + tilt.y * 40).toFixed(1)}%`); }
      if (zone.card) zone.el.style.transform = `perspective(900px) rotateY(${(tilt.x * 7).toFixed(2)}deg) rotateX(${(-tilt.y * 6).toFixed(2)}deg)`;
    }
  }
  if (usingSensor || Math.abs(tx - tilt.x) >= .002 || Math.abs(ty - tilt.y) >= .002) scheduleTilt();
}
motionQuery.addEventListener('change', () => {
  revealIO?.disconnect(); revealIO = null;
  view.querySelectorAll('.rs').forEach((el) => el.classList.add('in'));
  tilt.x = tilt.y = tilt.px = tilt.py = 0;
  for (const zone of tiltZones) {
    for (const [el] of zone.depth) el.style.translate = '';
    if (zone.card) zone.el.style.transform = '';
    zone.gloss?.style.removeProperty('--gx'); zone.gloss?.style.removeProperty('--gy');
  }
  bindTilt(); syncRuntime(); syncPreferenceControls();
  const hint = view.querySelector('[data-sensor-hint] span');
  if (hint) hint.textContent = t(motionQuery.matches ? '읽기와 탐색' : IS_MOBILE ? '기울이면 표지가 빛나요 · 옆으로 밀면 다음 표지' : '마우스를 움직이면 표지가 빛나요');
});

/* ---------- 착륙 로딩 화면 ---------- */
const landing = createAppLanding({
  planetBitmap, hasRing, name, translate: t, motionQuery,
  onFinished: syncRuntime,
  onRetry() { if (current) { flushWatchTime(); landing.start(current); loadExhibitFrame(current); syncRuntime(); } },
});

loadClubs().then((l) => { if (l.length && tab === 'home' && !view.hidden && viewer.hidden && !sheet.isOpen) go('home', true); });
loadEarth().then((l) => { if (l.length && !view.hidden && viewer.hidden && !sheet.isOpen && tab !== 'shop') go(tab, true); }); // 늦게 오면 보고 있는 화면만 다시 그림

/* ---------- 시작: 기기 캐시 → 로컬 데이터 → 뒤에서 CMS 갱신 ---------- */
const DKEY = `valix-data3-${lang}`;
const pack = (data = { cells, blocks, ISSUES }) => JSON.stringify(data, (key, value) => key === 'group' ? undefined : value);
const validData = (data) => data && Array.isArray(data.cells) && data.cells.length > 0 && data.cells.every((cell) => cell && typeof cell.id === 'string');
function unpack(data) { APP_HIDDEN = Array.isArray(data.appHidden) ? data.appHidden : []; cells = data.cells.map((cell) => ({ ...cell, artist: String(cell.artist || '').replace(/\bVALIX(?:\s+LAB)?\b/g, 'ARTMOS') })); blocks = Array.isArray(data.blocks) ? data.blocks : []; ISSUES = data.ISSUES || {}; }
let pendingData = null;
function applyPendingData(redraw = true) {
  if (!pendingData || !nativeActive || document.hidden || !viewer.hidden || sheet.isOpen || !ob.hidden) return;
  const data = pendingData; pendingData = null; unpack(data); warm(firstPlanets());
  if (redraw && !view.hidden) go(tab, true);
}
async function loadIssues() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(web('data/issues.json'), { cache: 'no-cache', signal: controller.signal });
    if (!response.ok) return null;
    const issues = await response.json();
    return issues && typeof issues === 'object' && !Array.isArray(issues) ? issues : null;
  } catch { return null; }
  finally { clearTimeout(timeout); }
}
function firstPlanets() {
  const picked = picksFor(thisMonth());
  return [...picked, ...cells.filter((cell) => !picked.includes(cell))];
}
function saveData(serialized) {
  const save = () => { try { localStorage.setItem(DKEY, serialized); } catch {} };
  if ('requestIdleCallback' in window) requestIdleCallback(save, { timeout: 1000 }); else setTimeout(save, 0);
}
function firstValidData(promises) {
  return new Promise((resolve) => {
    let remaining = promises.length;
    promises.forEach((promise) => Promise.resolve(promise).catch(() => null).then((data) => {
      if (validData(data)) resolve(data);
      if (--remaining === 0) resolve(null);
    }));
  });
}
(async () => {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(DKEY)); } catch {}
  if (!validData(saved)) saved = null;
  if (saved) saved.cells = saved.cells.filter((c) => !isClosed(c.id)); // 지난번 저장분에 남은 닫힌 전시 빼기
  const issues = loadIssues();
  const fresh = Promise.all([loadData().catch(() => null), issues]).then(([data, issue]) => data ? { cells: data.cells, blocks: data.blocks || [], appHidden: data.appHidden || [], ISSUES: issue || saved?.ISSUES || {} } : null);
  const local = saved ? null : loadLocalData().catch(() => null).then((data) => data ? { cells: data.cells, blocks: data.blocks || [], appHidden: data.appHidden || [], ISSUES: {} } : null);
  // 켤 때는 최신 목록을 1.5초까지 기다림(그동안 시작 화면) → 오면 최신으로, 늦거나 오프라인이면 폰에 저장해 둔 목록으로(2026-11-17 소유자 선택 C)
  const FRESH_WAIT = 1500;
  const freshFirst = await Promise.race([fresh.catch(() => null), new Promise((r) => setTimeout(() => r(null), FRESH_WAIT))]);
  const usedFresh = validData(freshFirst);
  const initial = usedFresh ? freshFirst : saved || await firstValidData([local, fresh]);
  if (validData(initial)) unpack(initial);
  const splash = $('#splash'); splash.classList.add('out'); setTimeout(() => splash.remove(), motionQuery.matches ? 0 : 350);
  if (!cells.length) {
    view.hidden = false;
    view.innerHTML = `<p class="empty" style="padding-top:35vh">${t('전시를 불러오지 못했어요.')}<br><br><button class="btn line" style="width:auto;padding:0 24px;margin:0 auto" onclick="location.reload()">${t('다시 시도')}</button></p>`;
    syncRuntime(); return;
  }
  warm(firstPlanets());
  // 인트로(ARTMOS) 다음 바로 로그인. 소셜 로그인에서 돌아온 경우(세션 있음)엔 항해명 단계로
  const user = await AU.currentUser();
  const qs = new URLSearchParams(location.search);
  if (qs.get('next')) { try { sessionStorage.setItem('artmos-next', qs.get('next')); } catch (e) {} }
  if (qs.has('login') && !user) showOB('login'); // 다른 페이지에서 '로그인하러 가기'로 온 경우
  else if (user && qs.get('next') && !(await AU.needsConsent()) && returnAfterLogin()) return; // 이미 로그인돼 있으면 바로 돌아감
  else if (user && await AU.needsConsent()) showOB('agree'); // 동의 없이 들어온 소셜 계정(마이 탭에서 로그인한 경우 포함)
  // 로그인 안 했으면 늘 로그인 화면부터(2026-11-17 소유자). '로그인 없이 둘러보기'는 정식 기능 — 지우지 말 것(App Store 5.1.1: 계정이 필요 없는 전시 관람은 로그인 없이 되어야 함, 2026-12-04 소유자). 둘러보기는 이 화면을 연 동안만, 나갔다 오면 다시 로그인 화면(둘러보기 버튼은 늘 있음)
  else if (!user && AU.AUTH_ON) showOB('login');
  else if (!store.get('valix-onboarded', false)) { if (user) afterLogin(); else showOB('login'); } else go('home');
  AU.onAuth(() => { if (tab === 'my' && !view.hidden) go('my', true); });
  if (location.hash === '#orders') { history.replaceState(null, '', location.pathname + location.search); go('my'); SHOP.loadShop().then(() => SHOP.openOrders(sheet)); } // 결제 후 돌아옴
  const match = location.hash.match(/open=([\w-]+)/);
  if (match) { const cell = cells.find((item) => item.id === match[1]); if (cell && isOpen(cell)) openExhibit(cell); }
  if (!saved || usedFresh) saveData(pack());
  issues.then((issue) => {
    if (!issue || JSON.stringify(issue) === JSON.stringify(ISSUES)) return;
    pendingData = { ...(pendingData || { cells, blocks }), ISSUES: issue };
    applyPendingData();
  });
  const data = await fresh;
  if (validData(data)) {
    const serialized = pack(data);
    saveData(serialized);
    if (serialized !== pack()) { pendingData = data; applyPendingData(); }
  }
})();
