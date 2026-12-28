/* 2026-12-28 다트: 계정당 한 번 무료 체험. 관리자 인증은 기존 모듈 그대로 둔다. */
(()=>{
  'use strict';
  const start=Date.parse('2026-12-27T00:00:00+09:00'), stop=Date.parse('2027-01-11T00:00:00+09:00');
  const active=()=>Date.now()>=start&&Date.now()<stop&&window.SAJU_CONFIG?.inicis?.enabled===false;
  const read=()=>{try{return JSON.parse(localStorage.getItem('sajudosa-member-v1'));}catch{return null;}};
  const loggedIn=()=>!!read()?.access&&!!window.SajuMember?.loggedIn();
  function login(){window.SajuMember?.choose(location.href);}
  async function call(body){
    if(!active())return {ok:false,error:'trial_closed'};
    let s=read();
    if(s?.refresh&&s.until-Date.now()<60000&&window.SajuMember?.loggedIn()){
      try{await window.SajuMember.wallet();s=read();}catch{}
    }
    if(!s?.access||Number(s.until)<=Date.now()||!window.SajuMember?.loggedIn())return {ok:false,error:'login_required'};
    const root=String(window.SAJU_CONFIG?.apiBase||'').replace(/\/+$/,'');
    const anon=String(window.SAJU_MEMBER?.anonKey||'').trim();
    if(!root||!anon||/^sb_secret_/.test(anon))return {ok:false,error:'trial_unavailable'};
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),150000);
    try{
      const r=await fetch(root+'/functions/v1/free-trial-20270110',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+s.access,apikey:anon},body:JSON.stringify(body),signal:controller.signal});
      const d=await r.json();
      return r.ok&&d?.ok===true?d:{ok:false,error:d?.error||(r.status===401?'login_required':'trial_unavailable')};
    }catch{return {ok:false,error:'trial_unavailable'};}
    finally{clearTimeout(timer);}
  }
  const requestId=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
  const note=e=>({trial_used:'이 계정은 체험을 이미 이용하셨습니다.',login_required:'카카오 또는 구글로 로그인해 주세요.',social_login_required:'카카오 또는 구글로 로그인해 주세요.',trial_closed:'무료 체험 기간이 끝났습니다.',generation_in_progress:'결과지를 확인하는 중입니다. 잠시 후 다시 시도해 주세요.',trial_retry_limit:'결과지 확인에 실패했습니다. 고객센터에 문의해 주세요.'}[e]||'체험 연결이 지연되었습니다. 다시 시도해 주세요.');
  window.SajuTrial=Object.freeze({active,loggedIn,login,status:()=>call({action:'status'}),requestId,note,consume:(service,requestId,extra={})=>call({action:'consume',service,requestId,...extra})});
})();
