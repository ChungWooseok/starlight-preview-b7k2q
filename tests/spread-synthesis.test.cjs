const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const box={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','tarot','js','spread-synthesis.js'),'utf8'),box);
const S=box.window.StarlightSynthesis;
test('3장과 5장은 모든 카드 묶음에서 서로 다른 구성의 관계 풀이를 만든다',()=>{
  const k=S.keys;assert.equal(k.length,14);
  for(const a of k)for(const b of k){
    const three=S.build([a,b,a]),five=S.build([a,b,a,b,a]);
    assert.equal(three.length,3);assert.equal(five.length,5);
    for(const part of [...three,...five])for(const line of part.lines)assert.ok(line&&!/undefined|NaN|은요|무료/.test(line),line);
  }
  assert.ok(S.build(['start','rest','loss','care','skill'])[1].lines[0].includes('부딪히'));
  assert.equal(S.build(['start']).length,0);
});
