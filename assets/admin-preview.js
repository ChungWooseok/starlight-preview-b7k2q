/* 관리자 시험 보기 (2026-12-25 우석님 지시): 결제가 열리기 전에 관리자만 결과를 끝까지 확인합니다.
 * 관리자 여부는 주소나 브라우저 값이 아니라 서버(admin-session)가 로그인 토큰으로 확인합니다.
 * 주문·결제·매출 기록을 만들지 않고, 타로 풀이권도 쓰지 않습니다. */
(() => {
  'use strict';
  let on = false, verifiedToken = '', checkedAt = 0, checking = null, lastKey = '';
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
    const old=read('sessionStorage','sajudosa_admin_session_v1');
    if(old?.refreshToken && Date.parse(old.expiresAt||0)<=Date.now()+60000 && window.SAJU_MEMBER?.anonKey){
      try {
        const r=await fetch(base+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:window.SAJU_MEMBER.anonKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:old.refreshToken}),signal:AbortSignal.timeout(12000)});
        if(r.ok){const d=await r.json();if(d.access_token&&d.refresh_token)sessionStorage.setItem('sajudosa_admin_session_v1',JSON.stringify({...old,accessToken:d.access_token,refreshToken:d.refresh_token,expiresAt:new Date(Date.now()+(Number(d.expires_in)||3600)*1000).toISOString()}));}
      }catch{}
    }
    if (!tokens().length && !window.SajuMember && window.SAJU_MEMBER?.anonKey) {
      const old=read('localStorage','sajudosa-member-v1');
      if(old?.refresh)try{const r=await fetch(base+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:window.SAJU_MEMBER.anonKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:old.refresh}),signal:AbortSignal.timeout(12000)});if(r.ok){const d=await r.json();if(d.access_token&&d.refresh_token)localStorage.setItem('sajudosa-member-v1',JSON.stringify({access:d.access_token,refresh:d.refresh_token,until:Date.now()+(Number(d.expires_in)||3600)*1000}));}}catch{}
    }
    if (!tokens().length && window.SajuMember?.loggedIn()) {
      // Refresh an expiring existing customer session; never create a new membership.
      try { await window.SajuMember.wallet(); } catch {}
    }
    for (const token of tokens()) {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
      try {
        const res = await fetch(base + '/functions/v1/admin-session', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, ...(window.SAJU_MEMBER?.anonKey ? {apikey:window.SAJU_MEMBER.anonKey} : {}) }, body: '{}', signal: stop.signal });
        const data = await res.json();
        if (res.ok && data?.ok === true) { verifiedToken = token; return true; }
      } catch {} finally { clearTimeout(timer); }
    }
    return false;
  }
  function badge() {
    if(document.getElementById('admin-preview-badge'))return;
    const b = document.createElement('div');
    b.id = 'admin-preview-badge';
    b.textContent = '관리자 시험 보기 · 결제·매출 기록 없음';
    b.style.cssText = 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:9999;padding:6px 14px;border-radius:999px;background:#2b1d4a;color:#fff;font-size:13px;white-space:nowrap;pointer-events:none';
    document.body.append(b);
  }
  function ensure() {
    if(checking)return checking;
    const key=tokens().join('|');
    if(on && key===lastKey && Date.now()-checkedAt<60000)return Promise.resolve(true);
    if(!on && key===lastKey && Date.now()-checkedAt<1500)return Promise.resolve(false);
    checking=verify().then(ok=>{
      on=ok;checkedAt=Date.now();lastKey=tokens().join('|');
      if(ok){badge();window.dispatchEvent(new Event('admin-preview-on'));}
      else{verifiedToken='';document.getElementById('admin-preview-badge')?.remove();}
      return ok;
    }).finally(()=>{checking=null;});
    return checking;
  }
  window.addEventListener('pageshow',e=>{if(e.persisted){checkedAt=0;ensure();}});
  window.addEventListener('storage',e=>{if(e.key==='sajudosa-member-v1'){checkedAt=0;ensure();}});
  const ready=ensure();
  // The server repeats the authenticated allowlist check, even after the local gate.
  async function generateReport(teacher, plan, chart, question, draft, sex) {
    if (!(await ensure()) || !verifiedToken) return {ok:false,error:'admin_required'};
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
  window.SajuAdminPreview = Object.freeze({ get ready() { return ensure(); }, generateReport, get on() { return on && tokens().includes(verifiedToken); } });
})();

/* 2026-12-27 다트 — 무료 체험은 서버에서 계정당 한 번만 허용합니다. */
(()=>{
  const active=()=>Date.now()>=Date.parse('2026-12-26T00:00:00+09:00')&&Date.now()<Date.parse('2027-01-11T00:00:00+09:00')&&window.SAJU_CONFIG?.inicis?.enabled===false;
  const read=()=>{try{return JSON.parse(localStorage.getItem('sajudosa-member-v1'));}catch{return null;}};
  const loggedIn=()=>!!read()?.access;
  const root=String(window.SAJU_CONFIG?.apiBase||'').replace(/\/+$/,'');
  const returnKey='sajudosa-free-trial-return';
  function login(){
    try{sessionStorage.setItem(returnKey,JSON.stringify({path:location.pathname+location.search,until:Date.now()+15*60000}));}catch{}
    window.SajuMember?.choose(location.href);
  }
  // OAuth callback strips its query; restore only the same-page customer draft.
  try{const r=JSON.parse(sessionStorage.getItem(returnKey));if(r&&r.until>Date.now()&&loggedIn()&&r.path.startsWith(location.pathname+'?')&&!r.path.startsWith('//')&&!location.search){history.replaceState(null,'',r.path);sessionStorage.removeItem(returnKey);}}catch{}
  async function call(body){
    if(!active())return {ok:false,error:'trial_closed'};
    let s=read();
    if(s?.refresh&&s.until-Date.now()<60000&&window.SajuMember?.loggedIn())try{await window.SajuMember.wallet();s=read();}catch{}
    if(!s?.access||s.until<=Date.now())return {ok:false,error:'login_required'};
    try{
      const r=await fetch(root+'/functions/v1/free-trial-20270110',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+s.access,...(window.SAJU_MEMBER?.anonKey?{apikey:window.SAJU_MEMBER.anonKey}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(150000)});
      const d=await r.json();return d?.ok?d:{ok:false,error:d?.error||(r.status===401?'login_required':'trial_unavailable')};
    }catch{return {ok:false,error:'trial_unavailable'};}
  }
  const status=()=>call({action:'status'});
  const requestId=()=>crypto.randomUUID();
  const note=e=>({trial_used:'이 계정은 체험을 이미 이용하셨습니다.',login_required:'카카오 또는 구글로 로그인해 주세요.',social_login_required:'카카오 또는 구글로 로그인해 주세요.',trial_closed:'무료 체험 기간이 끝났습니다.',generation_in_progress:'이미 결과지를 작성하고 있습니다. 잠시 후 다시 시도해 주세요.',trial_retry_limit:'결과지 작성에 실패했습니다. 고객센터에 문의해 주세요.'}[e]||'체험 연결이 지연되었습니다. 다시 시도해 주세요.');
  window.SajuTrial=Object.freeze({active,loggedIn,login,status,requestId,note,consume:(service,requestId,extra={})=>call({action:'consume',service,requestId,...extra})});
})();
