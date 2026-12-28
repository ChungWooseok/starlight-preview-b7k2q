/* 2026-12-28 review-only synthetic administrator preview; no customer orders or PII. */
(function(root){
'use strict';
const KEY='sajudosa-v7-synthetic-admin-session';
const PARTS=[['summary_personality','총평·타고난 성향'],['work_relation','일과 재물·관계'],['health_closing','건강·도사님 말씀'],['months_01_06','1~6월 흐름'],['months_07_12','7~12월 흐름'],['extras_question','심층 풀이·가상 고민']];
const TEACHERS=['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi'];
function controller(call,storage,now=Date.now,uuid=()=>crypto.randomUUID()){
 let busy=false;
 function clear(){storage.removeItem(KEY);}
 function read(){let x;try{x=JSON.parse(storage.getItem(KEY)||'null');}catch{}if(x?.synthetic===true&&x.exp>now()&&TEACHERS.includes(x.teacher))return x;clear();return null;}
 function put(x){storage.setItem(KEY,JSON.stringify(x));}
 async function lock(fn){if(busy)throw Error('generation_in_progress');busy=true;try{return await fn();}finally{busy=false;}}
 async function checked(b){try{return await call(b);}catch(e){if(['admin_required','not_found','expired'].includes(e?.message))clear();throw e;}}
 async function start(teacher){return lock(async()=>{if(!TEACHERS.includes(teacher))throw Error('bad_request');let s=read();if(s&&s.teacher!==teacher)throw Error('finish_or_clear_current_trial');if(s?.jobId)return s;
 s={synthetic:true,teacher,requestId:s?.requestId||uuid(),exp:now()+3600000,envelopes:{}};put(s);const r=await checked({action:'start',teacher,requestId:s.requestId});if(!r?.job?.id||r.job.teacher!==teacher||!(r.job.expiresAt>now()))throw Error('bad_response');s.jobId=r.job.id;s.exp=r.job.expiresAt;put(s);return s;});}
 async function recover(teacher){return lock(async()=>{const prior=read();if(prior?.jobId)return prior;
 const r=await checked({action:'resume'});if(r?.recovered!==true||!r.job?.id||r.job.teacher!==teacher||!(r.job.expiresAt>now()))throw Error('bad_response');
 const x={synthetic:true,teacher,jobId:r.job.id,exp:r.job.expiresAt,envelopes:{}};put(x);return x;});}
 async function status(){const s=read();if(!s?.jobId)throw Error('trial_missing');const r=await checked({action:'status',jobId:s.jobId});if(r?.job?.id!==s.jobId||r.job.teacher!==s.teacher||!Array.isArray(r.job.sections)||r.job.sections.length!==6)throw Error('bad_response');return r.job;}
 async function step(id,retry=false){return lock(async()=>{const s=read();if(!s?.jobId||!PARTS.some(p=>p[0]===id))throw Error('bad_request');const j=await status(),p=j.sections.find(x=>x.id===id);if(!p)throw Error('bad_response');
 if(p.status==='complete'){if(!s.envelopes[id])throw Error('envelope_missing');return s.envelopes[id];}
 if(p.status==='failed'&&retry!==true||p.status==='pending'&&retry===true)throw Error('explicit_retry_required');
 if(p.status==='running'&&(!retry||!(Date.parse(p.leaseUntil)<=now())))throw Error('generation_in_progress');
 const r=await checked({action:'part',jobId:s.jobId,part:id,retry:retry===true});
 const env=r?.envelope;if(env?.payload?.jobId!==s.jobId||env.payload.part!==id||env.payload.exp!==s.exp||!env.signature)throw Error('bad_response');
 const fresh=read();if(!fresh||fresh.jobId!==s.jobId)throw Error('trial_changed');fresh.envelopes[id]=env;put(fresh);return env;
 });}
 async function finalize(){return lock(async()=>{const s=read();if(!s?.jobId||PARTS.some(p=>!s.envelopes[p[0]]))throw Error('parts_incomplete');const r=await checked({action:'finalize',jobId:s.jobId,envelopes:PARTS.map(p=>s.envelopes[p[0]])});if(r.kind!=='synthetic_admin_preview'||r.reading?.source!=='anthropic-report-v1'||r.meta?.charCount<15000||r.reading.months?.length!==12||r.reading.closing?.length!==4)throw Error('invalid_result');clear();return r;});}
 return {clear,read,start,recover,status,step,finalize,get busy(){return busy;}};
}
function mount(opts){
 const {container,call,storage,clock,speech,render,teacher,resumeOnly=false}=opts,c=controller(call,storage);
 const el=(tag,msg)=>{const e=document.createElement(tag);if(msg)e.textContent=msg;return e;};
 const notice=el('p',resumeOnly?'이전 가상 검수만 복구합니다. 복구·상태 조회는 무료이며 실제 입력·계정 비밀번호를 저장하지 않습니다. 가상 결과 구간만 이 브라우저에 임시 보관합니다.':'가상 명식·가상 고민으로만 종합 15,000자 검수. 결제·주문·이메일 없음. AI 사용료는 별도 발생할 수 있습니다.');
 const stage=el('p','검수 시작 전입니다.');stage.setAttribute('role','status');stage.style.fontWeight='700';
 const list=el('ol');const actions=el('div');const start=el('button','가상 종합 검수 시작');const recover=el('button','이전 가상 검수 복구');const resume=el('button','미완료 구간 이어서 작성');const refresh=el('button','진행 상태 확인');
 for(const b of [start,recover,resume,refresh]){b.type='button';b.className='go';b.style.margin='8px';}
 start.hidden=resumeOnly;recover.hidden=!resumeOnly;actions.append(start,recover,resume,refresh);container.append(notice,stage,list,actions);
 let working=false,loginLost=false;
 const labels={pending:'대기',running:'작성 중',failed:'실패·재시도 가능',complete:'완료'};
 const message=code=>({admin_required:'관리자 인증이 만료되었습니다. 다시 로그인해 주세요.',preview_not_configured:'새 검수 서버가 아직 승인·설정되지 않았습니다.',budget_exhausted:'승인된 시험 비용 한도에 도달했습니다.',attempt_cap:'재시도 횟수 한도에 도달했습니다.',generation_in_progress:'작성 중인 구간이 있습니다. 잠시 뒤 상태를 확인하세요.',explicit_retry_required:'중단된 구간이 확인되었습니다. 해당 구간만 다시 시도할 수 있습니다.',envelope_missing:'완료 응답이 이 탭에 남아 있지 않습니다. 비용 중복을 막기 위해 자동 재생성하지 않습니다.',finish_or_clear_current_trial:'이 탭에서 다른 도사의 시험이 진행 중입니다.',expired:'검수 시간이 만료되었습니다.',not_found:'이 계정의 시험을 찾지 못했습니다. 다시 로그인해 주세요.'}[code]||'구간 작성이 지연되었습니다. 상태를 확인한 뒤 실패한 구간만 다시 시도해 주세요.');
 function buttons(){start.disabled=resumeOnly||working||loginLost||!!c.read()?.jobId;recover.disabled=!resumeOnly||working||loginLost||!!c.read()?.jobId;resume.disabled=working||loginLost||!c.read()?.jobId;refresh.disabled=working||loginLost||!c.read()?.jobId;for(const b of list.querySelectorAll('button'))b.disabled=working||loginLost;}
 function fail(e){if(e?.message==='admin_required'||e?.message==='not_found')loginLost=true;stage.textContent=message(e?.message);speech(stage.textContent);buttons();}
 async function view(){const j=await c.status();const s=c.read();list.replaceChildren();let ready=0;
 for(const [id,label] of PARTS){const p=j.sections.find(x=>x.id===id);if(!p)throw Error('bad_response');const received=p.status==='complete'&&!!s.envelopes[id];if(received)ready++;
 const row=el('li',label+' · '+(p.status==='complete'&&!received?'응답 유실':labels[p.status]||'확인 필요'));row.style.margin='12px 0';
 if((p.status==='failed'&&p.attempt<2)||(p.status==='running'&&Date.parse(p.leaseUntil)<=Date.now())){const b=el('button',p.status==='running'?'중단 확인':'이 구간만 다시 시도');b.type='button';b.style.marginLeft='12px';b.onclick=()=>run(async()=>{await one(id,true);await view();});row.append(b);}list.append(row);}
 stage.textContent=ready+' / 6 구간 완료';if(ready===6){const r=await c.finalize();render(r);return {finished:true};}return j;}
 async function one(id,retry){stage.textContent=PARTS.find(p=>p[0]===id)[1]+' 작성 중 · 구간마다 최대 약 120초';const stop=clock();try{await c.step(id,retry);}finally{stop();}}
 async function pending(){let j=await view();if(j.finished)return;for(const [id] of PARTS){const p=j.sections.find(x=>x.id===id);if(p.status!=='pending')continue;await one(id,false);j=await view();if(j.finished)return;}}
 async function run(fn){if(working)return;working=true;buttons();speech('');try{await fn();}catch(e){try{if(c.read()?.jobId&&e?.message!=='admin_required')await view();}catch{}fail(e);}finally{working=false;buttons();}}
 start.onclick=()=>{if(!resumeOnly)return run(async()=>{await c.start(teacher);await pending();});};
 recover.onclick=()=>{if(resumeOnly)return run(async()=>{await c.recover(teacher);await view();});};
 resume.onclick=()=>run(pending);refresh.onclick=()=>run(view);
 buttons();if(c.read()?.jobId)run(view); // status only; never automatically spend on page reload.
 return c;
}
root.SajuAdminV7=Object.freeze({controller,mount,PARTS});
})(typeof window==='undefined'?globalThis:window);
