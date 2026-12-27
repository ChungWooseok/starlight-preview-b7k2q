'use strict';
(async()=>{
 const button=document.getElementById('admin-google'),error=document.getElementById('admin-google-error');
 if(!button||!error)return;
 const base=String(window.SAJU_CONFIG?.apiBase||'').replace(/\/+$/,'');
 const key=String(window.SAJU_MEMBER?.anonKey||'').trim();
 const verifierKey='sajudosa-admin-google-pkce-v1', sessionKey='sajudosa_admin_session_v1';
 const callback='https://xn--hq1bt8vba426f.com/admin/index.html';
 const fail=msg=>{error.textContent=msg;error.hidden=false;button.disabled=false;button.textContent='구글 계정으로 관리자 로그인';};
 const safe=arr=>btoa(String.fromCharCode(...arr)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const start=async()=>{
   error.hidden=true;button.disabled=true;
   try{
     if(!base||!key||key.startsWith('sb_secret_')||!window.crypto?.subtle)throw Error('설정');
     const verifier=safe(crypto.getRandomValues(new Uint8Array(48)));
     const challenge=safe(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
     sessionStorage.setItem(verifierKey,JSON.stringify({verifier,at:Date.now()}));
     const url=new URL(base+'/auth/v1/authorize');
     url.search=new URLSearchParams({provider:'google',redirect_to:callback,code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'}).toString();
     location.assign(url.href);
   }catch{fail('구글 로그인 연결을 시작하지 못했습니다. 다시 시도해 주세요.');}
 };
 button.addEventListener('click',start);
 const query=new URLSearchParams(location.search);
 if(!query.has('code')&&!query.has('error'))return;
 const code=query.get('code');
 let pending=null;
 try{pending=JSON.parse(sessionStorage.getItem(verifierKey)||'null');sessionStorage.removeItem(verifierKey);}catch{}
 history.replaceState(null,'',location.pathname);
 if(!pending?.verifier||Date.now()-pending.at>15*60*1000||!code){fail('구글 로그인 확인이 중단되었습니다. 다시 시도해 주세요.');return;}
 button.disabled=true;button.textContent='관리자 권한 확인 중…';
 try{
   const r=await fetch(base+'/auth/v1/token?grant_type=pkce',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:pending.verifier})});
   const data=await r.json().catch(()=>null);
   if(!r.ok||!data?.access_token)throw Error('구글 인증을 확인하지 못했습니다. 다시 시도해 주세요.');
   const auth=await window.SajuApi.post('admin-session',{}, {token:data.access_token,timeout:20000});
   if(!auth.ok||!auth.data?.email){
     if(auth.status===403)throw Error('관리자로 등록된 구글 계정이 아닙니다. 등록된 관리자 계정을 선택해 주세요.');
     throw Error('관리자 권한 확인에 실패했습니다. 잠시 뒤 다시 시도해 주세요.');
   }
   sessionStorage.setItem(sessionKey,JSON.stringify({email:auth.data.email,accessToken:data.access_token,refreshToken:data.refresh_token||'',expiresAt:new Date(Date.now()+Math.min(Number(data.expires_in)||3600,3600)*1000).toISOString()}));
   location.replace(callback);
 }catch(e){fail(e.message||'관리자 로그인 실패.');}
})();
