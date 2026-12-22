/* 사주도사 — 명식 사실 계산 + 여섯 도사 풀이 조립
   · 계산은 assets/saju-engine.js(SajuEngine)가 낸 값을 씁니다.
   · 출생지 경도로 평균태양시를 보정한 뒤 그 시각으로 사주를 계산합니다.
   · 풀이 문장은 assets/saju-voice-*.js 의 여섯 도사 말투 팩(SAJU_VOICES)이 만듭니다. */
(function (global) {
  'use strict';
  var CAN = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var JI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var HANJA_CAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var HANJA_JI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ELEM = { '갑': '목', '을': '목', '병': '화', '정': '화', '무': '토', '기': '토', '경': '금', '신': '금', '임': '수', '계': '수',
    '자': '수', '축': '토', '인': '목', '묘': '목', '진': '토', '사': '화', '오': '화', '미': '토', '신2': '', '유': '금', '술': '토', '해': '수' };
  var EL_ORDER = ['목', '화', '토', '금', '수'];
  var EL_WORD = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  var EL_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var GEN = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };
  var CTL = { '목': '토', '토': '수', '수': '화', '화': '금', '금': '목' };
  var JI_MAIN = { '자': '계', '축': '기', '인': '갑', '묘': '을', '진': '무', '사': '병', '오': '정', '미': '기', '신': '경', '유': '신', '술': '무', '해': '임' };
  var SEASON = { '자': '한겨울', '축': '늦겨울', '인': '이른 봄', '묘': '봄', '진': '늦봄', '사': '초여름', '오': '한여름', '미': '늦여름', '신': '초가을', '유': '가을', '술': '늦가을', '해': '초겨울' };
  var TONE_LABEL = { good: '힘을 쓰기 좋은 달', steady: '무난히 흐르는 달', care: '조심하며 가는 달' };
  var REL_WORD = { help: '나를 도와주는 쪽', press: '나를 눌러 주는 쪽', win: '내가 이기는 쪽', same: '나와 같은 쪽', grow: '내가 키우는 쪽' };
  var GOD_GROUP = { '비견': 'same', '겁재': 'same', '식신': 'grow', '상관': 'grow', '편재': 'win', '정재': 'win', '편관': 'press', '정관': 'press', '편인': 'help', '정인': 'help' };
  var JEOL2ORDER = { '입춘': 1, '경칩': 2, '청명': 3, '입하': 4, '망종': 5, '소서': 6, '입추': 7, '백로': 8, '한로': 9, '입동': 10, '대설': 11, '소한': 12 };
  var ORDER_BRANCH = ['인', '묘', '진', '사', '오', '미', '신', '유', '술', '해', '자', '축'];
  var Y_STEM_TO_IN = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 };
  var SCORE = { grow: 3, win: 3, help: 2.5, same: 2, press: 1 };

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function rel(me, x) { if (x === me) return 'same'; if (GEN[x] === me) return 'help'; if (GEN[me] === x) return 'grow'; if (CTL[me] === x) return 'win'; return 'press'; }
  function hanjaOf(gz) {
    if (!gz) return '';
    return (HANJA_CAN[CAN.indexOf(gz.charAt(0))] || '') + (HANJA_JI[JI.indexOf(gz.charAt(1))] || '');
  }
  function gzLabel(gz) { return gz ? gz + '(' + hanjaOf(gz) + ')' : ''; }
  function yearGz(y) { return CAN[(((y - 1984) % 10) + 10) % 10] + JI[(((y - 1984) % 12) + 12) % 12]; }
  // 앞 글자의 받침에 따라 조사를 고른다: josa('정우석', '은', '는') → '은'
  function josa(word, withBatchim, withoutBatchim) {
    var s = String(word || '').replace(/[)\]]+$/, '');
    if (!s) return withoutBatchim;
    var code = s.charCodeAt(s.length - 1) - 0xAC00;
    return (code >= 0 && code < 11172 && code % 28 !== 0) ? withBatchim : withoutBatchim;
  }
  function hae(word) { return josa(word, '이', '가'); } // 이/가
  function eul(word) { return josa(word, '을', '를'); } // 을/를
  function ieyo(word) { return josa(word, '이에요', '예요'); } // 이에요/예요

  function buildFacts(inp) {
    var engine = global.SajuEngine;
    if (!engine) throw new Error('사주 계산 엔진을 불러오지 못했습니다.');
    inp = inp || {};
    var y = Number(inp.y), m = Number(inp.m), d = Number(inp.d);
    if (!(y >= 1900 && y <= 2050) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) throw new Error('출생 연도를 1900~2050년 사이로 정확히 넣어 주세요.');
    var cal = inp.cal === 'lunar' ? 'lunar' : 'solar';
    var sex = inp.sex === 'female' ? '여성' : inp.sex === 'male' ? '남성' : '';
    var solar;
    if (cal === 'lunar') {
      var conv = engine.lunarToSolar(y, m, d, false);
      if (!conv.ok) throw new Error(conv.code === 'NO_MONTH' ? '그해 음력에는 그 달이 없습니다.' : conv.code === 'DAY_OVER_MONTH' ? '그 음력 달은 그 날짜가 없습니다.' : '음력 날짜를 양력으로 바꾸지 못했습니다.');
      solar = { y: conv.y, m: conv.m, d: conv.d };
    } else {
      var probe = new Date(Date.UTC(y, m - 1, d));
      if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) throw new Error('달력에 없는 날짜입니다.');
      solar = { y: y, m: m, d: d };
    }
    var placeName = String(inp.place || '').trim();
    var found = null;
    if (inp.lon !== undefined && inp.lon !== null && inp.lon !== '' && !isNaN(Number(inp.lon))) {
      found = { name: placeName || '입력한 지역', short: placeName || '입력한 지역', lon: Number(inp.lon) };
    } else if (placeName && global.SajuPlaces) {
      found = global.SajuPlaces.lookup(placeName);
    }
    var lon = found ? found.lon : null;
    var deltaMin = lon != null ? (lon - 135) * 4 : 0;
    var timeRaw = String(inp.time || '').trim();
    var timeKnown = /^\d{1,2}:\d{2}$/.test(timeRaw);
    var hh = 0, mi = 0;
    if (timeKnown) { var tp = timeRaw.split(':'); hh = +tp[0]; mi = +tp[1]; if (hh > 23 || mi > 59) timeKnown = false; }
    var adj = null;
    if (timeKnown) {
      var total = hh * 60 + mi + deltaMin;
      var dayShift = Math.floor(total / 1440);
      var adjMin = Math.round(total - dayShift * 1440);
      if (adjMin >= 1440) { adjMin -= 1440; dayShift++; }
      if (adjMin < 0) { adjMin += 1440; dayShift--; }
      var dt = new Date(Date.UTC(solar.y, solar.m - 1, solar.d) + dayShift * 86400000);
      adj = { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), hh: Math.floor(adjMin / 60), mi: adjMin % 60, minutes: adjMin };
      adj.time = p2(adj.hh) + ':' + p2(adj.mi);
    }
    var computeInput = timeKnown
      ? { calendarType: 'solar', year: adj.y, month: adj.m, day: adj.d, birthTime: adj.time, sex: sex }
      : { calendarType: 'solar', year: solar.y, month: solar.m, day: solar.d, isTimeUnknown: true, sex: sex };
    var r = engine.compute(computeInput);
    if (!r.ok) throw new Error(r.message || '사주를 계산하지 못했습니다.');

    var P = r.pillars;
    var t = r.tenGods || {};
    var rows = [['hour', '시주'], ['day', '일주'], ['month', '월주'], ['year', '년주']].map(function (kv) {
      var k = kv[0], gz = P[k] || null;
      if (!gz) return { key: k, label: kv[1], empty: true, gz: null };
      var tg = t[k] || {};
      return {
        key: k, label: kv[1], gz: gz,
        stem: gz.charAt(0), branch: gz.charAt(1),
        stemHanja: HANJA_CAN[CAN.indexOf(gz.charAt(0))], branchHanja: HANJA_JI[JI.indexOf(gz.charAt(1))],
        stemGod: k === 'day' ? '일간' : (tg.stemGod || ''), branchGod: tg.branchGod || '',
        stemEl: ELEM[gz.charAt(0)], branchEl: ELEM[gz.charAt(1)]
      };
    });
    var cnt = r.elements.counts, total = 0;
    EL_ORDER.forEach(function (e) { total += cnt[e]; });
    var pct = {}; EL_ORDER.forEach(function (e) { pct[e] = total ? Math.round(cnt[e] / total * 100) : 0; });
    var maxC = Math.max.apply(null, EL_ORDER.map(function (e) { return cnt[e]; }));
    var minC = Math.min.apply(null, EL_ORDER.map(function (e) { return cnt[e]; }));
    var most = EL_ORDER.filter(function (e) { return cnt[e] === maxC; });
    var few = EL_ORDER.filter(function (e) { return cnt[e] === minC; });
    var missing = EL_ORDER.filter(function (e) { return cnt[e] === 0; });
    var dayStem = P.day.charAt(0), meEl = ELEM[dayStem], dayBranch = P.day.charAt(1);
    var rc = { same: 0, help: 0, grow: 0, win: 0, press: 0 };
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var gz = P[k]; if (!gz) return;
      gz.split('').forEach(function (ch, i) { if (k === 'day' && i === 0) return; rc[rel(meEl, ELEM[ch])]++; });
    });
    var support = rc.same + rc.help, drain = rc.grow + rc.win + rc.press;
    var strength = support >= 4 ? 'strong' : support >= 3 ? 'balanced' : 'weak';
    var godCount = {};
    ['year', 'month', 'hour'].forEach(function (k) { var tg = t[k]; if (!tg) return; if (tg.stemGod) godCount[tg.stemGod] = (godCount[tg.stemGod] || 0) + 1; });
    ['year', 'month', 'day', 'hour'].forEach(function (k) { var tg = t[k]; if (!tg) return; if (tg.branchGod) godCount[tg.branchGod] = (godCount[tg.branchGod] || 0) + 1; });
    var topGods = Object.keys(godCount).sort(function (a, b) { return godCount[b] - godCount[a] || a.localeCompare(b); });
    var topGodCount = topGods.length ? godCount[topGods[0]] : 0;
    var topGodsOnly = topGods.filter(function (g) { return godCount[g] === topGodCount; });

    // 2027 세운
    var seunGz = yearGz(2027), sStem = seunGz.charAt(0), sBranch = seunGz.charAt(1);
    var y2027 = {
      gz: seunGz, stem: sStem, branch: sBranch, hanja: hanjaOf(seunGz),
      stemGod: engine.tenGod(dayStem, sStem), branchGod: engine.tenGod(dayStem, JI_MAIN[sBranch]),
      stemRel: rel(meEl, ELEM[sStem]), branchRel: rel(meEl, ELEM[sBranch])
    };

    // 대운
    var dwCur = null, dwNext = null, dwDir = (r.daewoon && r.daewoon.direction) || '';
    if (r.daewoon && r.daewoon.list && r.daewoon.list.length) {
      r.daewoon.list.forEach(function (x, i) { if (2027 >= x.year && 2027 <= x.year + 9) { dwCur = x; dwNext = r.daewoon.list[i + 1] || null; } });
    }
    function dwo(x) {
      if (!x) return null;
      var st = x.gapja.charAt(0);
      return { gapja: x.gapja, hanja: hanjaOf(x.gapja), age: x.age, year: x.year, from: x.year + '년', to: (x.year + 9) + '년',
        stemGod: engine.tenGod(dayStem, st), stemRel: rel(meEl, ELEM[st]) };
    }
    dwCur = dwo(dwCur); dwNext = dwo(dwNext);

    // 2027 월별 (절기 기준)
    var jeols27 = engine.jeolOfYear(2027).slice().sort(function (a, b) { return a.ts - b.ts; });
    var jeols28 = engine.jeolOfYear(2028).slice().sort(function (a, b) { return a.ts - b.ts; });
    var allJeols = jeols27.concat(jeols28.slice(0, 1));
    function calDate(ts) { var dt = new Date(ts); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }; }
    var months = [];
    for (var mm = 1; mm <= 12; mm++) {
      var idx = -1;
      for (var j = 0; j < jeols27.length; j++) { var cd = calDate(jeols27[j].ts); if (cd.m === mm) { idx = j; break; } }
      if (idx < 0) continue;
      var jt = jeols27[idx], cdt = calDate(jt.ts);
      var order = JEOL2ORDER[jt.name] || 1;
      var branch = ORDER_BRANCH[order - 1];
      var sajuYear = (order === 12 && mm === 1) ? 2026 : 2027;
      var ys = (((sajuYear - 1984) % 10) + 10) % 10;
      var stem = CAN[(Y_STEM_TO_IN[ys] + (order - 1)) % 10];
      var gz = stem + branch;
      var nextJ = allJeols[idx + 1] || null;
      var ncd = nextJ ? calDate(nextJ.ts) : null;
      var sGod = engine.tenGod(dayStem, stem), bGod = engine.tenGod(dayStem, JI_MAIN[branch]);
      var sRel = rel(meEl, ELEM[stem]), bRel = rel(meEl, ELEM[branch]);
      var tone = sRel === 'press' ? 'care' : sRel === 'same' ? 'steady' : 'good';
      var sc = SCORE[sRel] + (few.indexOf(ELEM[branch]) >= 0 ? 0.5 : 0) - (most.indexOf(ELEM[branch]) >= 0 ? 0.3 : 0);
      months.push({
        m: mm, gz: gz, hanja: hanjaOf(gz), stem: stem, branch: branch,
        stemHanja: HANJA_CAN[CAN.indexOf(stem)], branchHanja: HANJA_JI[JI.indexOf(branch)],
        stemGod: sGod, branchGod: bGod, stemRel: sRel, branchRel: bRel,
        startName: jt.name, startM: cdt.m, startD: cdt.d,
        endName: nextJ ? nextJ.name : '다음 절기', endM: ncd ? ncd.m : 0, endD: ncd ? ncd.d : 0,
        season: SEASON[branch], tone: tone, toneLabel: TONE_LABEL[tone], score: sc
      });
    }
    var sorted = months.slice().sort(function (a, b) { return b.score - a.score || a.m - b.m; });
    var goodMs = sorted.slice(0, 3).map(function (x) { return x.m; }).sort(function (a, b) { return a - b; });
    var careMs = months.filter(function (x) { return x.tone === 'care'; }).map(function (x) { return x.m; });
    if (!careMs.length) careMs = sorted.slice(-2).map(function (x) { return x.m; }).sort(function (a, b) { return a - b; });

    // 시간 경계(시주가 바뀌는 때) 안내
    var boundary = null;
    if (timeKnown && adj) {
      var best = null;
      for (var b = 0; b < 12; b++) {
        var startMin = ((23 + 2 * b) % 24) * 60;
        var diff = adj.minutes - startMin;
        diff = ((diff + 720) % 1440 + 1440) % 1440 - 720;
        if (!best || Math.abs(diff) < Math.abs(best.diff)) best = { branch: JI[b], startMin: startMin, diff: diff };
      }
      if (best && Math.abs(best.diff) <= 10) {
        boundary = { branch: best.branch, minutes: Math.abs(best.diff), side: best.diff < 0 ? 'before' : 'after', boundaryLabel: p2(Math.floor(best.startMin / 60)) + ':' + p2(best.startMin % 60) };
      }
    }
    function timeLabelOf(h, mi2) { var ap = h < 12 ? '오전' : '오후'; var h12 = h % 12; if (h12 === 0) h12 = 12; return ap + ' ' + h12 + '시 ' + p2(mi2) + '분'; }
    var rawTimeLabel = timeKnown ? timeLabelOf(hh, mi) : '모름';
    var adjTimeLabel = adj ? timeLabelOf(adj.hh, adj.mi) : '';
    var deltaAbs = Math.abs(deltaMin);
    var deltaWhole = Math.round(deltaAbs);
    var deltaText = deltaWhole + '분';
    var corrNote = '';
    if (timeKnown && found) corrNote = '출생지 ' + (placeName || found.name) + '의 경도(동경 ' + found.lon + '°)로 평균태양시를 보정했습니다. 표준시 ' + p2(hh) + ':' + p2(mi) + ' → 평균태양시 ' + adj.time + ' (' + (deltaMin < 0 ? '약 ' + deltaText + ' 이름' : deltaMin > 0 ? '약 ' + deltaText + ' 늦음' : '보정 없음') + ').';
    else if (timeKnown && !found && placeName) corrNote = '출생 지역 “‘' + placeName + '’”을(를) 목록에서 찾지 못해 한국 표준시(동경 135°) 그대로 계산했습니다.';
    else if (timeKnown && !placeName) corrNote = '출생 지역을 넣지 않아 한국 표준시(동경 135°) 그대로 계산했습니다.';
    var boundaryNote = '';
    if (boundary) {
      boundaryNote = '평균태양시 ' + adj.time + '은 ' + boundary.branch + '시 시작(' + boundary.boundaryLabel + ') ' + boundary.minutes + '분 ' + (boundary.side === 'before' ? '전' : '지남') + '입니다. 경계 근처 출생이라 기록된 출생 시각이나 출생지에 따라 시주가 달라질 수 있습니다.';
    }
    var unknownNote = !timeKnown ? '태어난 시각을 몰라 시주를 비워 두고, 년·월·일 세 기둥으로 풀이했습니다.' : '';
    var termLabel = '';
    if (r.term && r.term.name) {
      var tk = String(r.term.kst || '').replace('T', ' ');
      termLabel = '적용 절기: ' + r.term.name + (tk ? ' (' + tk.slice(0, 16) + ')' : '');
    }
    var solarLabel = solar.y + '년 ' + solar.m + '월 ' + solar.d + '일';
    var calInput = (cal === 'lunar' ? '음력 ' : '양력 ') + y + '년 ' + m + '월 ' + d + '일';
    var birthYear = (r.sajuYear || y);
    return {
      name: String(inp.name || '').trim(),
      sex: sex, sexShort: sex === '남성' ? '남' : sex === '여성' ? '여' : '',
      cal: cal === 'lunar' ? '음력' : '양력', calInput: calInput, solarLabel: '양력 ' + solarLabel,
      solar: solar, raw: { y: y, m: m, d: d, hh: hh, mi: mi },
      rawTimeLabel: rawTimeLabel, timeUnknown: !timeKnown, inputTime: timeKnown ? p2(hh) + ':' + p2(mi) : '',
      placeName: placeName, placeFound: !!found, placeUsed: found ? found.name : '',
      lon: lon, lonText: lon != null ? '동경 ' + lon + '°' : '', deltaMin: deltaMin, deltaText: deltaText,
      adj: adj, adjTime: adj ? adj.time : '', adjTimeLabel: adjTimeLabel, adjLabel: adj ? '평균태양시 ' + adj.time : '',
      corrNote: corrNote, boundary: boundary, boundaryNote: boundaryNote, unknownNote: unknownNote, termLabel: termLabel,
      P: P, pillarRows: rows, pillarsConfirmed: r.pillarsConfirmed,
      dayStem: dayStem, dayHanja: HANJA_CAN[CAN.indexOf(dayStem)], dayEl: meEl, dayElWord: EL_WORD[meEl], dayElHanja: EL_HANJA[meEl], dayYY: CAN.indexOf(dayStem) % 2 === 0 ? '양' : '음',
      dayBranch: dayBranch, dayBranchHanja: HANJA_JI[JI.indexOf(dayBranch)],
      monthBranch: P.month ? P.month.charAt(1) : '', monthBranchHanja: P.month ? HANJA_JI[JI.indexOf(P.month.charAt(1))] : '', season: P.month ? SEASON[P.month.charAt(1)] : '',
      counts: cnt, pct: pct, total: total, most: most, few: few, missing: missing,
      rc: rc, support: support, drain: drain, strength: strength,
      tenGods: t, topGods: topGods, topGodsOnly: topGodsOnly,
      year2027: y2027, dwCur: dwCur, dwNext: dwNext, dwDirection: dwDir, dwStartAge: r.daewoon ? r.daewoon.startAge : null,
      months: months, goodMs: goodMs, careMs: careMs,
      engineNotes: (r.notes || []).map(function (n) { return n.text || ''; }).filter(Boolean),
      birthYear: y, age2027: 2027 - y + 1,
      r: r
    };
  }

  function pickVoice(teacherId) { var v = global.SAJU_VOICES || {}; return v[teacherId] || v.wolhyang || v.wolha || null; }

  // 마지막 장은 인사말이 아니라 명식·세운·월별 풀이에서 도출한 결론이다.
  function buildClosing(f, teacherId, planKey, displayedMonths) {
    teacherId = ['wolha','cheongun','wolhyang','taesan','cheonsu','cheongi'].indexOf(teacherId) < 0 ? 'wolhyang' : teacherId;
    var who = f.name ? f.name + ' 님' : '손님';
    var day = f.dayStem + f.dayEl;
    var strongest = f.most.map(function(e){return EL_WORD[e] + ' ' + f.counts[e] + '개';}).join('·');
    var yearRel = f.year2027.stemRel;
    var yearActions = {
      win: ['재물과 성과를 챙기는 해','받을 돈과 고정비를 정리하고 들어오는 돈에서 비상금부터 남기세요.'],
      grow: ['솜씨를 밖으로 보여 주는 해','지금껏 쌓은 경험을 한 가지 일에 집중해 보여 주세요. 새 일은 작은 규모로 시험하고 반응을 본 뒤 넓히세요.'],
      help: ['배우고 내실을 쌓는 해','혼자 오래 붙들었던 일은 경험 있는 사람에게 묻고, 꾸준히 익힐 기술 하나를 정해 보세요.'],
      same: ['사람과 역할을 나누는 해','가까운 사람일수록 돈과 책임의 경계를 분명히 하세요. 함께할 일과 혼자 결정할 일을 나눠 두세요.'],
      press: ['책임과 질서를 세우는 해','모든 부탁에 답하려 하지 말고 본업과 약속을 먼저 지키세요. 계약과 일정은 기록으로 남겨 두세요.']
    };
    var annual = yearActions[yearRel] || yearActions.help;
    var strength = f.strength;
    var caution = {
      weak:'밖으로 쓰는 기운이 더 많은 편이니 일을 떠맡기보다 자기 몫과 휴식부터 챙기세요.',
      balanced:'기운이 비교적 균형을 이루니 무리하게 한쪽으로 치우치지 마세요.',
      strong:'이끌 힘이 큰 편이니 독단으로 결정하기보다 다른 의견도 들어 보세요.'
    }[strength];
    var profile = {
      wolha:['지금 가장 아끼셔야 할 건 손님 자신의 마음과 시간이에요.','모든 것을 잘 해내야만 귀한 사람이 되는 건 아니에요. 올해는 남의 속도가 아니라 자신의 속도에 맞춰 걸으세요.','잘 해나가고 있다면 그 흐름을 놓치지 마세요.','자신의 생각을 믿되 주변의 손도 기꺼이 잡아 주세요.'],
      cheongun:['올해의 방향은 분명합니다.','책임을 다한다는 것과 모든 책임을 짊어진다는 건 다릅니다. 내 몫을 지켜야 다음 기회도 잡을 수 있습니다.','무리한 한 걸음보다 지속할 수 있는 한 걸음이 더 멀리 갑니다.','추진력이 강점일수록 중간에 방향을 확인하는 습관이 성과를 지켜 줍니다.'],
      wolhyang:['올해 먼저 지켜야 할 것은 손님의 살림과 기운이에요.','가족을 위한다는 마음으로 내 몫까지 내주지 마세요. 내가 지쳐 쓰러지면 애써 지킨 살림도 흔들려요. 복은 더 많이 떠맡는 데 있지 않고 지켜야 할 것을 지키는 데 있어요.','살림은 하루아침에 차는 것이 아니에요. 욕심내지 않고 지켜 온 작은 것들이 손님의 든든한 밑천이 돼요.','살림을 이끄는 힘이 있으니 그 힘으로 사람까지 몰아세우지 마세요. 한 발 물러서면 오래 갈 복이 남아요.'],
      taesan:['올해는 무엇을 택하고 무엇을 놓을지 분명히 해야 합니다.','무거운 짐을 더 지는 것이 강함은 아닙니다. 감당할 수 없는 짐을 내려놓는 것이 진짜 힘입니다.','흐름이 괜찮다고 한 번에 모든 것을 걸지 마십시오. 이미 세운 기반을 한 칸씩 다져 가십시오.','힘이 있다고 모든 벽을 혼자 넘을 필요는 없습니다. 주변의 충고를 듣는 사람이 오래 앞서 갑니다.'],
      cheonsu:['이 늙은 도사가 손님의 앞날을 살피며 가장 마음에 남긴 말씀은 이것이에요.','평생 남을 돌보느라 손님 자신을 뒤로 미루지는 마세요. 남은 날은 손님도 보살핌을 받아야 할 귀한 시간이랍니다.','잔잔한 날들이 모여 깊은 강이 되는 법이지요. 지금의 좋은 습관을 오래 품고 가세요.','강물도 둑을 넘치면 다치는 법이에요. 힘이 있는 날일수록 사람과 마음을 넉넉히 살피세요.'],
      cheongi:['명식과 세운을 함께 살핀 결론을 전하겠습니다.','기운을 아낄 때 아끼고 나아갈 때 나아가는 것이 지혜입니다. 무리하여 얻은 성과보다 오래 지킬 수 있는 성과를 택하십시오.','한 해의 성패를 한 번의 선택에 맡기지 마십시오. 꾸준히 지켜 온 질서가 내일의 길을 만듭니다.','기세가 강할수록 절제가 필요합니다. 이룬 것을 지키기 위해서도 타인의 의견과 때의 흐름을 살피십시오.']
    }[teacherId] || null;
    if (!profile) throw new Error('도사 맺음말을 불러오지 못했습니다.');
    var emphasis = strength === 'weak' ? profile[1] : strength === 'strong' ? profile[3] : profile[2];
    var first = who + ', ' + profile[0] + ' ' + day + ' 일간의 명식에서 ' + strongest + '가 두드러지는 구성이에요. ' + caution;
    var second = '2027년은 ' + annual[0] + '로 읽힙니다. ' + annual[1];
    if (planKey === 'premium') {
      var months = Array.isArray(displayedMonths) && displayedMonths.length ? displayedMonths : f.months;
      function monthText(tone){return months.filter(function(m){return m.tone===tone && m.m>=1 && m.m<=12;}).map(function(m){return Number(m.m);}).sort(function(a,b){return a-b;}).map(function(m){return m+'월';}).join('·');}
      var best = (f.goodMs || []).filter(function(n){return months.some(function(m){return Number(m.m)===Number(n) && m.tone==='good';});});
      var good=best.length ? best.map(function(n){return n+'월';}).join('·') : monthText('good'), care=monthText('care');
      if (good) second += ' ' + good + '에는 준비한 일에 힘을 싣고,';
      if (care) second += (good ? ' ' : ' ') + care + '에는 큰 약속과 결정을 한 번 더 점검하세요.';
      else if (good) second += ' 무리하게 벌이기보다 성과를 굳히세요.';
    }
    if(f.timeUnknown) second += ' 태어난 시각을 모르는 만큼 시주에 관한 해석은 유보합니다.';
    if (['cheongun','taesan','cheongi'].indexOf(teacherId) >= 0) {
      first = first.replace('구성이에요.','구성입니다.').replace(/세요\./g,'십시오.');
      second = second.replace(/세요\./g,'십시오.');
    }
    return [first,second,emphasis];
  }

  // 관계 해석: 일지의 십성을 중심으로 생활상의 관계 패턴을 읽는다.
  // 상대의 생년월일이 없으므로 궁합 점수·외모·직업·결혼 확정 예측은 하지 않는다.
  function buildRelationship(f, teacherId, planKey) {
    var formal = ['cheongun','taesan','cheongi'].indexOf(teacherId) >= 0;
    var voice = pickVoice(teacherId);
    var prev = voice && voice.relation(f) || {paras:[],tips:[]};
    var row = (f.pillarRows || []).filter(function(r){return r.key==='day';})[0] || {};
    var god = row.branchGod || '';
    // 같은 십성도 장점, 관계에서 반복되는 갈등, 서로 보완할 행동이 다르다.
    var pattern = {
      비견:['서로를 동등한 사람으로 대하고 취향과 생활의 독립성을 지키려는 마음','사랑한다는 이유로 한쪽이 모든 결정을 대신하거나 일정을 통제할 때 마음이 멀어질 수 있어요. 반대로 자기 의견만 고집하면 둘이 같은 문제로 오래 부딪힐 수 있어요.','자기 생활이 있으면서 중요한 약속은 함께 정하는 사람','둘 중 하나가 늘 양보해야 한다고 여기거나 상대를 이겨야 마음이 놓이는 태도','주말 계획이나 가족행사에서 각자의 의견을 하나씩 낸 뒤 합의할 부분과 자유롭게 할 부분을 나누세요.'],
      겁재:['함께 움직이며 활력을 얻되 서로의 자율성과 몫을 중요하게 여기는 마음','가까워질수록 시간과 돈의 경계가 흐려지거나 주변 사람과 비교하는 일이 서운함을 만들 수 있어요.','친구나 가족을 존중하되 둘 사이 약속도 분명하게 지키는 사람','사랑을 증명하라며 돈과 시간을 무리하게 요구하거나 질투를 부추기는 태도','공동 지출과 개인 지출 범위를 먼저 정하고 서로의 친구 관계를 존중하는 기준을 합의하세요.'],
      식신:['함께 먹고 이야기하고 돌보는 일상에서 애정을 확인하는 마음','배려를 말보다 행동으로 보여 주지만 상대가 이를 당연하게 받아들이면 혼자 지치기 쉬워요.','평범한 일상을 즐기고 돌봄을 서로 주고받는 사람','한쪽만 돌봐야 하거나 배려에 감사하지 않는 태도','함께 식사하거나 산책할 시간을 정하고 오늘 고마웠던 행동을 구체적으로 한 가지씩 말하세요.'],
      상관:['마음을 솔직히 표현하고 대화의 생기를 중요하게 여기는 마음','상대의 모순을 빠르게 알아차리더라도 날카로운 말로 지적하면 중요한 속마음은 전해지지 않을 수 있어요.','솔직한 대화를 좋아하면서 의견 차이를 공격으로 받지 않는 사람','감정을 비웃거나 반대로 모욕적인 말을 솔직함이라고 포장하는 태도','불만이 생기면 상대 성격을 평가하지 말고 어떤 행동에서 어떤 느낌을 받았는지 한 문장씩 전하세요.'],
      편재:['새로운 경험을 함께 나누고 서로에게 넉넉하려는 마음','좋은 인상을 주려 무리한 선물이나 일정을 잡거나 여러 사람에게 에너지를 나누면 정작 가까운 사람이 소외될 수 있어요.','새로운 경험을 좋아하면서 일상적인 약속과 비용도 책임지는 사람','값비싼 선물이나 과한 지출로만 마음을 확인하려는 태도','데이트 비용과 일정에 상한을 정하고 화려한 계획보다 한 사람과 꾸준히 시간을 보내세요.'],
      정재:['꾸준한 연락과 책임 있는 생활에서 안정을 느끼는 마음','말보다 실제 약속을 중시하지만 불확실한 상황에서 상대를 지나치게 확인하면 신뢰보다 부담이 커질 수 있어요.','작은 약속을 지키며 경제생활과 미래 계획을 솔직히 나누는 사람','반복해서 약속을 어기거나 돈 문제를 숨기는 태도','함께 쓰는 돈, 혼자 쓸 시간, 연락이 어려울 때의 기준을 차분히 정하세요.'],
      편관:['믿음직한 태도와 결단력을 중시하는 마음','책임감 있는 사람에게 끌릴 수 있지만 강한 태도와 통제하는 태도를 혼동하지 않는 것이 중요해요.','결정할 때 책임을 지면서 상대의 거절과 경계를 존중하는 사람','두려움이나 의무감으로 관계를 유지하도록 압박하는 태도','상대가 제안하는 큰 결정에 동의하기 전 내 생각과 조건을 먼저 설명하고 거절할 자유가 있는지 살피세요.'],
      정관:['예의와 신뢰, 공개적으로 책임지는 관계를 중시하는 마음','관계가 안정되어야 마음이 놓이지만 체면이나 역할에 맞추느라 실제 감정을 삼키면 서운함이 누적될 수 있어요.','예의를 지키고 말한 약속을 성실히 이행하며 감정도 나누는 사람','겉으로 보이는 형식만 중시하고 속마음은 무시하는 태도','가족이나 주변의 기대보다 둘이 원하는 관계를 먼저 이야기하고 중요한 약속은 함께 정하세요.'],
      편인:['혼자 생각을 정리할 여유와 깊은 이해를 중요하게 여기는 마음','감정이 복잡할 때 혼자만의 시간이 필요할 수 있지만 설명 없이 연락을 끊으면 상대는 거절당했다고 느낄 수 있어요.','혼자 쉴 시간을 존중하면서 진지한 이야기도 피하지 않는 사람','즉각적인 연락을 강요하거나 침묵으로 상대를 벌주는 태도','시간이 필요할 때 언제 다시 연락할지 함께 알리고 혼자 내린 결론을 사실과 구분하세요.'],
      정인:['안심하고 기댈 수 있는 따뜻한 말과 돌봄을 중요하게 여기는 마음','상대의 배려에서 안정을 얻지만 상대가 내 마음을 알아서 읽어 주리라 기대하면 오해가 커질 수 있어요.','상대의 기분을 들어 주고 자기 감정도 솔직히 표현하는 사람','보호한다는 이유로 상대의 선택을 대신하거나 의존을 강요하는 태도','위로가 필요한 날에는 해결책을 원하는지 이야기를 들어 주기를 원하는지 구체적으로 밝히세요.']
    }[god];
    if (!pattern) return prev;
    function tone(t) {
      if (!formal) return t;
      return t.replace(/있어요\./g,'있습니다.').replace(/중요해요\./g,'중요합니다.').replace(/쉬워요\./g,'쉽습니다.').replace(/세요\./g,'십시오.');
    }
    var profile = {
      wolha:'마음이 편안한 관계인지부터 찬찬히 살펴봐요.',
      cheongun:'호감보다 실제 행동으로 관계의 방향을 판단하십시오.',
      wolhyang:'좋은 인연은 손님 혼자 애써서 만드는 것이 아니에요.',
      taesan:'함께 걸어갈 사람이란 서로의 몫을 지켜 주는 사람입니다.',
      cheonsu:'오래 마음을 나누려면 손님 자신도 돌봄을 받아야 한답니다.',
      cheongi:'명식의 이치는 인연의 방향을 살피는 단서일 뿐입니다.'
    }[teacherId] || '서로의 마음을 살피는 것이 좋은 인연의 출발이에요.';
    var primary = f.sex === '남성' ? ['정재','편재'] : f.sex === '여성' ? ['정관','편관'] : ['정재','편재','정관','편관'];
    var cautions = f.sex === '남성' ? ['겁재'] : f.sex === '여성' ? ['상관'] : [];
    var ranked = (f.months || []).map(function(m){
      return {m:m, s:(primary.indexOf(m.stemGod)>=0?2:0)+(primary.indexOf(m.branchGod)>=0?1:0)-(cautions.indexOf(m.stemGod)>=0?2:0)-(cautions.indexOf(m.branchGod)>=0?1:0)};
    });
    function pick(sign){
      return ranked.filter(function(x){return x.s*sign>0;}).sort(function(a,b){return sign*(b.s-a.s)||a.m.m-b.m.m;}).slice(0,2).sort(function(a,b){return a.m.m-b.m.m;});
    }
    function describe(xs, positive) {
      return xs.map(function(x){
        var m=x.m, gods=[m.stemGod,m.branchGod].filter(function(g,i,a){return a.indexOf(g)===i && (positive?primary:cautions).indexOf(g)>=0;});
        return m.m+'월('+gods.join('·')+', '+m.startName+' 무렵부터)';
      }).join(', ');
    }
    var good=pick(1), care=pick(-1);
    var paras=[
      profile+' 일주 '+f.P.day+'에서 가까운 관계를 읽는 일지의 십성은 '+god+'입니다. 전통 명리에서는 이를 '+pattern[0]+'으로 해석합니다. '+tone(pattern[1]),
      '마음이 잘 맞는 상대와의 관계에서는 '+pattern[2]+'에게 편안함을 느낄 수 있습니다. 여기서 중요한 것은 특정 띠나 외모가 아니라 실제로 서로의 생활과 감정을 존중하는 행동입니다. '+pattern[3]+'가 반복된다면 운세와 별개로 관계의 경계를 살펴야 합니다.',
      '2027년의 인연 흐름에서 '+(good.length?describe(good,true)+'에는 관계를 살펴볼 전통적인 십성 신호가 비교적 두드러집니다. 새로운 만남을 원한다면 관심사가 같은 모임이나 소개에 참여하고, 이미 인연이 있다면 둘만의 시간을 마련해 보세요.':'뚜렷한 인연 십성이 두드러지는 달은 없지만 새로운 만남을 포기할 이유는 없습니다. 꾸준히 교류할 수 있는 자리를 마련해 보세요.')+' '+(care.length?describe(care,false)+'에는 말이나 약속에서 오해가 없는지 한 번 더 확인하세요.':'특정 달에 갈등이 생긴다고 단정할 근거는 없습니다.') 
    ];
    if(planKey==='premium'){
      var annual=f.year2027||{};
      var recognized=[annual.stemGod,annual.branchGod].filter(function(g,i,a){return g&&a.indexOf(g)===i;});
      var yearNote=recognized.length?'2027년 '+annual.gz+' 세운의 십성은 '+recognized.join('·')+'입니다. ':'';
      var strengthText={
        strong:'명식에서 자신을 돕거나 같은 기운이 상대적으로 많습니다. 애정에서도 주도권을 혼자 쥐기보다 상대에게 먼저 무엇을 원하는지 묻는 연습이 도움이 됩니다.',
        balanced:'기운의 균형이 비교적 좋은 편입니다. 서로 원하는 것을 조율해 생활의 리듬을 만드는 데 시간을 쓰되, 매번 양보만 하는 것은 아닌지 점검하세요.',
        weak:'명식에서 밖으로 쓰이는 기운이 상대적으로 많습니다. 관계를 유지하려 혼자 힘을 쓰고 있지는 않은지 살피고, 피곤한 날에는 부탁하거나 쉬어도 됩니다.'
      }[f.strength]||'관계에서 서로의 에너지와 책임이 균형을 이루는지 확인하세요.';
      paras.push(yearNote+tone(strengthText)+' '+tone(pattern[4]));
      paras.push(tone('새 인연이라면 첫 만남에서 결혼 여부를 서두르지 말고 서로의 생활습관과 약속을 지키는 모습부터 확인하세요. 연인이 있다면 연락 빈도, 경제생활, 가족에게 허용할 경계에서 반복되는 갈등 하나를 골라 함께 해결하세요. 오래된 관계라면 함께하는 일뿐 아니라 각자의 휴식 시간을 존중하는지 살피세요.'));
      paras.push('상대방의 사주 정보가 없으므로 실제 두 사람의 궁합, 특정 나이의 결혼 및 배우자의 얼굴·직업은 판단할 수 없습니다. '+(f.dwCur?'2027년은 '+f.dwCur.from+'부터 '+f.dwCur.to+'까지의 '+f.dwCur.gapja+' 대운에 속하지만, 대운만으로 혼인 시기를 확정하지 않습니다. ':'')+(f.timeUnknown?'출생시각 미상으로 시주 해석은 유보합니다.':''));
    }
    return {paras:paras.map(tone),tips:[tone(pattern[4]),tone('말보다 약속을 지키는 행동을 확인하고, 상대를 바꾸기보다 두 사람이 함께 지킬 기준을 만드세요.')],};
  }

  // 한국 표준시 자정 기준 오늘 날짜와 일진. 매일 재열람 시 현재 날짜로 다시 계산한다.
  function kstDay(now) {
    var dt = now === undefined ? new Date() : new Date(now);
    if (!Number.isFinite(dt.getTime())) throw new Error('오늘 날짜를 확인하지 못했습니다.');
    var k = new Date(dt.getTime() + 9 * 3600000);
    return {y:k.getUTCFullYear(),m:k.getUTCMonth()+1,d:k.getUTCDate()};
  }
  function buildDaily(f, teacherId, now) {
    var d=kstDay(now), engine=global.SajuEngine;
    var gz=engine.dayGapja(d.y,d.m,d.d), stemGod=engine.tenGod(f.dayStem,gz.charAt(0)), branchGod=engine.tenGod(f.dayStem,JI_MAIN[gz.charAt(1)]);
    var inf={
      비견:['자기 판단과 독립성을 발휘하는 날','혼자 결정하기 전에 함께할 사람의 의견을 먼저 묻기','스스로 통제할 수 있는 목표를 하나 정해 끝내기','협업의 역할과 일정, 책임의 경계를 명확히 나누기','공동 지출보다 내 몫과 예산을 먼저 확인하기'],
      겁재:['친구나 동료와 경쟁·협력의 균형을 점검할 날','가까운 사람을 다른 사람과 비교하는 말을 삼가기','다른 사람의 성과 대신 내 계획의 진행률을 확인하기','공동 일감의 비용 분담과 성과 배분을 기록하기','충동적인 동업 제안이나 돈 빌려 달라는 요청은 조건을 먼저 확인하기'],
      식신:['작은 성과와 편안한 일상이 힘이 되는 날','함께 식사하거나 가볍게 산책하며 고마웠던 일을 말하기','오래 미룬 과제를 작게 나누어 첫 단계 완료하기','기존 고객에게 필요한 개선 사항을 물어보고 한 가지 시험하기','생활비 지출 계획을 먼저 정한 뒤 즐거움에도 적당히 쓰기'],
      상관:['표현과 아이디어의 장점을 살릴 날','불편한 점을 비난 대신 구체적인 행동과 감정으로 설명하기','아이디어를 글이나 그림 한 장으로 정리하기','새 제안서를 작성하고 숫자와 약속을 다시 읽어 보기','말로만 제시된 가격이나 할인 조건을 실제 계약서에서 확인하기'],
      편재:['새로운 활동과 교류에 관심이 가기 쉬운 날','호감이 생겨도 무리한 선물보다 편안한 대화를 먼저 나누기','관심 있는 분야의 작은 기회를 찾아 실제 일정 하나 잡기','새 고객이나 상품 아이디어를 작은 규모로 검증하기','갑자기 생긴 지출을 결제하기 전에 고정비와 잔액을 확인하기'],
      정재:['생활의 질서와 꾸준한 성과를 챙길 날','약속 시각과 연락을 지키며 말보다 행동으로 신뢰 보여 주기','마감일이 가까운 일부터 하나씩 완료하기','정산 내역과 매출·비용을 대조하고 미수금 여부를 확인하기','자동이체와 납부일을 확인하고 필요한 생활비를 따로 남기기'],
      편관:['책임과 판단의 우선순위를 세울 날','다른 의견을 강요하지 않고 중요한 결정은 서로 합의하기','부담스러운 목표는 시간과 역할을 나누어 첫 작업 시작하기','급한 요청과 중요한 업무를 나누고 무리한 납기 약속은 피하기','큰 계약이나 대출 제안을 받으면 부담 가능한 금액과 조건 확인하기'],
      정관:['정해 둔 질서와 신뢰를 지킬 날','작은 약속을 지키고 서운함이 있다면 차분히 이야기하기','목표에 필요한 규칙이나 준비 서류부터 확인하기','계약과 운영 절차에서 빠진 항목이 없는지 체크하기','세금·수수료·결제 조건처럼 빠뜨리기 쉬운 비용 확인하기'],
      편인:['생각을 정리하고 새 관점을 찾아볼 날','혼자 쉬고 싶다면 상대에게 이유와 다시 이야기할 시각 알려 주기','막힌 문제를 다른 방법으로 시도할 자료 하나 찾아보기','기존 작업 방법에서 반복되는 오류의 원인을 한 가지 찾아 개선하기','새로운 투자 정보는 소문보다 실제 조건을 비교하기'],
      정인:['배우고 도움을 받아 내실을 다질 날','마음을 읽어 주길 기다리지 말고 필요한 위로나 도움을 직접 말하기','경험 있는 사람에게 조언을 듣고 오늘 익힐 것 하나 정하기','매뉴얼과 작업기록을 점검하고 알게 된 내용을 정리하기','예산표를 확인하며 나중에 필요한 비용을 여유 있게 남기기']
    };
    var a=inf[stemGod], b=inf[branchGod];
    if (!a || !b) throw new Error('오늘의 십성을 계산하지 못했습니다.');
    var p={
      wolha:['손님의 마음부터 차분히 살펴봐요.','보면 좋아요.','한번 해 보세요.'],
      cheongun:['오늘은 실제 행동으로 하루의 방향을 잡으십시오.','하는 것이 좋습니다.','실천하십시오.'],
      wolhyang:['오늘은 손님 살림과 마음을 함께 챙겨 보세요.','해 두면 좋아요.','해 보세요.'],
      taesan:['하루의 힘을 어디에 쓸지 분명히 하십시오.','하는 것이 좋습니다.','실행해 보십시오.'],
      cheonsu:['하루하루가 모여 복이 된답니다.','해 두면 마음이 편하답니다.','잊지 말고 해 보세요.'],
      cheongi:['오늘의 일진을 자신의 명식에 비추어 살펴보겠습니다.','하는 것이 좋습니다.','실천해 보십시오.']
    }[teacherId]||['오늘의 흐름을 살펴봐요.','하면 좋아요.','해 보세요.'];
    var formal=['cheongun','taesan','cheongi'].indexOf(teacherId)>=0;
    var branchElement=ELEM[gz.charAt(1)], directions={목:'동쪽',화:'남쪽',토:'중앙',금:'서쪽',수:'북쪽'};
    // 방위는 전통 오행의 상징만 표시하며, 실제 이동·재난·건강 판단과 연결하지 않는다.
    function directive(x){
      var rules=[['묻기','물어보세요','물어보십시오'],['삼가기','삼가세요','삼가십시오'],['나누기','나누세요','나누십시오'],['주기','주세요','주십시오'],['잡기','잡으세요','잡으십시오'],['남기기','남기세요','남기십시오'],['내기','내세요','내십시오'],['보기','보세요','보십시오'],['하기','하세요','하십시오']];
      for(var i=0;i<rules.length;i++){var r=rules[i];if(x.endsWith(r[0]))return x.slice(0,-r[0].length)+(formal?r[2]:r[1])+'.';}
      return x.replace(/기$/,'')+(formal?'십시오.':'세요.');
    }
    var sections=[
      {title:'총운',text:p[0]+' '+d.m+'월 '+d.d+'일 '+gz+' 일진은 '+f.dayStem+' 일간에게 '+stemGod+'·'+branchGod+'의 관계로 풀이됩니다. 전통 명리에서는 각각 ‘'+a[0]+'’, ‘'+b[0]+'’이라는 뜻을 참고해요. '+(formal?'오전에 오늘 반드시 해낼 일 하나를 정하고, 저녁에는 실제로 해낸 결과를 살피십시오.':'오전에 오늘 반드시 해낼 일 하나를 정하고, 저녁에는 실제로 해낸 결과를 살펴보세요.')},
      {title:'애정운',text:'오늘의 '+branchGod+' 기운은 가까운 관계를 살피는 단서입니다. '+directive(b[1])+' 새로운 만남이든 오래된 관계든 상대가 실제로 보여 주는 말과 행동을 함께 보'+(formal?'십시오.':'세요.')},
      {title:'소망운',text:'기다리는 결과를 운에만 맡기기보다 오늘 할 수 있는 일에 힘을 써 보'+(formal?'십시오.':'세요.')+' '+directive(a[2])+' 저녁에 끝낸 일을 한 줄로 남기면 내일 이어갈 일이 분명해집니다.'},
      {title:'사업운',text:'일이나 사업에서는 '+branchGod+'의 기운을 구체적인 행동으로 연결해 볼 수 있는 날입니다. '+directive(b[3])+' 사업을 하지 않는 분이라면 직장 또는 자신이 맡은 일에 같은 기준을 적용할 수 있습니다.'},
      {title:'방위운',text:'오늘 지지 '+gz.charAt(1)+'의 오행 '+branchElement+'('+EL_HANJA[branchElement]+')에 대응하는 전통 상징 방위는 '+directions[branchElement]+'입니다. 이는 명리의 상징적 참고일 뿐 안전이나 행운을 보장하는 방향이 아닙니다. 실제 이동은 교통·기상·안전 안내를 기준으로 결정'+(formal?'하십시오.':'하세요.')},
      {title:'금전운',text:'오늘의 '+stemGod+' 기운을 금전생활에 적용해 보'+(formal?'십시오.':'세요.')+' '+directive(a[4])+' 실제 수입과 지출을 확인한 다음 감당할 수 있는 범위에서 판단'+(formal?'하십시오.':'하세요.')}
    ];
    return {date:d.y+'년 '+d.m+'월 '+d.d+'일',gz:gz,stemGod:stemGod,branchGod:branchGod,sections:sections};
  }

  function buildReading(f, teacherId) {
    var voice = pickVoice(teacherId);
    if (!voice) throw new Error('도사 말투를 불러오지 못했습니다.');
    var monthsOut = f.months.map(function (mo) {
      var v = voice.month(f, mo) || {};
      return { m: mo.m, gz: mo.gz, hanja: mo.hanja, tone: mo.tone, toneLabel: mo.toneLabel, season: mo.season,
        title: v.title || (mo.m + '월 · ' + gzLabel(mo.gz)), badge: v.badge || mo.toneLabel, paras: v.paras || [], advice: v.advice || '' };
    });
    return {
      summary: voice.summary(f) || [],
      personality: voice.personality(f) || { top: [], bottom: [], strengths: [], cautions: [] },
      work: voice.work(f) || { paras: [], tips: [] },
      relation: buildRelationship(f, teacherId, 'basic'),
      health: voice.health(f) || { paras: [], tips: [] },
      monthsIntro: voice.monthIntro(f) || [],
      months: monthsOut,
      closing: buildClosing(f, teacherId, 'basic')
    };
  }

  global.SajuReading = {
    buildFacts: buildFacts, buildReading: buildReading, buildClosing: buildClosing, buildRelationship: buildRelationship, buildDaily: buildDaily, kstDay: kstDay, pickVoice: pickVoice,
    yearGz: yearGz, hanjaOf: hanjaOf, gzLabel: gzLabel, rel: rel, josa: josa, hae: hae, eul: eul, ieyo: ieyo,
    CAN: CAN, JI: JI, HANJA_CAN: HANJA_CAN, HANJA_JI: HANJA_JI, ELEM: ELEM, EL_ORDER: EL_ORDER,
    EL_WORD: EL_WORD, EL_HANJA: EL_HANJA, SEASON: SEASON, TONE_LABEL: TONE_LABEL, REL_WORD: REL_WORD, GOD_GROUP: GOD_GROUP
  };
})(typeof window !== 'undefined' ? window : this);
