(()=>{"use strict";
const html=document.documentElement,status=document.querySelector("#saju-boot-status");
function visibleImages(){return [...document.querySelectorAll("main img,header img,nav img")].filter(img=>{const r=img.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>=0&&r.top<innerHeight+80;});}
async function reveal(){const imgs=visibleImages();for(const img of imgs)img.loading="eager";const ready=imgs.map(img=>typeof img.decode==="function"?img.decode().catch(()=>{}):Promise.resolve());await Promise.race([Promise.allSettled(ready),new Promise(r=>setTimeout(r,1800))]);requestAnimationFrame(()=>{html.removeAttribute("data-saju-boot");status?.remove();});}
let started=false;const tick=()=>{const main=document.querySelector("main"),home=!location.hash||location.hash==="#/"||location.hash==="#";const ready=window.SAJU_CONTENT_ROUTER_READY&&window.SAJU_NEW_HOUSE_HOME&&main&&(!home||!!main.querySelector(".home-guide-grid"));if(ready&&!started){started=true;clearInterval(timer);reveal();}};
const timer=setInterval(tick,40);tick();setTimeout(()=>{if(!started&&status){status.querySelector("span").textContent="연결이 지연되고 있어요.";status.querySelector("a").hidden=false;}},12000);
})();
