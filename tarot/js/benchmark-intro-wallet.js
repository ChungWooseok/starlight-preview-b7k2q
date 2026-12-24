(function(){
  var h=document.getElementById('starlight-title'); if(!h||h.querySelector('.bm-gold3d'))return;
  var NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');
  s.setAttribute('class','bm-gold3d');s.setAttribute('viewBox','0 0 440 96');s.setAttribute('aria-hidden','true');s.setAttribute('shape-rendering','geometricPrecision');s.setAttribute('text-rendering','geometricPrecision');
  var A='x="220" y="66" text-anchor="middle" font-family="StarlightTitle,\'Noto Serif KR\',Batang,serif" font-weight="900" font-size="48" letter-spacing="3"';
  var T='<text '+A+'>사주도사 타로</text>';
  s.innerHTML='<defs><linearGradient id="bmgf" gradientUnits="userSpaceOnUse" x1="0" y1="20" x2="0" y2="72"><stop offset="0" stop-color="#fff0a6"/><stop offset=".42" stop-color="#f7c332"/><stop offset=".5" stop-color="#d9981a"/><stop offset=".78" stop-color="#f0b524"/><stop offset="1" stop-color="#b8780a"/></linearGradient>'
   +'<filter id="bmsh" filterUnits="userSpaceOnUse" x="-20" y="-20" width="500" height="140"><feGaussianBlur stdDeviation="2.6"/></filter></defs>'
   +'<g filter="url(#bmsh)" transform="translate(3,5)" fill="#000" opacity=".7">'+T+'</g>'
   +'<g transform="translate(1.2,2)" fill="#5a3303">'+T+'</g>'
   +'<g fill="url(#bmgf)">'+T+'</g>';
  h.appendChild(s);
})();
(() => {
  'use strict';
  /* 경쟁업체 벤치마킹(FateTown·운세캐스트·이즈타로) 흐름 적용: 첫 화면 안내 → 카드 섞기 장면 → 결과 한눈에 보기.
     기존 동작은 건드리지 않고 화면 요소만 덧붙인다. */
  const $ = id => document.getElementById(id);
  const main = document.querySelector('.tarot-page');
  const intro = $('intro');
  if (!main || !intro) return;


  function voiceBtn(src,onStart,onEnd){
    const b=document.createElement('button'),a=new Audio();
    b.type='button';b.className='bm-voice';b.textContent='🔊 목소리 듣기';
    a.addEventListener('ended',onEnd);
    a.addEventListener('error',onEnd);
    b.addEventListener('click',e=>{
      e.stopPropagation();
      if(!a.paused){onEnd();return;}
      onStart();
      b.textContent='목소리 멈추기';
      if(!a.src)a.src=src;
      a.play().catch(onEnd);
    });
    return {button:b,stop:()=>a.pause()};
  }
  /* 첫 화면 안내는 메뉴 사이의 고정 HTML에 있습니다. */
  /* 2. 카드 섞기 장면 (카드를 고르기 직전에 한 번) */
  /* 고민·소원 적기(선택) → 카드 섞기. 이름·연락처 같은 개인정보는 받지 않는다. */
  function shuffleScene(skipAsk, count = 1) {
    if (document.querySelector('.bm-shuffle')) return;
    const o = document.createElement('div');
    o.className = 'bm-shuffle';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', '카드를 뽑기 전');
    document.body.appendChild(o);
    let voice,closed=false; const close = () => { if(closed)return;closed=true;voice?.stop();o.classList.add('bm-out'); setTimeout(() => o.remove(), 350); };
    const shuffle = () => {
      let cards = '';
      for (let i = 0; i < 9; i++) cards += '<i style="--i:' + i + '"></i>';
      o.innerHTML =
        '<div class="bm-fan" aria-hidden="true">' + cards + '</div>' +
        '<p class="bm-say"><span class="bm-guide-name">사주도사 타로</span>제가 카드를 섞을게요.<br>편안하게 숨을 한 번 내쉬고, 마음에 둔 일을 천천히 떠올려 보세요.</p>' +
        '<button type="button" class="bm-skip">카드 '+count+'장 고르기</button>';
      voice=voiceBtn('voice/shuffle-jiyoung.mp3',()=>{},()=>{
        voice.stop();
        voice.button.textContent='🔊 목소리 듣기';
      }); o.insertBefore(voice.button, o.querySelector('.bm-skip'));
      o.querySelector('.bm-skip').addEventListener('click', close);
      o.tabIndex=-1; o.style.outline='none'; o.focus({preventScroll:true});

    };
    o.style.cursor = 'default';
    if (skipAsk) { shuffle(); return; }
    /* 2026-12-24 우석님 지시: 고민이나 소원은 여기서 한 번만 적는다. 주제를 다시 고르게 하지 않는다. */
    const field = $('daily-personal-input')?.closest('.tarot-question');
    if (!field) { shuffle(); return; }
    o.innerHTML =
      '<p class="bm-say"><span class="bm-guide-name">1단계</span>마음에 담아 둔 이야기를 들려주세요.<br>그 마음으로 카드를 섞어 드릴게요.</p>' +
      '<button type="button" class="bm-skip">카드 섞기</button>';
    o.insertBefore(field, o.querySelector('.bm-skip'));
    o.querySelector('.bm-skip').addEventListener('click', () => {
      field.hidden = true; field.style.display = 'none'; $('chooser').prepend(field); shuffle();
    });
    field.hidden = false; field.style.display = '';
  }  function afterOpen() {
    setTimeout(() => {
      if (main.classList.contains('daily-design') && !$('chooser').hidden) shuffleScene();
    }, 0);
  }
  $('open-daily') && $('open-daily').addEventListener('click', afterOpen);
  $('daily-join-go') && $('daily-join-go').addEventListener('click', afterOpen);

  /* 3. 결과: 한눈에 보기 + 이렇게 읽은 이유 */
  const reading = $('reading');
  const nameEl = $('name');
  if (!reading || !nameEl) return;
  const glance = document.createElement('section');
  glance.className = 'bm-glance';
  glance.hidden = true;
  glance.setAttribute('aria-label', '한눈에 보기');
  const story = reading.querySelector('.daily-story');
  (story || reading).insertAdjacentElement(story ? 'beforebegin' : 'beforeend', glance);
  const why = document.createElement('details');
  why.className = 'bm-why';
  why.hidden = true;
  (story || reading).insertAdjacentElement(story ? 'afterend' : 'beforeend', why);

  function fill() {
    const name = (nameEl.textContent || '').trim();
    if (!name) { glance.hidden = true; why.hidden = true; return; }
    const key = ($('key').textContent || '').trim();
    const act = ($('daily-action').textContent || '').trim();
    glance.innerHTML =
      '<h3>한눈에 보기</h3>' + (ask() ? '<p><b>마음에 둔 일</b> ' + esc(ask()) + '</p>' : '') +
      '<p><b>오늘의 카드</b> ' + esc(name) + '</p>' +
      (key ? '<p><b>핵심 키워드</b> ' + esc(key) + '</p>' : '') +
      (act ? '<p><b>오늘 할 일</b> ' + esc(act) + '</p>' : '');
    why.innerHTML =
      '<summary>이렇게 읽은 이유</summary>' +
      '<p>뽑으신 카드는 ‘' + esc(name) + '’이에요. 이 카드가 가진 기본 뜻' + (key ? '(' + esc(key) + ')' : '') +
      '을 바탕으로, 카드 그림이 보여주는 것과 오늘 해볼 한 가지를 이어서 읽었어요.</p>' +
      '<p>카드는 앞날을 맞히는 도구가 아니라 마음을 돌아보게 하는 거울이에요. 큰 결정은 내 상황을 함께 살펴보고 정하세요.</p>';
    /* 소원을 적은 손님은 맨 위에서 답을 바로 보므로 요약을 되풀이하지 않는다 */
    glance.hidden = !!$('daily-personal-result'); why.hidden = false;
  }
  function ask() { return ($('daily-personal-input')?.value || '').replace(/\s+/g, ' ').trim().slice(0, 160); }
  function esc(s) { return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  new MutationObserver(fill).observe(nameEl, { childList: true, characterData: true, subtree: true });
  new MutationObserver(fill).observe($('daily-action'), { childList: true, characterData: true, subtree: true });
  fill();
  /* 4. 카드 고르기 단계 안내 (이즈타로식 단계 문구: 지금 할 행동을 한 문장으로) */
  const chooser = $('chooser');
  if (chooser) {
    const bar = document.createElement('p');
    bar.className = 'bm-stepbar';
    bar.innerHTML = '<b>2단계</b> 마음에 둔 일을 떠올리며, 끌리는 카드를 한 장 눌러 보세요.';
    chooser.insertAdjacentElement('beforebegin', bar);
  }
  /* 카드별 위치는 결과 본문에 표시하고, 하단은 이전/다음과 현재 장 번호만 남긴다. */
  /* 6. 결제 전 한 화면 요약 (닷·큐 일치 4번: 사용 포인트·잔액·남는 포인트·정기결제·취소 조건) */
  const detail = $('lum-detail'), order = $('lum-order');
  if (detail && order) {
    const box = document.createElement('table');
    box.className = 'bm-bill';
    box.setAttribute('aria-label', '결제 전 요약');
    (order.querySelector('.wallet-copy-divider') || detail).insertAdjacentElement('beforebegin', box);
    const num = (re, s) => { const m = s.match(re); return m ? m[1] : null; };
    const sum = () => {
      const s = detail.textContent || '';
      const cards = num(/카드 (\d)장/, s), cost = num(/자리별 풀이 \d개 · ([\d,]+원)/, s);
      if (!cards || !cost) { box.hidden = true; return; }
            const rows = [['풀이', '카드 ' + cards + '장 · 자리별 풀이 ' + cards + '개'], ['가격', cost]];
      rows.push(['정기결제', '아니에요']);
      box.innerHTML = rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>').join('');
      box.hidden = false;
    };
    new MutationObserver(sum).observe(detail, { childList: true, characterData: true, subtree: true });
    sum();
  }
  const tagNotes = () => Array.from(document.querySelectorAll('#lumina p,#lumina small,#lumina div,#lumina output')).forEach(e => {
    if (!e.children.length && /^(충전 기준:|첫 방문 혜택 \d+포인트를 받았어요)/.test((e.textContent || '').trim())) e.classList.add('bm-note');
  });
  tagNotes();
  const lum = lumina;
  if (lum) new MutationObserver(tagNotes).observe(lum, { childList: true, subtree: true, characterData: true });
  /* 7. 첫 화면에 풀이 종류를 펼쳐 보여 주기 (FateTown의 '풀이 고르기'처럼 무엇이 있는지 바로 보이게) */
  const nav = $('tarot-entry');
  if (nav) {
    const kinds = [['love', '사랑', '마음과 관계'], ['work', '직업', '일과 진로'], ['money', '금전', '지출과 여유'], ['business', '사업', '방향과 다음 시도'], ['health', '건강과 휴식', '몸과 마음의 돌봄'], ['relationship', '인간관계', '대화와 거리']];
    const menu = document.createElement('section');
    menu.className = 'bm-menu';
    menu.setAttribute('aria-label', '고민 선택');
    menu.innerHTML = '<h2>한 가지 고민을 선택하세요</h2>' +
      '<p class="bm-menu-sub">마음에 걸리는 주제를 누르면 바로 시작해요.</p><div class="bm-kinds">' +
      kinds.map(k => '<button type="button" data-k="' + k[0] + '"><b>' + k[1] + '</b><span>' + k[2] + '</span></button>').join('') + '</div>' +
      '<ul class="bm-price"><li><b>오늘의 운세 타로</b><span><em>10,000원</em> · 카드 한 장</span></li><li><b>3장 풀이</b><span><em>20,000원</em> · 자리별 풀이 3개</span></li><li><b>5장 스페셜</b><span><em>30,000원</em> · 자리별 풀이 5개</span></li></ul>' +
      '<a class="bm-saju" href="../index.html#teachers"><span class="bm-saju-ask">내 사주도 보고 싶다면</span><strong class="bm-saju-name">사주도사 (유료) →</strong></a>';
    nav.insertAdjacentElement('afterend', menu);
    menu.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      $('entry-topics').click();
      setTimeout(() => { const t = document.querySelector('[data-topic="' + b.dataset.k + '"]'); if (t) t.click(); }, 60);
    }));
  }
  /* 2026-12-24 우석님 지시: 타로는 지금 상황까지만, 마지막은 질문으로 끝내고 답은 사주도사로 잇는다. 이 안내가 결과의 맨 끝이다. */
  const SAJU = t => '../saju.html?teacher=' + t + '&plan=basic#sajuForm';
  const ASK = {
    daily: ['오늘의 이 흐름, 언제까지 이어질까요?', '../index.html#teachers'],
    love: ['이 마음, 언제쯤 움직일까요?', SAJU('wolha')],
    relationship: ['이 관계, 언제쯤 편안해질까요?', SAJU('wolha')],
    work: ['지금은 버틸 때일까요, 움직일 때일까요?', SAJU('cheongun')],
    business: ['다음 한 걸음, 언제가 좋을까요?', SAJU('cheongun')],
    money: ['돈의 흐름, 언제쯤 달라질까요?', SAJU('wolhyang')],
    health: ['내년엔 언제 쉬어 가면 좋을까요?', SAJU('cheonsu')]
  };
  const askStyle = document.createElement('style');
  askStyle.textContent = `html body .bm-ask{display:block;margin:26px 0 0;padding:28px 18px 22px;border:2px solid #d8b66a;border-radius:18px;background:linear-gradient(160deg,#3a1d5c,#1d1238);text-align:center;word-break:keep-all}
html body .bm-ask p{margin:0 0 10px!important;font-size:18px!important;line-height:1.7!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-align:center!important}
html body .bm-ask p.bm-ask-q{margin:20px 0!important;font-size:27px!important;font-weight:800!important;line-height:1.45!important;color:#ffd400!important;-webkit-text-fill-color:#ffd400!important}
html body .bm-ask.bm-ask a.bm-ask-go{display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;width:100%!important;min-height:62px!important;margin:18px 0 12px!important;padding:12px 14px!important;border:2px solid #d4a922!important;border-radius:14px!important;background:#ffd400!important;box-shadow:0 8px 18px rgba(0,0,0,.4)!important;text-decoration:none!important;font-size:20px!important;font-weight:800!important;line-height:1.35!important;color:#17120b!important;-webkit-text-fill-color:#17120b!important;text-shadow:none!important}
html body .bm-ask p.bm-ask-note{margin:0!important;font-size:14px!important}
html body #toSaju#toSaju{display:none!important}`;
  document.head.append(askStyle);
  function askBox() {
    const box = document.createElement('section');
    box.className = 'bm-ask';
    box.setAttribute('data-no-chunk', '');
    box.setAttribute('aria-label', '사주도사에서 답 찾기');
    box.innerHTML = '<p>카드는 지금 당신이 서 있는 자리를 보여주었습니다.</p><p>그런데 카드가 답하지 않은 질문이 하나 남았습니다.</p><p class="bm-ask-q"></p><p>그 답은 사주도사에서 확인해 보세요.</p>' +
      '<a class="bm-ask-go">사주도사에서 답&nbsp;찾기&nbsp;→</a><p class="bm-ask-note">결제 전에 미리보기를 하실 수 있어요. 결제는 곧 열립니다.</p>';
    const set = id => { const a = ASK[id] || ASK.daily; box.querySelector('.bm-ask-q').textContent = a[0]; box.querySelector('.bm-ask-go').href = a[1]; };
    set('daily');
    const go = box.querySelector('.bm-ask-go');
    [['background', '#ffd400'], ['color', '#17120b'], ['-webkit-text-fill-color', '#17120b'], ['text-shadow', 'none'], ['font-size', '19px'], ['filter', 'none'], ['white-space', 'normal']].forEach(p => go.style.setProperty(p[0], p[1], 'important'));
    return { box, set };
  }
  /* 8. 결과 다음 단계: 풀이를 본 뒤 어디로 갈지 (경쟁업체는 결과 아래에서 다른 풀이·재방문으로 이어 줌) */
  const resultSec = $('result');
  if (resultSec) {
    const nx = document.createElement('section');
    nx.className = 'bm-next';
    nx.setAttribute('aria-label', '다음 단계');
    nx.innerHTML = '<h3>다음에는 무엇을 볼까요</h3>' +
      '<a href="index.html" class="bm-n1"><b>다른 타로 풀이 보기</b><span>사랑·직업·금전 등 3장·5장 풀이</span></a>' +
      '<button type="button" class="bm-n3"><b>카드 도감 보기</b><span>78장의 뜻을 하나씩</span></button>';
    resultSec.append(nx, askBox().box);
    nx.querySelector('.bm-n3').addEventListener('click', () => { const g = document.querySelector('[data-open-guide]'); if (g) g.click(); });
    const sync = () => { nx.hidden = nx.nextElementSibling.hidden = !(main.classList.contains('result-view')); };
    new MutationObserver(sync).observe(main, { attributes: true, attributeFilter: ['class'] });
    sync();
  }
  /* 9. 유료 3장·5장: 카드 고르기 직전 섞기 장면 + 결과 다음 단계 (주제는 이미 골랐으므로 질문 단계는 건너뜀) */
  const lumEl = $('lumina');
  if (lumEl) {
    let intro, narration;
    new MutationObserver(() => {
      const pk = $('lum-pick');
      if (intro && (!intro.isConnected || pk?.hidden || lumEl.hidden)) {
        narration.stop(); intro.remove(); intro = null;
      }
      if (!pk || pk.hidden || lumEl.hidden || intro || !pk.querySelector('.lum-pick-grid')) return;
      intro = document.createElement('div');
      intro.className='pick-intro';
      intro.setAttribute('data-no-chunk','');
      intro.innerHTML='<div class="bm-fan" aria-hidden="true">'+Array.from({length:9},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div><p>제가 카드를 섞을게요.</p>';
      const voice=voiceBtn('voice/shuffle-jiyoung.mp3',()=>{},()=>{
        voice.stop(); voice.button.textContent='🔊 목소리 듣기';
      });
      narration=voice;
      intro.append(voice.button);
      pk.prepend(intro);
      requestAnimationFrame(()=>{if(pk.isConnected&&!pk.hidden)pk.scrollIntoView({block:'start',behavior:'instant'})});
    }).observe(lumEl, {childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
    const out = $('lum-outcome');
    if (out) {
      const nx = document.createElement('section');
      nx.className = 'bm-next';
      nx.setAttribute('aria-label', '다음 단계');
      nx.innerHTML = '<h3>다음에는 무엇을 볼까요</h3>' +
        '<a href="index.html" class="bm-n1"><b>다른 타로 풀이 보기</b><span>사랑·직업·금전·사업·건강·인간관계</span></a>' +
        '<button type="button" class="bm-n3"><b>카드 도감 보기</b><span>78장의 뜻을 하나씩</span></button>';
      const ask = askBox();
      out.append(nx, ask.box);
      window.addEventListener('tarot-reading-shown', e => ask.set(e.detail));
      nx.querySelector('.bm-n3').addEventListener('click', () => { const g = document.querySelector('[data-open-guide]'); if (g) g.click(); });
    }
  }
})();

/* bm-pale-white: 노랑은 진노랑(#FFD400) 아니면 흰색. 연한 노랑·크림 글자는 전부 흰색으로 */
(function(){
  var YEL=[255,212,0],pending=false;
  function pale(c){var m=c&&c.match(/[\d.]+/g);if(!m)return false;var r=+m[0],g=+m[1],b=+m[2],a=m.length>3?+m[3]:1;if(a===0)return false;
    if(r===YEL[0]&&g===YEL[1]&&b===YEL[2])return false;
    if(r===255&&g===255&&b===255)return false;
    return r>=215&&g>=185&&b>=110;}
  function run(){pending=false;
    var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,seen=new Set();
    while((n=w.nextNode())){var e=n.parentElement;if(!e||seen.has(e)||!n.textContent.trim())continue;seen.add(e);
      if(e.closest('svg,script,style,#lum-pick-go,#lum-primary,#checkout-approve,#credit-success-read,.bm-track,.lum-pick-card em,#lum-card-pager button'))continue;
      var cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;
      if(pale(cs.color)||pale(cs.webkitTextFillColor)||/^\s*포인트 충전 100포인트/.test(n.textContent)){e.style.setProperty('color','#fff','important');e.style.setProperty('-webkit-text-fill-color','#fff','important');}}
  }
  function sched(){if(pending)return;pending=true;setTimeout(run,120);}
  new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});
  document.addEventListener('click',sched,true);window.addEventListener('load',sched);sched();
})();
/* bm-stars: 액자 바깥은 밤하늘. 별 모양이 아닌 작고 동그란 점들이 빽빽이 박혀 깜빡깜빡 */
(function(){
 if(document.getElementById('bm-stars'))return;
 const box=document.createElement('div'), canvas=document.createElement('canvas');
 box.id='bm-stars';box.setAttribute('aria-hidden','true');
 box.append(canvas);document.body.prepend(box);
 const ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const stars=Array.from({length:900},()=>{
   const size=Math.random()**2;
   return {x:Math.random(),y:Math.random(),r:.55+size*1.22,
     speed:10+size*16+Math.random()*5,phase:Math.random()*Math.PI*2,rate:1.1+Math.random()*1.6};
 });
 let w,h,frame,last=0,time=0;
 function resize(){
   w=box.clientWidth;h=box.clientHeight;
   const d=Math.min(2,devicePixelRatio||1);
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
   ctx.setTransform(d,0,0,d,0,0);
   paint(0);
 }
 function paint(dt){
   time+=dt;ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';
   for(const p of stars){
     p.x=(p.x+dt*p.speed/(w+4))%1;
     ctx.globalAlpha=.65+.35*Math.sin(p.phase+time*p.rate);
     ctx.beginPath();ctx.arc(p.x*(w+4)-2,p.y*h,p.r,0,Math.PI*2);ctx.fill();
   }
 }
 function tick(now){
   if(!last||now-last>=30){paint(last?Math.min(.08,(now-last)/1000):0);last=now}
   frame=requestAnimationFrame(tick);
 }
 function run(){
   cancelAnimationFrame(frame);last=0;
   if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
 }
 resize();run();
 new ResizeObserver(resize).observe(box);
 document.addEventListener('visibilitychange',run);
 reduced.addEventListener('change',run);
 function clear(){['body','body>.tarot-shell'].forEach(function(q){var e=document.querySelector(q);if(e)e.style.setProperty('background-color','transparent','important')})}
 clear();window.addEventListener('load',clear);
})();
/* bm-emb: 글 덩어리 사이는 가로선 대신 방패·문장 마크로 가른다 */
(function(){
 function mk(n){var d=document.createElement('div');d.className='bm-emb bm-emb'+n;d.setAttribute('aria-hidden','true');return d}
 function run(){var menu=document.querySelector('.bm-menu');if(menu&&!menu.dataset.emb){menu.dataset.emb='1';
   menu.insertAdjacentElement('beforebegin',mk(1));
   var k=menu.querySelector('.bm-kinds'),pr=menu.querySelector('.bm-price'),sj=menu.querySelector('.bm-saju');
   if(k&&pr)pr.insertAdjacentElement('beforebegin',mk(2));if(sj)sj.insertAdjacentElement('beforebegin',mk(3));}
  var nx=document.querySelector('.bm-next');if(nx&&!nx.dataset.emb){nx.dataset.emb='1';nx.insertAdjacentElement('beforebegin',mk(1));}}
 window.addEventListener('load',function(){run();setTimeout(run,500)});document.addEventListener('DOMContentLoaded',run);new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});})();



