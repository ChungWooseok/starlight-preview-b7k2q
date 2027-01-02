/* 사주도사 — 태어난 곳과 태어난 때의 시차
   사주를 보는 시간 = 시계에 적힌 시간 − (그때 우리나라 시계가 맞춘 경도와 태어난 곳 경도의 차이 × 4분) − 서머타임.
   · 전국 시·군·구: 통계청 2018년 행정구역 경계의 가운데 경도(southkorea-maps). 4분에 1°라 시·군 안의 차이는 1분 안팎이다.
   · 시계 바뀐 날: 표준 시간대 자료(tzdata Asia/Seoul). 1954-03-21~1961-08-09 는 동경 127.5° 표준시, 서머타임은 1948~51, 1955~60, 1987~88.
   (2026-12-25 작성: Claude) */
(function (global) {
  'use strict';
  /* [시·도, 가운데 경도, '이름경도 …'] */
  var RAW = [
    ['서울특별시', 126.98, '종로구126.98 중구127.0 용산구126.98 성동구127.04 광진구127.09 동대문구127.05 중랑구127.09 성북구127.02 강북구127.01 도봉구127.03 노원구127.08 은평구126.93 서대문구126.94 마포구126.91 양천구126.86 강서구126.82 구로구126.86 금천구126.9 영등포구126.91 동작구126.95 관악구126.95 서초구127.03 강남구127.06 송파구127.12 강동구127.15'],
    ['부산광역시', 129.08, '중구129.03 서구129.01 동구129.04 영도구129.06 부산진구129.04 동래구129.08 남구129.09 북구129.02 해운대구129.15 사하구128.97 금정구129.09 강서구128.9 연제구129.08 수영구129.11 사상구128.99 기장군129.2'],
    ['대구광역시', 128.6, '중구128.59 동구128.69 서구128.55 남구128.59 북구128.58 수성구128.66 달서구128.53 달성군128.51'],
    ['인천광역시', 126.7, '중구126.47 동구126.64 남구126.66 연수구126.65 남동구126.73 부평구126.72 계양구126.73 서구126.65 강화군126.44 옹진군126.4 미추홀구126.66 백령도124.71 연평도125.7'],
    ['광주광역시', 126.85, '동구126.95 서구126.85 남구126.86 북구126.93 광산구126.75'],
    ['대전광역시', 127.38, '동구127.48 중구127.41 서구127.35 유성구127.33 대덕구127.44'],
    ['울산광역시', 129.31, '중구129.31 남구129.33 동구129.43 북구129.38 울주군129.19'],
    ['세종특별자치시', 127.29, ''],
    ['경기도', 127.02, '장안구127.0 권선구126.98 팔달구127.02 영통구127.06 수정구127.1 중원구127.16 분당구127.11 의정부시127.07 만안구126.91 동안구126.96 부천시126.79 광명시126.86 평택시126.99 동두천시127.08 상록구126.87 단원구126.6 덕양구126.88 일산동구126.8 일산서구126.73 과천시127.0 구리시127.13 남양주시127.22 오산시127.05 시흥시126.78 군포시126.92 의왕시126.99 하남시127.21 처인구127.25 기흥구127.12 수지구127.07 파주시126.78 이천시127.44 안성시127.3 김포시126.63 화성시126.83 광주시127.26 양주시127.0 포천시127.25 여주시127.62 연천군127.02 가평군127.51 양평군127.58 수원시127.01 성남시127.14 안양시126.94 안산시126.83 고양시126.83 용인시127.2'],
    ['강원특별자치도', 128.44, '춘천시127.73 원주시127.92 강릉시128.9 동해시129.11 태백시128.98 속초시128.59 삼척시129.17 홍천군128.07 횡성군128.08 영월군128.5 평창군128.48 정선군128.74 철원군127.31 화천군127.69 양구군128.0 인제군128.17 고성군128.4 양양군128.6'],
    ['충청북도', 127.61, '충주시127.93 제천시128.19 상당구127.58 서원구127.44 흥덕구127.37 청원구127.49 보은군127.73 옥천군127.66 영동군127.81 진천군127.44 괴산군127.83 음성군127.61 단양군128.37 증평군127.6 청주시127.49'],
    ['충청남도', 126.86, '동남구127.22 서북구127.16 공주시127.12 보령시126.61 아산시127.0 서산시126.45 논산시127.1 계룡시127.23 당진시126.64 금산군127.48 부여군126.86 서천군126.7 청양군126.85 홍성군126.66 예산군126.78 태안군126.26 천안시127.15'],
    ['전북특별자치도', 127.12, '완산구127.12 덕진구127.11 군산시126.71 익산시126.96 정읍시126.86 남원시127.39 김제시126.88 완주군127.22 진안군127.43 무주군127.71 장수군127.54 임실군127.24 순창군127.09 고창군126.62 부안군126.73 전주시127.15'],
    ['전라남도', 126.77, '목포시126.39 여수시127.66 순천시127.49 나주시126.71 광양시127.7 담양군126.99 곡성군127.26 구례군127.5 고흥군127.32 보성군127.08 화순군127.03 장흥군126.92 강진군126.77 해남군126.6 영암군126.63 무안군126.43 함평군126.54 영광군126.46 장성군126.77 완도군126.75 진도군126.26 신안군126.22 흑산도125.43 거문도127.31'],
    ['경상북도', 128.79, '남구129.44 북구129.23 경주시129.22 김천시128.11 안동시128.73 구미시128.34 영주시128.63 영천시128.94 상주시128.16 문경시128.19 경산시128.81 군위군128.65 의성군128.62 청송군129.06 영양군129.15 영덕군129.37 청도군128.79 고령군128.31 성주군128.23 칠곡군128.46 예천군128.42 봉화군128.73 울진군129.4 울릉군130.9 포항시129.36 울릉도130.9 독도131.87'],
    ['경상남도', 128.43, '진주시128.08 통영시128.43 사천시128.06 김해시128.89 밀양시128.75 거제시128.62 양산시129.04 의창구128.65 성산구128.67 마산합포구128.48 마산회원구128.54 진해구128.74 의령군128.28 함안군128.43 창녕군128.49 고성군128.29 남해군127.89 하동군127.75 산청군127.88 함양군127.72 거창군127.91 합천군128.14 창원시128.68'],
    ['제주특별자치도', 126.53, '제주시126.53 서귀포시126.56 추자도126.3'],
    ['북한', 126.75, '평양125.75 개성126.55 함흥127.54 흥남127.62 원산127.44 신의주124.4 해주125.71 청진129.79 남포125.4 진남포125.4 사리원125.76 강계126.6 혜산128.18 나진130.3 성진129.2 북청128.3 정주125.21 선천124.9 의주124.53 연백126.1 장단126.75 황해도125.9 평안남도125.8 평안북도125.2 함경남도127.6 함경북도129.6']
  ];
  /* 지금은 없어진 이름 → 지금 이름 (60~70대 손님이 적으실 이름) */
  var OLD = {'이리': '익산시', '옥구': '군산시', '정주시': '정읍시', '충무': '통영시', '삼천포': '사천시', '장승포': '거제시', '진양': '진주시', '의창군': '창원시', '창원군': '창원시', '울주': '울주군', '온양': '아산시', '대천': '보령시', '천원': '천안시', '당진': '당진시', '대덕군': '대덕구', '금성': '나주시', '동광양': '광양시', '여천': '여수시', '승주': '순천시', '송정': '광산구', '광산군': '광산구', '송탄': '평택시', '미금': '남양주시', '점촌': '문경시', '영일': '포항시', '월성': '경주시', '금릉': '김천시', '선산': '구미시', '영풍': '영주시', '안동군': '안동시', '청원군': '청주시', '중원군': '충주시', '제원': '제천시', '명주': '강릉시', '원성': '원주시', '춘성': '춘천시', '북제주': '제주시', '남제주': '서귀포시', '연기': '세종', '조치원': '세종', '동래': '동래구', '마산': '마산합포구', '진해': '진해구', '삼척군': '삼척시', '묵호': '동해시', '황지': '태백시', '장성읍': '태백시', '서귀': '서귀포시', '속리산': '보은군'};
  var ALIAS = { '전라북도': '전북특별자치도', '전북': '전북특별자치도', '전남': '전라남도', '경북': '경상북도', '경남': '경상남도', '충북': '충청북도', '충남': '충청남도', '강원도': '강원특별자치도', '강원': '강원특별자치도', '경기': '경기도', '제주도': '제주특별자치도', '제주시': '제주특별자치도', '제주': '제주특별자치도', '세종시': '세종특별자치시', '세종': '세종특별자치시', '이북': '북한' };
  ['서울', '부산', '대구', '인천', '광주', '대전', '울산'].forEach(function (c) { var full = c + (c === '서울' ? '특별시' : '광역시'); ALIAS[c] = full; ALIAS[c + '시'] = full; if (c !== '서울') ALIAS[c + '직할시'] = full; });
  var PROV = {}, PLACES = [];
  function strip(n) { var k = n.replace(/(시|군|구)$/, ''); return k.length > 1 ? k : n; }
  RAW.forEach(function (r) {
    ALIAS[r[0]] = r[0];
    PROV[r[0]] = { name: r[0] === '제주특별자치도' ? '제주특별자치도 제주시' : r[0], short: strip(r[0].replace(/(특별시|광역시|특별자치시|특별자치도)$/, '')), lon: r[1], prov: r[0] };
    PLACES.push(PROV[r[0]]);
    r[2].split(' ').filter(Boolean).forEach(function (x) { var m = /^(\D+)([\d.]+)$/.exec(x); if (m[1] !== '제주시') PLACES.push({ name: r[0] + ' ' + m[1], short: strip(m[1]), own: m[1], lon: +m[2], prov: r[0] }); });
  });
  var HEADS = Object.keys(ALIAS).sort(function (a, b) { return b.length - a.length; }), OLDS = Object.keys(OLD).sort(function (a, b) { return b.length - a.length; });
  function out(p, was) { return { name: p.name + (was ? ' (옛 ' + was + ')' : ''), short: was ? was.replace(/(시|군|읍)$/, '') : p.short, lon: p.lon }; }
  /* 낱말 하나를 시·군·구에서 찾는다. 시·군이 구보다 먼저, 긴 이름이 먼저. '중구'처럼 여러 곳에 있는 구는 시·도를 알아야 고른다. */
  function pick(word, prov) {
    var best = null, many = false;
    PLACES.forEach(function (p) {
      if (!p.own || prov && p.prov !== prov) return;
      var len = word.indexOf(p.own) === 0 ? p.own.length + .5 : word.indexOf(p.short) === 0 && p.short !== p.own ? p.short.length : 0;
      if (!len) return;
      var gu = /구$/.test(p.own), score = len * 10 + (gu ? 0 : 1);
      if (!best || score > best.score) { best = { p: p, score: score, gu: gu }; many = false; } else if (score === best.score) many = true;
    });
    if (best && !(many && best.gu)) { var o = oldName(word, prov); return o && o.len * 10 > best.score ? o.hit : out(best.p); }
    var q = oldName(word, prov); return q ? q.hit : null;
  }
  function oldName(word, prov) {
    for (var i = 0; i < OLDS.length; i++) if (word.indexOf(OLDS[i]) === 0) {
      var now = OLD[OLDS[i]], hit = null;
      PLACES.forEach(function (p) { if (!hit && (p.own === now || !p.own && p.short === now || now === '제주시' && p.short === '제주') && (!prov || p.prov === prov || now === '세종')) hit = p; });
      if (hit) return { len: OLDS[i].length, hit: out(hit, OLDS[i]) };
    }
    return null;
  }
  var ABROAD = '외국';
  function lookup(text) {
    var words = String(text || '').replace(/[,.()·]/g, ' ').trim().split(/\s+/).filter(function (w) { return w && !/^(대한민국|한국|남한)$/.test(w); }), all = words.join('');
    if (!all) return null;
    var head = HEADS.filter(function (h) { return all.indexOf(h) === 0; })[0], own = PLACES.filter(function (p) { return p.own && (p.own === all || p.own === words[0]); })[0];
    /* '부산진구', '대구 …'처럼 시·도 이름으로 시작하는 구는 온 이름이 맞으면 그것으로 */
    if (own && own.own.length > (head || '').length && !/^(중|동|서|남|북|강서)구$/.test(own.own)) return out(own);
    if (head) { var prov = ALIAS[head], rest = all.slice(head.length), hit = rest && pick(rest, prov); return hit || (!rest || head.length > 2 || words[0] === head || words.length === 1 && /^(시|도|읍|면|동|에서)/.test(rest) ? out(PROV[prov]) : pick(all) || null); }
    for (var i = 0; i < words.length; i++) { var w = pick(words[i]); if (w) return w; }
    return null;
  }
  /* 그날 그 시각 우리나라 시계: 바뀐 때(그때 시계 기준)와 세계시보다 앞선 분, 서머타임 60분 */
  var CLOCK = [['190804010000', 510, 0], ['191201010000', 540, 0]];
  [['19480601', '19480912'], ['19490403', '19490910'], ['19500401', '19500909'], ['19510506', '19510908']].forEach(function (d) { CLOCK.push([d[0] + '0000', 540, 60], [d[1] + '2300', 540, 0]); });
  CLOCK.push(['195403210000', 510, 0]);
  [['19550505', '19550908'], ['19560520', '19560929'], ['19570505', '19570921'], ['19580504', '19580920'], ['19590503', '19590919'], ['19600501', '19600917']].forEach(function (d) { CLOCK.push([d[0] + '0000', 510, 60], [d[1] + '2300', 510, 0]); });
  CLOCK.push(['196108100000', 540, 0], ['198705100200', 540, 60], ['198710110200', 540, 0], ['198805080200', 540, 60], ['198810090200', 540, 0]);
  /* 태어난 곳과 때로 시차를 낸다. minutes: 시계에 더할 분(대개 빼기). */
  function shift(lon, y, m, d, hh, mi) {
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; }, at = y + p2(m) + p2(d) + p2(hh) + p2(mi), c = [at, 540, 0];
    CLOCK.forEach(function (x) { if (at >= x[0]) c = x; });
    var place = Number(lon) * 4 - c[1];
    return { place: place, std: c[1], summer: c[2], minutes: place - c[2] };
  }
  /* 만세력·투자 체질이 유료 결과지(saju-reading.js)와 같은 규칙으로 계산하게 하는 한 곳 (2026-12-25 우석님 결정).
     시차를 넣은 때로 기둥을 세우고, 보여 줄 생일(solar·lunar·input)은 손님이 적은 그대로 돌려준다. */
  function compute(engine, input, placeText) {
    var base = engine.compute(input), hit = lookup(placeText), t = /^(\d{1,2}):(\d{2})$/.exec(input.birthTime || '');
    /* 외국인(외국 출생)은 체크만 받고 시차를 빼지 않는다 (2026-12-25 우석님 결정) */
    if (base.ok && placeText === ABROAD && t && !input.isTimeUnknown) { base.place = { abroad: true, time: ('0' + t[1]).slice(-2) + ':' + t[2], changed: [] }; return base; }
    if (!base.ok || !hit || !t || input.isTimeUnknown) return base;
    var s = base.solar.split('-').map(Number), gap = shift(hit.lon, s[0], s[1], s[2], +t[1], +t[2]), total = Math.round(+t[1] * 60 + +t[2] + gap.minutes);
    var at = new Date(Date.UTC(s[0], s[1] - 1, s[2]) + total * 60000), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var time = p2(at.getUTCHours()) + ':' + p2(at.getUTCMinutes());
    var r = engine.compute({ calendarType: 'solar', year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate(), birthTime: time, sex: input.sex });
    if (!r.ok) return r;
    r.solar = base.solar; r.lunar = base.lunar; r.input = base.input;
    r.place = { name: hit.name, short: hit.short, minutes: total - (+t[1] * 60 + +t[2]) + gap.summer, summer: gap.summer, std: gap.std, time: time, from: p2(+t[1]) + ':' + t[2],
      day: total < 0 ? '전날 ' : total >= 1440 ? '다음 날 ' : '',
      changed: [['year', '년주'], ['month', '월주'], ['day', '일주'], ['hour', '시주']].filter(function (k) { return base.pillars[k[0]] !== r.pillars[k[0]]; }).map(function (k) { return k[1]; }) };
    return r;
  }
  /* 모든 풀이 결과에 붙이는 "이렇게 계산했습니다" 상자 (2026-12-25 우석님 지시: 그냥 본 것이 아니라 시차를 계산해 뺐다는 것을 손님이 알게 한다. 빨간 글씨로, 풀이보다 먼저).
     들어가는 글자는 모두 이 표와 계산에서 나온 것이라 손님이 적은 글이 섞이지 않는다. */
  function card(p) {
    if (!p) return '';
    if (p.abroad) return '<div class="time-card"><p>외국에서 태어나셔서, 태어난 곳 시계에 적힌 시간 그대로 풀이한 결과입니다.</p></div>';
    var cell = function (k, v, on) { return '<div class="tc' + (on ? ' on' : '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; }, m = p.minutes, plus = m > 0 && !p.summer || !m && !p.summer;
    return '<div class="time-card"><strong>이 사주는 태어난 곳마다 해 뜨는 시간이 다르기 때문에, 그 시차를 정확하게 계산해서 ' + (plus ? '맞춘' : '뺀') + ' 시간으로 풀이한 결과입니다.</strong>'
      + '<div class="tcs' + (p.summer ? ' four' : '') + '">' + cell('적어 주신 시간', p.from) + cell(p.short + ' 시차', (m > 0 ? '+' : m < 0 ? '−' : '') + Math.abs(m) + '분') + (p.summer ? cell('서머타임', '−60분') : '') + cell('사주를 본 시간', (p.day ? '<small>' + p.day + '</small>' : '') + p.time, true) + '</div>'
      + (p.std === 510 ? '<p class="era">태어나신 때에는 우리나라 시계가 지금보다 30분 늦었습니다(1954~1961년). 그것까지 넣어 계산했습니다.</p>' : '') + (p.summer ? '<p class="era">태어나신 때는 시계를 1시간 앞당겨 쓰던 서머타임 기간이라 1시간을 더 뺐습니다.</p>' : '')
      + '<p>' + (p.changed.length ? '이 계산으로 ' + p.changed.join('와 ') + '가 달라졌습니다. 태어난 곳을 묻지 않는 곳에서 본 사주와는 다를 수 있습니다.' : '계산해 보니 시차를 ' + (plus ? '맞춰도' : '빼도') + ' 사주 여덟 글자는 그대로입니다.') + '</p></div>';
  }
  if (global.document) { var css = global.document.createElement('style'); css.textContent = '.time-card.time-card{container-type:inline-size;margin:16px 0;padding:18px 16px;border-radius:18px;border:2px solid #e0062f;background:#fff8f7;color:#2a1a4a;text-align:center;word-break:keep-all;break-inside:avoid;font-family:"Pretendard","Malgun Gothic",sans-serif}.time-card.time-card>strong{display:block;margin:0;color:#d8002f!important;-webkit-text-fill-color:#d8002f;font-size:20px;line-height:1.5;font-weight:900}.time-card.time-card p{margin:0!important;color:#2a1a4a;font-size:17px;line-height:1.6;font-weight:600;text-align:center;text-indent:0}.time-card .tcs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.time-card .tcs.four{grid-template-columns:repeat(2,1fr)}.time-card p.era{margin-bottom:8px!important}.time-card .tc{display:flex;flex-direction:column;justify-content:space-between;gap:4px;padding:11px 4px;border-radius:14px;background:#fff;box-shadow:inset 0 0 0 1.5px #eccfd0;color:#2a1a4a}.time-card .tc span{font-size:14px;line-height:1.3;font-weight:700;color:#5b5570}.time-card .tc b{font-size:22px;line-height:1.25;font-weight:900;color:inherit}.time-card .tc b small{display:block;font-size:13px;font-weight:800}.time-card .tc.on{background:#d8002f;box-shadow:none;color:#fff}.time-card .tc.on span{color:#fff}.time-card .tc{min-width:0}@container (max-width:270px){.time-card .tcs,.time-card .tcs.four{grid-template-columns:1fr}.time-card .tc{flex-direction:row;align-items:center;padding:10px 12px;text-align:left}.time-card .tc b{text-align:right;white-space:nowrap}}'; (global.document.head || global.document.documentElement).append(css); }
  global.SajuPlaces = { ABROAD: ABROAD, card: card, compute: compute, list: PLACES, lookup: lookup, shift: shift };
})(typeof window !== 'undefined' ? window : this);
