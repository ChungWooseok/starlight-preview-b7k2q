/* 2027-01-01 우석님: 까만 밤하늘에 별빛이 천천히 흐르며 반짝이는 배경 */
(()=>{
 const c=document.createElement('canvas');c.id='night-sky';c.setAttribute('aria-hidden','true');document.body.prepend(c);
 const x=c.getContext('2d');if(!x)return;
 const still=window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
 let w=0,h=0,S=[],last=0,raf=0;
 const star=()=>{const z=Math.random();return{x:Math.random()*w,y:Math.random()*h,r:.45+z*z*z*1.6,v:2+z*8,p:Math.random()*6.3,s:.4+Math.random()*1.3,c:Math.random()<.22?'#b9cdff':Math.random()<.12?'#ffd9f0':'#fff'}};
 function fit(){
  const d=Math.min(2,window.devicePixelRatio||1),nw=c.clientWidth,nh=c.clientHeight;if(!nw||nw===w&&nh===h)return;
  w=nw;h=nh;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);S=Array.from({length:Math.min(230,Math.round(w*h/3600))},star);if(still)draw(0);
 }
 function draw(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;x.clearRect(0,0,w,h);
  const g=x.createRadialGradient(w*.5,h*.25,0,w*.5,h*.25,Math.max(w,h)*.8);g.addColorStop(0,'rgba(52,40,120,.30)');g.addColorStop(1,'rgba(4,5,13,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(const s of S){
   s.x-=s.v*dt;s.y+=s.v*dt*.25;if(s.x<-4)s.x=w+4;if(s.y>h+4)s.y=-4;
   x.globalAlpha=.25+.6*Math.abs(Math.sin(t/1000*s.s+s.p));x.fillStyle=s.c;x.beginPath();x.arc(s.x,s.y,s.r,0,7);x.fill();
   if(s.r>1.55){x.globalAlpha*=.4;x.fillRect(s.x-6,s.y-.4,12,.8);x.fillRect(s.x-.4,s.y-6,.8,12);}
  }
  x.globalAlpha=1;
 }
 /* 이름 묻는 흰 창이 덮고 있을 때는 안 보이니 그리지 않는다 (2027-01-02 입력이 늦던 문제) */
 const loop=t=>{if(!document.querySelector('dialog#hello[open],dialog#saju-steps[open]'))draw(t);raf=requestAnimationFrame(loop)};
 fit();addEventListener('resize',fit);
 if(!still){raf=requestAnimationFrame(loop);document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);if(!document.hidden){last=performance.now();raf=requestAnimationFrame(loop);}});}
})();
