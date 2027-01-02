/* 사주도사 S03 만세력 · 오행과 십신 · 대운·세운 — 클로드 듀엣 모듈
   작성: 2027-01-02 · Claude Duet
   - 명식은 새로 계산하지 않는다. context.facts(다트 공통 입력의 buildFacts 결과 + pillars/elements/flows)만 읽는다.
   - 대운·세운 간지의 십성은 공통 엔진의 SajuEngine.tenGod 으로 구한다. 지지는 엔진 안 JI_MAIN(정기)과 같은 표를 쓴다.
   - 시간 모름이면 시주는 '미상'. 절기 바뀌는 날에 시간을 모르면 연주·월주는 '보류'로 둔다. */

export const MODULE_ID = 'claude-duet/s03-chart';
export const VERSION = '1.0.0';
export const ROUTES = ['/chart', '/chart/elements', '/chart/cycles'];
const PROFILE_ROUTE = '/account/profile';

const CAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'], JI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
const HANJA_CAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'], HANJA_JI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ELEM = { 갑: '목', 을: '목', 병: '화', 정: '화', 무: '토', 기: '토', 경: '금', 신: '금', 임: '수', 계: '수', 자: '수', 축: '토', 인: '목', 묘: '목', 진: '토', 사: '화', 오: '화', 미: '토', 유: '금', 술: '토', 해: '수' };
const ELEM_JI_SIN = '금'; // 지지 신(申)은 금 — 천간 신(辛)과 글자가 같아 따로 적는다
const JI_MAIN = { 자: '계', 축: '기', 인: '갑', 묘: '을', 진: '무', 사: '병', 오: '정', 미: '기', 신: '경', 유: '신', 술: '무', 해: '임' }; // 엔진 saju-engine.js 의 JI_MAIN 과 같은 표
/* 지장간(여기·중기·정기). 널리 쓰는 기준표. 공통 엔진에 없어 화면 참고용으로만 보여 준다(PM 검토 대상) */
const HIDDEN = { 자: ['임', '계'], 축: ['계', '신', '기'], 인: ['무', '병', '갑'], 묘: ['갑', '을'], 진: ['을', '계', '무'], 사: ['무', '경', '병'], 오: ['병', '기', '정'], 미: ['정', '을', '기'], 신: ['무', '임', '경'], 유: ['경', '신'], 술: ['신', '정', '무'], 해: ['무', '갑', '임'] };
const EL_COLOR = { 목: '#2f9e5b', 화: '#d8462f', 토: '#b8862b', 금: '#7d8596', 수: '#2b64c9' };
const EL_WORD = { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' };
const GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];
const GOD_SHORT = { 비견: '나와 같은 힘, 독립', 겁재: '겨루고 나누는 힘', 식신: '재주와 먹고사는 힘', 상관: '표현과 바꾸는 힘', 편재: '움직이는 재물과 사람', 정재: '꾸준한 재물과 살림', 편관: '도전과 압박', 정관: '책임과 질서', 편인: '직관과 새 공부', 정인: '배움과 도움' };
const GROUPS = [['비겁', ['비견', '겁재']], ['식상', ['식신', '상관']], ['재성', ['편재', '정재']], ['관성', ['편관', '정관']], ['인성', ['편인', '정인']]];
const STRENGTH = { strong: '나를 받쳐 주는 기운이 두터운 편', balanced: '받쳐 주는 기운과 쓰는 기운이 고른 편', weak: '밖으로 쓰는 기운이 많아 일간이 여린 편' };

function el(tag, cls, text) { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
const hz = gz => gz ? HANJA_CAN[CAN.indexOf(gz.charAt(0))] + HANJA_JI[JI.indexOf(gz.charAt(1))] : '';
const elOfBranch = b => b === '신' ? ELEM_JI_SIN : ELEM[b];

export function buildChart(facts, libs) {
  const E = libs.engine, R = libs.reading, f = facts;
  const ds = f.dayStem;
  const confirmed = f.pillarsConfirmed !== false && !(f.r && f.r.boundary && f.r.boundary.uncertain);
  const tg = f.tenGods || (f.r && f.r.tenGods) || {};
  const P = f.pillars || f.P || {};
  const cols = [['hour', '시주'], ['day', '일주'], ['month', '월주'], ['year', '연주']].map(([k, label]) => {
    const gz = P[k] || null;
    const held = !confirmed && (k === 'month' || k === 'year');
    if (held) return { key: k, label, state: 'held' };
    if (!gz) return { key: k, label, state: 'unknown' };
    const s = gz.charAt(0), b = gz.charAt(1), t = tg[k] || {};
    return {
      key: k, label, state: 'ok', gz, hanja: hz(gz),
      stem: s, stemHanja: HANJA_CAN[CAN.indexOf(s)], stemEl: ELEM[s], stemGod: k === 'day' ? '일간' : (t.stemGod || E.tenGod(ds, s)),
      branch: b, branchHanja: HANJA_JI[JI.indexOf(b)], branchEl: elOfBranch(b), branchGod: t.branchGod || E.tenGod(ds, JI_MAIN[b]),
      hidden: (HIDDEN[b] || []).map(h => ({ stem: h, hanja: HANJA_CAN[CAN.indexOf(h)], god: E.tenGod(ds, h) }))
    };
  });
  const lunar = f.r && f.r.lunar ? f.r.lunar : null;
  const info = [
    ['양력', f.solarLabel ? f.solarLabel.replace(/^양력 /, '') : ''],
    ['음력', lunar ? lunar.date.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, '$1년 $2월 $3일') + (lunar.leap ? ' (윤달)' : '') : ''],
    ['태어난 시간', f.timeUnknown ? '모름' : (f.rawTimeLabel || '') + (f.adjTime && f.adjTime !== f.inputTime ? ' → 계산 시각 ' + f.adjTime : '')],
    ['적용 절기', f.termLabel ? f.termLabel.replace(/^적용 절기: /, '') : ''],
    ['일간(나를 나타내는 글자)', ds + '(' + HANJA_CAN[CAN.indexOf(ds)] + ') · ' + EL_WORD[ELEM[ds]] + ' 기운 · ' + (CAN.indexOf(ds) % 2 === 0 ? '양' : '음')]
  ].filter(x => x[1]);
  const notes = [f.unknownNote, f.corrNote, f.boundaryNote].concat(f.engineNotes || []).filter(s => typeof s === 'string' && s.trim());
  if (!confirmed) notes.unshift('태어난 날이 절기가 바뀌는 날이라, 태어난 시간에 따라 연주와 월주가 달라질 수 있어 두 기둥은 보류했어요.');

  // 오행·십신
  const order = R.EL_ORDER || ['목', '화', '토', '금', '수'];
  const elements = order.map(e => ({ el: e, word: EL_WORD[e], count: (f.counts || {})[e] || 0, pct: (f.pct || {})[e] || 0 }));
  const godCount = Object.fromEntries(GODS.map(g => [g, 0]));
  cols.filter(c => c.state === 'ok').forEach(c => { if (c.key !== 'day' && godCount[c.stemGod] != null) godCount[c.stemGod]++; if (godCount[c.branchGod] != null) godCount[c.branchGod]++; });
  const groups = GROUPS.map(([n, gs]) => ({ name: n, gods: gs.map(g => ({ god: g, count: godCount[g], meaning: GOD_SHORT[g] })), count: gs.reduce((a, g) => a + godCount[g], 0) }));
  const wordList = l => (l || []).map(e => EL_WORD[e] + '(' + e + ')').join('·');

  // 대운·세운
  const dw = (f.flows && f.flows.daewoon) || (f.r && f.r.daewoon) || null;
  const nowY = R.kstDay(libs.now).y;
  const daewoon = dw && dw.list ? dw.list.map(x => ({
    age: x.age, from: x.year, to: x.year + 9, gz: x.gapja, hanja: hz(x.gapja),
    stemGod: E.tenGod(ds, x.gapja.charAt(0)), branchGod: E.tenGod(ds, JI_MAIN[x.gapja.charAt(1)]),
    current: nowY >= x.year && nowY <= x.year + 9
  })) : [];
  const seun = [];
  for (let y = nowY - 2; y <= nowY + 7; y++) { const gz = R.yearGz(y); seun.push({ year: y, age: y - f.birthYear + 1, gz, hanja: hz(gz), stemGod: E.tenGod(ds, gz.charAt(0)), branchGod: E.tenGod(ds, JI_MAIN[gz.charAt(1)]), current: y === nowY }); }

  return {
    version: VERSION, confirmed, info, notes, cols, elements,
    strength: { support: f.support, drain: f.drain, word: STRENGTH[f.strength] || '' },
    most: wordList(f.most), few: wordList(f.few), missing: wordList(f.missing),
    groups, daewoon, dwDirection: dw ? (dw.forward ? '순행' : '역행') : '', dwStart: dw ? dw.startAge : null, seun, nowY
  };
}

export function mount(root, context = {}) {
  const params = context.params || {};
  const libs = { reading: globalThis.SajuReading, engine: globalThis.SajuEngine, now: params.now ? new Date(params.now) : undefined };
  const facts = context.facts || null;
  const route = ROUTES.includes(context.route) ? context.route : '/chart';
  const assetBase = typeof context.assetBase === 'string' ? context.assetBase : '/assets/';
  let openDw = -1, openSe = -1, alive = true;
  const emit = ev => { try { context.emit && context.emit(Object.assign({ module: MODULE_ID, version: VERSION, route }, ev)); } catch (e) { /* 무시 */ } };
  const go = r => { try { context.navigate && context.navigate(r); } catch (e) { emit({ type: 'module-error', message: 'navigate 실패' }); } };
  const box = el('div', 'cd-s03'); box.setAttribute('data-module', MODULE_ID); root.replaceChildren(box);

  function tabs() {
    const t = el('div', 'cd-views'); t.setAttribute('role', 'tablist');
    [['/chart', '만세력'], ['/chart/elements', '오행과 십신'], ['/chart/cycles', '대운·세운']].forEach(([r, s]) => {
      const b = el('button', 'cd-view', s); b.type = 'button'; b.setAttribute('role', 'tab'); b.dataset.go = r; b.setAttribute('aria-selected', String(route === r));
      b.onclick = () => { if (route !== r) go(r); }; t.append(b);
    });
    return t;
  }
  function needProfile(msg) {
    const w = el('section', 'cd-card cd-empty');
    w.append(el('h2', '', '내 사주 정보가 필요해요'), el('p', '', msg || '태어난 날과 시간을 넣으면 생년월일 지도와 운의 흐름을 확인할 수 있어요.'));
    const b = el('button', 'cd-main', '사주 정보 넣으러 가기'); b.type = 'button'; b.dataset.go = PROFILE_ROUTE; b.onclick = () => go(PROFILE_ROUTE);
    w.append(b); return w;
  }

  function birthCorrection(f) {
    const w = el('section', 'cd-card cd-correction'); w.dataset.block = 'birth-correction';
    w.append(el('h2', '', '태어난 지역의 시각 보정'));
    if (f.timeUnknown) w.append(el('p', '', '태어난 시간을 몰라 시각 보정은 하지 않았어요. 시간으로 계산하는 시주는 비워 두었어요.'));
    else if (f.placeFound && f.inputTime && f.adjTime) {
      w.append(el('p', 'cd-correction-times', '입력 시각 ' + f.inputTime + ' → 계산 시각 ' + f.adjTime), el('p', '', f.corrNote || '태어난 곳마다 해 뜨는 시간이 달라 이를 반영해 계산했어요.'));
    } else w.append(el('p', '', f.corrNote || '출생지 경도 보정은 하지 않았어요.'));
    return w;
  }
  function chartView(d) {
    const who = libs.reading.politeName(facts.name);
    const h = el('header', 'cd-head'); const hw = el('div'); hw.append(el('p', 'cd-kicker', '만세력'), el('h1', '', who + '의 명식(생년월일 지도)')); h.append(hw);
    box.append(h);
    const info = el('section', 'cd-card'); info.dataset.block = 'info';
    const dl = el('dl', 'cd-info'); d.info.forEach(([k, v]) => { dl.append(el('dt', '', k), el('dd', '', v)); }); info.append(dl); box.append(info);
    const t = el('section', 'cd-card'); t.dataset.block = 'table'; t.append(el('h2', '', '네 기둥(해·달·날·시간)'),el('p','cd-sub','천간은 위쪽 글자, 지지는 아래쪽 글자예요. 십성은 나를 기준으로 본 글자 사이의 관계, 지장간은 아래쪽 글자 안의 숨은 기운이에요.'));
    const grid = el('div', 'cd-table'); grid.setAttribute('role', 'table'); grid.setAttribute('aria-label', '사주 네 기둥 표');
    const rowNames = ['', '천간 십성', '천간', '지지', '지지 십성', '지장간'];
    const rowHead = el('div', 'cd-row cd-row-head'); rowHead.setAttribute('role', 'row');
    rowHead.append(el('span', 'cd-cell cd-rn', ''));
    d.cols.forEach(c => { const x = el('span', 'cd-cell cd-ch-head', c.label); x.setAttribute('role', 'columnheader'); rowHead.append(x); });
    grid.append(rowHead);
    for (let ri = 1; ri < rowNames.length; ri++) {
      const row = el('div', 'cd-row'); row.setAttribute('role', 'row');
      const rh = el('span', 'cd-cell cd-rn', rowNames[ri]); rh.setAttribute('role', 'rowheader'); row.append(rh);
      d.cols.forEach(c => {
        const cell = el('span', 'cd-cell'); cell.setAttribute('role', 'cell'); cell.dataset.col = c.key; cell.dataset.row = String(ri);
        if (c.state !== 'ok') { cell.textContent = ri === 2 || ri === 3 ? (c.state === 'unknown' ? '미상' : '보류') : '—'; cell.classList.add('cd-off'); }
        else if (ri === 1) cell.textContent = c.stemGod;
        else if (ri === 2) { const b = el('b', 'cd-big', c.stemHanja); b.style.color = EL_COLOR[c.stemEl]; cell.append(b, el('small', '', c.stem + ' · ' + EL_WORD[c.stemEl])); }
        else if (ri === 3) { const b = el('b', 'cd-big', c.branchHanja); b.style.color = EL_COLOR[c.branchEl]; cell.append(b, el('small', '', c.branch + ' · ' + EL_WORD[c.branchEl])); }
        else if (ri === 4) cell.textContent = c.branchGod;
        else cell.textContent = c.hidden.map(x => x.stem).join(' ');
        row.append(cell);
      });
      grid.append(row);
    }
    t.append(grid, el('p', 'cd-sub', '지장간은 땅 글자 속에 숨은 하늘 글자예요(널리 쓰는 기준표).'));
    box.append(t);
    d.notes.filter(n => n !== facts.corrNote).forEach(n => box.append(el('p', 'cd-note', n)));
    const more = el('section', 'cd-card'); more.append(el('h2', '', '이어서 보기'));
    [['/chart/elements', '오행과 십신 보기', 'cd-main'], ['/chart/cycles', '대운·세운 보기', 'cd-main cd-sub-btn'], ['/saju/traditional', '정통사주 풀이 보기', 'cd-main cd-sub-btn']].forEach(([r, x, c]) => { const b = el('button', c, x); b.type = 'button'; b.dataset.go = r; b.onclick = () => go(r); more.append(b); });
    box.append(more);
  }

  function elementsView(d) {
    const h = el('header', 'cd-head'); const hw = el('div'); hw.append(el('p', 'cd-kicker', '만세력'), el('h1', '', '오행과 십신')); h.append(hw);
    box.append(h);
    const e = el('section', 'cd-card'); e.dataset.block = 'elements'; e.append(el('h2', '', '다섯 기운(오행)'));
    const five = el('div', 'cd-five');
    d.elements.forEach(x => { const r = el('div', 'cd-el'); r.dataset.el = x.el; const track = el('span', 'cd-track'); const bar = el('i'); bar.style.width = x.pct + '%'; bar.style.background = EL_COLOR[x.el]; track.append(bar); r.append(el('b', '', x.word + '(' + x.el + ')'), track, el('em', '', x.count + '개 · ' + x.pct + '%')); five.append(r); });
    e.append(five);
    [['많은 기운', d.most], ['적은 기운', d.few], ['없는 기운', d.missing || '없음']].forEach(([k, v]) => e.append(el('p', 'cd-line', k + ': ' + v)));
    box.append(e);
    const s = el('section', 'cd-card'); s.dataset.block = 'strength'; s.append(el('h2', '', '나를 나타내는 글자의 힘(일간)'));
    s.append(el('p', '', '나를 받쳐 주는 글자 ' + d.strength.support + '개, 밖으로 쓰는 글자 ' + d.strength.drain + '개예요. ' + d.strength.word + '으로 읽어요.'));
    s.append(el('p', 'cd-sub', '힘을 재는 방법은 곳마다 달라, 글자 수로만 쉽게 보여 드려요.'));
    box.append(s);
    const g = el('section', 'cd-card'); g.dataset.block = 'gods'; g.append(el('h2', '', '십신 분포'));
    d.groups.forEach(gr => {
      const w = el('div', 'cd-group'); w.dataset.group = gr.name;
      w.append(el('h3', '', gr.name + ' ' + gr.count + '개'));
      gr.gods.forEach(x => { const r = el('p', 'cd-god-row'); r.dataset.god = x.god; r.append(el('b', '', x.god + ' ' + x.count), el('span', '', ' · ' + x.meaning)); w.append(r); });
      g.append(w);
    });
    g.append(el('p', 'cd-sub', '일간을 뺀 천간 3개와 지지 4개(시간 모름이면 그만큼 적게)로 세었어요. 지장간은 세지 않았어요.'));
    box.append(g);
  }

  function cyclesView(d) {
    const h = el('header', 'cd-head'); const hw = el('div'); hw.append(el('p', 'cd-kicker', '만세력'), el('h1', '', '대운과 세운')); h.append(hw);
    box.append(h);
    const dw = el('section', 'cd-card'); dw.dataset.block = 'daewoon'; dw.append(el('h2', '', '대운(10년 흐름)'));
    if (!d.daewoon.length) dw.append(el('p', '', '대운을 확인하지 못했어요.'));
    else {
      dw.append(el('p', 'cd-sub', d.dwDirection + ' · 태어난 해부터 약 ' + d.dwStart + '년 뒤 첫 대운이 시작해 10년 단위로 바뀌어요. 명리 계산의 참고 나이이며 생일 기준 만 나이가 아니에요.'));
      const list = el('div', 'cd-cycle');
      d.daewoon.forEach((x, i) => { const b = el('button', 'cd-cy' + (x.current ? ' cd-now' : ''), null); b.type = 'button'; b.dataset.dw = String(i); b.setAttribute('aria-expanded', String(openDw === i)); b.append(el('b', '', x.gz + ' ' + x.hanja), el('span', '', '출생 약 ' + x.age + '년 뒤 · ' + x.from + '~' + x.to + '년'), el('em', '', x.current ? '지금 대운' : x.stemGod)); b.onclick = () => { openDw = openDw === i ? -1 : i; render(); }; list.append(b); });
      dw.append(list);
      if (openDw >= 0) { const x = d.daewoon[openDw]; dw.append(el('p', 'cd-detail', x.from + '~' + x.to + '년 ' + x.gz + ' 대운이에요. 하늘 글자는 ' + x.stemGod + '(' + GOD_SHORT[x.stemGod] + '), 땅 글자는 ' + x.branchGod + '(' + GOD_SHORT[x.branchGod] + ')의 흐름을 가져와요.')); }
    }
    box.append(dw);
    const se = el('section', 'cd-card'); se.dataset.block = 'seun'; se.append(el('h2', '', '세운(해마다의 흐름)'),el('p','cd-sub','세운의 나이는 전통 세는나이(해당 연도 − 태어난 해 + 1)로 표시해요. 만 나이와 다를 수 있어요.'));
    const list = el('div', 'cd-cycle');
    d.seun.forEach((x, i) => { const b = el('button', 'cd-cy' + (x.current ? ' cd-now' : ''), null); b.type = 'button'; b.dataset.se = String(x.year); b.setAttribute('aria-expanded', String(openSe === i)); b.append(el('b', '', x.year + ' ' + x.gz), el('span', '', x.hanja + ' · 세는나이 ' + x.age + '세'), el('em', '', x.current ? '올해' : x.stemGod)); b.onclick = () => { openSe = openSe === i ? -1 : i; render(); }; list.append(b); });
    se.append(list);
    if (openSe >= 0) { const x = d.seun[openSe]; se.append(el('p', 'cd-detail', x.year + '년 ' + x.gz + '(' + x.hanja + ')년은 하늘 글자가 ' + x.stemGod + '(' + GOD_SHORT[x.stemGod] + '), 땅 글자가 ' + x.branchGod + '(' + GOD_SHORT[x.branchGod] + ')인 해예요.')); }
    box.append(se);
    const more = el('section', 'cd-card');
    [['/saju/months', '2027년 열두 달 흐름 보기', 'cd-main'], ['/saju/year', '2027년 신년운세 보기', 'cd-main cd-sub-btn']].forEach(([r, x, c]) => { const b = el('button', c, x); b.type = 'button'; b.dataset.go = r; b.onclick = () => go(r); more.append(b); });
    box.append(more);
  }

  function render() {
    if (!alive) return;
    box.replaceChildren(tabs(),el('p','cd-price-note','무료 만세력 · 결제 없이 이용할 수 있어요.'));
    if (!libs.reading || !libs.engine) { box.append(needProfile('만세력 준비가 아직 안 됐어요. 잠시 뒤 다시 열어 주세요.')); emit({ type: 'module-error', message: '공통 엔진 없음' }); return; }
    if (!facts || !facts.dayStem) { box.append(needProfile()); return; }
    let d;
    try { d = buildChart(facts, libs); } catch (e) { box.append(el('p', 'cd-note', '만세력을 펼치는 중에 문제가 생겼어요. 잠시 뒤 다시 열어 주세요.')); emit({ type: 'module-error', message: String(e && e.message || e) }); return; }
    box.append(birthCorrection(facts));
    if (route === '/chart/elements') elementsView(d); else if (route === '/chart/cycles') cyclesView(d); else chartView(d);
    box.append(el('p', 'cd-foot', '만세력은 태어난 날짜·시간과 절기 시각을 바탕으로 계산하며, 가능한 경우 위 안내대로 시각을 보정해요. 풀이는 참고용이에요.'));
    emit({ type: 'result-ready', confirmed: d.confirmed });
  }
  emit({ type: 'module-ready' });
  render();
  return () => { alive = false; root.replaceChildren(); };
}
