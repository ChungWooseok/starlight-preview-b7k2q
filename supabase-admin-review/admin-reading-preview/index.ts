// 2026-12-26 다트: authentic admin rehearsal, no order, no payment or email mutations.
import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import {json,preflight} from './http.ts';
import {aiConfig} from './ai.ts';
import {generateClaudeReport} from './claude-report.ts';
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


const inFlight=new Set<string>();
Deno.serve(async(req)=>{
 if(req.method==='OPTIONS')return preflight(req);
 if(req.method!=='POST')return json(req,405,{ok:false,error:'method_not_allowed'});
 const token=(req.headers.get('authorization')||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];
 if(!token)return json(req,401,{ok:false,error:'admin_required'});
 const base=Deno.env.get('SUPABASE_URL')||'',secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
 const allowed=(Deno.env.get('ADMIN_EMAILS')||'').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
 if(!base||!secret||!allowed.length)return json(req,503,{ok:false,error:'admin_not_configured'});
 const client=createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await client.auth.getUser(token);
 if(error||!data.user?.email_confirmed_at)return json(req,401,{ok:false,error:'admin_required'});
 if(!allowed.includes((data.user.email||'').toLowerCase()))return json(req,403,{ok:false,error:'forbidden'});
 const uid=data.user.id;
 if(inFlight.has(uid))return json(req,429,{ok:false,error:'generation_in_progress'});
 let b:any;try{const raw=await req.text();if(raw.length>30000)return json(req,413,{ok:false,error:'too_large'});b=JSON.parse(raw);}catch{return json(req,400,{ok:false,error:'bad_request'});}
 if(!b||!Object.hasOwn(TEACHERS,b.teacher)||!['basic','premium'].includes(b.plan)||(b.teacher==='taesan'&&b.plan!=='premium')||!b.chart||!['male','female',''].includes(b.sex||''))return json(req,400,{ok:false,error:'bad_request'});
 const cfg=aiConfig();
 if(!cfg||cfg.provider!=='anthropic')return json(req,503,{ok:false,error:'claude_not_configured'});
 const t=TEACHERS[b.teacher];
 const order={teacher:b.teacher,plan:b.plan,birth:{chart:b.chart,sex:b.sex||'',question:String(b.question||'').slice(0,200)}};
 inFlight.add(uid);
 try {
  const reading=await generateClaudeReport(cfg,order,t.name+'('+t.hanja+') — '+t.persona+' 모든 문단은 이 도사의 말투와 시선으로 쓴다.');
  const chars=charCountOf(reading),minimum=b.plan==='premium'?15000:7000;
  if(chars<minimum)return json(req,502,{ok:false,error:'reading_too_short'});
  return json(req,200,{ok:true,reading,meta:{model:cfg.model,charCount:chars,preview:true}});
 }catch{return json(req,502,{ok:false,error:'ai_failed'});}finally{inFlight.delete(uid);}
});