// ARTMOS 웹 홈 (2026-12-11 소유자: 웹은 판매 플랫폼 중심 — Artsy 뼈대 + 무신사식 둘러보기, 인터랙티브 사이니지, 미디어 아티스트 영상).
// 체험형 전시는 앱에서. 전시 페이지 파일은 앱이 웹 주소로 불러오므로 지우지 않음(메뉴에서만 뺌). 예전 행성 홈은 atlas.html.
import { LATIN, MORE, moreLangs, tl, xl } from './i18n-more.js?v=2';
import { lang, langSwitcher } from './i18n.js?v=10';
import { loadLocalData, isClosed, esc } from './data.js?v=41';
import { videoHTML, mountVideos } from './video.js?v=5';
import { bizHTML } from './biz.js?v=4';
import { qrSVG } from './qr.js?v=1';

document.documentElement.lang = lang;
const L = ['ko', 'en', 'zh', 'ja', ...MORE].includes(lang) ? lang : 'en';

const T = moreLangs({
  ko: {
    nav: ['작품', '작가', '기획전', '미디어', '스크린', '앱'], orders: '소장 내역',
    heroTag: '기획전', seeWorks: '작품 보기', seeArtist: '작가 보기', inApp: '앱에서 체험하기',
    buyTitle: '지금 소장할 수 있는 작품', buySub: '전시에서 만난 작가의 작품을 곁에 두세요. 실물 작품을 집으로 보내 드려요.', all: '모두 보기',
    askTitle: '상담으로 만나는 작품', askSub: '가격과 소장 조건은 큐레이터가 함께 안내해요.', ask: '가격 문의',
    artistsTitle: '작가', artistsSub: 'ARTMOS와 함께하는 작가들의 이야기와 작업.',
    exTitle: '기획전', exSub: '전시 하나에서 시작된 작품 묶음. 체험은 앱에서, 소장은 여기에서.', works: '점', noShop: '체험 전시',
    mediaTitle: '미디어', mediaSub: '작가 다큐와 작업 영상.', doc: '다큐·인터뷰', work: '작업 영상',
    scrTitle: 'ARTMOS SCREEN', scrSub: '매장·로비·전시장의 큰 화면이 함께 노는 작품이 됩니다. 앱을 깔지 않아도, QR 하나로 시작해요.',
    scrSteps: ['큰 화면에 QR이 떠요', '휴대폰으로 찍으면 내 폰이 컨트롤러가 돼요', '여럿이 함께 작품을 완성하고, 마음에 든 작품은 바로 소장해요'],
    scrDemo: '스크린 체험 열기', scrAsk: '설치·대여 문의',
    scrGamesTitle: '지금 할 수 있는 체험',
    scrGames: [{ by: '장승효', name: '나비의 정원', line: '모두 각자 나비가 되어 작품 조각을 모아 그림을 함께 피워요.' }, { by: '김규진', name: 'MUCH LOVED', line: '여럿이 함께 쓰다듬어 바랜 애착 인형에 색과 온기를 돌려줘요.' }, { by: '김규진', name: 'MUCH LOVED 3D', line: '휴대폰으로 인형이 되어 화면 밖으로 뛰어오르고, 잠든 인형을 안아 깨워요.' }],
    scrPlay: '체험 열기',
    appTitle: '전시는 앱에서, 손끝으로', appSub: '기울이고, 흔들고, 숨을 불어 넣는 인터랙티브 전시. 휴대폰 센서로 체험해요.', appStore: 'App Store에서 받기', appSoon: 'Google Play 곧 출시', appWeb: '웹에서 미리 보기',
    atlas: '행성 지도로 보기', won: (n) => n.toLocaleString('ko-KR') + '원', free: '배송비 무료',
  },
  en: {
    nav: ['Artworks', 'Artists', 'Exhibitions', 'Media', 'Screen', 'App'], orders: 'My collection',
    heroTag: 'Exhibition', seeWorks: 'View works', seeArtist: 'About the artist', inApp: 'Experience in the app',
    buyTitle: 'Available to collect now', buySub: 'Live with works by the artists you met in our exhibitions. Physical works, delivered to your door.', all: 'View all',
    askTitle: 'Works on request', askSub: 'Our curator will guide you through price and collecting terms.', ask: 'Price on request',
    artistsTitle: 'Artists', artistsSub: 'Stories and work from the artists of ARTMOS.',
    exTitle: 'Exhibitions', exSub: 'Works that began with an exhibition. Experience them in the app, collect them here.', works: 'works', noShop: 'Interactive',
    mediaTitle: 'Media', mediaSub: 'Artist documentaries and studio films.', doc: 'Documentary', work: 'Work film',
    scrTitle: 'ARTMOS SCREEN', scrSub: 'Turn the big screen in a shop, lobby or gallery into a work people play together. No app needed — just one QR code.',
    scrSteps: ['A QR code appears on the big screen', 'Scan it and your phone becomes the controller', 'Complete the artwork together — and collect the one you love'],
    scrDemo: 'Open the screen demo', scrAsk: 'Installation & rental',
    scrGamesTitle: 'Experiences on screen now',
    scrGames: [{ by: 'SHO Jang', name: 'Garden of Butterflies', line: 'Everyone becomes a butterfly, gathering pieces of the work until it blooms together.' }, { by: 'Kim Gyuzin', name: 'MUCH LOVED', line: 'Stroke a faded comfort toy together until its colour and warmth return.' }, { by: 'Kim Gyuzin', name: 'MUCH LOVED 3D', line: 'Become a doll with your phone, leap out of the screen and hug the sleeping dolls awake.' }],
    scrPlay: 'Open',
    appTitle: 'Exhibitions live in the app', appSub: 'Tilt, shake and breathe into interactive exhibitions with your phone’s sensors.', appStore: 'Download on the App Store', appSoon: 'Google Play coming soon', appWeb: 'Preview on the web',
    atlas: 'Planet map', won: (n) => '₩' + n.toLocaleString('en-US'), free: 'Free shipping',
  },
  zh: {
    nav: ['作品', '艺术家', '策展', '影像', '屏幕', 'App'], orders: '我的收藏',
    heroTag: '策展', seeWorks: '查看作品', seeArtist: '了解艺术家', inApp: '在 App 中体验',
    buyTitle: '现在可收藏的作品', buySub: '把在展览中遇见的艺术家作品留在身边。实物作品，送到家中。', all: '查看全部',
    askTitle: '咨询收藏的作品', askSub: '价格与收藏条件由策展人为您介绍。', ask: '价格咨询',
    artistsTitle: '艺术家', artistsSub: '与 ARTMOS 同行的艺术家的故事与作品。',
    exTitle: '策展', exSub: '由一场展览开始的作品合集。在 App 中体验，在这里收藏。', works: '件', noShop: '互动展',
    mediaTitle: '影像', mediaSub: '艺术家纪录片与创作影像。', doc: '纪录片·访谈', work: '创作影像',
    scrTitle: 'ARTMOS SCREEN', scrSub: '让门店、大堂、展厅的大屏幕成为大家一起玩的作品。无需安装 App，扫一个二维码即可开始。',
    scrSteps: ['大屏幕上出现二维码', '用手机扫码，手机就成了控制器', '大家一起完成作品，喜欢的作品可以直接收藏'],
    scrDemo: '打开屏幕体验', scrAsk: '安装·租赁咨询',
    scrGamesTitle: '现在可以体验',
    scrGames: [{ by: 'SHO Jang', name: '蝴蝶花园', line: '每个人化身一只蝴蝶，收集作品碎片，一起让画作绽放。' }, { by: 'Kim Gyuzin', name: 'MUCH LOVED', line: '大家一起抚摸褪色的安抚玩偶，让它找回颜色与温度。' }, { by: 'Kim Gyuzin', name: 'MUCH LOVED 3D', line: '用手机化身玩偶，跃出屏幕，抱醒沉睡的玩偶们。' }],
    scrPlay: '打开体验',
    appTitle: '展览在 App 中，用指尖体验', appSub: '倾斜、摇晃、吹气——用手机传感器体验互动展览。', appStore: '在 App Store 下载', appSoon: 'Google Play 即将上线', appWeb: '在网页上预览',
    atlas: '行星地图', won: (n) => '₩' + n.toLocaleString('en-US'), free: '免运费',
  },
  ja: {
    nav: ['作品', 'アーティスト', '企画展', 'メディア', 'スクリーン', 'アプリ'], orders: '所蔵履歴',
    heroTag: '企画展', seeWorks: '作品を見る', seeArtist: 'アーティストを見る', inApp: 'アプリで体験する',
    buyTitle: 'いま所蔵できる作品', buySub: '展示で出会ったアーティストの作品をそばに。実物の作品をご自宅へお届けします。', all: 'すべて見る',
    askTitle: 'ご相談で出会う作品', askSub: '価格と所蔵の条件はキュレーターがご案内します。', ask: '価格のお問い合わせ',
    artistsTitle: 'アーティスト', artistsSub: 'ARTMOS とともに歩むアーティストの物語と作品。',
    exTitle: '企画展', exSub: 'ひとつの展示から生まれた作品のまとまり。体験はアプリで、所蔵はここで。', works: '点', noShop: '体験型展示',
    mediaTitle: 'メディア', mediaSub: 'アーティストのドキュメンタリーと制作映像。', doc: 'ドキュメンタリー', work: '制作映像',
    scrTitle: 'ARTMOS SCREEN', scrSub: '店舗・ロビー・展示室の大きな画面が、みんなで遊ぶ作品になります。アプリ不要、QR ひとつで始まります。',
    scrSteps: ['大きな画面に QR が表示されます', 'スマホで読み取ると、スマホがコントローラーに', 'みんなで作品を完成させ、気に入った作品はそのまま所蔵'],
    scrDemo: 'スクリーン体験を開く', scrAsk: '設置・レンタルのご相談',
    scrGamesTitle: 'いま体験できる作品',
    scrGames: [{ by: 'SHO Jang', name: '蝶の庭', line: 'みんなが一匹ずつ蝶になり、作品のかけらを集めて絵を咲かせます。' }, { by: 'Kim Gyuzin', name: 'MUCH LOVED', line: 'みんなでなでて、色あせた愛着人形に色とぬくもりを取り戻します。' }, { by: 'Kim Gyuzin', name: 'MUCH LOVED 3D', line: 'スマホで人形になって画面の外へ飛び出し、眠る人形を抱きしめて起こします。' }],
    scrPlay: '体験を開く',
    appTitle: '展示はアプリで、指先で', appSub: '傾けて、振って、息を吹きかける。スマホのセンサーで体験するインタラクティブ展示。', appStore: 'App Store でダウンロード', appSoon: 'Google Play 近日公開', appWeb: 'ウェブでプレビュー',
    atlas: '惑星マップ', won: (n) => '₩' + n.toLocaleString('en-US'), free: '送料無料',
  },
})[L];

// 기획전(포스터가 있는 전시) — 순서가 첫 화면 넘김 순서. shop = 작품 데이터의 작가 id, artist = data/artists.json id
const EX = [
  { id: 'c011', artist: 'jang-seunghyo', shop: 'a-jangsh' },
  { id: 'c012', artist: 'lee-husin' },
  { id: 'c010', artist: 'kwon-jian', shop: 'a-kwonjian' },
  { id: 'c008', artist: 'kim-gyuzin' },
  { id: 'c007', artist: 'kim-baneul' },
  { id: 'c005', artist: 'jin-kim' },
  { id: 'c009', artist: 'shin-yejin' },
  { id: 'g001' },
];
const G001 = moreLangs({ ko: ['최초의 방', 'ARTMOS 기획전'], en: ['The First Room', 'ARTMOS Exhibition'], zh: ['最初的房间', 'ARTMOS 策展'], ja: ['最初の部屋', 'ARTMOS 企画展'] })[L];
const MAIL = 'winwtr@valixlab.com';
const APP_STORE = 'https://apps.apple.com/app/id6841503677'; // 2026-12-15 iOS 출시

const $ = (s) => document.querySelector(s);
const stripNo = (t) => String(t || '').replace(/^[A-Z]-\d+\s*·\s*/, '');
const tx = (o, k) => (L !== 'ko' && o && (tl(o.i18n, L) || {})[k]) || (L !== 'ko' && o && xl(o[k + '_en'])) || (o && o[k]) || '';
const titleCase = (s) => String(s || '').toLowerCase().replace(/(^|[\s·-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

async function getJSON(u) { try { return await (await fetch(u, { cache: 'no-cache' })).json(); } catch (e) { return null; } }

const [aw, ar, data] = await Promise.all([getJSON('data/artworks.json?v=2'), getJSON('data/artists.json?v=11'), loadLocalData().catch(() => null)]);
const works = ((aw && aw.works) || []).filter((w) => !w.sample && w.status !== 'sold');
const shopArtists = (aw && aw.artists) || [];
const artists = ((ar && ar.artists) || []).filter((a) => (a.cells || []).some((c) => !isClosed(c)));
const cells = (data && data.cells) || [];
const cellOf = (id) => cells.find((c) => c.id === id);
const artistOf = (id) => artists.find((a) => a.id === id);
const shopArtistName = (id) => { const a = shopArtists.find((x) => x.id === id); return a ? (L === 'ko' ? a.name : a.name_en || a.name) : ''; };
const artistName = (a) => (L === 'ko' ? a.name : titleCase(a.en || a.name));
const exList = EX.filter((e) => !isClosed(e.id)).map((e) => {
  const c = cellOf(e.id), a = e.artist && artistOf(e.artist);
  return { ...e, title: e.id === 'g001' ? G001[0] : stripNo(c && c.title), sub: e.id === 'g001' ? '' : (c && c.subtitle) || '', by: a ? artistName(a) : e.id === 'g001' ? G001[1] : (c && c.artist) || '',
    poster: `assets/posters/${e.id}-poster.webp`, posterS: `assets/posters/${e.id}-poster-s.webp`, logo: `assets/posters/${e.id}-logo.webp`, count: works.filter((w) => w.cell === e.id).length };
});
const buyable = works.filter((w) => !w.price_request && Number(w.price_krw) > 0);
const onRequest = works.filter((w) => w.price_request || !(Number(w.price_krw) > 0));

// ---------- 그리기 ----------
const workCard = (w) => `<a class="hs-work" href="collect.html?work=${encodeURIComponent(w.work_id)}">
  <span class="hs-img"><img src="${esc(w.image)}" alt="${esc(tx(w, 'title'))}" loading="lazy" decoding="async" onerror="this.parentNode.classList.add('none');this.remove()"></span>
  <b>${esc(shopArtistName(w.artist))}</b><span class="t">${esc(tx(w, 'title'))}${w.year ? `, ${esc(w.year)}` : ''}</span>
  <span class="m">${esc(tx(w, 'material'))}${w.w && w.h ? ` · ${w.w}×${w.h}cm` : ''}</span>
  <span class="p">${w.price_request || !(Number(w.price_krw) > 0) ? esc(T.ask) : esc(T.won(Number(w.price_krw)))}</span></a>`;

const exBtns = (e) => `${e.count ? `<a class="hs-btn w" href="collect.html?cell=${e.id}">${esc(T.seeWorks)} <span>${e.count}${LATIN ? ' ' : ''}${esc(T.works)}</span></a>` : ''}
  ${e.artist && artistOf(e.artist) ? `<a class="hs-btn" href="artist.html?id=${e.artist}">${esc(T.seeArtist)}</a>` : ''}
  <a class="hs-btn ghost" href="#app">${esc(T.inApp)}</a>`;

function heroHTML() {
  return `<section class="hs-hero" aria-roledescription="carousel">
    ${exList.map((e, i) => `<article class="hs-slide${i ? '' : ' on'}" data-i="${i}" aria-hidden="${i ? 'true' : 'false'}">
      <div class="hs-hero-bg" style="background-image:url('${e.poster}')"></div>
      <div class="hs-hero-in">
        <a class="hs-hero-poster" href="${e.count ? `collect.html?cell=${e.id}` : `#app`}"><img src="${e.poster}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></a>
        <div class="hs-hero-copy"><p class="tag">${esc(T.heroTag)}</p>
          <h1>${esc(e.title)}</h1>${e.sub ? `<p class="sub">${esc(e.sub)}</p>` : ''}<p class="by">${esc(e.by)}</p>
          <div class="acts">${exBtns(e)}</div></div></div></article>`).join('')}
    <div class="hs-dots" role="tablist">${exList.map((e, i) => `<button role="tab" data-go="${i}" aria-label="${esc(e.title)}" aria-selected="${i ? 'false' : 'true'}"><span></span></button>`).join('')}</div>
  </section>`;
}

const sec = (id, title, sub, body, more = '') => `<section class="hs-sec" id="${id}"><div class="hs-head"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>${more}</div>${body}</section>`;

function artistsHTML() {
  return `<div class="hs-artists">${artists.map((a) => {
    const img = (a.works && a.works[0] && a.works[0].img) || (exList.find((e) => e.artist === a.id) || {}).posterS || '';
    return `<a class="hs-artist" href="artist.html?id=${encodeURIComponent(a.id)}"><span class="hs-av">${img ? `<img src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</span>
      <b>${esc(artistName(a))}</b>${L === 'ko' ? '' : `<small>${esc(a.name)}</small>`}<span>${esc(tx(a, 'line'))}</span></a>`;
  }).join('')}</div>`;
}

function exHTML() {
  return `<div class="hs-exs">${exList.map((e) => `<article class="hs-ex"><a class="hs-ex-p" href="${e.count ? `collect.html?cell=${e.id}` : e.artist ? `artist.html?id=${e.artist}` : '#app'}"><img src="${e.posterS}" alt="" loading="lazy"></a>
    <div><b>${esc(e.title)}</b><span>${esc(e.by)}</span><em>${e.count ? `${e.count}${LATIN ? ' ' : ''}${esc(T.works)}` : esc(T.noShop)}</em></div></article>`).join('')}</div>`;
}

function mediaHTML() {
  const vids = [];
  artists.forEach((a) => (a.videos || []).forEach((v) => vids.push({ v, a })));
  vids.sort((x, y) => (x.v.kind === 'work') - (y.v.kind === 'work'));
  const pick = []; const seen = new Set();
  for (const r of vids) { if (seen.has(r.a.id) && pick.length < artists.length) continue; seen.add(r.a.id); pick.push(r); if (pick.length >= 6) break; }
  for (const r of vids) { if (pick.length >= 6) break; if (!pick.includes(r)) pick.push(r); }
  return `<div class="hs-media">${pick.map(({ v, a }) => `<figure class="hs-vid">${videoHTML(v.src, { title: '', w: 800 })}
    <figcaption><em>${esc(v.kind === 'work' ? T.work : T.doc)}</em><b>${esc(tx(v, 'title'))}</b><span>${esc(artistName(a))}${v.by ? ` · ${esc(tx(v, 'by'))}` : ''}</span></figcaption></figure>`).join('')}</div>`;
}

const SCR_GAMES = [
  { href: 'screen.html', img: 'assets/screen/jangsh-art-2.webp' },
  { href: 'screen-ml.html', img: 'assets/muchloved/r/snow_color.webp', cut: true },
  { href: 'screen-ml3d.html', img: 'assets/screen/ml3d-thumb.webp' },
];

function screenHTML() {
  return `<section class="hs-sec hs-screen" id="screen"><div class="hs-screen-in">
    <div><p class="tag">INTERACTIVE SIGNAGE</p><h2>${esc(T.scrTitle)}</h2><p class="lead">${esc(T.scrSub)}</p>
      <ol>${T.scrSteps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      <p class="hs-games-t">${esc(T.scrGamesTitle)}</p>
      <div class="hs-games">${SCR_GAMES.map((g, i) => `<a class="hs-game" href="${g.href}" target="_blank" rel="noopener"><span class="th${g.cut ? ' cut' : ''}"><img src="${g.img}" alt="" loading="lazy"></span><span class="tx"><em>${esc(T.scrGames[i].by)}</em><b>${esc(T.scrGames[i].name)}</b><span>${esc(T.scrGames[i].line)}</span><i>${esc(T.scrPlay)} →</i></span></a>`).join('')}</div>
      <div class="acts"><a class="hs-btn w" href="screen.html" target="_blank" rel="noopener">${esc(T.scrDemo)}</a><a class="hs-btn" href="mailto:${MAIL}?subject=${encodeURIComponent('ARTMOS SCREEN')}">${esc(T.scrAsk)}</a></div></div>
    <div class="hs-screen-viz" aria-hidden="true"><div class="tv"><img src="assets/screen/jangsh-art-1.webp" alt="" loading="lazy"><i class="qr">${qrSVG(new URL('screen.html', location.href).href, { quiet: 2 })}</i></div><div class="ph"><img src="assets/screen/jangsh-bf-1.webp" alt="" loading="lazy"></div></div>
  </div></section>`;
}

function appHTML() {
  return `<section class="hs-sec hs-app" id="app"><div class="hs-app-in"><p class="tag">ARTMOS APP</p><h2>${esc(T.appTitle)}</h2><p class="lead">${esc(T.appSub)}</p>
    <div class="acts"><a class="hs-btn w" href="${APP_STORE}" target="_blank" rel="noopener"><svg width="15" height="18" viewBox="0 0 384 512" aria-hidden="true" fill="currentColor"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>${esc(T.appStore)}</a><span class="hs-btn soon">${esc(T.appSoon)}</span><a class="hs-btn" href="app.html">${esc(T.appWeb)}</a><a class="hs-btn ghost" href="atlas.html">${esc(T.atlas)}</a></div></div></section>`;
}

const ids = ['works', 'artists', 'exhibitions', 'media', 'screen', 'app'];
$('#hs-nav').innerHTML = T.nav.map((n, i) => `<a href="#${ids[i]}">${esc(n)}</a>`).join('');
$('#hs-orders').textContent = T.orders;
langSwitcher($('#hs-tools'), { cls: 'hs-lang' });

$('#hs-main').innerHTML = heroHTML()
  + sec('works', T.buyTitle, T.buySub, `<div class="hs-grid">${buyable.slice(0, 8).map(workCard).join('')}</div>`, `<a class="hs-more" href="collect.html">${esc(T.all)} →</a>`)
  + sec('artists', T.artistsTitle, T.artistsSub, artistsHTML(), `<a class="hs-more" href="artist.html">${esc(T.all)} →</a>`)
  + sec('exhibitions', T.exTitle, T.exSub, exHTML())
  + (onRequest.length ? sec('request', T.askTitle, T.askSub, `<div class="hs-grid">${onRequest.slice(0, 4).map(workCard).join('')}</div>`, `<a class="hs-more" href="collect.html">${esc(T.all)} →</a>`) : '')
  + sec('media', T.mediaTitle, T.mediaSub, mediaHTML())
  + screenHTML() + appHTML();
$('#hs-foot').innerHTML = bizHTML();
mountVideos($('#hs-main'));

// ---------- 첫 화면 넘김 ----------
const slides = [...document.querySelectorAll('.hs-slide')], dots = [...document.querySelectorAll('.hs-dots button')];
let cur = 0, timer = 0;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function go(i) {
  cur = (i + slides.length) % slides.length;
  slides.forEach((s, k) => { s.classList.toggle('on', k === cur); s.setAttribute('aria-hidden', String(k !== cur)); });
  dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === cur)));
  clearTimeout(timer); if (!reduce && slides.length > 1) timer = setTimeout(() => go(cur + 1), 6500);
}
document.querySelector('.hs-dots')?.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
let sx = null; const hero = document.querySelector('.hs-hero');
hero?.addEventListener('pointerdown', (e) => { sx = e.clientX; });
hero?.addEventListener('pointerup', (e) => { if (sx != null && Math.abs(e.clientX - sx) > 50) go(cur + (e.clientX < sx ? 1 : -1)); sx = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(timer); else go(cur); });
go(0);

// 위로 붙는 머리: 스크롤하면 바탕이 짙어짐
const top = $('.hs-top');
addEventListener('scroll', () => top.classList.toggle('solid', scrollY > 40), { passive: true });
window.__hs = { works, artists, exList };
