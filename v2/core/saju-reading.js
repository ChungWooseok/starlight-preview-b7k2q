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

  // A customer may type "홍길동 님" or "홍길동님" in the name field.
  // The report supplies the courtesy suffix itself; preserve the actual recipient name.
  function normalizeRecipientName(value) {
    var name=String(value||'').trim();
    var spaced=name.replace(/(?:\s+님(?:\s*님)*|님{2,})$/u,'').trim();
    if(spaced!==name)return spaced||name;
    // '검수손님', '김선생님'처럼 님까지가 한 낱말인 이름은 자르지 않는다.
    if(/(?:손|고객|선생|사장|대표|회장|원장|교수|목사|신부|스|햇|달|별|하느|하나|부처|공주|왕자|도련|어머|아버|할머|할아버|부모|이모|고모|형|누|회원|도사|마)님$/.test(name))return name;
    if(/^[가-힣]{3,}님$/.test(name))return name.slice(0,-1);
    return name;
  }

  // 부르는 말은 한 번만 붙인다: '홍길동' → '홍길동 님', '검수손님' → '검수손님'
  function politeName(name) { return name ? name + (/님$/.test(name) ? '' : ' 님') : '손님'; }
  // 풀이 글에서 읽는 분을 가리키는 '손님'을 적어 주신 이름으로 바꾼다. 가게에 오는 손님('새 손님', '손님이 와도')은 그대로 둔다.
  function callByName(f, value) {
    if (!f || !f.name || /(^|[^가-힣])손님/.test(f.name)) return value;
    if (typeof value === 'string') return value.replace(/(^|[^가-힣])손님(?=의|께|은|도|이|에게|을| 자신| 마음| 혼자| 곁| 사주| 자리)(?!이 와)/g, function (all, before, at, whole) {
      return /(?:새|급한)\s$/.test(whole.slice(Math.max(0, at - 3), at + before.length)) ? all : before + politeName(f.name);
    });
    if (Array.isArray(value)) return value.map(function (x) { return callByName(f, x); });
    if (value && typeof value === 'object') { var out = {}; Object.keys(value).forEach(function (k) { out[k] = callByName(f, value[k]); }); return out; }
    return value;
  }

  function named(fn) { return function (f) { return callByName(f, fn.apply(null, arguments)); }; }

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
    var deltaMin = 0, gap = null; /* 지역 시차 + 그때 표준시 + 서머타임. 계산은 saju-places.js 한 곳에서 한다 */
    var timeRaw = String(inp.time || '').trim();
    var timeKnown = /^\d{1,2}:\d{2}$/.test(timeRaw);
    var hh = 0, mi = 0;
    if (timeKnown) { var tp = timeRaw.split(':'); hh = +tp[0]; mi = +tp[1]; if (hh > 23 || mi > 59) timeKnown = false; }
    var adj = null;
    if (timeKnown && lon != null) { gap = global.SajuPlaces.shift(lon, solar.y, solar.m, solar.d, hh, mi); deltaMin = gap.minutes; }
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
    if (timeKnown && found) corrNote = '출생지 ' + (placeName || found.name) + '의 위치(동쪽 ' + found.lon + '도)를 기준으로 태어난 시간을 바로잡았어요. 적어 주신 시간 ' + p2(hh) + ':' + p2(mi) + ' → 사주 계산 시간 ' + adj.time + ' (' + (deltaMin < 0 ? '약 ' + deltaText + ' 빠름' : deltaMin > 0 ? '약 ' + deltaText + ' 늦음' : '보정 없음') + ').';
    else if (timeKnown && placeName === '외국') corrNote = '외국에서 태어나셔서, 태어난 곳 시계에 적힌 시간 그대로 계산했습니다.';
    else if (timeKnown && !found && placeName) corrNote = '출생 지역 “‘' + placeName + '’”을(를) 목록에서 찾지 못해 한국 표준시(동경 135°) 그대로 계산했습니다.';
    else if (timeKnown && !placeName) corrNote = '출생 지역을 넣지 않아 한국 표준시(동경 135°) 그대로 계산했습니다.';
    if (gap && gap.std === 510) corrNote += ' 태어난 때에는 우리나라 의 시계가 지금보다 30분 늦었고, 그것을 넣어 계산했습니다.';
    if (gap && gap.summer) corrNote += ' 당시 시계를 1시간 앞당겨 사용한 기간이라 60분을 더 뺐습니다.';
    var boundaryNote = '';
    if (boundary) {
      boundaryNote = '사주 계산 시간 ' + adj.time + '은 ' + boundary.branch + '시 시작(' + boundary.boundaryLabel + ') ' + boundary.minutes + '분 ' + (boundary.side === 'before' ? '전' : '지남') + '입니다. 경계 근처 출생이라 기록된 출생 시각이나 출생지에 따라 시주가 달라질 수 있습니다.';
    }
    /* 시차를 빼지 않은 손님(외국 출생·못 찾은 곳)에게 도사가 '시차를 보정했다'고 말하지 않게 한다 */
    if (boundary && lon == null) { boundaryNote = '태어난 시각이 ' + boundary.branch + '시가 시작되는 ' + boundary.boundaryLabel + '과 가깝습니다. 기록된 시각이 몇 분만 달라도 시주가 달라질 수 있습니다.'; boundary = null; }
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
      name: normalizeRecipientName(inp.name),
      sex: sex, sexShort: sex === '남성' ? '남' : sex === '여성' ? '여' : '',
      cal: cal === 'lunar' ? '음력' : '양력', calInput: calInput, solarLabel: '양력 ' + solarLabel,
      solar: solar, raw: { y: y, m: m, d: d, hh: hh, mi: mi },
      rawTimeLabel: rawTimeLabel, timeUnknown: !timeKnown, inputTime: timeKnown ? p2(hh) + ':' + p2(mi) : '',
      placeName: placeName, placeFound: !!found, placeUsed: found ? found.name : '',
      lon: lon, lonText: lon != null ? '동경 ' + lon + '°' : '', deltaMin: deltaMin, deltaText: deltaText,
      adj: adj, adjTime: adj ? adj.time : '', adjTimeLabel: adjTimeLabel, adjLabel: adj ? '사주 계산 시간 ' + adj.time : '',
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
    var who = politeName(f.name);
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
  function buildDaily(f, teacherId, now, question) {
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
      편인:['생각을 정리하고 새 관점을 찾아볼 날','혼자 쉬고 싶다면 상대에게 이유와 다시 이야기할 시각을 알려 주기','막힌 문제를 다른 방법으로 시도할 자료 하나 찾아보기','기존 작업 방법에서 반복되는 오류의 원인을 한 가지 찾아 개선하기','새로운 투자 정보는 소문보다 실제 조건을 비교하기'],
      정인:['배우고 도움을 받아 내실을 다질 날','마음을 읽어 주길 기다리지 말고 필요한 위로나 도움을 직접 말하기','경험 있는 사람에게 조언을 듣고 오늘 익힐 것 하나 정하기','매뉴얼과 작업기록을 점검하고 알게 된 내용을 정리하기','예산표를 확인하며 나중에 필요한 비용을 여유 있게 남기기']
    };
    var a=inf[stemGod], b=inf[branchGod];
    if (!a || !b) throw new Error('오늘의 십성을 계산하지 못했습니다.');
    var formal=['cheongun','taesan','cheongi'].indexOf(teacherId)>=0;
    var who=politeName(f.name);
    // Personalize the daily introduction using the same submitted question as the main report.
    var reply=buildQuestionReply(f,teacherId,question);
    var focus={
      '마음이 거절된 인연':['좋아하는 사람에게 마음이 받아들여지지 않아 속상하실 텐데요. 오늘은 상대의 마음을 바꾸려 하기보다 거절로 받은 상처를 돌보는 데 힘을 쓰세요.','상대가 싫다는 뜻을 분명히 밝혔다면 오늘은 연락하거나 찾아가지 말고 그 결정을 존중하세요. 아직 직접 들은 말이 아니라면 속마음을 단정하지 마세요.'],
      '헤어진 인연과 재회':['헤어진 인연 때문에 마음이 흔들릴 수 있어요. 오늘은 다시 만나고 싶은 이유와 헤어지게 된 이유를 차분히 구분해 보세요.','재회를 바라더라도 상대가 연락을 원하지 않으면 그 의사를 존중하세요.'],
      '애정과 인연':['좋아하는 사람과 마음이 통하기를 바라고 계시군요. 오늘은 막연한 기대보다 서로 편안하게 주고받은 연락과 대화를 살펴보세요.','상대의 뜻을 추측하기보다 편안한 대화로 확인하고, 일방적으로 관계를 서두르지 마세요.'],
      '건강과 몸의 문제':['몸과 마음의 불편함이 고민이라면 오늘은 증상과 생활 변화를 기록하고 필요한 진료를 받는 데 우선순위를 두세요.'],
      '사업과 경영':['사업 고민을 안고 계시군요. 오늘은 매출에서 실제 비용을 빼고 손에 남는 금액을 확인한 뒤 가장 시급한 개선점을 하나 정하세요.'],
      '일과 진로':['일과 진로가 고민이라면 오늘은 바꾸고 싶은 조건을 구체적으로 적고, 실행할 수 있는 준비를 하나 끝내세요.'],
      '돈과 재물':['금전 걱정이 있으시군요. 오늘은 예정된 수입과 지출, 꼭 남겨야 할 생활비를 먼저 확인하고 급한 거래를 피하세요.'],
      '가족과 인간관계':['가까운 사람과의 관계가 고민이라면 오늘은 마음이 상했던 구체적인 행동과 바라는 변화를 따로 정리해 보세요.']
    }[reply&&reply.topic];
    var intro={wolha:'오늘은 작은 목표부터 시작해 봐요. ',cheongun:'오늘 할 일의 우선순위를 정하십시오. ',wolhyang:'오늘은 눈앞의 일 하나부터 끝내 보세요. ',taesan:'오늘 힘을 쏟을 목표를 정하십시오. ',cheonsu:'오늘은 미뤄 둔 일부터 하나씩 풀어 봐요. ',cheongi:'오늘의 계획을 구체적인 행동으로 옮기십시오. '}[teacherId]||'오늘은 ';
    var opening=who+', '+(focus?focus[0]:intro+directive(a[2]));
    var loveOpening=focus&&focus[1]?focus[1]+' ':'';
    var branchElement=ELEM[gz.charAt(1)], directions={목:'동쪽',화:'남쪽',토:'중앙',금:'서쪽',수:'북쪽'};
    // 방위는 전통 오행의 상징만 표시하며, 실제 이동·재난·건강 판단과 연결하지 않는다.
    function directive(x){
      var rules=[['묻기','물어보세요','물어보십시오'],['삼가기','삼가세요','삼가십시오'],['나누기','나누세요','나누십시오'],['주기','주세요','주십시오'],['잡기','잡으세요','잡으십시오'],['남기기','남기세요','남기십시오'],['내기','내세요','내십시오'],['보기','보세요','보십시오'],['하기','하세요','하십시오']];
      for(var i=0;i<rules.length;i++){var r=rules[i];if(x.endsWith(r[0]))return x.slice(0,-r[0].length)+(formal?r[2]:r[1])+'.';}
      return x.replace(/기$/,'')+(formal?'십시오.':'세요.');
    }
    var sections=[
      {title:'총운',text:opening+' '+d.m+'월 '+d.d+'일 '+gz+' 일진은 '+f.dayStem+' 일간에게 '+stemGod+'·'+branchGod+'의 관계로 풀이됩니다. 전통 명리에서는 각각 ‘'+a[0]+'’, ‘'+b[0]+'’이라는 뜻을 참고해요. '+(focus?'':(formal?'저녁에는 실제로 해낸 결과를 살피십시오.':'저녁에는 실제로 해낸 결과를 살펴보세요.'))},
      {title:'애정운',text:loveOpening+'오늘의 '+branchGod+' 기운은 가까운 관계를 살피는 전통적 단서입니다. '+(loveOpening?'다만 명식만으로 상대의 마음을 확정할 수는 없습니다.':directive(b[1])+' 새로운 만남이든 오래된 관계든 상대가 실제로 보여 주는 말과 행동을 함께 보'+(formal?'십시오.':'세요.'))},
      {title:'소망운',text:'기다리는 결과를 운에만 맡기기보다 오늘 할 수 있는 일에 힘을 써 보'+(formal?'십시오.':'세요.')+' '+directive(a[2])+' 저녁에 끝낸 일을 한 줄로 남기면 내일 이어갈 일이 분명해집니다.'},
      {title:'사업운',text:'일이나 사업에서는 '+branchGod+'의 기운을 구체적인 행동으로 연결해 볼 수 있는 날입니다. '+directive(b[3])+' 사업을 하지 않는 분이라면 직장 또는 자신이 맡은 일에 같은 기준을 적용할 수 있습니다.'},
      {title:'방위운',text:'오늘 지지 '+gz.charAt(1)+'의 오행 '+branchElement+'('+EL_HANJA[branchElement]+')에 대응하는 전통 상징 방위는 '+directions[branchElement]+'입니다. 이는 명리의 상징적 참고일 뿐 안전이나 행운을 보장하는 방향이 아닙니다. 실제 이동은 교통·기상·안전 안내를 기준으로 결정'+(formal?'하십시오.':'하세요.')},
      {title:'금전운',text:'오늘의 '+stemGod+' 기운을 금전생활에 적용해 보'+(formal?'십시오.':'세요.')+' '+directive(a[4])+' 실제 수입과 지출을 확인한 다음 감당할 수 있는 범위에서 판단'+(formal?'하십시오.':'하세요.')}
    ];
    return {date:d.y+'년 '+d.m+'월 '+d.d+'일',gz:gz,stemGod:stemGod,branchGod:branchGod,sections:sections};
  }

  // 손님의 실제 고민에 먼저 답하고, 명식은 그 답의 보조 근거로만 사용한다.
  // 상대의 속마음·미래·의학적 결과·수익을 단정하지 않는다.
  function buildQuestionReply(f, teacherId, question) {
    var q=String(question||'').trim();
    if(!q) return null;
    var formal=['cheongun','taesan','cheongi'].indexOf(teacherId)>=0;
    var who=politeName(f.name);
    var voice={
      wolha:'지금 마음이 어떤지부터 차분히 살펴봐요.',
      cheongun:'지금 확인할 수 있는 사실을 기준으로 말씀드리겠습니다.',
      wolhyang:'손님 마음이 가벼운 일이 아니라는 걸 알아요.',
      taesan:'먼저 무엇을 지키고 무엇을 놓을지 분명히 합시다.',
      cheonsu:'그 마음을 오래 품고 계셨다면 얼마나 힘드셨겠어요.',
      cheongi:'고민의 핵심부터 차분히 살펴보겠습니다.'
    }[teacherId]||'고민의 핵심부터 살펴봐요.';
    function t(s){
      return formal?s.replace(/이에요\./g,'입니다.').replace(/예요\./g,'입니다.').replace(/해요\./g,'합니다.').replace(/있어요\./g,'있습니다.').replace(/없어요\./g,'없습니다.').replace(/세요\./g,'십시오.').replace(/싶어요\./g,'싶습니다.'):s;
    }
    var row=(f.pillarRows||[]).find(function(r){return r.key==='day';})||{}, god=row.branchGod||'';
    var relPattern={
      비견:'서로의 독립성과 동등한 존중을 중요하게 여기는 경향',
      겁재:'가까운 사이에서도 자기 몫과 경계를 지키려는 경향',
      식신:'따뜻한 일상과 돌봄으로 마음을 표현하는 경향',
      상관:'솔직하게 감정을 말하고 이해받기를 원하는 경향',
      편재:'넉넉하게 마음을 표현하며 새로운 교류를 즐기려는 경향',
      정재:'꾸준한 약속과 실제 행동에서 믿음을 확인하려는 경향',
      편관:'책임과 결단력을 중시하며 상대의 태도를 중요하게 보는 경향',
      정관:'예의와 신뢰, 책임 있는 관계를 중시하는 경향',
      편인:'마음을 정리할 혼자만의 시간과 깊은 이해를 바라는 경향',
      정인:'따뜻한 위로와 안정을 통해 마음을 확인하려는 경향'
    }[god];
    var stemRel=(f.year2027||{}).stemRel;
    var annual={
      same:'사람과 책임의 경계를 살피는 흐름',help:'배우고 내실을 다지는 흐름',grow:'쌓은 능력을 구체적인 행동으로 보여 주는 흐름',win:'성과와 재물의 관리에 관심을 기울이는 흐름',press:'책임과 질서를 점검하는 흐름'
    }[stemRel]||'지금의 생활과 선택을 점검하는 흐름';
    var loveFact=god&&relPattern?'손님의 일주 '+f.P.day+'에서 일지 십성 '+god+josa(god,'은','는')+' 전통 명리에서 '+relPattern+'으로 풀이해요. 상대방의 의사까지 알 수 있는 근거는 아니에요.':'손님의 명식은 손님 자신의 성향을 살피는 단서이지, 상대방의 마음을 대신 알아내는 도구는 아니에요.';
    var generalFact='손님의 '+f.dayStem+' 일간을 기준으로 2027년은 '+annual+'으로 전통적으로 해석해요. 이는 상황을 돌아보는 참고이며, 결과를 확정하는 예언은 아니에요.';
    var topic='', lead='', action='', end='', fact=generalFact;
    var love=/좋아하|짝사랑|남자친구|여자친구|여자|남자|연애|인연|사랑|결혼|궁합|고백|썸|헤어|재회|전남친|전여친|전 애인|애인|배우자/.test(q);
    var rejected=/싫어|거절|연락.{0,6}말라|차단|그만.{0,3}하|관심.{0,3}없|사귀기.{0,3}싫|부담스러|차였|헤어지자/.test(q);
    if(love&&rejected){
      topic='마음이 거절된 인연';
      lead='좋아하는 사람에게 같은 마음을 받지 못하면 많이 아프지요. 하지만 상대가 분명히 싫다는 뜻을 전했다면 그 의사를 존중하는 것이 먼저예요. 사랑을 얻기 위해 설득하거나 마음을 돌리라고 권하지 않겠어요.';
      action='이미 거절 의사를 밝혔다면 연락, 선물, 찾아가기 같은 행동을 멈추세요. 직접 거절한 것이 아니라 태도를 보고 그렇게 느낀 것이라면, 단정하지 말고 상대가 편하게 대답할 수 있을 때 한 번만 차분히 의사를 확인해도 좋아요. 대답이 없거나 부담을 표현하면 더 이상 묻지 마세요.';
      fact=loveFact;
      end='누군가 나를 좋아하지 않는다고 해서 손님이 사랑받을 가치가 없는 것은 아니에요. 붙잡아야 할 것은 상대의 마음이 아니라, 거절을 받아들인 뒤에도 스스로를 존중할 수 있는 마음이에요.';
    } else if(love&&/재회|헤어|전남친|전여친|전 애인/.test(q)){
      topic='헤어진 인연과 재회';
      lead='헤어진 사람과 다시 만날 수 있는지는 두 사람이 모두 관계를 다시 원할 때 풀리는 문제예요. 사주만으로 재회 날짜나 상대의 마음을 확정할 수 없어요.';
      action='헤어진 이유가 무엇이었고 지금도 같은 문제가 남아 있는지 먼저 적어 보세요. 서로 연락할 의사가 분명하다면 부담 없는 대화를 한 번 제안할 수 있지만, 거절하거나 답이 없다면 더 이상 시도하지 마세요. 관계가 다시 시작되더라도 달라진 행동이 실제로 이어지는지가 중요해요.';
      fact=loveFact;end='재회가 행복을 보장하는 것은 아니에요. 다시 만나든 다른 길을 걷든 존중과 신뢰가 실제로 오가는 관계를 선택하세요.';
    } else if(love){
      topic='애정과 인연';
      lead='좋아하는 상대와 마음이 통할지 알고 싶으신 마음은 자연스러워요. 상대의 마음은 상대의 말과 행동으로만 확인할 수 있어요. 사주만으로 사랑이나 결혼을 약속할 수 없어요.';
      action='서로 먼저 연락하는지, 약속을 지키는지, 의견 차이가 생겨도 존중하는지 살펴보세요. 마음을 표현할 때는 부담을 주지 않는 말로 한 번 전하고 상대에게 선택할 시간을 주세요. 혼인이나 궁합은 실제 생활과 서로의 의사를 충분히 확인한 뒤 판단하세요.';
      fact=loveFact;end='좋은 인연은 나 혼자 애써서 만들어지는 관계가 아니에요. 마음을 전하는 용기만큼 상대의 선택을 받아들일 여유도 소중해요.';
    } else if(/건강|아프|병원|수술|암|통증|임신|출산|질병|우울|불면|치료/.test(q)){
      topic='건강과 몸의 문제';
      lead='몸이나 마음에 불편함이 있다면 운세보다 현재 상태를 확인하는 것이 먼저예요. 어떤 병인지, 치료 결과나 시기를 사주만으로 판단할 수 없어요.';
      action='증상이 언제 시작됐는지, 얼마나 자주 나타나는지, 무엇을 할 때 심해지는지 적어 의료진에게 상담하세요. 심한 증상이나 위급한 상황이라면 기다리지 말고 응급진료를 받으세요. 임신이나 치료에 관한 결정도 전문적인 진료 결과를 기준으로 삼으세요.';
      end='건강은 운에 맡겨 두지 말고 손님의 몸이 보내는 신호를 귀하게 여기세요. 필요한 도움을 받는 것이 먼저예요.';
    } else if(isBusiness(q)){
      topic='사업과 경영';
      lead='사업이 잘될지 고민하신다면, 먼저 사업의 현금흐름과 고객 반응을 살펴봐야 해요. 사주가 매출이나 성공을 보장하지는 않아요.';
      action='매출에서 재료비, 임대료, 광고비, 수수료를 빼고 실제 이익이 남는지 적어 보세요. 시작 전이라면 큰 돈을 투입하기 전에 소규모로 수요를 확인하세요. 운영 중이라면 재구매율, 현금 잔고, 가장 손해가 나는 항목부터 한 가지씩 개선하세요.';
      end='사업의 운을 좋게 쓰는 길은 무리한 확장이 아니라 고객의 필요와 실제 숫자를 확인하며 지속 가능한 선택을 하는 것이에요.';
    } else if(/취업|직장|퇴사|이직|승진|일자리|면접|직업|시험|합격/.test(q)){
      topic='일과 진로';
      // 네 가지 고민을 한꺼번에 말하지 않고, 적어 주신 이야기에만 답한다.
      var job=/시험|합격|자격증/.test(q)?'exam':/승진|진급/.test(q)?'rise':/퇴사|그만/.test(q)&&!/새 ?직장|구직|이직|취업/.test(q)?'quit':'seek';
      lead={
        exam:'시험을 앞두고 마음이 무거우시겠어요. 합격은 사주로 정해지는 것이 아니라 남은 시간을 어떻게 쓰느냐에 달려 있어요.',
        rise:'승진을 바라는 마음에는 그동안 애쓴 시간이 담겨 있어요. 사주로 결과를 확정할 수는 없지만, 내 몫을 알리는 준비는 지금 할 수 있어요.',
        quit:'그만두고 싶을 만큼 지치셨다면 그 마음부터 가볍게 보지 마세요. 다만 떠날지 남을지는 사주가 아니라 실제 형편을 보고 정하셔야 해요.',
        seek:'새 직장을 찾는 일은 설레면서도 불안한 일이에요. 어디에 붙을지는 사주로 확정할 수 없지만, 무엇부터 준비할지는 분명히 정할 수 있어요.'
      }[job];
      action={
        exam:'시험 날까지 남은 날을 세고, 가장 자주 틀리는 부분 하나를 먼저 고르세요. 새 책을 더 사기보다 틀린 문제를 다시 푸는 시간을 매일 같은 때에 두세요. 마지막 한 주는 새 내용을 줄이고 잠과 끼니를 지키세요.',
        rise:'올해 맡아서 끝낸 일을 세 가지 고르고, 무엇이 얼마나 나아졌는지 숫자로 적으세요. 그다음 윗사람에게 다음 자리에 필요한 것이 무엇인지 직접 물어보세요. 부족하다고 들은 한 가지를 석 달 안에 보여 줄 일로 바꾸세요.',
        quit:'힘든 까닭이 일인지, 사람인지, 돈인지 하나로 좁혀 적으세요. 한 달 생활비로 몇 달을 버틸 수 있는지 세어 보고, 부서나 시간을 바꿔 풀 수 있는지도 먼저 물어보세요. 몸이 상할 만큼 힘들다면 버티는 것보다 쉬는 방법을 먼저 찾으세요.',
        seek:'첫째, 꼭 지킬 조건 두 가지를 정하세요. 월급, 거리, 일하는 시간 가운데 고르시면 돼요. 둘째, 마음에 드는 채용 공고 세 개를 놓고 똑같이 요구하는 것을 찾으세요. 셋째, 그것을 해 본 경험을 한 줄씩 적어 이력서 맨 위에 두세요. 지금 다니는 곳이 있다면 새 자리가 정해진 뒤에 그만두는 편이 안전해요.'
      }[job];
      end='한 번의 결과가 손님의 능력을 정하는 것은 아니에요. 오늘 준비할 수 있는 일에 힘을 보태면 다음 선택의 폭도 넓어져요.';
    } else if(/돈|재물|금전|주식|코인|투자|빚|대출|부동산|로또|복권|경제/.test(q) && !(/어머니|아버지|부모|자녀|아들|딸|형제|남편|아내|시댁|처가/.test(q) && /말|대화|다투|갈등|서운|관계|싸우|문제/.test(q))){
      topic='돈과 재물';
      lead='돈 걱정은 마음을 크게 흔들 수 있어요. 그러나 수익이나 주가, 복권 당첨, 재산이 늘어날 시기를 사주로 단정할 수 없어요.';
      action='가진 돈, 들어올 돈, 꼭 나갈 돈과 빚의 금리·만기를 나누어 적어 보세요. 생활비와 비상금을 남긴 뒤 감당할 수 있는 손실 범위를 정하고, 급한 수익 약속이나 큰 빚을 통한 투자는 서두르지 마세요. 필요하다면 자격 있는 금융전문가에게 조건을 확인하세요.';
      end='재물은 크게 얻는 것만큼 지키는 것이 중요해요. 불안해서 내린 결정이 내 생활을 더 어렵게 만들지 않도록 먼저 안전한 기반을 만들어요.';
    } else if(/가족|부모|어머니|아버지|자녀|아들|딸|형제|친구|남편|아내|시댁|고부|인간관계/.test(q)){
      topic='가족과 인간관계';
      var familySubject=(q.match(/어머니|아버지|부모|자녀|아들|딸|형제|친구|남편|아내|시댁|고부/)||[])[0]||'가족';
      lead=familySubject+'와 관련해 적어 주신 상황처럼 가까운 사람의 문제일수록 오래 마음에 남을 수 있어요. '+familySubject+'의 속마음을 짐작하기보다 무엇이 실제로 힘든지부터 살펴봐요.';
      action='최근 마음이 상했던 일을 떠올려 '+familySubject+'의 행동, 그때 내 감정, 바라는 변화 세 가지로 구분해 보세요. 감정을 이해받기 위해 모든 것을 양보할 필요는 없어요. 반복되는 모욕이나 통제가 있다면 믿을 수 있는 사람이나 전문상담기관의 도움을 받아 안전한 거리와 경계를 정하세요.';
      fact=loveFact;end='가족이라거나 가까운 사이라는 이유로 모든 상처를 감당해야 하는 것은 아니에요. 서로 지킬 수 있는 존중의 경계를 만드는 일이 먼저예요.';
    } else {
      topic='손님의 고민';
      lead='남겨 주신 고민의 구체적인 상황을 이 정보만으로 정확히 판단하기 어려워요. 사주가 해결책이나 결과를 확정할 수는 없어요.';
      action='어떤 일이 있었는지, 손님이 바라는 결과는 무엇인지, 지금 가장 어려운 점이 무엇인지 구분해 주세요. 실제로 확인된 사실과 앞으로 확인해야 할 일을 나누면 더 구체적인 답을 마련할 수 있어요.';
      end='모르는 일을 아는 척 결론 내리는 것보다, 손님에게 필요한 선택을 정확히 찾는 것이 중요해요.';
    }
    var p=[t(who+', '+voice+' '+lead),t(fact),t(action),t(end)];
    // The last certificate-sized page is a direct short answer; the full explanation is above.
    var closing=[p[0],p[2],p[3]];
    if(topic==='마음이 거절된 인연')closing=[
      t(who+', '+voice+' 좋아하는 사람에게 마음이 통하지 않으면 아프지요. 상대가 분명히 싫다는 뜻을 전했다면 그 선택을 존중하세요.'),
      t('이미 거절을 들었다면 더 연락하거나 마음을 바꾸려 애쓰지 마세요. 아직 직접 들은 말이 아니라면 한 번만 조심스럽게 확인하고, 원치 않거나 답이 없으면 물러나세요.'),
      t('상대의 선택이 손님의 가치를 정하지는 않아요. 자신을 존중하며 마음을 회복하는 시간을 가지세요. 서로 마음을 주고받는 인연에 힘을 남겨 두세요.')
    ];
    return {quote:callByName(f,t(end)),paras:callByName(f,p),closing:callByName(f,closing),recognized:topic!=='손님의 고민',topic:topic};
  }

  function isBusiness(q) {
    return /사업|창업|가게|매출|장사|고객|폐업|투자사업/.test(q) || /대박|번창|사이트|쇼핑몰|매장|홍보|손님|개업|신상품/.test(q) && !/로또|복권|주식|코인/.test(q);
  }
  /* 결과지 맨 앞의 답 (2026-12-24 우석님 지시, 작성: Claude): 적어 주신 글에 먼저 답하고, 2027년 세운과 일간을 근거로 붙인다. 결과를 약속하지 않는다. */
  var WISH_BUSINESS = {
    same: ['함께할 사람을 잘 고르면 판이 커지는 해', '비슷한 일을 하는 사람이 늘어나는 기운이라 경쟁도 있고 도움도 있어요. 혼자 다 하려 하기보다 역할과 몫을 분명히 나눈 사람과 손잡을 때 힘이 붙어요.', '우리만 줄 수 있는 것 한 가지를 한 문장으로 적어 첫 화면과 광고에 똑같이 쓰세요.'],
    help: ['서두르기보다 실력으로 알려지는 해', '배우고 다듬는 기운이 들어와요. 한 번에 크게 터뜨리기보다 상품의 질과 믿음을 쌓을 때 손님이 손님을 데려오는 흐름이에요.', '손님이 가장 자주 묻는 것 세 가지에 답을 만들어 두고, 후기를 하나씩 모으세요.'],
    grow: ['만든 것을 세상에 내보이기 좋은 해', '재주를 밖으로 펼치는 기운이 들어와요. 숨겨 두고 다듬기만 하기보다 자주 보여 주고 알릴 때 반응이 돌아오는 흐름이에요.', '하나를 완벽하게 만들기보다 짧은 소개 글이나 영상을 정해진 요일마다 꾸준히 올리세요.'],
    win: ['돈이 되는 쪽으로 눈이 밝아지는 해', '재물을 다루는 기운이 들어와요. 기회가 보이는 만큼 나가는 돈도 커지기 쉬워서, 남는 돈을 아는 사람이 끝까지 웃는 흐름이에요.', '상품마다 팔고 나서 실제로 남는 돈을 계산하고, 가장 많이 남는 것부터 앞에 세우세요.'],
    press: ['일이 많아지는 만큼 믿음이 쌓이는 해', '책임을 다지는 기운이 들어와요. 할 일과 신경 쓸 규칙이 늘어 버겁게 느껴질 수 있지만, 약속을 지킨 만큼 이름에 믿음이 쌓이는 흐름이에요.', '벌여 놓은 일 가운데 돈이 되는 한 가지를 먼저 끝내고, 결제·환불·고객 답변부터 빈틈없이 해 두세요.']
  };
  var WISH_OTHER = {
    same: ['곁의 사람과 함께 풀어 가는 해', '혼자 품고 있기보다 뜻이 맞는 사람과 나눌 때 길이 보이는 흐름이에요.', '이 바람을 믿는 사람 한 명에게 말하고, 도와줄 수 있는 것 하나를 부탁해 보세요.'],
    help: ['차근차근 준비가 쌓이는 해', '배우고 도움받는 기운이 들어와요. 당장 눈에 보이지 않아도 안에서 힘이 차오르는 흐름이에요.', '바라는 일에 필요한 것 하나를 골라 이번 주에 십 분씩 익혀 보세요.'],
    grow: ['마음먹은 것을 밖으로 꺼내는 해', '생각만 하던 일을 행동으로 옮길 힘이 들어와요. 작게라도 시작할 때 움직이는 흐름이에요.', '바라는 일의 첫걸음을 오늘 할 수 있는 크기로 줄여 바로 해 보세요.'],
    win: ['바라던 것을 손에 잡히게 만드는 해', '막연한 바람을 현실의 계획으로 바꾸는 기운이 들어와요. 구체적일수록 가까워지는 흐름이에요.', '언제까지, 무엇을, 얼마나 할지 숫자로 한 줄 적어 보세요.'],
    press: ['무게를 견디며 단단해지는 해', '책임이 늘어 쉽지 않게 느껴질 수 있지만, 하나씩 해낸 만큼 자리가 잡히는 흐름이에요.', '다 떠안지 말고, 바라는 일에 꼭 필요한 한 가지만 남겨 먼저 끝내세요.']
  };
  /* 운세로 결론을 말하면 안 되는 이야기 */
  var WISH_QUIET = /죽|돌아가[셨시]|장례|사별|잃었|때리|맞았|폭력|학대|무서|협박|성추행|성폭|경찰|소송|재판|자해/;
  function buildWishAnswer(f, teacherId, question) {
    var q = String(question || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!q) return null;
    var formal = ['cheongun','taesan','cheongi'].indexOf(teacherId) >= 0;
    var t = function (s) { return formal ? s.replace(/이에요\./g,'입니다.').replace(/예요\./g,'입니다.').replace(/보세요\./g,'보십시오.').replace(/세요\./g,'십시오.').replace(/있어요/g,'있습니다').replace(/들어와요\./g,'들어옵니다.').replace(/붙어요\./g,'붙습니다.') : s; };
    if (WISH_QUIET.test(q)) return {quote:q, verdict:'', paras:[t('적어 주신 일은 운세로 답을 정할 수 있는 일이 아니에요. 지금 위험하거나 많이 힘드시다면 가까운 분과 전문 기관의 도움을 먼저 받으세요.')]};
    var reply = buildQuestionReply(f, teacherId, q), topic = reply && reply.topic, y = f.year2027 || {};
    var table = topic === '사업과 경영' ? WISH_BUSINESS : topic === '손님의 고민' || topic !== '건강과 몸의 문제' && topic !== '돈과 재물' && topic !== '헤어진 인연과 재회' && topic !== '마음이 거절된 인연' && /좋겠|소원|기원|바라|바랍|바란|이루어|행복|잘되|잘 되/.test(q) ? WISH_OTHER : null, row = table && table[y.stemRel];
    if (!row) return {quote:q, verdict:'', paras:reply.paras.slice(0, 3)};
    return {quote:q, verdict:'2027년은 ' + row[0] + (formal ? '입니다' : '예요'), paras:[
      t(row[1]),
      callByName(f, t('사주로 보면 손님은 ' + f.dayStem + '(' + f.dayHanja + ') 일간이고, 2027년 ' + y.gz + '년은 손님께 ‘' + y.stemGod + '’의 해예요. 위 답은 이 관계를 바탕으로 읽은 것이에요.')),
      t('먼저 하실 일: ' + row[2]),
      t('사주가 결과를 약속해 주는 것은 아니에요. 힘을 줄 때와 아낄 때를 아는 데 쓰세요.')]};
  }

  function buildReading(f, teacherId) {
    var voice = pickVoice(teacherId);
    if (!voice) throw new Error('도사 말투를 불러오지 못했습니다.');
    var monthsOut = f.months.map(function (mo) {
      var v = voice.month(f, mo) || {};
      return { m: mo.m, gz: mo.gz, hanja: mo.hanja, tone: mo.tone, toneLabel: mo.toneLabel, season: mo.season,
        title: v.title || (mo.m + '월 · ' + gzLabel(mo.gz)), badge: v.badge || mo.toneLabel, paras: v.paras || [], advice: v.advice || '' };
    });
    return callByName(f, {
      summary: voice.summary(f) || [],
      personality: voice.personality(f) || { top: [], bottom: [], strengths: [], cautions: [] },
      work: voice.work(f) || { paras: [], tips: [] },
      relation: buildRelationship(f, teacherId, 'basic'),
      health: voice.health(f) || { paras: [], tips: [] },
      monthsIntro: voice.monthIntro(f) || [],
      months: monthsOut,
      closing: buildClosing(f, teacherId, 'basic')
    });
  }

  global.SajuReading = {
    buildFacts: buildFacts, normalizeRecipientName: normalizeRecipientName, politeName: politeName, callByName: callByName, buildReading: buildReading, buildClosing: named(buildClosing), buildRelationship: named(buildRelationship), buildDaily: buildDaily, buildWishAnswer: buildWishAnswer, buildQuestionReply: buildQuestionReply, kstDay: kstDay, pickVoice: pickVoice,
    yearGz: yearGz, hanjaOf: hanjaOf, gzLabel: gzLabel, rel: rel, josa: josa, hae: hae, eul: eul, ieyo: ieyo,
    CAN: CAN, JI: JI, HANJA_CAN: HANJA_CAN, HANJA_JI: HANJA_JI, ELEM: ELEM, EL_ORDER: EL_ORDER,
    EL_WORD: EL_WORD, EL_HANJA: EL_HANJA, SEASON: SEASON, TONE_LABEL: TONE_LABEL, REL_WORD: REL_WORD, GOD_GROUP: GOD_GROUP
  };
})(typeof window !== 'undefined' ? window : this);
