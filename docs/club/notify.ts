// 클럽 신청 알림 메일 — Supabase Edge Function 'club-notify' (아직 배포 안 함, 실제 발송 시험 전)
// club_applications에 새 줄이 생기면 Database Webhook이 부름 → 운영자에게 메일. 켜는 순서는 README.
// Secrets: CLUB_HOOK_SECRET(32자 이상), RESEND_API_KEY, CLUB_MAIL_FROM(Resend에서 확인한 보내는 주소)
// 신청자 이메일은 메일에 넣지 않음 — 명단은 admin.html에서 확인.
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

Deno.serve(async (req) => {
  const secret = Deno.env.get('CLUB_HOOK_SECRET') ?? '';
  if (secret.length < 32 || !same(req.headers.get('authorization') ?? '', `Bearer ${secret}`)) return new Response('no', { status: 401 });
  const { type, table, record } = await req.json().catch(() => ({}));
  if (type !== 'INSERT' || table !== 'club_applications' || !record) return new Response('skip');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: Deno.env.get('CLUB_MAIL_FROM'), to: ['winwtr@valixlab.com'],
      subject: `[ARTMOS 클럽] 새 ${record.kind === 'trial' ? '1회 체험' : '정규'} 신청`,
      text: `클럽: ${record.club_id}\n명단 보기: https://valixlabs.github.io/artmos/admin.html`,
    }),
  });
  return new Response(r.ok ? 'ok' : 'mail failed', { status: r.ok ? 200 : 502 });
});
