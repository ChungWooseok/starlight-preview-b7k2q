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
    // A short, practical headline: the obstacle card and the final action card
    // independently select guidance for the reader's actual topic.
    const themeCases={
      love:[
        ['만남이 자꾸 어긋난다면 연락 횟수보다 서로 부담 없이 만날 수 있는 시간을 먼저 맞춰 보세요.','서운한 감정을 감추고 괜찮다고 말하면 상대는 마음을 이해하기 어려워요.','상대의 짧은 답장을 마음이 식었다는 증거로 단정하지 마세요.','한쪽만 연락하고 약속을 잡는 관계라면 두 사람 모두 노력하고 있는지 살펴보세요.'],
        ['먼저 만나자고 제안하고, 상대가 편한 날짜를 직접 골라 주는지도 살펴보세요.','서운했던 일 한 가지와 바라는 행동 한 가지를 차분하게 말해 보세요.','마음에 걸린 말은 “내가 이런 뜻으로 들었는데 맞아?”라고 직접 확인하세요.','연락과 만남의 빈도를 서로 합의하고 내 일상도 유지하세요.']],
      work:[
        ['일이 밀려 있다면 이번 주 마감이 꼭 필요한 업무 세 가지와 나중으로 미뤄도 되는 업무를 구분하세요.','요즘 일이 싫어진 이유가 업무 자체인지, 함께 일하는 사람이나 환경 때문인지 구별하세요.','중요한 업무의 목표·완료 기준·마감일을 서로 다르게 이해하고 있지 않은지 확인하세요.','새로운 일을 맡기 전 현재 업무에 쓸 수 있는 시간과 지원이 있는지 확인하세요.'],
        ['새로운 직무를 고민한다면 이번 주 관심 있는 채용 공고 두 건을 찾아 업무 내용과 요구 역량을 비교하고, 부족한 기술 하나부터 준비하세요.','일주일 동안 가장 지친 업무와 만족스러웠던 업무를 한 가지씩 기록해 부서 이동이나 이직 판단의 기준으로 삼으세요.','상사나 동료와 진행 중인 업무 하나의 완료 기준과 마감일을 오늘 확인해 보세요.','이직을 고민 중이라면 현재와 새 직장의 급여·출퇴근·근무시간을 비교하고 실제 채용 조건을 확인한 뒤 결정하세요.']],
      money:[
        ['급하게 큰돈을 벌려는 계획이 있다면 지금의 월 소득에서 필수생활비가 먼저 확보되는지 확인하세요.','기분이 답답할 때의 충동구매가 반복되는지 최근 일주일 내역을 돌아보세요.','정기결제와 수수료처럼 자동으로 나가는 금액부터 확인해 보세요.','수입이 불규칙하다면 매달 반드시 내야 하는 고정비부터 정리하세요.'],
        ['이번 주에는 사용하지 않는 구독 하나를 정리하고 절약된 금액을 비상금으로 따로 두세요.','장바구니에 넣은 비필수 상품은 하루 기다렸다가 필요한지 다시 확인하세요.','계좌 내역에서 생활비·고정비·선택 지출을 나눠 지난달에 줄일 수 있었던 항목을 찾아보세요.','큰 지출을 결정하기 전에 비상금과 한 달 필수생활비를 남겨 둘 수 있는지 확인하세요.']],
      business:[
        ['할 일이 많다면 고객이 실제로 구매까지 이어지는 한 가지 경로부터 완성하세요.','고객의 반응이 기대보다 적다면 내가 하고 싶은 이야기만 전달하고 있지 않은지 살펴보세요.','방문은 많은데 주문이 적다면 가격 안내·신청·결제 단계 중 어디서 이탈하는지 확인하세요.','새 상품이나 광고를 시작하기 전에 건당 원가와 감당할 수 있는 운영 시간을 확인하세요.'],
        ['새로운 아이디어는 우선 작은 상품 한 개로 시험하고 구매 의사가 있는 고객 반응을 확인하세요.','최근 고객 후기나 문의에서 반복되는 불편 한 가지를 찾아 이번 주 개선하세요.','기간을 정해 방문수·주문수·문의수를 기록하면 어느 단계가 실제로 개선됐는지 확인할 수 있어요.','건당 매출에서 결제 수수료와 제작비를 뺀 금액을 계산하고 무리 없이 운영할 규모를 정하세요.']],
      health:[
        ['해야 할 일이 쌓인 날에도 휴식이 마지막 순서로 밀리지 않도록 오늘 일정을 살펴보세요.','지친 이유를 의지 부족으로 받아들이지 말고 언제 가장 피곤하고 불편한지 알아차려 보세요.','몸의 불편함이 계속된다면 혼자 원인을 추측하지 말고 의료 전문가와 상의하세요.','밤늦게까지 이어지는 일정이 반복된다면 수면과 식사 시간이 부족하지 않은지 살펴보세요.'],
        ['오늘은 부담이 없는 범위에서 가볍게 움직이거나 잠깐 바깥 공기를 쐬며 쉬어 보세요.','지금 가장 힘든 일 한 가지를 미루거나 도움을 요청해 휴식 시간을 확보해 보세요.','불편한 증상이 있다면 시작 시기·지속 시간·악화되는 조건을 메모해 진료 때 전달하세요.','오늘은 식사와 잠드는 시간을 먼저 정하고 그 시간을 다른 일정에 내주지 마세요.']],
      relationship:[
        ['주변 사람들의 부탁에 모두 답하다 보면 내 시간을 지키기 어려워질 수 있어요.','괜찮다고 말했지만 마음에 남은 서운함이 있는 관계를 돌아보세요.','다른 사람에게 전해 들은 말을 사실이라고 단정하기 전에 직접 들은 내용과 구별하세요.','가까운 사람에게도 혼자 쉬는 시간과 거절할 권리가 필요해요.'],
        ['고마웠던 사람에게 먼저 연락해 구체적으로 감사한 일을 말해 보세요.','서운했던 상황을 비난하지 말고 그때 어떤 기분이었다고 표현해 보세요.','오해가 있는 상대에게 “나는 이렇게 이해했는데 맞아?”라고 한 번 더 물어보세요.','다음 부탁을 받으면 바로 승낙하지 말고 일정을 확인한 뒤 가능한 범위를 알려 주세요.']]
    };
    const cardLens=c=>{const idx=cards.indexOf(c);return idx<0?2:idx<22?[0,0,2,1,3,3,1,0,1,2,0,2,2,3,3,1,2,1,2,0,2,3][idx]:Math.min(3,Math.floor((idx-22)/14));};
    const theme=themeCases[topic?.id]||themeCases.relationship;
    $('lum-summary-core').textContent=[theme[0][cardLens(picked[1])],theme[1][cardLens(last)]].join(' ');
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


