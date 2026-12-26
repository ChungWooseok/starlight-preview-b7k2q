/* 2026-12-26 다트 제작 · 8채널 및 알려진 외부 유입 도메인 분류
   2026-12-25 다트 제작 · 사이트 익명 방문 집계, 비차단 */
(()=>{'use strict';try{
 /* 2026-12-25 우석님 지시: 우석님 기기는 세지 않습니다.
    주소 끝에 ?owner=1 을 붙여 한 번 열면 이 브라우저는 빠지고, ?owner=0 이면 다시 셉니다.
    같은 탭에서 관리자로 로그인한 흔적이 있어도 그때부터 이 브라우저를 뺍니다. */
 const ownerKey='sajudosa_visit_owner_v1',owner=new URLSearchParams(location.search).get('owner');
 const tell=text=>{const n=document.createElement('p');n.setAttribute('role','status');n.textContent=text;n.style.cssText='position:fixed;left:12px;right:12px;top:12px;z-index:2147483647;margin:0;padding:14px;border-radius:12px;background:#fffbf0;color:#171717;border:1px solid #a38c68;text-align:center;font:700 16px/1.5 sans-serif';document.body.append(n);setTimeout(()=>n.remove(),6000);};
 if(owner==='1'){localStorage.setItem(ownerKey,'1');tell('이 기기는 이제 방문자 수에 넣지 않습니다.');}
 if(owner==='0'){localStorage.removeItem(ownerKey);tell('이 기기를 다시 방문자 수에 넣습니다.');}
 if(sessionStorage.getItem('sajudosa_admin_session_v1'))localStorage.setItem(ownerKey,'1');
 let token='';try{const a=JSON.parse(sessionStorage.getItem('sajudosa_admin_session_v1')||'null'),m=JSON.parse(localStorage.getItem('sajudosa-member-v1')||'null');token=a?.accessToken&&(!a.expiresAt||Date.parse(a.expiresAt)>Date.now())?a.accessToken:m?.access&&m.until>Date.now()?m.access:'';}catch{}
 if(localStorage.getItem(ownerKey)==='1'&&!token)return;
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
 if(navigator.webdriver===true||/bot|crawler|spider|headless/i.test(navigator.userAgent))return;
 const key='sajudosa_visit_browser_v1',dayKey='sajudosa_visit_recorded_v1';
 const today=new Date(Date.now()+32400000).toISOString().slice(0,10);
 const channelKeys=['facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver'];
 const tag=(new URLSearchParams(location.search).get('ch')||'').trim().toLowerCase();
 let internal=false,refChannel;try{
   if(document.referrer){const ref=new URL(document.referrer);internal=ref.origin===location.origin;
   if(!internal&&['https:','http:'].includes(ref.protocol)){
     const domains={facebook:['facebook.com','fb.com','fb.watch'],instagram:['instagram.com'],threads:['threads.net','threads.com'],youtube:['youtube.com','youtu.be'],tiktok:['tiktok.com'],danggeun:['daangn.com','danggeun.com','karrotmarket.com'],kakao:['kakao.com','kakao.co.kr','kko.to'],naver:['naver.com','naver.me']};
     const h=ref.hostname.toLowerCase();refChannel=channelKeys.find(ch=>domains[ch].some(d=>h===d||h.endsWith('.'+d)));
   }}
 }catch{}
 const channel=channelKeys.includes(tag)?tag:internal?undefined:refChannel||'direct';
 const chKey=channel?'sajudosa_channel_recorded_v1_'+channel:null;
 let id=localStorage.getItem(key);
 if(!id||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))){id=crypto.randomUUID();localStorage.setItem(key,id);}
 if(!token&&localStorage.getItem(dayKey)===today&&(!chKey||localStorage.getItem(chKey)===today))return;
 fetch('https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/site-visit',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({id,...(channel?{channel}:{})}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).then(r=>r.ok?r.json():null).then(data=>{if(data?.excluded===true)localStorage.setItem(ownerKey,'1');else if(data?.recorded===true){localStorage.setItem(dayKey,today);if(chKey)localStorage.setItem(chKey,today);}}).catch(()=>{});
}catch{/* 방문 통계 오류가 서비스 이용을 막지 않도록 처리합니다. */}})();
