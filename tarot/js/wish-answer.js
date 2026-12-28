/* 적어 주신 소원에 대한 답 (2026-12-24 우석님 지시, 작성: Claude)
   뽑힌 카드의 기운 14가지 × (사업 / 그 밖의 일)로 첫머리에 바로 답한다. 결과를 약속하지 않는다. */
(() => {
  'use strict';
  const BUSINESS = {
    start: ['이제 막 문이 열리는 때예요', '한 번에 크게 터지기보다 첫 손님들의 반응이 하나씩 쌓이는 흐름이에요. 작게 여러 번 알리는 쪽이 대박에 더 가까워요.'],
    skill: ['이미 가진 것으로 충분히 해볼 만해요', '새것을 더 들이기보다 지금 가진 솜씨와 상품을 제대로 보여 주는 것이 힘이 되는 흐름이에요.'],
    clarity: ['아직은 살펴볼 것이 남아 있어요', '잘될지 안될지보다 손님이 어디에서 망설이는지가 먼저 보여야 해요. 그 이유를 찾으면 길이 또렷해져요.'],
    care: ['정성이 손님을 부르는 흐름이에요', '한 분 한 분 잘 챙긴 정성이 입소문이 될 수 있어요. 다만 혼자 다 짊어지면 먼저 지치니 쉬어 가며 하세요.'],
    limits: ['욕심을 줄일수록 가까워져요', '벌여 놓은 일이 많으면 힘이 흩어져요. 돈이 되는 한 가지를 먼저 끝내는 것이 빠른 길이에요.'],
    connection: ['사람이 길을 열어 주는 흐름이에요', '혼자 애쓰기보다 손님의 말, 소개, 함께할 사람에게서 실마리가 나올 수 있어요.'],
    rest: ['지금은 숨을 고를 때예요', '조급한 마음에 이것저것 늘리면 오히려 돌아가요. 지금 있는 것을 차분히 다듬는 시간이 다음 힘이 돼요.'],
    change: ['방법을 바꾸면 길이 열려요', '해 오던 방식 그대로는 답답할 수 있어요. 반응 없는 것 하나를 바꾸는 것이 돌파구가 될 수 있어요.'],
    choice: ['한 가지를 고르는 것이 먼저예요', '이것도 저것도 잡으려 하면 속도가 나지 않아요. 가장 반응 좋은 하나에 힘을 모아 보세요.'],
    stability: ['천천히, 그러나 단단하게 크는 흐름이에요', '반짝 대박보다 꾸준히 남는 장사 쪽에 힘이 실려 있어요. 손에 남는 돈을 챙기면 오래가요.'],
    hope: ['밝은 기운이 들어와 있어요', '작은 좋은 소식이 자신감이 되는 흐름이에요. 칭찬받은 점을 더 크게 보여 주면 바람에 가까워져요.'],
    loss: ['아쉬움을 정리하면 다시 일어서요', '기대만큼 안 된 일에 마음이 묶여 있을 수 있어요. 남은 손님과 남은 힘을 세어 보는 데서 다시 시작돼요.'],
    conflict: ['부딪히는 것을 먼저 풀어야 해요', '손님이나 함께 일하는 사람과 기준이 어긋난 곳이 있을 수 있어요. 그 하나를 풀면 막힌 길이 트여요.'],
    patience: ['조금 더 기다리면 보이는 때예요', '하루 매출에 마음이 흔들리기 쉬워요. 뿌린 것이 자랄 시간을 주고 꾸준히 살피는 쪽이 유리해요.']
  };
  const OTHER = {
    start: ['새로 시작하기 좋은 때예요', '크게 마음먹지 않아도 돼요. 작은 첫걸음 하나가 바라는 쪽으로 길을 내는 흐름이에요.'],
    skill: ['이미 해낼 힘을 가지고 계세요', '없는 것을 찾기보다 지금 가진 것을 꺼내 쓰면 되는 흐름이에요.'],
    clarity: ['서두르지 말고 살펴볼 때예요', '아직 드러나지 않은 것이 있어요. 확인한 뒤에 움직여도 늦지 않아요.'],
    care: ['내 마음부터 챙기면 가까워져요', '남을 돌보느라 뒤로 미뤄 둔 내 몫을 먼저 챙기라는 흐름이에요.'],
    limits: ['짐을 하나 내려놓으면 길이 보여요', '너무 많은 것을 한꺼번에 안고 계실 수 있어요. 꼭 필요한 하나만 남겨 보세요.'],
    connection: ['곁의 사람이 힘이 되는 흐름이에요', '혼자 품고 있기보다 믿는 사람과 나눌 때 실마리가 나올 수 있어요.'],
    rest: ['지금은 쉬어 가도 되는 때예요', '멈춘 것이 아니라 다음 힘을 모으는 시간이에요. 조급해하지 않으셔도 돼요.'],
    change: ['바꿀 때가 다가와 있어요', '익숙한 방식을 조금 바꾸면 막혀 있던 것이 움직일 수 있어요.'],
    choice: ['내가 정하면 움직이기 시작해요', '망설임이 길어지면 힘이 빠져요. 가장 중요한 기준 하나로 골라 보세요.'],
    stability: ['천천히 단단해지는 흐름이에요', '눈에 띄게 달라지지 않아도 하루하루 쌓은 것이 힘이 되는 때예요.'],
    hope: ['밝은 기운이 들어와 있어요', '작은 좋은 일을 알아볼수록 바라는 쪽으로 마음이 열리는 흐름이에요.'],
    loss: ['아쉬움을 보내 주면 다시 채워져요', '지나간 일에 마음이 머물러 있을 수 있어요. 충분히 아쉬워한 뒤 남아 있는 것을 보세요.'],
    conflict: ['엉킨 것 하나를 먼저 풀 때예요', '마음이나 사람 사이에 부딪히는 곳이 있을 수 있어요. 가장 작은 것부터 풀어 보세요.'],
    patience: ['조금 더 기다리면 보이는 때예요', '이미 애쓰고 계세요. 결과를 재촉하기보다 지금처럼 꾸준히 이어 가세요.']
  };
  /* 카드로 결론을 말하면 안 되는 이야기에는 짧은 답을 붙이지 않는다 */
  const QUIET = /죽|돌아가[셨시]|장례|사별|잃었|때리|맞았|폭력|학대|무서|협박|성추행|성폭|경찰|소송|재판|투자|주식|코인|로또|복권|대출|도박|카지노/;
  const DOMAIN = { love: 0, relationship: 0, work: 1, money: 2, business: 3, health: 4 };

  function answer(personal, tone) {
    if (!personal || personal.safety || personal.rejection || QUIET.test(personal.question)) return null;
    if (personal.recognized && ['love', 'money', 'health'].includes(personal.key) && personal.title !== '마음속 소원') return null;
    return (personal.recognized && personal.key === 'business' ? BUSINESS : OTHER)[tone] || null;
  }
  /* 결과 화면: 소원의 답을 맨 위로, 나머지 분야 운세는 접어 둔다 */
  function arrange(section, personal, tone, cardName) {
    const $ = id => document.getElementById(id), domains = $('daily-domains');
    document.getElementById('other-domains')?.replaceWith(domains);
    /* 맨 아래 '오늘 해볼 한 가지' 바로 뒤에 사주로 잇는 한 문장 */
    document.getElementById('daily-saju-link')?.remove();
    const hook = window.StarlightSpread?.sajuHook(personal, cardName);
    if (hook) {
      const h = document.createElement('p'); h.id = 'daily-saju-link'; h.textContent = hook;
      h.style.cssText = 'margin:16px 0 0!important;font-weight:800!important;text-indent:0!important;word-break:keep-all;';
      $('daily-action').after(h);
    }
    if (!section) return;
    section.querySelectorAll('p,h3').forEach(n => n.style.setProperty('text-indent', '0', 'important'));
    const found = answer(personal, tone), title = section.querySelector('h3');
    const add = (text, style, before) => {
      const p = document.createElement('p'); p.textContent = text;
      p.style.cssText = 'color:#171717!important;-webkit-text-fill-color:#171717!important;text-shadow:none!important;-webkit-text-stroke:0!important;text-indent:0!important;' + style;
      before.after(p); return p;
    };
    title.textContent = '내 이야기에 대한 답';
    const quote = section.querySelector('.personal-question-copy');
    quote.textContent = '“' + personal.question + '”';
    if (found) {
      const lead = add('‘' + cardName + '’ 카드의 답', 'margin:16px 0 2px!important;font-size:16px!important;font-weight:700!important;', quote);
      const big = add(found[0], 'margin:0 0 10px!important;font-size:25px!important;line-height:1.4!important;font-weight:900!important;word-break:keep-all;', lead);
      big.id = 'wish-verdict';
      add(found[1], 'font-size:18px!important;line-height:1.7!important;font-weight:700!important;', big).textContent += ' 이 바람이 언제 힘을 받는지는 사주 원국과 대운에서 정확히 볼 수 있어요.';
      if (!personal.recognized) [...section.querySelectorAll('p')].filter(p => p.textContent === personal.body).forEach(p => p.remove());
    }
    $('key').after(section);
    const mine = DOMAIN[personal.recognized ? personal.key : ''], list = [...domains.children];
    if (personal.key === 'business' && personal.recognized) list[3]?.remove();
    else if (mine !== undefined && list[mine]) domains.prepend(list[mine]);
    const fold = document.createElement('details'), head = document.createElement('summary');
    fold.id = 'other-domains'; fold.open = true; head.textContent = '다른 분야 운세도 보기';
    head.style.cssText = 'margin:18px 0;padding:14px;border:1px solid #b99762;border-radius:14px;font-size:18px;font-weight:800;text-align:center;cursor:pointer';
    /* 맨 아래 '오늘 해볼 한 가지'도 적은 이야기에 맞춘다 */
    if (personal.recognized && personal.action) $('daily-action').textContent = personal.action;
    domains.replaceWith(fold); fold.append(head, domains);
  }
  window.StarlightWish = Object.freeze({ answer, arrange });
})();
