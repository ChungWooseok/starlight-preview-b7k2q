-- 첫 화면 "오늘의 방문자 수" 버튼이 읽는 함수 (보여 주기 전용)
-- 세는 일은 site_visit_days(supabase-admin-review/site-visits.sql)가 이미 합니다.
-- Supabase → SQL Editor 에 통째로 붙여 넣고 Run 하세요(한 번만. 여러 번 해도 괜찮습니다).
-- 오늘 수와 2026-12-25 부터의 누적 수, 두 숫자만 누구에게나 내보냅니다.
create or replace function public.visit_stats() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'today', (select count(*) from public.site_visit_days where visit_day = (now() at time zone 'Asia/Seoul')::date),
    'total', (select count(*) from public.site_visit_days where visit_day between date '2026-12-25' and (now() at time zone 'Asia/Seoul')::date));
$$;
revoke all on function public.visit_stats() from public;
grant execute on function public.visit_stats() to anon, authenticated;
