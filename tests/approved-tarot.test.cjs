/* Approval baseline, 2026-12-22 19:51 KST. Run: node --test tests/approved-tarot.test.cjs */
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const baseline=require('./approved-tarot-pins.json');
function read(file){return fs.readFileSync(path.join(root,file),'utf8');}
function section(s,a,b){const x=s.indexOf(a);assert.ok(x>=0,'Missing section '+a);const y=s.indexOf(b,x+a.length);assert.ok(y>=0,'Missing section end '+b);return s.slice(x,y);}
function fingerprint(s){let h=0xcbf29ce484222325n;for(const c of s.replace(/\r\n/g,'\n')){h=BigInt.asUintN(64,(h^BigInt(c.codePointAt(0)))*0x100000001b3n)}return h.toString(16).padStart(16,'0')}
for(const p of baseline.pins)test(p.label,()=>{assert.equal(fingerprint(section(read(p.file),p.start,p.end)),p.fingerprint,'Approved section changed: '+p.label+'; inspect the change instead of restoring an older version.');});
test('Do not restore the discarded generic advice or last card copy',()=>{
 const moon=read('tarot/js/moon-credit.js'),deep=read('tarot/js/tarot-deep.js');
 assert.ok(!moon.includes("const core=String(info[info.length-1].action"));
 assert.ok(!moon.includes("기대하는 결과와 지금의 여건을 구별하고"));
 assert.ok(!deep.includes("큰 결정은 실제 사정과 숫자를 확인한 뒤에 하세요."));
 assert.match(moon,/theme\[0\]\[cardLens\(picked\[1\]\)\]/);
 assert.match(moon,/theme\[1\]\[cardLens\(last\)\]/);
});
test('Only one saju link and a simple two-button pager in tarot results',()=>{
 const html=read('tarot/index.html'),bm=read('tarot/js/benchmark-intro-wallet.js');
 assert.ok(!html.includes('class="lum-saju"'),'Duplicated result link');
 assert.ok(!bm.includes("track.className = 'bm-track'"),'Old position strip resurrected');
 assert.match(html,/id="lum-card-prev"/);
 assert.match(html,/id="lum-card-page"/);
 assert.match(html,/id="lum-card-next"/);
 assert.match(bm,/class="bm-n2"><b>내 사주 보기/);
});
test('Purchase safety remains independent of visual changes',()=>{
 const pay=read('pay.html');
 assert.match(pay,/enabled !== true/);
 assert.match(pay,/동의하고 결제하기/);
 assert.match(pay,/id="payBtn"[^>]*>확인<\/button>/);
 const teacher=read('teacher.html');
 assert.equal((teacher.match(/9,900원/g)||[]).length,1);
 assert.equal((teacher.match(/24,900원/g)||[]).length,1);
});

/* 2026-12-22 20:58 KST: daily actions are explicit, card-specific and never taken from a generic fallback. */
test('All 78 daily action lines are distinct, concrete-length, and retain the corrected Four of Cups advice',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/daily-readings.js'),ctx);
 const rows=ctx.window.StarlightDailyReadings;
 assert.equal(rows.length,78);
 assert.equal(new Set(rows.map(r=>r[0])).size,78);
 assert.equal(new Set(rows.map(r=>r[3])).size,78);
 for(const row of rows){
  assert.equal(row.length,4);
  assert.ok(row[3].trim().length>=36, row[0]+' action is too short');
  assert.ok(!/관심이 안 가는 제안 하나에 즉답|내일 다시 볼 시간을 적어/.test(row[3]),row[0]+' vague discarded advice');
 }
 const four=rows.find(r=>r[0]==='컵 네 개');
 assert.match(four[3],/좋아했던 음악 한 곡/);
 assert.match(four[3],/집 앞을 10분/);
});
test('Daily card back and one-card emphasis retain the approved colors',()=>{
 const html=read('tarot/index.html');
 const colors=section(html,'<style id="tarot-approved-blue-back-yellow-one-1222">','</style>');
 assert.match(colors,/filter:url\(#sapphire-ink\) drop-shadow/);
 assert.match(colors,/-webkit-text-fill-color:#ffd400!important/);
 assert.match(html,/daily-readings\.js\?v=/);
});
