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
