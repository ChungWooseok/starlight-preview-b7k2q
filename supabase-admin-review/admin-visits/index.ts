// Administrator-only report; records only the current verified admin browser exclusion.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const base = Deno.env.get('SUPABASE_URL') || '';
const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const allowed = (Deno.env.get('ADMIN_EMAILS') || '').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const origins = ['https://xn--hq1bt8vba426f.com','https://www.xn--hq1bt8vba426f.com','https://사주도사.com'];
Deno.serve(async(req)=>{
  const origin = req.headers.get('origin') || '';
  const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':origins.includes(origin)?origin:origins[0],'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
  const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
  if(req.method==='OPTIONS') return new Response(null,{status:204,headers});
  if(req.method!=='POST') return reply(405,{ok:false,message:'잘못된 요청'});
  if(!base||!secret||!allowed.length) return reply(503,{ok:false,message:'관리자 서버 설정을 확인해 주세요.'});
  const token=(req.headers.get('authorization')||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];
  if(!token) return reply(401,{ok:false,message:'관리자 로그인이 필요합니다.'});
  const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await client.auth.getUser(token);
  if(error||!data.user?.email_confirmed_at||!allowed.includes((data.user.email||'').toLowerCase())) return reply(403,{ok:false,message:'관리자 전용입니다.'});
  const b=await req.json().catch(()=>null);
  if(!b||typeof b.anchor!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(b.anchor)||![7,30,90,180,365].includes(b.days)) return reply(400,{ok:false,message:'조회 조건을 확인해 주세요.'});
  const date=new Date(b.anchor+'T00:00:00Z');
  if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==b.anchor||b.anchor<'2020-01-01'||b.anchor>new Date(Date.now()+9*3600000).toISOString().slice(0,10)) return reply(400,{ok:false,message:'조회 날짜를 확인해 주세요.'});
  if(b.visitorId!==undefined){
    if(typeof b.visitorId!=='string'||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(b.visitorId)))return reply(400,{ok:false,message:'방문 식별값 오류'});
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(b.visitorId.toLowerCase()));
    const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    const ex=await client.rpc('exclude_site_visit_browser_v1',{p_hash:hash});
    if(ex.error||ex.data!==true)return reply(503,{ok:false,message:'관리자 방문 제외 확인 실패'});
  }
  const {data:report,error:err}=await client.rpc('admin_visit_summary_v1',{p_anchor:b.anchor,p_days:b.days});
  if(err||!report||!Array.isArray(report.daily)) return reply(503,{ok:false,message:'방문 통계 조회 실패'});
  return reply(200,{ok:true,report,excluded:b.visitorId!==undefined});
});
