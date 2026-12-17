/* 사주도사 — 브라우저 사주 계산 엔진 (서버 없음)
   승인된 RC6 파이썬 엔진(sajubosal-platform-v1.3-dev / rc4/saju_engine.py)의 계산 규칙을
   그대로 옮긴 이식판입니다. 규칙 요약:
     · 일주  : 1984-01-31(갑자일) 기준 60갑자 순환
     · 연주  : 입춘 절입 시각 기준으로 해가 바뀜
     · 월주  : 12절(입춘·경칩·청명…) 절입 시각 기준, 연간(年干)으로 월간 시작
     · 시주  : 자정 기준(23:00~00:59 = 자시), 일간(日干)으로 시간 시작
   달력(음양력)과 절입시각은 js/saju-data.js 의 표를 씁니다. 외부 통신 없음.
   표 범위를 벗어나면 계산하지 않고 이유를 돌려줍니다(지어내지 않음). */
(function (global) {
  'use strict';

  var D = global.SB_CAL;
  var CAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var JI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var TERM_ORDER = D.TERM_ORDER;

  // 12절 → 월지, 월순서(1=인월 … 12=축월)
  var JEOL_TO_MONTH = { '입춘': ['인', 1], '경칩': ['묘', 2], '청명': ['진', 3], '입하': ['사', 4],
    '망종': ['오', 5], '소서': ['미', 6], '입추': ['신', 7], '백로': ['유', 8],
    '한로': ['술', 9], '입동': ['해', 10], '대설': ['자', 11], '소한': ['축', 12] };
  var Y_STEM_TO_IN = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 };
  var D_STEM_TO_JA = { 0: 0, 5: 0, 1: 2, 6: 2, 2: 4, 7: 4, 3: 6, 8: 6, 4: 8, 9: 8 };
  var ELEM = { '갑': '목', '을': '목', '병': '화', '정': '화', '무': '토', '기': '토', '경': '금', '신': '금', '임': '수', '계': '수',
    '자': '수', '축': '토', '인': '목', '묘': '목', '진': '토', '사': '화', '오': '화', '미': '토', '유': '금', '해': '수', '술': '토', '신2': '' };
  // 지지의 본기(정기) 천간
  var JI_MAIN = { '자': '계', '축': '기', '인': '갑', '묘': '을', '진': '무', '사': '병', '오': '정', '미': '기', '신': '경', '유': '신', '술': '무', '해': '임' };

  var DAY_MS = 86400000;
  var BASE_GAPJA = Date.UTC(1984, 0, 31);      // 갑자일

  /* ---------- 표 파싱 ---------- */
  var TERM_ROWS = D.TERMS.split('|').map(function (s) { return s.split(',').map(function (x) { return parseInt(x, 36); }); });
  var LUNAR_RAW = D.LUNAR.split(',').map(function (x) { return parseInt(x, 36); });

  function termRow(year) {
    var i = year - D.Y0;
    return (i >= 0 && i < TERM_ROWS.length) ? TERM_ROWS[i] : null;
  }
  // 그 해 24절기 (KST 벽시계를 UTC 필드에 담아 계산: 시간대 영향 없음)
  function termsOfYear(year) {
    var row = termRow(year); if (!row) return null;
    var base = Date.UTC(year, 0, 1), out = [];
    for (var i = 0; i < TERM_ORDER.length; i++) out.push({ name: TERM_ORDER[i], ts: base + row[i] * 60000 });
    return out;
  }
  function jeolOfYear(year) {   // 12절만 시간순으로
    var all = termsOfYear(year); if (!all) return [];
    return all.filter(function (t) { return !!JEOL_TO_MONTH[t.name]; });
  }

  function lunarYearInfo(year) {
    var i = year - D.Y0;
    if (i < 0 || i >= LUNAR_RAW.length) return null;
    var v = LUNAR_RAW[i];
    var leap = (v >> 12) & 0xF, leapBig = (v >> 16) & 1, total = (v >> 17) & 0x1FF;
    var months = [];
    for (var m = 1; m <= 12; m++) {
      var big = ((v >> (12 - m)) & 1) === 1;
      months.push({ m: m, leap: false, days: big ? 30 : 29 });
      if (leap === m) months.push({ m: m, leap: true, days: leapBig ? 30 : 29 });
    }
    return { leap: leap, leapBig: leapBig, total: total, months: months };
  }
  var CUM = (function () {   // 연초까지 누적 일수
    var c = [0], sum = 0;
    for (var y = D.Y0; y <= D.Y1; y++) { sum += lunarYearInfo(y).total; c.push(sum); }
    return c;
  })();

  // 음력 1900-01-01 = 양력 1900-01-31 (한국천문연구원 표 기준)
  var LUNAR_ANCHOR = Date.UTC(1900, 0, 31);

  function daysBetweenUTC(a, b) { return Math.round((a - b) / DAY_MS); }

  function lunarToSolar(y, m, d, isLeap) {
    var info = lunarYearInfo(y); if (!info) return { ok: false, code: 'OUT_OF_RANGE' };
    var idx = -1;
    for (var i = 0; i < info.months.length; i++) {
      var mm = info.months[i];
      if (mm.m === m && mm.leap === !!isLeap) { idx = i; break; }
    }
    if (idx < 0) return { ok: false, code: !!isLeap ? 'NO_LEAP_MONTH' : 'NO_MONTH', info: info };
    var len = info.months[idx].days;
    if (d < 1 || d > len) return { ok: false, code: 'DAY_OVER_MONTH', monthDays: len, info: info };
    var before = CUM[y - D.Y0];
    for (var k = 0; k < idx; k++) before += info.months[k].days;
    var solar = new Date(LUNAR_ANCHOR + (before + d - 1) * DAY_MS);
    return { ok: true, y: solar.getUTCFullYear(), m: solar.getUTCMonth() + 1, d: solar.getUTCDate(), monthDays: len };
  }

  function solarToLunar(y, m, d) {
    var diff = daysBetweenUTC(Date.UTC(y, m - 1, d), LUNAR_ANCHOR);
    if (diff < 0) return null;
    var ly = D.Y0;
    while (ly <= D.Y1 && CUM[ly - D.Y0 + 1] <= diff) ly++;
    if (ly > D.Y1) return null;
    var rest = diff - CUM[ly - D.Y0];
    var info = lunarYearInfo(ly);
    for (var i = 0; i < info.months.length; i++) {
      var mm = info.months[i];
      if (rest < mm.days) return { y: ly, m: mm.m, d: rest + 1, leap: mm.leap, monthDays: mm.days, yearLeap: info.leap };
      rest -= mm.days;
    }
    return null;
  }

  /* ---------- 60갑자 ---------- */
  function gapjaFromIndex(i) { i = ((i % 60) + 60) % 60; return CAN[i % 10] + JI[i % 12]; }
  function dayGapja(y, m, d) { return gapjaFromIndex(daysBetweenUTC(Date.UTC(y, m - 1, d), BASE_GAPJA)); }

  /* ---------- 오행·십성 ---------- */
  var ELEM_ORDER = ['목', '화', '토', '금', '수'];
  var GENERATES = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };   // 내가 생하는
  var CONTROLS = { '목': '토', '화': '금', '토': '수', '금': '목', '수': '화' };    // 내가 극하는

  function tenGod(dayStem, other) {
    var di = CAN.indexOf(dayStem), oi = CAN.indexOf(other);
    if (di < 0 || oi < 0) return null;
    var de = ELEM[CAN[di]], oe = ELEM[CAN[oi]];
    var same = (di % 2) === (oi % 2);
    if (de === oe) return same ? '비견' : '겁재';
    if (GENERATES[de] === oe) return same ? '식신' : '상관';
    if (CONTROLS[de] === oe) return same ? '편재' : '정재';
    if (CONTROLS[oe] === de) return same ? '편관' : '정관';
    if (GENERATES[oe] === de) return same ? '편인' : '정인';
    return null;
  }
  function yinYang(ch) {
    var i = CAN.indexOf(ch); if (i >= 0) return i % 2 === 0 ? '양' : '음';
    var j = JI.indexOf(ch); return j % 2 === 0 ? '양' : '음';
  }

  /* ---------- 대운 ---------- */
  function daewoonOf(sajuYear, monthGz, birthTs, sex, jeolAll) {
    var yearStemIdx = ((sajuYear - 1984) % 10 + 10) % 10;
    var yearYang = yearStemIdx % 2 === 0;
    var male = sex === '남성' || sex === 'male' || sex === 'M';
    var female = sex === '여성' || sex === 'female' || sex === 'F';
    // 성별을 고르지 않아도 사주 원국·오행은 그대로 계산한다. 순행·역행만 성별에 기대므로
    // 성별이 없으면 대운을 내지 않고 안내만 돌려준다.
    if (!male && !female) {
      return { direction: null, unknownSex: true, forward: null, list: [],
        note: '성별을 고르면 큰 운이 어느 쪽으로 흐르는지(순행·역행)도 함께 볼 수 있어요.' };
    }
    var forward = yearYang === male;   // 양남·음녀 순행
    var target = null;
    for (var i = 0; i < jeolAll.length; i++) {
      var t = jeolAll[i];
      if (forward) { if (t.ts > birthTs) { target = t; break; } }
      else { if (t.ts <= birthTs) target = t; }
    }
    if (!target) return { direction: forward ? '순행' : '역행', forward: forward, unclear: true, list: [] };
    var days = Math.abs(target.ts - birthTs) / DAY_MS;
    var start = Math.max(1, Math.round(days / 3));   // 3일 = 1년(관례), 반올림
    var mIdx = 0;
    var mi = monthGz ? CAN.indexOf(monthGz.charAt(0)) : -1, mj = monthGz ? JI.indexOf(monthGz.charAt(1)) : -1;
    // 월주를 60갑자 인덱스로
    for (var k = 0; k < 60; k++) if (k % 10 === mi && k % 12 === mj) { mIdx = k; break; }
    var list = [];
    var birthYear = new Date(birthTs).getUTCFullYear();
    if (monthGz) {
      for (var n = 1; n <= 8; n++) {
        var gz = gapjaFromIndex(forward ? mIdx + n : mIdx - n);
        list.push({ age: start + (n - 1) * 10, year: birthYear + start + (n - 1) * 10, gapja: gz });
      }
    }
    return { direction: forward ? '순행' : '역행', forward: forward, daysToTerm: Math.round(days * 10) / 10,
      startAge: start, termName: target.name, list: list };
  }

  function seunOf(baseYear, count) {
    var out = [];
    for (var i = 0; i < count; i++) {
      var y = baseYear + i;
      out.push({ year: y, gapja: gapjaFromIndex((y - 1984) % 60) });
    }
    return out;
  }

  /* ---------- 계산 ---------- */
  function fail(code, extra) {
    var r = { ok: false, code: code, message: MSG[code] || '계산할 수 없어요.' };
    if (extra) for (var k in extra) r[k] = extra[k];
    return r;
  }
  var MSG = {
    OUT_OF_RANGE: '달력 표에 없는 날짜예요. 1900년부터 2050년 사이 날짜만 계산할 수 있어요.',
    NO_LEAP_MONTH: '그해에는 그 달에 윤달이 없어요. 윤달 표시를 풀고 다시 넣어 주세요.',
    NO_MONTH: '음력에서 그 달을 찾을 수 없어요. 달을 확인해 주세요.',
    DAY_OVER_MONTH: '그 달은 일수가 모자라요. 음력은 29일이나 30일까지 있어요.',
    BAD_DATE: '없는 날짜예요. 연·월·일을 다시 확인해 주세요.',
    BAD_TIME: '시간을 00:00~23:59 사이로 넣어 주세요.',
    BAD_INPUT: '입력한 내용을 알아볼 수 없어요.'
  };

  function compute(input) {
    if (!input || typeof input !== 'object') return fail('BAD_INPUT');
    var cal = input.calendarType === 'lunar' ? 'lunar' : 'solar';
    var y = Number(input.year), m = Number(input.month), d = Number(input.day);
    if (!(y >= 1 && y <= 9999) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return fail('BAD_INPUT');
    var noTime = !!input.isTimeUnknown || !input.birthTime;
    var hh = 0, mm = 0;
    if (!noTime) {
      var mt = /^(\d{2}):(\d{2})$/.exec(String(input.birthTime));
      if (!mt) return fail('BAD_TIME');
      hh = +mt[1]; mm = +mt[2];
      if (hh > 23 || mm > 59) return fail('BAD_TIME');
    }

    var solar;
    if (cal === 'lunar') {
      var conv = lunarToSolar(y, m, d, !!input.isLeapMonth);
      if (!conv.ok) return fail(conv.code, { monthDays: conv.monthDays });
      solar = { y: conv.y, m: conv.m, d: conv.d };
    } else {
      var probe = new Date(Date.UTC(y, m - 1, d));
      if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return fail('BAD_DATE');
      solar = { y: y, m: m, d: d };
    }

    var terms = termsOfYear(solar.y), prevTerms = termsOfYear(solar.y - 1);
    if (!terms || !prevTerms) return fail('OUT_OF_RANGE');
    var jeol = jeolOfYear(solar.y), jeolPrev = jeolOfYear(solar.y - 1);
    var ipchun = null;
    for (var i = 0; i < terms.length; i++) if (terms[i].name === '입춘') ipchun = terms[i];
    if (!ipchun) return fail('OUT_OF_RANGE');

    var birthTs = Date.UTC(solar.y, solar.m - 1, solar.d, hh, mm);

    // 적용 절입: 전년 12절 + 올해 12절 시간순에서 그 시각 이전 마지막 절기
    var allJeol = jeolPrev.concat(jeol).filter(function (t, idx, arr) { return arr.indexOf(t) === idx; });
    allJeol.sort(function (a, b) { return a.ts - b.ts; });
    var active = null;
    for (var j = 0; j < allJeol.length; j++) if (allJeol[j].ts <= birthTs) active = allJeol[j];

    // 어떤 시각의 연주·월주 (승인 엔진과 같은 규칙)
    function analyze(ts) {
      var sy = ts < ipchun.ts ? solar.y - 1 : solar.y;
      var act = null;
      for (var q = 0; q < allJeol.length; q++) if (allJeol[q].ts <= ts) act = allJeol[q];
      var br, or;
      if (!act) { br = '자'; or = 11; } else { var t2 = JEOL_TO_MONTH[act.name]; br = t2[0]; or = t2[1]; }
      var ys = ((sy - 1984) % 10 + 10) % 10;
      return { sajuYear: sy, year: gapjaFromIndex(((sy - 1984) % 60 + 60) % 60), month: CAN[(Y_STEM_TO_IN[ys] + (or - 1)) % 10] + br, active: act };
    }
    var core = analyze(birthTs);
    var sajuYear = core.sajuYear;
    var yearGz = core.year;
    var monthGz = core.month;

    // 출생시간 미상 + 절입 당일 → 연주·월주가 바뀔 수 있음 (승인 엔진 build_time_unknown_jeol_boundary_info)
    var boundary = null;
    if (noTime) {
      var dayStart = Date.UTC(solar.y, solar.m - 1, solar.d);
      var sameDay = jeol.filter(function (t) { return t.ts >= dayStart && t.ts < dayStart + DAY_MS; });
      if (sameDay.length) {
        var cands = [], yUnc = false, mUnc = false;
        for (var s = 0; s < sameDay.length; s++) {
          var tm = sameDay[s];
          if (new Date(tm.ts).getUTCHours() === 0 && new Date(tm.ts).getUTCMinutes() === 0) continue;
          var A = analyze(dayStart), B = analyze(tm.ts);
          if (A.year !== B.year) yUnc = true;
          if (A.month !== B.month) mUnc = true;
          cands.push({ name: tm.name, kst: isoLocal(tm.ts), before: { year: A.year, month: A.month }, after: { year: B.year, month: B.month } });
        }
        boundary = { isBoundaryDay: true, uncertain: cands.length > 0, yearUncertain: yUnc, monthUncertain: mUnc, candidates: cands };
        if (boundary.uncertain) {
          if (yUnc) yearGz = null;
          if (mUnc) monthGz = null;
        }
      }
    }

    var dayGz = dayGapja(solar.y, solar.m, solar.d);
    var hourGz = null, hourBranch = null, jasiA = null;
    if (!noTime) {
      var mins = hh * 60 + mm;
      var bIdx = Math.floor((((mins - 23 * 60) % 1440) + 1440) % 1440 / 120);
      hourBranch = JI[bIdx];
      hourGz = CAN[(D_STEM_TO_JA[CAN.indexOf(dayGz.charAt(0))] + bIdx) % 10] + JI[bIdx];
      // 23시 이후는 다음날 일간으로 보는 규칙(A)도 함께 계산 (참고용)
      var dayStemForA = CAN.indexOf(dayGz.charAt(0));
      if (hh === 23) { var next = new Date(Date.UTC(solar.y, solar.m - 1, solar.d) + DAY_MS); dayStemForA = CAN.indexOf(dayGapja(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate()).charAt(0)); }
      jasiA = CAN[(D_STEM_TO_JA[dayStemForA] + bIdx) % 10] + JI[bIdx];
    }

    var pillars = { year: yearGz, month: monthGz, day: dayGz, hour: hourGz };

    // 오행 분포 (글자 기준: 천간 4 + 지지 4)
    var counts = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
    var chars = [yearGz || '?', monthGz || '?', dayGz];
    if (hourGz) chars.push(hourGz);
    chars.forEach(function (gz) {
      if (gz === '?') return;
      counts[ELEM[gz.charAt(0)]]++; counts[ELEM[gz.charAt(1)]]++;
    });
    var total = chars.filter(function (c) { return c !== '?'; }).length * 2;
    var pct = {}; ELEM_ORDER.forEach(function (e) { pct[e] = total ? Math.round(counts[e] / total * 100) : 0; });

    // 십성 (일간 기준)
    var dayStem = dayGz.charAt(0);
    var ten = {};
    [['year', yearGz], ['month', monthGz], ['day', dayGz], ['hour', hourGz]].forEach(function (p) {
      if (!p[1]) { ten[p[0]] = null; return; }
      ten[p[0]] = {
        stem: p[1].charAt(0), stemGod: p[0] === 'day' ? '일간' : tenGod(dayStem, p[1].charAt(0)),
        branch: p[1].charAt(1), branchGod: tenGod(dayStem, JI_MAIN[p[1].charAt(1)]),
        undecided: p[1] === null
      };
    });

    var dw = daewoonOf(sajuYear, monthGz, birthTs, input.sex, allJeol);
    if (!monthGz) dw.note = (dw.note ? dw.note + ' ' : '') + '월주가 확정되지 않아 대운 간지는 시간을 확인한 뒤에 낼 수 있어요.';
    var lunarInfo = solarToLunar(solar.y, solar.m, solar.d);

    // 경계 안내
    var notes = [];
    if (boundary && boundary.uncertain) {
      notes.push({ kind: 'hold', text: '태어난 날이 절입일이라, 시간을 모르면 연주·월주가 바뀔 수 있어요. 절입 전과 후 두 가지를 함께 적었어요.' });
    } else if (!noTime) {
      for (var b = 0; b < jeol.length; b++) {
        var jt = jeol[b];
        if (Math.floor(jt.ts / DAY_MS) === Math.floor(birthTs / DAY_MS) && Math.abs(jt.ts - birthTs) <= 60000)
          notes.push({ kind: 'warn', text: jt.name + ' 절입 시각과 1분 이내로 가까워요. 1분 차이로 기둥이 바뀔 수 있어요.' });
      }
    }
    if (cal === 'lunar' && lunarInfo && lunarInfo.yearLeap && !input.isLeapMonth && lunarInfo.leap) {
      if (!(y === lunarInfo.y && m === lunarInfo.m && d === lunarInfo.d)) { /* noop */ }
    }

    return {
      ok: true,
      version: '1.4-js (RC6 규칙 이식)',
      solar: pad4(solar.y) + '-' + p2(solar.m) + '-' + p2(solar.d),
      lunar: lunarInfo ? { date: pad4(lunarInfo.y) + '-' + p2(lunarInfo.m) + '-' + p2(lunarInfo.d), leap: lunarInfo.leap, monthDays: lunarInfo.monthDays } : null,
      input: { calendarType: cal, isLeapMonth: !!input.isLeapMonth, isTimeUnknown: noTime, birthTime: noTime ? null : p2(hh) + ':' + p2(mm) },
      sajuYear: sajuYear,
      pillars: pillars,
      term: active ? { name: active.name, kst: isoLocal(active.ts), label: '적용 절입' } : { name: '소한 이전', kst: isoLocal(ipchun.ts), label: '입춘 기준' },
      ipchun: isoLocal(ipchun.ts),
      jasi: noTime ? null : { midnightRule: { day: dayGz, hour: hourGz }, h2300Rule: { day: hh === 23 ? dayGapja(new Date(Date.UTC(solar.y, solar.m - 1, solar.d) + DAY_MS).getUTCFullYear(), new Date(Date.UTC(solar.y, solar.m - 1, solar.d) + DAY_MS).getUTCMonth() + 1, new Date(Date.UTC(solar.y, solar.m - 1, solar.d) + DAY_MS).getUTCDate()) : dayGz, hour: jasiA } },
      elements: { counts: counts, pct: pct, total: total },
      tenGods: ten,
      dayStem: dayStem,
      dayStemElement: ELEM[dayStem],
      dayStemYinYang: yinYang(dayStem),
      daewoon: dw,
      boundary: boundary,
      pillarsConfirmed: !(boundary && boundary.uncertain),
      seun: seunOf(new Date().getUTCFullYear(), 3),
      notes: notes
    };
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function pad4(n) { var s = String(n); while (s.length < 4) s = '0' + s; return s; }
  function isoLocal(ts) {
    var d = new Date(ts);
    return pad4(d.getUTCFullYear()) + '-' + p2(d.getUTCMonth() + 1) + '-' + p2(d.getUTCDate()) + 'T' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes());
  }

  global.SajuEngine = {
    compute: compute,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    dayGapja: dayGapja,
    termsOfYear: termsOfYear,
    jeolOfYear: jeolOfYear,
    tenGod: tenGod,
    ELEM: ELEM, CAN: CAN, JI: JI,
    range: { from: D.Y0, to: D.Y1 }
  };
})(typeof window !== 'undefined' ? window : this);
