-- 방문자 수 (날짜별 합계만 저장. 이름·IP·계정은 저장하지 않음)
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run 하세요. 여러 번 실행해도 됩니다.
-- 켜고 끄기: Table Editor → visit_settings → show_on_home 을 true / false
-- 개업일 바꾸기: 같은 줄의 open_date

create table if not exists public.visit_days (
  day date primary key,
  visitors bigint not null default 0
);
create table if not exists public.visit_settings (
  id boolean primary key default true check (id),
  show_on_home boolean not null default false,
  open_date date not null default date '2026-12-24'
);
insert into public.visit_settings (id) values (true) on conflict (id) do nothing;

-- 표는 직접 읽고 쓸 수 없고, 아래 두 함수로만 닿습니다.
alter table public.visit_days enable row level security;
alter table public.visit_settings enable row level security;
revoke all on public.visit_days, public.visit_settings from anon, authenticated;

create or replace function public.record_visit() returns void
language sql security definer set search_path = '' as $$
  insert into public.visit_days as v (day, visitors)
  values ((now() at time zone 'Asia/Seoul')::date, 1)
  on conflict (day) do update set visitors = v.visitors + 1;
$$;

-- 꺼져 있으면 숫자를 내보내지 않습니다.
create or replace function public.visit_stats() returns json
language sql stable security definer set search_path = '' as $$
  select case when not s.show_on_home then json_build_object('show', false)
  else json_build_object(
    'show', true,
    'today', coalesce((select visitors from public.visit_days where day = (now() at time zone 'Asia/Seoul')::date), 0),
    'total', coalesce((select sum(visitors) from public.visit_days where day >= s.open_date), 0))
  end
  from public.visit_settings s;
$$;

revoke all on function public.record_visit(), public.visit_stats() from public;
grant execute on function public.record_visit(), public.visit_stats() to anon, authenticated;
