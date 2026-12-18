/* 2027 한눈에 보기 — 사주 계산값(월별 십성·강약·세운)에서 규칙으로 뽑은 요약. 도사 말투 파일과 별개. */
(function (global) {
  'use strict';
  var JI = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var DDI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var SAMHAP = [['신', '자', '진'], ['해', '묘', '미'], ['인', '오', '술'], ['사', '유', '축']];
  var YUKHAP = [['자', '축'], ['인', '해'], ['묘', '술'], ['진', '유'], ['사', '신'], ['오', '미']];
  var SEASONS = { '봄': ['인', '묘', '진'], '여름': ['사', '오', '미'], '가을': ['신', '유', '술'], '겨울': ['해', '자', '축'] };
  var JAEUM = ['정재', '편재'], GWAN = ['정관', '편관'];

  function has(arr, x) { return arr.indexOf(x) >= 0; }
  function mlist(ms) { return ms.map(function (m) { return m + '월'; }).join('·'); }
  function pick(months, fn, n, sign) {
    var sc = months.map(function (mo) { return { m: mo.m, s: fn(mo) }; });
    var out = sc.filter(function (x) { return sign > 0 ? x.s > 0 : x.s < 0; })
      .sort(function (a, b) { return sign > 0 ? b.s - a.s || a.m - b.m : a.s - b.s || a.m - b.m; })
      .slice(0, n).map(function (x) { return x.m; }).sort(function (a, b) { return a - b; });
    return out;
  }
  function line(good, care, goodWord, careWord) {
    var s = '';
    s += good.length ? goodWord + ' ' + mlist(good) + '. ' : '뚜렷하게 좋은 달은 가려지지 않습니다. ';
    s += care.length ? careWord + ' ' + mlist(care) + '.' : '특별히 조심할 달도 두드러지지 않습니다.';
    return s;
  }

  function build(f) {
    var months = f.months || [];
    var male = f.sex === '남성', female = f.sex === '여성';
    var avg = function (a) { return a.length ? a.reduce(function (s, x) { return s + x.score; }, 0) / a.length : 0; };
    var h1 = months.filter(function (x) { return x.m <= 6; }), h2 = months.filter(function (x) { return x.m >= 7; });
    var a1 = avg(h1), a2 = avg(h2);
    var g1 = h1.slice().sort(function (a, b) { return b.score - a.score; })[0], g2 = h2.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var c1 = h1.filter(function (x) { return x.tone === 'care'; }).map(function (x) { return x.m; });
    var c2 = h2.filter(function (x) { return x.tone === 'care'; }).map(function (x) { return x.m; });
    var diff = a2 - a1, flow;
    if (Math.abs(diff) < 0.15) flow = '상반기와 하반기의 힘이 비슷합니다. 한쪽에 몰리지 않고 꾸준히 가는 해입니다.';
    else if (diff > 0) flow = '상반기보다 하반기에 힘이 실립니다. 앞쪽은 준비하고 다지는 시간, 뒤쪽에서 열매를 거두는 흐름입니다.';
    else flow = '하반기보다 상반기에 힘이 실립니다. 앞쪽에서 서둘러 움직이고, 뒤쪽에는 지키고 정리하는 쪽이 맞습니다.';
    var halves = [
      { title: '상반기 (1~6월)', text: (g1 ? '가장 힘이 좋은 달은 ' + g1.m + '월입니다. ' : '') + (c1.length ? '조심할 달은 ' + mlist(c1) + '입니다.' : '특별히 눌리는 달은 없습니다.') },
      { title: '하반기 (7~12월)', text: (g2 ? '가장 힘이 좋은 달은 ' + g2.m + '월입니다. ' : '') + (c2.length ? '조심할 달은 ' + mlist(c2) + '입니다.' : '특별히 눌리는 달은 없습니다.') }
    ];

    // 영역별
    var loveGods = male ? JAEUM : female ? GWAN : JAEUM.concat(GWAN);
    function godScore(mo, goodGods, badGods) {
      var s = 0;
      if (has(goodGods, mo.stemGod)) s += 2; if (has(goodGods, mo.branchGod)) s += 1;
      if (has(badGods, mo.stemGod)) s -= 2; if (has(badGods, mo.branchGod)) s -= 1;
      return s;
    }
    var money = function (mo) { return godScore(mo, JAEUM, ['겁재']); };
    var love = function (mo) { return godScore(mo, loveGods, male ? ['겁재'] : female ? ['상관'] : []); };
    var work = function (mo) { return godScore(mo, ['정관', '정인', '편관'], ['상관']) + (mo.tone === 'care' ? -0.5 : 0); };
    var health = function (mo) {
      var s = mo.stemRel === 'help' ? 1 : mo.stemRel === 'press' ? -2 : 0;
      var el = global.SajuReading && global.SajuReading.ELEM ? global.SajuReading.ELEM[mo.branch] : '';
      if (has(f.most || [], el)) s -= 1;
      return s;
    };
    var moveBr = ['인', '신', '사', '해'];
    var move = function (mo) { return (has(moveBr, mo.branch) ? 2 : 0) + (mo.tone === 'care' ? -2 : mo.tone === 'good' ? 1 : 0); };
    var domains = [
      { key: '연애·인연', text: line(pick(months, love, 2, 1), pick(months, love, 2, -1), '인연의 기운이 좋은 달은', '마음이 엇갈리기 쉬운 달은') },
      { key: '직장·일', text: line(pick(months, work, 2, 1), pick(months, work, 2, -1), '인정받고 올라서기 좋은 달은', '부딪힘이나 압박이 큰 달은') },
      { key: '돈·사업', text: line(pick(months, money, 2, 1), pick(months, money, 2, -1), '재물 기회가 열리는 달은', '새는 돈·경쟁을 조심할 달은') },
      { key: '건강', text: line(pick(months, health, 2, 1), pick(months, health, 3, -1), '몸이 가벼운 달은', '무리하면 탈이 나기 쉬운 달은') + ' 건강 풀이는 참고용입니다.' },
      { key: '여행·이사', text: line(pick(months, move, 2, 1), pick(months, move, 2, -1), '움직이기 좋은 달은', '큰 이동은 미루는 게 좋은 달은') }
    ];

    // 재물
    var ys = f.year2027 || {};
    var jaeCount = (f.rc && f.rc.win) || 0;
    var dna = jaeCount >= 2 ? '재물을 다루는 힘이 타고난 사주입니다. 돈이 오가는 일에 눈이 밝고, 쥐고 키우는 감각이 있습니다.'
      : jaeCount === 1 ? '재물의 기운이 한 줄기 분명하게 있는 사주입니다. 크게 벌기보다 꾸준히 쌓을 때 힘이 납니다.'
      : '명식에 재물 기운이 도드라지지 않는 사주입니다. 한 번에 크게 버는 길보다 기술·신용으로 쌓아 가는 길이 맞습니다.';
    dna += f.strength === 'strong' ? ' 내 힘이 강한 편이라 스스로 밀고 나가는 일에서 성과가 납니다.' : f.strength === 'weak' ? ' 내 힘이 약한 편이라 혼자 무리하기보다 믿을 수 있는 사람·제도의 도움을 받는 쪽이 안전합니다.' : ' 내 힘이 균형 잡힌 편이라 무리 없이 기회를 고를 수 있습니다.';
    var seasonScore = Object.keys(SEASONS).map(function (k) {
      var ms = months.filter(function (x) { return has(SEASONS[k], x.branch); });
      return { k: k, s: avg(ms) };
    }).sort(function (a, b) { return b.s - a.s; });
    var leak = pick(months, function (mo) { return (mo.stemGod === '겁재' ? 2 : 0) + (mo.branchGod === '겁재' ? 1 : 0) + (mo.stemRel === 'press' ? 1 : 0); }, 3, 1);
    var yg = [ys.stemGod, ys.branchGod];
    var now = (has(JAEUM, yg[0]) || has(JAEUM, yg[1])) ? '2027년 세운에 재성이 들어와 있어 재물 기회가 열리는 해입니다. 기회가 오면 근거를 확인하고 잡으세요.'
      : (yg[0] === '겁재' || yg[1] === '겁재') ? '2027년 세운에 겁재가 들어와 있어 지출과 경쟁이 늘 수 있는 해입니다. 큰 거래는 신중하게 가세요.'
      : '2027년 세운은 재물이 크게 흔들리지도 폭발하지도 않는 해입니다. 계획대로 차분히 쌓는 쪽이 맞습니다.';
    var wealth = [
      { key: '재물 타고난 힘', text: dna },
      { key: '모으기 좋은 계절', text: '2027년 흐름에서 힘이 가장 좋은 계절은 ' + seasonScore[0].k + ', 그다음은 ' + seasonScore[1].k + '입니다. ' + seasonScore[3].k + '에는 무리한 확장을 피하세요.' },
      { key: '돈이 새기 쉬운 때', text: (leak.length ? mlist(leak) + '에 지출이 늘거나 경쟁·부탁이 몰리기 쉽습니다. ' : '특별히 새는 달이 두드러지지 않습니다. ') + '보증·동업·큰 거래는 계약서와 조건을 글로 남겨 두세요.' },
      { key: '맞는 재테크 성향', text: f.strength === 'strong' ? '스스로 판단해 움직이는 쪽이 맞습니다. 다만 한 곳에 몰지 말고 나누세요.' : f.strength === 'weak' ? '예금·적금처럼 지키는 쪽이 맞습니다. 빌려서 하는 투자는 피하세요.' : '지키는 돈과 굴리는 돈을 반반으로 나누는 균형형이 맞습니다.' },
      { key: '지금의 재물운', text: now }
    ];

    // 띠 궁합
    var yb = f.P && f.P.year ? f.P.year.charAt(1) : '';
    var zodiac = null;
    if (yb && JI.indexOf(yb) >= 0) {
      var good = [], care = [];
      SAMHAP.forEach(function (g) { if (has(g, yb)) g.forEach(function (b) { if (b !== yb) good.push(b); }); });
      YUKHAP.forEach(function (g) { if (has(g, yb)) good.push(g[0] === yb ? g[1] : g[0]); });
      care.push(JI[(JI.indexOf(yb) + 6) % 12]);
      var nm = function (a) { return a.map(function (b) { return DDI[JI.indexOf(b)] + '띠'; }).join('·'); };
      zodiac = { own: DDI[JI.indexOf(yb)] + '띠', good: nm(good), care: nm(care) };
    }
    return { flow: flow, halves: halves, domains: domains, wealth: wealth, zodiac: zodiac };
  }
  global.SajuExtra = { build: build };
})(window);