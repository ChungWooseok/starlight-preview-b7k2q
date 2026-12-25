/* 2026-12-25 작성: Claude — 다트 고객 동선 검수에서 나온 이름·보관함·안내 문구가 다시 어긋나지 않게 지킨다 */
const {test} = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const TEACHERS = ['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi'];
const w = {}, ctx = vm.createContext({window: w});
for (const f of ['saju-data','saju-engine','saju-places','saju-reading',...TEACHERS.map(t => 'saju-voice-' + t),'saju-personal','saju-story']) vm.runInContext(read('assets/' + f + '.js'), ctx, {filename: f});
const R = w.SajuReading, birth = {cal: 'solar', y: 1990, m: 3, d: 15, sex: 'male', place: '제주'};
const text = v => JSON.stringify(v);

test('이름을 자르지 않고 존칭은 한 번만 붙인다', () => {
  for (const [typed, shown] of [['정우석','정우석 님'],['정우석님','정우석 님'],['정우석 님','정우석 님'],['검수손님','검수손님'],['김선생님','김선생님'],['달님','달님'],['우석','우석 님'],['','손님']])
    assert.equal(R.politeName(R.normalizeRecipientName(typed)), shown, typed);
});
test('이름을 적으면 여섯 도사의 풀이가 손님이라고 부르지 않는다', () => {
  for (const t of TEACHERS) for (const name of ['정우석', '검수손님']) {
    const f = R.buildFacts({...birth, name}), all = text([R.buildReading(f, t), R.buildClosing(f, t, 'premium'), R.buildRelationship(f, t, 'premium'), R.buildQuestionReply(f, t, '새 직장을 알아보고 있습니다. 준비할 점은 무엇인가요?'), w.SajuPersonal.buildExtras(f, t), w.SajuPersonal.extraLines(f, t), w.SajuStory.build(f, 'premium')]);
    assert.doesNotMatch(all, /님\s*님/);
    const rest = all.replaceAll('검수손님', '').match(/.{0,12}손님.{0,12}/g) || [];
    assert.deepEqual(rest.filter(s => !/새 손님|급한 손님|손님이 와도|손님 맞이/.test(s)), [], t);
  }
});
test('직장 고민은 적어 준 이야기에만 답한다', () => {
  const f = R.buildFacts({...birth, name: '정우석'}), ans = q => R.buildQuestionReply(f, 'wolha', q);
  assert.match(text(ans('새 직장을 알아보고 있습니다.')), /채용 공고/); assert.doesNotMatch(text(ans('새 직장을 알아보고 있습니다.')), /시험|승진/);
  assert.match(text(ans('자격증 시험에 붙을까요?')), /틀리는 부분/); assert.match(text(ans('퇴사해도 될까요?')), /생활비/); assert.match(text(ans('승진할 수 있을까요?')), /윗사람/);
  assert.equal(ans('퇴사해도 될까요?').topic, '일과 진로');
});
test('미리보기는 보관함에 저장된다고 말하지 않는다', () => {
  assert.match(read('result.html'), /\$\('archiveBack'\)\.textContent = '미리보기는 내 보관함에 저장되지 않습니다/);
  assert.match(read('archive.html'), /미리보기는 저장되지 않습니다/);
});
test('이름 칸과 도사 안내가 실제와 같다', () => {
  assert.doesNotMatch(read('saju.html'), /비워 두면|여섯 도사의 2027년/); assert.doesNotMatch(read('money/index.html'), /미리보기는 생략/);
});
