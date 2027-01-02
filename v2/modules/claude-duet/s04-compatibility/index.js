/* 사주도사 S04 궁합 · 인연 — 클로드 듀엣 모듈
   작성: 2027-01-02 · Claude Duet
   - 나: context.facts(다트 공통 입력)를 그대로 읽는다. 없으면 이 화면에서만 잠깐 넣을 수 있다.
   - 상대: 이 화면 안에서만 받아 공통 엔진(SajuReading.buildFacts)으로 명식을 세운다. 저장·전송·이벤트로 내보내지 않고, 화면을 닫으면 지운다.
   - 짝궁합·정통궁합 계산 규칙은 지금 사주도사.com 궁합(match/match.js, 2027-01-02 Claude)과 같다.
   - 별자리·혈액형·스타 궁합은 재미로 보는 오락형으로 따로 표시한다. */

export const MODULE_ID = 'claude-duet/s04-compatibility';
export const VERSION = '1.0.0';
export const ROUTES = ['/compatibility', '/compatibility/traditional', '/compatibility/zodiac', '/compatibility/blood', '/compatibility/celebrity', '/compatibility/future'];
const PROFILE_ROUTE = '/account/profile';
const TITLE = { '/compatibility': '짝궁합', '/compatibility/traditional': '정통궁합', '/compatibility/zodiac': '별자리 궁합', '/compatibility/blood': '혈액형 궁합', '/compatibility/celebrity': '스타와 나 궁합', '/compatibility/future': '나의 인연 운세' };
const FUN = { '/compatibility/zodiac': true, '/compatibility/blood': true, '/compatibility/celebrity': true };

const W = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
const GEN = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
const JI_MAIN = { 자: '계', 축: '기', 인: '갑', 묘: '을', 진: '무', 사: '병', 오: '정', 미: '기', 신: '경', 유: '신', 술: '무', 해: '임' };
const has = (list, a, b) => list.split(' ').some(p => p === a + b || p === b + a);
const nim = n => n + (/님$/.test(n) ? '' : ' 님');
const GOD_IN_LOVE = { 비견: '친구처럼 나란히 서는 사람', 겁재: '겨루며 자극을 주는 사람', 식신: '내가 편하게 챙겨 주게 되는 사람', 상관: '내 표현을 끌어내는 사람', 편재: '설렘과 활기를 주는 사람', 정재: '생활을 함께 꾸리기 좋은 사람', 편관: '나를 단단하게 다듬는 사람', 정관: '믿음과 약속을 주는 사람', 편인: '새로운 생각을 열어 주는 사람', 정인: '나를 감싸 주는 사람' };

function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

/* ---- 계산 규칙: 사주도사.com match.js 와 같다 ---- */
function heart(a, b) {
  const x = a.f, y = b.f, A1 = nim(a.name), B1 = nim(b.name);
  if (has('갑기 을경 병신 정임 무계', x.dayStem, y.dayStem)) return [28, '서로 끌려 손을 잡는 사이', '설명하기 어려운데 자꾸 마음이 가는 사이예요. 사주에서는 이런 짝을 ‘합’이라고 해요. 다만 좋아서 다 맞춰 주다 보면 내 할 말을 놓치기 쉬워요. 싫은 것은 싫다고 웃으며 말해 두세요.'];
  if (has('갑경 을신 병임 정계', x.dayStem, y.dayStem)) return [8, '부딪히며 서로를 깨우는 사이', '생각하는 방식이 정반대라 처음에는 신선하고, 나중에는 그것 때문에 다퉈요. 누가 옳은지 가리려 하면 끝이 없어요. “너는 그렇구나” 하고 한 번 받아 주면 오히려 가장 많이 배우는 사이예요.'];
  if (x.dayEl === y.dayEl) return [18, '친구처럼 닮은 사이', '둘 다 ' + W[x.dayEl] + ' 기운이라 말이 잘 통해요. 그런데 고집도 닮아서, 한번 틀어지면 둘 다 먼저 말을 안 걸어요. 먼저 웃는 쪽을 미리 번갈아 정해 두세요.'];
  if (GEN[x.dayEl] === y.dayEl) return [23, A1 + '이 챙겨 주는 사이', A1 + '의 ' + W[x.dayEl] + ' 기운이 ' + B1 + '의 ' + W[y.dayEl] + ' 기운을 키워 줘요. 주는 쪽이 기쁘게 주지만, 오래되면 지칠 수 있어요. ' + B1 + '이 고맙다는 말을 아끼지 않아야 오래가요.'];
  if (GEN[y.dayEl] === x.dayEl) return [23, B1 + '이 챙겨 주는 사이', B1 + '의 ' + W[y.dayEl] + ' 기운이 ' + A1 + '의 ' + W[x.dayEl] + ' 기운을 키워 줘요. 받는 것이 익숙해지면 당연하게 여기기 쉬워요. ' + A1 + '이 먼저 작은 것 하나를 챙겨 보세요.'];
  return [14, '당기고 밀며 긴장하는 사이', W[x.dayEl] + (x.dayEl === '목' || x.dayEl === '금' ? '와 ' : '과 ') + W[y.dayEl] + '처럼 서로를 조심하게 만드는 사이예요. 한쪽이 이끌면 한쪽은 눌린다고 느낄 수 있어요. 큰일은 혼자 정하지 말고, 정하기 전에 한 번 물어보세요.'];
}
function branchPair(x, y) {
  if (has('자축 인해 묘술 진유 사신 오미', x, y)) return [30, '같이 있으면 편한 사이', '생활하는 박자가 잘 맞아요. 말없이 같이 있어도 어색하지 않지요. 너무 편해서 표현이 줄어드는 것만 조심하세요.'];
  if (has('인오 오술 사유 유축 신자 자진 해묘 묘미 인술 사축 신진 해미', x, y)) return [28, '뜻이 맞아 힘이 나는 사이', '같은 곳을 보고 걷기 좋은 사이예요. 여행이든 돈 모으기든, 둘이 함께 이룰 것 하나를 정하면 더 가까워져요.'];
  if (has('자오 축미 인신 묘유 진술 사해', x, y)) return [8, '생활 박자가 다른 사이', '자는 때, 쓰는 돈, 쉬는 방식이 달라 부딪히기 쉬워요. 나쁜 사이라는 뜻은 아니에요. 각자의 시간을 인정하면 다툼이 눈에 띄게 줄어요.'];
  if (has('자미 축오 인유 묘신 진해 사술', x, y)) return [12, '까닭 없이 서운해지는 사이', '큰일보다 말투 하나, 늦은 답장 하나에 마음이 상하기 쉬워요. 혼자 짐작하지 말고 “그때 왜 그랬어?” 하고 부드럽게 물어보세요.'];
  if (has('인사 사신 인신 축술 술미 축미 자묘 진진 오오 유유 해해', x, y)) return [14, '서로 다듬어 가는 사이', '고쳐 주고 싶은 것이 자꾸 보이는 사이예요. 고치라는 말보다 잘한 것 하나를 먼저 말하면 훨씬 잘 들려요.'];
  if (x === y) return [22, '생활이 닮은 사이', '좋아하는 것도 싫어하는 것도 닮았어요. 둘 다 지치는 때가 겹치기 쉬우니, 한 사람이 힘들 때는 다른 사람이 쉬게 해 주세요.'];
  return [19, '무난하게 맞춰 가는 사이', '크게 부딪히는 글자도, 크게 묶이는 글자도 없어요. 그래서 노력한 만큼 가까워지는 사이예요. 둘만의 약속 하나를 만들어 보세요.'];
}
const home = (a, b) => branchPair(a.f.dayBranch, b.f.dayBranch);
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
const GRADE_TEXT = { 천생연분: '끌림도 생활도 잘 맞는 편이에요.', '좋은 인연': '맞는 것이 더 많은 사이예요.', '맞춰 갈 인연': '맞는 것과 다른 것이 반반이에요.', '배워 갈 인연': '다른 점이 많아서, 알고 나면 더 잘 지낼 수 있어요.' };

export function buildPair(a, b, kind, libs) {
  const H = heart(a, b), L = home(a, b), F = fill(a, b), sum = H[0] + L[0] + F[0];
  const grade = sum >= 82 ? '천생연분' : sum >= 68 ? '좋은 인연' : sum >= 54 ? '맞춰 갈 인연' : '배워 갈 인연';
  const res = {
    version: VERSION, kind, score: sum, grade, gradeText: GRADE_TEXT[grade],
    cards: [
      { key: 'heart', title: '마음이 끌리는 모양', left: a.f.dayHanja, right: b.f.dayHanja, head: H[1], text: H[2] },
      { key: 'home', title: '함께 지내는 모양', left: a.f.dayBranchHanja, right: b.f.dayBranchHanja, head: L[1], text: L[2] },
      { key: 'fill', title: '다섯 기운을 나란히 놓으면', head: F[1], text: F[2] }
    ],
    elements: [a, b].map(p => ({ name: nim(p.name), pct: libs.reading.EL_ORDER.map(e => ({ el: e, word: W[e], pct: p.f.pct[e] })) }))
  };
  if (kind === 'traditional') {
    const E = libs.engine;
    const yb = [a.f.P.year, b.f.P.year].map(g => g ? g.charAt(1) : '');
    const Y = yb[0] && yb[1] ? branchPair(yb[0], yb[1]) : null;
    const MB = [a.f.P.month, b.f.P.month].map(g => g ? g.charAt(1) : '');
    const M = MB[0] && MB[1] ? branchPair(MB[0], MB[1]) : null;
    const ab = E.tenGod(a.f.dayStem, b.f.dayStem), ba = E.tenGod(b.f.dayStem, a.f.dayStem);
    const y27 = [a, b].map(p => ({ name: nim(p.name), stemGod: p.f.year2027.stemGod, branchGod: p.f.year2027.branchGod }));
    res.cards.push(
      Y ? { key: 'year', title: '띠로 본 어울림(연지 ' + yb[0] + '·' + yb[1] + ')', head: Y[1], text: '띠는 집안과 바깥에서 보이는 모습이에요. ' + Y[2] } : null,
      M ? { key: 'month', title: '자란 환경으로 본 어울림(월지 ' + MB[0] + '·' + MB[1] + ')', head: M[1], text: '태어난 달은 살아온 바탕과 습관을 보여 줘요. ' + M[2] } : null,
      { key: 'gods', title: '서로에게 어떤 사람인가', head: nim(b.name) + '은 ' + nim(a.name) + '에게 ' + ab, text: nim(a.name) + '에게 ' + nim(b.name) + '은 ' + GOD_IN_LOVE[ab] + '이고, ' + nim(b.name) + '에게 ' + nim(a.name) + '은 ' + GOD_IN_LOVE[ba] + '이에요.' },
      { key: 'y2027', title: '2027년 두 분의 흐름', head: y27.map(x => x.name + ' ' + x.stemGod).join(' · '), text: y27.map(x => x.name + '은 올해 하늘 기운이 ' + x.stemGod + ', 땅 기운이 ' + x.branchGod + libs.reading.ieyo(x.branchGod) + '.').join(' ') + ' 한 사람이 바쁜 해라면 다른 사람이 일정을 조금 더 맞춰 주세요.' }
    );
    res.cards = res.cards.filter(Boolean);
  }
  return res;
}

/* ---- 오락형: 별자리·혈액형 ---- */
const SIGNS = [[1, 20, '물병자리', '바람'], [2, 19, '물고기자리', '물'], [3, 21, '양자리', '불'], [4, 20, '황소자리', '흙'], [5, 21, '쌍둥이자리', '바람'], [6, 22, '게자리', '물'], [7, 23, '사자자리', '불'], [8, 23, '처녀자리', '흙'], [9, 23, '천칭자리', '바람'], [10, 23, '전갈자리', '물'], [11, 22, '사수자리', '불'], [12, 22, '염소자리', '흙']];
export function signOf(m, d) { let s = SIGNS[11]; for (const x of SIGNS) if (m > x[0] || (m === x[0] && d >= x[1])) s = x; if (m === 1 && d < 20) s = SIGNS[11]; return { name: s[2], el: s[3] }; }
const SIGN_PAIR = {
  '불불': '둘 다 뜨거워 금세 친해지고 금세 부딪혀요. 누가 먼저 식혀 줄지 정해 두세요.', '흙흙': '둘 다 차분하고 꾸준해요. 가끔은 새로운 곳에 같이 가 보세요.', '바람바람': '이야기가 끝없이 이어지는 사이예요. 말만큼 약속도 지켜 주세요.', '물물': '마음을 금방 알아채는 사이예요. 서운함을 쌓아 두지 마세요.',
  '바람불': '바람이 불을 키우듯 서로 신나게 만드는 사이예요.', '물흙': '물이 흙을 적시듯 서로 든든해지는 사이예요.',
  '물불': '온도가 달라 처음엔 낯설어요. 다른 점을 재미로 여기면 잘 맞아요.', '바람흙': '한 사람은 날고 한 사람은 땅을 다져요. 속도를 조금씩 맞춰 보세요.',
  '불흙': '불이 흙을 데우듯 한쪽이 이끌고 한쪽이 받쳐 줘요.', '물바람': '생각과 마음이 엇갈리기 쉬워요. 느낌을 말로 바꿔 전해 보세요.'
};
const signPair = (a, b) => SIGN_PAIR[a + b] || SIGN_PAIR[b + a];
const BLOOD = ['A', 'B', 'O', 'AB'];
const BLOOD_PAIR = {
  'AA': '둘 다 꼼꼼해서 약속과 계획이 잘 맞아요. 걱정도 닮았으니 가끔은 그냥 떠나 보세요.', 'BB': '둘 다 하고 싶은 게 많아 지루할 틈이 없어요. 할 일 목록은 함께 정리하세요.', 'OO': '둘 다 시원시원해 일이 빨라요. 고집이 부딪히면 잠깐 쉬었다 이야기하세요.', 'ABAB': '둘 다 생각이 깊어 말없이도 통해요. 마음은 가끔 소리 내어 말해 주세요.',
  'AB': '계획하는 사람과 즉흥인 사람이에요. 서로의 속도를 재미로 받아들이면 좋아요.', 'AO': '한 사람은 세심하고 한 사람은 든든해요. 고마움을 말로 전하세요.', 'AAB': '조용히 서로를 배려하는 사이예요. 서운함은 바로 말해 주세요.',
  'BO': '함께 있으면 활기가 넘쳐요. 돈 쓰는 일은 미리 정해 두세요.', 'BAB': '재미있는 생각을 주고받는 사이예요. 약속 시간만 잘 지켜 주세요.', 'OAB': '한 사람이 이끌고 한 사람이 정리해요. 역할을 나누면 더 편해요.'
};
const bloodPair = (a, b) => BLOOD_PAIR[a + b] || BLOOD_PAIR[b + a];

/* ---- 나의 인연 운세(한 사람) ---- */
export function buildFuture(f, libs, teacherId) {
  const R = libs.reading;
  const r = R.buildReading(f, teacherId);
  const loveGroup = f.sex === '여성' ? ['편관', '정관'] : f.sex === '남성' ? ['편재', '정재'] : ['편재', '정재', '편관', '정관'];
  const months = f.months.filter(m => loveGroup.includes(m.stemGod) || loveGroup.includes(m.branchGod)).map(m => m.m);
  const need = (f.missing && f.missing.length ? f.missing : f.few) || [];
  return {
    version: VERSION,
    relation: (r.relation.paras || []).concat(r.relation.tips || []).filter(Boolean),
    months,
    match: need.map(e => W[e] + '(' + e + ') 기운이 많은 사람을 만나면 내게 모자란 것을 채워 주기 쉬워요.'),
    y2027: '2027년은 ' + f.year2027.gz + '년, 인연 자리에서 보면 하늘 기운 ' + f.year2027.stemGod + '·땅 기운 ' + f.year2027.branchGod + R.hae(f.year2027.branchGod) + ' 드는 해예요.'
  };
}

export function mount(root, context = {}) {
  const libs = { reading: globalThis.SajuReading, engine: globalThis.SajuEngine };
  const route = ROUTES.includes(context.route) ? context.route : '/compatibility';
  const teacherId = ['cheongi', 'cheongun', 'wolha', 'wolhyang', 'taesan', 'cheonsu'].includes(context.teacherId) ? context.teacherId : 'wolha';
  const assetBase = typeof context.assetBase === 'string' ? context.assetBase : '/assets/';
  let myFacts = context.facts || null;          // 읽기 전용
  let meLocal = null;                           // 공통 입력이 없을 때만 이 화면에서 잠깐
  let you = null, result = null, alive = true;   // 상대 정보는 이 변수에만 있고 닫으면 지움
  let bloodA = '', bloodB = '';
  const emit = ev => { try { context.emit && context.emit(Object.assign({ module: MODULE_ID, version: VERSION, route }, ev)); } catch (e) { /* 무시 */ } };
  const go = r => { try { context.navigate && context.navigate(r); } catch (e) { emit({ type: 'module-error', message: 'navigate 실패' }); } };
  const box = el('div', 'cd-s04'); box.setAttribute('data-module', MODULE_ID); root.replaceChildren(box);

  function tabs() {
    const t = el('div', 'cd-views'); t.setAttribute('role', 'tablist');
    [['/compatibility', '짝궁합'], ['/compatibility/traditional', '정통궁합'], ['/compatibility/future', '나의 인연']].forEach(([r, s]) => { const b = el('button', 'cd-view', s); b.type = 'button'; b.dataset.go = r; b.setAttribute('aria-selected', String(route === r)); b.onclick = () => { if (route !== r) go(r); }; t.append(b); });
    const f = el('div', 'cd-views cd-fun-tabs'); f.setAttribute('aria-label', '재미로 보는 궁합');
    [['/compatibility/zodiac', '별자리'], ['/compatibility/blood', '혈액형'], ['/compatibility/celebrity', '스타와 나']].forEach(([r, s]) => { const b = el('button', 'cd-view', s); b.type = 'button'; b.dataset.go = r; b.setAttribute('aria-selected', String(route === r)); b.onclick = () => { if (route !== r) go(r); }; f.append(b); });
    const w = el('div'); w.append(t, el('p', 'cd-fun-label', '재미로 보는 궁합'), f); return w;
  }
  function head() {
    const h = el('header', 'cd-head');
    if (!FUN[route]) { const img = el('img', 'cd-avatar'); img.alt = '도사'; img.src = assetBase + 'teacher-' + teacherId + '-poster-v2.jpg'; img.onerror = () => img.remove(); h.append(img); }
    const t = el('div'); t.append(el('p', 'cd-kicker', FUN[route] ? '재미로 보는 오락형 궁합' : '사주로 보는 궁합'), el('h1', '', TITLE[route])); h.append(t); return h;
  }


  /* 생년월일은 숫자 세 칸: 음력의 2월 30일도 입력 후 음양력 엔진이 검증한다. */
  function birthFields(title, key, initial) {
    const wrap = el('div', 'cd-field'); wrap.dataset.k = key;
    wrap.append(el('span', '', title));
    const row = el('div', 'cd-date-parts'); row.setAttribute('role','group'); row.setAttribute('aria-label',title);
    const spec = [['year','연도',4,'1990'],['month','월',2,'01'],['day','일',2,'15']];
    const inputs = spec.map(([part,lab,size,ph])=>{
      const label=el('label', 'cd-date-part'), input=el('input'); input.type='text'; input.inputMode='numeric'; input.maxLength=size;
      input.autocomplete='off'; input.pattern=part==='year'?'[0-9]{4}':'[0-9]{1,2}'; input.dataset.part=part; input.placeholder=ph;
      input.setAttribute('aria-label',title+' '+lab); label.append(el('span','',lab),input); row.append(label); return input;
    });
    if(initial){inputs[0].value=String(initial.y);inputs[1].value=String(initial.m).padStart(2,'0');inputs[2].value=String(initial.d).padStart(2,'0')}
    inputs.forEach((input,i)=>{
      input.addEventListener('input',()=>{input.value=input.value.replace(/[^0-9]/g,'').slice(0,spec[i][2]);if(input.value.length===spec[i][2]&&i<2)inputs[i+1].focus();});
      input.addEventListener('paste',e=>{const d=(e.clipboardData?.getData('text')||'').replace(/[^0-9]/g,'');if(d.length!==8)return;e.preventDefault();inputs[0].value=d.slice(0,4);inputs[1].value=d.slice(4,6);inputs[2].value=d.slice(6,8);inputs[2].focus()});
    });
    wrap.append(row); return wrap;
  }
  function readBirth(group, cal='solar'){
    const get=part=>group.querySelector('[data-part='+part+']').value.trim();
    const sy=get('year'),sm=get('month'),sd=get('day');
    if(!/^\d{4}$/.test(sy)||!/^\d{1,2}$/.test(sm)||!/^\d{1,2}$/.test(sd))throw new Error('생년월일을 연도 4자리, 월·일 숫자로 적어 주세요.');
    let y=Number(sy),mo=Number(sm),d=Number(sd);
    if(y<1900||y>2050||mo<1||mo>12||d<1||d>31)throw new Error('생년월일을 다시 확인해 주세요.');
    if(cal!=='solar'){
      const c=libs.engine.lunarToSolar(y,mo,d,cal==='leap');
      if(!c.ok)throw new Error(cal==='leap'?'그해에는 그 윤달이 없어요. 달력을 확인해 주세요.':'그 음력 달에는 없는 날이에요.');
      y=c.y;mo=c.m;d=c.d;
    }else{
      const dt=new Date(Date.UTC(y,mo-1,d));
      if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)throw new Error('그 날짜는 달력에 없어요. 생년월일을 확인해 주세요.');
    }
    const t=libs.reading.kstDay();
    if(Date.UTC(y,mo-1,d)>Date.UTC(t.y,t.m-1,t.d))throw new Error('오늘보다 뒤의 날짜는 생일로 넣을 수 없어요.');
    return {y,mo,d};
  }
  function jumpToResult(out) {
    requestAnimationFrame(()=>{
      if(!alive||!out.isConnected||!out.firstElementChild)return;
      const target=out.firstElementChild; target.classList.add('cd-result-target'); target.tabIndex=-1; target.setAttribute('aria-label','궁합 결과');
      target.focus({preventScroll:true}); target.scrollIntoView({block:'start',behavior:'auto'});
    });
  }

  /* 사람 입력: 이름·생일·달력·성별. 값은 이 함수가 돌려준 객체에만 있다 */
  function personForm(who, label, opts) {
    opts = opts || {};
    const fs = el('fieldset', 'cd-person'); fs.dataset.person = who;
    fs.append(el('legend', '', label));
    const mk = (txt, input) => { const l = el('label', 'cd-field'); l.append(el('span', '', txt), input); return l; };
    const nm = el('input'); nm.type = 'text'; nm.lang = 'ko'; nm.inputMode='text'; nm.maxLength = 20; nm.autocomplete = 'off'; nm.dataset.k = 'name'; nm.placeholder = opts.namePh || '이름이나 별명';
    const bd = birthFields('생년월일','birth');
    const cal = el('select'); cal.dataset.k = 'cal'; [['solar', '양력'], ['lunar', '음력'], ['leap', '음력 윤달']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; cal.append(o); });
    fs.append(mk(opts.nameLabel || '이름이나 별명', nm), bd, mk('달력', cal));
    if (!opts.noSex) {
      const sx = el('div', 'cd-pick'); sx.setAttribute('role', 'radiogroup'); sx.setAttribute('aria-label', '성별'); sx.dataset.k = 'sex';
      [['female', '여자'], ['male', '남자']].forEach(([v, t]) => { const b = el('button', '', t); b.type = 'button'; b.dataset.v = v; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.onclick = () => { sx.dataset.val = v; sx.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b))); }; sx.append(b); });
      const l = el('div', 'cd-field'); l.append(el('span', '', '성별'), sx); fs.append(l);
    }
    return fs;
  }
  function readPerson(fs, opts) {
    opts = opts || {};
    const v = k => fs.querySelector('[data-k=' + k + ']');
    const name = v('name').value.replace(/\s+/g, ' ').trim();
    const cal = v('cal').value, sex = opts.noSex ? '' : (v('sex').dataset.val || '');
    if (!name) throw new Error('이름이나 별명을 적어 주세요.');
    const {y,mo,d}=readBirth(v('birth'),cal);
    if (!opts.noSex && !sex) throw new Error('성별을 골라 주세요.');
    const f = libs.reading.buildFacts({ name, sex, cal: 'solar', y, m: mo, d, time: '', place: '' });
    return { name, f, solar: { y, m: mo, d } };
  }
  function meFromContext() { return myFacts ? { name: myFacts.name || '나', f: myFacts, solar: myFacts.solar } : meLocal; }

  function pairView(kind) {
    const form = el('section', 'cd-card'); form.dataset.block = 'form';
    const me = meFromContext();
    let meFs = null;
    if (me && myFacts) { const s = el('p', 'cd-me'); s.dataset.me = 'context'; s.textContent = '나: ' + nim(me.name) + ' · ' + (myFacts.solarLabel || ''); form.append(s);
      const edit=el('button','cd-main cd-sub-btn','내 사주 정보 수정');edit.type='button';edit.onclick=()=>go(PROFILE_ROUTE);form.append(edit);
      if(!myFacts.timeUnknown&&myFacts.placeFound&&myFacts.inputTime&&myFacts.adjTime)form.append(el('p','cd-sub cd-correction-times','내 출생 시각 보정: '+myFacts.inputTime+' → '+myFacts.adjTime));
    }
    else { meFs = personForm('me', '나'); form.append(meFs); }
    const youFs = personForm('you', kind === 'celebrity' ? '좋아하는 스타' : '상대', kind === 'celebrity' ? { nameLabel: '스타 이름이나 별명', namePh: '예: 좋아하는 배우', noSex: true } : {});
    form.append(youFs);
    const err = el('p', 'cd-err'); err.setAttribute('aria-live', 'polite');
    const btn = el('button', 'cd-main', '궁합 보기'); btn.type = 'button'; btn.dataset.act = 'run';
    btn.onclick = () => {
      err.textContent = '';
      try {
        if (meFs) meLocal = readPerson(meFs);
        you = readPerson(youFs, kind === 'celebrity' ? { noSex: true } : {});
        const a = meFromContext();
        result = kind === 'celebrity' ? buildPair(a, you, 'celebrity', libs) : buildPair(a, you, kind, libs);
        draw(); jumpToResult(out);
        emit({ type: 'result-ready', kind }); // 사람 정보는 이벤트에 넣지 않음
      } catch (e) { err.textContent = (e && e.message) || '입력을 다시 확인해 주세요.'; }
    };
    form.append(err, btn, el('p', 'cd-sub', kind === 'celebrity' ? '스타의 생일은 널리 알려진 날짜를 직접 넣어 주세요. 닮은 기운을 재미로 보는 것이고, 실제 사람에 대해 말하지 않아요.' : '상대 정보는 이 화면에서만 계산하고 저장하거나 전송하지 않아요. 상대의 출생 시각과 지역을 묻지 않으므로 상대의 시주와 출생지 보정은 적용하지 않아요.'));
    box.append(form);
    const out = el('div'); out.dataset.block = 'result'; box.append(out);
    function draw() {
      out.replaceChildren();
      if (!result) return;
      const fit = el('section', 'cd-card cd-fit'); fit.dataset.grade = result.grade;
      const two = el('p', 'cd-two'); two.append(el('span', '', nim(meFromContext().name)), el('i', '', '♥'), el('span', '', nim(you.name)));
      const CELEB = { 천생연분: '꼭 닮은 기운', '좋은 인연': '잘 통하는 기운', '맞춰 갈 인연': '반쯤 닮은 기운', '배워 갈 인연': '서로 다른 기운' };
      fit.append(two, el('strong', '', kind === 'celebrity' ? CELEB[result.grade] : result.grade), el('p', '', kind === 'celebrity' ? '좋아하는 마음에 재미를 더해 보는 풀이예요.' : result.gradeText));
      out.append(fit);
      result.cards.forEach(c => {
        const s = el('section', 'cd-card'); s.dataset.card = c.key; s.append(el('h2', '', c.title));
        if (c.left) { const t = el('div', 'cd-tie'); t.append(el('b', '', c.left), el('em', '', '↔'), el('b', '', c.right)); s.append(t); }
        s.append(el('p', 'cd-quote', c.head), el('p', '', c.text)); out.append(s);
      });
      const q = el('section', 'cd-card'); q.dataset.card = 'elements'; q.append(el('h2', '', '두 분의 다섯 기운'));
      result.elements.forEach(p => { q.append(el('p', 'cd-quote', p.name)); const es = el('div', 'cd-els'); p.pct.forEach(x => { const d = el('div'); const track = el('span', 'cd-track'); const bar = el('i'); bar.style.width = x.pct + '%'; bar.className = 'cd-e-' + x.el; track.append(bar); d.append(el('span', '', x.word), track, el('em', '', x.pct + '%')); es.append(d); }); q.append(es); });
      out.append(q);
      const again = el('button', 'cd-main cd-sub-btn', '다른 사람과도 보기'); again.type = 'button'; again.dataset.act = 'again';
      again.onclick = () => { you = null; result = null; youFs.querySelectorAll('input').forEach(i => { i.value = ''; }); const sx = youFs.querySelector('[data-k=sex]'); if (sx) { delete sx.dataset.val; sx.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', 'false')); } draw(); youFs.querySelector('input')?.focus({preventScroll:true}); form.scrollIntoView({block:'start',behavior:'auto'}); };
      out.append(again, el('p', 'cd-foot', kind === 'celebrity' ? '재미로 보는 궁합이에요. 실제 사람의 마음이나 관계를 말하지 않아요.' : '궁합은 두 사람의 앞날을 정하지 않아요. 서로를 이해하는 데 쓰세요.'));
    }
  }

  function zodiacView() {
    const form = el('section', 'cd-card'); form.dataset.block = 'form';
    const mine = myFacts ? myFacts.solar : null;
    const mk = (txt, input) => { const l = el('label', 'cd-field'); l.append(el('span', '', txt), input); return l; };
    const a=birthFields('내 생일(양력)','a',mine),b=birthFields('상대 생일(양력)','b');
    form.append(a,b);
    const err = el('p', 'cd-err'); err.setAttribute('aria-live', 'polite');
    const out = el('div'); out.dataset.block = 'result';
    const btn = el('button', 'cd-main', '별자리 궁합 보기'); btn.type = 'button'; btn.dataset.act = 'run';
    btn.onclick = () => {
      err.textContent = ''; out.replaceChildren();
      let x,y;try{const da=readBirth(a),db=readBirth(b);x=signOf(da.mo,da.d);y=signOf(db.mo,db.d)}catch(e){err.textContent=e.message;return}
      const s = el('section', 'cd-card cd-fit'); s.dataset.signs = x.name + '|' + y.name;
      s.append(el('p', 'cd-two', x.name + ' ♥ ' + y.name), el('strong', '', x.el + '의 별자리 · ' + y.el + '의 별자리'), el('p', '', signPair(x.el, y.el)));
      out.append(s, el('p', 'cd-foot', '별자리 궁합은 재미로 보는 오락형 풀이예요. 사주 풀이와 따로 봐 주세요.'));
      jumpToResult(out); emit({ type: 'result-ready', kind: 'zodiac' });
    };
    form.append(err, btn); box.append(form, out);
  }

  function bloodView() {
    const form = el('section', 'cd-card'); form.dataset.block = 'form';
    const pick = (label, who) => {
      const w = el('div', 'cd-field'); w.append(el('span', '', label));
      const g = el('div', 'cd-pick'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label); g.dataset.who = who;
      BLOOD.forEach(t => { const b = el('button', '', t + '형'); b.type = 'button'; b.dataset.v = t; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.onclick = () => { if (who === 'a') bloodA = t; else bloodB = t; g.querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', String(x === b))); }; g.append(b); });
      w.append(g); return w;
    };
    form.append(pick('내 혈액형', 'a'), pick('상대 혈액형', 'b'));
    const err = el('p', 'cd-err'); err.setAttribute('aria-live', 'polite');
    const out = el('div'); out.dataset.block = 'result';
    const btn = el('button', 'cd-main', '혈액형 궁합 보기'); btn.type = 'button'; btn.dataset.act = 'run';
    btn.onclick = () => {
      err.textContent = ''; out.replaceChildren();
      if (!bloodA || !bloodB) { err.textContent = '두 사람의 혈액형을 골라 주세요.'; return; }
      const s = el('section', 'cd-card cd-fit'); s.dataset.blood = bloodA + '|' + bloodB;
      s.append(el('p', 'cd-two', bloodA + '형 ♥ ' + bloodB + '형'), el('p', '', bloodPair(bloodA, bloodB)));
      out.append(s, el('p', 'cd-foot', '혈액형으로 성격을 나누는 것은 과학적 근거가 없어요. 재미로만 봐 주세요.'));
      jumpToResult(out); emit({ type: 'result-ready', kind: 'blood' });
    };
    form.append(err, btn); box.append(form, out);
  }

  function futureView() {
    if (!myFacts || !myFacts.dayStem) { needProfile(); return; }
    const d = buildFuture(myFacts, libs, teacherId);
    const a = el('section', 'cd-card'); a.dataset.block = 'relation'; a.append(el('h2', '', '내 인연의 모양')); d.relation.forEach(p => a.append(el('p', '', p))); box.append(a);
    const b = el('section', 'cd-card'); b.dataset.block = 'match'; b.append(el('h2', '', '나와 잘 어울리는 기운')); (d.match.length ? d.match : ['다섯 기운이 고르게 있어, 기운보다 생활 박자가 맞는 사람을 찾는 편이 좋아요.']).forEach(p => b.append(el('p', '', p))); box.append(b);
    const c = el('section', 'cd-card'); c.dataset.block = 'months'; c.append(el('h2', '', '2027년 인연의 때'), el('p', '', d.y2027), el('p', 'cd-months', d.months.length ? '인연 자리에 힘이 드는 달: ' + d.months.map(m => m + '월').join(', ') : '올해는 인연 자리에 힘이 크게 드는 달이 따로 없어요. 가까운 사람과의 약속부터 챙기세요.')); box.append(c);
    const more = el('section', 'cd-card'); [['/compatibility', '마음에 둔 사람과 궁합 보기', 'cd-main'], ['/saju/relationships', '2027년 애정운 보기', 'cd-main cd-sub-btn']].forEach(([r, x, k]) => { const bt = el('button', k, x); bt.type = 'button'; bt.dataset.go = r; bt.onclick = () => go(r); more.append(bt); }); box.append(more);
    emit({ type: 'result-ready', kind: 'future' });
  }
  function needProfile() {
    const w = el('section', 'cd-card cd-empty');
    w.append(el('h2', '', '내 사주 정보가 필요해요'), el('p', '', '태어난 날을 넣으면 나의 인연 운세를 읽어 드려요.'));
    const b = el('button', 'cd-main', '사주 정보 넣으러 가기'); b.type = 'button'; b.dataset.go = PROFILE_ROUTE; b.onclick = () => go(PROFILE_ROUTE);
    w.append(b); box.append(w);
  }

  function render() {
    if (!alive) return;
    box.replaceChildren(tabs(), head(), el('p','cd-price-note','무료 궁합 · 결제 없이 이용할 수 있어요.'));
    if (!libs.reading || !libs.engine) { box.append(el('p', 'cd-note', '궁합 계산 준비가 아직 안 됐어요. 잠시 뒤 다시 열어 주세요.')); emit({ type: 'module-error', message: '공통 엔진 없음' }); return; }
    try {
      if (route === '/compatibility/zodiac') zodiacView();
      else if (route === '/compatibility/blood') bloodView();
      else if (route === '/compatibility/future') futureView();
      else pairView(route === '/compatibility/traditional' ? 'traditional' : route === '/compatibility/celebrity' ? 'celebrity' : 'basic');
    } catch (e) { box.append(el('p', 'cd-note', '화면을 여는 중에 문제가 생겼어요.')); emit({ type: 'module-error', message: String(e && e.message || e) }); }
  }
  emit({ type: 'module-ready' });
  render();
  return () => { alive = false; you = null; result = null; meLocal = null; myFacts = null; root.replaceChildren(); };
}
