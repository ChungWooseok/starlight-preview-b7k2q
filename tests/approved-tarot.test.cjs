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
 assert.match(moon,/StarlightSpread\.interpret\(cards,picked,topic\?\.id,directions,question\)/);
 assert.match(moon,/lum-summary-core'\)\.textContent=interpretation\.core/);
 assert.match(moon,/lum-summary-flow'\)\.textContent=interpretation\.flow/);
 assert.ok(!moon.includes('const themeCases='));
 assert.ok(!moon.includes("detail?.[2]||c.a1"));
 assert.match(deep,/StarlightSpread\.month\(cards,c,id,reversed\)/);
});
test('Only one saju link and a simple two-button pager in tarot results',()=>{
 const html=read('tarot/index.html'),bm=read('tarot/js/benchmark-intro-wallet.js');
 assert.ok(!html.includes('class="lum-saju"'),'Duplicated result link');
 assert.ok(!bm.includes("track.className = 'bm-track'"),'Old position strip resurrected');
 assert.match(html,/id="lum-card-prev"/);
 assert.match(html,/id="lum-card-page"/);
 assert.match(html,/id="lum-card-next"/);
 assert.match(bm,/class="bm-ask-go" href="\.\.\/index\.html#teachers">내 사주로 이어서 보기<\/a>/);
});
test('Purchase safety remains independent of visual changes',()=>{
 const pay=read('pay.html');
 assert.match(pay,/enabled !== true/);
 assert.match(pay,/sampleOnly \? \{ ok: true \} : validate\(\)/);
 assert.doesNotMatch(pay,/id="confirmLayer"/);
 assert.match(pay,/id="payBtn"[^>]*>확인<\/button>/);
 const teacher=read('teacher.html');
 assert.equal((teacher.match(/24,900원/g)||[]).length,1);
 assert.equal((teacher.match(/30,000원/g)||[]).length,1);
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

test('Integrated spread uses exact card and position with six topic dimensions, not catalogue questions',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/daily-readings.js'),ctx);
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const deck=ctx.window.StarlightDailyReadings.map((r,i)=>({name:r[0],id:i}));
 const engine=ctx.window.StarlightSpread, topics=['love','work','money','business','health','relationship'];
 const unique=new Set();
 for(const topic of topics)for(let i=0;i<78;i++){
  for(const n of [3,5]){
   const cards=Array.from({length:n},(_,j)=>deck[(i+j*17)%78]);
   const res=engine.interpret(deck,cards,topic);
   assert.equal(res.positions.length,n);
   assert.ok(res.core.length>=70 && res.flow.length>=100);
   assert.notEqual(res.core,res.flow);
   assert.doesNotMatch(res.core+res.flow,/undefined|카드의 기본 뜻|무슨 뜻이에요/);
   assert.ok(cards.every(c=>!res.core.includes('「'+c.name+'」')));
   unique.add(topic+n+res.core);
  }
  const month=engine.month(deck,deck[i],topic);
  assert.ok(month.body.length>=70 && month.action.length>=20);
 }
 assert.equal(unique.size,936);
 const two=engine.interpret(deck,[deck[38],deck[51],deck[64]],'work');
 assert.match(two.core,/결정하길 기다리면 교착 상태/);
 assert.match(two.flow,/두 선택 앞에서/);
 assert.notEqual(two.core,engine.interpret(deck,[deck[38],deck[51],deck[64]],'love').core);
});

test('Daily tarot has an overall reading plus five practical domains for every card',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/daily-readings.js'),ctx);
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const cards=ctx.window.StarlightDailyReadings.map((r,i)=>({name:r[0],id:i}));
 const unique=new Set();
 for(const c of cards){
  const r=ctx.window.StarlightSpread.daily(cards,c);
  assert.equal(r.overall.length,2);
  assert.equal(r.domains.length,5);
  assert.deepEqual(Array.from(r.domains,d=>d.title),['애정·인간관계운','직장·학업운','금전운','사업·활동운','건강·휴식운']);
  assert.ok(r.domains.every(d=>d.paragraphs.length>=2 && d.paragraphs.every(p=>p.trim().length>20)),c.name);
  unique.add(r.headline);
 }
 assert.equal(unique.size,78);
 assert.match(read('tarot/index.html'),/StarlightSpread\.daily\(deck,c,reversed,/);
});
// Keep the basic 10,000 won monthly-card entitlement protected by this existing workflow.
require('./basic-monthly-report.test.cjs');

test('All 78 cards have distinct reversed readings; reversed and upright spreads retain their positions',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const E=ctx.window.StarlightSpread, deck=Array.from({length:78},(_,i)=>({name:'card-'+i}));
 const unique=new Set();
 for(let i=0;i<78;i++){
  const a=E.daily(deck,deck[i]),b=E.daily(deck,deck[i],true);
  assert.notEqual(a.overall[0],b.overall[0]);assert.notEqual(a.action,b.action);
  assert.equal(b.domains.length,5);assert.ok(b.domains.every(x=>x.paragraphs.length>=2));
  unique.add(b.overall[0]);
 }
 assert.equal(unique.size,78);
 for(const key of ['love','work','money','business','health','relationship'])for(let i=0;i<78;i++)for(const n of [3,5]){
  const picked=Array.from({length:n},(_,j)=>deck[(i+j*17)%78]);
  const directions=picked.map((_,j)=>j%2===0);
  const r=E.interpret(deck,picked,key,directions);
  assert.equal(r.positions.length,n);assert.equal(r.positions[0].reversed,true);assert.equal(r.positions[1].reversed,false);
  assert.ok(r.flow.length>100);assert.doesNotMatch(r.flow,/undefined/);
 }
 assert.match(E.daily(deck,deck[48],true).overall[0],/남의 감정까지/);
});
test('Specific questions change guidance without claiming predictive certainty; no question remains optional',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const E=ctx.window.StarlightSpread, deck=Array.from({length:78},(_,i)=>({name:'card-'+i})),picked=[deck[48],deck[51],deck[64]];
 const cases=[['재회할 수 있을까요?','재회와 이별'],['고백해도 될까요?','상대의 마음과 연락'],['이직해야 하나요?','이직과 퇴사'],['면접에 합격할까요?','취업과 면접'],['주식 투자할까요?','투자와 큰 금전 결정'],['매출을 늘리고 싶어요','매출과 고객'],['잠이 안 와요','피로와 휴식'],['가족과 갈등이 있어요','가족 관계']];
 const answers=new Set();
 for(const [question,title] of cases){
  const a=E.daily(deck,deck[48],true,question), b=E.interpret(deck,picked,'love',[true,false,true],question);
  assert.equal(a.personal.title,title);assert.equal(b.personal.title,title);assert.equal(a.personal.question,question);
  assert.ok(a.personal.action.length>40);answers.add(b.core);
 }
 assert.equal(answers.size,cases.length);
 assert.equal(E.daily(deck,deck[48],false,'').personal,null);
 assert.equal(E.daily(deck,deck[48],true,'알 수 없는 질문').personal.recognized,false);
 assert.equal(E.daily(deck,deck[48],true,'가슴 통증').personal.safety,true);
 const html=read('tarot/index.html'), moon=read('tarot/js/moon-credit.js'), entry=read('tarot/js/tarot-entry.js');
 assert.match(entry,/daily-personal-input/);assert.match(html,/daily-personal-result/);
 assert.match(moon,/lum-personal-input/);assert.match(moon,/questionField.querySelector\('textarea'\).value/);
 assert.match(moon,/directionName\(directions\[i\]\)/);
});

test('Korean question input composes 2-set keyboard typing and respects native IME, editing, paste',()=>{
 const vm=require('node:vm'),ctx={window:{},Event:class{constructor(type){this.type=type;}}};
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const E=ctx.window.StarlightSpread;
 for(const [keys,expected] of [['dkssudgktpdy','안녕하세요'],['gksrmf','한글'],['rhk','과'],['dnjf','월'],['rkqtdl','값이'],['rkT','갔'],['gksrmf 123!','한글 123!'],['dlwlr','이직'],['gksrmf whgdkdy','한글 좋아요']]){
  assert.equal(E.composeHangul(keys),expected);
 }
 class Field{
  constructor(){this.value='';this.selectionStart=0;this.selectionEnd=0;this.maxLength=160;this.listeners={};}
  addEventListener(k,f){(this.listeners[k]||=[]).push(f);}
  dispatchEvent(e){for(const f of this.listeners[e.type]||[])f(e);}
  event(type,props={}){let e={type,...props,preventDefault(){this.prevented=true}};this.dispatchEvent(e);return e;}
  setRangeText(text,start,end){this.value=this.value.slice(0,start)+text+this.value.slice(end);this.selectionStart=this.selectionEnd=start+text.length;}
  focus(){}
  setAttribute(k,v){this[k]=v;}
  type(key,extras={}){const e=this.event('keydown',{key,...extras});if(!e.prevented&&key.length===1&&!extras.isComposing&&!extras.ctrlKey&&!extras.metaKey){this.setRangeText(key,this.selectionStart,this.selectionEnd);this.event('input');}return e;}
 }
 const field=new Field(),toggle=new Field();E.enableKoreanQuestion(field,toggle);
 for(const key of 'gksrmf')field.type(key);
 assert.equal(field.value,'한글');
 field.type('Backspace');assert.equal(field.value,'한그');
 field.type('f');assert.equal(field.value,'한글');
 field.type(' ');field.type('r');field.type('k');field.type('Shift');field.type('T');assert.equal(field.value,'한글 갔');
 field.event('compositionstart');assert.equal(field.type('r',{isComposing:true}).prevented,undefined);field.setRangeText('다',field.selectionStart,field.selectionEnd);field.event('compositionend');assert.equal(field.value,'한글 갔다');
 field.event('input');field.setRangeText(' ABC',field.selectionStart,field.selectionEnd);field.event('input');assert.equal(field.value,'한글 갔다 ABC');
 toggle.event('click');field.type('x');assert.equal(field.value,'한글 갔다 ABCx');
 toggle.event('click');field.selectionStart=0;field.selectionEnd=2;for(const k of 'dkssud')field.type(k);assert.equal(field.value,'안녕 갔다 ABCx');
 field.event('blur');field.selectionStart=field.selectionEnd=field.value.length;
 let event=field.event('beforeinput',{inputType:'insertText',data:'r',cancelable:true});assert.equal(event.prevented,true);
 event=field.event('beforeinput',{inputType:'insertText',data:'k',cancelable:true});assert.equal(event.prevented,true);assert.ok(field.value.endsWith('가'));
});

test('Explicit romantic rejection is interpreted as rejection, not an invitation to pursue',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const E=ctx.window.StarlightSpread,deck=Array.from({length:78},(_,i)=>({name:'card-'+i}));
 for(const question of ['내가 좋아하는 그 여자가 날 싫어 해요','좋아하는 사람이 나를 싫어해요','고백했는데 거절당했어요','상대가 연락하지 말라고 해요']){
  for(let i=0;i<78;i++)for(const n of [3,5]){
   const picked=Array.from({length:n},(_,j)=>deck[(i+j*17)%78]),r=E.interpret(deck,picked,'love',picked.map((_,j)=>j%2===0),question);
   assert.equal(r.personal.title,'짝사랑과 거절');assert.match(r.personal.body,/선택을 받아들이고/);
   assert.match(r.personal.body,/카드로 확정할 수는 없습니다/);assert.match(r.core,/가치/);
   assert.doesNotMatch([r.personal.body,r.personal.action,r.core,r.flow,...r.positions.flatMap(p=>[p.body,p.action])].join(' '),/계속 자료를 모으며|실제 연습|만남 제안을 건네|연락을 먼저 한 번|상대의 마음을 얻기 위한/);
  }
 }
 const r=E.daily(deck,deck[71],true,'좋아하는 여자가 나를 싫어해요');
 assert.equal(r.personal.title,'짝사랑과 거절');assert.match(r.action,/연락과 SNS 확인을 쉬어/);
 const d=read('tarot/js/tarot-deep.js');assert.match(d,/personal\?\.rejection\?window\.StarlightSpread\.rejectionMonth/);
 assert.match(d,/personal\?\.rejection\?personal\.takeaway/);
});

test('Home prioritizes all six unchanged portraits and delays the next intro download without blocking manual playback',()=>{
 const html=read('index.html');
 const portraits=[...html.matchAll(/<img src="(assets\/teacher-\d\d-[a-z]+\.webp)" alt="[^"]+" loading="eager" decoding="async" fetchpriority="high">/g)].map(x=>x[1]);
 assert.equal(portraits.length,6);assert.equal(new Set(portraits).size,6);
 for(const src of portraits)assert.ok(html.includes('<link rel="preload" as="image" href="'+src+'" fetchpriority="high">'),src);
 assert.ok(!/<img src="assets\/teacher-\d\d-[a-z]+\.webp"[^>]*loading="lazy"/.test(html));
 assert.match(html,/Promise\.race\(\[allPortraitsReady, new Promise\(resolve => setTimeout\(resolve, 750\)\)\]\)/);
 assert.match(html,/if \(!videoSourceLoaded && !manual\) await firstVideoBudget/);
 assert.match(html,/await startHeroVideo\(true\)/);
 assert.match(html,/allPortraitsReady\.then\(\(\) => \{/);
 assert.equal(new Set([...html.matchAll(/assets\/intro1222\/\d\d-[a-z]+-safe-v2-1223\.mp4/g)].map(x=>x[0])).size,6);
});

test('Personal question blocks use dark readable ink on white paper in all tarot modes',()=>{
 const vm=require('node:vm');
 const createElement=tag=>({tag,children:[],style:{values:{},setProperty(k,v,p){this.values[k]=[v,p];}},append(...xs){this.children.push(...xs);}});
 const ctx={window:{},document:{createElement}};
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const p={recognized:true,title:'애정',question:'좋아하는 사람이 나를 싫어해요',body:'첫 문단\n\n둘째 문단',action:'마음을 돌보세요.'};
 const sec=ctx.window.StarlightSpread.questionBlock(p);
 assert.equal(sec.children.length,5);
 assert.deepEqual(sec.style.values['background-color'],['#ffffff','important']);
 for(const el of [sec,...sec.children]){
  const expected=el.tag==='h3'?'#171717':'#404040';
  assert.deepEqual(el.style.values.color,[expected,'important']);
  assert.deepEqual(el.style.values['-webkit-text-fill-color'],[expected,'important']);
 }
 assert.match(read('tarot/index.html'),/<script\b[^>]*src="js\/spread-reading\.js\?v=[\w-]+"/);
});

test('Approved Claude story file and storyChapters host stay in site deployments',()=>{
 const html=read('result.html'),story=read('assets/saju-story.js');
 assert.match(html,/id="storyChapters"/);
 assert.match(html,/assets\/saju-story\.js\?v=/);
 assert.match(html,/window\.SajuStory\.build\(facts, plan\)/);
 assert.match(story,/global\.SajuStory\s*=\s*\{\s*build:\s*build/);
 assert.ok(story.length>1000,'Story source must not be removed or replaced with an empty stub');
});

test('Every tarot-to-saju result link opens the six-teacher chooser, including stale links',()=>{
 const html=read('tarot/index.html'), wallet=read('tarot/js/benchmark-intro-wallet.js'), legacy=read('tarot/js/benchmark-intro.js');
 for(const source of [html,wallet,legacy])assert.doesNotMatch(source,/href="(?:\.\.\/saju\.html\?from=tarot|saju\/index\.html)"[^>]*(?:class="bm-n2"|hidden)/);
 assert.match(html,/id="toSaju" href="\.\.\/index\.html#teachers"/);
 assert.match(html,/id="guide-saju-cta" href="\.\.\/index\.html#teachers"/);
 for(const source of [legacy]){
  assert.equal((source.match(/href="\.\.\/index\.html#teachers" class="bm-n2"/g)||[]).length,2);
  assert.match(source,/class="bm-saju" href="\.\.\/index\.html#teachers"/);
 }
 const home=read('index.html');
 assert.match(home,/id="teachers"/);
 assert.equal(new Set([...home.matchAll(/class="teacher-hit" href="teacher\.html\?teacher=([^&"]+)/g)].map(x=>x[1])).size,6);
 const vm=require('node:vm'), guard=section(read('saju.html'),'<script id="tarot-teacher-choice-1223">','</script>').split('>')[1];
 for(const [search,target] of [['?from=tarot','index.html#teachers'],['?from=tarot&teacher=wolhyang',null],['?teacher=cheonsu',null],['',null]]){
  let redirected=null;
  vm.runInNewContext(guard,{URLSearchParams,location:{search,replace(s){redirected=s;}}});
  assert.equal(redirected,target);
 }
});

test('Home entrances have equal tracks, distinct product details and exact prices',()=>{
 const html=read('index.html'),css=read('hero1222.css'),money=read('money/index.html');
 const links=[...html.matchAll(/<a class="door door-(tarot|saju|money)"[^>]*>([\s\S]*?)<\/a>/g)];
 assert.equal(links.length,3);
 const expected={
  tarot:[['오늘의 운세 · 1장','10,000원'],['기본 풀이 · 3장','20,000원'],['종합 풀이 · 5장','30,000원']],
  saju:[['기본 풀이','24,900원'],['종합 풀이','30,000원']],
  money:[['금전운 종합 풀이','30,000원']]
 };
 assert.equal(new Set(links.map(x=>x[1])).size,3);
 for(const [_,type,body] of links){
  const rows=[...body.matchAll(/class="tarot-tier-label">([^<]+)<\/span><span class="door-menu-price">([^<]+)<\/span>/g)].map(x=>[x[1],x[2]]);
  assert.deepEqual(rows,expected[type],type);
  assert.ok((body.match(/class="door-menu-detail"/g)||[]).length>=rows.length,type+' product descriptions');
 }
 assert.match(css,/grid-template-columns:repeat\(3,minmax\(0,1fr\)\);grid-auto-rows:1fr/);
 assert.match(css,/\.hero \.doors \.door\{grid-column:auto/);
 assert.match(html,/\.door-menu-price\{[^}]*white-space:nowrap/);
 assert.match(money,/id="money-price"[\s\S]*?30,000원[\s\S]*?결제 연결 준비 중/);
 assert.match(money,/투자 체질 사주 미리보기 · 30,000원 · 실제 결제 없음/);
});

test('Tarot entry: three equal rounded product buttons with separate prices, then guide; catalogue is a utility',()=>{
 const html=read('tarot/index.html'),js=read('tarot/js/benchmark-intro-wallet.js');
 const menu=section(html,'<nav id="tarot-entry"','</nav>');
 const buttons=[...menu.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
 const expected=[['open-daily','오늘의 운세 타로','카드 1장 · 10,000원'],['entry-topics','나의 고민 기본 풀이','카드 3장 · 20,000원'],['entry-topics-special','나의 고민 종합 풀이','카드 5장 · 30,000원']];
 assert.equal(buttons.length,expected.length);
 for(let i=0;i<expected.length;i++){
  const [,attrs,body]=buttons[i], [id,title,price]=expected[i];
  assert.ok(attrs.includes('id="'+id+'"'),id);
  assert.ok(body.includes('>'+title+'</b>'),title);
  assert.ok(body.includes('>'+price+'</span>'),price);
  assert.match(attrs,/min-height:var\(--dart-product-height,170px\)/);
  assert.match(attrs,/border-radius:999px/);
  assert.match(body,/white-space:normal/);
 }
 assert.match(menu,/<\/button>\s*<section[^>]*id="tarot-reading-guide"[\s\S]*?마음에 둔 일 하나[\s\S]*?한 장씩[\s\S]*?3장 또는 5장/);
 assert.equal((html.match(/id="tarot-reading-guide"/g)||[]).length,1);
 assert.doesNotMatch(menu,/data-open-guide/);
 const util=section(html,'<section id="tarot-utility-menu"','</section>');
 assert.match(util,/data-open-guide[\s\S]*?카드 도감 78장/);
 assert.doesNotMatch(js,/const hello = document\.createElement/);
 assert.match(html,/#starlight-main\.entry-view #starlight-route\{display:none!important\}/);
});

test('Welcome greeting uses the same separated opening and closing quote motif inside its panel',()=>{
 const html=read('tarot/index.html');
 const guide=section(html,'<section class="bm-hello" id="tarot-reading-guide"','</section>');
 assert.match(guide,/<blockquote id="tarot-greeting-quote">[\s\S]*어서 오세요[\s\S]*<\/blockquote>/);
 const style=section(html,'<style id="tarot-greeting-quote-1223">','</style>');
 assert.match(style,/border-top:1\.5px solid #d6b275!important;border-bottom:1\.5px solid #d6b275!important/);
 assert.match(style,/::before\{content:"“"!important;left:0;right:auto;top:auto;bottom:calc\(100% \+ 4px\)/);
 assert.match(style,/::after\{content:"”"!important;right:0;left:auto;bottom:auto;top:calc\(100% \+ 4px\)/);
});
test('The topic picker names the concern and keeps six subjects with separate basic and premium entry',()=>{
 const html=read('tarot/index.html'),entry=read('tarot/js/tarot-entry.js');
 assert.match(html,/<h2 id="topic-heading"[^>]*>나의 고민 풀이<\/h2>/);
 assert.deepEqual([...entry.matchAll(/\{id:'(love|work|money|business|health|relationship)',name:/g)].map(v=>v[1]),['love','work','money','business','health','relationship']);
 assert.match(entry,/byId\('entry-topics'\)\.addEventListener\('click',\(\)=>showTopics\('normal'\)\)/);
 assert.match(entry,/byId\('entry-topics-special'\)\?\.addEventListener\('click',\(\)=>showTopics\('special'\)\)/);
});
test('The bottom saju links show the actual starting price and retain the chooser target',()=>{
 const html=read('tarot/index.html'),bm=read('tarot/js/benchmark-intro-wallet.js');
 assert.match(html,/id="toSaju" href="\.\.\/index\.html#teachers"[^>]*>[^<]*24,900원부터/);
 assert.match(html,/id="guide-saju-cta" href="\.\.\/index\.html#teachers"[^>]*>[^<]*24,900원부터/);
 assert.match(bm,/class="bm-ask-go" href="\.\.\/index\.html#teachers">내 사주로 이어서 보기<\/a>/);
});

test('2026-12-25 owner: all tarot readings end with the same approved closing and saju chooser',()=>{
 const b=read('tarot/js/benchmark-intro-wallet.js');
 const copy="오늘 카드가 보여 준 건 지금 내 앞에 놓인 흐름이에요. 그런데 이 흐름이 왜 나에게 왔는지, 언제 풀리는지는 카드 한 장으로는 다 보이지 않아요. 그 비밀은 사주 안에 있습니다.";
 assert.ok(b.includes("const SAJU_CLOSING = '"+copy+"';"));
 assert.equal((b.match(/<b>다른 타로 풀이 보기<\/b>/g)||[]).length,2);
 assert.match(b,/const ask = askBox\(\)\.box;[\s\S]*?resultSec\.append\(nx\);[\s\S]*?reading\.insertAdjacentElement\('afterend', ask\)/);
 assert.match(b,/out\.append\(ask\.box, nx\)/);
 assert.match(read('tarot/js/tarot-deep.js'),/box\.append\(sec1\);[\s\S]*?if \(ask\) box\.append\(ask\);[\s\S]*?box\.append\(sec2\);/);
 assert.match(b,/box\.querySelector\('p'\)\.textContent = SAJU_CLOSING/);
 assert.ok(b.includes('<h3>카드가 말하지 못한 한 가지</h3>'));
 assert.match(b,/class="bm-ask-go" href="\.\.\/index\.html#teachers">내 사주로 이어서 보기<\/a>/);
 assert.doesNotMatch(b,/SAJU\('(?:wolha|cheongun|wolhyang|cheonsu)'\)|ask\.set\(/);
 assert.match(read('tarot/index.html'),/<script\b[^>]*src="js\/benchmark-intro-wallet\.js\?v=[\w-]+"/);
 assert.match(read('tarot/index.html'),/사주 보러 가기 \(24,900원부터\)/);
});
test('2026-12-27 owner: signup gift and date-limited account trial only; original prices and credit costs retained',()=>{
 const allowed=['첫 타로 1장 풀이를 무료로 볼 수 있어요.','가입 선물로 1회 무료 보기 →','가입 선물 풀이권으로 첫 1회 무료.'];
 for(const f of ['index.html','teacher.html','saju.html','pay.html','policy.html','support.html','archive.html','money/index.html','tarot/index.html','assets/member-box.js','assets/saju-flow.js','tarot/js/moon-credit.js','tarot/js/member-ui.js','tarot/js/coin-fx.js','tarot/js/benchmark-intro-wallet.js']){
  let src=read(f).replace(/\/\*[\s\S]*?\*\//g,'');
  assert.doesNotMatch(src,/별빛/,f);
  if(f==='index.html')for(const line of allowed){
   assert.equal(src.split(line).length,2,line);
   src=src.replace(line,'');
  }
  // The owner explicitly approved the temporary 2027-01-10 account trial. Allow only the exact new eligible-page copy.
  const eventCopy={
    'teacher.html':['1월 10일까지 무료 체험 →'],
    'saju.html':['무료 체험 신청하기 →','1월 10일까지 카카오·구글 로그인 계정당 무료 체험 1회입니다. 실제 결제는 하지 않습니다.'],
    'pay.html':['무료 체험','무료 체험 결과지를 확인하시겠습니까?','전체 무료 체험 결과지 보기'],
    'tarot/js/moon-credit.js':['로그인하고 무료 체험','무료 체험 시작','무료 체험 확인 중입니다.','무료 체험 · 결제 없음','1월 10일까지 로그인 계정당 무료 체험 1회입니다.']
  };
  for(const phrase of (eventCopy[f]||[]).sort((a,b)=>b.length-a.length))src=src.split(phrase).join('');
  assert.doesNotMatch(src,/무료/,f);
 }
 const credit=read('tarot/js/moon-credit.js');
 assert.match(credit,/const DAILY_COST=100;/);
 assert.match(credit,/normal:\{[^}]*cost:200,price:20000/);
 assert.match(credit,/special:\{[^}]*cost:300,price:30000/);
 assert.match(credit,/const canDaily=\(\)=>admin\(\)\|\|\(state\.joined&&state\.balance>=DAILY_COST\)\|\|trialAvailable\(\)/);
}); 

test('Saju invitation is suppressed for rejection and sensitive or financial concerns',()=>{
 const vm=require('node:vm'),ctx={window:{}};
 vm.runInNewContext(read('tarot/js/spread-reading.js'),ctx);
 const hook=ctx.window.StarlightSpread.sajuHook;
 assert.equal(typeof hook,'function');
 for(const p of [{rejection:true},{safety:true},{question:'주식 투자 고민'},{question:'대출을 받을까요'},{question:'폭력 피해'},{question:'사별의 슬픔'}])assert.equal(hook(p,'test'),'');
 assert.match(hook({question:'직업이 고민입니다'},'test'),/사주 원국.*대운/);
});

test('Result requests only the selected voice pack and calculates facts once',async()=>{
 const html=read('result.html'),vm=require('node:vm');
 const loader=section(html,'<script id="selected-result-voice-1223">','</script>').split('>').slice(1).join('>');
 assert.equal((html.match(/SajuReading\.buildFacts\(inp\)/g)||[]).length,1);
 assert.doesNotMatch(html,/<script src="assets\/saju-voice-/);
 assert.match(html,/await window\.SajuResultVoice\.load\(teacherId\)/);
 for(const id of ['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi']){
  const appended=[],window={};
  const document={createElement(tag){return {tag,remove(){}}},head:{appendChild(e){appended.push(e);if(e.tag==='script'){window.SAJU_VOICES={[id]:{}};e.onload();}}}};
  vm.runInNewContext(loader,{URLSearchParams,location:{search:'?teacher='+id},document,window,setTimeout,clearTimeout,Promise});
  await window.SajuResultVoice.load(id);await window.SajuResultVoice.load(id);
  const scripts=appended.filter(e=>e.tag==='script');assert.equal(scripts.length,1);
  assert.match(scripts[0].src,new RegExp('saju-voice-'+id+'\\.js'));
  assert.equal(appended.filter(e=>e.tag==='link').length,1);
  await assert.rejects(window.SajuResultVoice.load('../untrusted'),/unknown_teacher/);
 }
});

test('A plan selected on the teacher price screen is retained without a repeated chooser',()=>{
 const html=read('saju.html'),vm=require('node:vm');
 const start=html.indexOf("    if (initialPlan) {");
 const end=html.indexOf('    const initialBuyerName',start);
 const block=html.slice(start,end);
 for(const plan of ['basic','premium','']){
  const box={hidden:false},selected={};let selector='';
  const document={querySelector(s){selector=s;return selected},getElementById(){return box}};
  vm.runInNewContext(block,{document,initialPlan:plan});
  assert.equal(box.hidden,!!plan);assert.equal(!!selected.checked,!!plan);
  if(plan)assert.ok(selector.includes('value="'+plan+'"'));
 }
 assert.match(html,/const plan = initialPlan \|\| form\.elements\.readingPlan\.value;/);
 assert.match(html,/#readingPlanSelect\[hidden\]\{display:none!important\}/);
});

test('Time input is compact without breaking the cyclic 46px wheel selection',()=>{
 const html=read('saju.html'),style=section(html,'<style id="compact-birth-clock-1223">','</style>');
 assert.match(style,/#wpTimeRow \.wp-frame\{height:100px!important/);
 assert.match(style,/#wpTimeRow \.wp-drum\{height:96px!important;padding:25px 0!important/);
 assert.equal((96-46)/2,25);
 assert.match(html,/var ITEM_H = 46;/);
 assert.doesNotMatch(style,/\.wp-item\{/);
 assert.match(html,/#readingPlanSelect\[hidden\]/);
});

test('Birth form groups name and date/time, preserving the wheel pitch and scrolling to the input after price choice',()=>{
 const html=read('saju.html'),css=section(html,'<style id="compact-birth-group-1223">','</style>');
 assert.match(html,/<div class="birth-essential" aria-label="이름과 출생 정보">[\s\S]*?class="field name-entry"[\s\S]*?class="field birth-group birth-date-box"[\s\S]*?class="field birth-group birth-time-box"/);
 assert.match(css,/#wpDateRow \.wp-frame\{height:100px!important/);
 assert.match(css,/#wpDateRow \.wp-drum\{height:96px!important;padding:25px 0!important/);
 assert.match(css,/#nameField:enabled\{[\s\S]*?height:46px!important/);
 assert.match(css,/grid-template-columns:minmax\(0,3fr\) minmax\(0,2fr\)/);
 assert.match(read('teacher.html'),/&plan=\$\{plan\}&v=checkout1222#sajuForm/);
 assert.match(html,/#readingPlanSelect\[hidden\]/);
});


test('Verified administrator test button opens choices and forwards each to the existing tarot entry without spending credits',()=>{
 const vm=require('node:vm'),src=read('tarot/js/member-ui.js');
 const code=section(src,'  if (verified === true) {','  if (!member.loggedIn()) showGuest();');
 const make=tag=>({tag,children:[],attrs:{},handlers:{},style:{setProperty(k,v){this[k]=v}},setAttribute(k,v){this.attrs[k]=v;},append(...xs){this.children.push(...xs);},replaceChildren(...xs){this.children=xs;},addEventListener(k,v){this.handlers[k]=v;},querySelector(){return this.children[0];},focus(){this.focused=true;},click(){this.handlers.click?.();}});
 const bar=make('div'),hits=[],window={SajuAdminPreview:{on:true}};
 const document={createElement:make,getElementById(id){return {click(){hits.push(id);}};}};
 const line=text=>({textContent:text});
 vm.runInNewContext('(function(){'+code+'})()',{verified:true,bar,window,document,line});
 const [start,note,options]=bar.children;
 assert.equal(start.tag,'button');assert.equal(options.hidden,true);assert.equal(options.children.length,3);
 assert.match(note.textContent,/결제나 풀이권 차감 없이/);
 for(const [i,id] of ['open-daily','entry-topics','entry-topics-special'].entries()){
  start.click();assert.equal(options.hidden,false);assert.equal(start.attrs['aria-expanded'],'true');
  options.children[i].click();assert.equal(options.hidden,true);assert.equal(hits.at(-1),id);
 }
 window.SajuAdminPreview.on=false;start.click();options.children[0].click();assert.equal(options.hidden,true);assert.equal(hits.length,3);
 const guest=make('div');vm.runInNewContext('(function(){'+code+'})()',{verified:false,bar:guest,window,document,line});assert.equal(guest.children.length,0);
 assert.match(read('tarot/index.html'),/js\/member-ui\.js\?v=20261226-admin-button1/);
 const credit=read('tarot/js/moon-credit.js');
 assert.match(credit,/if\(admin\(\)\)\{showResult\(flow,chosenCards,question\);return;\}/);
 assert.match(credit,/if\(admin\(\)\)return Promise\.resolve\(true\);/);
});

test('Verified admin has one actionable saju test link, not a visually present disabled payment link',()=>{
 const vm=require('node:vm'),s=read('teacher.html');
 const callback=section(s,'          window.SajuAdminPreview?.ready.then(ok => {','          });')+'          });';
 const note={},a={style:{setProperty(k,v,p){this[k]=[v,p];}}},preview={setAttribute(k,v){this[k]=v;}};
 const document={querySelector(){return note}};
 for(const ok of [false,true]){
  vm.runInNewContext(callback,{window:{SajuAdminPreview:{ready:{then(f){f(ok);}}}},a,preview,plan:'premium',document});
  if(!ok){assert.equal(a.hidden,undefined);continue;}
  assert.equal(a.hidden,true);assert.deepEqual(a.style.display,['none','important']);assert.match(preview.textContent,/관리자 전체 시험 풀이 보기/);assert.match(note.textContent,/실제 결제나 주문 없이/);
 }
 const money=read('money/index.html');
 assert.match(money,/id="money-payment-pending" disabled aria-disabled="true"/);
 assert.match(money,/if \(!ok\) return;[\s\S]*?pending\.style\.setProperty\('display','none','important'\)/);
});


test('Step-by-step birth and concern fields use Hangul by default without breaking native input, editing or English',()=>{
 const vm=require('node:vm'),ctx={window:{},Event:class{constructor(type){this.type=type;}}};
 vm.runInNewContext(read('assets/saju-name-input.js'),ctx);
 const make=()=>({value:'',maxLength:200,selectionStart:0,selectionEnd:0,dataset:{},events:{},attrs:{},setAttribute(k,v){this.attrs[k]=v},setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b},addEventListener(k,f){(this.events[k]??=[]).push(f)},dispatchEvent(e){for(const f of this.events[e.type]||[])f(e)},focus(){}});
 const n=make(),toggle=make();toggle.dataset.inputKind='question';
 ctx.window.SajuHangulInput.bind(n,toggle);
 const state={question:''},update=()=>state.question=n.value;
 n.addEventListener('input',update);n.addEventListener('saju-hangul-input',update);
 const type=c=>{n.value=n.value.slice(0,n.selectionStart)+c+n.value.slice(n.selectionEnd);n.setSelectionRange(n.selectionStart+1,n.selectionStart+1);n.dispatchEvent({type:'input',inputType:'insertText',data:c});};
 assert.equal(n.lang,'ko');
 for(const c of 'tk wnehtk'.replace(' ',''))type(c);
 assert.equal(n.value,'사주도사');assert.equal(state.question,'사주도사');
 n.dispatchEvent({type:'keydown',key:'Backspace',preventDefault(){}});
 assert.equal(n.value,'사주돗');assert.equal(state.question,n.value);
 toggle.dispatchEvent({type:'click'});assert.equal(n.lang,'en');assert.equal(toggle.textContent,'한글 고민 입력');type('A');assert.match(n.value,/A$/);
 toggle.dispatchEvent({type:'click'});assert.equal(n.lang,'ko');
 n.dispatchEvent({type:'compositionstart'});type('한');n.dispatchEvent({type:'compositionend'});assert.match(n.value,/한$/);
 n.value+=' English';n.setSelectionRange(n.value.length,n.value.length);n.dispatchEvent({type:'input',inputType:'insertFromPaste',data:' English'});assert.match(n.value,/ English$/);
 const steps=read('assets/saju-steps.js');
 assert.match(steps,/koreanInput\(n,'name',/);assert.match(steps,/koreanInput\(n,'region',/);assert.match(steps,/koreanInput\(n,'question',/);
 assert.match(steps,/n\.addEventListener\('saju-hangul-input',update\)/);
 assert.doesNotMatch(steps,/koreanInput\((?:m|t),'(?:email|tel)'/);
 for(const f of ['saju.html','money/index.html'])assert.match(read(f),/saju-name-input\.js\?v=20261226-step-hangul1[^>]*><\/script><script src="[^"]*saju-steps\.js\?v=20261226-step-hangul1/);
});


test('Logout actions always precede the company footer on all customer pages',()=>{
 const vm=require('node:vm');
 const script=read('assets/exit.js');
 for(const p of ['index.html','result.html','teacher.html','saju.html','pay.html','archive.html','manse.html','support.html','policy.html','money/index.html','tarot/index.html']) assert.match(read(p),/exit\.js\?v=20261226-footer2/);
 function mock(home,hasFoot,customer,admin){
   const inserted=[],appended=[];
   const create=()=>({style:{},classList:{add(){}},append(){},addEventListener(){}});
   const footer={before(el){inserted.push(el.id);},append(el){throw Error('logout inside company footer');}};
   const doc={currentScript:{src:'https://example.com/assets/exit.js'},createElement:create,head:{append(){}},body:{append(el){appended.push(el.id);}},querySelector(s){return s==='.pick-menu'?(home?{}:null):(hasFoot?footer:null);},querySelectorAll(){return[];}};
   const ctx={window:{addEventListener(){}},document:doc,URL,localStorage:{getItem(){return customer?'true':null;}},sessionStorage:{getItem(){return admin?JSON.stringify({accessToken:'test',expiresAt:new Date(Date.now()+60000).toISOString()}):null;}}};
   vm.runInNewContext(script,ctx);
   return {inserted,appended};
 }
 assert.deepEqual(mock(false,true,true,false),{inserted:['site-exit-row'],appended:[]});
 assert.deepEqual(mock(true,true,false,false),{inserted:['site-exit-row'],appended:[]});
 assert.deepEqual(mock(false,true,false,true),{inserted:['site-exit-row'],appended:[]});
 assert.deepEqual(mock(false,false,true,false),{inserted:[],appended:['site-exit-row']});
 assert.deepEqual(mock(false,true,false,false),{inserted:[],appended:[]});
});
test('Admin preview intent requires server verification and supports safe same-tab recovery',()=>{
 const result=read('result.html'),pay=read('pay.html'),admin=read('admin/index.html');
 assert.match(pay,/if \(window\.SajuAdminPreview\?\.on\) q\.set\('admin','1'\)/);
 assert.match(result,/if \(adminIntent\(\) && !window\.SajuAdminPreview\?\.on\) \{ showGate\('preview_admin_required'\); return; \}/);
 assert.match(result,/if \(sampleMode && \(window\.SajuAdminPreview\?\.on \|\| \(params\.get\('trial'\)==='1'&&plan==='basic'&&window\.SajuTrial\?\.active\(\)\)\)\) \{/);
 assert.match(result,/sajudosa-admin-preview-return-v1/);
 assert.match(admin,/dest\.origin!==location\.origin/);
 assert.match(admin,/dest\.pathname!==\x27\/result\.html\x27/);
 assert.match(admin,/dest\.searchParams\.has\('order'\)\|\|dest\.searchParams\.has\('token'\)/);
});

test('Temporary free trial is server-verified; existing payment prices and guard remain',()=>{const js=read('assets/admin-preview.js'),moon=read('tarot/js/moon-credit.js'),result=read('result.html'),api=read('supabase-free-trial-review/index.ts');assert.match(js,/2027-01-11T00:00:00\+09:00/);assert.match(js,/free-trial-20270110/);assert.match(api,/client\.auth\.getUser\(token\)/);assert.match(api,/if\(!active\(\)\)/);assert.match(api,/insertError\.code!==\x2723505\x27/);assert.match(api,/row\.request_id!==rid\|\|row\.service!==service/);assert.match(moon,/trial\.consume\(service,rid\)/);assert.match(result,/window\.SajuTrial\.consume\('saju-basic'/);});
