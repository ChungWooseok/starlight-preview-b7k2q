/* 2027-01-02 Claude · 2027 신년운세 화면. 적은 내용은 이 기기 안에서만 계산하고 보내지 않는다. */
(() => {
'use strict';
const $ = s => document.querySelector(s), R = window.SajuReading, P = window.SajuPlaces, E = window.SajuEngine;
/* NY: 연애운·직업운 같은 다른 운세 화면이 자기 글을 넣어 두는 곳. 없으면 신년운세 */
const C = window.NY || null, TEACHER = C ? C.t : 'cheongi';
const order = C ? ['cover','story1','pick','name','birth','time','read','result'] : ['cover','story1','wish','story2','name','birth','time','read','result'];
const A = { wish:'', topic:'', name:'', cal:'solar', sex:'', y:0, m:0, d:0, time:'', place:'' };
let at = 'cover', timer = 0;
const sec = n => $('[data-s="' + n + '"]'), err = t => { const e = sec(at).querySelector('.err'); if (e) e.textContent = t || ''; return false; };
function show(n, push) {
  clearTimeout(timer);
  document.querySelectorAll('.s').forEach(s => { s.hidden = s.dataset.s !== n; const v = s.querySelector('video'); if (v && s.hidden) v.pause(); });
  at = n; $('#back').hidden = n === 'cover' || n === 'read'; scrollTo(0, 0);
  if (push) history.pushState({ n }, '');
  const v = sec(n).querySelector('video');
  if (v) { if (v.dataset.src && !v.src) v.src = v.dataset.src; if (n !== 'cover') try { v.currentTime = 0; } catch {} const p = v.play(); if (p) p.catch(() => {}); }
  if (n === 'read') { const lines = ['사주 여덟 글자를 세우고 있습니다…', '2027년 정미년과 맞추어 봅니다…', '열두 달의 흐름을 읽었습니다.']; lines.forEach((t, i) => setTimeout(() => { if (at === 'read') $('#readLine').textContent = t; }, i * 1100)); timer = setTimeout(() => show('result', true), 3400); }
}
const KEY = 'sajudosa-call-name';
try { const n = localStorage.getItem(KEY); if (n && n !== '-') $('#name').value = n; } catch {}

/* 소원 고르기: 누르면 글이 들어가고, 고쳐 쓸 수 있다 */
const TOPICS = { money:['돈','올해는 돈 걱정 없이 살고 싶어요'], work:['일·장사','하는 일이 잘됐으면 좋겠어요'], love:['사랑','좋은 인연과 잘되고 싶어요'], family:['가족','우리 가족이 화목했으면 좋겠어요'], health:['건강','올해는 건강하게 지내고 싶어요'] };
if (C) C.o.forEach(([label, say, topic]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { A.wish = label; A.say = say; A.topic = topic || C.topic; next(); }; $('#opts').append(b); });
else for (const [k, [label, text]] of Object.entries(TOPICS)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { $('#wish').value = text; $('#wishChips').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); err(''); }; b.dataset.k = k; $('#wishChips').append(b); }
if (!C) $('#wish').addEventListener('input', () => $('#wishChips .on')?.classList.remove('on'));
const topicOf = w => /건강|아프|아픈|병원|수술|다이어트|살 ?빼/.test(w) ? 'health' : /돈|빚|대출|부자|재물|로또|주식|집 ?사|월급/.test(w) ? 'money' : /사랑|연애|결혼|인연|애인|남친|여친|재회|짝|솔로|그 사람/.test(w) ? 'love' : /일|이직|취업|취직|장사|사업|가게|매출|승진|합격|시험|회사|대박/.test(w.replace(/일년|매일|제일|생일/g, '')) ? 'work' : /가족|아이|아들|딸|부모|엄마|아빠|남편|아내|부부/.test(w) ? 'family' : 'other';

document.querySelectorAll('.pick').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; A[g.dataset.pick] = b.dataset.v; g.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); err(''); }));
$('#date').addEventListener('input', e => { const d = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = d.length > 6 ? d.slice(0, 4) + '.' + d.slice(4, 6) + '.' + d.slice(6) : d.length > 4 ? d.slice(0, 4) + '.' + d.slice(4) : d; err(''); });
$('#hh').innerHTML = '<option value="">태어난 시</option>' + Array.from({ length: 24 }, (_, h) => '<option value="' + h + '">' + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시</option>').join('');
$('#mi').innerHTML = Array.from({ length: 60 }, (_, m) => '<option value="' + m + '">' + m + '분</option>').join('');
$('#abroad').addEventListener('change', e => { $('#place').disabled = e.target.checked; if (e.target.checked) $('#place').value = ''; err(''); });

const nim = () => A.name + (/님$/.test(A.name) ? '' : ' 님');
let facts = null, card = '';
function calc() {
  const p2 = n => String(n).padStart(2, '0'), hit = A.place && A.place !== P.ABROAD ? P.lookup(A.place) : null;
  facts = R.buildFacts({ name: A.name, cal: 'solar', y: A.sy, m: A.sm, d: A.sd, time: A.time, sex: A.sex, place: A.place, lon: hit ? hit.lon : '' });
  card = '';
  if (A.time) { const r = P.compute(E, { calendarType: 'solar', year: A.sy, month: A.sm, day: A.sd, birthTime: A.time, sex: A.sex === 'male' ? '남성' : '여성' }, A.place); card = P.card(r.place); }
  render();
}
const check = {
  wish() { const w = $('#wish').value.replace(/\s+/g, ' ').trim(); if (!w) return err('소원을 한 줄 적거나, 아래에서 하나 골라 주세요.'); A.wish = w; A.topic = $('#wishChips .on')?.dataset.k || topicOf(w); return true; },
  name() { const n = $('#name').value.replace(/\s+/g, ' ').trim(); if (!n) return err('이름이나 별명을 적어 주세요.'); A.name = n; try { localStorage.setItem(KEY, n); } catch {} document.querySelectorAll('.nm').forEach(x => x.textContent = nim()); return true; },
  birth() {
    const s = $('#date').value.replace(/\D/g, ''); if (s.length !== 8) return err('생일을 여덟 자리로 적어 주세요. 예) 19850315');
    const y = +s.slice(0, 4), m = +s.slice(4, 6), d = +s.slice(6); if (y < 1900 || y > 2026 || m < 1 || m > 12 || d < 1) return err('생일을 다시 확인해 주세요.');
    if (A.cal === 'solar') { const t = new Date(Date.UTC(y, m - 1, d)); if (t.getUTCMonth() !== m - 1) return err('달력에 없는 날이에요. 다시 확인해 주세요.'); Object.assign(A, { sy: y, sm: m, sd: d }); }
    else { const c = E.lunarToSolar(y, m, d, A.cal === 'leap'); if (!c.ok) return err(A.cal === 'leap' && c.code === 'NO_LEAP_MONTH' ? '그해에는 그 윤달이 없었어요. ‘음력’으로 골라 주세요.' : '그 음력 달에는 없는 날이에요. 다시 확인해 주세요.'); Object.assign(A, { sy: c.y, sm: c.m, sd: c.d }); }
    if (!A.sex) return err('여자인지 남자인지 골라 주세요.');
    return true;
  },
  time() {
    const h = $('#hh').value; if (h === '') return err('태어난 시를 고르거나, 모르시면 아래 ‘시간을 몰라요’를 눌러 주세요.');
    const ab = $('#abroad').checked, pl = $('#place').value.trim();
    if (!ab && !P.lookup(pl)) return err(pl ? '어느 곳인지 찾지 못했어요. ‘전남 고흥’처럼 적어 주세요.' : '태어난 곳을 적어 주세요. 예) 서울');
    A.time = h.padStart(2, '0') + ':' + $('#mi').value.padStart(2, '0'); A.place = ab ? P.ABROAD : pl; return run();
  }
};
function run() { try { calc(); return true; } catch (e) { return err((e && e.message) || '입력하신 내용을 다시 확인해 주세요.'); } }
function next() { err(''); if (check[at] && !check[at]()) return; show(order[order.indexOf(at) + 1], true); }
document.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', next));
document.querySelectorAll('#name,#date,#place').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); next(); } }));
$('#noTime').addEventListener('click', () => { A.time = ''; A.place = ''; if (run()) show('read', true); });
$('#back').addEventListener('click', () => history.back());
history.replaceState({ n: 'cover' }, '');
addEventListener('popstate', e => { let n = (e.state && e.state.n) || 'cover'; if (n === 'read') return history.back(); if (n === 'result' && !facts) n = 'cover'; show(n, false); });

/* 2027년이 그 사람에게 어떤 해인지(다섯 갈래) × 소원 */
const YEAR = { win:'재물과 성과를 챙기는 해', grow:'솜씨를 밖으로 보여 주는 해', help:'배우고 속을 채우는 해', same:'사람과 몫을 나누는 해', press:'책임을 다지고 자리를 잡는 해' };
const SAY = {
  money:{ win:'돈이 들어올 자리가 눈에 들어오는 해지요. 다만 보이는 만큼 쓸 데도 늘어나지요. 들어온 돈의 일부를 그날 바로 떼어 두시지요.', grow:'가진 재주가 돈으로 이어지기 쉬운 해지요. 잘하는 것 하나를 골라 사람들에게 자주 보이시지요.', help:'크게 벌이기보다 새는 돈을 막을 때 남는 해지요. 매달 빠져나가는 돈부터 한 장에 적어 보시지요.', same:'사람을 따라 돈도 오가는 해지요. 가까운 사이일수록 빌려주는 돈과 나눌 몫을 글로 남기시지요.', press:'나갈 돈이 먼저 정해지는 해지요. 큰 지출은 하루 묵힌 뒤에 정하시지요.' },
  work:{ win:'애쓴 일이 숫자로 돌아오기 쉬운 해지요. 여러 일을 벌이기보다 가장 많이 남는 일을 맨 앞에 세우시지요.', grow:'알릴수록 길이 열리는 해지요. 완벽해질 때까지 숨겨 두지 말고 작게라도 먼저 내보이시지요.', help:'서두르기보다 실력으로 알려지는 해지요. 배우고 싶던 것 하나를 골라 이달 안에 시작하시지요.', same:'혼자보다 함께할 때 커지는 해지요. 대신 역할과 몫은 처음부터 분명히 나누시지요.', press:'맡는 일이 늘지만 그만큼 믿음이 쌓이는 해지요. 벌여 놓은 것 가운데 하나를 먼저 끝내시지요.' },
  love:{ win:'마음이 가는 쪽이 분명해지는 해지요. 재지만 말고, 보고 싶다는 말 한마디를 먼저 건네 보시지요.', grow:'표현할수록 가까워지는 해지요. 말하지 않아도 알겠지 하는 마음을 올해는 내려놓으시지요.', help:'기대고 기댈 수 있는 사람이 눈에 들어오는 해지요. 화려한 사람보다 말이 편한 사람을 살피시지요.', same:'친구 같은 사이가 깊어지기 쉬운 해지요. 다만 자존심을 세우면 멀어지니, 먼저 웃어 보이시지요.', press:'가벼운 사이보다 진지한 사이를 바라게 되는 해지요. 말보다 약속을 지키는 모습을 보시지요.' },
  family:{ win:'살림을 가다듬을 일이 생기는 해지요. 돈 이야기를 피하지 말고 한 번에 모아 나누시지요.', grow:'말이 오가야 풀리는 해지요. 고맙다는 말을 하루 한 번, 소리 내어 하시지요.', help:'마음을 기댈 자리가 생기는 해지요. 혼자 떠안지 말고 가족에게 하나를 부탁해 보시지요.', same:'서로 자기 말이 옳다 하기 쉬운 해지요. 이기려 하지 않는 날, 집이 가장 편안하지요.', press:'내가 져야 할 짐이 눈에 보이는 해지요. 다 지지 말고, 누가 무엇을 맡을지 나누어 보시지요.' },
  health:{ win:'바빠서 쉬는 때를 놓치기 쉬운 해지요. 쉬는 날을 먼저 달력에 적고 일을 채우시지요.', grow:'기운을 많이 쓰는 해지요. 무리한 다음 날은 일찍 눕는 것을 약속으로 삼으시지요.', help:'몸을 돌보기에 좋은 해지요. 하루 십 분, 같은 시간에 걷는 것부터 시작하시지요.', same:'사람을 만나느라 몸이 지치기 쉬운 해지요. 거절하는 날을 한 주에 하루 두시지요.', press:'신경 쓸 일이 늘어나는 해지요. 미뤄 둔 검진부터 날을 잡고 마음을 놓으시지요.' },
  other:{ win:'막연하던 바람이 손에 잡히는 계획이 되는 해지요. 언제까지 무엇을 할지 한 줄로 적어 보시지요.', grow:'생각만 하던 일을 꺼내 놓을 힘이 들어오는 해지요. 오늘 할 수 있는 크기로 줄여 바로 해 보시지요.', help:'차근차근 준비가 쌓이는 해지요. 필요한 것 하나를 골라 하루 십 분씩 익히시지요.', same:'혼자 품기보다 나눌 때 길이 보이는 해지요. 이 소원을 믿는 사람 한 명에게 말해 보시지요.', press:'쉽지 않아도 해낸 만큼 단단해지는 해지요. 꼭 필요한 한 가지만 남겨 먼저 끝내시지요.' }
};
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
function render() {
  const f = facts, box = $('#nyResult'), rel = f.year2027.stemRel, wish = C ? null : R.buildWishAnswer(f, 'cheongi', A.wish), quiet = wish && wish.paras.length === 1;
  const V = R.pickVoice(TEACHER), self = V.personality(f), best = f.goodMs[0];
  /* 다른 운세는 그 주제의 첫 문장이 제목, 나머지가 풀이 */
  const own = SAY[A.topic][rel], cut = own.indexOf('해지요.') + 4, head = C ? own.slice(0, cut - 3) : YEAR[rel];
  box.replaceChildren();
  const h = el('h2', '', quiet ? nim() : nim() + '의 2027년은'); if (!quiet) h.append(el('em', '', head)); box.append(h);
  if (card && !quiet) { const c = el('div'); c.innerHTML = card; box.append(c); }
  const w = el('div', 'card pic'), im = el('img'), wd = el('div'); im.src = 'dosa-smile.jpg'; im.alt = C ? C.n : '천기도사';
  wd.append(el('h3', '', C ? '지금 마음에 드리는 말' : '등불에 적으신 소원'), el('p', 'quote', '“' + A.wish + '”'), el('p', '', C ? A.say : quiet ? wish.paras[0] : own)); if (C) wd.append(el('h3', '', '2027년에는'), el('p', '', own)); w.append(im, wd); box.append(w);
  if (quiet) { box.append(el('p', 'small', '이 화면에 적으신 내용은 어디에도 보내거나 저장하지 않았어요.')); return; }
  /* 진짜로 계산했다는 것이 눈에 보이게: 여덟 글자와 다섯 기운 */
  const q = el('div', 'card'), pl = el('div', 'pillars'), es = el('div', 'els');
  for (const r of f.pillarRows) { const c = el('div', r.key === 'day' ? 'me' : ''); c.append(el('span', '', { hour: '태어난 시', day: '태어난 날', month: '태어난 달', year: '태어난 해' }[r.key]), el('b', '', r.empty ? '?' : r.stemHanja), el('b', '', r.empty ? '?' : r.branchHanja)); pl.append(c); }
  for (const e of R.EL_ORDER) { const d = el('div'), bar = el('i'); bar.style.cssText = '--w:' + f.pct[e] + '%;--c:' + { 목: '#2f9e5b', 화: '#e0402f', 토: '#c8902c', 금: '#8c93a3', 수: '#2b64c9' }[e]; d.append(el('span', '', { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' }[e]), bar, el('em', '', f.pct[e] + '%')); es.append(d); }
  const W = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
  q.append(el('h3', '', nim() + '의 사주'), pl, es, el('p', '', f.most.map(e => W[e]).join('·') + ' 기운이 가장 많고, ' + (f.missing.length ? f.missing.map(e => W[e]).join('·') + ' 기운은 없지요.' : f.few.map(e => W[e]).join('·') + ' 기운이 가장 적지요.'))); box.append(q);
  const s = el('div', 'card'); s.append(el('h3', '', '타고난 모습'), el('p', '', R.callByName(f, self.top[0]))); if (self.strengths[1]) s.append(el('p', '', R.callByName(f, self.strengths[1]))); box.append(s);
  const m = el('div', 'card'), g = el('div', 'months'); m.append(el('h3', '', '먼저 기억할 달은 ' + best + '월')); for (let i = 1; i <= 12; i++) g.append(el('span', i === best ? 'hit' : '', i + '월'));
  m.append(g, el('p', '', '' + (C ? C.month : '힘을 쓰기 좋은 달') + '이 올해 세 번 있지요. 그 가운데 가장 먼저 오는 달이 ' + best + '월이지요. 미뤄 둔 일이 있다면 이때 꺼내시지요.')); box.append(m);
  const k = el('div', 'card lock'), ul = el('ul'); k.append(el('h3', '', '아직 말씀드리지 못한 것'));
  for (const [a, b] of [['힘을 쓰기 좋은 나머지 두 달', '?월 · ?월'], ['한 번 더 살필 달', '?월'], ['1월부터 12월까지 달마다', '열두 달'], ['일과 재물의 흐름', '재물'], ['관계와 인연', '인연'], ['건강과 생활 습관', '건강']]) { const li = el('li', '', a); li.append(el('b', '', b)); ul.append(li); }
  k.append(ul);
  const paid = !!(window.SAJU_CONFIG && window.SAJU_CONFIG.inicis && window.SAJU_CONFIG.inicis.enabled === true);
  if (paid) { const a = el('a', 'go', '전체 풀이 보기 · ' + (C ? C.price : '24,900원')); a.href = '../saju.html?teacher=' + TEACHER + '&plan=' + (C ? C.plan : 'basic'); k.append(a); }
  else {
    k.append(el('p', 'note', '전체 풀이(' + (C ? C.price : '24,900원') + ')는 결제 준비가 끝나면 열려요. 카카오톡 채널을 추가해 두시면 소식을 받으실 수 있어요.'));
    const a = el('a'); a.href = 'https://pf.kakao.com/_xeRbkX'; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:block;width:228px;min-height:90px;margin:0 auto;border-radius:12px;overflow:hidden;background:#FEE500;color:#000;font:700 24px/90px Pretendard,sans-serif;text-align:center;text-decoration:none';
    const i = el('img'); i.width = 228; i.height = 90; i.alt = '카카오톡 채널 추가'; i.style.display = 'block'; i.onerror = () => { i.remove(); a.textContent = '카카오톡 채널 추가'; }; i.src = 'https://developers.kakao.com/assets/img/about/logos/channel/friendadd_large_yellow_rect_3X.png'; a.append(i); k.append(a);
  }
  box.append(k);
  const t = el('a', 'go sub', '지금 마음은 타로로 보기'); t.href = C ? '../tarot/pick.html?ask=' + C.ask : '../tarot/index.html'; box.append(t);
  box.append(el('p', 'small', (C ? '고르신 것과 생일은' : '적으신 소원과 생일은') + ' 이 기기 안에서만 계산하고 어디에도 보내지 않아요. 운세는 앞날을 약속하지 않으니, 마음을 정리하는 데 쓰세요.'));
}
})();
