/* 내 만세력 화면 (2026-12-24 우석님 지시). 가입한 손님에게 보여 준다. 적은 생일은 이 기기에만 두고 서버로 보내지 않는다. */
(() => {
  'use strict';
  const KEY = 'sajudosa-manse-v1', root = document.getElementById('manse'), member = window.SajuMember, M = window.SajuManse, E = window.SajuEngine;
  if (!root || !member || !M || !E) return;
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k !== '' && k != null)); return n; };
  const btn = (text, cls, run, small) => { const b = el('button', 'mb ' + cls, text, small ? el('small', '', small) : ''); b.type = 'button'; b.addEventListener('click', run); return b; };
  const link = (text, cls, href, small) => { const a = el('a', 'mb ' + cls, text, small ? el('small', '', small) : ''); a.href = href; return a; };
  const p2 = n => String(n).padStart(2, '0');
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const show = (...cards) => { root.replaceChildren(...cards); scrollTo(0, 0); };

  const KIN = { 비겁: ['나와 동료', '내 힘, 고집, 형제와 친구'], 식상: ['재주와 표현', '말솜씨, 솜씨, 만들어 내는 힘'], 재성: ['돈과 결과', '벌이, 살림, 손에 쥐는 것'], 관성: ['일과 책임', '직장, 규칙, 이름값'], 인성: ['배움과 도움', '공부, 문서, 나를 돕는 사람'] };
  const GOD = { 나: '태어난 날의 하늘 글자로, 사주에서 바로 나를 뜻해요.', 비견: '나와 똑같은 기운이에요. 독립심과 동료를 봐요.', 겁재: '나와 닮았지만 겨루는 기운이에요. 승부욕과 나눠 쓰는 일을 봐요.', 식신: '느긋하게 만들어 내는 재주예요. 먹을 복도 봐요.', 상관: '톡톡 튀는 말솜씨와 끼예요. 틀을 싫어해요.', 편재: '크게 움직이는 돈이에요. 장사와 기회를 봐요.', 정재: '꼬박꼬박 모으는 돈이에요. 월급과 살림을 봐요.', 편관: '나를 세게 누르는 기운이에요. 도전과 압박을 봐요.', 정관: '반듯한 규칙이에요. 직장과 명예를 봐요.', 편인: '남다른 눈과 생각이에요. 특별한 공부를 봐요.', 정인: '따뜻하게 도와주는 기운이에요. 배움과 문서를 봐요.' };
  const STAGE = { 장생: '갓 태어난 듯 새로 시작하는 힘', 목욕: '씻고 꾸미며 흔들리기 쉬운 때', 관대: '옷을 갖춰 입고 나서는 힘', 건록: '제 몫을 단단히 하는 힘', 제왕: '기운이 가장 꽉 찬 때', 쇠: '한발 물러나 노련해지는 때', 병: '기운이 약해져 마음이 깊어지는 때', 사: '움직임을 멈추고 생각하는 때', 묘: '거두어 창고에 모아 두는 때', 절: '끊고 새로 바꾸는 때', 태: '새 씨앗이 생기는 때', 양: '배 속에서 자라듯 준비하는 때' };
  const SAL = { 겁살: '빼앗고 빼앗기는 일을 조심하라는 뜻', 재살: '다툼과 구설을 조심하라는 뜻', 천살: '내 힘으로 어쩔 수 없는 일이 있다는 뜻', 지살: '스스로 자리를 옮겨 움직인다는 뜻', 연살: '사람을 끄는 매력(도화)이 있다는 뜻', 월살: '메마르기 쉬워 쉬어 가라는 뜻', 망신살: '드러나고 주목받기 쉽다는 뜻', 장성살: '한가운데서 이끄는 힘이 있다는 뜻', 반안살: '편안히 올라앉는 자리라는 뜻', 역마살: '멀리 다니고 바쁘게 움직인다는 뜻', 육해살: '오래 끄는 일을 살피라는 뜻', 화개살: '예술과 공부, 혼자만의 깊이가 있다는 뜻' };
  const REL = { 합: '서로 끌려 손을 잡는 사이예요.', 육합: '둘이 짝을 이루어 묶이는 사이예요.', 충: '정면으로 부딪히는 사이예요. 변화와 이동으로 나타나기도 해요.', 반합: '뜻이 맞아 힘을 보태는 사이예요.', 반방합: '같은 편으로 모이는 이웃 사이예요.', 삼합: '셋이 모여 한 기운으로 크게 뭉쳤어요.', 방합: '한 계절의 식구가 모두 모였어요.', 형: '서로 다듬고 부대끼는 사이예요.', 원진: '까닭 없이 서운하고 신경 쓰이는 사이예요.' };

  const tile = (c, stem) => el('div', 't ' + M.elem(c, stem), el('b', '', M.hanja(c, stem)), el('span', '', c));

  function guest() {
    const go = () => { try { sessionStorage.setItem('sajudosa-go-manse', '1'); } catch {} member.choose(new URL('tarot/index.html', location.href).href); };
    /* 2027-01-02 우석님: 다른 운세와 같은 첫 화면. 큰 얼굴 하나, 단추 하나 */
    const v = el('video', 'cv-bg'); Object.assign(v, { muted: true, playsInline: true, loop: true, autoplay: true, poster: 'life/dosa-smile.jpg', src: 'life/dosa.mp4' }); v.setAttribute('aria-hidden', 'true');
    const red = el('button', 'cv-go', '가입하고 내 만세력 보기', el('small', '', '10,000원 타로 풀이권도 드려요')), login = el('button', 'cv-plain', '이미 회원이에요 · 로그인');
    [red, login].forEach(b => { b.type = 'button'; b.addEventListener('click', go); });
    show(el('section', 'cv', el('div', 'cv-full', v, el('div', 'cv-low', el('p', 'cv-over', '천수도사가 펼쳐 주는'), el('h1', '', '내 만세력'), el('p', 'cv-say', '“나는 어떤 기운으로 태어났을까?”'), red, login, el('p', 'cv-note', '내 사주 네 기둥, 다섯 기운, 십 년마다 바뀌는 큰 운까지 쉬운 우리말로 보여 드려요.')))));
  }

  function ask() {
    const old = read() || {};
    let called = ''; try { called = localStorage.getItem('sajudosa-call-name') || ''; } catch {}
    const text = (value, hint, max, label) => { const n = el('input'); n.type = 'text'; n.value = value; n.placeholder = hint; n.maxLength = max; n.autocomplete = 'off'; n.setAttribute('aria-label', label); return n; };
    const name = text(old.name || (called === '-' ? '' : called), '예: 홍길동', 20, '이름');
    const show8 = d => d.length <= 4 ? d : d.length <= 6 ? d.slice(0, 4) + '.' + d.slice(4) : d.slice(0, 4) + '.' + d.slice(4, 6) + '.' + d.slice(6);
    const date = text(old.y ? show8(old.y + p2(old.m) + p2(old.d)) : '', '1965.03.15', 10, '생년월일 여덟 자리'); date.inputMode = 'numeric';
    date.addEventListener('input', () => { date.value = show8(date.value.replace(/\D/g, '').slice(0, 8)); });
    const opts = (key, list, now) => { const box = el('div', 'opts'); box.style.setProperty('--n', list.length); list.forEach(([v, t]) => { const r = el('input'); r.type = 'radio'; r.name = key; r.value = v; r.checked = v === now; box.append(el('label', '', r, el('span', '', t))); }); return box; };
    const h = el('select'); h.setAttribute('aria-label', '태어난 시'); h.append(new Option('시간을 골라 주세요', ''), new Option('시간을 몰라요', 'x')); for (let i = 0; i < 24; i++) h.append(new Option((i < 12 ? '오전 ' : '오후 ') + (i % 12 || 12) + '시', p2(i)));
    const mi = el('select'); mi.setAttribute('aria-label', '태어난 분'); for (let i = 0; i < 60; i++) mi.append(new Option(p2(i) + '분', p2(i)));
    const half = () => { mi.hidden = h.value === '' || h.value === 'x'; };
    if (old.y) { h.value = old.time ? old.time.slice(0, 2) : 'x'; if (old.time) mi.value = old.time.slice(3); } h.addEventListener('change', half); half(); mi.style.marginTop = '9px';
    /* 태어난 곳: 시간을 아는 분께만 묻는다. 유료 풀이와 같은 사주가 나오게 하려고 받는다. */
    const place = text(old.place || '', '예: 제주', 40, '태어난 곳'), hit = el('p', 'tiny'), chips = el('div', 'chips');
    const look = () => { const v = place.value.trim(), h = v && window.SajuPlaces.lookup(v); hit.textContent = !v ? '' : h ? '확인했어요: ' + h.name : '어느 곳인지 찾지 못했어요. "전남 고흥"처럼 도와 시·군을 함께 적어 주세요.'; };
    place.addEventListener('input', look); look();
    ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '제주'].forEach(c => { const b = el('button', '', c); b.type = 'button'; b.addEventListener('click', () => { place.value = c; look(); }); chips.append(b); });
    const where = el('fieldset', '', el('legend', '', '태어난 곳'), el('p', 'why', el('b', '', '왜 여쭤보나요?'), '태어난 곳마다 해 뜨는 시간이 조금씩 달라요. 정확한 시를 계산하려고 여쭤봅니다.'), place, hit, chips);
    const ck = el('input'); ck.type = 'checkbox'; ck.checked = old.place === '외국'; where.append(el('label', 'abroad', ck, el('span', '', '외국인이에요 (외국에서 태어났어요)')));
    const flip = () => { [place, hit, chips].forEach(x => { x.hidden = ck.checked; }); if (ck.checked) place.value = '외국'; else if (place.value === '외국') { place.value = ''; look(); } }; ck.addEventListener('change', flip); flip();
    const far = () => { where.hidden = h.value === 'x'; }; h.addEventListener('change', far); far();
    const err = el('p', 'err'); err.setAttribute('role', 'alert');
    const form = el('form', '', el('fieldset', '', el('legend', '', '이름'), name), el('fieldset', '', el('legend', '', '생년월일 (숫자 여덟 개)'), date),
      el('fieldset', '', el('legend', '', '양력인가요, 음력인가요?'), opts('cal', [['solar', '양력'], ['lunar', '음력 평달'], ['leap', '음력 윤달']], old.y ? (old.cal === 'solar' ? 'solar' : old.leap ? 'leap' : 'lunar') : '')),
      el('fieldset', '', el('legend', '', '태어난 시간'), h, mi), where, el('fieldset', '', el('legend', '', '성별'), opts('sex', [['male', '남자'], ['female', '여자']], old.sex || '')), err);
    const go = btn('내 만세력 보기', 'red', () => {}); go.type = 'submit'; form.append(go, el('p', 'tiny', '적으신 생일은 이 기기에만 저장하고, 서버로 보내지 않아요.')); form.noValidate = true;
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = date.value.replace(/\D/g, ''), cal = form.elements.cal.value, sex = form.elements.sex.value;
      const bad = !name.value.trim() ? '이름이나 별명을 적어 주세요.' : d.length !== 8 ? '생년월일 여덟 자리를 모두 적어 주세요. 예: 19650315' : !cal ? '양력인지 음력인지 골라 주세요.' : !h.value ? '태어난 시간을 고르거나 "시간을 몰라요"를 골라 주세요.' : h.value !== 'x' && !place.value.trim() ? '태어난 곳을 적어 주세요.' : !sex ? '성별을 골라 주세요.' : '';
      if (bad) { err.textContent = bad; return; }
      const b = { name: name.value.trim(), cal: cal === 'solar' ? 'solar' : 'lunar', leap: cal === 'leap', y: +d.slice(0, 4), m: +d.slice(4, 6), d: +d.slice(6), time: h.value === 'x' ? '' : h.value + ':' + mi.value, place: h.value === 'x' ? '' : place.value.trim(), sex };
      const r = M.build(b, new Date());
      if (!r.ok) { err.textContent = r.message; return; }
      if (r.base.solar > new Date().toLocaleDateString('sv-SE')) { err.textContent = '아직 오지 않은 날짜예요. 다시 확인해 주세요.'; return; }
      try { localStorage.setItem(KEY, JSON.stringify(b)); } catch {}
      view(b, r);
    });
    show(el('section', 'card', el('h1', '', '내 만세력'), el('p', 'mid', '태어난 날과 시간을 알려 주세요.'), form));
  }

  function flow(list, label) {
    const box = el('div', 'flow'); box.tabIndex = 0; box.setAttribute('role', 'group'); box.setAttribute('aria-label', label);
    list.forEach(c => { const n = el('div', c.on ? 'on' : '', el('strong', '', c.head), c.top, tile(c.gz[0], true), tile(c.gz[1], false), c.low, el('br'), c.stage); if (c.on) n.setAttribute('aria-current', 'true'); box.append(n); });
    requestAnimationFrame(() => { const on = box.querySelector('.on'); if (on) box.scrollLeft = on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2; });
    return box;
  }

  function ring(elems) {
    const at = { 목: 0, 화: 1, 토: 2, 금: 3, 수: 4 }, box = el('div', 'ring');
    const pos = i => { const a = (i * 72 - 90) * Math.PI / 180; return [50 + 34 * Math.cos(a), 49 + 33 * Math.sin(a)]; };
    let arrows = '';
    for (let i = 0; i < 5; i++) { const a = (i * 72 - 90 + 29) * Math.PI / 180, b = (i * 72 - 90 + 45) * Math.PI / 180, R = 37; arrows += '<path d="M' + (50 + R * Math.cos(a)).toFixed(1) + ' ' + (50 + R * Math.sin(a)).toFixed(1) + 'A' + R + ' ' + R + ' 0 0 1 ' + (50 + R * Math.cos(b)).toFixed(1) + ' ' + (50 + R * Math.sin(b)).toFixed(1) + '" marker-end="url(#mArrow)"/>'; }
    box.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><marker id="mArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6a55ee" stroke="none"/></marker></defs><g fill="none" stroke="#6a55ee" stroke-width="1.1">' + arrows + '</g></svg>';
    elems.forEach(x => { const [l, t] = pos(at[x.e]), b = el('div', 'bead ' + x.e), f = el('i'); b.style.left = l + '%'; b.style.top = t + '%'; f.style.height = x.pct + '%'; b.append(f, el('div', '', el('span', '', { 목: '나무', 화: '불', 토: '흙', 금: '쇠', 수: '물' }[x.e]), el('b', '', x.pct + '%'))); box.append(b); });
    return box;
  }

  function view(b, r) {
    const s = r.base.solar.split('-').map(Number), l = r.base.lunar, cols = [...r.rows].reverse();
    const four = el('div', 'four'), row = (k, make) => { four.append(el('div', 'k', k)); if (!b.time) four.append(make(null)); cols.forEach(c => four.append(make(c))); };
    const v = f => c => el('div', 'v' + (c && f(c) === '나' ? ' me' : ''), c ? f(c) : '·');
    row('', c => el('div', 'h', (c ? c.ko : '시') + '주', el('small', '', c ? c.age : '말년')));
    row('십성', v(c => c.top)); row('하늘 글자', c => c ? tile(c.gz[0], true) : el('div', 'un', '모름')); row('땅 글자', c => c ? tile(c.gz[1], false) : el('div', 'un', '모름'));
    row('십성', v(c => c.low)); row('지장간', v(c => c.hide)); row('12운성', v(c => c.stage)); row('12신살', v(c => c.sal.length > 2 ? c.sal.slice(0, -1) : c.sal)); row('공망', v(c => c.empty ? '공망' : '-'));
    const words = el('dl'), seen = new Set(), word = (k, t) => { if (t && !seen.has(k)) { seen.add(k); words.append(el('dt', '', k), el('dd', '', t)); } };
    cols.forEach(c => { word(c.top, GOD[c.top]); word(c.low, GOD[c.low]); }); word('지장간', '땅 글자 속에 숨어 있는 하늘 글자예요. 겉으로 안 보이는 속마음과 재주를 봐요.');
    cols.forEach(c => { word(c.stage, STAGE[c.stage]); word(c.sal, SAL[c.sal]); }); word('공망', '비어 있는 자리라는 뜻이에요. ' + r.voids.join('·') + ' 글자가 비어 있어요. 나쁜 뜻만은 아니고, 욕심을 덜어 내라는 자리로도 봐요.');
    const more = el('details', '', el('summary', '', '어려운 말, 쉽게 풀어 보기'), words), note = el('div'); note.innerHTML = window.SajuPlaces.card(r.base.place);
    const bars = el('ul', 'bars'); r.elems.forEach(x => bars.append(el('li', '', el('div', 't ' + x.e, el('b', '', { 목: '木', 화: '火', 토: '土', 금: '金', 수: '水' }[x.e])), el('div', '', el('strong', '', KIN[x.kin][0] + ' (' + x.kin + ')'), el('small', '', KIN[x.kin][1])), el('span', 'tag ' + x.level, x.level))));
    const rel = el('ul', 'rel'); r.relations.forEach(x => rel.append(el('li', '', el('strong', '', x.name), el('em', '', x.at.join(' ↔ ')), el('span', '', REL[x.kind]))));
    const zero = r.elems.filter(x => !x.n), top = [...r.elems].sort((p, q) => q.n - p.n)[0], hook = zero.length ? KIN[zero[0].kin][0] + '의 자리가 비어 있네요. 무엇으로 채우면 좋을까요?' : KIN[top.kin][0] + '의 기운이 가장 크네요. 올해 이 힘을 어디에 쓰면 좋을까요?';
    show(el('section', 'card mid', el('h1', '', b.name + (/님$/.test(b.name) ? '' : '님') + '의 만세력'), el('p', '', '양력 ' + s[0] + '년 ' + s[1] + '월 ' + s[2] + '일 ' + (b.time || '시간 모름') + (b.time && b.place ? ' · ' + b.place : ''), el('br'), l ? '음력 ' + (l.leap ? '윤달 ' : '') + l.date.split('-').map(Number).map((n, i) => n + '년월일'[i]).join(' ') : '', el('br'), b.sex === 'male' ? '남자' : '여자'), btn('다른 생일로 보기', 'clear', ask)),
      el('section', 'card', el('h2', '', '내 사주 네 기둥'), el('p', 'sub', '태어난 해, 달, 날, 시를 두 글자씩 적은 여덟 글자예요.'), note, four, more),
      el('section', 'card', el('h2', '', '다섯 기운(오행)'), el('p', 'sub', '여덟 글자에 나무·불·흙·쇠·물이 얼마나 들었는지 봐요. 화살표는 서로 도와주는 방향이에요.'), ring(r.elems), bars),
      el('section', 'card', el('h2', '', '글자끼리의 사이'), r.relations.length ? rel : el('p', '', '서로 크게 부딪히거나 묶인 글자가 없어요.')),
      el('section', 'card', el('h2', '', '십 년마다 바뀌는 큰 운(대운)'), el('p', 'sub', r.dae.length ? '만 ' + r.base.daewoon.startAge + '세에 시작해 십 년마다 바뀌어요. 빨간 테두리가 지금이에요. (' + r.base.daewoon.direction + ')' : (r.base.daewoon.note || '계산할 수 없어요.')), r.dae.length ? flow(r.dae, '대운') : ''),
      el('section', 'card', el('h2', '', '해마다 바뀌는 운(세운)'), flow(r.se, '세운')),
      el('section', 'card', el('h2', '', r.year + '년 다달이 바뀌는 운(월운)'), flow(r.wol, '월운'), el('p', 'tiny', '사주에서는 해가 입춘(2월 4일쯤)에, 달이 절기에 바뀌어요.')),
      el('section', 'card ask', el('h2', '', hook), el('p', '', '만세력은 회원이면 언제든 그냥 보실 수 있어요. 이 글자들이 내 인생에서 무슨 뜻인지, 언제 좋은 때가 오는지는 도사가 풀어 드려요.'), link('도사에게 물어보기', 'red', 'index.html#teachers', '사주 풀이 24,900원 · 종합 풀이 30,000원'), link('내 투자 체질 보기', 'nav', 'money/index.html', '풀이 30,000원 · 미리보기는 그냥 보실 수 있어요'), link('오늘의 운세 타로 보기', 'nav', 'tarot/index.html', '10,000원 · 타로 풀이권으로 볼 수 있어요')));
  }

  if (!member.loggedIn()) return guest();
  show(el('section', 'card mid', el('p', '', '내 만세력을 여는 중이에요.')));
  member.wallet().then(w => { if (!w.joined) return guest(); const b = read(), r = b && (b.place || !b.time) && M.build(b, new Date()); /* 태어난 곳 없이 저장된 옛 생일은 한 번 더 묻는다 */ r && r.ok ? view(b, r) : ask(); })
    .catch(() => member.loggedIn() ? show(el('section', 'card mid', el('p', '', '연결이 잠시 끊겼어요.'), btn('다시 열기', 'red', () => location.reload()))) : guest());
})();
