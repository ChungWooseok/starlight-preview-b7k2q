/* 사주도사 S02 매일의 운세 리포트 — 클로드 듀엣 모듈
   작성: 2027-01-02 · Claude Duet
   - 사주 계산을 새로 하지 않는다. context.facts(다트 공통 입력이 SajuReading.buildFacts로 만든 값)와
     다트가 먼저 불러 둔 SajuEngine·SajuReading(지금 사주도사.com과 같은 검증 엔진)만 읽는다.
   - 같은 명식·같은 날짜·같은 판이면 언제나 같은 결과(무작위 없음).
   - 출생시간을 몰라도 일간(태어난 날의 하늘 글자)만 쓰므로 일일 운세는 볼 수 있다. 시주는 쓰지 않는다. */

export const MODULE_ID = 'claude-duet/s02-daily';
export const VERSION = '1.0.1';

const TEACHERS = {
  cheongi: '천기도사', cheongun: '청운도사', wolha: '월하도사',
  wolhyang: '월향도사', taesan: '태산도사', cheonsu: '천수도사'
};
const FORMAL = { cheongi: true, cheongun: true, taesan: true };

/* 건강: 생활 리듬만 말한다. 병·증상·치료는 말하지 않는다. */
const HEALTH = {
  비견: ['혼자 버티는 힘이 커서 쉬는 때를 놓치기 쉬운 날이에요.', '한 시간에 한 번 일어나 어깨를 펴고 물 한 잔 마셔 보세요.'],
  겁재: ['사람 사이에서 기운을 많이 쓰는 날이에요.', '약속 사이에 혼자 숨 돌릴 10분을 미리 비워 두세요.'],
  식신: ['먹고 쉬는 일이 힘이 되는 날이에요.', '끼니를 거르지 말고, 천천히 씹어 드세요.'],
  상관: ['말과 생각이 많아 머리가 쉬지 않는 날이에요.', '잠들기 한 시간 전에는 화면을 멀리 두세요.'],
  편재: ['이곳저곳 움직이며 바쁜 날이에요.', '이동이 많으면 편한 신발과 물을 챙기세요.'],
  정재: ['정해 둔 일과가 몸을 편하게 하는 날이에요.', '평소 자는 시각과 먹는 시각을 지켜 보세요.'],
  편관: ['긴장이 몸에 쌓이기 쉬운 날이에요.', '급한 일을 끝낸 뒤 가볍게 걷거나 몸을 풀어 주세요.'],
  정관: ['해야 할 일을 차례로 끝내며 마음이 놓이는 날이에요.', '무리한 일정은 하나 덜어 내고 일찍 쉬어 보세요.'],
  편인: ['생각이 깊어지고 혼자 있고 싶은 날이에요.', '햇볕을 쬐며 짧게 산책해 보세요.'],
  정인: ['도움을 받고 쉬어 가기 좋은 날이에요.', '몸이 보내는 피곤함을 참지 말고 일찍 잠자리에 드세요.']
};
/* 관계: 가족·친구·동료 사이 */
const RELATION = {
  비견: ['내 생각이 뚜렷해 고집으로 보이기 쉬운 날이에요.', '의견이 갈리면 “네 생각은 어때?” 하고 먼저 물어보세요.'],
  겁재: ['가까운 사람과 비교하거나 경쟁하는 마음이 들기 쉬운 날이에요.', '남의 속도보다 내 계획을 보고, 칭찬 한마디를 먼저 건네 보세요.'],
  식신: ['편하게 웃고 이야기하기 좋은 날이에요.', '밥이나 차를 같이 하며 고마웠던 일을 말해 보세요.'],
  상관: ['말이 날카롭게 들리기 쉬운 날이에요.', '불편한 점은 탓하기보다 “나는 이럴 때 힘들어”로 말해 보세요.'],
  편재: ['새 사람과 어울리기 좋은 날이에요.', '오랜만인 사람에게 가볍게 안부를 보내 보세요.'],
  정재: ['약속을 지키는 모습이 믿음이 되는 날이에요.', '시간 약속과 답장을 제때 챙겨 보세요.'],
  편관: ['책임 때문에 말이 딱딱해지기 쉬운 날이에요.', '부탁할 때는 이유와 기한을 함께 말해 보세요.'],
  정관: ['예의와 질서를 지키면 사이가 단단해지는 날이에요.', '서운한 일이 있다면 차분히 한 가지만 이야기하세요.'],
  편인: ['혼자 있고 싶은 마음이 드는 날이에요.', '연락이 늦어질 때는 이유와 다시 연락할 때를 알려 주세요.'],
  정인: ['도움을 주고받기 좋은 날이에요.', '필요한 도움은 먼저 말로 부탁해 보세요.']
};
/* 시간대별: 그 시각 하늘 글자가 일간과 이루는 십성 */
const HOUR_WORD = {
  비견: '내 속도로 일하기', 겁재: '함께하는 일 맞추기', 식신: '먹고 쉬며 힘 채우기', 상관: '말과 아이디어 내기',
  편재: '사람 만나고 움직이기', 정재: '정리하고 계산하기', 편관: '급한 일 처리하기', 정관: '약속과 규칙 챙기기',
  편인: '혼자 생각 정리하기', 정인: '배우고 도움 받기'
};
const HOURS = [ // 시진, 보여 줄 시간, 계산에 쓸 시각(그날 안의 가운데 시각)
  ['자', '밤 11시~새벽 1시', '00:30'], ['축', '새벽 1시~3시', '02:00'], ['인', '새벽 3시~5시', '04:00'],
  ['묘', '아침 5시~7시', '06:00'], ['진', '아침 7시~9시', '08:00'], ['사', '오전 9시~11시', '10:00'],
  ['오', '오전 11시~오후 1시', '12:00'], ['미', '오후 1시~3시', '14:00'], ['신', '오후 3시~5시', '16:00'],
  ['유', '저녁 5시~7시', '18:00'], ['술', '저녁 7시~9시', '20:00'], ['해', '밤 9시~11시', '22:00']
];
const TONE_WORD = { good: '힘을 얻는 때', steady: '무난한 때', care: '조금 더 살필 때' };
/* 전통 십성 이름 대신 읽기 쉬운 의미를 먼저 보여준다. 계산값은 그대로 보존한다. */
const GOD_MEANING = {
  비견:'스스로 판단하고 힘을 발휘하는 흐름', 겁재:'협력과 경쟁의 균형을 살피는 흐름',
  식신:'작은 성과와 편안한 일상에 힘을 싣는 흐름', 상관:'아이디어와 표현을 활용하는 흐름',
  편재:'새로운 일과 교류에 관심을 두는 흐름', 정재:'꾸준함과 생활의 안정을 챙기는 흐름',
  편관:'책임과 우선순위를 살피는 흐름', 정관:'질서와 신뢰를 지키는 흐름',
  편인:'생각을 정리하고 다른 관점을 찾는 흐름', 정인:'배움과 도움으로 내실을 다지는 흐름'
};
const DAY_TONE = { good:'기운을 얻기 좋은 흐름', steady:'무리하지 않고 차근차근 가기 좋은 흐름', care:'서두르지 않고 한 번 더 살피는 흐름' };
function dayLabel(mode) { return mode === 'today' ? '오늘' : mode === 'tomorrow' ? '내일' : '선택한 날'; }
function displayTitle(route, mode) {
  if (route === '/daily/report') return '하루 운세 리포트';
  if (route === '/daily/hourly') return '시간대별 운세';
  if (route === '/daily/themes') return '분야별 운세';
  return dayLabel(mode) + '의 운세';
}
function displayCopy(section, rep, mode) {
  const when = dayLabel(mode), formal = FORMAL[rep.teacher];
  let t = section.text;
  // Keep all the action advice from the shared reading engine and explain the
  // calculated relationship in everyday words, not unexplained characters.
  if (section.key === 'total') {
    t = t.replace(/\d+월 \d+일 .+? 일진은 .+? 참고해요\./, when+'의 두 가지 흐름은 '+GOD_MEANING[rep.stemGod]+'과 '+GOD_MEANING[rep.branchGod]+'을 함께 살피는 '+(formal?'것입니다.':'거예요.'));
  } else if (section.key === 'love') {
    t = t.replace(/오늘의 .+? 기운은 가까운 관계를 살피는 전통적 단서입니다\./, '가까운 관계에서는 '+GOD_MEANING[rep.branchGod]+'에 주목해 '+(formal?'보십시오.':'보세요.'));
  } else if (section.key === 'work') {
    t = t.replace(/일이나 사업에서는 .+? 날입니다\./, '일이나 사업에서는 '+GOD_MEANING[rep.branchGod]+'을 참고해 '+(formal?'보십시오.':'보세요.'));
  } else if (section.key === 'money') {
    t = t.replace(/오늘의 .+? 기운을 금전생활에 적용해 보(?:십시오|세요)\./, '금전 관리에서는 '+GOD_MEANING[rep.stemGod]+'을 참고해 '+(formal?'보십시오.':'보세요.'));
  } else if (section.key === 'direction') {
    t = t.replace(/오늘 지지 .+?에 대응하는 전통 상징 방위는 (.+?)입니다\./, '전통 사주에서 '+when+'을 상징하는 방향은 $1입니다.');
  }
  if (mode !== 'today') t = t.replace(/오늘의/g, when+'의').replace(/오늘은/g, when+'은').replace(/오늘 할/g, when+' 할').replace(/오늘 힘/g, when+' 힘');
  return t;
}
/* 힘 받는 때 = 나를 돕는 기운(인성)·내가 다스리는 기운(재성), 살필 때 = 나를 누르는 기운(관성), 나머지는 무난 */
const toneOf = rel => rel === 'press' ? 'care' : (rel === 'help' || rel === 'win') ? 'good' : 'steady';

const pad = n => String(n).padStart(2, '0');
const iso = d => d.y + '-' + pad(d.m) + '-' + pad(d.d);
function addDays(d, n) { const t = new Date(Date.UTC(d.y, d.m - 1, d.d) + n * 86400000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
function parseIso(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (!m) return null; const d = { y: +m[1], m: +m[2], d: +m[3] }; const t = new Date(Date.UTC(d.y, d.m - 1, d.d)); return t.getUTCMonth() === d.m - 1 ? d : null; }
const noonKst = d => new Date(Date.UTC(d.y, d.m - 1, d.d, 3)); // 한국 시각 낮 12시

function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }

/* 같은 입력이면 같은 결과. 화면과 시험에서 함께 쓴다. */
export function buildDailyReport(facts, dateObj, teacherId, libs) {
  const R = libs.reading, E = libs.engine;
  const f = facts, teacher = TEACHERS[teacherId] ? teacherId : 'cheongi';
  const base = R.buildDaily(f, teacher, noonKst(dateObj));
  const meEl = R.ELEM[f.dayStem];
  const gz = base.gz;
  const stemRel = R.rel(meEl, R.ELEM[gz.charAt(0)]);
  const tone = toneOf(stemRel);
  const pick = t => base.sections.find(s => s.title === t);
  const polite = FORMAL[teacher] ? s => s.replace(/이에요\./g, '입니다.').replace(/예요\./g, '입니다.').replace(/세요\./g, '십시오.') : s => s;
  const H = HEALTH[base.stemGod], L = RELATION[base.branchGod];
  const sections = [
    { key: 'total', title: '전체 운세', text: pick('총운').text },
    { key: 'love', title: '애정운', text: pick('애정운').text },
    { key: 'money', title: '금전운', text: pick('금전운').text },
    { key: 'health', title: '건강운', text: polite(H[0] + ' ' + H[1] + ' 몸이 불편하면 운세보다 병원 진료가 먼저예요.') },
    { key: 'work', title: '직업운', text: pick('사업운').text },
    { key: 'people', title: '인간관계', text: polite(L[0] + ' ' + L[1]) },
    { key: 'direction', title: '행운의 방향', text: pick('방위운').text }
  ];
  const hours = HOURS.map(([br, label, at]) => {
    const r = E.compute({ calendarType: 'solar', year: dateObj.y, month: dateObj.m, day: dateObj.d, birthTime: at });
    const hz = r && r.ok && r.pillars ? r.pillars.hour : null;
    if (!hz) return { branch: br, label, gz: '', god: '', tone: 'steady', word: '' };
    const god = E.tenGod(f.dayStem, hz.charAt(0));
    return { branch: br, label, gz: hz, god, tone: toneOf(R.rel(meEl, R.ELEM[hz.charAt(0)])), word: HOUR_WORD[god] || '' };
  });
  return {
    version: VERSION, date: iso(dateObj), dateLabel: base.date, gz, hanja: R.hanjaOf(gz),
    stemGod: base.stemGod, branchGod: base.branchGod, tone, toneWord: TONE_WORD[tone],
    teacher, teacherName: TEACHERS[teacher], sections, hours,
    bestHours: hours.filter(h => h.tone === 'good').map(h => h.branch + '시')
  };
}

export const ROUTES = ['/daily/today', '/daily/tomorrow', '/daily/date', '/daily/report', '/daily/hourly', '/daily/themes'];
const PROFILE_ROUTE = '/account/profile';

export function mount(root, context = {}) {
  const libs = { reading: globalThis.SajuReading, engine: globalThis.SajuEngine }; // 다트 공통 뼈대가 먼저 불러 둔 검증 엔진
  const facts = context.facts || null;
  const route = ROUTES.includes(context.route) ? context.route : '/daily/today';
  const params = context.params || {};
  const teacherId = TEACHERS[context.teacherId] ? context.teacherId : 'cheongi';
  const assetBase = typeof context.assetBase === 'string' ? context.assetBase : '/assets/';
  const now = params.now ? new Date(params.now) : new Date(); // params.now 는 미리보기 시험용
  const today = libs.reading ? libs.reading.kstDay(now) : null;
  let mode = route === '/daily/tomorrow' ? 'tomorrow' : route === '/daily/date' ? 'date' : 'today';
  const first = route === '/daily/hourly' ? 'hourly' : route === '/daily/themes' ? 'themes' : route === '/daily/report' ? 'report' : 'day';
  let chosen = today;
  let openHour = -1;
  let alive = true;
  const emit = ev => { try { context.emit && context.emit(Object.assign({ module: MODULE_ID, version: VERSION, route }, ev)); } catch (e) { /* 공통 뼈대 쪽 오류는 무시 */ } };
  const go = r => { try { context.navigate && context.navigate(r); } catch (e) { emit({ type: 'module-error', message: 'navigate 실패' }); } };

  const box = el('div', 'cd-s02');
  box.setAttribute('data-module', MODULE_ID);
  root.replaceChildren(box);

  function needProfile(msg) {
    const w = el('section', 'cd-card cd-empty');
    w.append(el('h2', '', displayTitle(route, mode)), el('p', '', msg || '나의 운세를 보려면 먼저 생년월일을 알려 주세요. 태어난 시간을 몰라도 하루 운세를 볼 수 있어요.'));
    const b = el('button', 'cd-main', '사주 정보 넣으러 가기');
    b.textContent = '생년월일·사주 정보 입력'; b.type = 'button'; b.dataset.go = PROFILE_ROUTE;
    b.onclick = () => go(PROFILE_ROUTE);
    w.append(b);
    box.replaceChildren(w);
  }
  emit({ type: 'module-ready' });
  if (!libs.reading || !libs.engine) { needProfile('운세 계산 준비가 아직 안 됐어요. 잠시 뒤 다시 열어 주세요.'); emit({ type: 'module-error', message: '공통 엔진 없음' }); return () => { alive = false; root.replaceChildren(); }; }
  if (!facts || !facts.dayStem) { needProfile(); return () => { alive = false; root.replaceChildren(); }; }

  function currentDate() { return mode === 'today' ? today : mode === 'tomorrow' ? addDays(today, 1) : chosen; }

  function render() {
    if (!alive) return;
    const d = currentDate();
    let rep;
    try { rep = buildDailyReport(facts, d, teacherId, libs); }
    catch (e) { box.replaceChildren(el('p', 'cd-foot', '운세를 읽는 중에 문제가 생겼어요. 잠시 뒤 다시 열어 주세요.')); emit({ type: 'module-error', message: String(e && e.message || e) }); return; }
    const name = libs.reading.politeName(facts.name);
    box.replaceChildren();

    const head = el('header', 'cd-head');
    const img = el('img', 'cd-avatar'); img.alt = rep.teacherName; img.src = assetBase + 'teacher-' + rep.teacher + '-poster-v2.jpg'; img.onerror = () => img.remove();
    const ht = el('div');
    ht.append(el('p', 'cd-kicker', rep.teacherName + '가 읽어 드리는'), el('h1', '', displayTitle(route, mode)), el('p','cd-recipient',name+' · '+rep.dateLabel));
    if (context.profile?.isSynthetic === true || params.now) ht.append(el('span','cd-example','예시 결과 · 예시 출생 정보로 계산했습니다.'));
    head.append(img, ht);
    box.append(head);

    const tabs = el('div', 'cd-tabs'); tabs.setAttribute('role', 'tablist');
    [['today', '오늘'], ['tomorrow', '내일'], ['date', '날짜 선택']].forEach(([k, t]) => {
      const b = el('button', 'cd-tab', t); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.day = k;
      b.setAttribute('aria-selected', String(mode === k));
      b.onclick = () => { mode = k; openHour = -1; render(); };
      tabs.append(b);
    });
    box.append(tabs);

    if (mode === 'date') {
      const lab = el('label', 'cd-date'); lab.append(el('span', '', '운세를 볼 날짜'));
      const inp = el('input'); inp.type = 'date'; inp.min = '1900-01-01'; inp.max = '2050-12-31'; inp.value = iso(d); inp.id = 'cd-s02-date';
      const msg = el('p', 'cd-err'); msg.setAttribute('aria-live', 'polite');
      inp.onchange = () => { const p = parseIso(inp.value); if (!p || inp.value < '1900-01-01' || inp.value > '2050-12-31') { msg.textContent = '1900년부터 2050년 사이의 날짜를 골라 주세요.'; return; } chosen = p; openHour = -1; render(); };
      lab.append(inp); box.append(lab, msg);
    }

    const day = el('section', 'cd-card cd-day cd-tone-' + rep.tone); day.dataset.block = 'day';
    const top = el('div', 'cd-day-top');
    top.append(el('span', 'cd-date-label', rep.dateLabel), el('span', 'cd-badge', rep.toneWord));
    day.append(el('h2','','하루의 전체 흐름'),top, el('p', 'cd-gz', DAY_TONE[rep.tone]), el('p', 'cd-gods', GOD_MEANING[rep.stemGod]+'. '+GOD_MEANING[rep.branchGod]+'도 함께 참고해 보세요.'));
    const technical=el('details','cd-technical'); technical.append(el('summary','','사주 용어 더 알아보기'),el('p','', '일진(그날의 사주 글자): '+rep.gz+'일 ('+rep.hanja+')'),el('p','','십성(태어난 날과 그날의 기운 관계): '+rep.stemGod+' · '+rep.branchGod)); day.append(technical);

    const hs = el('section', 'cd-card'); hs.dataset.block = 'hourly';
    const bestTimeLabels = rep.hours.filter(h=>h.tone==='good').map(h=>h.label);
    hs.append(el('h2', '', '시간대별 흐름'), el('p', 'cd-sub', bestTimeLabels.length ? '힘을 얻는 때: ' + bestTimeLabels.join(' · ') : dayLabel(mode)+'은 고르게 흐르는 날이에요.'),el('p','cd-sub','시간을 누르면 그때 참고할 행동을 볼 수 있어요.'));
    const grid = el('div', 'cd-hours');
    rep.hours.forEach((h, i) => {
      const b = el('button', 'cd-hour cd-tone-' + h.tone); b.type = 'button'; b.dataset.hour = h.branch;
      b.setAttribute('aria-expanded', String(openHour === i));
      b.append(el('b', '', h.label), el('span', '', '전통 시간: '+h.branch + '시'), el('em', '', TONE_WORD[h.tone]));
      b.onclick = () => { openHour = openHour === i ? -1 : i; render(); const t = box.querySelector('.cd-hour-detail'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'nearest' }); };
      grid.append(b);
    });
    hs.append(grid);
    if (openHour >= 0) {
      const h = rep.hours[openHour];
      const detail=el('div','cd-hour-detail');detail.append(el('h2','',h.label),el('p','',GOD_MEANING[h.god] ? GOD_MEANING[h.god]+'을 참고할 수 있어요.' : '이 시간의 흐름은 무리하지 않고 살펴보세요.'),el('p','',h.word ? '추천 행동: '+h.word : '편안한 일상을 유지해 보세요.'));const terminology=el('details','cd-technical');terminology.append(el('summary','','전통 시간 이름과 사주 글자'),el('p','',h.branch+'시 · '+(h.gz||'미상')+' · '+(h.god||'미상')));detail.append(terminology);hs.append(detail);
    }

    const themes = el('section','cd-card cd-theme-group'); themes.dataset.block = 'themes'; themes.append(el('h2','','분야별 운세'),el('p','cd-sub','궁금한 분야를 골라 자세히 읽어 보세요.'));
    const nav = el('nav', 'cd-jump'); nav.setAttribute('aria-label', '분야 바로 가기');
    rep.sections.forEach(s => { const a = el('button', '', s.title); a.type = 'button'; a.dataset.jump = s.key; a.onclick = () => { const t = box.querySelector('[data-sec="' + s.key + '"]'); if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; nav.append(a); });
    themes.append(nav);
    rep.sections.forEach(s => { const c = el('section', 'cd-card cd-sec'); c.dataset.sec = s.key; c.append(el('h2', '', s.title), el('p', '', displayCopy(s,rep,mode))); themes.append(c); });

    if (first === 'hourly') box.append(hs, day, themes);
    else if (first === 'themes') box.append(themes, day, hs);
    else if (first === 'report') {
      const overview=el('section','cd-card cd-report-overview');overview.dataset.block='report';
      overview.append(el('h2','','하루 운세 한눈에 보기'),el('p','',DAY_TONE[rep.tone]+'.'),el('p','',displayCopy(rep.sections[0],rep,mode)),el('p','cd-sub',bestTimeLabels.length?'힘을 얻는 시간: '+bestTimeLabels.join(' · '):'무리하지 말고 일정을 여유롭게 잡아 보세요.'));
      box.append(overview,day,themes,hs);
    } else box.append(day, hs, themes);

    const more = el('section', 'cd-card cd-more');
    more.append(el('h2', '', '더 자세히 보기'));
    [['/saju/traditional', '내 정통사주 보기'], ['/saju/year', '2027년 신년운세 보기']].forEach(([r, t]) => {
      const b = el('button', 'cd-main cd-sub-btn', t); b.type = 'button'; b.dataset.go = r;
      b.onclick = () => go(r); more.append(b);
    });
    box.append(more);
    box.append(el('p', 'cd-foot', '태어난 날과 선택한 날짜의 사주 관계를 바탕으로 읽은 전통 운세입니다. 앞날을 확정하거나 보장하는 내용은 아니니 일상생활의 참고로만 활용해 주세요.'));
    emit({ type: 'result-ready', date: rep.date, day: mode });
  }
  render();
  return () => { alive = false; root.replaceChildren(); };
}
