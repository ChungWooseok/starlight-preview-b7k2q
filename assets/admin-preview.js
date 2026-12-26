/* 관리자 시험 보기 (2026-12-25 우석님 지시): 결제가 열리기 전에 관리자만 결과를 끝까지 확인합니다.
 * 관리자 여부는 주소나 브라우저 값이 아니라 서버(admin-session)가 로그인 토큰으로 확인합니다.
 * 주문·결제·매출 기록을 만들지 않고, 타로 풀이권도 쓰지 않습니다. */
(() => {
  'use strict';
  let on = false, verifiedToken = '';
  const read = (store, key) => { try { return JSON.parse(window[store].getItem(key)); } catch { return null; } };
  function tokens() {
    const out = [], admin = read('sessionStorage', 'sajudosa_admin_session_v1'), m = read('localStorage', 'sajudosa-member-v1');
    if (admin?.accessToken && Date.parse(admin.expiresAt) > Date.now()) out.push(admin.accessToken);
    if (m?.access && m.until > Date.now()) out.push(m.access);
    return out;
  }
  async function verify() {
    const base = String(window.SAJU_CONFIG?.apiBase || '').replace(/\/+$/, '');
    if (!base) return false;
    if (!tokens().length && window.SajuMember?.loggedIn()) {
      // Refresh an expiring existing customer session; never create a new membership.
      try { await window.SajuMember.wallet(); } catch {}
    }
    for (const token of tokens()) {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
      try {
        const res = await fetch(base + '/functions/v1/admin-session', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: '{}', signal: stop.signal });
        const data = await res.json();
        if (res.ok && data?.ok === true) { verifiedToken = token; return true; }
      } catch {} finally { clearTimeout(timer); }
    }
    return false;
  }
  function badge() {
    const b = document.createElement('div');
    b.id = 'admin-preview-badge';
    b.textContent = '관리자 시험 보기 · 결제·매출 기록 없음';
    b.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:9999;padding:6px 14px;border-radius:999px;background:#2b1d4a;color:#fff;font-size:13px;white-space:nowrap;pointer-events:none';
    document.body.append(b);
  }
  const ready = verify().then(ok => {
    on = ok;
    if (ok) { badge(); window.dispatchEvent(new Event('admin-preview-on')); }
    return ok;
  });
  // The server repeats the authenticated allowlist check, even after the local gate.
  async function generateReport(teacher, plan, chart, question, draft, sex) {
    if (!(await ready) || !verifiedToken) return {ok:false,error:'admin_required'};
    const cacheKey = 'sajudosa-admin-ai-preview-v1';
    try {
      const cached = read('sessionStorage', cacheKey);
      if (draft && cached?.draft === draft && cached.teacher === teacher && cached.plan === plan && cached.until > Date.now() && cached.reading?.source === 'anthropic-report-v1') return {ok:true,reading:cached.reading};
    } catch {}
    const reply = await window.SajuApi.post('admin-reading-preview', {teacher,plan,chart,question,sex}, {token:verifiedToken,timeout:150000});
    if (!reply.ok || reply.data?.reading?.source !== 'anthropic-report-v1') return {ok:false,error:reply.data?.error || reply.error || 'ai_failed'};
    try { if(draft) window.sessionStorage.setItem(cacheKey,JSON.stringify({draft,teacher,plan,until:Date.now()+15*60*1000,reading:reply.data.reading})); } catch {}
    return {ok:true,reading:reply.data.reading};
  }
  window.SajuAdminPreview = Object.freeze({ ready, generateReport, get on() { return on; } });
})();
