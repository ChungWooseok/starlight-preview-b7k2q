/* 만세력 계산 (2026-12-24 우석님 지시: 가입한 손님에게 만세력을 공개). 네 기둥·대운은 saju-engine.js 가 내고,
   여기서는 표로 정해진 항목(지장간·12운성·12신살·공망·합충)과 해·달의 간지만 붙인다. 화면은 manse.js */
(function (g) {
  'use strict';
  var CAN = '갑을병정무기경신임계', JI = '자축인묘진사오미신유술해';
  var HAN = { 갑: '甲', 을: '乙', 병: '丙', 정: '丁', 무: '戊', 기: '己', 경: '庚', 임: '壬', 계: '癸' }, HJ = { 자: '子', 축: '丑', 인: '寅', 묘: '卯', 진: '辰', 사: '巳', 오: '午', 미: '未', 신: '申', 유: '酉', 술: '戌', 해: '亥' };
  var EC = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'], EJ = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  /* 지지의 본기(십성 기준) */
  var MAIN = { 자: '계', 축: '기', 인: '갑', 묘: '을', 진: '무', 사: '병', 오: '정', 미: '기', 신: '경', 유: '신', 술: '무', 해: '임' };
  var HIDE = { 자: '임계', 축: '계신기', 인: '무병갑', 묘: '갑을', 진: '을계무', 사: '무경병', 오: '병기정', 미: '정을기', 신: '무임경', 유: '경신', 술: '신정무', 해: '무갑임' };
  var STAGE = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'], BORN = { 갑: '해', 을: '오', 병: '인', 정: '유', 무: '인', 기: '유', 경: '사', 신: '자', 임: '신', 계: '묘' };
  var SAL = ['겁살', '재살', '천살', '지살', '연살', '월살', '망신살', '장성살', '반안살', '역마살', '육해살', '화개살'];
  var ORDER = ['목', '화', '토', '금', '수'], KIN = ['비겁', '식상', '재성', '관성', '인성'];
  var mod = function (n, m) { return ((n % m) + m) % m; };
  var ci = function (c) { return CAN.indexOf(c); }, ji = function (c) { return JI.indexOf(c); };
  var index = function (gz) { for (var i = 0; i < 60; i++) if (i % 10 === ci(gz[0]) && i % 12 === ji(gz[1])) return i; return -1; };
  var gz = function (i) { i = mod(i, 60); return CAN[i % 10] + JI[i % 12]; };
  function stage(day, branch) { var s = ji(BORN[day]), up = ci(day) % 2 === 0; return STAGE[mod(up ? ji(branch) - s : s - ji(branch), 12)]; }
  function sal(yearBranch, branch) { var start = [5, 2, 11, 8][ji(yearBranch) % 4]; return SAL[mod(ji(branch) - start, 12)]; }
  function empty(dayGz) { var s = index(dayGz) - ci(dayGz[0]); return [JI[mod(s + 10, 12)], JI[mod(s + 11, 12)]]; }
  function yearGz(y) { return gz(y - 1984); }
  /* 달의 간지: 2월=인월 … 12월=자월, 1월은 앞 해의 축월 */
  function monthGz(y, m) { if (m === 1) { y--; m = 13; } return CAN[mod(mod(y - 1984, 5) * 2 + 2 + m - 2, 10)] + JI[mod(m, 12)]; }
  var pair = function (list) { return function (a, b) { return list.split(' ').some(function (p) { return p === a + b || p === b + a; }); }; };
  var RULES = {
    stem: [['합', pair('갑기 을경 병신 정임 무계')], ['충', pair('갑경 을신 병임 정계')]],
    branch: [['육합', pair('자축 인해 묘술 진유 사신 오미')], ['충', pair('자오 축미 인신 묘유 진술 사해')], ['반합', pair('인오 오술 사유 유축 신자 자진 해묘 묘미')], ['반방합', pair('인묘 묘진 사오 오미 신유 유술 해자 자축')],
      ['형', pair('인사 사신 인신 축술 술미 축미 자묘 진진 오오 유유 해해')], ['원진', pair('자미 축오 인유 묘신 진해 사술')]]
  };
  var TRI = [['인오술', '삼합'], ['사유축', '삼합'], ['신자진', '삼합'], ['해묘미', '삼합'], ['인묘진', '방합'], ['사오미', '방합'], ['신유술', '방합'], ['해자축', '방합']];
  function relations(rows) {
    var out = [], have = rows.map(function (r) { return r.gz[1]; });
    var full = TRI.filter(function (t) { return t[0].split('').every(function (c) { return have.indexOf(c) >= 0; }); });
    full.forEach(function (t) { out.push({ kind: t[1], name: t[0] + ' ' + t[1], at: rows.filter(function (r) { return t[0].indexOf(r.gz[1]) >= 0; }).map(function (r) { return r.ko + '지'; }) }); });
    for (var a = 0; a < rows.length; a++) for (var b = a + 1; b < rows.length; b++) [['stem', 0, '간'], ['branch', 1, '지']].forEach(function (t) {
      var x = rows[a].gz[t[1]], y = rows[b].gz[t[1]];
      RULES[t[0]].forEach(function (r) {
        if (!r[1](x, y)) return;
        /* 세 글자가 다 모였으면 두 글자짜리는 다시 적지 않는다 */
        if ((r[0] === '반합' && full.some(function (f) { return f[1] === '삼합' && f[0].indexOf(x) >= 0 && f[0].indexOf(y) >= 0; })) || (r[0] === '반방합' && (full.some(function (f) { return f[1] === '방합' && f[0].indexOf(x) >= 0 && f[0].indexOf(y) >= 0; }) || RULES.branch[0][1](x, y)))) return;
        out.push({ kind: r[0], name: x + y + ' ' + r[0], at: [rows[a].ko + t[2], rows[b].ko + t[2]] });
      });
    });
    return out;
  }
  function build(birth, now) {
    var E = g.SajuEngine, r = g.SajuPlaces.compute(E, { calendarType: birth.cal, isLeapMonth: !!birth.leap, year: birth.y, month: birth.m, day: birth.d, birthTime: birth.time || '', isTimeUnknown: !birth.time, sex: birth.sex }, birth.place);
    if (!r.ok) return r;
    var day = r.pillars.day[0], voids = empty(r.pillars.day), Y = now.getFullYear(), M = now.getMonth() + 1;
    var god = function (c) { return E.tenGod(day, c); };
    var cell = function (p) { return { gz: p, top: god(p[0]), low: god(MAIN[p[1]]), stage: stage(day, p[1]) }; };
    var rows = [['year', '년', '초년'], ['month', '월', '청년'], ['day', '일', '장년'], ['hour', '시', '말년']].filter(function (k) { return r.pillars[k[0]]; }).map(function (k) {
      var p = r.pillars[k[0]], c = cell(p); c.key = k[0]; c.ko = k[1]; c.age = k[2]; if (k[0] === 'day') c.top = '나';
      c.hide = HIDE[p[1]]; c.sal = r.pillars.year ? sal(r.pillars.year[1], p[1]) : ''; c.empty = k[0] !== 'day' && voids.indexOf(p[1]) >= 0; return c;
    });
    var me = ORDER.indexOf(EC[ci(day)]), total = rows.length * 2, count = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
    rows.forEach(function (c) { count[EC[ci(c.gz[0])]]++; count[EJ[ji(c.gz[1])]]++; });
    var elems = ORDER.map(function (e, i) { var p = count[e] / total * 100; return { e: e, n: count[e], pct: Math.round(p * 10) / 10, kin: KIN[mod(i - me, 5)], level: !p ? '없음' : p < 20 ? '적음' : p <= 35 ? '알맞음' : '많음' }; });
    var dae = (r.daewoon.list || []).map(function (d) { var c = cell(d.gapja); c.head = d.age + '세'; c.year = d.year; c.on = Y >= d.year && Y < d.year + 10; return c; });
    var se = [], wol = [], i, c;
    for (i = Y - 2; i <= Y + 7; i++) { c = cell(yearGz(i)); c.head = String(i); c.on = i === Y; se.push(c); }
    for (i = 1; i <= 12; i++) { c = cell(monthGz(Y, i)); c.head = i + '월'; c.on = i === M; wol.push(c); }
    return { ok: true, base: r, rows: rows, elems: elems, relations: relations(rows), voids: voids, dae: dae, se: se, wol: wol, year: Y, day: day, dayElem: ORDER[me] };
  }
  g.SajuManse = { build: build, stage: stage, sal: sal, empty: empty, yearGz: yearGz, monthGz: monthGz, relations: relations,
    hanja: function (c, stem) { return stem ? (c === '신' ? '辛' : HAN[c]) : HJ[c]; }, elem: function (c, stem) { return stem ? EC[ci(c)] : EJ[ji(c)]; } };
})(typeof window !== 'undefined' ? window : this);
