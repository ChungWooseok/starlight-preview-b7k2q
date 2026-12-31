
const assert=require('node:assert/strict'), {test}=require('node:test'), fs=require('node:fs'), vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const helper=read('assets/free-trial.js'),moon=read('tarot/js/moon-credit.js');
function mockHelper(now='2027-01-10T23:59:59+09:00',session=true,server={ok:true,available:true},httpOk=true){
 const calls=[],DateClass=class extends Date{static now(){return Date.parse(now);}};
 const box={Date:DateClass,AbortController,setTimeout:()=>1,clearTimeout:()=>{},location:{href:'https://example.invalid/tarot/'},crypto:{randomUUID:()=> 'test-request'},
 localStorage:{getItem:()=>session?JSON.stringify({access:'mock',until:Date.parse(now)+3600000}):null},fetch:async(url,options)=>{calls.push(JSON.parse(options.body));return {ok:httpOk,status:httpOk?200:409,json:async()=>server};}};
 box.window=box;box.SAJU_CONFIG={apiBase:'https://mock.invalid',inicis:{enabled:false}};box.SAJU_MEMBER={anonKey:'mock-anon'};box.SajuMember={loggedIn:()=>session};
 vm.runInNewContext(helper,box);
 return {api:box.SajuTrial,calls};
}
function mockMoon({admin=false,available=true,balance=0,consumeResponses=[{ok:true}]}={}){
 const els=new Map(),reveals=[],calls=[],spends=[];
 function el(id){if(!els.has(id)){const x={id,hidden:false,dataset:{},textContent:id==='deck'?'[]':'',style:{},classList:{toggle(){}},addEventListener(){},querySelectorAll(){return id==='daily-join-dialog'?[el('p1'),el('p2')]:[]},querySelector(){return el('query')},append(n){this.lastChild=n;},focus(){},showModal(){this.open=true}};els.set(id,x);}return els.get(id);}
 const box={document:{getElementById:el,createElement:()=>el('retry')},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},localStorage:{getItem:()=>null},CustomEvent:class{},crypto:{randomUUID:()=> 'mock-rid'},Date,Intl};
 box.window=box;box.addEventListener=()=>{};box.dispatchEvent=()=>{};box.SajuAdminPreview={on:admin,ready:Promise.resolve(admin)};
 box.SajuMember={enabled:true,loggedIn:()=>true,spend:async(...args)=>{spends.push(args);return {ok:true,balance:0}},choose(){}};
 box.SajuTrial={active:()=>true,loggedIn:()=>true,status:async()=>({ok:true,available}),requestId:()=> 'same-id',note:e=>e,consume:async(...args)=>{calls.push(args);return consumeResponses.shift()||{ok:true}}};
 const instrumented=moon.replace('function showResult(flow,chosenCards,question,limited=false){','function showResult(flow,chosenCards,question,limited=false){window.reveals.push({flow,limited});return;').replace(/  paint\(\);\r?\n\}\)\(\);/,'  window.mock={openResult:(f,c,q,useTrial)=>{if(useTrial)trialFlows.add(f);return openResult(f,c,q);},checkTrial,canDaily,spendDaily,setWallet,catalog,freeReadingLimited:()=>limitedFreeResult()}; paint();\n})();');
 box.reveals=reveals;vm.runInNewContext(instrumented,box);box.mock.setWallet(balance,true);
 return {mock:box.mock,els,calls,reveals,spends};
}
test('per-account helper sends only exact authenticated request and expires in KST',async()=>{
 const {api,calls}=mockHelper();assert.equal(api.active(),true);assert.equal((await api.status()).available,true);await api.consume('tarot-special','abc');assert.deepEqual(calls,[{action:'status'},{action:'consume',service:'tarot-special',requestId:'abc'}]);
 const expired=mockHelper('2027-01-11T00:00:00+09:00');assert.equal(expired.api.active(),false);assert.equal((await expired.api.status()).error,'trial_closed');assert.equal(expired.calls.length,0);
 const guest=mockHelper(undefined,false);assert.equal((await guest.api.status()).error,'login_required');assert.equal(guest.calls.length,0);
 const bad=mockHelper(undefined,true,{ok:true},false);assert.equal((await bad.api.status()).ok,false);
});
test('admin daily and spread without calls or charges',async()=>{
 const x=mockMoon({admin:true});assert.equal(await x.mock.spendDaily(),true);
 x.mock.openResult(x.mock.catalog.normal,[],'',true);await Promise.resolve();assert.equal(x.reveals.length,1);assert.equal(x.calls.length,0);assert.equal(x.spends.length,0);
});
test('eligible social account trial prioritizes trial over existing ticket; server consume result gates reading',async()=>{
 const x=mockMoon({balance:100});await x.mock.checkTrial();assert.equal(x.mock.canDaily(),true);assert.equal(await x.mock.spendDaily(),true);assert.deepEqual(x.calls,[['tarot-daily','same-id']]);assert.equal(x.spends.length,0);
 const y=mockMoon({balance:200,consumeResponses:[{ok:false,error:'trial_used'}]});await y.mock.checkTrial();y.mock.openResult(y.mock.catalog.normal,[],'',true);await new Promise(setImmediate);assert.equal(y.reveals.length,0);assert.equal(y.spends.length,0);assert.deepEqual(y.calls,[['tarot-normal','same-id']]);
});
test('retry uses same request ID; no result or charge on connection failure',async()=>{
 const x=mockMoon({balance:300,consumeResponses:[{ok:false,error:'trial_unavailable'},{ok:true}]});await x.mock.checkTrial();x.mock.openResult(x.mock.catalog.special,[],'',true);await new Promise(setImmediate);assert.equal(x.reveals.length,0);await x.els.get('retry').onclick();assert.equal(x.reveals.length,1);assert.deepEqual(x.calls,[['tarot-special','same-id'],['tarot-special','same-id']]);assert.equal(x.spends.length,0);
});
test('free result is limited once, paid and admin results remain full',async()=>{
 const x=mockMoon({balance:300});await x.mock.checkTrial();x.mock.openResult(x.mock.catalog.normal,[],'',true);await new Promise(setImmediate);
 assert.equal(x.reveals.length,1);assert.equal(x.reveals[0].flow.title,'타로 보기');assert.equal(x.reveals[0].limited,true);
 assert.equal(x.mock.freeReadingLimited(),false);
 const admin=mockMoon({admin:true,balance:300});admin.mock.openResult(admin.mock.catalog.special,[],'',false);
 assert.equal(admin.reveals.length,1);assert.equal(admin.reveals[0].flow.title,'스페셜 타로');assert.equal(admin.reveals[0].limited,false);
});
test('free result keeps only one card hint while paid result path remains full',()=>{assert.match(moon,/limitFreeSpreadResult\(\)/);assert.match(moon,/function limitFreeSpreadResult\(\)/);assert.match(moon,/row\.hidden=i>0/);assert.match(moon,/showResult\(flow,chosenCards,question\);/);assert.match(read('tarot/js/tarot-entry.js'),/daily-domains/);assert.match(read('tarot/index.html'),/id=\"daily-free-result-note\"/);});
test('prices and latest presentation remain',()=>{assert.match(moon,/const DAILY_COST=100;/);assert.match(moon,/normal:\{[^}]*cost:200,price:20000/);assert.match(moon,/special:\{[^}]*cost:300,price:30000/);assert.match(moon,/cards\.forEach\(card=>\{card\.hidden=false;\}\)/);assert.match(read('tarot/js/tarot-entry.js'),/topic-caption/);});
