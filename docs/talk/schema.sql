-- ARTMOS 아티스트 톡 (Supabase / Postgres) — 버블·위버스 참고
-- 1) 작가 레터(버블처럼): 작가가 보낸 글을 팬 모두가 봄. 팬 답장은 그 팬 본인과 작가만 봄.
-- 2) 라운지(위버스처럼): 팬과 작가가 함께 쓰는 공개 글판. 하트·신고.
-- 실행: Supabase → SQL Editor에 이 파일 전체를 붙여 넣고 Run. (docs/auth/schema.sql 의 profiles 가 먼저 있어야 함)
-- 작가 계정 연결: 작가가 ARTMOS에 가입한 뒤 아래처럼 한 줄 넣음(운영자만, SQL Editor에서).
--   insert into public.artist_members (artist_id, user_id) values ('kwon-jian', '<작가 계정 uuid>');
--   artist_id 는 data/artists.json 의 id. uuid 는 Authentication → Users 에서 복사.

-- 작가 계정 ↔ 작가 페이지
create table if not exists public.artist_members (
  artist_id  text not null,
  user_id    uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (artist_id, user_id)
);
alter table public.artist_members enable row level security;
drop policy if exists "see own artist link" on public.artist_members;
create policy "see own artist link" on public.artist_members for select using (auth.uid() = user_id);

create or replace function public.is_artist(p_artist text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.artist_members where artist_id = p_artist and user_id = auth.uid());
$$;

-- 작가 레터 (작가만 씀, 모두 읽음)
create table if not exists public.talk_letters (
  id         bigserial primary key,
  artist_id  text not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 1 and 1000),
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists talk_letters_artist on public.talk_letters (artist_id, created_at desc);
alter table public.talk_letters enable row level security;
drop policy if exists "read letters" on public.talk_letters;
drop policy if exists "artist writes letters" on public.talk_letters;
drop policy if exists "artist deletes letters" on public.talk_letters;
create policy "read letters" on public.talk_letters for select using (not hidden);
create policy "artist writes letters" on public.talk_letters for insert to authenticated with check (user_id = auth.uid() and public.is_artist(artist_id));
create policy "artist deletes letters" on public.talk_letters for delete to authenticated using (user_id = auth.uid());

-- 팬 답장 (본인과 작가만 봄)
create table if not exists public.talk_replies (
  id         bigserial primary key,
  letter_id  bigint not null references public.talk_letters(id) on delete cascade,
  artist_id  text not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick       text,
  body       text not null check (char_length(btrim(body)) between 1 and 300),
  hidden     boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists talk_replies_letter on public.talk_replies (letter_id, created_at);
alter table public.talk_replies enable row level security;
drop policy if exists "read own or as artist" on public.talk_replies;
drop policy if exists "fan writes reply" on public.talk_replies;
drop policy if exists "fan deletes reply" on public.talk_replies;
create policy "read own or as artist" on public.talk_replies for select using (not hidden and (user_id = auth.uid() or public.is_artist(artist_id)));
create policy "fan writes reply" on public.talk_replies for insert to authenticated with check (user_id = auth.uid());
create policy "fan deletes reply" on public.talk_replies for delete to authenticated using (user_id = auth.uid());

-- 라운지 글 (모두 읽음, 로그인한 사람이 씀)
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
create index if not exists talk_posts_artist on public.talk_posts (artist_id, created_at desc);
alter table public.talk_posts enable row level security;
drop policy if exists "read posts" on public.talk_posts;
drop policy if exists "write post" on public.talk_posts;
drop policy if exists "delete own post" on public.talk_posts;
create policy "read posts" on public.talk_posts for select using (not hidden);
create policy "write post" on public.talk_posts for insert to authenticated with check (user_id = auth.uid());
create policy "delete own post" on public.talk_posts for delete to authenticated using (user_id = auth.uid());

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

-- 신고 (쓰기만, 읽기는 운영자가 SQL Editor에서). 서로 다른 3명이 신고하면 자동으로 숨김.
create table if not exists public.talk_reports (
  id         bigserial primary key,
  kind       text not null check (kind in ('post', 'reply', 'letter')),
  target_id  bigint not null,
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reason     text check (reason is null or char_length(reason) <= 200),
  created_at timestamptz not null default now(),
  unique (kind, target_id, user_id)
);
alter table public.talk_reports enable row level security;
drop policy if exists "file report" on public.talk_reports;
create policy "file report" on public.talk_reports for insert to authenticated with check (user_id = auth.uid());

-- 쓰기 전에: 항해명(동의를 마친 회원만), 작가 표시, 너무 빠른 연속 글 막기(15초)
create or replace function public.talk_before_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare n text; ok timestamptz;
begin
  select nickname, agreed_at into n, ok from public.profiles where id = auth.uid();
  if n is null or ok is null then raise exception 'ARTMOS_NEED_PROFILE'; end if;
  new.nick := n;
  if tg_table_name = 'talk_posts' then
    new.is_artist := public.is_artist(new.artist_id);
    if exists (select 1 from public.talk_posts where user_id = auth.uid() and created_at > now() - interval '15 seconds') then raise exception 'ARTMOS_TOO_FAST'; end if;
  else
    if exists (select 1 from public.talk_replies where user_id = auth.uid() and created_at > now() - interval '15 seconds') then raise exception 'ARTMOS_TOO_FAST'; end if;
    select artist_id into new.artist_id from public.talk_letters where id = new.letter_id; -- 답장의 작가는 레터에서 가져옴(바꿔 넣지 못하게)
  end if;
  return new;
end $$;
drop trigger if exists talk_posts_before on public.talk_posts;
create trigger talk_posts_before before insert on public.talk_posts for each row execute function public.talk_before_insert();
drop trigger if exists talk_replies_before on public.talk_replies;
create trigger talk_replies_before before insert on public.talk_replies for each row execute function public.talk_before_insert();

-- 하트 수 맞추기
create or replace function public.talk_heart_count() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.talk_posts set hearts = (select count(*) from public.talk_hearts where post_id = coalesce(new.post_id, old.post_id)) where id = coalesce(new.post_id, old.post_id);
  return null;
end $$;
drop trigger if exists talk_hearts_count on public.talk_hearts;
create trigger talk_hearts_count after insert or delete on public.talk_hearts for each row execute function public.talk_heart_count();

-- 신고 3건이면 숨김
create or replace function public.talk_report_hide() returns trigger
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  select count(*) into c from public.talk_reports where kind = new.kind and target_id = new.target_id;
  if c >= 3 then
    if new.kind = 'post' then update public.talk_posts set hidden = true where id = new.target_id;
    elsif new.kind = 'reply' then update public.talk_replies set hidden = true where id = new.target_id;
    else update public.talk_letters set hidden = true where id = new.target_id; end if;
  end if;
  return null;
end $$;
drop trigger if exists talk_reports_hide on public.talk_reports;
create trigger talk_reports_hide after insert on public.talk_reports for each row execute function public.talk_report_hide();

-- 운영자 메모: 숨긴 글 보기 → select * from talk_posts where hidden; 되살리기 → update talk_posts set hidden=false where id=…;
-- 신고 목록 → select * from talk_reports order by created_at desc;
