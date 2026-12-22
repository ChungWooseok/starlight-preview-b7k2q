/* 별빛 타로 크레딧(별빛) 지갑 — 2026-12-22 실전 준비본 */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const stateKey='sajubosal-demo-starlight-b4';
  const TOPUP_CREDITS=100, TOPUP_WON=10000;
  const won=n=>new Intl.NumberFormat('ko-KR').format(n)+'원';
  const catalog={
    normal:{title:'타로 보기',cost:150,positions:['지금 상황','막히는 이유','다음에 할 일']},
    special:{title:'스페셜 타로',cost:250,positions:['지금 상황','막히는 이유','놓친 관점','다른 선택','다음에 할 일']}
  };
  const guidance=['지금 상황과 맞닿아 있는 부분 하나를 골라보세요.','이 해석이 내 선택을 어렵게 하는 이유와 닮았는지 살펴보세요.','평소 지나치던 사실 한 가지를 다시 보세요.','원래 계획과 다른, 작은 대안 하나를 적어보세요.','오늘 무리 없이 할 수 있는 행동 하나만 정해 보세요.'];
  const cards=JSON.parse($('deck').textContent);
  let state={joined:false,balance:0}, pending=null, origin=null, topic=null;
  try{const s=JSON.parse(sessionStorage.getItem(stateKey));if(s?.joined===true&&Number.isSafeInteger(s.balance)&&s.balance>=0)state=s;}catch{}
  let motorContext, motorBuffer, motorSource, motorPlayer;
  function playCounter(){
    const uri=JSON.parse(document.getElementById('sound-bank').textContent)[0].turn;
    function fallback(){
      motorPlayer ||= new Audio(uri);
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
      motorSource.connect(ctx.destination);
      motorSource.start();
    }catch{fallback()}
  }
  function save(){try{sessionStorage.setItem(stateKey,JSON.stringify(state));}catch{}}
  function paint(){
    $('lum-balance-label').textContent='이용 상태';
    $('lum-balance-value').textContent='무료';
    $('lum-join').hidden=state.joined;
  }
  function join(){if(state.joined)return;state={joined:true,balance:100};save();paint();$('lum-status').textContent='';}
  function show(focus=false){
    const flow=catalog[pending], lack=flow.cost-state.balance;
    const title=$('lum-next'), button=$('lum-primary');
    $('lum-order').hidden=false;
    const fiat=$('lum-fiat');
    fiat.hidden=!state.joined||lack<=0;
    const packs=Math.max(1,Math.ceil(lack/TOPUP_CREDITS)), charge=packs*TOPUP_CREDITS;
    if(!fiat.hidden)fiat.textContent='충전 단위 100별빛 = '+won(TOPUP_WON)+' · 정기결제 아님';
    const n=flow.positions.length, ticket='이용권: 카드 '+n+'장 · 자리별 풀이 '+n+'개 · '+flow.cost+'별빛. ';
    if(!state.joined){
      title.textContent='첫 방문 혜택부터 받아보세요';
      $('lum-detail').textContent=ticket+flow.title+'에는 '+flow.cost+'별빛이 필요해요. 첫 방문 혜택으로 100별빛을 먼저 받아요. 정기결제 아님.';
      button.textContent='시작하고 100별빛 받기';
    }else if(lack>0){
      title.textContent=lack+'별빛이 더 필요해요';
      $('lum-detail').textContent=ticket+flow.title+' '+flow.cost+'별빛 · 내 잔액 '+state.balance+'별빛. '+charge+'별빛을 충전하고 보면 '+(state.balance+charge-flow.cost)+'별빛이 남아요. 정기결제 아님.';
      button.textContent=charge+'별빛 충전 · '+won(packs*TOPUP_WON);
    }else{
      title.textContent=flow.title+' 열기';
      $('lum-detail').textContent=ticket+flow.cost+'별빛 사용 후 '+(state.balance-flow.cost)+'별빛이 남아요. 버튼을 눌러야 차감돼요. 정기결제 아님.';
      button.textContent=flow.cost+'별빛 쓰고 결과 보기';
    }
    if(focus)title.focus();
  }
  let resultPage=0;
  function showResultPage(page,focus=false){
    const spread=$('lum-spread'),cards=Array.from(spread.children);
    if(page<0||page>=cards.length)return;
    resultPage=page;
    cards.forEach((card,i)=>{card.hidden=i!==page;});
    $('lum-card-page').textContent=(page+1)+' / '+cards.length+'장';
    $('lum-card-prev').disabled=page===0;
    $('lum-card-next').disabled=page===cards.length-1;
    $('lum-card-pager').hidden=cards.length<2;
    if(focus)cards[page].focus();
  }
  $('lum-card-prev').addEventListener('click',()=>showResultPage(resultPage-1,true));
  $('lum-card-next').addEventListener('click',()=>showResultPage(resultPage+1,true));
  function reveal(flow,chosen){
    const available=cards.slice(), picked=[], info=[];
    const area=$('lum-spread');area.replaceChildren();
    flow.positions.forEach((label,i)=>{
      const c=chosen?.[i]||available.splice(Math.floor(Math.random()*available.length),1)[0];picked.push(c);
      const row=document.createElement('article'), img=document.createElement('img'), box=document.createElement('div'), pos=document.createElement('b'), title=document.createElement('strong'), p=document.createElement('p');
      row.tabIndex=-1;img.src=c.img;img.alt=c.name+' 카드';pos.textContent=String(i+1).padStart(2,'0')+' · '+label;title.textContent=c.name;
      const key=document.createElement('span');key.className='lum-result-keys';key.textContent=c.key;
      const cardIndex=cards.indexOf(c), detail=window.StarlightDailyReadings?.[cardIndex];
      function paragraph(label,copy){
        const part=document.createElement('section'), tag=document.createElement('h4');
        tag.textContent=label;part.append(tag);
        /* 우석님 지시: 문장 하나를 한 덩어리로(줄 간격 좁게), 덩어리 사이는 넓게 */
        String(copy||'').split(/(?<=[.!?。])\s+/).filter(Boolean).forEach(s=>{const line=document.createElement('p');line.className='lum-chunk';line.textContent=s;part.append(line);});
        return part;
      }
      const slot=flow.positions.length===3&&i===2?4:i;
      const adapted=paragraph('의미 · '+(topic?.name||'오늘')+' · '+label,(detail?.[2]||c.a1)+' '+(topic?.notes?.[slot]||guidance[slot]));
      const action=paragraph('오늘 할 일',detail?.[3]||c.a2);
      const why=document.createElement('details');why.className='lum-why';
      const whyHead=document.createElement('summary');whyHead.textContent='이렇게 읽은 이유';
      const whyBase=document.createElement('p');whyBase.textContent='카드의 기본 뜻: '+(detail?.[1]||c.a1);
      const whyKey=document.createElement('p');whyKey.textContent=window.StarlightDeep?.question(cardIndex)||c.key;
      why.append(whyHead,whyBase,whyKey);
      info.push({label,action:detail?.[3]||c.a2});
      const ref=document.createElement('button');ref.type='button';ref.className='guide-inline';ref.dataset.guideCard=String(cards.indexOf(c)+1);ref.textContent='카드 뜻을 도감에서 보기';
      box.append(pos,title,key,adapted,action,why,ref);row.append(img,box);area.append(row);
    });
    const firstKey=s=>String(s||'').split(/[,，·、]/)[0].trim(), first=picked[0], last=picked[picked.length-1];
    const ro=w=>{const ch=String(w).replace(/[^가-힣]+$/,'').slice(-1).charCodeAt(0)-0xAC00;if(isNaN(ch)||ch<0||ch>11171)return '으로';const j=ch%28;return (j===0||j===8)?'로':'으로';};
    $('lum-summary-lead').textContent='이번 '+picked.length+'장은 「'+first.name+'」에서 시작해 「'+last.name+'」'+ro(last.name)+' 이어집니다.';
    $('lum-summary-flow').textContent=window.StarlightDeep?.together(cards,picked)||firstKey(first.key)+'에서 '+firstKey(last.key)+ro(firstKey(last.key))+' 옮겨가는 흐름입니다.';
    // The headline is an integrated reflection on the chosen topic and cards,
    // rather than repeating just one line from the final card.
    const coreThemes={
      love:['사랑에서 가장 중요한 건 상대의 마음을 맞히는 것이 아니라, 내 마음을 존중하면서 서로의 뜻을 확인하는 일이에요.','지금 느낀 감정과 상대에게 실제로 확인한 말을 나누어 살펴보세요.'],
      work:['일과 진로에서는 조급하게 결과를 정하려 하기보다 내가 바꿀 수 있는 일부터 살피는 것이 중요해요.','기대하는 결과와 지금의 여건을 구별하고, 다음에 할 수 있는 일을 하나 골라 보세요.'],
      money:['돈의 흐름이 불안할수록 막연한 기대보다 내 손에 있는 숫자와 선택을 기준으로 삼으세요.','지금 지켜야 할 생활비와 미뤄도 되는 지출을 구분해 보세요.'],
      business:['사업의 방향을 바꿀 때는 기대와 현실을 함께 바라보고 작은 시도로 가능성을 확인하는 것이 중요해요.','고객에게 필요한 일과 내가 감당할 수 있는 비용을 함께 살펴보세요.'],
      health:['지친 마음과 몸을 억지로 몰아붙이지 마세요. 지금 필요한 쉼을 알아차리는 것부터 변화가 시작돼요.','오늘의 생활에서 지킬 수 있는 휴식이나 돌봄을 하나 골라 보세요.'],
      relationship:['좋은 관계는 무조건 맞추는 데서 생기는 것이 아니라, 서로의 한계와 바람을 존중하는 데서 시작해요.','상대의 의도를 단정하지 말고 내가 원하는 거리와 말을 차분히 정리해 보세요.']
    };
    const theme=coreThemes[topic?.id]||['지금 마음에 남은 일을 서둘러 판단하기보다, 내가 바꿀 수 있는 부분부터 살펴보세요.','오늘 무리 없이 옮길 수 있는 한 가지를 골라 보세요.'];
    const action=String(info.at(-1)?.action||'').trim();
    const cardBridge='처음 「'+first.name+'」의 ‘'+firstKey(first.key)+'’, 마지막 「'+last.name+'」의 ‘'+firstKey(last.key)+'’를 함께 떠올려 보세요.';
    $('lum-summary-core').textContent=[theme[0],cardBridge,theme[1],action].filter(Boolean).join(' ');
    const list=$('lum-summary-positions');list.replaceChildren();
    picked.forEach((c,i)=>{const li=document.createElement('li'),b=document.createElement('b');b.textContent=String(i+1).padStart(2,'0')+' · '+info[i].label;li.append(b,' — '+c.name);list.append(li);});
    $('lum-summary').hidden=false;
    showResultPage(0);
    return picked;
  }
  $('lum-join').addEventListener('click',()=>{join();if(pending)show(true);else $('lumina').querySelector('[data-tier]').focus();});
  $('lumina').querySelectorAll('[data-tier]').forEach(b=>b.addEventListener('click',()=>{origin=b;pending=null;$('lum-order').hidden=true;startPick(catalog[b.dataset.tier]);}));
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
    $('checkout-credits').textContent=charge+'별빛';
    $('checkout-price').textContent=won(charge/TOPUP_CREDITS*TOPUP_WON);
    $('checkout-after').textContent=(state.balance+charge)+'별빛';
    $('checkout-use').textContent=catalog[pending].cost+'별빛';
    $('checkout-left').textContent=(state.balance+charge-catalog[pending].cost)+'별빛';
    $('checkout-approve').disabled=false;
    checkout.showModal();
    $('checkout-cancel').focus();
  }
  checkout.addEventListener('close',()=>{checkoutQuote=null;if(!success.open&&pending)$('lum-primary').focus();});
  $('checkout-cancel').addEventListener('click',()=>{
    checkoutQuote=null;checkout.close();$('lum-status').textContent='충전을 취소했어요. 잔액은 그대로예요.';
  });
  $('checkout-decline')?.addEventListener('click',()=>{
    checkoutQuote=null;checkout.close();$('lum-status').textContent='결제를 취소했어요. 지급된 별빛은 없어요.';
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
    $('lum-status').textContent=quote.charge+'별빛 충전 완료. 풀이를 열기 전에는 차감하지 않아요.';
    show();
    const flow=catalog[quote.tier];
    $('credit-success-receipt').textContent='+'+quote.charge+' 별빛 · '+won(quote.charge/TOPUP_CREDITS*TOPUP_WON)+'';
    $('credit-success-balance').textContent=state.balance+' 별빛';
    $('credit-success-after').textContent='뽑기 후 '+(state.balance-flow.cost)+' 별빛이 남아요.';
    $('credit-success-left').textContent='풀이 후 잔액 '+(state.balance-flow.cost)+'별빛';
    $('credit-success-read').textContent=flow.cost+' 별빛으로 '+(flow.positions.length===3?'세 장':'다섯 장')+' 뽑기';
    success.returnValue='';
    success.showModal();
    $('credit-success-title').focus();
  });
  $('lum-primary').addEventListener('click',()=>{
    if(!pending)return;
    const flow=catalog[pending];pending=null;
    $('lum-order').hidden=true;$('lum-outcome').hidden=true;
    $('lum-status').textContent='무료 리딩';
    startPick(flow);
  });
  /* 우석님 지시: 결제 후 바로 결과가 아니라, 엎어 둔 카드에서 직접 n장을 고르게 한다. */
  function startPick(flow){
    const need=flow.positions.length;
    let pick=$('lum-pick');
    if(!pick){pick=document.createElement('section');pick.id='lum-pick';pick.setAttribute('aria-labelledby','lum-pick-title');$('lum-outcome').before(pick);}
    pick.hidden=false;pick.replaceChildren();
    const h=document.createElement('h3');h.id='lum-pick-title';h.tabIndex=-1;h.textContent='마음속 질문을 떠올리며 카드 '+need+'장을 골라 주세요';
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
      openResult(flow,chosen.map(b=>b._card));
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
      const img=document.createElement('img');img.src='img/card-back.webp';img.alt='';img.loading='lazy';const em=document.createElement('em');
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
    pick.append(h,count,wrap,where,go);update();grid.scrollLeft=34*stride();showWhere();requestAnimationFrame(showWhere);setTimeout(showWhere,120);h.focus();
  }
  function openResult(flow,chosenCards){
    const picked=reveal(flow,chosenCards);
    try{window.StarlightDeep?.render({picked,topic,cards});}catch(e){}
    $('lum-outcome').hidden=false;$('lum-out-title').textContent=(topic?.name?topic.name+' 리딩':flow.title)+' 결과';
    $('lum-result-tag').textContent='별빛 타로 · 카드 '+flow.positions.length+'장';
    $('lum-result-ledger').textContent='무료 리딩 · 차감 없음';
    $('lum-status').textContent='무료 리딩';
    $('lum-out-title').focus();
  }
  window.StarlightDemoCredits=Object.freeze({isJoined:()=>state.joined,join,setReadingTopic:value=>{topic=value;}});
  paint();
})();


