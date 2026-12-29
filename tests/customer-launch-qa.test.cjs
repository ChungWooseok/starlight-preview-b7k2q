const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8');
test('Unconnected payment has disabled price links, without losing the approved price path for later use',()=>{
 const html=read('teacher.html'); assert.equal((html.match(/class="price-go" role="button" aria-disabled="true"/g)||[]).length,2);
 assert.match(html,/if \(paymentReady\) \{[\s\S]*?a\.href = `saju\.html/);
 assert.match(html,/else \{\s*a\.removeAttribute\('href'\)/);
 assert.match(read('assets/saju-config.js'),/enabled: false/);
 assert.match(read('money/index.html'),/disabled aria-disabled="true">결제 준비 중/);
});
test('Two paid orders for identical birth details remain separate and old records without tokens stay distinct',()=>{
 const storage=()=>{const m=new Map;return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
 const localStorage=storage(),sessionStorage=storage(),window={SAJUBOSAL_TEACHERS:{cheongi:{},wolha:{}},crypto:crypto.webcrypto};
 vm.runInNewContext(read('assets/saju-flow.js'),{window,localStorage,sessionStorage,URLSearchParams});
 const f=window.SajuFlow,base={teacher:'cheongi',plan:'basic',name:'검수용',cal:'solar',y:1989,m:8,d:27,sex:'male',place:'서울'};
 localStorage.setItem('sajudosa_archive_v1',JSON.stringify([{...base,id:'legacy',savedAt:1}]));
 f.saveArchive({...base,orderId:'a',token:'ta'});f.saveArchive({...base,orderId:'b',token:'tb'});
 assert.equal(f.getArchive().length,3);
 f.saveArchive({...base,orderId:'a',token:'ta'});assert.equal(f.getArchive().length,3);
 const q=f.itemQuery(f.getArchive()[0]);assert.equal(q.get('order'),'a');assert.equal(q.get('teacher'),'cheongi');assert.equal(q.get('plan'),'basic');
 assert.equal(f.itemQuery(f.getArchive().find(i=>i.id==='legacy')).has('token'),false);
});
test('Unverified result omits teacher and plan, and legacy records do not bypass the read gate',()=>{
 const html=read('result.html');
 assert.match(html,/id="planLine" hidden style="display:none"><\/p>/);
 assert.match(html,/id="verifiedTeacherRow" hidden style="display:none"/);
 assert.match(html,/showGate\(params\.has\('ref'\) \|\| params\.has\('legacy'\) \? 'legacy' : 'missing'\)/);
 assert.match(html,/SajuApi\.post\('reading', \{ orderId: orderId, token: token \}/);
 assert.match(html,/!Object\.hasOwn\(teachers, order\.teacher\)/);
 assert.match(html,/teacherId = order\.teacher;[\s\S]*?plan = order\.plan;/);
});
test('Birth values begin unselected and missing inputs are rejected, unknown time remains allowed',()=>{
 const html=read('saju.html');
 for(const key of ['birthYear','birthMonth','birthDay','birthHour','birthMinute']) assert.match(html,new RegExp('id="'+key+'" name="'+key+'" value=""'));
 assert.doesNotMatch(html,/name="(?:calendar|gender)"[^>]*checked/);
 assert.match(html,/if \(!invalid && !form\.elements\.calendar\.value\)/);
 assert.match(html,/if \(!invalid && !form\.elements\.gender\.value\)/);
 assert.match(html,/if \(!invalid && !unknownTime\.checked\)/);
 assert.match(html,/st\.chosen \? fmt\(st\.values\[idx\], st\.cfg\.pad\) : ''/);
 const m=read('money/index.html');assert.match(m,/var state=\{ cal:'solar', sex:'남성', teacher:'taesan' \}/);
 assert.doesNotMatch(m,/<button[^>]*data-t=/);
});
test('Free tarot and optional phone are consistent, catalogue contains no production labels',()=>{
 assert.match(read('support.html'),/10,000원 타로 풀이권으로 1장 풀이/);
 assert.match(read('policy.html'),/타로 풀이권은 1장 풀이에만 쓸 수 있습니다/);
 assert.match(read('policy.html'),/휴대전화번호\(적은 경우\)/);
 assert.match(read('tarot/index.html'),/가입하면 10,000원 타로 풀이권을 드려요/);
 assert.doesNotMatch(read('tarot/js/card-guide.js'),/새 유화풍 앞면|1번부터 번호순/);
 assert.match(read('tarot/js/moon-credit.js'),/state\.balance-=flow\.cost/);
});
test('Taesan is premium-only for every NEW checkout; other 5 teachers keep both products and old paid archives remain readable',()=>{
 const storage=()=>{const m=new Map;return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
 const localStorage=storage(),sessionStorage=storage(),ids=['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi'],window={SAJUBOSAL_TEACHERS:Object.fromEntries(ids.map(x=>[x,{}])),crypto:crypto.webcrypto};
 vm.runInNewContext(read('assets/saju-flow.js'),{window,localStorage,sessionStorage,URLSearchParams});
 const f=window.SajuFlow,base={name:'검수용',cal:'solar',y:1989,m:8,d:27,sex:'male',place:'서울'};
 for(const teacher of ids)for(const plan of ['basic','premium']){
  const allowed=teacher!=='taesan'||plan==='premium';
  assert.equal(f.planAllowed(teacher,plan),allowed);
  const ref=f.saveOrderBirth({...base,teacher},plan);assert.equal(!!ref,allowed);
  if(allowed) assert.equal(f.getOrderBirth(ref,teacher,plan).name,'검수용');
 }
 assert.equal(f.resolve(new URLSearchParams('teacher=taesan&plan=basic')).plan,'premium');
 assert.equal(f.planInfo('premium').price,30000);assert.equal(f.planInfo('basic').price,24900);
 const historical=f.saveArchive({...base,teacher:'taesan',plan:'basic',orderId:'old-paid',token:'old-token'});
 assert.equal(f.itemQuery(historical).get('plan'),'basic');
 assert.match(read('teacher.html'),/if \(id === 'taesan'\) \{[\s\S]*?basicCard\.remove\(\)/);
 assert.match(read('saju.html'),/teacherId === 'taesan' \? 'premium'/);
 assert.match(read('pay.html'),/teacherId === 'taesan' \|\| flowState\.plan/);
});

test('Unconnected checkout copy is honest and investment result cannot offer Taesan basic',()=>{
 const p=read('pay.html'),s=read('saju.html'),m=read('money/index.html');
 assert.match(p,/id="paymentMethod" hidden style="display:none"/);
 assert.match(p,/paymentReady \? '결제를 진행하시겠습니까\?' : '미리보기 결과지를 확인하시겠습니까\?'/);
 assert.match(p,/\$\('paymentMethod'\)\.hidden = !paymentReady/);
 assert.match(p,/previewReady \? '시험 결과지 보기' : '결제 준비 중'/);
 assert.match(s,/previewReady \? '미리보기로 확인하기 →' : '결제 준비 중'/);
 assert.match(m,/rec\.teacher==='taesan'\?'':'<p class="cta-desc">기본 풀이 · <b style="font-size:1\.35em">24,900원<\/b><\/p>'/);
 assert.doesNotMatch(m,/id="btn-pay-basic"|id="btn-pay-premium"/);
});

test('Tarot rebrand preserves routes, storage keys, prices, and the free reading gate',()=>{
 for(const f of ['index.html','policy.html','result.html','support.html','tarot.html','teacher.html','tarot/index.html','tarot/js/moon-credit.js','tarot/js/benchmark-intro.js','tarot/js/benchmark-intro-wallet.js','tarot/js/tarot-deep.js','tarot/saju/js/benchmark-saju.js']){
  const src=read(f);assert.doesNotMatch(src,/별빛\s*타로|STARLIGHT/,f);
 }
 const t=read('tarot/index.html');assert.match(t,/<title>사주도사 타로<\/title>/);assert.match(t,/<strong>사주도사 타로<\/strong><span>TAROT<\/span>/);
 const m=read('tarot/js/moon-credit.js');assert.match(m,/sajubosal-demo-starlight-b4/);assert.match(m,/10,000원 타로 풀이권/);assert.match(m,/결제 준비 중/);
 assert.match(read('money/index.html'),/class="moneyhome brand-logo-link" href="..\/index.html"[^>]*><img[^>]*logo-main-black\.png[^>]*alt="사주도사\.com"[^>]*><\/a>/);
});

test('Approved brand logos are linked with correct aspect ratio and routes',()=>{
 for(const f of ['index.html','teacher.html','saju.html','pay.html','archive.html','support.html','policy.html','result.html','money/index.html','admin/index.html','tarot/index.html']){const h=read(f);assert.match(h,/logo-(?:main|tarot)-(?:white|black)(?:-bigmark)?\.png/,f);assert.match(h,/assets\/brand\/og-image\.png/,f);assert.match(h,/apple-touch-icon\.png/,f)}
 const h=read('tarot/index.html');assert.match(h,/class="star-home brand-logo-link"[^>]*href="index.html"/);assert.doesNotMatch(h,/src="img\/starlight-mark-review\.webp"/);
 const r=read('result.html');assert.match(r,/brandline[^\n]*logo-main-black\.png/);assert.match(r,/result-home-brand[^\n]*(?:\n[^\n]*)?[^\n]*logo-main-white\.png/);
});

test('Approved fan mark replaces tarot circle while main brand and five navigation routes remain intact',()=>{
 const h=read('index.html'), t=read('tarot/index.html');
 assert.match(h,/door-icon" aria-hidden="true"><img src="assets\/brand\/tarot-fan-color\.svg\?v=20261223-fan1506/);
 assert.match(h,/href="tarot\/index\.html"><span class="nav-icon"[^>]*><img src="assets\/brand\/tarot-fan-color\.svg\?v=20261223-fan1506/);
 assert.match(h,/href="#top" aria-label="사주도사 홈"><span class="nav-icon"[^>]*><img src="assets\/brand\/mark-only\.png"/);
 const nav=h.match(/<nav class="mobile-nav"[\s\S]*?<\/nav>/)[0];assert.equal((nav.match(/<a /g)||[]).length,5);
 for(const path of ['index.html','teacher.html','support.html','policy.html'])assert.doesNotMatch(read(path),/class="footer-tarot-link"/,path);
 assert.equal((t.match(/logo-tarot-white-bigmark\.png\?v=20261229/g)||[]).length,4);
 assert.doesNotMatch(t,/assets\/brand\/mark-only\.png/);
 assert.equal((t.match(/class="tarot-fan-mark"/g)||[]).length,3);
});

test('2026-12-24 Kakao sign-up recovers when the return trip fails',()=>{
 assert.match(read('index.html'),/id="kakao-return-1224"[\s\S]*?location\.replace\('tarot\/index\.html'\+location\.search\+location\.hash\)/);
 assert.match(read('assets/member.js'),/e\.status === 401 \|\| [^)]*!e\.status\) && n < 3/);
 assert.match(read('tarot/js/member-ui.js'),/sajudosa-login-retry/);
});

test('2026-12-24 every customer page shows a logout button to signed-in members',()=>{
 for(const f of ['index.html','teacher.html','saju.html','pay.html','result.html','archive.html','support.html','policy.html','money/index.html','tarot/index.html'])assert.match(read(f),/assets\/exit\.js\?v=/,f);
 assert.match(read('assets/exit.js'),/로그아웃하시겠어요\?/);assert.match(read('bye.html'),/로그아웃이 끝났어요/);assert.match(read('bye.html'),/<a href="index\.html">첫 화면으로<\/a>/);assert.match(read('assets/exit.js'),/sajudosa-pick-account/);
});

test('2026-12-24 new visitors and existing members get separate buttons',()=>{
 const m=read('tarot/js/member-ui.js');assert.match(m,/처음 오셨어요\?/);assert.match(m,/이미 회원이세요\?/);assert.match(m,/member\.choose/);
 const c=read('assets/member.js');for(const w of ['카카오','구글','네이버'])assert.ok(c.includes("'"+w+"'"),w);assert.match(c,/로 시작하기/);
 assert.match(read('tarot/index.html'),/id="daily-login-go" hidden>이미 회원이에요 · 로그인/);
});

test('2026-12-24 roulette is drawn by the server and shows honest odds',()=>{
 const r=read('tarot/js/roulette.js');assert.match(r,/당첨 확률 20%/);assert.match(r,/member\.spin\(\)/);assert.doesNotMatch(r.replace(/\/\*[\s\S]*?\*\//g,''),/별빛|무료/);
 assert.match(read('policy.html'),/당첨 확률은 20%/);
});

test('2026-12-24 daily tarot asks for the worry or wish only once',()=>{
 const w=read('tarot/js/benchmark-intro-wallet.js');assert.doesNotMatch(w,/하나만 고르시면|ASKS/);assert.match(w,/daily-personal-input/);
 assert.match(read('tarot/js/spread-reading.js'),/마음속 소원/);
});

test('2026-12-24 birth questions come one at a time, ask leap months, and never pre-check consent',()=>{
 const s=read('assets/saju-steps.js');assert.match(read('saju.html'),/assets\/saju-steps\.js\?v=/);
 assert.match(s,/음력 평달/);assert.match(s,/음력 윤달/);assert.match(s,/when: \(\) => !known/);assert.match(s,/필수만 동의하고 시작하기/);assert.match(s,/입력 완료/);assert.doesNotMatch(s,/ad\.checked = true/);assert.match(read('tarot/index.html'),/js\/wish-answer\.js/);
});

test('2026-12-24 saju result answers the submitted wish first and never promises an outcome',()=>{
 const r=read('assets/saju-reading.js');assert.match(r,/buildWishAnswer: buildWishAnswer/);assert.match(r,/약속해 주는 것은 아니에요/);
 const h=read('result.html');assert.ok(h.indexOf('id="chapWish"')>0&&h.indexOf('id="chapWish"')<h.indexOf('id="chartCard"'));
});

test('2026-12-24 tarot sign-up is one tap, names the optional ad mail, and keeps a required-only choice',()=>{
 const m=read('tarot/js/member-ui.js');assert.match(m,/<b>전체 동의하고 받기<\/b><small>[^<]*광고 메일 받기 포함<\/small>/);assert.match(m,/필수만 동의하고 받기/);assert.doesNotMatch(m,/type="checkbox"/);assert.match(m,/agree\(true\)/);assert.match(m,/agree\(false\)/);
});

test('2026-12-24 glass buttons never touch transform, which places the tarot card arrows', () => {
 const css=read('assets/glass.css');assert.match(css,/@layer sajuglass/);assert.doesNotMatch(css,/transform/);
 for(const f of ['index.html','teacher.html','saju.html','pay.html','result.html','archive.html','support.html','policy.html','bye.html','manse.html','money/index.html','tarot/index.html'])assert.match(read(f),/assets\/glass\.css\?v=/,f);
});
