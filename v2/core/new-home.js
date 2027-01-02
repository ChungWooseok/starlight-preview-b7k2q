(()=>{
const root=document.querySelector('main'),cards=document.querySelector('#cards');
const seen=new Set([...document.querySelectorAll('[data-route]')].map(b=>b.dataset.route));
const routes=window.SAJU_ROUTES;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const groups=[['매일 운세','s02-daily'],['사주도사 고유의 풀이','s01-year'],['만세력','s03-chart'],['궁합','s04-compatibility'],['행운 리포트와 생활 운세','p01-luck'],['타로','p03-tarot'],['재방문과 혜택','q01-retention']];
for(const [label,id] of groups){const missing=routes.filter(r=>r.id===id&&!seen.has(r.route));if(!missing.length)continue;const section=document.createElement('section');section.innerHTML='<h2>'+esc(label)+'</h2><div class="grid add-grid">'+missing.map(r=>'<button data-route="'+r.route+'"><span class="small-icon" aria-hidden="true">✦</span>'+esc(r.title)+'</button>').join('')+'</div>';cards.append(section)}
const career=cards.querySelector('[data-route="/career/job"]')?.closest('section');if(career)cards.append(career);
const teachers=window.SAJU_TEACHERS=Object.freeze([["wolha","월하도사","달빛 사주·궁합"],["cheongun","청운도사","명리·진로"],["wolhyang","월향도사","가족·재물"],["taesan","태산도사","사업·재물"],["cheonsu","천수도사","인생의 흐름"],["cheongi","천기도사","하늘의 이치"]].map(Object.freeze));
const guides=document.createElement('section');
guides.className='home-guides';
guides.innerHTML='<h2>나의 운세를 함께할 여섯 도사</h2><p class="guide-description">마음에 드는 도사님을 선택해 보세요.</p><div class="home-guide-grid">'+teachers.map(([id,name,specialty])=>'<button type="button" class="home-guide" data-teacher="'+id+'" aria-label="'+esc(name)+' 사주풀이"><span class="guide-portrait"><img src="assets/teacher-'+id+'-poster-v2.jpg" alt="'+esc(name)+'" decoding="async" loading="lazy"></span><strong>'+esc(name)+'</strong><span class="guide-specialty">'+esc(specialty)+'</span></button>').join('')+'</div>';
cards.prepend(guides);
const serviceCards={
 saju:[["/saju/basic","기본 사주풀이","24,900원","사주 총평 · 12개월 핵심 운세"],["/saju/premium","종합 사주풀이","30,000원","12개월 심층 운세 · 고민 답장"],["/saju/invest","태산도사 금전운 종합","30,000원","투자 성향 · 월별 재물 흐름"]],
 tarot:[["/tarot/1","한 장 타로","10,000원","간결한 카드 풀이"],["/tarot/3","세 장 타로","20,000원","고민에 대한 기본 풀이"],["/tarot/5","다섯 장 타로","30,000원","고민에 대한 종합 풀이"]]
};
window.SAJU_SERVICE_CARDS=(kind)=>'<section class="service-choice"><h2>'+ (kind==='saju'?'나의 사주 결과지':'사주도사 타로')+'</h2><p>'+ (kind==='saju'?'원하는 결과지 예시를 확인해 보세요.':'카드를 뽑아 풀이를 확인해 보세요.')+ (kind==='saju'?' · 정식 발급 준비 중':' · 무료 체험')+'</p><div class="service-grid">'+serviceCards[kind].map(([r,n,price,desc])=>'<button type="button" data-route="'+r+'" class="service-card"><strong>'+esc(n)+'</strong><b>'+ (kind==='saju'?'곧 열려요':'무료 체험')+'</b><span>'+esc(desc)+'</span><small>'+(kind==='saju'?'예시 보기':'카드 뽑기')+' ›</small></button>').join('')+'</div></section>';
const service=document.createElement('div');
service.className='home-services';
service.innerHTML=window.SAJU_SERVICE_CARDS('saju')+window.SAJU_SERVICE_CARDS('tarot');
cards.append(service);
window.SajuMenuIcons.apply(document);
document.querySelectorAll('.dream button[data-route="/luck/dream"]').forEach(b=>{
  const keyword=b.querySelector('span')?.textContent?.replace(/^#/, '').trim();
  if(keyword)b.dataset.dreamKeyword=keyword;
});
const psychHomeTopics={
  '짝사랑이 이루어질 확률':['love','짝사랑 마음 돌아보기'],
  '오늘 나의 게임 파밍력은?':['game','나의 게임 플레이 성향'],
  '오늘의 내 매력 찾기':['charm','오늘의 내 매력 찾기'],
  '나만의 저축 습관':['saving','나만의 저축 습관'],
  '마음이 쉬는 여행지':['travel','마음이 쉬는 여행지']
};
document.querySelectorAll('.rail button[data-route="/luck/psychology"]').forEach(b=>{
  const label=b.textContent.trim(), topic=psychHomeTopics[label];
  if(!topic)return;
  b.dataset.psychTopic=topic[0];
  for(const node of b.childNodes)if(node.nodeType===3&&node.textContent.trim()===label)node.textContent=topic[1];
});
window.SAJU_NEW_HOUSE_HOME=root.innerHTML;
})();