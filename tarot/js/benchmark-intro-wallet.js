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
      rows.push(['결제 방식', '1회 결제']);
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
  /* 2026-12-26 다트: 첫 화면의 세 상품으로 선택을 통일. 고민은 상품 선택 후 고릅니다. */
  /* 2026-12-25 우석님 직접 지시: 오늘의 타로와 모든 다장 풀이의 공통 마무리. 도사는 고객이 선택한다. */
  const SAJU_CLOSING = '오늘 카드가 보여 준 건 지금 내 앞에 놓인 흐름이에요. 그런데 이 흐름이 왜 나에게 왔는지, 언제 풀리는지는 카드 한 장으로는 다 보이지 않아요. 그 비밀은 사주 안에 있습니다.';
  const askStyle = document.createElement('style');
  askStyle.textContent = `html body .bm-ask.bm-ask{display:block;box-sizing:border-box;width:100%;margin:18px 0 30px;padding:22px 16px 28px;border:1px solid #d8b66a;border-radius:18px;background:#fffbf0;text-align:center;word-break:keep-all}
html body .bm-ask.bm-ask h3{margin:0!important;font-family:"Noto Serif KR",Batang,serif!important;font-size:clamp(25px,6.4vw,34px)!important;font-weight:900!important;line-height:1.35!important;color:#862626!important;-webkit-text-fill-color:#862626!important;text-shadow:none!important;text-align:center!important}
/* 2026-12-28 13:01 다트: 움직이는 오등신 시키, 동작 줄이기 설정만 정지 이미지. */
html body .bm-ask.bm-ask .bm-ask-bubble{position:relative;box-sizing:border-box;width:min(100%,640px);margin:20px auto 22px!important;padding:18px clamp(14px,4vw,28px)!important;border:2px solid #ad8334!important;border-radius:28px!important;background:#fff7dc!important;font-family:"Tarot Greeting Serif","Noto Serif KR","본명조",Batang,serif!important;font-size:clamp(17px,4.5vw,22px)!important;font-weight:800!important;line-height:1.7!important;color:#302a24!important;-webkit-text-fill-color:#302a24!important;text-shadow:none!important;text-align:center!important;word-break:keep-all;overflow-wrap:break-word}
html body .bm-ask.bm-ask .bm-ask-bubble::after{content:""!important;position:absolute;display:block!important;left:50%;top:100%;width:24px;height:18px;margin-left:-12px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='18' viewBox='0 0 24 18'%3E%3Cpath d='M1 0L12 16L23 0' fill='%23fff7dc' stroke='%23ad8334' stroke-width='2'/%3E%3C/svg%3E") no-repeat;pointer-events:none}
html body .bm-ask.bm-ask img.bm-ask-siki{display:block!important;box-sizing:border-box!important;width:55%!important;max-width:360px!important;height:auto!important;object-fit:contain!important;margin:6px auto 30px!important;border:0!important;border-radius:15px!important;background:transparent!important;box-shadow:none!important}
@media(max-width:480px){html body .bm-ask.bm-ask img.bm-ask-siki{width:72%!important;max-width:260px!important}html body .bm-ask.bm-ask .bm-ask-bubble{padding:16px 12px!important}}
html body .bm-ask.bm-ask a.bm-ask-go{display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;width:100%!important;min-height:clamp(78px,12vw,94px)!important;margin:0!important;padding:18px 12px!important;border:2px solid #d4a922!important;border-radius:999px!important;background:linear-gradient(180deg,#fff2a2 0%,#ffe05b 37%,#ffd400 52%,#e6ad00 100%)!important;box-shadow:0 8px 18px rgba(0,0,0,.4)!important;text-decoration:none!important;font-size:clamp(23px,6vw,29px)!important;font-weight:900!important;line-height:1.35!important;color:#17120b!important;-webkit-text-fill-color:#17120b!important;text-shadow:none!important}
/* Result priority: saju is the only large jewel button. Keep secondary options tappable but visually quiet. */
html body :is(#result,#lum-outcome) .bm-next.bm-next{width:min(100%,380px)!important;margin:12px auto 18px!important;padding:10px 12px!important;gap:8px!important;grid-template-rows:auto!important;grid-auto-rows:auto!important}
html body :is(#result,#lum-outcome) .bm-next.bm-next h3{font-size:17px!important;text-align:center!important}
html body :is(#result,#lum-outcome) .bm-next.bm-next :is(.bm-n1,.bm-n3):not(#z#z#z#z#z#z){display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:center!important;gap:1px!important;width:100%!important;min-height:48px!important;height:auto!important;max-height:none!important;padding:6px 10px!important;border:1px solid #987caf!important;border-radius:9px!important;background:#30213d!important;box-shadow:none!important;transform:none!important;white-space:normal!important;text-align:center!important}
html body :is(#result,#lum-outcome) .bm-next.bm-next :is(.bm-n1,.bm-n3):not(#z#z#z#z#z#z)::before{content:none!important;display:none!important}
html body :is(#result,#lum-outcome) .bm-next.bm-next :is(.bm-n1,.bm-n3):not(#z#z#z#z#z#z) b{font-size:16px!important;font-weight:700!important;color:#fff!important;-webkit-text-fill-color:#fff!important;text-shadow:none!important;line-height:1.3!important}
html body :is(#result,#lum-outcome) .bm-next.bm-next :is(.bm-n1,.bm-n3):not(#z#z#z#z#z#z) span{font-size:13px!important;font-weight:400!important;color:#e6d9ef!important;-webkit-text-fill-color:#e6d9ef!important;text-shadow:none!important;line-height:1.25!important}
html body :is(#result,#lum-outcome) .bm-next.bm-next :is(.bm-n1,.bm-n3):not(#z#z#z#z#z#z):focus-visible{outline:2px solid #ffe49c!important;outline-offset:3px}
html body .bm-ask.bm-ask a.bm-ask-go:focus-visible{outline:3px solid #6d4b00!important;outline-offset:4px}
html body .bm-ask[hidden]{display:none!important}
html body #toSaju#toSaju{display:none!important}`;
  document.head.append(askStyle);
  function askBox() {
    const box = document.createElement('section');
    box.className = 'bm-ask';
    box.setAttribute('data-no-chunk', '');
    box.setAttribute('aria-label', '내 사주로 이어서 보기');
    box.innerHTML = '<h3>카드가 말하지 못한 한 가지</h3><p class="bm-ask-bubble"></p><picture><source media="(prefers-reduced-motion: no-preference)" srcset="../assets/siki/siki-tall-move.webp?v=20261227" width="340" height="590"><img class="bm-ask-siki" src="../assets/siki/siki-3d-ending-clean.png" alt="시키" width="864" height="1152" loading="lazy" decoding="async"></picture><a class="bm-ask-go" href="../index.html#teachers">내 사주로 이어서 보기</a>';
    box.querySelector('p').textContent = SAJU_CLOSING;
    const go = box.querySelector('.bm-ask-go');
    [['background','linear-gradient(180deg,#fff2a2 0%,#ffe05b 37%,#ffd400 52%,#e6ad00 100%)'], ['color', '#17120b'], ['-webkit-text-fill-color', '#17120b'], ['text-shadow', 'none'], ['font-size', 'clamp(23px,6vw,29px)'], ['font-weight','900'], ['min-height','clamp(78px,12vw,94px)'], ['padding','18px 12px'], ['border-radius','999px'], ['margin','0'], ['filter', 'none'], ['white-space', 'normal']].forEach(p => go.style.setProperty(p[0], p[1], 'important'));
    return { box };
  }
  /* 2026-12-28 12:13 KST 다트: 모든 본문 이후 맨 마지막 안내. 늦게 만들어지는 결과 영역도 처리. */
  function keepEndingLast(host, ending) {
    const place = () => { if (host.lastElementChild !== ending) host.append(ending); };
    place();
    new MutationObserver(place).observe(host, {childList:true});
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
    const ask = askBox().box;
    resultSec.append(nx);
    keepEndingLast(resultSec, ask);
    nx.querySelector('.bm-n3').addEventListener('click', () => { const g = document.querySelector('[data-open-guide]'); if (g) g.click(); });
    const sync = () => { nx.hidden = ask.hidden = !(main.classList.contains('result-view')); };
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
      out.append(nx);
      keepEndingLast(out, ask.box);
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



