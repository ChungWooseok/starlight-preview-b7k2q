const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','tarot/js/new-year-gift.js'),'utf8');
test('owner-approved new year tarot gift ends after 2027-01-11 KST',()=>{
 for(const [now,expected] of [['2026-12-29T00:00:00+09:00',true],['2026-12-31T23:59:59+09:00',true],['2027-01-01T00:00:00+09:00',true],['2027-01-11T23:59:59+09:00',true],['2027-01-12T00:00:00+09:00',false]]){
  const window={},D={parse:Date.parse,now:()=>Date.parse(now)};
  vm.runInNewContext(src,{window,Date:D});
  assert.equal(window.SajuNewYearGift.on(),expected,now);
 }
 assert.match(fs.readFileSync(path.join(__dirname,'..','tarot/index.html'),'utf8'),/new-year-gift\.js\?v=[\w-]+"><\/script><script src="js\/moon-credit\.js/);
});
