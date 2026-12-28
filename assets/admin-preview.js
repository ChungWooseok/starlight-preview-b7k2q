/* 2026-12-27 다트: 관리자 검수 세션 복구. 권한은 항상 서버의 허용목록으로 검사한다. */
(() => {
  'use strict';
  const KEY='sajudosa_admin_session_v1', MEMBER='sajudosa-member-v1', INTENT='sajudosa-admin-inspection-v1', RETURN='sajudosa-admin-preview-return-v1';
  let on=false, verifiedToken='', verifiedUntil=0;
  const read=(store,key)=>{try{return JSON.parse(window[store].getItem(key));}catch{return null;}};
  const put=(store,key,value)=>{try{window[store].setItem(key,JSON.stringify(value));}catch{}};
  const base=()=>String(window.SAJU_CONFIG?.apiBase||'').replace(/\/+$/,'');
  const anon=()=>String(window.SAJU_MEMBER?.anonKey||'').trim();
  const isAdminSession=s=>!!s?.accessToken;
  const ownerHint=()=>{try{return localStorage.getItem('sajudosa_visit_owner_v1')==='1';}catch{return false;}};
  const requested=()=>new URLSearchParams(location.search).get('admin')==='1'||!!read('sessionStorage',INTENT)||isAdminSession(read('sessionStorage',KEY));
  function intent(){put('sessionStorage',INTENT,{at:Date.now()});}
  async function request(path,body,token) {
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),15000);
    const headers={'Content-Type':'application/json'};
    const key=anon();if(key&&!/^sb_secret_/.test(key))headers.apikey=key;
    if(token)headers.Authorization='Bearer '+token;
    try{
      const res=await fetch(base()+path,{method:'POST',headers,body:JSON.stringify(body),signal:stop.signal});
      const data=await res.json().catch(()=>null);return {status:res.status,ok:res.ok,data};
    }catch{return {status:0,ok:false,data:null};}finally{clearTimeout(timer);}
  }
  async function verifyToken(token,until){
    if(!token||until<=Date.now())return false;
    let res=await request('/functions/v1/admin-session',{},token);
    if(!res.status||res.status>=500)res=await request('/functions/v1/admin-session',{},token);
    if(res.ok&&res.data?.ok===true){verifiedToken=token;verifiedUntil=until;return true;}
    return false;
  }
  async function renew(s,kind){
    if(kind!=='admin')return null;
    const refresh=s?.refreshToken;
    if(!refresh||!anon()||/^sb_secret_/.test(anon()))return null;
    const r=await request('/auth/v1/token?grant_type=refresh_token',{refresh_token:refresh});
    if(!r.ok||!r.data?.access_token||!r.data?.refresh_token)return null;
    const until=Date.now()+Math.min(Number(r.data.expires_in)||3600,3600)*1000;
    if(kind==='admin') {
      const next={...s,accessToken:r.data.access_token,refreshToken:r.data.refresh_token,expiresAt:new Date(until).toISOString()};
      put('sessionStorage',KEY,next);return {token:next.accessToken,until};
    }
    // Do not rotate a member token behind the member SDK's back. Member refresh occurs via wallet() instead.
    return null;
  }
  async function verify(){
    if(!base())return false;
    const s=read('sessionStorage',KEY);
    if(isAdminSession(s)){
      intent();
      const expires=Date.parse(s.expiresAt)||0;
      if(expires>Date.now()+60000 && await verifyToken(s.accessToken,expires))return true;
      const next=await renew(s,'admin');
      if(next&&await verifyToken(next.token,next.until))return true;
      if(expires>Date.now()&&await verifyToken(s.accessToken,expires))return true;
    }
    let m=read('localStorage',MEMBER);
    if(m?.access&&m.until>Date.now()+60000&&await verifyToken(m.access,m.until))return true;
    if(m?.access&&m.until<=Date.now()+60000&&window.SajuMember?.loggedIn()){
      try{await window.SajuMember.wallet();}catch{}
      m=read('localStorage',MEMBER);
    }
    return !!(m?.access&&await verifyToken(m.access,Number(m.until)||0));
  }
  function adminLogin(){
    const u=new URL(location.href); u.searchParams.set('admin','1');
    // The return record never contains order credentials, and only the same origin is accepted by the dashboard.
    if(!u.searchParams.has('order')&&!u.searchParams.has('token'))put('sessionStorage',RETURN,{path:u.pathname+u.search+u.hash,until:Date.now()+20*60*1000});
    intent();location.assign('/admin/index.html');
  }
  function badge(ok){
    if(!document.body)return;
    document.getElementById('admin-preview-badge')?.remove();
    const b=document.createElement('div');b.id='admin-preview-badge';b.setAttribute('role','status');
    b.style.cssText='position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:9999;max-width:calc(100% - 24px);width:max-content;padding:8px 15px;border-radius:18px;background:#15284d;color:#fff;font-size:15px;text-align:center;box-shadow:0 2px 8px #0004';
    if(ok){b.textContent='관리자 전체 시험 모드 · 결제·차감 없음';b.style.pointerEvents='none';}
    else{
      const t=document.createElement('span');t.textContent='관리자 시험 인증이 필요합니다. ';
      const a=document.createElement('button');a.type='button';a.textContent='관리자로 다시 로그인';a.style.cssText='display:inline-block;padding:7px 10px;margin:4px;border:0;border-radius:10px;background:#ffcf48;color:#17233c;font-weight:800;cursor:pointer';
      a.addEventListener('click',adminLogin);b.append(t,a);
    }
    document.body.append(b);
  }
  const dom=document.readyState==='loading'?new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true})):Promise.resolve();
  const ready=dom.then(verify).then(ok=>{
    on=ok;if(ok){intent();badge(true);window.dispatchEvent(new Event('admin-preview-on'));}
    else if(requested()||ownerHint())badge(false);
    return ok;
  }).catch(()=>{if(requested()||ownerHint())badge(false);return false;});
  // The server repeats the authenticated allowlist check, even after the local gate.
  // AI가 글을 새로 쓰면 충전금이 나간다. 누르기 전에 한 번 묻는다(허락은 10분).
  let spendOkUntil=0;
  function okToSpend(){
    if(spendOkUntil>Date.now()||typeof window.confirm!=='function')return true;
    if(!window.confirm('AI가 글을 새로 씁니다. 충전해 둔 돈이 나갑니다.\n만들까요?'))return false;
    spendOkUntil=Date.now()+10*60*1000;return true;
  }
  async function generateReport(teacher, plan, chart, question, draft, sex) {
    if (!(await ready) || !verifiedToken || verifiedUntil<=Date.now()) return {ok:false,error:'admin_required'};
    const cacheKey = 'sajudosa-admin-ai-preview-v1';
    try {
      const cached = read('sessionStorage', cacheKey);
      if (draft && cached?.draft === draft && cached.teacher === teacher && cached.plan === plan && cached.until > Date.now() && cached.reading?.source === 'anthropic-report-v1') return {ok:true,reading:cached.reading};
    } catch {}
    if (!okToSpend()) return {ok:false,error:'cancelled'};
    const reply = await window.SajuApi.post('admin-reading-preview', {teacher,plan,chart,question,sex}, {token:verifiedToken,timeout:150000});
    if (!reply.ok || reply.data?.reading?.source !== 'anthropic-report-v1') return {ok:false,error:reply.data?.error || reply.error || 'ai_failed'};
    try { if(draft) window.sessionStorage.setItem(cacheKey,JSON.stringify({draft,teacher,plan,until:Date.now()+15*60*1000,reading:reply.data.reading})); } catch {}
    return {ok:true,reading:reply.data.reading};
  }
  // Review-only resumable synthetic QA. No draft, chart, name, or question is sent.
  async function callV7(body) {
    if (!(await ready) || !verifiedToken || verifiedUntil<=Date.now()) throw Error('admin_required');
    if(body?.action==='part'&&!okToSpend())throw Error('cancelled');
    const reply=await window.SajuApi.post('admin-reading-preview-v7',body,{token:verifiedToken,timeout:120000});
    if (!reply.ok || reply.data?.ok!==true) throw Error(reply.status===401||reply.status===403?'admin_required':(reply.data?.error||reply.error||'network'));
    return reply.data;
  }
  // Admin-only free token-count diagnostic. Fixed body; never invokes the generation endpoint.
  async function countV7() {
    if (!(await ready) || !verifiedToken || verifiedUntil<=Date.now()) throw Error('admin_required');
    const reply=await window.SajuApi.post('admin-reading-preview-v7-count',{action:'count'},{token:verifiedToken,timeout:90000});
    if (!reply.ok || reply.data?.ok!==true) throw Error(reply.status===401||reply.status===403?'admin_required':(reply.data?.error||reply.error||'network'));
    return reply.data;
  }
  async function callPersonalV7(body) {
    if (!(await ready) || !verifiedToken || verifiedUntil<=Date.now()) throw Error('admin_required');
    if(body?.action==='part'&&!okToSpend())throw Error('cancelled');
    const reply=await window.SajuApi.post('admin-reading-preview-personal-v7',body,{token:verifiedToken,timeout:120000});
    if (!reply.ok || reply.data?.ok!==true) throw Error(reply.status===401||reply.status===403?'admin_required':(reply.data?.error||reply.error||'network'));
    return reply.data;
  }
  async function countPersonalV7(input) {
    if (!(await ready) || !verifiedToken || verifiedUntil<=Date.now()) throw Error('admin_required');
    const reply=await window.SajuApi.post('admin-reading-preview-personal-v7-count',{action:'count',input},{token:verifiedToken,timeout:90000});
    if (!reply.ok || reply.data?.ok!==true) throw Error(reply.status===401||reply.status===403?'admin_required':(reply.data?.error||reply.error||'network'));
    return reply.data;
  }
  window.SajuAdminPreview = Object.freeze({ ready, generateReport, callV7, countV7, callPersonalV7, countPersonalV7, get on() { return on && verifiedUntil>Date.now(); }, requested, adminLogin });
})();
