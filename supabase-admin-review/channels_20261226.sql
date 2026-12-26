-- 2026-12-26 다트 제작: 광고 채널 집계 (기존 방문자 원장 불변).
create table public.site_channel_visit_days (
 visit_day date not null, visitor_hash text not null check(visitor_hash ~ '^[0-9a-f]{64}$'),
 channel text not null check(channel in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct')),
 first_seen_at timestamptz not null default now(),
 primary key(visit_day,channel,visitor_hash)
);
alter table public.site_channel_visit_days enable row level security;
revoke all on public.site_channel_visit_days from public,anon,authenticated;
grant select,insert on public.site_channel_visit_days to service_role;
create table public.site_channel_click_days (
 click_day date not null, channel text not null check(channel in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct') and channel <> 'direct'),
 clicks bigint not null default 0 check(clicks>=0), primary key(click_day,channel)
);
alter table public.site_channel_click_days enable row level security;
revoke all on public.site_channel_click_days from public,anon,authenticated;
grant select,insert,update on public.site_channel_click_days to service_role;

create function public.record_site_channel_visit_v1(p_hash text,p_channel text) returns boolean
language plpgsql set search_path='' as $$
begin
 if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' or p_channel is null or p_channel not in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct') then return false; end if;
 if not public.record_site_visit_v1(p_hash) then return false; end if;
 if exists(select 1 from public.site_visit_excluded_browsers where visitor_hash=p_hash) then return true; end if;
 insert into public.site_channel_visit_days(visit_day,visitor_hash,channel)
 values ((clock_timestamp() at time zone 'Asia/Seoul')::date,p_hash,p_channel)
 on conflict do nothing;
 return true;
end; $$;
revoke all on function public.record_site_channel_visit_v1(text,text) from public,anon,authenticated;
grant execute on function public.record_site_channel_visit_v1(text,text) to service_role;
create function public.record_site_channel_click_v1(p_channel text) returns boolean
language plpgsql set search_path='' as $$
begin
 if p_channel is null or p_channel not in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct') or p_channel='direct' then return false; end if;
 insert into public.site_channel_click_days(click_day,channel,clicks)
 values ((clock_timestamp() at time zone 'Asia/Seoul')::date,p_channel,1)
 on conflict(click_day,channel) do update set clicks=public.site_channel_click_days.clicks+1;
 return true;
end; $$;
revoke all on function public.record_site_channel_click_v1(text) from public,anon,authenticated;
grant execute on function public.record_site_channel_click_v1(text) to service_role;
create function public.admin_channel_summary_v1(p_anchor date) returns jsonb
language sql stable set search_path='' as $$
 with channels(channel,ord) as (values ('youtube',1),('instagram',2),('tiktok',3),('threads',4),('danggeun',5),('kakao',6),('naver',7),('direct',8)),
 periods(period,start_day) as (values ('day',p_anchor),('week',date_trunc('week',p_anchor::timestamp)::date),('month',date_trunc('month',p_anchor::timestamp)::date),('year',date_trunc('year',p_anchor::timestamp)::date)),
 visits as (select v.channel,v.visit_day,count(*)::bigint as visitors from public.site_channel_visit_days v where v.visit_day<=p_anchor and not exists(select 1 from public.site_visit_excluded_browsers e where e.visitor_hash=v.visitor_hash) group by v.channel,v.visit_day),
 stats as (select p.period,p.start_day,c.channel,c.ord,
 coalesce((select sum(v.visitors) from visits v where v.channel=c.channel and v.visit_day between p.start_day and p_anchor),0) as visitors,
 case when c.channel='direct' then null else coalesce((select sum(t.clicks) from public.site_channel_click_days t where t.channel=c.channel and t.click_day between p.start_day and p_anchor),0) end as clicks
 from channels c cross join periods p)
 select jsonb_build_object('anchor',p_anchor,'first_visit',(select min(visit_day) from public.site_channel_visit_days),'first_click',(select min(click_day) from public.site_channel_click_days),'rows',(select jsonb_agg(to_jsonb(s) order by s.period,s.ord) from stats s))
 where p_anchor between date '2026-12-26' and (now() at time zone 'Asia/Seoul')::date;
$$;
revoke all on function public.admin_channel_summary_v1(date) from public,anon,authenticated;
grant execute on function public.admin_channel_summary_v1(date) to service_role;
