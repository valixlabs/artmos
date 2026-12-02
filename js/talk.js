// ARTMOS 아티스트 톡 — 버블·위버스 참고 (서버 표: docs/talk/schema.sql, 설명: docs/talk/README.md)
// · 작가 레터: 작가가 보낸 글이 말풍선으로. {이름}은 보는 사람의 항해명으로 바뀜. 팬 답장은 그 팬과 작가만 봄.
// · 라운지: 팬·작가가 함께 쓰는 공개 글판. 하트·신고(3명이 신고하면 자동 숨김)·내 글 지우기.
// · 작가 계정(artist_members)으로 들어오면 레터 쓰기 칸과 팬 답장 모아 보기가 열림.
// 로그인: 웹은 같은 출처의 Supabase 로그인을 그대로 씀. 앱 안(전시 틀)은 앱이 로그인 토큰만 건네줌
//         ('artmos:need-token' → 'artmos:token') — 새로 고침 토큰은 넘기지 않아 앱 로그인이 꼬이지 않음.
import { CONFIG } from './config.js?v=38';

const A = CONFIG.auth || {};
const IN_FRAME = window !== window.top;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = (s) => esc(s).replace(/\n/g, '<br>');
const ago = (t) => {
  const s = (Date.now() - new Date(t).getTime()) / 1000;
  if (s < 60) return w('now'); if (s < 3600) return w('min', { n: Math.floor(s / 60) }); if (s < 86400) return w('hr', { n: Math.floor(s / 3600) });
  if (s < 86400 * 7) return w('day', { n: Math.floor(s / 86400) });
  const d = new Date(t); return `${d.getMonth() + 1}.${d.getDate()}`;
};

// 화면 문구 4개 언어. {a} = 작가 이름, {n} = 숫자
let LANG = 'ko';
const W = {
  now: ['방금', 'just now', '刚刚', 'たった今'], min: ['{n}분 전', '{n}m ago', '{n}分钟前', '{n}分前'], hr: ['{n}시간 전', '{n}h ago', '{n}小时前', '{n}時間前'], day: ['{n}일 전', '{n}d ago', '{n}天前', '{n}日前'],
  needProfile: ['항해명과 약관 동의를 먼저 마쳐 주세요.', 'Please set your traveller name and accept the terms first.', '请先设置航行名并同意条款。', '先に航海名の設定と規約への同意をお願いします。'],
  tooFast: ['조금 뒤에 다시 써 주세요. (15초)', 'Please wait a moment before posting again. (15s)', '请稍后再发。（15 秒）', '少し待ってから投稿してください。（15秒）'],
  fail: ['보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'Couldn’t send. Please try again shortly.', '发送失败，请稍后再试。', '送信できませんでした。しばらくしてからお試しください。'],
  letter: ['작가 레터', 'Artist letter', '艺术家来信', 'アーティストレター'], lounge: ['라운지', 'Lounge', '休息室', 'ラウンジ'], loading: ['불러오는 중…', 'Loading…', '加载中…', '読み込み中…'],
  loginP: ['로그인하면 작가에게 답장하고 라운지에 글을 쓸 수 있어요.', 'Log in to reply to the artist and post in the lounge.', '登录后即可回复艺术家并在休息室发帖。', 'ログインするとアーティストへの返信やラウンジへの投稿ができます。'],
  login: ['로그인하기', 'Log in', '登录', 'ログイン'], you: ['당신', 'you', '你', 'あなた'],
  letterPh: ['팬들에게 보낼 레터 · {이름}을 쓰면 받는 사람의 항해명으로 바뀌어요', 'A letter to your fans · write {name} and it becomes each reader’s name', '写给粉丝的信 · 写 {name} 会变成每位读者的名字', 'ファンへのレター · {name} と書くと読む人の名前になります'],
  sendLetter: ['레터 보내기', 'Send letter', '发送来信', 'レターを送る'],
  replying: ['답장 쓰는 중', 'Replying', '正在回复', '返信中'], reply: ['답장하기', 'Reply', '回复', '返信する'], delLetter: ['레터 지우기', 'Delete letter', '删除来信', 'レターを削除'],
  del: ['지우기', 'Delete', '删除', '削除'], report: ['신고', 'Report', '举报', '通報'],
  firstLetter: ['{a} 작가의 첫 레터를 기다리고 있어요.', 'Waiting for {a}’s first letter.', '正在等待 {a} 的第一封来信。', '{a} さんの最初のレターを待っています。'],
  replyPh: ['{a} 작가에게 답장 (작가와 나만 볼 수 있어요)', 'Reply to {a} (only you and the artist can see it)', '回复 {a}（只有你和艺术家能看到）', '{a} さんに返信（あなたとアーティストだけが見られます）'],
  send: ['보내기', 'Send', '发送', '送信'],
  noteArtist: ['팬 답장은 작가님만 볼 수 있어요. 항해명만 보이고 이메일 등 개인정보는 보이지 않아요.', 'Only you can see fans’ replies. Only traveller names are shown — never emails or other personal details.', '粉丝回复只有您能看到。只显示航行名，不显示邮箱等个人信息。', 'ファンの返信はあなただけが見られます。表示されるのは航海名だけで、メールなどの個人情報は表示されません。'],
  noteFan: ['작가가 직접 보내는 레터예요. 답장은 작가와 나만 볼 수 있어요.', 'Letters written by the artist. Your replies are seen only by you and the artist.', '这是艺术家亲自写的信。你的回复只有你和艺术家能看到。', 'アーティスト本人が送るレターです。返信はあなたとアーティストだけが見られます。'],
  postPh: ['{a} 작가와 팬들에게 남길 이야기', 'Say something to {a} and fellow fans', '给 {a} 和粉丝们留言', '{a} さんとファンに向けてひとこと'],
  post: ['올리기', 'Post', '发布', '投稿'], newest: ['최신', 'Newest', '最新', '新着'], hot: ['하트 많은', 'Most hearts', '最多爱心', 'ハートが多い順'],
  noPosts: ['아직 글이 없어요. 첫 이야기를 남겨 주세요.', 'No posts yet. Be the first.', '还没有帖子。来发第一条吧。', 'まだ投稿がありません。最初の投稿をどうぞ。'],
  rules: ['서로를 존중해 주세요. 신고가 3번 들어온 글은 자동으로 가려져요.', 'Please be kind. Posts reported by 3 people are hidden automatically.', '请互相尊重。被 3 人举报的帖子会自动隐藏。', 'お互いを尊重してください。3人から通報された投稿は自動で非表示になります。'],
  soonT: ['작가 톡은 곧 열려요', 'Artist Talk opens soon', '艺术家对话即将开放', 'アーティストトークはまもなくオープン'],
  soonP: ['{a} 작가와 직접 이야기하는 창구를 준비하고 있어요.', 'We’re preparing a place to talk directly with {a}.', '我们正在准备与 {a} 直接交流的空间。', '{a} さんと直接話せる場所を準備しています。'],
  sentLetter: ['레터를 보냈어요', 'Letter sent', '来信已发送', 'レターを送りました'], sentReply: ['작가에게 답장을 보냈어요', 'Reply sent to the artist', '已回复艺术家', 'アーティストに返信しました'], posted: ['올렸어요', 'Posted', '已发布', '投稿しました'],
  heartLogin: ['로그인하면 하트를 보낼 수 있어요', 'Log in to send hearts', '登录后即可送出爱心', 'ログインするとハートを送れます'],
  delQ: ['지울까요? 되돌릴 수 없어요.', 'Delete this? This can’t be undone.', '确定删除吗？无法恢复。', '削除しますか？元に戻せません。'], deleted: ['지웠어요', 'Deleted', '已删除', '削除しました'],
  reportQ: ['이 글을 신고할까요? 운영자가 확인해요.', 'Report this post? Our team will review it.', '要举报这条内容吗？运营方会进行确认。', 'この投稿を通報しますか？運営が確認します。'], reported: ['신고했어요. 고마워요.', 'Reported. Thank you.', '已举报，谢谢。', '通報しました。ありがとうございます。'],
};
const LI = { ko: 0, en: 1, zh: 2, ja: 3 };
const w = (k, o) => { const r = W[k]; let v = (r && (r[LI[LANG]] || r[0])) || k; if (o) v = v.replace(/\{(a|n)\}/g, (_, x) => o[x] ?? ''); return v; };
const ERR = { ARTMOS_NEED_PROFILE: 'needProfile', ARTMOS_TOO_FAST: 'tooFast' };
const errText = (e) => { const m = String((e && (e.message || e.details)) || ''); const k = Object.keys(ERR).find((x) => m.includes(x)); return w(k ? ERR[k] : 'fail'); };
const missing = (e) => e && (e.code === '42P01' || e.code === 'PGRST205' || e.code === 'PGRST202' || /does not exist|schema cache/i.test(e.message || ''));

function askToken() {
  return new Promise((res) => {
    if (!IN_FRAME) return res(null);
    const t = setTimeout(() => { removeEventListener('message', h); res(null); }, 1500);
    function h(e) { if (e.source !== parent || !e.data || e.data.type !== 'artmos:token') return; clearTimeout(t); removeEventListener('message', h); res(e.data.token || null); }
    addEventListener('message', h);
    try { parent.postMessage({ type: 'artmos:need-token' }, '*'); } catch (er) { clearTimeout(t); res(null); }
  });
}
const subOf = (tok) => { try { return JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub || null; } catch (e) { return null; } };

let lib = null;
async function makeClient() {
  if (!A.supabaseUrl || !A.supabaseAnonKey) return { sb: null, uid: null };
  lib = lib || await import('https://esm.sh/@supabase/supabase-js@2');
  const tok = await askToken();
  if (tok) {
    const sb = lib.createClient(A.supabaseUrl, A.supabaseAnonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'artmos-talk' }, global: { headers: { Authorization: `Bearer ${tok}` } } });
    return { sb, uid: subOf(tok) };
  }
  // 웹: 같은 출처에 저장된 로그인. 틀 안이면 새로 고침은 바깥(앱 화면)에 맡김
  const sb = lib.createClient(A.supabaseUrl, A.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: !IN_FRAME, detectSessionInUrl: false } });
  let uid = null; try { const { data } = await sb.auth.getSession(); uid = (data && data.session && data.session.user.id) || null; } catch (e) {}
  return { sb, uid };
}

export function talkHTML(lang) {
  if (lang) LANG = lang;
  return `<section class="ar-sec ar-talk" id="s-talk">
    <div class="tk-tabs"><button class="on" data-tk-tab="letter">${w('letter')}</button><button data-tk-tab="lounge">${w('lounge')}</button></div>
    <div class="tk-body" id="tk-body"><p class="tk-wait">${w('loading')}</p></div></section>`;
}

export function mountTalk(artist, { toast = () => {}, onData = () => {}, lang, name } = {}) {
  if (lang) LANG = lang;
  const box = document.getElementById('tk-body'); if (!box) return;
  const S = { tab: 'letter', sb: null, uid: null, nick: '', isArtist: false, letters: [], replies: [], posts: [], hearts: new Set(), sort: 'new', replyTo: null, off: false, busy: false };
  const aName = name || artist.name;
  const loginBtn = () => `<div class="tk-login"><p>${w('loginP')}</p><button data-tk-login>${w('login')}</button></div>`;
  const personal = (s) => esc(s).replace(/\{(이름|nick|name)\}/g, `<b>${esc(S.nick || w('you'))}</b>`).replace(/\n/g, '<br>');

  function letterView() {
    const mine = (lid) => S.replies.filter((r) => r.letter_id === lid);
    const compose = S.isArtist ? `<div class="tk-compose art"><textarea id="tk-letter" maxlength="1000" rows="3" placeholder="${esc(w('letterPh'))}"></textarea><button data-tk-send-letter>${w('sendLetter')}</button></div>` : '';
    const list = S.letters.length ? S.letters.slice().reverse().map((l) => {
      const rs = mine(l.id);
      return `<div class="tk-l" data-lid="${l.id}">
        <div class="tk-from"><i>${esc(aName.slice(0, 1))}</i><b>${esc(aName)}</b><small>${ago(l.created_at)}</small></div>
        <div class="tk-bubble">${personal(l.body)}</div>
        ${rs.map((r) => `<div class="tk-me${S.isArtist ? ' fan' : ''}">${S.isArtist ? `<small>${esc(r.nick || '')}</small>` : ''}<div class="tk-bubble me">${nl(r.body)}</div><span>${ago(r.created_at)}${r.user_id === S.uid ? ` · <button data-tk-del="reply:${r.id}">${w('del')}</button>` : ` · <button data-tk-report="reply:${r.id}">${w('report')}</button>`}</span></div>`).join('')}
        <div class="tk-act">${!S.isArtist && S.uid ? `<button data-tk-reply="${l.id}">${S.replyTo === l.id ? w('replying') : w('reply')}</button>` : ''}${l.user_id === S.uid ? `<button data-tk-del="letter:${l.id}">${w('delLetter')}</button>` : ''}</div>
      </div>`;
    }).join('') : `<p class="tk-empty">${esc(w('firstLetter', { a: aName }))}</p>`;
    const reply = !S.isArtist && S.uid && S.letters.length ? `<div class="tk-compose"><textarea id="tk-reply" maxlength="300" rows="2" placeholder="${esc(w('replyPh', { a: aName }))}"></textarea><button data-tk-send-reply>${w('send')}</button></div>` : '';
    return `${compose}<p class="tk-note">${S.isArtist ? w('noteArtist') : w('noteFan')}</p>
      <div class="tk-chat">${list}</div>${S.uid ? reply : loginBtn()}`;
  }

  function loungeView() {
    const posts = S.posts.slice().sort((a, b) => S.sort === 'hot' ? b.hearts - a.hearts || new Date(b.created_at) - new Date(a.created_at) : new Date(b.created_at) - new Date(a.created_at));
    return `${S.uid ? `<div class="tk-compose"><textarea id="tk-post" maxlength="500" rows="3" placeholder="${esc(w('postPh', { a: aName }))}"></textarea><button data-tk-send-post>${w('post')}</button></div>` : loginBtn()}
      <div class="tk-sort"><button class="${S.sort === 'new' ? 'on' : ''}" data-tk-sort="new">${w('newest')}</button><button class="${S.sort === 'hot' ? 'on' : ''}" data-tk-sort="hot">${w('hot')}</button></div>
      <div class="tk-posts">${posts.length ? posts.map((p) => `<article class="tk-p${p.is_artist ? ' art' : ''}">
        <header><b>${esc(p.nick || '')}</b>${p.is_artist ? '<em>ARTIST</em>' : ''}<small>${ago(p.created_at)}</small></header>
        <p>${nl(p.body)}</p>
        <footer><button class="tk-heart${S.hearts.has(p.id) ? ' on' : ''}" data-tk-heart="${p.id}" aria-pressed="${S.hearts.has(p.id)}">♥ ${p.hearts || 0}</button>
          ${p.user_id === S.uid ? `<button data-tk-del="post:${p.id}">${w('del')}</button>` : S.uid ? `<button data-tk-report="post:${p.id}">${w('report')}</button>` : ''}</footer></article>`).join('') : `<p class="tk-empty">${w('noPosts')}</p>`}</div>
      <p class="tk-note">${w('rules')}</p>`;
  }

  function draw() {
    try { onData({ off: S.off, letters: S.letters, posts: S.posts, nick: S.nick, isArtist: S.isArtist }); } catch (e) {}
    if (S.off) { box.innerHTML = `<div class="tk-soon"><b>${w('soonT')}</b><p>${esc(w('soonP', { a: aName }))}</p></div>`; return; }
    const keep = box.querySelector('textarea'); const kept = keep ? { id: keep.id, v: keep.value } : null;
    box.innerHTML = S.tab === 'letter' ? letterView() : loungeView();
    if (kept && kept.v) { const t = document.getElementById(kept.id); if (t) t.value = kept.v; }
  }

  async function load() {
    const sb = S.sb; if (!sb) { S.off = true; return draw(); }
    const [L, P] = await Promise.all([
      sb.from('talk_letters').select('id,artist_id,user_id,body,created_at').eq('artist_id', artist.id).order('created_at', { ascending: false }).limit(30),
      sb.from('talk_posts').select('id,user_id,nick,is_artist,body,hearts,created_at').eq('artist_id', artist.id).order('created_at', { ascending: false }).limit(60),
    ]);
    if (missing(L.error) || missing(P.error)) { S.off = true; return draw(); }
    S.letters = L.data || []; S.posts = P.data || [];
    if (S.uid && S.letters.length) {
      const R = await sb.from('talk_replies').select('id,letter_id,user_id,nick,body,created_at').in('letter_id', S.letters.map((l) => l.id)).order('created_at').limit(500);
      S.replies = R.data || [];
      const H = await sb.from('talk_hearts').select('post_id').in('post_id', S.posts.map((p) => p.id).concat([0]));
      S.hearts = new Set((H.data || []).map((h) => h.post_id));
    } else if (S.uid) {
      const H = await sb.from('talk_hearts').select('post_id').in('post_id', S.posts.map((p) => p.id).concat([0]));
      S.hearts = new Set((H.data || []).map((h) => h.post_id));
    }
    draw();
  }

  async function start() {
    try {
      const c = await makeClient(); S.sb = c.sb; S.uid = c.uid;
      if (S.sb && S.uid) {
        const [pr, ia] = await Promise.all([S.sb.from('profiles').select('nickname').eq('id', S.uid).maybeSingle(), S.sb.rpc('is_artist', { p_artist: artist.id })]);
        S.nick = (pr.data && pr.data.nickname) || ''; S.isArtist = ia.data === true;
      }
      await load();
    } catch (e) { S.off = true; draw(); }
  }

  // 쓰기 전에는 앱에서 토큰을 다시 받아(1시간이면 만료) 새 클라이언트로
  async function fresh() { if (IN_FRAME) { const c = await makeClient(); if (c.sb && c.uid) { S.sb = c.sb; S.uid = c.uid; } } return S.sb; }
  async function write(fn, okMsg) {
    if (S.busy) return; S.busy = true;
    try { const sb = await fresh(); const { error } = await fn(sb); if (error) throw error; if (okMsg) toast(okMsg); await load(); }
    catch (e) { toast(errText(e)); }
    finally { S.busy = false; }
  }
  const val = (id) => { const t = document.getElementById(id); const v = t ? t.value.trim() : ''; return v; };
  const clear = (id) => { const t = document.getElementById(id); if (t) t.value = ''; };

  document.querySelector('.ar-talk').addEventListener('click', async (e) => {
    let b;
    if ((b = e.target.closest('[data-tk-tab]'))) { S.tab = b.dataset.tkTab; document.querySelectorAll('[data-tk-tab]').forEach((x) => x.classList.toggle('on', x === b)); draw(); return; }
    if ((b = e.target.closest('[data-tk-sort]'))) { S.sort = b.dataset.tkSort; draw(); return; }
    if (e.target.closest('[data-tk-login]')) { if (IN_FRAME) { try { parent.postMessage({ type: 'artmos:go-tab', tab: 'my' }, '*'); } catch (er) {} } else location.href = 'app.html'; return; }
    if ((b = e.target.closest('[data-tk-reply]'))) { S.replyTo = Number(b.dataset.tkReply); draw(); const t = document.getElementById('tk-reply'); if (t) t.focus(); return; }
    if (e.target.closest('[data-tk-send-letter]')) { const v = val('tk-letter'); if (!v) return; await write((sb) => sb.from('talk_letters').insert({ artist_id: artist.id, body: v }), w('sentLetter')); clear('tk-letter'); return; }
    if (e.target.closest('[data-tk-send-reply]')) { const v = val('tk-reply'); if (!v) return; const lid = S.replyTo || (S.letters[0] && S.letters[0].id); await write((sb) => sb.from('talk_replies').insert({ letter_id: lid, artist_id: artist.id, body: v }), w('sentReply')); clear('tk-reply'); S.replyTo = null; draw(); return; }
    if (e.target.closest('[data-tk-send-post]')) { const v = val('tk-post'); if (!v) return; await write((sb) => sb.from('talk_posts').insert({ artist_id: artist.id, body: v }), w('posted')); clear('tk-post'); return; }
    if ((b = e.target.closest('[data-tk-heart]'))) {
      if (!S.uid) { toast(w('heartLogin')); return; }
      const id = Number(b.dataset.tkHeart), on = S.hearts.has(id);
      await write((sb) => on ? sb.from('talk_hearts').delete().eq('post_id', id).eq('user_id', S.uid) : sb.from('talk_hearts').insert({ post_id: id }));
      return;
    }
    if ((b = e.target.closest('[data-tk-del]'))) {
      const [k, id] = b.dataset.tkDel.split(':'); if (!confirm(w('delQ'))) return;
      const tbl = { post: 'talk_posts', reply: 'talk_replies', letter: 'talk_letters' }[k];
      await write((sb) => sb.from(tbl).delete().eq('id', Number(id)), w('deleted')); return;
    }
    if ((b = e.target.closest('[data-tk-report]'))) {
      const [k, id] = b.dataset.tkReport.split(':'); if (!confirm(w('reportQ'))) return;
      await write((sb) => sb.from('talk_reports').insert({ kind: k, target_id: Number(id) }), w('reported')); return;
    }
  });

  start();
  // 화면에 보이는 동안 25초마다 새 글 확인
  let timer = setInterval(() => { if (!document.hidden && !S.off && !S.busy && !document.activeElement?.closest?.('.ar-talk textarea')) load().catch(() => {}); }, 25000);
  addEventListener('pagehide', () => clearInterval(timer), { once: true });
}
