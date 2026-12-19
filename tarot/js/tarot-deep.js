/* 우석님 지시(2026-12-15): 유료 리딩은 고른 주제를 자세히 + 내년 1월~12월 달마다 풀이.
   카드 문안은 도감(StarlightDailyReadings)과 덱 데이터만 쓰고, 역방향 문구·확신도 숫자는 쓰지 않는다. */
(() => {
  'use strict';
  const TOPIC = {
    love: { title: '사랑 자세히 보기', parts: [
      ['지금 내 마음', '지금 사랑에서 내 마음이 어디에 머물러 있는지부터 봐요.'],
      ['상대와의 흐름', '두 사람 사이에 오가는 말과 행동의 결을 살펴봐요.'],
      ['다가오는 기회', '가까운 시기에 관계가 한 걸음 나아갈 수 있는 틈이에요.'],
      ['조심할 점', '같은 오해가 반복되지 않게 미리 짚어 둘 부분이에요.'],
      ['관계를 좋게 하는 한 가지', '오늘 바로 해 볼 수 있는 작은 행동이에요.']] },
    money: { title: '금전 자세히 보기', parts: [
      ['지금 돈의 흐름', '요즘 돈이 들어오고 나가는 결을 먼저 살펴봐요.'],
      ['새어 나가는 곳', '모르는 사이에 지출이 커지는 자리를 짚어 봐요.'],
      ['들어올 길', '지금 가진 것으로 여유를 만들 수 있는 길이에요.'],
      ['조심할 결정', '서두르면 손해가 커질 수 있는 결정이에요.'],
      ['오늘 정할 규칙', '이번 달 돈을 지키는 작은 규칙 하나예요.']] },
    work: { title: '직업 자세히 보기', parts: [
      ['지금 일의 자리', '지금 일에서 내가 서 있는 자리를 살펴봐요.'],
      ['막히는 곳', '성과와 환경 중 어디가 막혀 있는지 짚어 봐요.'],
      ['힘이 되는 조건', '내가 일을 잘하게 되는 조건이에요.'],
      ['옮길지 머물지', '자리를 바꾸기 전에 확인할 것들이에요.'],
      ['다음 한 걸음', '이번 주에 해 볼 수 있는 작은 시도예요.']] },
    business: { title: '사업 자세히 보기', parts: [
      ['지금 집중할 일', '가장 공을 들일 일과 손님 반응이 있는 일을 나눠 봐요.'],
      ['손님과 시장', '손님이 실제로 반응하는 지점을 살펴봐요.'],
      ['막히는 조건', '수요, 전달, 운영 중 어디가 막혔는지 짚어 봐요.'],
      ['작게 시험할 것', '큰돈을 쓰기 전에 반응을 볼 수 있는 일이에요.'],
      ['판단 기준', '성공인지 아닌지 미리 정해 둘 기준이에요.']] },
    health: { title: '건강과 휴식 자세히 보기', parts: [
      ['지금 몸과 마음의 리듬', '하루 중 여유가 사라지는 때를 살펴봐요.'],
      ['쉬지 못하게 하는 것', '쉬는 시간을 밀어내는 약속과 습관이에요.'],
      ['회복의 틈', '일상에서 만들 수 있는 작은 쉼이에요.'],
      ['도움 청하기', '혼자 버티지 않고 손을 내밀 곳이에요. 몸의 걱정은 꼭 전문가에게 물어보세요.'],
      ['오늘의 돌봄', '오늘 나를 위해 할 수 있는 한 가지예요.']] },
    relationship: { title: '인간관계 자세히 보기', parts: [
      ['지금 관계의 거리', '가까운 사람과 지금 편안한 거리를 살펴봐요.'],
      ['오해의 뿌리', '사실과 의도가 섞여 생긴 오해를 짚어 봐요.'],
      ['내 마음의 기준', '내가 지키고 싶은 선이에요.'],
      ['다음 대화', '다음에 만났을 때 꺼낼 말이에요.'],
      ['지킬 약속', '관계를 오래 가게 하는 작은 약속이에요.']] }
  };
  const TOPIC_WORD = { love: '사랑', money: '돈', work: '일', business: '사업', health: '몸과 마음', relationship: '사람 사이' };
  const firstKey = s => String(s || '').split(/[,，·、]/)[0].trim();
  const firstSentence = s => String(s || '').split(/(?<=[.!?。])\s+/)[0];
  function readingOf(cards, c) {
    const i = cards.indexOf(c), d = window.StarlightDailyReadings?.[i];
    const parts = Array.isArray(d) && d.length >= 4 ? d : String(Array.isArray(d) ? d[0] : d || '').split('|');
    return { symbol: parts[1] || c.a1, detail: parts[2] || c.a1, action: parts[3] || c.a2 };
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function render({ picked, topic, cards }) {
    const out = document.getElementById('lum-outcome'); if (!out) return;
    let box = document.getElementById('lum-deep');
    if (!box) { box = el('section'); box.id = 'lum-deep'; const pager = document.getElementById('lum-card-pager'); (pager || document.getElementById('lum-spread')).after(box); }
    box.replaceChildren();
    const id = topic?.id && TOPIC[topic.id] ? topic.id : 'love';
    const T = TOPIC[id], word = TOPIC_WORD[id];
    function addCrest(parent, id) {
      const mark = el('div','month-crest');
      mark.setAttribute('aria-hidden','true');
      const img = el('img');
      img.alt = '';
      img.src = 'marks/' + id + '.png';
      mark.append(img);
      parent.append(mark);
    }
    // 1. 주제 자세히
    const sec1 = el('div', 'lum-deep-card');
    addCrest(box,'205543');
    box.lastElementChild.classList.add('topic-shield');
    const heading = el('h2','topic-ornament','주제별 풀이');
    sec1.append(heading);
    sec1.classList.add('topic-panel');
    sec1.append(el('h3', 'lum-deep-title', T.title));
    T.parts.forEach(([title, lead], i) => {
      const c = picked[i % picked.length], r = readingOf(cards, c);
      const part = el('section', 'lum-deep-part');
      part.append(el('h4', null, title + ' · ' + c.name));
      part.append(el('p', null, lead + ' 「' + c.name + '」 카드는 ' + word + '에서 ‘' + firstKey(c.key) + '’의 기운을 보여 줘요. ' + r.symbol));
      part.append(el('p', null, r.detail));
      part.append(el('p', null, i === 4 ? r.action : (topic?.notes?.[i] || r.action)));
      if (i) addCrest(sec1, ['205543','205624','205842','205713'][(i-1)%4]);
      sec1.append(part);
    });
    box.append(sec1);
    // 2. 내년 달마다
    const Y = new Date().getFullYear() + 1;
    const rest = cards.filter(c => !picked.includes(c));
    const months = [];
    for (let m = 1; m <= 12; m++) { const [c] = rest.splice(Math.floor(Math.random() * rest.length), 1); months.push(c); }
    const sec2 = el('div', 'lum-deep-card');
    sec2.append(el('h3', 'lum-deep-title', Y + '년 ' + (topic?.name || '오늘의') + ' 흐름 · 1월~12월'));
    sec2.append(el('p', 'lum-deep-lead', '고른 카드 다음으로 열두 장을 한 장씩 더 펼쳐, 달마다 ' + word + '의 흐름을 읽었어요. 상반기는 「' + months[0].name + '」에서 「' + months[5].name + '」까지, 하반기는 「' + months[6].name + '」에서 「' + months[11].name + '」까지 이어집니다.'));
    // 1→2월부터 11→12월까지. 원본은 문양보관함1219에 보존.
    const monthMarks = ['205624','205738','205842','205543','205713','210010','205927','205659','210042','205957','205644'];
    months.forEach((c, i) => {
      if (i) addCrest(sec2, monthMarks[i-1]);
      const r = readingOf(cards, c);
      const part = el('section', 'lum-deep-part lum-month');
      part.append(el('h4', null, (i + 1) + '월 · ' + c.name + ' · ' + firstKey(c.key)));
      part.append(el('p', null, (i + 1) + '월에는 ‘' + firstKey(c.key) + '’의 기운이 ' + word + '에 들어와요. ' + r.symbol));
      part.append(el('p', null, r.detail));
      part.append(el('p', null, '이달에 할 일: ' + r.action));
      sec2.append(part);
    });
    sec2.append(el('p', 'lum-deep-note', '타로는 정해진 미래를 맞히기보다, 달마다 무엇을 살필지 알려 주는 거울이에요. 큰 결정은 실제 사정과 숫자를 확인한 뒤에 하세요.'));
    box.append(sec2);
  }
  window.StarlightDeep = Object.freeze({ render });
})();
