/* 사주도사 — 출생 지역과 경도(동경) 표
   평균태양시 보정 = (출생지 경도 − 135°) × 4분.
   한국 표준시의 기준 자오선은 동경 135°이므로, 제주(126.53°)는 표준시보다 약 34분 이릅니다. */
(function (global) {
  'use strict';
  var RAW = [
    ['서울특별시', '서울', 126.98], ['부산광역시', '부산', 129.08], ['대구광역시', '대구', 128.60],
    ['인천광역시', '인천', 126.70], ['광주광역시', '광주', 126.85], ['대전광역시', '대전', 127.38],
    ['울산광역시', '울산', 129.31], ['세종특별자치시', '세종', 127.29],
    ['경기도 수원시', '수원', 127.01], ['경기도 성남시', '성남', 127.14], ['경기도 고양시', '고양', 126.83],
    ['경기도 용인시', '용인', 127.20], ['경기도 안산시', '안산', 126.83], ['경기도 평택시', '평택', 126.99],
    ['경기도 파주시', '파주', 126.78], ['경기도 이천시', '이천', 127.44], ['경기도 남양주시', '남양주', 127.22],
    ['경기도 화성시', '화성', 126.83], ['경기도 광주시', '광주(경기)', 127.26], ['경기도 가평군', '가평', 127.51],
    ['강원특별자치도 춘천시', '춘천', 127.73], ['강원특별자치도 원주시', '원주', 127.92], ['강원특별자치도 강릉시', '강릉', 128.90],
    ['강원특별자치도 동해시', '동해', 129.11], ['강원특별자치도 속초시', '속초', 128.59], ['강원특별자치도 삼척시', '삼척', 129.17],
    ['강원특별자치도 철원군', '철원', 127.21], ['강원특별자치도 인제군', '인제', 128.17], ['강원특별자치도 태백시', '태백', 128.98],
    ['충청북도 청주시', '청주', 127.49], ['충청북도 충주시', '충주', 127.93], ['충청북도 제천시', '제천', 128.19],
    ['충청북도 단양군', '단양', 128.37],
    ['충청남도 천안시', '천안', 127.15], ['충청남도 공주시', '공주', 127.12], ['충청남도 아산시', '아산', 127.00],
    ['충청남도 서산시', '서산', 126.45], ['충청남도 논산시', '논산', 127.10], ['충청남도 홍성군', '홍성', 126.66],
    ['충청남도 보령시', '보령', 126.61], ['충청남도 당진시', '당진', 126.64],
    ['전북특별자치도 전주시', '전주', 127.15], ['전북특별자치도 군산시', '군산', 126.71], ['전북특별자치도 익산시', '익산', 126.96],
    ['전북특별자치도 정읍시', '정읍', 126.86], ['전북특별자치도 남원시', '남원', 127.39], ['전북특별자치도 김제시', '김제', 126.88],
    ['전북특별자치도 부안군', '부안', 126.73],
    ['전라남도 목포시', '목포', 126.39], ['전라남도 여수시', '여수', 127.66], ['전라남도 순천시', '순천', 127.49],
    ['전라남도 나주시', '나주', 126.71], ['전라남도 광양시', '광양', 127.70], ['전라남도 담양군', '담양', 126.99],
    ['전라남도 해남군', '해남', 126.60], ['전라남도 완도군', '완도', 126.75], ['전라남도 진도군', '진도', 126.26],
    ['전라남도 보성군', '보성', 127.08],
    ['경상북도 포항시', '포항', 129.36], ['경상북도 경주시', '경주', 129.22], ['경상북도 안동시', '안동', 128.73],
    ['경상북도 구미시', '구미', 128.34], ['경상북도 영주시', '영주', 128.63], ['경상북도 상주시', '상주', 128.16],
    ['경상북도 김천시', '김천', 128.11], ['경상북도 영덕군', '영덕', 129.37], ['경상북도 울진군', '울진', 129.40],
    ['경상북도 봉화군', '봉화', 128.73], ['경상북도 문경시', '문경', 128.19],
    ['경상남도 창원시', '창원', 128.68], ['경상남도 진주시', '진주', 128.08], ['경상남도 사천시', '사천', 128.06],
    ['경상남도 통영시', '통영', 128.43], ['경상남도 거제시', '거제', 128.62], ['경상남도 김해시', '김해', 128.89],
    ['경상남도 밀양시', '밀양', 128.75], ['경상남도 양산시', '양산', 129.04], ['경상남도 남해군', '남해', 127.89],
    ['경상남도 하동군', '하동', 127.75], ['경상남도 거창군', '거창', 127.91], ['경상남도 함양군', '함양', 127.72],
    ['제주특별자치도 제주시', '제주', 126.53], ['제주특별자치도 서귀포시', '서귀포', 126.56],
    ['경상북도 울릉군', '울릉도', 130.90], ['경상북도 울릉군 독도', '독도', 131.87]
  ];
  var PLACES = RAW.map(function (r) { return { name: r[0], short: r[1], lon: r[2] }; });
  function norm(s) {
    return String(s || '').replace(/\s+/g, '').replace(/(특별자치도|특별자치시|특별시|광역시|자치도|도|시|군|구)$/g, '');
  }
  function lookup(text) {
    var q = norm(text);
    if (!q) return null;
    var i, p, k;
    // 1) 정확히 같은 이름(짧은 이름 포함)
    for (i = 0; i < PLACES.length; i++) {
      p = PLACES[i];
      if (norm(p.name) === q || norm(p.short) === q) return { name: p.name, short: p.short, lon: p.lon };
    }
    // 2) 입력이 지역 이름을 품고 있거나, 지역 이름이 입력을 품는 경우 — 긴 이름부터
    var sorted = PLACES.slice().sort(function (a, b) { return b.name.length - a.name.length; });
    for (i = 0; i < sorted.length; i++) {
      p = sorted[i]; k = norm(p.name);
      if (q.indexOf(k) >= 0 || k.indexOf(q) >= 0) return { name: p.name, short: p.short, lon: p.lon };
    }
    // 3) 짧은 이름('제주', '서울' 등)이 입력 안에 있는지
    var byShort = PLACES.slice().sort(function (a, b) { return b.short.length - a.short.length; });
    for (i = 0; i < byShort.length; i++) {
      p = byShort[i];
      if (q.indexOf(p.short) >= 0) return { name: p.name, short: p.short, lon: p.lon };
    }
    return null;
  }
  function correctionMinutes(lon) { return Math.round((Number(lon) - 135) * 40) / 10; }
  function datalistOptions() {
    return PLACES.map(function (p) { return p.name; });
  }
  /* 만세력·투자 체질이 유료 결과지(saju-reading.js)와 같은 규칙으로 계산하게 하는 한 곳 (2026-12-25 우석님 결정).
     시차를 넣은 때로 기둥을 세우고, 보여 줄 생일(solar·lunar·input)은 손님이 적은 그대로 돌려준다. */
  function compute(engine, input, placeText) {
    var base = engine.compute(input), hit = lookup(placeText), t = /^(\d{1,2}):(\d{2})$/.exec(input.birthTime || '');
    if (!base.ok || !hit || !t || input.isTimeUnknown) return base;
    var s = base.solar.split('-').map(Number), total = Math.round(+t[1] * 60 + +t[2] + (hit.lon - 135) * 4);
    var at = new Date(Date.UTC(s[0], s[1] - 1, s[2]) + total * 60000), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var time = p2(at.getUTCHours()) + ':' + p2(at.getUTCMinutes());
    var r = engine.compute({ calendarType: 'solar', year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate(), birthTime: time, sex: input.sex });
    if (!r.ok) return r;
    r.solar = base.solar; r.lunar = base.lunar; r.input = base.input;
    r.place = { name: hit.name, short: hit.short, minutes: Math.round((hit.lon - 135) * 4), time: time, from: p2(+t[1]) + ':' + t[2],
      day: total < 0 ? '전날 ' : total >= 1440 ? '다음 날 ' : '',
      changed: [['year', '년주'], ['month', '월주'], ['day', '일주'], ['hour', '시주']].filter(function (k) { return base.pillars[k[0]] !== r.pillars[k[0]]; }).map(function (k) { return k[1]; }) };
    return r;
  }
  /* 모든 풀이 결과에 붙이는 "이렇게 계산했습니다" 상자 (2026-12-25 우석님 지시: 그냥 본 것이 아니라 시차를 계산해 뺐다는 것을 손님이 알게 한다. 빨간 글씨로, 풀이보다 먼저).
     들어가는 글자는 모두 이 표와 계산에서 나온 것이라 손님이 적은 글이 섞이지 않는다. */
  function card(p) {
    if (!p) return '';
    var cell = function (k, v, on) { return '<div class="tc' + (on ? ' on' : '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; }, m = Math.abs(p.minutes);
    return '<div class="time-card"><strong>이 사주는 태어난 곳마다 해 뜨는 시간이 다르기 때문에, 그 시차를 정확하게 계산해서 뺀 시간으로 풀이한 결과입니다.</strong>'
      + '<div class="tcs">' + cell('적어 주신 시간', p.from) + cell(p.short + ' 시차', '−' + m + '분') + cell('사주를 본 시간', (p.day ? '<small>' + p.day + '</small>' : '') + p.time, true) + '</div>'
      + '<p>' + (p.changed.length ? '이 계산으로 ' + p.changed.join('와 ') + '가 달라졌습니다. 태어난 곳을 묻지 않는 곳에서 본 사주와는 다를 수 있습니다.' : '계산해 보니 시차를 빼도 사주 여덟 글자는 그대로입니다.') + '</p></div>';
  }
  if (global.document) { var css = global.document.createElement('style'); css.textContent = '.time-card.time-card{container-type:inline-size;margin:16px 0;padding:18px 16px;border-radius:18px;border:2px solid #e0062f;background:#fff8f7;color:#2a1a4a;text-align:center;word-break:keep-all;break-inside:avoid;font-family:"Pretendard","Malgun Gothic",sans-serif}.time-card.time-card>strong{display:block;margin:0;color:#d8002f!important;-webkit-text-fill-color:#d8002f;font-size:20px;line-height:1.5;font-weight:900}.time-card.time-card p{margin:0!important;color:#2a1a4a;font-size:17px;line-height:1.6;font-weight:600;text-align:center;text-indent:0}.time-card .tcs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.time-card .tc{display:flex;flex-direction:column;justify-content:space-between;gap:4px;padding:11px 4px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1.5px #eccfd0;color:#2a1a4a}.time-card .tc span{font-size:14px;line-height:1.3;font-weight:700;color:#5b5570}.time-card .tc b{font-size:22px;line-height:1.25;font-weight:900;color:inherit}.time-card .tc b small{display:block;font-size:13px;font-weight:800}.time-card .tc.on{background:#d8002f;box-shadow:none;color:#fff}.time-card .tc.on span{color:#fff}.time-card .tc{min-width:0}@container (max-width:270px){.time-card .tcs{grid-template-columns:1fr}.time-card .tc{flex-direction:row;align-items:center;padding:10px 12px;text-align:left}.time-card .tc b{text-align:right;white-space:nowrap}}'; (global.document.head || global.document.documentElement).append(css); }
  global.SajuPlaces = { card: card, compute: compute, list: PLACES, lookup: lookup, correctionMinutes: correctionMinutes, datalistOptions: datalistOptions };
})(typeof window !== 'undefined' ? window : this);
