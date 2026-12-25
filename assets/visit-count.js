/* 방문자 수: 하루에 브라우저 하나를 한 번 셉니다. 켜고 끄기는 Supabase visit_settings.show_on_home.
   설치 파일: supabase-visit/visit_counter_v1.sql */
(() => {
  'use strict';
  const base = String(window.SAJU_CONFIG?.apiBase || '').replace(/\/$/, '');
  const key = String(window.SAJU_MEMBER?.anonKey || '');
  if (!base || !key || navigator.webdriver) return;
  const rpc = name => fetch(base + '/rest/v1/rpc/' + name, {
    method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: '{}', keepalive: true
  }).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.status === 204 ? null : r.json(); });
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const STORE = 'sajudosa_visit_day';
  let counted = false;
  try { counted = localStorage.getItem(STORE) === day; } catch (e) {}
  const recorded = counted ? Promise.resolve() : rpc('record_visit').then(() => {
    try { localStorage.setItem(STORE, day); } catch (e) {}
  }).catch(() => {});
  const box = document.getElementById('visit-box');
  if (!box) return;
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
  recorded.then(load);
})();
