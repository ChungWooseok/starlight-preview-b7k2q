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
      relation: voice.relation(f) || { paras: [], tips: [] },
      health: voice.health(f) || { paras: [], tips: [] },
      monthsIntro: voice.monthIntro(f) || [],
      months: monthsOut,
      closing: buildClosing(f, teacherId, 'basic')
    };
  }

  global.SajuReading = {
    buildFacts: buildFacts, buildReading: buildReading, buildClosing: buildClosing, pickVoice: pickVoice,
    yearGz: yearGz, hanjaOf: hanjaOf, gzLabel: gzLabel, rel: rel, josa: josa, hae: hae, eul: eul, ieyo: ieyo,
    CAN: CAN, JI: JI, HANJA_CAN: HANJA_CAN, HANJA_JI: HANJA_JI, ELEM: ELEM, EL_ORDER: EL_ORDER,
    EL_WORD: EL_WORD, EL_HANJA: EL_HANJA, SEASON: SEASON, TONE_LABEL: TONE_LABEL, REL_WORD: REL_WORD, GOD_GROUP: GOD_GROUP
  };
})(typeof window !== 'undefined' ? window : this);
