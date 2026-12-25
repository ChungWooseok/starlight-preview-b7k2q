create or replace function public.admin_visit_summary_v1(p_anchor date,p_days integer)
returns jsonb language sql stable security invoker set search_path = ''
as $$
  with bounds as (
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
      (select count(*) from public.site_visit_days lifetime where lifetime.visit_day between date '2026-12-25' and p_anchor) as lifetime
    from bounds b left join public.site_visit_days v on v.visit_day between least(b.year_start,b.week_start) and b.day
  ), daily as (
    select g::date as day, count(v.visitor_hash) as visitors
    from bounds b cross join lateral generate_series(b.range_start::timestamp,b.day::timestamp,interval '1 day') g
    left join public.site_visit_days v on v.visit_day=g::date
    group by g::date
  )
  select jsonb_build_object('anchor',b.day,'week_start',b.week_start,'month_start',b.month_start,'year_start',b.year_start,
    'first_recorded_at',(select min(first_seen_at) from public.site_visit_days),
    'totals',(select to_jsonb(t) from totals t),
    'daily',(select coalesce(jsonb_agg(to_jsonb(d) order by d.day),'[]'::jsonb) from daily d))
  from bounds b;
$$;
revoke all on function public.admin_visit_summary_v1(date,integer) from public, anon, authenticated;
grant execute on function public.admin_visit_summary_v1(date,integer) to service_role;
