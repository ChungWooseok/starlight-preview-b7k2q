const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), vm = require('node:vm');
const src = fs.readFileSync('assets/admin-preview.js', 'utf8');
async function run(store, reply, search = '', postReply = {ok:true,data:{reading:{source:'anthropic-report-v1'}}}) {
  const calls = [], apiCalls = [], mk = data => ({ getItem: k => data[k] ?? null, setItem: (k,v) => {data[k]=v;} });
  const window = { SajuApi: {post: async (...args) => {apiCalls.push(args);return postReply;}}, SAJU_CONFIG: { apiBase: 'https://x.test' }, sessionStorage: mk(store.session || {}), localStorage: mk(store.local || {}), dispatchEvent() {} };
  const ctx = { window, location: { search }, document: { getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, addEventListener() {}, append() {} }), body: { append() {} } }, Event: class {}, URLSearchParams, AbortController, setTimeout, clearTimeout,
    fetch: async (url, o) => { calls.push([url, o.headers.Authorization]); return {status:reply.ok?200:403,...reply}; } };
  vm.runInNewContext(src, ctx);
  return { on: await window.SajuAdminPreview.ready, calls, apiCalls, preview:window.SajuAdminPreview };
}
const session = { sajudosa_admin_session_v1: JSON.stringify({ accessToken: 'T', expiresAt: new Date(Date.now() + 120000).toISOString() }) };
test('관리자 시험 보기는 서버가 확인해야만 열린다', async () => {
  const ok = await run({ session }, { ok: true, json: async () => ({ ok: true }) });
  assert.equal(ok.on, true);
  assert.deepEqual(ok.calls, [['https://x.test/functions/v1/admin-session', 'Bearer T']]);
  assert.equal((await run({ session }, { ok: false, json: async () => ({ ok: false }) })).on, false);
  const none = await run({ local: { sajudosa_visit_owner_v1: '1' } }, { ok: true, json: async () => ({ ok: true }) }, '?owner=1');
  assert.equal(none.on, false);
  assert.equal(none.calls.length, 0);
});

test('실제 관리자 Claude 시험은 인증 후 전용 서버를 호출하고 동일 draft를 재사용한다', async () => {
  const verified=await run({session:{...session}}, {ok:true,json:async()=>({ok:true})});
  const args=['wolha','premium',{pillars:{}},'가상 서비스가 잘 되기를 바랍니다','draft1','male'];
  const first=await verified.preview.generateReport(...args);
  assert.equal(first.ok,true);
  assert.equal(verified.apiCalls.length,1);
  assert.equal(verified.apiCalls[0][0],'admin-reading-preview');
  assert.equal(verified.apiCalls[0][2].token,'T');
  assert.equal((await verified.preview.generateReport(...args)).ok,true);
  assert.equal(verified.apiCalls.length,1);
  const guest=await run({}, {ok:true,json:async()=>({ok:true})});
  assert.equal((await guest.preview.generateReport(...args)).ok,false);
  assert.equal(guest.apiCalls.length,0);
  const failure=await run({session:{...session}}, {ok:true,json:async()=>({ok:true})},'',{ok:false,data:{error:'ai_failed'}});
  assert.equal((await failure.preview.generateReport(...args)).ok,false);
});
test('결과지 인쇄 여백, 관리자 실제 AI 생성 실패 안내, 미리보기 메일 안내가 있는지 확인',()=>{
  const result=fs.readFileSync('result.html','utf8');
  assert.match(result,/report-cover-breathing-room-20261226/);
  assert.match(result,/SajuAdminPersonalV7\.minimalInput\(teacherId,plan,chart,safeQuestion/);
  assert.match(result,/SajuAdminPersonalV7\.mount\(\{container:personalBox,input:input,draft:params\.get\(/);
  assert.match(result,/call:window\.SajuAdminPreview\.callPersonalV7,countCall:window\.SajuAdminPreview\.countPersonalV7/);
  const personal=fs.readFileSync("assets/admin-personal-preview-v7.js","utf8");
  assert.match(personal,/GENERATION_ENABLED/);
  assert.match(personal,/if\(!consent\.checked/);
  assert.match(result,/showGate\('preview_ai_failed',\{error:'invalid_result'\}\);return;/);
  assert.match(result,/showGate\('preview_ai_failed',\{error:'admin_preview_migrating'\}\);return;/);
  assert.match(result,/emailBtn.hidden = true/);
  assert.match(result,/testResult\?\.kind!=='personal_admin_preview'\|\|testResult\.reading\?\.source!=='anthropic-report-v1'/);
  assert.match(result,/이 화면을 반복해서 눌러도 새 AI 풀이가 시작되지는 않습니다/);
  const server=fs.readFileSync('supabase-admin-review/admin-reading-preview/index.ts','utf8');
  assert.match(server,/client.auth.getUser\(token\)/);
  assert.match(server,/allowed.includes/);
  assert.doesNotMatch(server,/\.from\('orders'\)|\.insert\(|\.update\(/);
  const prompt=fs.readFileSync('supabase-admin-review/admin-reading-preview/claude-report.ts','utf8');
  assert.match(prompt,/premium\?550:400/);
});
