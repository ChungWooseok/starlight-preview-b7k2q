/* Free release entry; legacy and account callbacks remain available.
   2027-01-02 21:50 Claude(PM, 대표님 지시 "이제부터 네가 이어받아서 수정하고 배포해"):
   - ?ch=instagram 도 새 사이트로 보낸다. 인스타 DM 손님은 전처럼 신년운세로 바로 가되, 새 사이트의 2027년 신년운세(#/saju/year)로 간다.
   - 옛 화면의 "사주" 단추(index.html#teachers)도 새 사이트 첫 화면으로 보낸다.
   - 새 사이트(/v2/)는 방문 통계를 따로 세지 않으므로, 넘기기 전에 여기서 방문과 유입 꼬리표(ch)를 한 번 기록한다. */
(()=>{"use strict";
 if(location.pathname!=="/"&&location.pathname!=="/index.html")return;
 const q=new URLSearchParams(location.search);
 const hash=location.hash;
 if(q.has("legacy")||q.has("owner"))return; /* ?owner=1·0 은 옛 첫 화면에서 기기 빼기 안내를 보여 준다 */
 if(hash.length>1&&hash!=="#teachers")return;
 const allow=new Set(["ch","owner","v","utm_source","utm_medium","utm_campaign","utm_content","utm_term","ref","gclid","fbclid"]);
 if([...q.keys()].some(k=>!allow.has(k)))return;
 const landing=q.get("ch")==="instagram"&&!hash?"#/saju/year":"";
 if(!q.has("ch")){
   let source="direct";try{const ref=new URL(document.referrer);const h=ref.hostname.toLowerCase();const groups={facebook:["facebook.com","fb.com","fb.watch"],instagram:["instagram.com"],threads:["threads.net","threads.com"],youtube:["youtube.com","youtu.be"],tiktok:["tiktok.com"],danggeun:["daangn.com","danggeun.com","karrotmarket.com"],kakao:["kakao.com","kakao.co.kr","kko.to"],naver:["naver.com","naver.me"]};source=Object.keys(groups).find(c=>groups[c].some(x=>h===x||h.endsWith("."+x)))||"direct";}catch{}
   q.set("ch",source);
 }
 const target="/v2/"+(q.size?"?"+q.toString():"")+landing;
 let gone=false;const go=()=>{if(gone)return;gone=true;location.replace(target)};
 document.documentElement.style.visibility="hidden";
 try{const s=document.createElement("script");s.src="/assets/site-visit.js?v=20261226-channel8";s.onload=()=>setTimeout(go,60);s.onerror=go;document.head.appendChild(s);setTimeout(go,1500)}catch{go()}
})();
