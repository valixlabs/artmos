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
  if (s < 60) return '방금'; if (s < 3600) return Math.floor(s / 60) + '분 전'; if (s < 86400) return Math.floor(s / 3600) + '시간 전';
  if (s < 86400 * 7) return Math.floor(s / 86400) + '일 전';
  const d = new Date(t); return `${d.getMonth() + 1}.${d.getDate()}`;
};
const ERR = { ARTMOS_NEED_PROFILE: '항해명과 약관 동의를 먼저 마쳐 주세요.', ARTMOS_TOO_FAST: '조금 뒤에 다시 써 주세요. (15초)' };
const errText = (e) => { const m = String((e && (e.message || e.details)) || ''); const k = Object.keys(ERR).find((x) => m.includes(x)); return k ? ERR[k] : '보내지 못했어요. 잠시 뒤 다시 해 주세요.'; };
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

export function talkHTML() {
  return `<section class="ar-sec ar-talk" id="s-talk">
    <div class="tk-tabs"><button class="on" data-tk-tab="letter">작가 레터</button><button data-tk-tab="lounge">라운지</button></div>
    <div class="tk-body" id="tk-body"><p class="tk-wait">불러오는 중…</p></div></section>`;
}

export function mountTalk(artist, { toast = () => {}, onData = () => {} } = {}) {
  const box = document.getElementById('tk-body'); if (!box) return;
  const S = { tab: 'letter', sb: null, uid: null, nick: '', isArtist: false, letters: [], replies: [], posts: [], hearts: new Set(), sort: 'new', replyTo: null, off: false, busy: false };
  const aName = artist.name;
  const loginBtn = () => `<div class="tk-login"><p>로그인하면 작가에게 답장하고 라운지에 글을 쓸 수 있어요.</p><button data-tk-login>로그인하기</button></div>`;
  const personal = (s) => esc(s).replace(/\{(이름|nick|name)\}/g, `<b>${esc(S.nick || '당신')}</b>`).replace(/\n/g, '<br>');

  function letterView() {
    const mine = (lid) => S.replies.filter((r) => r.letter_id === lid);
    const compose = S.isArtist ? `<div class="tk-compose art"><textarea id="tk-letter" maxlength="1000" rows="3" placeholder="팬들에게 보낼 레터 · {이름}을 쓰면 받는 사람의 항해명으로 바뀌어요"></textarea><button data-tk-send-letter>레터 보내기</button></div>` : '';
    const list = S.letters.length ? S.letters.slice().reverse().map((l) => {
      const rs = mine(l.id);
      return `<div class="tk-l" data-lid="${l.id}">
        <div class="tk-from"><i>${esc(aName.slice(0, 1))}</i><b>${esc(aName)}</b><small>${ago(l.created_at)}</small></div>
        <div class="tk-bubble">${personal(l.body)}</div>
        ${rs.map((r) => `<div class="tk-me${S.isArtist ? ' fan' : ''}">${S.isArtist ? `<small>${esc(r.nick || '')}</small>` : ''}<div class="tk-bubble me">${nl(r.body)}</div><span>${ago(r.created_at)}${r.user_id === S.uid ? ` · <button data-tk-del="reply:${r.id}">지우기</button>` : ` · <button data-tk-report="reply:${r.id}">신고</button>`}</span></div>`).join('')}
        <div class="tk-act">${!S.isArtist && S.uid ? `<button data-tk-reply="${l.id}">${S.replyTo === l.id ? '답장 쓰는 중' : '답장하기'}</button>` : ''}${l.user_id === S.uid ? `<button data-tk-del="letter:${l.id}">레터 지우기</button>` : ''}</div>
      </div>`;
    }).join('') : `<p class="tk-empty">${esc(aName)} 작가의 첫 레터를 기다리고 있어요.</p>`;
    const reply = !S.isArtist && S.uid && S.letters.length ? `<div class="tk-compose"><textarea id="tk-reply" maxlength="300" rows="2" placeholder="${esc(aName)} 작가에게 답장 (작가와 나만 볼 수 있어요)"></textarea><button data-tk-send-reply>보내기</button></div>` : '';
    return `${compose}<p class="tk-note">${S.isArtist ? '팬 답장은 작가님만 볼 수 있어요. 항해명만 보이고 이메일 등 개인정보는 보이지 않아요.' : '작가가 직접 보내는 레터예요. 답장은 작가와 나만 볼 수 있어요.'}</p>
      <div class="tk-chat">${list}</div>${S.uid ? reply : loginBtn()}`;
  }

  function loungeView() {
    const posts = S.posts.slice().sort((a, b) => S.sort === 'hot' ? b.hearts - a.hearts || new Date(b.created_at) - new Date(a.created_at) : new Date(b.created_at) - new Date(a.created_at));
    return `${S.uid ? `<div class="tk-compose"><textarea id="tk-post" maxlength="500" rows="3" placeholder="${esc(aName)} 작가와 팬들에게 남길 이야기"></textarea><button data-tk-send-post>올리기</button></div>` : loginBtn()}
      <div class="tk-sort"><button class="${S.sort === 'new' ? 'on' : ''}" data-tk-sort="new">최신</button><button class="${S.sort === 'hot' ? 'on' : ''}" data-tk-sort="hot">하트 많은</button></div>
      <div class="tk-posts">${posts.length ? posts.map((p) => `<article class="tk-p${p.is_artist ? ' art' : ''}">
        <header><b>${esc(p.nick || '')}</b>${p.is_artist ? '<em>ARTIST</em>' : ''}<small>${ago(p.created_at)}</small></header>
        <p>${nl(p.body)}</p>
        <footer><button class="tk-heart${S.hearts.has(p.id) ? ' on' : ''}" data-tk-heart="${p.id}" aria-pressed="${S.hearts.has(p.id)}">♥ ${p.hearts || 0}</button>
          ${p.user_id === S.uid ? `<button data-tk-del="post:${p.id}">지우기</button>` : S.uid ? `<button data-tk-report="post:${p.id}">신고</button>` : ''}</footer></article>`).join('') : '<p class="tk-empty">아직 글이 없어요. 첫 이야기를 남겨 주세요.</p>'}</div>
      <p class="tk-note">서로를 존중해 주세요. 신고가 3번 들어온 글은 자동으로 가려져요.</p>`;
  }

  function draw() {
    try { onData({ off: S.off, letters: S.letters, posts: S.posts, nick: S.nick, isArtist: S.isArtist }); } catch (e) {}
    if (S.off) { box.innerHTML = `<div class="tk-soon"><b>작가 톡은 곧 열려요</b><p>${esc(aName)} 작가와 직접 이야기하는 창구를 준비하고 있어요.</p></div>`; return; }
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
    if (e.target.closest('[data-tk-send-letter]')) { const v = val('tk-letter'); if (!v) return; await write((sb) => sb.from('talk_letters').insert({ artist_id: artist.id, body: v }), '레터를 보냈어요'); clear('tk-letter'); return; }
    if (e.target.closest('[data-tk-send-reply]')) { const v = val('tk-reply'); if (!v) return; const lid = S.replyTo || (S.letters[0] && S.letters[0].id); await write((sb) => sb.from('talk_replies').insert({ letter_id: lid, artist_id: artist.id, body: v }), '작가에게 답장을 보냈어요'); clear('tk-reply'); S.replyTo = null; draw(); return; }
    if (e.target.closest('[data-tk-send-post]')) { const v = val('tk-post'); if (!v) return; await write((sb) => sb.from('talk_posts').insert({ artist_id: artist.id, body: v }), '올렸어요'); clear('tk-post'); return; }
    if ((b = e.target.closest('[data-tk-heart]'))) {
      if (!S.uid) { toast('로그인하면 하트를 보낼 수 있어요'); return; }
      const id = Number(b.dataset.tkHeart), on = S.hearts.has(id);
      await write((sb) => on ? sb.from('talk_hearts').delete().eq('post_id', id).eq('user_id', S.uid) : sb.from('talk_hearts').insert({ post_id: id }));
      return;
    }
    if ((b = e.target.closest('[data-tk-del]'))) {
      const [k, id] = b.dataset.tkDel.split(':'); if (!confirm('지울까요? 되돌릴 수 없어요.')) return;
      const tbl = { post: 'talk_posts', reply: 'talk_replies', letter: 'talk_letters' }[k];
      await write((sb) => sb.from(tbl).delete().eq('id', Number(id)), '지웠어요'); return;
    }
    if ((b = e.target.closest('[data-tk-report]'))) {
      const [k, id] = b.dataset.tkReport.split(':'); if (!confirm('이 글을 신고할까요? 운영자가 확인해요.')) return;
      await write((sb) => sb.from('talk_reports').insert({ kind: k, target_id: Number(id) }), '신고했어요. 고마워요.'); return;
    }
  });

  start();
  // 화면에 보이는 동안 25초마다 새 글 확인
  let timer = setInterval(() => { if (!document.hidden && !S.off && !S.busy && !document.activeElement?.closest?.('.ar-talk textarea')) load().catch(() => {}); }, 25000);
  addEventListener('pagehide', () => clearInterval(timer), { once: true });
}
