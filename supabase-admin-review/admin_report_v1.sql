-- 관리자 보고 전용: 매출은 결제 승인·환불 완료 시각, 이용은 기록된 사건 기준.
-- 운영 배포 전 별도 검수. 고객 테이블에 행 추가/수정/삭제 없음.
begin;
grant select (id,nickname,joined_at) on public.members to service_role;
grant select (id,user_id,amount,reason,created_at) on public.star_ledger to service_role;
create or replace function public.admin_report_v1(p_anchor date, p_days integer, p_page integer, p_status text)
returns jsonb
language sql stable security invoker set search_path = ''
as $fn$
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
$fn$;
revoke all on function public.admin_report_v1(date,integer,integer,text) from public,anon,authenticated;
grant execute on function public.admin_report_v1(date,integer,integer,text) to service_role;
commit;
