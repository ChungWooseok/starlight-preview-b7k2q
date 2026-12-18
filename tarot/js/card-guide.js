/* 별빛 타로 B7: 기존 카드 78장과 자체 풀이를 무료 도감에 사용. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const deck=JSON.parse($('deck').textContent);
  const groups=[
    {id:'major',name:'메이저 아르카나',alias:'메이저',start:1,end:22},
    {id:'wands',name:'지팡이',alias:'완드',start:23,end:36},
    {id:'cups',name:'컵',alias:'성배',start:37,end:50},
    {id:'swords',name:'검',alias:'소드',start:51,end:64},
    {id:'pentacles',name:'동전',alias:'펜타클',start:65,end:78}
  ];
  const definitions=[
    '정해진 답이 없어도 호기심을 따라 첫발을 내딛는 카드예요. 모든 걸 미리 알 필요는 없지만, 발밑은 살펴보세요.',
    '이미 가진 재능과 도구를 모아 생각을 행동으로 옮기는 카드예요. 지금 실제로 할 수 있는 일을 먼저 봐요.',
    '겉으로 보이는 정보만으로 판단하지 않고, 내 안의 조용한 신호에도 귀 기울이는 카드예요.',
    '돌보고 시간을 들인 일이 자라나는 카드예요. 나를 돌보는 일도 성장을 위한 몫이에요.',
    '기준과 경계를 세우고 책임지는 카드예요. 안정에 도움이 되는 질서와 지나친 통제를 구분해 보세요.',
    '혼자 답을 만들기보다 축적된 경험이나 믿을 만한 조언에서 방향을 찾는 카드예요.',
    '관계나 중요한 선택에서 내가 소중히 여기는 가치와 실제 행동이 맞는지 묻는 카드예요.',
    '흩어진 의지를 모아 한 방향으로 전진하는 카드예요. 빠르게 가는 것보다 방향을 놓치지 않는 게 중요해요.',
    '힘으로 밀어붙이기보다 인내와 다정함으로 어려운 상황을 다루는 카드예요.',
    '남의 속도에서 잠깐 벗어나 나만의 답을 살피는 카드예요. 고립보다는 생각할 시간을 뜻해요.',
    '상황이 고정돼 있지 않음을 보여주는 카드예요. 바뀌는 흐름 속에서 내가 조절할 수 있는 부분을 찾아요.',
    '감정이나 편견보다 사실과 책임을 기준으로 결정하는 카드예요. 선택의 결과까지 함께 살펴요.',
    '움직임을 멈추고 다른 각도에서 보는 카드예요. 지금은 애쓰기보다 관점을 바꾸는 편이 나을 수 있어요.',
    '한 단계가 끝나고 다음 단계가 열리는 변화를 뜻해요. 실제 죽음을 예고하는 카드가 아니에요.',
    '서로 다른 속도와 요구를 무리 없이 섞는 카드예요. 한 번에 해결하기보다 균형점을 찾아요.',
    '놓기 어렵지만 나를 묶는 습관이나 집착을 알아차리는 카드예요. 나쁜 일이 정해졌다는 뜻은 아니에요.',
    '당연하게 믿었던 전제가 갑자기 흔들리는 카드예요. 무엇이 남았는지 확인하고 그 위에 다시 세워요.',
    '흔들린 뒤에 신뢰와 희망을 천천히 회복하는 카드예요. 작은 진전도 돌아볼 만해요.',
    '감정과 추측이 뒤섞여 길이 선명하지 않을 때의 카드예요. 느낌과 확인한 사실을 따로 살펴요.',
    '숨기지 않고 표현할 수 있는 자신감과 기쁨을 뜻해요. 잘된 일을 스스로 인정해도 좋아요.',
    '지나온 선택을 돌아보고, 이제 무엇을 다르게 할지 결심하는 카드예요.',
    '긴 과정이 한 바퀴를 돌아 제자리를 찾는 카드예요. 다음 일을 시작하기 전에 마무리를 인정해요.',
    '새로운 열정이 막 붙는 순간이에요. 오래 갈지 따지기 전에 작게 시험해 볼 만해요.',
    '앞으로의 선택지를 놓고 방향을 고르는 카드예요. 익숙한 자리와 새로운 가능성 사이를 살펴요.',
    '첫걸음을 내디딘 뒤, 더 넓은 기회와 다음 단계를 바라보는 카드예요.',
    '애쓴 일이 자리를 잡아 함께 기뻐하고 잠시 쉴 수 있는 때를 뜻해요.',
    '서로 열의는 있지만 방향이 달라 부딪치는 상황이에요. 이기는 것보다 기준을 맞추는 게 먼저예요.',
    '노력의 성과가 눈에 띄고 다른 사람에게 인정받는 카드예요. 받은 도움도 함께 기억해요.',
    '경쟁이나 압박 속에서도 내가 중요하게 여긴 자리를 지키는 카드예요.',
    '일이 빠르게 진행되고 소식이 몰려오는 카드예요. 급한 일과 중요한 일을 구분해요.',
    '지쳤어도 포기하기 전까지 조금 더 버티는 힘을 뜻해요. 쉬어야 할 때를 지나치지 마세요.',
    '책임을 너무 많이 짊어지는 카드예요. 꼭 내가 맡아야 할 일부터 골라봐요.',
    '흥미로운 소식이나 새 호기심을 탐색하는 카드예요. 서툴러도 시도에 의미가 있어요.',
    '뜨거운 의지로 움직이는 카드예요. 속도를 내되 추진력이 충동으로 바뀌지 않도록 살펴요.',
    '내 안의 열의와 자신감을 다른 사람도 움직일 수 있게 표현하는 카드예요.',
    '큰 방향을 잡고 책임 있게 추진하는 카드예요. 내 영향력이 주변에 어떻게 닿는지도 살펴요.',
    '감정이 새롭게 흐르거나, 위로와 호의를 받아들일 여유가 생기는 카드예요.',
    '두 사람이 서로 마음을 내어 주며 균형을 맞추는 카드예요. 꼭 연애만 뜻하지는 않아요.',
    '혼자 견디던 일을 사람들과 나누고, 함께 기뻐하거나 위로받는 카드예요.',
    '마음이 무뎌져 제안이나 기회가 잘 보이지 않는 때예요. 쉬는 것과 무시하는 것을 구분해요.',
    '잃은 것을 슬퍼할 충분한 시간을 주되, 아직 남아 있는 관계와 가능성도 살피는 카드예요.',
    '낯익은 추억과 다정함을 돌아보는 카드예요. 과거가 그리워도 현재를 지우지는 않아요.',
    '매력적인 가능성이 많아 무엇이 실현 가능한지 흐려지는 카드예요.',
    '이미 마음이 떠난 것을 놓고, 더 의미 있는 방향을 찾아 움직이는 카드예요.',
    '오랫동안 바라던 데 가까워지거나 지금 가진 것에 만족을 느끼는 카드예요.',
    '사람들과 안정감과 정서적 기쁨을 나누는 카드예요. 완벽한 관계를 강요하는 뜻은 아니에요.',
    '서툴지만 솔직한 감정이나 따뜻한 제안을 뜻해요. 마음을 단정 대신 질문으로 표현해요.',
    '감정과 낭만에 이끌려 제안을 하거나 받는 카드예요. 기대와 현실을 같이 살펴요.',
    '말하지 못한 감정을 알아차리고 돌보는 카드예요. 공감할 때도 내 경계는 필요해요.',
    '감정을 무시하지 않으면서도 휩쓸리지 않는 차분한 태도를 뜻해요.',
    '흐린 상황에서 핵심 사실을 가려내고 분명하게 결정하는 카드예요.',
    '상충하는 선택 사이에서 결정을 미루는 카드예요. 무엇이 가장 판단하기 어려운지 살펴요.',
    '서운한 말과 실망으로 마음이 아픈 것을 인정하는 카드예요. 기분을 빨리 잊으라는 뜻은 아니에요.',
    '긴장 속에서 잠깐 물러나 쉬며 생각과 에너지를 회복하는 카드예요.',
    '이겨도 얻는 것보다 상처가 클 수 있는 갈등을 살피는 카드예요.',
    '어려운 자리에서 더 차분한 쪽으로 서서히 이동하는 카드예요. 이전 일이 한 번에 잊히는 건 아니에요.',
    '정면 대신 우회할 방법을 고민하는 카드예요. 확인되지 않은 의심으로 남을 단정하지는 마세요.',
    '생각이 좁아져 선택지가 없는 것처럼 느끼는 카드예요. 실제 제약과 내가 정한 제한을 나눠 보세요.',
    '걱정이 현실보다 커져 잠이나 평온을 방해하는 카드예요. 걱정을 혼자만 안고 있지 않아도 돼요.',
    '힘들었던 일이 한계에 이르렀음을 인정하는 카드예요. 버티기만 하기보다 재정비를 생각해요.',
    '빠르게 질문하고 정보를 모으는 카드예요. 들은 말은 확인한 뒤 판단해요.',
    '결론을 향해 빠르게 달려가는 카드예요. 판단이 날카로울수록 상대와 속도를 맞출 필요가 있어요.',
    '충분히 공감하되 기준을 흐리지 않고, 필요한 말을 분명히 하는 카드예요.',
    '일관된 기준과 논리로 결정을 내리는 카드예요. 판단이 다른 사람에게 미치는 영향까지 생각해요.',
    '실제로 손에 잡히는 기회나 작은 토대에 주목하는 카드예요.',
    '여러 실무나 책임을 동시에 감당하며 자원을 조율하는 카드예요.',
    '할 줄 아는 것을 서로 보태 함께 결과를 만들어가는 카드예요.',
    '가진 자원을 지키려는 마음이 강한 카드예요. 안전을 위한 절제와 지나친 움켜쥠을 구분해요.',
    '부족함이나 외로움을 겪을 때 도움받을 수 있는 곳을 살피는 카드예요.',
    '도움을 주고받을 때 서로의 부담과 균형을 살피는 카드예요.',
    '오래 돌본 일의 중간 결과를 확인하고, 계속할지 방식을 바꿀지 생각하는 카드예요.',
    '반복해서 실력을 쌓고 작은 개선을 모아 결과를 만드는 카드예요.',
    '스스로 쌓은 성과에서 자율과 여유를 누리는 카드예요.',
    '당장의 성과를 넘어 오래 이어질 기반과 관계를 살피는 카드예요.',
    '새 기술이나 자원을 현실적으로 배우기 시작하는 카드예요. 작아도 구체적인 계획이 좋아요.',
    '화려한 속도 대신 꾸준한 실행과 신뢰를 쌓는 카드예요.',
    '생활의 기반과 주변을 실용적으로 돌보는 카드예요. 내 자원도 넉넉히 배분해요.',
    '만들어 놓은 기반을 안정적으로 운영하고 책임지는 카드예요.'
  ];
  if(deck.length!==78||definitions.length!==deck.length)return;
  const guide=$('card-guide'), input=$('guide-search'), grid=$('guide-grid');
  const list=$('guide-list'), detail=$('guide-detail');
  const cards=deck.map((card,index)=>{
    const n=index+1,g=groups.find(g=>n>=g.start&&n<=g.end);
    const nickname=n===1?'바보':g.id==='major'?'':card.name.replace(g.name,g.alias);
    const name=n===1?'광대':card.name;
    return {...card,n,g,name,nickname,definition:definitions[index]};
  });
  const changed=cards.filter(c=>c.artStatus==='candidate').length;
  $('guide-art-status').textContent='새 유화풍 앞면 '+changed+'장 · 이전 검토용 그림 '+(cards.length-changed)+'장. 1번부터 번호순으로 새 앞면을 볼 수 있어요.';
  let suit='all',lastOpener,active;
  function el(tag,text){const e=document.createElement(tag);if(text!=null)e.textContent=text;return e;}
  function scrollFocus(e){e.focus({preventScroll:true});e.scrollIntoView({block:'start',behavior:'instant'});}
  function draw(){
    const q=input.value.toLowerCase().replace(/\s/g,'');
    const found=cards.filter(c=>(suit==='all'||c.g.id===suit)&&(!q||(/^\d+$/.test(q)?c.n===Number(q):[c.name,c.nickname,c.g.name,c.g.alias,c.key].join(' ').replace(/\s/g,'').toLowerCase().includes(q))));
    $('guide-count').textContent=found.length?found.length+'장':'찾은 카드가 없어요. 이름이나 번호를 다시 확인해 주세요.';
    grid.replaceChildren();
    const output=document.createDocumentFragment();
    for(const c of found){
      const li=el('li'),b=el('button'), img=el('img'),name=el('strong',c.name);
      b.type='button';b.dataset.guideCard=String(c.n);
      img.src=c.img;img.loading='lazy';img.decoding='async';img.alt='';
      b.append(img,el('span',String(c.n).padStart(2,'0')),name,el('small',c.key));if(c.artStatus==='candidate')b.append(el('small','새 유화풍 앞면'));li.append(b);output.append(li);
    }
    grid.append(output);
  }
  function showList(reset){
    if(reset){suit='all';input.value='';for(const b of $('guide-filters').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.suit==='all'));draw();}
    guide.hidden=false;list.hidden=false;detail.hidden=true;
    scrollFocus($('guide-title'));
  }
  function openCard(n){
    const c=cards[n-1];if(!c)return;
    active=n;
    guide.hidden=false;detail.hidden=false;list.hidden=true;
    $('guide-image').src=c.img;$('guide-image').alt=c.name+' 카드';
    $('guide-number').textContent=String(n).padStart(2,'0')+' / 78 · '+c.g.name;
    $('guide-card-title').textContent=c.name;$('guide-card-title').dataset.outline=c.name;
    $('guide-other').textContent=c.nickname?'다른 이름: '+c.nickname:'';
    $('guide-card-art').textContent=c.artStatus==='candidate'?'새 유화풍 앞면':'이전 앞면 · 동작 검토용';
    $('guide-keys').textContent=c.key;$('guide-meaning').textContent=c.definition;
    $('guide-context').textContent=c.a1;$('guide-action').textContent=c.a2;
    $('guide-prev').disabled=n===1;$('guide-next').disabled=n===deck.length;
    $('guide-card-title').focus({preventScroll:true});
    detail.scrollIntoView({block:'start',behavior:'instant'});
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-open-guide],[data-guide-card]');
    if(!b)return;
    if(!guide.contains(b))lastOpener=b;
    const n=Number(b.dataset.guideCard);
    if(n)openCard(n);else showList(true);
  });
  $('guide-filters').addEventListener('click',e=>{
    const b=e.target.closest('[data-suit]');if(!b)return;
    suit=b.dataset.suit;
    for(const other of $('guide-filters').querySelectorAll('button'))other.setAttribute('aria-pressed',String(other===b));
    draw();
  });
  input.addEventListener('input',draw);
  $('guide-back').addEventListener('click',()=>showList(false));
  $('guide-prev').addEventListener('click',()=>openCard(active-1));
  $('guide-next').addEventListener('click',()=>openCard(active+1));
  $('guide-close').addEventListener('click',()=>{guide.hidden=true;lastOpener?.focus();});
  draw();
  function openReview(){if(location.hash==="#ace-swords")openCard(51);if(location.hash==="#fool")openCard(1);if(location.hash==="#queen-cups"){const c=cards.find(c=>/컵(의)?\s*여왕/.test(c.name));if(c)openCard(c.n)}}
  window.addEventListener('load',openReview);window.addEventListener('hashchange',openReview);
})();
