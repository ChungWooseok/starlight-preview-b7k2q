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
