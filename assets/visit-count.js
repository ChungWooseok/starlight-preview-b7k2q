/* 첫 화면 방문자 수 버튼: 보여 주기만 합니다. 세는 일은 assets/site-visit.js 한 곳.
   켜고 끄기는 Supabase visit_settings.show_on_home, 설치 파일은 supabase-visit/visit_counter_v1.sql */
(() => {
  'use strict';
  const base = String(window.SAJU_CONFIG?.apiBase || '').replace(/\/$/, '');
  const key = String(window.SAJU_MEMBER?.anonKey || '');
  if (!base || !key) return;
  const box = document.getElementById('visit-box');
  if (!box) return;
  const rpc = name => fetch(base + '/rest/v1/rpc/' + name, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: '{}', keepalive: true
  }).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.status === 204 ? null : r.json(); });
  const button = box.querySelector('button'), panel = box.querySelector('p');
  const number = n => Number(n).toLocaleString('ko-KR') + '명';
  const paint = s => {
    box.hidden = !s?.show;
    if (!s?.show) return;
    box.querySelector('[data-visit="today"]').textContent = number(s.today);
    box.querySelector('[data-visit="total"]').textContent = number(s.total);
  };
  const load = () => rpc('visit_stats').then(paint).catch(() => { box.hidden = true; });
  button.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
    button.setAttribute('aria-expanded', String(!panel.hidden));
    if (!panel.hidden) load();
  });
  // 상자는 숨긴 채로 시작하고, 서버가 켜짐이라고 할 때만 보입니다.
  load();
})();
