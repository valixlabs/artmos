// ARTMOS 결제 알림 받기 (Supabase Edge Function 뼈대, 초안 — 아직 배포하지 않음)
// RevenueCat(앱 인앱결제)과 웹 결제 대행사가 '결제됨·갱신됨·환불됨'을 알려 오면 구매 기록(entitlements)에 적는다.
// 배포 전 할 일: 비밀 값(환경 변수) 설정, 웹 결제 대행사 서명 검증 추가, 실제 이벤트로 시험.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const WEBHOOK_SECRET = Deno.env.get('REVENUECAT_WEBHOOK_SECRET') ?? '';
// 2026-12-07 보안: 같은 길이·같은 시간으로 비교(한 글자씩 맞혀 보기 막기)
const same = (a: string, b: string) => { const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b); let d = x.length ^ y.length; for (let i = 0; i < Math.max(x.length, y.length); i++) d |= (x[i] ?? 0) ^ (y[i] ?? 0); return d === 0; };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  // RevenueCat 웹훅: 대시보드에서 정한 Authorization 값과 같은지 확인
  // 비밀 값을 넣지 않았으면 모두 거절(예전엔 'Bearer undefined'를 보내면 통과했음). 비밀 값은 32자 이상 무작위로.
  if (WEBHOOK_SECRET.length < 32) return new Response('not configured', { status: 500 });
  if (!same(req.headers.get('authorization') ?? '', `Bearer ${WEBHOOK_SECRET}`)) return new Response('unauthorized', { status: 401 });
  const { event } = await req.json();
  if (!event) return new Response('bad request', { status: 400 });

  const userId = event.app_user_id;                 // 앱에서 RevenueCat에 로그인 사용자 id를 넘겨 둠
  if (!UUID.test(String(userId ?? ''))) return new Response('ignored: anonymous user'); // 익명($RCAnonymousID)·이상한 값은 저장하지 않음
  const product = String(event.product_id || '');
  const ticket = product.match(/^artmos\.show\.([a-z]\d{3})$/); // 전시 티켓(비소모성): 전시 id 는 상품 id 끝에
  const isPack = product.startsWith('artmos.pack.');
  const isMember = product.startsWith('artmos.member.');
  if (!ticket && !isPack && !isMember) return new Response('ignored: unknown product');
  const row = {
    user_id: userId,
    kind: ticket ? 'ticket' : isPack ? 'pack' : 'member',
    cell_id: ticket ? ticket[1] : null,
    product_id: product,
    source: event.store === 'PLAY_STORE' ? 'play_store' : 'app_store',
    external_id: event.original_transaction_id ?? event.transaction_id,
    expires_at: isMember && event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
    revoked_at: null as string | null,
  };

  switch (event.type) {
    case 'INITIAL_PURCHASE': case 'RENEWAL': case 'NON_RENEWING_PURCHASE': case 'UNCANCELLATION': case 'PRODUCT_CHANGE':
      break;                                         // 구매·갱신 → 그대로 저장
    case 'EXPIRATION':
      break;                                         // 만료일이 지난 값으로 저장됨
    case 'CANCELLATION':                             // 환불이면 바로 회수, 단순 해지면 만료일까지 유지
      if (event.cancel_reason === 'CUSTOMER_SUPPORT') row.revoked_at = new Date().toISOString();
      break;
    default:
      return new Response('ignored');
  }
  const { error } = await db.from('entitlements').upsert(row, { onConflict: 'source,external_id' });
  return error ? new Response(error.message, { status: 500 }) : new Response('ok');
});
