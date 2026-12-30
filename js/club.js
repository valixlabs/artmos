// ARTMOS 오프라인 클럽 — 작가가 클럽장이 되어 거점에서 여는 모임(2026-12-17 소유자: 작가 페이지 피드 대신).
// 목록 카드 → 상세(소개·클럽장·함께 볼 전시·일정·장소·시즌 선물·환불 안내) → 참여 신청(대기 명단)·1회 체험·찜.
// 클럽 내용: data/clubs.json(적는 법 docs/club/README.md) · 신청·찜: Supabase docs/club/schema.sql. 지금은 결제 없음.
// 시험: ?clubtest=1 — 견본 클럽(sample)을 보여 주고, 신청·찜은 이 화면에서만 흉내(저장 안 함).
// 모아 보기(club.html, 앱 하단 '클럽' 탭): mountClub({ all: true, list: [{ id, name, face, line, cells }] })
import { moreLangs, moreRows, tl } from './i18n-more.js?v=2';
import { makeClient } from './talk.js?v=11';
import { loadLive, mergeClubs } from './live-content.js?v=2';

const IN_FRAME = window !== window.top;
const TEST = /[?&]clubtest=1(?:&|$)/.test(location.search);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LI = { ko: 0, en: 1, zh: 2, ja: 3, fr: 4, es: 4, id: 4 }; // 4 = moreRows가 채운 지금 언어
let LANG = 'ko';
const W = {
  loading: ['불러오는 중…', 'Loading…', '加载中…', '読み込み中…'],
  lead: ['{a} 작가와 직접 만나는 오프라인 모임이에요.', 'Meet {a} in person at an offline gathering.', '与 {a} 面对面的线下聚会。', '{a} さんと直接会えるオフラインの集まりです。'],
  leadAll: ['작가가 클럽장이 되어 직접 만나는 오프라인 모임이에요.', 'Offline gatherings hosted by the artists themselves.', '由艺术家亲自主持的线下聚会。', 'アーティスト本人がホストを務めるオフラインの集まりです。'],
  emptyAll: ['첫 클럽을 준비하고 있어요', 'The first club is on its way', '首个俱乐部正在筹备中', '最初のクラブを準備しています'],
  emptyT: ['{a} 작가의 클럽을 준비하고 있어요', '{a}’s club is on its way', '{a} 的俱乐部正在筹备中', '{a} さんのクラブを準備しています'],
  emptyP: ['작가가 클럽장이 되어, 같은 사람들과 만나 전시와 작품 이야기를 나누는 오프라인 모임이에요. 일정과 장소가 정해지면 여기에서 신청할 수 있어요.', 'An offline gathering hosted by the artist, where a small group meets to talk about exhibitions and works. Once dates and a venue are set, you can apply here.', '由艺术家主持的线下聚会，与同一群人一起聊展览与作品。日期和地点确定后，可在此报名。', 'アーティストがホストとなり、同じメンバーで展示や作品について語り合うオフラインの集まりです。日程と会場が決まったら、ここから申し込めます。'],
  errT: ['클럽을 불러오지 못했어요.', 'Couldn’t load clubs.', '俱乐部加载失败。', 'クラブを読み込めませんでした。'], retry: ['다시 시도', 'Try again', '重试', 'もう一度'],
  sample: ['견본', 'Sample', '样例', '見本'], full: ['모집 마감', 'Full', '名额已满', '募集終了'],
  season: ['정규 {n}회', '{n}-session season', '正式 {n} 次', '全{n}回'], trial: ['1회 체험', 'One-time trial', '单次体验', '1回体験'],
  likes: ['{n}명이 찜했어요', '{n} saved this', '{n} 人已收藏', '{n}人がお気に入り'], like: ['찜하기', 'Save', '收藏', 'お気に入り'],
  about: ['소개', 'About', '介绍', '紹介'], host: ['클럽장', 'Host', '主持人', 'ホスト'], shows: ['함께 볼 전시', 'Exhibitions we’ll see', '一起看的展览', '一緒に見る展示'],
  when: ['일정', 'Dates', '日程', '日程'], where: ['장소', 'Venue', '地点', '会場'], map: ['길찾기', 'Directions', '路线', '行き方'], seats: ['정원 {n}명', '{n} seats', '名额 {n} 人', '定員{n}名'],
  gift: ['시즌 선물', 'Season gift', '赠礼', 'シーズンギフト'], price: ['가격', 'Price', '价格', '料金'], refund: ['환불 안내', 'Refunds', '退款说明', '返金について'],
  refundP: ['지금은 신청만 받고 결제는 하지 않아요. 결제를 안내할 때 환불 기준을 먼저 알려 드려요.', 'We’re only taking applications now; no payment is made. Refund terms will be shown before any payment.', '目前仅接受报名，不收取费用。付款前会先告知退款标准。', '現在は申し込みのみで、お支払いはありません。お支払いのご案内の際に、返金の基準を先にお知らせします。'],
  apply: ['참여 신청하기', 'Apply to join', '申请参加', '参加を申し込む'], applyT: ['참여 신청', 'Apply to join', '申请参加', '参加申し込み'], trialT: ['1회 체험 신청', 'Apply for a trial', '申请单次体验', '1回体験の申し込み'],
  noPay: ['지금은 결제 없이 대기 명단에 이름을 올려요. 자리가 확정되면 메일로 알려 드려요.', 'No payment now — this adds you to the waiting list. We’ll email you when your place is confirmed.', '现在无需付款，仅加入候补名单。名额确定后将通过邮件通知。', '今はお支払いなしで待機リストに登録します。参加が確定したらメールでお知らせします。'],
  email: ['연락받을 이메일', 'Contact email', '联系邮箱', '連絡先メール'],
  agree: ['[필수] 신청 확인과 안내를 위해 이메일을 수집·이용하는 데 동의해요. 신청을 취소하거나 회원 탈퇴하면 지워져요.', '[Required] I agree to the collection and use of my email to confirm this application and contact me about it. It is deleted when I cancel or delete my account.', '[必填] 我同意为确认报名及通知而收集和使用邮箱。取消报名或注销账号后将删除。', '[必須] 申し込みの確認とご案内のため、メールアドレスの収集・利用に同意します。取り消しまたは退会で削除されます。'],
  policy: ['개인정보처리방침', 'Privacy policy', '隐私政策', 'プライバシーポリシー'],
  send: ['신청하기', 'Submit', '提交', '申し込む'], sending: ['보내는 중…', 'Sending…', '提交中…', '送信中…'],
  doneSeason: ['참여 신청을 받았어요 · 대기 명단', 'Application received · waiting list', '已收到报名 · 候补名单', '参加申し込み済み · 待機リスト'], doneTrial: ['1회 체험 신청을 받았어요 · 대기 명단', 'Trial application received · waiting list', '已收到单次体验报名 · 候补名单', '1回体験の申し込み済み · 待機リスト'],
  cancel: ['신청 취소', 'Cancel application', '取消报名', '申し込みを取り消す'], cancelQ: ['신청을 취소할까요? 남긴 이메일도 지워져요.', 'Cancel your application? Your email will be deleted too.', '要取消报名吗？所留邮箱也会删除。', '申し込みを取り消しますか？メールアドレスも削除されます。'], canceled: ['신청을 취소했어요', 'Application cancelled', '已取消报名', '申し込みを取り消しました'],
  loginP: ['로그인하면 신청하고 찜할 수 있어요.', 'Log in to apply and save.', '登录后即可报名和收藏。', 'ログインすると申し込みとお気に入りができます。'], login: ['로그인하기', 'Log in', '登录', 'ログイン'],
  soon: ['신청은 곧 열려요', 'Applications open soon', '报名即将开放', '申し込みはまもなく開始'],
  needProfile: ['항해명과 약관 동의를 먼저 마쳐 주세요.', 'Please set your traveller name and accept the terms first.', '请先设置航行名并同意条款。', '先に航海名の設定と規約への同意をお願いします。'],
  badEmail: ['이메일 주소를 확인해 주세요.', 'Please check your email address.', '请检查邮箱地址。', 'メールアドレスをご確認ください。'], needAgree: ['동의에 체크해 주세요.', 'Please tick the consent box.', '请勾选同意。', '同意にチェックしてください。'],
  tooMany: ['신청이 너무 많아요. 이전 신청을 취소한 뒤 다시 해 주세요.', 'Too many applications. Cancel an earlier one first.', '报名过多，请先取消之前的报名。', '申し込みが多すぎます。以前の申し込みを取り消してください。'],
  fail: ['보내지 못했어요. 잠시 뒤 다시 해 주세요.', 'Couldn’t send. Please try again shortly.', '发送失败，请稍后再试。', '送信できませんでした。しばらくしてからお試しください。'],
  ext: ['작가가 직접 운영하는 클럽', 'Run by the artist', '艺术家亲自运营', 'アーティスト本人が運営'], extApply: ['신청폼으로 신청하기 ↗', 'Apply on the form ↗', '前往报名表 ↗', '申し込みフォームへ ↗'],
  extInfo: ['일정·비용·인원은 신청폼에서 안내해요', 'Dates, fees and seats are on the application form', '日程、费用和名额请见报名表', '日程・費用・定員は申し込みフォームでご案内しています'],
  extInfo2: ['날짜·비용은 신청폼에서 안내해요', 'Dates and fees are on the application form', '日期和费用请见报名表', '日程・費用は申し込みフォームでご案内しています'],
  curr: ['커리큘럼', 'Curriculum', '课程', 'カリキュラム'],
  extNote: ['신청과 결제는 작가 쪽 신청폼에서 받아요. ARTMOS는 소개만 하고 신청 정보를 받지 않아요.', 'Applications and payment are handled on the artist’s own form. ARTMOS only introduces the club and does not receive your application.', '报名与付款通过艺术家的报名表进行。ARTMOS 仅作介绍，不接收报名信息。', '申し込みとお支払いはアーティスト側のフォームで受け付けます。ARTMOSは紹介のみで、申し込み情報は受け取りません。'],
  close: ['닫기', 'Close', '关闭', '閉じる'], back: ['뒤로', 'Back', '返回', '戻る'], see: ['클럽 보기 →', 'See the club →', '查看俱乐部 →', 'クラブを見る →'], nowSoon: ['클럽 준비 중', 'Club coming soon', '俱乐部筹备中', 'クラブ準備中'],
};
moreRows(W, 1, 4);
const w = (k, o) => { let v = W[k][LI[LANG]] || W[k][0]; if (o) v = v.replace(/\{(a|n)\}/g, (_, x) => o[x] ?? ''); return v; };
const loc = (o, k) => { const t = LANG !== 'ko' && o && tl(o.i18n, LANG); return t && t[k] != null ? t[k] : (o ? o[k] : ''); };
const won = (n) => (LANG === 'ko' ? Number(n).toLocaleString('ko-KR') + '원' : '₩' + Number(n).toLocaleString('en-US'));
// 일정은 늘 한국 시각으로
const dateText = (at) => new Intl.DateTimeFormat(moreLangs({ ko: 'ko-KR', en: 'en-GB', zh: 'zh-CN', ja: 'ja-JP' })[LANG], { timeZone: 'Asia/Seoul', month: 'short', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(at));
const img = (u) => (/^assets\/[\w./-]+\.(webp|png|jpe?g)$/i.test(String(u || '')) ? String(u) : ''); // 우리 저장소 그림만
const link = (u) => (/^https:\/\/[^\s]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
const ERR = { ARTMOS_NEED_PROFILE: 'needProfile', ARTMOS_BAD_EMAIL: 'badEmail', ARTMOS_TOO_MANY: 'tooMany' };
const missing = (e) => e && (['42P01', '42703', 'PGRST205', 'PGRST202'].includes(e.code) || /does not exist|schema cache/i.test(e.message || ''));

function clean(c, artist) {
  if (!c || !/^[a-z0-9-]{1,60}$/.test(String(c.id || '')) || !c.title) return null;
  if (c.sample ? !TEST : artist.all ? !artist.list.some((a) => a.id === c.artist) : c.artist !== artist.id) return null;
  if (!['open', 'full'].includes(c.status)) return null; // draft·ended는 안 보임
  const dates = (c.dates || []).filter((d) => d && !Number.isNaN(Date.parse(d.at)));
  const ext = link(c.apply_url); // 작가가 직접 운영하는 클럽: 신청은 작가 신청폼으로, 일정·가격은 비어도 됨
  if (!c.venue || (!ext && (!dates.length || !(Number(c.price_krw) > 0)))) return null; // 장소·일정·가격이 정해진 것만
  return { ...c, ext, poster: img(c.poster), logo: img(c.logo), dates, map: link(c.map), cells: (c.sample ? (artist.all ? artist.list[0] : artist).cells : c.cells) || [] };
}

export const clubLead = () => w('leadAll');
export function clubHTML(lang) {
  if (lang) LANG = lang;
  return `<section class="ar-sec cl-sec" id="cl-body"><p class="tk-wait">${w('loading')}</p></section>`;
}

// opts: name·face(클럽장) · line(작가 한 줄) · cellOf(id) → { id, title, poster } · openCell(id) · onData({ club }) · toast
export function mountClub(artist, { toast = () => {}, onData = () => {}, lang, name, face, line, cellOf = () => null, openCell = () => {} } = {}) {
  if (lang) LANG = lang;
  const box = document.getElementById('cl-body'); if (!box) return;
  const S = { clubs: [], sb: null, uid: null, email: '', off: false, likes: {}, liked: new Set(), mine: {}, busy: false, cur: null, form: '' };
  const many = !!artist.all, one = { name, face, line };
  const hostOf = (c) => (many ? artist.list.find((a) => a.id === c.artist) || artist.list[0] : one); // 견본은 첫 작가로
  const pic = (cls, h) => (h.face ? `<img class="${cls}" src="${esc(h.face)}" alt="${esc(h.name)}" loading="lazy">` : `<i class="${cls}">${esc(String(h.name || '?').trim().slice(0, 1))}</i>`);
  const likeN = (c) => S.likes[c.id] || 0;
  const likeBtn = (c) => { const on = S.liked.has(c.id); return `<button class="cl-like${on ? ' on' : ''}" data-cl-like="${esc(c.id)}" aria-pressed="${on}" aria-label="${w('like')}">${on ? '♥' : '♡'}</button>`; };
  const nSes = (c) => c.dates.length || (c.sessions || []).length;
  const seasonP = (c) => (c.ext && !(c.dates.length && Number(c.price_krw) > 0) ? ((c.sessions || []).length ? `${w('season', { n: nSes(c) })} · ${w('extInfo2')}` : w('extInfo')) : `${w('season', { n: c.dates.length })} ${won(c.price_krw)}`);
  const badge = (c) => `${c.ext ? `<em class="cl-bd">${w('ext')}</em>` : ''}${c.sample ? `<em class="cl-bd">${w('sample')}</em>` : ''}${c.status === 'full' ? `<em class="cl-bd">${w('full')}</em>` : ''}`;

  function draw() {
    box.innerHTML = S.err ? `<div class="tk-soon"><b>${w('errT')}</b><p><button class="tk-go" data-cl-retry>${w('retry')}</button></p></div>`
      : !S.clubs.length ? `<div class="tk-soon"><b>${esc(many ? w('emptyAll') : w('emptyT', { a: name }))}</b><p>${w('emptyP')}</p></div>`
      : `${many ? '' : `<p class="cl-lead">${esc(w('lead', { a: name }))}</p>`}${S.clubs.map((c) => `<article class="cl-card">${c.poster ? `<button class="cl-pos" data-cl-open="${esc(c.id)}" aria-label="${esc(loc(c, 'title'))}"><img src="${esc(c.poster)}" alt="" loading="lazy">${c.logo ? `<img class="cl-logo" src="${esc(c.logo)}" alt="">` : ''}</button>` : ''}
          <button class="cl-open" data-cl-open="${esc(c.id)}">${pic('cl-face', hostOf(c))}<span class="cl-in">${badge(c)}${many ? `<i class="cl-by">${esc(hostOf(c).name)}</i>` : ''}<b>${esc(loc(c, 'title'))}</b><span>${esc(loc(c, 'line') || '')}</span>
            <strong>${esc(seasonP(c))}</strong><small>${esc(loc(c, 'venue'))}${c.dates.length ? `<br>${esc(dateText(c.dates[0].at))}` : ''}</small></span></button>
          <p class="cl-foot"><span>${likeN(c) ? w('likes', { n: likeN(c) }) : ''}</span>${likeBtn(c)}</p></article>`).join('')}`;
    drawSheet();
  }

  /* ---------- 상세 ---------- */
  let back = null;
  function sheet() {
    let o = document.getElementById('cl-ov');
    if (!o) { o = document.createElement('div'); o.id = 'cl-ov'; o.className = 'cl-ov'; o.hidden = true; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.innerHTML = '<div class="cl-sheet"></div>'; document.body.appendChild(o); o.addEventListener('click', click); o.addEventListener('submit', submit); }
    return o;
  }
  function open(id) { S.cur = S.clubs.find((c) => c.id === id); if (!S.cur) return; S.form = ''; back = document.activeElement; const o = sheet(); o.hidden = false; o.setAttribute('aria-label', loc(S.cur, 'title')); document.documentElement.style.overflow = 'hidden'; drawSheet(); o.firstChild.scrollTop = 0; o.querySelector('.cl-x').focus(); }
  function close() { const o = sheet(); if (o.hidden) return; o.hidden = true; S.cur = null; document.documentElement.style.overflow = ''; const b = back && back.dataset && back.dataset.clOpen && box.querySelector(`[data-cl-open="${back.dataset.clOpen}"]`); if (b) b.focus({ preventScroll: true }); }

  function actions(c) {
    if (c.ext) return c.status === 'full' ? `<button class="ar-btn" disabled>${w('full')}</button>` : `<a class="ar-btn" href="${esc(c.ext)}" target="_blank" rel="noopener">${w('extApply')}</a>${loc(c, 'apply_note') ? `<p class="cl-np">${esc(loc(c, 'apply_note'))}</p>` : ''}<p class="cl-np">${w('extNote')}</p>`;
    const my = S.mine[c.id];
    if (my) return `<div class="cl-done"><b>✓ ${w(my === 'trial' ? 'doneTrial' : 'doneSeason')}</b><button data-cl-cancel>${w('cancel')}</button></div>`;
    if (c.status === 'full') return `<button class="ar-btn" disabled>${w('full')}</button>`;
    if (S.off && !c.sample) return `<button class="ar-btn" disabled>${w('soon')}</button>`;
    return `<button class="ar-btn" data-cl-form="season">${w('apply')}</button>${Number(c.trial_krw) > 0 ? `<button class="ar-btn line" data-cl-form="trial">${w('trial')}</button>` : ''}`;
  }
  function formHTML(c) {
    const trial = S.form === 'trial';
    return `<button class="cl-back" data-cl-back>← ${w('back')}</button><h3>${w(trial ? 'trialT' : 'applyT')}</h3>
      <p class="cl-sum"><b>${esc(loc(c, 'title'))}</b><br>${trial ? `${w('trial')} ${won(c.trial_krw)}` : esc(seasonP(c))}</p><p class="cl-np">${w('noPay')}</p>
      ${!S.uid && !c.sample ? `<div class="tk-login"><p>${w('loginP')}</p><button data-cl-login>${w('login')}</button></div>`
        : `<form class="cl-form" novalidate><label>${w('email')}<input type="email" id="cl-email" autocomplete="email" inputmode="email" maxlength="200" value="${esc(S.email)}"></label>
          <label class="cl-ck"><input type="checkbox" id="cl-agree"><span>${w('agree')}</span></label><a href="privacy.html?lang=${LANG === 'ko' ? 'ko' : 'en'}" target="_blank" rel="noopener">${w('policy')}</a>
          <p class="cl-err" role="alert"></p><button class="ar-btn">${w('send')}</button></form>`}`;
  }
  function drawSheet() {
    const c = S.cur; if (!c) return; const el = sheet().firstChild;
    const x = `<button class="cl-x" data-cl-x aria-label="${w('close')}">✕</button>`;
    if (S.form) { el.innerHTML = x + formHTML(c); return; }
    const about = [].concat(loc(c, 'about') || []), shows = c.cells.map(cellOf).filter(Boolean), gift = loc(c, 'gift');
    const sec = (k, inner) => `<section><h4>${w(k)}</h4>${inner}</section>`;
    el.innerHTML = `${x}${c.poster ? `<div class="cl-hero"><img src="${esc(c.poster)}" alt="">${c.logo ? `<img class="cl-logo" src="${esc(c.logo)}" alt="">` : ''}</div>` : ''}${badge(c)}<h3>${esc(loc(c, 'title'))}</h3><p class="cl-sub">${esc(loc(c, 'line') || '')}</p>
      <p class="cl-foot"><span>${likeN(c) ? w('likes', { n: likeN(c) }) : ''}</span>${likeBtn(c)}</p>
      ${about.length ? sec('about', about.map((p) => `<p>${esc(p)}</p>`).join('')) : ''}
      ${sec('host', `<div class="cl-host">${pic('cl-hf', hostOf(c))}<p><b>${esc(hostOf(c).name)}</b><br>${esc(hostOf(c).line || '')}</p></div>`)}
      ${shows.length ? sec('shows', shows.map((s) => `<button class="cl-show" data-cl-cell="${esc(s.id)}">${s.poster ? `<img src="${esc(s.poster)}" alt="" loading="lazy">` : ''}<b>${esc(s.title)}</b><i>→</i></button>`).join('')) : ''}
      ${!c.dates.length && (c.sessions || []).length ? sec('curr', `<ol class="cl-dates">${c.sessions.map((d, i) => `<li><i>${i + 1}</i><p><b>${esc(loc(d, 'title'))}</b>${loc(d, 'sub') ? `<br>${esc(loc(d, 'sub'))}` : ''}</p></li>`).join('')}</ol><p>${w('extInfo2')}</p>`)
        : !c.dates.length ? sec('when', `<p>${w('extInfo')}</p>`) : sec('when', `<ol class="cl-dates">${c.dates.map((d, i) => `<li><i>${i + 1}</i><p><b>${esc(dateText(d.at))}</b>${d.title ? `<br>${esc(loc(d, 'title'))}` : ''}</p></li>`).join('')}</ol>`)}
      ${sec('where', `<p><b>${esc(loc(c, 'venue'))}</b>${c.address ? `<br>${esc(loc(c, 'address'))}` : ''}${c.map ? `<br><a href="${esc(c.map)}" target="_blank" rel="noopener">${w('map')} ↗</a>` : ''}</p>`)}
      ${gift ? sec('gift', `<p>${esc(gift)}</p>`) : ''}
      ${c.ext && !(Number(c.price_krw) > 0) ? '' : sec('price', `<p>${esc(seasonP(c))}${Number(c.trial_krw) > 0 ? `<br>${w('trial')} ${won(c.trial_krw)}` : ''}${c.seats ? `<br>${w('seats', { n: Number(c.seats) })}` : ''}</p>`)}
      ${c.ext && !loc(c, 'refund') ? '' : sec('refund', `<p>${esc(loc(c, 'refund') || w('refundP'))}</p>`)}
      <div class="cl-acts">${actions(c)}</div>`;
  }

  /* ---------- 서버 ---------- */
  async function call(fn, args) { // 앱 안이면 쓰기 전에 로그인 토큰을 새로 받음(1시간이면 만료)
    if (IN_FRAME) await login();
    const r = await S.sb.rpc(fn, args); if (r.error) throw r.error; return r.data;
  }
  const errText = (e) => { const k = Object.keys(ERR).find((x) => String((e && e.message) || '').includes(x)); return w(k ? ERR[k] : 'fail'); };
  async function login() { const c = await makeClient(); S.sb = c.sb; S.uid = c.uid; S.email = S.email || c.email || ''; }
  async function server() {
    const ids = S.clubs.filter((c) => !c.sample).map((c) => c.id); if (!ids.length) return;
    try {
      await login(); if (!S.sb) { S.off = true; return; }
      const n = await S.sb.rpc('club_like_counts', { p_ids: ids });
      if (n.error) { S.off = missing(n.error); return; }
      (n.data || []).forEach((r) => { S.likes[r.club_id] = Number(r.n); });
      if (!S.uid) return;
      const [l, m] = await Promise.all([S.sb.from('club_likes').select('club_id').in('club_id', ids), S.sb.from('club_applications').select('club_id,kind').in('club_id', ids)]);
      S.liked = new Set((l.data || []).map((r) => r.club_id)); S.mine = Object.fromEntries((m.data || []).map((r) => [r.club_id, r.kind]));
    } catch (e) { S.off = true; }
  }

  async function submit(e) {
    e.preventDefault(); const c = S.cur, f = e.target; if (!c || S.busy) return;
    const email = f.querySelector('#cl-email').value.trim(), err = f.querySelector('.cl-err'), btn = f.querySelector('.ar-btn');
    err.textContent = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = w('badEmail'); return; }
    if (!f.querySelector('#cl-agree').checked) { err.textContent = w('needAgree'); return; }
    S.busy = true; S.email = email; btn.disabled = true; btn.textContent = w('sending');
    try { if (!c.sample) await call('club_apply', { p_club: c.id, p_kind: S.form, p_email: email, p_lang: LANG, p_agree: true }); S.mine[c.id] = S.form; S.form = ''; drawSheet(); sheet().querySelector('.cl-acts').scrollIntoView({ block: 'end' }); }
    catch (er) { err.textContent = errText(er); btn.disabled = false; btn.textContent = w('send'); }
    finally { S.busy = false; }
  }
  async function like(id) {
    const c = S.clubs.find((x) => x.id === id); if (!c || S.busy) return;
    if (S.off && !c.sample) { toast(w('soon')); return; }
    if (!S.uid && !c.sample) { toast(w('loginP')); return; }
    const on = !S.liked.has(id), set = (v) => { v ? S.liked.add(id) : S.liked.delete(id); S.likes[id] = Math.max(0, likeN(c) + (v ? 1 : -1)); draw(); };
    S.busy = true; set(on);
    try { if (!c.sample) await call('club_like', { p_club: id, p_on: on }); } catch (e) { set(!on); toast(errText(e)); } finally { S.busy = false; }
  }
  async function cancel() {
    const c = S.cur; if (!c || S.busy || !confirm(w('cancelQ'))) return; S.busy = true;
    try { if (!c.sample) await call('club_cancel', { p_club: c.id }); delete S.mine[c.id]; drawSheet(); toast(w('canceled')); } catch (e) { toast(errText(e)); } finally { S.busy = false; }
  }
  function click(e) {
    let b;
    if (e.target.id === 'cl-ov' || e.target.closest('[data-cl-x]')) close();
    else if ((b = e.target.closest('[data-cl-open]'))) open(b.dataset.clOpen);
    else if ((b = e.target.closest('[data-cl-like]'))) like(b.dataset.clLike);
    else if ((b = e.target.closest('[data-cl-form]'))) { S.form = b.dataset.clForm; drawSheet(); sheet().firstChild.scrollTop = 0; }
    else if (e.target.closest('[data-cl-back]')) { S.form = ''; drawSheet(); }
    else if (e.target.closest('[data-cl-cancel]')) cancel();
    else if ((b = e.target.closest('[data-cl-cell]'))) { const id = b.dataset.clCell; close(); openCell(id); }
    else if (e.target.closest('[data-cl-login]')) { if (IN_FRAME) { try { parent.postMessage({ type: 'artmos:go-tab', tab: 'my' }, '*'); } catch (er) {} } else location.href = 'app.html'; }
    else if (e.target.closest('[data-cl-retry]')) start();
  }
  box.addEventListener('click', click);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  async function start() {
    try {
      const r = await fetch('data/clubs.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status);
      const L = await loadLive(); // 2026-12-21: ARTMOS STUDIO에서 올린 클럽(서버 site_content club/<id>)이 같은 id의 파일 것을 바꿈
      S.clubs = mergeClubs((await r.json()).clubs || [], L).map((c) => clean(c, artist)).filter(Boolean); S.err = false;
    } catch (e) { S.err = true; }
    const c = S.clubs[0];
    onData({ title: c ? loc(c, 'title') : w('nowSoon'), sub: c ? w('see') : '' });
    draw(); if (S.clubs.length) { await server(); if (!S.form) draw(); }
  }
  start();
  return { open(id) { if (!S.clubs.some((c) => c.id === id)) return false; open(id); return true; }, refresh() { if (S.clubs.length && !S.busy && !S.form) server().then(draw); } };
}
