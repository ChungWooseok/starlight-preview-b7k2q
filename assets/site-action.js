/* 2026-12-30 클로드 · 타로 결과 / 사주 결과를 본 사람을 채널별로 셉니다(익명, 하루 한 번, 비차단). */
(()=>{'use strict';try{
 const ls=localStorage,path=location.pathname;
 const channels=['facebook','instagram','threads','youtube','tiktok','danggeun','kakao','naver'];
 const today=new Date(Date.now()+32400000).toISOString().slice(0,10);
 /* 어디서 들어왔는지 그날 하루 기억합니다(타로·사주 화면으로 넘어가도 유지). */
 let from='';
 const tag=(new URLSearchParams(location.search).get('ch')||'').trim().toLowerCase();
 if(channels.includes(tag))from=tag;
 else if(document.referrer){try{const h=new URL(document.referrer).hostname.toLowerCase();
   const d={facebook:['facebook.com','fb.com','fb.watch'],instagram:['instagram.com'],threads:['threads.net','threads.com'],youtube:['youtube.com','youtu.be'],tiktok:['tiktok.com'],danggeun:['daangn.com','danggeun.com','karrotmarket.com'],kakao:['kakao.com','kakao.co.kr','kko.to'],naver:['naver.com','naver.me']};
   from=channels.find(c=>d[c].some(x=>h===x||h.endsWith('.'+x)))||'';}catch{}}
 if(from)ls.setItem('sajudosa_ch_v1',today+' '+from);
 /* 우석님 기기·봇·추적 거부는 세지 않습니다(방문 집계와 같은 기준). */
 if(ls.getItem('sajudosa_visit_owner_v1')==='1'||sessionStorage.getItem('sajudosa_admin_session_v1'))return;
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||navigator.webdriver===true||/bot|crawler|spider|headless/i.test(navigator.userAgent))return;
 const channel=()=>{const s=(ls.getItem('sajudosa_ch_v1')||'').split(' ');return s[0]===today?s[1]:'direct';};
 const shown=id=>{const e=document.getElementById(id);return !!e&&!e.hidden&&e.getClientRects().length>0;};
 const rules=[];
 if(/\/tarot\/(index\.html)?$/.test(path))rules.push(['tarot',()=>shown('result')||shown('lum-outcome')]);
 if(/\/saju\.html$/.test(path))rules.push(['saju',()=>shown('nextStep')]);
 if(/\/result\.html$/.test(path))rules.push(['saju',()=>shown('resultContent')]);
 /* 2027-01-02 신년운세 새 화면의 맛보기 결과도 사주 결과로 셉니다. */
 if(/\/(2027|love|work|family|wealth|life|palja)\/(index\.html)?$/.test(path))rules.push(['saju',()=>shown('nyResult')]);
 if(/\/tarot\/pick\.html$/.test(path))rules.push(['tarot',()=>shown('pkResult')]);
 if(!rules.length)return;
 const sent=new Set();
 function send(action){
  const key='sajudosa_action_'+action;
  if(sent.has(action)||ls.getItem(key)===today)return;sent.add(action);
  let id=ls.getItem('sajudosa_visit_browser_v1');
  if(!id){id=crypto.randomUUID();ls.setItem('sajudosa_visit_browser_v1',id);}
  const apikey=window.SAJU_MEMBER?.anonKey||'sb_publishable_FAo5LvqjqjwDilv4D5o2Ww_l2ma2FpG';
  fetch('https://hbexmjvvfirvixpgfght.supabase.co/rest/v1/rpc/record_site_action_v1',{method:'POST',headers:{'Content-Type':'application/json',apikey},body:JSON.stringify({p_id:id,p_channel:channel(),p_action:action}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true})
   .then(r=>r.ok?r.json():false).then(ok=>{if(ok===true)ls.setItem(key,today);}).catch(()=>{});
 }
 const check=()=>rules.forEach(([a,f])=>{if(f())send(a);});
 new MutationObserver(check).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','style']});
 check();
}catch{/* 통계 오류가 손님 이용을 막지 않게 합니다. */}})();
