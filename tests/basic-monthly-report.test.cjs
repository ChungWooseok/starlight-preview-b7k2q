/* 2026-12-22: basic includes 12 meaningful monthly summaries; detailed premium unchanged.
   node --test tests/basic-monthly-report.test.cjs */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.join(__dirname,'..');
const read = p => fs.readFileSync(path.join(ROOT,p),'utf8');
const TEACHERS = ['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi'];
const w = {};
const ctx = vm.createContext({window:w});
for (const p of ['saju-data.js','saju-engine.js','saju-places.js','saju-reading.js', ...TEACHERS.map(t=>'saju-voice-'+t+'.js')])
  vm.runInContext(read('assets/'+p),ctx,{filename:p});
function el(tag,cls,txt) {
  return {tag,cls:cls||'',textContent:txt||'',dataset:{},hidden:true,children:[],classList:{add:()=>{}},appendChild(x){this.children.push(x);}};
}
function render(facts,teacherId,hasPremium,reading) {
  const html=read('result.html');
  const script=html.slice(html.indexOf('    // Basic: include all twelve'),html.indexOf('    /* ── 2027 한눈에 보기 ── */'));
  const nodes={};
  const $=id=>nodes[id]||(nodes[id]=el('section'));
  new Function('window','document','$','facts','teacherId','hasPremium','reading','appendParas','clear','paragraphOrnament','h',script)
    (w,{createTextNode:t=>el('#text','',t)},$,facts,teacherId,hasPremium,reading,(target,items)=>items.forEach(t=>target.appendChild(el('p','',t))),target=>{target.children=[]},()=>el('mark'),el);
  return nodes;
}
const births=[{y:1988,m:7,d:26,time:'09:30',sex:'male',lon:126.978},{y:1965,m:12,d:29,time:'00:30',sex:'female',lon:126.5},{y:1994,m:1,d:12,time:'',sex:'male',lon:129.1},{y:2000,m:2,d:29,time:'23:10',sex:'female',lon:127.5},{y:1974,m:8,d:6,time:'13:45',sex:'male',lon:126.9}];
for (const birth of births) for(const teacherId of TEACHERS) test(teacherId+' '+birth.y+' basic & premium months',()=>{
  const facts=w.SajuReading.buildFacts({...birth,name:'가상',cal:'solar',place:'가상'});
  assert.equal(facts.months.length,12);
  const reading=w.SajuReading.buildReading(facts,teacherId);
  // Deliberately supply a forged partial premium reading to basic; only facts-derived text may display.
  const irrelevant={...reading,months:[{m:8,tone:'care',title:'RAW PREMIUM',paras:['DO NOT SHOW'],advice:'DO NOT SHOW'}]};
  const basic=render(facts,teacherId,false,irrelevant),premium=render(facts,teacherId,true,reading);
  const cards=x=>x.monthsList.children.map(p=>p.children[1]);
  const bc=cards(basic),pc=cards(premium);
  assert.equal(basic.chapMonths.hidden,false);
  assert.equal(basic.monthsWave.hidden,false);
  assert.ok(!basic.chapGlance||basic.chapGlance.hidden);
  assert.equal(premium.chapGlance.hidden,false);
  assert.equal(bc.length,12); assert.equal(pc.length,12);
  bc.forEach((card,i)=>{
    const p=pc[i],m=reading.months[i];
    assert.equal(+card.dataset.month,i+1);
    assert.equal(+p.dataset.month,i+1);
    assert.equal(card.cls,p.cls);
    assert.match(card.cls,new RegExp('tone-'+facts.months[i].tone));
    assert.equal(card.children[0].children[0].textContent,m.title);
    assert.equal(card.children[1].textContent,m.paras[2]);
    assert.ok(card.children[1].textContent.length>=25);
    assert.equal(card.children.length,3);
    assert.deepEqual(p.children.slice(1,-1).map(x=>x.textContent),Array.from(m.paras));
    assert.ok(card.children[2].cls.includes('month-advice-quote'));
    assert.equal(card.children[2].children[0].children[1].textContent,m.advice);
  });
});
test('unchanged production verification gate and matching plan text',()=>{
  const result=read('result.html');
  assert.match(result,/if \(!orderId \|\| !token\)/);
  assert.match(result,/SajuApi\.post\('reading', \{ orderId: orderId, token: token \}/);
  assert.match(result,/window\.SAJU_CONFIG\.inicis\.enabled === false/);
  assert.ok(result.indexOf("if (!hasPremium) return;")<result.indexOf("    /* ── 2027 한눈에 보기 ── */"));
  for(const p of ['teacher.html','saju.html','assets/saju-flow.js']) {
    const a=read(p);
    assert.match(a,/월별 핵심 운세/);assert.match(a,/월별 상세 풀이/);
    assert.match(a,/24,900원/);assert.match(a,/30,000원/);
  }
});

test('Love reading uses calculated day-branch relationship, differentiated plans and actual 2027 months',()=>{
 const voices=new Set();
 for(const birth of births)for(const teacher of TEACHERS){
  const facts=w.SajuReading.buildFacts({...birth,name:'가상',cal:'solar',place:'가상'});
  const basic=w.SajuReading.buildRelationship(facts,teacher,'basic'), premium=w.SajuReading.buildRelationship(facts,teacher,'premium');
  assert.equal(basic.paras.length,3);assert.equal(premium.paras.length,6);
  assert.ok(basic.paras.join('').length>400);assert.ok(premium.paras.join('').length>800);
  const god=facts.pillarRows.find(x=>x.key==='day').branchGod;
  assert.ok(basic.paras[0].includes(god));assert.match(basic.paras[2],/2027년/);
  assert.doesNotMatch(premium.paras.join(' '),/undefined|NaN|79%|30대 초반\(2034년\)/);
  assert.match(premium.paras.at(-1),/궁합/);
  if(facts.timeUnknown)assert.match(premium.paras.at(-1),/시주 해석은 유보/);
  voices.add(basic.paras[0]);
 }
 assert.ok(voices.size>=TEACHERS.length);
 const html=read('result.html');assert.match(html,/out\.relation = window\.SajuReading\.buildRelationship\(facts, tid, planKey\)/);
});

test('Daily saju: actual Korean date rollover, six domains, both plans and six teachers',()=>{
 const titles=['총운','애정운','소망운','사업운','방위운','금전운'];
 const cases=new Set();
 for(const birth of births) for(const teacherId of TEACHERS){
  const facts=w.SajuReading.buildFacts({...birth,name:'가상',cal:'solar',place:'가상'});
  const today=w.SajuReading.buildDaily(facts,teacherId,'2026-12-22T14:59:59.999Z');
  const next=w.SajuReading.buildDaily(facts,teacherId,'2026-12-22T15:00:00Z');
  assert.equal(today.gz,'경오');assert.equal(next.gz,'신미');
  assert.deepEqual(Array.from(today.sections,x=>x.title),titles);
  assert.deepEqual(Array.from(next.sections,x=>x.title),titles);
  assert.ok(today.sections.every(x=>x.text.length>40));
  assert.ok(next.sections.every(x=>x.text.length>40));
  assert.notEqual(today.sections[0].text,next.sections[0].text);
  assert.match(today.sections[4].text,/상징적 참고/);
  assert.doesNotMatch(today.sections.map(x=>x.text).join(' '),/undefined|NaN|\bnull\b/);
  cases.add(today.sections[0].text);
 }
 assert.ok(cases.size>=6);
 const html=read('result.html');const begin=html.indexOf('    var dailyFortune = window.SajuReading.buildDaily(facts, teacherId, undefined, inp.question);'),end=html.indexOf("    $('chapDaily').hidden = false;",begin);
 assert.ok(begin>0&&end>begin);
 assert.ok(html.indexOf('id="chapDaily"')<html.indexOf('id="chapSummary"'));
 assert.ok(begin<html.indexOf("    var hasPremium = plan === 'premium';",begin));
});

test('Question reply and certificate use submitted concern with actual calculated facts',()=>{
 const html=read('result.html'),a=html.indexOf('    function normalizeReading('),b=html.indexOf('    var orderId',a);
 const normalize=new Function('window',html.slice(a,b)+';return normalizeReading;')(w);
 const q='내가 좋아하는 여자가 나를 싫어해요';
 const voices=new Set();
 for(const birth of births)for(const teacher of TEACHERS){
  const facts=w.SajuReading.buildFacts({...birth,name:'연동검수',cal:'solar',place:'가상'});
  const reply=w.SajuReading.buildQuestionReply(facts,teacher,q);
  assert.equal(reply.recognized,true);assert.equal(reply.topic,'마음이 거절된 인연');
  assert.ok(reply.paras.length>=4);assert.ok(reply.closing.length===3);
  assert.match(reply.paras[1],new RegExp(facts.pillarRows.find(x=>x.key==='day').branchGod));
  const basic=normalize({},facts,teacher,'basic',q),premium=normalize({question:{quote:'다른 질문',paras:['무관한 답변']}},facts,teacher,'premium',q);
  assert.equal(premium.question.quote,q);assert.ok(premium.question.paras.join(' ').length>350);
  for(const out of [basic,premium]){
   assert.match(out.closing.join(' '),/연동검수 님/);assert.match(out.closing.join(' '),/거절/);
   assert.match(out.closing.join(' '),/존중/);assert.doesNotMatch(out.closing.join(' '),/살림과 기운|가족을 위한다는 마음/);
  }
  assert.deepEqual(Array.from(normalize({},facts,teacher,'basic','').closing),Array.from(w.SajuReading.buildClosing(facts,teacher,'basic',[])));
  voices.add(reply.closing[0]);
 }
 assert.ok(voices.size>=6);
});
test('Temporary preview draft keeps exact reading recipient, birth and question without order or archive',()=>{
 const mem=new Map(),local=new Map();
 const st=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
 let n=0;const win={SAJUBOSAL_TEACHERS:{wolhyang:{},taesan:{}},crypto:{getRandomValues(bytes){bytes.fill(++n);return bytes;}}};
 vm.runInNewContext(read('assets/saju-flow.js'),{window:win,sessionStorage:st(mem),localStorage:st(local),URLSearchParams});
 const F=win.SajuFlow;
 const original={teacher:'wolhyang',name:'연동검수',cal:'lunar',y:1990,m:4,d:15,time:'07:20',sex:'male',place:'제주도',lon:126.53,question:'내가 좋아하는 여자가 나를 싫어해요'};
 let draft=F.saveOrderBirth(original,'premium'), ref=F.savePreviewBirth(draft,'wolhyang','premium','주문자검수');
 assert.ok(ref&&ref!==draft);const data=F.getOrderBirth(ref,'wolhyang','premium');
 assert.equal(data.name,'연동검수');assert.equal(data.cal,'lunar');assert.equal(data.y,'1990');assert.equal(data.m,'4');assert.equal(data.d,'15');assert.equal(data.time,'07:20');assert.equal(data.place,'제주도');assert.equal(data.question,original.question);
 assert.equal(F.getOrderBirth(ref,'taesan','premium'),null);
 assert.equal(F.getOrderBirth(ref,'wolhyang','basic'),null);
 assert.equal(F.savePreviewBirth('wrong','wolhyang','premium','주문자검수'),null);
 draft=F.saveOrderBirth({...original,name:''},'basic');ref=F.savePreviewBirth(draft,'wolhyang','basic','주문자검수');
 assert.equal(F.getOrderBirth(ref,'wolhyang','basic').name,'주문자검수');
 const prefill=F.saveNamePrefill('주문자검수','wolhyang','basic');assert.equal(F.takeNamePrefill(prefill,'taesan','basic'),'');
 assert.equal(F.takeNamePrefill(prefill,'wolhyang','basic'),'주문자검수');assert.equal(F.takeNamePrefill(prefill,'wolhyang','basic'),'');
 assert.equal(local.size,0);assert.equal(F.getArchive().length,0);assert.equal(F.getPendingOrder(),null);
 const pay=read('pay.html'),saju=read('saju.html'),result=read('result.html');
 assert.doesNotMatch(pay+result,/가상 손님/);assert.match(pay,/preview:'local',teacher:teacherId,plan:plan,draft:previewRef/);
 assert.match(saju,/takeNamePrefill\(params\.get\('prefill'\),teacherId,initialPlan\)/);
 assert.match(result,/if \(!previewBirth\) \{ showGate\('preview_missing'\); return; \}/);
 assert.match(result,/if \(!sampleMode && window\.SajuFlow\)/);
 const start=result.indexOf("    var previewKind = params.get('preview');"),end=result.indexOf('    if (!orderId || !token)',start);
 const invoke=new Function('window','params','teachers','renderVerified','showGate','orderId','token','var sampleMode=false,teacherId=null,plan=null;'+result.slice(start,end)+';return "server-gate";');
 const call=(kind,enabled,ref,order='',token='')=>{
  let hit=null;const ret=invoke({SAJU_CONFIG:{inicis:{enabled}},SajuFlow:F},new URLSearchParams({preview:kind,teacher:'wolhyang',plan:'basic',draft:ref}),win.SAJUBOSAL_TEACHERS,x=>hit=x,gate=>hit=gate,order,token);return {hit,ret};
 };
 assert.equal(call('local',false,ref).hit.birth.name,'주문자검수');assert.equal(call('sample',false,'').hit,'preview_missing');
 assert.equal(call('local',false,'invalid').hit,'preview_missing');assert.equal(call('local',true,ref).ret,'server-gate');
 assert.equal(call('local',false,ref,'order','token').ret,'server-gate');
});

test('Daily total addresses the actual recipient and prioritizes the submitted concern',()=>{
 const q='내가 좋아하는 그 여자는 나를 싫어해요';
 for(const teacherId of TEACHERS)for(const birth of births){
  const facts=w.SajuReading.buildFacts({...birth,name:'이름검수',cal:'solar',place:'서울'});
  const result=w.SajuReading.buildDaily(facts,teacherId,'2026-12-22T13:55:00Z',q);
  assert.match(result.sections[0].text,/^이름검수 님,/);
  assert.match(result.sections[0].text,/좋아하는 사람.*거절/);
  assert.match(result.sections[1].text,/싫다는 뜻.*존중/);
  assert.doesNotMatch(result.sections[0].text,/손님|살림과 마음/);
  assert.doesNotMatch(result.sections[1].text,/만남을 제안|먼저 연락/);
  assert.equal(result.sections.length,6);
  const other=w.SajuReading.buildDaily(facts,teacherId,'2026-12-22T13:55:00Z','사업 매출이 걱정됩니다');
  assert.match(other.sections[0].text,/^이름검수 님, 사업 고민/);
  const plain=w.SajuReading.buildDaily(facts,teacherId,'2026-12-22T13:55:00Z','');
  assert.match(plain.sections[0].text,/^이름검수 님,/);
  const anonymous=w.SajuReading.buildDaily({...facts,name:''},teacherId,'2026-12-22T13:55:00Z','');
  assert.match(anonymous.sections[0].text,/^손님,/);
 }
});

test('Direct saju entry uses the same displayed default teacher as the submitted order, and chips remain in the frame',()=>{
 const html=read('saju.html');
 assert.match(html,/const teacherId = flowState\.teacherId \|\| 'wolhyang'/);
 assert.match(html,/portrait\.src = teacher\.portrait/);
 assert.match(html,/id="saju-entry-frame-chip-20261222"[\s\S]*?position:static!important;inset:auto!important/);
 assert.match(html,/id="saju-entry-frame-chip-20261222"[\s\S]*?width:min\(100%,400px\)!important/);
});

test('Single checkout path: all teacher price links go to birth first; valid drafts go straight to preview or verified payment',()=>{
 const pay=read('pay.html'),saju=read('saju.html'),teacher=read('teacher.html');
 assert.match(teacher,/a\.href = `saju\.html\?teacher=\$\{encodeURIComponent\(id\)\}&plan=\$\{plan\}&v=checkout1222#sajuForm`/);
 assert.doesNotMatch(teacher,/href="pay\.html\?teacher=/);
 assert.doesNotMatch(pay,/id="confirmLayer"|id="inputLink"|id="confirmOk"|function openConfirm/);
 assert.match(pay,/if \(!birth \|\| \(paymentReady && !checkout\)\) \{[\s\S]*?location\.replace\('saju\.html\?'/);
 assert.match(saju,/query\.set\('draft', draft\)/);
 assert.match(pay,/payBtn\.addEventListener\('click', async function \(\) \{[\s\S]*?await window\.SajuAdminPreview\?\.ready;[\s\S]*?birth = orderBirth\(\);[\s\S]*?if \(!birth\) \{ goToBirth\(\); return; \}/);
 assert.match(pay,/sampleOnly \? \{ ok: true \} : validate\(\)/);
 assert.match(pay,/window\.SAJU_CONFIG\.inicis\.enabled === false[\s\S]*?savePreviewBirth\(draft,teacherId,plan/);
 assert.match(pay,/window\.SajuApi\.post\('create-order', payload/);
});

test('Contact details and consent are entered once, scoped to an opaque draft, and never copied into a reading preview',()=>{
 const mem=new Map(),local=new Map(),st=m=>({getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
 let n=0;const win={SAJUBOSAL_TEACHERS:{wolhyang:{},cheonsu:{}},crypto:{getRandomValues(bytes){bytes.fill(++n);return bytes;}}};
 vm.runInNewContext(read('assets/saju-flow.js'),{window:win,sessionStorage:st(mem),localStorage:st(local),URLSearchParams});
 const F=win.SajuFlow, data={teacher:'cheonsu',name:'확인검수',y:1989,m:7,d:26,cal:'solar',sex:'male',time:'09:30',place:'서울',question:'고민검수'}, contact={email:'qa@example.invalid',phone:'010-1234-5678',agreePrivacy:true,agreeTerms:true,agreeAd:false};
 const ref=F.saveOrderBirth(data,'basic',contact);
 assert.equal(F.getOrderCheckout(ref,'cheonsu','basic').email,contact.email);
 assert.equal(F.getOrderCheckout(ref,'cheonsu','basic').agreePrivacy,true);
 assert.equal(F.getOrderCheckout(ref,'cheonsu','basic').agreeAd,false);
 assert.equal(F.getOrderCheckout(ref,'wolhyang','basic'),null);assert.equal(F.getOrderCheckout(ref,'cheonsu','premium'),null);
 assert.equal(F.getOrderBirth(ref,'cheonsu','basic').email,undefined);
 const preview=F.savePreviewBirth(ref,'cheonsu','basic',data.name);
 assert.equal(F.getOrderCheckout(preview,'cheonsu','basic'),null);
 assert.equal(local.size,0);
 const pay=read('pay.html'),saju=read('saju.html');
 assert.doesNotMatch(pay,/id="ordererBox"|id="agreeBox"|id="orderName"|id="orderEmail"|id="orderPhone"/);
 assert.match(saju,/id="orderEmail"/);assert.match(saju,/id="orderPhone"/);
 assert.match(saju,/saveOrderBirth\(birthInfo, plan, checkout\)/);
 assert.match(pay,/agreeTerms: checkout.agreeTerms/);
 assert.match(pay,/if \(!birth \|\| \(paymentReady && !checkout\)\)/);
});

test('Recipient courtesy suffix appears once in summary, title, and daily reading',()=>{
 for(const teacher of TEACHERS)for(const name of ['이름검수 님','이름검수님','이름검수 님님','이름검수']){
  const facts=w.SajuReading.buildFacts({...births[0],name,cal:'solar',place:'서울'});
  assert.equal(facts.name,'이름검수');
  const local=w.SajuReading.buildReading(facts,teacher);assert.doesNotMatch(local.summary.join(' '),/님\s*님/);
  const day=w.SajuReading.buildDaily(facts,teacher,'2026-12-22T14:00:00Z','');assert.match(day.sections[0].text,/^이름검수 님,/);
  const html=read('result.html'),a=html.indexOf('    function normalizeReading('),b=html.indexOf('    var orderId',a);
  const normalize=new Function('window',html.slice(a,b)+';return normalizeReading;')(w);
  const out=normalize({summary:['이름검수 님님의 사주']},facts,teacher,'basic','');
  assert.equal(out.summary[0],'이름검수 님의 사주');
 }
});

test('Email and phone share the exact birthplace field width at every viewport',()=>{
 const html=read('saju.html');
 assert.match(html,/\.birth-place-entry,[\s\S]*?width:var\(--field-rail-width\);[\s\S]*?max-width:100%/);
 assert.match(html,/\.contact-entry\{box-sizing:border-box;width:var\(--field-rail-width\);max-width:100%/);
});

test('Birthplace uses default Korean keyboard composition even with an empty name; lookup refreshes after composition',()=>{
 const html=read('saju.html'),script=read('assets/saju-name-input.js');
 assert.match(html,/data-name-language-switch="birthPlace" data-input-kind="region"/);
 assert.match(html,/placeField\.addEventListener\('saju-hangul-input',lookupPlace\)/);
 assert.doesNotMatch(html,/const placeKeys = new Map/);
 const module={exports:{}};vm.runInNewContext(script,{module});
 assert.equal(module.exports.compose('wpwneh'),'제주도');assert.equal(module.exports.compose('tjdnf'),'서울');
 assert.match(script,/field.dispatchEvent\(new Event\('saju-hangul-input'/);
});

test('Checkout display and saved birth use the same honorific-free name',()=>{
 const html=read('saju.html'),pay=read('pay.html');
 assert.match(html,/const birthInfo = \{ teacher: chosenTeacher, name: facts.name/);
 assert.match(pay,/name:window.SajuReading.normalizeRecipientName\(b.name\)/);
 assert.equal(w.SajuReading.normalizeRecipientName('이름검수 님'),'이름검수');
});

test('Paid Claude narrative preserves full generated relationship, personalized name and 12 monthly paragraphs in basic',()=>{
 const html=read('result.html'),a=html.indexOf('    function normalizeReading('),b=html.indexOf('    var orderId',a);
 const normalize=new Function('window',html.slice(a,b)+';return normalizeReading;')(w);
 const facts=w.SajuReading.buildFacts({...births[0],name:'이름검수',cal:'solar',place:'서울'});
 const base=w.SajuReading.buildReading(facts,'cheonsu');
 const raw={...base,source:'anthropic-report-v1',summary:['[고객님], 여는 이야기'],relation:{paras:['[고객님], 생성된 관계 본문'],tips:['생성 관계 조언']},closing:['[고객님], 생성된 마지막 이야기'],extras:[{title:'이야기',paras:['추가 설명','실제 조언']}],question:{quote:'고민검수',paras:['질문 답변 첫 문단','질문 답변 둘째 문단']}};
 const result=normalize(raw,facts,'cheonsu','basic','고민검수');
 assert.equal(result.isClaude,true);assert.equal(result.summary[0],'이름검수 님, 여는 이야기');
 assert.equal(result.relation.paras[0],'이름검수 님, 생성된 관계 본문');assert.equal(result.closing[0],'이름검수 님, 생성된 마지막 이야기');
 assert.equal(result.personalExtras.length,1);assert.equal(result.question.paras.length,2);
 const rendered=render(facts,'cheonsu',false,result);
 assert.equal(rendered.monthsList.children.length,12);assert.ok(rendered.monthsList.children.every(p=>p.children[1].children.length>=5));
 assert.match(html,/\(hasPremium \|\| reading.isClaude\) \? \(reading.personalExtras/);
});

test('Verified result is normalized once, preserving generated extras',()=>{
 const html=read('result.html');
 assert.doesNotMatch(html,/serverReading = normalizeReading\(readingFromServer/);
 assert.match(html,/reading = normalizeReading\(serverReading, facts, teacherId, plan, inp.question\)/);
});

test('Birthplace question tells customers why it is asked, and the answer really changes the hour (owner request 2026-12-25)',()=>{
 for(const f of ['saju.html','assets/saju-steps.js'])assert.match(read(f),/태어난 곳마다 해 뜨는 시간이 조금씩 달라요\. 정확한 시를 계산하려고 여쭤봅니다\./,f);
 const b={name:'검수',cal:'solar',y:1990,m:4,d:15,time:'07:20',sex:'male'},h=x=>w.SajuReading.buildFacts({...b,lon:x}).P.hour.slice(1);
 assert.equal(h(135),'진');assert.equal(h(126.98),'묘');
});
