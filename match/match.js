/* 2027-01-02 Claude · 궁합. 두 사람의 생일로 사주를 세워 견준다. 적은 내용은 이 기기 안에서만 계산하고 보내지 않는다.
   보는 것 세 가지: 태어난 날의 하늘 글자(마음), 태어난 날의 땅 글자(생활), 다섯 기운(서로 채워 주는지). 태어난 시는 묻지 않아 여섯 글자로 본다. */
(() => {
'use strict';
const $ = s => document.querySelector(s), R = window.SajuReading, E = window.SajuEngine;
const order = ['cover', 'story1', 'pick', 'me', 'you', 'read', 'result'];
const A = { kind: '', me: { cal: 'solar', sex: '' }, you: { cal: 'solar', sex: '' } };
let at = 'cover', timer = 0, done = false;
const sec = n => $('[data-s="' + n + '"]'), err = t => { const e = sec(at).querySelector('.err'); if (e) e.textContent = t || ''; return false; };
function show(n, push) {
  clearTimeout(timer);
  document.querySelectorAll('.s').forEach(s => { s.hidden = s.dataset.s !== n; const v = s.querySelector('video'); if (v && s.hidden) v.pause(); });
  at = n; $('#back').hidden = n === 'cover' || n === 'read'; scrollTo(0, 0);
  if (push) history.pushState({ n }, '');
  const v = sec(n).querySelector('video');
  if (v) { if (v.dataset.src && !v.src) v.src = v.dataset.src; const p = v.play(); if (p) p.catch(() => {}); }
  if (n === 'read') { ['두 분의 사주를 나란히 놓고 있어요…', '끌리는 글자와 부딪히는 글자를 찾아요…', '두 분의 이야기가 보여요.'].forEach((t, i) => setTimeout(() => { if (at === 'read') $('#readLine').textContent = t; }, i * 1100)); timer = setTimeout(() => show('result', true), 3400); }
}
const KIND = {
  some: ['썸 타는 사이예요', '아직 서로 눈치를 보는 때예요. 맞는지 재기보다, 이번 주에 같이 밥 한 끼 먹자고 먼저 말해 보세요.'],
  love: ['만나는 사이예요', '오래가는 사람들은 안 싸우는 게 아니라 잘 푸는 거예요. 서운한 일은 그날 안에, 한 가지만 말하기로 정해 보세요.'],
  couple: ['부부예요', '같이 산 세월만큼 말이 줄기 쉬워요. 오늘은 고맙다는 말 한마디만 소리 내어 해 보세요.'],
  ex: ['헤어진 사이예요', '그리운 것과 다시 만나도 되는 것은 달라요. 헤어진 까닭이 지금은 달라졌는지부터 적어 보세요.'],
  near: ['가족이나 친구예요', '가까울수록 말이 거칠어지기 쉬워요. 부탁할 일은 짐작하게 두지 말고 또박또박 말해 보세요.']
};
for (const [k, [t]] of Object.entries(KIND)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { A.kind = k; next(); }; $('#opts').append(b); }
const nim = n => n + (/님$/.test(n) ? '' : ' 님'), KEY = 'sajudosa-call-name';
sec('me').querySelector('.line').textContent = '먼저, 본인은 누구신가요?';
sec('you').querySelector('.line').textContent = '이제 그분을 알려 주세요.';
try { const n = localStorage.getItem(KEY); if (n && n !== '-') sec('me').querySelector('.nmIn').value = n; } catch {}
['me', 'you'].forEach(w => {
  const s = sec(w);
  s.querySelectorAll('.pick').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A[w][g.dataset.pick] = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); err(''); }));
  s.querySelector('.date').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 6 ? d.slice(0, 4) + '.' + d.slice(4, 6) + '.' + d.slice(6) : d.length > 4 ? d.slice(0, 4) + '.' + d.slice(4) : d; err(''); });
  s.querySelectorAll('input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); next(); } }));
});
function person(w) {
  const s = sec(w), p = A[w], name = s.querySelector('.nmIn').value.replace(/\s+/g, ' ').trim(), v = s.querySelector('.date').value.replace(/\D/g, '');
  if (!name) return err('이름이나 별명을 적어 주세요.');
  if (v.length !== 8) return err('생일을 여덟 자리로 적어 주세요. 예) 19850315');
  let y = +v.slice(0, 4), m = +v.slice(4, 6), d = +v.slice(6);
  if (y < 1900 || y > 2026 || m < 1 || m > 12 || d < 1) return err('생일을 다시 확인해 주세요.');
  if (p.cal === 'solar') { if (new Date(Date.UTC(y, m - 1, d)).getUTCMonth() !== m - 1) return err('달력에 없는 날이에요. 다시 확인해 주세요.'); }
  else { const c = E.lunarToSolar(y, m, d, p.cal === 'leap'); if (!c.ok) return err(p.cal === 'leap' && c.code === 'NO_LEAP_MONTH' ? '그해에는 그 윤달이 없었어요. ‘음력’으로 골라 주세요.' : '그 음력 달에는 없는 날이에요. 다시 확인해 주세요.'); y = c.y; m = c.m; d = c.d; }
  if (!p.sex) return err('여자인지 남자인지 골라 주세요.');
  p.name = name; if (w === 'me') try { localStorage.setItem(KEY, name); } catch {}
  try { p.f = R.buildFacts({ name, cal: 'solar', y, m, d, time: '', sex: p.sex, place: '', lon: '' }); } catch (e) { return err((e && e.message) || '입력하신 내용을 다시 확인해 주세요.'); }
  return true;
}
function next() {
  err('');
  if ((at === 'me' || at === 'you') && !person(at)) return;
  if (at === 'you') { render(); done = true; }
  show(order[order.indexOf(at) + 1], true);
}
document.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', next));
$('#back').addEventListener('click', () => history.back());
history.replaceState({ n: 'cover' }, '');
addEventListener('popstate', e => { let n = (e.state && e.state.n) || 'cover'; if (n === 'read') return history.back(); if (n === 'result' && !done) n = 'cover'; show(n, false); });

const has = (list, a, b) => list.split(' ').some(p => p === a + b || p === b + a);
const GEN = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }, W = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
/* 마음: 태어난 날의 하늘 글자 */
function heart(a, b) {
  const x = a.f, y = b.f, A1 = nim(a.name), B1 = nim(b.name);
  if (has('갑기 을경 병신 정임 무계', x.dayStem, y.dayStem)) return [28, '서로 끌려 손을 잡는 사이', '설명하기 어려운데 자꾸 마음이 가는 사이예요. 사주에서는 이런 짝을 ‘합’이라고 해요. 다만 좋아서 다 맞춰 주다 보면 내 할 말을 놓치기 쉬워요. 싫은 것은 싫다고 웃으며 말해 두세요.'];
  if (has('갑경 을신 병임 정계', x.dayStem, y.dayStem)) return [8, '부딪히며 서로를 깨우는 사이', '생각하는 방식이 정반대라 처음에는 신선하고, 나중에는 그것 때문에 다퉈요. 누가 옳은지 가리려 하면 끝이 없어요. “너는 그렇구나” 하고 한 번 받아 주면 오히려 가장 많이 배우는 사이예요.'];
  if (x.dayEl === y.dayEl) return [18, '친구처럼 닮은 사이', '둘 다 ' + W[x.dayEl] + ' 기운이라 말이 잘 통해요. 그런데 고집도 닮아서, 한번 틀어지면 둘 다 먼저 말을 안 걸어요. 먼저 웃는 쪽을 미리 번갈아 정해 두세요.'];
  if (GEN[x.dayEl] === y.dayEl) return [23, A1 + '이 챙겨 주는 사이', A1 + '의 ' + W[x.dayEl] + ' 기운이 ' + B1 + '의 ' + W[y.dayEl] + ' 기운을 키워 줘요. 주는 쪽이 기쁘게 주지만, 오래되면 지칠 수 있어요. ' + B1 + '이 고맙다는 말을 아끼지 않아야 오래가요.'];
  if (GEN[y.dayEl] === x.dayEl) return [23, B1 + '이 챙겨 주는 사이', B1 + '의 ' + W[y.dayEl] + ' 기운이 ' + A1 + '의 ' + W[x.dayEl] + ' 기운을 키워 줘요. 받는 것이 익숙해지면 당연하게 여기기 쉬워요. ' + A1 + '이 먼저 작은 것 하나를 챙겨 보세요.'];
  return [14, '당기고 밀며 긴장하는 사이', W[x.dayEl] + '과 ' + W[y.dayEl] + '처럼 서로를 조심하게 만드는 사이예요. 한쪽이 이끌면 한쪽은 눌린다고 느낄 수 있어요. 큰일은 혼자 정하지 말고, 정하기 전에 한 번 물어보세요.'];
}
/* 생활: 태어난 날의 땅 글자 */
function home(a, b) {
  const x = a.f.dayBranch, y = b.f.dayBranch;
  if (has('자축 인해 묘술 진유 사신 오미', x, y)) return [30, '같이 있으면 편한 사이', '생활하는 박자가 잘 맞아요. 말없이 같이 있어도 어색하지 않지요. 너무 편해서 표현이 줄어드는 것만 조심하세요.'];
  if (has('인오 오술 사유 유축 신자 자진 해묘 묘미 인술 사축 신진 해미', x, y)) return [28, '뜻이 맞아 힘이 나는 사이', '같은 곳을 보고 걷기 좋은 사이예요. 여행이든 돈 모으기든, 둘이 함께 이룰 것 하나를 정하면 더 가까워져요.'];
  if (has('자오 축미 인신 묘유 진술 사해', x, y)) return [8, '생활 박자가 다른 사이', '자는 때, 쓰는 돈, 쉬는 방식이 달라 부딪히기 쉬워요. 나쁜 사이라는 뜻은 아니에요. 각자의 시간을 인정하면 다툼이 눈에 띄게 줄어요.'];
  if (has('자미 축오 인유 묘신 진해 사술', x, y)) return [12, '까닭 없이 서운해지는 사이', '큰일보다 말투 하나, 늦은 답장 하나에 마음이 상하기 쉬워요. 혼자 짐작하지 말고 “그때 왜 그랬어?” 하고 부드럽게 물어보세요.'];
  if (has('인사 사신 인신 축술 술미 축미 자묘 진진 오오 유유 해해', x, y)) return [14, '서로 다듬어 가는 사이', '고쳐 주고 싶은 것이 자꾸 보이는 사이예요. 고치라는 말보다 잘한 것 하나를 먼저 말하면 훨씬 잘 들려요.'];
  if (x === y) return [22, '생활이 닮은 사이', '좋아하는 것도 싫어하는 것도 닮았어요. 둘 다 지치는 때가 겹치기 쉬우니, 한 사람이 힘들 때는 다른 사람이 쉬게 해 주세요.'];
  return [19, '무난하게 맞춰 가는 사이', '크게 부딪히는 글자도, 크게 묶이는 글자도 없어요. 그래서 노력한 만큼 가까워지는 사이예요. 둘만의 약속 하나를 만들어 보세요.'];
}
/* 기운: 내게 없는 것을 상대가 가졌는지 */
function fill(a, b) {
  const give = (p, q) => q.f.missing.filter(e => p.f.pct[e] >= 30), ab = give(a, b), ba = give(b, a), say = l => l.map(e => W[e]).join('·');
  const pts = 20 + Math.min(20, (ab.length + ba.length) * 10), out = [];
  if (ab.length) out.push(nim(b.name) + '에게 없는 ' + say(ab) + ' 기운을 ' + nim(a.name) + '이 넉넉히 가지고 있어요.');
  if (ba.length) out.push(nim(a.name) + '에게 없는 ' + say(ba) + ' 기운을 ' + nim(b.name) + '이 넉넉히 가지고 있어요.');
  const both = a.f.missing.filter(e => b.f.missing.includes(e));
  if (both.length) out.push('두 분 모두 ' + say(both) + ' 기운이 없어요. ' + { 목: '새로 시작하는 일은 서로 등을 밀어 주어야 해요.', 화: '마음을 표현하는 일은 일부러 해야 해요.', 토: '돈과 약속은 적어 두는 것이 좋아요.', 금: '끊고 맺는 일은 날짜를 정해 두세요.', 수: '쉬는 시간을 함께 정해 두세요.' }[both[0]]);
  if (!out.length) out.push('서로 모자란 것을 크게 채워 주기보다, 각자 단단히 서서 만나는 사이예요. 기대기보다 응원하는 쪽이 잘 맞아요.');
  return [pts, ab.length || ba.length ? '서로 채워 주는 기운이 있어요' : '각자 단단히 서는 사이예요', out.join(' ')];
}
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
function render() {
  const a = A.me, b = A.you, box = $('#nyResult'), H = heart(a, b), L = home(a, b), F = fill(a, b), sum = H[0] + L[0] + F[0];
  const grade = sum >= 82 ? '천생연분' : sum >= 68 ? '좋은 인연' : sum >= 54 ? '맞춰 갈 인연' : '배워 갈 인연';
  box.replaceChildren();
  const fit = el('div', 'fit'), two = el('div', 'two'); two.append(el('span', '', nim(a.name)), el('i', '', '♥'), el('span', '', nim(b.name)));
  fit.append(two, el('strong', '', grade), el('p', '', { 천생연분: '끌림도 생활도 잘 맞는 편이에요.', '좋은 인연': '맞는 것이 더 많은 사이예요.', '맞춰 갈 인연': '맞는 것과 다른 것이 반반이에요.', '배워 갈 인연': '다른 점이 많아서, 알고 나면 더 잘 지낼 수 있어요.' }[grade])); box.append(fit);
  const w = el('div', 'card pic'), im = el('img'), wd = el('div'); im.src = '../love/dosa-smile.jpg'; im.alt = '월하도사';
  wd.append(el('h3', '', '지금 두 분께 드리는 말'), el('p', 'quote', '“' + KIND[A.kind][0] + '”'), el('p', '', KIND[A.kind][1])); w.append(im, wd); box.append(w);
  const card = (title, res, x, y, k1, k2) => { const c = el('div', 'card'); c.append(el('h3', '', title)); if (x) { const t = el('div', 'tie'), l = el('div'), r = el('div'); l.append(el('span', '', k1), el('b', '', x)); r.append(el('span', '', k2), el('b', '', y)); t.append(l, el('em', '', '↔'), r); c.append(t); } c.append(el('p', 'quote', res[1]), el('p', '', res[2])); box.append(c); };
  card('마음이 끌리는 모양', H, a.f.dayHanja, b.f.dayHanja, a.name, b.name);
  card('함께 지내는 모양', L, a.f.dayBranchHanja, b.f.dayBranchHanja, a.name, b.name);
  const q = el('div', 'card'); q.append(el('h3', '', '다섯 기운을 나란히 놓으면'));
  [a, b].forEach(p => { q.append(el('p', 'quote', nim(p.name))); const es = el('div', 'els'); for (const e of R.EL_ORDER) { const d = el('div'), bar = el('i'); bar.style.cssText = '--w:' + p.f.pct[e] + '%;--c:' + { 목: '#2f9e5b', 화: '#e0402f', 토: '#c8902c', 금: '#8c93a3', 수: '#2b64c9' }[e]; d.append(el('span', '', W[e]), bar, el('em', '', p.f.pct[e] + '%')); es.append(d); } q.append(es); });
  q.append(el('h3', '', F[1]), el('p', '', F[2])); box.append(q);
  const g1 = el('a', 'go', '내 연애운도 보기'); g1.href = '../love/'; const g2 = el('a', 'go sub', '그 사람 마음은 타로로 보기'); g2.href = '../tarot/pick.html?ask=' + (A.kind === 'ex' ? 'ex' : A.kind === 'couple' ? 'couple' : 'like'); box.append(g1, g2);
  const again = el('button', 'plain', '다른 사람과도 보기'); again.type = 'button'; again.onclick = () => { const s = sec('you'); s.querySelector('.nmIn').value = s.querySelector('.date').value = ''; done = false; show('pick', true); }; box.append(again);
  box.append(el('p', 'small', '두 분의 생일은 이 기기 안에서만 계산하고 어디에도 보내지 않아요. 태어난 시를 넣지 않아 여섯 글자로 본 궁합이에요. 궁합은 두 사람의 앞날을 정하지 않아요. 서로를 이해하는 데 쓰세요.'));
}
})();
