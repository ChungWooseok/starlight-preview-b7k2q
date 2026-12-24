(() => {
  'use strict';
  /* 사주 화면 벤치마킹 흐름: 월향 할매 인사 → (신청) 순서·믿음 한 줄 → (결과) 한눈에 보기·이렇게 읽은 이유 */
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));


  function voiceButton(page){
    const button=document.createElement('button');
    button.type='button';button.className='bs-voice';
    const audio=new Audio('../voice/moon-'+page+'-107.mp3');
    audio.preload='none';
    let active=false,request=0;
    function state(on){
      active=on;
      button.setAttribute('aria-pressed',String(on));
      button.textContent=on?'■ 목소리 멈추기':'🔊 목소리 듣기';
    }
    function stop(){
      request++;audio.pause();audio.currentTime=0;state(false);
    }
    state(false);
    button.addEventListener('click',()=>{
      if(active){stop();return}
      const id=++request;state(true);
      audio.play().catch(()=>{
        if(request!==id)return;
        state(false);button.textContent='목소리 다시 듣기';
      });
    });
    audio.addEventListener('ended',()=>state(false));
    window.addEventListener('pagehide',stop);
    return button;
  }
  /* 신청 화면 */
  const hd = document.querySelector('.page-hd');
  if ($('stepper') && hd) {
    const hello = document.createElement('section');
    hello.className = 'bs-hello';
    hello.setAttribute('aria-label', '이용 안내');
    hello.innerHTML =
      '<span class="bs-name">월향 할매</span>' +
      '<p class="bs-bubble"><span class="bs-all" data-no-chunk>“어서 오게. 태어난 날만 알려 주면 이 할미가 사주를 세워서 차근차근 풀어 주마. 태어난 시간을 몰라도 괜찮아.”</span></p>' +
      '<ol class="bs-steps"><li><b>1</b><span>태어난 날 넣기</span></li><li><b>2</b><span>사주 세우기</span></li><li><b>3</b><span>풀이와 할 일 보기</span></li></ol>' +
      '<p class="bs-trust bs-privacy-note" data-no-chunk>생년월일은 이 기기 안에서만 계산하고 밖으로 보내지 않아요. 시험판이라 실제 결제나 청구는 없어요.</p>';
    const vb=voiceButton('apply');
    hello.querySelector('.bs-bubble').insertAdjacentElement('afterend', vb);
    hd.insertAdjacentElement('afterend', hello);
  }

  /* 결과 화면 */
  const rp = ['rpChar', 'rpYearNow', 'rpMoney', 'rpWork', 'rpLove', 'rpHealth'];
  const labels = { rpChar: '타고난 바탕', rpYearNow: '올해 흐름', rpMoney: '재물', rpWork: '일', rpLove: '사람과 사랑', rpHealth: '몸과 마음' };
  if ($('rpChar')) {
    const glance = document.createElement('section');
    glance.className = 'bs-glance';
    glance.hidden = true;
    glance.setAttribute('aria-label', '한눈에 보기');
    const why = document.createElement('details');
    why.className = 'bs-why';
    why.hidden = true;
    const anchor = $('topSummary') || ($('rpChar').closest('.fbox'));
    if (!anchor) return;
    if ($('topSummary')) { anchor.insertAdjacentElement('afterend', why); anchor.insertAdjacentElement('afterend', glance); }
    else { anchor.insertAdjacentElement('beforebegin', glance); anchor.insertAdjacentElement('beforebegin', why); }

    const firstSentence = id => {
      const box = $(id);
      if (!box) return '';
      const p = Array.from(box.querySelectorAll('p.rp-p')).find(e => (e.textContent || '').trim().length > 8);
      if (!p) return '';
      const t = p.textContent.trim();
      const m = t.match(/^[^.!?。]+(\([^)]*\))?[^.!?。]*[.!?。]/);
      return (m ? m[0] : t.slice(0, 60)).trim();
    };
    const fill = () => {
      const rows = rp.map(id => [labels[id], firstSentence(id)]).filter(r => r[1]);
      if (rows.length < 3) { glance.hidden = true; why.hidden = true; return; }
      glance.innerHTML = '<span class="bs-name">월향 할매</span><h3>먼저 짚어 주는 한눈에 보기</h3><ul>' +
        rows.map(r => '<li><b>' + esc(r[0]) + '</b> ' + esc(r[1]) + '</li>').join('') + '</ul>';
      why.innerHTML = '<summary>이렇게 읽은 이유</summary>' +
        '<p>태어난 날로 네 기둥을 세우고, 나를 나타내는 글자의 기운과 다섯 기운의 개수, 올해와 내년의 흐름이 나와 어떤 사이인지를 바탕으로 읽었어요.</p>' +
        '<p>사주는 앞날을 못 박는 것이 아니라 결을 살피는 참고 글이에요. 건강은 아프면 병원에, 돈과 큰 결정은 전문가와 상의하세요.</p>';
      glance.hidden = false; why.hidden = false;
    };
    let t = null;
    const later = () => { clearTimeout(t); t = setTimeout(fill, 150); };
    rp.forEach(id => { if ($(id)) new MutationObserver(later).observe($(id), { childList: true, subtree: true }); });
    fill();
  }
  /* 사주 첫 화면: 월향 할매 인사 + 결과지에 들어 있는 것 미리 보기 */
  const hero = document.querySelector('.hero');
  const pick = $('pick');
  if (hero && pick) {
    const hi = document.createElement('section');
    hi.className = 'bs-hello bs-wide';
    hi.setAttribute('aria-label', '월향 할매 인사');
    hi.innerHTML = '<span class="bs-name">월향 할매</span>' +
      '<p class="bs-bubble"><span class="bs-all" data-no-chunk>“어서 오게. 마음에 걸리는 고민 하나만 고르게. 태어난 날로 사주를 세워서, 그 고민부터 짚어 주마.”</span></p>';
    hi.appendChild(voiceButton('home'));
    hero.insertAdjacentElement('afterend', hi);

    const items = [
      ['사주 명식표', '네 기둥과 다섯 기운(오행) 분포를 한눈에'],
      ['타고난 바탕', '성격과 재능을 글자 하나하나까지'],
      ['올해 흐름', '올해와 내년의 세운, 좋은 때와 조심할 때'],
      ['10년 큰 흐름', '대운이 바뀌는 시기와 지금의 자리'],
      ['달마다의 결', '1월부터 12월까지 핵심과 조심할 점'],
      ['고민별 풀이', '재물·일·사랑·건강·소망·사업·이동까지, 근거와 할 일 함께']
    ];
    const pre = document.createElement('section');
    pre.className = 'bs-hello bs-wide bs-pre';
    pre.setAttribute('aria-label', '결과지에 들어 있는 것');
    pre.innerHTML = '<h2>결과지에는 이런 게 들어 있어요</h2><ul>' +
      items.map(i => '<li><b>' + esc(i[0]) + '</b><span>' + esc(i[1]) + '</span></li>').join('') + '</ul>' +
      '<p class="bs-trust">풀이마다 내 사주의 근거 한 줄과 오늘부터 해 볼 일 한 줄이 함께 나와요. 건강은 참고 글이고, 돈과 큰 결정은 전문가와 상의하세요.</p>';
    const sm = [['시주','모름','',''],['일주 (나)','을','묘','일간 · 비견'],['월주','경','인','정관 · 겁재'],['년주','신','미','편관 · 편재']];
    const smp = '<div class="bs-sample" aria-label="명식표 예시"><p class="bs-sample-t">이렇게 한눈에 보여요 <small>(예시 · 1991년 2월 14일)</small></p><div class="bs-sample-g">' +
      sm.map(c => c[1] === '모름' ? '<div class="bs-sc"><i>' + c[0] + '</i><b>모름</b></div>' : '<div class="bs-sc"><i>' + c[0] + '</i><b>' + c[1] + '</b><b>' + c[2] + '</b><em>' + c[3] + '</em></div>').join('') +
      '</div><div class="bs-sample-c"><span class="w">나무 3</span><span class="f">불 0</span><span class="e">흙 1</span><span class="m">쇠 2</span><span class="a">물 0</span></div></div>';
    pre.insertAdjacentHTML('beforeend', smp + '<p class="bs-trust bs-pay-note">결제 전에 금액과 풀이 범위를 먼저 보여 드려요. 지금은 시험 결제라 실제로 돈이 나가지 않아요.</p>');
    pick.insertAdjacentElement('afterend', pre);
  }
  /* 사주 결과 다음 단계 */
  const body = $('body');
  if (body && $('rpChar')) {
    const nx = document.createElement('section');
    nx.className = 'bs-hello bs-next bs-wide';
    nx.setAttribute('aria-label', '다음 단계');
    nx.innerHTML = '<span class="bs-name">월향 할매</span><h3>다음에는 무엇을 볼 텐가</h3>' +
      '<a href="apply.html?v=35&bench=1&from=saju"><b>다른 고민으로 다시 풀기</b><span>재물·일·사랑·건강 중 다른 고민 하나를 골라 보게</span></a>' +
      '<a href="../index.html" class="bs-n2"><b>타로로도 보기</b><span>사주도사 타로에서 오늘의 카드 한 장 · 10,000원</span></a>' +
      '<a href="index.html"><b>사주보살 처음으로</b><span>고민 6칸과 이용 안내</span></a>';
    body.insertAdjacentElement('afterend', nx);
  }
  /* 운세캐스트식: 첫 화면에서 바로 생년월일 넣고 시작. 값은 주소창에 싣지 않고 이 탭의 임시 저장소로만 신청 화면에 넘긴다. */
  const QK = 'bs-quick';
  const hello2 = document.querySelector('.bs-hello.bs-wide:not(.bs-pre)');
  if (hello2 && $('pick')) {
    const q = document.createElement('form');
    q.className = 'bs-quick';
    q.setAttribute('aria-label', '바로 시작');
    q.noValidate = true;
    q.innerHTML = '<p class="bs-q-t bs-bubble"><span class="bs-all" data-no-chunk>“태어난 날부터 알려 주게.”</span></p>' +
      '<div class="bs-q-row"><label><input id="qy" inputmode="numeric" maxlength="4" placeholder="1965" aria-label="태어난 해"><span>년</span></label>' +
      '<label><input id="qm" inputmode="numeric" maxlength="2" placeholder="10" aria-label="태어난 달"><span>월</span></label>' +
      '<label><input id="qd" inputmode="numeric" maxlength="2" placeholder="13" aria-label="태어난 날"><span>일</span></label></div>' +
      '<div class="bs-q-sex" role="radiogroup" aria-label="성별"><label><input type="radio" name="qs" value="남성" checked><span>남</span></label><label><input type="radio" name="qs" value="여성"><span>여</span></label><label><input type="radio" name="qs" value="선택 안 함"><span>선택 안 함</span></label></div>' +
      '<p class="bs-q-err" id="qerr" role="alert" hidden></p>' +
      '<button type="submit" class="bs-q-go">내 사주 보기</button>' +
      '<p class="bs-bubble bs-trust"><span class="bs-all" data-no-chunk>“양력 기준이라네. 음력과 태어난 시간은 다음 화면에서 고르게. 생년월일은 이 기기 밖으로 보내지 않는다네.”</span></p>';
    hello2.appendChild(q);
    q.addEventListener('submit', e => {
      e.preventDefault();
      const y = +$('qy').value, m = +$('qm').value, d = +$('qd').value, err = $('qerr');
      const now = new Date().getFullYear();
      if (!(y >= 1900 && y <= now) || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) {
        err.textContent = '년 4자리, 월, 일을 숫자로 넣어 주게. 예: 1965년 10월 13일'; err.hidden = false; return;
      }
      const sex = (q.querySelector('input[name=qs]:checked') || {}).value || '선택 안 함';
      try { sessionStorage.setItem(QK, JSON.stringify({ y, m, d, sex })); } catch (x) {}
      location.href = 'apply.html?v=35&bench=1&from=saju&cat=all';
    });
  }
  /* 신청 화면: 첫 화면에서 넘어온 값을 칸에 채운다 */
  if ($('stepper') && $('y') && $('m') && $('d')) {
    let v = null;
    try { v = JSON.parse(sessionStorage.getItem(QK) || 'null'); sessionStorage.removeItem(QK); } catch (x) {}
    if (v) {
      const set = (el, val) => { el.value = String(val); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
      set($('y'), v.y); set($('m'), v.m); set($('d'), v.d);
      const r = document.querySelector('input[name=sex][value="' + v.sex + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); r.dispatchEvent(new Event('click', { bubbles: true })); }
    }
  }
})();
/* bs-lilac-off: 연보라·보라 바탕은 전부 한지 크림색으로 (CSS 층 규칙보다 우선하도록 인라인) */
(function(){var pend=false;
 function lil(c){var m=c&&c.match(/[\d.]+/g);if(!m)return 0;var r=+m[0],g=+m[1],b=+m[2],a=m.length>3?+m[3]:1;if(a<.5)return 0;
  if(b>g+8&&r>195&&r<245&&b>225)return 1;/* 연보라 */
  if(b>=g&&r+g+b<330&&r<70)return 2;/* 짙은 보라 */return 0;}
 function run(){pend=false;document.querySelectorAll('body *').forEach(function(e){var s=getComputedStyle(e),k=lil(s.backgroundColor);if(!k||e.matches('a.btn,button.btn,.btn,.bs-voice,.bs-name,.bs-step.on'))return;
  e.style.setProperty('background-color',k===1?'#f6eedb':'#fffdf6','important');if(k===2){e.style.setProperty('color','#2b1b10','important');}});}
 function go(){if(pend)return;pend=true;setTimeout(run,150)}
 new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});
 window.addEventListener('load',go);document.addEventListener('click',go,true);go();})();
/* bs-ink-fix: 한지(밝은 바탕) 위의 흰색·크림 글씨는 먹색으로, 노랑 제목은 짙은 붉은 갈색으로 */
(function(){var pend=false;
 function rgb(c){var m=c&&c.match(/[\d.]+/g);return m?{r:+m[0],g:+m[1],b:+m[2],a:m.length>3?+m[3]:1}:null}
 function bgOf(e){while(e&&e!==document.documentElement){var c=rgb(getComputedStyle(e).backgroundColor);if(c&&c.a>.6)return c;e=e.parentElement}return {r:250,g:246,b:236,a:1}}
 function run(){pend=false;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,seen=new Set();
  while((n=w.nextNode())){var e=n.parentElement;if(!e||seen.has(e)||!n.textContent.trim())continue;seen.add(e);
   if(e.closest('script,style,svg,a.star-home,.btn,button,#buyBtn,.bs-voice,.bs-name,.bs-step.on,.pill-on'))continue;
   var cs=getComputedStyle(e);if(cs.display==='none')continue;var c=rgb(cs.color);if(!c)continue;
   var bg=bgOf(e);if(bg.r+bg.g+bg.b<600)continue;
   if(c.r>205&&c.g>190&&c.b>170){e.style.setProperty('color','#2b1b10','important');e.style.setProperty('-webkit-text-fill-color','#2b1b10','important');}
   else if(c.r>230&&c.g>190&&c.b<90&&/^H[1-4]$/.test(e.tagName)){e.style.setProperty('color','#9b1b1b','important');e.style.setProperty('-webkit-text-fill-color','#9b1b1b','important');}}}
 function go(){if(pend)return;pend=true;setTimeout(run,220)}
 new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden','style']});
 window.addEventListener('load',go);document.addEventListener('click',go,true);go();})();
/* bs-align: 소개 그림·소개 상자·인사 상자를 화면 좌우 14px 같은 너비로 맞춤 */
(function(){
 function fit(){var W=document.documentElement.clientWidth,w=Math.min(W-32,460),L=(W-w)/2;
  document.querySelectorAll('.hero .pic,.hero .wrap>div:not([class]),.bs-hello.bs-wide').forEach(function(e){
   e.style.setProperty('margin-left','0','important');e.style.setProperty('margin-right','0','important');e.style.setProperty('width',w+'px','important');
   var r=e.getBoundingClientRect();e.style.setProperty('margin-left',(L-r.left)+'px','important');});}
 var t;function go(){clearTimeout(t);t=setTimeout(fit,120)}
 window.addEventListener('load',go);window.addEventListener('resize',go);new MutationObserver(go).observe(document.body,{childList:true,subtree:true});go();})();
/* bs-ornament: 글이 긴 문단 사이사이에 동그란 문양을 넣어 숨 쉴 여백을 만든다 */
(function(){
 function build(){
  document.querySelectorAll('section.product-intro,article#body.body,.page-hd,.bs-why').forEach(function(box){
   if(box.dataset.bsOrn)return;var ps=[].filter.call(box.querySelectorAll(':scope > p, :scope > div > p, :scope > section > p'),function(p){return p.textContent.trim().length>8});
   if(ps.length<2)return;box.dataset.bsOrn='1';if(ps.length===2){var d0=document.createElement('div');d0.className='bs-orn';d0.setAttribute('aria-hidden','true');ps[0].insertAdjacentElement('afterend',d0);return;}
   ps.forEach(function(p,i){if((i+1)%2===0&&i<ps.length-1){var d=document.createElement('div');d.className='bs-orn';d.setAttribute('aria-hidden','true');p.insertAdjacentElement('afterend',d);}});
  });}
 window.addEventListener('load',function(){build();setTimeout(build,600)});document.addEventListener('DOMContentLoaded',build);})();
/* bs-center: 한눈 요약은 글·표·칩 모두 가운데 (CSS 층 규칙을 이기려고 인라인) */
(function(){var pend=false;
 function run(){pend=false;var s=document.getElementById('topSummary');if(!s)return;
  s.querySelectorAll('h2,p,.ts-input,.ts-note,.ts-elements,table,th,td,small,span,div').forEach(function(e){e.style.setProperty('text-align','center','important');if(e.tagName==='P'){e.style.setProperty('text-indent','0','important');e.style.setProperty('padding-left','0','important');}
   if(getComputedStyle(e).display.indexOf('flex')>=0)e.style.setProperty('justify-content','center','important');});}
 function go(){if(pend)return;pend=true;setTimeout(run,200)}
 new MutationObserver(go).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('load',go);go();})();
/* bs-voice-orn: 목소리 듣기와 입력칸 사이에 문양 하나 */
(function(){function run(){var v=document.querySelector('.bs-hello .bs-voice'),q=document.querySelector('.bs-hello .bs-quick');if(v&&q&&!q.previousElementSibling.classList.contains('bs-orn')){var d=document.createElement('div');d.className='bs-orn';d.setAttribute('aria-hidden','true');q.insertAdjacentElement('beforebegin',d);}}
window.addEventListener('load',function(){run();setTimeout(run,400)});})();
/* bs-btn-mid: 버튼 글자를 상자 위아래 한가운데로 (인라인) */
(function(){function run(){document.querySelectorAll('a.btn,button.btn').forEach(function(b){var s=b.style;s.setProperty('display','flex','important');s.setProperty('align-items','center','important');s.setProperty('justify-content','center','important');s.setProperty('line-height','1.2','important');s.setProperty('padding-top','0','important');s.setProperty('padding-bottom','0','important');s.setProperty('min-height','60px','important');s.setProperty('gap','8px','important')})}
window.addEventListener('load',function(){run();setTimeout(run,500)});document.addEventListener('DOMContentLoaded',run);})();
/* bs-orn-var: 문양을 학·해태·꽃으로 돌려 쓰고, 입력칸 날짜줄과 성별 사이에도 하나 */
(function(){function run(){var q=document.querySelector('.bs-quick');if(q&&!q.dataset.orn){q.dataset.orn='1';}
 var i=0;document.querySelectorAll('.bs-orn').forEach(function(o){if(!o.dataset.k){o.dataset.k='1';o.classList.add('k'+[4,5,6,7,8,9,10,11,12,13][i%10]);}i++;});}
window.addEventListener('load',function(){run();setTimeout(run,500)});new MutationObserver(function(){setTimeout(run,100)}).observe(document.documentElement,{childList:true,subtree:true});})();
/* bs-head-tune: 메뉴줄 색·간격, 숨 쉴 자리 (인라인) */
(function(){function run(){
 document.querySelectorAll('header.hd .nav a').forEach(function(a){a.style.setProperty('color','#5c3a14','important');a.style.setProperty('font-weight','800','important')});
 document.querySelectorAll('header.hd .logo').forEach(function(a){a.style.setProperty('color','#111','important');a.style.setProperty('opacity','1','important')});
 var hd=document.querySelector('header.hd');if(hd){hd.style.setProperty('margin-top','0','important');hd.style.setProperty('padding-top','0','important');hd.style.setProperty('padding-bottom','0','important')}
 var h=document.querySelector('a.star-home.saju-home');if(h){h.style.setProperty('margin-bottom','4px','important')}
 document.querySelectorAll('.crumb,.breadcrumb,nav.crumbs,.bc').forEach(function(e){e.style.setProperty('text-align','center','important');e.style.setProperty('justify-content','center','important')});
}
window.addEventListener('load',function(){run();setTimeout(run,500)});})();
/* bs-pick-frame: '내 고민부터 고르세요' 액자는 제목 부분만 다른 액자와 같은 크기로, 카드는 액자 밖 */
(function(){function run(){var s=document.getElementById('pick');if(!s||s.dataset.fr)return;var h=s.querySelector('.sec-hd');if(!h)return;s.dataset.fr='1';var g=s.querySelector('.pickgrid');var o=document.createElement('div');o.className='bs-orn';o.setAttribute('aria-hidden','true');h.insertAdjacentElement('afterend',o);}
window.addEventListener('load',function(){run();setTimeout(run,300)});document.addEventListener('DOMContentLoaded',run);})();
/* bs-tarot-btn: 오늘의 타로 버튼 = 갈색 바탕+검은 글씨, 마우스 올리면 노랑 (인라인) */
(function(){function paint(b,on){var s=b.style;s.setProperty('background',on?'#FFD400':'#d8b98c','important');s.setProperty('color','#000','important');s.setProperty('-webkit-text-fill-color','#000','important');s.setProperty('text-shadow','none','important');s.setProperty('border','2px solid '+(on?'#b8920a':'#7a5a3d'),'important');s.setProperty('box-shadow','0 8px 14px -4px #3a280e8c,0 3px 6px #3a280e59','important');s.setProperty('font-weight','900','important')}
function run(){var b=document.querySelector('a[data-tarot].btn');if(!b||b.dataset.p)return;b.dataset.p='1';paint(b,false);b.addEventListener('mouseenter',function(){paint(b,true)});b.addEventListener('mouseleave',function(){paint(b,false)});b.addEventListener('focus',function(){paint(b,true)});b.addEventListener('blur',function(){paint(b,false)});
 document.querySelectorAll('.tarot .pics img').forEach(function(i){i.style.setProperty('box-shadow','0 12px 18px -6px #3a280e99,0 3px 8px #3a280e66','important');i.style.setProperty('border-radius','10px','important')})}
window.addEventListener('load',function(){run();setTimeout(run,400)});})();
/* bs-footer: 푸터 모든 글씨 같은 갈색·같은 굵기 (인라인) */
(function(){function run(){document.querySelectorAll('footer.ft, footer.ft *').forEach(function(e){if(e.tagName==='IMG')return;var s=e.style;s.setProperty('color','#5c3a14','important');s.setProperty('opacity','1','important');if(e.tagName!=='FOOTER'&&e.tagName!=='DIV'&&e.tagName!=='ADDRESS'){s.setProperty('font-weight','700','important')}s.setProperty('font-style','normal','important');if(e.matches('.ft-links a,.biz,.biz *,.copy')){s.setProperty('font-size','14px','important')}})}
window.addEventListener('load',function(){run();setTimeout(run,400)});})();
/* bs-trust-merge: 만세력·즉시 풀이·기기 안 보관 3줄을 '이렇게 이용해요' 액자 맨 위로 옮기고 문양으로 가른다 */
(function(){function run(){var t=document.querySelector('section.trust'),g=document.querySelector('section.steps-sec .wrap');if(!t||!g||t.dataset.m)return;var ul=t.querySelector('ul');if(!ul)return;t.dataset.m='1';ul.classList.add('bs-trust-row');var o=document.createElement('div');o.className='bs-orn';o.setAttribute('aria-hidden','true');g.insertAdjacentElement('afterbegin',o);g.insertAdjacentElement('afterbegin',ul);t.hidden=true;t.style.display='none';}
window.addEventListener('load',function(){run();setTimeout(run,300)});document.addEventListener('DOMContentLoaded',run);})();
/* bs-tarot-order: 제목(한 줄) → 카드 3장 → 글 → 버튼 */
(function(){function run(){var s=document.querySelector('section.tarot .wrap.in');if(!s||s.dataset.o)return;var tx=s.querySelector(':scope>div:not(.pics)'),pics=s.querySelector(':scope>.pics'),h=tx&&tx.querySelector('h2');if(!tx||!pics||!h)return;s.dataset.o='1';h.insertAdjacentElement('afterend',pics);pics.classList.add('bs-pics-row');}
window.addEventListener('load',function(){run();setTimeout(run,300)});document.addEventListener('DOMContentLoaded',run);})();
/* bs-pic-narrow: 할매 사진은 세로 액자 안쪽 선 안에 들어오도록 가로를 줄임 (인라인) */
(function(){function run(){var p=document.querySelector('.hero .pic');if(!p)return;var w=Math.min(window.innerWidth-60,460)*0.74;p.style.setProperty('width',w+'px','important');p.style.setProperty('margin-left','auto','important');p.style.setProperty('margin-right','auto','important');var i=p.querySelector('img');if(i){i.style.setProperty('width','100%','important');i.style.setProperty('aspect-ratio','4/5','important');i.style.setProperty('object-fit','cover','important');i.style.setProperty('object-position','center 22%','important');i.style.setProperty('border-radius','12px','important')}}
window.addEventListener('load',function(){run();setTimeout(run,300)});window.addEventListener('resize',run);})();
/* bs-pick-sound: 고민 카드를 누르면 '띠리리링', 소리 끄기/켜기 스위치(기억해 둠) */
(function(){var KEY='sbMute';function muted(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
 function wrap(){if(!window.SBSound||SBSound.__w)return;SBSound.__w=1;var p=SBSound.play;SBSound.play=function(n){if(muted())return false;return p.apply(SBSound,arguments)};}
 function run(){var s=document.getElementById('pick');if(!s||s.dataset.snd)return;s.dataset.snd='1';wrap();
  var h=s.querySelector('.sec-hd');if(h){var b=document.createElement('button');b.type='button';b.className='bs-mute';function lab(){b.textContent=muted()?'🔇 소리 켜기':'🔊 소리 끄기';b.setAttribute('aria-pressed',muted()?'true':'false')}lab();b.addEventListener('click',function(){try{localStorage.setItem(KEY,muted()?'0':'1')}catch(e){}lab();if(!muted()&&window.SBSound)SBSound.play('tap')});h.appendChild(b);}
  s.querySelectorAll('a.pickcard').forEach(function(a){a.addEventListener('click',function(e){if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button>0)return;var href=a.getAttribute('href');if(!href)return;e.preventDefault();var ok=false;try{ok=window.SBSound?SBSound.play('chime'):false}catch(_){}setTimeout(function(){location.href=href},ok?420:0)})})}
 window.addEventListener('load',function(){run();setTimeout(run,400)});document.addEventListener('DOMContentLoaded',run);})();
/* bs-red-pay: '결제'가 들어간 단계 이름은 빨간 글씨 */
(function(){function run(){document.querySelectorAll('section.steps-sec li h3,section.steps-sec li b,section.steps-sec .step h3,section.steps-sec .step b,.stepper li').forEach(function(e){if(/결제/.test(e.textContent)&&e.children.length<3){e.style.setProperty('color','#c00000','important');e.style.setProperty('font-weight','900','important')}})}
window.addEventListener('load',function(){run();setTimeout(run,500)});document.addEventListener('DOMContentLoaded',run);})();
/* bs-end-groups: 마지막 버튼을 둘로 — 위(타로·안내·시작·처음) / 문양 / 아래(약관·개인정보·환불·고객센터·이메일) */
(function(){function run(){document.querySelectorAll('section.kf-end .kf-grid').forEach(function(g){if(g.dataset.grp)return;g.dataset.grp='1';
 var a=[].slice.call(g.querySelectorAll('a.kf-btn')),t=document.createElement('div'),b=document.createElement('div'),o=document.createElement('div');
 t.className='bs-grp-top';b.className='bs-grp-bot';o.className='bs-orn';o.setAttribute('aria-hidden','true');
 var order=['오늘의 타로','사주 풀이 안내','이용 안내','사주 풀이 시작','처음 화면'],bo=['이용약관','개인정보','환불','고객센터','이메일'];
 function rank(x,l){for(var i=0;i<l.length;i++)if(x.textContent.indexOf(l[i])>-1)return i;return 99}
 var top=a.filter(function(x){return rank(x,bo)===99}).sort(function(x,y){return rank(x,order)-rank(x,order)||rank(x,order)-rank(y,order)});
 var bot=a.filter(function(x){return rank(x,bo)!==99}).sort(function(x,y){return rank(x,bo)-rank(y,bo)});
 top.forEach(function(x){t.appendChild(x)});bot.forEach(function(x){b.appendChild(x)});
 g.appendChild(t);g.appendChild(o);g.appendChild(b);})}
 window.addEventListener('load',function(){setTimeout(run,300);setTimeout(run,900)});document.addEventListener('DOMContentLoaded',function(){setTimeout(run,200)});})();
/* bs-doc-head: 약관 액자 맨 위에 문서 이름 → 문양 → 가로 목차 → 본문 */
(function(){function run(){var d=document.querySelector('.doc'),t=document.getElementById('title');if(!d||!t||d.dataset.dh)return;d.dataset.dh='1';
 var h=document.createElement('h2');h.className='bs-doc-title';var o=document.createElement('div');o.className='bs-orn';o.setAttribute('aria-hidden','true');
 d.insertBefore(o,d.firstChild);d.insertBefore(h,d.firstChild);
 function sync(){h.textContent=t.textContent}sync();new MutationObserver(sync).observe(t,{childList:true,characterData:true,subtree:true});}
 window.addEventListener('load',function(){setTimeout(run,300)});document.addEventListener('DOMContentLoaded',function(){setTimeout(run,200)});})();