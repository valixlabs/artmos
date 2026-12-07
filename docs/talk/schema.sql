-- ARTMOS 아티스트 피드 (Supabase / Postgres) — X(트위터)처럼 '작가 글 + 자유로운 댓글'
-- 2026-12-03 소유자: 톡보다 게시글 + 자유로운 댓글. 작가 = 일반 회원에게 준 역할(artist_members).
--   · 글: 작가 역할을 받은 회원과 운영자(admins, 이름은 ARTMOS)만(글 + 사진 최대 4장). 모두 읽음. 하트.
--   · 댓글: 로그인한 누구나(항해명·약관 동의를 마친 회원). 댓글에 답글 한 단계. 작가가 단 댓글은 ARTIST 표시.
--   · 신고: 서로 다른 3명이 신고하면 자동 숨김. 작가는 자기 페이지의 댓글을 지울 수 있음.
-- 실행: Supabase → SQL Editor에 이 파일 전체를 붙여 넣고 Run. 여러 번 돌려도 괜찮게 만들었음(예전 판을 이미 돌렸어도 그대로 덮음).
--       docs/auth/schema.sql 의 profiles 가 먼저 있어야 함.
-- 작가 계정 만들기·연결: docs/talk/README.md

-- 작가 계정 ↔ 작가 페이지
create table if not exists public.artist_members (
  artist_id  text not null,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (artist_id, user_id)
);
alter table public.artist_members add column if not exists display_name text; -- 글에 보일 작가 이름(비우면 artist_id)
alter table public.artist_members enable row level security;
drop policy if exists "see own artist link" on public.artist_members;
create policy "see own artist link" on public.artist_members for select using (auth.uid() = user_id);

-- 운영자(public.admins, docs/admin/schema.sql)도 모든 작가 피드에 글을 쓸 수 있음(이름은 ARTMOS로 보임)
create or replace function public.talk_is_admin() returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  if to_regclass('public.admins') is null then return false; end if;
  return exists (select 1 from public.admins where user_id = auth.uid());
end $$;
create or replace function public.is_artist(p_artist text) returns boolean
language plpgsql stable security definer set search_path = public as $$
begin
  return exists (select 1 from public.artist_members where artist_id = p_artist and user_id = auth.uid()) or public.talk_is_admin();
end $$;

-- 글
create table if not exists public.talk_posts (
  id         bigserial primary key,
  artist_id  text not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick       text,
  is_artist  boolean not null default false,
  body       text not null check (char_length(btrim(body)) between 1 and 500),
  hearts     int not null default 0,
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.talk_posts add column if not exists images text[] not null default '{}';
alter table public.talk_posts add column if not exists comments int not null default 0;
alter table public.talk_posts drop constraint if exists talk_posts_body_check;
alter table public.talk_posts add constraint talk_posts_body_check check (char_length(btrim(body)) between 1 and 2000);
alter table public.talk_posts drop constraint if exists talk_posts_images_max;
alter table public.talk_posts add constraint talk_posts_images_max check (coalesce(array_length(images, 1), 0) <= 4);
alter table public.talk_posts add column if not exists by_admin boolean not null default false;
create index if not exists talk_posts_artist on public.talk_posts (artist_id, created_at desc);
alter table public.talk_posts enable row level security;
drop policy if exists "read posts" on public.talk_posts;
drop policy if exists "write post" on public.talk_posts;
drop policy if exists "delete own post" on public.talk_posts;
create policy "read posts" on public.talk_posts for select using (not hidden);
create policy "write post" on public.talk_posts for insert to authenticated with check (user_id = auth.uid() and public.is_artist(artist_id));
create policy "delete own post" on public.talk_posts for delete to authenticated using (user_id = auth.uid());

-- 댓글 (parent_id 가 있으면 그 댓글의 답글, 한 단계만)
create table if not exists public.talk_comments (
  id         bigserial primary key,
  post_id    bigint not null references public.talk_posts(id) on delete cascade,
  parent_id  bigint references public.talk_comments(id) on delete cascade,
  artist_id  text not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick       text,
  is_artist  boolean not null default false,
  body       text not null check (char_length(btrim(body)) between 1 and 500),
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.talk_comments add column if not exists by_admin boolean not null default false;
create index if not exists talk_comments_post on public.talk_comments (post_id, created_at);
alter table public.talk_comments enable row level security;
drop policy if exists "read comments" on public.talk_comments;
drop policy if exists "write comment" on public.talk_comments;
drop policy if exists "delete comment" on public.talk_comments;
create policy "read comments" on public.talk_comments for select using (not hidden);
create policy "write comment" on public.talk_comments for insert to authenticated with check (user_id = auth.uid());
-- 내 댓글, 또는 내 작가 페이지의 댓글은 지울 수 있음
create policy "delete comment" on public.talk_comments for delete to authenticated using (user_id = auth.uid() or public.is_artist(artist_id));

-- 하트
create table if not exists public.talk_hearts (
  post_id    bigint not null references public.talk_posts(id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (post_id, user_id)
);
alter table public.talk_hearts enable row level security;
drop policy if exists "see own hearts" on public.talk_hearts;
drop policy if exists "give heart" on public.talk_hearts;
drop policy if exists "take back heart" on public.talk_hearts;
create policy "see own hearts" on public.talk_hearts for select using (user_id = auth.uid());
create policy "give heart" on public.talk_hearts for insert to authenticated with check (user_id = auth.uid());
create policy "take back heart" on public.talk_hearts for delete to authenticated using (user_id = auth.uid());

-- 신고 (쓰기만, 읽기는 운영자가 SQL Editor에서)
create table if not exists public.talk_reports (
  id         bigserial primary key,
  kind       text not null,
  target_id  bigint not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reason     text check (reason is null or char_length(reason) <= 200),
  created_at timestamptz not null default now(),
  unique (kind, target_id, user_id)
);
alter table public.talk_reports drop constraint if exists talk_reports_kind_check;
alter table public.talk_reports add constraint talk_reports_kind_check check (kind in ('post', 'comment', 'reply', 'letter'));
alter table public.talk_reports enable row level security;
drop policy if exists "file report" on public.talk_reports;
create policy "file report" on public.talk_reports for insert to authenticated with check (user_id = auth.uid());

-- 차단 (2026-12-04, App Store 1.2): 내가 차단한 사람 목록. 화면에서 그 사람의 글·댓글을 숨김. 차단하면 신고(reason 'blocked')도 함께 들어가 운영자에게 알려짐
create table if not exists public.talk_blocks (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked_id)
);
alter table public.talk_blocks enable row level security;
drop policy if exists "see own blocks" on public.talk_blocks;
create policy "see own blocks" on public.talk_blocks for select to authenticated using (user_id = auth.uid());
drop policy if exists "add block" on public.talk_blocks;
create policy "add block" on public.talk_blocks for insert to authenticated with check (user_id = auth.uid() and blocked_id <> auth.uid());
drop policy if exists "remove block" on public.talk_blocks;
create policy "remove block" on public.talk_blocks for delete to authenticated using (user_id = auth.uid());

-- 글 쓰기 전: 작가만, 이름은 작가 이름, 5초에 한 번
create or replace function public.talk_post_before() returns trigger
language plpgsql security definer set search_path = public as $$
declare dn text;
begin
  select coalesce(display_name, artist_id) into dn from public.artist_members where artist_id = new.artist_id and user_id = auth.uid();
  new.by_admin := false;
  if dn is null then
    if not public.talk_is_admin() then raise exception 'ARTMOS_ARTIST_ONLY'; end if;
    dn := 'ARTMOS'; new.by_admin := true;
  end if;
  if exists (select 1 from public.talk_posts where user_id = auth.uid() and created_at > now() - interval '5 seconds') then raise exception 'ARTMOS_TOO_FAST'; end if;
  new.nick := dn; new.is_artist := not new.by_admin; new.hearts := 0; new.comments := 0; new.hidden := false;
  new.created_at := now(); -- 2026-12-07 보안: 시각은 서버가 정함(보낸 값으로 5초 제한을 피하거나 맨 위에 고정하지 못하게)
  return new;
end $$;
drop trigger if exists talk_posts_before on public.talk_posts;
create trigger talk_posts_before before insert on public.talk_posts for each row execute function public.talk_post_before();

-- 댓글 쓰기 전: 작가면 작가 이름·ARTIST, 아니면 항해명·동의를 마친 회원만, 10초에 한 번
create or replace function public.talk_comment_before() returns trigger
language plpgsql security definer set search_path = public as $$
declare a text; dn text; n text; ok timestamptz; pp bigint;
begin
  select artist_id into a from public.talk_posts where id = new.post_id and not hidden;
  if a is null then raise exception 'ARTMOS_NO_POST'; end if;
  new.artist_id := a; new.hidden := false;
  new.created_at := now(); -- 2026-12-07 보안: 시각은 서버가 정함(10초 제한 우회·맨 위 고정 막기)
  if new.parent_id is not null then -- 답글은 같은 글의 첫 단계 댓글에만
    select post_id into pp from public.talk_comments where id = new.parent_id and parent_id is null;
    if pp is distinct from new.post_id then raise exception 'ARTMOS_BAD_PARENT'; end if;
  end if;
  select coalesce(display_name, artist_id) into dn from public.artist_members where artist_id = a and user_id = auth.uid();
  new.by_admin := false;
  if dn is not null then new.nick := dn; new.is_artist := true;
  elsif public.talk_is_admin() then new.nick := 'ARTMOS'; new.is_artist := false; new.by_admin := true;
  else
    select nickname, agreed_at into n, ok from public.profiles where id = auth.uid();
    if n is null or ok is null then raise exception 'ARTMOS_NEED_PROFILE'; end if;
    new.nick := n; new.is_artist := false;
  end if;
  if exists (select 1 from public.talk_comments where user_id = auth.uid() and created_at > now() - interval '10 seconds') then raise exception 'ARTMOS_TOO_FAST'; end if;
  return new;
end $$;
drop trigger if exists talk_comments_before on public.talk_comments;
create trigger talk_comments_before before insert on public.talk_comments for each row execute function public.talk_comment_before();

-- 예전 판의 라운지 트리거는 없앰(글은 이제 작가만)
do $$ begin if to_regclass('public.talk_replies') is not null then drop trigger if exists talk_replies_before on public.talk_replies; end if; end $$;

-- 하트 수·댓글 수 맞추기
create or replace function public.talk_heart_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.talk_posts set hearts = (select count(*) from public.talk_hearts where post_id = coalesce(new.post_id, old.post_id)) where id = coalesce(new.post_id, old.post_id);
  return null;
end $$;
drop trigger if exists talk_hearts_count on public.talk_hearts;
create trigger talk_hearts_count after insert or delete on public.talk_hearts for each row execute function public.talk_heart_count();

create or replace function public.talk_comment_count() returns trigger
language plpgsql security definer set search_path = public as $$
declare p bigint := coalesce(new.post_id, old.post_id);
begin
  update public.talk_posts set comments = (select count(*) from public.talk_comments where post_id = p and not hidden) where id = p;
  return null;
end $$;
drop trigger if exists talk_comments_count on public.talk_comments;
create trigger talk_comments_count after insert or delete or update of hidden on public.talk_comments for each row execute function public.talk_comment_count();

-- 신고 3건이면 숨김
create or replace function public.talk_report_hide() returns trigger
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  select count(*) into c from public.talk_reports where kind = new.kind and target_id = new.target_id;
  if c >= 3 then
    if new.kind = 'post' then update public.talk_posts set hidden = true where id = new.target_id;
    elsif new.kind = 'comment' then update public.talk_comments set hidden = true where id = new.target_id;
    end if;
  end if;
  return null;
end $$;
drop trigger if exists talk_reports_hide on public.talk_reports;
create trigger talk_reports_hide after insert on public.talk_reports for each row execute function public.talk_report_hide();

-- 사진 보관함 'talk' (공개 읽기, 5MB, 그림만). 올리고 지우는 건 그 작가 계정만: 경로 첫 폴더가 작가 id
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('talk', 'talk', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "talk artist upload" on storage.objects;
drop policy if exists "talk artist delete" on storage.objects;
create policy "talk artist upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'talk' and public.is_artist((storage.foldername(name))[1]));
create policy "talk artist delete" on storage.objects for delete to authenticated
  using (bucket_id = 'talk' and public.is_artist((storage.foldername(name))[1]));

-- 운영자 메모
-- 숨긴 글: select * from talk_posts where hidden;   되살리기: update talk_posts set hidden = false where id = …;
-- 숨긴 댓글: select * from talk_comments where hidden;
-- 신고 목록: select * from talk_reports order by created_at desc;
