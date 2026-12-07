-- ARTMOS 보안 고침 (2026-12-07) — Supabase → SQL Editor에 이 파일 전체를 붙여 넣고 Run. 여러 번 돌려도 괜찮음.
-- 이미 돌린 docs/talk/schema.sql·docs/shop/schema.sql 에도 같은 내용이 들어 있음(새로 만들 때는 그 파일만 돌리면 됨).
-- 1) 피드 글·댓글 시각은 서버가 정함: 보낸 created_at으로 도배 제한(5초·10초)을 피하거나 글을 맨 위에 고정하지 못하게
-- 2) 작품 소장: 한 계정의 결제 대기 주문은 3개까지(한 사람이 판매 작품을 모두 30분씩 묶어 두지 못하게)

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

create or replace function public.hold_work(p_work text, p_order text, p_user uuid, p_cell text, p_buyer jsonb, p_test boolean)
returns public.orders
language plpgsql security definer set search_path = public as $$
declare w public.works; o public.orders;
begin
  perform release_holds();
  update orders set buyer = p_buyer, hold_until = now() + interval '30 minutes'
   where order_id = (select order_id from orders where user_id = p_user and work_id = p_work and status = 'pending' and hold_until > now() order by created_at desc limit 1)
  returning * into o;
  if o.order_id is not null then return o; end if;
  -- 2026-12-07 보안: 한 계정이 작품을 모두 잡아 두지 못하게 결제 대기 주문은 3개까지
  if (select count(*) from orders where user_id = p_user and status = 'pending' and hold_until > now()) >= 3 then
    raise exception 'ARTMOS_TOO_MANY_HOLDS';
  end if;
  update works set
    edition_left = case when edition_left is null then null else edition_left - 1 end,
    status = case when edition_left is null or edition_left - 1 = 0 then 'reserved' else 'available' end,
    updated_at = now()
  where work_id = p_work and status = 'available' and (edition_left is null or edition_left > 0)
    and (p_test or not test_only)
  returning * into w;
  if w.work_id is null then return null; end if;
  insert into orders (order_id, user_id, work_id, cell_id, amount_krw, hold_until, test, buyer)
  values (p_order, p_user, w.work_id, coalesce(p_cell, w.cell_id), w.price_krw + w.shipping_krw, now() + interval '30 minutes', p_test, p_buyer)
  returning * into o;
  return o;
end $$;

-- 서버(서비스 키)만 부르게 다시 막아 둠
revoke execute on function public.hold_work(text, text, uuid, text, jsonb, boolean) from public, anon, authenticated;
