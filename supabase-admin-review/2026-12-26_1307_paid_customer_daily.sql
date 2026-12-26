-- 2026-12-26 13:07:00 KST 다트 제작
-- 관리자 승인 후에만 실행. 기존 admin-visits Edge 및 ACL 유지.
-- 사전 원문 백업: 아래 rollback 주석. 기존 DB 데이터/가격/결제 기능 변경 없음.
CREATE OR REPLACE FUNCTION public.admin_visit_summary_v1(p_anchor date, p_days integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  with eligible as (select v.* from public.site_visit_days v where not exists(select 1 from public.site_visit_excluded_browsers e where e.visitor_hash=v.visitor_hash)), bounds as (
    select p_anchor as day, date_trunc('week',p_anchor::timestamp)::date as week_start,
      date_trunc('month',p_anchor::timestamp)::date as month_start,
      date_trunc('year',p_anchor::timestamp)::date as year_start,
      p_anchor-(p_days-1) as range_start
    where p_days in (7,30,90,180,365) and p_anchor between date '2020-01-01' and (now() at time zone 'Asia/Seoul')::date
  ), totals as (
    select count(distinct v.visitor_hash) filter(where v.visit_day = b.day) as day,
      count(distinct v.visitor_hash) filter(where v.visit_day >= b.week_start) as week,
      count(distinct v.visitor_hash) filter(where v.visit_day >= b.month_start) as month,
      count(distinct v.visitor_hash) filter(where v.visit_day >= b.year_start) as year,
      (select count(*) from eligible lifetime where lifetime.visit_day between date '2026-12-25' and p_anchor) as lifetime
    from bounds b left join eligible v on v.visit_day between least(b.year_start,b.week_start) and b.day
  ), paid_by_day as (
    select (o.paid_at at time zone 'Asia/Seoul')::date as day,
           count(distinct nullif(lower(btrim(o.customer_email)),'')) as paid_customers
    from public.orders o cross join bounds b
    where o.paid_at >= (b.range_start::timestamp at time zone 'Asia/Seoul')
      and o.paid_at < ((b.day+1)::timestamp at time zone 'Asia/Seoul')
      and o.payment_provider='inicis' and o.payment_confirmed_at is not null
      and nullif(btrim(o.pg_tid),'') is not null and o.paid_amount>0 and o.paid_amount=o.amount
    group by 1
  ), daily as (
    select g::date as day, count(v.visitor_hash) as visitors, coalesce(p.paid_customers,0) as paid_customers
    from bounds b cross join lateral generate_series(b.range_start::timestamp,b.day::timestamp,interval '1 day') g
    left join eligible v on v.visit_day=g::date
    left join paid_by_day p on p.day=g::date
    group by g::date,p.paid_customers
  )
  select jsonb_build_object('anchor',b.day,'week_start',b.week_start,'month_start',b.month_start,'year_start',b.year_start,
    'first_recorded_at',(select min(first_seen_at) from public.site_visit_days),
    'totals',(select to_jsonb(t) from totals t),
    'daily',(select coalesce(jsonb_agg(to_jsonb(d) order by d.day),'[]'::jsonb) from daily d))
  from bounds b;
$function$

-- 원래 ACL: {postgres=X/postgres,service_role=X/postgres}
-- CREATE OR REPLACE preserves existing ACL; confirm after deploy service_role only.
/* rollback: run original definition below, if needed
CREATE OR REPLACE FUNCTION public.admin_visit_summary_v1(p_anchor date, p_days integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
  with eligible as (select v.* from public.site_visit_days v where not exists(select 1 from public.site_visit_excluded_browsers e where e.visitor_hash=v.visitor_hash)), bounds as (
    select p_anchor as day, date_trunc('week',p_anchor::timestamp)::date as week_start,
      date_trunc('month',p_anchor::timestamp)::date as month_start,
      date_trunc('year',p_anchor::timestamp)::date as year_start,
      p_anchor-(p_days-1) as range_start
    where p_days in (7,30,90,180,365) and p_anchor between date '2020-01-01' and (now() at time zone 'Asia/Seoul')::date
  ), totals as (
    select count(distinct v.visitor_hash) filter(where v.visit_day = b.day) as day,
      count(distinct v.visitor_hash) filter(where v.visit_day >= b.week_start) as week,
      count(distinct v.visitor_hash) filter(where v.visit_day >= b.month_start) as month,
      count(distinct v.visitor_hash) filter(where v.visit_day >= b.year_start) as year,
      (select count(*) from eligible lifetime where lifetime.visit_day between date '2026-12-25' and p_anchor) as lifetime
    from bounds b left join eligible v on v.visit_day between least(b.year_start,b.week_start) and b.day
  ), daily as (
    select g::date as day, count(v.visitor_hash) as visitors
    from bounds b cross join lateral generate_series(b.range_start::timestamp,b.day::timestamp,interval '1 day') g
    left join eligible v on v.visit_day=g::date
    group by g::date
  )
  select jsonb_build_object('anchor',b.day,'week_start',b.week_start,'month_start',b.month_start,'year_start',b.year_start,
    'first_recorded_at',(select min(first_seen_at) from public.site_visit_days),
    'totals',(select to_jsonb(t) from totals t),
    'daily',(select coalesce(jsonb_agg(to_jsonb(d) order by d.day),'[]'::jsonb) from daily d))
  from bounds b;
$function$

*/
