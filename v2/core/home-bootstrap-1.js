const $=s=>document.querySelector(s), dialog=$('dialog'),sheet=$('#sheet'),page=$('article'),form=$('#form')
const paths=[
'M6 8h28v25H6zM6 15h28M13 5v6M27 5v6M15 23l4 4 7-8',
'M5 9h30v22H5zM12 9v22M28 9v22M16 16h8M16 21h8',
'M20 11Q10 6 3 9v23q10-3 17 2 7-5 17-2V9Q28 6 20 11v23M8 15h7M8 21h7M25 15h7M25 21h7',
'M20 4a16 16 0 1 0 .1 0M20 10v10l8 6',
'M20 4a16 16 0 1 0 .1 0M20 10v10l-6 6M25 30l4 4 7-8',
'M5 8h26v24H5zM6 15h25M11 5v6M25 5v6M20 21a8 8 0 1 0 1 0M26 24v5h4',
'M8 19Q6 3 20 3t12 16Q29 35 20 36T8 19M12 17q3-4 6 0M22 17q3-4 6 0M16 26q4 4 8 0',
'M17 4a13 13 0 1 0 .1 0M26 26l10 10M17 23C1 11 16 10 17 15c2-5 15-4 0 8',
'M20 4a16 16 0 1 0 .1 0M13 24q7 9 14 0M10 16q3-6 6 0M24 16q3-6 6 0',
'M4 14l15-9 16 6 1 17-16 8-14-6zM4 14l16 7 15-10M20 21v15M12 21v2M28 23v2',
'M9 5h22l-5 8q18 20-6 23Q-4 33 14 13zM11 13h18M14 23h12M20 18v12',
'M12 22l4-18h8l4 18M4 22q16 8 32 0M14 26q6 16 12 0M20 33v5',
'M9 5h22v31H9zM14 12h12M14 18h12M20 12v18M15 26l10-4',
'M5 12h30v21H5zM14 12V7h12v5M5 19q15 6 30 0M20 20v5',
'M5 7h30v21H5zM20 28l-6 9M20 28l6 9M9 14h5M18 14h11M9 21h5M18 21h11',
'M7 9l23-5 5 28-23 4zM14 13h12M16 19h12M18 25h9',
'M15 16h10v16H15zM9 33h22M20 14Q9 12 21 2q9 9-1 12',
'M20 5a13 13 0 1 0 .1 0M9 34h22M21 10v10M16 15h10',
'M5 6h30v23H24l-6 6v-6H5zM11 14h18M11 20h12',
'M6 20q14-29 28 0l-8 5H14zM14 25l5 11h3l4-11',
'M5 32L12 9l8 14 10-17 5 22-15-5-15 9M12 7v4M30 4v4',
'M5 18L20 5l15 13M9 15v20h22V15M17 35V23h6v12',
'M11 8h19v26H11zM6 12l-4 3 7 19M16 20l5-7 5 7-5 7z',
'M7 5h26v30H7zM14 5v30M26 5v30M7 14h26M7 24h26',
'M17 4a13 13 0 1 0 .1 0M26 26l10 10',
'M26 13a6 6 0 1 1-12 0 6 6 0 1 1 12 0M8 33q1-18 12-10 11-8 12 10']
function icon(i){return '<svg viewBox="0 0 40 40" aria-hidden="true">'+(i<21?'<ellipse cx="'+(i%3===0?26:17)+'" cy="'+(i%2?13:24)+'" rx="8" ry="7" fill="#ffef59"/>':'')+'<path d="'+paths[i]+'" stroke="currentColor" stroke-width="1.45" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
$('#search').innerHTML=icon(24);$('#guest').innerHTML=icon(25)
const btn=(name,body)=>'<button data-item="'+name+'">'+body+'</button>'
const colors=['#96d4ff','#ffdadb','#d4e9cb']
$('.slides').innerHTML=[['나의 운세','월하도사와<br>함께하는<br>나의 운세','나의 사주를 만나보세요'],['신년운세','2027년을 여는<br>새해의 운세','새로운 한 해의 흐름'],['정통궁합','우리 두 사람의<br>인연 이야기','서로를 이해하는 시간']].map(([n,t,q],i)=>btn(n,'<img alt="" src="'+banners[i]+'"><span>'+n+' ›</span><b>'+t+'</b><em>'+q+'</em><i>'+['●○○','○●○','○○●'][i]+'</i>').replace('<button','<button class="banner" style="--color:'+colors[i]+'"')).join('')
const quick='신년운세 토정비결 정통사주 오늘의운세 내일의운세 지정일운세 관상 심리풀이 짝궁합'.split(' ').map(n=>n.replace(/(오늘의|내일의|지정일)운세/,'$1 운세'))
const grid=(names,icons)=>'<div class="grid">'+names.map((n,i)=>btn(n,icon(icons[i])+n)).join('')+'</div>'
const card=(k,h,body)=>'<section><small>'+k+'</small><h2>'+h+'</h2>'+body+'</section>'
const list=(items,cls='list')=>'<div class="'+cls+'">'+items.map(([n,t,i,app])=>{let info='<div><b>'+n+('')+'</b><p>'+t+'</p></div>';return btn(n,cls==='list'?'<i>'+icon(i)+'</i>'+info:info+icon(i))}).join('')+'</div>'
const quizzes=['짝사랑이 이루어질 확률','오늘 나의 게임 파밍력은?','오늘의 내 매력 찾기','나만의 저축 습관','마음이 쉬는 여행지']
const dailyOffset=Math.floor(Date.now()/86400000+9/24)%quizzes.length
const orderedQuizzes=quizzes.slice(dailyOffset).concat(quizzes.slice(0,dailyOffset))
const dreams=[['강아지','강아지를 본 꿈'],['바다','바다에 가는 꿈'],['포도송이','떨어지는 포도송이를 쳐다만 보는 꿈'],['해','해를 삼켜버리는 꿈']]
$('#cards').innerHTML=[
card('나의 삶과 운세','사주 풀이',grid(quick,[0,1,2,3,4,5,6,7,8])),
card(new Date().toLocaleDateString('ko-KR',{month:'long',day:'numeric'}),'매일 달라지는 심리풀이'+btn('전체보기','전체보기'),'<div class="rail">'+orderedQuizzes.map((n,i)=>btn(n,'<i style="--color:'+colors[(i+1)%3]+'">'+icon([7,9,8,10,20][i])+'</i>'+n)).join('')+'</div>'),
card('액운 방지','손쉽게 행운을 얻는 방법',list([['행운의 번호','오늘 마음에 담을 숫자 여섯 개',9],['천생복덕운','내가 타고난 복은 무엇일까요?',10],['살풀이','마음에 걸리는 기운을 살펴요',11],['행운의 부적','좋은 기운을 곁에 두세요',12,true],['이사택일','새집으로 옮기는 시기',0],['관상','얼굴에서 읽는 나의 성향',6,true]])),
card('나를 알아가는 시간','직업·진로',grid(['나에게 맞는 직업','나의 재능과 장점','직장생활 고민'],[13,14,15])),
card('소원을 이뤄요','지금 필요한 해결책',list([['소원담벼락','마음에 담아 둔 소원을 나눠요',16,true],['고민구슬','망설이는 순간의 작은 힌트',17,true],['포춘쿠키','오늘을 위한 짧은 조언',19,true]],'tiles')),
card('타고난 운명','나에 대한 모든 것',grid(['띠 운세','별자리 운세','태어난 계절운','생년월일 운세','전생운','탄생석'],[6,20,0,5,3,9])),
card('궁합 파헤치기','우리는 어떻게 될까?',list([['짝궁합','마음이 통하는 순간은 언제일까요?',8],['정통궁합','서로 다른 두 사주를 비교해요',7],['별자리 궁합','별자리로 보는 두 사람의 성격',20],['혈액형 궁합','혈액형에 따른 연애 방식',15],['연예인 궁합','좋아하는 스타와 나의 공통점',17],['나의 인연 운세','앞으로 만날 사람은 누구일까요?',19]])),
card('꿈해몽','그 꿈에 담긴 의미','<div class="dream">'+dreams.map(([k,n])=>btn(n,'<span>#'+k+'</span>'+n)).join('')+btn('다른 꿈해몽 보러 가기','다른 꿈해몽 보러 가기')+'</div>')].join('')
$('nav').innerHTML=['홈','2027년 운세','타로','행운·생활','내 정보'].map((n,i)=>btn(n,icon([21,20,22,18,23][i])+n)).join('')

const routeMap={"홈":"/","2027년 운세":"/saju","신년운세":"/saju/year","토정비결":"/saju/tojeong","정통사주":"/saju/traditional","오늘의 운세":"/daily/today","내일의 운세":"/daily/tomorrow","지정일 운세":"/daily/date","관상":"/luck/face","심리풀이":"/luck/psychology","짝궁합":"/compatibility","정통궁합":"/compatibility/traditional","전체보기":"/luck/psychology","행운의 번호":"/luck/number","천생복덕운":"/luck/fortune","살풀이":"/luck/clearing","행운의 부적":"/luck/charm","이사택일":"/luck/move","나의 운세":"/saju","나에게 맞는 직업":"/career/job","나의 재능과 장점":"/career/strengths","직장생활 고민":"/career/mind","소원담벼락":"/luck/wish","고민구슬":"/luck/decision","포춘쿠키":"/luck/cookie","띠 운세":"/luck/zodiac","별자리 운세":"/luck/stars","태어난 계절운":"/luck/season","생년월일 운세":"/saju/birthday","전생운":"/luck/past-life","탄생석":"/luck/birthstone","별자리 궁합":"/compatibility/zodiac","혈액형 궁합":"/compatibility/blood","연예인 궁합":"/compatibility/celebrity","나의 인연 운세":"/compatibility/future","다른 꿈해몽 보러 가기":"/luck/dream","타로":"/tarot","행운·생활":"/luck","내 정보":"/account"};
document.querySelectorAll('[data-item]').forEach(b=>{const label=b.dataset.item;const route=routeMap[label]||(quizzes.includes(label)?'/luck/psychology':dreams.some(d=>d[1]===label)?'/luck/dream':null);if(route){b.dataset.route=route;delete b.dataset.item}else b.remove()}); 
// Preserve visible home content selections during slow startup, before router.js exists.
document.querySelectorAll('.dream button[data-route="/luck/dream"]').forEach(button=>{
  const keyword=button.querySelector('span')?.textContent?.replace(/^#/, '').trim();
  if(keyword)button.dataset.dreamKeyword=keyword;
});
const psychTopicIds=['love','game','charm','saving','travel'];
document.querySelectorAll('.rail button[data-route="/luck/psychology"]').forEach(button=>{
  const i=quizzes.indexOf(button.textContent.trim());
  if(i>=0)button.dataset.psychTopic=psychTopicIds[i];
});
window.SAJU_CONTENT_ROUTE_PENDING_CAPTURE = event=>{
  if(window.SAJU_CONTENT_ROUTER_READY)return;
  const button=event.target?.closest?.('button[data-route]');
  if(!button || !['/luck/dream','/luck/psychology'].includes(button.dataset.route))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  window.SAJU_CONTENT_ROUTE_PENDING={
    route:button.dataset.route,
    dreamKeyword:button.dataset.dreamKeyword||null,
    psychTopic:button.dataset.psychTopic||null
  };
};
document.addEventListener('click',window.SAJU_CONTENT_ROUTE_PENDING_CAPTURE,true);
document.querySelector('#search').dataset.route='/search';document.querySelector('#guest').dataset.route='/account';document.querySelector('#profile').dataset.route='/account/profile';
document.querySelector('nav button:nth-child(4)').innerHTML=icon(20)+'행운·생활';document.querySelector('nav button:nth-child(5)').innerHTML=icon(25)+'내 정보'; 
document.querySelector('footer p').textContent='현재는 무료 미리 체험만 제공하며 정식 결제는 준비 중입니다.';
