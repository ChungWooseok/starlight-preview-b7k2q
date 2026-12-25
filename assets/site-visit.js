/* 2026-12-25 다트 제작 · 사이트 익명 방문 집계, 비차단 */
(()=>{'use strict';try{
 if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1')return;
 if(navigator.webdriver===true||/bot|crawler|spider|headless/i.test(navigator.userAgent))return;
 const key='sajudosa_visit_browser_v1',dayKey='sajudosa_visit_recorded_v1';
 const today=new Date(Date.now()+32400000).toISOString().slice(0,10);
 let id=localStorage.getItem(key);
 if(!id||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id))){id=crypto.randomUUID();localStorage.setItem(key,id);}
 if(localStorage.getItem(dayKey)===today)return;
 fetch('https://hbexmjvvfirvixpgfght.supabase.co/functions/v1/site-visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).then(r=>r.ok?r.json():null).then(data=>{if(data?.recorded===true)localStorage.setItem(dayKey,today);}).catch(()=>{});
}catch{/* 방문 통계 오류가 서비스 이용을 막지 않도록 처리합니다. */}})();
