const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), vm = require('node:vm');
const src = fs.readFileSync('assets/admin-preview.js', 'utf8');
async function run(store, reply, search = '') {
  const calls = [], mk = data => ({ getItem: k => data[k] ?? null });
  const window = { SAJU_CONFIG: { apiBase: 'https://x.test' }, sessionStorage: mk(store.session || {}), localStorage: mk(store.local || {}), dispatchEvent() {} };
  const ctx = { window, location: { search }, document: { createElement: () => ({ style: {} }), body: { append() {} } }, Event: class {}, AbortController, setTimeout, clearTimeout,
    fetch: async (url, o) => { calls.push([url, o.headers.Authorization]); return reply; } };
  vm.runInNewContext(src, ctx);
  return { on: await window.SajuAdminPreview.ready, calls };
}
const session = { sajudosa_admin_session_v1: JSON.stringify({ accessToken: 'T', expiresAt: new Date(Date.now() + 60000).toISOString() }) };
test('관리자 시험 보기는 서버가 확인해야만 열린다', async () => {
  const ok = await run({ session }, { ok: true, json: async () => ({ ok: true }) });
  assert.equal(ok.on, true);
  assert.deepEqual(ok.calls, [['https://x.test/functions/v1/admin-session', 'Bearer T']]);
  assert.equal((await run({ session }, { ok: false, json: async () => ({ ok: false }) })).on, false);
  const none = await run({ local: { sajudosa_visit_owner_v1: '1' } }, { ok: true, json: async () => ({ ok: true }) }, '?owner=1');
  assert.equal(none.on, false);
  assert.equal(none.calls.length, 0);
});
