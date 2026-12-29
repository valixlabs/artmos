-- ARTMOS 오프라인 클럽 (2026-12-17) — 참여 신청(대기 명단)·찜. 결제 없음.
-- 먼저 있어야 함: docs/auth/schema.sql(profiles), docs/admin/schema.sql(admin_guard). 여러 번 돌려도 괜찮음.
-- 클럽 내용은 data/clubs.json, 여기에는 클럽 id와 회원만. 쓰기는 모두 아래 함수로만(표에 직접 쓰기 정책 없음).

create table if not exists public.club_applications (
  id         bigserial primary key,
  club_id    text not null check (club_id ~ '^[a-z0-9-]{1,60}$'),
  user_id    uuid not null references auth.users(id) on delete cascade,
  kind       text not null check (kind in ('season', 'trial')),
  email      text not null check (char_length(email) <= 200),
  lang       text,
  agreed_at  timestamptz not null default now(),   -- 신청할 때 이메일 수집·이용에 동의한 시각
  created_at timestamptz not null default now(),
  unique (club_id, user_id)
);
alter table public.club_applications enable row level security;
drop policy if exists "see own application" on public.club_applications;
create policy "see own application" on public.club_applications for select to authenticated using (user_id = auth.uid());

create table if not exists public.club_likes (
  club_id    text not null check (club_id ~ '^[a-z0-9-]{1,60}$'),
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (club_id, user_id)
);
alter table public.club_likes enable row level security;
drop policy if exists "see own club likes" on public.club_likes;
create policy "see own club likes" on public.club_likes for select to authenticated using (user_id = auth.uid());

-- Supabase는 새 표에 쓰기 권한을 기본으로 주므로, 읽기만 남김(정책이 없어 어차피 막히지만 두 겹으로)
revoke all on public.club_applications, public.club_likes from anon, authenticated;
grant select on public.club_applications, public.club_likes to authenticated;

-- 신청(다시 부르면 종류·이메일만 바뀌고 순서는 그대로). 항해명·약관 동의를 마친 회원만, 한 사람 10개까지
create or replace function public.club_apply(p_club text, p_kind text, p_email text, p_lang text, p_agree boolean)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); mail text := btrim(coalesce(p_email, ''));
begin
  if me is null or not exists (select 1 from profiles where id = me and agreed_at is not null and nickname is not null) then raise exception 'ARTMOS_NEED_PROFILE'; end if;
  if p_agree is not true then raise exception 'ARTMOS_NEED_AGREE'; end if;
  if mail !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'ARTMOS_BAD_EMAIL'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if (select count(*) from club_applications where user_id = me and club_id <> p_club) >= 10 then raise exception 'ARTMOS_TOO_MANY'; end if;
  insert into club_applications (club_id, user_id, kind, email, lang)
  values (p_club, me, p_kind, mail, case when p_lang in ('ko', 'en', 'zh', 'ja', 'fr', 'es', 'id') then p_lang else 'ko' end)
  on conflict (club_id, user_id) do update set kind = excluded.kind, email = excluded.email, lang = excluded.lang, agreed_at = now();
  return 'ok';
end $$;

create or replace function public.club_cancel(p_club text) returns text
language plpgsql security definer set search_path = public as $$
begin
  delete from club_applications where club_id = p_club and user_id = auth.uid();
  return 'ok';
end $$;

create or replace function public.club_like(p_club text, p_on boolean) returns text
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'ARTMOS_NEED_PROFILE'; end if;
  if p_on is not true then delete from club_likes where club_id = p_club and user_id = me; return 'ok'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));
  if (select count(*) from club_likes where user_id = me) >= 200 then raise exception 'ARTMOS_TOO_MANY'; end if;
  insert into club_likes (club_id, user_id) values (p_club, me) on conflict do nothing;
  return 'ok';
end $$;

-- 찜 수만 공개(누가 찜했는지는 안 보임)
create or replace function public.club_like_counts(p_ids text[]) returns table (club_id text, n bigint)
language sql stable security definer set search_path = public as $$
  select l.club_id, count(*) from club_likes l where l.club_id = any (p_ids[1:50]) group by l.club_id;
$$;

-- 운영 페이지(admin.html → 클럽 신청): 운영자 + 2단계 인증만
create or replace function public.admin_club_list()
returns table (club_id text, kind text, nick text, email text, lang text, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return query select a.club_id, a.kind, p.nickname, a.email, a.lang, a.created_at
    from club_applications a left join profiles p on p.id = a.user_id order by a.club_id, a.created_at;
end $$;

revoke all on function public.club_apply(text, text, text, text, boolean), public.club_cancel(text), public.club_like(text, boolean), public.admin_club_list() from public, anon;
grant execute on function public.club_apply(text, text, text, text, boolean), public.club_cancel(text), public.club_like(text, boolean), public.admin_club_list() to authenticated;
grant execute on function public.club_like_counts(text[]) to anon, authenticated;
