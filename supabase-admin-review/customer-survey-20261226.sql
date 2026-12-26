-- 2026-12-26 다트 제작, 검토 전용 SQL. 운영 DB에는 적용하지 않았다.
-- 날짜·브라우저별 HMAC으로 중복 응답을 막고 다른 날의 동일 브라우저를 연결하지 않는다.
begin;
create table if not exists public.customer_survey_v1 (
  response_day date not null check(response_day between date '2026-12-26' and date '2027-01-10'),
  created_at timestamptz not null default now(),
  browser_day_hash text not null check(browser_day_hash ~ '^[a-f0-9]{64}$'),
  surface text not null check(surface in ('saju','tarot_daily','tarot_spread')),
  q1 text not null check(q1 in ('good','normal','bad')),
  channel text check(channel in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','facebook')),
  q2 text check(q2 in ('social','search','friend')),
  q3 text not null check(q3 in ('yes','maybe','free_only')),
  opinion text check(opinion is null or (char_length(opinion) between 1 and 120 and btrim(opinion)=opinion)),
  primary key(response_day,browser_day_hash),
  check(response_day = (created_at at time zone 'Asia/Seoul')::date),
  check((channel is not null and q2 is null) or (channel is null and q2 is not null))
);
alter table public.customer_survey_v1 enable row level security;
revoke all on table public.customer_survey_v1 from public, anon, authenticated, service_role;
grant select, insert on table public.customer_survey_v1 to service_role;

create or replace function public.record_customer_survey_v1(
  p_day date,p_hash text,p_surface text,p_q1 text,p_channel text,p_q2 text,p_q3 text,p_opinion text
) returns text language plpgsql security invoker set search_path=pg_catalog,public as $$
declare today_kst date := (now() at time zone 'Asia/Seoul')::date; affected int;
begin
  if today_kst < date '2026-12-26' or today_kst > date '2027-01-10' then return 'closed'; end if;
  if p_day is distinct from today_kst then return 'day_changed'; end if;
  insert into public.customer_survey_v1(response_day,browser_day_hash,surface,q1,channel,q2,q3,opinion)
  values(today_kst,p_hash,p_surface,p_q1,p_channel,p_q2,p_q3,p_opinion)
  on conflict(response_day,browser_day_hash) do nothing;
  get diagnostics affected = row_count;
  return case when affected=1 then 'recorded' else 'duplicate' end;
end $$;
revoke all on function public.record_customer_survey_v1(date,text,text,text,text,text,text,text) from public, anon, authenticated;
grant execute on function public.record_customer_survey_v1(date,text,text,text,text,text,text,text) to service_role;

-- Aggregate counts are computed in SQL, not by fetching a capped set of rows. Opinions paginated.
create or replace function public.admin_customer_survey_summary_v1(p_page integer default 0)
returns jsonb language sql stable security invoker set search_path=pg_catalog,public as $$
with source as (select response_day,created_at,surface,q1,channel,q2,q3,opinion,browser_day_hash from public.customer_survey_v1),
summary as (select count(*) as total, count(opinion) as opinion_count from source),
answers as (
  select 'q1' as question,q1 as answer,count(*) as count from source group by q1
  union all select 'q2',coalesce(channel,q2),count(*) from source group by coalesce(channel,q2)
  union all select 'q3',q3,count(*) from source group by q3
  union all select 'surface',surface,count(*) from source group by surface
),
recent_opinions as (
  select response_day,created_at,surface,opinion,browser_day_hash from source where opinion is not null
  order by created_at desc,browser_day_hash asc limit 100 offset (greatest(0,least(coalesce(p_page,0),100000))::bigint * 100)
)
select jsonb_build_object(
 'total', (select total from summary),
 'opinion_count',(select opinion_count from summary),
 'answers',coalesce((select jsonb_agg(jsonb_build_object('question',question,'answer',answer,'count',count) order by question,answer) from answers),'[]'::jsonb),
 'opinions',coalesce((select jsonb_agg(jsonb_build_object('day',response_day,'submitted_kst',to_char(created_at at time zone 'Asia/Seoul','YYYY-MM-DD HH24:MI:SS'),'surface',surface,'opinion',opinion) order by created_at desc,browser_day_hash asc) from recent_opinions),'[]'::jsonb)
)
$$;
revoke all on function public.admin_customer_survey_summary_v1(integer) from public, anon, authenticated;
grant execute on function public.admin_customer_survey_summary_v1(integer) to service_role;
commit;
