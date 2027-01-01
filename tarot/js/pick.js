/* 2027-01-02 Claude · 질문 하나에 카드 한 장. 고른 것은 어디에도 보내지 않는다. */
(() => {
'use strict';
const IMG = {"child": 20, "cold": 3, "couple": 46, "ex": 41, "first": 37, "give": 15, "job": 31, "like": 7, "marry": 38, "mate": 18, "money": 68, "old": 10, "shop": 25, "stuck": 11, "today": 19}, TO = {"like": "love", "cold": "love", "ex": "love", "first": "love", "marry": "love", "mate": "love", "couple": "family", "child": "family", "give": "family", "money": "wealth", "old": "wealth", "job": "work", "shop": "work", "stuck": "life", "today": "2027"}, NAME = {"love": "연애운", "family": "가족운", "wealth": "재물운", "work": "직업운", "life": "인생운", "2027": "2027 신년운세"};
const $ = s => document.querySelector(s), { Q, FLOW } = window.SajuHeart, deck = window.SajuDeck, S = window.StarlightSpread;
let id = new URLSearchParams(location.search).get('ask'); if (!Q[id]) id = 'today';
const q = Q[id], ask = q ? q.ask : '오늘, 나에게 필요한 말은?', pic = k => 'img/new-oil/' + String(IMG[k]).padStart(2, '0') + '.webp';
const el = (t, c, x) => { const n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; };
document.title = ask + ' | 사주도사 타로'; $('#art').src = pic(id); $('#ask').textContent = ask;
const rnd = n => { const a = new Uint32Array(1), top = Math.floor(4294967296 / n) * n; do crypto.getRandomValues(a); while (a[0] >= top); return a[0] % n; };
let shown = 'cover', timer = 0;
function show(n, push) {
  clearTimeout(timer); shown = n; document.querySelectorAll('.s').forEach(s => s.hidden = s.dataset.s !== n); $('#back').hidden = n === 'cover'; scrollTo(0, 0);
  if (push) history.pushState({ n }, ''); if (n === 'draw') deal();
}
function deal() {
  const fan = $('#fan'), order = deck.map((_, i) => i); for (let i = 77; i > 0; i--) { const j = rnd(i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  fan.className = 'fan'; fan.replaceChildren(); $('#lead').innerHTML = '마음속으로 그 일을 떠올리며<br><b>끌리는 카드 한 장</b>을 누르세요';
  const w = Math.min(fan.clientWidth || innerWidth, 480), dx = Math.min(124, (w - 124) / 2);
  for (let k = 0; k < 9; k++) {
    const c = deck[order[k]], b = el('button'), i = el('i'), back = el('img'), face = el('img'), col = k % 3 - 1, row = Math.floor(k / 3);
    b.type = 'button'; b.setAttribute('aria-label', (k + 1) + '번째 카드'); back.src = 'img/back_ruby.webp'; back.alt = ''; face.alt = '';
    b.style.cssText = '--x:' + col * dx + 'px;--y:' + (row * 148 + (col ? 10 : 0)) + 'px;--r:' + (col * 5 + (row - 1) * col * 1.5) + 'deg;--d:' + k * 60 + 'ms';
    i.append(back, face); b.append(i); b.onclick = () => { if (fan.classList.contains('done')) return; face.src = c.img; b.style.animation = 'none'; b.classList.add('on'); fan.classList.add('done'); $('#lead').textContent = '카드가 답을 가지고 왔어요'; navigator.vibrate?.(30); render(c); timer = setTimeout(() => show('result', true), 2500); };
    fan.append(b);
  }
}
function render(c) {
  const box = $('#pkResult'), card = el('div', 'card'), im = el('img', 'pull'); box.replaceChildren();
  im.src = c.img; im.alt = c.name + ' 카드'; im.width = 640; im.height = 960; im.style.height = 'auto';
  const d = S.daily(deck, c, false, ''), v = q ? q[FLOW[S.tone(deck, c, false)] || 'look'] : null;
  const h = el('h2', '', ask); box.append(h, im, el('p', 'cn', '‘' + c.name + '’ 카드'));
  const ti = el('h2', ''); ti.append(el('em', '', v ? v[0] : c.a1)); box.append(ti);
  if (v) { card.append(el('h3', '', '지금 당신 마음'), el('p', '', q.feel)); const a = el('div', 'card'); a.append(el('h3', '', '카드가 하는 말'), el('p', '', v[1])); const t = el('div', 'card'); t.append(el('h3', '', '오늘 이것만 해 보세요'), el('p', '', q.act)); box.append(card, a, t); }
  else { card.append(el('h3', '', c.key), el('p', '', d.headline)); d.overall.slice(0, 2).forEach(x => card.append(el('p', '', x))); const t = el('div', 'card'); t.append(el('h3', '', '오늘 이것만 해 보세요'), el('p', '', c.a2)); box.append(card, t); }
  const to = TO[id], k = el('div', 'card lock'); k.append(el('h3', '', '카드는 지금 마음, 사주는 타고난 흐름'), el('p', '', '이 마음이 왜 자꾸 되풀이되는지, 언제 풀리기 시작하는지는 태어난 날에 더 또렷이 보여요.'));
  const go = el('a', 'go', '내 ' + NAME[to] + ' 이어서 보기'); go.href = '../' + to + '/'; k.append(go); box.append(k);
  box.append(el('p', 'more', '이런 질문도 있어요')); const g = el('div', 'grid');
  const same = Object.keys(Q).filter(x => x !== id && TO[x] === to), rest = Object.keys(Q).filter(x => x !== id && TO[x] !== to); [...same, ...rest].slice(0, 4).forEach(x => { const a = el('a'), i = el('img'); a.href = 'pick.html?ask=' + x; i.src = pic(x); i.alt = ''; i.loading = 'lazy'; a.append(i, el('b', '', Q[x].ask)); g.append(a); }); box.append(g);
  const all = el('a', 'go sub', '타로 더 보기'); all.href = 'index.html'; box.append(all, el('p', 'small', '타로는 앞날을 약속하지 않아요. 마음을 들여다보는 데 쓰세요.'));
}
$('#start').onclick = () => show('draw', true); $('#back').onclick = () => history.back();
history.replaceState({ n: 'cover' }, ''); addEventListener('popstate', e => { const n = (e.state && e.state.n) || 'cover'; show(n === 'result' && !$('#pkResult').children.length ? 'cover' : n, false); });
})();
