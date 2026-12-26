// 2026-12-26 다트 제작 · Administrator-only anonymous survey aggregates and opinions.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const base=Deno.env.get('SUPABASE_URL')||'',secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
const allowed=(Deno.env.get('ADMIN_EMAILS')||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
const origins=['https://xn--hq1bt8vba426f.com','https://www.xn--hq1bt8vba426f.com'];
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':origins.includes(origin)?origin:origins[0],'Access-Control-Allow-Headers':'authorization, content-type, apikey, x-client-info','Access-Control-Allow-Methods':'POST, OPTIONS'};
 const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
 if(!origins.includes(origin))return reply(403,{ok:false});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{ok:false});
 if(!base||!secret||!allowed.length)return reply(503,{ok:false});
 const token=(req.headers.get('authorization')||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];if(!token)return reply(401,{ok:false});
 try{
  const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await client.auth.getUser(token);
  if(error||!data.user?.email_confirmed_at||!allowed.includes((data.user.email||'').toLowerCase()))return reply(403,{ok:false});
  if(Number(req.headers.get('content-length')||0)>128)return reply(413,{ok:false});
  const raw=await req.text();if(raw.length>128)return reply(413,{ok:false});
  const b=JSON.parse(raw);if(!b||Object.keys(b).length!==1||!Number.isSafeInteger(b.page)||b.page<0||b.page>100000)return reply(400,{ok:false});
  const {data:report,error:dbError}=await client.rpc('admin_customer_survey_summary_v1',{p_page:b.page});
  if(dbError||!report||!Array.isArray(report.answers)||!Array.isArray(report.opinions))return reply(503,{ok:false});
  return reply(200,{ok:true,report});
 }catch{return reply(503,{ok:false});}
});
