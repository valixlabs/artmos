-- ARTMOS 운영자 (2026-12-03) — admin.html 이 쓰는 서버 규칙
-- 운영자 = public.admins 에 있는 계정. 모든 운영 기능은 아래 함수 안에서 is_admin()으로 막음(화면을 조작해도 운영자가 아니면 안 됨).
-- 운영자 추가·빼기는 SQL로만(화면에서는 못 함):
--   insert into public.admins (user_id) select id from auth.users where email = '…';
--   delete from public.admins where user_id = (select id from auth.users where email = '…');
-- docs/talk/schema.sql 을 먼저 돌려야 함. 여러 번 돌려도 괜찮음.

create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
drop policy if exists "see self admin" on public.admins;
create policy "see self admin" on public.admins for select using (user_id = auth.uid());

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2026-12-12 보안: 운영 기능은 2단계 인증(인증 앱)을 거친 로그인(aal2)만. 운영자가 아니면 ARTMOS_ADMIN_ONLY, 2단계 인증 전이면 ARTMOS_MFA_REQUIRED.
-- is_admin() 자체는 그대로 둠(작가 피드에 운영자로 글쓰기는 앱 일반 로그인으로도 되게). 휴대폰을 잃으면: delete from auth.mfa_factors where user_id = (select id from auth.users where email = '…');
create or replace function public.admin_guard() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ARTMOS_ADMIN_ONLY'; end if;
  if coalesce(auth.jwt() ->> 'aal', '') <> 'aal2' then raise exception 'ARTMOS_MFA_REQUIRED'; end if;
end $$;

-- 작가 권한 목록(이메일은 작가로 연결된 계정만)
create or replace function public.admin_artist_list()
returns table (artist_id text, user_id uuid, display_name text, email text, created_at timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return query select m.artist_id, m.user_id, m.display_name, u.email::text, m.created_at
    from public.artist_members m left join auth.users u on u.id = m.user_id order by m.artist_id, m.created_at;
end $$;

-- 작가 권한 주기(이메일로). 가입 안 한 이메일이면 ARTMOS_NO_USER
create or replace function public.admin_grant_artist(p_email text, p_artist text, p_name text)
returns text language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  perform public.admin_guard();
  if coalesce(btrim(p_artist), '') = '' then raise exception 'ARTMOS_BAD_ARTIST'; end if;
  select id into uid from auth.users where lower(email) = lower(btrim(p_email)) limit 1;
  if uid is null then raise exception 'ARTMOS_NO_USER'; end if;
  insert into public.artist_members (artist_id, user_id, display_name)
  values (btrim(p_artist), uid, nullif(btrim(p_name), ''))
  on conflict (artist_id, user_id) do update set display_name = excluded.display_name;
  return 'ok';
end $$;

create or replace function public.admin_revoke_artist(p_artist text, p_user uuid)
returns text language plpgsql security definer set search_path = public as $$
begin
  perform public.admin_guard();
  delete from public.artist_members where artist_id = p_artist and user_id = p_user;
  return 'ok';
end $$;

-- 피드: 최근 글·댓글(숨긴 것 포함) + 신고 수
create or replace function public.admin_feed(p_only_reported boolean default false, p_limit int default 80)
returns table (kind text, id bigint, post_id bigint, artist_id text, nick text, is_artist boolean, body text, images text[], hidden boolean, reports bigint, created_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return query
  select * from (
    select 'post'::text as kind, p.id as id, p.id as post_id, p.artist_id as artist_id, p.nick as nick, p.is_artist as is_artist, p.body as body, p.images as images, p.hidden as hidden,
           (select count(*) from public.talk_reports r where r.kind = 'post' and r.target_id = p.id) as reports, p.created_at as created_at -- 2026-12-12: 이름을 붙여야 아래 x.reports가 찾아짐(전엔 늘 오류)
      from public.talk_posts p
    union all
    select 'comment'::text, c.id, c.post_id, c.artist_id, c.nick, c.is_artist, c.body, '{}'::text[], c.hidden,
           (select count(*) from public.talk_reports r where r.kind = 'comment' and r.target_id = c.id), c.created_at
      from public.talk_comments c
  ) x
  where not p_only_reported or x.reports > 0 or x.hidden
  order by x.created_at desc
  limit least(greatest(p_limit, 1), 300);
end $$;

create or replace function public.admin_set_hidden(p_kind text, p_id bigint, p_hidden boolean)
returns text language plpgsql security definer set search_path = public as $$
begin
  perform public.admin_guard();
  if p_kind = 'post' then update public.talk_posts set hidden = p_hidden where id = p_id;
  elsif p_kind = 'comment' then update public.talk_comments set hidden = p_hidden where id = p_id;
  else raise exception 'ARTMOS_BAD_KIND'; end if;
  -- 되살리면 그 신고 기록은 지움(다시 3건이 모여야 숨김)
  if not p_hidden then delete from public.talk_reports where kind = p_kind and target_id = p_id; end if;
  return 'ok';
end $$;

create or replace function public.admin_delete(p_kind text, p_id bigint)
returns text language plpgsql security definer set search_path = public as $$
begin
  perform public.admin_guard();
  if p_kind = 'post' then delete from public.talk_posts where id = p_id;
  elsif p_kind = 'comment' then delete from public.talk_comments where id = p_id;
  else raise exception 'ARTMOS_BAD_KIND'; end if;
  delete from public.talk_reports where kind = p_kind and target_id = p_id;
  return 'ok';
end $$;

-- 운영자가 글을 지울 때 사진도 지울 수 있게
drop policy if exists "talk admin delete" on storage.objects;
create policy "talk admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'talk' and public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2');

-- 함수는 로그인한 사람만 부를 수 있게(안에서 다시 운영자 확인)
revoke all on function public.admin_guard() from public, anon;
revoke all on function public.admin_artist_list() from public, anon;
revoke all on function public.admin_grant_artist(text, text, text) from public, anon;
revoke all on function public.admin_revoke_artist(text, uuid) from public, anon;
revoke all on function public.admin_feed(boolean, int) from public, anon;
revoke all on function public.admin_set_hidden(text, bigint, boolean) from public, anon;
revoke all on function public.admin_delete(text, bigint) from public, anon;
grant execute on function public.admin_artist_list() to authenticated;
grant execute on function public.admin_grant_artist(text, text, text) to authenticated;
grant execute on function public.admin_revoke_artist(text, uuid) to authenticated;
grant execute on function public.admin_feed(boolean, int) to authenticated;
grant execute on function public.admin_set_hidden(text, bigint, boolean) to authenticated;
grant execute on function public.admin_delete(text, bigint) to authenticated;
