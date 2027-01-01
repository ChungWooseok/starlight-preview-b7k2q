/* 사주도사 타로 풀이권 지갑 — 2026-12-24 우석님 지시: 서버 잔액 100 = 10,000원 타로 풀이권 1장, 타로 풀이권은 1장 풀이에만 사용 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const stateKey='sajubosal-demo-starlight-b4';
  const TOPUP_CREDITS=100, TOPUP_WON=10000;
  const won=n=>new Intl.NumberFormat('ko-KR').format(n)+'원';
  const catalog={
    normal:{title:'타로 보기',cost:200,price:20000,positions:['지금 상황','막히는 이유','다음에 할 일']},
    special:{title:'스페셜 타로',cost:300,price:30000,positions:['지금 상황','막히는 이유','놓친 관점','다른 선택','다음에 할 일']}
  };
  const guidance=['지금 상황과 맞닿아 있는 부분 하나를 골라보세요.','이 해석이 내 선택을 어렵게 하는 이유와 닮았는지 살펴보세요.','평소 지나치던 사실 한 가지를 다시 보세요.','원래 계획과 다른, 작은 대안 하나를 적어보세요.','오늘 무리 없이 할 수 있는 행동 하나만 정해 보세요.'];
  const cards=JSON.parse($('deck').textContent);
  const member=window.SajuMember?.enabled?window.SajuMember:null;
  let state={joined:false,balance:0}, pending=null, origin=null, topic=null, freeReadingLimited=false;
  // Account trial uses the server only. Never spend a paid ticket when trial eligibility is unknown.
  const trial=()=>window.SajuTrial;
  const trialActive=()=>trial()?.active()===true;
  let trialState=null;
  async function checkTrial(){
    if(!trialActive()){trialState=null;return null;}
    try {trialState=await trial().status();}
    catch {trialState={ok:false,error:'trial_unavailable'};}
    return trialState;
  }
  const trialAvailable=()=>trialActive()&&trialState?.ok===true&&trialState.available===true;
  const trialGuest=()=>trialActive()&&(!trial()?.loggedIn()||['login_required','social_login_required'].includes(trialState?.error));
  const normalEligible=()=>!trialActive()||(trialState?.ok===true&&trialState.available===false);
  const trialPending=()=>trialActive()&&!normalEligible();
  const trialCopy=()=>trialGuest()?'로그인하고 무료 체험':trialAvailable()?'무료 체험 시작':trialState?.ok?'체험 이용 완료':'체험 다시 확인';
  if(!member)try{const s=JSON.parse(sessionStorage.getItem(stateKey));if(s?.joined===true&&Number.isSafeInteger(s.balance)&&s.balance>=0)state=s;}catch{}
  let motorContext, motorBuffer, motorSource, motorPlayer;
  function playCounter(){
    const uri=JSON.parse(document.getElementById('sound-bank').textContent)[0].turn;
    function fallback(){
      motorPlayer ||= new Audio(uri);motorPlayer.volume=.16;
      motorPlayer.currentTime=0;
      motorPlayer.play().catch(()=>console.warn('Card audio blocked'));
    }
    try{
      const ctx=motorContext ||= new (window.AudioContext||window.webkitAudioContext)();
      if(ctx.state!=='running')ctx.resume().catch(fallback);
      if(!motorBuffer){
        const bytes=Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0));
        const view=new DataView(bytes.buffer);
        motorBuffer=ctx.createBuffer(1,view.getUint32(40,true)/2,view.getUint32(24,true));
        const samples=motorBuffer.getChannelData(0);
        for(let i=0;i<samples.length;i++)samples[i]=view.getInt16(44+i*2,true)/32768;
      }
      motorSource?.stop();
      motorSource=ctx.createBufferSource();
      motorSource.buffer=motorBuffer;
      const quiet=ctx.createGain();quiet.gain.value=.16;motorSource.connect(quiet).connect(ctx.destination);
      motorSource.start();
    }catch{fallback()}
  }
  function save(){if(member)return;try{sessionStorage.setItem(stateKey,JSON.stringify(state));}catch{}}
  const tickets=()=>Math.floor(state.balance/100);
  /* 관리자 시험 보기: 서버가 관리자로 확인한 경우에만 풀이권 없이 결과를 엽니다. */
  const admin=()=>window.SajuAdminPreview?.on===true;
  /* 새해 선물 기간: 풀이권을 쓰지 않고 누구나 타로를 엽니다(new-year-gift.js). */
  const gift=()=>window.SajuNewYearGift?.on()===true;
  const free=()=>admin()||gift();
  /* 무료 결과 알림은 일일 화면이 현재 결과만 축약하도록 동기적으로만 전달한다. */
  const limitedFreeResult=()=>freeReadingLimited;
  function dispatchFreeReading(daily=false){freeReadingLimited=true;window.dispatchEvent(new CustomEvent(daily?'tarot-free-daily-reading-shown':'tarot-free-reading-shown'));freeReadingLimited=false;}
  function paint(){
    if(!admin()&&gift()) { $('lum-balance-label').textContent='새해 선물'; $('lum-balance-value').textContent='1월 11일까지 결제 없이'; $('lum-join').hidden=true; return; }
    if(admin()) { $('lum-balance-label').textContent='관리자 시험 보기'; $('lum-balance-value').textContent='풀이권 차감 없음'; $('lum-join').hidden=true; return; }
    $('lum-balance-label').textContent=state.joined?'내 타로 풀이권':'가입하면 받는';
    $('lum-balance-value').textContent=state.joined?tickets()+'장':'10,000원 타로 풀이권';
    $('lum-join').hidden=state.joined;
    if(member)$('lum-join').textContent='가입하고 10,000원 타로 풀이권 받기';
  }
  window.SajuAdminPreview?.ready.then(ok => { if(ok) paint(); });
  function join(){if(member){if(!state.joined)member.choose();return;}if(state.joined)return;state={joined:true,balance:100};save();paint();$('lum-status').textContent='10,000원 타로 풀이권을 받았어요. 타로 1장 풀이를 볼 수 있어요.';}
  function show(focus=false){
    const flow=catalog[pending], balance=state.joined?state.balance:100, lack=free()?0:flow.cost-balance;
    const title=$('lum-next'), button=$('lum-primary');
    $('lum-order').hidden=false;
    $('lum-fiat').hidden=true;
    const n=flow.positions.length;
    $('lum-detail').textContent='카드 '+n+'장 · 자리별 풀이 '+n+'개 · '+won(flow.price)+'. '+(lack>0?(state.joined?'10,000원 타로 풀이권은 타로 1장 풀이에 쓸 수 있어요.':'가입하면 드리는 10,000원 타로 풀이권은 타로 1장 풀이에 쓸 수 있어요.')+' 이 풀이는 지금 결제 준비 중이에요.':'카드를 고르면 결과가 열려요.');
    title.textContent=flow.title+' '+won(flow.price);
    if(!admin()&&gift())$('lum-detail').textContent='카드 '+n+'장 · 자리별 풀이 '+n+'개 · 새해 선물로 결제 없이 볼 수 있어요.';
    button.disabled=lack>0;
    button.textContent=lack>0?'결제 준비 중':'카드 고르기';
    if(!free()&&trialPending()){
      $('lum-detail').textContent='카드 '+n+'장 · '+won(flow.price)+' 상당. 1월 10일까지 로그인 계정당 체험 1회. 결제하지 않습니다.';
      button.disabled=false;
      button.textContent=trialCopy();
    }
    if(focus)title.focus();
  }
  let resultPage=0;
  function showResultPage(page,focus=false){
    const spread=$('lum-spread'),cards=Array.from(spread.children);
    if(page<0||page>=cards.length)return;
    resultPage=page;
    cards.forEach(card=>{card.hidden=false;}); // 2026-12-28 다트: 구매한 카드 전체를 한 화면에서 읽는다.
    $('lum-card-page').textContent=(page+1)+' / '+cards.length+'장';
    $('lum-card-prev').disabled=page===0;
    $('lum-card-next').disabled=page===cards.length-1;
    $('lum-card-pager').hidden=cards.length<2;
    if(focus){cards[page].scrollIntoView({block:'start',behavior:'smooth'});cards[page].focus({preventScroll:true});}
  }
  $('lum-card-prev').addEventListener('click',()=>showResultPage(resultPage-1,true));
  $('lum-card-next').addEventListener('click',()=>showResultPage(resultPage+1,true));
  function reveal(flow,chosen,question=''){
    const available=cards.filter(c=>!chosen?.includes(c)), picked=flow.positions.map((_,i)=>chosen?.[i]||available.splice(Math.floor(Math.random()*available.length),1)[0]), info=[];
    const directions=picked.map(()=>window.StarlightSpread.orientation());
    const interpretation=window.StarlightSpread.interpret(cards,picked,topic?.id,directions,question);
    const area=$('lum-spread');area.replaceChildren();
    flow.positions.forEach((label,i)=>{
      const c=picked[i], reading=interpretation.positions[i];
      const row=document.createElement('article'), img=document.createElement('img'), box=document.createElement('div'), pos=document.createElement('b'), title=document.createElement('strong'), p=document.createElement('p');
      row.tabIndex=-1;img.src=c.img;img.alt=c.name+' '+window.StarlightSpread.directionName(directions[i])+' 카드';img.classList.toggle('reversed-card',directions[i]);pos.textContent=String(i+1).padStart(2,'0')+' · '+label;title.textContent=c.name+' · '+window.StarlightSpread.directionName(directions[i]);
      const key=document.createElement('span');key.className='lum-result-keys';key.textContent=directions[i]?'역방향 해석':c.key;
      const cardIndex=cards.indexOf(c), detail=window.StarlightDailyReadings?.[cardIndex];
      function paragraph(label,copy){
        const part=document.createElement('section'), tag=document.createElement('h4');
        tag.textContent=label;part.append(tag);
        /* 우석님 지시: 문장 하나를 한 덩어리로(줄 간격 좁게), 덩어리 사이는 넓게 */
        String(copy||'').split(/(?<=[.!?。])\s+/).filter(Boolean).forEach(s=>{const line=document.createElement('p');line.className='lum-chunk';line.textContent=s;part.append(line);});
        return part;
      }
      const adapted=paragraph((topic?.name||'오늘')+' · '+label,reading.body);
      const action=paragraph('오늘 할 일',reading.action);
      const why=document.createElement('details');why.className='lum-why';
      const whyHead=document.createElement('summary');whyHead.textContent='이렇게 읽은 이유';
      const whyBase=document.createElement('p');whyBase.textContent=directions[i]?'역방향은 이 카드의 힘이 막히거나 균형을 잃는 관점에서 읽어요.':'카드의 기본 뜻: '+(detail?.[1]||c.a1);
      const whyKey=document.createElement('p');whyKey.textContent=window.StarlightDeep?.question(cardIndex)||c.key;
      why.append(whyHead,whyBase,whyKey);
      info.push({label,action:reading.action});
      const ref=document.createElement('button');ref.type='button';ref.className='guide-inline';ref.dataset.guideCard=String(cards.indexOf(c)+1);ref.textContent='카드 뜻을 도감에서 보기';
      box.append(pos,title,key,adapted,action,why,ref);row.append(img,box);area.append(row);
    });
    // Approved revision 2026-12-22 21:37: actual card positions + selected topic, not catalogue definitions.
    $('lum-summary-core').textContent=interpretation.core;
    $('lum-summary-lead').textContent=interpretation.lead;
    $('lum-summary-flow').textContent=interpretation.flow;
    const list=$('lum-summary-positions');list.replaceChildren();
    picked.forEach((c,i)=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=String(i+1).padStart(2,'0')+' · '+info[i].label;li.append(b,' — '+c.name+' · '+window.StarlightSpread.directionName(directions[i]));list.append(li);});
    const oldQuestion=$('lum-personal-question');if(oldQuestion)oldQuestion.remove();
    const personal=window.StarlightSpread.questionBlock(interpretation.personal);if(personal){personal.id='lum-personal-question';$('lum-summary').prepend(personal);}
    $('lum-synthesis')?.remove();
    /* 2026-12-29 클로드: 3장·5장 차별화. 안전·거절 질문에는 선택을 권하지 않도록 붙이지 않습니다. */
    if(!interpretation.personal?.safety&&!interpretation.personal?.rejection){
      const parts=window.StarlightSynthesis?.build(picked.map((c,i)=>window.StarlightSpread.tone(cards,c,directions[i])))||[];
      if(parts.length){
        const syn=document.createElement('div');syn.id='lum-synthesis';syn.setAttribute('data-no-chunk','');
        parts.forEach(part=>{const sec=document.createElement('section'),h=document.createElement('h4');h.textContent=part.title;sec.append(h);part.lines.forEach(s=>{const line=document.createElement('p');line.className='lum-chunk';line.textContent=s;sec.append(line);});syn.append(sec);});
        $('lum-summary').append(syn);
      }
    }
    $('lum-summary').hidden=false;
    showResultPage(0);
    return {picked,directions,personal:interpretation.personal,positions:interpretation.positions};
  }
  $('lum-join').addEventListener('click',()=>{join();if(member)return;if(pending)show(true);else $('lumina').querySelector('[data-tier]').focus();});
  $('lumina').querySelectorAll('[data-tier]').forEach(b=>b.addEventListener('click',async()=>{
    await window.SajuAdminPreview?.ready;origin=b;const flow=catalog[b.dataset.tier];
    if(!free()&&trialActive())await checkTrial();
    if(free()||trialAvailable()||(normalEligible()&&state.joined&&state.balance>=flow.cost)){
      pending=null;$('lum-order').hidden=true;startAuthorizedPick(flow,!free()&&trialAvailable());return;
    }
    const pick=$('lum-pick');if(pick)pick.hidden=true;$('lum-outcome').hidden=true;pending=b.dataset.tier;show(true);
  }));
  $('lum-cancel').addEventListener('click',()=>{pending=null;$('lum-order').hidden=true;origin?.focus();});
  const checkout=$('credit-checkout');
  const success=$('credit-success');
  let checkoutQuote=null;
  $('credit-success-read').addEventListener('click',()=>{
    if(!success.open||!pending)return;
    success.close('read');
    $('lum-primary').click();
  });
  $('credit-success-later').addEventListener('click',()=>success.close('later'));
  success.addEventListener('close',()=>{
    if(success.returnValue!=='read'&&pending) $('lum-primary').focus();
  });
  function openCheckout(charge){
    if(checkout.open||checkoutQuote||!Number.isSafeInteger(charge)||charge<TOPUP_CREDITS||charge%TOPUP_CREDITS)return;
    checkoutQuote={charge,tier:pending,balance:state.balance};
    $('checkout-credits').textContent=charge+'포인트';
    $('checkout-price').textContent=won(charge/TOPUP_CREDITS*TOPUP_WON);
    $('checkout-after').textContent=(state.balance+charge)+'포인트';
    $('checkout-use').textContent=catalog[pending].cost+'포인트';
    $('checkout-left').textContent=(state.balance+charge-catalog[pending].cost)+'포인트';
    $('checkout-approve').disabled=false;
    checkout.showModal();
    $('checkout-cancel').focus();
  }
  checkout.addEventListener('close',()=>{checkoutQuote=null;if(!success.open&&pending)$('lum-primary').focus();});
  $('checkout-cancel').addEventListener('click',()=>{
    checkoutQuote=null;checkout.close();$('lum-status').textContent='충전을 취소했어요. 잔액은 그대로예요.';
  });
  $('checkout-decline')?.addEventListener('click',()=>{
    checkoutQuote=null;checkout.close();$('lum-status').textContent='결제를 취소했어요. 지급된 포인트는 없어요.';
  });
  $('checkout-approve').addEventListener('click',()=>{
    if(!checkout.open||!checkoutQuote)return;
    const quote=checkoutQuote;checkoutQuote=null;
    $('checkout-approve').disabled=true;
    checkout.close();
    if(pending!==quote.tier||state.balance!==quote.balance){
      $('lum-status').textContent='잔액이나 상품이 바뀌었어요. 충전 금액을 다시 확인해 주세요.';if(pending)show();return;
    }
    state.balance+=quote.charge;save();paint();
    $('lum-status').textContent=quote.charge+'포인트 충전 완료. 풀이를 열기 전에는 차감하지 않아요.';
    show();
    const flow=catalog[quote.tier];
    $('credit-success-receipt').textContent='+'+quote.charge+' 포인트 · '+won(quote.charge/TOPUP_CREDITS*TOPUP_WON)+'';
    $('credit-success-balance').textContent=state.balance+' 포인트';
    $('credit-success-after').textContent='뽑기 후 '+(state.balance-flow.cost)+' 포인트가 남아요.';
    $('credit-success-left').textContent='풀이 후 잔액 '+(state.balance-flow.cost)+'포인트';
    $('credit-success-read').textContent=flow.cost+' 포인트로 '+(flow.positions.length===3?'세 장':'다섯 장')+' 뽑기';
    success.returnValue='';
    success.showModal();
    $('credit-success-title').focus();
  });
  $('lum-primary').addEventListener('click',async()=>{
    if(!pending)return;
    const tier=pending,flow=catalog[tier],wasNormal=normalEligible();
    await window.SajuAdminPreview?.ready;
    if(!free()&&trialActive()){
      if(trialGuest()){trial().login();return;}
      await checkTrial();
      if(pending!==tier)return;
      if(trialAvailable()){pending=null;$('lum-order').hidden=true;$('lum-outcome').hidden=true;startAuthorizedPick(flow,true);return;}
      if(trialPending()){show();return;}
      // Do not silently spend a previously owned ticket after the trial status changes.
      if(!(state.joined&&state.balance>=flow.cost&&wasNormal)) {show();return;}
    }
    if(!free()){if(member&&!state.joined){member.choose();return;}join();
      if(state.balance<flow.cost){show();return;}}
    pending=null;
    $('lum-order').hidden=true;$('lum-outcome').hidden=true;
    startAuthorizedPick(flow,false);
  });
  // Store authorization outside the approved card-picker section so its animation and result timing stay byte-identical.
  const trialFlows=new WeakSet();
  function startAuthorizedPick(flow,useTrial=false){if(useTrial)trialFlows.add(flow);else trialFlows.delete(flow);startPick(flow);}
  /* 우석님 지시: 결제 후 바로 결과가 아니라, 엎어 둔 카드에서 직접 n장을 고르게 한다. */
  function startPick(flow){
    const need=flow.positions.length;
    let pick=$('lum-pick');
    if(!pick){pick=document.createElement('section');pick.id='lum-pick';pick.setAttribute('aria-labelledby','lum-pick-title');$('lum-outcome').before(pick);}
    pick.hidden=false;pick.replaceChildren();
    const h=document.createElement('h3');h.id='lum-pick-title';h.tabIndex=-1;h.textContent='마음속 질문을 떠올리며 카드 '+need+'장을 골라 주세요';
    const questionField=window.StarlightSpread.questionField('lum-personal-input',topic?.id==='love'?'예: 헤어진 사람과 다시 만날 수 있을까요?':undefined);
    const count=document.createElement('p');count.className='lum-pick-count';
    /* 78장 전부를 섞어 엎어 두고, 화살표로 넘기며 고른다. 고른 자리의 카드가 그대로 풀이에 쓰인다. */
    const deck=cards.slice();for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    const wrap=document.createElement('div');wrap.className='lum-pick-wrap';
    const prev=document.createElement('button');prev.type='button';prev.className='lum-pick-arrow';prev.id='lum-pick-prev';prev.setAttribute('aria-label','앞 카드 보기');prev.textContent='‹';
    const next=document.createElement('button');next.type='button';next.className='lum-pick-arrow';next.id='lum-pick-next';next.setAttribute('aria-label','다음 카드 보기');next.textContent='›';
    const grid=document.createElement('div');grid.className='lum-pick-grid';
    const where=document.createElement('p');where.className='lum-pick-where';
    const go=document.createElement('button');go.type='button';go.id='lum-pick-go';go.className='lum-pick-go';
    const chosen=[];
    let autoTimer=0, finished=false;
    function finishPick(){
      if(finished||pick.hidden||!grid.isConnected||!pick.contains(grid)||chosen.length!==need)return;
      finished=true;clearTimeout(autoTimer);
      if(moving)stopSlide();
      go.disabled=true;pick.hidden=true;
      openResult(flow,chosen.map(b=>b._card),questionField.querySelector('textarea').value);
    }
    const update=()=>{count.textContent=chosen.length+' / '+need+'장 골랐어요';go.disabled=false;go.textContent=chosen.length<need?'카드 '+(need-chosen.length)+'장 더 고르기':'오늘의 풀이 보기';
      grid.querySelectorAll('button').forEach(b=>{const n=chosen.indexOf(b);b.classList.toggle('on',n>=0);b.querySelector('em').textContent=n>=0?String(n+1):'';b.setAttribute('aria-pressed',n>=0?'true':'false');});};
    // 카드 사이의 실제 간격을 이용해 소수 픽셀의 누적 오차를 피한다.
    const stride=()=>grid.children[1].getBoundingClientRect().left-grid.children[0].getBoundingClientRect().left;
    const per=3, last=deck.length-per;
    let moving=false, target=0, frame=0;
    const current=()=>Math.min(last,Math.max(0,Math.round(grid.scrollLeft/(stride()||1))));
    function showWhere(){
      if(!grid.isConnected||pick.hidden)return;
      const first=current();
      /* 2026-12-22 v4.1(라이브 01:37판과 같은 세 장 부채꼴): 지금 보이는 세 장 밖의 카드는 숨긴다 */
      for(let i=0;i<grid.children.length;i++){
        const card=grid.children[i],outside=i<first||i>=first+per;
        card.classList.toggle('outside-three',outside);
        card.tabIndex=outside?-1:0;
      }
      where.textContent=deck.length+'장 중 '+(first+1)+'~'+(first+per)+'번째 카드';
      prev.disabled=(moving?target:first)===0;
      next.disabled=(moving?target:first)===last;
    }
    deck.forEach((card,i)=>{
      const b=document.createElement('button');b.type='button';b.className='lum-pick-card';b.setAttribute('aria-label',(i+1)+'번째 엎어 둔 카드');
      const img=document.createElement('img');img.src='img/back_moon.webp';img.alt='';img.loading='lazy';const em=document.createElement('em');
      b.append(img,em);b._card=card;
      b.addEventListener('click',()=>{if(finished||pick.hidden)return;clearTimeout(autoTimer);const n=chosen.indexOf(b);if(n>=0)chosen.splice(n,1);else if(chosen.length<need)chosen.push(b);try{Chime.play();}catch{}update();if(chosen.length===need)autoTimer=setTimeout(finishPick,180);});
      grid.append(b);
    });
    function stopSlide(){
      cancelAnimationFrame(frame);
      moving=false;
      grid.style.removeProperty('scroll-snap-type');
      showWhere();
    }
    function page(direction){
      const base=moving?target:current();
      target=Math.max(0,Math.min(last,base+direction*per));
      if(target===base)return;
      cancelAnimationFrame(frame);
      moving=true;
      grid.style.scrollSnapType='none';
      const from=grid.scrollLeft;
      const to=Math.min(target*stride(),grid.scrollWidth-grid.clientWidth);
      showWhere();
      // 기존 7연타 넘김음의 길이와 카드 이동 시간을 맞춘다.
      playCounter();
      const start=performance.now();
      function slide(now){
        if(!grid.isConnected||pick.hidden){stopSlide();return;}
        const t=Math.min(1,Math.max(0,(now-start)/605));
        grid.scrollLeft=from+(to-from)*t*t*(3-2*t);
        if(t<1)frame=requestAnimationFrame(slide);
        else stopSlide();
      }
      frame=requestAnimationFrame(slide);
    }
    for(const event of ['pointerdown','wheel','keydown']){
      grid.addEventListener(event,()=>{if(moving)stopSlide();},{passive:true});
    }
    prev.addEventListener('click',()=>page(-1));next.addEventListener('click',()=>page(1));
    grid.addEventListener('scroll',()=>requestAnimationFrame(showWhere),{passive:true});
    wrap.append(prev,grid,next);
    go.addEventListener('click',()=>{if(chosen.length<need){
      if(moving)stopSlide();
      const buttons=Array.from(grid.children), first=current();
      const available=buttons.slice(first,first+per).find(b=>!chosen.includes(b))
        ||buttons.slice(first+per).find(b=>!chosen.includes(b))
        ||buttons.find(b=>!chosen.includes(b));
      if(available){
        const index=buttons.indexOf(available);
        if(index<first||index>=first+per)grid.scrollLeft=Math.min(index,last)*stride();
        available.focus({preventScroll:true});
        wrap.scrollIntoView({block:'nearest',behavior:'instant'});
        available.classList.add('pick-hint');
        setTimeout(()=>available.classList.remove('pick-hint'),1300);
      }
      return;
    }finishPick();});
    pick.append(h,questionField,count,wrap,where,go);update();grid.scrollLeft=34*stride();showWhere();requestAnimationFrame(showWhere);setTimeout(showWhere,120);h.focus();
  }
  function openResult(flow,chosenCards,question){
    const useTrial=trialFlows.has(flow);trialFlows.delete(flow);
    if(admin()){showResult(flow,chosenCards,question);return;}
    if(gift()){dispatchFreeReading();showResult(flow,chosenCards,question,true);$('lum-result-ledger').textContent='새해 선물 · 결제 없음';return;}
    if(useTrial){
      const svc=flow===catalog.special?'tarot-special':'tarot-normal',rid=trial().requestId(),status=$('lum-status');
      let inFlight=false;
      const run=async()=>{
        if(inFlight)return;inFlight=true;
        status.textContent='무료 체험 확인 중입니다.';
        let result;try{result=await trial().consume(svc,rid);}catch{result={ok:false,error:'trial_unavailable'};}
        inFlight=false;
        if(result?.ok===true){trialState={ok:true,available:false};dispatchFreeReading();showResult(flow,chosenCards,question,true);$('lum-result-ledger').textContent='무료 체험 · 결제 없음';return;}
        status.textContent=trial().note(result?.error||'trial_unavailable');
        if(['trial_unavailable','generation_in_progress'].includes(result?.error)){
          const retry=document.createElement('button');retry.type='button';retry.className='lum-pick-go';retry.textContent='다시 확인';retry.onclick=run;status.append(retry);
        }
      };
      run();return;
    }
    if(state.balance<flow.cost)return;
    if(member){spendThenShow(flow,chosenCards,question);return;}
    state.balance-=flow.cost;save();paint();
    showResult(flow,chosenCards,question);
  }
  /* 회원: 서버에서 타로 풀이권을 뺀 뒤에만 결과를 엽니다. 같은 요청 번호라 다시 눌러도 두 번 빠지지 않습니다. */
  const requests={};
  const newId=()=>crypto.randomUUID?.()||'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
  function spendThenShow(flow,chosenCards,question){
    const tier=flow===catalog.special?'special':'normal', status=$('lum-status');
    status.textContent='이용권을 확인하는 중이에요.';
    member.spend(tier,requests[tier]||=newId()).then(r=>{
      state.balance=r.balance;paint();
      if(!r.ok){status.textContent='이 풀이는 지금 결제 준비 중이에요.';return;}
      delete requests[tier];showResult(flow,chosenCards,question);
    }).catch(()=>{
      const again=document.createElement('button');again.type='button';again.className='lum-pick-go';again.textContent='다시 시도';
      again.addEventListener('click',()=>spendThenShow(flow,chosenCards,question));
      status.textContent='카드를 열지 못했어요. 다시 눌러 주세요. 두 번 계산되지 않아요. ';status.append(again);
    });
  }
  function limitFreeSpreadResult(){
    $('lum-summary').hidden=true;$('lum-card-pager').hidden=true;
    const spread=$('lum-spread');if(!spread?.children)return;
    Array.from(spread.children).forEach((row,i)=>{
      row.hidden=i>0;if(i>0)return;
      row.querySelectorAll('section,.guide-inline').forEach(node=>node.hidden=true);
    });
    const note=$('lum-free-result-note');if(note)note.hidden=false;
  }
  function showResult(flow,chosenCards,question,limited=false){
    const {picked,directions,personal,positions}=reveal(flow,chosenCards,question);
    try{window.StarlightDeep?.render({picked,topic,cards,directions,personal,positions});}catch(e){}
    if(limited||limitedFreeResult())limitFreeSpreadResult();
    $('lum-outcome').hidden=false;$('lum-out-title').textContent=(topic?.name?topic.name+' 리딩':flow.title)+' 결과';
    $('lum-result-tag').textContent='사주도사 타로 · 카드 '+flow.positions.length+'장';
    $('lum-result-ledger').textContent=won(flow.price)+' 풀이';
    $('lum-status').textContent='';
    window.dispatchEvent(new CustomEvent('tarot-reading-shown',{detail:topic?.id}));
    $('lum-out-title').focus();
  }
  function setWallet(balance,gifted){$('lum-balance-value').dataset.gift=gifted?'on':'off';state={joined:true,balance};paint();if(pending)show();}
  /* 2026-12-23 우석님 지시: 오늘의 타로 한 장은 타로 풀이권 1장(10,000원). */
  const DAILY_COST=100;
  let dailyRequest=null,dailyTrialRequest=null;
  const canDaily=()=>admin()||trialAvailable()||!!dailyTrialRequest||(normalEligible()&&state.joined&&state.balance>=DAILY_COST);
  function askDaily(message){
    const d=$('daily-join-dialog'),lines=d.querySelectorAll('p'),button=$('daily-join-go');
    const lack=state.joined&&state.balance<DAILY_COST;
    $('daily-join-title').textContent='오늘의 운세 타로 (10,000원)';
    lines[0].textContent=message||(lack?'10,000원 타로 풀이권을 이미 쓰셨어요.':state.joined?'10,000원 타로 풀이권 '+tickets()+'장이 있어요.':'처음이시면 가입하고 10,000원 타로 풀이권을 받으세요.');
    const signin=$('daily-login-go');if(signin)signin.hidden=!member||state.joined;
    lines[1].textContent=!state.joined&&member?'이미 회원이시면 로그인만 하시면 돼요.':lack?'다시 보려면 10,000원이 필요하고, 지금은 결제 준비 중이에요.':'카드를 고르면 타로 풀이권 1장을 써요.';
    button.disabled=lack;
    button.textContent=lack?'결제 준비 중':state.joined?'카드 고르기':member?'처음이에요 · 가입하고 풀이권 받기':'타로 풀이권 받고 카드 고르기';
    if(!admin()&&trialPending()){
      lines[0].textContent=message||'1월 10일까지 로그인 계정당 무료 체험 1회입니다.';
      lines[1].textContent=trialGuest()?'카카오 또는 구글로 로그인해 주세요.':'다시 확인해 주세요.';
      button.disabled=false;button.textContent=trialCopy();
    }
    if(!d.open)d.showModal();
  }
  const DAILY_REQUEST='sajudosa-daily-request';
  const told=()=>window.dispatchEvent(new CustomEvent('saju-wallet',{detail:state.balance}));
  async function spendDaily(){
    await window.SajuAdminPreview?.ready;
    if(admin())return Promise.resolve(true);
    if(gift()){dispatchFreeReading(true);return Promise.resolve(true);}
    if(dailyTrialRequest||trialAvailable()){
      dailyTrialRequest ||= trial().requestId();
      let r;try{r=await trial().consume('tarot-daily',dailyTrialRequest);}catch{r={ok:false,error:'trial_unavailable'};}
      if(r?.ok===true){dailyTrialRequest=null;trialState={ok:true,available:false};dispatchFreeReading(true);return true;}
      if(r?.error!=='trial_unavailable'&&r?.error!=='generation_in_progress')dailyTrialRequest=null;
      askDaily(trial().note(r?.error||'trial_unavailable'));return false;
    }
    if(trialPending()){askDaily();return false;}
    if(!canDaily()){askDaily();return Promise.resolve(false);}
    if(!member){state.balance-=DAILY_COST;save();paint();return Promise.resolve(true);}
    /* 요청 번호를 남겨 두어, 답을 못 받고 다시 눌러도 풀이권은 한 장만 쓰인다. 오류가 나면 고른 카드 그대로 다시 이어 간다. */
    try{dailyRequest||=sessionStorage.getItem(DAILY_REQUEST);}catch{}
    dailyRequest||=newId();
    try{sessionStorage.setItem(DAILY_REQUEST,dailyRequest);}catch{}
    return new Promise(done=>{
      const attempt=()=>member.spend('daily',dailyRequest).then(r=>{
        dailyRequest=null;try{sessionStorage.removeItem(DAILY_REQUEST);}catch{}
        state.balance=r.balance;paint();told();
        if(!r.ok)askDaily();
        done(r.ok);
      },e=>trouble(e,attempt,()=>done(false)));
      attempt();
    });
  }
  function trouble(e,again,stop){
    const d=document.createElement('dialog'),out=!member.loggedIn();
    d.id='member-notice';
    const add=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;d.append(n);return n;};
    const logo=add('img','','notice-brand');logo.src='../assets/brand/logo-main-white.png?v=20261224-orange';logo.alt='사주도사.com';
    add('h2',out?'로그인이 풀렸어요':'카드를 열지 못했어요');
    add('p',out?'다시 로그인하시면 이어서 볼 수 있어요.':'다시 누르시면 고르신 카드로 이어집니다.');
    if(!out)add('p','풀이권은 한 장만 쓰여요.','hi');
    let next=stop;
    const press=(text,cls,run)=>{const b=add('button',text,cls);b.type='button';b.addEventListener('click',()=>{next=run;d.close();});return b;};
    const go=press(out?'다시 로그인':'다시 해 보기','go',out?()=>{stop();member.login(location.origin+location.pathname);}:again);
    go.style.setProperty('background','linear-gradient(180deg,rgba(255,255,255,.75),rgba(255,255,255,.12) 46%,transparent 52%),linear-gradient(180deg,#ffd633,#f0a400)','important');
    press('닫기','',stop);
    add('p','안내 번호: '+(e?.status||'연결')+(e?.code?' '+e.code:'')).style.setProperty('font-size','14px','important');
    d.addEventListener('close',()=>{d.remove();next();});
    document.body.append(d);d.showModal();
  }
  function joinDaily(){if(trialGuest()){trial().login();return;}if(member){if(!state.joined)member.choose();return;}join();}
  window.addEventListener('admin-preview-on',()=>{if(pending)show();});
  /* 회원 방식에서 isJoined 는 화면을 막지 않고, 타로 풀이권 확인은 canDaily·spendDaily 가 합니다. */
  window.StarlightDemoCredits=Object.freeze({isJoined:()=>free()||(member?true:state.joined),join:joinDaily,canDaily:()=>gift()||canDaily(),askDaily,spendDaily,checkTrial,setWallet,setReadingTopic:value=>{topic=value;},freeReadingLimited:()=>limitedFreeResult()});
  paint();
})();
