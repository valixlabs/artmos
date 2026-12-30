// ARTMOS 아티스트 피드 — X(트위터)처럼: 작가 글(글 + 사진 최대 4장) + 누구나 자유로운 댓글·답글
// 서버 표: docs/talk/schema.sql, 설명: docs/talk/README.md
// · 글: 작가 역할을 받은 회원(artist_members)만. 작가도 일반 ARTMOS 로그인 그대로 — 자기 작가 페이지 피드에 글쓰기 칸이 보임.
// · 댓글: 로그인한 회원(항해명·약관 동의). 댓글에 답글 한 단계. 작가 댓글은 ARTIST 표시.
// · 하트·공유(글 주소 feed.html#post-번호 — 예전 artist.html?id=…#post-번호는 artist.js가 여기로 보냄)·신고(3명이면 자동 숨김)·내 글/댓글 지우기, 작가는 자기 페이지 댓글도 지울 수 있음.
// 로그인: 웹은 같은 출처의 Supabase 로그인을 그대로 씀. 앱 안(전시 틀)은 앱이 로그인 토큰만 건네줌
//         ('artmos:need-token' → 'artmos:token') — 새로 고침 토큰은 넘기지 않아 앱 로그인이 꼬이지 않음.
// 모아 보는 피드(2026-12-15, feed.html): mountTalk({ all: true, list: [{ id, name, face }] }) — 모든 작가의 글을 한 줄로. 같은 표를 쓰므로 댓글·하트가 작가 페이지와 그대로 이어짐.
import { moreRows } from './i18n-more.js?v=1';
import { CONFIG } from './config.js?v=39';

const A = CONFIG.auth || {};
const IN_FRAME = window !== window.top;
const PAGE = 15, MAX_IMG = 4, IMG_PX = 1600;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 글 속 주소는 눌러지게
const rich = (s) => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>').replace(/\n/g, '<br>');
const ago = (t) => {
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 60) return w('now'); if (s < 3600) return w('min', { n: Math.floor(s / 60) }); if (s < 86400) return w('hr', { n: Math.floor(s / 3600) });
  if (s < 86400 * 7) return w('day', { n: Math.floor(s / 86400) });
  const d = new Date(t); return `${d.getFullYear() !== new Date().getFullYear() ? d.getFullYear() + '.' : ''}${d.getMonth() + 1}.${d.getDate()}`;
};

// 화면 문구 4개 언어. {a} = 작가 이름, {n} = 숫자
let LANG = 'ko';
const W = {
  now: ['방금', 'now', '刚刚', 'たった今'], min: ['{n}분', '{n}m', '{n}分钟', '{n}分'], hr: ['{n}시간', '{n}h', '{n}小时', '{n}時間'], day: ['{n}일', '{n}d', '{n}天', '{n}日'],
  needProfile: ['항해명과 약관 동의를 먼저 마쳐 주세요.', 'Please set your traveller name and accept the terms first.', '请先设置航行名并同意条款。', '先に航海名の設定と規約への同意をお願いします。'],
  tooFast: ['조금 뒤에 다시 써 주세요.', 'Please wait a moment before posting again.', '请稍后再发。', '少し待ってから投稿してください。'],
  artistOnly: ['작가 계정만 글을 올릴 수 있어요.', 'Only the artist account can post here.', '只有艺术家账号可以发帖。', 'アーティストのアカウントだけが投稿できます。'],
  noPost: ['지워졌거나 가려진 글이에요.', 'This post was removed or hidden.', '该帖子已删除或隐藏。', 'この投稿は削除または非表示になりました。'],
  fail: ['보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'Couldn’t send. Please try again shortly.', '发送失败，请稍后再试。', '送信できませんでした。しばらくしてからお試しください。'],
  imgFail: ['사진을 올리지 못했어요.', 'Couldn’t upload the photo.', '图片上传失败。', '写真をアップロードできませんでした。'],
  loading: ['불러오는 중…', 'Loading…', '加载中…', '読み込み中…'],
  loginP: ['로그인하면 댓글과 하트를 남길 수 있어요.', 'Log in to comment and send hearts.', '登录后即可评论和送出爱心。', 'ログインするとコメントやハートを送れます。'],
  login: ['로그인하기', 'Log in', '登录', 'ログイン'],
  postPh: ['무슨 이야기를 나눌까요?', 'What’s happening in the studio?', '想分享些什么？', 'いま、どんなことを？'],
  photo: ['사진', 'Photo', '图片', '写真'], post: ['게시하기', 'Post', '发布', '投稿する'], posting: ['올리는 중…', 'Posting…', '发布中…', '投稿中…'],
  maxImg: ['사진은 4장까지예요.', 'Up to 4 photos.', '最多 4 张图片。', '写真は4枚までです。'],
  artistBadge: ['ARTIST', 'ARTIST', 'ARTIST', 'ARTIST'],
  asAdmin: ['운영자로 올리는 글이에요 · {a} 피드에 ARTMOS 이름으로 보여요', 'Posting as operator · shows as ARTMOS on {a}’s feed', '以运营方身份发布 · 在 {a} 的动态中显示为 ARTMOS', '運営として投稿 · {a} のフィードに ARTMOS として表示されます'],
  comments: ['댓글', 'Comments', '评论', 'コメント'], cmPh: ['댓글 남기기', 'Write a comment', '写评论', 'コメントを書く'],
  replyTo: ['{a}님에게 답글', 'Replying to {a}', '回复 {a}', '{a} さんに返信'], cancel: ['취소', 'Cancel', '取消', 'キャンセル'],
  reply: ['답글', 'Reply', '回复', '返信'], send: ['보내기', 'Send', '发送', '送信'],
  noCm: ['첫 댓글을 남겨 주세요.', 'Be the first to comment.', '来发第一条评论吧。', '最初のコメントをどうぞ。'],
  share: ['공유', 'Share', '分享', '共有'], copied: ['글 주소를 복사했어요', 'Link copied', '已复制链接', 'リンクをコピーしました'],
  more: ['더 보기', 'Show more', '查看更多', 'もっと見る'],
  del: ['지우기', 'Delete', '删除', '削除'], report: ['신고', 'Report', '举报', '通報'],
  empty: ['{a} 작가의 첫 글을 기다리고 있어요.', 'Waiting for {a}’s first post.', '正在等待 {a} 的第一条帖子。', '{a} さんの最初の投稿を待っています。'],
  emptyArtist: ['첫 글을 올려 보세요. 작업실 사진, 지금 하는 생각, 전시 이야기 무엇이든.', 'Share your first post — a studio photo, a thought, a note on the exhibition.', '发第一条吧——工作室照片、此刻的想法、展览的故事都可以。', '最初の投稿をどうぞ。アトリエの写真、いま考えていること、展示の話など何でも。'],
  rules: ['서로를 존중해 주세요. 욕설·혐오·괴롭힘·음란물·광고 등 부적절한 글은 금지되며 이용이 제한될 수 있어요. 신고는 운영자가 24시간 안에 확인하고, 3명이 신고한 글·댓글은 바로 가려져요. 불편한 사람은 차단할 수 있어요. 신고 메일 winwtr@valixlab.com', 'Please be kind. Abusive, hateful, harassing, sexual or spam content is not allowed and may lead to removal of your account. Our team reviews reports within 24 hours, and anything reported by 3 people is hidden right away. You can block anyone. Report by email: winwtr@valixlab.com', '请互相尊重。禁止辱骂、仇恨、骚扰、色情、广告等不当内容，违者可能被限制使用。举报会在 24 小时内由运营方处理，被 3 人举报的内容会立即隐藏。你也可以屏蔽他人。举报邮箱 winwtr@valixlab.com', 'お互いを尊重してください。暴言・差別・嫌がらせ・わいせつ・広告など不適切な投稿は禁止で、利用を制限することがあります。通報は運営が24時間以内に確認し、3人から通報された投稿・コメントはすぐに非表示になります。ブロックもできます。通報メール winwtr@valixlab.com'],
  soonT: ['아티스트 피드는 곧 열려요', 'The artist feed opens soon', '艺术家动态即将开放', 'アーティストフィードはまもなくオープン'],
  soonP: ['{a} 작가가 직접 글을 올리고, 누구나 댓글로 이야기하는 공간을 준비하고 있어요.', 'A place where {a} posts and everyone can talk in the comments is on its way.', '{a} 亲自发帖、所有人都能在评论中交流的空间正在准备中。', '{a} さんが投稿し、誰でもコメントで話せる場所を準備しています。'],
  posted: ['게시했어요', 'Posted', '已发布', '投稿しました'], sent: ['댓글을 남겼어요', 'Comment added', '已评论', 'コメントしました'],
  heartLogin: ['로그인하면 하트를 보낼 수 있어요', 'Log in to send hearts', '登录后即可送出爱心', 'ログインするとハートを送れます'],
  delQ: ['지울까요? 되돌릴 수 없어요.', 'Delete this? This can’t be undone.', '确定删除吗？无法恢复。', '削除しますか？元に戻せません。'], deleted: ['지웠어요', 'Deleted', '已删除', '削除しました'],
  reportQ: ['신고할까요? 운영자가 확인해요.', 'Report this? Our team will review it.', '要举报吗？运营方会进行确认。', '通報しますか？運営が確認します。'], reported: ['신고했어요. 고마워요.', 'Reported. Thank you.', '已举报，谢谢。', '通報しました。ありがとうございます。'],
  block: ['차단', 'Block', '屏蔽', 'ブロック'],
  blockQ: ['이 사람을 차단할까요? 이 사람의 글과 댓글이 더는 보이지 않고, 운영자에게도 알려져요.', 'Block this person? You won’t see their posts or comments anymore, and our team will be notified.', '要屏蔽此人吗？你将不再看到其帖子和评论，运营方也会收到通知。', 'この人をブロックしますか？投稿やコメントが表示されなくなり、運営にも通知されます。'],
  blocked: ['차단했어요', 'Blocked', '已屏蔽', 'ブロックしました'],
  blockedN: ['차단한 사람 {n}명', 'Blocked: {n}', '已屏蔽 {n} 人', 'ブロック中 {n}人'], unblockAll: ['모두 풀기', 'Unblock all', '全部解除', 'すべて解除'],
  unblocked: ['차단을 모두 풀었어요', 'Unblocked everyone', '已全部解除屏蔽', 'ブロックをすべて解除しました'],
  onFeed: ['{a} 피드', '{a}’s feed', '{a} 的动态', '{a} のフィード'],
  postTo: ['올릴 피드', 'Post to', '发布到', '投稿先'],
  emptyAll: ['작가들의 첫 글을 기다리고 있어요.', 'Waiting for the artists’ first posts.', '正在等待艺术家们的第一条帖子。', 'アーティストたちの最初の投稿を待っています。'],
  soonAll: ['작가가 직접 글을 올리고, 누구나 댓글로 이야기하는 공간을 준비하고 있어요.', 'A place where artists post and everyone can talk in the comments is on its way.', '艺术家亲自发帖、所有人都能在评论中交流的空间正在准备中。', 'アーティストが投稿し、誰でもコメントで話せる場所を準備しています。'],
  netT: ['피드를 불러오지 못했어요.', 'Couldn’t load the feed.', '动态加载失败。', 'フィードを読み込めませんでした。'], retry: ['다시 시도', 'Try again', '重试', 'もう一度'],
  close: ['닫기', 'Close', '关闭', '閉じる'],
};
const LI = { ko: 0, en: 1, zh: 2, ja: 3, fr: 4, es: 4, id: 4 }; // 4 = moreRows가 채운 지금 언어
moreRows(W, 1, 4);
const w = (k, o) => { const r = W[k]; let v = (r && (r[LI[LANG]] || r[0])) || k; if (o) v = v.replace(/\{(a|n)\}/g, (_, x) => o[x] ?? ''); return v; };
const ERR = { ARTMOS_NEED_PROFILE: 'needProfile', ARTMOS_TOO_FAST: 'tooFast', ARTMOS_ARTIST_ONLY: 'artistOnly', ARTMOS_NO_POST: 'noPost' };
const errText = (e) => { const m = String((e && (e.message || e.details)) || ''); const k = Object.keys(ERR).find((x) => m.includes(x)); if (!k && /row-level security/i.test(m)) return w('artistOnly'); return w(k ? ERR[k] : 'fail'); };
const missing = (e) => e && (e.code === '42P01' || e.code === '42703' || e.code === 'PGRST205' || e.code === 'PGRST202' || e.code === 'PGRST204' || /does not exist|schema cache/i.test(e.message || ''));

// 차단한 사람(user_id) — 기기에 저장 + 서버 talk_blocks(있으면, 기기를 바꿔도 이어짐)
const BKEY = 'artmos-talk-blocked';
function loadBlocked() { try { return new Set(JSON.parse(localStorage.getItem(BKEY)) || []); } catch (e) { return new Set(); } }
function saveBlocked(set) { try { localStorage.setItem(BKEY, JSON.stringify([...set])); } catch (e) {} }

function askToken() {
  return new Promise((res) => {
    if (!IN_FRAME) return res(null);
    const t = setTimeout(() => { removeEventListener('message', h); res(null); }, 1500);
    function h(e) { if (e.source !== parent || !e.data || e.data.type !== 'artmos:token') return; clearTimeout(t); removeEventListener('message', h); res(e.data.token || null); }
    addEventListener('message', h);
    try { parent.postMessage({ type: 'artmos:need-token' }, '*'); } catch (er) { clearTimeout(t); res(null); }
  });
}
const claim = (tok, k) => { try { return JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))[k] || null; } catch (e) { return null; } };

let lib = null;
export async function supabaseLib() { lib = lib || await import('https://esm.sh/@supabase/supabase-js@2'); return lib; }
export async function makeClient() {
  if (!A.supabaseUrl || !A.supabaseAnonKey) return { sb: null, uid: null, email: '' };
  await supabaseLib();
  const tok = await askToken();
  if (tok) {
    const sb = lib.createClient(A.supabaseUrl, A.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'artmos-talk' }, global: { headers: { Authorization: `Bearer ${tok}` } } });
    return { sb, uid: claim(tok, 'sub'), email: claim(tok, 'email') || '' };
  }
  // 웹: 같은 출처에 저장된 로그인. 틀 안이면 새로 고침은 바깥(앱 화면)에 맡김
  const sb = lib.createClient(A.supabaseUrl, A.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: !IN_FRAME, detectSessionInUrl: false } });
  let uid = null, email = ''; try { const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user; uid = (u && u.id) || null; email = (u && u.email) || ''; } catch (e) {}
  return { sb, uid, email };
}

// 사진 줄이기(긴 변 1600px JPEG) — 휴대폰 원본(5~10MB)을 그대로 올리지 않게
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, IMG_PX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.86));
  } finally { URL.revokeObjectURL(url); }
}
const storagePath = (u) => { const m = String(u).split('/object/public/talk/')[1]; return m ? decodeURIComponent(m.split('?')[0]) : null; };

export function talkHTML(lang) {
  if (lang) LANG = lang;
  return `<section class="ar-sec ar-talk tx" id="s-talk"><div class="tk-body" id="tk-body"><p class="tk-wait">${w('loading')}</p></div></section>`;
}

// artist: { id, name } · opts.onData({ off, posts, isArtist }) · opts.pageUrl(postId) = 공유 주소 · opts.client = { sb, uid }(이미 만든 로그인을 넘길 때)
export function mountTalk(artist, { toast = () => {}, onData = () => {}, lang, name, pageUrl, client, face, onArtist = () => {} } = {}) {
  if (lang) LANG = lang;
  const box = document.getElementById('tk-body'); if (!box) return;
  const root = box.closest('.ar-talk');
  const S = { sb: null, uid: null, isArtist: false, asAdmin: false, posts: [], more: false, err: false, ids: null, mine: new Set(), admin: false, to: '', hearts: new Set(), open: new Set(), cm: {}, replyTo: {}, files: [], off: false, busy: false, target: null, blocked: loadBlocked() };
  // many = 모아 보는 피드. 작가 이름·얼굴·권한을 글마다 그 글의 작가로 봄
  const many = !!artist.all, byId = new Map((artist.list || []).map((a) => [a.id, a]));
  const aName = many ? 'ARTMOS' : name || artist.name;
  const nameOf = (aid) => (many ? (byId.get(aid) || {}).name || '' : aName);
  const faceOf = (aid) => (many ? (byId.get(aid) || {}).face : face);
  const canRun = (aid) => (many ? S.admin || S.mine.has(aid) : S.isArtist); // 그 작가 피드의 댓글을 지울 수 있음
  const writable = () => (many ? artist.list.filter((a) => canRun(a.id)) : []);
  const toId = () => { if (!many) return artist.id; const L = writable(); return (L.find((a) => a.id === S.to) || L[0] || {}).id; };
  const asAdmin = () => (many ? !S.mine.has(toId()) : S.asAdmin);
  const linkOf = pageUrl || ((id) => { const u = new URL('feed.html', location.href); if (LANG !== 'ko') u.searchParams.set('lang', LANG); u.hash = 'post-' + id; return u.href; });
  const loginBtn = () => `<div class="tk-login"><p>${w('loginP')}</p><button data-tk-login>${w('login')}</button></div>`;
  // 작가 얼굴(누끼 데이터 data/portraits.json)이 있으면 작가 글·댓글에 얼굴, 없으면 첫 글자
  const avatar = (n, art, me, aid) => me && faceOf(aid) ? `<i class="tk-av art pic"><img src="${esc(faceOf(aid))}" alt="" loading="lazy"></i>` : `<i class="tk-av${art ? ' art' : ''}">${esc(String(n || '?').trim().slice(0, 1))}</i>`;

  function composer() {
    if (!S.isArtist) return '';
    const n = S.files.length;
    const to = toId(), adm = asAdmin(), who = adm ? 'ARTMOS' : nameOf(to), L = writable();
    return `<div class="tk-compose x">
      ${avatar(who, true, !adm, to)}
      <div class="tk-cbox">
        ${L.length > 1 ? `<label class="tk-to">${w('postTo')} <select data-tk-to>${L.map((a) => `<option value="${esc(a.id)}"${a.id === to ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>` : ''}
        ${adm ? `<p class="tk-asadm">${esc(w('asAdmin', { a: nameOf(to) }))}</p>` : ''}
        <textarea id="tk-post" maxlength="2000" rows="3" placeholder="${esc(w('postPh'))}"></textarea>
        ${n ? `<div class="tk-prev n${n}">${S.files.map((f, i) => `<span><img src="${f.url}" alt=""><button data-tk-unimg="${i}" aria-label="${w('del')}">✕</button></span>`).join('')}</div>` : ''}
        <div class="tk-cbar">
          <label class="tk-photo${n >= MAX_IMG ? ' off' : ''}">▦ ${w('photo')} <small>${n}/${MAX_IMG}</small><input type="file" accept="image/*" multiple data-tk-file hidden ${n >= MAX_IMG ? 'disabled' : ''}></label>
          <span class="tk-cnt" id="tk-cnt"></span>
          <button class="tk-go" data-tk-send-post>${S.busy ? w('posting') : w('post')}</button>
        </div>
      </div></div>`;
  }

  function imgs(p) {
    const L = (p.images || []).slice(0, MAX_IMG); if (!L.length) return '';
    return `<div class="tk-imgs n${L.length}">${L.map((u, i) => `<button data-tk-img="${p.id}:${i}"><img src="${esc(u)}" alt="" loading="lazy"></button>`).join('')}</div>`;
  }

  function cmItem(c, p, child) {
    const pid = p.id, mine = c.user_id === S.uid;
    return `<div class="tk-c${child ? ' child' : ''}${c.is_artist || c.by_admin ? ' art' : ''}" id="cm-${c.id}">
      ${avatar(c.nick, c.is_artist || c.by_admin, c.is_artist && !c.by_admin, p.artist_id)}
      <div class="tk-cm">
        <p class="tk-who"><b>${esc(c.nick || '')}</b>${c.by_admin ? '<em>ARTMOS</em>' : c.is_artist ? `<em>${w('artistBadge')}</em>` : ''}<small>${ago(c.created_at)}</small></p>
        <p class="tk-txt">${rich(c.body)}</p>
        <p class="tk-cact">${S.uid && !child ? `<button data-tk-reply="${pid}:${c.id}:${esc(c.nick || '')}">${w('reply')}</button>` : ''}
          ${mine || canRun(p.artist_id) ? `<button data-tk-del="comment:${c.id}:${pid}">${w('del')}</button>` : S.uid ? `<button data-tk-report="comment:${c.id}">${w('report')}</button>` : ''}
          ${S.uid && !mine && !c.by_admin ? `<button data-tk-block="comment:${c.id}:${c.user_id}">${w('block')}</button>` : ''}</p>
      </div></div>`;
  }

  function thread(p) {
    const list = S.cm[p.id] && S.cm[p.id].filter((c) => !S.blocked.has(c.user_id));
    if (!list) return `<div class="tk-thread"><p class="tk-wait">${w('loading')}</p></div>`;
    const tops = list.filter((c) => !c.parent_id);
    const kids = (id) => list.filter((c) => c.parent_id === id);
    const rt = S.replyTo[p.id];
    return `<div class="tk-thread">
      ${tops.length ? tops.map((c) => cmItem(c, p) + kids(c.id).map((k) => cmItem(k, p, true)).join('')).join('') : `<p class="tk-empty">${w('noCm')}</p>`}
      ${S.uid ? `<div class="tk-compose cm">
          ${rt ? `<p class="tk-rt">${esc(w('replyTo', { a: rt.nick }))} <button data-tk-unreply="${p.id}">${w('cancel')}</button></p>` : ''}
          <div class="tk-crow"><textarea id="tk-cm-${p.id}" maxlength="500" rows="1" placeholder="${esc(w('cmPh'))}"></textarea><button data-tk-send-cm="${p.id}">${w('send')}</button></div></div>`
        : loginBtn()}
    </div>`;
  }

  function postItem(p) {
    const open = S.open.has(p.id), hearted = S.hearts.has(p.id), mine = p.user_id === S.uid, nm = nameOf(p.artist_id);
    const who = esc(many && !p.by_admin ? nm : p.nick || nm);
    return `<article class="tk-x${S.target === p.id ? ' hl' : ''}" id="post-${p.id}">
      ${many ? `<button class="tk-go-ar" data-tk-artist="${esc(p.artist_id)}" aria-label="${esc(w('onFeed', { a: nm }))}">${avatar(p.nick || nm, true, !p.by_admin, p.artist_id)}</button>` : avatar(p.nick || nm, true, !p.by_admin, p.artist_id)}
      <div class="tk-xb">
        <p class="tk-who">${many ? `<button class="tk-nm" data-tk-artist="${esc(p.artist_id)}"><b>${who}</b></button>` : `<b>${who}</b>`}<em>${p.by_admin ? 'ARTMOS' : w('artistBadge')}</em><small>· ${ago(p.created_at)}</small>${many && p.by_admin ? `<button class="tk-on" data-tk-artist="${esc(p.artist_id)}">${esc(w('onFeed', { a: nm }))} ›</button>` : ''}</p>
        ${p.body && p.body !== '·' ? `<p class="tk-txt">${rich(p.body)}</p>` : ''}
        ${imgs(p)}
        <div class="tk-bar">
          <button class="${open ? 'on' : ''}" data-tk-open="${p.id}" aria-expanded="${open}" aria-label="${w('comments')}">💬 <span>${p.comments || 0}</span></button>
          <button class="tk-heart${hearted ? ' on' : ''}" data-tk-heart="${p.id}" aria-pressed="${hearted}">${hearted ? '♥' : '♡'} <span>${p.hearts || 0}</span></button>
          <button data-tk-share="${p.id}" aria-label="${w('share')}">↗</button>
          ${mine ? `<button class="tk-sm" data-tk-del="post:${p.id}">${w('del')}</button>` : S.uid ? `<button class="tk-sm" data-tk-report="post:${p.id}">${w('report')}</button>` : '<span></span>'}
          ${S.uid && !mine && !p.by_admin ? `<button class="tk-sm" data-tk-block="post:${p.id}:${p.user_id}">${w('block')}</button>` : ''}
        </div>
        ${open ? thread(p) : ''}
      </div></article>`;
  }

  // 쓰던 글(본문·댓글)이 다시 그려도 남게
  function snapshot() { const m = {}; box.querySelectorAll('textarea').forEach((t) => { if (t.value) m[t.id] = t.value; }); const f = document.activeElement && document.activeElement.id; return { m, f }; }
  function restore({ m, f }) { Object.entries(m).forEach(([id, v]) => { const t = document.getElementById(id); if (t) t.value = v; }); if (f) { const t = document.getElementById(f); if (t && t.tagName === 'TEXTAREA') { t.focus(); t.selectionStart = t.selectionEnd = t.value.length; } } count(); }
  function count() { const t = document.getElementById('tk-post'), c = document.getElementById('tk-cnt'); if (t && c) c.textContent = t.value.length > 1700 ? `${t.value.length}/2000` : ''; }

  const seen = (p) => !S.blocked.has(p.user_id);
  function draw() {
    try { onData({ off: S.off || S.err, posts: S.posts, isArtist: S.isArtist }); } catch (e) {}
    if (S.off) { box.innerHTML = `<div class="tk-soon"><b>${w('soonT')}</b><p>${esc(many ? w('soonAll') : w('soonP', { a: aName }))}</p></div>`; return; }
    if (S.err) { box.innerHTML = `<div class="tk-soon"><b>${w('netT')}</b><p><button class="tk-go" data-tk-retry>${w('retry')}</button></p></div>`; return; }
    const keep = snapshot();
    box.innerHTML = `${composer()}${!S.uid ? loginBtn() : ''}
      <div class="tk-feed">${S.posts.some(seen) ? S.posts.filter(seen).map(postItem).join('') : `<p class="tk-empty big">${many ? w('emptyAll') : S.isArtist ? w('emptyArtist') : esc(w('empty', { a: aName }))}</p>`}</div>
      ${S.more ? `<button class="tk-more" data-tk-more>${w('more')}</button>` : ''}
      <p class="tk-note">${w('rules')}</p>
      ${S.blocked.size ? `<p class="tk-note">${w('blockedN', { n: S.blocked.size })} · <button class="tk-sm" data-tk-unblock>${w('unblockAll')}</button></p>` : ''}`;
    restore(keep);
  }

  const COLS = 'id,artist_id,user_id,nick,by_admin,body,images,hearts,comments,created_at';
  // 모아 보는 피드는 열려 있는 작가(list) 가운데 고른 작가(S.ids)만
  const pick = (q) => (many ? q.in('artist_id', S.ids || artist.list.map((a) => a.id)) : q.eq('artist_id', artist.id));
  let turn = 0; // 작가를 바꿔 고르면 늦게 온 예전 결과는 버림
  async function load(extra = false) {
    const my = ++turn;
    const sb = S.sb; if (!sb) { S.off = true; return draw(); }
    const n = extra ? S.posts.length + PAGE : Math.max(PAGE, S.posts.length);
    const P = await pick(sb.from('talk_posts').select(COLS)).order('created_at', { ascending: false }).range(0, n);
    if (my !== turn) return;
    if (missing(P.error)) { S.off = true; return draw(); }
    if (P.error) throw P.error; S.err = false;
    let posts = P.data || []; S.more = posts.length > n; posts = posts.slice(0, n);
    // 주소로 연 글(#post-번호)이 목록에 없으면 따로 받아 맨 위에
    if (S.target && !posts.some((p) => p.id === S.target)) {
      const one = await pick(sb.from('talk_posts').select(COLS).eq('id', S.target)).maybeSingle();
      if (one.data) posts.unshift(one.data);
    }
    if (my !== turn) return;
    S.posts = posts;
    if (S.uid && posts.length) {
      const H = await sb.from('talk_hearts').select('post_id').in('post_id', posts.map((p) => p.id));
      S.hearts = new Set((H.data || []).map((h) => h.post_id));
    }
    await Promise.all([...S.open].map((id) => loadCm(id, false)));
    if (my === turn) draw();
  }
  async function loadCm(id, redraw = true) {
    const R = await S.sb.from('talk_comments').select('id,post_id,parent_id,user_id,nick,is_artist,by_admin,body,created_at').eq('post_id', id).order('created_at').limit(400);
    S.cm[id] = R.data || [];
    if (redraw) draw();
  }

  async function start() {
    const m = /^#post-(\d+)$/.exec(location.hash || ''); if (m) { S.target = Number(m[1]); S.open.add(S.target); }
    try {
      const c = client || await makeClient(); S.sb = c.sb; S.uid = c.uid;
      if (S.sb && S.uid) {
        if (many) {
          // 어느 작가도 아닌 id로 물으면 운영자일 때만 참, 내가 연결된 작가는 artist_members(내 줄만 보임)
          const [ad, mm] = await Promise.all([S.sb.rpc('is_artist', { p_artist: '-' }), S.sb.from('artist_members').select('artist_id').eq('user_id', S.uid)]);
          S.admin = ad.data === true; S.mine = new Set((mm.data || []).map((r) => r.artist_id)); S.isArtist = writable().length > 0;
        } else { const ia = await S.sb.rpc('is_artist', { p_artist: artist.id }); S.isArtist = ia.data === true; }
        const bl = await S.sb.from('talk_blocks').select('blocked_id').limit(1000);
        if (!bl.error) { (bl.data || []).forEach((r) => S.blocked.add(r.blocked_id)); saveBlocked(S.blocked); }
        // 운영자가 이 작가로 연결돼 있지 않으면 ARTMOS 이름으로 올라감
        if (S.isArtist && !many) { const m = await S.sb.from('artist_members').select('artist_id').eq('artist_id', artist.id).eq('user_id', S.uid).limit(1); S.asAdmin = !((m.data || []).length); }
      }
      await load();
      if (S.target) setTimeout(() => { const el = document.getElementById('post-' + S.target); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 120);
    } catch (e) { S.err = true; draw(); }
  }

  // 쓰기 전에는 앱에서 토큰을 다시 받아(1시간이면 만료) 새 클라이언트로
  async function fresh() { if (IN_FRAME && !client) { const c = await makeClient(); if (c.sb && c.uid) { S.sb = c.sb; S.uid = c.uid; } } return S.sb; }
  async function write(fn, okMsg, after) {
    if (S.busy) return false; S.busy = true;
    try { const sb = await fresh(); const r = await fn(sb); if (r && r.error) throw r.error; if (okMsg) toast(okMsg); if (after) await after(); else await load(); return true; }
    catch (e) { toast(errText(e)); return false; }
    finally { S.busy = false; }
  }
  const val = (id) => { const t = document.getElementById(id); return t ? t.value.trim() : ''; };

  async function sendPost() {
    const body = val('tk-post'); if (!body && !S.files.length) return;
    if (S.busy) return; const aid = toId(); if (!aid) return; S.busy = true; draw();
    const up = [];
    try {
      const sb = await fresh();
      for (let i = 0; i < S.files.length; i++) {
        const blob = await shrink(S.files[i].file);
        const path = `${aid}/${S.uid}/${Date.now()}-${i}.jpg`;
        const { error } = await sb.storage.from('talk').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
        if (error) { toast(w('imgFail')); throw error; }
        up.push(path);
      }
      const images = up.map((p) => sb.storage.from('talk').getPublicUrl(p).data.publicUrl);
      const { error } = await sb.from('talk_posts').insert({ artist_id: aid, body: body || '·', images });
      if (error) throw error;
      S.files.forEach((f) => URL.revokeObjectURL(f.url)); S.files = [];
      const t = document.getElementById('tk-post'); if (t) t.value = '';
      toast(w('posted'));
      S.busy = false; await load();
    } catch (e) {
      if (up.length) try { await S.sb.storage.from('talk').remove(up); } catch (er) {}
      if (!/upload/i.test(String(e && e.message))) toast(errText(e));
      S.busy = false; draw();
    }
  }

  root.addEventListener('input', (e) => { if (e.target.id === 'tk-post') count(); if (e.target.matches('.tk-crow textarea')) { e.target.style.height = 'auto'; e.target.style.height = Math.min(160, e.target.scrollHeight) + 'px'; } });
  root.addEventListener('change', (e) => {
    if (e.target.matches('[data-tk-to]')) { S.to = e.target.value; draw(); return; }
    if (!e.target.matches('[data-tk-file]')) return;
    const room = MAX_IMG - S.files.length, list = [...e.target.files].filter((f) => /^image\//.test(f.type));
    if (list.length > room) toast(w('maxImg'));
    list.slice(0, room).forEach((file) => S.files.push({ file, url: URL.createObjectURL(file) }));
    draw();
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    const t = e.target.closest('.tk-crow textarea'); if (!t) return;
    e.preventDefault(); t.parentElement.querySelector('[data-tk-send-cm]').click();
  });

  root.addEventListener('click', async (e) => {
    let b;
    if (e.target.closest('[data-tk-login]')) { if (IN_FRAME) { try { parent.postMessage({ type: 'artmos:go-tab', tab: 'my' }, '*'); } catch (er) {} } else location.href = 'app.html'; return; }
    if ((b = e.target.closest('[data-tk-artist]'))) { onArtist(b.dataset.tkArtist); return; }
    if (e.target.closest('[data-tk-retry]')) { box.innerHTML = `<p class="tk-wait">${w('loading')}</p>`; start(); return; }
    if ((b = e.target.closest('[data-tk-unimg]'))) { const f = S.files.splice(Number(b.dataset.tkUnimg), 1)[0]; if (f) URL.revokeObjectURL(f.url); draw(); return; }
    if (e.target.closest('[data-tk-send-post]')) { sendPost(); return; }
    if (e.target.closest('[data-tk-more]')) { try { await load(true); } catch (er) {} return; }
    if ((b = e.target.closest('[data-tk-open]'))) {
      const id = Number(b.dataset.tkOpen);
      if (S.open.has(id)) { S.open.delete(id); draw(); return; }
      S.open.add(id); draw(); try { await loadCm(id); } catch (er) {}
      const t = document.getElementById('tk-cm-' + id); if (t && !S.cm[id].length && matchMedia('(hover: hover)').matches) t.focus();
      return;
    }
    if ((b = e.target.closest('[data-tk-reply]'))) {
      const [pid, cid, ...nk] = b.dataset.tkReply.split(':'); S.replyTo[pid] = { id: Number(cid), nick: nk.join(':') }; draw();
      const t = document.getElementById('tk-cm-' + pid); if (t) t.focus(); return;
    }
    if ((b = e.target.closest('[data-tk-unreply]'))) { delete S.replyTo[b.dataset.tkUnreply]; draw(); return; }
    if ((b = e.target.closest('[data-tk-send-cm]'))) {
      const pid = Number(b.dataset.tkSendCm), v = val('tk-cm-' + pid); if (!v) return;
      const rt = S.replyTo[pid];
      const ok = await write((sb) => sb.from('talk_comments').insert({ post_id: pid, artist_id: (S.posts.find((x) => x.id === pid) || {}).artist_id || artist.id, parent_id: rt ? rt.id : null, body: v }), null, async () => {
        const t = document.getElementById('tk-cm-' + pid); if (t) t.value = ''; delete S.replyTo[pid]; await load();
      });
      if (ok) { const list = S.cm[pid] || []; const last = list[list.length - 1]; const el = last && document.getElementById('cm-' + last.id); if (el) el.classList.add('new'); }
      return;
    }
    if ((b = e.target.closest('[data-tk-heart]'))) {
      if (!S.uid) { toast(w('heartLogin')); return; }
      const id = Number(b.dataset.tkHeart), on = S.hearts.has(id), p = S.posts.find((x) => x.id === id);
      // 바로 바뀌어 보이게(실패하면 다시 불러옴)
      if (on) S.hearts.delete(id); else S.hearts.add(id); if (p) p.hearts = Math.max(0, (p.hearts || 0) + (on ? -1 : 1)); draw();
      const ok = await write((sb) => on ? sb.from('talk_hearts').delete().eq('post_id', id).eq('user_id', S.uid) : sb.from('talk_hearts').insert({ post_id: id }), null, async () => {});
      if (!ok) load().catch(() => {});
      return;
    }
    if ((b = e.target.closest('[data-tk-share]'))) {
      const url = linkOf(Number(b.dataset.tkShare));
      try { if (navigator.share && matchMedia('(hover: none)').matches) { await navigator.share({ title: many ? 'ARTMOS' : `${aName} — ARTMOS`, url }); return; } } catch (er) { if (er && er.name === 'AbortError') return; }
      try { await navigator.clipboard.writeText(url); toast(w('copied')); } catch (er) { prompt('', url); }
      return;
    }
    if ((b = e.target.closest('[data-tk-img]'))) {
      const [pid, i] = b.dataset.tkImg.split(':').map(Number), p = S.posts.find((x) => x.id === pid); if (!p) return;
      lightbox(p.images, i); return;
    }
    if ((b = e.target.closest('[data-tk-del]'))) {
      const [k, id, pid] = b.dataset.tkDel.split(':'); if (!confirm(w('delQ'))) return;
      if (k === 'post') {
        const p = S.posts.find((x) => x.id === Number(id)); const paths = ((p && p.images) || []).map(storagePath).filter(Boolean);
        await write(async (sb) => { const r = await sb.from('talk_posts').delete().eq('id', Number(id)); if (!r.error && paths.length) { try { await sb.storage.from('talk').remove(paths); } catch (er) {} } return r; }, w('deleted'));
      } else {
        await write((sb) => sb.from('talk_comments').delete().eq('id', Number(id)), w('deleted'), async () => { await load(); if (pid) await loadCm(Number(pid)); });
      }
      return;
    }
    if ((b = e.target.closest('[data-tk-block]'))) {
      const [k, id, uid] = b.dataset.tkBlock.split(':'); if (!uid || !confirm(w('blockQ'))) return;
      S.blocked.add(uid); saveBlocked(S.blocked); draw(); toast(w('blocked'));
      try { const sb = await fresh(); await sb.from('talk_blocks').insert({ blocked_id: uid }); await sb.from('talk_reports').insert({ kind: k, target_id: Number(id), reason: 'blocked' }); } catch (er) {} // 서버에도 남기고 운영자에게 알림(신고 목록)
      return;
    }
    if (e.target.closest('[data-tk-unblock]')) {
      const ids = [...S.blocked]; S.blocked.clear(); saveBlocked(S.blocked); draw(); toast(w('unblocked'));
      try { const sb = await fresh(); if (ids.length) await sb.from('talk_blocks').delete().in('blocked_id', ids); } catch (er) {}
      return;
    }
    if ((b = e.target.closest('[data-tk-report]'))) {
      const [k, id] = b.dataset.tkReport.split(':'); if (!confirm(w('reportQ'))) return;
      await write((sb) => sb.from('talk_reports').insert({ kind: k, target_id: Number(id) }), w('reported'), async () => {}); return;
    }
  });

  // 사진 크게 보기(좌우 넘기기)
  function lightbox(list, i) {
    let lb = document.getElementById('tk-lb');
    if (!lb) {
      lb = document.createElement('div'); lb.id = 'tk-lb'; lb.className = 'tk-lb';
      lb.innerHTML = `<button class="x" aria-label="${w('close')}">✕</button><button class="pv" aria-label="‹">‹</button><img alt=""><button class="nx" aria-label="›">›</button><p></p>`;
      document.body.appendChild(lb);
      lb.addEventListener('click', (e) => { if (e.target.closest('.pv')) show(-1); else if (e.target.closest('.nx')) show(1); else if (e.target === lb || e.target.closest('.x')) lb.hidden = true; });
      let sx = null; lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', (e) => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) show(d < 0 ? 1 : -1); sx = null; });
      addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowLeft') show(-1); if (e.key === 'ArrowRight') show(1); });
    }
    function show(d) { lb._i = (lb._i + d + lb._l.length) % lb._l.length; lb.querySelector('img').src = lb._l[lb._i]; lb.querySelector('p').textContent = lb._l.length > 1 ? `${lb._i + 1} / ${lb._l.length}` : ''; lb.classList.toggle('one', lb._l.length < 2); }
    lb._l = list; lb._i = i; lb.hidden = false; show(0);
  }

  start();
  // 화면에 보이는 동안 30초마다 새 글·댓글 확인(쓰는 중이면 건너뜀)
  const timer = setInterval(() => {
    const typing = document.activeElement && document.activeElement.closest && document.activeElement.closest('.ar-talk textarea');
    if (!document.hidden && !S.off && !S.busy && !typing && !S.files.length && root.offsetParent) load().catch(() => {});
  }, 30000);
  addEventListener('pagehide', () => clearInterval(timer), { once: true });
  return {
    refresh() { const t = document.activeElement; if (S.sb && !S.off && !S.err && !S.busy && !S.files.length && !(t && t.tagName === 'TEXTAREA')) load().catch(() => {}); },
    // ids: 작가 id 배열(null = 모두). 글 쓰는 곳도 고른 작가로
    filter(ids) { S.ids = ids; S.posts = []; S.more = false; S.open.clear(); S.target = null; if (ids && ids.length === 1) S.to = ids[0]; if (!S.sb || S.off) return; box.querySelector('.tk-feed')?.classList.add('dim'); load().catch(() => { S.err = true; draw(); }); },
  };
}
