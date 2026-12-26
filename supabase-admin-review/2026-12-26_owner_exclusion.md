# 2026-12-26 18:24:38 KST 다트 제작
기준 main e93acf7fe6bc96a43eec327698226382db00f91a, site-visit v3. 고객 화면·결제 변경 없음. 내부 테스트 계정의 가입 및 이용권 활동만 고객 집계 제외. 원장 및 실제 금액 보존. 계정 UUID는 보호된 DB에 별도 등록. 과거 익명 방문은 로그인 상태로 해당 브라우저를 다시 열어야 제외됨. 익명 클릭 합계는 소급 분리 불가.

## Migration
```sql
CREATE TABLE IF NOT EXISTS public.analytics_excluded_accounts (user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, excluded_at timestamptz NOT NULL DEFAULT now());
ALTER TABLE public.analytics_excluded_accounts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.analytics_excluded_accounts FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON public.analytics_excluded_accounts TO service_role;

CREATE OR REPLACE FUNCTION public.admin_report_v1(p_anchor date, p_days integer, p_page integer, p_status text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
WITH args AS (
  SELECT p_anchor AS anchor, greatest(1,least(coalesce(p_days,180),366)) AS days,
         greatest(0,least(coalesce(p_page,0),1000000)) AS page,
         coalesce(p_status,'all') AS filter
), bounds AS (
  SELECT *, anchor - (days-1) AS first_day, (anchor+1)::timestamp AT TIME ZONE 'Asia/Seoul' AS until_ts,
         (anchor-(days-1))::timestamp AT TIME ZONE 'Asia/Seoul' AS since_ts
  FROM args WHERE anchor IS NOT NULL
), money_events AS (
  SELECT paid_at AS ts, paid_amount::bigint AS gross, 0::bigint AS refunds, 1 AS approvals, 0 AS refund_count
  FROM public.orders WHERE paid_at IS NOT NULL AND paid_amount > 0
  UNION ALL
  SELECT refunded_at,0::bigint,refund_amount::bigint,0,1
  FROM public.orders WHERE refunded_at IS NOT NULL AND refund_amount > 0
), dates AS (
  SELECT first_day + n AS day FROM bounds, generate_series(0,days-1) n
), totals_by_day AS (
  SELECT (m.ts AT TIME ZONE 'Asia/Seoul')::date AS day, sum(gross) gross,sum(refunds) refunds,sum(approvals) approvals,sum(refund_count) refund_count
  FROM money_events m, bounds b WHERE m.ts >= least(b.since_ts,date_trunc('year',b.anchor)::timestamp AT TIME ZONE 'Asia/Seoul') AND m.ts < b.until_ts
  GROUP BY 1
), daily AS (
  SELECT d.day,coalesce(t.gross,0) gross,coalesce(t.refunds,0) refunds,coalesce(t.approvals,0) approvals,coalesce(t.refund_count,0) refund_count
  FROM dates d LEFT JOIN totals_by_day t USING(day)
), periods AS (
  SELECT 'day' AS period, anchor AS start,anchor AS finish FROM bounds
  UNION ALL SELECT 'month',date_trunc('month',anchor)::date,anchor FROM bounds
  UNION ALL SELECT 'year',date_trunc('year',anchor)::date,anchor FROM bounds
), stats AS (
  SELECT p.period,p.start,p.finish,coalesce(sum(t.gross),0) gross,coalesce(sum(t.refunds),0) refunds,
         coalesce(sum(t.approvals),0) approvals,coalesce(sum(t.refund_count),0) refund_count
  FROM periods p LEFT JOIN totals_by_day t ON t.day BETWEEN p.start AND p.finish GROUP BY 1,2,3
), events AS (
 SELECT 'order:'||o.id AS event_id,o.created_at AS ts,'주문 접수' AS event,'접수' AS status,o.order_no AS ref,
   coalesce(o.customer_name,'') AS customer,o.customer_email AS order_email,NULL::uuid AS user_id,
   coalesce(o.teacher,'') AS teacher,o.plan AS service,o.amount AS listed_amount,NULL::integer AS paid,NULL::integer AS refund,NULL::integer AS ticket
 FROM public.orders o
 UNION ALL
 SELECT 'paid:'||o.id,o.paid_at,'결제 승인','성공',o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,o.paid_amount,NULL,NULL
 FROM public.orders o WHERE o.paid_at IS NOT NULL AND o.paid_amount > 0
 UNION ALL
 SELECT 'refund:'||o.id,o.refunded_at,'환불 완료','환불',o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,NULL,o.refund_amount,NULL
 FROM public.orders o WHERE o.refunded_at IS NOT NULL AND o.refund_amount > 0
 UNION ALL
 SELECT 'issue:'||o.id,o.issued_at,'결과지 발행','성공',o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,NULL,NULL,NULL
 FROM public.orders o WHERE o.issued_at IS NOT NULL
 UNION ALL
 SELECT 'state:'||o.id,o.updated_at,CASE o.status WHEN 'failed' THEN '결제 실패' WHEN 'issue_failed' THEN '발행 실패' ELSE '주문 취소' END,
 CASE WHEN o.status='cancelled' THEN '취소' ELSE '실패' END,o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,NULL,NULL,NULL
 FROM public.orders o WHERE o.status IN ('failed','issue_failed','cancelled')
 UNION ALL
 SELECT 'member:'||m.id,m.joined_at,'회원 가입','성공',NULL,coalesce(m.nickname,''),NULL,m.id,'','회원 가입',NULL,NULL,NULL,NULL
 FROM public.members m WHERE NOT EXISTS (SELECT 1 FROM public.analytics_excluded_accounts x WHERE x.user_id=m.id)
 UNION ALL
 SELECT 'ticket:'||l.id,l.created_at,CASE WHEN l.amount<0 THEN '타로 이용권 사용' ELSE '이용권 지급' END,'기록됨',NULL,coalesce(m.nickname,''),NULL,l.user_id,'',l.reason,NULL,NULL,NULL,l.amount
 FROM public.star_ledger l LEFT JOIN public.members m ON m.id=l.user_id WHERE NOT EXISTS (SELECT 1 FROM public.analytics_excluded_accounts x WHERE x.user_id=l.user_id)
), scoped AS (
 SELECT e.* FROM events e,bounds b WHERE e.ts>=b.since_ts AND e.ts<b.until_ts
), filtered AS (
 SELECT s.* FROM scoped s,bounds b WHERE b.filter='all' OR s.status=b.filter
), page_rows AS (
 SELECT * FROM filtered ORDER BY ts DESC,event_id DESC LIMIT 50 OFFSET (SELECT page*50 FROM bounds)
)
SELECT jsonb_build_object(
 'daily',coalesce((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.day) FROM daily d),'[]'::jsonb),
 'stats',coalesce((SELECT jsonb_agg(to_jsonb(s)||jsonb_build_object(
   'orders_count',c.orders_count,'issues',c.issues,'failures',c.failures,'tarot_uses',c.tarot_uses,'members',c.members
 )) FROM stats s CROSS JOIN LATERAL (
   SELECT count(*) FILTER (WHERE event='주문 접수') orders_count,
          count(*) FILTER (WHERE event='결과지 발행') issues,
          count(*) FILTER (WHERE status='실패') failures,
          count(*) FILTER (WHERE event='타로 이용권 사용') tarot_uses,
          count(*) FILTER (WHERE event='회원 가입') members
   FROM events e WHERE e.ts >= s.start::timestamp AT TIME ZONE 'Asia/Seoul'
      AND e.ts < (s.finish+1)::timestamp AT TIME ZONE 'Asia/Seoul'
 ) c),'[]'::jsonb),
 'event_counts',(SELECT coalesce(jsonb_object_agg(status,n),'{}'::jsonb) FROM (SELECT status,count(*) n FROM scoped GROUP BY status) q),
 'total',(SELECT count(*) FROM filtered),
 'events',coalesce((SELECT jsonb_agg(to_jsonb(r) ORDER BY r.ts DESC,r.event_id DESC) FROM page_rows r),'[]'::jsonb)
);
$function$
;
```
## site-visit 변경본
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
## 롤백: 기존 SQL
```sql
CREATE OR REPLACE FUNCTION public.admin_report_v1(p_anchor date, p_days integer, p_page integer, p_status text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
WITH args AS (
  SELECT p_anchor AS anchor, greatest(1,least(coalesce(p_days,180),366)) AS days,
         greatest(0,least(coalesce(p_page,0),1000000)) AS page,
         coalesce(p_status,'all') AS filter
), bounds AS (
  SELECT *, anchor - (days-1) AS first_day, (anchor+1)::timestamp AT TIME ZONE 'Asia/Seoul' AS until_ts,
         (anchor-(days-1))::timestamp AT TIME ZONE 'Asia/Seoul' AS since_ts
  FROM args WHERE anchor IS NOT NULL
), money_events AS (
  SELECT paid_at AS ts, paid_amount::bigint AS gross, 0::bigint AS refunds, 1 AS approvals, 0 AS refund_count
  FROM public.orders WHERE paid_at IS NOT NULL AND paid_amount > 0
  UNION ALL
  SELECT refunded_at,0::bigint,refund_amount::bigint,0,1
  FROM public.orders WHERE refunded_at IS NOT NULL AND refund_amount > 0
), dates AS (
  SELECT first_day + n AS day FROM bounds, generate_series(0,days-1) n
), totals_by_day AS (
  SELECT (m.ts AT TIME ZONE 'Asia/Seoul')::date AS day, sum(gross) gross,sum(refunds) refunds,sum(approvals) approvals,sum(refund_count) refund_count
  FROM money_events m, bounds b WHERE m.ts >= least(b.since_ts,date_trunc('year',b.anchor)::timestamp AT TIME ZONE 'Asia/Seoul') AND m.ts < b.until_ts
  GROUP BY 1
), daily AS (
  SELECT d.day,coalesce(t.gross,0) gross,coalesce(t.refunds,0) refunds,coalesce(t.approvals,0) approvals,coalesce(t.refund_count,0) refund_count
  FROM dates d LEFT JOIN totals_by_day t USING(day)
), periods AS (
  SELECT 'day' AS period, anchor AS start,anchor AS finish FROM bounds
  UNION ALL SELECT 'month',date_trunc('month',anchor)::date,anchor FROM bounds
  UNION ALL SELECT 'year',date_trunc('year',anchor)::date,anchor FROM bounds
), stats AS (
  SELECT p.period,p.start,p.finish,coalesce(sum(t.gross),0) gross,coalesce(sum(t.refunds),0) refunds,
         coalesce(sum(t.approvals),0) approvals,coalesce(sum(t.refund_count),0) refund_count
  FROM periods p LEFT JOIN totals_by_day t ON t.day BETWEEN p.start AND p.finish GROUP BY 1,2,3
), events AS (
 SELECT 'order:'||o.id AS event_id,o.created_at AS ts,'주문 접수' AS event,'접수' AS status,o.order_no AS ref,
   coalesce(o.customer_name,'') AS customer,o.customer_email AS order_email,NULL::uuid AS user_id,
   coalesce(o.teacher,'') AS teacher,o.plan AS service,o.amount AS listed_amount,NULL::integer AS paid,NULL::integer AS refund,NULL::integer AS ticket
 FROM public.orders o
 UNION ALL
 SELECT 'paid:'||o.id,o.paid_at,'결제 승인','성공',o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,o.paid_amount,NULL,NULL
 FROM public.orders o WHERE o.paid_at IS NOT NULL AND o.paid_amount > 0
 UNION ALL
 SELECT 'refund:'||o.id,o.refunded_at,'환불 완료','환불',o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,NULL,o.refund_amount,NULL
 FROM public.orders o WHERE o.refunded_at IS NOT NULL AND o.refund_amount > 0
 UNION ALL
 SELECT 'issue:'||o.id,o.issued_at,'결과지 발행','성공',o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,NULL,NULL,NULL
 FROM public.orders o WHERE o.issued_at IS NOT NULL
 UNION ALL
 SELECT 'state:'||o.id,o.updated_at,CASE o.status WHEN 'failed' THEN '결제 실패' WHEN 'issue_failed' THEN '발행 실패' ELSE '주문 취소' END,
 CASE WHEN o.status='cancelled' THEN '취소' ELSE '실패' END,o.order_no,coalesce(o.customer_name,''),o.customer_email,NULL,o.teacher,o.plan,o.amount,NULL,NULL,NULL
 FROM public.orders o WHERE o.status IN ('failed','issue_failed','cancelled')
 UNION ALL
 SELECT 'member:'||m.id,m.joined_at,'회원 가입','성공',NULL,coalesce(m.nickname,''),NULL,m.id,'','회원 가입',NULL,NULL,NULL,NULL
 FROM public.members m
 UNION ALL
 SELECT 'ticket:'||l.id,l.created_at,CASE WHEN l.amount<0 THEN '타로 이용권 사용' ELSE '이용권 지급' END,'기록됨',NULL,coalesce(m.nickname,''),NULL,l.user_id,'',l.reason,NULL,NULL,NULL,l.amount
 FROM public.star_ledger l LEFT JOIN public.members m ON m.id=l.user_id
), scoped AS (
 SELECT e.* FROM events e,bounds b WHERE e.ts>=b.since_ts AND e.ts<b.until_ts
), filtered AS (
 SELECT s.* FROM scoped s,bounds b WHERE b.filter='all' OR s.status=b.filter
), page_rows AS (
 SELECT * FROM filtered ORDER BY ts DESC,event_id DESC LIMIT 50 OFFSET (SELECT page*50 FROM bounds)
)
SELECT jsonb_build_object(
 'daily',coalesce((SELECT jsonb_agg(to_jsonb(d) ORDER BY d.day) FROM daily d),'[]'::jsonb),
 'stats',coalesce((SELECT jsonb_agg(to_jsonb(s)||jsonb_build_object(
   'orders_count',c.orders_count,'issues',c.issues,'failures',c.failures,'tarot_uses',c.tarot_uses,'members',c.members
 )) FROM stats s CROSS JOIN LATERAL (
   SELECT count(*) FILTER (WHERE event='주문 접수') orders_count,
          count(*) FILTER (WHERE event='결과지 발행') issues,
          count(*) FILTER (WHERE status='실패') failures,
          count(*) FILTER (WHERE event='타로 이용권 사용') tarot_uses,
          count(*) FILTER (WHERE event='회원 가입') members
   FROM events e WHERE e.ts >= s.start::timestamp AT TIME ZONE 'Asia/Seoul'
      AND e.ts < (s.finish+1)::timestamp AT TIME ZONE 'Asia/Seoul'
 ) c),'[]'::jsonb),
 'event_counts',(SELECT coalesce(jsonb_object_agg(status,n),'{}'::jsonb) FROM (SELECT status,count(*) n FROM scoped GROUP BY status) q),
 'total',(SELECT count(*) FROM filtered),
 'events',coalesce((SELECT jsonb_agg(to_jsonb(r) ORDER BY r.ts DESC,r.event_id DESC) FROM page_rows r),'[]'::jsonb)
);
$function$
;
```
## 롤백: 기존 site-visit v3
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
    if(account.user.email_confirmed_at&&allowed.includes((account.user.email||'').toLowerCase())){
      const excluded=await client.rpc('exclude_site_visit_browser_v1',{p_hash:hash});
      return excluded.error||excluded.data!==true?reply(503,{ok:false}):reply(200,{ok:true,recorded:false,excluded:true});
    }
  }
  const {data,error}=b.channel===undefined?await client.rpc('record_site_visit_v1',{p_hash:hash}):await client.rpc('record_site_channel_visit_v1',{p_hash:hash,p_channel:b.channel});
  return error||data!==true?reply(503,{ok:false}):reply(200,{ok:true,recorded:true});
});

```
