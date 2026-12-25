-- 2026-12-25 16:04:36 KST · 다트: 관리자 제외 집계 연동
-- 첫 화면 공개 숫자 두 개만 반환. 기존 방문 기록/관리자 제외 목록은 비공개 유지.
-- 2026-12-25부터 일별 중복 제거된 누적 방문 합계.
create or replace function public.visit_stats() returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'today', count(*) filter (where v.visit_day = (now() at time zone 'Asia/Seoul')::date),
    'total', count(*) filter (where v.visit_day between date '2026-12-25' and (now() at time zone 'Asia/Seoul')::date))
  from public.site_visit_days v
  where v.visit_day between date '2026-12-25' and (now() at time zone 'Asia/Seoul')::date
    and not exists (select 1 from public.site_visit_excluded_browsers e where e.visitor_hash = v.visitor_hash);
$$;
revoke all on function public.visit_stats() from public, anon, authenticated;
grant execute on function public.visit_stats() to anon, authenticated;
