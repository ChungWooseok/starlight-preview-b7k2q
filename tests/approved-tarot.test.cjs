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
