const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{webcrypto}=require('node:crypto');
const read=p=>fs.readFileSync(p,'utf8');
const client=read('assets/mini-survey.js'),attr=read('assets/survey-attribution.js'),admin=read('admin/surveys.js'),sql=read('supabase-admin-review/customer-survey-20261226.sql');
const origin='https://xn--hq1bt8vba426f.com';
const id='c77b6515-1a42-4ab1-8090-7e041c44d629';
function dateAt(t){return class extends Date{constructor(...args){super(...(args.length?args:[t]));}static now(){return +new Date(t);}};}
function fakeEdge(path,{date='2026-12-26T00:00:00Z',authorized=true,hashSet=new Set()}={}){
 let handler,record=[];const env={SUPABASE_URL:'https://fake.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'synthetic-test-only',SURVEY_HASH_SECRET:'synthetic-test-only-secret-not-production',ADMIN_EMAILS:'admin@example.invalid'};
 const createClient=()=>({auth:{getUser:async()=>({data:{user:{email_confirmed_at:'2026-01-01',email:authorized?'admin@example.invalid':'other@example.invalid'}}})},rpc:async(name,p)=>{record.push({name,p});if(name==='record_customer_survey_v1'){const key=p.p_day+':'+p.p_hash;if(hashSet.has(key))return {data:'duplicate'};hashSet.add(key);return {data:'recorded'};}return {data:{total:0,opinion_count:0,answers:[],opinions:[]}};}});
 const c=vm.createContext({Deno:{env:{get:k=>env[k]},serve:h=>{handler=h}},createClient,Date:dateAt(date),Response,Request,TextDecoder,TextEncoder,crypto:webcrypto});
 vm.runInContext(read(path).replace(/^import .*;$/m,'').replace('(status:number,data:unknown)','(status,data)'),c);return {handler,record};
}
const writePath='supabase-admin-review/customer-survey/index.ts',adminPath='supabase-admin-review/admin-customer-survey/index.ts';
const good={id,surface:'tarot_daily',q1:'good',channel:'facebook',q2:null,q3:'maybe',opinion:'글자가 잘 보여요'};
function req(body,opts={}){return new Request(origin+'/survey',{method:'POST',headers:{origin,'content-type':'application/json',...(opts.headers||{})},body:JSON.stringify(body)});}
test('survey UI compiles and mounts only on result containers; no login, no order data',()=>{
 for(const s of [client,attr,admin])assert.doesNotThrow(()=>new vm.Script(s));
 for(const p of ['result.html','tarot/index.html'])assert.match(read(p),/mini-survey\.js\?v=20261226-survey2/);
 assert.match(client,/paywallGate/);assert.match(client,/dataset\.surveyReady==='1'/);assert.match(client,/소중한 의견 감사해요!/);assert.doesNotMatch(read('money/index.html'),/mini-survey\.js/);assert.match(client,/result-view/);assert.match(client,/lum-outcome/);assert.match(client,/건너뛰기/);assert.match(client,/credentials:'omit'/);assert.doesNotMatch(client,/orderId|customer_name|accessToken/);
 assert.match(read('admin/index.html'),/id="survey-panel"/);
});
test('explicit attribution persists all eight channels in same session and excludes unknown',()=>{
 const map=new Map(),sessionStorage={setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 for(const ch of ['youtube','instagram','tiktok','threads','danggeun','kakao','naver','facebook']){vm.runInNewContext(attr,{sessionStorage,location:{search:'?ch='+ch},URLSearchParams,Date:dateAt('2026-12-26T00:00:00Z')});assert.equal(map.get('sajudosa_survey_channel_v1'),ch);}
 vm.runInNewContext(attr,{sessionStorage,location:{search:'?ch=unknown'},URLSearchParams,Date:dateAt('2026-12-26T00:00:00Z')});assert.equal(map.get('sajudosa_survey_channel_v1'),'facebook');
 vm.runInNewContext(attr,{sessionStorage,location:{search:'?ch=facebook'},URLSearchParams,Date:dateAt('2027-01-10T15:00:00Z')});assert.equal(map.has('sajudosa_survey_channel_v1'),false);
});
test('anonymous endpoint preserves exact channel and does not log/store raw id, duplicate same KST day',async()=>{
 const {handler,record}=fakeEdge(writePath);let r=await handler(req(good));assert.equal((await r.json()).status,'recorded');
 r=await handler(req(good));assert.equal((await r.json()).status,'duplicate');
 const p=record[0].p;assert.equal(p.p_channel,'facebook');assert.equal(p.p_q2,null);assert.match(p.p_hash,/^[a-f0-9]{64}$/);assert.ok(!JSON.stringify(p).includes(id));assert.equal(p.p_day,'2026-12-26');
});
test('manual source required only without known channel; strict enums, PII, unknown keys rejected',async()=>{
 const {handler}=fakeEdge(writePath);
 assert.equal((await handler(req({...good,channel:null,q2:'friend'}))).status,200);
 for(const x of [{...good,surface:'money'},{...good,q1:'x'},{...good,channel:null,q2:null},{...good,channel:'facebook',q2:'social'},{...good,channel:'bad'},{...good,opinion:'test@example.invalid'},{...good,opinion:'x'.repeat(121)},{...good,orderId:'test'}])assert.equal((await handler(req(x))).status,400);
});
test('KST boundary starts 12/26 00:00 and ends Jan 11 00:00; day hash changes',async()=>{
 const before=fakeEdge(writePath,{date:'2026-12-25T14:59:59Z'}),start=fakeEdge(writePath,{date:'2026-12-25T15:00:00Z'}),last=fakeEdge(writePath,{date:'2027-01-10T14:59:59Z'}),end=fakeEdge(writePath,{date:'2027-01-10T15:00:00Z'});
 assert.equal((await before.handler(req(good))).status,410);assert.equal((await start.handler(req(good))).status,200);assert.equal((await last.handler(req(good))).status,200);assert.equal((await end.handler(req(good))).status,410);
 assert.notEqual(start.record[0].p.p_hash,last.record[0].p.p_hash);
});
test('other origin, no admin token, unauthorized user denied; authorized gets aggregates only',async()=>{
 const w=fakeEdge(writePath);assert.equal((await w.handler(req(good,{headers:{origin:'https://example.invalid'}}))).status,403);
 const a=fakeEdge(adminPath),unauth=fakeEdge(adminPath,{authorized:false});
 assert.equal((await a.handler(req({page:0}))).status,401);
 assert.equal((await unauth.handler(req({page:0},{headers:{authorization:'Bearer test'}}))).status,403);
 const r=await a.handler(req({page:0},{headers:{authorization:'Bearer test'}}));assert.equal(r.status,200);assert.equal((await r.json()).report.total,0);assert.equal(a.record[0].name,'admin_customer_survey_summary_v1');
});
test('DB RLS and restrictive grants, atomic duplicate, KST server restriction, query excludes browser hash output',()=>{
 assert.match(sql,/enable row level security/);assert.match(sql,/revoke all on table public.customer_survey_v1 from public, anon, authenticated, service_role/);assert.match(sql,/primary key\(response_day,browser_day_hash\)/);assert.match(sql,/on conflict\(response_day,browser_day_hash\) do nothing/);assert.match(sql,/now\(\) at time zone 'Asia\/Seoul'/);assert.match(sql,/security invoker/);assert.match(sql,/created_at timestamptz not null default now\(\)/);assert.match(sql,/order by created_at desc,browser_day_hash asc/);assert.match(sql,/submitted_kst/);assert.match(admin,/submitted_kst/);assert.doesNotMatch(sql,/jsonb_build_object\([^\n]*'browser_day_hash'/);
});

test('locked or local sample saju cannot show survey; only explicit whole-result marker and open gate',()=>{
 const code=client.match(/surface:'saju'[^\n]+ready:\(\)=>([^\n]+)\},/)[1];let result={hidden:false,dataset:{}},gate={hidden:true};
 const ready=new Function('shown','document','return '+code);const shown=e=>!!e&&!e.hidden,doc={getElementById:k=>k==='resultContent'?result:gate};
 assert.equal(ready(shown,doc),false);result.dataset.surveyReady='1';assert.equal(ready(shown,doc),true);gate.hidden=false;assert.equal(ready(shown,doc),false);gate.hidden=true;result.hidden=true;assert.equal(ready(shown,doc),false);
 const saju=read('result.html');assert.match(saju,/delete \$\('resultContent'\)\.dataset\.surveyReady/);assert.equal((saju.match(/if \(!sampleMode\) \$\('resultContent'\)\.dataset\.surveyReady = '1'/g)||[]).length,2);
});
