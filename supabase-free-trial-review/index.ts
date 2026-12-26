// 2026-12-27 다트: authenticated one-time free trial. No order, payment, wallet or email mutations.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import {json,preflight} from './http.ts';
import {aiConfig} from './ai.ts';
import {generateClaudeReport,chartForClaude} from './claude-report.ts';
export const TEACHERS: Record<string, { name: string; hanja: string; persona: string }> = {
  wolha: { name: '월하도사', hanja: '月下道士', persona: '청년 여성. 달빛처럼 다정하고 섬세한 해요체. 달빛 사주·타로·궁합을 맡는다.' },
  cheongun: { name: '청운도사', hanja: '靑雲道士', persona: '청년 남성. 맑고 담백한 합니다체. 사주·명리·진로운을 맡는다.' },
  wolhyang: { name: '월향도사', hanja: '月香道士', persona: '중년 여성. 따뜻하고 현실적인 해요체. 살림·가족·돈 흐름을 맡는다.' },
  taesan: { name: '태산도사', hanja: '泰山道士', persona: '중년 남성. 묵직하고 직설적인 하십시오체. 명리·재물운·사업운을 맡는다.' },
  cheonsu: { name: '천수도사', hanja: '千手道士', persona: '노년 여성. 넓고 다독이는 해요체. 인생 큰 흐름과 신비감을 맡는다.' },
  cheongi: { name: '천기도사', hanja: '天機道士', persona: '노년 남성. 여유로운 합니다체와 -지요체. 하늘 기운과 지혜를 맡는다.' }
};


function strArr(v: unknown): string[] {
  return Array.isArray(v) ? v.map((x) => String(x ?? '').trim()).filter(Boolean) : [];
}


function readingToText(r: any): string {
  const parts: string[] = [];
  const push = (v: unknown) => { if (typeof v === 'string' && v.trim()) parts.push(v.trim()); };
  strArr(r.summary).forEach(push);
  const pers = r.personality || {};
  ['top', 'bottom', 'strengths', 'cautions'].forEach((k) => strArr(pers[k]).forEach(push));
  ['work', 'relation', 'health'].forEach((k) => { const o = r[k] || {}; strArr(o.paras).forEach(push); strArr(o.tips).forEach(push); });
  strArr(r.monthsIntro).forEach(push);
  (r.months || []).forEach((mo: any) => { push(mo.title); strArr(mo.paras).forEach(push); push(mo.advice); });
  strArr(r.closing).forEach(push);
  (r.extras || []).forEach((ex: any) => { push(ex.title); strArr(ex.paras).forEach(push); });
  if (r.question) { push(r.question.quote); strArr(r.question.paras).forEach(push); }
  return parts.join('\n');
}

export function charCountOf(r: any): number {
  return readingToText(r).replace(/\s+/g, '').length;
}



const table='free_trial_claims_20270110';
const services=['tarot-daily','tarot-normal','tarot-special','saju-basic'];
const end=Date.parse('2027-01-11T00:00:00+09:00');
const start=Date.parse('2026-12-26T00:00:00+09:00');
const active=()=>Date.now()>=start&&Date.now()<end;
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return preflight(req);
 if(req.method!=='POST')return json(req,405,{ok:false,error:'method_not_allowed'});
 if(!active())return json(req,403,{ok:false,error:'trial_closed'});
 const token=(req.headers.get('authorization')||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];
 if(!token)return json(req,401,{ok:false,error:'login_required'});
 const base=Deno.env.get('SUPABASE_URL')||'',secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
 if(!base||!secret)return json(req,503,{ok:false,error:'not_configured'});
 const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await client.auth.getUser(token);
 const u=data?.user;
 if(error||!u)return json(req,401,{ok:false,error:'login_required'});
 const providers=(u.identities||[]).map(i=>i.provider);
 if(!providers.some(p=>p==='google'||p==='kakao'))return json(req,403,{ok:false,error:'social_login_required'});
 let b:any;try{const raw=await req.text();if(raw.length>30000)return json(req,413,{ok:false,error:'too_large'});b=JSON.parse(raw);}catch{return json(req,400,{ok:false,error:'bad_request'});}
 if(!b||!['status','consume'].includes(b.action))return json(req,400,{ok:false,error:'bad_request'});
 const uid=u.id;
 const get=()=>client.from(table).select('request_id,service,state,attempts,result,updated_at').eq('user_id',uid).maybeSingle();
 if(b.action==='status'){
  const {data:row,error}=await get();
  if(error)return json(req,503,{ok:false,error:'trial_unavailable'});
  return json(req,200,{ok:true,available:!row,state:row?.state||'unused',service:row?.service||null});
 }
 const service=String(b.service||''),rid=String(b.requestId||'');
 if(!services.includes(service)||!/^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.test(rid))return json(req,400,{ok:false,error:'bad_request'});
 const saju=service==='saju-basic';
 if(saju&&(!Object.hasOwn(TEACHERS,b.teacher)||b.teacher==='taesan'||b.plan!=='basic'||!b.chart||!['male','female',''].includes(b.sex||'')))return json(req,400,{ok:false,error:'bad_request'});
 const cfg=saju?aiConfig():null;
 if(saju&&(!cfg||cfg.provider!=='anthropic'))return json(req,503,{ok:false,error:'claude_not_configured'});
 if(saju){try{chartForClaude({birth:{chart:b.chart,sex:b.sex||'',question:String(b.question||'').slice(0,200)}});}catch{return json(req,400,{ok:false,error:'bad_chart'});}}
 const {error:insertError}=await client.from(table).insert({user_id:uid,request_id:rid,service,state:saju?'running':'complete'});
 if(insertError){
  if(insertError.code!=='23505')return json(req,503,{ok:false,error:'trial_unavailable'});
  const {data:row,error:readError}=await get();
  if(readError||!row)return json(req,503,{ok:false,error:'trial_unavailable'});
  if(row.request_id!==rid||row.service!==service)return json(req,409,{ok:false,error:'trial_used'});
  if(row.state==='complete')return json(req,200,{ok:true,reading:row.result||undefined});
  if(row.state!=='failed'||row.attempts>=2)return json(req,409,{ok:false,error:row.state==='running'?'generation_in_progress':'trial_retry_limit'});
  const {data:claimed,error:claimError}=await client.from(table).update({state:'running',attempts:2,updated_at:new Date().toISOString()}).eq('user_id',uid).eq('request_id',rid).eq('state','failed').eq('attempts',1).select('user_id').maybeSingle();
  if(claimError||!claimed)return json(req,409,{ok:false,error:'generation_in_progress'});
 }
 if(!saju)return json(req,200,{ok:true});
 try{
  const t=TEACHERS[b.teacher],order={teacher:b.teacher,plan:'basic',birth:{chart:b.chart,sex:b.sex||'',question:String(b.question||'').slice(0,200)}};
  const reading=await generateClaudeReport(cfg!,order,t.name+'('+t.hanja+') — '+t.persona+' 모든 문단은 이 도사의 말투와 시선으로 쓴다.');
  if(charCountOf(reading)<7000)throw new Error('reading_too_short');
  const {error}=await client.from(table).update({state:'complete',result:reading,updated_at:new Date().toISOString()}).eq('user_id',uid).eq('request_id',rid).eq('state','running');
  if(error)throw new Error('save_failed');
  return json(req,200,{ok:true,reading});
 }catch{
  await client.from(table).update({state:'failed',updated_at:new Date().toISOString()}).eq('user_id',uid).eq('request_id',rid).eq('state','running');
  return json(req,502,{ok:false,error:'ai_failed'});
 }
});
