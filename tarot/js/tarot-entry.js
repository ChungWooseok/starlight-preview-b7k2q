(() => {
  'use strict';
  const main=document.querySelector('.tarot-page');
  const menu=document.getElementById('tarot-entry');
  const picker=document.getElementById('chooser');
  const paid=document.getElementById('lumina');
  const reading=document.getElementById('reading');
  const dailyDialog=document.getElementById('daily-join-dialog');
  const credits=window.StarlightDemoCredits;
  let pendingFreeDaily=false;
  function limitFreeDailyResult(){
    const reading=document.getElementById('reading');
    if(!reading||reading.hidden)return;
    if(!pendingFreeDaily&&!credits?.freeReadingLimited?.()){
      ['#daily-reading-heading','#words','#daily-detail','#daily-domains','#daily-action-heading','#daily-action','.daily-divider.lower','#daily-guide'].forEach(selector=>{
        reading.querySelectorAll(selector).forEach(node=>{node.hidden=false;});
      });
      const note=document.getElementById('daily-free-result-note');if(note)note.hidden=true;
      delete reading.dataset.freeLimited;
      return;
    }
    pendingFreeDaily=false;
    ['#daily-reading-heading','#words','#daily-detail','#daily-domains','#daily-action-heading','#daily-action','.daily-divider.lower','#daily-guide'].forEach(selector=>{
      reading.querySelectorAll(selector).forEach(node=>{node.hidden=true;});
    });
    const note=document.getElementById('daily-free-result-note');if(note)note.hidden=false;
    reading.dataset.freeLimited='true';
  }
  window.addEventListener('tarot-free-daily-reading-shown',()=>{pendingFreeDaily=true;limitFreeDailyResult();});
  new MutationObserver(limitFreeDailyResult).observe(document.getElementById('reading'),{attributes:true,attributeFilter:['hidden']});
  if(window.SajuNewYearGift?.on()){
    const g=document.createElement('p');g.textContent='새해 선물 · 1월 11일까지 타로를 결제 없이 볼 수 있어요';
    g.style.cssText='text-align:center;font-size:20px;font-weight:800;color:#FFD400;margin:12px auto;word-break:keep-all';menu.prepend(g);
    const t=document.querySelector('#open-daily .ticket-ok');if(t)t.textContent='새해 선물 · 결제 없이 보기';
  } else if(window.SajuTrial?.active()){
    const n=document.createElement('p');n.textContent='1월 10일까지 카카오·구글 로그인 계정당 타로 무료 체험 1회';
    n.style.cssText='text-align:center;font-size:16px;font-weight:800;color:#ffe099;margin:12px auto;word-break:keep-all';menu.prepend(n);
    for(const id of ['open-daily','entry-topics','entry-topics-special']){
      const option=document.getElementById(id);if(!option)continue;
      const notice=document.createElement('span');notice.textContent='미이용 계정 · 무료 체험 대상';
      notice.style.cssText='display:block!important;position:static!important;font-weight:800!important;font-size:clamp(12px,3.3vw,16px)!important;line-height:1.35!important;color:#fff!important;-webkit-text-fill-color:#fff!important;white-space:normal!important;word-break:keep-all!important;text-align:center!important;text-shadow:0 1px 3px #0009!important';
      option.append(notice);
    }
  }
  function openDaily(){
    if(!credits?.canDaily())return;
    main.classList.remove('entry-view');
    main.classList.add('daily-design');
    menu.hidden=true;
    if(!document.getElementById('daily-personal-input'))picker.prepend(window.StarlightSpread.questionField('daily-personal-input','예: 우리 가게가 잘됐으면 좋겠어요'));
    picker.tabIndex=-1;
    picker.focus({preventScroll:true});
    requestAnimationFrame(()=>{
      if(typeof fitArrows==='function')fitArrows();
      picker.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }
  document.getElementById('open-daily').addEventListener('click',async()=>{
    await window.SajuAdminPreview?.ready;
    await credits?.checkTrial?.();
    if(credits?.canDaily())openDaily();
    else credits?.askDaily();
  });
  document.getElementById('daily-join-go').addEventListener('click',async()=>{
    if(!credits)return;
    if(window.SajuTrial?.active()&&window.SajuTrial.loggedIn()){
      const response=await credits.checkTrial?.();
      if(['login_required','social_login_required'].includes(response?.error)){credits.join();return;}
    } else {credits.join();if(window.SajuTrial?.active())return;}
    if(credits.canDaily()){dailyDialog.close();openDaily();}
    else credits.askDaily();
  });
  /* 선물 기간에는 로그인 확인을 기다리지 않고 바로 카드 창을 연다 (2026-12-29) */
  if(window.SajuNewYearGift?.on()&&new URLSearchParams(location.search).get('today')){history.replaceState(null,'',location.pathname);openDaily();}
  const byId=id=>document.getElementById(id);
  const topicsView=byId('reading-topics'), grid=byId('topic-grid'), choice=byId('topic-choice');
  const topics=[
    {id:'love',name:'사랑',img:38,tag:'마음과 관계',summary:'서로의 속마음을 단정하지 않고 내 마음과 두 사람의 소통을 살펴봐요.',notes:['내가 관계에서 가장 바라는 바를 먼저 알아차려 보세요.','상대가 한 말과 내가 그 말에 붙인 뜻을 구분해 보세요.','부담 없는 말이나 약속 한 가지로 대화를 시작해 보세요.','두 사람에게 지금 필요한 거리가 같은지 돌아보세요.','한 번의 반응보다 반복되는 서로의 행동을 살펴보세요.']},
    {id:'work',name:'직업',img:67,tag:'일과 진로',summary:'지금 일에서 힘이 나는 부분과 한 걸음 옮길 방향을 살펴봐요.',notes:['지금 일하는 방식에서 나를 살리는 조건을 살펴보세요.','성과와 환경 중 무엇이 막히는지 구분해 보세요.','작게 시험할 방법 하나를 먼저 해보세요.','새 기술보다 이미 잘하는 일을 다르게 써볼 수도 있어요.','이직 여부를 단정하지 말고 확인할 조건을 적어보세요.']},
    {id:'money',name:'금전',img:65,tag:'지출과 여유',summary:'돈의 앞날을 맞히기보다 지금의 지출과 우선순위를 돌아봐요.',notes:['요즘 무엇이 내 시간과 지출을 함께 차지하는지 보세요.','필요에 따른 지출과 불안을 달래는 지출을 구분해 보세요.','새로 쓰기 전에 예정된 지출을 하나 점검해 보세요.','갚거나 줄이기 전에 지금 유지하고 싶은 생활을 적으세요.','카드로 투자나 계약을 결정하지 말고 필요한 숫자를 확인하세요.']},
    {id:'business',name:'사업',img:25,tag:'방향과 다음 시도',summary:'지금 집중할 일, 막히는 조건, 작게 검증할 방법을 살펴봐요.',notes:['지금 가장 공을 들이는 일과 실제 손님 반응이 있는 일을 나눠 보세요.','일이 막히는 이유가 수요, 전달, 운영 중 어디인지 살펴보세요.','새 비용을 늘리기 전에 작게 반응을 볼 일을 하나 고르세요.','다 떠안지 말고 혼자 해야 할 부분과 맡길 부분을 나눠 보세요.','테스트에서 성공인지 판단할 기준을 미리 한 가지 정해 보세요.']},
    {id:'health',name:'건강과 휴식',img:54,tag:'몸과 마음의 돌봄',summary:'병이나 건강 상태를 점치지 않고, 일상 속 휴식과 돌봄을 돌아봐요.',notes:['하루 중 여유가 가장 없는 시간을 떠올려 보세요.','쉬는 시간을 자꾸 밀어내는 약속이나 습관을 살펴보세요.','오늘 일상에서 쉬어갈 틈 하나를 정해보세요.','몸에 관한 걱정은 카드로 판단하지 말고 필요한 도움을 구하세요.','도움을 청하거나 일정을 줄이는 작은 선택도 돌봄이에요.']},
    {id:'relationship',name:'인간관계',img:39,tag:'대화와 거리',summary:'가까운 사람과 어떤 거리에서 편안한지, 무엇을 말할지 살펴봐요.',notes:['부담 없이 지낼 수 있는 관계의 조건을 생각해 보세요.','오해가 있었다면 사실과 의도를 나눠서 살펴보세요.','내가 할 수 있는 일의 범위를 짧게 말해 보세요.','지인이 대신한 추측보다 당사자에게 확인할 내용을 정해 보세요.','관계 전체를 평가하기보다 다음 대화에서 바꿀 행동 한 가지를 고르세요.']}
  ];
  const paidBack=byId('paid-back'), paidBrand=paidBack.parentElement, paidTitle=byId('lum-title');
  const paidCancel=byId('lum-cancel'), specialIntro=byId('lum-special-intro');
  let selected=null, topicOrigin=null, selectedTier=null;
  function showTopics(tier=null){
    selectedTier=tier;selected=null;topicOrigin=null;grid.hidden=false;choice.hidden=true;
    main.hidden=true;paid.hidden=true;paidBrand.hidden=true;topicsView.hidden=false;
    byId('topic-heading').focus();window.scrollTo(0,0);
  }
  function showDaily(){
    topicsView.hidden=true;main.hidden=false;byId('open-daily').click();
    if(!dailyDialog.open)window.scrollTo(0,0);
  }
  byId('entry-topics').addEventListener('click',()=>showTopics('normal'));
  byId('entry-topics-special')?.addEventListener('click',()=>showTopics('special'));
  document.addEventListener('sajudosa:choose-topic',()=>showTopics());
  byId('topic-daily').addEventListener('click',showDaily);
  // Keep all categories near the top, including on a 390px mobile viewport.
  grid.style.setProperty('grid-template-columns','repeat(3,minmax(0,1fr))','important');
  grid.style.setProperty('gap','clamp(8px,2vw,22px)','important');
  grid.style.setProperty('width','100%','important');
  grid.style.setProperty('min-width','0','important');
  topics.forEach(topic=>{
    const b=document.createElement('button'),img=document.createElement('img'), label=document.createElement('b'), desc=document.createElement('span');
    b.type='button';b.dataset.topic=topic.id;img.src='img/new-oil/'+String(topic.img).padStart(2,'0')+'.webp';img.alt='';
    label.textContent=topic.name;desc.textContent=topic.tag;
    // 2026-12-28 다트: 고민 이름을 사진보다 먼저 표시, 여섯 주제 모두 흰 배경.
    const caption=document.createElement('div');
    caption.className='topic-caption';
    const set=(el,props)=>Object.entries(props).forEach(([key,value])=>el.style.setProperty(key,value,'important'));
    set(b,{'display':'flex','flex-direction':'column','min-width':'0','width':'100%','background':'#fff','color':'#30183c','overflow':'hidden','padding':'0','border-radius':'12px','text-align':'center','gap':'0'});
    set(caption,{'display':'flex','flex-direction':'column','justify-content':'center','align-items':'center','min-height':'clamp(74px,15vw,88px)','padding':'8px 3px','background':'#fff','width':'100%','gap':'4px'});
    set(label,{'display':'block','color':'#331845','-webkit-text-fill-color':'#331845','font-size':'clamp(16px,3.8vw,25px)','font-weight':'800','line-height':'1.25','text-shadow':'none','word-break':'keep-all','margin':'0'});
    set(desc,{'display':'block','color':'#51465b','-webkit-text-fill-color':'#51465b','font-size':'clamp(13px,3.3vw,17px)','line-height':'1.25','text-shadow':'none','word-break':'keep-all','margin':'0'});
    set(img,{'display':'block','width':'100%','height':'auto','max-height':'clamp(120px,38vw,350px)','object-fit':'contain','margin':'0','border-radius':'0','box-shadow':'none'});
    caption.append(label,desc);
    b.append(caption,img);
    b.addEventListener('click',()=>{
      selected=topic;topicOrigin=b;grid.hidden=true;choice.hidden=false;
      choice.querySelectorAll('[data-open-tier]').forEach(btn=>{const hide=selectedTier&&btn.dataset.openTier!==selectedTier;btn.hidden=!!hide;if(hide)btn.style.setProperty('display','none','important');else btn.style.removeProperty('display');});
      byId('topic-choice-title').textContent=topic.name+' 풀이';
      byId('topic-choice-summary').textContent=topic.summary;
      byId('topic-choice-title').focus();
    });
    grid.append(b);
  });
  byId('topic-change').addEventListener('click',()=>{choice.hidden=true;grid.hidden=false;topicOrigin?.focus()});
  function leavePaid(){
    if(!paid.classList.contains('paid-entry-view'))return;
    paid.classList.remove('paid-entry-view');paidBrand.hidden=true;paid.hidden=true;
    specialIntro.hidden=true;byId('lum-outcome').hidden=true;
    topicsView.hidden=false;byId('topic-choice-title').focus();
  }
  paidCancel.addEventListener('click',leavePaid);
  paidBack.addEventListener('click',()=>{
    if(!byId('lum-order').hidden)paidCancel.click();else leavePaid();
  });
  choice.querySelectorAll('[data-open-tier]').forEach(button=>button.addEventListener('click',()=>{
    if(!selected)return;
    const t=button.dataset.openTier;
    credits.setReadingTopic(selected);
    topicsView.hidden=true;main.hidden=true;
    paid.hidden=false;paidBrand.hidden=false;paid.classList.add('paid-entry-view');
    paidTitle.textContent=selected.name+' 풀이 · 카드 '+(t==='normal'?'3':'5')+'장';
    specialIntro.hidden=t!=='special';
    byId('lum-outcome').hidden=true;
    paid.querySelector('[data-tier="'+t+'"]').click();
    window.scrollTo(0,0);
  }));
  const stars=document.createElement('div');stars.className='starlight-sky';stars.setAttribute('aria-hidden','true');
  for(let i=0;i<128;i++){
    const star=document.createElement('i');
    for(const [k,v] of Object.entries({x:(i*73.249)%100+'%',y:(i*43.813)%100+'%',n:(i%12===0?3.4:1+(i%7)*.23)+'px',duration:16+(i%9)*2+'s',phase:-(i%37)*.91+'s',twinkle:2.6+(i%11)*.41+'s'}))star.style.setProperty('--'+k,v);
    stars.append(star);
  }
  document.body.prepend(stars);
  for(const host of [main,topicsView,paid]){
    const layer=stars.cloneNode(true);layer.classList.add('starlight-local');
    [...layer.children].slice(0,40).forEach(star=>star.remove());
    host.prepend(layer);
  }
})();
