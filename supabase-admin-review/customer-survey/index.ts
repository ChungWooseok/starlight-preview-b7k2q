// 2026-12-26 다트 제작 · anonymous, write-only survey endpoint (deploy verify_jwt=false)
// No identity, order, account, IP, referrer, raw browser UUID or submitted opinion is logged.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const base=Deno.env.get('SUPABASE_URL')||'',secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'',hashSecret=Deno.env.get('SURVEY_HASH_SECRET')||'';
const origins=['https://xn--hq1bt8vba426f.com','https://www.xn--hq1bt8vba426f.com'];
const channels=['youtube','instagram','tiktok','threads','danggeun','kakao','naver','facebook'];
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const pii=/[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?82[\s.-]?)?(?:0?1[016789]|0[2-6][1-5]?)[\s().-]?\d{3,4}[\s.-]?\d{4}|\b\d{6}[\s-]?\d{7}\b/i;
const kstDay=()=>new Date(Date.now()+32400000).toISOString().slice(0,10);
Deno.serve(async(req)=>{
 const origin=req.headers.get('origin')||'';
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin','Access-Control-Allow-Origin':origins.includes(origin)?origin:origins[0],'Access-Control-Allow-Headers':'content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
 const reply=(status:number,data:unknown)=>new Response(JSON.stringify(data),{status,headers});
 if(!origins.includes(origin))return reply(403,{ok:false});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{ok:false});
 const day=kstDay();
 if(day<'2026-12-26'||day>'2027-01-10')return reply(410,{ok:false,status:'closed'});
 if(!base||!secret||hashSecret.length<32)return reply(503,{ok:false});
 if(!req.headers.get('content-type')?.startsWith('application/json'))return reply(415,{ok:false});
 if(Number(req.headers.get('content-length')||0)>2048)return reply(413,{ok:false});
 const reader=req.body?.getReader();if(!reader)return reply(400,{ok:false});
 let body='',size=0;const decoder=new TextDecoder('utf-8',{fatal:true});
 try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>2048){await reader.cancel();return reply(413,{ok:false});}body+=decoder.decode(value,{stream:true});}body+=decoder.decode();}catch{return reply(400,{ok:false});}
 let b;try{b=JSON.parse(body)}catch{return reply(400,{ok:false});}
 const keys=['id','surface','q1','q2','channel','q3','opinion'];
 if(!b||typeof b!=='object'||Array.isArray(b)||Object.keys(b).length!==keys.length||keys.some(k=>!Object.hasOwn(b,k))||typeof b.id!=='string'||!uuid.test(b.id)||!['saju','money','tarot_daily','tarot_spread'].includes(b.surface)||!['good','normal','bad'].includes(b.q1)||!['yes','maybe','free_only'].includes(b.q3))return reply(400,{ok:false});
 if(b.channel!==null?(!channels.includes(b.channel)||b.q2!==null):!['social','search','friend'].includes(b.q2))return reply(400,{ok:false});
 if(b.opinion!==null&&(typeof b.opinion!=='string'||b.opinion.length>120||b.opinion.trim()!==b.opinion||!b.opinion||pii.test(b.opinion)||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(b.opinion)))return reply(400,{ok:false});
 try{
   const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(hashSecret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
   const digest=await crypto.subtle.sign('HMAC',key,enc.encode(day+':'+b.id.toLowerCase()));
   const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
   const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
   const {data,error}=await client.rpc('record_customer_survey_v1',{p_day:day,p_hash:hash,p_surface:b.surface,p_q1:b.q1,p_channel:b.channel,p_q2:b.q2,p_q3:b.q3,p_opinion:b.opinion});
   if(error)return reply(503,{ok:false});
   if(data==='closed')return reply(410,{ok:false,status:data});
   if(data==='day_changed')return reply(409,{ok:false,status:data});
   if(data!=='recorded'&&data!=='duplicate')return reply(503,{ok:false});
   return reply(200,{ok:true,status:data,day});
 }catch{return reply(503,{ok:false});}
});
