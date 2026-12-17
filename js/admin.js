// ARTMOS 운영 페이지 (admin.html) — 운영자(public.admins)만
// 1) 작가 권한 주기·빼기(이메일 + 작가 고르기)  2) 피드 관리(신고·숨김 글/댓글 보기, 숨기기·되살리기·지우기)  3) 클럽 신청 명단(docs/club/schema.sql)
// 서버 규칙: docs/admin/schema.sql — 모든 기능은 서버 함수 안에서 운영자인지 다시 확인함.
// 로그인은 웹의 일반 ARTMOS 로그인(같은 출처 세션)을 그대로 쓰고, 없으면 여기서 이메일·카카오·구글로 로그인.
import { CONFIG } from './config.js?v=39';

const A = CONFIG.auth || {};
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const when = (t) => { const d = new Date(t); return `${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const ERR = { ARTMOS_MFA_REQUIRED: '2단계 인증을 다시 해 주세요.', ARTMOS_ADMIN_ONLY: '운영자 계정이 아니에요.', ARTMOS_NO_USER: '그 이메일로 가입한 회원이 없어요. 작가에게 먼저 ARTMOS 가입을 부탁해 주세요.', ARTMOS_BAD_ARTIST: '작가를 골라 주세요.' };
const errText = (e) => { const m = String((e && (e.message || e.details)) || ''); const k = Object.keys(ERR).find((x) => m.includes(x)); return k ? ERR[k] : (/could not find the function|schema cache/i.test(m) ? '서버 운영 규칙(docs/admin/schema.sql)이 아직 없어요.' : '잠시 뒤 다시 해 주세요.'); };
function toast(m) {
  let el = document.getElementById('ar-toast'); if (!el) { el = document.createElement('div'); el.id = 'ar-toast'; el.className = 'ar-toast'; document.body.appendChild(el); }
  el.textContent = m; el.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove('on'), 2600);
}

const main = $('#ad-main');
let sb = null, ARTISTS = [], S = { tab: 'artists', only: true, feed: [], members: [] };

async function init() {
  if (!A.supabaseUrl || !A.supabaseAnonKey) { main.innerHTML = '<p class="ad-wait">로그인 설정이 비어 있어요.</p>'; return; }
  const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
  sb = createClient(A.supabaseUrl, A.supabaseAnonKey, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
  try { ARTISTS = ((await (await fetch('data/artists.json?v=3')).json()).artists || []); } catch (e) {}
  if (/[?&]code=/.test(location.search)) { await new Promise((r) => setTimeout(r, 500)); try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  route();
}

async function route() {
  const { data } = await sb.auth.getSession();
  const s = data && data.session;
  if (!s) return loginView();
  const { data: ok, error } = await sb.rpc('is_admin');
  if (error || ok !== true) {
    main.innerHTML = `<section class="ad-card"><h1>운영자 계정이 아니에요</h1><p>${esc(s.user.email || '')}로 로그인돼 있어요.${error ? ' (서버 운영 규칙이 아직 없을 수 있어요.)' : ''}</p>
      <button class="ar-btn line" data-logout>다른 계정으로 로그인</button></section>`;
    return;
  }
  // 2026-12-12 보안: 운영 화면은 2단계 인증(인증 앱 6자리)을 거친 로그인만. 서버 관리 함수도 같은 조건(docs/security/2026-12-12-admin-mfa.sql)
  const { data: aal, error: aerr } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aerr) { main.innerHTML = `<section class="ad-card"><h1>잠시 뒤 다시 해 주세요</h1><p>${esc(aerr.message || '')}</p><button class="ar-btn line" data-logout>로그아웃</button></section>`; return; }
  if (aal.currentLevel !== 'aal2') return aal.nextLevel === 'aal2' ? mfaVerifyView(s) : mfaEnrollView(s);
  shell(s);
}

// 2단계 인증 — 이미 등록했으면 6자리 확인
async function mfaVerifyView(s, msg) {
  const { data } = await sb.auth.mfa.listFactors();
  const f = ((data && data.totp) || []).find((x) => x.status === 'verified');
  if (!f) return mfaEnrollView(s);
  main.innerHTML = `<section class="ad-card ad-login"><p class="ad-kick">ARTMOS · ADMIN</p><h1>2단계 인증</h1>
    <p>${esc(s.user.email || '')} · 휴대폰 인증 앱(Google Authenticator 등)에 보이는 6자리를 넣어 주세요.</p>
    <form id="ad-mfa"><label>6자리 코드<input id="ad-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <p class="ad-err" id="ad-err">${msg ? esc(msg) : ''}</p><button class="ar-btn">확인</button></form>
    <p class="ad-note">휴대폰을 잃어버렸으면 Supabase에서 인증 앱 등록을 지워야 해요(docs/admin/README.md).</p>
    <button class="ar-btn line" data-logout>다른 계정으로 로그인</button></section>`;
  $('#ad-code').focus();
  $('#ad-mfa').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: f.id, code: $('#ad-code').value.trim() });
    if (error) { $('#ad-err').textContent = '코드가 맞지 않아요. 인증 앱의 새 코드로 다시 해 주세요.'; return; }
    route();
  });
}

// 2단계 인증 — 처음이면 인증 앱 등록
async function mfaEnrollView(s) {
  main.innerHTML = '<p class="ad-wait">2단계 인증을 준비하는 중…</p>';
  try { // 끝내지 못한 예전 등록은 지우고 새로
    const { data } = await sb.auth.mfa.listFactors();
    for (const x of ((data && data.all) || [])) if (x.status !== 'verified') await sb.auth.mfa.unenroll({ factorId: x.id });
  } catch (e) {}
  const { data: en, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'ARTMOS admin ' + new Date().toISOString().slice(0, 10) });
  if (error || !en) { main.innerHTML = `<section class="ad-card"><h1>2단계 인증을 켤 수 없어요</h1><p>Supabase → Authentication → Multi-Factor에서 TOTP가 켜져 있는지 확인해 주세요.</p><p class="ad-note">${esc((error && error.message) || '')}</p><button class="ar-btn line" data-logout>로그아웃</button></section>`; return; }
  const qr = String((en.totp && en.totp.qr_code) || ''), secret = String((en.totp && en.totp.secret) || '');
  main.innerHTML = `<section class="ad-card ad-login"><p class="ad-kick">ARTMOS · ADMIN</p><h1>2단계 인증 켜기</h1>
    <p>운영 화면은 비밀번호만으로는 열리지 않아요. 휴대폰 인증 앱(Google Authenticator·Microsoft Authenticator 등)으로 아래 QR을 찍고, 앱에 나온 6자리를 넣어 주세요.</p>
    ${/^data:image\//.test(qr) ? `<p style="text-align:center"><img src="${esc(qr)}" alt="인증 앱 등록 QR" width="200" height="200" style="background:#fff;padding:10px;border-radius:12px"></p>` : ''}
    <p class="ad-note">QR을 못 찍으면 이 키를 직접 넣어요: <code style="user-select:all;word-break:break-all">${esc(secret)}</code></p>
    <form id="ad-mfa"><label>6자리 코드<input id="ad-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label>
      <p class="ad-err" id="ad-err"></p><button class="ar-btn">등록하고 들어가기</button></form>
    <button class="ar-btn line" data-logout>로그아웃</button></section>`;
  $('#ad-mfa').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { error: ve } = await sb.auth.mfa.challengeAndVerify({ factorId: en.id, code: $('#ad-code').value.trim() });
    if (ve) { $('#ad-err').textContent = '코드가 맞지 않아요. 인증 앱의 새 코드로 다시 해 주세요.'; return; }
    toast('2단계 인증을 켰어요'); route();
  });
}

function loginView(msg) {
  const P = A.providers || [];
  main.innerHTML = `<section class="ad-card ad-login"><p class="ad-kick">ARTMOS · ADMIN</p><h1>운영자 로그인</h1>
    <p>ARTMOS 회원 계정으로 로그인해요. 운영자로 등록된 계정만 들어갈 수 있어요.</p>
    ${P.includes('kakao') ? '<button class="ad-soc kakao" data-oauth="kakao">카카오로 로그인</button>' : ''}
    ${P.includes('google') ? '<button class="ad-soc google" data-oauth="google">Google로 로그인</button>' : ''}
    <form id="ad-form"><label>이메일<input type="email" id="ad-email" autocomplete="username" required></label>
      <label>비밀번호<input type="password" id="ad-pass" autocomplete="current-password" required></label>
      <p class="ad-err" id="ad-err">${msg ? esc(msg) : ''}</p><button class="ar-btn">이메일로 로그인</button></form></section>`;
  $('#ad-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithPassword({ email: $('#ad-email').value.trim(), password: $('#ad-pass').value });
    if (error) { $('#ad-err').textContent = /invalid|credentials/i.test(error.message) ? '이메일이나 비밀번호가 맞지 않아요.' : '잠시 뒤 다시 해 주세요.'; return; }
    route();
  });
}

function shell(s) {
  main.innerHTML = `<section class="ad-head"><p class="ad-kick">ARTMOS · ADMIN</p><h1>운영</h1>
      <p class="ad-me">${esc(s.user.email || '')} <button data-logout>로그아웃</button></p></section>
    <nav class="ar-tabs ad-tabs"><button data-adtab="artists">작가 권한</button><button data-adtab="feed">피드 관리</button><button data-adtab="club">클럽 신청</button></nav>
    <div id="ad-body"></div>`;
  tab(S.tab);
}

function tab(k) {
  S.tab = k;
  document.querySelectorAll('[data-adtab]').forEach((b) => b.classList.toggle('on', b.dataset.adtab === k));
  if (k === 'artists') loadMembers(); else if (k === 'club') loadClubs(); else loadFeed();
}

const mfaLost = (e) => { if (/ARTMOS_MFA_REQUIRED/.test(String((e && e.message) || ''))) { route(); return true; } return false; };
const artistName = (id) => { const a = ARTISTS.find((x) => x.id === id); return a ? a.name : id; };

async function loadMembers() {
  const box = $('#ad-body'); box.innerHTML = '<p class="ad-wait">불러오는 중…</p>';
  const { data, error } = await sb.rpc('admin_artist_list');
  if (error) { if (mfaLost(error)) return; box.innerHTML = `<p class="ad-wait">${esc(errText(error))}</p>`; return; }
  S.members = data || [];
  const opts = ARTISTS.map((a) => `<option value="${esc(a.id)}" data-name="${esc(a.name)}">${esc(a.name)} · ${esc(a.id)}</option>`).join('');
  box.innerHTML = `<section class="ad-card">
      <h2>작가 권한 주기</h2>
      <p class="ad-note">작가가 먼저 ARTMOS에 가입(항해명까지)해 있어야 해요. 권한을 주면 그 계정이 피드에 작가로 글을 쓸 수 있어요.</p>
      <form id="ad-grant" class="ad-grid">
        <label>가입한 이메일<input type="email" id="g-email" required placeholder="artist@example.com"></label>
        <label>작가<select id="g-artist" required><option value="">고르기</option>${opts}</select></label>
        <label>글에 보일 이름<input id="g-name" maxlength="40" placeholder="예: 권지안"></label>
        <button class="ar-btn">권한 주기</button>
      </form></section>
    <section class="ad-card"><h2>지금 작가 권한 <small>${S.members.length}</small></h2>
      ${S.members.length ? `<ul class="ad-list">${S.members.map((m) => `<li>
        <div><b>${esc(m.display_name || artistName(m.artist_id))}</b> <small>${esc(m.artist_id)}</small><br><span>${esc(m.email || '(지운 계정)')}</span></div>
        <a href="artist.html?id=${encodeURIComponent(m.artist_id)}" target="_blank" rel="noopener">페이지 ↗</a>
        <button data-revoke="${esc(m.artist_id)}|${esc(m.user_id)}">빼기</button></li>`).join('')}</ul>` : '<p class="ad-note">아직 없어요.</p>'}
    </section>`;
  $('#g-artist').addEventListener('change', (e) => { const o = e.target.selectedOptions[0]; const n = $('#g-name'); if (o && !n.value) n.value = o.dataset.name || ''; });
  $('#ad-grant').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { error } = await sb.rpc('admin_grant_artist', { p_email: $('#g-email').value, p_artist: $('#g-artist').value, p_name: $('#g-name').value });
    if (error) { toast(errText(error)); return; }
    toast('작가 권한을 줬어요'); loadMembers();
  });
}

async function loadFeed() {
  const box = $('#ad-body'); box.innerHTML = '<p class="ad-wait">불러오는 중…</p>';
  const { data, error } = await sb.rpc('admin_feed', { p_only_reported: S.only, p_limit: 120 });
  if (error) { if (mfaLost(error)) return; box.innerHTML = `<p class="ad-wait">${esc(errText(error))}</p>`; return; }
  S.feed = data || [];
  box.innerHTML = `<div class="ad-filter"><button class="${S.only ? 'on' : ''}" data-only="1">신고·숨김만</button><button class="${!S.only ? 'on' : ''}" data-only="0">최근 전체</button></div>
    ${S.feed.length ? S.feed.map((r) => `<article class="ad-item${r.hidden ? ' hid' : ''}">
      <p class="ad-meta"><em>${r.kind === 'post' ? '글' : '댓글'}</em> <b>${esc(r.nick || '')}</b>${r.is_artist ? ' <i>ARTIST</i>' : ''} · ${esc(artistName(r.artist_id))} · ${when(r.created_at)}
        ${r.reports ? `<strong>신고 ${r.reports}</strong>` : ''}${r.hidden ? '<strong>숨김</strong>' : ''}</p>
      <p class="ad-body">${esc(r.body === '·' ? '(사진만)' : r.body)}</p>
      ${(r.images || []).length ? `<div class="ad-imgs">${r.images.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      <p class="ad-act"><a href="feed.html#post-${r.post_id}" target="_blank" rel="noopener">보기 ↗</a>
        <button data-hide="${r.kind}|${r.id}|${r.hidden ? 0 : 1}">${r.hidden ? '되살리기' : '숨기기'}</button>
        <button class="del" data-del="${r.kind}|${r.id}">지우기</button></p>
    </article>`).join('') : `<p class="ad-note">${S.only ? '신고되거나 숨긴 글·댓글이 없어요.' : '아직 글이 없어요.'}</p>`}`;
}

async function loadClubs() {
  const box = $('#ad-body'); box.innerHTML = '<p class="ad-wait">불러오는 중…</p>';
  const [{ data, error }, C] = await Promise.all([sb.rpc('admin_club_list'), fetch('data/clubs.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => ({}))]);
  if (S.tab !== 'club') return;
  if (error) { if (mfaLost(error)) return; box.innerHTML = `<p class="ad-wait">${/could not find the function|schema cache/i.test(error.message || '') ? '서버 클럽 규칙(docs/club/schema.sql)이 아직 없어요.' : esc(errText(error))}</p>`; return; }
  const by = {}; (data || []).forEach((r) => { (by[r.club_id] = by[r.club_id] || []).push(r); });
  const title = (id) => { const c = (C.clubs || []).find((x) => x.id === id); return c ? c.title : id; };
  box.innerHTML = Object.keys(by).length ? Object.entries(by).map(([id, L]) => `<section class="ad-card"><h2>${esc(title(id))} <small>${L.length}</small></h2>
      <p class="ad-note">정규 ${L.filter((r) => r.kind === 'season').length} · 1회 체험 ${L.filter((r) => r.kind === 'trial').length} · 먼저 신청한 순서</p>
      <ul class="ad-list">${L.map((r) => `<li><div><b>${esc(r.nick || '')}</b> <small>${r.kind === 'trial' ? '1회 체험' : '정규'} · ${when(r.created_at)} · ${esc(r.lang || 'ko')}</small><br><span>${esc(r.email)}</span></div></li>`).join('')}</ul></section>`).join('')
    : '<p class="ad-note">아직 클럽 신청이 없어요.</p>';
}

main.addEventListener('click', async (e) => {
  let b;
  if (e.target.closest('[data-logout]')) { await sb.auth.signOut(); loginView(); return; }
  if ((b = e.target.closest('[data-oauth]'))) {
    const p = b.dataset.oauth;
    await sb.auth.signInWithOAuth({ provider: p, options: { redirectTo: location.origin + location.pathname, scopes: p === 'kakao' ? 'profile_nickname account_email' : undefined } });
    return;
  }
  if ((b = e.target.closest('[data-adtab]'))) { tab(b.dataset.adtab); return; }
  if ((b = e.target.closest('[data-only]'))) { S.only = b.dataset.only === '1'; loadFeed(); return; }
  if ((b = e.target.closest('[data-revoke]'))) {
    const [aid, uid] = b.dataset.revoke.split('|'); if (!confirm(`${artistName(aid)} 작가 권한을 뺄까요?`)) return;
    const { error } = await sb.rpc('admin_revoke_artist', { p_artist: aid, p_user: uid });
    toast(error ? errText(error) : '권한을 뺐어요'); loadMembers(); return;
  }
  if ((b = e.target.closest('[data-hide]'))) {
    const [k, id, h] = b.dataset.hide.split('|');
    const { error } = await sb.rpc('admin_set_hidden', { p_kind: k, p_id: Number(id), p_hidden: h === '1' });
    toast(error ? errText(error) : (h === '1' ? '숨겼어요' : '되살렸어요')); loadFeed(); return;
  }
  if ((b = e.target.closest('[data-del]'))) {
    const [k, id] = b.dataset.del.split('|'); if (!confirm('지울까요? 되돌릴 수 없어요.')) return;
    const row = S.feed.find((r) => r.kind === k && String(r.id) === id);
    const { error } = await sb.rpc('admin_delete', { p_kind: k, p_id: Number(id) });
    if (!error && row && (row.images || []).length) {
      const paths = row.images.map((u) => { const m = String(u).split('/object/public/talk/')[1]; return m ? decodeURIComponent(m.split('?')[0]) : null; }).filter(Boolean);
      try { await sb.storage.from('talk').remove(paths); } catch (er) {}
    }
    toast(error ? errText(error) : '지웠어요'); loadFeed();
  }
});

init().catch(() => { main.innerHTML = '<p class="ad-wait">잠시 뒤 다시 해 주세요.</p>'; });
