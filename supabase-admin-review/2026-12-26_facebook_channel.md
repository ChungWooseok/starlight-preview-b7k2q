# 2026-12-26 18:39:07 KST 다트 제작
기준 main 27517a03d293a691588e951c0fd0d0e12518996f. Facebook, Instagram Reels, Threads 연속, 앞 두 카드 같은 행. 전체 8개 홍보 채널과 직접 방문 구분, 방문·클릭·합계 서버 지원. 노출과 채널별 결제 수는 미집계 유지. 고객 화면 파일은 수정하지 않음. Claude: assets/site-visit.js의 channelKeys에 'facebook' 추가, 최신 main에서 갱신 및 캐시 버전 적용. 서버 승인 후 홍보 링크 https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/channel-click?ch=facebook (직접 링크 https://사주도사.com/?ch=facebook). 읽기 전용 SQL 검증: 36 기간행, 18 일별행, 순서 및 합계. 실제 접속 미실행.

## SQL migration
```sql
ALTER TABLE public.site_channel_click_days DROP CONSTRAINT site_channel_click_days_channel_check, ADD CONSTRAINT site_channel_click_days_channel_check CHECK (channel IN ('facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver'));
ALTER TABLE public.site_channel_visit_days DROP CONSTRAINT site_channel_visit_days_channel_check, ADD CONSTRAINT site_channel_visit_days_channel_check CHECK (channel IN ('facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver','direct'));
CREATE OR REPLACE FUNCTION public.admin_channel_summary_v1(p_anchor date)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with channels(channel,ord) as (values ('facebook',1),('instagram',2),('threads',3),('youtube',4),('tiktok',5),('danggeun',6),('kakao',7),('naver',8),('direct',9)),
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
 else (select count(distinct v.visitor_hash) from eligible v where v.visit_day=d.day and (v.channel=c.channel or (c.channel='all' and v.channel in ('facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver')))) end as visitors,
 null::bigint as impressions,null::bigint as paid_customers
 from days d cross join daily_channels c cross join first_record f)
 select jsonb_build_object('anchor',p_anchor,'first_visit',(select min(visit_day) from public.site_channel_visit_days),'first_click',(select min(click_day) from public.site_channel_click_days),'rows',(select jsonb_agg(to_jsonb(s) order by s.period,s.ord) from stats s),'daily',(select jsonb_agg(to_jsonb(d) order by d.day,d.ord) from daily d))
 where p_anchor between date '2026-12-26' and (now() at time zone 'Asia/Seoul')::date;
$function$
;
CREATE OR REPLACE FUNCTION public.record_site_channel_click_v1(p_channel text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if p_channel is null or p_channel not in ('facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver','direct') or p_channel='direct' then return false; end if;
 insert into public.site_channel_click_days(click_day,channel,clicks)
 values ((clock_timestamp() at time zone 'Asia/Seoul')::date,p_channel,1)
 on conflict(click_day,channel) do update set clicks=public.site_channel_click_days.clicks+1;
 return true;
end; $function$
;
CREATE OR REPLACE FUNCTION public.record_site_channel_visit_v1(p_hash text, p_channel text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' or p_channel is null or p_channel not in ('facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver','direct') then return false; end if;
 if not public.record_site_visit_v1(p_hash) then return false; end if;
 if exists(select 1 from public.site_visit_excluded_browsers where visitor_hash=p_hash) then return true; end if;
 insert into public.site_channel_visit_days(visit_day,visitor_hash,channel)
 values ((clock_timestamp() at time zone 'Asia/Seoul')::date,p_hash,p_channel)
 on conflict do nothing;
 return true;
end; $function$
;
```
## SQL 롤백 원본
기존 채널 원장을 삭제하지 말 것. Facebook 기록이 생긴 뒤에는 제약 축소 대신 이전 코드만 복원하거나 별도 검토.
```sql
ALTER TABLE public.site_channel_click_days DROP CONSTRAINT site_channel_click_days_channel_check, ADD CONSTRAINT site_channel_click_days_channel_check CHECK (channel IN ('youtube','instagram','tiktok','threads','danggeun','kakao','naver'));
ALTER TABLE public.site_channel_visit_days DROP CONSTRAINT site_channel_visit_days_channel_check, ADD CONSTRAINT site_channel_visit_days_channel_check CHECK (channel IN ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct'));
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
$function$
;
CREATE OR REPLACE FUNCTION public.record_site_channel_click_v1(p_channel text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if p_channel is null or p_channel not in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct') or p_channel='direct' then return false; end if;
 insert into public.site_channel_click_days(click_day,channel,clicks)
 values ((clock_timestamp() at time zone 'Asia/Seoul')::date,p_channel,1)
 on conflict(click_day,channel) do update set clicks=public.site_channel_click_days.clicks+1;
 return true;
end; $function$
;
CREATE OR REPLACE FUNCTION public.record_site_channel_visit_v1(p_hash text, p_channel text)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' or p_channel is null or p_channel not in ('youtube','instagram','tiktok','threads','danggeun','kakao','naver','direct') then return false; end if;
 if not public.record_site_visit_v1(p_hash) then return false; end if;
 if exists(select 1 from public.site_visit_excluded_browsers where visitor_hash=p_hash) then return true; end if;
 insert into public.site_channel_visit_days(visit_day,visitor_hash,channel)
 values ((clock_timestamp() at time zone 'Asia/Seoul')::date,p_hash,p_channel)
 on conflict do nothing;
 return true;
end; $function$
;
```
## site-visit 변경본 (기존 v4)
```ts
// Anonymous, write-only visitor count. Optional verified user JWT identifies admin browsers; never stores user identity.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const allowed=(Deno.env.get('ADMIN_EMAILS')||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const origins=['https://xn--hq1bt8vba426f.com','https://www.xn--hq1bt8vba426f.com'];
const base=Deno.env.get('SUPABASE_URL')||'', secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
Deno.serve(async(req)=>{
  const origin=req.headers.get('origin')||'';
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':origins.includes(origin)?origin:origins[0],'Access-Control-Allow-Headers':'content-type, authorization','Access-Control-Allow-Methods':'POST, OPTIONS'};
  const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
  if(!origins.includes(origin))return reply(403,{ok:false});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return reply(405,{ok:false});
  if(!base||!secret)return reply(503,{ok:false});
  if(req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1')return reply(200,{ok:true,recorded:false});
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply(415,{ok:false});
  if(Number(req.headers.get('content-length')||0)>128)return reply(413,{ok:false});
  // Read at most 128 bytes; no submitted identifier, IP, URL or user agent is logged by this function.
  const reader=req.body?.getReader();if(!reader)return reply(400,{ok:false});
  let body='',size=0;const decoder=new TextDecoder();
  try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>128){await reader.cancel();return reply(413,{ok:false});}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}catch{return reply(400,{ok:false});}
  let b;try{b=JSON.parse(body)}catch{return reply(400,{ok:false});}
  if(!b||Object.keys(b).some(k=>!['id','channel'].includes(k))|| (b.channel!==undefined&&!["facebook","instagram","threads","youtube","tiktok","danggeun","kakao","naver","direct"].includes(b.channel))||typeof b.id!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.id)))return reply(400,{ok:false});
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.id.toLowerCase()));
  const hash=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
  const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const auth=req.headers.get('authorization');
  if(auth){
    const token=auth.match(/^Bearer\s+([^\s]+)$/i)?.[1];
    if(!token)return reply(401,{ok:false});
    const {data:account,error:authError}=await client.auth.getUser(token);
    if(authError||!account.user)return reply(401,{ok:false});
    if(!allowed.length)return reply(503,{ok:false});
    const internal=await client.from('analytics_excluded_accounts').select('user_id').eq('user_id',account.user.id).maybeSingle();
    if(internal.error)return reply(503,{ok:false});
    if(internal.data||(account.user.email_confirmed_at&&allowed.includes((account.user.email||'').toLowerCase()))){
      const excluded=await client.rpc('exclude_site_visit_browser_v1',{p_hash:hash});
      return excluded.error||excluded.data!==true?reply(503,{ok:false}):reply(200,{ok:true,recorded:false,excluded:true});
    }
  }
  const {data,error}=b.channel===undefined?await client.rpc('record_site_visit_v1',{p_hash:hash}):await client.rpc('record_site_channel_visit_v1',{p_hash:hash,p_channel:b.channel});
  return error||data!==true?reply(503,{ok:false}):reply(200,{ok:true,recorded:true});
});

```
## site-visit 원본 백업
```ts
// Anonymous, write-only visitor count. Optional verified user JWT identifies admin browsers; never stores user identity.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const allowed=(Deno.env.get('ADMIN_EMAILS')||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const origins=['https://xn--hq1bt8vba426f.com','https://www.xn--hq1bt8vba426f.com'];
const base=Deno.env.get('SUPABASE_URL')||'', secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
Deno.serve(async(req)=>{
  const origin=req.headers.get('origin')||'';
  const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':origins.includes(origin)?origin:origins[0],'Access-Control-Allow-Headers':'content-type, authorization','Access-Control-Allow-Methods':'POST, OPTIONS'};
  const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
  if(!origins.includes(origin))return reply(403,{ok:false});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return reply(405,{ok:false});
  if(!base||!secret)return reply(503,{ok:false});
  if(req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1')return reply(200,{ok:true,recorded:false});
  if(!req.headers.get('content-type')?.startsWith('application/json'))return reply(415,{ok:false});
  if(Number(req.headers.get('content-length')||0)>128)return reply(413,{ok:false});
  // Read at most 128 bytes; no submitted identifier, IP, URL or user agent is logged by this function.
  const reader=req.body?.getReader();if(!reader)return reply(400,{ok:false});
  let body='',size=0;const decoder=new TextDecoder();
  try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>128){await reader.cancel();return reply(413,{ok:false});}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}catch{return reply(400,{ok:false});}
  let b;try{b=JSON.parse(body)}catch{return reply(400,{ok:false});}
  if(!b||Object.keys(b).some(k=>!['id','channel'].includes(k))|| (b.channel!==undefined&&!["youtube","instagram","tiktok","threads","danggeun","kakao","naver","direct"].includes(b.channel))||typeof b.id!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.id)))return reply(400,{ok:false});
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.id.toLowerCase()));
  const hash=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
  const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const auth=req.headers.get('authorization');
  if(auth){
    const token=auth.match(/^Bearer\s+([^\s]+)$/i)?.[1];
    if(!token)return reply(401,{ok:false});
    const {data:account,error:authError}=await client.auth.getUser(token);
    if(authError||!account.user)return reply(401,{ok:false});
    if(!allowed.length)return reply(503,{ok:false});
    const internal=await client.from('analytics_excluded_accounts').select('user_id').eq('user_id',account.user.id).maybeSingle();
    if(internal.error)return reply(503,{ok:false});
    if(internal.data||(account.user.email_confirmed_at&&allowed.includes((account.user.email||'').toLowerCase()))){
      const excluded=await client.rpc('exclude_site_visit_browser_v1',{p_hash:hash});
      return excluded.error||excluded.data!==true?reply(503,{ok:false}):reply(200,{ok:true,recorded:false,excluded:true});
    }
  }
  const {data,error}=b.channel===undefined?await client.rpc('record_site_visit_v1',{p_hash:hash}):await client.rpc('record_site_channel_visit_v1',{p_hash:hash,p_channel:b.channel});
  return error||data!==true?reply(503,{ok:false}):reply(200,{ok:true,recorded:true});
});

```
## channel-click 변경본 (기존 v1)
```ts
// 2026-12-26 다트 제작. Clicks = server redirect requests, not unique people.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const channels=["facebook","instagram","threads","youtube","tiktok","danggeun","kakao","naver"];
const home='https://xn--hq1bt8vba426f.com/';
Deno.serve(async(req)=>{
 const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
 const u=new URL(req.url),ch=u.searchParams.get('ch')||'';
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405,headers});
 if(!channels.includes(ch))return new Response(null,{status:302,headers:{...headers,Location:home}});
 const ua=req.headers.get('user-agent')||'';
 const skip=req.method==='HEAD'||req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1'||/bot|crawler|spider|preview|headless/i.test(ua)||/prefetch|prerender/i.test((req.headers.get('sec-purpose')||'')+' '+(req.headers.get('purpose')||''));
 if(!skip){try{const client=createClient(Deno.env.get('SUPABASE_URL')||'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'',{auth:{persistSession:false,autoRefreshToken:false}});await client.rpc('record_site_channel_click_v1',{p_channel:ch});}catch{/* redirect even if measurement fails */}}
 return new Response(null,{status:302,headers:{...headers,Location:home+'?ch='+encodeURIComponent(ch)}});
});

```
## channel-click 원본 백업
```ts
// 2026-12-26 다트 제작. Clicks = server redirect requests, not unique people.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const channels=["youtube","instagram","tiktok","threads","danggeun","kakao","naver"];
const home='https://xn--hq1bt8vba426f.com/';
Deno.serve(async(req)=>{
 const headers={'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
 const u=new URL(req.url),ch=u.searchParams.get('ch')||'';
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response(null,{status:405,headers});
 if(!channels.includes(ch))return new Response(null,{status:302,headers:{...headers,Location:home}});
 const ua=req.headers.get('user-agent')||'';
 const skip=req.method==='HEAD'||req.headers.get('sec-gpc')==='1'||req.headers.get('dnt')==='1'||/bot|crawler|spider|preview|headless/i.test(ua)||/prefetch|prerender/i.test((req.headers.get('sec-purpose')||'')+' '+(req.headers.get('purpose')||''));
 if(!skip){try{const client=createClient(Deno.env.get('SUPABASE_URL')||'',Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'',{auth:{persistSession:false,autoRefreshToken:false}});await client.rpc('record_site_channel_click_v1',{p_channel:ch});}catch{/* redirect even if measurement fails */}}
 return new Response(null,{status:302,headers:{...headers,Location:home+'?ch='+encodeURIComponent(ch)}});
});

```
