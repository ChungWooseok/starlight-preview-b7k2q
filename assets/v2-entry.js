/* Free release entry; legacy and account callbacks remain available. */
(()=>{"use strict";
 if(location.pathname!=="/"&&location.pathname!=="/index.html")return;
 const q=new URLSearchParams(location.search);
 if(location.hash.length>1||q.has("legacy")||q.get("ch")==="instagram")return;
 const allow=new Set(["ch","owner","v","utm_source","utm_medium","utm_campaign","utm_content","utm_term","ref","gclid","fbclid"]);
 if([...q.keys()].some(k=>!allow.has(k)))return;
 if(!q.has("ch")){
   let source="direct";try{const ref=new URL(document.referrer);const h=ref.hostname.toLowerCase();const groups={facebook:["facebook.com","fb.com","fb.watch"],instagram:["instagram.com"],threads:["threads.net","threads.com"],youtube:["youtube.com","youtu.be"],tiktok:["tiktok.com"],danggeun:["daangn.com","danggeun.com","karrotmarket.com"],kakao:["kakao.com","kakao.co.kr","kko.to"],naver:["naver.com","naver.me"]};source=Object.keys(groups).find(c=>groups[c].some(x=>h===x||h.endsWith("."+x)))||"direct";}catch{}
   q.set("ch",source);
 }
 location.replace("/v2/"+(q.size?"?"+q.toString():""));
})();