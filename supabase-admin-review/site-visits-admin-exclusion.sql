-- 2026-12-25 다트: authenticated administrator browsers excluded without deleting history.
create table public.site_visit_excluded_browsers (
 visitor_hash text primary key check (visitor_hash ~ '^[0-9a-f]{64}$'),
 excluded_at timestamptz not null default now()
);
alter table public.site_visit_excluded_browsers enable row level security;
revoke all on public.site_visit_excluded_browsers from public, anon, authenticated;
grant select, insert on public.site_visit_excluded_browsers to service_role;
create function public.exclude_site_visit_browser_v1(p_hash text) returns boolean language plpgsql set search_path = '' as $$
begin
 if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then return false; end if;
 insert into public.site_visit_excluded_browsers(visitor_hash) values(p_hash) on conflict do nothing;
 return true;
end; $$;
revoke all on function public.exclude_site_visit_browser_v1(text) from public, anon, authenticated;
grant execute on function public.exclude_site_visit_browser_v1(text) to service_role;
CREATE OR REPLACE FUNCTION public.record_site_visit_v1(p_hash text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then return false; end if;
  if exists(select 1 from public.site_visit_excluded_browsers where visitor_hash=p_hash) then return true; end if;
  insert into public.site_visit_days (visit_day, visitor_hash)
    values ((clock_timestamp() at time zone 'Asia/Seoul')::date, p_hash)
    on conflict (visit_day, visitor_hash) do nothing;
  return true;
end;
$function$

;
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

;