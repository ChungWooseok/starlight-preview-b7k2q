const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const teachers = ['wolha', 'cheongun', 'wolhyang', 'taesan', 'cheonsu', 'cheongi'];
const context = vm.createContext({ window: {} });
for (const file of [
  'assets/saju-data.js',
  'assets/saju-engine.js',
  'assets/saju-places.js',
  'assets/saju-reading.js',
  'assets/saju-personal.js',
  ...teachers.map(id => `assets/saju-voice-${id}.js`)
]) vm.runInContext(read(file), context, { filename: file });

const facts = context.window.SajuReading.buildFacts({
  name: '질문검수', cal: 'solar', y: 1988, m: 7, d: 26,
  time: '09:30', sex: 'female', place: '서울', lon: 126.978
});

for (const [label, question, topic, required] of [
  ['연애 질문은 상대 속마음을 만들지 않는다', '좋아하는 사람이 연락을 안 해요. 먼저 연락할까요?', '애정과 인연', /상대의 마음은 상대의 말과 행동|직접 확인/],
  ['사업 질문은 밝힌 매출 상황에 붙는다', '사업 매출이 줄어 광고비를 더 써야 할까요?', '사업과 경영', /매출|광고비|실제 이익/],
  ['가족 질문은 밝힌 가족 구성원을 보존한다', '어머니와 돈 문제로 계속 다투는데 어떻게 말할까요?', '가족과 인간관계', /어머니/]
]) {
  test(label, () => {
    const reply = context.window.SajuReading.buildQuestionReply(facts, 'wolhyang', question);
    assert.equal(reply.recognized, true);
    assert.equal(reply.topic, topic);
    assert.match(reply.paras.join(' '), required);
    assert.doesNotMatch(reply.paras.join(' '), /상대가 반드시|곧 연락|무조건 성공|매출이 오를 것|어머니는 분명히/);
  });
}

test('review AI prompt requires exact situation grounding and unknown-fact boundaries', () => {
  const source = read('supabase-admin-review/admin-reading-preview/claude-report.ts');
  assert.match(source, /질문의 핵심 단어와 상황을 첫 문장부터 다시 받아/);
  assert.match(source, /질문에 없는 직업·관계 상태·사건·감정·결과를 상상해 채우지 마세요/);
  assert.match(source, /연애 질문에서는 상대의 속마음/);
  assert.match(source, /사업 질문에서는 제공된 사업 단계·매출·고객·비용만 사용/);
  assert.match(source, /가족 질문에서는 가족 구성원·갈등 원인·상대 감정을 추정하지 말고/);
  assert.match(source, /이미 한 선택과 그 선택을 돌아보는 질문 한 가지를 거울처럼 비춰/);
  assert.match(source, /수치심을 자극하지 말고/);
  assert.match(source, /question\.paras의 첫 문단은 질문의 핵심 상황에 직접 답/);
});
