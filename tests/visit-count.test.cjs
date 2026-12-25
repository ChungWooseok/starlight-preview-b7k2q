const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('2026-12-25 owner: the visitor button is always there and anyone opens or closes the numbers',()=>{
 const sql=read('supabase-visit/visit_counter_v1.sql'),js=read('assets/visit-count.js'),html=read('index.html');
 assert.match(html,/<div id="visit-box">/);
 assert.match(html,/>오늘의 방문자 수<\/button>/);
 assert.match(html,/<p id="visit-panel" hidden/);
 assert.match(js,/panel\.hidden = !panel\.hidden/);
 assert.match(sql,/from public\.site_visit_days/);
 assert.match(sql,/date '2026-12-25'/);
 assert.doesNotMatch(js,/record_visit/);
});
test('2026-12-25 owner: the owner\'s own devices are not counted',()=>{
 const vm=require('node:vm'),js=read('assets/site-visit.js');
 const run=(search,local={},session={})=>{let sent=0;const store=o=>({getItem:k=>o[k]??null,setItem:(k,v)=>{o[k]=String(v)},removeItem:k=>{delete o[k]}});
  const el={setAttribute(){},style:{},remove(){}};
  vm.runInNewContext(js,{navigator:{userAgent:'Mozilla'},window:{},URLSearchParams,location:{search},localStorage:store(local),sessionStorage:store(session),crypto:require('node:crypto').webcrypto,document:{createElement:()=>el,body:{append(){}}},setTimeout:()=>0,fetch:()=>{sent++;return Promise.resolve({ok:false})}});
  return sent;};
 const device={};
 assert.equal(run(''),1);
 assert.equal(run('?owner=1',device),0);
 assert.equal(run('',device),0);
 assert.equal(run('?owner=0',device),1);
 const admin={};
 assert.equal(run('',admin,{sajudosa_admin_session_v1:'{}'}),0);
 assert.equal(run('',admin),0);
});
