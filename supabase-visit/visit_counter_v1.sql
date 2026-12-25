-- 첫 화면 방문자 수 버튼 (보여 주기 전용)
-- 세는 일은 supabase-admin-review/site-visits.sql 의 site_visit_days 가 이미 합니다(먼저 적용되어 있어야 함).
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run 하세요. 여러 번 실행해도 됩니다.
-- 켜고 끄기: Table Editor → visit_settings → show_on_home 을 true / false
-- 개업일 바꾸기: 같은 줄의 open_date (첫 화면 숫자에만 적용. 관리자 화면은 2026-12-25 고정)

create table if not exists public.visit_settings (
  id boolean primary key default true check (id),
  show_on_home boolean not null default false,
  open_date date not null default date '2026-12-25'
);
insert into public.visit_settings (id) values (true) on conflict (id) do nothing;
alter table public.visit_settings enable row level security;
revoke all on public.visit_settings from anon, authenticated;

-- 예전 파일이 만들었을 수 있는 따로 세는 함수는 없앱니다.
drop function if exists public.record_visit();

-- 꺼져 있으면 숫자를 내보내지 않습니다. 켜져 있어도 합계 두 개만 내보냅니다.
create or replace function public.visit_stats() returns json
language sql stable security definer set search_path = '' as $$
  select case when not s.show_on_home then json_build_object('show', false)
  else json_build_object(
    'show', true,
    'today', (select count(*) from public.site_visit_days where visit_day = (now() at time zone 'Asia/Seoul')::date),
    'total', (select count(*) from public.site_visit_days where visit_day between s.open_date and (now() at time zone 'Asia/Seoul')::date))
  end
  from public.visit_settings s;
$$;
revoke all on function public.visit_stats() from public;
grant execute on function public.visit_stats() to anon, authenticated;
