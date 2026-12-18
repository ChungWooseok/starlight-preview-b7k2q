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

  var SOFT = { wolha: 1, wolhyang: 1, cheonsu: 1 };
  var OPEN = {
    wolha: '달빛 아래에서 한 해를 한 장으로 펼쳐 드릴게요. 부드럽게, 천천히 따라와 보세요.',
    wolhyang: '살림 펴듯 차근차근, 가족과 돈 흐름까지 한 해를 한눈에 정리해 드릴게요.',
    cheonsu: '오래 살아 본 사람의 눈으로, 한 해의 큰 굽이를 찬찬히 짚어 드릴게요.',
    cheongun: '근거를 짚어 가며, 한 해의 흐름과 나아갈 방향을 깔끔히 정리해 드립니다.',
    taesan: '군더더기 없이 한 해의 요점만, 시기와 방향 위주로 짚어 드립니다.',
    cheongi: '하늘의 때를 따라 한 해의 결을 천천히 짚어 드리지요.'
  };
  var TAIL = {
    cheonsu: '서두를 것 없어요. 큰 강은 돌아서도 바다에 닿으니, 한 해를 길게 보고 마음을 느긋이 가지세요.',
    wolhyang: '살림에 보태려면 들어온 돈의 얼마를 먼저 떼어 둘지부터 정해 두세요.',
    taesan: '결정은 좋은 달에, 정리는 조심할 달에 하십시오. 시기를 어기면 비용이 커집니다.',
    cheongi: '오행의 순환이 그러하니, 서두르지 않고 때를 기다리는 것이 지혜이지요.'
  };  function build(f, teacherId) {
    var S = !!SOFT[teacherId];
    function R(formal, soft) { return S ? soft : formal; }
    var months = f.months || [];
    var male = f.sex === '남성', female = f.sex === '여성';
    var avg = function (a) { return a.length ? a.reduce(function (s, x) { return s + x.score; }, 0) / a.length : 0; };
    var h1 = months.filter(function (x) { return x.m <= 6; }), h2 = months.filter(function (x) { return x.m >= 7; });
    var a1 = avg(h1), a2 = avg(h2);
    var g1 = h1.slice().sort(function (a, b) { return b.score - a.score; })[0], g2 = h2.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var c1 = h1.filter(function (x) { return x.tone === 'care'; }).map(function (x) { return x.m; });
    var c2 = h2.filter(function (x) { return x.tone === 'care'; }).map(function (x) { return x.m; });
    var diff = a2 - a1, flow;
    if (Math.abs(diff) < 0.15) flow = R('상반기와 하반기의 힘이 비슷합니다. 한쪽에 몰리지 않고 꾸준히 가는 해이니, 연초에 세운 계획을 연말까지 같은 속도로 끌고 가십시오.', '상반기와 하반기의 힘이 비슷해요. 한쪽에 몰리지 않고 꾸준히 가는 해이니, 연초에 세운 계획을 연말까지 같은 걸음으로 이어 가세요.');
    else if (diff > 0) flow = R('상반기보다 하반기에 힘이 실립니다. 앞쪽은 준비하고 다지는 시간이니 서두르지 마시고, 뒤쪽에서 열매를 거두십시오. 큰 결정은 하반기로 미루는 편이 유리합니다.', '상반기보다 하반기에 힘이 실려요. 앞쪽은 준비하고 다지는 시간이니 서두르지 말고, 뒤쪽에서 열매를 거두세요. 큰 결정은 하반기로 미루는 편이 좋아요.');
    else flow = R('하반기보다 상반기에 힘이 실립니다. 앞쪽에서 서둘러 움직여 성과를 만들고, 뒤쪽에는 지키고 정리하는 데 무게를 두십시오. 새 일은 연초에 여는 편이 유리합니다.', '하반기보다 상반기에 힘이 실려요. 앞쪽에서 서둘러 움직여 성과를 만들고, 뒤쪽에는 지키고 정리하는 데 무게를 두세요. 새 일은 연초에 여는 편이 좋아요.');
    var halves = [
      { title: '상반기 (1~6월)', text: (g1 ? R('가장 힘이 좋은 달은 ' + g1.m + '월이며, 이때 밀어붙인 일이 한 해의 바탕이 됩니다. ', '가장 힘이 좋은 달은 ' + g1.m + '월이에요. 이때 밀어붙인 일이 한 해의 바탕이 돼요. ') : '') + (c1.length ? R('조심할 달은 ' + mlist(c1) + '입니다. 이 달에는 새 계약과 큰 지출을 한 박자 늦추십시오.', '조심할 달은 ' + mlist(c1) + '이에요. 이 달에는 새 계약과 큰 지출을 한 박자 늦추세요.') : R('특별히 눌리는 달은 없습니다.', '특별히 눌리는 달은 없어요.')) },
      { title: '하반기 (7~12월)', text: (g2 ? R('가장 힘이 좋은 달은 ' + g2.m + '월이며, 한 해의 결실을 확인하기 좋은 때입니다. ', '가장 힘이 좋은 달은 ' + g2.m + '월이에요. 한 해의 결실을 확인하기 좋은 때예요. ') : '') + (c2.length ? R('조심할 달은 ' + mlist(c2) + '입니다. 연말로 갈수록 무리한 확장보다 정리에 힘을 쓰십시오.', '조심할 달은 ' + mlist(c2) + '이에요. 연말로 갈수록 무리한 확장보다 정리에 힘을 쓰세요.') : R('특별히 눌리는 달은 없습니다.', '특별히 눌리는 달은 없어요.')) }
    ];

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
    function dom(key, fn, gN, cN, goodF, goodS, careF, careS, noGoodF, noGoodS, noCareF, noCareS, tailF, tailS) {
      var g = pick(months, fn, gN, 1), cr = pick(months, fn, cN, -1);
      var t = g.length ? R(mlist(g) + goodF, mlist(g) + goodS) : R(noGoodF, noGoodS);
      t += ' ' + (cr.length ? R(mlist(cr) + careF, mlist(cr) + careS) : R(noCareF, noCareS));
      return { key: key, text: t + ' ' + R(tailF, tailS) };
    }
    var domains = [
      dom('연애·인연', love, 2, 2,
        '은 인연의 기운이 들어오는 달입니다. 새 만남은 이때 자리를 넓히고, 이미 곁에 있는 사람과는 속마음을 말로 꺼내 보십시오.',
        '은 인연의 기운이 들어오는 달이에요. 새 만남은 이때 자리를 넓히고, 이미 곁에 있는 사람과는 속마음을 말로 꺼내 보세요.',
        '은 마음이 엇갈리기 쉬운 달입니다. 서운함은 그날 풀고, 연락을 미루지 마십시오.',
        '은 마음이 엇갈리기 쉬운 달이에요. 서운함은 그날 풀고, 연락을 미루지 마세요.',
        '인연이 뚜렷하게 열리는 달은 가려지지 않습니다. 대신 꾸준히 만나는 쪽이 맞습니다.', '인연이 뚜렷하게 열리는 달은 가려지지 않아요. 대신 꾸준히 만나는 쪽이 맞아요.',
        '특별히 조심할 달도 두드러지지 않습니다.', '특별히 조심할 달도 두드러지지 않아요.',
        '조급하게 정을 재촉하면 오히려 멀어집니다.', '조급하게 정을 재촉하면 오히려 멀어져요.'),
      dom('직장·일', work, 2, 2,
        '은 일에서 인정받고 한 칸 올라서기 좋은 달입니다. 미뤄 둔 제안과 보고는 이때 내놓으십시오.',
        '은 일에서 인정받고 한 칸 올라서기 좋은 달이에요. 미뤄 둔 제안과 보고는 이때 내놓으세요.',
        '은 부딪힘이나 압박이 커지는 달입니다. 감정적으로 답하지 말고 기록을 남기며 논리로 풀어 가십시오.',
        '은 부딪힘이나 압박이 커지는 달이에요. 감정적으로 답하지 말고 기록을 남기며 차근히 풀어 가세요.',
        '두드러지게 올라서는 달은 가려지지 않습니다. 맡은 일을 꾸준히 쌓는 해입니다.', '두드러지게 올라서는 달은 가려지지 않아요. 맡은 일을 꾸준히 쌓는 해예요.',
        '크게 부딪히는 달은 보이지 않습니다.', '크게 부딪히는 달은 보이지 않아요.',
        '이직·이동은 좋은 달에 맞추는 편이 안전합니다.', '이직이나 자리 이동은 좋은 달에 맞추는 편이 안전해요.'),
      dom('돈·사업', money, 2, 2,
        '은 재물 기회가 열리는 달입니다. 거래·계약·수입 늘리는 일을 이때 몰아 두십시오.',
        '은 재물 기회가 열리는 달이에요. 거래나 계약, 수입 늘리는 일을 이때 몰아 두세요.',
        '은 돈이 새거나 경쟁이 붙는 달입니다. 큰 지출과 보증은 미루십시오.',
        '은 돈이 새거나 경쟁이 붙는 달이에요. 큰 지출과 보증은 미루세요.',
        '재물이 확 열리는 달은 가려지지 않습니다. 작게 꾸준히 쌓으십시오.', '재물이 확 열리는 달은 가려지지 않아요. 작게 꾸준히 쌓으세요.',
        '특별히 새는 달도 두드러지지 않습니다.', '특별히 새는 달도 두드러지지 않아요.',
        '뒤의 재물운 다섯 가지와 함께 보십시오.', '뒤의 재물운 다섯 가지와 함께 보세요.'),
      dom('건강', health, 2, 3,
        '은 몸이 가벼워지는 달입니다. 미뤄 둔 운동이나 검진을 이때 시작하십시오.',
        '은 몸이 가벼워지는 달이에요. 미뤄 둔 운동이나 검진을 이때 시작하세요.',
        '은 무리하면 탈이 나기 쉬운 달입니다. 수면과 식사 시간을 지키고 과로를 피하십시오.',
        '은 무리하면 탈이 나기 쉬운 달이에요. 수면과 식사 시간을 지키고 과로를 피하세요.',
        '유난히 가벼운 달은 가려지지 않습니다.', '유난히 가벼운 달은 가려지지 않아요.',
        '특별히 무거운 달도 두드러지지 않습니다.', '특별히 무거운 달도 두드러지지 않아요.',
        '건강 풀이는 참고용이며, 증상이 반복되면 진료를 받으십시오.', '건강 풀이는 참고용이에요. 증상이 반복되면 꼭 진료를 받으세요.'),
      dom('여행·이사', move, 2, 2,
        '은 움직이기 좋은 달입니다. 여행·이사·큰 이동은 이때 잡으십시오.',
        '은 움직이기 좋은 달이에요. 여행이나 이사, 큰 이동은 이때 잡으세요.',
        '은 큰 이동을 미루는 편이 좋은 달입니다. 계약 전 꼼꼼히 확인하십시오.',
        '은 큰 이동을 미루는 편이 좋은 달이에요. 계약 전 꼼꼼히 확인하세요.',
        '이동이 특히 좋은 달은 가려지지 않습니다.', '이동이 특히 좋은 달은 가려지지 않아요.',
        '특별히 피할 달도 두드러지지 않습니다.', '특별히 피할 달도 두드러지지 않아요.',
        '이사 계약은 서류를 두 번 확인하십시오.', '이사 계약은 서류를 두 번 확인하세요.')
    ];

    var ys = f.year2027 || {};
    var jaeCount = (f.rc && f.rc.win) || 0;
    var dna = jaeCount >= 2 ? R('재물을 다루는 힘이 타고난 사주입니다. 돈이 오가는 일에 눈이 밝고, 쥐고 키우는 감각이 있습니다. 다만 잘 아는 만큼 욕심도 커지기 쉬우니 한도를 정해 두십시오.', '재물을 다루는 힘이 타고난 사주예요. 돈이 오가는 일에 눈이 밝고, 쥐고 키우는 감각이 있지요. 다만 잘 아는 만큼 욕심도 커지기 쉬우니 한도를 정해 두세요.')
      : jaeCount === 1 ? R('재물의 기운이 한 줄기 분명하게 있는 사주입니다. 크게 벌기보다 꾸준히 쌓을 때 힘이 납니다.', '재물의 기운이 한 줄기 분명하게 있는 사주예요. 크게 벌기보다 꾸준히 쌓을 때 힘이 나요.')
      : R('명식에 재물 기운이 도드라지지 않는 사주입니다. 한 번에 크게 버는 길보다 기술·신용으로 쌓아 가는 길이 맞습니다.', '명식에 재물 기운이 도드라지지 않는 사주예요. 한 번에 크게 버는 길보다 기술과 신용으로 쌓아 가는 길이 맞아요.');
    dna += f.strength === 'strong' ? R(' 내 힘이 강한 편이라 스스로 밀고 나가는 일에서 성과가 납니다.', ' 내 힘이 강한 편이라 스스로 밀고 나가는 일에서 성과가 나요.') : f.strength === 'weak' ? R(' 내 힘이 약한 편이라 혼자 무리하기보다 믿을 수 있는 사람·제도의 도움을 받는 쪽이 안전합니다.', ' 내 힘이 약한 편이라 혼자 무리하기보다 믿을 수 있는 사람이나 제도의 도움을 받는 쪽이 안전해요.') : R(' 내 힘이 균형 잡힌 편이라 무리 없이 기회를 고를 수 있습니다.', ' 내 힘이 균형 잡힌 편이라 무리 없이 기회를 고를 수 있어요.');
    var seasonScore = Object.keys(SEASONS).map(function (k) {
      var ms = months.filter(function (x) { return has(SEASONS[k], x.branch); });
      return { k: k, s: avg(ms) };
    }).sort(function (a, b) { return b.s - a.s; });
    var leak = pick(months, function (mo) { return (mo.stemGod === '겁재' ? 2 : 0) + (mo.branchGod === '겁재' ? 1 : 0) + (mo.stemRel === 'press' ? 1 : 0); }, 3, 1);
    var yg = [ys.stemGod, ys.branchGod];
    var now = (has(JAEUM, yg[0]) || has(JAEUM, yg[1])) ? R('2027년 세운에 재성이 들어와 있어 재물 기회가 열리는 해입니다. 기회가 오면 근거를 확인하고 잡으십시오.', '2027년 세운에 재성이 들어와 있어 재물 기회가 열리는 해예요. 기회가 오면 근거를 확인하고 잡으세요.')
      : (yg[0] === '겁재' || yg[1] === '겁재') ? R('2027년 세운에 겁재가 들어와 있어 지출과 경쟁이 늘 수 있는 해입니다. 큰 거래는 신중하게 가십시오.', '2027년 세운에 겁재가 들어와 있어 지출과 경쟁이 늘 수 있는 해예요. 큰 거래는 신중하게 가세요.')
      : R('2027년 세운은 재물이 크게 흔들리지도 폭발하지도 않는 해입니다. 계획대로 차분히 쌓는 쪽이 맞습니다.', '2027년 세운은 재물이 크게 흔들리지도 폭발하지도 않는 해예요. 계획대로 차분히 쌓는 쪽이 맞아요.');
    var wealth = [
      { key: '재물 타고난 힘', text: dna },
      { key: '모으기 좋은 계절', text: R('2027년 흐름에서 힘이 가장 좋은 계절은 ' + seasonScore[0].k + ', 그다음은 ' + seasonScore[1].k + '입니다. 이 계절에 수입을 늘리는 일을 모으고, ' + seasonScore[3].k + '에는 무리한 확장을 피하십시오.', '2027년 흐름에서 힘이 가장 좋은 계절은 ' + seasonScore[0].k + ', 그다음은 ' + seasonScore[1].k + '이에요. 이 계절에 수입을 늘리는 일을 모으고, ' + seasonScore[3].k + '에는 무리한 확장을 피하세요.') },
      { key: '돈이 새기 쉬운 때', text: (leak.length ? R(mlist(leak) + '에 지출이 늘거나 경쟁·부탁이 몰리기 쉽습니다. ', mlist(leak) + '에 지출이 늘거나 경쟁과 부탁이 몰리기 쉬워요. ') : R('특별히 새는 달이 두드러지지 않습니다. ', '특별히 새는 달이 두드러지지 않아요. ')) + R('보증·동업·큰 거래는 계약서와 조건을 글로 남겨 두십시오. 감정이 흔들릴 때는 큰돈을 움직이지 마십시오.', '보증이나 동업, 큰 거래는 계약서와 조건을 글로 남겨 두세요. 마음이 흔들릴 때는 큰돈을 움직이지 마세요.') },
      { key: '맞는 재테크 성향', text: f.strength === 'strong' ? R('스스로 판단해 움직이는 쪽이 맞습니다. 다만 한 곳에 몰지 말고 나누십시오. 이는 성향 참고이며 투자 권유가 아닙니다.', '스스로 판단해 움직이는 쪽이 맞아요. 다만 한 곳에 몰지 말고 나누세요. 성향 참고일 뿐 투자 권유는 아니에요.') : f.strength === 'weak' ? R('예금·적금처럼 지키는 쪽이 맞습니다. 빌려서 하는 투자는 피하십시오. 이는 성향 참고이며 투자 권유가 아닙니다.', '예금이나 적금처럼 지키는 쪽이 맞아요. 빌려서 하는 투자는 피하세요. 성향 참고일 뿐 투자 권유는 아니에요.') : R('지키는 돈과 굴리는 돈을 반반으로 나누는 균형형이 맞습니다. 이는 성향 참고이며 투자 권유가 아닙니다.', '지키는 돈과 굴리는 돈을 반반으로 나누는 균형형이 맞아요. 성향 참고일 뿐 투자 권유는 아니에요.') },
      { key: '지금의 재물운', text: now + (TAIL[teacherId] ? ' ' + TAIL[teacherId] : '') }
    ];

    var yb = f.P && f.P.year ? f.P.year.charAt(1) : '';
    var zodiac = null;
    if (yb && JI.indexOf(yb) >= 0) {
      var good = [], care = [];
      SAMHAP.forEach(function (g) { if (has(g, yb)) g.forEach(function (b) { if (b !== yb) good.push(b); }); });
      YUKHAP.forEach(function (g) { if (has(g, yb)) good.push(g[0] === yb ? g[1] : g[0]); });
      care.push(JI[(JI.indexOf(yb) + 6) % 12]);
      var nm = function (a) { return a.map(function (b) { return DDI[JI.indexOf(b)] + '띠'; }).join('·'); };
      zodiac = { own: DDI[JI.indexOf(yb)] + '띠', good: nm(good), care: nm(care) };
    }    return { open: OPEN[teacherId] || '', S: S, flow: flow, halves: halves, domains: domains, wealth: wealth, zodiac: zodiac };
  }
  global.SajuExtra = { build: build };
})(window);