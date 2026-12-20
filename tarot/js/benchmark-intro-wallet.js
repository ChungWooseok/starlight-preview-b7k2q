(function(){
  var h=document.getElementById('starlight-title'); if(!h||h.querySelector('.bm-gold3d'))return;
  var NS='http://www.w3.org/2000/svg',s=document.createElementNS(NS,'svg');
  s.setAttribute('class','bm-gold3d');s.setAttribute('viewBox','0 0 440 96');s.setAttribute('aria-hidden','true');s.setAttribute('shape-rendering','geometricPrecision');s.setAttribute('text-rendering','geometricPrecision');
  var A='x="220" y="66" text-anchor="middle" font-family="StarlightTitle,\'Noto Serif KR\',Batang,serif" font-weight="900" font-size="62" letter-spacing="9"';
  var T='<text '+A+'>별빛 타로</text>';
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
  /* 1. 첫 화면: 안내인 인사 + 3단계 + 믿음 한 줄 */
  const hello = document.createElement('section');
  hello.className = 'bm-hello';
  hello.setAttribute('aria-label', '이용 안내');
  hello.innerHTML =
    '<div class="bm-guide"><span class="bm-guide-name">별빛타로</span>' +
    '<p class="bm-bubble" data-no-chunk><span>“어서 오세요.</span> <span>마음에 둔 일 하나만 떠올려 보세요.</span> <span>카드는 제가 섞어 드릴게요.”</span></p></div>' +
    '<ol class="bm-steps" aria-label="진행 순서">' +
    '<li><b>1</b><span>마음에 둔 일 떠올리기</span></li>' +
    '<li><b>2</b><span>카드 한 장 고르기</span></li>' +
    '<li><b>3</b><span>풀이와 오늘 할 일 보기</span></li></ol>' +
    '<p class="bm-trust">시험판 · 실제 결제나 청구 없음 · 이름과 연락처는 받지 않아요</p>';
  const route = $('starlight-route');
  (route || intro).insertAdjacentElement(route ? 'beforebegin' : 'afterend', hello);

  /* 2. 카드 섞기 장면 (카드를 고르기 직전에 한 번) */
  /* 질문 고르기(선택) → 카드 섞기: 닷이 제안한 '시작 전 질문 예시' 흐름. 이름·연락처 같은 개인정보는 받지 않는다. */
  const ASKS = ['사랑·관계', '일·진로', '돈·지출', '건강·휴식', '그냥 오늘의 흐름'];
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
        '<p class="bm-say"><span class="bm-guide-name">별빛타로</span>제가 카드를 섞을게요.<br>편안하게 숨을 한 번 내쉬고, 마음에 둔 일을 천천히 떠올려 보세요.</p>' +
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
    o.innerHTML =
      '<p class="bm-say"><span class="bm-guide-name">1단계</span>오늘은 어떤 일이 마음에 걸리세요?<br>하나만 고르시면 그 마음으로 카드를 섞어 드려요.</p>' +
      '<div class="bm-asks">' + ASKS.map(a => '<button type="button" data-a="' + a + '">' + a + '</button>').join('') + '</div>' +
      '<button type="button" class="bm-skip bm-ask-skip">건너뛰고 섞기</button>';
    const pick = a => { try { sessionStorage.setItem('bm-ask', a || ''); } catch (e) {} shuffle(); };
    o.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => pick(b.dataset.a)));
    o.querySelector('.bm-ask-skip').addEventListener('click', () => pick(''));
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
    glance.hidden = false; why.hidden = false;
  }
  function ask() { try { return sessionStorage.getItem('bm-ask') || ''; } catch (e) { return ''; } }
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
  /* 5. 유료 풀이: 카드 위치 이름표 (FateTown의 과거·현재·미래 표시처럼 지금 읽는 자리를 한눈에) */
  const pager = $('lum-card-pager'), spread = $('lum-spread'), pageEl = $('lum-card-page');
  if (pager && spread && pageEl) {
    const track = document.createElement('ol');
    track.className = 'bm-track';
    track.setAttribute('aria-label', '카드 자리');
    pager.insertAdjacentElement('beforebegin', track);
    const render = () => {
      const arts = Array.from(spread.children);
      const cur = Math.max(0, (parseInt(pageEl.textContent, 10) || 1) - 1);
      if (arts.length < 2) { track.hidden = true; return; }
      track.hidden = false;
      if (track.children.length !== arts.length) {
        track.replaceChildren();
        arts.forEach(a => {
          const label = ((a.querySelector('b') || {}).textContent || '').replace(/^\d+\s*·\s*/, '');
          const name = ((a.querySelector('strong') || {}).textContent || '');
          const li = document.createElement('li');
          li.innerHTML = '<span>' + esc(label) + '</span><em>' + esc(name) + '</em>';
          track.appendChild(li);
        });
      }
      Array.from(track.children).forEach((li, i) => li.classList.toggle('on', i === cur));
    };
    new MutationObserver(render).observe(pageEl, { childList: true, characterData: true, subtree: true });
    new MutationObserver(render).observe(spread, { childList: true });
    render();
  }
  /* 6. 결제 전 한 화면 요약 (닷·큐 일치 4번: 사용 별빛·잔액·남는 별빛·정기결제·취소 조건) */
  const detail = $('lum-detail'), order = $('lum-order');
  if (detail && order) {
    const box = document.createElement('table');
    box.className = 'bm-bill';
    box.setAttribute('aria-label', '결제 전 요약');
    (order.querySelector('.wallet-copy-divider') || detail).insertAdjacentElement('beforebegin', box);
    const num = (re, s) => { const m = s.match(re); return m ? m[1] : null; };
    const sum = () => {
      const s = detail.textContent || '';
      const cards = num(/카드 (\d)장/, s), cost = num(/자리별 풀이 \d개 · (\d+)별빛/, s);
      if (!cards || !cost) { box.hidden = true; return; }
      const bal = num(/내 잔액 (\d+)별빛/, s);
      const rest = num(/(\d+)별빛이 남아요/, s);
      const rows = [['풀이', '카드 ' + cards + '장 · 자리별 풀이 ' + cards + '개'], ['사용 별빛', cost + '별빛']];
      if (bal) rows.push(['내 잔액', bal + '별빛']);
      if (rest) rows.push(['풀이 뒤 남는 별빛', rest + '별빛']);
      rows.push(['정기결제', '아니에요']);
      rows.push(['실제 청구·환불', '시험판이라 없어요']);
      if (/버튼을 눌러야 차감/.test(s)) rows.push(['차감 시점', '버튼을 누를 때만']);
      box.innerHTML = rows.map(r => '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>').join('');
      box.hidden = false;
    };
    new MutationObserver(sum).observe(detail, { childList: true, characterData: true, subtree: true });
    sum();
  }
  const tagNotes = () => Array.from(document.querySelectorAll('#lumina p,#lumina small,#lumina div,#lumina output')).forEach(e => {
    if (!e.children.length && /^(검토용입니다|가입 혜택 \d+별빛을 받았어요|실제 카카오 가입은)/.test((e.textContent || '').trim())) e.classList.add('bm-note');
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
    menu.setAttribute('aria-label', '풀이 종류');
    menu.innerHTML = '<h2>어떤 풀이가 있나요</h2>' +
      '<p class="bm-menu-sub">마음에 걸리는 주제를 누르면 바로 시작해요.</p><div class="bm-kinds">' +
      kinds.map(k => '<button type="button" data-k="' + k[0] + '"><b>' + k[1] + '</b><span>' + k[2] + '</span></button>').join('') + '</div>' +
      '<ul class="bm-price"><li><b>3장 풀이</b><span><em>150별빛</em> · 자리별 풀이 3개</span></li><li><b>5장 스페셜</b><span><em>250별빛</em> · 자리별 풀이 5개</span></li><li><b>오늘의 타로</b><span><em>무료 한 장</em> · 다시 뽑기 가능</span></li></ul>' +
      '<a class="bm-saju" href="../index.html"><span class="bm-saju-ask">내 사주도 보고 싶다면</span><strong class="bm-saju-name">사주도사 →</strong></a>';
    nav.insertAdjacentElement('afterend', menu);
    menu.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      $('entry-topics').click();
      setTimeout(() => { const t = document.querySelector('[data-topic="' + b.dataset.k + '"]'); if (t) t.click(); }, 60);
    }));
  }
  /* 8. 결과 다음 단계: 풀이를 본 뒤 어디로 갈지 (경쟁업체는 결과 아래에서 다른 풀이·재방문으로 이어 줌) */
  const resultSec = $('result');
  if (resultSec) {
    const nx = document.createElement('section');
    nx.className = 'bm-next';
    nx.setAttribute('aria-label', '다음 단계');
    nx.innerHTML = '<h3>다음에는 무엇을 볼까요</h3>' +
      '<a href="index.html" class="bm-n1"><b>다른 풀이 보기</b><span>사랑·직업·금전 등 3장·5장 풀이</span></a>' +
      '<a href="../saju.html?from=tarot" class="bm-n2"><b>내 사주 보기</b><span>사주도사가 태어난 날로 풀어 줘요</span></a>' +
      '<button type="button" class="bm-n3"><b>카드 도감 보기</b><span>78장의 뜻을 하나씩</span></button>';
    resultSec.appendChild(nx);
    nx.querySelector('.bm-n3').addEventListener('click', () => { const g = document.querySelector('[data-open-guide]'); if (g) g.click(); });
    const sync = () => { nx.hidden = !(main.classList.contains('result-view')); };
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
        '<a href="index.html" class="bm-n1"><b>다른 주제로 풀이 보기</b><span>사랑·직업·금전·사업·건강·인간관계</span></a>' +
        '<a href="../saju.html?from=tarot" class="bm-n2"><b>내 사주 보기</b><span>사주도사가 태어난 날로 풀어 줘요</span></a>' +
        '<button type="button" class="bm-n3"><b>카드 도감 보기</b><span>78장의 뜻을 하나씩</span></button>';
      out.appendChild(nx);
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
      if(pale(cs.color)||pale(cs.webkitTextFillColor)||/^\s*시험판/.test(n.textContent)){e.style.setProperty('color','#fff','important');e.style.setProperty('-webkit-text-fill-color','#fff','important');}}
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



