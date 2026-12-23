-- REVIEW ONLY. Do not apply to production until real auth, result API and tests are approved.
-- Base: main 195e5fe, 2026-12-23. Additive, no orders/credits/PG mutations.
begin;
create schema if not exists sajudo_member_private;
revoke all on schema sajudo_member_private from public, anon, authenticated;
grant usage on schema sajudo_member_private to authenticated, service_role;
create table if not exists sajudo_member_private.welcome_gifts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now(),
  reserved_for uuid,
  reservation_expires_at timestamptz,
  spent_at timestamptz,
  spent_request uuid,
  check ((reserved_for is null) = (reservation_expires_at is null)),
  check ((spent_at is null) = (spent_request is null)),
  check (spent_at is null or reserved_for is null)
);
create table if not exists sajudo_member_private.welcome_readings (
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  created_at timestamptz not null default now(),
  primary key (user_id, request_id)
);
alter table sajudo_member_private.welcome_gifts enable row level security;
alter table sajudo_member_private.welcome_readings enable row level security;
revoke all on all tables in schema sajudo_member_private from public, anon, authenticated;

create or replace function sajudo_member_private.verified_user()
returns uuid language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or not exists(select 1 from auth.users where id=u and not is_anonymous)
      or not exists(select 1 from auth.identities where user_id=u and provider in ('kakao','google')) then
    raise exception 'verified Kakao or Google membership required' using errcode='42501';
  end if;
  return u;
end; $$;
revoke all on function sajudo_member_private.verified_user() from public, anon, authenticated;

create or replace function sajudo_member_private.gift_claim()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := sajudo_member_private.verified_user(); n integer; g sajudo_member_private.welcome_gifts%rowtype;
begin
  insert into sajudo_member_private.welcome_gifts(user_id) values(u) on conflict(user_id) do nothing;
  get diagnostics n = row_count;
  select * into strict g from sajudo_member_private.welcome_gifts where user_id=u for update;
  return jsonb_build_object('newly_claimed',n=1,'balance',case when g.spent_at is null then 100 else 0 end,
    'state',case when g.spent_at is not null then 'spent' when g.reservation_expires_at>now() then 'reserved' else 'ready' end,
    'expires_at',g.reservation_expires_at);
end; $$;
revoke all on function sajudo_member_private.gift_claim() from public, anon;
grant execute on function sajudo_member_private.gift_claim() to authenticated;

create or replace function sajudo_member_private.gift_reserve(p_request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := sajudo_member_private.verified_user(); g sajudo_member_private.welcome_gifts%rowtype;
begin
  if p_request is null then raise exception 'request id required'; end if;
  select * into g from sajudo_member_private.welcome_gifts where user_id=u for update;
  if not found then raise exception 'gift must be claimed'; end if;
  if g.spent_at is not null then
    return jsonb_build_object('state','spent','same_request',g.spent_request=p_request,'balance',0);
  end if;
  if g.reservation_expires_at>now() then
    if g.reserved_for=p_request then return jsonb_build_object('state','reserved','expires_at',g.reservation_expires_at); end if;
    return jsonb_build_object('state','busy','expires_at',g.reservation_expires_at);
  end if;
  update sajudo_member_private.welcome_gifts
    set reserved_for=p_request,reservation_expires_at=now()+interval '15 minutes' where user_id=u;
  return jsonb_build_object('state','reserved','expires_at',now()+interval '15 minutes');
end; $$;
revoke all on function sajudo_member_private.gift_reserve(uuid) from public, anon;
grant execute on function sajudo_member_private.gift_reserve(uuid) to authenticated;

create or replace function sajudo_member_private.gift_release(p_request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := sajudo_member_private.verified_user(); n integer;
begin
  update sajudo_member_private.welcome_gifts
    set reserved_for=null,reservation_expires_at=null
    where user_id=u and reserved_for=p_request and spent_at is null;
  get diagnostics n=row_count;
  return jsonb_build_object('released',n=1);
end; $$;
revoke all on function sajudo_member_private.gift_release(uuid) from public, anon;
grant execute on function sajudo_member_private.gift_release(uuid) to authenticated;

-- Only a trusted result-generation server calls this. Never expose the service-role key.
-- Persist the generated result AND consume the gift atomically, never after an unsuccessful generation.
create or replace function sajudo_member_private.gift_finish(p_user uuid,p_request uuid,p_result jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare g sajudo_member_private.welcome_gifts%rowtype;
begin
  if p_user is null or p_request is null or p_result is null or jsonb_typeof(p_result) <> 'object'
     or jsonb_typeof(p_result->'cards') is distinct from 'array'
     or coalesce(length(p_result->>'summary'),0)<1 then
    raise exception 'valid server result required';
  end if;
  if jsonb_array_length(p_result->'cards')<>3 then raise exception 'exactly three cards required'; end if;
  select * into strict g from sajudo_member_private.welcome_gifts where user_id=p_user for update;
  if g.spent_at is not null then
    if g.spent_request=p_request and exists(select 1 from sajudo_member_private.welcome_readings where user_id=p_user and request_id=p_request) then
      return jsonb_build_object('state','spent','balance',0);
    end if;
    raise exception 'gift already spent';
  end if;
  if g.reserved_for is distinct from p_request or g.reservation_expires_at<=now() then
    raise exception 'reservation invalid or expired';
  end if;
  insert into sajudo_member_private.welcome_readings(user_id,request_id,payload) values(p_user,p_request,p_result);
  update sajudo_member_private.welcome_gifts
    set spent_at=now(),spent_request=p_request,reserved_for=null,reservation_expires_at=null where user_id=p_user;
  return jsonb_build_object('state','spent','balance',0);
end; $$;
revoke all on function sajudo_member_private.gift_finish(uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function sajudo_member_private.gift_finish(uuid,uuid,jsonb) to service_role;

create or replace function sajudo_member_private.gift_result(p_request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := sajudo_member_private.verified_user(); v jsonb;
begin
  select r.payload into v from sajudo_member_private.welcome_readings r
    join sajudo_member_private.welcome_gifts g on g.user_id=r.user_id and g.spent_request=r.request_id
    where r.user_id=u and r.request_id=p_request;
  if not found then raise exception 'result unavailable' using errcode='42501'; end if;
  return v;
end; $$;
revoke all on function sajudo_member_private.gift_result(uuid) from public, anon;
grant execute on function sajudo_member_private.gift_result(uuid) to authenticated;

-- Public PostgREST RPC wrappers are SECURITY INVOKER. Private schema is not an exposed API schema.
create or replace function public.sajudo_welcome_claim() returns jsonb
language sql security invoker set search_path='' as $$select sajudo_member_private.gift_claim()$$;
create or replace function public.sajudo_welcome_reserve(p_request uuid) returns jsonb
language sql security invoker set search_path='' as $$select sajudo_member_private.gift_reserve(p_request)$$;
create or replace function public.sajudo_welcome_release(p_request uuid) returns jsonb
language sql security invoker set search_path='' as $$select sajudo_member_private.gift_release(p_request)$$;
create or replace function public.sajudo_welcome_result(p_request uuid) returns jsonb
language sql security invoker set search_path='' as $$select sajudo_member_private.gift_result(p_request)$$;
create or replace function public.sajudo_welcome_finish(p_user uuid,p_request uuid,p_result jsonb) returns jsonb
language sql security invoker set search_path='' as $$select sajudo_member_private.gift_finish(p_user,p_request,p_result)$$;
revoke all on function public.sajudo_welcome_claim() from public, anon;
revoke all on function public.sajudo_welcome_reserve(uuid) from public, anon;
revoke all on function public.sajudo_welcome_release(uuid) from public, anon;
revoke all on function public.sajudo_welcome_result(uuid) from public, anon;
revoke all on function public.sajudo_welcome_finish(uuid,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.sajudo_welcome_claim() to authenticated;
grant execute on function public.sajudo_welcome_reserve(uuid) to authenticated;
grant execute on function public.sajudo_welcome_release(uuid) to authenticated;
grant execute on function public.sajudo_welcome_result(uuid) to authenticated;
grant execute on function public.sajudo_welcome_finish(uuid,uuid,jsonb) to service_role;
commit;
