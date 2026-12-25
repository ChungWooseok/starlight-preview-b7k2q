/* 첫 화면 "오늘의 방문자 수" 버튼: 누르면 펼치고 다시 누르면 접습니다. 보여 주기만 합니다.
   세는 일은 assets/site-visit.js, 읽는 함수는 supabase-visit/visit_counter_v1.sql */
(() => {
  'use strict';
  const box = document.getElementById('visit-box');
  if (!box) return;
  const button = box.querySelector('button'), panel = box.querySelector('p');
  const today = box.querySelector('[data-visit="today"]'), total = box.querySelector('[data-visit="total"]');
  const numbers = box.querySelector('[data-visit="numbers"]'), note = box.querySelector('[data-visit="note"]');
  const number = n => Number(n).toLocaleString('ko-KR') + '명';
  const say = text => { numbers.hidden = !!text; note.hidden = !text; note.textContent = text; };
  const load = () => {
    const base = String(window.SAJU_CONFIG?.apiBase || '').replace(/\/$/, '');
    const key = String(window.SAJU_MEMBER?.anonKey || '');
    say('불러오는 중이에요.');
    fetch(base + '/rest/v1/rpc/visit_stats', {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: '{}'
    }).then(r => { if (!r.ok) throw new Error('visit_stats ' + r.status); return r.json(); }).then(s => {
      if (!Number.isSafeInteger(s?.today) || !Number.isSafeInteger(s?.total)) throw new Error('visit_stats');
      today.textContent = number(s.today);
      total.textContent = number(s.total);
      say('');
    }).catch(() => say('방문자 수는 준비 중이에요.'));
  };
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) load();
  });
})();
