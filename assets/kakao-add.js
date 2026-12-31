/* 2026-12-31 Claude · 카카오 채널 추가 버튼 (첫 화면, 타로 결과 아래) */
(()=>{'use strict';
if(document.getElementById('kkoBtn'))return;
const a=document.createElement('a');a.id='kkoBtn';a.href='https://pf.kakao.com/_xeRbkX';a.target='_blank';a.rel='noopener';
a.style.cssText='display:block;box-sizing:border-box;max-width:560px;margin:14px auto;padding:18px 12px;border-radius:16px;background:#FEE500;color:#191919;text-align:center;text-decoration:none;font:800 21px/1.45 sans-serif;box-shadow:0 6px 16px rgba(0,0,0,.25);word-break:keep-all';
const t=document.createElement('span');t.textContent='카카오 채널 추가하기';t.style.cssText='display:block;color:#191919';
const s=document.createElement('small');s.textContent='새해 소식을 카카오톡으로 받아 보세요';s.style.cssText='display:block;font-size:15px;font-weight:700;color:#191919';
a.append(t,s);
const result=document.getElementById('result');
if(result){result.append(a);return;}
const today=document.querySelector('a[href*="today=1"]');
if(!today)return;
const fit=()=>{const w=today.getBoundingClientRect().width;if(w>200)a.style.width=w+'px';};
today.after(a);fit();addEventListener('resize',fit);addEventListener('load',fit);
})();
