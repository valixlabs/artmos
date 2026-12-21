-- ARTMOS 콘텐츠 관리 (2026-12-21) — ARTMOS STUDIO 앱에서 전시 열기·닫기, 전시 정보, 오프라인 전시, 클럽을 고침
-- 먼저 있어야 함: docs/admin/schema.sql(admins·is_admin·admin_guard — 운영자 + 2단계 인증). 여러 번 돌려도 괜찮음.
-- 웹·앱은 public.site_content를 누구나 읽어 data/*.json 위에 덮어씀(js/live-content.js). 쓰기는 아래 admin_* 함수로만.
-- 표 비우면 예전처럼 파일(data/remote.json·cells.json·offline.json·clubs.json)만 씀.

-- ── 1. 공개 콘텐츠
create table if not exists public.site_content (
  kind       text not null check (kind in ('settings', 'cell', 'offline', 'club')),
  id         text not null check (id ~ '^[a-z0-9][a-z0-9-]{0,59}$'),
  data       jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (kind, id)
);
alter table public.site_content enable row level security;
drop policy if exists "anyone reads site content" on public.site_content;
create policy "anyone reads site content" on public.site_content for select to anon, authenticated using (true);
revoke all on public.site_content from anon, authenticated;
grant select (kind, id, data, updated_at) on public.site_content to anon, authenticated; -- updated_by(운영자 id)는 안 보임

-- 바꾼 기록(되돌릴 때 참고). 운영자 함수로만 읽음
create table if not exists public.site_content_log (
  id      bigserial primary key,
  kind    text not null,
  cid     text not null,
  op      text not null check (op in ('put', 'delete')),
  data    jsonb,
  at      timestamptz not null default now(),
  by_user uuid
);
alter table public.site_content_log enable row level security;
revoke all on public.site_content_log from anon, authenticated;

-- 내용 검사: 종류마다 받을 수 있는 칸만, 글자 수 제한
create or replace function public.site_content_check(p_kind text, p_id text, p_data jsonb) returns void
language plpgsql immutable set search_path = public as $$
declare k text; allowed text[]; v jsonb;
begin
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'ARTMOS_BAD_DATA'; end if;
  if octet_length(p_data::text) > 120000 then raise exception 'ARTMOS_TOO_BIG'; end if;
  if p_kind = 'settings' then
    if p_id <> 'remote' then raise exception 'ARTMOS_BAD_ID'; end if;
    allowed := array['closed', 'appOpen'];
    for k, v in select * from jsonb_each(p_data) loop
      if v <> 'null'::jsonb and (jsonb_typeof(v) <> 'array' or jsonb_array_length(v) > 200
         or exists (select 1 from jsonb_array_elements(v) e where jsonb_typeof(e) <> 'string' or e #>> '{}' !~ '^[a-z0-9][a-z0-9-]{0,59}$'))
      then raise exception 'ARTMOS_BAD_LIST'; end if;
    end loop;
  elsif p_kind = 'cell' then
    allowed := array['title', 'subtitle', 'artist', 'period', 'summary', 'status', 'poster', 'logo', 'order', 'i18n'];
    if p_data ? 'status' and p_data->>'status' not in ('open', 'soon', 'hidden') then raise exception 'ARTMOS_BAD_STATUS'; end if;
  elsif p_kind = 'offline' then
    allowed := array['status', 'title', 'artists', 'cells', 'venue', 'address', 'start', 'end', 'hours', 'fee', 'url', 'ticket', 'map', 'poster', 'note', 'i18n', 'deleted', 'order'];
  elsif p_kind = 'club' then
    allowed := array['status', 'artist', 'title', 'line', 'about', 'cells', 'venue', 'address', 'dates', 'price_krw', 'trial_krw', 'seats', 'gift', 'apply_url', 'map', 'i18n', 'deleted', 'order'];
  else raise exception 'ARTMOS_BAD_KIND'; end if;
  for k in select jsonb_object_keys(p_data) loop
    if not k = any(allowed) then raise exception 'ARTMOS_BAD_FIELD %', k; end if;
  end loop;
  -- 그림 주소: 저장소 안 assets/… 또는 https
  for k in select unnest(array['poster', 'logo']) loop
    if p_data ? k and coalesce(p_data->>k, '') <> '' and p_data->>k !~ '^(assets/[A-Za-z0-9._/-]+|https://[^\s"''<>]+)$' then raise exception 'ARTMOS_BAD_IMAGE'; end if;
  end loop;
  for k in select unnest(array['url', 'ticket', 'map', 'apply_url']) loop
    if p_data ? k and coalesce(p_data->>k, '') <> '' and p_data->>k !~ '^https://[^\s"''<>]+$' then raise exception 'ARTMOS_BAD_LINK'; end if;
  end loop;
end $$;

create or replace function public.admin_content_put(p_kind text, p_id text, p_data jsonb) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare t timestamptz := now();
begin
  perform public.admin_guard();
  if p_id !~ '^[a-z0-9][a-z0-9-]{0,59}$' then raise exception 'ARTMOS_BAD_ID'; end if;
  perform public.site_content_check(p_kind, p_id, p_data);
  insert into public.site_content (kind, id, data, updated_at, updated_by) values (p_kind, p_id, p_data, t, auth.uid())
  on conflict (kind, id) do update set data = excluded.data, updated_at = t, updated_by = auth.uid();
  insert into public.site_content_log (kind, cid, op, data, by_user) values (p_kind, p_id, 'put', p_data, auth.uid());
  return t;
end $$;

create or replace function public.admin_content_delete(p_kind text, p_id text) returns text
language plpgsql security definer set search_path = public as $$
begin
  perform public.admin_guard();
  delete from public.site_content where kind = p_kind and id = p_id;
  insert into public.site_content_log (kind, cid, op, data, by_user) values (p_kind, p_id, 'delete', null, auth.uid());
  return 'ok';
end $$;

create or replace function public.admin_content_log(p_limit int default 50)
returns table (kind text, cid text, op text, data jsonb, at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return query select l.kind, l.cid, l.op, l.data, l.at from public.site_content_log l order by l.id desc limit least(greatest(p_limit, 1), 300);
end $$;

-- ── 2. 스튜디오 초안(비공개 — 운영자만, 특허 출원 전 공개 금지). 초안 파일은 비공개 보관함 'studio'
create table if not exists public.studio_drafts (
  id         text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,59}$'),
  title      text not null check (char_length(title) <= 120),
  works      int not null default 0 check (works between 0 and 200),
  thumb      text check (thumb is null or (char_length(thumb) <= 120000 and thumb ~ '^data:image/(jpeg|png|webp);base64,')),
  path       text not null check (path ~ '^drafts/[a-z0-9-]+/[a-z0-9-]+\.json$'),
  bytes      int,
  status     text not null default 'draft' check (status in ('draft', 'ready')),
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.studio_drafts enable row level security;
drop policy if exists "admin studio drafts" on public.studio_drafts;
create policy "admin studio drafts" on public.studio_drafts for all to authenticated
  using (public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2')
  with check (public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
revoke all on public.studio_drafts from anon, authenticated;
grant select, insert, update, delete on public.studio_drafts to authenticated;

-- ── 3. 보관함: 'studio'(비공개, 초안 JSON 50MB) · 'content'(공개 그림 5MB — 포스터 등)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('studio', 'studio', false, 52428800, array['application/json'])
on conflict (id) do update set public = false, file_size_limit = 52428800, allowed_mime_types = array['application/json'];
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('content', 'content', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "admin studio files" on storage.objects;
create policy "admin studio files" on storage.objects for all to authenticated
  using (bucket_id = 'studio' and public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2')
  with check (bucket_id = 'studio' and public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
drop policy if exists "admin content upload" on storage.objects;
create policy "admin content upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'content' and public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
drop policy if exists "admin content change" on storage.objects;
create policy "admin content change" on storage.objects for update to authenticated
  using (bucket_id = 'content' and public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2');
drop policy if exists "admin content delete" on storage.objects;
create policy "admin content delete" on storage.objects for delete to authenticated
  using (bucket_id = 'content' and public.is_admin() and coalesce(auth.jwt() ->> 'aal', '') = 'aal2');

revoke all on function public.admin_content_put(text, text, jsonb), public.admin_content_delete(text, text), public.admin_content_log(int) from public, anon;
grant execute on function public.admin_content_put(text, text, jsonb), public.admin_content_delete(text, text), public.admin_content_log(int) to authenticated;
revoke all on function public.site_content_check(text, text, jsonb) from public, anon, authenticated;
