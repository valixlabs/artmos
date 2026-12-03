// ARTMOS 작가 스튜디오 — 작가 전용 로그인 + 피드 글쓰기 (studio.html)
// · 작가 계정은 운영자가 만들어 artist_members에 연결(docs/talk/README.md). 팬 회원가입·항해명 절차 없음.
// · 이메일+비밀번호 로그인, 비밀번호 재설정 메일(이 페이지로 돌아옴), 비밀번호 바꾸기, 로그아웃.
// · 로그인하면 연결된 작가 페이지의 피드(js/talk.js)를 그대로 띄움 — 글 + 사진 4장, 팬 댓글에 답글·지우기.
// · 웹 전용. 웹의 다른 페이지(artist.html 등)와 같은 로그인을 씀.
import { CONFIG } from './config.js?v=38';
import { talkHTML, mountTalk, supabaseLib } from './talk.js?v=4';

const A = CONFIG.auth || {};
const Q = new URLSearchParams(location.search);
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CONTACT = 'winwtr@valixlab.com';
const PICK_KEY = 'artmos-studio-artist';

let lang = Q.get('lang');
try { if (lang) localStorage.setItem('xpace-lang', lang); else lang = localStorage.getItem('xpace-lang'); } catch (e) {}
lang = ['en', 'zh', 'ja'].includes(lang) ? lang : 'ko';
document.documentElement.lang = lang;

const T = {
  title: ['작가 스튜디오', 'Artist Studio', '艺术家工作室', 'アーティストスタジオ'],
  lead: ['ARTMOS 작가 전용 로그인이에요. 로그인하면 내 작가 페이지 피드에 글과 사진을 자유롭게 올리고, 팬들의 댓글에 답할 수 있어요.', 'Sign-in for ARTMOS artists. Post words and photos to your artist feed and reply to fans’ comments.', 'ARTMOS 艺术家专用登录。登录后可以在你的艺术家动态中自由发布文字和图片，并回复粉丝评论。', 'ARTMOS アーティスト専用ログインです。ログインすると、アーティストページのフィードに文章や写真を投稿し、ファンのコメントに返信できます。'],
  email: ['이메일', 'Email', '邮箱', 'メールアドレス'], pw: ['비밀번호', 'Password', '密码', 'パスワード'],
  login: ['로그인', 'Log in', '登录', 'ログイン'], wait: ['확인 중…', 'Checking…', '确认中…', '確認中…'],
  forgot: ['비밀번호를 잊었어요', 'Forgot password', '忘记密码', 'パスワードを忘れた'],
  resetSent: ['비밀번호 재설정 메일을 보냈어요. 메일의 링크를 이 기기에서 열어 주세요.', 'We sent a reset link. Please open it on this device.', '已发送重置邮件，请在本设备上打开邮件中的链接。', '再設定メールを送りました。このデバイスでリンクを開いてください。'],
  needEmail: ['이메일을 먼저 적어 주세요.', 'Please enter your email first.', '请先填写邮箱。', '先にメールアドレスを入力してください。'],
  badLogin: ['이메일이나 비밀번호가 맞지 않아요.', 'Email or password is incorrect.', '邮箱或密码不正确。', 'メールアドレスまたはパスワードが違います。'],
  fail: ['잠시 뒤 다시 해 주세요.', 'Please try again shortly.', '请稍后再试。', 'しばらくしてからお試しください。'],
  noAcc: ['작가 계정은 ARTMOS가 만들어 드려요. 계정이 필요하거나 로그인이 안 되면 연락 주세요.', 'ARTMOS creates artist accounts for you. If you need one or can’t sign in, contact us.', '艺术家账号由 ARTMOS 为您开设。如需账号或无法登录，请联系我们。', 'アーティストのアカウントは ARTMOS がお作りします。必要な方やログインできない方はご連絡ください。'],
  fanNote: ['팬이신가요? 댓글·하트는 일반 ARTMOS 로그인으로 할 수 있어요.', 'A fan? Comments and hearts use the regular ARTMOS login.', '您是粉丝吗？评论和爱心请使用普通 ARTMOS 登录。', 'ファンの方は、通常の ARTMOS ログインでコメントやハートができます。'],
  fanLogin: ['ARTMOS 로그인 →', 'ARTMOS login →', 'ARTMOS 登录 →', 'ARTMOS ログイン →'],
  notLinked: ['이 계정은 아직 작가 페이지와 연결되지 않았어요.', 'This account isn’t linked to an artist page yet.', '此账号尚未关联艺术家页面。', 'このアカウントはまだアーティストページと連携されていません。'],
  notLinkedP: ['ARTMOS에 연결을 요청해 주세요. 연결되면 바로 글을 올릴 수 있어요.', 'Ask ARTMOS to link it — you can post right after.', '请联系 ARTMOS 申请关联，关联后即可发帖。', 'ARTMOS に連携を依頼してください。連携後すぐに投稿できます。'],
  off: ['작가 피드 서버가 아직 준비되지 않았어요.', 'The artist feed server isn’t ready yet.', '艺术家动态服务器尚未就绪。', 'アーティストフィードのサーバーはまだ準備中です。'],
  as: ['로그인: {e}', 'Signed in as {e}', '已登录：{e}', 'ログイン中：{e}'],
  myPage: ['내 작가 페이지 보기 ↗', 'View my artist page ↗', '查看我的艺术家页面 ↗', '自分のアーティストページ ↗'],
  chpw: ['비밀번호 바꾸기', 'Change password', '修改密码', 'パスワード変更'], logout: ['로그아웃', 'Log out', '退出登录', 'ログアウト'],
  newPw: ['새 비밀번호 (영문+숫자 8자 이상)', 'New password (8+ chars, letters and numbers)', '新密码（8 位以上，含字母和数字）', '新しいパスワード（英字+数字8文字以上）'],
  save: ['저장', 'Save', '保存', '保存'], pwSaved: ['비밀번호를 바꿨어요', 'Password changed', '密码已修改', 'パスワードを変更しました'],
  pwRule: ['영문과 숫자를 섞어 8자 이상으로 해 주세요.', 'Use 8+ characters with letters and numbers.', '请使用 8 位以上并包含字母和数字。', '英字と数字を含む8文字以上にしてください。'],
  recover: ['새 비밀번호를 정해 주세요', 'Set a new password', '请设置新密码', '新しいパスワードを設定してください'],
  tips: ['· 글은 이 작가 페이지의 피드에 바로 보여요. 사진은 4장까지, 자동으로 알맞은 크기로 줄여 올려요.\n· 팬 댓글에 답글로 대답할 수 있고, 부적절한 댓글은 지울 수 있어요.\n· 개인 연락처·계좌 등은 올리지 말아 주세요.', '· Posts appear on your artist feed right away. Up to 4 photos, resized automatically.\n· Reply to fans’ comments, and delete any that are inappropriate.\n· Please don’t share personal contacts or bank details.', '· 帖子会立即显示在你的艺术家动态中。最多 4 张图片，会自动缩放。\n· 你可以回复粉丝评论，也可以删除不当评论。\n· 请勿发布个人联系方式或账户信息。', '· 投稿はアーティストフィードにすぐ表示されます。写真は4枚まで、自動で適切なサイズに縮小します。\n· ファンのコメントに返信でき、不適切なコメントは削除できます。\n· 個人の連絡先や口座情報は投稿しないでください。'],
};
const LI = { ko: 0, en: 1, zh: 2, ja: 3 };
const t = (k, o) => { let v = T[k][LI[lang]] || T[k][0]; if (o) v = v.replace(/\{(\w)\}/g, (_, x) => o[x] ?? ''); return v; };
function toast(m) {
  let el = document.getElementById('ar-toast'); if (!el) { el = document.createElement('div'); el.id = 'ar-toast'; el.className = 'ar-toast'; document.body.appendChild(el); }
  el.textContent = m; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('on'), 2600);
}
const pwOk = (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);

const main = $('#st-main');
$('#st-lang').value = lang;
$('#st-lang').addEventListener('change', (e) => { const u = new URL(location.href); u.searchParams.set('lang', e.target.value); location.href = u.href; });

let sb = null, ARTISTS = [], recovering = false;

async function init() {
  if (!A.supabaseUrl || !A.supabaseAnonKey) { main.innerHTML = `<p class="st-wait">${t('off')}</p>`; return; }
  const { createClient } = await supabaseLib();
  sb = createClient(A.supabaseUrl, A.supabaseAnonKey, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
  sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') { recovering = true; recoverView(); } });
  try { const r = await fetch('data/artists.json?v=3'); ARTISTS = (await r.json()).artists || []; } catch (e) {}
  // 메일 링크에서 돌아오면 detectSessionInUrl이 처리할 시간을 조금 줌
  if (/[?&#](code|access_token)=/.test(location.href)) await new Promise((r) => setTimeout(r, 400));
  if (recovering) return;
  route();
}

async function route() {
  const { data } = await sb.auth.getSession();
  const s = data && data.session;
  if (!s) return loginView();
  // 연결된 작가 페이지(내 줄만 읽힘)
  const R = await sb.from('artist_members').select('artist_id,display_name').eq('user_id', s.user.id);
  if (R.error) { main.innerHTML = `<section class="st-card"><h1>${t('title')}</h1><p>${t('off')}</p>${acct(s)}</section>`; return; }
  const links = R.data || [];
  if (!links.length) {
    main.innerHTML = `<section class="st-card"><h1>${t('title')}</h1><p><b>${t('notLinked')}</b></p><p>${t('notLinkedP')}</p>
      <p class="st-small"><a href="mailto:${CONTACT}?subject=ARTMOS%20Artist%20Studio">${CONTACT}</a></p>${acct(s)}</section>`;
    return;
  }
  let pick = Q.get('id'); try { pick = pick || localStorage.getItem(PICK_KEY); } catch (e) {}
  const cur = links.find((l) => l.artist_id === pick) || links[0];
  try { localStorage.setItem(PICK_KEY, cur.artist_id); } catch (e) {}
  studioView(s, links, cur);
}

const nameOf = (l) => {
  const a = ARTISTS.find((x) => x.id === l.artist_id);
  if (a) { const tr = lang !== 'ko' && a.i18n && a.i18n[lang]; return (tr && tr.name) || a.name; }
  return l.display_name || l.artist_id;
};
const pageOf = (id) => `artist.html?id=${encodeURIComponent(id)}${lang !== 'ko' ? '&lang=' + lang : ''}#feed`;

function acct(s) {
  return `<div class="st-acct"><small>${esc(t('as', { e: s.user.email || '' }))}</small>
    <button data-chpw>${t('chpw')}</button><button data-logout>${t('logout')}</button></div>
    <form class="st-pw" id="st-pw" hidden><input type="password" id="st-new" autocomplete="new-password" placeholder="${esc(t('newPw'))}"><button>${t('save')}</button></form>`;
}

function loginView(msg) {
  $('#st-back').href = Q.get('id') ? `artist.html?id=${encodeURIComponent(Q.get('id'))}` : 'artist.html';
  main.innerHTML = `<section class="st-card st-login">
    <p class="st-kick">ARTMOS · ARTIST</p>
    <h1>${t('title')}</h1>
    <p>${t('lead')}</p>
    <form id="st-form" autocomplete="on">
      <label>${t('email')}<input type="email" id="st-email" autocomplete="username" required></label>
      <label>${t('pw')}<input type="password" id="st-pass" autocomplete="current-password" required></label>
      <p class="st-err" id="st-err">${msg ? esc(msg) : ''}</p>
      <button class="ar-btn" id="st-go">${t('login')}</button>
    </form>
    <button class="st-link" data-forgot>${t('forgot')}</button>
    <p class="st-small">${t('noAcc')}<br><a href="mailto:${CONTACT}?subject=ARTMOS%20Artist%20Studio">${CONTACT}</a></p>
    <p class="st-small">${t('fanNote')} <a href="app.html">${t('fanLogin')}</a></p>
  </section>`;
  $('#st-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = $('#st-go'), err = $('#st-err'); b.disabled = true; b.textContent = t('wait'); err.textContent = '';
    const { error } = await sb.auth.signInWithPassword({ email: $('#st-email').value.trim(), password: $('#st-pass').value });
    if (error) { err.textContent = /invalid|credentials/i.test(error.message) ? t('badLogin') : t('fail'); b.disabled = false; b.textContent = t('login'); return; }
    route();
  });
}

function recoverView() {
  main.innerHTML = `<section class="st-card"><h1>${t('recover')}</h1>
    <form id="st-rec"><input type="password" id="st-new2" autocomplete="new-password" placeholder="${esc(t('newPw'))}" required><p class="st-err" id="st-err2"></p><button class="ar-btn">${t('save')}</button></form></section>`;
  $('#st-rec').addEventListener('submit', async (e) => {
    e.preventDefault(); const p = $('#st-new2').value;
    if (!pwOk(p)) { $('#st-err2').textContent = t('pwRule'); return; }
    const { error } = await sb.auth.updateUser({ password: p });
    if (error) { $('#st-err2').textContent = t('fail'); return; }
    toast(t('pwSaved')); recovering = false;
    try { history.replaceState(null, '', location.pathname + (lang !== 'ko' ? '?lang=' + lang : '')); } catch (er) {}
    route();
  });
}

function studioView(s, links, cur) {
  const nm = nameOf(cur);
  $('#st-back').href = pageOf(cur.artist_id);
  document.title = `ARTMOS — ${nm} · Studio`;
  main.innerHTML = `<section class="st-head">
      <p class="st-kick">ARTIST STUDIO</p>
      <h1>${esc(nm)}</h1>
      ${links.length > 1 ? `<div class="st-pick">${links.map((l) => `<button class="${l === cur ? 'on' : ''}" data-pick="${esc(l.artist_id)}">${esc(nameOf(l))}</button>`).join('')}</div>` : ''}
      <a class="st-page" href="${pageOf(cur.artist_id)}" target="_blank" rel="noopener">${t('myPage')}</a>
      <p class="st-tips">${esc(t('tips')).replace(/\n/g, '<br>')}</p>
      ${acct(s)}
    </section>
    ${talkHTML(lang)}`;
  mountTalk({ id: cur.artist_id, name: nm }, {
    toast, lang, name: nm, client: { sb, uid: s.user.id },
    pageUrl: (id) => { const u = new URL('artist.html', location.href); u.searchParams.set('id', cur.artist_id); u.hash = 'post-' + id; return u.href; },
  });
}

main.addEventListener('click', async (e) => {
  let b;
  if (e.target.closest('[data-logout]')) { await sb.auth.signOut(); loginView(); return; }
  if (e.target.closest('[data-chpw]')) { const f = $('#st-pw'); f.hidden = !f.hidden; if (!f.hidden) $('#st-new').focus(); return; }
  if ((b = e.target.closest('[data-pick]'))) { try { localStorage.setItem(PICK_KEY, b.dataset.pick); } catch (er) {} const u = new URL(location.href); u.searchParams.set('id', b.dataset.pick); history.replaceState(null, '', u.href); location.reload(); return; }
  if (e.target.closest('[data-forgot]')) {
    const em = ($('#st-email') && $('#st-email').value.trim()) || '';
    if (!em) { $('#st-err').textContent = t('needEmail'); $('#st-email').focus(); return; }
    const back = location.origin + location.pathname + (lang !== 'ko' ? '?lang=' + lang : '');
    const { error } = await sb.auth.resetPasswordForEmail(em, { redirectTo: back });
    $('#st-err').textContent = error ? t('fail') : t('resetSent');
  }
});
main.addEventListener('submit', async (e) => {
  if (e.target.id !== 'st-pw') return;
  e.preventDefault(); const p = $('#st-new').value;
  if (!pwOk(p)) { toast(t('pwRule')); return; }
  const { error } = await sb.auth.updateUser({ password: p });
  toast(error ? t('fail') : t('pwSaved')); if (!error) { e.target.hidden = true; $('#st-new').value = ''; }
});

init().catch(() => { main.innerHTML = `<p class="st-wait">${t('fail')}</p>`; });
