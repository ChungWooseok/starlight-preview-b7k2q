-- 2026-12-26 13:27:50 KST 다트 제작. 승인 후 적용, 기존 관리자 전용 ACL 유지.
CREATE OR REPLACE FUNCTION public.admin_channel_summary_v1(p_anchor date)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with channels(channel,ord) as (values ('youtube',1),('instagram',2),('tiktok',3),('threads',4),('danggeun',5),('kakao',6),('naver',7),('direct',8)),
 periods(period,start_day) as (values ('day',p_anchor),('week',date_trunc('week',p_anchor::timestamp)::date),('month',date_trunc('month',p_anchor::timestamp)::date),('year',date_trunc('year',p_anchor::timestamp)::date)),
 visits as (select v.channel,v.visit_day,count(*)::bigint as visitors from public.site_channel_visit_days v where v.visit_day<=p_anchor and not exists(select 1 from public.site_visit_excluded_browsers e where e.visitor_hash=v.visitor_hash) group by v.channel,v.visit_day),
 stats as (select p.period,p.start_day,c.channel,c.ord,
 coalesce((select sum(v.visitors) from visits v where v.channel=c.channel and v.visit_day between p.start_day and p_anchor),0) as visitors,
 case when c.channel='direct' then null else coalesce((select sum(t.clicks) from public.site_channel_click_days t where t.channel=c.channel and t.click_day between p.start_day and p_anchor),0) end as clicks
 from channels c cross join periods p),
 days(day) as (values (p_anchor-1),(p_anchor)),
 first_record as (select min(visit_day) as day from public.site_channel_visit_days),
 eligible as (select v.visit_day,v.channel,v.visitor_hash from public.site_channel_visit_days v
 where v.visit_day between p_anchor-1 and p_anchor
 and not exists(select 1 from public.site_visit_excluded_browsers e where e.visitor_hash=v.visitor_hash)),
 daily_channels(channel,ord) as (select channel,ord from channels where channel<>'direct' union all select 'all',0),
 daily as (select d.day,c.channel,c.ord,
 case when f.day is null or d.day<f.day then null
 else (select count(distinct v.visitor_hash) from eligible v where v.visit_day=d.day and (v.channel=c.channel or (c.channel='all' and v.channel in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver')))) end as visitors,
 null::bigint as impressions,null::bigint as paid_customers
 from days d cross join daily_channels c cross join first_record f)
 select jsonb_build_object('anchor',p_anchor,'first_visit',(select min(visit_day) from public.site_channel_visit_days),'first_click',(select min(click_day) from public.site_channel_click_days),'rows',(select jsonb_agg(to_jsonb(s) order by s.period,s.ord) from stats s),'daily',(select jsonb_agg(to_jsonb(d) order by d.day,d.ord) from daily d))
 where p_anchor between date '2026-12-26' and (now() at time zone 'Asia/Seoul')::date;
$function$;

/* rollback: 기존 함수 원문
CREATE OR REPLACE FUNCTION public.admin_channel_summary_v1(p_anchor date)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with channels(channel,ord) as (values ('youtube',1),('instagram',2),('tiktok',3),('threads',4),('danggeun',5),('kakao',6),('naver',7),('direct',8)),
 periods(period,start_day) as (values ('day',p_anchor),('week',date_trunc('week',p_anchor::timestamp)::date),('month',date_trunc('month',p_anchor::timestamp)::date),('year',date_trunc('year',p_anchor::timestamp)::date)),
 visits as (select v.channel,v.visit_day,count(*)::bigint as visitors from public.site_channel_visit_days v where v.visit_day<=p_anchor and not exists(select 1 from public.site_visit_excluded_browsers e where e.visitor_hash=v.visitor_hash) group by v.channel,v.visit_day),
 stats as (select p.period,p.start_day,c.channel,c.ord,
 coalesce((select sum(v.visitors) from visits v where v.channel=c.channel and v.visit_day between p.start_day and p_anchor),0) as visitors,
 case when c.channel='direct' then null else coalesce((select sum(t.clicks) from public.site_channel_click_days t where t.channel=c.channel and t.click_day between p.start_day and p_anchor),0) end as clicks
 from channels c cross join periods p)
 select jsonb_build_object('anchor',p_anchor,'first_visit',(select min(visit_day) from public.site_channel_visit_days),'first_click',(select min(click_day) from public.site_channel_click_days),'rows',(select jsonb_agg(to_jsonb(s) order by s.period,s.ord) from stats s))
 where p_anchor between date '2026-12-26' and (now() at time zone 'Asia/Seoul')::date;
$function$;
*/
