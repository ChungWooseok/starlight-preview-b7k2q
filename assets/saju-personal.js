/* 사주도사 — 193호 클라이언트 맞춤 풀이 확장 (2026-12-21)
   · 서버 AI API 없이 브라우저에서 계산한 명식(생년월일·오행·십성·대운·세운·월주)으로
     사람마다 다른 문장을 조합합니다. (정적 복붙 문장 탈출용)
   · 고민 질문(최대 200자)의 키워드를 읽어 도사 말투로 답장을 만듭니다.
   · 실제 서버 AI(15,000자)는 Cloudflare Pages 함수 /api/reading 에서 같은 결과 위에 덧붙입니다. */
(function (global) {
  'use strict';
  var R = global.SajuReading;
  if (!R) return;

  var CAN = R.CAN, JI = R.JI;
  var EL_WORD = R.EL_WORD, EL_HANJA = R.EL_HANJA, EL_ORDER = R.EL_ORDER;
  var REL_WORD = R.REL_WORD;

  function josa(w, a, b) { return R.josa(w, a, b); }
  function eul(w) { return R.eul(w); }
  function hae(w) { return R.hae(w); }
  function ieyo(w) { return R.ieyo(w); }
  function mlist(ms) { return (ms && ms.length) ? ms.map(function (m) { return m + '월'; }).join('·') : '뚜렷이 꼽히는 달 없음'; }
  function hanja2(gz) { return R.hanjaOf(gz); }

  /* 말투 그룹: 해요체(H) / 합니다체(D) / 하십시오체(S: 태산) */
  function toneOf(teacherId) {
    if (teacherId === 'wolha' || teacherId === 'wolhyang' || teacherId === 'cheonsu') return 'H';
    if (teacherId === 'taesan') return 'S';
    return 'D';
  }
  function fill(s, T) {
    return s.replace(/\{IDA\}/g, T === 'H' ? '이에요' : '입니다')
      .replace(/\{HA\}/g, T === 'H' ? '해요' : '합니다')
      .replace(/\{DA\}/g, T === 'H' ? '돼요' : '됩니다')
      .replace(/\{ITDA\}/g, T === 'H' ? '있어요' : '있습니다')
      .replace(/\{EOPDA\}/g, T === 'H' ? '없어요' : '없습니다')
      .replace(/\{JIDA\}/g, T === 'H' ? '지요' : '지요');
  }
  function teacherTail(teacherId) {
    var tails = {
      wolha: '달빛 아래 오래 두고 곱씹어 보시면 좋겠어요.',
      cheongun: '담백하게 한 가지만 기억하시면 됩니다.',
      wolhyang: '살림살이에 바로 써먹을 수 있는 말로 풀어 드렸어요.',
      taesan: '돌려 말하지 않았습니다. 이 한 줄을 기준으로 삼으십시오.',
      cheonsu: '서두르지 않아도 괜찮아요. 천천히 곁을 지켜 드릴게요.',
      cheongi: '하늘의 이치는 늘 한 걸음 뒤에서 드러나는 법이지요.'
    };
    return tails[teacherId] || tails.wolhyang;
  }
  function teacherDirective(teacherId) {
    var d = {
      wolha: ['오늘 밤 잠자리에 들기 전, 그 질문을 한 줄로 적어 보세요.', '내일 아침 달빛처럼 맑은 얼굴로 다시 꺼내 보세요.'],
      cheongun: ['질문을 종이에 한 문장으로 적으십시오.', '그 문장에서 내가 정할 수 있는 것과 남이 정할 것을 나누면 답이 보입니다.'],
      wolhyang: ['가장 가까운 한 사람에게 오늘 한 번 물어보세요.', '생활의 시간표에 그 일을 넣을 자리가 있는지부터 살펴보세요.'],
      taesan: ['오늘 안에 확인할 수 있는 사실부터 하나 확인하십시오.', '결정은 그 사실을 본 다음에 내리십시오.'],
      cheonsu: ['숨을 한 번 고르고, 그 질문이 언제부터 마음에 있었는지 떠올려 보세요.', '한 달 뒤의 나에게 보내는 편지처럼 적어 두세요.'],
      cheongi: ['질문을 펼쳐 놓고, 바뀔 수 있는 것과 바뀌지 않는 것을 나눠 보십시오.', '한 달 뒤에 다시 읽어 보면 답이 절반쯤 와 있을 것입니다.']
    };
    return d[teacherId] || d.wolhyang;
  }
  function teacherVoiceLine(teacherId, f) {
    var v = {
      wolha: '마음에 남은 질문은 그 자체로 손님의 달빛이에요. ' + f.dayStem + '(' + f.dayHanja + ') 일간의 결로 천천히 읽어 드릴게요.',
      cheongun: f.dayStem + '(' + f.dayHanja + ')' + josa(f.dayStem, '은', '는') + ' 일간의 중심입니다. 질문의 답도 이 중심에서 찾습니다.',
      wolhyang: '손님의 일간은 ' + f.dayStem + '(' + f.dayHanja + ')' + ieyo(f.dayStem) + '. 살림 보듯 하나씩 따져 볼게요.',
      taesan: f.dayStem + '(' + f.dayHanja + ') 일간을 중심으로 분명하게 말씀드립니다.',
      cheonsu: f.dayStem + '(' + f.dayHanja + ') 일간, 넓은 마음으로 질문을 품고 읽어 볼게요.',
      cheongi: '하늘의 기운을 읽어 보면 손님의 중심은 ' + f.dayStem + '(' + f.dayHanja + ')' + ieyo(f.dayStem) + '. 차분히 풀어 드리지요.'
    };
    return v[teacherId] || v.wolhyang;
  }

  /* 십성 다섯 묶음 수 구하기 */
  function groupCounts(f) {
    var g = { same: 0, help: 0, grow: 0, win: 0, press: 0 };
    var t = f.tenGods || {};
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var x = t[k]; if (!x) return;
      if (x.stemGod && x.stemGod !== '일간' && R.GOD_GROUP[x.stemGod]) g[R.GOD_GROUP[x.stemGod]]++;
      if (x.branchGod && R.GOD_GROUP[x.branchGod]) g[R.GOD_GROUP[x.branchGod]]++;
    });
    return g;
  }
  function relOfEl(me, x) { return R.rel(me, x); }
  function strengthWord(s) { return s === 'strong' ? '신강(강한 편)' : s === 'weak' ? '신약(여린 편)' : '중화(고른 편)'; }
  function pillarOf(f, k) {
    var rows = f.pillarRows || [];
    for (var i = 0; i < rows.length; i++) if (rows[i].key === k) return rows[i];
    return null;
  }
  function pillarKo(k) { return ({ year: '년주', month: '월주', day: '일주', hour: '시주' })[k] || k; }

  /* ── 고민 질문 분류 ── */
  var CATS = [
    { key: 'money', kw: ['돈', '재물', '재산', '월급', '수입', '지출', '투자', '주식', '코인', '부동산', '적금', '저축', '대출', '빚', '사업', '창업', '매출', '환율', '금리', '보험', '연금', '복권', '물타기', '손절', '수익'] },
    { key: 'work', kw: ['일', '직장', '이직', '취업', '면접', '진로', '커리어', '승진', '퇴사', '회사', '상사', '업무', '프로젝트', '시험', '공부', '유학', '자격증', '대학', '입시', '학업', '사업체', '명퇴', '정년'] },
    { key: 'love', kw: ['연애', '결혼', '사랑', '이별', '이혼', '재회', '배우자', '남자친구', '여자친구', '남친', '여친', '소개팅', '썸', '고백', '짝'] },
    { key: 'family', kw: ['가족', '부모', '어머니', '아버지', '자녀', '아이', '아들', '딸', '형제', '자매', '시댁', '처가', '친척', '집안', '부부', '손주'] },
    { key: 'health', kw: ['건강', '병', '아프', '수술', '치료', '다이어트', '수면', '불면', '우울', '불안', '스트레스', '피로', '운동', '혈압', '혈당', '검진'] },
    { key: 'relation', kw: ['관계', '친구', '인간관계', '갈등', '오해', '화해', '모임', '소통', '이웃', '동료', '사람'] },
    { key: 'move', kw: ['이사', '이민', '여행', '해외', '이동', '전학', '전근', '발령', '귀국', '유학생'] },
    { key: 'contract', kw: ['소송', '분쟁', '계약', '매매', '임대', '보증금', '전세', '월세', '합의', '재판', '법률', '고소'] }
  ];
  function detectCategory(q) {
    var s = String(q || '');
    var best = null, bestN = 0;
    CATS.forEach(function (c) {
      var n = 0;
      c.kw.forEach(function (k) { if (s.indexOf(k) >= 0) n++; });
      if (n > bestN) { bestN = n; best = c.key; }
    });
    // When a customer names a family member and describes a conversation or conflict,
    // keep the answer about that relationship even if a secondary money keyword appears.
    if (/(어머니|아버지|부모|자녀|아들|딸|형제|자매|남편|아내|시댁|처가)/.test(s) && /(말|대화|다투|갈등|서운|관계|싸우|문제)/.test(s)) best = 'family';
    return best || 'general';
  }

  var CAT_ADVICE = {
    money: [
      '돈 문제는 감이 아니라 숫자로 판단하십시오. 이 사주는 {STR}이라, 수입이 들어올 때와 지출이 새는 때의 리듬이 다릅니다. {GOOD}에는 계획을 세우고 {CARE}에는 큰 지출을 한 번 더 늦추는 편이 안전합니다.',
      '올해 {YEAR} 기운은 재물 자리에서 {YGOD}으로 들어옵니다. 작은 금액이라도 들어온 날과 나간 날을 적어 두면, 반복되는 새는 자리가 눈에 보이기 시작합니다.',
      '투자나 큰 지출은 잃어도 생활이 흔들리지 않는 범위를 먼저 정하고, 그 기준을 종이에 적어 두십시오. 기준을 적은 뒤에는 결론을 하루 뒤로 미뤄 보는 습관이 이 사주의 돈 그릇을 지켜 줍니다.'
    ],
    work: [
      '일의 흐름은 {YEAR}년 {YGOD} 기운과 닿아 있습니다. 이 사주는 {STR}이라, 맡은 일을 밀고 나가는 힘과 주변의 기운을 읽는 힘이 함께 있습니다. {GOOD}에는 새 일을 벌이고 {CARE}에는 마무리와 정리를 우선하십시오.',
      '이직이나 새로운 시작은 조건표를 만들어 비교해 보십시오. 하는 일, 사람, 시간, 보상의 네 칸을 적고, 내가 가장 양보할 수 없는 한 칸을 먼저 정하면 답이 또렷해집니다.',
      '가장 가까운 상사나 동료와 한 달에 한 번은 기대하는 바를 말로 맞춰 보십시오. 말로 확인한 약속은 오해를 줄이고, 손님이 가진 {DAYEL} 기운의 장점을 주변도 알아보게 합니다.'
    ],
    love: [
      '인연은 감정의 크기보다 리듬이 맞는지가 중요합니다. 이 사주는 {STR}이고, 관계에서 {RELSAME} 기운이 {RCSAME}개 놓여 있습니다. {GOOD}에는 마음을 먼저 표현하고 {CARE}에는 큰 이야기를 하루 뒤로 미뤄 보십시오.',
      '상대의 말을 듣는 시간과 내 생각을 말하는 시간을 비슷하게 나눠 보십시오. 질문 하나에 세 문장으로 답하는 연습이 관계의 온도를 오래 유지하게 합니다.',
      '아직 짝이 없다면 {GOOD}에 아는 사람의 소개나 함께 배우는 자리에 나가 보십시오. 첫 만남에서는 마음을 다 보이기보다 세 번은 만나 보고 판단하는 편이 좋습니다.'
    ],
    family: [
      '가족 사이에서는 결론보다 순서가 중요합니다. 이 사주는 {STR}이라, 집안의 기대를 혼자 감당하려는 마음이 생기기 쉽습니다. {CARE}에는 돈 이야기나 큰 결정을 미루고 {GOOD}에 차분히 꺼내 보십시오.',
      '서운한 일은 “당신이 왜 그래”가 아니라 “나는 이랬으면 좋겠어”로 말해 보십시오. 가족이 함께 정하는 작은 약속 하나가 오래 가는 힘을 만듭니다.',
      '부모나 자녀의 일로 고민이 될수록 내가 바꿀 수 있는 일과 그렇지 않은 일을 나눠 보십시오. 내 몫으로 남겨 둘 여유가 생기면 가족 사이의 말도 부드러워집니다.'
    ],
    health: [
      '건강은 참는 것으로 해결되지 않습니다. 이 사주는 {MOST} 기운이 가장 많이 들어와 있고 {FEW} 기운이 적은 편입니다. {CARE}에는 일정을 줄이고 잠을 먼저 챙기십시오. 불편함이 오래가면 병원 진료를 미루지 마십시오.',
      '하루 20분 걷기처럼 작게 시작할 수 있는 일을 고르고, 수면 시간을 먼저 일정하게 맞춰 보십시오. 몸의 신호를 적는 습관은 이 사주를 지키는 좋은 약이 됩니다.',
      '이 풀이는 참고 자료이며 진단을 대신하지 않습니다. 통증이나 이상이 있으면 의사와 상담하고, 치료 계획은 전문가의 말을 우선하십시오.'
    ],
    relation: [
      '관계의 문제는 상대를 바꾸려 할수록 무거워집니다. 이 사주는 {STR}이고 관계를 돕는 기운이 {RCHELP}개 있습니다. {GOOD}에 마음을 열고 {CARE}에는 말을 한 번 더 고른 뒤 꺼내 보십시오.',
      '오해가 생겼을 때는 사실과 내가 느낀 감정을 나눠서 말해 보십시오. “그때 이런 일이 있었고, 나는 이렇게 느꼈어”라는 순서가 갈등을 줄입니다.',
      '모든 사람과 가까워지려 하기보다, 함께 있으면 에너지가 나는 사람을 곁에 두십시오. 거리를 두는 것도 관계를 지키는 방법입니다.'
    ],
    move: [
      '이동은 준비의 순서가 중요합니다. 이 사주는 {STR}이라, 떠나는 일은 결단이 빠르고 챙기는 일은 한 박자 늦을 수 있습니다. {GOOD}에 알아보고 {CARE}에 계약과 날짜를 확인하십시오.',
      '이사나 이동을 앞두고는 수입, 비용, 시간표를 한 장에 적어 보십시오. 가족이 있다면 역할을 나눠 맡고, 다음 달에는 서로 바꿔 보는 것이 좋습니다.',
      '낯선 곳에서는 첫 한 달을 적응 기간으로 두고 무리한 결정을 미루십시오. 작은 습관 하나를 그대로 가져가면 새 자리에서도 중심을 지키기 쉽습니다.'
    ],
    contract: [
      '계약이나 분쟁은 말보다 기록이 앞섭니다. 이 사주는 {STR}이라, 서두르면 조건을 놓치기 쉽습니다. 서명 전에 날짜와 금액과 예외 조건을 세 번 확인하십시오.',
      '상대와 주고받은 문서와 대화를 날짜 순으로 정리해 두십시오. 감정이 오르는 날에는 답장을 보내지 말고 하루 뒤에 다시 읽으십시오.',
      '법적인 분쟁은 변호사나 전문가의 도움을 받으십시오. 이 풀이는 참고이며 법률 판단을 대신하지 않습니다.'
    ],
    general: [
      '질문의 답은 이미 사주 안에 씨앗으로 놓여 있습니다. 이 사주는 {STR}이고 2027년에는 {YGOD} 기운이 들어옵니다. {GOOD}에는 실행하고 {CARE}에는 한 박자 쉬어 가는 것이 좋습니다.',
      '결정 앞에서는 바꿀 수 있는 것과 바꿀 수 없는 것을 나눠 보십시오. 오늘 확인할 수 있는 사실을 하나 적고, 그 사실을 본 다음에 결론을 내리면 마음이 덜 흔들립니다.',
      '한 달 뒤의 나에게 이 질문을 다시 보여 주십시오. 그때 달라진 점을 세어 보면, 답이 어느 쪽으로 기울어 있는지 스스로 알게 됩니다.'
    ]
  };

  function qFill(tpl, f, T) {
    var rc = f.rc || {};
    return fill(tpl
      .replace(/\{STR\}/g, strengthWord(f.strength))
      .replace(/\{GOOD\}/g, mlist(f.goodMs))
      .replace(/\{CARE\}/g, mlist(f.careMs))
      .replace(/\{YEAR\}/g, '2027')
      .replace(/\{YGOD\}/g, f.year2027 ? f.year2027.stemGod : '세운')
      .replace(/\{MOST\}/g, EL_WORD[f.most[0]])
      .replace(/\{FEW\}/g, EL_WORD[f.few[0]])
      .replace(/\{DAYEL\}/g, EL_WORD[f.dayEl])
      .replace(/\{RELSAME\}/g, REL_WORD.same)
      .replace(/\{RCSAME\}/g, String(rc.same || 0))
      .replace(/\{RCHELP\}/g, String(rc.help || 0)), T);
  }

  /* 고민 질문 답장: 500~800자 */
  function buildReply(f, teacherId, question) {
    var q = String(question || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (!q) return null;
    var T = toneOf(teacherId);
    var cat = detectCategory(q);
    var gc = groupCounts(f);
    var topGod = (f.topGodsOnly && f.topGodsOnly[0]) || (f.topGods && f.topGods[0]) || '정재';
    var paras = [];
    var open = teacherVoiceLine(teacherId, f) + ' “' + q + '” 하고 물으셨으니, 그 질문을 중심에 두고 명식을 견주어 보겠습니다.';
    paras.push(open);
    paras.push(fill('먼저 이 사주의 중심은 ' + f.dayStem + '(' + f.dayHanja + ')' + josa(f.dayStem, '은', '는') + ' ' + EL_WORD[f.dayEl] + ' 기운입니다. 여덟 글자(시각을 모르시면 여섯 글자)의 오행을 세어 보면 ' + EL_ORDER.map(function (e) { return EL_WORD[e] + ' ' + f.counts[e] + '개'; }).join(', ') + '이고, ' + (f.missing.length ? EL_WORD[f.missing[0]] + ' 기운은 아예 없습니다.' : '다섯 기운이 모두 자리를 잡고 있습니다.') + ' 나를 돕는 기운이 ' + f.support + '개, 밖으로 쓰는 기운이 ' + f.drain + '개여서 ' + strengthWord(f.strength) + '으로 읽었습니다.', T));
    paras.push(fill('십성으로 보면 ‘' + topGod + '’ 자리가 눈에 띄고, 비겁 ' + gc.same + '개 · 식상 ' + gc.grow + '개 · 재성 ' + gc.win + '개 · 관성 ' + gc.press + '개 · 인성 ' + gc.help + '개가 놓여 있습니다. 이 결은 이 질문에서 ' + (cat === 'money' ? '돈을 대하는 속도와 기준' : cat === 'work' ? '일의 방향과 책임의 크기' : cat === 'love' ? '마음을 표현하는 방식' : cat === 'family' ? '집안에서 맡는 역할' : cat === 'health' ? '몸에 힘이 들어가는 자리' : cat === 'relation' ? '사람 사이의 거리' : cat === 'move' ? '새 자리에 적응하는 속도' : cat === 'contract' ? '약속을 확인하는 습관' : '결정을 내리는 순서') + '에 그대로 드러납니다.', T));
    paras.push(fill('2027년은 ' + (f.year2027 ? f.year2027.gz + '(' + f.year2027.hanja + ')' : '정미') + '년으로, 손님께는 ‘' + f.year2027.stemGod + '’ 기운이 들어오는 해입니다. ' + (f.dwCur ? '지금은 ' + f.dwCur.gapja + '(' + f.dwCur.hanja + ') 대운의 ' + f.dwCur.from + '~' + f.dwCur.to + ' 구간 안에 있습니다. ' : '') + '힘을 쓰기 좋은 달은 ' + mlist(f.goodMs) + ', 한 박자 조심할 달은 ' + mlist(f.careMs) + '입니다.', T));
    var advice = CAT_ADVICE[cat] || CAT_ADVICE.general;
    advice.forEach(function (tpl) { paras.push(qFill(tpl, f, T)); });
    var d = teacherDirective(teacherId);
    paras.push(d[0] + ' ' + d[1] + ' ' + teacherTail(teacherId));

    /* 길이 보정: 500~800자 */
    var total = function () { return paras.join('\n').replace(/\n/g, '').length; };
    var extra = [
      fill('한 가지 더: 태어난 달은 ' + (f.monthBranch || '') + '(' + (f.monthBranchHanja || '') + ')의 ' + (f.season || '계절') + '이라, 마음에도 그 계절의 결이 흐릅니다.', T),
      fill('명식의 년주 ' + f.P.year + ', 월주 ' + f.P.month + ', 일주 ' + f.P.day + (f.P.hour ? ', 시주 ' + f.P.hour : '') + '을 차례로 견주어 보면 질문의 답이 더 또렷해집니다.', T)
    ];
    var i = 0;
    while (total() < 500 && i < extra.length) { paras.splice(paras.length - 1, 0, extra[i++]); }
    /* 800자 넘으면 마지막 문장을 잘라 맞춘다 */
    if (total() > 800) {
      var joined = paras.join(' ');
      if (joined.length > 800) {
        var cut = joined.slice(0, 799);
        cut = cut.replace(/\s+\S*$/, '');
        if (!/[.!?]$/.test(cut)) cut += '.';
        paras = [cut];
      }
    }
    return { category: cat, quote: q, paras: paras, text: paras.join(' '), chars: paras.join(' ').length };
  }

  /* ── 월별 추가 문단 (달마다 다른 근거) ── */
  function monthExtra(f, teacherId, mo) {
    var T = toneOf(teacherId);
    var src = null;
    (f.months || []).forEach(function (x) { if (x.m === mo.m) src = x; });
    if (!src) return '';
    var relWord = REL_WORD[src.stemRel] || '흐름';
    var scoreWord = src.score >= 5 ? '힘을 주기 좋은' : src.score <= 2.2 ? '조금 조심하며 가는' : '무난히 흐르는';
    return fill('명식에 견주면 이 달의 하늘 ' + src.stem + '(' + src.stemHanja + ')' + josa(src.stem, '은', '는') + ' ' + src.stemGod + ', 땅 ' + src.branch + '(' + src.branchHanja + ')' + josa(src.branch, '은', '는') + ' ' + src.branchGod + ' 자리입니다. ' + src.startM + '월 ' + src.startD + '일 ' + src.startName + '부터 ' + src.endM + '월 ' + src.endD + '일 ' + src.endName + ' 전까지가 ' + src.m + '월 절기의 자리이고, ‘' + relWord + '’의 결로 보아 ' + scoreWord + ' 달(' + src.toneLabel + ')로 읽었습니다. ' + teacherTail(teacherId), T);
  }

  /* ── 기존 장에 들어갈 명식 맞춤 문단 ── */
  function chartLine(f) {
    return '년주 ' + f.P.year + ' · 월주 ' + f.P.month + ' · 일주 ' + f.P.day + (f.P.hour ? ' · 시주 ' + f.P.hour : '') + ' — 오행 ' + EL_ORDER.map(function (e) { return EL_WORD[e] + ' ' + f.counts[e]; }).join('·') + '으로 ' + strengthWord(f.strength) + '입니다.';
  }

  function buildExtras(f, teacherId, plan) {
    var T = toneOf(teacherId);
    var gc = groupCounts(f);
    var out = [];
    var top = (f.topGodsOnly && f.topGodsOnly[0]) || (f.topGods && f.topGods[0]) || '정재';
    var secondGod = (f.topGods && f.topGods[1]) || top;
    out.push({
      key: 'chart',
      title: '명식 여섯 글자·여덟 글자 한 자씩',
      paras: (function () {
        var ps = [fill('이 사주의 명식은 ' + chartLine(f) + ' 이제 네 기둥을 한 자씩 짚어 보겠습니다.', T)];
        ['year', 'month', 'day', 'hour'].forEach(function (k) {
          var p = pillarOf(f, k) || f.pillarRows.filter(function (r) { return r.key === k; })[0];
          var ko = pillarKo(k);
          if (!p || p.empty) {
            ps.push(fill(ko + '는 태어난 시각을 몰라 비워 두었습니다. 시주는 짐작해 채우지 않고, 나머지 기둥으로만 읽습니다.', T));
            return;
          }
          var role = ({ year: '어린 시절과 집안의 뿌리', month: '일터와 부모·형제의 자리', day: '나 자신과 배우자의 자리', hour: '늦은 삶과 자녀·결실의 자리' })[k];
          ps.push(fill(ko + ' ' + p.gz + '(' + p.stemHanja + p.branchHanja + ')' + josa(ko, '은', '는') + ' 하늘 ' + p.stem + '(' + p.stemHanja + ')' + josa(p.stem, '은', '는') + ' ' + p.stemGod + ', 땅 ' + p.branch + '(' + p.branchHanja + ')' + josa(p.branch, '은', '는') + ' ' + p.branchGod + ' 자리입니다. ' + EL_WORD[p.stemEl] + ' 기운과 ' + EL_WORD[p.branchEl] + ' 기운이 ' + role + '에서 ' + REL_WORD[relOfEl(f.dayEl, p.stemEl)] + ' 쪽으로 작용합니다.', T));
        });
        ps.push(fill('이렇게 네 기둥의 십성을 합치면 ‘' + top + '’ 자리가 가장 눈에 띄고, 그다음으로 ‘' + secondGod + '’ 자리가 받칩니다. ' + teacherTail(teacherId), T));
        return ps;
      })()
    });
    out.push({
      key: 'sipsung',
      title: '십성으로 본 다섯 기운의 균형',
      paras: (function () {
        var names = { same: '비겁(比劫) — 나와 같은 기운', grow: '식상(食傷) — 표현하고 키우는 기운', win: '재성(財星) — 결과와 돈을 다루는 기운', press: '관성(官星) — 책임과 약속의 기운', help: '인성(印星) — 배움과 보호의 기운' };
        var desc = {
          same: '자기 의지와 주관이 세어 남에게 맡기기보다 직접 하려는 힘으로 나타납니다.',
          grow: '생각을 말과 행동으로 꺼내고 재주를 펼치는 쪽으로 나타납니다.',
          win: '현실의 결과와 숫자를 살피고 성과를 챙기는 쪽으로 나타납니다.',
          press: '원칙과 규율을 지키며 책임을 지려는 쪽으로 나타납니다.',
          help: '생각을 깊게 하고 나를 돌보며 다음을 준비하는 쪽으로 나타납니다.'
        };
        var ps = [fill('십성은 일간을 중심으로 여덟 글자의 관계를 다섯 묶음으로 나눈 것입니다. 이 사주에서는 비겁 ' + gc.same + '개, 식상 ' + gc.grow + '개, 재성 ' + gc.win + '개, 관성 ' + gc.press + '개, 인성 ' + gc.help + '개로 세어졌습니다.', T)];
        ['same', 'grow', 'win', 'press', 'help'].forEach(function (k) {
          var cnt = gc[k];
          ps.push(fill((names[k] || k) + josa(names[k] || k, '은', '는') + ' ' + cnt + '개입니다. ' + (cnt >= 2 ? '두 자리 이상으로 힘이 실려 ' + desc[k] : cnt === 1 ? '한 자리로 놓여 ' + desc[k] : '이 사주에는 자리가 드러나지 않아, ' + (k === 'win' ? '돈은 쫓기보다 들어오는 흐름을 관리하는 쪽이 편합니다.' : k === 'press' ? '책임을 혼자 떠안기보다 나누는 연습이 필요합니다.' : k === 'help' ? '혼자 오래 고민하기보다 주변에 묻고 배우는 자리를 일부러 만들어야 합니다.' : k === 'grow' ? '생각을 밖으로 꺼내는 연습이 힘이 됩니다.' : '내 뜻을 말로 세우는 연습이 힘이 됩니다.')), T));
        });
        ps.push(fill('가장 많은 묶음은 ‘' + top + '’ 쪽이고, 보완이 필요한 묶음은 ‘' + relWordForMin(gc) + '’ 쪽입니다. ' + teacherTail(teacherId), T));
        return ps;
      })()
    });
    out.push({
      key: 'element',
      title: '오행의 흐름과 부족한 기운 채우기',
      paras: (function () {
        var ps = [fill('오행으로 보면 ' + EL_ORDER.map(function (e) { return EL_WORD[e] + ' ' + f.counts[e] + '개(' + f.pct[e] + '%)'; }).join(', ') + '입니다. 가장 많은 기운은 ' + EL_WORD[f.most[0]] + ', 가장 적은 기운은 ' + EL_WORD[f.few[0]] + '입니다.', T)];
        ps.push(fill('나를 뜻하는 일간은 ' + EL_WORD[f.dayEl] + '(' + EL_HANJA[f.dayEl] + ')입니다. ' + EL_WORD[f.dayEl] + josa(EL_WORD[f.dayEl], '을', '를') + ' 돕는 기운은 ' + EL_WORD[parentEl(f.dayEl)] + ', 밖으로 쓰는 기운은 ' + EL_WORD[childEl(f.dayEl)] + '입니다. 이 사주에서 나를 돕는 기운은 ' + f.support + '개, 밖으로 쓰는 기운은 ' + f.drain + '개입니다.', T));
        if (f.missing.length) ps.push(fill('빠진 기운은 ' + f.missing.map(function (e) { return EL_WORD[e]; }).join('·') + '입니다. 빠졌다고 능력이 없는 것은 아닙니다. 대신 그 기운이 드는 일을 할 때는 일부러 시간을 두고 챙겨야 합니다. ' + (f.missing.indexOf('수') >= 0 ? '물을 자주 마시고 생각을 글로 내려놓는 습관이 좋습니다.' : f.missing.indexOf('화') >= 0 ? '사람 앞에서 한 번 더 웃고 말하는 자리가 수를 채워 줍니다.' : f.missing.indexOf('목') >= 0 ? '새 일을 하나씩 시작해 보는 것이 좋습니다.' : f.missing.indexOf('토') >= 0 ? '하루의 자리를 정해 주는 작은 습관이 힘이 됩니다.' : '정리하고 거절해야 할 일에 조금 더 마음을 쓰는 것이 좋습니다.'), T));
        ps.push(fill('가장 많은 ' + EL_WORD[f.most[0]] + ' 기운은 손님의 무기이지만, 과하면 지치게 합니다. ' + EL_WORD[f.most[0]] + ' 기운이 좋은 날에는 한 가지 일에 몰두하고, 나머지 날에는 쉬는 시간을 일정표에 먼저 적어 두십시오.', T));
        return ps;
      })()
    });
    out.push({
      key: 'daewoon',
      title: '대운과 2027년 세운의 자리',
      paras: (function () {
        var ps = [];
        if (f.dwCur) {
          ps.push(fill('대운은 십 년마다 바뀌는 큰 흐름입니다. 지금은 ' + f.dwCur.gapja + '(' + f.dwCur.hanja + ') 대운으로, ' + f.dwCur.from + '부터 ' + f.dwCur.to + '까지입니다. 이 구간의 간지는 ' + f.dwCur.stemGod + ' 기운으로 들어와, 손님의 ' + EL_WORD[f.dayEl] + ' 일간과 ' + REL_WORD[f.dwCur.stemRel] + ' 결을 이룹니다.', T));
          ps.push(fill('이 대운 안에서 ' + f.dwCur.age + '세 무렵의 자리를 지나고 있습니다. ' + f.dwCur.from + ' 이후에 지나온 일 중 지금의 질문과 닿아 있는 장면을 하나 떠올려 보십시오. 그때의 선택이 대운의 결을 어떻게 타고 있는지 보입니다.', T));
        } else {
          ps.push(fill('대운의 구간은 출생 시각과 절입에 따라 조금씩 달라집니다. 시각을 모르신다면 구간의 경계는 더 조심해서 읽으십시오.', T));
        }
        if (f.dwNext) ps.push(fill('다음 대운은 ' + f.dwNext.gapja + '(' + f.dwNext.hanja + ')로, ' + f.dwNext.from + '부터 시작합니다. 이 간지는 ' + f.dwNext.stemGod + ' 기운이라, 미리 의논해 둘 일이 무엇인지 적어 두면 좋습니다.', T));
        if (f.year2027) ps.push(fill('2027년은 ' + f.year2027.gz + '(' + f.year2027.hanja + ')년의 세운이 들어옵니다. 하늘의 ' + f.year2027.stem + '(' + f.year2027.stemHanja + ')' + josa(f.year2027.stem, '은', '는') + ' ' + f.year2027.stemGod + ', 땅의 ' + f.year2027.branch + '(' + f.year2027.branchHanja + ')' + josa(f.year2027.branch, '은', '는') + ' ' + f.year2027.branchGod + ' 자리로, 손님께는 ‘' + (REL_WORD[f.year2027.stemRel] || '흐름') + '’의 해입니다.', T));
        ps.push(fill('2027년에 힘을 쓰기 좋은 달은 ' + mlist(f.goodMs) + ', 조심하며 가는 달은 ' + mlist(f.careMs) + '입니다. 좋은 달에는 새 일을 벌이고, 조심할 달에는 마무리와 정리를 택하십시오. ' + teacherTail(teacherId), T));
        return ps;
      })()
    });
    out.push({
      key: 'life',
      title: '일·재물·관계를 이어 읽기',
      paras: (function () {
        var ps = [];
        ps.push(fill('일과 재물을 함께 보면, 이 사주는 ' + strengthWord(f.strength) + '이고 재성 기운이 ' + gc.win + '개입니다. ' + (gc.win >= 2 ? '돈과 결과를 잘 챙기는 편이지만, 욕심이 앞서면 지출도 같이 커지기 쉽습니다.' : '돈은 쫓기보다 들어오는 흐름을 관리하는 쪽이 편합니다.') + ' 2027년에는 ' + f.year2027.stemGod + ' 기운이 들어와, ' + (gc.win >= 2 ? '수입과 지출을 함께 점검하는 해가 됩니다.' : '일의 기반을 다지는 해가 됩니다.'), T));
        ps.push(fill('관계를 보면 ' + REL_WORD.help + ' 기운이 ' + (f.rc.help || 0) + '개, ' + REL_WORD.same + ' 기운이 ' + (f.rc.same || 0) + '개입니다. ' + ((f.rc.help + f.rc.same >= 3) ? '정이 깊고 한번 정 들이면 오래 곁에 두는 편입니다.' : '곁에 사람을 많이 두기보다 한두 사람과 깊게 이어지는 편입니다.') + ' ' + mlist(f.careMs) + '에는 말이 무겁게 남기 쉬우니 큰 이야기는 하루 지나서 꺼내십시오.', T));
        ps.push(fill('건강은 ' + EL_WORD[f.most[0]] + ' 기운이 많은 편이라 과하면 지치기 쉽고, ' + EL_WORD[f.few[0]] + ' 기운이 적어 그 자리가 먼저 피로를 토로합니다. ' + mlist(f.careMs) + '에는 일정을 줄이고 잠을 먼저 챙기십시오. 이 풀이는 참고이며 진단을 대신하지 않습니다.', T));
        return ps;
      })()
    });
    return out;
  }

  function parentEl(e) { return EL_ORDER.filter(function (x) { return ({ '목': '수', '화': '목', '토': '화', '금': '토', '수': '금' })[e] === x; })[0] || '수'; }
  function childEl(e) { return ({ '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' })[e] || '화'; }
  function relWordForMin(gc) {
    var map = { same: '비겁', grow: '식상', win: '재성', press: '관성', help: '인성' };
    var minK = Object.keys(gc).sort(function (a, b) { return gc[a] - gc[b]; })[0];
    return map[minK] || '재성';
  }

  /* 고민 질문 입력이 없을 때도 프리미엄용 '질문 답장' 자리에 들어갈 안내 문장 */
  function noQuestionNote(f, teacherId) {
    return fill('질문을 적어 주시면 이 자리에 ‘' + (f.name ? f.name + (/님$/.test(f.name) ? '' : ' 님') : '손님') + '의 고민’에 맞춘 도사님 답장이 500~800자로 붙습니다. 이번에는 질문 없이 명식만으로 풀어 드렸습니다. ' + teacherTail(teacherId), toneOf(teacherId));
  }

  /* 기존 장(총평·성향·일·관계·건강)에 덧붙이는 명식 수치 문단 — 생일마다 달라지는 근거 */
  function extraLines(f, teacherId) {
    var T = toneOf(teacherId);
    var gc = groupCounts(f);
    var dw = f.dwCur ? (f.dwCur.gapja + '(' + f.dwCur.hanja + ') 대운, ' + f.dwCur.from + '~' + f.dwCur.to) : '대운 구간 확인 전';
    return {
      summary: [fill('다시 명식 수치로 확인하면 ' + chartLine(f) + ' 일간을 돕는 기운 ' + f.support + '개, 밖으로 쓰는 기운 ' + f.drain + '개로 ' + strengthWord(f.strength) + '이고, 2027년 세운은 ' + (f.year2027 ? f.year2027.gz + '(' + f.year2027.hanja + ') ' + f.year2027.stemGod + ' 기운' : '정미년') + '입니다.', T)],
      personality: [fill('십성을 숫자로 세면 비겁 ' + gc.same + '·식상 ' + gc.grow + '·재성 ' + gc.win + '·관성 ' + gc.press + '·인성 ' + gc.help + '개입니다. 가장 두터운 자리는 ‘' + ((f.topGodsOnly && f.topGodsOnly[0]) || (f.topGods && f.topGods[0]) || '정재') + '’이고, ‘' + relWordForMin(gc) + '’ 쪽은 일부러 챙겨야 균형이 잡힙니다.', T)],
      work: [fill('일과 재물을 명식으로 정리하면 재성 ' + gc.win + '개·관성 ' + gc.press + '개이고, 지금은 ' + dw + ' 구간입니다. 2027년에 힘을 쓰기 좋은 달은 ' + mlist(f.goodMs) + ', 씀씀이와 일정을 조심할 달은 ' + mlist(f.careMs) + '입니다.', T)],
      relation: [fill('관계의 수치를 보면 나를 돕는 기운 ' + (f.rc.help || 0) + '개, 나와 같은 기운 ' + (f.rc.same || 0) + '개, 내가 풀어 주는 기운 ' + (f.rc.grow || 0) + '개입니다. ' + ((f.rc.help + f.rc.same >= 3) ? '정이 깊어 오래 곁에 두는 편이니, 서운함은 그날 안에 꺼내 보십시오.' : '한두 사람과 깊게 이어지는 편이니, 마음을 여는 시간을 일부러 만들어 보십시오.') + ' ' + mlist(f.careMs) + '에는 큰 이야기를 하루 미뤄 주십시오.', T)],
      health: [fill('몸의 균형은 ' + EL_WORD[f.most[0]] + ' ' + f.counts[f.most[0]] + '개·' + EL_WORD[f.few[0]] + ' ' + f.counts[f.few[0]] + '개로 읽힙니다. ' + EL_WORD[f.most[0]] + ' 기운이 과해지지 않게 쉬는 시간을 먼저 적고, ' + EL_WORD[f.few[0]] + ' 기운은 ' + ({ '목': '새 일을 하나씩 시작하기', '화': '사람 앞에서 웃고 말하기', '토': '끼니와 하루의 자리를 정하기', '금': '정리하고 거절할 일을 정하기', '수': '물을 자주 마시고 걱정을 글로 적기' })[f.few[0]] + '로 채워 보십시오.', T)]
    };
  }

  /* 이름을 적은 손님은 '손님' 대신 이름으로 부른다 (saju-reading.js 의 callByName) */
  function named(fn) {
    return function (f) {
      var out = fn.apply(null, arguments), R = global.SajuReading;
      return R && R.callByName ? R.callByName(f, out) : out;
    };
  }
  global.SajuQuestion = { build: buildReply, detect: detectCategory };
  global.SajuPersonal = {
    toneOf: toneOf, buildExtras: named(buildExtras), monthExtra: monthExtra, chartLine: chartLine, extraLines: named(extraLines),
    groupCounts: groupCounts, strengthWord: strengthWord, noQuestionNote: noQuestionNote
  };
})(typeof window !== 'undefined' ? window : this);
