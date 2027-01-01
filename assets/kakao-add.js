/* 2026-12-31 Claude · 카카오 채널 추가 버튼 (첫 화면, 타로 결과 아래) */
(()=>{'use strict';
if(document.getElementById('kkoBtn'))return;
const a=document.createElement('a');a.id='kkoBtn';a.href='https://pf.kakao.com/_xeRbkX';a.target='_blank';a.rel='noopener';
/* 2027-01-01 우석님: 노란 상자라 눈에 안 띈다 → 입체 유리 구슬 단추 */
const css=document.createElement('style');
css.textContent=`html body a#kkoBtn#kkoBtn{position:relative;display:flex!important;align-items:center;justify-content:center;gap:14px;box-sizing:border-box;width:fit-content;max-width:calc(100% - 28px);min-height:84px;margin:22px auto 24px!important;padding:10px 30px 12px 12px!important;border:2px solid #fff3a8!important;border-radius:999px!important;color:#2b1a05!important;text-align:left;text-decoration:none!important;word-break:keep-all;cursor:pointer;
background:radial-gradient(ellipse 46% 30% at 50% 103%,#fffbd0 0,rgba(255,246,150,.55) 45%,transparent 75%),linear-gradient(180deg,rgba(255,255,255,.95) 0,rgba(255,255,255,.5) 26%,rgba(255,255,255,.08) 49%,transparent 50%),linear-gradient(180deg,#ffe94d 0,#ffd800 45%,#f2a900 82%,#d98a00 100%)!important;
box-shadow:inset 0 2px 3px #fff,inset 0 -10px 16px rgba(160,80,0,.42),inset 0 0 0 2px rgba(255,255,255,.35),0 0 0 3px rgba(122,74,0,.55),0 0 26px rgba(255,216,0,.55),0 14px 20px -4px rgba(0,0,0,.6)!important;animation:kkoGlow 2.6s ease-in-out infinite}
html body a#kkoBtn#kkoBtn:hover{filter:brightness(1.07)}html body a#kkoBtn#kkoBtn:active{filter:brightness(.94)}html body a#kkoBtn#kkoBtn:focus-visible{outline:4px solid #fff;outline-offset:4px}
html body #kkoBtn .kko-ball{flex:0 0 62px;width:62px;height:62px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 34% 24%,#fff 0,rgba(255,255,255,.75) 9%,transparent 30%),radial-gradient(circle at 62% 86%,rgba(255,190,110,.75),transparent 46%),radial-gradient(circle at 45% 40%,#7c4a26,#3a1d0c 62%,#1c0c04);box-shadow:inset 0 -5px 9px rgba(0,0,0,.5),inset 0 2px 3px rgba(255,255,255,.7),0 4px 8px rgba(70,30,0,.55)}
html body #kkoBtn .kko-ball svg{width:34px;height:34px;display:block}
html body #kkoBtn b,html body #kkoBtn small{display:block;color:#2b1a05!important;-webkit-text-fill-color:#2b1a05!important;background:none!important;text-shadow:0 1px 0 rgba(255,255,255,.55)!important;font-family:Pretendard,"Malgun Gothic",sans-serif}
html body #kkoBtn b{font-size:clamp(20px,5.9vw,25px);font-weight:900;line-height:1.3}html body #kkoBtn small{margin-top:1px;font-size:clamp(13px,3.7vw,15px);font-weight:700;line-height:1.35}
@keyframes kkoGlow{50%{box-shadow:inset 0 2px 3px #fff,inset 0 -10px 16px rgba(160,80,0,.42),inset 0 0 0 2px rgba(255,255,255,.35),0 0 0 3px rgba(122,74,0,.55),0 0 44px 6px rgba(255,216,0,.85),0 14px 20px -4px rgba(0,0,0,.6)}}
@media(prefers-reduced-motion:reduce){html body a#kkoBtn#kkoBtn{animation:none}}`;
document.head.append(css);
a.innerHTML='<span class="kko-ball" aria-hidden="true"><svg viewBox="0 0 34 34"><path d="M17 5C9.300 5 3.500 9.800 3.500 15.800c0 3.800 2.400 7.100 6 9l-1.200 4.700c-.1.500.4.900.8.600l5.400-3.700c.8.100 1.600.2 2.500.2 7.700 0 13.500-4.800 13.500-10.800S24.700 5 17 5z" fill="#ffe14a"/></svg></span><span><b>카카오 채널 추가하기</b><small>새해 소식을 카카오톡으로 받아 보세요</small></span>';
/* 타로 화면은 단추를 모두 파란 유리로 칠하므로, 이 단추의 색은 직접 못 박는다 */
const pin=(n,o)=>{for(const k in o)n.style.setProperty(k,o[k],'important')};
pin(a,{background:'radial-gradient(ellipse 46% 30% at 50% 103%,#fffbd0 0,rgba(255,246,150,.55) 45%,transparent 75%),linear-gradient(180deg,rgba(255,255,255,.95) 0,rgba(255,255,255,.5) 26%,rgba(255,255,255,.08) 49%,transparent 50%),linear-gradient(180deg,#ffe94d 0,#ffd800 45%,#f2a900 82%,#d98a00 100%)',color:'#2b1a05','-webkit-text-fill-color':'#2b1a05',border:'2px solid #fff3a8','max-width':'min(440px,calc(100% - 8px))',width:'fit-content','text-shadow':'none'});
pin(a.querySelector('.kko-ball'),{background:'radial-gradient(circle at 34% 24%,#fff 0,rgba(255,255,255,.75) 9%,transparent 30%),radial-gradient(circle at 62% 86%,rgba(255,190,110,.75),transparent 46%),radial-gradient(circle at 45% 40%,#7c4a26,#3a1d0c 62%,#1c0c04)'});
a.querySelectorAll('b,small').forEach(n=>pin(n,{color:'#2b1a05','-webkit-text-fill-color':'#2b1a05','text-shadow':'0 1px 0 rgba(255,255,255,.55)',background:'none'}));
const result=document.getElementById('result');
if(result){result.append(a);return;}
const today=document.querySelector('a[href*="today=1"]');
if(!today)return;
today.after(a);
})();
